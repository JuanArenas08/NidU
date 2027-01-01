/* Chips de filtro rápido, cada uno con su color de acento (tonos de la marca). */
import { motion } from 'motion/react';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';

/* «Más económico» (v24.1) ordena de menor a mayor precio; el orden completo está dentro de Filtros. */
function activeCount(F) {
  return F.zones.size + F.types.size + F.sv.size + (F.min > 80 || F.max < 350 ? 1 : 0)
    + (F.dist < 8 ? 1 : 0) + (F.safe ? 1 : 0) + (F.vph ? 1 : 0);
}

export default function FilterBar() {
  const { S, TYPES } = G;
  const F = S.f;
  const fc = activeCount(F);
  const chips = [
    { act: 'filters', on: !!fc, tone: 'blue', icon: 'i-sliders', label: `Filtros${fc ? ` · ${fc}` : ''}` },
    { act: 'qSafe', on: F.safe >= 4, tone: 'good', icon: 'i-shield', label: 'Seguridad alta (est.)' },
    { act: 'qNear', on: F.sort === 'yo', tone: 'blue', icon: 'i-pin', label: 'Cerca de mí' },
    { act: 'qCheap', on: F.sort === 'precio', tone: 'gold', icon: 'i-trend', label: 'Más económico' },
    { act: 'qBudget', on: F.max <= S.budget, tone: 'good', icon: 'i-tag', label: `Hasta $${S.budget}` },
    ...Object.keys(TYPES).slice(0, 3).map((t) => ({ act: 'qType', data: { t }, on: F.types.has(t), tone: 'blue', icon: TYPES[t], label: t })),
    { act: 'qSv', data: { s: 'wifi' }, on: F.sv.has('wifi'), tone: 'blue', icon: 'i-wifi', label: 'Con wifi' },
    { act: 'qFav', on: G.onlyFav, tone: 'bad', icon: 'i-heart', label: 'Favoritos' },
  ];
  const renderChip = (c) => (
        <motion.button key={c.label.replace(/ · \d+$/, '')} type="button" className={`chip ${c.on ? 'on' : ''}`}
          data-tone={c.tone} data-act={c.act} aria-pressed={c.act === 'go' ? undefined : !!c.on}
          {...Object.fromEntries(Object.entries(c.data || {}).map(([k, v]) => [`data-${k}`, v]))}
          whileTap={{ scale: 0.95 }}>
          <Icon name={c.icon} cls="sm" />{c.label}
        </motion.button>
      );
  return (
    <div className="fbar">
      {/* Opciones rápidas en una fila deslizable; «Filtros» va debajo */}
      <div className="fscroll" onWheel={(e) => { e.currentTarget.scrollLeft += e.deltaY; }}>
        {chips.slice(1).map(renderChip)}
      </div>
      {renderChip(chips[0])}
    </div>
  );
}
