/* Mis mensajes (etapa 3): bandeja de dos paneles. A la izquierda las conversaciones; a la derecha el hilo
   con su caja para escribir (Enter envía, Shift+Enter hace un salto de línea). El agente responde solo
   (simulateReply de public/js) y mientras tanto se ve «escribiendo…». En celular se ve un panel a la vez. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { bump, useTick } from '../../store.js';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';
import { Avatar, Empty, ScreenHead, Thumb, rise } from './shared.jsx';
import { studentChips, typing } from '../../rentflow/rentflow.js';

/* Conversación abierta y las que esperan respuesta; vive fuera del componente para que openChat() de
   public/js (botones de avisos y del detalle) pueda elegirla antes de entrar a la pantalla. */
export const chatView = { active: null, waiting: new Set() };


function markRead(c) {
  if (c && c.unread) { c.unread = 0; G.store(); G.refreshTop(); }
}

function ChatItem({ c, on, onOpen, i }) {
  const l = G.L.find((x) => x.id === c.lid);
  const A = G.agentOf(l);
  const last = c.msgs[c.msgs.length - 1];
  return (
    <motion.li layout {...rise(i)}>
      <button type="button" className={`sx-chat ${on ? 'on' : ''}`} onClick={() => onOpen(c.id)} aria-current={on || undefined}>
        <Avatar name={A.n} col={A.col || '#0469E6'} size={44} />
        <span className="sx-grow">
          <span className="sx-row"><b>{A.n}</b>{c.unread > 0 && <span className="count">{c.unread}</span>}</span>
          <small className="sx-chat-l">{l.t}</small>
          <span className="sx-chat-last">{chatView.waiting.has(c.id) ? 'Escribiendo…' : last ? `${last.me ? 'Tú: ' : ''}${last.text}` : ''}</span>
        </span>
      </button>
    </motion.li>
  );
}

/* Tarjeta del acuerdo que envía el agente: se toca para revisarlo y aceptarlo (v27) */
function AgreementCard({ linkId }) {
  const lk = G.S.links.findLast((x) => x.id === linkId);
  if (!lk) return null;
  const l = G.L.find((x) => x.id === lk.lid);
  const done = lk.status === 'done';
  return (
    <button type="button" className={`sx-deal ${done ? 'done' : ''}`} data-act="linkWiz" data-id={lk.id} disabled={done}>
      <span className="sx-deal-ic"><Icon name={done ? 'i-check' : 'i-edit'} cls="sm" /></span>
      <span className="sx-grow"><b>Acuerdo de arriendo</b><small>{l?.t} · ${lk.share}/mes{lk.mates?.length ? ` · con ${lk.mates.length} roomie${lk.mates.length > 1 ? 's' : ''}` : ''}</small></span>
      <span className="sx-deal-go">{done ? 'Aceptado' : 'Revisar'}{!done && <Icon name="i-chev" cls="xs" />}</span>
    </button>
  );
}

