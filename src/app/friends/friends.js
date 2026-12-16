/* Amigos (v27): buscar por nombre y enviar SOLICITUD; la otra persona acepta o rechaza.
   - Con cuenta real (Supabase): busca entre estudiantes registrados (search_students) y guarda la solicitud
     en friend_requests (migración 003). Solo se ve nombre y universidad.
   - En «Probar como…»: busca entre los estudiantes de ejemplo, que responden solos a los pocos segundos. */
/* global S, FR, store, toast, modal, mhead, esc, initials, closeModal */
import { bump } from '../store.js';
import { session } from '../cloud/account.js';
import { once } from '../cloud/once.js';
import { friendly } from '../cloud/client.js';

const UNI = { espol: 'ESPOL', ug: 'UG', ucsg: 'UCSG', uees: 'UEES' };
const COLS = ['#0469E6', '#2F8F6B', '#7C5CC4', '#E2725B', '#B07400', '#07275C'];
const colOf = (s) => COLS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLS.length];
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const real = () => !!session().uid;

/* ---------- datos ---------- */
export async function loadRealFriends() {
  const { sb } = session();
  if (!sb) return;
  const { data, error } = await sb.rpc('my_friends');
  if (!error) { S.realFriends = data || []; bump(); }
}
async function search(q) {
  if (real()) {
    const { sb } = session();
    const { data, error } = await sb.rpc('search_students', { q });
    if (error) { toast(friendly(error), 'error'); return []; }
    const known = new Map((S.realFriends || []).map((f) => [f.other_id, f.status]));
    return (data || []).map((p) => ({ id: p.id, n: p.full_name, u: UNI[p.uni] || 'Universidad', state: known.get(p.id) }));
  }
  const reqs = S.frReqs || [];
  return Object.entries(FR).filter(([, f]) => norm(f.n).split(' ').some((w) => w.startsWith(norm(q))) || norm(f.n).startsWith(norm(q)))
    .map(([k, f]) => ({ id: k, n: f.n, u: f.u, from: f.from, state: S.friends.has(k) ? 'aceptada' : reqs.find((r) => r.to === k && r.status === 'pendiente') ? 'pendiente' : null }));
}
async function sendRequest(id, name) {
  if (real()) {
    const { sb } = session();
    const { error } = await sb.from('friend_requests').insert({ to_id: id });
    if (error) { toast(String(error.message).includes('duplicate') ? 'Ya le enviaste una solicitud' : friendly(error), 'error'); return false; }
    await loadRealFriends();
    toast(`Solicitud enviada a ${name.split(' ')[0]}`);
    return true;
  }
  S.frReqs = S.frReqs || [];
  S.frReqs.push({ to: id, status: 'pendiente', h: 'ahora' });
  store();
  toast(`Solicitud enviada a ${name.split(' ')[0]}`);
  /* Simulación: la otra persona responde (los de ejemplo aceptan; Bryan rechaza, para ver los dos casos) */
  setTimeout(() => {
    const r = S.frReqs.find((x) => x.to === id && x.status === 'pendiente');
    if (!r) return;
    const ok = id !== 'bryan';
    r.status = ok ? 'aceptada' : 'rechazada';
    if (ok) S.friends.add(id);
    S.notifStudent.unshift({ t: ok ? `${name.split(' ')[0]} aceptó tu solicitud` : `${name.split(' ')[0]} no aceptó tu solicitud`, s: ok ? 'Ya son amigos en NidU' : 'Puedes intentarlo más adelante', h: 'ahora', k: 'invite' });
    store(); bump();
    toast(ok ? `${name.split(' ')[0]} aceptó tu solicitud` : `${name.split(' ')[0]} no aceptó tu solicitud`, ok ? undefined : 'info');
  }, 3500);
  return true;
}
export async function answer(reqId, accept) {
  const { sb } = session();
  if (!sb) return;
  const { error } = await sb.from('friend_requests').update({ status: accept ? 'aceptada' : 'rechazada' }).eq('id', reqId);
  if (error) { toast(friendly(error), 'error'); return; }
  await loadRealFriends();
  toast(accept ? 'Solicitud aceptada' : 'Solicitud rechazada');
}

/* ---------- interfaz ---------- */
const row = (p) => `<div class="tenant fr-row"><div class="th2"><div class="av" style="background:${colOf(p.n)}">${esc(initials(p.n))}</div>
  <div style="flex:1;min-width:0"><b>${esc(p.n)}</b><small>${p.from ? `Viene de ${esc(p.from)} · ` : ''}estudia en ${esc(p.u)}</small></div>
  ${p.state === 'aceptada' ? '<span class="badge good">Amigos</span>' : p.state === 'pendiente' ? '<span class="badge">Enviada</span>'
    : `<button type="button" class="btn pri sm" data-fr-send="${esc(p.id)}" data-n="${esc(p.n)}">Enviar solicitud</button>`}</div></div>`;

function friendModal() {
  modal(`${mhead('Agregar amigo')}<div class="mb fr">
    <div class="fld"><label for="frQ">Busca por nombre</label>
      <div class="fr-search"><input class="inp" id="frQ" type="search" placeholder="Ej.: Valentina" autocomplete="off" spellcheck="false"></div>
      <p class="hint">${real() ? 'Escribe al menos 3 letras. Solo verás el nombre y la universidad.' : 'Modo prueba: busca entre estudiantes de ejemplo (prueba con «Val», «Kev» o «Bry»).'}</p></div>
    <div id="frRes" aria-live="polite"></div>
    <p class="mini" style="margin-top:8px">Agregar es enviar una solicitud: la otra persona decide si la acepta.</p>
  </div>`);
  const q = document.getElementById('frQ');
  let t = 0;
  q.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(async () => {
      const v = q.value.trim();
      const box = document.getElementById('frRes');
      if (!box) return;
      if (v.length < (real() ? 3 : 2)) { box.innerHTML = ''; return; }
      box.innerHTML = '<p class="hint">Buscando…</p>';
      const res = await search(v);
      if (!document.getElementById('frRes')) return;
      box.innerHTML = res.length ? res.map(row).join('') : `<p class="hint">No encontramos estudiantes con «${esc(v)}».</p>`;
    }, 300); /* espera a que termines de escribir: menos peticiones */
  });
  setTimeout(() => q.focus(), 60);
}

export function installFriends() {
  window.addFriendModal = friendModal;
  window.addEventListener('click', (e) => {
    const s = e.target.closest?.('[data-fr-send]');
    if (s) {
      once(`fr:${s.dataset.frSend}`, async () => {
        if (await sendRequest(s.dataset.frSend, s.dataset.n)) s.outerHTML = '<span class="badge">Enviada</span>';
      });
      return;
    }
    const a = e.target.closest?.('[data-fr-answer]');
    if (a) once(`fra:${a.dataset.frAnswer}`, () => answer(+a.dataset.frAnswer, a.dataset.ok === '1'));
  });
  if (real()) loadRealFriends();
  window.addEventListener('nidu:signedin', () => loadRealFriends());
  void closeModal;
}
