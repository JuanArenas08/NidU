/* Arranque de la app en React (migración por etapas: 1 Explorar, 2 Detalle y acceso,
   3 perfil, amigos, zonas, visitas y mensajes; 4 panel del agente, publicar, páginas legales y ventanas).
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
import { Profile, Friends, Zones, Visits, Chats, chatView } from './screens/student/index.js';
import './screens/student/student.css';
import Agent from './screens/agent/Agent.jsx';
import Publish, { pubSession, ensurePub, syncPub } from './screens/agent/Publish.jsx';
import Legal from './screens/legal/Legal.jsx';
import { installModalShell } from './modal/modalShell.js';
import { installLandingMenu } from './mobileNav.js';
import './responsive.css';
import './account/menu.css';
import { installResub } from './account/resub.js';
import { installPayMethod } from './account/payMethod.js';
import './feedback/feedback.css';
import Toaster, { installToasts } from './feedback/Toast.jsx';
import { bump, visits } from './store.js';
import { G } from './legacy.js';
import { installGuard } from './security/guard.js';
import { installAnalytics } from './analytics.js';
import { installFileGuard } from './security/files.js';
import { installErrorShield } from './security/errors.js';
import { installCloud } from './cloud/account.js';
import { installExtras } from './cloud/extras.js';
import { installDoubleClickGuard } from './cloud/once.js';
import { installNetwork } from './net/network.js';
import { installNearMe } from './geo/nearMe.js';
import { installOsmTiles } from './geo/osmTiles.js';
import { installCloudListings } from './cloud/listings.js';
import { installShare } from './share.js';
import { installHeaderSearch } from './headerSearch.js';
import { installCompare } from './compare/compare.js';
import { installNotifPanel } from './feedback/notifPanel.js';
import { installRentFlow } from './rentflow/rentflow.js';
import { installPhone } from './account/phone.js';
import { installFriends } from './friends/friends.js';
import { installRental } from './rentflow/rental.js';
import { installAvatar } from './account/avatar.js';
import { installAgentDocs } from './account/agentDocs.js';
import { installAgentOnboard } from './account/agentOnboard.js';
import { captureSeeds } from './cloud/seeds.js';
import { installAgentRent } from './rentflow/agentRent.js';
import ErrorBoundary from './security/ErrorBoundary.jsx';
import './security/security.css';
import { transitionTo, installTabCrossfade, trackCards } from './transitions.js';

const withMotion = (node) => <ErrorBoundary><MotionConfig reducedMotion="user">{node}</MotionConfig></ErrorBoundary>;

/* 0. Seguridad (v25): errores sin detalles internos y protección de formularios. */
installErrorShield();
installGuard();
installFileGuard();
installDoubleClickGuard();
installNetwork();
installNearMe();
installOsmTiles();
installShare();
installHeaderSearch();
installCompare();
installNotifPanel();
installRentFlow();
installPhone();
installFriends();
installRental();
installAvatar();
installAgentDocs();
installAgentOnboard();
captureSeeds();
installAgentRent();
installAnalytics();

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

/* Etapa 3: pantallas del estudiante. Sin sesión se va a «Ingresar», igual que antes. */
const studentRoots = {};
function studentScreen(id, Comp, needsUser = true) {
  return () => {
    if (needsUser && !G.S.user) { G.go('ingresar'); return; }
    if (!studentRoots[id]) {
      studentRoots[id] = createRoot(document.getElementById(id));
      flushSync(() => studentRoots[id].render(withMotion(<Comp />)));
    }
    bump();
  };
}
window.renderStudentProfile = studentScreen('sprofile', Profile);
window.renderFriends = studentScreen('friends', Friends);
window.renderZones = studentScreen('zones', Zones, false);
window.renderVisits = studentScreen('visits', Visits);
window.renderChats = studentScreen('chats', Chats);
/* Abrir una conversación (desde avisos o el detalle) ahora lleva a la bandeja con ese hilo abierto. */
window.openChat = (id) => {
  if (!G.S.chats.some((c) => c.id === id)) return;
  chatView.active = id;
  if (location.hash === '#mensajes') bump(); else G.go('mensajes');
};

/* Etapa 4: panel del agente, publicar y páginas legales. */
let agentRoot = null;
window.renderAgent = () => {
  if (!agentRoot) {
    agentRoot = createRoot(document.getElementById('agent'));
    flushSync(() => agentRoot.render(withMotion(<Agent />)));
  }
  bump();
};
let publishRoot = null;
let lastPub = null;
window.renderPublish = () => {
  /* Cada vez que se entra desde otra pantalla el formulario se arma de nuevo (borrador o edición). */
  const P = ensurePub();
  if (G.prevView !== 'publicar' || P !== lastPub) pubSession.n += 1;
  lastPub = P;
  if (!publishRoot) {
    publishRoot = createRoot(document.getElementById('publish'));
    flushSync(() => publishRoot.render(withMotion(<Publish />)));
  }
  bump();
};
window.pubPrev = syncPub;
window.pubPhotos = bump;
const legalRoots = {};
window.renderLegal = (kind) => {
  const id = `legal-${kind}`;
  if (!document.getElementById(id)) return;
  if (!legalRoots[id]) {
    legalRoots[id] = createRoot(document.getElementById(id));
    flushSync(() => legalRoots[id].render(withMotion(<Legal kind={kind} />)));
  }
  document.title = `${G.LEGAL_PAGES[kind].title} · NidU`;
};
installModalShell();
installLandingMenu();
installToasts();
installResub();
installPayMethod();
/* Cuentas reales (Supabase): reemplaza el acceso simulado y sincroniza los datos de la cuenta. */
installCloud().then(installExtras).then(installCloudListings);
const toastEl = document.createElement('div');
toastEl.id = 'toastHost';
document.body.append(toastEl);
createRoot(toastEl).render(withMotion(<Toaster />));
/* Avisos de la campana que se abren con Enter o Espacio (son div con role="button"). */
document.addEventListener('keydown', (e) => {
  const el = e.target.closest?.('[role="button"][data-act]');
  if (el && (e.key === 'Enter' || e.key === ' ') && el.tagName !== 'BUTTON') { e.preventDefault(); el.click(); }
});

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
const STUDENT = { perfil: 'renderStudentProfile', amigos: 'renderFriends', zonas: 'renderZones', visitas: 'renderVisits', mensajes: 'renderChats' };
if (STUDENT[startView]) window[STUDENT[startView]]();
if (startView === 'agente') window.renderAgent();
if (startView === 'publicar') window.renderPublish();
if (['nosotros', 'privacidad', 'terminos', 'creditos'].includes(startView)) window.renderLegal(startView);
if (startView === 'registro' || startView === 'ingresar') window.renderAuth(startView === 'ingresar' ? 'login' : 'reg');

/* 5. La app está lista: se quita el Skeleton de arranque (public/boot/). Espera a las fuentes
   (máximo 1.2 s) para que el cambio no salte de una tipografía a otra. */
const fontsReady = document.fonts?.ready ?? Promise.resolve();
Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(() => {
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('app-ready')));
  setTimeout(() => document.getElementById('bootSkel')?.remove(), 700);
});
