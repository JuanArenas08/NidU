/* Conexión inestable (v26):
   - Aviso fijo y discreto mientras no hay internet; al volver, se suben los cambios pendientes.
   - Las peticiones al servidor tienen tiempo máximo (12 s) y las lecturas se reintentan una vez:
     una red lenta no deja la app «colgada».
   - Service worker: la app se guarda en el dispositivo y abre aunque no haya conexión (public/sw.js). */
/* global toast */
export function fetchWithTimeout(input, init = {}) {
  const method = (init.method || 'GET').toUpperCase();
  const attempt = () => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 12_000);
    if (init.signal) init.signal.addEventListener('abort', () => ctl.abort(), { once: true });
    return fetch(input, { ...init, signal: ctl.signal }).finally(() => clearTimeout(t));
  };
  /* Solo se reintentan lecturas: repetir un envío podría duplicarlo (los envíos usan client_ref). */
  return attempt().catch((err) => (method === 'GET' && navigator.onLine ? new Promise((r) => setTimeout(r, 1500)).then(attempt) : Promise.reject(err)));
}

function bar() {
  let b = document.getElementById('netBar');
  if (!b) {
    b = document.createElement('div');
    b.id = 'netBar'; b.className = 'netbar'; b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite');
    b.textContent = 'Sin conexión. Ves lo último guardado; tus cambios se subirán al volver el internet.';
    document.body.append(b);
  }
  return b;
}
export function installNetwork() {
  const sync = () => document.documentElement.classList.toggle('offline', !navigator.onLine);
  window.addEventListener('offline', () => { bar(); sync(); });
  window.addEventListener('online', () => { sync(); toast('Conexión recuperada'); });
  if (!navigator.onLine) { bar(); sync(); }

  /* El service worker solo en el sitio publicado o en localhost (no dentro de vistas previas). */
  const okHost = /\.github\.io$/.test(location.hostname) || ['localhost', '127.0.0.1'].includes(location.hostname);
  if ('serviceWorker' in navigator && okHost && window.self === window.top && !import.meta.env.DEV) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then((reg) => {
        /* Hay una versión nueva de NidU: se ofrece recargar (los datos de la cuenta no se pierden). */
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          w?.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) toast('Hay una versión nueva de NidU. Recarga la página para usarla.', 'info');
          });
        });
      }).catch(() => { /* sin service worker la app funciona igual, solo que necesita conexión */ });
    });
  }
}
