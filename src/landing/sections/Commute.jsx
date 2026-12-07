/* Tiempo de viaje: barras que crecen y minutos que cuentan al aparecer en pantalla. */
import { motion } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import { EASE, rise } from '../motion.js';
import { FAR_DAILY_MIN, FAR_ORIGIN, NEAR_DAILY_MIN, SAMPLE } from '../data.js';

const ROWS = [
  { label: `Viajando a diario desde ${FAR_ORIGIN.n}`, min: FAR_DAILY_MIN, tone: 'far' },
  { label: `Viviendo en ${SAMPLE.zone}, cerca de ESPOL`, min: NEAR_DAILY_MIN, tone: 'near' },
];

export default function Commute() {
  return (
    <section className="lp-tile lp-pad">
      <div className="lp-wrap">
        <motion.h2 {...rise()} className="lp-h2 max-w-[16ch]">Recupera más de dos horas al día.</motion.h2>
        <motion.p {...rise(0.08)} className="lp-lead mt-4 max-w-[46ch]">Minutos en bus al día, ida y vuelta. Ejemplo con los datos del prototipo.</motion.p>
        <div className="mt-10 grid max-w-[920px] gap-7">
          {ROWS.map((r, i) => (
            <div key={r.tone}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 text-[16px] text-ink2">
                <span>{r.label}</span>
                <b className="lp-num text-[clamp(30px,4vw,48px)] text-head">
                  <CountingNumber number={r.min} inView inViewOnce transition={{ stiffness: 50, damping: 20 }} /> <small className="text-[0.45em] font-semibold text-ink3">min</small>
                </b>
              </div>
              <div className="lp-track">
                <motion.i className={r.tone} initial={{ scaleX: 0 }} whileInView={{ scaleX: r.min / FAR_DAILY_MIN }}
                  viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 1.2, ease: EASE, delay: i * 0.12 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
