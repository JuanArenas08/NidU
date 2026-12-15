/* Pagos (Stripe, modo prueba) y notificaciones push (v26). Solo con sesión real de Supabase. */
/* global S, toast, ic, modal, mhead, closeModal */
import { session, reloadState } from './account.js';
import { once, clientRef } from './once.js';
import { friendly } from './client.js';

const CFG = window.NIDU_CONFIG || {};
export const stripeOn = () => !!(CFG.payments && CFG.payments.stripe && session().uid);

/* ---------- pagos ---------- */
export function checkout(concept) {
  return once('checkout', async () => {
    const { sb } = session();
    if (!sb) return;
    if (!navigator.onLine) { toast('Necesitas conexión para pagar', 'error'); return; }
    let ref = sessionStorage.getItem(`nidu-ref-${concept}`);   // el mismo pago si se pulsa otra vez
    if (!ref) { ref = clientRef(); sessionStorage.setItem(`nidu-ref-${concept}`, ref); }
    const { data, error } = await sb.functions.invoke('create-checkout', { body: { concept, client_ref: ref } });
    if (error || !data?.url) { toast(friendly(error), 'error'); return; }
    location.assign(data.url);  // página de pago de Stripe: la tarjeta nunca pasa por NidU
  });
}

/* Al volver de Stripe: esperar la confirmación del webhook (no se confía en la dirección de regreso). */
async function afterCheckout() {
  const q = new URLSearchParams(location.search);
  const st = q.get('pago');
  if (!st) return;
  const ps = q.get('ps');
  history.replaceState(null, '', location.pathname + location.hash);
  if (st !== 'ok' || !ps) { toast('Pago cancelado. No se cobró nada.', 'info'); return; }
  toast('Confirmando tu pago…', 'info');
  for (let i = 0; i < 12; i++) {
    const { sb } = session();
    if (sb) {
      const { data } = await sb.from('payments').select('status').eq('stripe_session_id', ps).maybeSingle();
      if (data?.status === 'pagado') {
        ['suscripcion', 'deposito'].forEach((c) => sessionStorage.removeItem(`nidu-ref-${c}`));
        await reloadState(); toast('¡Pago confirmado! Tu Plan Agente está activo por 30 días.'); return;
      }
      if (data?.status === 'fallido') { toast('El pago no se completó.', 'error'); return; }
    }
    await new Promise((r) => setTimeout(r, 2500));
  }
  toast('Tu pago se está procesando. Te avisaremos cuando se confirme.', 'info');
}

/* ---------- notificaciones push ---------- */
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!CFG.push?.vapidPublicKey;
const b64 = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
async function currentSub() { const reg = await navigator.serviceWorker.getRegistration(); return reg && reg.pushManager.getSubscription(); }

async function pushToggle() {
  const { sb, uid } = session();
  if (!sb || !uid) return;
  const sub = await currentSub();
  if (sub) {
    await sb.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
    await sub.unsubscribe();
    toast('Notificaciones desactivadas en este dispositivo'); return;
  }
  /* El permiso se pide SOLO aquí, al tocar el botón. */
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('No diste permiso de notificaciones. Puedes activarlo en el candado junto a la dirección.', 'info'); return; }
  const reg = await navigator.serviceWorker.ready;
  const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(CFG.push.vapidPublicKey) });
  const j = s.toJSON();
  const { error } = await sb.from('push_subscriptions').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' });
  if (error) { await s.unsubscribe(); toast(friendly(error), 'error'); return; }
  modal(`${mhead('Notificaciones activadas')}<div class="mb"><p>Te avisaremos de pagos y novedades importantes en este dispositivo.</p></div><div class="mf"><button class="btn ghost" data-act="close">Listo</button><button class="btn pri" data-push-test>Enviar una de prueba</button></div>`);
}

export function installExtras() {
  /* Menú de la cuenta: con cuenta real se quita «Cambiar a … (demo)» (el rol lo fija el servidor)
     y se agrega el interruptor de notificaciones. */
  const orig = window.acctMenu;
  if (orig) {
    window.acctMenu = function acctMenuCloud() {
      let h = orig();
      if (!session().uid) return h;
      h = h.replace(/<button class="mi" data-act="switchRole">[\s\S]*?<\/button>/, '');
      if (pushOk()) h = h.replace('<button class="mi mout"', `<button class="mi" data-push-toggle>${ic('i-bell', 'sm')}Notificaciones<span class="mval" data-push-state>…</span></button><button class="mi mout"`);
      setTimeout(async () => { const el = document.querySelector('[data-push-state]'); if (el) el.textContent = (await currentSub()) ? 'Activadas' : 'Desactivadas'; }, 0);
      return h;
    };
  }
  window.addEventListener('click', (e) => {
    if (e.target.closest?.('[data-push-toggle]')) { once('push', () => pushToggle().catch((err) => toast(friendly(err), 'error'))); }
    if (e.target.closest?.('[data-push-test]')) {
      once('pushtest', async () => {
        const { sb } = session();
        const { data, error } = await sb.functions.invoke('push-test', { method: 'POST' });
        closeModal();
        toast(error ? friendly(error) : data?.sent ? 'Notificación enviada' : 'No se pudo enviar (¿claves VAPID configuradas?)', error || !data?.sent ? 'error' : undefined);
      });
    }
  });
  setTimeout(afterCheckout, 1500);
}
