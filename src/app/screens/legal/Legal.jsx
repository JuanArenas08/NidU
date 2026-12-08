/* Páginas de Quiénes somos, Privacidad, Términos y Créditos (etapa 4). El texto sigue viniendo de
   LEGAL_PAGES (public/js) para tener una sola fuente; React arma la página: pestañas con indicador,
   índice lateral con el punto que rebota de Rare UI (sigue la lectura) y secciones plegables con el Accordion
   de coss ui (v21): cada apartado se abre al tocar su título, para no mostrar todo el texto de golpe. */
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';
import BounceSidebar from './BounceSidebar.jsx';
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from '../../kit/coss/Accordion.jsx';
import '../../kit/kit.css';
import './legal.css';

const TABS = [['nosotros', 'Quiénes somos'], ['privacidad', 'Privacidad'], ['terminos', 'Términos'], ['creditos', 'Créditos y licencias']];
const LINE = 140;

/* Sección activa: la última cuyo título pasó la línea de lectura; al final de la página, la última. */
function useActive(kind, ids) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    setCur(0);
    let raf = 0;
    const read = () => {
      raf = 0;
      const els = ids.map((id) => document.getElementById(`${kind}-${id}`));
      const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      let k = 0;
      els.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= LINE) k = i; });
      setCur(end ? ids.length - 1 : k);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    read();
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [kind, ids.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  return cur;
}

function jump(kind, id) {
  const t = document.getElementById(`${kind}-${id}`);
  if (!t) return;
  t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  t.querySelector('button')?.focus({ preventScroll: true });
}

export default function Legal({ kind }) {
  const P = G.LEGAL_PAGES[kind];
  const ids = P.secs.map(([id]) => id);
  const cur = useActive(kind, ids);
  const [open, setOpen] = useState([ids[0]]);
  useEffect(() => { setOpen([ids[0]]); document.title = `${P.title} · NidU`; }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Ir a un apartado desde el índice: se abre y se desplaza hasta él. */
  const goTo = (id) => { setOpen((o) => (o.includes(id) ? o : [...o, id])); requestAnimationFrame(() => jump(kind, id)); };
  const all = open.length === ids.length;

  return (
    <>
      <header className="legal-top">
        <a className="brand" href="#inicio" aria-label="NidU, ir al inicio">
          <img className="i" src="resources/icon.png" alt="" style={{ height: 30 }} />
          <img className="w" src="resources/word.png" alt="NidU" style={{ height: 20 }} />
        </a>
        <div className="sp" />
        <button type="button" className="btn ghost sm" data-act="legalBack"><Icon name="i-back" cls="sm" />Volver</button>
        <button type="button" className="iconbtn themebtn" data-act="theme" aria-label="Cambiar tema claro u oscuro" title="Cambiar tema">
          <Icon name="i-sun" cls="sun" /><Icon name="i-moon" cls="moon" />
        </button>
      </header>
      <div className="lg-lay">
        <article className="legal-doc">
            <nav className="legal-tabs lg-tabs" aria-label="Quiénes somos y documentos legales">
              {TABS.map(([k, n]) => (
                <a key={k} href={`#${k}`} className={k === kind ? 'on' : ''} aria-current={k === kind ? 'page' : undefined}>
                  {k === kind && <i className="lg-pill" aria-hidden="true" />}
                  <span>{n}</span>
                </a>
              ))}
            </nav>
          <motion.div key={kind} initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }} transition={{ duration: 0.4, ease: EASE }}>
            <h1>{P.title}</h1>
            {kind !== 'nosotros' && <p className="legal-meta">Última actualización: {G.LEGAL_UPDATED}</p>}
            <p className="legal-lead" dangerouslySetInnerHTML={{ __html: P.lead }} />
            {kind === 'nosotros' && <div className="about-art" data-island="teamart" />}
            <div className="lg-acc-tools">
              <span>{ids.length} apartados</span>
              <button type="button" className="linkbtn" onClick={() => setOpen(all ? [] : ids)} aria-expanded={all}>{all ? 'Cerrar todos' : 'Abrir todos'}</button>
            </div>
            <Accordion className="lg-acc" multiple hiddenUntilFound value={open} onValueChange={(v) => setOpen(v)}>
              {P.secs.map(([id, t, h], i) => (
                <AccordionItem key={id} value={id} className="legal-sec" id={`${kind}-${id}`}>
                  <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -6% 0px' }}
                    transition={{ duration: 0.4, ease: EASE, delay: i < 3 ? 0.06 * i : 0 }}>
                    <AccordionTrigger className="lg-acc-t"><span id={`${kind}-${id}-h`}>{t}</span></AccordionTrigger>
                    <AccordionPanel className="lg-acc-b"><div dangerouslySetInnerHTML={{ __html: h }} /></AccordionPanel>
                  </motion.div>
                </AccordionItem>
              ))}
            </Accordion>
            <div className="legal-contact">
              <Icon name="i-mail" />
              <div><b>Contacto del negocio</b><div>{G.CONTACT_MAIL}</div><small>NidU es un proyecto estudiantil. Respondemos cuando el equipo puede; no es un servicio de atención continua.</small></div>
            </div>
          </motion.div>
        </article>
        <aside className="lg-side">
          <BounceSidebar key={kind} items={P.secs.map(([, t]) => t)} value={cur} title="En esta página"
            onChange={(i) => goTo(ids[i])} className="lg-rail" />
        </aside>
      </div>
      <footer className="legal-foot">
        <a href="#inicio">Inicio</a><a href="#nosotros">Quiénes somos</a><a href="#privacidad">Privacidad</a><a href="#terminos">Términos</a><a href="#creditos">Créditos</a>
        <button type="button" className="linkbtn" data-act="cPrefs">Cookies y preferencias</button>
      </footer>
    </>
  );
}
