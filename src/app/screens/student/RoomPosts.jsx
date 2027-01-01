/* «Buscan roomie» (v28): cupos que publican titulares de casas completas. Solo los ve quien no está arrendando.
   Unirse = solicitud al titular → el agente aprueba (en la demostración, un botón «Simular…»). */
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { Thumb } from './shared.jsx';
import { roomPosts } from '../../rentflow/rental.js';

export default function RoomPosts({ title = 'Buscan roomie' }) {
  useTick();
  const S = G.S;
  if (S.myRent || !S.user || S.user.role === 'agente') return null;
  const q = S.joinReq;
  const posts = roomPosts();
  if (!posts.length && !q) return null;
  return (
    <section className="rt-posts" aria-label={title}>
      <h4 className="rt-h"><Icon name="i-users" cls="sm" /> {title}</h4>
      {q && (() => {
        const l = G.L.find((x) => x.id === q.lid);
        return (
          <div className="sx-card sx-row">
            <Thumb l={l} />
            <div className="sx-grow"><b>{l.t}</b><small>Pediste unirte a {q.by} · ${q.amount}/mes · esperando respuesta</small></div>
            <button type="button" className="chip demo" data-rt="joinOk"><Icon name="i-clock" cls="xs" />Simular: el titular y el agente aceptaron</button>
            <button type="button" className="btn ghost sm" data-rt="cancelJoin">Cancelar</button>
          </div>
        );
      })()}
      {!q && posts.map((p, n) => {
        const l = G.L.find((x) => x.id === p.lid);
        if (!l) return null;
        return (
          <div key={p.lid}>
          <div className="sx-card sx-row">
            <Thumb l={l} />
            <div className="sx-grow"><b>{l.t}</b><small>{l.zone} · {p.by} busca {p.spots === 1 ? '1 roomie' : `${p.spots} roomies`} · pagarías ${p.amount}/mes</small></div>
            <button type="button" className="btn sec sm" data-rt="join" data-id={p.lid}>Quiero unirme</button>
          </div>
          {n === 0 && <button type="button" className="btn sec sm rm-all" data-rt="roomies"><Icon name="i-users" cls="sm" />Ver todos los que buscan roomie</button>}
          </div>
        );
      })}
    </section>
  );
}
