/* Mensajes del agente (v27): bandeja con conversaciones completas, como la del estudiante pero a la inversa.
   El agente propone la visita, pregunta si el estudiante va a arrendar y le ENVÍA EL ACUERDO
   (plazo, fecha de inicio, precio, garantía y roomies). El estudiante es simulado: responde solo.
   «Simular: ya pasó la visita» es una acción de demostración.
   v28: cuando el estudiante pide arrendar (con o sin visita) llega una SOLICITUD. El agente la confirma o la rechaza;
   al confirmar, el arriendo queda reservado para esa persona y recién ahí se envía el acuerdo. Firma un solo titular;
   los roomies los suma el titular después y el agente los aprueba (pestaña de inquilinos). */
import { useLayoutEffect, useRef, useState } from 'react';
import { bump, useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { Avatar } from '../student/shared.jsx';
import { makeAgreement } from '../../rentflow/rentflow.js';

export const agentChatView = { active: null };
const typing = new Set();

function threadOf(m) {
  if (!m.thread) m.thread = [{ me: false, text: m.m, h: m.h }];
  m.stage ||= 'inicio';
  return m.thread;
}
const say = (m, me, text, extra = {}) => { threadOf(m).push({ me, text, h: 'ahora', ...extra }); m.m = text; m.h = 'ahora'; };
function studentSays(m, text, then, ms = 1800) {
  typing.add(m); bump();
  setTimeout(() => { typing.delete(m); say(m, false, text); then?.(); G.store(); bump(); }, ms);
}

/* ---------- componer y enviar el acuerdo ---------- */
function composer(m) {
  const S = G.S; const l = G.L.find((x) => x.id === m.lid);
  const term = /Contrato de (\d+) mes/i.exec((l.cond || []).join(' '))?.[1] || 6;
  const mates = []; // v28: firma solo el titular
  const td = new Date(); const iso = `${td.getFullYear()}-${String(td.getMonth() + 1).padStart(2, '0')}-${String(td.getDate()).padStart(2, '0')}`; // fecha local, no UTC
  G.modal(`${G.mhead('Enviar acuerdo de arriendo')}<form data-form="deal" class="mb deal">
    <p style="color:var(--ink2);margin:0 0 12px">Para <b>${G.esc(m.n)}</b> · ${G.esc(l.t)}</p>
    <div class="row2">
      <div class="fld"><label for="dlStart">Fecha de inicio</label><input class="inp" id="dlStart" type="date" min="${iso}" value="${iso}" required></div>
      <div class="fld"><label for="dlPrice">Precio total al mes ($)</label><input class="inp" id="dlPrice" type="number" min="40" max="3000" value="${l.price}" required></div>
    </div>
    <div class="slab"><span>Plazo</span></div>
    <div class="chips" id="dlTerm" role="radiogroup" aria-label="Plazo">${[...new Set([1, 3, 6, 12, +term])].sort((a, b) => a - b).map((t) => `<button type="button" class="chip ${t === +term ? 'on' : ''}" data-act="pickOne" role="radio" data-v="${t}">${t === 1 ? 'Mes a mes' : `${t} meses`}</button>`).join('')}</div>
    <div class="slab"><span>Garantía</span></div>
    <div class="chips" id="dlDep" role="radiogroup" aria-label="Garantía">${[1, 2].map((d) => `<button type="button" class="chip ${d === 1 ? 'on' : ''}" data-act="pickOne" role="radio" data-v="${d}">${d} ${d === 1 ? 'mes' : 'meses'}</button>`).join('')}</div>
    <div class="slab"><span>Titular del contrato</span></div>
    <div class="deal-who"><span class="chip on">${G.esc(m.n)}</span></div>
    <p class="mini" id="dlSplit">${l.mode === 'entero' && l.shareOk ? `El titular paga $${l.price} y puede sumar hasta ${l.cap - 1} roomie${l.cap - 1 > 1 ? 's' : ''}; tú apruebas a cada uno.` : 'Arriendo por cuarto: una sola persona.'}</p>
  </form><div class="mf"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button type="button" class="btn pri" id="dlSend">Enviar acuerdo</button></div>`);
  const price = document.getElementById('dlPrice');
  document.getElementById('dlSend').addEventListener('click', () => {
    const p = +price.value; const start = document.getElementById('dlStart').value;
    if (!(p >= 40 && p <= 3000)) { G.vfld('#dlPrice', false); return; }
    if (!start || start < iso) { G.vfld('#dlStart', false); return; }
    const months = +document.querySelector('#dlTerm .chip.on')?.dataset.v || 6;
    const deposit = +document.querySelector('#dlDep .chip.on')?.dataset.v || 1;
    const lk = makeAgreement({ lid: l.id, student: m.n, months, start: new Date(`${start}T12:00:00`), deposit, mates, price: p });
    say(m, true, 'Te envié el acuerdo para que lo revises.', { card: { linkId: lk.id } });
    m.stage = 'acuerdo';
    G.closeModal(); G.store(); bump();
    G.toast('Acuerdo enviado');
    /* El estudiante (simulado) lo acepta y paga */
    studentSays(m, 'Listo, acepté el acuerdo y pagué el primer mes y la garantía. ¡Gracias!', () => {
      lk.status = 'done'; m.stage = 'arrendado';
      const st = new Date(lk.start);
      const share = lk.share;
      l.rented = true;
      l.reservedBy = null;
      l.tenants = [{ n: m.n, role: 'titular', from: 'Estudiante de NidU', u: G.UNIS[G.S.uni]?.n || 'ESPOL', pay: 'al día', amount: share, term: months, ...G.tenantDates(st), mates: [] }];
      threadOf(m).push({ sys: true, text: 'Acuerdo aceptado: el arriendo quedó ocupado', h: 'ahora' });
      S.notifAgent.unshift({ t: 'Acuerdo aceptado', s: `${m.n} aceptó el acuerdo de ${l.t}`, id: l.id, h: 'ahora', k: 'link' });
      G.toast(`${m.n.split(' ')[0]} aceptó el acuerdo`);
    }, 3200);
  });
}

function chipsFor(m) {
  const l = G.L.find((x) => x.id === m.lid);
  if (!l || typing.has(m)) return [];
  const propose = { label: 'Proponer visita', run: () => {
    const d = G.fmtDay(G.addDays(G.today0(), 2));
    say(m, true, `¿Puedes venir a verlo el ${d} a las 11:00?`); m.stage = 'visita';
    studentSays(m, 'Sí, ahí estaré. ¡Gracias!');
  } };
  const ask = { label: '¿Quieres arrendarlo?', run: () => {
    say(m, true, '¿Quieres arrendarlo? Si te interesa, mándame la solicitud y te confirmo.'); m.stage = 'decidir';
    studentSays(m, 'Sí, quiero arrendarlo. Te envío la solicitud.', () => { m.mates = []; m.stage = 'solicitud'; threadOf(m).push({ sys: true, text: `Solicitud para arrendar de ${m.n}`, h: 'ahora' }); });
  } };
  /* Solicitud entrante: confirmar (reserva el arriendo) o rechazar */
  const confirm = { label: 'Confirmar solicitud', primary: true, run: () => {
    if (l.reservedBy && l.reservedBy !== m.n) { G.toast(`Ya está reservado para ${l.reservedBy}`); return; }
    l.reservedBy = m.n;
    say(m, true, '¡Confirmado! Lo dejo reservado para ti y te envío el acuerdo.'); m.stage = 'listo';
    threadOf(m).push({ sys: true, text: 'Arriendo reservado: nadie más puede pedirlo mientras se firma', h: 'ahora' });
  } };
  const reject = { label: 'Rechazar', run: () => {
    say(m, true, 'Gracias por tu interés, pero por ahora no puedo aceptar la solicitud.'); m.stage = 'no';
    if (l.reservedBy === m.n) l.reservedBy = null;
  } };
  const incoming = { label: 'Simular: pidió arrendar sin visita', demo: true, run: () => {
    say(m, false, 'Hola, quiero arrendarlo sin visita. ¿Me confirmas?'); m.mates = []; m.stage = 'solicitud';
    threadOf(m).push({ sys: true, text: `Solicitud para arrendar de ${m.n}`, h: 'ahora' });
  } };
  const send = { label: 'Enviar acuerdo', primary: true, run: () => composer(m) };
  if (l.rented && m.stage !== 'arrendado') return []; // ya ocupado: no hay pasos que ofrecer
  switch (m.stage) {
    case 'visita': return [{ label: 'Simular: ya pasó la visita', demo: true, run: () => { threadOf(m).push({ sys: true, text: 'Pasó la visita (simulación)', h: 'ahora' }); m.stage = 'decidir0'; } }, ask];
    case 'decidir0': return [ask];
    case 'decidir': return [];
    case 'solicitud': return [confirm, reject];
    case 'listo': return [send];
    case 'acuerdo': case 'arrendado': case 'no': return [];
    default: return [propose, ask, incoming];
  }
}

function Thread({ m, onBack }) {
  const l = G.L.find((x) => x.id === m.lid);
  const box = useRef(null);
  const [text, setText] = useState('');
  const thread = threadOf(m);
  useLayoutEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [thread.length, typing.has(m)]);
  if (m.u) { m.u = false; G.store(); }
  const send = (t = text) => {
    const msg = t.trim(); if (!msg) return;
    if (window.niduGuard && !window.niduGuard.canSend('chat', msg)) return;
    say(m, true, msg); setText(''); G.store(); bump();
    studentSays(m, '¡Gracias por responder!');
  };
  const chips = chipsFor(m);
  return (
    <section className="sx-thread" aria-label={`Conversación con ${m.n}`}>
      <header className="sx-thread-h">
        <button type="button" className="iconbtn sx-back" onClick={onBack} aria-label="Volver a las conversaciones"><Icon name="i-back" cls="sm" /></button>
        <Avatar name={m.n} col={m.col} size={40} />
        <div className="sx-grow"><b>{m.n}</b><small>{typing.has(m) ? 'Escribiendo…' : 'Estudiante interesado'}</small></div>
      </header>
      {l && <div className="sx-listing"><div className="sx-grow"><b>{l.t}</b><small>{l.zone} · ${l.price}/mes{l.rented ? ' · Ocupado' : ''}</small></div></div>}
      <div className="sx-msgs" ref={box} role="log" aria-live="polite" aria-label="Mensajes">
        {thread.map((x, i) => (
          <div key={i} className={`sx-msg ${x.me ? 'me' : ''} ${x.sys ? 'sys' : ''}`}>
            {x.sys ? <p className="sx-sys"><Icon name="i-clock" cls="xs" />{x.text}</p> : <>
              <p>{x.text}</p>
              {x.card && (() => { const lk = G.S.links.findLast((k) => k.id === x.card.linkId); return lk ? (
                <div className={`sx-deal ${lk.status === 'done' ? 'done' : ''}`}><span className="sx-deal-ic"><Icon name={lk.status === 'done' ? 'i-check' : 'i-edit'} cls="sm" /></span>
                  <span className="sx-grow"><b>Acuerdo de arriendo</b><small>{lk.months === 1 ? 'Mes a mes' : `${lk.months} meses`} · ${lk.share}/mes por persona · desde {G.fmtD(new Date(lk.start))}</small></span>
                  <span className="sx-deal-go">{lk.status === 'done' ? 'Aceptado' : 'Enviado'}</span></div>) : null; })()}
              <small>{x.me ? 'Tú' : m.n.split(' ')[0]} · {x.h}</small></>}
          </div>
        ))}
        {typing.has(m) && <div className="sx-msg sx-typing" aria-label={`${m.n} está escribiendo`}><i /><i /><i /></div>}
      </div>
      {chips.length > 0 && (
        <div className="sx-quick" role="group" aria-label="Sugerencias">
          {chips.map((q) => <button key={q.label} type="button" className={`chip ${q.demo ? 'demo' : ''} ${q.primary ? 'pri' : ''}`} onClick={() => { q.run(); G.store(); bump(); }}>{q.demo && <Icon name="i-clock" cls="xs" />}{q.label}</button>)}
        </div>
      )}
      <form className="sx-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <label htmlFor="agChatInput" className="sr-only">Escribe un mensaje</label>
        <textarea id="agChatInput" className="inp" rows={1} placeholder="Escribe un mensaje…" value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <button type="submit" className="btn pri" aria-label="Enviar mensaje" disabled={!text.trim()}><Icon name="i-arrow" cls="sm" /></button>
      </form>
    </section>
  );
}

