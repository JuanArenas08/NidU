/* Estrellas de NidU sobre Peek Rating de React Bits.
   - <Stars v={3.7} />: solo lectura (redondea al entero más cercano, como antes).
   - <RatingInput value onChange />: para calificar; al pasar o tocar, las estrellas se levantan y muestran la etiqueta. */
import PeekRating from './reactbits/PeekRating.jsx';
import './kit.css';

const GOLD = '#FFB012';
const LABELS = ['Malo', 'Regular', 'Bueno', 'Muy bueno', 'Excelente'];
const SIZE = { xs: 14, sm: 17, md: 20 };

export function Stars({ v = 0, cls = 'xs' }) {
  const size = SIZE[cls] || SIZE.xs;
  return (
    <PeekRating readOnly value={Math.round(v || 0)} size={size} lift={0} activeColor={GOLD} idleColor="var(--line)"
      className="nidu-stars" />
  );
}

export function RatingInput({ value, onChange, label = 'Calificación', labels = LABELS }) {
  return (
    <PeekRating value={value} onChange={onChange} size={34} labels={labels} allowClear={false} activeColor={GOLD}
      idleColor="var(--line)" tipColor="var(--navy)" tipTextColor="#fff" ariaLabel={label} className="nidu-rate" />
  );
}
