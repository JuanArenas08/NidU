/* Cuentas reales con Supabase (v26).
   La app de public/js sigue igual; este módulo reemplaza sus funciones de acceso por las reales:
   - Inicio de sesión de estudiante (correo universitario) y de agente: contraseña verificada por Supabase (bcrypt).
   - Registro: se crea la cuenta al terminar el perfil; si «Confirm email» está activo, hay que confirmar el correo.
   - Los datos de la cuenta (favoritos, amigos, presupuesto…) se guardan en la tabla user_state y se sincronizan.
   - En el dispositivo solo queda lo necesario: nada de método de pago, teléfono ni aceptación legal.
   - La sesión se cierra sola tras 60 min sin actividad y al cerrar sesión en el servidor.
   - «Probar como…» sigue siendo local (modo prueba): nunca toca la base de datos. */
/* global S, store, go, toast, applySnap, userSnap, clearUserData, reAuth, pwValid, vfld, closeModal, wipeAccount, ic,
   UIDENT, UKEY, PLAN_FREE_DAYS, inDays, modal, mhead, esc, render, regRole, authUni, sstep, consentCheck, smsVerify,
   mkAccept */
import { client, cloudOn, friendly } from './client.js';
import { once } from './once.js';
import { applyAccountSeeds, restoreSeeds, isSeedEmail } from './seeds.js';

const SNAP_V = 1;            // formato de user_state.data
const IDLE_MS = 60 * 60_000; // cierre por inactividad
let sb = null;
let uid = null;              // id de la cuenta con sesión real
let pending = null;          // { email, password, role, name, uni } mientras se crea una cuenta nueva
let pushTimer = 0;
let lastPhone = null;

const guard = () => window.niduGuard;
/* Para otros módulos (pagos, push): cliente y cuenta con sesión real. */
export const session = () => ({ sb, uid: real() ? uid : null });
export async function reloadState() {
  if (!sb || !uid) return;
  const { data } = await sb.from('user_state').select('data, version').eq('user_id', uid).maybeSingle();
  if (data?.data) { applySnap(migrateSnap(data.data, data.version)); store(); window.render?.(); }
}
const real = () => !!(uid && S.user && !S.preview);

/* ---------- formato de los datos guardados (migraciones en el navegador) ---------- */
export function migrateSnap(data = {}, version = 1) {
  const d = { ...data };
  // v1 es el formato actual. Cuando cambie, se agrega aquí: if (version < 2) { …; version = 2; }
  if (!Array.isArray(d.fav)) d.fav = [];
  if (!Array.isArray(d.friends)) d.friends = [];
  return d;
}

/* ---------- datos en el dispositivo: solo lo mínimo ---------- */
function scrubLocal() {
  try {
    const d = JSON.parse(localStorage.getItem('nidu') || 'null');
    if (d) {
      delete d.payMethod; delete d.payMethods; delete d.accept;
      if (d.user) d.user = { name: d.user.name, email: d.user.email, role: d.user.role, uni: d.user.uni };
      localStorage.setItem('nidu', JSON.stringify(d));
    }
    if (S.user?.email) localStorage.removeItem(UKEY(S.user.email));
  } catch (_) { /* almacenamiento bloqueado */ }
}

/* ---------- sincronizar ---------- */
const dirty = (on) => { try { on ? localStorage.setItem('nidu-dirty', '1') : localStorage.removeItem('nidu-dirty'); } catch (_) {} };
async function pushNow(snap = userSnap(), id = uid) {
  clearTimeout(pushTimer);
  if (!sb || !id) return;
  if (!navigator.onLine) { dirty(true); return; }
  const { error } = await sb.from('user_state').upsert({ user_id: id, data: snap, version: SNAP_V, updated_at: new Date().toISOString() });
  dirty(!!error);
  const ph = (S.user?.phone || '').replace(/\D/g, '');
  if (!error && /^09\d{8}$/.test(ph) && ph !== lastPhone) {
    const r = await sb.from('profiles').update({ phone: ph }).eq('id', id);
    if (!r.error) lastPhone = ph;
  }
}
const schedulePush = () => { clearTimeout(pushTimer); pushTimer = setTimeout(() => pushNow(), 1200); };

