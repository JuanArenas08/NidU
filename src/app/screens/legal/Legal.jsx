/* Páginas de Quiénes somos, Privacidad, Términos y Créditos (etapa 4). El texto sigue viniendo de
   LEGAL_PAGES (public/js) para tener una sola fuente; React arma la página: pestañas con indicador,
   índice lateral con el riel de Rare UI (sigue la lectura) y secciones que entran con desenfoque. */
import { useEffect, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { G } from '../../legacy.js';
import { EASE } from '../../motion.js';
import Icon from '../../icons/Icon.jsx';
import StepRail from '../../forms/StepRail.jsx';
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
  t.querySelector('h2')?.focus({ preventScroll: true });
}

export default function Legal({ kind }) {
  const P = G.LEGAL_PAGES[kind];
  const ids = P.secs.map(([id]) => id);
  const cur = useActive(kind, ids);
  useEffect(() => { document.title = `${P.title} · NidU`; }, [P.title]);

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
          <LayoutGroup id={`lg-${kind}`}>
            <nav className="legal-tabs lg-tabs" aria-label="Quiénes somos y documentos legales">
              {TABS.map(([k, n]) => (
                <a key={k} href={`#${k}`} className={k === kind ? 'on' : ''} aria-current={k === kind ? 'page' : undefined}>
                  {k === kind && <motion.span layoutId="lgPill" className="lg-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                  <span>{n}</span>
                </a>
              ))}
            </nav>
          </LayoutGroup>
          <motion.div key={kind} initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }} transition={{ duration: 0.4, ease: EASE }}>
            <h1>{P.title}</h1>
            {kind !== 'nosotros' && <p className="legal-meta">Última actualización: {G.LEGAL_UPDATED}</p>}
            <p className="legal-lead" dangerouslySetInnerHTML={{ __html: P.lead }} />
            {kind === 'nosotros' && <div className="about-art" data-island="teamart" />}
            <nav className="legal-toc lg-toc-inline" aria-label="Contenido de esta página">
              <b>En esta página</b>
              <ul>{P.secs.map(([id, t]) => <li key={id}><button type="button" className="linkbtn" onClick={() => jump(kind, id)}>{t}</button></li>)}</ul>
            </nav>
            {P.secs.map(([id, t, h], i) => (
              <motion.section key={id} className="legal-sec" id={`${kind}-${id}`} aria-labelledby={`${kind}-${id}-h`}
                initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.45, ease: EASE, delay: i < 2 ? 0.1 * i : 0 }}>
                <h2 id={`${kind}-${id}-h`} tabIndex={-1}>{t}</h2>
                <div dangerouslySetInnerHTML={{ __html: h }} />
              </motion.section>
            ))}
            <div className="legal-contact">
              <Icon name="i-mail" />
              <div><b>Contacto del negocio</b><div>{G.CONTACT_MAIL}</div><small>NidU es un proyecto estudiantil. Respondemos cuando el equipo puede; no es un servicio de atención continua.</small></div>
            </div>
          </motion.div>
        </article>
        <aside className="lg-side">
          <StepRail key={kind} steps={P.secs.map(([, t]) => t)} current={cur} free kicker={null} title="En esta página"
            onSelect={(i) => jump(kind, ids[i])} className="lg-rail" />
        </aside>
      </div>
      <footer className="legal-foot">
        <a href="#inicio">Inicio</a><a href="#nosotros">Quiénes somos</a><a href="#privacidad">Privacidad</a><a href="#terminos">Términos</a><a href="#creditos">Créditos</a>
        <button type="button" className="linkbtn" data-act="cPrefs">Cookies y preferencias</button>
      </footer>
    </>
  );
}
