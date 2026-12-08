/* Seguridad por zona (etapa 3): resumen, filtro por etiqueta y tarjetas con barra de puntaje. */
import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';
import { Kpi, ScreenHead, Stars, rise } from './shared.jsx';

const FILTERS = [['all', 'Todas'], ['good', 'Seguras'], ['mid', 'Precaución'], ['bad', 'Riesgosas']];

function ZoneCard({ d, i }) {
  const c = G.zoneComments(d.z).slice(0, 2);
  const pct = d.avg != null ? (d.avg / 5) * 100 : 0;
  return (
    <motion.article layout className={`blk sx-zone tone-${d.k}`} {...rise(i)}>
      <div className="sx-row sx-top">
        <div className="sx-grow">
          <h3>{d.z}</h3>
          <small>{d.n} {d.n === 1 ? 'opinión' : 'opiniones'} de estudiantes</small>
        </div>
        <span className={`badge ${d.k}`}>{d.lab}</span>
      </div>
      <div className="sx-score">
        <b>{d.avg != null ? d.avg.toFixed(1) : '—'}</b><span>/ 5</span>
        <div className="sx-bar" role="img" aria-label={d.avg != null ? `Puntaje ${d.avg} de 5` : 'Sin puntaje'}>
          <motion.i initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 + i * 0.04 }} />
        </div>
      </div>
      {c.length ? (
        <ul className="sx-quotes">
          {c.map((o, k) => (
            <li key={k}>
              <div className="sx-row"><b>{o.who}</b><small>{o.h || ''}</small><Stars v={o.r} /></div>
              <p>{o.t}</p>
            </li>
          ))}
        </ul>
      ) : <p className="sx-muted">Aún no hay comentarios de esta zona.</p>}
      <button type="button" className="btn sec sm sx-push" data-act="zoneOpine" data-z={d.z}><Icon name="i-edit" cls="sm" />Dar mi opinión de la zona</button>
    </motion.article>
  );
}

export default function Zones() {
  useTick();
  const [f, setF] = useState('all');
  const zones = [...new Set(G.L.map((l) => l.zone))];
  const data = zones.map((z) => ({ z, ...G.zoneStudent(z) })).sort((a, b) => (b.avg || 0) - (a.avg || 0));
  const shown = f === 'all' ? data : data.filter((d) => d.k === f);
  const ops = data.reduce((a, d) => a + d.n, 0);
  const safe = data.filter((d) => d.k === 'good').length;

  return (
    <div className="sx">
      <ScreenHead title="Seguridad por zona, según estudiantes"
        sub="Cada zona se califica con las reseñas y opiniones de estudiantes que han vivido ahí. El promedio define su etiqueta, y esa etiqueta aparece en cada arriendo de la zona." />

      <div className="sx-kpis three">
        <Kpi icon="i-map" value={data.length} label="Zonas evaluadas" i={1} />
        <Kpi icon="i-shield" value={safe} label="Seguras según estudiantes" tone="good" i={2} />
        <Kpi icon="i-msg" value={ops} label="Opiniones en total" tone="gold" i={3} />
      </div>

      <LayoutGroup>
        <div className="sx-seg" role="tablist" aria-label="Filtrar zonas por etiqueta">
          {FILTERS.map(([k, t]) => {
            const n = k === 'all' ? data.length : data.filter((d) => d.k === k).length;
            return (
              <button key={k} type="button" role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>
                {f === k && <motion.span layoutId="sxSeg" className="sx-seg-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="sx-seg-t">{t} <small>{n}</small></span>
              </button>
            );
          })}
        </div>
        <div className="zgrid sx-zgrid">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((d, i) => <ZoneCard key={d.z} d={d} i={i} />)}
          </AnimatePresence>
        </div>
        {!shown.length && <p className="sx-muted">No hay zonas con esta etiqueta por ahora.</p>}
      </LayoutGroup>
      <p className="mini sx-foot">La etiqueta combina las opiniones de estudiantes. El índice NidU de cada arriendo también considera iluminación, vigilancia (EAS/UPC) y reportes de fuentes públicas.</p>
    </div>
  );
}
