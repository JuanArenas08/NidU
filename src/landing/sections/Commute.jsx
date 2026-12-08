/* Tiempo de viaje: panel tipo dashboard con promedios de varias ciudades y de todas las universidades.
   Un solo color de acento (dorado = vivir cerca); el resto en tonos neutros para no saturar. */
import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import { EASE, rise } from '../motion.js';
import { CLASS_DAYS, COMMUTE_ORIGINS, FAR_AVG_MIN, NEAR_AVG_MIN, SAVED_MIN, UNI_COUNT } from '../data.js';

const MAX = Math.ceil(Math.max(...COMMUTE_ORIGINS.map((o) => o.min)) / 60) * 60;
const TICKS = Array.from({ length: MAX / 60 + 1 }, (_, i) => i * 60);
const ROWS = [...COMMUTE_ORIGINS, { key: 'near', name: 'Viviendo cerca de tu universidad', min: NEAR_AVG_MIN, near: true }];
const hm = (m) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;

function Kpi({ value, unit, label, delay = 0, accent }) {
  return (
    <motion.div className="lp-kpi" {...rise(delay)}>
      <b className={`lp-num ${accent ? 'lp-gold-strong' : 'text-head'}`}>
        <CountingNumber number={value} inView inViewOnce transition={{ stiffness: 60, damping: 20 }} />
        <small>{unit}</small>
      </b>
      <span>{label}</span>
    </motion.div>
  );
}

/* Las barras se activan una sola vez para todo el gráfico. Además de «en pantalla», se revisa si el gráfico
   ya quedó arriba (por un desplazamiento rápido o al recargar a media página): así nunca se quedan vacías. */
function useShown(ref) {
  const inView = useInView(ref, { once: true, amount: 0.1 });
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (past) return undefined;
    const check = () => { const r = ref.current?.getBoundingClientRect(); if (r && r.top < innerHeight * 0.95) setPast(true); };
    check();
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    return () => { removeEventListener('scroll', check); removeEventListener('resize', check); };
  }, [ref, past]);
  return inView || past;
}

export default function Commute() {
  const chart = useRef(null);
  const shown = useShown(chart);
  return (
    <section className="lp-tile lp-pad" aria-labelledby="commute-h">
      <div className="lp-wrap">
        <motion.h2 {...rise()} id="commute-h" className="lp-h2 max-w-[18ch]">Recupera horas de tu semana.</motion.h2>
        <motion.p {...rise(0.08)} className="lp-lead mt-5 max-w-[52ch]">
          Tiempo diario en bus, ida y vuelta, viajando desde ciudades cercanas a Guayaquil frente a vivir cerca de tu universidad.
        </motion.p>

        <motion.div {...rise(0.12)} className="lp-panel mt-12">
          <div className="lp-kpis">
            <Kpi value={SAVED_MIN} unit="min" label="menos de bus al día, en promedio" accent />
            <Kpi value={Math.round((SAVED_MIN * CLASS_DAYS) / 60)} unit="h" label={`que ganas al mes (${CLASS_DAYS} días de clase)`} delay={0.06} />
            <Kpi value={NEAR_AVG_MIN} unit="min" label={`al día viviendo cerca (promedio de ${UNI_COUNT} universidades)`} delay={0.12} />
          </div>

          <figure ref={chart} className="lp-chart" aria-label={`Minutos de bus al día. Promedio lejos: ${hm(FAR_AVG_MIN)}. Viviendo cerca: ${NEAR_AVG_MIN} min.`}>
            <div className="lp-chart-grid" aria-hidden="true">
              {TICKS.map((t) => <span key={t} style={{ left: `${(t / MAX) * 100}%` }}>{t === 0 ? '0' : `${t / 60} h`}</span>)}
            </div>
            <ul className="lp-bars">
              {ROWS.map((r, i) => (
                <li key={r.key} className={r.near ? 'is-near' : ''}>
                  <span className="lp-bar-label">{r.near ? r.name : `Desde ${r.name}`}</span>
                  <div className="lp-bar-track">
                    <motion.i initial={{ scaleX: 0, filter: 'blur(4px)' }}
                      animate={shown ? { scaleX: r.min / MAX, filter: 'blur(0px)' } : { scaleX: 0, filter: 'blur(4px)' }}
                      transition={{ duration: 1.1, ease: EASE, delay: 0.1 + i * 0.08 }} />
                  </div>
                  <b className="lp-bar-val lp-num"><CountingNumber number={shown ? r.min : 0} transition={{ stiffness: 60, damping: 20 }} /> min</b>
                </li>
              ))}
            </ul>
            <figcaption>Tiempos de ejemplo del prototipo. "Cerca" son arriendos a menos de 3 km de cada universidad.</figcaption>
          </figure>
        </motion.div>
      </div>
    </section>
  );
}
