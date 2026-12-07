/* Inicio de sesión y registro (etapa 2). React dibuja el armazón, el selector de rol con indicador
   deslizante y la elección de universidad; cada paso entra con desenfoque.
   Los formularios internos (correo, datos, pago) siguen saliendo de public/js con los mismos ids y
   data-form, así su validación y el envío no cambian. Se migran en la etapa 4. */
import { useLayoutEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';
import GradientBackground from '../../backgrounds/GradientBackground.jsx';
import './auth.css';

/* Pantalla activa: solo esa pinta el formulario, para que no haya ids repetidos. */
export const authView = { mode: null };

const FEATURES = ['Compara precios con tu presupuesto', 'Rutas de bus de ida y regreso', 'Perfiles de agentes y opiniones de estudiantes'];
const step = {
  initial: { opacity: 0, y: 12, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
  exit: { opacity: 0, y: -8, filter: 'blur(6px)', transition: { duration: 0.16 } },
  transition: { duration: 0.38, ease: EASE },
};

function Legacy({ html, after }) {
  useLayoutEffect(() => { after?.(); }, [html, after]);
  return <div className="auth-legacy" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Seg({ id, value, items, act, attr }) {
  return (
    <div className="seg auth-seg" role="tablist">
      {items.map(([v, label, icon]) => (
        <button key={v} type="button" role="tab" aria-selected={value === v} className={value === v ? 'on' : ''}
          data-act={act} {...{ [`data-${attr}`]: v }}>
          {value === v && <motion.span layoutId={id} className="seg-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          {icon && <Icon name={icon} cls="sm" />}{label}
        </button>
      ))}
    </div>
  );
}

const RoleSeg = () => (
  <Seg id="role-pill" value={G.regRole} act="role" attr="r"
    items={[['estudiante', 'Soy estudiante', 'i-cap'], ['agente', 'Soy agente', 'i-building']]} />
);

function UniPick() {
  return (<>
    <h1>Entra con tu cuenta universitaria</h1>
    <p className="hint">No necesitas crear una cuenta nueva: NidU usa el mismo correo con el que entras a tu universidad.</p>
    <div className="unipick">
      {Object.entries(G.UNIS).map(([k, u], i) => (
        <motion.button key={k} type="button" className="unibtn" data-act="uniPick" data-u={k}
          initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
          transition={{ duration: 0.35, ease: EASE, delay: 0.05 + i * 0.05 }} whileTap={{ scale: 0.985 }}>
          <span className="ub-logo" style={{ background: G.UCOL[k] }}><Icon name="i-cap" cls="sm" /></span>
          <span className="ub-t"><b>{u.n}</b><small>{u.full}</small></span>
          <Icon name="i-chev" cls="sm" />
        </motion.button>
      ))}
    </div>
    <div className="or">o</div>
    <div className="demo">
      <button type="button" className="btn ghost sm" data-act="demo" data-r="estudiante">Probar como estudiante</button>
      <button type="button" className="btn ghost sm" data-act="demo" data-r="agente">Probar como agente</button>
    </div>
    <p className="auth-legal">¿Eres agente inmobiliario? <a href="#registro" data-act="role" data-r="agente"><b>Crea una cuenta de agente</b></a></p>
    <p className="auth-legal">Al crear tu cuenta te pediremos aceptar la <a href="#privacidad" target="_blank" rel="noopener">Política de privacidad</a> y los <a href="#terminos" target="_blank" rel="noopener">Términos</a>.</p>
  </>);
}

function AuthArt() {
  return (
    <div className="auth-art">
      <div className="auth-bg" aria-hidden="true"><GradientBackground /></div>
      <div className="atop"><img src="resources/icon-w.png" alt="" height="46" /><img src="resources/word-w.png" alt="NidU" height="30" /></div>
      <div className="amsg">
        <motion.h2 initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.6, ease: EASE }}>
          Encuentra tu <span>nido</span> cerca de la U.
        </motion.h2>
        <p>Arriendos cerca de tu universidad y a un precio que puedes pagar.</p>
        <ul>
          {FEATURES.map((f, i) => (
            <motion.li key={f} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: EASE, delay: 0.25 + i * 0.08 }}>
              <Icon name="i-check" animateOnView />{f}
            </motion.li>
          ))}
        </ul>
      </div>
      <div className="auth-city" aria-hidden="true" dangerouslySetInnerHTML={{ __html: G.cityArt() }} />
    </div>
  );
}

const stepKey = () => (G.regRole === 'estudiante' ? `st-${G.sstep}-${G.authUni || ''}` : G.agentPay ? 'pay' : `ag-${G.agentTab}`);

function Body({ mode }) {
  if (G.regRole === 'estudiante') {
    const st = G.sstep;
    return (
      <motion.div className="box" {...step}>
        {st === 'pick' ? <><RoleSeg /><UniPick /></> : <Legacy html={G.studentAuth(mode)} after={G.bindStudentAuth} />}
      </motion.div>
    );
  }
  if (G.agentPay) {
    return <motion.form className="box" data-form="pay" noValidate {...step}><Legacy html={G.paymentBody()} /></motion.form>;
  }
  const tab = G.agentTab;
  return (
    <motion.form className="box" data-form={tab === 'login' ? 'login' : 'reg'} noValidate {...step}>
      <RoleSeg />
      <Seg id="agent-pill" value={tab} act="agentTab" attr="t" items={[['login', 'Iniciar sesión'], ['register', 'Crear cuenta']]} />
      <Legacy html={tab === 'login' ? G.agentLoginBody() : G.agentRegBody()} />
    </motion.form>
  );
}

export default function Auth({ mode }) {
  useTick();
  if (authView.mode !== mode) return null;
  return (<>
    <AuthArt />
    <div className="auth-form">
      <div className="head">
        <a className="brand" href="#inicio"><img className="i" src="resources/icon.png" alt="" height="34" /><img className="w" src="resources/word.png" alt="NidU" height="22" /></a>
        <button type="button" className="btn ghost sm" data-act="go" data-v="inicio"><Icon name="i-back" cls="sm" />Volver</button>
      </div>
      <AnimatePresence mode="wait" initial={false}><Body key={stepKey()} mode={mode} /></AnimatePresence>
      <div className="fl">
        <span>© 2026 NidU · Proyecto estudiantil</span><a href="#inicio">Inicio</a><a href="#privacidad">Privacidad</a>
        <a href="#terminos">Términos</a><button type="button" className="linkbtn" data-act="cPrefs">Cookies</button>
      </div>
    </div>
  </>);
}
