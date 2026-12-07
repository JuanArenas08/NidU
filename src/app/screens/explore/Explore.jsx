/* Explorar: lista de arriendos + mapa. Lee el estado global S; las acciones con data-act
   las sigue resolviendo public/js/app.js (modales de filtros, presupuesto, comparar) hasta su etapa. */
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import { useTick, bump } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import FilterBar from './FilterBar.jsx';
import Card from './Card.jsx';
import MapPane from './MapPane.jsx';
import CompareBar from './CompareBar.jsx';

const SORTS = [
  ['cerca', 'Más cercanos'], ['precio', 'Menor precio'], ['total', 'Menor costo real'],
  ['seguro', 'Mayor índice de seguridad (est.)'], ['valor', 'Mejor valorados'],
];
const LEGEND = [['good', 'Justo'], ['mid', 'Algo alto'], ['bad', 'Caro para ti']];

function Empty() {
  return (
    <motion.div className="empty" initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }}>
      <div className="ib"><Icon name="i-search" cls="lg" animateOnView /></div>
      <b>No hay arriendos con esos filtros</b>
      <p style={{ margin: '6px 0 14px' }}>Prueba ampliando el precio o la distancia.</p>
      <button className="btn sec sm" data-act="clearF">Limpiar filtros</button>
    </motion.div>
  );
}

export default function Explore() {
  useTick();
  const [showMap, setShowMap] = useState(false);
  const { S } = G;
  const U = G.UNIS[S.uni];
  const list = G.results();
  const n = list.length;

  const toggleMap = () => {
    const next = !showMap;
    document.getElementById('explore').classList.toggle('showmap', next);
    setShowMap(next);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <aside className="side">
        <div className="hd">
          <h2 id="rcount" aria-live="polite">
            <CountingNumber number={n} transition={{ stiffness: 140, damping: 22 }} /> arriendo{n === 1 ? '' : 's'} cerca de {U.n}
          </h2>
          <p>Comparados con tu presupuesto de <b style={{ color: 'var(--ink)' }}>${S.budget}/mes</b> · <a href="#explorar" data-act="budget">cambiar</a></p>
          <FilterBar />
          <div className="legend">
            {LEGEND.map(([k, t]) => <span key={k} title="Color del pin según tu presupuesto"><i style={{ background: `var(--pin-${k})` }} />{t}</span>)}
            <select value={S.f.sort} aria-label="Ordenar resultados" onChange={(e) => { S.f.sort = e.target.value; bump(); }}>
              {SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </div>
        </div>
        <motion.div className="list" id="rlist" layoutScroll>
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((l, i) => <Card key={l.id} l={l} i={i} />)}
          </AnimatePresence>
          {!n && <Empty />}
          <p className="aino">Los arriendos son de ejemplo. Las ilustraciones de habitaciones están generadas con IA y no son fotos reales.</p>
        </motion.div>
      </aside>
      <MapPane list={list} />
      <button className="btn dark maptoggle" type="button" onClick={toggleMap}>
        <Icon name={showMap ? 'i-list' : 'i-map'} cls="sm" /><span>{showMap ? 'Ver lista' : 'Ampliar mapa'}</span>
      </button>
      <CompareBar />
    </>
  );
}
