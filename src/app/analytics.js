/* Analítica preparada (v25). Hoy NO mide nada: public/config.js no tiene proveedor ni ID.
   Para activarla, pon en config.js { provider: 'ga4', id: 'G-XXXXXXXXXX' } o { provider: 'goatcounter', id: 'tu-cuenta' }.
   Solo carga si la persona aceptó «Analítica» en el aviso de cookies; si luego la rechaza, deja de enviar.
   Mide vistas de pantalla (cada #ruta) sin datos personales: nunca nombre, correo ni teléfono. */
const cfg = () => (window.NIDU_CONFIG && window.NIDU_CONFIG.analytics) || {};
let loaded = false;

const consented = () => {
  try { return !!JSON.parse(localStorage.getItem('nidu-consent') || 'null')?.analytics; } catch (_) { return false; }
};
const enabled = () => !!(cfg().provider && cfg().id && consented());
const pagePath = () => `/${(location.hash.slice(1) || 'inicio').split('?')[0]}`;

function load() {
  if (loaded) return;
  const { provider, id } = cfg();
  const s = document.createElement('script');
  s.async = true;
  if (provider === 'ga4') {
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true, send_page_view: false });
  } else if (provider === 'goatcounter') {
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${id}.goatcounter.com/count`;
    s.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
  } else return;
  document.head.append(s);
  loaded = true;
}

export function track(path = pagePath()) {
  if (!enabled()) return;
  load();
  const { provider, id } = cfg();
  if (provider === 'ga4') window.gtag?.('event', 'page_view', { page_path: path, page_title: document.title, send_to: id });
  if (provider === 'goatcounter') setTimeout(() => window.goatcounter?.count?.({ path, title: document.title }), 400);
}

export function installAnalytics() {
  const prev = window.applyConsent;
  /* Al cambiar las cookies: si se aceptó analítica, empieza a medir; si se rechazó, deja de enviar
     (y en GA4 se marca el consentimiento como negado). */
  window.applyConsent = (...a) => {
    prev?.(...a);
    if (enabled()) track();
    else if (loaded && cfg().provider === 'ga4') window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  };
  window.addEventListener('hashchange', () => setTimeout(() => track(), 50));
  track();
}
