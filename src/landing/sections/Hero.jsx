/* Hero: eslogan con los tres colores del logo, una frase que rota (Rotating Text de React Bits), dos llamados a la acción
   y el mapa que se abre al hacer scroll. */
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import RotatingText from '../../app/kit/reactbits/RotatingText.jsx';
import AnimatedIcon from '../components/AnimatedIcon.jsx';
import { EASE } from '../motion.js';
import { NEAR_COUNT } from '../data.js';

/* Lo que NidU resuelve, en frases cortas que se turnan debajo del eslogan. */
const ROTATE = ['cerca de tu campus', 'a tu presupuesto', 'a minutos en bus', 'en zonas seguras', 'con opiniones reales'];

// Cada parte del eslogan toma un color del logo: azul marino (birrete), azul (casa) y dorado (borla).
const SLOGAN = [
  { text: 'Tu nido', tone: 'text-head' },
  { text: 'cerca de la', tone: 'text-blue' },
  { text: 'U.', tone: 'text-lp-gold' },
];

function Slogan() {
  let w = 0;
  return (
    <h1 className="lp-display text-[clamp(48px,9vw,112px)]" aria-label="Tu nido cerca de la U.">
      {SLOGAN.map((part, p) => (
        <span key={p} className={part.tone}>
          {part.text.split(' ').map((word) => {
            const i = w++;
            return (
              <span key={i} className="lp-mask" aria-hidden="true">
                <motion.span className="inline-block" initial={{ y: '105%' }} animate={{ y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.05 + i * 0.045 }}>
                  {word}
                </motion.span>
              </span>
            );
          }).flatMap((el, k, arr) => (k < arr.length - 1 ? [el, ' '] : [el]))}
          {p < SLOGAN.length - 1 ? ' ' : null}
        </span>
      ))}
    </h1>
  );
}

const fadeUp = (delay) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, ease: EASE, delay } });

export default function Hero() {
  const stage = useRef(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'start 0.2'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const chipY = useTransform(scrollYProgress, [0, 1], [30, -10]);

  return (
    <header className="lp-tile pt-[clamp(40px,7vw,88px)] pb-0 text-center">
      <div className="lp-wrap flex flex-col items-center">
        <Slogan />
        <motion.p {...fadeUp(0.25)} className="lp-lead mt-5 max-w-[40ch]">
          Arriendos cerca de tu universidad en Guayaquil, con el precio comparado con tu presupuesto y la ruta en bus hasta tu campus.
        </motion.p>
        <motion.p {...fadeUp(0.3)} className="lp-rot mt-6" aria-live="off">
          <span className="lp-rot-k">Arriendos</span>
          {/* Rotating Text de React Bits: cada letra entra escalonada sobre una pastilla con color del tema */}
          <RotatingText texts={ROTATE} highlight highlightColor="#0469E6" mainClassName="lp-rot-box" splitBy="characters"
            staggerFrom="last" staggerDuration={0.012} rotationInterval={2400} elementLevelClassName="lp-rot-ch" />
        </motion.p>
        <motion.div {...fadeUp(0.38)} className="lp-cta mt-8">
          <button type="button" className="lp-btn lp-btn-blue lp-shine" data-act="go" data-v="explorar">
            <AnimatedIcon name="search" size={18} stroke={2.4} />Explorar arriendos
          </button>
          <button type="button" className="lp-btn lp-btn-line" data-act="agentSignup">
            <AnimatedIcon name="home" size={18} stroke={2.2} />Soy agente, quiero publicar
          </button>
        </motion.div>
        <motion.p {...fadeUp(0.4)} className="mt-3 text-[12.5px] text-ink3">
          Proyecto independiente: no tiene relación ni respaldo de ninguna universidad.
        </motion.p>
      </div>

      <motion.div ref={stage} style={{ scale }} className="lp-stage"
        initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}>
        <div id="heroMap" className="lp-map" />
        <motion.div style={{ y: chipY }} className="lp-chip right-4 top-4 sm:right-7 sm:top-7 flex-col items-start">
          <small className="text-[12px] font-semibold text-ink3">Arriendos cerca de ESPOL</small>
          <b className="lp-num text-[clamp(22px,3vw,30px)] text-head">
            <CountingNumber number={NEAR_COUNT} inView inViewOnce transition={{ stiffness: 60, damping: 18 }} /> disponibles
          </b>
          <span className="badge good mt-1">Dentro de tu presupuesto</span>
          <span id="heroCount" hidden />
        </motion.div>
        <div id="heroCard" className="lp-chip left-4 right-4 bottom-4 sm:left-7 sm:right-auto sm:bottom-7 sm:w-[320px]" />
      </motion.div>
    </header>
  );
}
