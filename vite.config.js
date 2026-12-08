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
    handler: (html) => html.replace(/((?:js\/(?:data|ui|app|enhance)\.js)|(?:css\/styles\.css)|(?:boot\/(?:skeleton\.(?:js|css)|theme\.js))|(?:config\.js))(?=")/g, `$1?v=${version}`),
  },
});

// La app (public/js) son scripts clásicos que se copian tal cual; Vite solo empaqueta la portada en React.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), bustLegacy()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    sourcemap: false, /* producción sin mapas de código: no se expone el código fuente original */
    rolldownOptions: {
      output: {
        /* Librerías en archivos aparte: cambian poco, así el navegador las reutiliza entre versiones de NidU. */
        advancedChunks: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/ },
            { name: 'ui-libs', test: /node_modules[\\/](@base-ui|@animate-ui|@floating-ui|gsap|lenis|flubber)/ },
          ],
        },
      },
    },
  },
});
