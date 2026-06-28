import { defineConfig } from 'vite';

// base relative -> le build fonctionne en static hosting (Netlify drag&drop,
// GitHub Pages, double-clic sur dist/index.html, etc.)
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
  },
});
