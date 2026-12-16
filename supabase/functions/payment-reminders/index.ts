// Recordatorios de pago por correo (v28). La llama pg_cron una vez al día (migración 004); no la llama el navegador.
// - Seguridad: solo responde si trae el encabezado x-cron-secret igual al secreto CRON_SECRET (no usa sesión de usuario).
// - Lee los arriendos activos de user_state.data->'rent' (mismo modelo que src/app/rentflow/rental.js).
// - Avisos: 15 días antes, 3 días antes, el día del pago y 1 día después si sigue sin pagar. reminder_log evita repetirlos.
// - Envío: API de Brevo (https://api.brevo.com/v3/smtp/email) con los secretos BREVO_API_KEY y BREVO_SENDER.
// - Fechas en hora de Ecuador. El reloj «Simular: avanzar…» del prototipo NO afecta al servidor: aquí manda la fecha real.
// FUTURO: cuando el arriendo viva en tablas propias (rentals/rental_members) se lee de ahí en vez del JSON;
//         también se podría avisar por push (función push-test / _shared/push.ts) o por SMS (Twilio).
import { admin } from '../_shared/http.ts';

type Member = { n: string; me?: boolean; amount: number; joinedISO: string; paid?: Record<string, boolean>; exitISO?: string };
type Rent = { lid: number; sinceISO: string; endISO?: string | null; members: Member[] };

const DAY = 864e5;
const ecToday = () => { const d = new Date(Date.now() - 5 * 3600e3); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const dateOnly = (iso: string) => { const d = new Date(new Date(iso).getTime() - 5 * 3600e3); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const addMonths = (t: number, n: number) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, d.getUTCDate()); };
const fmt = (t: number) => new Date(t).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', timeZone: 'UTC' });

function sameSecret(a: string, b: string) {
  if (!a || a.length !== b.length) return false;
  let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

// Qué aviso toca hoy para esta persona (o ninguno)
function reminderFor(r: Rent, m: Member, today: number) {
  const since = dateOnly(r.sinceISO);
  let cur = 0; while (addMonths(since, cur + 1) <= today) cur++;
  const from = (() => { let i = 0; const j = dateOnly(m.joinedISO); while (addMonths(since, i + 1) <= j) i++; return i; })();
  const owed: number[] = []; for (let i = from; i <= cur; i++) if (!m.paid?.[i]) owed.push(i);
  const next = addMonths(since, cur + 1);
  if (owed.length) {
    const due = Math.max(addMonths(since, owed[0]), dateOnly(m.joinedISO));
    const late = Math.round((today - due) / DAY);
    if (late === 0) return { kind: 'd0', due, text: `Hoy vence tu pago de $${m.amount}.` };
    if (late === 1) return { kind: 'late', due, text: `Tu pago de $${m.amount} del ${fmt(due)} está atrasado.` };
    return null;
  }
  const left = Math.round((next - today) / DAY);
  if (left === 15) return { kind: 'd15', due: next, text: `Tu próximo pago de $${m.amount} es el ${fmt(next)} (en 15 días).` };
  if (left === 3) return { kind: 'd3', due: next, text: `Faltan 3 días para tu pago de $${m.amount} (${fmt(next)}).` };
  return null;
}

async function sendMail(to: string, name: string, text: string) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': Deno.env.get('BREVO_API_KEY')!, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'NidU', email: Deno.env.get('BREVO_SENDER')! },
      to: [{ email: to, name }],
      subject: 'Recordatorio de pago · NidU',
      htmlContent: `<p>Hola, ${name.split(' ')[0].replace(/[<>&"]/g, '')}:</p><p>${text}</p><p>Puedes pagar tu parte desde tu perfil en NidU.</p><p style="color:#667">Recibes este correo porque tienes un arriendo activo en NidU.</p>`,
    }),
  });
  return res.ok;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });
  if (!sameSecret(req.headers.get('x-cron-secret') ?? '', Deno.env.get('CRON_SECRET') ?? '')) return new Response('No autorizado', { status: 401 });
  if (!Deno.env.get('BREVO_API_KEY') || !Deno.env.get('BREVO_SENDER')) return new Response('Falta configurar Brevo', { status: 500 });

  const db = admin();
  const today = ecToday();
  // Se leen los documentos y se filtra aquí (evita depender de la sintaxis de filtros JSON de PostgREST).
  const { data: all, error } = await db.from('user_state').select('user_id, data').limit(2000);
  if (error) {
    console.error('payment-reminders: lectura', error);
    // Solo lo ve quien tiene el secreto del cron: ayuda a diagnosticar sin exponer datos.
    return new Response(JSON.stringify({ ok: false, error: error.message, code: error.code }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
  const rows = (all ?? []).filter((x) => x.data?.rent).map((x) => ({ user_id: x.user_id, rent: x.data.rent }));

  let sent = 0;
  for (const row of rows) {
    const r = row.rent as Rent;
    const m = r?.members?.find((x) => x.me);
    if (!r || !m || (r.endISO && dateOnly(r.endISO) <= today)) continue;
    const rem = reminderFor(r, m, today);
    if (!rem) continue;
    // Se anota primero: si ya existía (otro día o reintento), no se manda de nuevo.
    const ins = await db.from('reminder_log').insert({ user_id: row.user_id, due_date: new Date(rem.due).toISOString().slice(0, 10), kind: rem.kind });
    if (ins.error) continue;
    const { data: u } = await db.auth.admin.getUserById(row.user_id);
    if (!u?.user?.email) continue;
    if (await sendMail(u.user.email, m.n, rem.text)) sent++;
    if (sent >= 300) break; // tope por día (plan gratuito de Brevo: 300 correos/día)
  }
  return new Response(JSON.stringify({ ok: true, sent }), { headers: { 'Content-Type': 'application/json' } });
});
