/* Bloques del detalle del arriendo. Los cálculos vienen de public/js (G); las acciones con data-act
   las resuelve app.js (modales de opinión, reporte, zona) hasta que se migren. */
import { useLayoutEffect, useRef } from 'react';
import { bump } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import Section from './Section.jsx';
import { ArtBus, ArtReviews, ArtShield, ArtWalk, ArtWallet } from './DetailArt.jsx';

/* Estrellas de solo lectura: Peek Rating de React Bits (src/app/kit/Rating.jsx) */
import { Stars } from '../../kit/Rating.jsx';
export { Stars };

const Note = ({ children }) => <p className="dnote">{children}</p>;

/* Resumen (v24): lo que decide un arriendo de un vistazo. Cuatro fichas con ilustración propia
   (precio frente a tu presupuesto, tiempo a tu U, seguridad y opiniones), los datos básicos en una línea
   y solo los servicios incluidos. El resto queda en «Más detalles», plegado. */
function Essential({ art, label, value, note, tone }) {
  return (
    <div className={`ess ${tone ? `ess-${tone}` : ''}`}>
      <span className="ess-art">{art}</span>
      <div className="ess-t"><small>{label}</small><b>{value}</b>{note && <span>{note}</span>}</div>
    </div>
  );
}

export function Summary({ l, d }) {
  const { S, TYPES } = G;
  const zs = G.zoneStudent(l.zone), sf = G.safety(l.zone), rt = G.rating(l), f = G.fair(l.price);
  const since = l.tenants?.[0]?.since || 'hace poco';
  const walk = d < 0.9, diff = S.budget - l.price;
  const included = Object.entries(G.SVC).filter(([k]) => l.sv.includes(k));
  return (
    <div id="d-resumen" data-dsec="d-resumen" className="dsum">
      <div className="tagrow">
        {l.rented && <span className="tag occ">Ocupado</span>}
        {l.isNew && <span className="tag">Nuevo</span>}
        {G.isDemoL(l) && <span className="tag tdemo-d" title="Arriendo de ejemplo del prototipo (no es real)">Ejemplo: no es un arriendo real</span>}
        {l.cloud && l.ag !== 'me' && <span className="tag green">Publicado por un agente con cuenta real</span>}
        <span className="tag blue"><Icon name={TYPES[l.type]} cls="xs" />{l.type}</span>
        {l.vph && <span className="tag green"><Icon name="i-camera" cls="xs" />Fotos revisadas (ejemplo)</span>}
      </div>
      <h1>{l.t}</h1>
      <div className="loc"><Icon name="i-pin" cls="sm" /><span>{l.zone} · a <b>{d} km</b> de {G.UNIS[S.uni].n}</span></div>
      {l.rented && (
        <div className="scam info dsum-banner"><Icon name="i-home" cls="sm" />
          <div><b>Este arriendo está ocupado</b> desde {since}. Puedes ver la publicación y el perfil del agente, pero no está recibiendo solicitudes.</div>
        </div>
      )}
      <div className="essentials" aria-label="Lo esencial">
        <Essential art={<ArtWallet k={f.k} />} label="Para tu presupuesto" tone={f.k}
          value={diff >= 0 ? `$${diff} menos` : `$${-diff} más`} note={`que tus $${S.budget}/mes`} />
        <Essential art={walk ? <ArtWalk /> : <ArtBus />} label={walk ? 'Caminando a tu U' : 'En bus a tu U'}
          value={`${G.busMin(d)} min`} note={walk ? 'sin pasaje' : 'ida, en hora normal'} />
        <Essential art={<ArtShield k={zs.avg != null ? zs.k : sf.k} />} label="Seguridad de la zona" tone={zs.avg != null ? zs.k : sf.k}
          value={zs.avg != null ? `${zs.avg} / 5` : `${sf.s.toFixed(1)} / 5`} note={zs.avg != null ? zs.lab : sf.lab} />
        <Essential art={<ArtReviews />} label="Opiniones" value={rt ? `${rt.avg} / 5` : 'Sin opiniones'} note={rt ? `${rt.n} estudiantes` : 'sé el primero'} />
      </div>
      <p className="dfacts"><span>{l.m2} m²</span><span>Baño {l.bath.toLowerCase()}</span><span>{l.cond[0]}</span></p>
      {l.desc && <p className="dtext dabout">{l.desc}</p>}
      {included.length > 0 && (
        <ul className="dsvc" aria-label="Servicios incluidos">
          {included.map(([k, [n, i]]) => <li key={k}><Icon name={i} cls="xs" />{n}</li>)}
        </ul>
      )}
    </div>
  );
}

