/* Menú de secciones fijo (estilo panel): marca la sección visible con un indicador que se desliza. */
import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import Icon from '../../icons/Icon.jsx';

export const SECTIONS = [
  ['d-resumen', 'Resumen', 'i-home'], ['costo', 'Costo', 'i-tag'], ['d-seguridad', 'Seguridad', 'i-shield'],
  ['d-servicios', 'Servicios', 'i-wifi'], ['rutas', 'Cómo llegar', 'i-bus'], ['d-opiniones', 'Opiniones', 'i-star'],
];

const LINE = 150; /* bajo la barra superior y el menú fijo */

/* Sección activa según la posición del scroll (no por intersecciones, que parpadeaban).
   Al hacer clic se fija la sección elegida hasta que el desplazamiento termina o la persona hace scroll. */
function useActiveSection() {
  const [active, setActive] = useState(SECTIONS[0][0]);
  const lock = useRef(null);
  useEffect(() => {
    let frame = 0;
    const compute = () => {
      frame = 0;
      if (lock.current) return;
      /* Como en RailTOC: cerca del final la línea de lectura baja, así las últimas secciones
         (que no pueden subir hasta arriba) también se marcan. */
      const view = window.innerHeight;
      const remaining = Math.max(0, document.documentElement.scrollHeight - view - window.scrollY);
      const anchor = LINE + Math.max(0, view - LINE - remaining);
      let current = SECTIONS[0][0];
      SECTIONS.forEach(([id]) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= anchor) current = id;
      });
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(compute); };
    const release = () => { if (lock.current) { clearTimeout(lock.current.timer); lock.current = null; } };
    const onEnd = () => { if (lock.current) { clearTimeout(lock.current.timer); lock.current = null; } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scrollend', onEnd);
    ['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, release, { passive: true }));
    compute();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('scrollend', onEnd);
      ['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, release));
    };
  }, []);
  const pin = (id) => {
    if (lock.current) clearTimeout(lock.current.timer);
    lock.current = { id, timer: setTimeout(() => { lock.current = null; }, 1200) };
    setActive(id);
  };
  return [active, pin];
}

export default function SectionNav() {
  const [active, pin] = useActiveSection();
  const go = (id) => {
    pin(id);
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - (LINE - 10)), behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <nav className="dnav" aria-label="Secciones del arriendo">
      {SECTIONS.map(([id, label, icon]) => (
        <button key={id} type="button" className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined} onClick={() => go(id)}>
          {active === id && <motion.span layoutId="dnav-pill" className="dnav-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          <Icon name={icon} cls="sm" /><span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
