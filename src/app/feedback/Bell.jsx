/* Campana de notificaciones basada en NotificationBell de Rare UI
   (https://rareui.com/components/notificationbell), adaptada a NidU: sin Radix ni Tailwind, colores de
   la marca y textos en español. La campana se balancea y el badalejo la sigue cuando llegan avisos
   nuevos; el número rueda como un contador. Al tocarla abre el menú de avisos de public/js (data-act).
   Copyright (c) 2026 Swami Malode. Licencia MIT + Commons Clause License Condition v1.0 + Attribution:
   se usa dentro de NidU, no se revende ni redistribuye; se acredita con un enlace visible a
   https://rareui.com en Créditos y licencias. Este aviso no debe quitarse. */
import { useEffect, useRef } from 'react';
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'motion/react';
import { bump, useTick } from '../store.js';
import { G } from '../legacy.js';

const ICON = 0.5; const BADGE = 0.42; const FONT = 0.24; const PAD = 0.09; const ORBIT = 0.9;
const SWING_SPRING = { type: 'spring', stiffness: 220, damping: 10, mass: 1, restDelta: 0.01 };
const CLAPPER_SPRING = { stiffness: 300, damping: 14, mass: 1 };
const COLUMN_SPRING = { stiffness: 400, damping: 30, mass: 0.9 };
const ENTER_SPRING = { type: 'spring', stiffness: 600, damping: 20 };
const FADE = { duration: 0.15 };
const IMPULSE = 500; const MAX_VELOCITY = 900; const BURST = 5; const CLAPPER_SWEEP = 13; const CLAPPER_VELOCITY = 450;
const WINDOW = 3; const LAG = 2; const ROLL_FADE = 34; const ROLL_VELOCITY = 9;
const clamp = (v, l) => Math.max(-l, Math.min(l, v));
const digitOf = (v) => ((v % 10) + 10) % 10;

/* La barra superior se vuelve a pintar a menudo: el último total vive aquí para que la campana
   suene solo cuando de verdad llegan avisos nuevos. */
const memory = { last: null };

function useBellRing(total, reduced) {
  const swing = useMotionValue(0);
  const vel = useVelocity(swing);
  const lag = useTransform(vel, [-CLAPPER_VELOCITY, 0, CLAPPER_VELOCITY], [CLAPPER_SWEEP, 0, -CLAPPER_SWEEP], { clamp: true });
  const clapper = useSpring(lag, CLAPPER_SPRING);
  const ringing = useRef(null);
  useEffect(() => {
    const prev = memory.last ?? total;
    memory.last = total;
    const delta = total - prev;
    if (delta <= 0 || reduced) return;
    const weight = 0.7 + (0.6 * Math.min(delta, BURST)) / BURST;
    const moving = swing.getVelocity();
    const along = moving > 1 ? 1 : -1;
    ringing.current = animate(swing, 0, { ...SWING_SPRING, velocity: clamp(moving + along * IMPULSE * weight, MAX_VELOCITY) });
  }, [total, reduced, swing]);
  useEffect(() => () => ringing.current?.stop(), []);
  return { swing, clapper };
}

function BellIcon({ side, swing, clapper }) {
  return (
    <motion.svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true" width={side} height={side} style={{ rotate: swing, transformOrigin: '50% 12%' }}>
      <path fillRule="evenodd" clipRule="evenodd" fillOpacity={0.55} d="M3.5 6.5C3.5 3.46279 5.96279 1 9 1C12.0372 1 14.5 3.46279 14.5 6.5V10.75C14.5 11.4408 15.0592 12 15.75 12C16.1642 12 16.5 12.3358 16.5 12.75C16.5 13.1642 16.1642 13.5 15.75 13.5H2.25C1.83579 13.5 1.5 13.1642 1.5 12.75C1.5 12.3358 1.83579 12 2.25 12C2.94079 12 3.5 11.4408 3.5 10.75V6.5Z" />
      <motion.path style={{ rotate: clapper, transformBox: 'fill-box', transformOrigin: '50% 0%' }} d="M10.2 15H7.80099C7.64999 15 7.50799 15.068 7.41299 15.185C7.31799 15.302 7.28099 15.456 7.31199 15.603C7.48499 16.425 8.17999 17 9.00099 17C9.82199 17 10.517 16.425 10.69 15.603C10.721 15.456 10.684 15.302 10.589 15.185C10.494 15.068 10.351 15 10.2 15Z" />
    </motion.svg>
  );
}

function DigitColumn({ value, reduced }) {
  const position = useSpring(value, COLUMN_SPRING);
  const y = useTransform(position, (p) => `${-p * 100}%`);
  const velocity = useVelocity(position);
  const mask = useTransform(velocity, (v) => {
    const fade = Math.min(ROLL_FADE, (Math.abs(v) / ROLL_VELOCITY) * ROLL_FADE);
    return `linear-gradient(to bottom, transparent 0%, #000 ${fade}%, #000 ${100 - fade}%, transparent 100%)`;
  });
  useEffect(() => {
    const gap = value - position.get();
    if (Math.abs(gap) > LAG) position.jump(value - Math.sign(gap) * LAG);
    if (reduced) position.jump(value); else position.set(value);
  }, [value, reduced, position]);
  return (
    <motion.span className="nb-col" style={{ maskImage: reduced ? undefined : mask, WebkitMaskImage: reduced ? undefined : mask }}>
      <motion.span className="nb-roll" style={{ y }}>
        {Array.from({ length: WINDOW * 2 + 1 }, (_, i) => {
          const tile = value - WINDOW + i;
          return <span key={tile} style={{ top: `${tile * 100}%` }}>{digitOf(tile)}</span>;
        })}
      </motion.span>
    </motion.span>
  );
}

function CountBadge({ total, max, size, reduced }) {
  const side = size * BADGE;
  const inset = size / 2 - (ORBIT * size * Math.SQRT1_2) / 2 - side / 2;
  const clamped = total > max;
  const places = clamped ? 0 : String(total).length;
  return (
    <AnimatePresence initial={false}>
      {total > 0 && (
        <motion.span key="badge" layout={!reduced} aria-hidden="true" className="nb-badge"
          style={{ top: inset, right: inset, height: side, minWidth: side, paddingInline: size * PAD, fontSize: size * FONT }}
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={reduced ? FADE : ENTER_SPRING}>
          <span className="nb-digits">
            {clamped ? `${max}+` : Array.from({ length: places }, (_, i) => {
              const place = places - 1 - i;
              return <DigitColumn key={place} value={Math.floor(total / 10 ** place)} reduced={reduced} />;
            })}
          </span>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/* Avisos sin ver: los que llegaron después de la última vez que se abrió la campana. */
const unseen = () => {
  const n = G.notifList().length;
  const S = G.S;
  if (S.notifSeen == null) S.notifSeen = 0;
  return Math.max(0, n - S.notifSeen);
};

export default function BellIsland() {
  useTick();
  const reduced = useReducedMotion() ?? false;
  const total = unseen();
  const { swing, clapper } = useBellRing(total, reduced);
  const size = 44;
  const open = () => { G.S.notifSeen = G.notifList().length; memory.last = 0; setTimeout(bump, 0); };
  return (
    <button type="button" className="nbell" data-act="bell" onClick={open} style={{ width: size, height: size }}
      aria-label={total > 0 ? `Notificaciones, ${total} sin leer` : 'Notificaciones'}>
      <BellIcon side={size * ICON} swing={swing} clapper={clapper} />
      <CountBadge total={total} max={99} size={size} reduced={reduced} />
    </button>
  );
}
