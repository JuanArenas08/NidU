/* Transiciones con View Transitions (nativo del navegador):
   - entre pantallas: crossfade con desenfoque;
   - entre pestañas: crossfade corto;
   - "share element": la foto del arriendo vuela de la tarjeta al detalle y vuelve.
   Sin soporte o con movimiento reducido, el cambio es inmediato como antes. */
import { G } from './legacy.js';

const HERO = 'nidu-hero';
const TAB_SEL = '.seg > button, .anav button, [data-act="aTab"], [data-act="agentTab"]';

export const canTransition = () =>
  typeof document.startViewTransition === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches;

const viewOn = () => document.querySelector('.view.on')?.dataset.view;
/* Las anclas del inicio (#como, #beneficios…) son la misma pantalla: se desplaza sin transición. */
const LANDING_ANCHORS = ['como', 'beneficios', 'agentes', 'cierre'];
const hashView = () => { const h = location.hash.slice(1) || 'inicio'; return LANDING_ANCHORS.includes(h) ? 'inicio' : h; };
const detailHero = () => document.querySelector('#detail .gal > div:first-child');
const cardThumb = (id) => (id == null ? null : document.querySelector(`#explore .card[data-id="${id}"] .th`));

let lastCard = null;

/* Recuerda qué tarjeta se abrió (clic o Enter) para usar su foto como elemento compartido. */
export function trackCards() {
  const mark = (e) => { const c = e.target.closest?.('.card[data-id]'); if (c) lastCard = c; };
  document.addEventListener('click', mark, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter') mark(e); }, true);
}

/* Envuelve el router antiguo: update() cambia de pantalla de forma síncrona. */
export function transitionTo(update) {
  const from = viewOn();
  const to = hashView();
  if (!canTransition() || !from || from === to) { update(); return; }

  const fromCard = from === 'explorar' && to === 'arriendo';
  const toCard = from === 'arriendo' && to === 'explorar';
  const out = fromCard ? (lastCard?.isConnected ? lastCard.querySelector('.th') : null) : toCard ? detailHero() : null;
  if (out) out.style.viewTransitionName = HERO;

  let incoming = null;
  const vt = document.startViewTransition(() => {
    if (out) out.style.viewTransitionName = '';
    try { update(); } catch (err) { console.error(err); }
    if (!out) return;
    incoming = fromCard ? detailHero() : cardThumb(G.S.sel?.id);
    if (incoming) {
      incoming.closest('.card')?.scrollIntoView({ block: 'nearest' });
      incoming.style.viewTransitionName = HERO;
    }
  });
  /* Si el navegador cancela la transición (por ejemplo, cambia el tamaño de la ventana), no es un error. */
  vt.ready.catch(() => {});
  vt.finished.catch(() => {}).finally(() => { if (incoming) incoming.style.viewTransitionName = ''; });
}

/* Pestañas y controles segmentados: se repite el clic dentro de la transición. */
export function installTabCrossfade() {
  let replaying = false;
  document.addEventListener('click', (e) => {
    if (replaying || !canTransition()) return;
    const b = e.target.closest(TAB_SEL);
    /* El acceso anima sus pasos con Motion (screens/auth): no se duplica la transición. */
    if (!b || b.classList.contains('on') || b.closest('.auth')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const root = document.documentElement;
    root.dataset.vt = 'tab';
    const vt = document.startViewTransition(() => {
      replaying = true;
      try { b.click(); } finally { replaying = false; }
    });
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).finally(() => { delete root.dataset.vt; });
  }, true);
}
