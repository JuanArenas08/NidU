// Crea el pago del Plan Agente en Stripe (modo prueba) y devuelve la página de pago de Stripe.
// - El precio lo pone el servidor (nunca el navegador).
// - client_ref evita cobros dobles: si llega dos veces, se devuelve el mismo pago.
// - La tarjeta se escribe en la página de Stripe: NidU nunca ve el número.
import Stripe from 'npm:stripe@17';
import { admin, allowed, cors, json, userOf } from '../_shared/http.ts';

const PRICES = { suscripcion: { cents: 500, name: 'Plan Agente NidU (1 mes)' } } as const;
const SITE = Deno.env.get('SITE_URL') ?? 'https://juanarenas08.github.io/NidU/';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'Método no permitido' }, 405);
  const user = await userOf(req);
  if (!user) return json(req, { error: 'Sesión no válida' }, 401);
  if (!(await allowed(`checkout:${user.id}`, 5, 600))) return json(req, { error: 'Demasiados intentos' }, 429);

  let body: { concept?: string; client_ref?: string } = {};
  try { body = await req.json(); } catch (_) { /* cuerpo vacío */ }
  const concept = body.concept === 'suscripcion' ? 'suscripcion' : null;
  const ref = /^[0-9a-f-]{36}$/i.test(body.client_ref ?? '') ? body.client_ref! : null;
  if (!concept || !ref) return json(req, { error: 'Datos no válidos' }, 400);

  const db = admin();
  const { data: prof } = await db.from('profiles').select('role').eq('id', user.id).single();
  if (prof?.role !== 'agente') return json(req, { error: 'Solo para agentes' }, 403);

  const { data: prev } = await db.from('payments').select('id, stripe_session_id, status').eq('client_ref', ref).maybeSingle();
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { apiVersion: '2025-02-24.acacia' });
  if (prev?.stripe_session_id) {
    const s = await stripe.checkout.sessions.retrieve(prev.stripe_session_id);
    return json(req, { url: s.url, status: prev.status });
  }
  const p = PRICES[concept];
  const { data: pay, error } = await db.from('payments')
    .insert({ user_id: user.id, concept, amount_cents: p.cents, client_ref: ref }).select('id').single();
  if (error) return json(req, { error: 'No se pudo crear el pago' }, 500);

  const s = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: p.cents, product_data: { name: p.name } } }],
    customer_email: user.email,
    client_reference_id: user.id,
    metadata: { payment_id: String(pay.id), concept },
    success_url: `${SITE}?pago=ok&ps={CHECKOUT_SESSION_ID}#agente`,
    cancel_url: `${SITE}?pago=cancelado#agente`,
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
  }, { idempotencyKey: ref });
  await db.from('payments').update({ stripe_session_id: s.id }).eq('id', pay.id);
  return json(req, { url: s.url });
});
