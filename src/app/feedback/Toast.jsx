/* Avisos (toasts) basados en Toast de Rare UI (https://rareui.com/components/toast), adaptados a NidU:
   sin sonner ni figma-squircle (pila propia con motion y esquinas redondeadas con CSS), colores de la
   marca y textos en español. El ícono entra con resorte y su trazo se dibuja; «cargando» gira y luego
   cambia en el mismo lugar a éxito o error.
   Copyright (c) 2026 Swami Malode. Licencia MIT + Commons Clause License Condition v1.0 + Attribution:
   se usa dentro de NidU, no se revende ni redistribuye; se acredita con un enlace visible a
   https://rareui.com en Créditos y licencias. Este aviso no debe quitarse. */
import { useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import SwipeToast from '../kit/reactbits/SwipeToast.jsx';
import './toast.css';

const POP = { type: 'spring', stiffness: 520, damping: 30 };
const SETTLE = { type: 'spring', stiffness: 320, damping: 36 };
const DRAW = { duration: 0.3, delay: 0.1, ease: 'easeOut' };
const ARRIVAL = 0.22;
const INSTANT = { duration: 0 };
const LEAVE = { duration: 0.14, ease: 'easeIn' };
const BUMP = { duration: 0.4, delay: LEAVE.duration, ease: 'easeOut', times: [0, 0.4, 1] };
const MAX = 3;
const DURATION = { success: 3200, info: 3600, warning: 4200, error: 4600, default: 3200, loading: Infinity };

/* ---------- pila de avisos (fuera de React para que public/js pueda usarla) ---------- */
let items = [];
let seq = 0;
const subs = new Set();
const emit = () => { items = [...items]; subs.forEach((f) => f()); };
const timers = new Map();

function schedule(id, type, duration) {
  clearTimeout(timers.get(id));
  const ms = duration ?? DURATION[type];
  if (Number.isFinite(ms)) timers.set(id, setTimeout(() => dismiss(id), ms));
}
export function dismiss(id) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  items = items.filter((t) => t.id !== id);
  emit();
}
function show(type, title, { description, action, duration, id } = {}) {
  const existing = id != null && items.find((t) => t.id === id);
  if (existing) {
    Object.assign(existing, { type, title, description, action, v: existing.v + 1 });
    schedule(id, type, duration);
    emit();
    return id;
  }
  const nid = id ?? ++seq;
  items.push({ id: nid, type, title, description, action, v: 0 });
  if (items.length > MAX) items.slice(0, items.length - MAX).forEach((t) => { clearTimeout(timers.get(t.id)); });
  items = items.slice(-MAX);
  schedule(nid, type, duration);
  emit();
  return nid;
}
const variant = (type) => (title, opts) => show(type, title, opts);
export const toast = Object.assign(variant('default'), {
  success: variant('success'), error: variant('error'), warning: variant('warning'),
  info: variant('info'), loading: variant('loading'), dismiss,
});