async function loadAccount(user, announce = true) {
  const [p, st] = await Promise.all([
    sb.from('profiles').select('*').eq('id', user.id).maybeSingle(), // '*': sirve aunque falte una columna nueva (avatar_url antes de la migración 004)
    sb.from('user_state').select('data, version').eq('user_id', user.id).maybeSingle(),
  ]);
  if (p.error || !p.data) throw p.error || new Error('sin perfil');
  uid = user.id;
  sessEmailSet(user.email);
  clearUserData();
  if (st.data?.data) applySnap(migrateSnap(st.data.data, st.data.version));
  const pr = p.data;
  lastPhone = pr.phone || null;
  S.user = { name: pr.full_name, email: user.email, role: pr.role === 'agente' ? 'agente' : 'estudiante', uni: pr.uni || undefined, phone: pr.phone || undefined, avatar: pr.avatar_url || undefined };
  if (S.user.role === 'estudiante') { S.prof = true; if (pr.uni) S.uni = pr.uni; }
  S.preview = false;
  applyAccountSeeds(user.email, st.data?.data || {}); // cuenta nueva = vacía (salvo las 2 cuentas de prueba)
  store();
  if (announce) window.dispatchEvent(new Event('nidu:signedin')); // amigos, foto, registro pendiente…
  return pr;
}
/* sessEmail es una variable de public/js/ui.js: evita que store() cargue datos locales de otra cuenta. */
function sessEmailSet(v) { sessEmail = v; } // eslint-disable-line no-undef

function localLogout(msg) {
  uid = null; pending = null;
  S.user = null; S.preview = false; sessEmailSet(null);
  clearUserData(); restoreSeeds(); store();
  window.dispatchEvent(new Event('nidu:signedout')); // v29: los arriendos propios dejan de ser «míos»
  if (msg) toast(msg, 'info');
  if (!['inicio', 'nosotros', 'privacidad', 'terminos', 'creditos', 'ingresar', 'registro'].includes(location.hash.slice(1).split('/')[0] || 'inicio')) go('inicio');
}

/* ---------- inicio de sesión y registro ---------- */
async function signIn(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { error };
  try { return { user: data.user, profile: await loadAccount(data.user) }; } catch (e) { return { error: e }; }
}

async function studentSso(btn) {
  const m = document.querySelector('#ssoMail').value.trim();
  const p = document.querySelector('#ssoPass').value;
  const dom = UIDENT[authUni].e.split('@')[1]; // eslint-disable-line no-undef
  const okMail = /^[^@\s]+@[^@\s]+$/.test(m) && new RegExp(`@${dom.replace(/[.]/g, '\\.')}$`, 'i').test(m);
  if (![vfld('#ssoMail', okMail), vfld('#ssoPass', p.length > 0)].every(Boolean)) { toast('Revisa el correo y la contraseña'); return; }
  const r = await signIn(m, p);
  if (!r.error) {
    guard()?.loginResult(true);
    /* Cuenta creada sin universidad (por ejemplo desde el panel de Supabase): se toma la del correo. */
    if (r.profile.role === 'estudiante' && !r.profile.uni && authUni) { // eslint-disable-line no-undef
      await sb.from('profiles').update({ uni: authUni }).eq('id', uid); // eslint-disable-line no-undef
      S.user.uni = authUni; S.uni = authUni; store(); // eslint-disable-line no-undef
    }
    if (r.profile.role === 'agente') { toast('Esta es una cuenta de agente: entra desde «Soy agente»', 'info'); }
    toast(`Bienvenid@ de nuevo, ${S.user.name.split(' ')[0]}`); go(S.user.role === 'agente' ? 'agente' : window.niduDeep && S.sel ? 'arriendo' : 'explorar');
    return;
  }
  const msg = String(r.error.message || '').toLowerCase();
  if (msg.includes('not confirmed')) { toast(friendly(r.error), 'info'); return; }
  if (!msg.includes('invalid login')) { toast(friendly(r.error), 'error'); return; }
  guard()?.loginResult(false);
  if (!pwValid(p)) { toast('Correo o contraseña incorrectos. Si eres nuevo, tu contraseña necesita 8 caracteres con mayúscula, minúscula, número y símbolo.', 'error'); return; }
  /* No sabemos si es una cuenta nueva o una contraseña mal escrita: se ofrece completar el perfil. */
  pending = { email: m, password: p, role: 'estudiante', uni: authUni }; // eslint-disable-line no-undef
  S.authMail = m; S.prof = false; sstep = 'setup'; // eslint-disable-line no-undef
  reAuth();
  toast('Si ya tienes cuenta, la contraseña no coincide. Si eres nuevo, completa tu perfil para crearla.', 'info');
  btn?.blur();
}

