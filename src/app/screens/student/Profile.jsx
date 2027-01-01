/* Perfil del estudiante (etapa 3): cabecera, indicadores, arriendo actual, vinculaciones, historial y cuenta. */
import { useState } from 'react';
import { motion } from 'motion/react';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import Icon from '../../icons/Icon.jsx';
import { Avatar, Kpi, Stars, Thumb, rise } from './shared.jsx';
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from '../../kit/coss/Accordion.jsx';
import '../../kit/kit.css';
import { maskPhone } from '../../account/phone.js';
import RentPanel from './RentPanel.jsx';
import RoomPosts from './RoomPosts.jsx';

function Renting({ l, i }) {
  const r = G.S.myRent;
  if (r && r.members && r.lid === l.id) return <RentPanel r={r} l={l} i={i} />;
  const t = G.myTenant(l);
  const mates = t.mates || [];
  return (
    <motion.div className="sx-card" {...rise(i)}>
      <div className="sx-row">
        <Thumb l={l} size={52} />
        <div className="sx-grow"><b>{l.t}</b><small>{l.zone} · ${l.price}/mes</small></div>
        <span className={`badge ${mates.length ? 'blue' : 'good'}`}>{mates.length ? 'Con roomies' : 'Vives solo/a'}</span>
      </div>
      <dl className="sx-facts">
        <div><dt>Desde</dt><dd>{t.since || '—'}</dd></div>
        <div><dt>Tiempo</dt><dd>{t.months || 0} {t.months === 1 ? 'mes' : 'meses'}</dd></div>
        <div><dt>{mates.length ? 'Roomies' : 'Compañía'}</dt><dd>{mates.length ? mates.join(', ') : 'Solitario'}</dd></div>
        <div><dt>Próximo pago</dt><dd>{t.next || '—'}</dd></div>
      </dl>
      {/* v27 · Demostración: terminar el contrato para poder reseñar el arriendo después */}
      <button type="button" className="btn ghost sm sx-endrent" data-act="endRent" data-id={l.id}><Icon name="i-clock" cls="sm" />Simular: terminó mi contrato</button>
    </motion.div>
  );
}

function Account() {
  const S = G.S;
  const phone = S.user.phone || '';
  return (
    <motion.section className="blk sx-side" {...rise(2)} aria-labelledby="sxAcc">
      <h3 id="sxAcc">Tu cuenta</h3>
      {phone ? (
        /* v27: con número guardado no se edita directo; cambiar o eliminar pide un código del correo */
        <div className="ph-box">
          <span className="ph-ic"><Icon name="i-phone" cls="sm" /></span>
          <div className="sx-grow"><small>Teléfono (para llamadas)</small><b>{maskPhone(phone)}</b><span className="ph-ok">✓ Registrado</span></div>
          <div className="ph-acts">
            <button type="button" className="btn ghost sm" data-ph-change>Cambiar</button>
            <button type="button" className="btn ghost sm ph-del" data-ph-del>Eliminar</button>
          </div>
        </div>
      ) : (<>
        <div className="fld">
          <label htmlFor="spPhone">Número de teléfono (para llamadas)</label>
          <input className="inp" id="spPhone" type="tel" inputMode="numeric" data-phone placeholder="0991234567" autoComplete="tel" />
          <div className="errtxt">El celular debe tener 10 dígitos y empezar con 09.</div>
        </div>
        <button type="button" className="btn pri sm" data-act="savePhone">Guardar teléfono</button>
      </>)}
      <PayMethod />
      <div className="sx-menu">
        <button type="button" className="mi sx-report" data-act="reportBug"><Icon name="i-x" cls="sm" />Reportar un error</button>
        <button type="button" className="mi" data-act="support"><Icon name="i-msg" cls="sm" />Contactar a servicio al cliente</button>
      </div>
      <p className="mini">Tu nombre y correo vienen de tu cuenta universitaria; si hay un error, escríbenos a {G.CONTACT_MAIL} y lo rectificamos.</p>
    </motion.section>
  );
}

