// El aparejo toledano en la geometría: el ladrillo que arma los cajones de mampostería (Nico, 2-dic: «las rayas
// horizontales se ven un poco planas… ¿es posible agregarles algo de contraste por volumen? ¿un ridge?»). Antes cada
// verdugada era una tira de 2 o 3 cm, que de lejos no tenía canto. Ahora:
//
// - la verdugada: hiladas de ladrillo que salen 6 cm del muro, cada una con su junta de cal metida (ahí se ve el muro);
//   así cada raya tiene arriba un canto que da la luz, abajo su sombra, y el contorno de tinta la dibuja;
// - el machón: las hiladas, de a dos ladrillos, alternando angostas y anchas (el dentellado que traba con la piedra).
//
// Lo usan las casas (casas/armar.ts) y la cerca (muralla.ts). En un marco (marco.ts): v es la cara del muro y `hacia`,
// el lado de afuera (+1 si es +v).
import type { Pieza } from '../../motor/geometria';
import type { Marco } from './marco';

export const HILADA = 0.068, JUNTA = 0.018;
export const altoVerdugada = (hiladas = 2) => hiladas * HILADA + (hiladas - 1) * JUNTA;

// una verdugada de u0 a u1, con su hilada de abajo en y
export function verdugada(m: Marco, u0: number, u1: number, y: number, v: number, hacia: 1 | -1, o: Pieza, hiladas = 2, sale = 0.06) {
  for (let k = 0; k < hiladas; k++) {
    const y0 = y + k * (HILADA + JUNTA), s = sale - (k % 2) * 0.01;          // una hilada un poco más adentro que la otra
    m.caja(u0, u1, y0, y0 + HILADA, hacia > 0 ? v - 0.01 : v - s, hacia > 0 ? v + s : v + 0.01, o);
  }
}
// un machón centrado en u, de y0 a y1: hiladas dobles, angostas y anchas una sí y otra no
export function machon(m: Marco, u: number, y0: number, y1: number, v: number, hacia: 1 | -1, o: Pieza, ancho = 0.34, sale = 0.045) {
  const paso = 2 * HILADA + JUNTA;
  for (let k = 0, y = y0; y < y1 - 0.04; k++, y += paso) {
    const a = (k % 2 ? ancho + 0.18 : ancho) / 2, yb = Math.min(y + 2 * HILADA, y1);
    m.caja(u - a, u + a, y, yb, hacia > 0 ? v - 0.01 : v - sale, hacia > 0 ? v + sale : v + 0.01, o);
  }
}
