import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative URLs so the build works at a domain root or under /3dinteractive/ on GitHub Pages.
  base: './',
  build: {
    // three.js is one large chunk, loaded only when a 3D view is first needed.
    chunkSizeWarningLimit: 1000,
    target: 'es2022',
    assetsInlineLimit: 0,
  },
  server: {
    host: '0.0.0.0',
  },
});
