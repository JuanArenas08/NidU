/* Punto de entrada de la portada (React). Se carga después de los scripts de public/js. */
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import './landing.css';
import Landing from './Landing.jsx';
import { startSmoothScroll } from './smoothScroll.js';

const root = document.getElementById('landingRoot');
if (root) createRoot(root).render(<Landing />);
startSmoothScroll();

/* La animación del logo es solo de la carga: se quita la clase para que no se repita al volver al inicio. */
setTimeout(() => document.documentElement.classList.remove('logo-intro'), 2600);
