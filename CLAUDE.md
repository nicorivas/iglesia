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
- **Publicar** es `npm run build` y subir `dist/iglesia.html` al Artifact del README. Está abierto a
  quien tenga el enlace: lo que se publica lo ve otra gente al tiro.
- **Commits:** solo cuando Nico lo pida, con mensajes en español que digan qué cambió.
- **Los textos se contrastaron con fuentes el 18-nov-2026** (`FUENTES` en `src/textos.ts`, con lo que quedó sin respaldo). Un dato nuevo entra con su fuente, o no entra.
