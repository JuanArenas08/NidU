/* Flujo de arriendo por chat (v27, ajustado en v28).
   v28: «Quiero arrendar» (con o sin visita) es una SOLICITUD. El agente debe CONFIRMARLA por el chat; recién ahí
   envía el acuerdo. Al confirmar, el arriendo queda RESERVADO para esa persona (l.reservedBy), así dos estudiantes
   no pueden arrendar el mismo lugar al mismo tiempo. Quien firma es el titular; los roomies se suman después
   desde el perfil (rental.js) si el agente lo permite.
   El contrato ya NO se firma desde el detalle del arriendo. El camino es siempre la conversación con el agente:
     contacto → (visita opcional) → «¿Quieres arrendar?» → solo o con roomies → el AGENTE envía el acuerdo
     → el estudiante lo abre desde el chat, elige el plazo, paga el depósito y queda vinculado.
   Lo mismo existe del lado del agente (src/app/screens/agent/AgentChats.jsx), a la inversa.
   «Simular: ya pasó la visita» es una acción de demostración: hace avanzar el tiempo del prototipo.
   Etapas de una conversación (c.stage): inicio → visita → decidir → modo → acuerdo → arrendado | no. */
/* global S, L, FR, store, toast, agentOf, go, closeModal, modal, mhead, esc, ic, isRenting, visitModal, reviewModal, linkWizard,
   fmtD, fmtDay, addDays, today0, tenantDates, refreshTop, initials, ORIG, UNIS */
import { bump } from '../store.js';
import { G } from '../legacy.js';
import { startRental } from './rental.js';

let CHATID = 1000;
let LINKSEQ = 5000;
const now = () => 'ahora';

/* ---------- helpers de conversación ---------- */
export function ensureChat(lid) {
  let c = S.chats.find((x) => x.lid === lid);
  if (!c) {
    const l = L.find((x) => x.id === lid);
    c = { id: (CHATID = Math.max(CHATID, ...S.chats.map((k) => k.id)) + 1), lid, agentKey: l?.ag, msgs: [], unread: 0, stage: 'inicio' };
    S.chats.unshift(c);
  }
  c.stage ||= 'inicio';
  return c;
}
const say = (c, me, text, extra = {}) => { c.msgs.push({ me, text, h: now(), ...extra }); };
const note = (c, text) => { c.msgs.push({ sys: true, text, h: now() }); };
const agentName = (c) => agentOf(L.find((x) => x.id === c.lid)).n.split(' ')[0];

/* El agente «escribe» y responde después de un momento (simulado) */
export const typing = new Set();
function agentSays(c, text, extra = {}, ms = 1600, then) {
  typing.add(c.id); bump();
  setTimeout(() => {
    typing.delete(c.id);
    say(c, false, text, extra);
    if (location.hash.slice(1) !== 'mensajes') { c.unread = (c.unread || 0) + 1; toast(`${agentName(c)} te respondió`); }
    store(); G.refreshTop(); bump(); then?.();
  }, ms);
}

/* ---------- acuerdo (lo envía el agente) ---------- */
const termOf = (l) => { const m = /Contrato de (\d+) mes/i.exec((l.cond || []).join(' ')); return m ? +m[1] : 6; };
const depOf = (l) => { const m = /Garantía de (\d+) mes/i.exec((l.cond || []).join(' ')); return m ? +m[1] : 1; };
export function makeAgreement({ lid, student, months, start, deposit, mates = [], price }) {
  const l = L.find((x) => x.id === lid);
  const p = price || l.price;
  const share = Math.round(p / (mates.length + 1));
  const lk = {
    id: (LINKSEQ = Math.max(LINKSEQ, ...S.links.map((k) => k.id)) + 1), lid, student, status: 'pending', h: now(), // no repetir ids guardados
    months: months || termOf(l), start: (start || today0()).toISOString(), deposit: deposit ?? depOf(l),
    mates, price: p, share,
  };
  S.links.push(lk);
  return lk;
}
function sendAgreement(c) {
  const l = L.find((x) => x.id === c.lid);
  const mates = c.mates || [];
  const lk = makeAgreement({ lid: l.id, student: S.user?.name, mates });
  c.stage = 'acuerdo';
  agentSays(c, 'Te envié el acuerdo. Revísalo, elige el plazo y, si estás de acuerdo, paga el depósito desde ahí.', { card: { type: 'acuerdo', linkId: lk.id } }, 1800);
  S.notifStudent.unshift({ t: 'Te enviaron un acuerdo', s: `${agentOf(l).n}: ${l.t}`, linkId: lk.id, id: l.id, h: now(), k: 'link' });
}

