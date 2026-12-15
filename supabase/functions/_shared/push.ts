// Envío de notificaciones push (Web Push con claves VAPID guardadas como secretos de Supabase).
import webpush from 'npm:web-push@3.6.7';
import { admin } from './http.ts';

let ready = false;
function setup() {
  if (ready) return true;
  const pub = Deno.env.get('VAPID_PUBLIC_KEY'), priv = Deno.env.get('VAPID_PRIVATE_KEY');
  if (!pub || !priv) return false;
  webpush.setVapidDetails('mailto:jparenas@espol.edu.ec', pub, priv);
  return (ready = true);
}

export type Push = { title: string; body: string; view?: string; tag?: string };

// Envía a todos los dispositivos de la persona. Las suscripciones vencidas (404/410) se borran.
export async function pushTo(userId: string, msg: Push) {
  if (!setup()) return { sent: 0, reason: 'sin claves VAPID' };
  const db = admin();
  const { data: subs } = await db.from('push_subscriptions').select('id, endpoint, p256dh, auth').eq('user_id', userId);
  let sent = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 3600 });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from('push_subscriptions').delete().eq('id', s.id);
    }
  }
  return { sent };
}
