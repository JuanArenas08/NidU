/* Curva compartida con la portada. */
export { EASE } from '../landing/motion.js';

/* Entrada con desenfoque de movimiento (motion blur) para listas y paneles. */
export const blurIn = {
  initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
  exit: { opacity: 0, scale: 0.97, filter: 'blur(6px)', transition: { duration: 0.2 } },
};
