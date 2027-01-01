import '../a11y/hints.js';
/* Arriendo activo (v28): titular, roomies, pagos por persona, recordatorios y terminación.
   ─────────────────────────────────────────────────────────────────────────────────────────
   MODELO (S.myRent, se guarda en la cuenta):
     { lid, role:'titular'|'roomie', sinceISO, term, members:[{ n, me, role, amount, joinedISO, paid:{[periodo]:true}, exitISO }],
       endISO, sent:{[clave]:true} }
   - Un PERIODO es un mes contado desde el día de inicio (periodo 0 = el mes que se firmó). Cada periodo vence en su primer día.
   - Cada persona paga SU parte (amount) en NidU; el agente recibe el total. Si alguien no paga, el titular responde por
     la diferencia (así lo dicen los Términos).
   - Solo en arriendos «casa o depa completo» que el agente permite compartir (l.shareOk) el titular suma roomies,
     hasta el máximo de personas (l.cap). Cada roomie lo APRUEBA el agente.
   - Terminar (titular) o salir (roomie): con 15 días de aviso; termina en la siguiente fecha de pago si faltan 15 días
     o más; si faltan menos, en la del mes siguiente. Un roomie con pagos pendientes NO puede salir.
   - Recordatorios: 15 días antes, 3 días antes y el día del pago. En el navegador se generan al abrir la app;
     con cuenta real además llegan por correo (función payment-reminders + pg_cron, migración 004).
   - «Simular: avanzar…» mueve el reloj SOLO de este prototipo (S.simDays) para probar vencimientos.
   FUTURO (no hecho, a propósito): cobro automático con la tarjeta guardada (Stripe Billing o Payphone), contrato en PDF
   firmado electrónicamente, multas por atraso según la ley de inquilinato y registro del contrato. */
/* global S, L, FR, store, toast, modal, mhead, closeModal, esc, ic, fmtD, addDays, addMonths, today0, agentOf, pmText */
import { bump } from '../store.js';
import { G } from '../legacy.js';
import { endRent } from './rentflow.js';

/* ---------- reloj del prototipo ---------- */
export const now = () => addDays(today0(), S.simDays || 0);
const D = (iso) => new Date(iso);
const daysBetween = (a, b) => Math.round((b - a) / 864e5);

/* ---------- periodos y estado de pago ---------- */
export function periodIndex(r, d = now()) {
  const s = D(r.sinceISO); let i = 0;
  while (addMonths(s, i + 1) <= d) i++;
  return i;
}
export const dueOf = (r, i) => addMonths(D(r.sinceISO), i);
export const nextDue = (r) => dueOf(r, periodIndex(r) + 1);
/* Periodos que debe una persona hasta hoy (desde que se unió) */
export function owed(r, m) {
  const cur = periodIndex(r); const from = periodIndex(r, D(m.joinedISO));
  const out = [];
  for (let i = from; i <= cur; i++) if (!m.paid?.[i]) out.push(i);
  return out;
}
export function statusOf(r, m) {
  const o = owed(r, m);
  if (!o.length) return { k: 'good', t: 'Al día' };
  /* Para quien se unió a mitad de periodo, ese mes vence el día que se unió */
  const eff = (i) => { const d = dueOf(r, i); const j = D(m.joinedISO); return d < j ? j : d; };
  const late = o.some((i) => daysBetween(eff(i), now()) > 0);
  return late ? { k: 'bad', t: `Atrasado (${o.length} ${o.length === 1 ? 'mes' : 'meses'})` } : { k: 'mid', t: 'Por pagar' };
}
/* Fecha a mostrar: la del primer mes pendiente (o la del siguiente, si está al día) */
export function payDate(r, m) {
  const o = owed(r, m);
  if (!o.length) return nextDue(r);
  const d = dueOf(r, o[0]); const j = D(m.joinedISO);
  return d < j ? j : d;
}
export const me = (r) => r?.members.find((m) => m.me);
export const total = (r) => r.members.reduce((a, m) => a + m.amount, 0);

/* Fecha de fin con 15 días de aviso */
export function endDateFor(r) {
  const nd = nextDue(r);
  return daysBetween(now(), nd) >= 15 ? nd : addMonths(nd, 1);
}

