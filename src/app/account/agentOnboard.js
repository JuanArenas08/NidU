/* Registro pendiente del agente (v28.1).
   Quien entra con Google (o cualquier cuenta real de agente a la que le falte algo) NO va directo al panel:
   primero completa lo mismo que el registro con correo, menos la contraseña:
     1. Tus datos y teléfono (SMS simulado; ver account/phone.js para el SMS real con Twilio)
     2. Foto de perfil (la de Google viene puesta; se puede cambiar)
     3. Cédula o RUC (account/agentDocs.js, bucket privado «documents»)
     4. Plan Agente y términos (se guarda la aceptación con fecha y versión)
     5. Método de pago y activación del mes gratis
   Solo se muestran los pasos que faltan. Al terminar se abre el panel con el mini tutorial.
   Las 2 cuentas de prueba (seeds.js) no pasan por aquí. */
/* global S, store, toast, go, esc, ic, initials, consentBlock, consentCheck, mkAccept, smsVerify, vfld,
   paymentBody, payMethodFrom, payCheck, inDays, PLAN_FREE_DAYS, PLAN_PRICE */
import { bump } from '../store.js';
import { session } from '../cloud/account.js';
import { isSeedEmail } from '../cloud/seeds.js';
import { docLabel } from './agentDocs.js';

let steps = []; let at = 0; let root = null; let firstTime = false;

function missing() {
  const out = [];
  if (!S.accept || !S.user?.phone) out.push('datos');
  if (!S.user?.avatar || !S.accept) out.push('foto');
  if (!S.doc) out.push('doc');
  if (!S.accept) out.push('plan');
  if (!S.payMethod || (!S.subscribed && !S.subRenew)) out.push('pago');
  return out;
}

export function needed() {
  const { uid } = session();
  return !!(uid && S.user?.role === 'agente' && !S.preview && !isSeedEmail(S.user.email) && missing().length);
}

const TITLES = { datos: 'Tus datos', foto: 'Tu foto de perfil', doc: 'Verifica tu identidad', plan: 'Plan y términos', pago: 'Pago' };

function body(k) {
  const u = S.user;
  if (k === 'datos') return `<h2>Completa tus datos</h2><p class="hint">Revisa tu nombre y agrega un teléfono para que los estudiantes puedan llamarte.</p>
    <div class="fld"><label for="obName">Nombre completo</label><input class="inp" id="obName" autocomplete="name" value="${esc(u.name || '')}"><div class="errtxt">Escribe tu nombre.</div></div>
    <div class="fld"><label for="obMail">Correo electrónico</label><input class="inp" id="obMail" value="${esc(u.email || '')}" readonly aria-readonly="true"><small class="mini">Es el correo con el que entraste; no se puede cambiar aquí.</small></div>
    <div class="fld"><label for="obPhone">Teléfono</label><input class="inp" id="obPhone" type="tel" inputmode="numeric" data-phone placeholder="0991234567" value="${esc(u.phone || '')}"><div class="errtxt">10 dígitos, solo números.</div></div>
    <p class="mini">Te enviaremos un código por SMS para confirmarlo (en este prototipo el SMS es simulado).</p>`;
  if (k === 'foto') return `<h2>Tu foto de perfil</h2><p class="hint">Los estudiantes la ven en tus anuncios y en el chat. Usa una foto tuya, de frente.</p>
    <div class="ob-av">${u.avatar ? `<img src="${esc(u.avatar)}" alt="Tu foto de perfil actual" referrerpolicy="no-referrer">` : `<span>${esc(initials(u.name || '?').toUpperCase())}</span>`}</div>
    <p class="mini" style="text-align:center">${u.avatar ? 'Esta es tu foto actual (si entraste con Google, es la de tu cuenta). Puedes usarla o subir otra.' : 'Aún no tienes foto.'}</p>
    <button type="button" class="btn sec block" data-ob="photo">${ic('i-camera', 'sm')}${u.avatar ? 'Subir otra foto' : 'Subir mi foto'}</button>`;
  if (k === 'doc') return `<h2>Verifica tu identidad</h2><p class="hint">Sube tu cédula o RUC. Es obligatoria para publicar y para mostrar la insignia de identidad revisada.</p>
    ${S.doc ? `<div class="doc-row">${ic('i-shield', 'sm')}<div class="sx-grow"><b>${esc(docLabel(S.doc))}</b><small>${S.verif === 'ok' ? 'Verificado' : 'En revisión'}</small></div><button type="button" class="btn ghost sm" data-doc="view">Ver</button></div>
      <label class="linkbtn ob-change">Cambiar archivo<input type="file" data-doc-file accept="application/pdf,image/jpeg,image/png,image/webp" hidden></label>`
    : `<label class="upl" tabindex="0" role="button" aria-label="Subir cédula o RUC">${ic('i-upload', 'sm')}<span>Cédula o RUC (foto o PDF, hasta 5 MB)</span><input type="file" data-doc-file accept="application/pdf,image/jpeg,image/png,image/webp" hidden></label>`}
    <p class="mini">Solo tú (y un administrador de NidU) puede verla. Puedes verla o eliminarla después desde «Mi perfil».</p>`;
  if (k === 'plan') return `<h2>Plan Agente</h2><p class="hint">Publica arriendos ilimitados y llega directo a estudiantes foráneos.</p>
    <div class="switchrow" style="background:var(--gold-50)"><div class="t"><b>Plan Agente · $${PLAN_PRICE}/mes</b><small>Primer mes gratis (${PLAN_FREE_DAYS} días). En el siguiente paso verás cuándo se renueva y cómo cancelar.</small></div>${ic('i-star')}</div>
    ${consentBlock(S.accept ? { accepted: true, mkt: S.marketing } : null)}`;
  if (k === 'pago') return `<form class="ob-pay" data-form="pay" novalidate>${paymentBody()}</form>`;
  return '';
}

