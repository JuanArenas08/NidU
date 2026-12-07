/* Datos de la portada: se leen del prototipo (public/js/data.js y ui.js vía window.NiduData),
   así la portada y la app nunca se contradicen. */
const D = window.NiduData;

export const SAMPLE = D.L[0]; // Habitación amoblada en Prosperina
export const BUDGET = 180;
export const UNIS = D.UNIS;
export const ZONE_AVG = D.ZAVG[SAMPLE.zone];
export const NEAR_COUNT = D.visible().filter((l) => D.km(l, 'espol') < 4).length;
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
