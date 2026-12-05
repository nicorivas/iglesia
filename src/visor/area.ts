// El lugar libre de la ventana, donde se ve la escena: entre la barra de arriba (las secciones), la lista de la
// izquierda (si se ve) y la barra de abajo (los controles de cada sección). El lienzo cubre la ventana entera; la
// cámara corre su centro al de este lugar (main.ts, medir), y el cuadro del video se arma adentro (video.ts).
const alto = (id: string) => document.getElementById(id)?.offsetHeight ?? 0;
const ancho = (id: string) => { const e = document.getElementById(id); return e && !e.hidden && getComputedStyle(e).display !== 'none' ? e.offsetWidth : 0; };
export function areaLibre() {
  const x = ancho('lista'), y = alto('nav'), w = Math.max(1, window.innerWidth - x), h = Math.max(1, window.innerHeight - y - alto('barra'));
  return { x, y, w, h };
}