function MailBody() {
  const on = !!G.S.marketing;
  return (
    <>
      <div className="switchrow">
        <div className="t"><b>Novedades y promociones</b><small>Opcional. {on ? 'Hoy estás recibiéndolos.' : 'Hoy no los recibes.'} Puedes cambiarlo cuando quieras.</small></div>
        <button type="button" className={`sw ${on ? 'on' : ''}`} id="mktSw" data-act="mktToggle" role="switch" aria-checked={on} aria-label="Recibir correos de marketing" />
      </div>
      <div className="switchrow">
        <div className="t"><b>Correos necesarios del servicio</b><small>Confirmaciones, seguridad, visitas, mensajes y avisos de cobro.</small></div>
        <span className="badge good">Siempre activos</span>
      </div>
      <button type="button" className="linkbtn" data-act="unsubMkt">Darse de baja de los correos de marketing</button>
    </>
  );
}

function DataBody() {
  return (
    <>
      <div className="sx-menu">
        <button type="button" className="mi" data-act="viewData"><Icon name="i-eye" cls="sm" />Ver mis datos</button>
        <button type="button" className="mi" data-act="dlData"><Icon name="i-list" cls="sm" />Descargar mis datos (JSON)</button>
        <button type="button" className="mi sx-danger" data-act="delAcct"><Icon name="i-trash" cls="sm" />Eliminar mi cuenta</button>
      </div>
      <p className="mini sx-links">
        <a href="#privacidad" data-act="go" data-v="privacidad">Política de privacidad</a>
        <a href="#terminos" data-act="go" data-v="terminos">Términos</a>
        <button type="button" className="linkbtn" data-act="cPrefs">Cookies y preferencias</button>
      </p>
    </>
  );
}

/* Ajustes plegables (Accordion de coss ui): correos y datos personales quedan cerrados hasta que se abren,
   así el perfil no muestra toda la información de golpe. Lo usan el perfil del estudiante y el del agente. */
export function Settings() {
  return (
    <motion.section className="blk sx-side sx-acc" {...rise(3)} aria-label="Ajustes de la cuenta">
      <Accordion>
        <AccordionItem value="mail" id="mailPrefs">
          <AccordionTrigger>Preferencias de correo</AccordionTrigger>
          <AccordionPanel><MailBody /></AccordionPanel>
        </AccordionItem>
        <AccordionItem value="data" id="myData">
          <AccordionTrigger>Privacidad y mis datos</AccordionTrigger>
          <AccordionPanel><DataBody /></AccordionPanel>
        </AccordionItem>
      </Accordion>
    </motion.section>
  );
}

/* Método de pago: obligatorio para pagar un arriendo, opcional al registrarse. */
function PayMethod() {
  const pm = G.S.payMethod;
  const kind = pm ? (pm.kind === 'debito' ? `Débito${pm.acct ? ` · cuenta de ${pm.acct}` : ''}` : 'Crédito') : '';
  return (
    <div className="sx-pm">
      <span className="sx-pm-l">Método de pago</span>
      {pm ? (
        <div className="sx-pm-card">
          <span className="sx-pm-ic"><Icon name="i-lock" cls="sm" /></span>
          <div className="sx-grow"><b>{pm.brand} •••• {pm.last4}</b><small>{kind}{pm.exp ? ` · vence ${pm.exp}` : ''}</small></div>
          <button type="button" className="btn ghost sm" data-act="payMethodAdd">Cambiar</button>
        </div>
      ) : (
        <div className="sx-pm-none">
          <p>Agrega una tarjeta de crédito o de débito para poder pagar tu arriendo.</p>
          <button type="button" className="btn sec sm" data-act="payMethodAdd"><Icon name="i-plus" cls="sm" />Agregar método de pago</button>
        </div>
      )}
    </div>
  );
}

