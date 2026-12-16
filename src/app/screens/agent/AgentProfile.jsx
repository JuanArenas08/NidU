/* Perfil público del agente (lo que ven los estudiantes) y bloque de suscripción del Plan Agente. */
import { motion } from 'motion/react';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { Avatar, Stars, Thumb, rise } from '../student/shared.jsx';

function selfAgent() {
  const S = G.S;
  const n = S.user?.name || 'Tú';
  return {
    n, col: '#0469E6', v: S.verif === 'ok', ph: S.user?.phone || '—', email: S.user?.email || '',
    agency: 'Agente independiente', joined: 'este mes', bio: 'Agente en NidU.',
    lic: S.verif === 'ok' ? 'Verificado (simulación del prototipo)' : S.verif === 'rev' ? 'En revisión' : 'Sin documento',
  };
}

export function AgentProfile({ agentKey }) {
  const A = agentKey === 'me' ? selfAgent() : G.AGENTS[agentKey];
  const own = G.S.user?.role === 'agente' && agentKey === G.selfKey(); // es mi propio perfil
  const ls = G.agentListings(agentKey);
  const occ = ls.filter((l) => l.rented).length;
  const revs = G.agentReviews(agentKey);
  const avg = revs.length ? Math.round((revs.reduce((a, r) => a + r.r, 0) / revs.length) * 10) / 10 : (A.r || 0);
  return (
    <motion.section className="blk ag-prof" {...rise(1)} aria-labelledby="agProfName">
      <div className="sx-row ag-prof-h">
        <Avatar name={A.n} col={A.col} size={64} src={own ? G.S.user?.avatar : undefined} />
        <div className="sx-grow">
          <div className="sx-hero-name"><h2 id="agProfName">{A.n}</h2>
            {A.v ? <span className="badge good"><Icon name="i-shield" cls="xs" />Verificado{own ? '' : ' (ejemplo)'}</span>
              : own && G.S.verif === 'rev' ? <span className="badge blue">En revisión</span> : <span className="badge mid">Sin verificar</span>}</div>
          <small>{A.agency || 'Agente'} · en NidU desde {A.joined || '—'}</small>
          <div className="sx-rate"><Stars v={avg} cls="sm" /><b>{avg || '—'}</b><span>({revs.length} reseñas)</span></div>
        </div>
      </div>
      {A.bio && <p className="ag-bio">{A.bio}</p>}
      <div className="ag-mini">
        <div><b>{ls.length}</b><small>Arriendos</small></div><div><b>{occ}</b><small>Ocupados</small></div>
        <div><b>{ls.length - occ}</b><small>Libres</small></div><div><b>{avg || '—'}</b><small>Calificación</small></div>
      </div>
      <h3 className="ag-sub">Contacto</h3>
      <ul className="ag-contact">
        <li><Icon name="i-phone" cls="sm" />{A.ph || '—'}</li>
        <li><Icon name="i-mail" cls="sm" />{A.email || '—'}</li>
        <li><Icon name="i-shield" cls="sm" />Licencia o documento: <b>{A.lic || '—'}</b></li>
      </ul>
      <h3 className="ag-sub">Sus arriendos</h3>
      {ls.length ? (
        <div className="ag-items">
          {ls.map((l) => (
            <div className="sx-row sx-card" key={l.id}>
              <Thumb l={l} />
              <div className="sx-grow"><b>{l.t}</b><small>{l.zone} · ${l.price}/mes</small></div>
              {l.rented ? <span className="badge blue">Ocupado</span> : <span className="badge good">Libre</span>}
            </div>
          ))}
        </div>
      ) : <p className="sx-muted">Sin arriendos publicados.</p>}
      {revs.length > 0 && (
        <>
          <h3 className="ag-sub">Reseñas de estudiantes</h3>
          <ul className="sx-quotes">
            {revs.slice(0, 4).map((r, i) => (
              <li key={i}><div className="sx-row"><b>{r.n}</b><small>{r.lt}</small><Stars v={r.r} /></div><p>{r.t}</p></li>
            ))}
          </ul>
        </>
      )}
    </motion.section>
  );
}

export function Subscription() {
  const S = G.S;
  const act = !!S.subscribed;
  const rd = act ? G.subRenewDate() : null;
  const P = G.PLAN_PRICE;
  return (
    <motion.section className="blk sx-side" id="subBlk" {...rise(2)} aria-labelledby="agSub">
      <h3 id="agSub"><span>Suscripción</span><span className={`badge ${act ? 'good' : 'mid'}`}>{act ? 'Activa' : 'Cancelada'}</span></h3>
      <dl className="sx-facts">
        <div><dt>Plan</dt><dd>Plan Agente</dd></div>
        <div><dt>Precio</dt><dd>${P}.00 al mes</dd></div>
        <div><dt>Primer mes</dt><dd>Gratis ({G.PLAN_FREE_DAYS} días)</dd></div>
        {S.payMethod && <div><dt>Método de pago</dt><dd>{S.payMethod.brand} •••• {S.payMethod.last4}</dd></div>}
        <div><dt>{act ? 'Próxima renovación' : 'Cobros'}</dt><dd>{act ? `${G.fmtDate(rd)} por $${P}.00` : 'Ninguno'}</dd></div>
      </dl>
      {!act && S.subUntil && <p className="mini">Puedes seguir usando el panel hasta el {G.fmtDate(S.subUntil)}.</p>}
      <p className="sx-muted ag-subtext">
        {act ? 'Cancelar es un clic con una sola confirmación. Si cancelas antes de la renovación, no se te cobra nada.' : 'Puedes volver a suscribirte cuando quieras; verás el precio y la renovación antes de confirmar.'} Hoy es un prototipo: no se cobra nada.
      </p>
      {act ? <button type="button" className="btn sec" data-act="cancelSub">Cancelar suscripción</button>
        : <button type="button" className="btn pri" data-act="reSub">Reactivar suscripción</button>}
    </motion.section>
  );
}
