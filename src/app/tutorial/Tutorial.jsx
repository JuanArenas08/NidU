/* Tutorial para agentes nuevos: cómo publicar el primer arriendo, en 5 pasos cortos.
   Aparece una sola vez al entrar al panel tras crear la cuenta (S.tutorialPending). Se puede saltar,
   pausar o mover con Anterior/Siguiente; el Step Player de Rare UI marca el avance. */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { G } from '../legacy.js';
import { EASE } from '../motion.js';
import Icon from '../icons/Icon.jsx';
import StepPlayer from './StepPlayer.jsx';
import './tutorial.css';

const STEPS = [
  { title: 'Abre «Publicar arriendo»', text: 'Desde tu panel, el botón azul abre el formulario para tu nuevo anuncio.', scene: 'button', label: 'Abrir publicar' },
  { title: 'Agrega fotos y datos', text: 'Sube fotos reales, el precio, el tipo de arriendo y los servicios incluidos.', scene: 'photos', label: 'Fotos y datos' },
  { title: 'Marca la ubicación', text: 'Toca el mapa: calculamos la zona, la distancia y la ruta en bus a cada universidad.', scene: 'map', label: 'Ubicación' },
  { title: 'Sube el documento del inmueble', text: 'El predio o el contrato nos permite revisar que el anuncio es tuyo.', scene: 'doc', label: 'Documento' },
  { title: 'Publica y responde', text: 'Los estudiantes te escriben y agendas visitas desde tu panel.', scene: 'chat', label: 'Publicar' },
];

const pop = (d = 0) => ({ initial: { opacity: 0, scale: 0.8, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { type: 'spring', stiffness: 380, damping: 22, delay: d } });

function Scene({ kind }) {
  if (kind === 'button') {
    return (
      <div className="tut-scene">
        <motion.div className="tut-btn" {...pop(0.1)} animate={{ opacity: 1, scale: [1, 1.04, 1], y: 0 }} transition={{ scale: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } }}>
          <Icon name="i-plus" cls="sm" />Publicar arriendo
        </motion.div>
        <motion.span className="tut-cursor" initial={{ x: 60, y: 50, opacity: 0 }} animate={{ x: 18, y: 14, opacity: 1 }} transition={{ duration: 0.9, ease: EASE, delay: 0.3 }} />
      </div>
    );
  }
  if (kind === 'photos') {
    return (
      <div className="tut-scene tut-grid">
        {['cuarto', 'bano', 'cocina'].map((k, i) => (
          <motion.div key={k} className="tut-photo" {...pop(0.1 + i * 0.12)} dangerouslySetInnerHTML={{ __html: G.room(k, 2) }} />
        ))}
        <motion.div className="tut-price" {...pop(0.5)}>$210<small>/mes</small></motion.div>
      </div>
    );
  }
  if (kind === 'map') {
    return (
      <div className="tut-scene tut-map">
        <span className="tut-road tut-road-a" /><span className="tut-road tut-road-b" />
        <motion.span className="tut-pin" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.25 }}>
          <Icon name="i-pin" cls="lg" />
        </motion.span>
        <motion.span className="tut-ring" initial={{ scale: 0.2, opacity: 0.8 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: 1.6, repeat: Infinity, delay: 0.6 }} />
        <motion.span className="tut-chip" {...pop(0.7)}>Prosperina · 1.2 km de ESPOL</motion.span>
      </div>
    );
  }
  if (kind === 'doc') {
    return (
      <div className="tut-scene">
        <motion.div className="tut-doc" {...pop(0.1)}>
          <span /><span /><span className="short" />
          <motion.span className="tut-docok" {...pop(0.6)}><Icon name="i-check" cls="sm" /></motion.span>
        </motion.div>
      </div>
    );
  }
  return (
    <div className="tut-scene tut-chat">
      <motion.p className="tut-bubble" {...pop(0.1)}>Hola, ¿sigue disponible?</motion.p>
      <motion.p className="tut-bubble me" {...pop(0.55)}>¡Sí! ¿Agendamos una visita?</motion.p>
    </div>
  );
}

export function TutorialOverlay({ onClose }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const primary = useRef(null);
  const last = i === STEPS.length - 1;
  const s = STEPS[i];

  useEffect(() => { const t = setTimeout(() => primary.current?.focus({ preventScroll: true }), 120); return () => clearTimeout(t); }, [i]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose('skip'); }
      if (e.key === 'ArrowRight' && !last) setI(i + 1);
      if (e.key === 'ArrowLeft' && i > 0) setI(i - 1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [i, last, onClose]);

  return (
    <motion.div className="tut-ov" role="dialog" aria-modal="true" aria-labelledby="tut-title"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <motion.div className="tut-card" initial={{ opacity: 0, y: 20, scale: 0.97, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, y: 10, filter: 'blur(6px)' }} transition={{ duration: 0.45, ease: EASE }}>
        <div className="tut-top">
          <span className="tut-kicker">Tu primer arriendo · {i + 1} de {STEPS.length}</span>
          <button type="button" className="tut-skip" onClick={() => onClose('skip')}>Saltar tutorial</button>
        </div>
        <StepPlayer steps={STEPS} value={i} onValueChange={setI} playing={playing} onPlayingChange={setPlaying}
          duration={5000} size={36} seekable className="tut-player" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={i} className="tut-body" initial={{ opacity: 0, x: 16, filter: 'blur(6px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, x: -16, filter: 'blur(6px)' }} transition={{ duration: 0.35, ease: EASE }}>
            <Scene kind={s.scene} />
            <h2 id="tut-title">{s.title}</h2>
            <p>{s.text}</p>
          </motion.div>
        </AnimatePresence>
        <div className="tut-foot">
          <button type="button" className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}><Icon name="i-back" cls="sm" />Anterior</button>
          {last
            ? <button ref={primary} type="button" className="btn pri" onClick={() => onClose('publish')}><Icon name="i-plus" cls="sm" />Publicar mi primer arriendo</button>
            : <button ref={primary} type="button" className="btn pri" onClick={() => setI(i + 1)}>Siguiente<Icon name="i-chev" cls="sm" /></button>}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* Muestra el tutorial al llegar al panel del agente con la marca de cuenta nueva. */
export default function TutorialHost() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const check = () => setOpen(location.hash === '#agente' && !!G.S.tutorialPending && G.S.user?.role === 'agente');
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);
  const close = (how) => {
    G.S.tutorialPending = false;
    G.store();
    setOpen(false);
    if (how === 'publish') setTimeout(() => { (window.go ? window.go('publicar') : (location.hash = 'publicar')); }, 250);
  };
  return <AnimatePresence>{open && <TutorialOverlay key="tut" onClose={close} />}</AnimatePresence>;
}
