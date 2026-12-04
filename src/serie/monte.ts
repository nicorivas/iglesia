// El monte (Nico, 4-dic, con una foto aérea de lomas: «la vegetación no parece tan realista»). Antes las lomas tenían una
// encina por cada cuadro de 15 m, a la suerte de una moneda: todas del mismo alto, de copa redonda sobre su tronco, del
// mismo verde, repartidas parejo, como un vivero. El monte de verdad (el encinar del piedemonte de la sierra, en julio)
// va en manchas: donde la mancha es cerrada, las copas se tocan y no se ven los troncos; en su orilla se abren, y queda la
// dehesa, de encinas sueltas con su tronco a la vista; entre una mancha y otra, el pasto agostado, con matas de jara, de
// retama y de cantueso, más en la orilla del monte. Cada árbol, de su tamaño (los hay jóvenes) y de su verde oscuro.
//
// `densidad` dice, en cada punto, cuánto monte hay (0: pasto limpio; 1: monte cerrado); el suelo, su altura y si se
// puede plantar. Lleva su propio azar.
import { Builder } from '../motor/geometria';
import { rngOf } from '../motor/util';
import { arbolEntero, encinaDeMonte, mata, plan } from './arboles';

export interface Suelo { alto: (x: number, z: number) => number; libre: (x: number, z: number) => boolean }
const PASO = 8, PASO_MATA = 5;
export function monte(b: Builder, caja: [number, number, number, number], densidad: (x: number, z: number) => number, suelo: Suelo, semilla: number) {
  const R = rngOf(semilla), [x0, z0, x1, z1] = caja;
  let arboles = 0, matas = 0;
  for (let x = x0; x < x1; x += PASO) for (let z = z0; z < z1; z += PASO) {
    const px = x + R() * PASO, pz = z + R() * PASO, d = densidad(px, pz), r = R(), t = R(), sem = Math.round(px * 13 + pz * 7);
    if (d <= 0.01 || r > d || !suelo.libre(px, pz)) continue;
    const y = suelo.alto(px, pz);
    // en lo cerrado, las encinas de monte, más grandes en el medio de la mancha; en la orilla, la dehesa: la encina suelta,
    // con su tronco y su copa alta (el plan de siempre, de lejos), y alguna joven
    if (d > 0.45 || t < 0.35) encinaDeMonte(b, px, pz, y, (4.5 + 3.5 * t) * (0.85 + 0.3 * d), sem);
    else arbolEntero(b, plan('encina', 5 + 4.5 * t, sem, true), px, pz, 'verano', {}, y - 0.2);
    arboles++;
  }
  // las matas: más en la orilla del monte (donde la densidad anda por un tercio), algunas sueltas en el pasto
  for (let x = x0; x < x1; x += PASO_MATA) for (let z = z0; z < z1; z += PASO_MATA) {
    const px = x + R() * PASO_MATA, pz = z + R() * PASO_MATA, d = densidad(px, pz), r = R(), t = R();
    const p = 0.03 * (d > 0.02 ? 1 : 0) + 0.4 * Math.exp(-(((d - 0.32) / 0.16) ** 2));
    if (r > p || !suelo.libre(px, pz)) continue;
    mata(b, px, pz, suelo.alto(px, pz), 0.7 + 1.0 * t, Math.round(px * 17 + pz * 5));
    matas++;
  }
  return { arboles, matas };
}