/* ---------- crear el arriendo al aceptar el acuerdo ---------- */
export function startRental(lk, l) {
  const st = lk.start ? D(lk.start) : today0();
  S.myRent = {
    lid: l.id, role: 'titular', sinceISO: st.toISOString(), term: lk.months || 6, endISO: null, sent: {},
    members: [{ n: S.user.name, me: true, role: 'titular', amount: lk.price || l.price, joinedISO: st.toISOString(), paid: { 0: true } }],
  };
  syncListing();
}
/* L.tenants (lo que ven el detalle y el agente) se deriva de S.myRent */
export function syncListing() {
  const r = S.myRent; if (!r) return;
  const l = L.find((x) => x.id === r.lid); if (!l) return;
  l.rented = true;
  l.tenants = r.members.map((m) => ({
    n: m.n, role: m.role, amount: m.amount, pay: statusOf(r, m).t.toLowerCase(), since: fmtD(D(m.joinedISO)), sinceISO: m.joinedISO,
    months: periodIndex(r) - periodIndex(r, D(m.joinedISO)), next: fmtD(payDate(r, m)), term: r.term,
    mates: r.members.filter((x) => x !== m).map((x) => x.n), from: m.me ? 'Tú' : '—', u: '',
  }));
}

/* ---------- fin del contrato o salida de un roomie, cuando llega la fecha avisada ---------- */
function applyEnds() {
  const r = S.myRent; if (!r) return false;
  if (r.endISO && now() >= D(r.endISO)) { endRent(r.lid); return true; }
  const mine = me(r);
  if (mine?.exitISO && now() >= D(mine.exitISO)) { endRent(r.lid); return true; }
  r.members.filter((m) => !m.me && m.exitISO && now() >= D(m.exitISO)).forEach((m) => {
    const tit = r.members.find((x) => x.role === 'titular'); if (tit) tit.amount += m.amount; // vuelve al titular
    r.members = r.members.filter((x) => x !== m);
    S.notifStudent.unshift({ t: `${m.n.split(' ')[0]} dejó la casa`, s: 'Su parte vuelve a ti hasta que sumes a otro roomie', h: 'ahora', k: 'new' });
  });
  return false;
}

/* Con reloj simulado los avisos muestran la fecha, no «ahora» */
const stamp = () => (S.simDays ? fmtD(now()) : 'ahora');

/* Dos meses sin pagar: recargo único del 5% para el arrendador, que se cobra en el próximo pago */
function applyFine(r, m, pend) {
  const key = `fine:${pend[0]}`;
  if (pend.length < 2 || r.sent[key]) return;
  r.sent[key] = true;
  const fine = Math.round(m.amount * 5) / 100;
  m.fine = (m.fine || 0) + fine;
  const s = `2 meses sin pagar: recargo del 5% ($${fine.toFixed(2)}) en el próximo pago`;
  S.notifStudent.unshift({ t: 'Tienes una penalización por atraso', s, h: stamp(), k: 'pay' });
  (S.notifAgent ||= []).unshift({ t: `${m.n} está atrasado`, s, h: stamp(), k: 'pay' });
}

/* ---------- recordatorios (15, 3 y 0 días) ---------- */
export function checkReminders() {
  if (applyEnds()) return;
  const r = S.myRent; if (!r) return;
  const m = me(r); if (!m) return;
  r.sent ||= {};
  const i = periodIndex(r);
  const pend = owed(r, m);
  applyFine(r, m, pend);
  const days = daysBetween(now(), nextDue(r));
  const push = (key, t, s) => { if (r.sent[key]) return; r.sent[key] = true; S.notifStudent.unshift({ t, s, h: stamp(), k: 'pay' }); toast(t, 'info'); };
  if (days === 15) push(`${i + 1}:15`, 'Tu próximo pago es en 15 días', `${fmtD(nextDue(r))} · $${m.amount}`);
  if (days === 3) push(`${i + 1}:3`, 'Faltan 3 días para tu pago', `${fmtD(nextDue(r))} · $${m.amount}`);
  if (pend.length && daysBetween(dueOf(r, pend[0]), now()) === 0) push(`${pend[0]}:0`, 'Hoy vence tu pago', `$${m.amount} · paga desde tu perfil`);
  if (pend.length && daysBetween(dueOf(r, pend[0]), now()) > 0) push(`${pend[0]}:late`, 'Tienes un pago atrasado', `$${m.amount * pend.length} pendientes`);
}

