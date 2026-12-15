// Elimina la cuenta de quien la pide y TODO lo asociado:
// 1) sus archivos (fotos de arriendos y documentos), 2) su usuario. La base de datos borra en cascada
// perfil, datos sincronizados, arriendos, favoritos, visitas, mensajes, opiniones, pagos y suscripciones push.
import { admin, allowed, cors, json, userOf } from '../_shared/http.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'Método no permitido' }, 405);
  const user = await userOf(req);
  if (!user) return json(req, { error: 'Sesión no válida' }, 401);
  if (!(await allowed(`delete:${user.id}`, 3, 3600))) return json(req, { error: 'Demasiados intentos' }, 429);

  const db = admin();
  for (const bucket of ['listing-photos', 'documents']) {
    const { data: files } = await db.storage.from(bucket).list(user.id, { limit: 1000 });
    if (files?.length) await db.storage.from(bucket).remove(files.map((f) => `${user.id}/${f.name}`));
  }
  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) return json(req, { error: 'No se pudo eliminar' }, 500);
  await db.from('security_events').insert({ user_id: user.id, kind: 'account_deleted', detail: {} });
  return json(req, { ok: true });
});
