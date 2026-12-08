/* Errores sin detalles internos (v25): si algo falla, la persona ve un aviso amable y nunca rutas,
   nombres de funciones ni trazas. En desarrollo (npm run dev) se siguen viendo en la consola. */
const FRIENDLY = 'Algo no salió como esperábamos. Recarga la página; si se repite, avísanos en «Reportar un error».';
let last = 0;

function notify() {
  const now = Date.now();
  if (now - last < 4000) return; /* un solo aviso aunque fallen varias cosas a la vez */
  last = now;
  window.toast?.(FRIENDLY, 'error');
}

export function installErrorShield() {
  window.addEventListener('error', (e) => {
    if (e.target && e.target !== window) return; /* un recurso que no cargó (imagen, fuente): no es un error de la app */
    if (!import.meta.env.DEV) e.preventDefault();
    notify();
  });
  window.addEventListener('unhandledrejection', (e) => {
    if (!import.meta.env.DEV) e.preventDefault();
    notify();
  });
}

export const FRIENDLY_ERROR = FRIENDLY;