/* ---------- acciones ---------- */
function payMine() {
  const r = S.myRent; const m = me(r); const o = owed(r, m);
  if (!o.length) { toast('Estás al día'); return; }
  if (!S.payMethod) { toast('Agrega un método de pago en tu perfil'); window.payMethodModal?.('flow'); return; }
  const fine = m.fine || 0;
  const amt = +(m.amount * o.length + fine).toFixed(2);
  modal(`${mhead('Pagar mi parte')}<div class="mb"><div class="tenant"><div class="tgrid">
      <div><small>Meses</small><b>${o.map((i) => fmtD(dueOf(r, i))).join(', ')}</b></div><div><small>Total</small><b>$${amt.toFixed(2)}</b></div>${fine ? `<div><small>Incluye recargo 5%</small><b>$${fine.toFixed(2)}</b></div>` : ''}
      <div><small>Método de pago</small><b>${esc(pmText(S.payMethod))}</b></div><div><small>Va a</small><b>${esc(agentOf(L.find((x) => x.id === r.lid)).n)}</b></div></div></div>
    <div style="margin-top:14px" data-island="slide" data-act-target="rtPayGo" data-label="Desliza para pagar $${amt}" data-done="Pago realizado"></div><button type="button" hidden tabindex="-1" id="rtPayGo">Pagar</button>
    <div class="scam" style="margin-top:12px">${ic('i-shield', 'sm')}<div><b>Prototipo:</b> el pago es una simulación. Con Stripe activo se cobra en su página segura.</div></div></div>`);
  document.getElementById('rtPayGo').addEventListener('click', () => {
    if (!owed(r, m).length) return; // evita el doble pago
    o.forEach((i) => { m.paid[i] = true; });
    m.fine = 0;
    const done = `Pago de $${amt.toFixed(2)} completado (${fmtD(now())}).`;
    S.chats.find((c) => c.lid === r.lid)?.msgs.push({ sys: true, text: done, h: stamp() });
    S.notifStudent.unshift({ t: 'Pago completado', s: done, h: stamp(), k: 'pay' });
    (S.notifAgent ||= []).unshift({ t: `${m.n} pagó`, s: done, h: stamp(), k: 'pay' });
    syncListing(); store(); bump();
    setTimeout(() => { modal(`${mhead('Pago completado')}<div class="mb paid-ok"><span aria-hidden="true">✓</span><p>${done}</p></div>`); }, 900);
  });
}
function nudge(n) {
  S.notifStudent.unshift({ t: `Le recordaste el pago a ${n.split(' ')[0]}`, s: 'Le llegó un aviso para que pague su parte', h: 'ahora', k: 'pay' });
  toast(`Le enviamos un recordatorio a ${n.split(' ')[0]}`);
  store(); bump();
}
function addRoomieModal() {
  const r = S.myRent; const l = L.find((x) => x.id === r.lid);
  const free = l.cap - r.members.length;
  if (!l.shareOk || free <= 0) { toast(l.shareOk ? 'Ya están completos' : 'Este arriendo no permite sumar roomies'); return; }
  const fr = [...S.friends].map((k) => ({ k, ...FR[k] })).filter((x) => x.n && !x.renting && !r.members.some((m) => m.n === x.n));
  const sug = Math.round(total(r) / (r.members.length + 1));
  modal(`${mhead('Sumar un roomie')}<div class="mb rt-add">
    <p style="color:var(--ink2);margin:0 0 10px">Quedan <b>${free}</b> ${free === 1 ? 'cupo' : 'cupos'} (máximo ${l.cap} personas). El agente debe aprobar a cada roomie.</p>
    <div class="fld"><label for="rtWho">¿Quién?</label><select class="inp" id="rtWho">${fr.map((f) => `<option value="${esc(f.k)}">${esc(f.n)} (amigo)</option>`).join('')}<option value="__post">Publicar que busco roomie (lo ven estudiantes sin arriendo)</option></select></div>
    <div class="fld"><label for="rtAmt">Cuánto pagará al mes ($)</label><input class="inp" id="rtAmt" type="number" min="1" max="${total(r) - 1}" value="${sug}"><div class="errtxt">Entre $1 y $${total(r) - 1}.</div></div>
    <p class="mini" id="rtSplit"></p></div>
    <div class="mf"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button type="button" class="btn pri" id="rtAddGo">Enviar</button></div>`);
  const amt = document.getElementById('rtAmt'); const split = document.getElementById('rtSplit');
  const upd = () => { const v = +amt.value || 0; const mine = me(r).amount - v; split.textContent = `Tú pasarías a pagar $${mine} (${Math.round((mine / total(r)) * 100)}%); el roomie $${v} (${Math.round((v / total(r)) * 100)}%). El total al agente sigue siendo $${total(r)}.`; };
  amt.addEventListener('input', upd); upd();
  document.getElementById('rtAddGo').addEventListener('click', () => {
    const v = +amt.value; const who = document.getElementById('rtWho').value;
    if (!(v >= 1 && v < me(r).amount)) { G.vfld('#rtAmt', false); return; }
    if (who === '__post') {
      S.roomPosts = (S.roomPosts || []).filter((p) => p.lid !== r.lid);
      S.roomPosts.push({ lid: r.lid, by: S.user.name, amount: v, spots: free, mine: true });
      closeModal(); store(); bump(); toast('Publicado: los estudiantes sin arriendo verán tu cupo en Explorar'); return;
    }
    r.pending = { n: FR[who].n, amount: v };
    closeModal(); store(); bump();
    toast(`Le enviamos la invitación a ${FR[who].n.split(' ')[0]}. Falta que el agente lo apruebe`);
  });
}
function approvePending() {
  const r = S.myRent; const p = r.pending; if (!p) return;
  const t = me(r);
  t.amount -= p.amount;
  r.members.push({ n: p.n, me: false, role: 'roomie', amount: p.amount, joinedISO: now().toISOString(), paid: {} });
  r.pending = null;
  syncListing(); store(); bump();
  S.notifStudent.unshift({ t: `${p.n.split(' ')[0]} ya vive contigo`, s: 'El agente aprobó al nuevo roomie', h: 'ahora', k: 'new' });
  toast('El agente aprobó al nuevo roomie');
}
function endModal() {
  const r = S.myRent; const m = me(r); const isTit = m.role === 'titular';
  if (!isTit && owed(r, m).length) { toast('Primero paga lo pendiente: con pagos atrasados no puedes salir'); return; }
  const end = endDateFor(r);
  modal(`${mhead(isTit ? 'Terminar el contrato' : 'Salir de la casa')}<div class="mb">
    <p>Se avisa con <b>15 días</b> de anticipación. ${isTit ? 'El contrato' : 'Tu salida'} terminaría el <b>${fmtD(end)}</b> (${daysBetween(now(), end)} días).</p>
    ${isTit && r.members.length > 1 ? '<p class="mini">Tus roomies y el agente recibirán el aviso.</p>' : '<p class="mini">El agente recibirá el aviso.</p>'}
    <p class="mini">Hasta esa fecha sigues pagando tu parte.</p></div>
    <div class="mf"><button type="button" class="btn ghost" data-act="close">Volver</button><button type="button" class="btn pri rt-danger" id="rtEndGo">Confirmar aviso</button></div>`);
  document.getElementById('rtEndGo').addEventListener('click', () => {
    if (isTit) r.endISO = end.toISOString(); else m.exitISO = end.toISOString();
    closeModal(); store(); bump(); toast(`Aviso enviado. Termina el ${fmtD(end)}`);
  });
}
function simAdvance(kind) {
  const r = S.myRent; if (!r) return;
  /* lo que decía «ahora» u «hoy» queda con la fecha en que ocurrió */
  [...(S.notifStudent || []), ...(S.notifAgent || [])].forEach((n) => { if (/^(ahora|hoy)/i.test(n.h)) n.h = fmtD(now()); });
  const target = kind === 'due' ? nextDue(r) : addDays(nextDue(r), -15);
  S.simDays = (S.simDays || 0) + Math.max(1, daysBetween(now(), target));
  syncListing(); checkReminders(); store(); bump();
  if (S.myRent) toast(`Simulación: hoy es ${fmtD(now())}`, 'info');
}

