// «Probar notificación»: envía un aviso de prueba solo a quien lo pide (máximo 3 por hora).
import { allowed, cors, json, userOf } from '../_shared/http.ts';
import { pushTo } from '../_shared/push.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'Método no permitido' }, 405);
  const user = await userOf(req);
  if (!user) return json(req, { error: 'Sesión no válida' }, 401);
  if (!(await allowed(`push-test:${user.id}`, 3, 3600))) return json(req, { error: 'Demasiados intentos' }, 429);
  const r = await pushTo(user.id, { title: 'NidU', body: 'Las notificaciones funcionan en este dispositivo.', view: 'inicio', tag: 'test' });
  return json(req, r);
});
