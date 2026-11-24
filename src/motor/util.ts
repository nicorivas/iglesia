// Ayudas sin estado: vectores, interpolación y el azar con semilla.
import * as THREE from 'three';

export const V3 = THREE.Vector3;
export const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
export const W = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// El azar de la escena: una sola secuencia con semilla. El orden en que se construye todo importa: si algo
// cambia de lugar, cambian los colores y la posición de las flores, aunque nada se rompa.
let seed = 7;
export const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// el estado del azar compartido, para agregar piezas con color variado sin cambiar los colores de las que vienen después
// (la serie: src/serie/iglesia.ts); la web no lo usa
export const azar = { guardar: () => seed, devolver: (s: number) => { seed = s; } };
// Otra secuencia con su propia semilla, para que una parte no altere el azar del resto.
export const rngOf = (seed) => { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const easeOB = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
export const ease = (x) => x * x * (3 - 2 * x);
// tramo de 0 a 1 entre a y b, y su versión suavizada
export const seg = (x, a, b) => clamp((x - a) / (b - a));
export const sm = (x) => x * x * (3 - 2 * x);
// ángulo en planta para mirar de un punto a otro, y giro por el camino corto
export const fc = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
export const angLerp = (a, b, f) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f;
