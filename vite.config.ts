import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Un solo HTML con todo adentro: es lo que se publica (Artifact y sitio).
export default defineConfig({
  plugins: [viteSingleFile()],
  // (sin mirar lo que sale del video: los .mkv de serie/salida, de cientos de MB, tenían al servidor de desarrollo
  // gastando un 30% de CPU; Laptop, 4-dic)
  server: { port: 5290, watch: { ignored: ['**/serie/salida/**', '**/dist*/**', '**/.venv/**'] } },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
});
