/* Evitar que una misma operación se ejecute dos veces por accidente (doble clic, doble Enter, red lenta).
   - once(clave, fn): mientras fn no termine, otra llamada con la misma clave devuelve la misma promesa.
   - Doble clic: un segundo clic en el mismo botón de acción en menos de 700 ms se ignora.
   El servidor también lo impide: cada envío lleva un client_ref único (ver supabase/migrations/002). */
const running = new Map();
export function once(key, fn) {
  if (running.has(key)) return running.get(key);
  const busy = [...document.querySelectorAll('form [type=submit], [data-busy-key]')].filter((b) => b.offsetParent);
  busy.forEach((b) => { b.disabled = true; b.setAttribute('aria-busy', 'true'); });
  const p = Promise.resolve().then(fn).finally(() => {
    running.delete(key);
    busy.forEach((b) => { if (b.isConnected) { b.disabled = false; b.removeAttribute('aria-busy'); } });
  });
  running.set(key, p);
  return p;
}

/* Clave única para un envío (idempotencia en la base de datos). */
export const clientRef = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`.replace(/\./g, ''));

/* Acciones que crean, envían, pagan o borran algo. */
const COMMIT = /(send|pay|publish|save|del|confirm|book|report|invite|accept|submit|create|visit|resub|sub[A-Z]|logout|wipe)/i;

/* Formularios que envían o cobran algo de una vez (no los pasos de un asistente). */
const SEND_FORMS = new Set(['contact', 'review', 'zone', 'pay', 'setup', 'newpw', 'sso', 'login']);

export function installDoubleClickGuard() {
  const last = new WeakMap();
  window.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-act], button[type=submit]');
    if (!b || !e.isTrusted) return;          // los clics que hace el propio código no cuentan
    if (b.dataset.act && !COMMIT.test(b.dataset.act)) return; // +/−, estrellas, pestañas… sí se pueden repetir
    if (!b.dataset.act && !SEND_FORMS.has(b.form?.dataset.form)) return; // «Siguiente» de los asistentes sí
    const t = performance.now();
    if (t - (last.get(b) || 0) < 700) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    last.set(b, t);
  }, true);
}