/* ---------- cupos que buscan roomie (los ven estudiantes sin arriendo) ---------- */
export function roomPosts() {
  const seed = [{ lid: 14, by: 'Ana Lucía R.', amount: 70, spots: 1 }];
  return [...seed, ...(S.roomPosts || [])].filter((p) => !p.mine && !(S.myRent && S.myRent.lid === p.lid));
}
/* Lista de cupos, detalle y perfil de cada estudiante */
const find = (lid) => ({ p: roomPosts().find((x) => x.lid === lid), l: L.find((x) => x.id === lid) });
const studentsOf = (p, l) => [...new Set([p.by, ...(l.tenants || []).map((t) => t.n)])];
const row = (attrs, title, sub) => `<button type="button" class="rm-row" ${attrs}><b>${esc(title)}</b><small>${esc(sub)}</small></button>`;

function roomiesModal() {
  const items = roomPosts().map((p) => {
    const l = L.find((x) => x.id === p.lid);
    return l ? row(`data-rt="rmDetail" data-id="${l.id}"`, l.t, `${l.zone} · busca ${p.by} · $${p.amount} al mes · ${p.spots} cupo(s)`) : '';
  }).join('');
  modal(`${mhead('Buscan roomie')}<div class="mb rm-list">${items || '<p>Por ahora no hay cupos publicados.</p>'}</div>`);
}
function roomDetail(lid) {
  const { p, l } = find(lid); if (!p || !l) return;
  const people = studentsOf(p, l).map((n) => row(`data-rt="rmStudent" data-id="${lid}" data-n="${esc(n)}"`, n, n === p.by ? 'Titular · ver perfil' : 'Roomie · ver perfil')).join('');
  modal(`${mhead(esc(l.t))}<div class="mb rm-list">
    <p>Pagarías <b>$${p.amount}</b> cada mes. Cupos: <b>${p.spots}</b>. Zona: ${esc(l.zone)}.</p>
    <h4>Estudiantes</h4>${people}
    <h4>Arrendador</h4>${row(`data-act="agentProfile" data-ag="${l.ag}"`, agentOf(l).n, 'Ver perfil del arrendador')}
    <h4>Arriendo</h4>${row(`data-rt="rmListing" data-id="${lid}"`, l.t, 'Ver el anuncio completo')}</div>
    <div class="mf"><button type="button" class="btn ghost" data-rt="roomies">Volver a la lista</button><button type="button" class="btn pri" data-rt="join" data-id="${lid}">Quiero unirme</button></div>`);
}
function studentModal(lid, n) {
  const { l } = find(lid); if (!l) return;
  const f = Object.values(FR).find((x) => x.n === n);
  modal(`${mhead('Perfil del estudiante')}<div class="mb rm-list"><p><b>${esc(n)}</b></p>
    <p>${f ? 'Está en tu lista de estudiantes de NidU.' : 'Perfil de ejemplo: todavía no comparte más datos.'}</p>
    ${row(`data-rt="rmListing" data-id="${lid}"`, l.t, 'Arriendo donde busca compartir')}</div>
    <div class="mf"><button type="button" class="btn ghost" data-rt="rmDetail" data-id="${lid}">Volver</button></div>`);
}

