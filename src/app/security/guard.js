/* Protección de formularios (v25). Todo corre en el navegador porque NidU todavía no tiene servidor:
   frena bots y abuso casual, pero un servidor debe repetir estas reglas (ver README, «Seguridad»).
   1. Antibots: un campo trampa invisible (honeypot) en cada formulario y un tiempo mínimo de llenado.
   2. Antispam: máximo de envíos por minuto y mensajes sin enlaces ni texto repetido.
   3. Límite de intentos al iniciar sesión: 5 intentos fallidos → bloqueo de 1 min, que se duplica (máx. 15 min). */

import { G } from '../legacy.js';

const LOGIN_KEY = 'nidu-login-guard';
const MAX_TRIES = 5;
const SEND_FORMS = new Set(['contact', 'review', 'reg', 'sso', 'login', 'setup']);
const SEND_ACTS = { sendReport: 'report', sendBug: 'bug' };
const RATE = { max: 5, windowMs: 60_000 };
const MIN_FILL_MS = 1500;
const sends = {};

const toast = (m, t) => window.toast?.(m, t);
const read = () => { try { return JSON.parse(localStorage.getItem(LOGIN_KEY)) || {}; } catch (_) { return {}; } };
const write = (v) => { try { localStorage.setItem(LOGIN_KEY, JSON.stringify(v)); } catch (_) { /* sin almacenamiento */ } };

/* ---------- antispam ---------- */
const URL_RE = /(https?:\/\/|www\.|\.(com|net|xyz|ru|top|io)\b|bit\.ly|t\.me\/)/i;
export function spamReason(text = '') {
  const t = String(text);
  if (URL_RE.test(t)) return 'Por seguridad, los mensajes no pueden llevar enlaces.';
  if (/(.)\1{9,}/.test(t)) return 'El mensaje tiene demasiados caracteres repetidos.';
  if (t.length > 1200) return 'El mensaje es demasiado largo (máximo 1200 caracteres).';
  return '';
}
function rateOk(kind) {
  const now = Date.now();
  sends[kind] = (sends[kind] || []).filter((t) => now - t < RATE.windowMs);
  if (sends[kind].length >= RATE.max) return false;
  sends[kind].push(now);
  return true;
}
/* Para envíos que no son formularios (chat en React): true si se puede enviar. */
export function canSend(kind, text) {
  const why = spamReason(text);
  if (why) { toast(why, 'warning'); return false; }
  if (!rateOk(kind)) { toast('Demasiados envíos seguidos. Espera un minuto e inténtalo de nuevo', 'warning'); return false; }
  return true;
}

/* ---------- antibots: campo trampa + tiempo mínimo ---------- */
function arm(form) {
  if (form.dataset.armed) return;
  form.dataset.armed = '1';
  form.dataset.t0 = String(Date.now());
  const hp = document.createElement('div');
  hp.className = 'hp-field';
  hp.setAttribute('aria-hidden', 'true');
  hp.innerHTML = '<label>No llenes este campo<input type="text" name="website" tabindex="-1" autocomplete="off"></label>';
  form.append(hp);
}
const textOf = (root) => [...root.querySelectorAll('textarea, input[type=text]:not([name=website])')].map((i) => i.value).join(' ');

/* ---------- límite de intentos ---------- */
function lockLeft() { const g = read(); return g.lockUntil && g.lockUntil > Date.now() ? Math.ceil((g.lockUntil - Date.now()) / 1000) : 0; }
function fmt(s) { return s >= 60 ? `${Math.ceil(s / 60)} min` : `${s} s`; }
/* Resultado de un intento de inicio de sesión: si entró, se borra el contador; si no, suma un intento fallido. */
export function loginResult(ok) {
    const g = read();
    if (ok) { write({ locks: g.locks || 0 }); return; }
    const tries = (g.tries || 0) + 1;
    if (tries >= MAX_TRIES) {
      const locks = (g.locks || 0) + 1;
      const ms = Math.min(15 * 60_000, 60_000 * 2 ** (locks - 1));
      write({ tries: 0, locks, lockUntil: Date.now() + ms });
      toast(`Demasiados intentos. Por seguridad, espera ${fmt(Math.ceil(ms / 1000))} para volver a intentarlo`, 'error');
    } else {
      write({ ...g, tries });
      if (tries >= 3) toast(`Te quedan ${MAX_TRIES - tries} intentos antes de un bloqueo temporal`, 'warning');
    }
}
function afterLogin() {
  /* Con Supabase, el resultado llega por loginResult() cuando responde el servidor. Sin él (modo local),
     el envío de public/js corre justo después y basta con mirar si hay usuario. */
  if (window.niduCloud?.on) return;
  setTimeout(() => loginResult(!!G.S.user), 60);
}

export function installGuard() {
  /* Armar cada formulario que aparezca (también los de las ventanas). */
  const scan = () => document.querySelectorAll('form[data-form]').forEach(arm);
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
  /* Al cambiar de pantalla, el reloj del tiempo mínimo vuelve a empezar (un formulario oculto no cuenta como «leído»). */
  window.addEventListener('hashchange', () => setTimeout(() => {
    document.querySelectorAll('form[data-form]').forEach((f) => { f.dataset.t0 = String(Date.now()); });
  }, 0));

  /* Fase de captura: corre antes del manejador de public/js y puede detener el envío. */
  window.addEventListener('submit', (e) => {
    const form = e.target;
    const kind = form?.dataset?.form;
    if (!kind) return;
    const stop = (msg, type = 'warning') => { e.preventDefault(); e.stopImmediatePropagation(); if (msg) toast(msg, type); };
    if (form.querySelector('input[name=website]')?.value) { stop(''); return; } /* bot: se descarta en silencio */
    const isLogin = kind === 'login' || kind === 'sso';
    const left = isLogin && lockLeft();
    if (left) { stop(`Demasiados intentos. Espera ${fmt(left)} para volver a intentarlo`, 'error'); return; }
    if (SEND_FORMS.has(kind) && Date.now() - (+form.dataset.t0 || 0) < MIN_FILL_MS) { stop('Espera un momento antes de enviar'); return; }
    if (isLogin) afterLogin();
    if (kind === 'contact' || kind === 'review') {
      const why = spamReason(textOf(form));
      if (why) { stop(why); return; }
      if (!rateOk(kind)) stop('Demasiados envíos seguidos. Espera un minuto e inténtalo de nuevo');
    }
  }, true);

  /* Reportes y avisos que se envían con un botón (no son formularios). */
  window.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-act]');
    const kind = b && SEND_ACTS[b.dataset.act];
    if (!kind) return;
    const box = b.closest('#modal') || document;
    const why = spamReason(textOf(box));
    const blocked = why || !rateOk(kind);
    if (blocked) { e.preventDefault(); e.stopImmediatePropagation(); toast(why || 'Demasiados envíos seguidos. Espera un minuto', 'warning'); }
  }, true);

  window.niduGuard = { canSend, spamReason, loginResult, lockLeft };
}
