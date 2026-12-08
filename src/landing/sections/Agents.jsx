/* Agentes inmobiliarios: texto con aire a la izquierda e ilustración animada a la derecha. */
import { motion } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import AnimatedIcon from '../components/AnimatedIcon.jsx';
import AgentsArt from '../components/AgentsArt.jsx';
import { rise } from '../motion.js';
import { PLAN_PRICE } from '../data.js';

const POINTS = [
  'Publica con fotos y el precio comparado con la zona.',
  'Recibe mensajes de estudiantes que buscan cerca de su universidad.',
  'Agenda visitas y vincula a tu inquilino con su arriendo.',
];

export default function Agents() {
  return (
    <section id="agentes" className="lp-tile-alt lp-pad" aria-labelledby="agentes-h">
      <div className="lp-wrap grid items-center gap-14 md:grid-cols-[1fr_1.05fr] md:gap-20">
        <motion.div {...rise()}>
          <h2 id="agentes-h" className="lp-h2 max-w-[16ch]">¿Tienes arriendos cerca de una universidad?</h2>
          <p className="lp-lead mt-5 max-w-[42ch]">Muéstralos a estudiantes foráneos justo cuando están buscando.</p>
          <ul className="lp-checks mt-8">
            {POINTS.map((t, i) => (
              <motion.li key={t} {...rise(0.1 + i * 0.07)}>
                <span className="lp-check"><AnimatedIcon name="check" size={18} stroke={3} /></span>{t}
              </motion.li>
            ))}
          </ul>
          <div className="lp-price mt-10">
            <b className="lp-num">$<CountingNumber number={PLAN_PRICE} inView inViewOnce /></b>
            <span>al mes<small>Primer mes gratis. Se renueva solo y cancelas con un clic.</small></span>
          </div>
          <button type="button" className="lp-btn lp-btn-gold mt-8" data-act="agentSignup">
            Publicar mis arriendos<AnimatedIcon name="arrow" size={18} stroke={2.4} className="lp-arr" />
          </button>
        </motion.div>
        <motion.div {...rise(0.12)}><AgentsArt /></motion.div>
      </div>
    </section>
  );
}
