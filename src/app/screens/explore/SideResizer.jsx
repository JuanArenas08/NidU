/* Asa para estirar la lista de arriendos hacia la derecha (v24.1, solo PC).
   Mínimo: el ancho de siempre (440 px). Máximo: la mitad de la ventana. Se arrastra con el mouse o el dedo,
   o con las flechas del teclado; doble clic vuelve al ancho original. El ancho se recuerda en este navegador. */
import { useEffect, useRef } from 'react';

const MIN = 440;
const KEY = 'nidu-side-w';
const maxW = () => Math.max(MIN, Math.floor(window.innerWidth / 2));
const clamp = (w) => Math.min(maxW(), Math.max(MIN, Math.round(w)));

function apply(w) {
  const ex = document.getElementById('explore');
  if (ex) ex.style.setProperty('--side-w', `${w}px`);
}
const save = (w) => { try { localStorage.setItem(KEY, String(w)); } catch (_) { /* sin almacenamiento */ } };

export default function SideResizer() {
  const ref = useRef(null);
  const width = useRef(MIN);
  useEffect(() => {
    let w = MIN;
    try { w = +localStorage.getItem(KEY) || MIN; } catch (_) { /* sin almacenamiento */ }
    width.current = clamp(w);
    apply(width.current);
    const onResize = () => { width.current = clamp(width.current); apply(width.current); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const set = (w) => { width.current = clamp(w); apply(width.current); ref.current?.setAttribute('aria-valuenow', width.current); };
  const done = () => { save(width.current); window.dispatchEvent(new Event('nidu:map-resize')); };
  const onDown = (e) => {
    e.preventDefault();
    const side = document.querySelector('#explore .side');
    const left = side ? side.getBoundingClientRect().left : 0;
    document.documentElement.classList.add('side-dragging');
    const move = (ev) => set(ev.clientX - left);
    const up = () => {
      document.documentElement.classList.remove('side-dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      done();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const onKey = (e) => {
    const step = e.shiftKey ? 60 : 20;
    if (e.key === 'ArrowRight') { set(width.current + step); done(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { set(width.current - step); done(); e.preventDefault(); }
    if (e.key === 'Home') { set(MIN); done(); e.preventDefault(); }
    if (e.key === 'End') { set(maxW()); done(); e.preventDefault(); }
  };
  return (
    <div ref={ref} className="side-resizer" role="separator" aria-orientation="vertical" tabIndex={0}
      aria-label="Ancho de la lista de arriendos" aria-valuemin={MIN} aria-valuemax={maxW()} aria-valuenow={width.current}
      title="Arrastra para ver la lista más ancha (doble clic: ancho original)"
      onPointerDown={onDown} onKeyDown={onKey} onDoubleClick={() => { set(MIN); done(); }}>
      <span aria-hidden="true" />
    </div>
  );
}
