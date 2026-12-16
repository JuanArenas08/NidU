/* Panel del agente (etapa 4): menú lateral con indicador deslizante, saludo, verificación, indicadores,
   gráfico de vistas, mensajes, tabla de arriendos y perfil. Las acciones (pestañas, pausar, editar,
   leer mensaje, suscripción) siguen pasando por app.js con data-act; aquí solo se pinta. */
import { useEffect } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { CountingNumber } from '@animate-ui/react/primitives/texts/counting-number';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import AgentChats, { agentChatView } from './AgentChats.jsx';
import Icon from '../../icons/Icon.jsx';
import { Avatar, Thumb, rise } from '../student/shared.jsx';
import { Settings } from '../student/Profile.jsx';
import { AgentProfile, Subscription } from './AgentProfile.jsx';
import AgentAccount from './AgentAccount.jsx';
import DeleteListing from './DeleteListing.jsx';
import './agent.css';

const TABS = [['panel', 'Panel', 'i-grid'], ['list', 'Mis arriendos', 'i-home'], ['msgs', 'Mensajes', 'i-msg'], ['perfil', 'Mi perfil', 'i-user']];
const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };

function Tabs({ tab, counts }) {
  /* En celular las pestañas se desplazan de lado: la activa siempre queda a la vista. */
  useEffect(() => {
    const on = document.querySelector('.anav button[aria-current=page]');
    const nav = on?.parentElement;
    if (on && nav && nav.scrollWidth > nav.clientWidth) nav.scrollBy({ left: on.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  }, [tab]);
  return (
    <LayoutGroup id="agside">
      {TABS.map(([k, t, ic]) => (
        <button key={k} type="button" className={tab === k ? 'on' : ''} data-act="aTab" data-t={k} aria-current={tab === k ? 'page' : undefined}>
          {tab === k && <motion.span layoutId="agPill" className="ag-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          <span className="ag-tab"><Icon name={ic} />{t}{counts[k] > 0 && <span className={`count ${k === 'list' ? 'soft' : ''}`}>{counts[k]}</span>}</span>
        </button>
      ))}
    </LayoutGroup>
  );
}

function Kpi({ label, icon, value, suffix = '', note, i, decimals = 0 }) {
  return (
    <motion.div className="stat" {...rise(i)}>
      <div className="top2">{label}<Icon name={icon} cls="sm" /></div>
      <div className="k"><CountingNumber number={value} decimalPlaces={decimals} inView inViewOnce transition={{ stiffness: 110, damping: 28 }} />{suffix}</div>
      <div className="tr">{note}</div>
    </motion.div>
  );
}

/* Barras de vistas de la semana: crecen al entrar; colores del tema (claro y oscuro). */
function ViewsChart({ views }) {
  const vals = views ? [32, 41, 38, 55, 47, 62, 37].map((v) => Math.round((v * views) / 312)) : [0, 0, 0, 0, 0, 0, 0];
  const mx = Math.max(1, ...vals);
  return (
    <svg viewBox="0 0 520 190" width="100%" className="ag-chart" role="img" aria-label={`Vistas de los últimos 7 días: ${vals.join(', ')}`}>
      {vals.map((v, i) => {
        const h = (v / mx) * 140;
        return (
          <g key={i}>
            <motion.rect x={i * 74 + 14} width="46" rx="10" className={i === 5 ? 'hi' : ''}
              initial={{ y: 160, height: 0 }} whileInView={{ y: 160 - h, height: h }} viewport={{ once: true }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.05 }} />
            <motion.text x={i * 74 + 37} y={152 - h} textAnchor="middle" className="v" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.6 + i * 0.05 }}>{v}</motion.text>
            <text x={i * 74 + 37} y="182" textAnchor="middle" className="d">{DAYS[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function MsgRow({ m }) {
  const l = G.L.find((x) => x.id === m.lid);
  const i = G.S.msgs.indexOf(m);
  return (
    <button type="button" className={`ag-msg ${m.u ? 'unread' : ''}`} data-act="aTab" data-t="msgs" data-i={i} onClick={() => { agentChatView.active = m; }}>
      <Avatar name={m.n} col={m.col} size={40} />
      <span className="sx-grow">
        <span className="sx-row"><b>{m.n}</b><small>{m.h}</small></span>
        <small className="sx-chat-l">{l ? l.t : ''}</small>
        <span className="sx-chat-last">{m.m}</span>
      </span>
    </button>
  );
}

function Listings({ rows }) {
  if (!rows.length) {
    return (
      <div className="empty">
        <div className="ib"><Icon name="i-home" cls="lg" /></div>
        <b>Aún no tienes arriendos publicados</b>
        <p style={{ margin: '6px 0 14px' }}>Publica el primero y aparecerá en el mapa de los estudiantes.</p>
        <button type="button" className="btn pri sm" data-act="go" data-v="publicar"><Icon name="i-plus" cls="sm" />Publicar arriendo</button>
      </div>
    );
  }
  const FAIR = { good: 'Justo', mid: 'Promedio', bad: 'Alto' };
  return (
    <div className="ag-rows" role="list">
      {rows.map((l, i) => {
        const z = G.zfair(l.price, l.zone);
        return (
          <motion.div layout role="listitem" className="ag-rowi" key={l.id} {...rise(i)}>
            <div className="ag-l"><Thumb l={l} size={56} /><div className="sx-grow"><b>{l.t}</b><small>{l.zone} · {G.km(l, 'espol')} km de ESPOL</small></div></div>
            <div className="ag-price"><b>${l.price}</b><span className={`badge ${z.k}`}>{FAIR[z.k]}</span></div>
            <div className="ag-int" aria-label={`${l.views} vistas y ${l.contacts} contactos`}><span><Icon name="i-eye" cls="xs" />{l.views}</span><span><Icon name="i-msg" cls="xs" />{l.contacts}</span></div>
            <div className="ag-st">
              {l.rented ? <span className="badge blue">Arrendado</span> : (
                <label className="ag-sw"><button type="button" className={`sw ${l.st ? 'on' : ''}`} data-act="toggleL" data-id={l.id} role="switch" aria-checked={!!l.st} aria-label={`${l.st ? 'Pausar' : 'Activar'} ${l.t}`} />{l.st ? 'Disponible' : 'Pausado'}</label>
              )}
            </div>
            <div className="ag-acts">
              {l.rented
                ? <button type="button" className="btn sec sm" data-act="tenant" data-id={l.id}><Icon name="i-users" cls="xs" />Inquilino</button>
                : <button type="button" className="btn sec sm" data-act="editL" data-id={l.id}><Icon name="i-edit" cls="xs" />Editar</button>}
              <button type="button" className="iconbtn" data-act="openL" data-id={l.id} aria-label={`Ver ${l.t}`}><Icon name="i-eye" cls="sm" /></button>
              <DeleteListing l={l} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function Verif() {
  const v = G.S.verif;
  if (v === 'rev') return (
    <motion.div className="verif rev" {...rise(1)}><div className="spin" /><div><b>Estamos revisando tu identidad</b><div className="ag-vt">En este prototipo la revisión es simulada. Mientras tanto puedes publicar; tus anuncios mostrarán la insignia de ejemplo al terminar.</div></div></motion.div>
  );
  if (v === 'pend') return (
    <motion.div className="verif rev" {...rise(1)}><div className="sx-grow"><b>Verifica tu identidad (opcional)</b><div className="ag-vt">Sube tu cédula o RUC para que tus anuncios muestren la insignia de identidad revisada. Mientras tanto puedes publicar igual.</div></div>
      <label className="btn sec sm upl2" tabIndex={0} role="button"><Icon name="i-user" cls="sm" />Subir cédula o RUC<input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" data-up="ced" hidden /></label></motion.div>
  );
  return null;
}

export default function Agent() {
  useTick();
  const S = G.S;
  const my = G.mine();
  const msgs = G.myMsgs();
  const act = my.filter((l) => l.st).length;
  const views = my.reduce((a, l) => a + l.views, 0);
  const con = my.reduce((a, l) => a + l.contacts, 0);
  const unread = msgs.filter((m) => m.u).length;
  const tab = S.aTab || 'panel';
  const name = S.user?.name || 'Carlos Ríos';
  const counts = { list: my.length, msgs: unread };

  return (
    <>
      <nav className="anav" aria-label="Panel del agente">
        <Tabs tab={tab} counts={counts} />
        <button type="button" data-act="go" data-v="publicar"><span className="ag-tab"><Icon name="i-plus" />Publicar arriendo</span></button>
        <button type="button" data-act="go" data-v="explorar"><span className="ag-tab"><Icon name="i-eye" />Ver como estudiante</span></button>
        <div className="plan">
          <div className="ring" style={{ width: 160, height: 160, right: -60, top: -60 }} />
          <small className="plan-k">PLAN AGENTE</small>
          <div className="k">${G.PLAN_PRICE}<small>/mes</small></div>
          <small className="plan-l">{G.planLine()}</small>
          {S.subscribed ? <button type="button" className="planbtn" data-act="cancelSub">Cancelar suscripción</button>
            : <button type="button" className="planbtn" data-act="reSub">Reactivar suscripción</button>}
        </div>
      </nav>
      <main className="amain">
        {tab === 'panel' ? (
          <motion.div className="ahead" {...rise(0)}>
            <div>
              <p>{greet()},</p>
              <h1>{name}</h1>
              {S.verif === 'ok'
                ? <div className="ag-state good"><Icon name="i-shield" cls="sm" />Identidad revisada (simulación)</div>
                : <div className="ag-state mid"><Icon name="i-clock" cls="sm" />{S.verif === 'pend' ? 'Verificación pendiente' : 'Verificación en curso'}</div>}
            </div>
            <button type="button" className="btn pri" data-act="go" data-v="publicar"><Icon name="i-plus" cls="sm" />Publicar arriendo</button>
          </motion.div>
        ) : (
          <div className="ahead ahead-sm">
            <h1>{TABS.find(([k]) => k === tab)?.[1]}</h1>
            {tab === 'list' && <button type="button" className="btn pri sm" data-act="go" data-v="publicar"><Icon name="i-plus" cls="sm" />Publicar arriendo</button>}
          </div>
        )}

        {tab === 'panel' && <Verif />}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
            exit={{ opacity: 0, y: -6, filter: 'blur(6px)', transition: { duration: 0.15 } }} transition={{ duration: 0.3, ease: EASE }}>
            {tab === 'panel' && (
              <>
                <div className="stats">
                  <Kpi label="Arriendos activos" icon="i-home" value={act} note={`de ${my.length} publicados`} i={1} />
                  <Kpi label="Vistas este mes" icon="i-eye" value={views} note="Dato de ejemplo" i={2} />
                  <Kpi label="Estudiantes interesados" icon="i-users" value={con} note="Dato de ejemplo" i={3} />
                  <Kpi label="Tasa de contacto" icon="i-trend" value={views ? Math.round((con / views) * 1000) / 10 : 0} suffix="%" decimals={1} note="Dato de ejemplo" i={4} />
                </div>
                <div className="two">
                  <motion.section className="blk" style={{ margin: 0 }} {...rise(3)} aria-labelledby="agViews">
                    <h3 id="agViews">Vistas de tus arriendos <span className="ag-h3s">Últimos 7 días</span></h3>
                    <ViewsChart views={views} />
                    <p className="sx-muted sx-small">{views ? 'Gráfico de ejemplo con datos ficticios del prototipo.' : 'Publica tu primer arriendo para empezar a recibir vistas.'}</p>
                  </motion.section>
                  <motion.section className="blk" style={{ margin: 0 }} {...rise(4)} aria-labelledby="agMsgs">
                    <h3 id="agMsgs">Mensajes recientes <button type="button" className="btn ghost sm" data-act="aTab" data-t="msgs">Ver todos</button></h3>
                    {msgs.length ? msgs.slice(0, 3).map((m, i) => <MsgRow key={i} m={m} />) : <p className="sx-muted">Cuando un estudiante te escriba, lo verás aquí.</p>}
                  </motion.section>
                </div>
                <motion.section className="blk" style={{ marginTop: 16 }} {...rise(5)} aria-labelledby="agList">
                  <h3 id="agList">Mis arriendos <button type="button" className="btn ghost sm" data-act="aTab" data-t="list">Ver todos</button></h3>
                  <Listings rows={my.slice(0, 3)} />
                </motion.section>
              </>
            )}
            {tab === 'list' && <section className="blk" aria-label="Mis arriendos"><Listings rows={my} /></section>}
            {tab === 'msgs' && (
              <section className="blk" aria-label="Mensajes">
                <AgentChats msgs={msgs} />
              </section>
            )}
            {tab === 'perfil' && (
              <div className="sx-grid">
                <div className="sx-main"><AgentProfile agentKey={G.selfKey()} /><AgentAccount /></div>
                <aside className="sx-aside"><Subscription /><Settings /></aside>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </>
  );
}
