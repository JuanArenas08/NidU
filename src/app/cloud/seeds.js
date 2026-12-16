/* Datos de ejemplo vs. cuentas reales (v28.1).
   - «Probar como…» y las dos cuentas de prueba (prueba.estudiante y prueba.agente) muestran los ejemplos del prototipo:
     avisos, mensajes, visitas, amigos, historial.
   - Cualquier otra cuenta real empieza VACÍA: solo ve lo que ella misma hizo (lo guardado en user_state).
   Los arriendos publicados por otros agentes (el catálogo) se ven igual para todos: son el «mercado» de ejemplo.
   En producción no habría ejemplos: todo vendría de la base de datos. */
/* global S, DEMO_HIST */

export const SEED_EMAILS = ['prueba.estudiante@espol.edu.ec', 'prueba.agente@nidu.test'];
export const isSeedEmail = (e) => SEED_EMAILS.includes(String(e || '').toLowerCase());

let seed = null;
const clone = (x) => JSON.parse(JSON.stringify(x));

/* Se guarda una copia de los ejemplos al arrancar, antes de que cualquier cuenta los cambie */
export function captureSeeds() {
  if (seed) return;
  seed = {
    notifAgent: clone(S.notifAgent || []), notifStudent: clone(S.notifStudent || []),
    chats: clone(S.chats || []), visits: clone(S.visits || []), friends: [...(S.friends || [])],
    frReqs: clone(S.frReqs || []),
  };
}

/* Después de cargar la cuenta real: snap = lo que había guardado en el servidor (o {} si es nueva) */
export function applyAccountSeeds(email, snap = {}) {
  if (!seed) return;
  if (isSeedEmail(email)) {
    if (!snap.na) S.notifAgent = clone(seed.notifAgent);
    if (!snap.ns) S.notifStudent = clone(seed.notifStudent);
    if (!snap.chats?.length) S.chats = clone(seed.chats);
    if (!snap.visits?.length) S.visits = clone(seed.visits);
    if (!snap.friends?.length) S.friends = new Set(seed.friends);
    if (!snap.fr) S.frReqs = clone(seed.frReqs);
    if (!snap.hist?.length && typeof DEMO_HIST !== 'undefined' && !S.user?.role?.startsWith('agente')) S.myHistory = clone(DEMO_HIST);
    return;
  }
  if (!snap.na) S.notifAgent = [];
  if (!snap.ns) S.notifStudent = [];
  if (!snap.fr) S.frReqs = [];
}

/* Al salir de una cuenta real, «Probar como» vuelve a tener sus ejemplos */
export function restoreSeeds() {
  if (!seed) return;
  S.notifAgent = clone(seed.notifAgent); S.notifStudent = clone(seed.notifStudent);
  S.frReqs = clone(seed.frReqs);
}
