/* Islas para el HTML de public/js (modales que todavía arma ui.js): piezas de React Bits montadas con portales
   desde IslandHost. Cada isla llama a la acción de siempre haciendo clic en un botón oculto con data-act,
   así la lógica sigue en un solo lugar (public/js/app.js).
   - data-island="hold"   → Hold Button (mantener para eliminar). data-act-target, data-label, data-done.
   - data-island="slide"  → Slide Commit (deslizar para pagar). data-act-target, data-label, data-done,
                             data-check (nombre de una función global que valida antes de cobrar).
   - data-island="rate"   → Peek Rating para calificar (escribe S.rvStar).
   - data-island="stars"  → Peek Rating de solo lectura. data-v, data-c (xs|sm).
   - data-island="status" → Status Mark. data-status (pending|running|done|failed), data-label. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HoldButton from './reactbits/HoldButton.jsx';
import SlideCommit from './reactbits/SlideCommit.jsx';
import StatusMark from './reactbits/StatusMark.jsx';
import { RatingInput, Stars } from './Rating.jsx';
import { G } from '../legacy.js';
import './kit.css';

const fire = (act, delay = 0) => setTimeout(() => document.querySelector(`[data-act="${act}"][hidden], [data-act="${act}"]`)?.click(), delay);

export function HoldIsland({ el }) {
  const { actTarget, label, done } = el.dataset;
  return (
    <HoldButton className="nidu-hold" holdTime={1600} backgroundColor="var(--bad-50)" fillColor="#C9372C" textColor="var(--bad-ink)"
      fillTextColor="#fff" radius={14} doneLabel={done || 'Eliminado'} onHold={() => fire(actTarget, 650)}>
      {label || 'Mantén presionado para eliminar'}
    </HoldButton>
  );
}

/* El Slide Commit mide en píxeles: se ajusta al ancho de su contenedor (celular o PC). */
function useWidth(ref, max = 420) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return undefined;
    const m = () => setW(Math.min(max, Math.max(220, Math.floor(host.clientWidth))));
    m();
    const ro = new ResizeObserver(m);
    ro.observe(host);
    return () => ro.disconnect();
  }, [ref, max]);
  return w;
}

export function SlideIsland({ el }) {
  const { actTarget, label, done, check, err } = el.dataset;
  const box = useRef(null);
  const w = useWidth(box);
  const confirm = () => {
    const ok = check ? window[check]?.() !== false : true;
    if (!ok) return Promise.reject(new Error('invalid'));
    return new Promise((res) => setTimeout(res, 900)); /* simula la respuesta del banco */
  };
  return (
    <div ref={box} className="nidu-slide-box">
      {w > 0 && (
        <SlideCommit className="nidu-slide" width={w} height={58} radius={18} label={label || 'Desliza para pagar'}
          doneLabel={done || 'Pagado'} errorLabel={err || 'Revisa los datos'} trackColor="#07275C" handleColor="#ffffff"
          successColor="#12A150" dangerColor="#C9372C" holdMs={0} onConfirm={confirm} onDone={() => fire(actTarget, 700)} />
      )}
    </div>
  );
}

export function RateIsland({ el }) {
  const [v, setV] = useState(G.S.rvStar || 5);
  useEffect(() => { G.S.rvStar = v; }, [v]);
  return <RatingInput value={v} onChange={(n) => setV(n || 1)} label={el.dataset.label || 'Calificación'} />;
}

export function StatusIsland({ el }) {
  const { status = 'done', label } = el.dataset;
  return <StatusMark status={status} label={label} strike={false} size={22} fontSize={15} doneColor="#12A150" errorColor="#C9372C" className="nidu-status" />;
}

export function StarsIsland({ el }) {
  return <Stars v={+el.dataset.v || 0} cls={el.dataset.c || 'xs'} />;
}
