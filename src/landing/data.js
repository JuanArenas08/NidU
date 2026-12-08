/* Datos de la portada: se leen del prototipo (public/js/data.js y ui.js vía window.NiduData),
   así la portada y la app nunca se contradicen. */
const D = window.NiduData;

export const SAMPLE = D.L[0]; // Habitación amoblada en Prosperina
export const BUDGET = 180;
export const UNIS = D.UNIS;
export const ZONE_AVG = D.ZAVG[SAMPLE.zone];
export const nearCount = (uni) => D.visible().filter((l) => D.km(l, uni) < 4).length;
export const NEAR_COUNT = nearCount('espol');
/** Deja la universidad elegida en la portada como punto de partida de la app (ordenada por cercanía). */
export const pickUni = (uni) => D.pickUni(uni);
/** Datos de una universidad para su panel: arriendos a menos de 4 km, precio mínimo y promedio, minutos en bus. */
export const uniStats = (uni) => {
  const near = D.visible().filter((l) => D.km(l, uni) < 4);
  const n = near.length || 1;
  return {
    count: near.length,
    min: near.length ? Math.min(...near.map((l) => l.price)) : 0,
    avg: Math.round(near.reduce((a, l) => a + l.price, 0) / n),
    bus: Math.round(near.reduce((a, l) => a + D.busMin(D.km(l, uni)), 0) / n),
  };
};
export const SAMPLE_KM = D.km(SAMPLE, 'espol');
export const SAMPLE_TRIP = D.how(SAMPLE_KM);
export const NEAR_DAILY_MIN = D.busMin(SAMPLE_KM) * 2;
export const FAR_ORIGIN = D.ORIG.milagro;
export const FAR_DAILY_MIN = FAR_ORIGIN.t * 2;
export const PLAN_PRICE = D.PLAN_PRICE;
export const roomSvg = (kind, pal) => D.room(kind, pal);
export const fairForBudget = () => D.fair(SAMPLE.price, BUDGET);
export const fairForZone = () => D.zfair(SAMPLE.price, SAMPLE.zone);
/** Posición (0–100) de un precio en la escala $90–$300 del medidor. */
export const meterPct = (p) => Math.max(4, Math.min(96, ((p - 90) / (300 - 90)) * 100));

/* Tiempo de viaje para todas las universidades (no solo ESPOL):
   - cerca: minutos diarios en bus (ida y vuelta) de los arriendos a menos de 3 km de cada universidad,
     promediados por universidad y luego entre universidades;
   - lejos: viajar a diario desde ciudades cercanas a Guayaquil (tiempos de ejemplo del prototipo). */
const nearByUni = Object.keys(D.UNIS)
  .map((u) => {
    const near = D.visible().filter((l) => D.km(l, u) < 3);
    return near.length ? near.reduce((s, l) => s + D.busMin(D.km(l, u)) * 2, 0) / near.length : null;
  })
  .filter((v) => v != null);
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

export const UNI_COUNT = nearByUni.length;
export const NEAR_AVG_MIN = Math.round(mean(nearByUni));
export const COMMUTE_ORIGINS = ['duran', 'daule', 'milagro', 'babahoyo', 'salinas']
  .map((k) => ({ key: k, name: D.ORIG[k].n, min: D.ORIG[k].t * 2 }));
export const FAR_AVG_MIN = Math.round(mean(COMMUTE_ORIGINS.map((o) => o.min)));
export const SAVED_MIN = FAR_AVG_MIN - NEAR_AVG_MIN;
export const CLASS_DAYS = 22;
