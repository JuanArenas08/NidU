import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// La app (public/js) son scripts clásicos que se copian tal cual; Vite solo empaqueta la portada en React.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { target: 'es2020', cssCodeSplit: false },
});
