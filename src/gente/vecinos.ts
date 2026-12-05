// Los vecinos del coro, uno por uno (sin nombre: la gente que llena la villa), con lo que cambia de uno a otro. Los
// muestran el muestrario de los personajes (objetos/personajes.ts) y «Piezas» del visor (catalogo/personas.ts).
import * as THREE from 'three';
import type { Aspecto } from './personaje';
import { CORO } from './personajes';

// el coro: los vecinos, uno por uno, para ver lo que cambia de uno a otro: hombres con gorro, sombrero de paja o
// caperuza; mujeres con toca (las casadas) o pañuelo, y la saya de otro tono; una moza y una niña sin tocado, con trenza;
// un viejo, una vieja, niños y una niña con la cabeza grande para su alto
const C = CORO, osc = (c: number, f = 0.72) => new THREE.Color(c).multiplyScalar(f).getHex();
const CASTANO = 0x5a3b26, NEGRO = 0x2e2622, RUBIO = 0x9a7040;
export const BLANCO = 0xd8d2c8;
export const VECINOS: [string, Aspecto][] = [
  ['un vecino', { altura: 1.68, tunica: C[0], calzas: 0x5a4a3a, pelo: { color: CASTANO, forma: 'corto' }, barba: 'corta', sombrero: 'gorro', colorSombrero: osc(C[0]) }],
  ['una vecina con toca', { altura: 1.57, mujer: true, larga: true, tunica: 0x8a6a8a, saya: osc(0x8a6a8a), sombrero: 'toca', colorSombrero: 0xf1ebdd, delantal: 0xe8e2d2 }],
  ['un viejo', { altura: 1.62, tunica: C[3], calzas: 0x5a4a3a, pelo: { color: BLANCO, forma: 'calvo' }, barba: 'larga', complexion: 0.95 }],
  ['un niño', { altura: 1.18, tunica: C[2], calzas: 0x6a5a40, pelo: { color: RUBIO, forma: 'corto' } }],
  ['una vecina con pañuelo', { altura: 1.58, mujer: true, larga: true, tunica: 0x7a8a6a, saya: 0x5a4a3a, pelo: { color: NEGRO, forma: 'recogido' }, sombrero: 'pañuelo', colorSombrero: 0xc9a66b }],
  ['una moza', { altura: 1.55, mujer: true, larga: true, tunica: 0xb0603e, saya: 0x7a4a3a, pelo: { color: CASTANO, forma: 'trenza' } }],
  ['un labrador', { altura: 1.7, tunica: C[1], calzas: 0x6a5a40, pelo: { color: NEGRO, forma: 'corto' }, sombrero: 'paja', colorSombrero: 0xd8c08a, delantal: 0x8a6440, complexion: 1.1 }],
  ['una niña', { altura: 1.1, mujer: true, larga: true, tunica: 0xa07a8a, pelo: { color: 0x7a5232, forma: 'trenza' } }],
  ['una vieja', { altura: 1.52, mujer: true, larga: true, tunica: 0x5a5048, sombrero: 'toca', colorSombrero: 0xd8cdb8, manto: 0x3e3a36, pelo: { color: BLANCO, forma: 'recogido' } }],
  ['un mozo de melena', { altura: 1.66, tunica: C[5], calzas: 0x4a3a30, pelo: { color: CASTANO, forma: 'largo' }, barba: 'corta' }],
  ['un niño chico', { altura: 0.98, tunica: 0x8a9aa0, calzas: 0x6a5a40, pelo: { color: CASTANO, forma: 'corto' } }],
  ['una moza con pañuelo', { altura: 1.6, mujer: true, larga: true, tunica: 0x6a7aa0, saya: 0x4a4a5a, pelo: { color: RUBIO, forma: 'recogido' }, sombrero: 'pañuelo', colorSombrero: 0xb8705a, delantal: 0xe8e2d2 }],
];
