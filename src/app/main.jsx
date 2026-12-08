/* Arranque de la app en React (migración por etapas: 1 Explorar, 2 Detalle y acceso).
   Corre después de public/js: toma Explorar, pone iconos animados en todo el HTML antiguo
   y envuelve el router con transiciones. */
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MotionConfig } from 'motion/react';
import './app.css';
import './forms/forms.css';
import { installCardFields } from './forms/card.js';
import IslandHost from './IslandHost.jsx';
import TutorialHost from './tutorial/Tutorial.jsx';
import Explore from './screens/explore/Explore.jsx';
import Detail from './screens/detail/Detail.jsx';
import Auth, { authView } from './screens/auth/Auth.jsx';
import { bump, visits } from './store.js';
import { G } from './legacy.js';
import { transitionTo, installTabCrossfade, trackCards } from './transitions.js';

const withMotion = (node) => <MotionConfig reducedMotion="user">{node}</MotionConfig>;

/* 1. Iconos animados y fondos para las pantallas que aún no están en React. */
const hostEl = document.createElement('div');
hostEl.id = 'islandHost';
document.body.append(hostEl);
createRoot(hostEl).render(withMotion(<IslandHost />));

/* Tutorial del agente nuevo: capa propia, visible (islandHost está oculto). */
const tutEl = document.createElement('div');
tutEl.id = 'tutorialHost';
document.body.append(tutEl);
createRoot(tutEl).render(withMotion(<TutorialHost />));

/* 2. Explorar en React. Las acciones antiguas (filtros, comparar, orden) siguen llamando a estas funciones. */
let exploreRoot = null;
function mountExplore() {
  if (exploreRoot) return;
  exploreRoot = createRoot(document.getElementById('explore'));
  flushSync(() => exploreRoot.render(withMotion(<Explore />)));
}
window.renderExplore = () => {
  if (G.prevView !== 'explorar') visits.explore += 1;
  mountExplore();
  bump();
};
window.paintResults = bump;
window.paintCmp = bump;

/* Detalle del arriendo en React (etapa 2). */
let detailRoot = null;
window.renderDetail = () => {
  if (!detailRoot) {
    detailRoot = createRoot(document.getElementById('detail'));
    flushSync(() => detailRoot.render(withMotion(<Detail />)));
  }
  bump();
};

/* Inicio de sesión y registro en React (etapa 2). */
const authRoots = {};
window.renderAuth = (mode) => {
  authView.mode = mode;
  const id = mode === 'login' ? 'authLogin' : 'authReg';
  if (!authRoots[id]) {
    authRoots[id] = createRoot(document.getElementById(id));
    flushSync(() => authRoots[id].render(withMotion(<Auth mode={mode} />)));
  }
  bump();
};

/* 3. Router con transiciones (crossfade, desenfoque y elemento compartido). */
const legacyRender = window.render;
window.removeEventListener('hashchange', legacyRender);
const routed = () => transitionTo(legacyRender);
window.render = routed;
window.addEventListener('hashchange', routed);
installTabCrossfade();
trackCards();
installCardFields();

/* 4. Si la página cargó directo en Explorar, React toma la pantalla ya. */
const startView = document.querySelector('.view.on')?.dataset.view;
if (startView === 'explorar') window.renderExplore();
if (startView === 'arriendo') window.renderDetail();
if (startView === 'registro' || startView === 'ingresar') window.renderAuth(startView === 'ingresar' ? 'login' : 'reg');
