// Avisos de Stripe (webhook). Se verifica la firma: nadie puede fingir un pago llamando a esta dirección.
// Cada aviso se procesa una sola vez (tabla webhook_events), aunque Stripe lo reenvíe.
import Stripe from 'npm:stripe@17';
import { admin } from '../_shared/http.ts';
import { pushTo } from '../_shared/push.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { apiVersion: '2025-02-24.acacia' });
const crypto = Stripe.createSubtleCryptoProvider();

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });
  const sig = req.headers.get('stripe-signature');
  const raw = await req.text();
  let ev: Stripe.Event;
  try {
    ev = await stripe.webhooks.constructEventAsync(raw, sig!, Deno.env.get('STRIPE_WEBHOOK_SECRET')!, undefined, crypto);
  } catch (_) {
    return new Response('Firma no válida', { status: 400 });
  }
  const db = admin();
  const { data: fresh } = await db.from('webhook_events').insert({ id: ev.id, type: ev.type }).select('id').maybeSingle();
  if (!fresh) return new Response('ya procesado', { status: 200 });

  if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') {
    const s = ev.data.object as Stripe.Checkout.Session;
    if (s.payment_status !== 'paid') return new Response('pendiente', { status: 200 });
    const { data: pay } = await db.from('payments')
      .update({ status: 'pagado', updated_at: new Date().toISOString() })
      .eq('stripe_session_id', s.id).neq('status', 'pagado').select('user_id, concept').maybeSingle();
    if (pay?.concept === 'suscripcion') {
      const { data: st } = await db.from('user_state').select('data').eq('user_id', pay.user_id).maybeSingle();
      const until = new Date(Date.now() + 30 * 864e5).toISOString();
      const data = { ...(st?.data ?? {}), subscribed: true, subUntil: null, subRenew: until };
      await db.from('user_state').upsert({ user_id: pay.user_id, data, updated_at: new Date().toISOString() });
      await pushTo(pay.user_id, { title: 'Pago confirmado', body: 'Tu Plan Agente está activo por 30 días.', view: 'agente', tag: 'pago' });
    }
  }
  if (ev.type === 'checkout.session.expired' || ev.type === 'checkout.session.async_payment_failed') {
    const s = ev.data.object as Stripe.Checkout.Session;
    await db.from('payments').update({ status: 'fallido', updated_at: new Date().toISOString() }).eq('stripe_session_id', s.id).eq('status', 'pendiente');
  }
  return new Response('ok', { status: 200 });
});
