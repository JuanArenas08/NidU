/* Scroll suave con Lenis solo en la portada. Respeta "reducir movimiento". */
import Lenis from 'lenis';

const LANDING_HASHES = ['', 'inicio', 'como', 'beneficios', 'agentes', 'cierre'];
const onLanding = () => LANDING_HASHES.includes(location.hash.replace('#', ''));

export function startSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lenis = new Lenis({ smoothWheel: true, duration: 1.05 });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  const sync = () => (onLanding() ? lenis.start() : lenis.stop());
  addEventListener('hashchange', sync);
  sync();
  window.__lenis = lenis;
}