/* ---------- acciones del estudiante en el chat ---------- */
function wantRent(c) {
  if (isRenting() || S.myRent) { toast('Ya tienes un arriendo activo. Solo puedes tener uno a la vez'); return; }
  const l = L.find((x) => x.id === c.lid);
  if (l.reservedBy && l.reservedBy !== S.user?.name) { toast('Este arriendo ya está reservado para otra persona'); return; }
  say(c, true, 'Quiero arrendarlo. ¿Me confirmas para recibir el acuerdo?');
  c.stage = 'solicitud';
  S.notifAgent.unshift({ t: 'Solicitud para arrendar', s: `${S.user?.name || 'Un estudiante'} quiere arrendar ${l.t}`, id: l.id, h: now(), k: 'link' });
  agentSays(c, 'Recibí tu solicitud. La reviso y te confirmo por aquí.');
}
/* El agente confirma (en la demostración, con «Simular: el agente confirmó») */
function agentConfirms(c) {
  const l = L.find((x) => x.id === c.lid);
  if (l.rented || (l.reservedBy && l.reservedBy !== S.user?.name)) {
    c.stage = 'no';
    agentSays(c, 'Lo siento, el arriendo ya quedó reservado para otra persona. Te aviso si se libera.');
    return;
  }
  l.reservedBy = S.user?.name; // reservado: nadie más puede pedirlo mientras decides
  c.mates = [];
  agentSays(c, l.mode === 'entero' && l.shareOk
    ? `¡Confirmado! Serás el titular. Después podrás sumar hasta ${l.cap - 1} roomie${l.cap - 1 > 1 ? 's' : ''} desde tu perfil (yo los apruebo).`
    : '¡Confirmado! Te preparo el acuerdo.', {}, 1200, () => sendAgreement(c));
}
function chooseMode(c, mode, friend) {
  if (mode === 'solo') { say(c, true, 'Voy a vivir solo.'); c.mates = []; }
  if (mode === 'amigo') { say(c, true, `Voy con ${friend.n}, ya le envié la invitación.`); c.mates = [friend.n]; }
  if (mode === 'abierto') { say(c, true, 'Busco un roomie: dejo un cupo abierto para otro estudiante de NidU.'); c.mates = ['Cupo abierto (otro estudiante)']; }
  sendAgreement(c);
}
function simulateVisit(c) {
  const v = S.visits.find((x) => x.lid === c.lid && x.status !== 'hecha');
  if (v) v.status = 'hecha';
  note(c, 'Pasó la visita (simulación)');
  c.stage = 'decidir';
  agentSays(c, '¡Gracias por venir! ¿Qué te pareció? ¿Quieres arrendarlo?', {}, 1200);
}

/* Acciones sugeridas según la etapa. demo: acción de demostración (se ve distinta). */
export function studentChips(c) {
  const l = L.find((x) => x.id === c.lid);
  const busy = typing.has(c.id);
  if (!l || busy) return [];
  if (l.rented && c.stage !== 'arrendado') return [{ label: 'Ver otros arriendos', run: () => go('explorar') }];
  switch (c.stage) {
    case 'visita': return [
      { label: 'Simular: ya pasó la visita', demo: true, run: () => simulateVisit(c) },
      { label: 'Quiero arrendar sin esperar la visita', run: () => wantRent(c) },
    ];
    case 'solicitud': return [
      { label: 'Simular: el agente confirmó', demo: true, run: () => agentConfirms(c) },
    ];
    case 'decidir': return [
      { label: 'Sí, quiero arrendar', primary: true, run: () => wantRent(c) },
      { label: 'No, gracias', run: () => { say(c, true, 'Gracias, por ahora no.'); c.stage = 'no'; agentSays(c, 'Entendido. Si cambias de opinión, aquí estoy.'); } },
    ];
    case 'modo': return [{ label: 'Simular: el agente confirmó', demo: true, run: () => agentConfirms(c) }]; // conversaciones de la v27
    case 'acuerdo': {
      const lk = [...S.links].reverse().find((x) => x.lid === c.lid && x.status === 'pending');
      return lk ? [{ label: 'Abrir el acuerdo', primary: true, run: () => (window.needLogin?.() ? window.loginGate() : linkWizard(lk.id)) }] : [];
    }
    case 'arrendado': return [{ label: 'Ver mi perfil', run: () => go('perfil') }];
    case 'no': return [{ label: 'Pensándolo mejor, quiero arrendar', run: () => wantRent(c) }];
    default: return [
      { label: '¿Sigue disponible?', text: '¿Sigue disponible?' },
      { label: '¿Qué incluye el precio?', text: '¿Qué incluye el precio?' },
      { label: 'Agendar visita', run: () => { S.sel = l; visitModal(); } },
      { label: 'Quiero arrendar sin visita', primary: true, run: () => wantRent(c) },
    ];
  }
}

