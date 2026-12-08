/* Avanza 0 → steps-1 cada `ms` mientras el elemento se ve, y vuelve a empezar.
   Con "reducir movimiento" se queda en el último paso (la escena completa, sin animar). */
import { useEffect, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

export default function useLoopStep(ref, steps, ms = 1400, hold = 2) {
  const reduce = useReducedMotion();
  const inView = useInView(ref, { margin: '-10% 0px' });
  const [step, setStep] = useState(reduce ? steps - 1 : 0);
  useEffect(() => {
    if (reduce || !inView) return undefined;
    let i = 0;
    let rest = 0;
    const id = setInterval(() => {
      if (i === steps - 1 && rest < hold) { rest += 1; return; } /* pausa con la escena completa */
      rest = 0;
      i = (i + 1) % steps;
      setStep(i);
    }, ms);
    return () => clearInterval(id);
  }, [reduce, inView, steps, ms, hold]);
  return reduce ? steps - 1 : step;
}
