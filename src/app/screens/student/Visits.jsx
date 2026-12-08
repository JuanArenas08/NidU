/* Mis visitas (etapa 3): resumen y tarjetas con la fecha destacada. Reprogramar usa el modal antiguo. */
import { AnimatePresence, motion } from 'motion/react';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { Empty, Kpi, ScreenHead, Thumb, rise } from './shared.jsx';

/* «Sáb 15 nov» → día de la semana arriba y número grande, como un calendario. */
function DateTile({ day }) {
  const [wd, num, mon] = String(day).split(' ');
  return (
    <span className="sx-date" aria-hidden="true">
      <small>{wd}</small><b>{num}</b>{mon && <small>{mon}</small>}
    </span>
  );
}

function VisitCard({ v, i }) {
  const l = G.L.find((x) => x.id === v.lid);
  const [tone, label] = G.visitStatus(v.status);
  return (
    <motion.article layout className="blk sx-visit" {...rise(i)} aria-label={`Visita a ${l.t}, ${v.day} a las ${v.hour}`}>
      <DateTile day={v.day} />
      <div className="sx-grow sx-visit-b">
        <div className="sx-row">
          <Thumb l={l} size={44} />
          <div className="sx-grow"><b>{l.t}</b><small>{l.zone} · ${l.price}/mes</small></div>
          <span className={`badge ${tone}`}>{label}</span>
        </div>
        <dl className="sx-facts">
          <div><dt>Hora</dt><dd><Icon name="i-clock" cls="xs" />{v.hour}</dd></div>
          <div><dt>Agente</dt><dd>{G.agentOf(l).n}</dd></div>
          <div><dt>Solicitada</dt><dd>{v.h}</dd></div>
        </dl>
        <div className="sx-actions">
          <button type="button" className="btn sec sm" data-act="openL" data-id={l.id}><Icon name="i-eye" cls="xs" />Ver arriendo</button>
          <button type="button" className="btn ghost sm" data-act="reVisit" data-id={l.id}>Reprogramar</button>
          <button type="button" className="btn ghost sm sx-danger" data-act="cancelVisit" data-id={v.id}>Cancelar</button>
        </div>
      </div>
    </motion.article>
  );
}

export default function Visits() {
  useTick();
  if (!G.S.user) return null;
  const vs = G.myVisits();
  const ok = vs.filter((v) => v.status === 'confirmada').length;

  return (
    <div className="sx">
      <ScreenHead title="Mis visitas" sub="Las visitas que agendaste a los arriendos que te interesan." />
      {vs.length ? (
        <>
          <div className="sx-kpis three">
            <Kpi icon="i-clock" value={vs.length} label="Visitas agendadas" i={1} />
            <Kpi icon="i-check" value={ok} label="Confirmadas" tone="good" i={2} />
            <Kpi icon="i-bell" value={vs.length - ok} label="Por confirmar" tone="gold" i={3} />
          </div>
          <div className="sx-list">
            <AnimatePresence initial={false} mode="popLayout">
              {vs.map((v, i) => <VisitCard key={v.id} v={v} i={i} />)}
            </AnimatePresence>
          </div>
          <div className="safe sx-tip"><Icon name="i-shield" cls="sm" /><div>Ve acompañado, comparte tu ubicación con alguien de confianza y <b>nunca pagues antes de visitar</b>.</div></div>
        </>
      ) : (
        <Empty icon="i-clock" title="Aún no tienes visitas agendadas" text="Entra a un arriendo disponible y toca «Agendar visita»." />
      )}
    </div>
  );
}
