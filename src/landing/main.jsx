/* Punto de entrada de la portada (React). Se carga después de los scripts de public/js. */
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import './landing.css';
import Landing from './Landing.jsx';
import { startSmoothScroll } from './smoothScroll.js';

const root = document.getElementById('landingRoot');
if (root) createRoot(root).render(<Landing />);
startSmoothScroll();
