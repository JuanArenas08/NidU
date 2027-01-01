/* Tiempo de viaje: panel tipo dashboard con promedios de varias ciudades y de todas las universidades.
   Un solo color de acento (dorado = vivir cerca); el resto en tonos neutros para no saturar. */
import { useState } from 'react';
import { motion } from 'motion/react';
import { EASE, rise } from '../motion.js';
import { COMMUTE_ORIGINS, NEAR_AVG_MIN } from '../data.js';

const MAX = Math.max(...COMMUTE_ORIGINS.map((o) => o.min));
const hm = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);

export default function Commute() {
  const [city, setCity] = useState(COMMUTE_ORIGINS[2] || COMMUTE_ORIGINS[0]);
  return (
    <section className="lp-tile lp-pad" aria-labelledby="commute-h">
      <div className="lp-wrap">
        <motion.h2 {...rise()} id="commute-h" className="lp-h2 max-w-[18ch]">Recupera horas de tu semana.</motion.h2>
        <motion.p {...rise(0.08)} className="lp-lead mt-5 max-w-[52ch]">
          Tiempo diario en bus, ida y vuelta, viajando desde ciudades cercanas a Guayaquil frente a vivir cerca de tu universidad.
        </motion.p>

        <motion.div {...rise(0.12)} className="lp-panel mt-12">
          <div className="cm">
          <p className="cm-q">¿Desde dónde viajas?</p>
          <div className="cm-cities" role="group" aria-label="Ciudad de origen">
            {COMMUTE_ORIGINS.map((o) => (
              <button key={o.key} type="button" aria-pressed={o.key === city.key} onClick={() => setCity(o)}>{o.name}</button>
            ))}
          </div>
          {[{ id: 'far', t: `Viajando desde ${city.name}`, min: city.min }, { id: 'near', t: 'Viviendo cerca de tu universidad', min: NEAR_AVG_MIN }].map((r) => (
            <div key={r.id} className={`cm-row ${r.id}`}>
              <div><span>{r.t}</span><b key={r.min}>{hm(r.min)}</b><small>en bus al día</small></div>
              <div className="cm-track"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: r.min / MAX }} transition={{ duration: 0.8, ease: EASE }} /></div>
            </div>
          ))}
          <p className="cm-gain" aria-live="polite" key={city.key}>Recuperas <b>{hm(city.min - NEAR_AVG_MIN)}</b> cada día de clases.</p>
          <small className="cm-note">Ida y vuelta, con tiempos de ejemplo del prototipo. «Cerca» significa a menos de 3 km.</small>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
