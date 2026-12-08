/* Vista previa de la tarjeta: se llena mientras escribes y gira para mostrar el CVV.
   Cuando los cuatro datos son válidos aparece "Tarjeta lista" con una animación de éxito. */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Icon from '../icons/Icon.jsx';
import { brandOf, validCvv, validExpiry, validName, validNumber } from './card.js';

const read = () => {
  const v = (k) => document.querySelector(`[data-card="${k}"]`)?.value || '';
  const kind = document.querySelector('[data-act="payKind"].on')?.dataset.k || 'credito';
  const acct = document.querySelector('[data-act="payAcct"].on')?.dataset.k || 'ahorros';
  return { num: v('num').replace(/\D/g, ''), exp: v('exp'), cvv: v('cvv'), name: v('name'), kind, acct };
};

function NumberLine({ num }) {
  const groups = [0, 1, 2, 3].map((g) => {
    const part = num.slice(g * 4, g * 4 + 4);
    return part.padEnd(4, '•');
  });
  return (
    <div className="cardpv-num" aria-hidden="true">
      {groups.map((g, i) => (
        <span key={i} className="cardpv-grp">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={g} initial={{ y: 8, opacity: 0, filter: 'blur(3px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              exit={{ y: -8, opacity: 0, filter: 'blur(3px)' }} transition={{ type: 'spring', stiffness: 520, damping: 34 }}>
              {g}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </div>
  );
}

export default function CardPreview() {
  const [d, setD] = useState(read);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const update = () => setD(read());
    const focus = (e) => { if (e.target?.dataset?.card) setFlipped(e.target.dataset.card === 'cvv'); };
    const blur = (e) => { if (e.target?.dataset?.card === 'cvv') setFlipped(false); };
    const click = (e) => { if (e.target.closest?.('[data-act="payKind"],[data-act="payAcct"]')) requestAnimationFrame(update); };
    document.addEventListener('input', update);
    document.addEventListener('focusin', focus);
    document.addEventListener('focusout', blur);
    document.addEventListener('click', click);
    return () => {
      document.removeEventListener('input', update);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('focusout', blur);
      document.removeEventListener('click', click);
    };
  }, []);

  const ready = validNumber(d.num) && validExpiry(d.exp) && validCvv(d.cvv) && validName(d.name);
  const brand = brandOf(d.num);
  const kindLabel = d.kind === 'debito' ? `Débito · ${d.acct === 'corriente' ? 'Corriente' : 'Ahorros'}` : 'Crédito';

  return (
    <div className="cardpv" aria-live="polite">
      <motion.div className="cardpv-in" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', stiffness: 170, damping: 22 }}>
        <div className="cardpv-face cardpv-front">
          <div className="cardpv-top">
            <span className="cardpv-chip" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={brand || 'none'} className="cardpv-brand" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                {brand || <Icon name="i-card" />}
              </motion.span>
            </AnimatePresence>
          </div>
          <NumberLine num={d.num} />
          <div className="cardpv-bottom">
            <div className="cardpv-name"><small>Titular</small><b>{d.name || 'NOMBRE APELLIDO'}</b></div>
            <div className="cardpv-exp"><small>Vence</small><b>{d.exp || 'MM/AA'}</b></div>
          </div>
          <span className="cardpv-kind">{kindLabel}</span>
        </div>
        <div className="cardpv-face cardpv-back" aria-hidden="true">
          <div className="cardpv-stripe" />
          <div className="cardpv-cvv"><small>CVV</small><b>{d.cvv ? d.cvv.replace(/./g, '•') : '•••'}</b></div>
        </div>
      </motion.div>
      <AnimatePresence>
        {ready && (
          <motion.div className="cardpv-ready" initial={{ opacity: 0, scale: 0.8, y: 6, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}>
            <Icon name="i-ok" cls="sm" animate />Tarjeta lista
          </motion.div>
        )}
      </AnimatePresence>
      <span className="sr-only">{ready ? 'Los datos de la tarjeta están completos y son válidos.' : ''}</span>
    </div>
  );
}
