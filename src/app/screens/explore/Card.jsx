/* Tarjeta de arriendo. Clases y data-* iguales a las de antes: el resaltado con el mapa,
   abrir (openL), favorito (fav) y comparar (cmp) siguen funcionando con app.js. */
import { motion } from 'motion/react';
import { G } from '../../legacy.js';
import { EASE, blurIn } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';
import { Stars } from '../../kit/Rating.jsx'; /* Peek Rating de React Bits */

const OPINION = { good: 'Opinión: segura', mid: 'Opinión: precaución', bad: 'Opinión: riesgosa de noche' };
const ZONE_TONE = { bad: 'var(--bad-ink)', good: 'var(--good-ink)' };


export default function Card({ l, i }) {
  const { S } = G;
  const U = G.UNIS[S.uni];
  const d = G.km(l), f = G.fair(l.price), z = G.zfair(l.price, l.zone), rt = G.rating(l), c = G.cost(l);
  const zc = G.zoneStudent(l.zone);
  const sf = G.safety(l.zone);
  const zone = zc.avg != null
    ? { k: zc.k, icon: 'i-users', text: OPINION[zc.k], title: `Seguridad según ${zc.n} opiniones de estudiantes` }
    : { k: sf.k, icon: 'i-shield', text: sf.lab };
  const fav = S.fav.has(l.id), cmp = S.cmp.has(l.id);

  return (
    <motion.div layout="position" className="card" data-act="openL" data-id={l.id} data-hov={l.id} role="button" tabIndex={0}
      {...blurIn} transition={{ duration: 0.42, ease: EASE, delay: Math.min(i, 8) * 0.035 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }} whileTap={{ scale: 0.985 }}>
      <div className="th">
        <div className="thimg" dangerouslySetInnerHTML={{ __html: G.thumb(l) }} />
        {l.isNew && <span className="tag tnew">Nuevo</span>}
        {G.isDemoL(l) && <span className="tag tdemo" title="Arriendo de ejemplo del prototipo (no es real)">Ejemplo</span>}
        {l.vph && <span className="tag blue vph" title="Fotos revisadas"><Icon name="i-camera" cls="xs" /><span className="vph-t">Fotos revisadas</span></span>}
      </div>
      <div className="cbody">
        <h4>{l.t}</h4>
        <div className="meta"><Icon name="i-pin" cls="xs" />{l.zone} · {d} km de {U.n}</div>
        <div className="meta2">
          <span className="trip"><Icon name={d < 0.9 ? 'i-walk' : 'i-bus'} cls="xs" />{G.how(d)}</span>
          <span className={`sbadge ${zone.k}`} title={zone.title}><Icon name={zone.icon} cls="xs" />{zone.text}</span>
          {rt && <span><Stars v={rt.avg} /> {rt.avg} ({rt.n})</span>}
        </div>
        <div className="pr">
          <span className="price">${l.price}<small>/mes</small></span>
          <span className={`badge ${f.k}`}>{f.s}</span>
          {l.rented && <span className="badge occ">Ocupado</span>}
        </div>
        <div className="sub2">
          <span title="Arriendo + servicios no incluidos + pasajes">≈ <b style={{ color: 'var(--ink2)' }}>${c.tot}</b> costo real/mes</span>
          <span style={{ color: ZONE_TONE[z.k] || 'var(--ink2)' }}>{z.s}</span>
        </div>
      </div>
      <button type="button" className={`fav ${fav ? 'on' : ''}`} data-act="fav" data-id={l.id} aria-label="Favorito" aria-pressed={fav}>
        <Icon name="i-heart" cls="sm" />
      </button>
      <button type="button" className={`cmpb ${cmp ? 'on' : ''}`} data-act="cmp" data-id={l.id} aria-label={cmp ? "Quitar de comparar" : "Agregar a comparar"} title={cmp ? "Quitar de comparar" : "Agregar a comparar"} aria-pressed={cmp}>
        <Icon name="i-cmp" cls="sm" />
      </button>
    </motion.div>
  );
}
