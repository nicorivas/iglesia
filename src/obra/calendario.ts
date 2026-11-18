// ---------- calendario de la obra (segundos de animación) ----------
// Muros: suben de la cabecera (este, x alto) hacia los pies (oeste), hilada a hilada.
import { clamp, rnd } from '../motor/util';

export const ew = (x) => clamp((16 - x) / 38);
export const tWall = (x, z, y) => 22 + 21 * (0.6 * Math.min(1, y / 18) + 0.4 * ew(x));
export const tTower = (x, z, y) => (y < 9 ? tWall(x, z, y) : 86.5 + 8.5 * (y - 9) / 24);
export const glassT = (x) => 87.6 + 7 * ew(x) + rnd() * 0.6;
export const PAINT_T = 98.4;

// bóvedas: cada tramo de la nave y de las naves laterales empieza a esta hora
export const NAVE_T = (j) => 71.5 + 2.4 * j, AISLE_T = (j) => 72.6 + 2.2 * j;

// etapas: desde y hasta qué segundo de la animación, y qué años cubren (los textos, en textos.ts)
export const ETAPAS_T = [
  [0, 10, 1440, 1440],
  [10, 22, 1441, 1444],
  [22, 46, 1445, 1462],
  [46, 56, 1462, 1466],
  [56, 70, 1466, 1471],
  [70, 86, 1471, 1482],
  [86, 104, 1482, 1497],
];
export const TOTAL = 104;
// la vista en corte se enciende sola mientras se hacen las bóvedas
export const VISTA_CORTE = [69.6, 86.4];
