/* Bloque del detalle: entra con desenfoque de movimiento la primera vez que aparece.
   Con plain, se usa dentro del acordeón de detalles. */
import { motion } from 'motion/react';
import { EASE } from '../../motion.js';

export default function Section({ id, title, aside, children, className = '', plain = false }) {
  /* Dentro del acordeón (v24) el bloque va sin título ni animación propia: el acordeón ya los tiene. */
  if (plain) return <div className={`blk-plain ${className}`.trim()}>{aside && <div className="blk-plain-aside">{aside}</div>}{children}</div>;
  return (
    <motion.section id={id} className={`blk ${className}`.trim()} data-dsec={id}
      initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.5, ease: EASE }}>
      {title && <h3>{aside ? <><span>{title}</span>{aside}</> : title}</h3>}
      {children}
    </motion.section>
  );
}
