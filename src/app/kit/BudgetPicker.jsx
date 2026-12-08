/* Selector de presupuesto con ilustración propia (v22). Lo usan el registro del estudiante («¡Hola!») y la
   ventana «Tu presupuesto mensual».
   - A la izquierda, la casita de NidU con una pila de monedas que crece o baja con el presupuesto (cada moneda cae con resorte).
   - A la derecha, una casita por cada arriendo cerca de tu universidad: se encienden las que entran en tu presupuesto.
   El <input type="range"> conserva su id (rgBudget o mb) para que public/js lea el valor como antes. */
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { G } from '../legacy.js';

const MIN = 80, MAX = 400;
const coinsFor = (b) => 1 + Math.round(((b - MIN) / (MAX - MIN)) * 8);

function Coins({ n, still }) {
  return (
    <svg className="bp-art" viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="60" cy="112" rx="46" ry="5" fill="var(--line)" />
      {/* casita */}
      <path d="M14 66 L40 46 L66 66 V108 a4 4 0 0 1-4 4 H18 a4 4 0 0 1-4-4 Z" fill="#0469E6" />
      <path d="M8 69 L40 44 L72 69" className="art-roof" fill="none" stroke="#07275C" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="31" y="84" width="18" height="28" rx="3" fill="#FFB012" />
      <path className="art-cap" d="M26 38 L40 32 L54 38 L40 44 Z" fill="#07275C" />
      {/* monedas */}
      <AnimatePresence initial={false}>
        {Array.from({ length: n }, (_, i) => (
          <motion.g key={i} initial={still ? false : { y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            exit={still ? { opacity: 0 } : { y: -18, opacity: 0, transition: { duration: 0.16 } }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}>
            <ellipse cx="92" cy={106 - i * 9} rx="16" ry="5.5" fill="#C98A00" />
            <ellipse cx="92" cy={103 - i * 9} rx="16" ry="5.5" fill="#FFB012" />
            <text x="92" y={105.2 - i * 9} textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#7A5200">$</text>
          </motion.g>
        ))}
      </AnimatePresence>
    </svg>
  );
}

export default function BudgetPicker({ el }) {
  const still = useReducedMotion();
  const { id = 'mb', uni, label } = el.dataset;
  const [b, setB] = useState(+el.dataset.value || G.S.budget || 180);
  const u = uni || G.S.user?.uni || G.S.uni;
  const near = G.visibleL().filter((l) => G.kmTo(l, u) <= 4).sort((x, y) => x.price - y.price).slice(0, 12);
  const fit = near.filter((l) => l.price <= b).length;
  const uniName = G.UNIS[u]?.n || 'tu universidad';
  return (
    <div className="bp">
      {label && <label className="bp-l" htmlFor={id}>{label}</label>}
      <div className="bp-top">
        <Coins n={coinsFor(b)} still={still} />
        <div className="bp-amt">
          <motion.b key={b} initial={still ? false : { y: 6, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.18 }}>${b}</motion.b>
          <small>al mes</small>
        </div>
      </div>
      <input className="rng" id={id} type="range" min={MIN} max={MAX} step="5" value={b} aria-valuetext={`$${b} al mes`}
        style={{ '--p': `${((b - MIN) / (MAX - MIN)) * 100}%` }} onChange={(e) => setB(+e.target.value)} />
      <div className="minmax"><span>${MIN}</span><span>${MAX}</span></div>
      <div className="bp-fit" aria-live="polite">
        <div className="bp-houses" aria-hidden="true">
          {near.map((l) => (
            <motion.span key={l.id} className={`bp-h ${l.price <= b ? 'on' : ''}`} animate={{ scale: l.price <= b ? 1 : 0.86 }}
              transition={{ type: 'spring', stiffness: 500, damping: 24 }} title={`$${l.price}`}>
              <svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor" /></svg>
            </motion.span>
          ))}
        </div>
        <p><b>{fit} de {near.length}</b> arriendos cerca de {uniName} entran en tu presupuesto</p>
      </div>
    </div>
  );
}
