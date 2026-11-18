# Iglesia en obra

Pieza propia de Nico para su sitio (y quizás LinkedIn): una animación de cómo se construía una
iglesia en el siglo XV. Repositorio propio, ignorado por Life (privado: github.com/nicorivas/iglesia).
Lee el `README.md` antes de tocar nada: ahí están la estructura, cómo correrla, cómo publicarla y
cómo comprobar cambios.

- **Estilo de Nico para esta pieza:** colores planos, nada borroso ni sucio; el detalle sale de la
  luz, la sombra y la geometría; un contorno del color de cada cosa, no negro; algo de dibujo
  animado. Le gusta ver el proceso de la obra, no solo el resultado (por eso los detalles).
- **Antes de dar por bueno un cambio que no debía alterar lo visible**, compara capturas de antes y
  después (`scripts/capturar.sh` y `scripts/comparar.py`). Para cambios visibles, mira las capturas.
- **Publicar** tiene dos destinos: el Artifact del README (`npm run build` y subir `dist/iglesia.html`;
  abierto a quien tenga el enlace) y el sitio (`npm run sitio` y el `npm run deploy` del sitio). Los
  dos los ve otra gente al tiro; el sitio, solo con el OK de Nico.
- **Commits:** solo cuando Nico lo pida, con mensajes en español que digan qué cambió.
- **Los textos se contrastaron con fuentes el 18-nov-2026** (`FUENTES` en `src/textos.ts`, con lo que quedó sin respaldo).
  **Por ahora la exactitud histórica no manda** (Nico, 18-nov): se revisará cuando haya más de una iglesia. Lo nuevo no
  espera una investigación; lo ya contrastado se mantiene, y lo que se agregue sin fuente no se presenta como verificado.
