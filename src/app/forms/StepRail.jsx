/* Riel de etapas basado en RailTOC de Rare UI (https://rareui.com/components/railtoc), adaptado a NidU:
   en vez de seguir el scroll, el avión viaja a la etapa actual del registro; gira al retroceder, el tramo
   recorrido se rellena y las etapas completas se marcan. Clases propias en lugar de Tailwind.
   Copyright (c) 2026 Swami Malode. Licencia MIT + Commons Clause License Condition v1.0 + Attribution:
   se usa dentro de NidU, no se revende ni redistribuye; se acredita con un enlace visible a
   https://rareui.com en Créditos y licencias. Este aviso no debe quitarse. */
import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useSpring } from 'motion/react';

const PLANE = 'M12 2 20.5 21 12 17.5 3.5 21z';
const TRAVEL_SPRING = { stiffness: 140, damping: 26, mass: 0.6 };
const TURN_SPRING = { stiffness: 260, damping: 30 };
const RAIL_X = 7;

export default function StepRail({ steps, current, onSelect, title = 'Tu registro', tone = 'light', className = '', free = false, kicker = (i) => `Paso ${i + 1}` }) {
  const reduce = useReducedMotion();
  const rows = useRef([]);
  const [ys, setYs] = useState([]);
  const y = useSpring(0, reduce ? { duration: 0 } : TRAVEL_SPRING);
  const turn = useSpring(180, reduce ? { duration: 0 } : TURN_SPRING);
  const prev = useRef(null);

  useLayoutEffect(() => {
    const measure = () => setYs(rows.current.map((r) => (r ? r.offsetTop + r.offsetHeight / 2 : 0)));
    measure();
    const ro = new ResizeObserver(measure);
    rows.current.forEach((r) => r && ro.observe(r));
    return () => ro.disconnect();
  }, [steps.length]);

  useLayoutEffect(() => {
    if (!ys.length) return;
    const target = ys[current] ?? 0;
    if (prev.current === null) y.jump(target); else y.set(target);
    turn.set(current >= (prev.current ?? current) ? 180 : 0); /* hacia abajo al avanzar, hacia arriba al volver */
    prev.current = current;
  }, [current, ys, y, turn]);

  const top = ys[0] ?? 0;
  const bottom = ys[ys.length - 1] ?? 0;
  const filled = ys.length > 1 ? ((ys[current] ?? top) - top) / (bottom - top || 1) : 0;

  return (
    <nav className={`srail srail-${tone} ${free ? 'srail-free' : ''} ${className}`.trim()} aria-label={title}>
      <p className="srail-title">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M2 4h12M2 8h8M2 12h10" /></svg>
        {title}
      </p>
      <ol className="srail-list">
        {ys.length > 0 && (
          <>
            <span className="srail-line" style={{ top, height: bottom - top }} aria-hidden="true" />
            <motion.span className="srail-fill" style={{ top, height: bottom - top, transformOrigin: '50% 0%' }}
              animate={{ scaleY: filled }} transition={reduce ? { duration: 0 } : { type: 'spring', ...TRAVEL_SPRING }} aria-hidden="true" />
            <motion.span className="srail-plane" style={{ y, rotate: turn }} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16"><path d={PLANE} fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
            </motion.span>
          </>
        )}
        {steps.map((label, i) => {
          const state = i < current ? 'done' : i === current ? 'active' : 'todo';
          const canGo = onSelect && (free ? i !== current : i < current);
          return (
            <li key={label} ref={(el) => { rows.current[i] = el; }} data-state={state}>
              <span className="srail-dot" style={{ left: RAIL_X - 4 }} aria-hidden="true" />
              <button type="button" className="srail-btn" disabled={!canGo} aria-current={state === 'active' ? 'step' : undefined}
                onClick={() => canGo && onSelect(i)}>
                {kicker && <small>{kicker(i)}</small>}{label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
