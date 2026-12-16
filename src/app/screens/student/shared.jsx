/* Piezas comunes de las pantallas del estudiante (etapa 3): encabezado, KPI, avatar, miniatura y vacío.
   Las acciones con data-act las sigue resolviendo app.js (modales, guardar, invitar). */
import { motion } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';

export { Stars } from '../detail/blocks.jsx';

/* Entrada escalonada con desenfoque de movimiento para listas y tarjetas. */
export const rise = (i = 0) => ({
  initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
  exit: { opacity: 0, scale: 0.97, filter: 'blur(6px)', transition: { duration: 0.18 } },
  transition: { duration: 0.42, ease: EASE, delay: Math.min(i, 8) * 0.05 },
});

export function ScreenHead({ title, sub, children }) {
  return (
    <>
      <div className="crumb">
        <button type="button" data-act="go" data-v="explorar"><Icon name="i-back" cls="sm" />Volver a explorar</button>
      </div>
      <motion.header className="ahead sx-head" {...rise(0)}>
        <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
        {children && <div className="sx-head-act">{children}</div>}
      </motion.header>
    </>
  );
}

/* Tarjeta de indicador estilo panel: ícono, número animado y etiqueta. */
export function Kpi({ icon, value, label, tone = 'blue', decimals = 0, i = 0 }) {
  return (
    <motion.div className={`sx-kpi tone-${tone}`} {...rise(i)}>
      <span className="sx-kpi-ic"><Icon name={icon} cls="sm" /></span>
      <div>
        <b><CountingNumber number={value} decimalPlaces={decimals} inView inViewOnce transition={{ stiffness: 120, damping: 30 }} /></b>
        <small>{label}</small>
      </div>
    </motion.div>
  );
}

/* src: foto de perfil (v28). Sin foto se muestran las iniciales. */
export const Avatar = ({ name, col = '#0469E6', size = 42, src }) => (
  <span className="sx-av" style={{ '--av': col, width: size, height: size, fontSize: Math.round(size * 0.32) }} aria-hidden="true">
    {src ? <img src={src} alt="" width={size} height={size} referrerPolicy="no-referrer" /> : G.initials(name).toUpperCase()}
  </span>
);

export const Thumb = ({ l, size = 48 }) => (
  <span className="sx-th" style={{ width: size, height: size }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: G.thumb(l) }} />
);

export function Empty({ icon, title, text }) {
  return (
    <motion.div className="blk" {...rise(1)}>
      <div className="empty">
        <div className="ib"><Icon name={icon} cls="lg" /></div>
        <b>{title}</b>
        <p style={{ margin: '6px 0 14px' }}>{text}</p>
        <button type="button" className="btn pri sm" data-act="go" data-v="explorar"><Icon name="i-map" cls="sm" />Explorar arriendos</button>
      </div>
    </motion.div>
  );
}
