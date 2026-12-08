import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/* Los scripts clásicos de public/ no llevan huella en el nombre: se les agrega ?v=versión para que el
   navegador (o GitHub Pages) no siga usando una copia vieja que no coincide con el código de React. */
const bustLegacy = () => ({
  name: 'nidu-bust-legacy',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html.replace(/((?:js\/(?:data|ui|app|enhance)\.js)|(?:css\/styles\.css)|(?:boot\/skeleton\.(?:js|css)))(?=")/g, `$1?v=${version}`),
  },
});

// La app (public/js) son scripts clásicos que se copian tal cual; Vite solo empaqueta la portada en React.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), bustLegacy()],
  build: { target: 'es2020', cssCodeSplit: false },
});
