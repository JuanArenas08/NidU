/* <Icon name="i-map" cls="sm" />: icono animado de Animate UI con las clases del sistema (.ico, xs/sm/lg).
   Se anima al pasar el mouse o enfocar su control (botón, enlace, chip); si no tiene control, sobre sí mismo. */
import { useEffect, useRef, useState } from 'react';
import { ICONS } from './index.js';

const SIZE = { xs: 14, sm: 16, lg: 24 };
export const sizeFrom = (cls = '') => SIZE[(/\b(xs|sm|lg)\b/.exec(cls) || [])[1]] ?? 20;

/* Controles que disparan la animación. Las tarjetas completas no: animarían todos sus iconos a la vez. */
const TRIGGER = 'button, a, label, summary, .chip, [role="tab"]';

function useTriggerHover(ref, setOn) {
  useEffect(() => {
    const el = ref.current;
    const host = el?.closest(TRIGGER) || el;
    if (!host) return undefined;
    const on = () => setOn(true);
    const off = () => setOn(false);
    const evs = [['pointerenter', on], ['pointerleave', off], ['focusin', on], ['focusout', off]];
    evs.forEach(([t, fn]) => host.addEventListener(t, fn));
    return () => evs.forEach(([t, fn]) => host.removeEventListener(t, fn));
  }, [ref, setOn]);
}

export default function Icon({ name, cls = '', size, ...rest }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useTriggerHover(ref, setOn);
  const Comp = ICONS[name];
  if (!Comp) return null;
  return (
    <Comp ref={ref} size={size ?? sizeFrom(cls)} className={`ico ${cls}`.trim()} animate={on}
      aria-hidden="true" focusable="false" {...rest} />
  );
}