function joinPost(lid) {
  const p = roomPosts().find((x) => x.lid === lid); const l = L.find((x) => x.id === lid);
  if (!p || !l) return;
  if (S.myRent) { toast('Ya tienes un arriendo activo. Solo puedes tener uno a la vez'); return; }
  modal(`${mhead('Unirte como roomie')}<div class="mb">
    <p><b>${esc(l.t)}</b> · ${esc(l.zone)}</p>
    <div class="tenant"><div class="tgrid"><div><small>Titular</small><b>${esc(p.by)}</b></div><div><small>Pagarías</small><b>$${p.amount}/mes</b></div><div><small>Cupos</small><b>${p.spots}</b></div><div><small>Modalidad</small><b>Casa completa, hasta ${l.cap}</b></div></div></div>
    <p class="mini" style="margin-top:10px">Se envía una solicitud al titular; si acepta, el agente la aprueba. Desde ese día pagas tu parte del mes.</p></div>
    <div class="mf"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button type="button" class="btn pri" id="rpGo">Enviar solicitud</button></div>`);
  document.getElementById('rpGo').addEventListener('click', () => {
    S.joinReq = { lid, by: p.by, amount: p.amount };
    closeModal(); store(); bump(); toast(`Solicitud enviada a ${p.by.split(' ')[0]}`);
  });
}
function approveJoin() {
  const q = S.joinReq; const l = L.find((x) => x.id === q.lid); if (!q || !l) return;
  const st = now();
  const titular = (l.tenants && l.tenants[0]) || { n: q.by, amount: l.price };
  S.myRent = {
    lid: l.id, role: 'roomie', sinceISO: titular.sinceISO || addMonths(st, -1).toISOString(), term: 6, endISO: null, sent: {},
    members: [
      { n: q.by, me: false, role: 'titular', amount: Math.max(1, l.price - q.amount), joinedISO: titular.sinceISO || addMonths(st, -1).toISOString(), paid: { 0: true, 1: true } },
      { n: S.user.name, me: true, role: 'roomie', amount: q.amount, joinedISO: st.toISOString(), paid: {} },
    ],
  };
  S.joinReq = null;
  syncListing(); checkReminders(); store(); bump();
  toast('¡Ya eres roomie! Paga tu parte de este mes desde tu perfil');
}

