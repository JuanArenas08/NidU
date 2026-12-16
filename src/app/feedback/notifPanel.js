/* Notificaciones y Novedades (v26.2). Reemplaza el panel de la campana y newsModal de public/js/ui.js.
   Panel: dos pestañas, «Avisos» (lo que te pasa a ti) y «Novedades» (cambios de NidU), para no mezclarlos.
   Los avisos se agrupan en «Hoy» y «Antes», con un punto en los no leídos y «Marcar todo como leído».
   Novedades: versión y fecha, máximo 3 puntos con su ícono de color y un botón para probar cada uno. */
/* global S, notifList, notifIcon, ic, esc, modal, mhead */
import './notif.css';

const TONES = ['blue', 'good', 'gold'];
const keyOf = (n) => `${n.k}|${n.t}|${n.s}`;
const store = () => `nidu-notif-read:${S.user?.email || 'demo'}`;
function readSet() { try { return new Set(JSON.parse(localStorage.getItem(store()) || '[]')); } catch (_) { return new Set(); } }
function saveRead(set) { try { localStorage.setItem(store(), JSON.stringify([...set].slice(-200))); } catch (_) { /* sin almacenamiento */ } }
const isToday = (h = '') => /hoy|ahora|min|\bh\b|hace \d+ h|^\d{1,2}:\d{2}$/.test(h);
let tab = 'avisos';

function actOf(n) {
  if (n.k === 'link') return `data-act="linkWiz" data-id="${n.linkId}"`;
  if (n.k === 'invite') return 'data-act="go" data-v="amigos"';
  if (n.k === 'chat') return 'data-act="go" data-v="mensajes"';
  if (n.k === 'visit') return 'data-act="go" data-v="visitas"';
  if (n.k === 'app' && n.d) return `data-act="newsOpen" data-i="${S.notifApp.indexOf(n)}"`;
  if (n.id) return `data-act="openL" data-id="${n.id}"`;
  return '';
}
function item(n, read) {
  const unread = !read.has(keyOf(n));
  const act = actOf(n);
  return `<${act ? 'button type="button"' : 'div'} class="np-it ${unread ? 'new' : ''}" ${act} data-nkey="${esc(keyOf(n))}">
    <span class="np-ic t-${n.k}">${ic(notifIcon(n.k), 'sm')}</span>
    <span class="np-tx"><b>${esc(n.t)}</b><small>${esc(n.s)}</small><em>${esc(n.h)}</em></span>
    ${unread ? '<span class="np-dot" aria-label="Sin leer"></span>' : ''}</${act ? 'button' : 'div'}>`;
}

function panel() {
  const list = notifList();
  const read = readSet();
  const alerts = list.filter((n) => n.k !== 'app');
  const news = list.filter((n) => n.k === 'app');
  const unread = (arr) => arr.filter((n) => !read.has(keyOf(n))).length;
  const ua = unread(alerts); const un = unread(news);
  const today = alerts.filter((n) => isToday(n.h)); const before = alerts.filter((n) => !isToday(n.h));
  const group = (title, arr) => (arr.length ? `<h6>${title}</h6>${arr.map((n) => item(n, read)).join('')}` : '');
  const body = tab === 'avisos'
    ? (alerts.length ? group('Hoy', today) + group('Antes', before) : `<div class="np-empty">${ic('i-bell', 'lg')}<b>Todo al día</b><small>Aquí verás precios que bajan, mensajes y visitas.</small></div>`)
    : (news.length ? news.map((n) => item(n, read)).join('') : '<div class="np-empty"><b>Sin novedades</b></div>');
  return `<div class="np">
    <div class="np-head"><h5>Notificaciones</h5>${ua + un ? '<button type="button" class="np-all" data-np-all>Marcar todo como leído</button>' : ''}</div>
    <div class="np-tabs" role="tablist">
      <button type="button" role="tab" aria-selected="${tab === 'avisos'}" data-np-tab="avisos">Avisos${ua ? `<span class="np-n">${ua}</span>` : ''}</button>
      <button type="button" role="tab" aria-selected="${tab === 'novedades'}" data-np-tab="novedades">Novedades${un ? `<span class="np-n">${un}</span>` : ''}</button>
    </div>
    <div class="np-list" role="tabpanel">${body}</div></div>`;
}
function paint() { const m = document.getElementById('menu'); if (m && m.dataset.k === 'bell') m.innerHTML = panel(); }

function newsModal(i) {
  const n = S.notifApp[i];
  if (!n || !n.d) return;
  document.getElementById('menu')?.classList.remove('on');
  const read = readSet(); read.add(keyOf(n)); saveRead(read);
  modal(`${mhead(esc(n.t))}<div class="mb nw">
    <div class="nw-top"><span class="nw-ver">${esc(n.ver || 'Nueva versión')}</span>${n.date ? `<span class="nw-date">${esc(n.date)}</span>` : ''}</div>
    <p class="nw-lead">${esc(n.s)}</p>
    <ol class="nw-list">${n.d.slice(0, 3).map(([icon, title, desc, act, dest, label], k) => `<li>
      <span class="nw-ic tone-${TONES[k % 3]}">${ic(icon, 'sm')}</span>
      <div><b>${esc(title)}</b>${desc ? `<p>${esc(desc)}</p>` : ''}
      ${act ? `<button type="button" class="nw-go" data-act="${act}" ${act === 'go' ? `data-v="${dest}"` : act === 'agentGo' ? `data-t="${dest}"` : ''}>${esc(label || 'Ver')}${ic('i-chev', 'xs')}</button>` : ''}</div></li>`).join('')}</ol>
  </div><div class="mf"><button class="btn pri" data-act="close">Entendido</button></div>`);
}

export function installNotifPanel() {
  const orig = window.openMenu;
  window.openMenu = function openMenuV2(kind) {
    if (kind !== 'bell') { orig(kind); return; }
    const m = document.getElementById('menu');
    if (m.classList.contains('on') && m.dataset.k === 'bell') { m.classList.remove('on'); return; }
    m.dataset.k = 'bell';
    m.innerHTML = panel();
    m.classList.add('on');
  };
  window.newsModal = newsModal;
  window.addEventListener('click', (e) => {
    const t = e.target.closest?.('[data-np-tab], [data-np-all], .np-it, .nw-go');
    if (!t) return;
    if (t.dataset.npTab) { e.stopPropagation(); tab = t.dataset.npTab; paint(); document.querySelector(`[data-np-tab="${tab}"]`)?.focus(); return; }
    if (t.hasAttribute('data-np-all')) { e.stopPropagation(); const r = readSet(); notifList().forEach((n) => r.add(keyOf(n))); saveRead(r); paint(); return; }
    if (t.classList.contains('nw-go')) { document.getElementById('ov')?.classList.remove('on'); window.closeModal?.(); }
    if (t.dataset.nkey) { const r = readSet(); r.add(t.dataset.nkey); saveRead(r); if (!t.dataset.act) paint(); }
  }, true);
}
