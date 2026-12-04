// Lo que hace falta para repartir una manzana torcida (barrios.ts): si un punto está adentro de un polígono, a qué
// distancia del borde, hasta dónde llega un rayo, si dos rectángulos se pisan y el suelo de un polígono con agujeros.
// Los polígonos son listas de [x, z]; los rectángulos, sus cuatro esquinas en orden.
import * as THREE from 'three';
import { V3 } from '../../motor/util';
import { S } from '../../obra/escena';
import type { Pieza } from '../../motor/geometria';

export type P2 = [number, number];

export function adentro(P: P2[], x: number, z: number) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, zi] = P[i], [xj, zj] = P[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
// la distancia al borde: positiva adentro, negativa afuera
export function alBorde(P: P2[], x: number, z: number) {
  let d = Infinity;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez;
    const t = L2 > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / L2)) : 0;
    d = Math.min(d, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t));
  }
  return adentro(P, x, z) ? d : -d;
}
// desde (x, z), hacia (dx, dz) (unitario): la distancia al primer lado del polígono
export function rayo(P: P2[], x: number, z: number, dx: number, dz: number) {
  let t = Infinity;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ez = b[1] - a[1];
    const den = dx * ez - dz * ex;
    if (Math.abs(den) < 1e-9) continue;
    const s = ((a[0] - x) * ez - (a[1] - z) * ex) / den, u = ((a[0] - x) * dz - (a[1] - z) * dx) / den;
    if (s > 1e-6 && u >= 0 && u <= 1) t = Math.min(t, s);
  }
  return t;
}
// un rectángulo: desde el medio de su lado de adelante (m), u a lo largo, f hacia adelante; w de ancho y d de fondo hacia
// atrás (-f)
export function rect(mx: number, mz: number, ux: number, uz: number, fx: number, fz: number, w: number, d: number): P2[] {
  const hw = w / 2;
  return [[mx - ux * hw, mz - uz * hw], [mx + ux * hw, mz + uz * hw], [mx + ux * hw - fx * d, mz + uz * hw - fz * d], [mx - ux * hw - fx * d, mz - uz * hw - fz * d]];
}
// ¿se pisan dos polígonos convexos? (ejes separadores, con un margen: los que solo se tocan no se pisan)
export function sePisan(A: P2[], B: P2[], margen = 0.06) {
  for (const Q of [A, B]) for (let i = 0; i < Q.length; i++) {
    const a = Q[i], b = Q[(i + 1) % Q.length], nx = -(b[1] - a[1]), nz = b[0] - a[0], L = Math.hypot(nx, nz);
    if (L < 1e-9) continue;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of A) { const v = (p[0] * nx + p[1] * nz) / L; a0 = Math.min(a0, v); a1 = Math.max(a1, v); }
    for (const p of B) { const v = (p[0] * nx + p[1] * nz) / L; b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
    if (a1 <= b0 + margen || b1 <= a0 + margen) return false;
  }
  return true;
}
// el área (positiva si va en sentido antihorario en (x, z))
export function area(P: P2[]) {
  let s = 0;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; }
  return s / 2;
}
// el suelo de un polígono (con agujeros, si los hay), plano, a la altura y
export function suelo(P: P2[], y: number, o: Pieza, agujeros: P2[][] = []) {
  const v = (p: P2) => new THREE.Vector2(p[0], p[1]);
  const tris = THREE.ShapeUtils.triangulateShape(P.map(v), agujeros.map((h) => h.map(v)));
  const todos = [...P, ...agujeros.flat()];
  for (const [a, b, c] of tris) {
    const A = todos[a], B = todos[b], C = todos[c];
    // de cara arriba: (B - A) × (C - A) con y hacia arriba
    const cruz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    const pa = new V3(A[0], y, A[1]), pb = new V3(B[0], y, B[1]), pc = new V3(C[0], y, C[1]);
    if (cruz < 0) S.tri(pa, pb, pc, o); else S.tri(pa, pc, pb, o);
  }
}
