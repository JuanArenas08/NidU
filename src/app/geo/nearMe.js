/* «Cerca de mí» (v26): ordena los arriendos por distancia a tu ubicación.
   - El permiso de ubicación se pide SOLO al tocar el chip, nunca al abrir la página.
   - Se usa una sola lectura aproximada (sin GPS fino ni seguimiento continuo: casi no gasta batería).
   - La ubicación vive solo en memoria: no se guarda en el dispositivo ni se envía a ningún servidor.
   - El mapa de NidU es ilustrativo, así que la posición se traslada con un ajuste aproximado
     (calculado con la ubicación real de las 4 universidades; error de ~1 km). */
/* global S, store, renderExplore, toast */
const AX = [6226.951, 3016.916, 504718.786];   // x = a·lng + b·lat + c
const AY = [42.882, -4703.644, -6427.313];     // y = a·lng + b·lat + c
const toMap = (lat, lng) => ({ x: AX[0] * lng + AX[1] * lat + AX[2], y: AY[0] * lng + AY[1] * lat + AY[2] });
const inGye = (lat, lng) => lat > -2.35 && lat < -1.95 && lng > -80.15 && lng < -79.75;

function locate() {
  return new Promise((ok, fail) => {
    if (!('geolocation' in navigator)) { fail(new Error('nogeo')); return; }
    navigator.geolocation.getCurrentPosition((p) => ok(p.coords), fail, { enableHighAccuracy: false, timeout: 12_000, maximumAge: 5 * 60_000 });
  });
}

export function installNearMe() {
  window.addEventListener('click', async (e) => {
    const b = e.target.closest?.('[data-act="qNear"]');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (S.f.sort === 'yo') { S.f.sort = 'cerca'; store(); renderExplore(); return; }
    try {
      b.setAttribute('aria-busy', 'true');
      const c = await locate();
      if (!inGye(c.latitude, c.longitude)) { toast('Parece que no estás en Guayaquil: seguimos ordenando por cercanía a tu universidad', 'info'); return; }
      S.me = toMap(c.latitude, c.longitude);
      S.f.sort = 'yo'; store(); renderExplore();
      toast('Ordenado por cercanía a tu ubicación (aproximada)');
    } catch (err) {
      const denied = err && err.code === 1;
      toast(denied ? 'No diste permiso de ubicación. Puedes activarlo en el candado junto a la dirección del sitio.' : 'No pudimos obtener tu ubicación. Inténtalo de nuevo.', denied ? 'info' : 'error');
    } finally { b.removeAttribute('aria-busy'); }
  }, true);
}
