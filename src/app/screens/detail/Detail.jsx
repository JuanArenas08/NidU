/* Detalle del arriendo: galería, menú de secciones (estático), resumen con lo esencial, «Más detalles»
   plegable y tarjeta de precio. v24: menos texto de golpe, enfocado en precio y acción. */
import { useEffect, useState } from 'react';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import Gallery from './Gallery.jsx';
import SectionNav from './SectionNav.jsx';
import { Summary } from './blocks.jsx';
import Details from './Details.jsx';
import { PriceCard, MobileBar } from './PriceCard.jsx';
import './detail.css';

/* Abre un apartado de «Más detalles» y se desplaza hasta él (desde las pestañas o «Costo real estimado»). */
function useSections() {
  const [open, setOpen] = useState([]);
  const goTo = (id) => {
    if (id !== 'd-resumen') setOpen((o) => (o.includes(id) ? o : [...o, id]));
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84), behavior: reduce ? 'auto' : 'smooth' });
    });
  };
  useEffect(() => {
    const on = (e) => goTo(e.detail);
    window.addEventListener('nidu:sec', on);
    return () => window.removeEventListener('nidu:sec', on);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { open, setOpen, goTo };
}

function DetailView({ l }) {
  const d = G.km(l);
  const sec = useSections();
  return (
    <>
      <div className="crumb">
        <button type="button" data-act="go" data-v={G.S.backTo || 'explorar'}><Icon name="i-back" cls="sm" />{G.S.backTo === 'mensajes' ? 'Volver a mensajes' : 'Volver a resultados'}</button>
        <span className="crumb-here">/ {l.zone}</span>
      </div>
      <Gallery l={l} />
      <div className="dgrid">
        <div className="dmain">
          <SectionNav onGo={sec.goTo} />
          <Summary l={l} d={d} />
          <Details l={l} d={d} open={sec.open} setOpen={sec.setOpen} />
        </div>
        <PriceCard l={l} />
      </div>
      <MobileBar l={l} />
    </>
  );
}

export default function Detail() {
  useTick();
  const l = G.S.sel;
  return l ? <DetailView key={l.id} l={l} /> : null;
}
