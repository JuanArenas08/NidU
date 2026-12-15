/* Scroll suave con Lenis solo en la portada. Respeta "reducir movimiento".
   Lenis se crea al entrar a la portada y se destruye al salir: si solo se pausara (stop),
   seguiría bloqueando la rueda del mouse en el resto de la app. Tampoco toma el scroll de
   ventanas emergentes ni de listas con su propio scroll. */
import Lenis from 'lenis';

const LANDING_HASHES = ['', 'inicio', 'como', 'beneficios', 'agentes', 'cierre'];
const onLanding = () => LANDING_HASHES.includes(location.hash.replace('#', ''));
const SKIP = '.ov, .modal, .menu, [data-lenis-prevent]';

let lenis = null;
let frame = 0;

function start() {
  if (lenis) return;
  lenis = new Lenis({ smoothWheel: true, duration: 1.05, prevent: (node) => !!node.closest?.(SKIP) });
  const raf = (t) => { lenis?.raf(t); frame = requestAnimationFrame(raf); };
  frame = requestAnimationFrame(raf);
  window.__lenis = lenis;
}

function stop() {
  if (!lenis) return;
  cancelAnimationFrame(frame);
  lenis.destroy();
  lenis = null;
  window.__lenis = null;
}

export function startSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection?.saveData) return; /* «Ahorro de datos» del teléfono: sin animación de scroll (menos batería) */
  const sync = () => (onLanding() ? start() : stop());
  addEventListener('hashchange', sync);
  sync();
}