async function agentLogin() {
  const m = document.querySelector('#lgMail').value.trim();
  const p = document.querySelector('#lgPass').value;
  if (![vfld('#lgMail', /^\S+@\S+\.\S+$/.test(m)), vfld('#lgPass', p.length > 0)].every(Boolean)) return;
  const r = await signIn(m, p);
  if (r.error) {
    const msg = String(r.error.message || '').toLowerCase();
    if (msg.includes('invalid login')) guard()?.loginResult(false);
    toast(friendly(r.error), 'error');
    return;
  }
  guard()?.loginResult(true);
  if (r.profile.role !== 'agente') { toast('Esta cuenta es de estudiante: entra con tu universidad', 'info'); go('explorar'); return; }
  /* Solo la cuenta de prueba recibe el plan sin pasar por el pago; las demás lo hacen en el registro pendiente */
  if (isSeedEmail(m) && !S.subRenew && !S.subUntil) { S.subscribed = true; S.subRenew = inDays(PLAN_FREE_DAYS).toISOString(); store(); }
  if (window.niduOnboard?.needed()) return; // falta completar el registro: lo muestra agentOnboard.js
  toast('Sesión iniciada'); go('agente');
}

/* Se llama cuando public/js terminó de crear la cuenta en el navegador (S.user ya existe).
   v27: mientras Supabase responde, la navegación al panel queda EN ESPERA (holdNav). Si hay que confirmar
   el correo, NO se muestra el panel: primero aparece «Revisa tu correo» y solo después de abrir el enlace se entra.
   NOTA: este paso existe porque el acceso es con correo y contraseña de Supabase. Lo ideal para estudiantes
   es «Iniciar sesión con Microsoft» (la cuenta institucional, como en Canvas): ver signInWithMicrosoft() abajo. */
let holdNav = false;
let heldView = null;
const releaseNav = (view) => { holdNav = false; const v = view ?? heldView; heldView = null; if (v) origGo(v); };
let origGo = (v) => window.go(v);
async function finishSignUp() {
  const c = pending; pending = null;
  holdNav = true;
  modal(`${mhead('Creando tu cuenta…')}<div class="mb"><div class="cs-skel" style="height:14px;border-radius:7px;width:70%"></div><p class="hint" style="margin-top:12px">Un momento, estamos registrando tu cuenta de forma segura.</p></div>`);
  const { data, error } = await sb.auth.signUp({
    email: c.email, password: c.password,
    options: { emailRedirectTo: window.NIDU_CONFIG?.siteUrl || location.href.split('#')[0], data: { full_name: S.user.name, role: c.role, uni: c.uni || null } },
  });
  if (error) { closeModal(); toast(friendly(error), 'error'); localLogout(); releaseNav(c.role === 'agente' ? 'registro' : 'ingresar'); return; }
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    closeModal(); toast('Ese correo ya tiene una cuenta. Inicia sesión con tu contraseña.', 'error'); localLogout(); releaseNav('ingresar'); return;
  }
  if (data.session) { uid = data.user.id; await pushNow(); closeModal(); releaseNav(); window.dispatchEvent(new Event('nidu:signedin')); return; }
  /* Falta confirmar el correo: la cuenta queda creada y los datos se suben al entrar por el enlace. */
  try { localStorage.setItem('nidu-signup-snap', JSON.stringify({ email: c.email, snap: userSnap() })); } catch (_) {}
  localLogout();
  releaseNav('inicio');
  modal(`${mhead('Revisa tu correo')}<div class="mb mailck">
    <div class="mailck-ic">${ic('i-mail', 'lg')}</div>
    <p>Te enviamos un enlace a <b>${esc(c.email)}</b>.</p>
    <ol><li>Abre el correo de NidU (revisa también «Spam» o «Promociones»).</li><li>Toca <b>Confirmar mi cuenta</b>.</li><li>Volverás aquí con tu cuenta lista y tu perfil guardado.</li></ol>
    <p class="hint">El enlace caduca en 1 hora. Hasta confirmar, no puedes usar el panel.</p>
  </div><div class="mf"><button type="button" class="btn ghost" data-resend-mail="${esc(c.email)}">Reenviar correo</button><button class="btn pri" data-act="close">Entendido</button></div>`);
}

