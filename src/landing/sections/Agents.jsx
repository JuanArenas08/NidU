/* Agentes inmobiliarios: precio claro y tres razones, en dos columnas. */
import { motion } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import AnimatedIcon from '../components/AnimatedIcon.jsx';
import { rise } from '../motion.js';
import { PLAN_PRICE } from '../data.js';

const POINTS = [
  'Publica con fotos y el precio comparado con la zona.',
  'Recibe mensajes de estudiantes que buscan cerca de su universidad.',
  'Agenda visitas y vincula a tu inquilino con su arriendo.',
];

export default function Agents() {
  return (
    <section id="agentes" className="lp-tile-alt lp-pad">
      <div className="lp-wrap grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
        <motion.div {...rise()}>
          <h2 className="lp-h2 max-w-[16ch]">¿Tienes arriendos cerca de una universidad?</h2>
          <p className="lp-lead mt-4">Muéstralos a estudiantes foráneos justo cuando están buscando.</p>
          <p className="mt-6 text-[16px] text-ink2">
            <b className="lp-num mr-1 text-[48px] text-head">$<CountingNumber number={PLAN_PRICE} inView inViewOnce /></b>al mes
            <small className="mt-1 block text-[13.5px] text-ink3">Primer mes gratis. Se renueva solo y cancelas con un clic.</small>
          </p>
          <button className="lp-btn lp-btn-gold mt-6" data-act="agentSignup">
            Publicar mis arriendos<AnimatedIcon name="arrow" size={18} stroke={2.4} className="lp-arr" />
          </button>
        </motion.div>
        <ul className="border-t border-line">
          {POINTS.map((t, i) => (
            <motion.li key={i} {...rise(i * 0.08)} className="flex items-start gap-3 border-b border-line py-5 text-[17px] leading-snug text-ink">
              <span className="text-good"><AnimatedIcon name="check" size={24} stroke={2.6} /></span>{t}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
