/* Mapa de Explorar: el mapa propio de public/js (initMap) dentro de un div que React no toca.
   Los pines solo se redibujan cuando cambian los resultados, así no se cierra un globo abierto. */
import { useLayoutEffect, useRef } from 'react';
import { G } from '../../legacy.js';
import { visits } from '../../store.js';

function pinsHTML(list, S, U) {
  const rad = Math.min(S.f.dist * 62 * 2, 1600);
  return `<div class="radius" style="left:${U.x}px;top:${U.y}px;width:${rad}px;height:${rad}px"></div>`
    + G.uniMarkers(S.uni)
    + list.map((l) => `<div class="pin ${G.fair(l.price).k} ${l.mine ? 'mine' : ''}" style="left:${l.x}px;top:${l.y}px" data-act="pin" data-id="${l.id}" data-hov="${l.id}"><div class="p">$${l.price}</div><div class="t"></div></div>`).join('')
    + '<div id="pop"></div>';
}

export default function MapPane({ list }) {
  const el = useRef(null);
  const map = useRef(null);
  const last = useRef({ sig: '', visit: -1 });

  useLayoutEffect(() => {
    const m = G.initMap(el.current, { wheel: true, onCenter: () => { const u = G.UNIS[G.S.uni]; m.center(u.x, u.y, 1.4); } });
    map.current = m;
  }, []);

  useLayoutEffect(() => {
    const m = map.current;
    if (!m) return;
    const { S } = G;
    const U = G.UNIS[S.uni];
    const sig = `${S.uni}|${S.f.dist}|${S.budget}|${list.map((l) => `${l.id}:${l.price}`).join(',')}`;
    if (sig !== last.current.sig) { m.layer.innerHTML = pinsHTML(list, S, U); }
    const uniChanged = !last.current.sig.startsWith(`${S.uni}|`);
    if (uniChanged || visits.explore !== last.current.visit) requestAnimationFrame(() => m.center(U.x + 60, U.y + 40, 1.35));
    last.current = { sig, visit: visits.explore };
  });

  return <div className="map" id="exMap" ref={el} />;
}