/* Entrar con la cuenta de ESPOL (v29), igual que en Canvas: Microsoft lleva al portal propio de ESPOL
   (sts.espol.edu.ec), el estudiante escribe allí su contraseña y vuelve a NidU con la cuenta validada.
   NidU nunca ve esa contraseña: solo recibe nombre y correo.
   - Requiere: una app registrada en Azure (Microsoft Entra ID, cuenta personal, multitenant) y el proveedor «Azure»
     activado en Supabase con «Azure Tenant URL» = el directorio de ESPOL. Pasos en el README («Entrar con ESPOL»).
   - El botón aparece solo cuando Supabase dice que el proveedor está activo (/auth/v1/settings): no hay que tocar
     código para encenderlo o apagarlo.
   - domain_hint salta la pantalla de Microsoft y va directo al portal de ESPOL; login_hint rellena el correo.
   - En el servidor (handle_new_user, migración 005) solo se crea la cuenta si el correo es @espol.edu.ec del
     directorio de ESPOL. ESPOL puede exigir que su TI apruebe la app: entonces Microsoft muestra «Se necesita
     aprobación del administrador» y el estudiante usa el acceso con correo y contraseña de NidU.
   FUTURO: otras universidades con Microsoft o Google se agregan con su dominio y su directorio. */
const MS = window.NIDU_CONFIG?.microsoft || null; // { uni, domain, tenant } (datos públicos)
let msOn = false;
async function checkProviders() {
  const c = window.NIDU_CONFIG?.supabase;
  if (!MS || !c?.url) return;
  try {
    const r = await fetch(`${c.url}/auth/v1/settings`, { headers: { apikey: c.anonKey } });
    const j = r.ok ? await r.json() : null;
    msOn = !!j?.external?.azure;
  } catch (_) { msOn = false; }
  if (msOn) addForgotLinks();
}
export async function signInWithMicrosoft() {
  if (!sb || !msOn) return;
  const typed = document.querySelector('#ssoMail')?.value.trim().toLowerCase() || '';
  const hint = new RegExp(`^[a-z0-9._%+-]+@${MS.domain.replace(/[.]/g, '\\.')}$`).test(typed) ? typed : '';
  try { sessionStorage.setItem('nidu-oauth', 'estudiante'); } catch (_) {}
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'azure',
    options: {
      scopes: 'email openid profile',
      redirectTo: window.NIDU_CONFIG?.siteUrl || location.href.split('#')[0],
      queryParams: { domain_hint: MS.domain, ...(hint ? { login_hint: hint } : {}) },
    },
  });
  if (error) toast(friendly(error), 'error');
}

/* Regreso de Microsoft: si falta el perfil (teléfono, presupuesto, de dónde viene, aceptar Términos), se completa
   una sola vez con el mismo paso del registro; si ya está, entra directo a Explorar. */
/* Error al volver de Microsoft (cuenta que no es de ESPOL, permiso negado…): se muestra un aviso fijo.
   El texto de la dirección NUNCA se pinta en la página (podría venir manipulado). */