export default function AgentChats({ msgs }) {
  useTick();
  const [, force] = useState(0);
  const wide = matchMedia('(min-width: 861px)').matches;
  if (!agentChatView.active && wide && msgs.length) agentChatView.active = msgs[0];
  const cur = msgs.includes(agentChatView.active) ? agentChatView.active : null;
  const open = (m) => { agentChatView.active = m; force((n) => n + 1); };
  if (!msgs.length) return <p className="sx-muted">Aún no tienes mensajes.</p>;
  return (
    <div className={`sx-inbox ${cur ? 'has-thread' : ''}`}>
      <nav className="sx-chats" aria-label="Conversaciones">
        <div className="sx-chats-h"><b>Conversaciones</b></div>
        <ul>
          {msgs.map((m, i) => { const l = G.L.find((x) => x.id === m.lid); return (
            <li key={i}><button type="button" className={`sx-chat ${cur === m ? 'on' : ''}`} onClick={() => open(m)} aria-current={cur === m || undefined}>
              <Avatar name={m.n} col={m.col} size={44} />
              <span className="sx-grow"><span className="sx-row"><b>{m.n}</b>{m.u && <span className="count">1</span>}</span>
                <small className="sx-chat-l">{l ? l.t : ''}</small><span className="sx-chat-last">{typing.has(m) ? 'Escribiendo…' : m.m}</span></span>
            </button></li>); })}
        </ul>
      </nav>
      {cur ? <Thread key={msgs.indexOf(cur)} m={cur} onBack={() => { agentChatView.active = null; force((n) => n + 1); }} />
        : <div className="sx-thread sx-thread-empty"><Icon name="i-msg" cls="lg" /><p>Elige una conversación para responder.</p></div>}
    </div>
  );
}
