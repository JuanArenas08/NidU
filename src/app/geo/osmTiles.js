/* Mapa real (v29): mosaicos de OpenStreetMap debajo de los pines de NidU.
   - El motor del mapa sigue siendo el de public/js (initMap): mismo arrastre, zoom, pines y rutas.
     Este módulo solo dibuja, dentro del plano de 1000×680 px, los mosaicos que se ven en pantalla.
   - El plano es Web Mercator a 62 px/km (GEO en public/js/data.js), igual que OpenStreetMap, así que cada pin
     cae en su calle real.
   - Gratis y sin clave. Política de uso de tile.openstreetmap.org: atribución visible (la nota del mapa), sin
     descargas masivas y con caché del navegador. Para mucho tráfico real habría que usar un proveedor de mosaicos
     (MapTiler, Stadia, etc.) o un servidor propio: se cambia solo TILE_URL.
   - Sin conexión o si el servidor de mosaicos falla, vuelve el dibujo ilustrativo (clase osm-off). */
import { G } from '../legacy.js';

const TILE_URL = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
const ZMIN = 11;
const ZMAX = 18;
const PLANE_W = 1000;
const PLANE_H = 680;

function state(m) {
  if (!m.osm) m.osm = { layers: new Map(), z: null, raf: 0, ok: 0, bad: 0 };
  return m.osm;
}

function failBack(m, st) {
  if (st.ok === 0 && st.bad >= 4) m.el.classList.add('osm-off');
}

function draw(m) {
  const st = state(m);
  st.raf = 0;
  const host = m.inner.querySelector('.tiles');
  if (!host || m.el.classList.contains('osm-off')) return;
  const r = m.el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const { GEO } = G;
  const K = GEO.k;
  const z0 = Math.log2(K / 256);
  /* Vista normal: un nivel menos (menos detalle). Al acercar, el mapa completo. */
  st.s0 ||= m.s;
  const detail = m.s > st.s0 * 1.4 ? 0 : 1;
  const z = Math.max(ZMIN, Math.min(ZMAX, Math.round(z0 + Math.log2(m.s))));
  document.querySelectorAll('.map').forEach((e) => e.classList.toggle('map-far', detail === 1));
  const T = K / 2 ** z; // lado de un mosaico, en px del plano
  // Parte visible del plano (+ medio mosaico de margen para que al arrastrar no aparezcan huecos)
  const pad = T / 2;
  const vx0 = Math.max(0, -m.tx / m.s - pad);
  const vy0 = Math.max(0, -m.ty / m.s - pad);
  const vx1 = Math.min(PLANE_W, (r.width - m.tx) / m.s + pad);
  const vy1 = Math.min(PLANE_H, (r.height - m.ty) / m.s + pad);
  const ix0 = Math.floor((vx0 + GEO.x0) / T);
  const ix1 = Math.floor((vx1 + GEO.x0) / T);
  const iy0 = Math.floor((vy0 + GEO.y0) / T);
  const iy1 = Math.floor((vy1 + GEO.y0) / T);
  if ((ix1 - ix0 + 1) * (iy1 - iy0 + 1) > 120) return; // nunca pedir de golpe más de 120 mosaicos

  let layer = st.layers.get(z);
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'tz';
    layer.dataset.z = z;
    host.appendChild(layer);
    st.layers.set(z, layer);
  }
  host.appendChild(layer); // la capa del zoom actual siempre encima
  const want = new Set();
  let pending = 0;
  for (let ix = ix0; ix <= ix1; ix += 1) {
    for (let iy = iy0; iy <= iy1; iy += 1) {
      const key = `${ix}/${iy}`;
      want.add(key);
      if (layer.querySelector(`[data-k="${key}"]`)) continue;
      const img = new Image();
      img.dataset.k = key;
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      img.style.cssText = `left:${ix * T - GEO.x0}px;top:${iy * T - GEO.y0}px;width:${T + 0.5}px;height:${T + 0.5}px`;
      pending += 1;
      img.onload = () => { st.ok += 1; img.classList.add('on'); settle(m, st, z); };
      img.onerror = () => { st.bad += 1; img.remove(); failBack(m, st); settle(m, st, z); };
      img.src = TILE_URL(z, ix, iy);
      layer.appendChild(img);
    }
  }
  // Quitar mosaicos lejos de la vista en la capa actual (memoria acotada al arrastrar mucho)
  layer.querySelectorAll('img').forEach((img) => { if (!want.has(img.dataset.k)) img.remove(); });
  st.z = z;
  if (!pending) settle(m, st, z);
}

/* Las capas de otros zoom se quedan debajo hasta que la nueva termina de cargar (sin parpadeos). */
function settle(m, st, z) {
  if (st.z !== z) return;
  const layer = st.layers.get(z);
  if (!layer || layer.querySelector('img:not(.on)')) return;
  for (const [k, el] of st.layers) {
    if (k !== z) { el.remove(); st.layers.delete(k); }
  }
}

export function installOsmTiles() {
  window.niduTiles = (m) => {
    const st = state(m);
    if (!st.raf) st.raf = requestAnimationFrame(() => draw(m));
  };
  // Mapas que ya existían antes de cargar este módulo
  Object.values(G.MAPS || {}).forEach((m) => m?.apply?.());
}