function oauthError() {
  const q = new URLSearchParams(location.search);
  const h = new URLSearchParams(location.hash.replace(/^#/, ''));
  const d = q.get('error_description') || h.get('error_description') || q.get('error') || h.get('error');
  if (!d) return;
  const espol = /espol|database error|new user/i.test(d);
  history.replaceState(null, '', `${location.pathname}#ingresar`);
  setTimeout(() => toast(espol ? 'Solo se admiten cuentas institucionales de ESPOL (@espol.edu.ec).' : 'No se pudo entrar con tu cuenta. Inténtalo de nuevo.', 'error'), 600);
}
const needsSetup = () => S.user?.role === 'estudiante' && (!S.accept || !S.user.phone);
function openStudentSetup() {
  regRole = 'estudiante'; authUni = S.user.uni || MS?.uni || 'espol'; sstep = 'setup'; // eslint-disable-line no-undef
  go('ingresar'); reAuth();
}
async function finishStudentSetup() {
  const nm = S.user.name;
  const ph = document.querySelector('#stPhone')?.value.trim() || '';
  if (!vfld('#stPhone', /^09\d{8}$/.test(ph))) { toast('El teléfono debe tener 10 dígitos y empezar con 09'); return; }
  if (!consentCheck()) { toast('Debes aceptar la Política de privacidad y los Términos para crear tu cuenta'); return; } // eslint-disable-line no-undef
  const mkt = !!document.querySelector('#rgMkt')?.checked;
  const at = new Date().toISOString();
  const bud = +document.querySelector('#rgBudget')?.value || S.budget;
  const org = document.querySelector('#rgOrig')?.value || S.orig;
  smsVerify(ph, async () => { // eslint-disable-line no-undef
    S.user.phone = ph; S.budget = bud; S.orig = org; S.prof = true;
    S.accept = mkAccept(nm, S.user.email, 'estudiante', mkt, at); S.marketing = mkt; S.marketingAt = mkt ? at : null; // eslint-disable-line no-undef
    if (S.user.uni) S.uni = S.user.uni;
    store(); await pushNow();
    await sb.from('profiles').update({ budget: Math.min(2000, Math.max(50, Math.round(bud))) }).eq('id', uid);
    toast(`¡Listo, ${nm.split(' ')[0]}! Bienvenid@ a NidU`); go('explorar');
  });
}

/* Continuar con Google (solo AGENTES, v28). ACTIVO si NIDU_CONFIG.google = true.
   Requiere: cliente OAuth «Aplicación web» en Google Cloud (pantalla de consentimiento con email/profile/openid,
   URI de redirección https://aeaosdmwtszudsroxndd.supabase.co/auth/v1/callback) y el proveedor Google activado en
   Supabase → Authentication → Sign In / Providers con ese Client ID y Client secret (el secret SOLO va en Supabase).
   La cuenta nueva nace como agente con el nombre y la foto de Google (handle_new_user, migración 004).
   Los estudiantes NO usan Google: entran con el correo de su universidad (y en el futuro con Microsoft). */
const GOOGLE_SVG = '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
export async function signInWithGoogle() {
  if (!sb) return;
  try { sessionStorage.setItem('nidu-oauth', 'agente'); } catch (_) {}
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.NIDU_CONFIG?.siteUrl || location.href.split('#')[0], queryParams: { prompt: 'select_account' } },
  });
  if (error) toast(friendly(error), 'error');
}

/* ---------- recuperar contraseña ---------- */
async function forgot(email) {
  if (!/^\S+@\S+\.\S+$/.test(email)) { toast('Escribe tu correo arriba para enviarte el enlace'); return; }
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.NIDU_CONFIG?.siteUrl || location.href.split('#')[0] });
  /* Mismo mensaje exista o no la cuenta: así nadie puede averiguar qué correos están registrados. */
  toast(error && !navigator.onLine ? friendly(error) : 'Si el correo tiene cuenta, te llegará un enlace para cambiar la contraseña (caduca en 1 hora).', 'info');
}
function newPasswordModal() {
  modal(`<form data-form="newpw">${mhead('Nueva contraseña')}<div class="mb"><div class="fld"><label for="npPass">Contraseña nueva</label><input id="npPass" type="password" autocomplete="new-password" required></div><p class="hint">Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo.</p></div><div class="mf"><button class="btn pri" type="submit">Guardar</button></div></form>`);
}
function addForgotLinks() {
  /* Botón de Microsoft: solo si se activa en config.js (ver signInWithMicrosoft) */
  const sso = document.querySelector('form[data-form="sso"]');
  if (msOn && MS && authUni === MS.uni && sso && !sso.parentElement.querySelector('.ms-btn')) { // eslint-disable-line no-undef
    sso.insertAdjacentHTML('beforebegin', '<button type="button" class="btn pri block ms-btn" data-ms-login><svg viewBox="0 0 21 21" width="18" height="18" aria-hidden="true"><rect width="9" height="9" fill="#F25022"/><rect x="11" width="9" height="9" fill="#7FBA00"/><rect y="11" width="9" height="9" fill="#00A4EF"/><rect x="11" y="11" width="9" height="9" fill="#FFB900"/></svg>Entrar con mi cuenta ESPOL</button><p class="hint ms-note">Te lleva al portal de ESPOL (con Microsoft). Tu contraseña la escribes allí: NidU nunca la ve.</p><p class="hint ms-or">o con correo y contraseña de NidU</p>');
    sso.querySelector('[type=submit]')?.classList.replace('pri', 'sec'); // una sola acción principal
  }
  /* Botón de Google en el acceso y el registro de agentes */
  const ag = document.querySelector('form[data-form="login"], form[data-form="reg"]');
  if (window.NIDU_CONFIG?.google && ag && (ag.querySelector('#lgMail') || ag.querySelector('#rgMail')) && !ag.querySelector('.g-btn')) {
    const main = [...ag.querySelectorAll('[type=submit], .btn.pri')].pop();
    main?.insertAdjacentHTML('afterend', `<p class="mini g-or">o inicia sesión con:</p><button type="button" class="btn sec block g-btn" data-google-login>${GOOGLE_SVG}Google</button>`);
  }
  for (const id of ['#lgPass', '#ssoPass']) {
    const f = document.querySelector(id)?.closest('.fld');
    if (f && !f.parentElement.querySelector('.forgot')) {
      f.insertAdjacentHTML('afterend', `<button type="button" class="forgot linkbtn" data-forgot="${id === '#lgPass' ? '#lgMail' : '#ssoMail'}">¿Olvidaste tu contraseña?</button>`);
    }
  }
}

