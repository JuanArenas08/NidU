/* Ilustración propia para «Eliminar cuenta»: la casita de NidU con su birrete, un poco triste.
   Parpadea, le cae una lágrima y flota un signo de pregunta. Hecha con SVG y motion; respeta «reducir movimiento». */
import { motion, useReducedMotion } from 'motion/react';

export default function ByeArt() {
  const still = useReducedMotion();
  const loop = (t) => (still ? { duration: 0 } : { duration: t, repeat: Infinity, ease: 'easeInOut' });
  return (
    <svg className="byeart" viewBox="0 0 200 140" role="img" aria-label="La casita de NidU, triste, preguntando si de verdad te vas">
      <ellipse cx="100" cy="128" rx="58" ry="7" fill="var(--line)" />
      <motion.g animate={still ? {} : { rotate: [-2, 2, -2] }} transition={loop(3.2)} style={{ originX: '100px', originY: '126px' }}>
        {/* casa */}
        <path d="M58 70 L100 38 L142 70 V122 a6 6 0 0 1-6 6 H64 a6 6 0 0 1-6-6 Z" fill="#0469E6" />
        <path d="M48 74 L100 34 L152 74" className="art-roof" fill="none" stroke="#07275C" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        {/* birrete */}
        <path className="art-cap" d="M70 30 L100 18 L130 30 L100 42 Z" fill="#07275C" />
        <path className="art-cap" d="M84 36 v8 c0 5 32 5 32 0 v-8" fill="#07275C" />
        <motion.g animate={still ? {} : { rotate: [0, 10, 0] }} transition={loop(2.4)} style={{ originX: '128px', originY: '30px' }}>
          <path d="M128 30 v16" stroke="#FFB012" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="128" cy="48" r="4" fill="#FFB012" />
        </motion.g>
        {/* cara: cejas tristes, ojos que parpadean, boca hacia abajo */}
        <path d="M78 76 l12 -4 M122 76 l-12 -4" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <motion.g animate={still ? {} : { scaleY: [1, 1, 0.1, 1, 1] }} transition={{ ...loop(3.6), times: [0, 0.45, 0.5, 0.55, 1] }}
          style={{ originY: '86px' }}>
          <circle cx="86" cy="86" r="4.5" fill="#fff" />
          <circle cx="114" cy="86" r="4.5" fill="#fff" />
        </motion.g>
        <path d="M88 108 q12 -9 24 0" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        {/* lágrima */}
        <motion.path d="M84 93 q-3.5 5 0 7.5 q3.5 -2.5 0 -7.5 Z" fill="#9FD2FF"
          animate={still ? { opacity: 1 } : { y: [0, 0, 16], opacity: [0, 1, 0] }} transition={{ ...loop(2.8), times: [0, 0.3, 1] }} />
      </motion.g>
      {/* signo de pregunta */}
      <motion.text x="160" y="52" fontSize="30" fontWeight="800" fill="#FFB012" fontFamily="inherit"
        animate={still ? {} : { y: [0, -6, 0], rotate: [-6, 6, -6] }} transition={loop(2.6)} style={{ originX: '168px', originY: '42px' }}>?</motion.text>
    </svg>
  );
}
