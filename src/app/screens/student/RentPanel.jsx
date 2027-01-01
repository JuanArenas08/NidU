/* Panel del arriendo activo (v28): integrantes, % y monto de cada uno, estado de pago, pagar mi parte,
   recordar a un roomie, sumar roomie (solo titular, si el agente lo permite), terminar o salir y simulaciones.
   La lógica vive en rentflow/rental.js; aquí solo se pinta. Los botones usan data-rt="…". */
import { motion } from 'motion/react';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { Avatar, Thumb, rise } from './shared.jsx';
import { me, owed, statusOf, payDate, total, now, endDateFor } from '../../rentflow/rental.js';

export default function RentPanel({ r, l, i }) {
  const mine = me(r);
  const isTit = mine.role === 'titular';
  const tot = total(r);
  const debt = owed(r, mine).length;
  const free = (l.cap || 1) - r.members.length - (r.pending ? 1 : 0);
  const canAdd = isTit && l.mode === 'entero' && l.shareOk && free > 0 && !r.endISO;
  const fmt = (iso) => G.fmtD(new Date(iso));
  return (
    <motion.div className="sx-card rt" {...rise(i)}>
      <div className="sx-row">
        <Thumb l={l} size={52} />
        <div className="sx-grow"><b>{l.t}</b><small>{l.zone} · ${tot}/mes en total · {l.mode === 'entero' ? `casa completa, hasta ${l.cap}` : 'por cuarto'}</small></div>
        <span className={`badge ${isTit ? 'blue' : 'good'}`}>{isTit ? 'Titular' : 'Roomie'}</span>
      </div>

      {r.endISO && <p className="rt-note"><Icon name="i-clock" cls="sm" />El contrato termina el <b>{fmt(r.endISO)}</b>.</p>}
      {mine.exitISO && <p className="rt-note"><Icon name="i-clock" cls="sm" />Tu salida es el <b>{fmt(mine.exitISO)}</b>.</p>}

      <dl className="sx-facts">
        <div><dt>Desde</dt><dd>{fmt(r.sinceISO)}</dd></div>
        <div><dt>Plazo</dt><dd>{r.term} meses</dd></div>
        <div><dt>{debt ? 'Pago pendiente' : 'Próximo pago'}</dt><dd>{G.fmtD(payDate(r, mine))}</dd></div>
        <div><dt>Tu parte</dt><dd>${mine.amount} ({Math.round((mine.amount / tot) * 100)}%)</dd></div>
      </dl>

      <h4 className="rt-h">Quiénes viven aquí</h4>
      <ul className="rt-list">
        {r.members.map((m) => {
          const s = statusOf(r, m);
          return (
            <li key={m.n} className="rt-m">
              <Avatar name={m.n} size={36} src={m.me ? G.S.user?.avatar : undefined} />
              <div className="sx-grow">
                <b>{m.me ? `${m.n} (tú)` : m.n}</b>
                <small>{m.role === 'titular' ? 'Titular' : 'Roomie'} · desde {fmt(m.joinedISO)} · ${m.amount} ({Math.round((m.amount / tot) * 100)}%){m.exitISO ? ` · sale el ${fmt(m.exitISO)}` : ''}</small>
              </div>
              <span className={`badge ${s.k}`}>{s.t}</span>
              {isTit && !m.me && s.k !== 'good' && (
                <button type="button" className="btn ghost sm" data-rt="nudge" data-n={m.n}>Recordar pago</button>
              )}
            </li>
          );
        })}
        {r.pending && (
          <li className="rt-m rt-pend">
            <Avatar name={r.pending.n} size={36} />
            <div className="sx-grow"><b>{r.pending.n}</b><small>Roomie invitado · pagaría ${r.pending.amount} · falta que el agente lo apruebe</small></div>
            <button type="button" className="chip demo" data-rt="approve"><Icon name="i-clock" cls="xs" />Simular: el agente aprobó</button>
          </li>
        )}
      </ul>
      {isTit && r.members.length > 1 && <p className="mini">El agente recibe ${tot} al mes. Si alguien no paga su parte, el titular cubre la diferencia.</p>}

      <div className="rt-acts">
        <button type="button" className="btn pri sm" data-rt="pay" disabled={!debt}>{debt ? `Pagar mi parte ($${+(mine.amount * debt + (mine.fine || 0)).toFixed(2)})` : 'Ya pagaste'}</button>
        {canAdd && <button type="button" className="btn sec sm" data-rt="add"><Icon name="i-users" cls="sm" />Sumar roomie</button>}
        {!r.endISO && !mine.exitISO && (
          <button type="button" className="btn ghost sm rt-danger" data-rt="end" disabled={!isTit && debt > 0}
            title={!isTit && debt > 0 ? 'Con pagos pendientes no puedes salir' : undefined}>
            {isTit ? 'Terminar contrato' : 'Salir de la casa'}
          </button>
        )}
      </div>
      {!isTit && debt > 0 && <p className="mini">Para salir primero debes ponerte al día con tus pagos.</p>}
      {!r.endISO && !mine.exitISO && <p className="mini">Con 15 días de aviso terminaría el {G.fmtD(endDateFor(r))}.</p>}

      {/* Demostración: mover el reloj del prototipo para probar recordatorios y vencimientos */}
      <div className="rt-sim">
        <span>Simulación · hoy es {G.fmtD(now())}</span>
        <button type="button" className="chip demo" data-rt="sim15"><Icon name="i-clock" cls="xs" />Avanzar a 15 días antes del pago</button>
        <button type="button" className="chip demo" data-rt="simDue"><Icon name="i-clock" cls="xs" />Avanzar al día de pago</button>
        <button type="button" className="chip demo" data-act="endRent" data-id={l.id}><Icon name="i-clock" cls="xs" />Terminó mi contrato</button>
      </div>
    </motion.div>
  );
}