function paint() {
  const k = steps[at];
  const last = at === steps.length - 1;
  root.innerHTML = `<div class="ob-card" role="dialog" aria-modal="true" aria-labelledby="obT">
    <div class="ob-top"><img src="resources/icon.png" alt="" height="30"><img src="resources/word.png" alt="NidU" height="18"><span class="sp"></span><button type="button" class="linkbtn" data-ob="logout">Salir</button></div>
    <p class="ssobadge" id="obT">${ic('i-lock', 'xs')}Paso ${at + 1} de ${steps.length} · ${TITLES[k]}</p>
    <div class="ob-prog" aria-hidden="true"><i style="width:${((at + 1) / steps.length) * 100}%"></i></div>
    <div class="ob-body">${body(k)}</div>
    ${k === 'pago' ? '' : `<div class="ob-nav">${at ? '<button type="button" class="btn ghost" data-ob="back">Atrás</button>' : '<span></span>'}<button type="button" class="btn pri" data-ob="next">${last ? 'Terminar' : 'Continuar'}${ic('i-chev', 'sm')}</button></div>`}
  </div>`;
  if (k === 'pago') {
    const badge = root.querySelector('.ob-pay .ssobadge'); if (badge) badge.remove(); // el paso ya se muestra arriba
    const back = root.querySelector('[data-act="payBack"]');
    if (back) { back.removeAttribute('data-act'); back.dataset.ob = 'back'; back.textContent = 'Atrás'; if (!at) back.hidden = true; }
  }
  root.scrollTop = 0;
  root.querySelector('input:not([readonly]), button[data-ob="next"]')?.focus({ preventScroll: true });
}

function goNext() { if (at < steps.length - 1) { at++; paint(); } }

async function next() {
  const k = steps[at];
  if (k === 'datos') {
    const n = root.querySelector('#obName').value.trim(); const ph = root.querySelector('#obPhone').value.trim();
    const ok = [vfld('#obName', n.length > 1 && n.length <= 80), vfld('#obPhone', /^09\d{8}$/.test(ph))].every(Boolean);
    if (!ok) { toast('Revisa los campos marcados'); return; }
    const save = async () => {
      S.user.name = n; S.user.phone = ph;
      const { sb, uid } = session();
      if (sb && uid) await sb.from('profiles').update({ full_name: n }).eq('id', uid); // el teléfono lo sube store()
      store(); bump(); goNext();
    };
    if (ph === S.user.phone) { save(); return; }
    smsVerify(ph, save);
    return;
  }
  if (k === 'foto') { if (!S.user.avatar) { toast('Sube tu foto de perfil para continuar'); return; } goNext(); return; }
  if (k === 'doc') { if (!S.doc) { toast('Sube tu cédula o RUC para continuar'); return; } goNext(); return; }
  if (k === 'plan') {
    if (!consentCheck()) { toast('Debes aceptar la Política de privacidad y los Términos'); root.querySelector('#rgTerms')?.focus(); return; }
    const mkt = !!root.querySelector('#rgMkt')?.checked; const t = new Date().toISOString();
    S.accept = mkAccept(S.user.name, S.user.email, 'agente', mkt, t); S.marketing = mkt; S.marketingAt = mkt ? t : null;
    store(); goNext();
  }
}

function finishPay() {
  if (!payCheck()) return;
  S.payMethod = payMethodFrom();
  S.subscribed = true; S.subRenew = inDays(PLAN_FREE_DAYS).toISOString(); S.subUntil = null;
  finish();
}

function finish() {
  close();
  if (firstTime) S.tutorialPending = true;
  store(); bump();
  toast(`¡Listo, ${S.user.name.split(' ')[0]}! Tu cuenta de agente está completa`);
  go('agente');
}

function close() { root?.remove(); root = null; document.documentElement.classList.remove('ob-open'); }

export function openOnboarding() {
  steps = missing(); at = 0;
  if (!steps.length || root) return;
  firstTime = !S.accept;
  root = document.createElement('div');
  root.className = 'ob';
  document.body.append(root);
  document.documentElement.classList.add('ob-open');
  paint();
}

export function installAgentOnboard() {
  window.niduOnboard = { needed, open: openOnboarding, active: () => !!root };
  window.addEventListener('nidu:signedin', () => { if (needed()) setTimeout(openOnboarding, 50); });

  /* En el registro pendiente, el formulario de pago termina aquí (no en el registro con correo de public/js) */
  const origPay = window.submitPay;
  window.submitPay = (...a) => (root ? finishPay() : origPay(...a));

  document.addEventListener('click', (e) => {
    if (!root) return;
    const b = e.target.closest?.('[data-ob]'); if (!b || !root.contains(b)) return;
    e.preventDefault();
    const k = b.dataset.ob;
    if (k === 'next') next();
    if (k === 'back' && at > 0) { at--; paint(); }
    if (k === 'photo') window.niduAvatarModal?.(false);
    if (k === 'logout') { close(); const x = document.createElement('button'); x.dataset.act = 'logout'; x.hidden = true; document.body.append(x); x.click(); x.remove(); }
  });
  /* La foto o el documento cambiaron: se vuelve a pintar el paso */
  const repaint = () => { if (root && ['foto', 'doc'].includes(steps[at])) paint(); };
  window.addEventListener('nidu:avatar', repaint);
  window.addEventListener('nidu:doc', repaint);
}
