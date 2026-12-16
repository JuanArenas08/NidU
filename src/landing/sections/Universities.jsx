/* «Tu universidad» (v23): reemplaza los tres pasos genéricos. Cada universidad tiene su panel con su logotipo
   y sus propios datos (arriendos cerca, desde cuánto, precio promedio y minutos en bus), en el Accordion Gallery
   de React Bits. El botón lleva a la app con esa universidad como punto de partida, ordenada por cercanía.
   Logotipos en public/resources/unis/ (PNG sin fondo) sobre una placa blanca: se ven igual en tema claro y oscuro. */
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import AccordionGallery from '../../app/kit/reactbits/AccordionGallery.jsx';
import { SkeletonImg } from '../../app/kit/coss/Skeleton.jsx';
import '../../app/kit/coss/coss.css';
import { rise } from '../motion.js';
import { UNIS, pickUni, uniStats } from '../data.js';

/* Fondo de cada panel con el color de cada universidad (solo de fondo; el logo va sobre blanco). */
const BRAND = {
  espol: ['#0B3E7A', '#1E8FD0'],
  ug: ['#0A2F6E', '#1F64C4'],
  ucsg: ['#5E0B2C', '#A3164E'],
  uees: ['#4C1020', '#8E2338'],
};
const NAME = {
  espol: 'ESPOL', ug: 'Universidad de Guayaquil', ucsg: 'Universidad Católica de Santiago de Guayaquil', uees: 'Universidad Espíritu Santo',
};

function useCompact() {
  const q = '(max-width: 760px)';
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return m;
}

/* v26.2: foto real del campus (Wikimedia Commons, con crédito en Créditos) y el logo en una placa pequeña.
   El color de cada universidad tiñe la parte de abajo para que el texto blanco se lea. */
function Media({ k }) {
  const [a] = BRAND[k];
  return (
    <span className="lp-uni-media" style={{ '--uni': a }}>
      <SkeletonImg wrapClassName="lp-uni-photo" src={`resources/unis/foto-${k}.webp`} alt={`Campus de ${NAME[k]}`} loading="lazy" decoding="async" draggable="false" />
      <span className="lp-uni-shade" aria-hidden="true" />
      <span className="lp-uni-plate"><SkeletonImg wrapClassName="lp-uni-skel" src={`resources/unis/${k}.png`} alt="" draggable="false" /></span>
    </span>
  );
}

function Content({ k }) {
  const st = uniStats(k);
  return (
    <span className="lp-uni-info">
      <span className="lp-uni-plate lp-uni-plate-in" aria-hidden="true"><img src={`resources/unis/${k}.png`} alt="" draggable="false" /></span>
      <b className="lp-uni-name">{NAME[k]}</b>
      <span className="lp-uni-stats">
        <span><b>{st.count}</b> arriendos a menos de 4 km</span>
        {st.count > 0 && <span>desde <b>${st.min}</b> · promedio <b>${st.avg}</b></span>}
        {st.count > 0 && <span>unos <b>{st.bus} min</b> en bus</span>}
      </span>
      <button type="button" className="lp-uni-cta" data-act="go" data-v="explorar" onClick={() => pickUni(k)}>
        Ver arriendos cerca de {UNIS[k].n}
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
      </button>
    </span>
  );
}

export default function Universities() {
  const compact = useCompact();
  const items = Object.keys(BRAND).map((k) => ({ label: NAME[k], media: <Media k={k} />, content: <Content k={k} /> }));
  return (
    <section id="como" className="lp-tile-alt lp-pad" aria-labelledby="unis-h">
      <div className="lp-wrap">
        <motion.p {...rise()} className="lp-eyebrow">Tu universidad, tu punto de partida</motion.p>
        <motion.h2 {...rise(0.04)} id="unis-h" className="lp-h2 max-w-[20ch]">Cada campus, sus propios arriendos.</motion.h2>
        <motion.p {...rise(0.08)} className="lp-lead mt-5 max-w-[56ch]">
          Elige dónde estudias y mira cuántos arriendos hay cerca, desde cuánto y cuánto tardarías en bus. Todo medido desde tu campus, no desde el centro.
        </motion.p>
        <motion.div {...rise(0.12)} className="mt-10">
          <AccordionGallery key={compact ? 'v' : 'h'} items={items} defaultIndex={0} orientation={compact ? 'vertical' : 'horizontal'}
            height={compact ? 380 : 440} gap={compact ? 8 : 12} radius={22} expandRatio={compact ? 0.56 : 0.55} tilt={compact ? 4 : 6}
            parallax={0} grayscale accentColor="#ffffff" overlayColor="#071B3F" textColor="#ffffff" trigger="hover"
            className="lp-unis" ariaLabel="Universidades" />
        </motion.div>
        <p className="lp-uni-note">Datos de ejemplo del prototipo. Toca o pasa el cursor sobre cada universidad.</p>
      </div>
    </section>
  );
}