/* ---------- eliminar cuenta ---------- */
async function deleteAccount() {
  const { error } = await sb.functions.invoke('delete-account', { method: 'POST' });
  if (error) { toast('No pudimos eliminar tu cuenta en el servidor. Revisa tu conexión e inténtalo de nuevo.', 'error'); return; }
  wipeAccount(); closeModal();
  await sb.auth.signOut({ scope: 'local' });
  uid = null;
  toast('Tu cuenta y todos tus datos fueron eliminados'); go('inicio');
}

/* ---------- inactividad ---------- */
let idleTimer = 0; let lastPoke = 0;
function poke() {
  const now = Date.now();
  if (now - lastPoke < 30_000) return; // como mucho 1 vez cada 30 s: casi sin consumo de batería
  lastPoke = now;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(async () => {
    if (!real()) return;
    await pushNow(); await sb.auth.signOut({ scope: 'local' });
    localLogout('Por seguridad cerramos tu sesión tras 1 hora sin actividad');
  }, IDLE_MS);
}

export async function installCloud() {
  if (!cloudOn) return;
  window.niduCloud = { on: true };
  sb = await client();

  /* Reemplazar el acceso simulado por el real (las funciones de public/js son globales). */
  window.submitSso = () => once('sso', () => studentSso(document.querySelector('[data-form=sso] [type=submit]')));
  /* Perfil del estudiante que ya entró con ESPOL (sesión real): se completa sin crear otra cuenta */
  const legacySetup = window.studentSetup;
  window.studentSetup = () => (uid && S.user && !S.preview ? once('setup', finishStudentSetup) : legacySetup());
  checkProviders();
  oauthError();
  window.submitLogin = () => once('login', agentLogin);
  const origStore = window.store;
  /* Navegación en espera mientras se crea la cuenta (ver finishSignUp) */
  const goReal = window.go;
  origGo = (v) => goReal(v);
  window.go = (v, ...r) => { if (holdNav) { heldView = v; return undefined; } return goReal(v, ...r); };
  window.store = function storeCloud() {
    origStore();
    if (S.preview || !S.user) return;
    if (pending && S.user.email?.toLowerCase() === pending.email.toLowerCase() && !uid) { once('signup', finishSignUp); return; }
    if (uid) { scrubLocal(); schedulePush(); }
  };

  /* El agente escribe su contraseña en el registro: se guarda solo en memoria hasta crear la cuenta. */
  window.addEventListener('submit', (e) => {
    const f = e.target;
    if (f?.dataset?.form === 'reg' && document.querySelector('#rgPass')) {
      pending = { email: document.querySelector('#rgMail').value.trim(), password: document.querySelector('#rgPass').value, role: 'agente' };
    }
    if (f?.dataset?.form === 'newpw') {
      e.preventDefault(); e.stopImmediatePropagation();
      const v = document.querySelector('#npPass').value;
      if (!pwValid(v)) { vfld('#npPass', false); toast('La contraseña no cumple los requisitos'); return; }
      once('newpw', async () => {
        const { error } = await sb.auth.updateUser({ password: v });
        if (error) { toast(friendly(error), 'error'); return; }
        closeModal(); toast('Contraseña actualizada');
      });
    }
  });

  window.addEventListener('click', (e) => {
    const t = e.target.closest?.('[data-forgot], [data-resend-mail], [data-ms-login], [data-google-login], [data-act]');
    if (!t) return;
    if (t.hasAttribute('data-ms-login')) { signInWithMicrosoft(); return; }
    if (t.hasAttribute('data-google-login')) { once('google', signInWithGoogle); return; }
    if (t.dataset.resendMail) { once('resend', async () => { const { error } = await sb.auth.resend({ type: 'signup', email: t.dataset.resendMail }); toast(error ? friendly(error) : 'Te enviamos el correo otra vez', error ? 'error' : undefined); }); return; }
    if (t.dataset.forgot) { once('forgot', () => forgot(document.querySelector(t.dataset.forgot)?.value.trim() || '')); return; }
    const act = t.dataset.act;
    if (act === 'logout' && uid) {
      const snap = userSnap(); const id = uid; uid = null; // el cierre local lo hace public/js
      pushNow(snap, id).finally(() => sb.auth.signOut({ scope: 'local' }));
    }
    if (act === 'delAcct2' && uid) { e.preventDefault(); e.stopImmediatePropagation(); once('delete', deleteAccount); }
  }, true);

  new MutationObserver(addForgotLinks).observe(document.body, { childList: true, subtree: true });

  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') setTimeout(newPasswordModal, 300);
    if (ev === 'SIGNED_OUT' && uid) localLogout('Tu sesión terminó. Vuelve a iniciar sesión.');
    if (ev === 'SIGNED_IN' && session && !uid) setTimeout(() => restore(session), 0);
  });

  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, poke, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && uid) pushNow(); });
  window.addEventListener('online', () => { let d = false; try { d = !!localStorage.getItem('nidu-dirty'); } catch (_) {} if (d && uid) pushNow(); });
  poke();

  const { data } = await sb.auth.getSession();
  if (data.session) await restore(data.session);
  else if (S.user && !S.preview) localLogout('Inicia sesión de nuevo para usar tu cuenta.');
}

