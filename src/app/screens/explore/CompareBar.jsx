/* Barra flotante de comparar: aparece con desenfoque y cuenta animada. */
import { AnimatePresence, motion } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';

const hidden = { opacity: 0, y: 24, x: '-50%', filter: 'blur(6px)' };

export default function CompareBar() {
  const n = G.S.cmp.size;
  return (
    <div id="cmpwrap">
      <AnimatePresence>
        {n > 0 && (
          <motion.div key="bar" className="cmpbar" initial={hidden} exit={hidden}
            animate={{ opacity: 1, y: 0, x: '-50%', filter: 'blur(0px)' }} transition={{ duration: 0.35, ease: EASE }}>
            <Icon name="i-list" cls="sm" />
            <span><CountingNumber number={n} /> para comparar</span>
            <button type="button" className="btn sm cmp-go" data-act="cmpOpen">Comparar</button>
            <button type="button" className="btn sm ghost cmp-clear" data-act="cmpClear">Limpiar</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
