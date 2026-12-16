/* Teléfono de la cuenta (v27): un solo número por cuenta.
   - Sin número: se agrega y se verifica por SMS (simulado, como antes).
   - Con número: no se edita directo. «Cambiar» o «Eliminar» piden primero un código enviado a tu CORREO,
     para que nadie con acceso a tu sesión abierta pueda cambiarlo.
   Con cuenta real, Supabase envía el código (plantilla «Magic Link» con {{ .Token }}; correo por Brevo).
   En «Probar como…» no hay correo real: el código se muestra en pantalla.
   v28 · SMS: hoy el número NO se verifica de verdad (se aceptan números de prueba y el código SMS es simulado).
   FUTURO (SMS real): Supabase → Authentication → Sign In / Providers → Phone, con Twilio (Account SID, Auth Token y
   Message Service SID; cuestan por mensaje y van SOLO en Supabase). Después: sb.auth.updateUser({ phone: '+593…' })
   envía el SMS y sb.auth.verifyOtp({ phone, token, type: 'phone_change' }) lo confirma; el número verificado queda en
   auth.users.phone y se copia a profiles.phone. Formato E.164 (+5939XXXXXXXX). Alternativa: Twilio Verify desde una
   Edge Function (con hit_rate para limitar intentos). */
/* global S, store, toast, modal, mhead, closeModal, esc, ic, vfld, smsVerify */
import { bump } from '../store.js';
import { session } from '../cloud/account.js';
import { once } from '../cloud/once.js';
import { friendly } from '../cloud/client.js';

let demoCode = null;
let next = null; // qué hacer cuando el código es correcto
export const maskPhone = (p) => (p ? `${p.slice(0, 3)} ••• ${p.slice(-3)}` : '');

async function sendCode() {
  const { sb } = session();
  if (sb && S.user?.email) {
    const { error } = await sb.auth.signInWithOtp({ email: S.user.email, options: { shouldCreateUser: false } });
    if (error) { toast(friendly(error), 'error'); return false; }
    demoCode = null;
    return true;
  }
  demoCode = String(Math.floor(100000 + Math.random() * 900000));
  return true;
}

async function checkCode(code) {
  if (demoCode) return code === demoCode;
  const { sb } = session();
  const { error } = await sb.auth.verifyOtp({ email: S.user.email, token: code, type: 'email' });
  return !error;
}

function codeModal(what) {
  modal(`${mhead('Confirma que eres tú')}<div class="mb">
    <p style="color:var(--ink2)">Para ${what} te enviamos un código de 6 dígitos a <b>${esc(S.user.email)}</b>. Caduca en 1 hora.</p>
    ${demoCode ? `<div class="scam" style="margin-top:10px">${ic('i-shield', 'sm')}<div><b>Modo prueba:</b> no se envía correo. Tu código es <b>${demoCode}</b>.</div></div>` : ''}
    <div class="fld otpfld" style="margin-top:14px"><label id="ecLbl">Código del correo</label><div data-island="otp" data-target="ecCode" data-label="ecLbl"></div><input type="hidden" id="ecCode"><div class="errtxt">El código no es correcto o ya caducó.</div></div>
    <button type="button" class="btn ghost sm" data-ec-resend>Reenviar código</button>
  </div><div class="mf"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button type="button" class="btn pri" data-ec-ok>Confirmar</button></div>`);
}

async function start(what, then) {
  next = then;
  if (await sendCode()) codeModal(what);
}

function newNumberModal() {
  modal(`${mhead('Nuevo número')}<div class="mb"><div class="fld"><label for="npPhone">Número de teléfono</label>
    <input class="inp" id="npPhone" type="tel" inputmode="numeric" data-phone placeholder="0991234567" autocomplete="tel">
    <div class="errtxt">El teléfono debe tener exactamente 10 dígitos (solo números).</div></div>
    <p class="hint">Reemplaza al anterior: cada cuenta tiene un solo número.</p></div>
    <div class="mf"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button type="button" class="btn pri" data-ph-save>Verificar por SMS</button></div>`);
  setTimeout(() => document.getElementById('npPhone')?.focus(), 60);
}

async function saveRemote(v) {
  const { sb, uid } = session();
  if (sb && uid) await sb.from('profiles').update({ phone: v }).eq('id', uid);
}

export function installPhone() {
  window.addEventListener('click', (e) => {
    const t = e.target.closest?.('[data-ph-change], [data-ph-del], [data-ec-ok], [data-ec-resend], [data-ph-save]');
    if (!t) return;
    if (t.hasAttribute('data-ph-change')) once('ph', () => start('cambiar tu número', newNumberModal));
    if (t.hasAttribute('data-ph-del')) {
      once('ph', () => start('eliminar tu número', async () => {
        S.user.phone = null; store(); await saveRemote(null); closeModal(); bump();
        toast('Número eliminado. Puedes agregar otro cuando quieras.');
      }));
    }
    if (t.hasAttribute('data-ec-resend')) once('ecr', async () => { if (await sendCode()) toast(demoCode ? `Modo prueba: tu nuevo código es ${demoCode}` : 'Te enviamos otro código'); });
    if (t.hasAttribute('data-ec-ok')) {
      once('eco', async () => {
        const c = (document.getElementById('ecCode')?.value || '').trim();
        if (!/^\d{6}$/.test(c) || !(await checkCode(c))) { vfld('#ecCode', false); toast('El código no es correcto o ya caducó', 'error'); return; }
        const fn = next; next = null; demoCode = null; closeModal(); fn?.();
      });
    }
    if (t.hasAttribute('data-ph-save')) {
      const v = (document.getElementById('npPhone')?.value || '').trim();
      if (!/^\d{10}$/.test(v)) { vfld('#npPhone', false); toast('El teléfono debe tener exactamente 10 dígitos'); return; }
      smsVerify(v, async () => { S.user.phone = v; store(); await saveRemote(v); bump(); toast('Número actualizado'); });
    }
  }, true);
}
