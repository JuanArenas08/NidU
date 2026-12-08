/* Portada de NidU: secciones a lo ancho que alternan claro y oscuro (referencia: páginas de producto de Apple). */
import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import Hero from './sections/Hero.jsx';
import Universities from './sections/Universities.jsx';
import Benefits from './sections/Benefits.jsx';
import Commute from './sections/Commute.jsx';
import Agents from './sections/Agents.jsx';
import Closer from './sections/Closer.jsx';

const SECTION_HASHES = ['como', 'beneficios', 'agentes', 'cierre'];

export default function Landing() {
  // React monta después de app.js: dibuja ahora el mapa del hero (ui.js) y respeta un ancla inicial.
  useEffect(() => {
    const h = location.hash.replace('#', '');
    if (h === '' || h === 'inicio' || SECTION_HASHES.includes(h)) window.renderLanding?.();
    if (SECTION_HASHES.includes(h)) document.getElementById(h)?.scrollIntoView();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Hero />
      <Universities />
      <Benefits />
      <Commute />
      <Agents />
      <Closer />
    </MotionConfig>
  );
}