/* ---------- arrendar con un amigo / cupo abierto: ya NO firma nada ---------- */
function inviteFriend(toKey, lid) {
  const f = FR[toKey];
  const l = L.find((x) => x.id === lid);
  if (!f || !l) return;
  closeModal();
  S.roomInv = S.roomInv || [];
  S.roomInv.push({ lid, to: toKey, status: 'pendiente' });
  toast(`Le enviamos la invitación a ${f.n.split(' ')[0]}`);
  setTimeout(() => {
    const r = S.roomInv.find((x) => x.lid === lid && x.to === toKey);
    if (r) r.status = 'aceptada';
    const c = ensureChat(lid);
    c.mates = [f.n];
    say(c, true, `Hola, me interesa este arriendo para vivir con ${f.n} (aceptó mi invitación). ¿Podemos verlo?`);
    agentSays(c, '¡Claro! ¿Quieren agendar una visita o prefieren arrendar directamente?');
    S.notifStudent.unshift({ t: `${f.n.split(' ')[0]} aceptó tu invitación`, s: `Escríbele al agente de ${l.t} para seguir`, id: lid, h: now(), k: 'chat' });
    store(); G.refreshTop(); bump();
    toast(`${f.n.split(' ')[0]} aceptó. Sigue la conversación con el agente`, 'info');
  }, 2500);
}
function leaveOpen(lid) {
  closeModal();
  const c = ensureChat(lid);
  c.mates = ['Cupo abierto (otro estudiante)'];
  say(c, true, 'Hola, me interesa este arriendo y busco un roomie. ¿Puedo dejar un cupo abierto para otro estudiante de NidU?');
  agentSays(c, 'Sí, sin problema. Cuando quieras arrendar, avísame y te envío el acuerdo con el cupo abierto.');
  store(); bump();
  toast('Le avisamos al agente que buscas roomie');
  go('mensajes');
}

/* ---------- terminar contrato (demo) y reseñar ---------- */
export function endRent(lid) {
  const l = L.find((x) => x.id === lid);
  if (!l) return;
  const me = (l.tenants || []).find((t) => t.n === S.user?.name);
  l.tenants = (l.tenants || []).filter((t) => t !== me);
  if (!l.tenants.length) l.rented = false; // el agente lo vuelve a publicar
  S.myRent = null;
  S.myHistory.unshift({ lid, t: l.t, dur: `${me?.months || 0} ${me?.months === 1 ? 'mes' : 'meses'} · terminó el ${fmtD(today0())}`, ended: true, r: 0 });
  store(); bump();
  toast('Tu contrato terminó. Ya puedes reseñar el arriendo desde tu historial');
}

export function installRentFlow() {
  /* Agendar visita también queda en la conversación con el agente */
  const origVisit = window.confirmVisit;
  window.confirmVisit = function confirmVisitV27() {
    const l = S.sel;
    const before = S.visits.length;
    origVisit();
    if (!l || S.visits.length === before) return;
    const v = S.visits[0];
    const c = ensureChat(l.id);
    say(c, true, `Agendé una visita para el ${v.day} a las ${v.hour}.`);
    c.stage = 'visita';
    agentSays(c, `¡Listo! Te espero el ${v.day} a las ${v.hour}. Cualquier cosa me escribes por aquí.`, {}, 2200, () => { v.status = 'confirmada'; store(); });
  };
  window.createInvite = inviteFriend;
  window.createOpen = leaveOpen;
  /* «Arrendar con un amigo» (v28): se arrienda como titular y los roomies se suman después, con aprobación del agente */
  window.shareModal = (lid) => {
    const l = L.find((x) => x.id === lid);
    const can = l.mode === 'entero' && l.shareOk && l.cap > 1;
    modal(`${mhead('Arrendar con un amigo')}<div class="mb">
      ${can ? `<p>Este arriendo es <b>${esc(l.type.toLowerCase())} completo, hasta ${l.cap} personas</b>.</p>
        <ol class="rt-steps"><li>Pídele el arriendo al agente por el chat; quien firma es el <b>titular</b>.</li><li>Ya en tu perfil, suma a tu amigo y decide cuánto paga cada uno.</li><li>El agente aprueba a cada roomie. Cada uno paga su parte en NidU.</li></ol>`
        : `<p>Este arriendo es <b>por cuarto, para una sola persona</b>: el agente no permite roomies aquí.</p>`}
    </div><div class="mf"><button type="button" class="btn ghost" data-act="close">Cerrar</button>${can ? `<button type="button" class="btn pri" data-act="contact">Escribir al agente</button>` : ''}</div>`);
  };
  /* Finalizar la vinculación: la conversación pasa a «arrendado» */
  const origFinish = window.finishLink;
  window.finishLink = function finishLinkV27() {
    const lk = wizLink; // eslint-disable-line no-undef -- variable de public/js/ui.js
    origFinish();
    /* v28: el arriendo activo se guarda con titular, miembros y pagos (rental.js) */
    const lst = lk && L.find((x) => x.id === lk.lid);
    if (lst && S.myRent && S.myRent.lid === lk.lid) startRental(lk, lst);
    const lid = lk?.lid ?? S.myRent?.lid;
    const c = lid != null && S.chats.find((x) => x.lid === lid);
    if (c && S.myRent) { c.stage = 'arrendado'; note(c, 'Acuerdo aceptado y depósito pagado'); agentSays(c, '¡Bienvenido! Te espero el día de la entrada con las llaves.', {}, 1400); }
  };
  window.addEventListener('click', (e) => {
    const t = e.target.closest?.('[data-act="endRent"], [data-act="histReview"]');
    if (!t) return;
    e.stopImmediatePropagation();
    const id = +t.dataset.id;
    if (t.dataset.act === 'endRent') endRent(id);
    else { S.sel = L.find((x) => x.id === id); reviewModal(); }
  }, true);
}
