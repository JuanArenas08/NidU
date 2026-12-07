/* Estado compartido con el código antiguo: el objeto global S sigue siendo la fuente de verdad.
   bump() avisa a React que S cambió y redibuja en el acto (necesario dentro de una View Transition). */
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

let version = 0;
const subs = new Set();
const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn); };

export function bump() {
  version += 1;
  const run = () => subs.forEach((fn) => fn());
  try { flushSync(run); } catch { run(); }
}

export const useTick = () => useSyncExternalStore(subscribe, () => version);

/* Cuántas veces se entró a Explorar desde otra pantalla (el mapa se recentra al entrar). */
export const visits = { explore: 0 };