export function CostBlock({ l, d }) {
  const { S, ORIG } = G;
  const c = G.cost(l), O = ORIG[S.orig] || ORIG.milagro;
  const tStay = (d < 0.9 ? G.busMin(d) : G.busMin(d) + 2) * 2 * 22 / 60;
  const tTrip = O.t * 2 * 22 / 60, cTrip = Math.round(O.c * 2 * 22), viable = O.t <= 120, diff = c.tot - cTrip;
  const setOrig = (e) => { S.orig = e.target.value; G.store(); bump(); };
  return (
    <Section plain>
      <div className="cost">
        <div>
          {c.items.map(([n, v]) => <div className="ln" key={n}><span>{n}</span><b>{G.money(v)}</b></div>)}
          <div className="tt"><span>Total estimado</span><span>${c.tot}/mes</span></div>
        </div>
        <div className="vs">
          <label className="vs-h"><span>Frente a viajar a diario desde</span>
            <select value={S.orig} onChange={setOrig} aria-label="Ciudad de origen">
              {Object.entries(ORIG).map(([k, o]) => <option key={k} value={k}>{o.n}</option>)}
            </select>
          </label>
          {viable ? (<>
            <div className="k">{Math.round(tTrip - tStay)} horas</div>
            <p>que recuperas al mes viviendo aquí: {Math.round(tStay)} h de traslado en vez de {Math.round(tTrip)} h desde {O.n}.</p>
            <p>Los pasajes desde {O.n} costarían <b>${cTrip}/mes</b>. Vivir aquí cuesta <b>${Math.abs(diff)} {diff > 0 ? 'más' : 'menos'}</b> al mes, pero ganas ese tiempo para estudiar y descansar.</p>
          </>) : (<>
            <div className="k">{Math.round(O.t * 2 / 60 * 10) / 10} h diarias</div>
            <p>Ir y volver cada día desde {O.n} no es viable (y costaría ${cTrip}/mes en pasajes). Viviendo aquí tu traslado baja a {G.how(d)}.</p>
          </>)}
        </div>
      </div>
      <Note>Servicios no incluidos y pasajes son estimados: pasaje urbano $0.30 y 22 días de clase al mes. Pasajes y tiempos interprovinciales aproximados.</Note>
    </Section>
  );
}

export function SafetyBlock({ l }) {
  const sf = G.safety(l.zone), zs = G.zoneStudent(l.zone);
  return (
    <Section plain>
      <div className="dscore"><span className="price">{sf.s.toFixed(1)}</span><span>/ 5 · índice estimado de ejemplo para {l.zone}</span></div>
      <div className="meter">{[1, 2, 3, 4, 5].map((i) => <i key={i} style={i <= Math.round(sf.s) ? { background: `var(--${sf.k})` } : undefined} />)}</div>
      <div className="sfx">
        <div><Icon name="i-zap" cls="sm" />Iluminación<b>{sf.l}</b></div>
        <div><Icon name="i-shield" cls="sm" />Policía y vigilancia<b>{sf.upc}</b></div>
        <div><Icon name="i-users" cls="sm" />Reportes recientes<b>{sf.r}</b></div>
      </div>
      <Note>El índice, la iluminación, la vigilancia y los reportes son estimaciones de ejemplo del prototipo. No vienen de estadísticas oficiales ni garantizan la seguridad de la zona.</Note>
      <div className="dzone">
        <div className="dzone-h"><span><Icon name="i-users" cls="sm" />Seguridad según estudiantes</span>
          {zs.avg != null ? <span className={`badge ${zs.k}`}>{zs.lab}</span> : <span className="badge mid">Sin opiniones</span>}</div>
        <div className="dscore">
          {zs.avg != null
            ? <><span className="price">{zs.avg}</span><span>/ 5 · promedio de {zs.n} {zs.n === 1 ? 'opinión' : 'opiniones'} de estudiantes en {l.zone}</span></>
            : <span>Aún nadie ha opinado sobre {l.zone}. Sé el primero.</span>}
        </div>
        <div className="dzone-a">
          <button type="button" className="btn sec sm" data-act="zoneOpine" data-z={l.zone}><Icon name="i-edit" cls="sm" />Opinar sobre la zona</button>
          <button type="button" className="btn ghost sm" data-act="go" data-v="zonas">Ver todas las zonas</button>
        </div>
      </div>
      {sf.k !== 'good' && <div className="safe"><Icon name="i-clock" cls="sm" /><div>Si regresas de noche, usa la ruta por avenidas principales y avisa a alguien cuando llegues.</div></div>}
      <div className="scam"><Icon name="i-shield" />
        <div><b>Evita estafas.</b> Nunca deposites dinero antes de visitar el arriendo y firmar contrato. Si te piden pagar por adelantado para "separarlo", repórtalo. {l.vph
          ? 'En los datos de ejemplo, este anuncio figura con fotos «revisadas». No es una garantía: compruébalo tú en la visita.'
          : 'Este anuncio no figura con fotos revisadas; compruébalo tú en la visita.'}</div>
      </div>
      <button type="button" className="btn ghost sm dreport" data-act="report"><Icon name="i-x" cls="sm" />Reportar este anuncio</button>
    </Section>
  );
}

