/* Inicio de sesión y registro (etapa 2). React dibuja el armazón, el selector de rol con indicador
   deslizante y la elección de universidad; cada paso entra con desenfoque.
   Los formularios internos (correo, datos, pago) siguen saliendo de public/js con los mismos ids y
   data-form, así su validación y el envío no cambian. Se migran en la etapa 4. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTick } from '../../store.js';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';
import GradientBackground from '../../backgrounds/GradientBackground.jsx';
import StepRail from '../../forms/StepRail.jsx';
import StepProgress from '../../forms/progress/StepProgress.jsx';
import './auth.css';

/* Pantalla activa: solo esa pinta el formulario, para que no haya ids repetidos. */
export const authView = { mode: null };

const FEATURES = ['Compara precios con tu presupuesto', 'Rutas de bus de ida y regreso', 'Perfiles de agentes y opiniones de estudiantes'];
const stepAnim = {
  initial: { opacity: 0, y: 12, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
  exit: { opacity: 0, y: -8, filter: 'blur(6px)', transition: { duration: 0.16 } },
  transition: { duration: 0.38, ease: EASE },
};

/* El HTML de cada paso se fija al montarse: public/js lo actualiza en su lugar (archivo subido, errores),
   y si React lo volviera a poner se borraría lo que la persona ya escribió. Cada paso nuevo se monta con otra clave. */
function Legacy({ html, after }) {
  const [frozen] = useState(html);
  useLayoutEffect(() => { after?.(); }, [frozen, after]);
  return <div className="auth-legacy" dangerouslySetInnerHTML={{ __html: frozen }} />;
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

function AuthArt({ rail }) {
  return (
    <div className="auth-art">
      <div className="auth-bg" aria-hidden="true"><GradientBackground /></div>
      <div className="atop"><img src="resources/icon-w.png" alt="" height="46" /><img src="resources/word-w.png" alt="NidU" height="30" /></div>
      <div className="amsg">
        <motion.h2 initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.6, ease: EASE }}>
          Encuentra tu <span>nido</span> cerca de la U.
        </motion.h2>
        <p>Arriendos cerca de tu universidad y a un precio que puedes pagar.</p>
        {rail ? <div className="auth-rail">{rail}</div> : (
        <ul>
          {FEATURES.map((f, i) => (
            <motion.li key={f} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: EASE, delay: 0.25 + i * 0.08 }}>
              <Icon name="i-check" animateOnView />{f}
            </motion.li>
          ))}
        </ul>)}
      </div>
    </div>
  );
}

const stepKey = () => (G.regRole === 'estudiante' ? `st-${G.sstep}-${G.authUni || ''}` : G.agentPay ? 'pay' : `ag-${G.agentTab}`);

const REG_STEPS = ['Tus datos', 'Contraseña', 'Identidad', 'Plan y términos', 'Pago'];

/* Valida solo los campos de la etapa visible, con las mismas reglas que el envío final (submitReg). */
function validStep(n) {
  const val = (id) => document.getElementById(id)?.value.trim() || '';
  if (n === 0) {
    return [G.vfld('#rgName', val('rgName').length > 1), G.vfld('#rgMail', /^\S+@\S+\.\S+$/.test(val('rgMail'))),
      G.vfld('#rgPhone', /^\d{10}$/.test(val('rgPhone')))].every(Boolean);
  }
  if (n === 1) return G.vfld('#rgPass', G.pwValid(document.getElementById('rgPass')?.value || ''));
  if (n === 2) {
    const ok = !!G.S.upl.ced;
    document.getElementById('uplced')?.classList.toggle('bad', !ok);
    const err = document.getElementById('cedErr');
    if (err) err.style.display = ok ? 'none' : 'block';
    return ok;
  }
  return true;
}