function Thread({ c, onBack }) {
  const l = G.L.find((x) => x.id === c.lid);
  const A = G.agentOf(l);
  const box = useRef(null);
  const input = useRef(null);
  const [text, setText] = useState('');
  const waiting = chatView.waiting.has(c.id) || typing.has(c.id);
  const chips = studentChips(c);

  useLayoutEffect(() => {
    const el = box.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [c.msgs.length, waiting]);
  useEffect(() => { markRead(c); });
  useEffect(() => { if (matchMedia('(min-width: 861px)').matches) input.current?.focus({ preventScroll: true }); }, [c.id]);

  const send = (t = text) => {
    const msg = t.trim();
    if (!msg) { input.current?.focus(); return; }
    if (window.niduGuard && !window.niduGuard.canSend('chat', msg)) return; /* antispam (security/guard.js) */
    c.msgs.push({ me: true, text: msg, h: 'ahora' });
    chatView.waiting.add(c.id);
    setText('');
    G.store();
    G.simulateReply(c.id, c.lid);
    bump();
  };
  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
  };

  return (
    <motion.section key={c.id} className="sx-thread" aria-label={`Conversación con ${A.n}`}
      initial={{ opacity: 0, x: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
      transition={{ duration: 0.32, ease: EASE }}>
      <header className="sx-thread-h">
        <button type="button" className="iconbtn sx-back" onClick={onBack} aria-label="Volver a las conversaciones"><Icon name="i-back" cls="sm" /></button>
        <Avatar name={A.n} col={A.col || '#0469E6'} size={40} />
        <div className="sx-grow"><b>{A.n}</b><small>{waiting ? 'Escribiendo…' : 'Agente del arriendo'}</small></div>
        <button type="button" className="btn sec sm" data-act="openL" data-id={l.id}><Icon name="i-eye" cls="xs" /><span className="sx-hide-sm">Ver arriendo</span></button>
      </header>
      <div className="sx-listing">
        <Thumb l={l} size={40} />
        <div className="sx-grow"><b>{l.t}</b><small>{l.zone} · ${l.price}/mes</small></div>
      </div>
      <div className="sx-msgs" ref={box} role="log" aria-live="polite" aria-label="Mensajes">
        <AnimatePresence initial={false}>
          {c.msgs.map((m, i) => (
            <motion.div key={i} className={`sx-msg ${m.me ? 'me' : ''} ${m.sys ? 'sys' : ''}`}
              initial={{ opacity: 0, y: 10, scale: 0.96, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
              transition={{ duration: 0.28, ease: EASE }}>
              {m.sys ? <p className="sx-sys"><Icon name="i-clock" cls="xs" />{m.text}</p> : <>
              <p>{m.text}</p>
              {m.card?.type === 'acuerdo' && <AgreementCard linkId={m.card.linkId} />}
              <small>{m.me ? 'Tú' : A.n.split(' ')[0]} · {m.h}</small></>}
            </motion.div>
          ))}
          {waiting && (
            <motion.div key="typing" className="sx-msg sx-typing" aria-label={`${A.n} está escribiendo`}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}>
              <i /><i /><i />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {chips.length > 0 && (
        <div className="sx-quick" role="group" aria-label="Sugerencias">
          {chips.map((q) => (
            <button key={q.label} type="button" className={`chip ${q.demo ? 'demo' : ''} ${q.primary ? 'pri' : ''}`}
              onClick={() => { if (q.text) send(q.text); else { q.run(); G.store(); bump(); } }}>
              {q.demo && <Icon name="i-clock" cls="xs" />}{q.label}
            </button>
          ))}
        </div>
      )}
      <form className="sx-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <label htmlFor="chatInput" className="sr-only">Escribe un mensaje</label>
        <textarea id="chatInput" ref={input} className="inp" rows={1} placeholder="Escribe un mensaje…" value={text}
          onChange={(e) => setText(e.target.value)} onKeyDown={onKey} />
        <button type="submit" className="btn pri" aria-label="Enviar mensaje" disabled={!text.trim()}><Icon name="i-arrow" cls="sm" /></button>
      </form>
      <p className="sx-hint">Nunca pagues por adelantado para separar un arriendo.</p>
    </motion.section>
  );
}

export default function Chats() {
  useTick();
  const S = G.S;
  const [, force] = useState(0);
  if (!S.user) return null;
  /* Si el agente ya respondió, la conversación deja de estar «escribiendo». */
  S.chats.forEach((c) => { if (chatView.waiting.has(c.id) && !c.msgs[c.msgs.length - 1]?.me) chatView.waiting.delete(c.id); });
  const wide = typeof window !== 'undefined' && matchMedia('(min-width: 861px)').matches;
  if (chatView.active == null && wide && S.chats.length) chatView.active = S.chats[0].id;
  const cur = S.chats.find((c) => c.id === chatView.active) || null;
  const open = (id) => { chatView.active = id; force((n) => n + 1); };
  const back = () => { chatView.active = null; force((n) => n + 1); };
  const unread = S.chats.reduce((a, c) => a + (c.unread || 0), 0);

  return (
    <div className="sx">
      <ScreenHead title="Mis mensajes" sub="Tus conversaciones con los agentes de los arriendos que te interesan." />
      {S.chats.length ? (
        <motion.div className={`sx-inbox ${cur ? 'has-thread' : ''}`} {...rise(1)}>
          <nav className="sx-chats" aria-label="Conversaciones">
            <div className="sx-chats-h"><b>Conversaciones</b>{unread > 0 && <span className="count">{unread}</span>}</div>
            <ul>
              {S.chats.map((c, i) => <ChatItem key={c.id} c={c} on={cur?.id === c.id} onOpen={open} i={i} />)}
            </ul>
          </nav>
          {cur ? <Thread key={cur.id} c={cur} onBack={back} /> : (
            <div className="sx-thread sx-thread-empty"><Icon name="i-msg" cls="lg" /><p>Elige una conversación para leerla y responder.</p></div>
          )}
        </motion.div>
      ) : (
        <Empty icon="i-msg" title="Aún no tienes conversaciones" text="Entra a un arriendo y toca «Contactar al agente»." />
      )}
    </div>
  );
}
