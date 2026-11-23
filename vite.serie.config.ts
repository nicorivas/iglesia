import { defineConfig } from 'vite';

// La página que dibuja los cuadros del video (serie.html). No se publica: la sirve scripts/video.mjs en local.
export default defineConfig({
  build: {
    target: 'es2022', outDir: 'dist-serie', emptyOutDir: true, chunkSizeWarningLimit: 4000,
    rollupOptions: { input: 'serie.html' },
  },
});
