/* Menú de secciones fijo (estilo panel): marca la sección visible con un indicador que se desliza. */
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import Icon from '../../icons/Icon.jsx';

export const SECTIONS = [
  ['d-resumen', 'Resumen', 'i-home'], ['costo', 'Costo', 'i-tag'], ['d-seguridad', 'Seguridad', 'i-shield'],
  ['d-servicios', 'Servicios', 'i-wifi'], ['rutas', 'Cómo llegar', 'i-bus'], ['d-opiniones', 'Opiniones', 'i-star'],
];

function useActiveSection() {
  const [active, setActive] = useState(SECTIONS[0][0]);
  useEffect(() => {
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      const visible = SECTIONS.map(([id]) => [id, seen.get(id)]).filter(([, top]) => top != null);
      if (visible.length) setActive(visible[0][0]);
    }, { rootMargin: '-140px 0px -55% 0px' });
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return [active, setActive];
}

export default function SectionNav() {
  const [active, setActive] = useActiveSection();
  const go = (id) => {
    setActive(id);
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 136, behavior: reduce ? 'auto' : 'smooth' });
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