/* ---------- piezas visuales (de Rare UI) ---------- */
function Glyph({ type, reduced, delay }) {
  const stroke = {
    initial: reduced ? false : { pathLength: 0 },
    animate: { pathLength: 1 },
    transition: reduced ? INSTANT : { ...DRAW, delay: DRAW.delay + delay },
  };
  if (type === 'loading') {
    return (
      <svg viewBox="0 0 24 24" className="tst-spin" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round">
        <circle cx="12" cy="12" r="8" strokeOpacity={0.25} /><path d="M12 4a8 8 0 0 1 8 8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      {type === 'success' && <motion.path d="M6 12.5l4 4 8-9" {...stroke} />}
      {type === 'error' && <><motion.path d="M7.5 7.5l9 9" {...stroke} /><motion.path d="M16.5 7.5l-9 9" {...stroke} /></>}
      {type === 'warning' && <><motion.path d="M12 6v7" {...stroke} /><circle cx="12" cy="18" r="1.6" fill="currentColor" stroke="none" /></>}
      {type === 'info' && <><circle cx="12" cy="6.25" r="1.6" fill="currentColor" stroke="none" /><motion.path d="M12 11v7" {...stroke} /></>}
    </svg>
  );
}

function ToastIcon({ type }) {
  const reduced = useReducedMotion() ?? false;
  const [arrivingType] = useState(type);
  const settled = type !== arrivingType;
  const delay = settled ? 0 : ARRIVAL;
  return (
    <motion.span aria-hidden className={`tst-ic tone-${type}`}
      initial={reduced ? false : { scale: 0.85, opacity: 0 }}
      animate={{ scale: settled ? [1, 1.08, 1] : 1, opacity: 1 }}
      transition={reduced ? INSTANT : settled ? { scale: BUMP } : { ...SETTLE, delay: ARRIVAL - 0.08 }}>
      <AnimatePresence initial={!reduced} mode="wait">
        <motion.span key={type} className="tst-glyph" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0, transition: reduced ? INSTANT : LEAVE }} transition={reduced ? INSTANT : { ...POP, delay }}>
          <Glyph type={type} reduced={reduced} delay={delay} />
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

function ToastCard({ t }) {
  return (
    <div className="tst-card" data-type={t.type}>
      {t.type !== 'default' && <ToastIcon type={t.type} />}
      <div className="tst-txt">
        <p className="tst-title">{t.title}</p>
        {t.description && <p className="tst-desc">{t.description}</p>}
      </div>
      {t.action && (
        <button type="button" className="tst-act" onClick={() => { t.action.onClick(); dismiss(t.id); }}>{t.action.label}</button>
      )}
      {t.type !== 'loading' && (
        <button type="button" className="tst-x" aria-label="Cerrar aviso" onClick={() => dismiss(t.id)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
        </button>
      )}
    </div>
  );
}

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

/* ---------- aviso con «Deshacer» (Swipe Toast de React Bits + ícono de Rare UI) ----------
   Un solo aviso a la vez, abajo. Se descarta deslizándolo hacia abajo, con la X o al terminar la barra. */
let undoItem = null;
const undoSubs = new Set();
const emitUndo = () => undoSubs.forEach((f) => f());
export function showUndo({ title, description, onUndo, duration = 8000 }) {
  undoItem = { title, description, onUndo, duration, key: ++seq };
  emitUndo();
}
const subscribeUndo = (f) => { undoSubs.add(f); return () => undoSubs.delete(f); };

function UndoHost() {
  const u = useSyncExternalStore(subscribeUndo, () => undoItem);
  if (!u) return null;
  return (
    <SwipeToast key={u.key} className="nidu-swipe" title={u.title} description={u.description}
      icon={<ToastIcon type="success" />} actionLabel="Deshacer" onAction={() => u.onUndo?.()}
      onClose={() => { if (undoItem?.key === u.key) { undoItem = null; emitUndo(); } }}
      duration={u.duration} background="var(--surface)" color="var(--head)" fuseColor="var(--blue)"
      width={400} radius={18} closeButton />
  );
}

export default function Toaster() {
  const list = useSyncExternalStore(subscribe, () => items);
  const reduced = useReducedMotion();
  return (
    <>
    <UndoHost />
    <section className="tst-stack" aria-label="Avisos">
      <ol role="status" aria-live="polite">
        <AnimatePresence initial={false}>
          {list.map((t) => (
            <motion.li key={t.id} layout={!reduced}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96, filter: 'blur(4px)', transition: { duration: 0.18 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
              <ToastCard t={t} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </section>
    </>
  );
}

/* ---------- puente con public/js: toast(m) y progressPop(...) ---------- */
const WARN = /^(Revisa|Falta|Sube|Elige|Ingresa|Marca|Debes|Firma con|Confirma que|Escribe|Inicia sesión para|El teléfono debe|Puedes comparar hasta|No puedes|Ya tienes|Ya estás|Tu universidad queda)/;
const ERR = /^(No encontramos|Esa solicitud ya no existe|Ese arriendo ya está ocupado|Ocurrió un error)/;
const OK = /(¡|Listo|guardad|Guardamos|enviad|Enviamos|agregad|actualizad|verificad|completad|cancelad|reactivad|iniciada|cerrada|Gracias|Descargamos|Bienvenid|Entraste|confirmad|Amigo|Sesión|rechazad|eliminad|quitado|reenviado|Te diste de baja)/i;
export const kindOf = (m) => (ERR.test(m) ? 'error' : WARN.test(m) ? 'warning' : OK.test(m) ? 'success' : 'info');

export function installToasts() {
  window.toast = (m, type) => show(type || kindOf(String(m)), String(m));
  window.progressPop = (title, steps = [], opts = {}) => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const N = steps.length || 1;
    const total = reduce ? 260 : Math.max(1100, N * 560);
    const id = show('loading', title, { description: steps[0] || 'Procesando…' });
    steps.slice(1).forEach((s, i) => setTimeout(() => show('loading', title, { id, description: s }), ((i + 1) * total) / N));
    setTimeout(() => {
      if (opts.fail) {
        show('error', opts.failTitle || 'Ocurrió un error', { id, description: opts.failText || 'No pudimos completar la acción. Inténtalo de nuevo.' });
        opts.onFail?.();
        return;
      }
      if (opts.undo) {
        /* Con opción de deshacer: el aviso de carga se cambia por el Swipe Toast con «Deshacer». */
        dismiss(id);
        showUndo({ title: opts.okText || 'Listo', description: opts.okText2, onUndo: opts.undo, duration: opts.undoMs });
        setTimeout(() => opts.onDone?.(), 120);
        return;
      }
      show('success', opts.okText || 'Listo', { id, description: opts.okText2 || 'Proceso completado con éxito.' });
      setTimeout(() => opts.onDone?.(), Math.min(opts.hold || 650, 650));
    }, total);
  };
  window.closePPop = () => {};
}
