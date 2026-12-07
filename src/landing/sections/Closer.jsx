/* Cierre: tile oscuro con la llamada final. Los botones usan los data-act de public/js/app.js. */
import { motion } from 'motion/react';
import AnimatedIcon from '../components/AnimatedIcon.jsx';
import { rise } from '../motion.js';

export default function Closer() {
  return (
    <section id="cierre" className="lp-tile-dark lp-pad text-center">
      <motion.div {...rise()} className="lp-wrap flex flex-col items-center">
        <h2 className="lp-display max-w-[15ch] text-[clamp(38px,6.4vw,80px)] text-white">Tu próximo arriendo está más cerca de lo que crees.</h2>
        <p className="lp-lead mt-4">Gratis para estudiantes en este prototipo.</p>
        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <button className="lp-btn lp-btn-blue" data-act="go" data-v="explorar">
            <AnimatedIcon name="map" size={18} stroke={2.2} />Explorar arriendos
          </button>
          <button className="lp-btn lp-btn-ghost" data-act="go" data-v="registro">Crear mi cuenta</button>
        </div>
      </motion.div>
    </section>
  );
}