/* Sesión existente (recarga, enlace de confirmación): cargar la cuenta; si había cambios sin subir, se suben primero. */
async function restore(session) {
  if (uid) return;
  let localDirty = false; let signupSnap = null;
  try {
    localDirty = !!localStorage.getItem('nidu-dirty') && S.user?.email === session.user.email;
    signupSnap = JSON.parse(localStorage.getItem('nidu-signup-snap') || 'null');
  } catch (_) {}
  const keep = localDirty ? userSnap() : null;
  try { await loadAccount(session.user, false); } catch (e) { toast(friendly(e), 'error'); return; }
  if (signupSnap && signupSnap.email === session.user.email) { applySnap(migrateSnap(signupSnap.snap)); try { localStorage.removeItem('nidu-signup-snap'); } catch (_) {} await pushNow(); }
  else if (keep) { applySnap(keep); await pushNow(); }
  store(); window.render?.();
  /* Regreso de Google (v28.1): si a la cuenta le falta algo (teléfono, foto, documento, plan y pago), NO se abre el
     panel: el registro pendiente (account/agentOnboard.js) aparece con el evento nidu:signedin. */
  let oauth = null; try { oauth = sessionStorage.getItem('nidu-oauth'); sessionStorage.removeItem('nidu-oauth'); } catch (_) {}
  if (oauth === 'agente' && S.user.role !== 'agente') toast('Esta cuenta es de estudiante: entra con tu universidad', 'info');
  if (oauth === 'estudiante') {
    if (S.user.role === 'agente') { toast('Esa cuenta es de agente: entra desde «Soy agente»', 'info'); go('agente'); return; }
    if (needsSetup()) { openStudentSetup(); return; }
    toast(`Hola, ${S.user.name.split(' ')[0]}`); go('explorar');
  }
  window.dispatchEvent(new Event('nidu:signedin'));
  if (oauth === 'agente' && S.user.role === 'agente' && !window.niduOnboard?.needed()) { toast(`Hola, ${S.user.name.split(' ')[0]}`); go('agente'); }
}
