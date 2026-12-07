/* Icono animado: los trazos se dibujan al entrar en pantalla y se repiten al pasar el mouse.
   Trazos de Lucide (ISC). Solo anima pathLength/opacity: barato para el navegador. */
import { useState } from 'react';
import { motion } from 'motion/react';
import { ICONS } from './icons.js';
import { EASE } from '../motion.js';

const TAGS = { path: motion.path, circle: motion.circle, rect: motion.rect, line: motion.line, polyline: motion.polyline, ellipse: motion.ellipse };

export default function AnimatedIcon({ name, size = 28, className = '', stroke = 2 }) {
  const [run, setRun] = useState(0);
  const parts = ICONS[name] || [];
  return (
    <motion.svg
      key={run}
      viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      className={className}
      initial="hidden" whileInView="shown" viewport={{ once: run === 0, margin: '-8% 0px' }}
      onHoverStart={() => setRun((r) => r + 1)}
    >
      {parts.map(([tag, attrs], i) => {
        const Tag = TAGS[tag] || motion.path;
        return (
          <Tag
            key={i} {...attrs}
            variants={{
              hidden: { pathLength: 0, opacity: 0 },
              shown: { pathLength: 1, opacity: 1, transition: { duration: 0.9, ease: EASE, delay: 0.08 * i } },
            }}
          />
        );
      })}
    </motion.svg>
  );
}
