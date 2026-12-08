/* Índice con punto que rebota, basado en BounceSidebar de Rare UI (https://rareui.com/components/bouncesidebar),
   adaptado a NidU: sin Next ni Tailwind, color de la marca, y el punto viaja en arco hacia la sección que
   se está leyendo. Con movimiento reducido salta sin animar.
   Copyright (c) 2026 Swami Malode. Licencia MIT + Commons Clause License Condition v1.0 + Attribution:
   se usa dentro de NidU, no se revende ni redistribuye; se acredita con un enlace visible a
   https://rareui.com en Créditos y licencias. Este aviso no debe quitarse. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAnimate, useReducedMotion } from 'motion/react';
import { arc } from 'motion';

export default function BounceSidebar({ items, value = 0, onChange, title, className = '' }) {
  const [dot, animate] = useAnimate();
  const refs = useRef([]);
  const prevY = useRef(null);
  const [ready, setReady] = useState(false);
  const reduced = useReducedMotion();
  const SIZE = 6;

  const yOf = (i) => {
    const el = refs.current[i];
    if (!el) return null;
    const dpr = window.devicePixelRatio || 1;
    return Math.round((el.offsetTop + el.offsetHeight / 2 - SIZE / 2) * dpr) / dpr;
  };

  useLayoutEffect(() => {
    let cancelled = false;
    const snap = () => {
      const y = yOf(value);
      if (cancelled || y == null || !dot.current) return;
      animate(dot.current, { x: 0, y }, { duration: 0 });
      prevY.current = y;
      setReady(true);
    };
    snap();
    const raf = requestAnimationFrame(snap);
    document.fonts?.ready.then(snap);
    const ro = new ResizeObserver(snap);
    if (dot.current?.parentElement) ro.observe(dot.current.parentElement);
    return () => { cancelled = true; cancelAnimationFrame(raf); ro.disconnect(); };
  }, [items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const toY = yOf(value);
    if (toY == null || !dot.current) return;
    if (prevY.current === null || reduced) { animate(dot.current, { x: 0, y: toY }, { duration: 0 }); prevY.current = toY; return; }
    const delta = toY - prevY.current;
    prevY.current = toY;
    if (delta === 0) return;
    const path = arc({ strength: Math.min(0.8, 14 / Math.abs(delta)), direction: delta > 0 ? 'ccw' : 'cw' });
    animate(dot.current, { x: 0, y: toY }, { duration: 0.25, ease: 'easeOut', path });
  }, [value, reduced, animate, dot]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <nav className={`bsb ${className}`.trim()} aria-label={title}>
      {title && <p className="bsb-title">{title}</p>}
      <ul className="bsb-list">
        <span ref={dot} aria-hidden="true" className="bsb-dot" style={{ width: SIZE, height: SIZE, opacity: ready ? 1 : 0 }} />
        {items.map((label, i) => (
          <li key={`${i}-${label}`} ref={(el) => { refs.current[i] = el; }}>
            <button type="button" className="bsb-item" data-active={i === value} aria-current={i === value ? 'location' : undefined} onClick={() => onChange?.(i)}>
              {label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
