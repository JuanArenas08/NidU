/* Mis amigos (etapa 3): invitaciones para arrendar y tarjetas de amigos con su estado. */
import { AnimatePresence, motion } from 'motion/react';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { Avatar, Kpi, ScreenHead, Stars, rise } from './shared.jsx';

function FriendCard({ f, i }) {
  const r = f.renting;
  return (
    <motion.article layout className="sx-card sx-friend" {...rise(i)}>
      <div className="sx-row">
        <Avatar name={f.n} col={f.col} />
        <div className="sx-grow"><b>{f.n}</b><small>Viene de {f.from} · {f.u}</small></div>
        <span className="sx-rate sm"><Stars v={f.rating} /><b>{f.rating}</b></span>
      </div>
      <span className={`sx-status ${r ? 'on' : ''}`}><i aria-hidden="true" />{r ? 'Arrendando' : 'Disponible para arrendar'}</span>
      <dl className="sx-facts">
        <div><dt>{r ? 'Dónde y hasta' : 'Lugares que ha arrendado'}</dt><dd>{r ? `${r.where} · ${r.until}` : `${f.places.length} lugar${f.places.length === 1 ? '' : 'es'}`}</dd></div>
        <div><dt>Compañía</dt><dd>{r ? (r.mates?.length ? `Con ${r.mates.join(', ')}` : 'Solitario') : '—'}</dd></div>
        <div><dt>Opiniones</dt><dd>{f.reviews} reseñas</dd></div>
      </dl>
      <div className="sx-actions">
        <button type="button" className="btn sec sm" data-act="inviteFriend" data-k={f.k}><Icon name="i-users" cls="xs" />Invitar a arrendar</button>
        <button type="button" className="btn ghost sm" data-act="rmFriend" data-k={f.k} aria-label={`Quitar a ${f.n} de tus amigos`}>Quitar</button>
      </div>
    </motion.article>
  );
}

export default function Friends() {
  useTick();
  const S = G.S;
  if (!S.user) return null;
  const inc = S.invites.filter((x) => x.to === 'me' && x.status === 'pending');
  const fr = [...S.friends].map((k) => ({ k, ...G.FR[k] })).filter((x) => x.n);
  const renting = fr.filter((f) => f.renting).length;

  return (
    <div className="sx">
      <ScreenHead title="Mis amigos" sub="Agrega a otros estudiantes para arrendar juntos y ver dónde están viviendo.">
        <button type="button" className="btn pri" data-act="addFriend"><Icon name="i-plus" cls="sm" />Agregar amigo</button>
      </ScreenHead>

      <div className="sx-kpis three">
        <Kpi icon="i-users" value={fr.length} label="Amigos" i={1} />
        <Kpi icon="i-home" value={renting} label="Arrendando ahora" tone="good" i={2} />
        <Kpi icon="i-mail" value={inc.length} label="Invitaciones" tone="gold" i={3} />
      </div>

      <AnimatePresence initial={false}>
        {inc.length > 0 && (
          <motion.section className="blk sx-accent" {...rise(2)} aria-labelledby="sxInv">
            <h3 id="sxInv">Invitaciones para arrendar <span className="count">{inc.length}</span></h3>
            <AnimatePresence initial={false}>
              {inc.map((x) => {
                const l = G.L.find((z) => z.id === x.lid);
                const f = G.invFrom(x);
                return (
                  <motion.div layout key={x.id} className="sx-card sx-row sx-wrap" {...rise(0)}>
                    <Avatar name={f.n} col={f.col} />
                    <div className="sx-grow"><b>{f.n} te invitó a arrendar</b><small>{l.t} · {l.zone} · ${l.price}/mes</small></div>
                    <div className="sx-actions tight">
                      <button type="button" className="btn pri sm" data-act="invAccept" data-id={x.id}>Aceptar</button>
                      <button type="button" className="btn ghost sm" data-act="invReject" data-id={x.id}>Rechazar</button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.section className="sx-sec" {...rise(3)} aria-labelledby="sxFr">
        <h2 className="sx-h2" id="sxFr">Amigos ({fr.length})</h2>
        {fr.length ? (
          <div className="sx-cards">
            <AnimatePresence initial={false} mode="popLayout">
              {fr.map((f, i) => <FriendCard key={f.k} f={f} i={i} />)}
            </AnimatePresence>
          </div>
        ) : (
          <div className="blk"><div className="empty">
            <div className="ib"><Icon name="i-users" cls="lg" /></div>
            <b>Aún no agregas amigos</b>
            <p style={{ margin: '6px 0 14px' }}>Solo puedes agregar a otros estudiantes.</p>
            <button type="button" className="btn pri sm" data-act="addFriend"><Icon name="i-plus" cls="sm" />Agregar amigo</button>
          </div></div>
        )}
      </motion.section>
    </div>
  );
}