export default function Profile() {
  useTick();
  const S = G.S;
  if (!S.user) return null;
  const name = S.user.name;
  const from = (G.ORIG[S.orig] || G.ORIG.otra).n;
  const uni = G.UNIS[S.uni].n;
  const rt = S.myRating;
  const ren = G.myRentals();
  const pend = S.links.filter((x) => x.status !== 'done');
  const revCount = S.myHistory.filter((h) => h.r).length;

  return (
    <div className="sx">
      <div className="crumb">
        <button type="button" data-act="go" data-v="explorar"><Icon name="i-back" cls="sm" />Volver a explorar</button>
      </div>
      <motion.header className="sx-hero" {...rise(0)}>
        <button type="button" className="av-edit" data-avatar-edit aria-label="Cambiar foto de perfil">
          <Avatar name={name} size={76} src={S.user.avatar} />
          <span className="av-cam" aria-hidden="true"><Icon name="i-camera" cls="xs" /></span>
        </button>
        <div className="sx-grow">
          <div className="sx-hero-name"><h1>{name}</h1><span className="badge good"><Icon name="i-shield" cls="xs" />Cuenta universitaria</span></div>
          <p>Viene de {from} · estudia en {uni}</p>
          <div className="sx-rate"><Stars v={rt.v} cls="sm" /><b>{rt.v}</b><span>que te dan los arrendadores ({rt.n})</span></div>
        </div>
      </motion.header>
      {!S.myRent && <button type="button" className="btn sec rm-all" data-rt="roomies"><Icon name="i-users" cls="sm" />Buscar roomie</button>}

      <div className="sx-kpis">
        <Kpi icon="i-home" value={ren.length} label="Arrendando ahora" i={1} />
        <Kpi icon="i-building" value={S.myHistory.length} label="Lugares" tone="gold" i={2} />
        <Kpi icon="i-star" value={revCount} label="Opiniones" tone="good" i={3} />
        <Kpi icon="i-users" value={S.friends.size} label="Amigos" tone="violet" i={4} />
      </div>

      <div className="sx-grid">
        <div className="sx-main">
          <motion.section className="blk" {...rise(2)} aria-labelledby="sxRent">
            <h3 id="sxRent">Dónde estás arrendando</h3>
            {ren.length
              ? ren.map((l, i) => <Renting key={l.id} l={l} i={i} />)
              : <><p className="sx-muted">Ahora mismo no estás arrendando. Cuando te vincules a un arriendo, aparecerá aquí con quién vives y hasta cuándo.</p><RoomPosts /></>}
          </motion.section>

          {pend.length > 0 && (
            <motion.section className="blk sx-accent" {...rise(3)} aria-labelledby="sxLinks">
              <h3 id="sxLinks">Solicitudes de vinculación <span className="count">{pend.length}</span></h3>
              {pend.map((x) => {
                const l = G.L.find((z) => z.id === x.lid);
                return (
                  <div className="sx-row sx-card" key={x.id}>
                    <Thumb l={l} />
                    <div className="sx-grow"><b>{l.t}</b><small>{G.agentOf(l).n} quiere vincularte. Sigue los pasos para pagar y subir el comprobante.</small></div>
                    <button type="button" className="btn pri sm" data-act="linkWiz" data-id={x.id}>Continuar<Icon name="i-chev" cls="sm" /></button>
                  </div>
                );
              })}
            </motion.section>
          )}

          <motion.section className="blk" {...rise(4)} aria-labelledby="sxHist">
            <h3 id="sxHist">Historial de arriendos y tus reseñas</h3>
            <ol className="sx-timeline">
              {S.myHistory.map((h, i) => (
                <li key={i}>
                  <div className="sx-row"><div className="sx-grow"><b>{h.t}</b><small>{h.dur}</small></div>
                    {h.r ? <Stars v={h.r} />
                      : h.ended && G.L.some((l) => l.id === h.lid)
                        ? <button type="button" className="btn sec sm" data-act="histReview" data-id={h.lid}><Icon name="i-edit" cls="sm" />Escribir reseña</button>
                        : <span className="sx-muted sx-small">Sin reseña</span>}</div>
                  {h.t2 && <p>{h.t2}</p>}
                </li>
              ))}
            </ol>
          </motion.section>
        </div>
        <aside className="sx-aside">
          <Account />
          <Settings />
        </aside>
      </div>
    </div>
  );
}
