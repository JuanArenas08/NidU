/* Ilustración animada para agentes (se mueve sola, en bucle): se publica un arriendo, un estudiante
   escribe, el agente responde y queda agendada la visita. Solo formas y colores de NidU. */
import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import AnimatedIcon from './AnimatedIcon.jsx';
import { EASE } from '../motion.js';
import { roomSvg } from '../data.js';
import useLoopStep from './useLoopStep.js';

/* 5 pasos: vacío, publicado, pregunta, respuesta, visita. */
const useLoop = (ref) => useLoopStep(ref, 5, 850, 2);

const pop = {
  initial: { opacity: 0, y: 14, scale: 0.96, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -6, filter: 'blur(4px)', transition: { duration: 0.18 } },
  transition: { duration: 0.34, ease: EASE },
};

export default function AgentsArt() {
  const ref = useRef(null);
  const step = useLoop(ref);
  return (
    <div ref={ref} className="lp-art lp-art-agents" aria-hidden="true">
      <div className="lp-art-glow" />
      <motion.div className="lp-mock" animate={{ y: [0, -6, 0] }} transition={{ duration: 6, ease: 'easeInOut', repeat: Infinity }}>
        <div className="lp-mock-bar"><i /><i /><i /><span>Tus arriendos</span></div>
        <div className="lp-mock-row">
          <div className="lp-mock-th" dangerouslySetInnerHTML={{ __html: roomSvg('cuarto', 1) }} />
          <div className="lp-mock-info">
            {/* La etiqueta ocupa su lugar desde el inicio (solo cambia la opacidad): así no tapa el título en celular. */}
            <motion.span className="lp-pill lp-pill-good" initial={false} animate={{ opacity: step >= 1 ? 1 : 0, scale: step >= 1 ? 1 : 0.9 }} transition={{ duration: 0.3, ease: EASE }}>Publicado</motion.span>
            <b>Suite cerca de la U</b><small>Prosperina · 1.2 km</small><em>$210<small>/mes</small></em>
          </div>
        </div>
        <div className="lp-mock-chat">
          <AnimatePresence>
            {step >= 2 && (
              <motion.div key="q" className="lp-bubble" {...pop}>
                <span className="lp-av">MA</span><p>Hola, ¿sigue disponible? Estudio a 10 minutos.</p>
              </motion.div>
            )}
            {step >= 3 && (
              <motion.div key="a" className="lp-bubble lp-bubble-me" {...pop}><p>¡Sí! ¿Agendamos una visita el sábado?</p></motion.div>
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence>
          {step >= 4 && (
            <motion.div key="visit" className="lp-visit" {...pop}>
              <span className="lp-visit-ico"><AnimatedIcon name="clock" size={22} stroke={2.2} /></span>
              <div><b>Visita agendada</b><small>Sábado · 10:00</small></div>
              <span className="lp-visit-ok"><AnimatedIcon name="check" size={18} stroke={3} /></span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div className="lp-float lp-float-views" animate={{ y: [0, 8, 0] }} transition={{ duration: 5, ease: 'easeInOut', repeat: Infinity, delay: 0.6 }}>
        <AnimatedIcon name="users" size={20} stroke={2.2} /><span><b>12</b> estudiantes lo vieron hoy</span>
      </motion.div>
    </div>
  );
}
