/* Tarjeta fija de precio y acciones (columna derecha) y barra inferior en celular. */
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';

function Gauge({ avg, mark, children }) {
  return <div className="cmp"><div className="bar" /><div className="avg" style={{ left: `${avg}%` }} /><div className="mk" style={{ left: `${mark}%` }} />{children}</div>;
}
const clamp = (v) => Math.max(2, Math.min(98, v));

export function PriceCard({ l }) {
  const { S } = G;
  const f = G.fair(l.price), z = G.zfair(l.price, l.zone), c = G.cost(l), A = G.agentOf(l);
  const za = G.ZAVG[l.zone] || 190, lo = Math.round(za * 0.65), hi = Math.round(za * 1.4);
  const pos = (v) => clamp((v - lo) / (hi - lo) * 100), bpos = (v) => clamp(v / (S.budget * 1.5) * 100);
  const fav = S.fav.has(l.id), student = S.user?.role === 'estudiante';
  return (
    <aside className="sticky">
      <div className="pcard">
        <div className="pc-top"><span className="price">${l.price}<small>/mes</small></span>
          <span className="pc-acts">
            <button type="button" className="iconbtn" data-act="copyLink" data-id={l.id} aria-label="Copiar enlace de este arriendo" title="Copiar enlace"><Icon name="i-link" /></button>
            <button type="button" className={`iconbtn fav ${fav ? 'on' : ''}`} data-act="fav" data-id={l.id} aria-label="Guardar en favoritos" aria-pressed={fav}><Icon name="i-heart" /></button>
          </span>
        </div>
        <div className="pfx">
          <div className="r"><div className="h"><span>Para tu bolsillo</span><span className={`badge ${f.k}`}>{f.s}</span></div>
            <Gauge avg={bpos(S.budget)} mark={bpos(l.price)} />
            <p>{l.price <= S.budget ? `$${S.budget - l.price} bajo tu presupuesto de $${S.budget}` : `$${l.price - S.budget} sobre tu presupuesto de $${S.budget}`} · <a href="#arriendo" data-act="budget">cambiar</a></p>
          </div>
          <div className="r"><div className="h"><span>Para la zona</span><span className={`badge ${z.k}`}>{z.s.replace(' de la zona', '')}</span></div>
            <Gauge avg={pos(za)} mark={pos(l.price)} />
            <div className="cmpl"><span>${lo}</span><span><b>Promedio en {l.zone}: ${za}</b></span><span>${hi}</span></div>
          </div>
          <a href="#arriendo" data-act="toCost" className="r pc-cost"><span>Costo real estimado</span><b>${c.tot}/mes</b></a>
        </div>
        <div className="pc-actions">
          {l.rented ? (
            <div className="scam info"><Icon name="i-home" cls="sm" /><div><b>Este arriendo ya está ocupado.</b> Un estudiante se vinculó a través de NidU, así que no recibe nuevas solicitudes.</div></div>
          ) : (<>
            <button type="button" className="btn pri block" data-act="contact"><Icon name="i-msg" cls="sm" />Contactar al agente</button>
            <button type="button" className="btn sec block" data-act="visit"><Icon name="i-clock" cls="sm" />Agendar visita</button>
            {student && <button type="button" className="btn ghost block sm" data-act="shareRent" data-id={l.id}><Icon name="i-users" cls="sm" />Arrendar con un amigo</button>}
            <button type="button" className="btn ghost block sm" data-act="cmp" data-id={l.id}><Icon name="i-list" cls="sm" />{S.cmp.has(l.id) ? 'Quitar de comparar' : 'Agregar a comparar'}</button>
          </>)}
        </div>
        <div className="agent" role="button" tabIndex={0} data-act="agentProfile" data-ag={l.ag}>
          <div className="av" style={{ background: A.col }}>{A.ini}</div>
          <div className="ag-who"><b>{A.n} {A.v && <span className="ag-ok" title="Agente verificado"><Icon name="i-shield" cls="xs" /></span>}</b>
            <small>{A.rv ? <><Icon name="i-star" cls="xs" /> {A.r} ({A.rv} reseñas) · </> : null}Ver perfil completo</small></div>
          <button type="button" className="iconbtn" data-act="call" aria-label={`Llamar a ${A.n}`}><Icon name="i-phone" cls="sm" /></button>
        </div>
        <p className="pc-safe"><Icon name="i-shield" cls="xs" />Nunca pagues sin visitar el arriendo y firmar contrato.</p>
      </div>
    </aside>
  );
}

export function MobileBar({ l }) {
  const f = G.fair(l.price);
  return (
    <div className="mbar">
      <div><span className="price">${l.price}<small>/mes</small></span><div><span className={`badge ${f.k}`}>{f.s}</span></div></div>
      {l.rented
        ? <button type="button" className="btn sec" disabled><Icon name="i-home" cls="sm" />Ocupado</button>
        : <button type="button" className="btn pri" data-act="contact"><Icon name="i-msg" cls="sm" />Contactar</button>}
    </div>
  );
}