export function ServicesBlock({ l }) {
  return (<>
    <Section plain>
      <ul className="svc">
        {Object.entries(G.SVC).map(([k, [n, i]]) => {
          const has = l.sv.includes(k);
          return <li key={k} className={has ? '' : 'no'}><Icon name={i} />{n}<span className="sr-only">{has ? ' (incluido)' : ' (no incluido)'}</span></li>;
        })}
      </ul>
    </Section>
    <Section plain className="conds-blk">
      <ul className="conds">{l.cond.map((cd) => <li key={cd}><span className="ck"><Icon name="i-check" cls="xs" /></span>{cd}</li>)}</ul>
    </Section>
  </>);
}

export function RouteBlock({ l }) {
  const { S } = G;
  const mapEl = useRef(null);
  useLayoutEffect(() => {
    const m = G.initMap(mapEl.current, { onCenter: () => fit() });
    const u = G.UNIS[S.uni], d = G.km(l);
    const mid = G.routePath(l, S.uni);
    m.layer.innerHTML = G.uniMarkers(S.uni)
      + `<div class="pin good" style="left:${l.x}px;top:${l.y}px;--c:var(--blue)"><div class="p"><nidu-ic class="aico xs" data-ai="i-home"><svg class="ico ico-fb xs"><use href="#i-home"/></svg></nidu-ic></div><div class="t"></div></div>`
      + (d >= 0.9 ? `<div class="pin" style="left:${(mid.cx + l.x + u.x) / 3}px;top:${(mid.cy + l.y + u.y) / 3}px;--c:#fff"><div class="p dline"><nidu-ic class="aico xs" data-ai="i-bus"><svg class="ico ico-fb xs"><use href="#i-bus"/></svg></nidu-ic>${G.lineOf(l)}</div></div>` : '');
    G.drawRoute(m, l, S.uni);
    const fit = () => m.fit([[l.x, l.y], [u.x, u.y]], 60);
    requestAnimationFrame(fit);
    G.paintSteps();
  }, [l, S.uni]);
  const setDir = (dir) => { S.dir = dir; bump(); G.paintSteps(); };
  return (
    <Section plain aside={
      <div className="rseg" role="tablist" aria-label="Sentido del viaje">
        {[['ida', 'Ida a la U'], ['reg', 'Regreso']].map(([k, t]) => (
          <button key={k} type="button" role="tab" aria-selected={S.dir === k} className={S.dir === k ? 'on' : ''} onClick={() => setDir(k)}>{t}</button>
        ))}
      </div>}>
      <div className="routebox"><div className="map" id="dMap" ref={mapEl} /><div id="steps" /></div>
      <div dangerouslySetInnerHTML={{ __html: G.busRow(S.uni) }} />
    </Section>
  );
}

const ASPECTS = ['Seguridad', 'Ruido', 'Internet', 'Trato'];
export function ReviewsBlock({ l }) {
  const rt = G.rating(l);
  return (
    <Section plain
      aside={window.canReview?.(l) ? <button type="button" className="btn sec sm" data-act="review"><Icon name="i-edit" cls="sm" />Escribir opinión</button> : null}>
      {rt ? (<>
        <div className="rsum2">
          <div><span className="price drate">{rt.avg}</span><div><Stars v={rt.avg} cls="sm" /></div><small>{rt.n} opiniones</small></div>
          <div className="asp">{ASPECTS.map((n, i) => <div key={n}><span>{n}</span><i style={{ '--w': `${rt.a[i] / 5 * 100}%` }} /><b>{rt.a[i].toFixed(1)}</b></div>)}</div>
        </div>
        {G.REV[l.id].map((r) => (
          <article className="rv" key={`${r.n}-${r.h}`}>
            <div className="h"><div className="av" style={{ background: r.col }}>{G.initials(r.n)}</div>
              <div className="rv-who"><b>{r.n}</b><small>Vino de {r.from} · estudia en {r.u} · {r.h}</small></div><Stars v={r.r} /></div>
            <p>{r.t}</p>
          </article>
        ))}
      </>) : <p className="dtext">Aún no hay opiniones de estudiantes que hayan vivido aquí.</p>}
      <Note>Solo opinan estudiantes que vivieron en este arriendo. Opiniones de ejemplo del prototipo.</Note>
    </Section>
  );
}
