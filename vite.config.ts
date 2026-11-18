import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Un solo HTML con todo adentro: es lo que se publica (Artifact y sitio).
export default defineConfig({
  plugins: [viteSingleFile()],
  server: { port: 5290 },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
});