function AgentRegister({ step, setStep }) {
  const form = useRef(null);
  const [html] = useState(() => G.agentRegBody());
  useLayoutEffect(() => {
    form.current?.querySelectorAll('[data-regstep]').forEach((fs) => {
      const on = +fs.dataset.regstep === step;
      fs.hidden = !on;
      fs.classList.toggle('regstep-in', on);
    });
  }, [step, html]);
  const go = (n) => {
    setStep(n);
    requestAnimationFrame(() => form.current?.querySelector(`[data-regstep="${n}"] input:not([type=hidden]):not([type=file])`)?.focus({ preventScroll: true }));
  };
  const next = () => {
    if (!validStep(step)) { G.toast('Revisa los campos marcados'); return; }
    go(step + 1);
  };
  /* Enter en una etapa intermedia avanza en vez de enviar todo el formulario */
  const onSubmit = (e) => { if (step < 3) { e.preventDefault(); e.stopPropagation(); next(); } };
  return (
    <motion.form ref={form} className="box regform" data-form="reg" noValidate onSubmit={onSubmit} {...stepAnim}>
      <RoleSeg />
      <Seg id="agent-pill" value="register" act="agentTab" attr="t" items={[['login', 'Iniciar sesión'], ['register', 'Crear cuenta']]} />
      <StepProgress className="stepprog-inline" steps={REG_STEPS} current={step} />
      <Legacy html={html} />
      {step < 3 && (
        <div className="regnav">
          {step > 0 ? <button type="button" className="btn ghost" onClick={() => go(step - 1)}><Icon name="i-back" cls="sm" />Atrás</button> : <span />}
          <button type="button" className="btn pri" onClick={next}>Siguiente<Icon name="i-chev" cls="sm" /></button>
        </div>
      )}
      {step === 3 && <div className="regnav"><button type="button" className="btn ghost" onClick={() => go(2)}><Icon name="i-back" cls="sm" />Atrás</button></div>}
    </motion.form>
  );
}

function Body({ mode, regStep, setRegStep }) {
  if (G.regRole === 'estudiante') {
    const st = G.sstep;
    return (
      <motion.div className="box" {...stepAnim}>
        {st === 'pick' ? <><RoleSeg /><UniPick /></> : <Legacy html={G.studentAuth(mode)} after={G.bindStudentAuth} />}
      </motion.div>
    );
  }
  if (G.agentPay) {
    return (
      <motion.form className="box" data-form="pay" noValidate {...stepAnim}>
        <StepProgress className="stepprog-inline" steps={REG_STEPS} current={4} />
        <Legacy html={G.paymentBody()} />
      </motion.form>
    );
  }
  const tab = G.agentTab;
  if (tab !== 'login') return <AgentRegister step={regStep} setStep={setRegStep} />;
  return (
    <motion.form className="box" data-form={tab === 'login' ? 'login' : 'reg'} noValidate {...stepAnim}>
      <RoleSeg />
      <Seg id="agent-pill" value={tab} act="agentTab" attr="t" items={[['login', 'Iniciar sesión'], ['register', 'Crear cuenta']]} />
      <Legacy html={tab === 'login' ? G.agentLoginBody() : G.agentRegBody()} />
    </motion.form>
  );
}

export default function Auth({ mode }) {
  useTick();
  const [regStep, setRegStep] = useState(0);
  const wasPay = useRef(G.agentPay);
  /* "Volver a mis datos" desde el pago regresa a la última etapa */
  useEffect(() => { if (wasPay.current && !G.agentPay) setRegStep(3); wasPay.current = G.agentPay; });
  if (authView.mode !== mode) return null;
  const agentReg = G.regRole === 'agente' && (G.agentPay || G.agentTab !== 'login');
  const rail = agentReg ? <StepRail tone="dark" steps={REG_STEPS} current={G.agentPay ? 4 : regStep} onSelect={G.agentPay ? undefined : setRegStep} /> : null;
  return (<>
    <AuthArt rail={rail} />
    <div className="auth-form">
      <div className="head">
        <a className="brand" href="#inicio"><img className="i" src="resources/icon.png" alt="" height="34" /><img className="w" src="resources/word.png" alt="NidU" height="22" /></a>
        <button type="button" className="btn ghost sm" data-act="go" data-v="inicio"><Icon name="i-back" cls="sm" />Volver</button>
      </div>
      <AnimatePresence mode="wait" initial={false}><Body key={stepKey()} mode={mode} regStep={regStep} setRegStep={setRegStep} /></AnimatePresence>
      <footer className="fl">
        <nav aria-label="Enlaces del pie">
          <a href="#inicio">Inicio</a><a href="#privacidad">Privacidad</a><a href="#terminos">Términos</a>
          <button type="button" className="linkbtn" data-act="cPrefs">Cookies</button>
        </nav>
        <span>© 2026 NidU · Proyecto estudiantil</span>
      </footer>
    </div>
  </>);
}
