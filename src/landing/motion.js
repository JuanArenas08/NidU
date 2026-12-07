/* Curva y variantes compartidas: un solo lenguaje de movimiento en toda la portada. */
export const EASE = [0.16, 1, 0.3, 1];

export const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-10% 0px' },
  transition: { duration: 0.8, ease: EASE, delay },
});
