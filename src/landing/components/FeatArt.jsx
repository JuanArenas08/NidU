/* Ilustraciones propias de «Lo que necesitas saber antes de mudarte» (v24), en el mismo estilo que la galleta
   de cookies: formas simples con degradados de la marca (azul, dorado, azul marino), sin caras ni texto largo.
   Cada una tiene un solo movimiento corto al aparecer en pantalla y respeta «reducir movimiento». */
import { motion, useReducedMotion } from 'motion/react';

const VIEW = { once: true, margin: '-12% 0px' };
const EASE = [0.16, 1, 0.3, 1];

function Frame({ children, label }) {
  return (
    <svg className="lp-feat-svg" viewBox="0 0 160 110" role="img" aria-label={label}>
      <defs>
        <linearGradient id="fa-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4C8DFF" /><stop offset="1" stopColor="#0469E6" /></linearGradient>
        <linearGradient id="fa-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD66B" /><stop offset="1" stopColor="#F29A00" /></linearGradient>
        <linearGradient id="fa-card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E7EEFB" /></linearGradient>
      </defs>
      <ellipse cx="80" cy="101" rx="52" ry="5" fill="#000" opacity=".22" />
      {children}
    </svg>
  );
}

/* Precio justo: medidor con la aguja que llega a la zona verde y una etiqueta de precio */
export function ArtPrice() {
  const still = useReducedMotion();
  return (
    <Frame label="Medidor de precio en la zona justa">
      <path d="M30 86 A50 50 0 0 1 63 39" fill="none" stroke="#2BB673" strokeWidth="12" strokeLinecap="round" />
      <path d="M68 37 A50 50 0 0 1 102 42" fill="none" stroke="url(#fa-gold)" strokeWidth="12" strokeLinecap="round" />
      <path d="M107 46 A50 50 0 0 1 130 86" fill="none" stroke="#E5564A" strokeWidth="12" strokeLinecap="round" />
      <motion.g initial={still ? false : { rotate: 60 }} whileInView={{ rotate: -52 }} viewport={VIEW}
        transition={{ type: 'spring', stiffness: 70, damping: 9, delay: 0.2 }} style={{ originX: 0.5, originY: 1 }}>
        <path d="M80 86 L80 46" stroke="#EAF0FB" strokeWidth="5" strokeLinecap="round" />
      </motion.g>
      <circle cx="80" cy="86" r="9" fill="#EAF0FB" /><circle cx="80" cy="86" r="4" fill="#0B1B3F" />
      <motion.g initial={still ? false : { y: 8, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={VIEW} transition={{ duration: 0.6, ease: EASE, delay: 0.45 }}>
        <path d="M112 12 h30 a6 6 0 0 1 6 6 v16 a6 6 0 0 1-6 6 h-30 l-10 -14 z" fill="url(#fa-card)" />
        <circle cx="110" cy="26" r="2.6" fill="#0B1B3F" />
        <text x="129" y="31" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0B1B3F" fontFamily="inherit">$170</text>
      </motion.g>
    </Frame>
  );
}

/* Seguridad por zona: un mapa de manzanas con una zona marcada y un escudo que cae sobre ella */
export function ArtSafety() {
  const still = useReducedMotion();
  return (
    <Frame label="Mapa con una zona marcada como segura">
      <g transform="translate(18 26) skewX(-14)">
        <rect width="118" height="64" rx="10" fill="#132A55" />
        {[0, 1, 2, 3].map((c) => [0, 1].map((r) => (
          <rect key={`${c}${r}`} x={8 + c * 27} y={8 + r * 27} width="21" height="21" rx="4" fill={c === 1 && r === 0 ? '#2BB673' : '#21407A'} opacity={c === 1 && r === 0 ? 0.9 : 1} />
        )))}
        <path d="M0 36 H118" stroke="#3A5C9E" strokeWidth="3" />
      </g>
      <motion.g initial={still ? false : { y: -26, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={VIEW}
        transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.25 }}>
        <path d="M70 6 L92 14 V34 C92 48 82 56 70 61 C58 56 48 48 48 34 V14 Z" fill="url(#fa-blue)" />
        <path d="M60 33 l7 7 l13 -14" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </Frame>
  );
}

/* Costo real del mes: un recibo con tres líneas (arriendo, servicios, pasajes) y el total que se resalta */
export function ArtCost() {
  const still = useReducedMotion();
  const rows = [['#4C8DFF', 46], ['#FFB012', 34], ['#2BB673', 40]];
  return (
    <Frame label="Recibo con arriendo, servicios y pasajes sumados">
      <path d="M50 8 h60 v88 l-7.5 -5 l-7.5 5 l-7.5 -5 l-7.5 5 l-7.5 -5 l-7.5 5 l-7.5 -5 l-7.5 5 z" fill="url(#fa-card)" />
      {rows.map(([c, w], i) => (
        <motion.g key={c} initial={still ? false : { opacity: 0, x: -6 }} whileInView={{ opacity: 1, x: 0 }} viewport={VIEW}
          transition={{ duration: 0.45, ease: EASE, delay: 0.15 + i * 0.12 }}>
          <circle cx="62" cy={24 + i * 15} r="4" fill={c} />
          <rect x="70" y={21 + i * 15} width={w * 0.62} height="6" rx="3" fill="#B9C6DE" />
        </motion.g>
      ))}
      <path d="M58 68 H102" stroke="#B9C6DE" strokeWidth="2" strokeDasharray="3 4" />
      <motion.rect x="58" y="74" width="44" height="11" rx="5.5" fill="#0B1B3F" initial={still ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }}
        viewport={VIEW} transition={{ duration: 0.6, ease: EASE, delay: 0.6 }} style={{ originX: 0 }} />
      <motion.circle cx="120" cy="22" r="11" fill="url(#fa-gold)" initial={still ? false : { scale: 0 }} whileInView={{ scale: 1 }} viewport={VIEW}
        transition={{ type: 'spring', stiffness: 380, damping: 14, delay: 0.75 }} />
      <text x="120" y="26.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7A4A00" fontFamily="inherit">$</text>
    </Frame>
  );
}

/* Arriendo compartido: una casa con dos llaves en un mismo llavero */
export function ArtShared() {
  const still = useReducedMotion();
  return (
    <Frame label="Casa con dos llaves en un mismo llavero">
      <path d="M30 54 L62 30 L94 54 V92 a5 5 0 0 1-5 5 H35 a5 5 0 0 1-5-5 Z" fill="url(#fa-blue)" />
      <path d="M22 58 L62 28 L102 58" fill="none" stroke="#EAF0FB" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="44" y="66" width="13" height="13" rx="2.5" fill="#CFE0FF" /><rect x="67" y="66" width="13" height="13" rx="2.5" fill="#CFE0FF" />
      <motion.g initial={still ? false : { rotate: -24 }} whileInView={{ rotate: 0 }} viewport={VIEW}
        transition={{ type: 'spring', stiffness: 90, damping: 6, delay: 0.3 }} style={{ originX: 0.5, originY: 0 }}>
        <circle cx="122" cy="22" r="9" fill="none" stroke="#EAF0FB" strokeWidth="3.5" />
        <g transform="translate(112 30) rotate(18)"><circle cx="0" cy="10" r="8" fill="url(#fa-gold)" /><circle cx="0" cy="10" r="3" fill="#0B1B3F" /><rect x="-2.5" y="17" width="5" height="26" rx="2" fill="url(#fa-gold)" /><rect x="2" y="33" width="6" height="4" rx="1" fill="#F29A00" /><rect x="2" y="39" width="5" height="3.5" rx="1" fill="#F29A00" /></g>
        <g transform="translate(132 30) rotate(-16)"><circle cx="0" cy="10" r="8" fill="#EAF0FB" /><circle cx="0" cy="10" r="3" fill="#0B1B3F" /><rect x="-2.5" y="17" width="5" height="26" rx="2" fill="#EAF0FB" /><rect x="-8" y="33" width="6" height="4" rx="1" fill="#B9C6DE" /><rect x="-7" y="39" width="5" height="3.5" rx="1" fill="#B9C6DE" /></g>
      </motion.g>
    </Frame>
  );
}

/* Alertas: un teléfono con un aviso de «nuevo arriendo» que entra desde arriba */
export function ArtAlerts() {
  const still = useReducedMotion();
  return (
    <Frame label="Teléfono recibiendo un aviso de nuevo arriendo">
      <rect x="56" y="6" width="48" height="92" rx="11" fill="#0B1B3F" stroke="#3A5C9E" strokeWidth="2.5" />
      <rect x="61" y="13" width="38" height="78" rx="7" fill="#132A55" />
      <rect x="72" y="9" width="16" height="3" rx="1.5" fill="#3A5C9E" />
      <motion.g initial={still ? false : { y: -16, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={VIEW}
        transition={{ type: 'spring', stiffness: 240, damping: 16, delay: 0.3 }}>
        <rect x="30" y="26" width="100" height="30" rx="9" fill="url(#fa-card)" />
        <rect x="36" y="32" width="18" height="18" rx="5" fill="url(#fa-blue)" />
        <path d="M40 43 l5 -4.5 l5 4.5 v4 h-10 z" fill="#fff" />
        <rect x="59" y="34" width="42" height="5" rx="2.5" fill="#0B1B3F" />
        <rect x="59" y="43" width="58" height="4.5" rx="2.25" fill="#B9C6DE" />
      </motion.g>
      <motion.g initial={false} animate={still ? {} : { rotate: [0, 14, -12, 8, 0] }} transition={{ duration: 1.1, delay: 1, repeat: Infinity, repeatDelay: 3.5 }}
        style={{ originX: 0.5, originY: 0.1 }}>
        <path d="M120 86 c0-10 2-18 8-18 s8 8 8 18 z" fill="url(#fa-gold)" /><circle cx="128" cy="89" r="3" fill="#F29A00" />
      </motion.g>
    </Frame>
  );
}
