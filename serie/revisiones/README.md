# Revisiones

Las rondas en que Nico miró algo de la serie y dijo qué cambiar, con lo que se hizo y cómo quedó (antes y después).
Cada ronda es una carpeta con su página (`index.html`, una página entera, con sus imágenes adentro) y, si trae video,
el `.mp4` al lado, que no va a git (pesa; se rehace desde `serie/salida/`). La lista, la más nueva primero, está en
`indice.json` (`id`, `fecha`, `titulo`, `resumen`).

El visor las muestra en «Revisiones» (`src/visor/revisiones.ts`), solo en el Artifact privado: `npm run visor-web` las
copia al lado del visor, y la página del sitio no las trae, porque son conversaciones de trabajo.

Para sumar una ronda: su carpeta con la página, y una línea arriba en `indice.json`. Lo que se dijo va con las palabras
de Nico entre comillas; lo que se hizo, en una o dos frases; las imágenes, del render de verdad.

## Conexiones

- [El visor](../../README.md) — la sección «Revisiones» las muestra.
- [La versión final](../version-final.md) — el registro de cada cambio, con su fecha.
