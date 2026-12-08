/* Ilustración de "Quiénes somos": la ciudad, un bus que pasa, la casa de NidU (techo en forma de birrete)
   y tres estudiantes que llegan. Todo se mueve solo, en bucle suave; con "reducir movimiento" queda quieto. */
import { motion } from 'motion/react';

const loop = (duration, delay = 0) => ({ duration, delay, ease: 'easeInOut', repeat: Infinity });

function Student({ x, body, pack, delay, phone }) {
  return (
    <motion.g animate={{ y: [0, -5, 0] }} transition={loop(1.4, delay)}>
      <g transform={`translate(${x} 268)`}>
        <rect x="-15" y="12" width="13" height="34" rx="6" fill={pack} />
        <rect x="-12" y="8" width="26" height="46" rx="12" fill={body} />
        <circle cx="1" cy="-6" r="13" fill="var(--art-skin)" />
        <path d="M-12 -9a13 13 0 0 1 26 0c-6-5-18-5-26 0Z" fill="var(--art-hair)" />
        <rect x="-8" y="52" width="7" height="22" rx="3.5" fill="var(--art-navy)" />
        <rect x="3" y="52" width="7" height="22" rx="3.5" fill="var(--art-navy)" />
        {phone && <rect x="12" y="20" width="8" height="13" rx="2" fill="var(--art-navy)" />}
      </g>
    </motion.g>
  );
}

export default function TeamArt() {
  return (
    <div className="lp-art lp-art-team" aria-hidden="true">
      <svg viewBox="0 0 560 420" role="presentation">
        <defs>
          <linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--art-sky1)" /><stop offset="1" stopColor="var(--art-sky2)" />
          </linearGradient>
          <clipPath id="tclip"><rect width="560" height="420" rx="28" /></clipPath>
        </defs>
        <g clipPath="url(#tclip)">
          <rect width="560" height="420" fill="url(#tsky)" />
          <motion.circle cx="452" cy="86" r="34" fill="var(--gold)" animate={{ scale: [1, 1.06, 1], opacity: [1, 0.9, 1] }} transition={loop(4)} style={{ transformOrigin: '452px 86px' }} />
          {[[90, 70, 0], [300, 48, 1.5]].map(([cx, cy, d]) => (
            <motion.g key={cx} animate={{ x: [0, 26, 0] }} transition={loop(12, d)}>
              <ellipse cx={cx} cy={cy} rx="46" ry="14" fill="var(--art-cloud)" />
              <ellipse cx={cx + 22} cy={cy - 9} rx="24" ry="14" fill="var(--art-cloud)" />
            </motion.g>
          ))}
          {/* Edificios de la ciudad con ventanas que se encienden */}
          {[[18, 170, 70, 'var(--art-b1)'], [92, 130, 58, 'var(--art-b2)'], [154, 190, 80, 'var(--art-b1)'], [392, 150, 64, 'var(--art-b2)'], [460, 120, 82, 'var(--art-b1)']].map(([x, y, w, f], bi) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height={330 - y} rx="6" fill={f} />
              {Array.from({ length: Math.floor((330 - y - 30) / 26) }).map((_, r) => [0, 1].map((c) => (
                <motion.rect key={`${r}-${c}`} x={x + 12 + c * (w / 2 - 6)} y={y + 16 + r * 26} width={w / 2 - 20} height="12" rx="2" fill="var(--art-win)"
                  animate={{ opacity: [0.35, 1, 0.35] }} transition={loop(3 + ((r + c + bi) % 3), (r * 0.4 + c * 0.7 + bi * 0.3) % 2.5)} />
              )))}
            </g>
          ))}
          {/* Casa de NidU: techo en forma de birrete con borla dorada */}
          <g transform="translate(232 170)">
            <rect x="18" y="62" width="124" height="98" rx="10" fill="var(--blue)" />
            <path d="M0 64 80 26l80 38-80 26Z" fill="var(--art-navy)" />
            <motion.g animate={{ rotate: [0, 8, -6, 0] }} transition={loop(3)} style={{ transformOrigin: '130px 56px' }}>
              <path d="M130 56v34" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" />
              <circle cx="130" cy="94" r="6" fill="var(--gold)" />
            </motion.g>
            <rect x="64" y="104" width="32" height="56" rx="6" fill="var(--art-door)" />
            <rect x="34" y="84" width="22" height="20" rx="3" fill="var(--art-win)" />
            <rect x="104" y="84" width="22" height="20" rx="3" fill="var(--art-win)" />
          </g>
          {/* Calle y bus que pasa */}
          <rect y="330" width="560" height="30" fill="var(--art-walk)" />
          <rect y="360" width="560" height="60" fill="var(--art-road)" />
          <motion.g animate={{ x: [-150, 620] }} transition={{ duration: 9, ease: 'linear', repeat: Infinity, repeatDelay: 1.2 }}>
            <g transform="translate(0 364)">
              <rect width="118" height="40" rx="10" fill="var(--blue)" />
              {[10, 38, 66].map((x) => <rect key={x} x={x} y="8" width="22" height="14" rx="3" fill="var(--art-win)" />)}
              <rect x="94" y="8" width="16" height="22" rx="3" fill="var(--art-win)" />
              <circle cx="26" cy="42" r="7" fill="var(--art-navy)" /><circle cx="92" cy="42" r="7" fill="var(--art-navy)" />
            </g>
          </motion.g>
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={20 + i * 100} y="414" width="50" height="4" rx="2" fill="var(--art-line)" />)}
          <Student x={110} body="var(--gold)" pack="var(--art-navy)" delay={0} />
          <Student x={160} body="var(--blue)" pack="var(--art-b2)" delay={0.25} phone />
          <Student x={420} body="var(--art-navy)" pack="var(--gold)" delay={0.5} />
        </g>
      </svg>
    </div>
  );
}
