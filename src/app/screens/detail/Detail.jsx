/* Detalle del arriendo (etapa 2): galería, menú de secciones fijo, bloques y tarjeta de precio. */
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import Gallery from './Gallery.jsx';
import SectionNav from './SectionNav.jsx';
import { Summary, CostBlock, SafetyBlock, ServicesBlock, RouteBlock, ReviewsBlock } from './blocks.jsx';
import { PriceCard, MobileBar } from './PriceCard.jsx';
import './detail.css';

function DetailView({ l }) {
  const d = G.km(l);
  return (
    <>
      <div className="crumb">
        <button type="button" data-act="go" data-v="explorar"><Icon name="i-back" cls="sm" />Volver a resultados</button>
        <span className="crumb-here">/ {l.zone}</span>
      </div>
      <Gallery l={l} />
      <div className="dgrid">
        <div className="dmain">
          <SectionNav />
          <Summary l={l} d={d} />
          <CostBlock l={l} d={d} />
          <SafetyBlock l={l} />
          <ServicesBlock l={l} />
          <RouteBlock l={l} />
          <ReviewsBlock l={l} />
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