/* Para arrendar: tarjeta, teléfono y foto de perfil obligatorios */
function requisitos(e) {
  const pub = S.user?.role === 'agente' && e.target.closest?.('[data-act="go"][data-v="publicar"]');
  if (!e.target.closest?.('[data-act="linkWiz"],[data-act="flowSign"],[data-act="acceptInvite"],[data-rt="join"],[data-act="go"][data-v="publicar"]') || !S.user) return;
  if (e.target.closest('[data-v="publicar"]') && !pub) return;
  if (faltanRequisitos(pub)) { e.preventDefault(); e.stopImmediatePropagation(); }
}
function faltanRequisitos(pub) {
  if (!S.user) return false;
  const req = [[S.payMethod, 'Tarjeta de pago'], [S.user.phone, 'Número de teléfono'], [S.user.avatar, 'Foto de perfil'], ...(pub ? [[S.subscribed, 'Suscripción activa']] : [])];
  const ok = req.filter(([v]) => v).length;
  if (ok === req.length) return false;
  modal(`${mhead('Completa tu perfil')}<div class="mb cp">
    <div class="cp-hero" aria-hidden="true">${ic('i-shield')}</div>
    <p>Te falta poco para poder ${pub ? 'publicar' : 'arrendar'}: <b>${ok} de ${req.length}</b> listos.</p>
    <div class="cp-bar"><i style="width:${(ok / req.length) * 100}%"></i></div>
    <ul>${req.map(([v, t]) => `<li class="${v ? 'ok' : ''}"><span aria-hidden="true">${v ? '✓' : '+'}</span>${t}<small>${v ? 'Listo' : 'Falta'}</small></li>`).join('')}</ul></div>
    <div class="mf"><button type="button" class="btn pri block" data-act="go" data-v="perfil">Completar ahora</button></div>`);
  return true;
}

export function installRental() {
  window.addEventListener('click', requisitos, true);
  window.faltanRequisitos = () => faltanRequisitos(false);
  window.niduSyncListing = syncListing;
  /* Mientras tengas un arriendo activo (como titular o roomie) no puedes arrendar otro */
  const origRenting = window.isRenting;
  window.isRenting = () => !!S.myRent || !!origRenting?.();
  window.addEventListener('click', (e) => {
    const t = e.target.closest?.('[data-rt]');
    if (!t) return;
    const a = t.dataset.rt;
    if (a === 'pay') payMine();
    if (a === 'nudge') nudge(t.dataset.n);
    if (a === 'add') addRoomieModal();
    if (a === 'approve') approvePending();
    if (a === 'end') endModal();
    if (a === 'sim15') simAdvance('15');
    if (a === 'simDue') simAdvance('due');
    if (a === 'roomies') roomiesModal();
    if (a === 'rmDetail') roomDetail(+t.dataset.id);
    if (a === 'rmStudent') studentModal(+t.dataset.id, t.dataset.n);
    if (a === 'rmListing') { closeModal(); location.hash = 'explorar'; setTimeout(() => document.querySelector(`[data-act="openL"][data-id="${t.dataset.id}"], .card[data-id="${t.dataset.id}"]`)?.click(), 300); }
    if (a === 'join') joinPost(+t.dataset.id);
    if (a === 'joinOk') approveJoin();
    if (a === 'cancelJoin') { S.joinReq = null; store(); bump(); }
  });
  /* Al abrir la app: actualizar estados y generar los recordatorios que correspondan */
  setTimeout(() => { if (S.myRent) { syncListing(); checkReminders(); store(); } }, 1500);
  window.addEventListener('nidu:signedin', () => setTimeout(() => { if (S.myRent) { syncListing(); checkReminders(); } }, 300));
}
