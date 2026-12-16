/* «Cerca de mí» (v26): ordena los arriendos por distancia a tu ubicación.
   - El permiso de ubicación se pide SOLO al tocar el chip, nunca al abrir la página.
   - Se usa una sola lectura aproximada (sin GPS fino ni seguimiento continuo: casi no gasta batería).
   - La ubicación vive solo en memoria: no se guarda en el dispositivo ni se envía a ningún servidor.
   - v29: el mapa es real (OpenStreetMap), así que la posición se pasa al plano con la proyección exacta (geoXY). */
/* global S, store, renderExplore, toast */
/* global geoXY */
const toMap = (lat, lng) => geoXY(lat, lng);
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
