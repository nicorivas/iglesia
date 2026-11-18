// Lo que la gente de los detalles hace una y otra vez: aparecer y retirarse, martillar, recibir algo en alto,
// esperar, caminar por un recorrido. Cada acción deja a la persona en su postura para ese instante y no guarda
// nada: se puede pedir cualquier momento, hacia adelante o hacia atrás.
import type * as THREE from 'three';
import { clamp, easeOB, fc } from '../motor/util';
import { Pose, pose } from './persona';

type G = THREE.Object3D;

// escala de alguien que llega en t0 (con un saltito) y se retira en t1; nunca cero, para no romper la sombra
export const aparece = (tau: number, t0: number, t1: number) => {
  const i = clamp((tau - t0) / 0.35), o = clamp((tau - (t1 - 0.3)) / 0.3);
  return Math.max(0.001, (i <= 0 ? 0 : easeOB(i)) * (1 - o));
};
// martilla con la derecha; a es el reloj de la animación y fase desfasa a cada uno para que no vayan al unísono
export const martilla = (g: G, a: number, fase: number, lean = 0.2) => pose(g, { lean, ar: -(0.5 + 1.1 * Math.abs(Math.sin(a * 4.2 + fase))), al: -0.6 });
// sostiene o recibe algo en alto, con las dos manos
export const recibe = (g: G, lean = -0.1, alto = -2.5) => pose(g, { lean, ar: alto, al: alto, er: -0.3, el: -0.3 });
// espera de pie, con los brazos sueltos
export const espera = (g: G, lean = -0.05, brazos = -0.15) => pose(g, { lean, ar: brazos, al: brazos });
// la postura de caminar, al ritmo k
export const andando = (tau: number, k = 7): Pose => { const w = Math.sin(tau * k); return { walk: tau * k, ar: w * 0.45, al: -w * 0.45 }; };
// dónde va y hacia dónde mira quien recorre una lista de puntos, a la fracción f del camino
export function recorrido(pts: THREE.Vector3[], f: number) {
  let L = 0; for (let i = 1; i < pts.length; i++) L += pts[i].distanceTo(pts[i - 1]);
  let d = f * L, i = 1; while (i < pts.length - 1 && d > pts[i].distanceTo(pts[i - 1])) { d -= pts[i].distanceTo(pts[i - 1]); i++; }
  const A = pts[i - 1], B = pts[i];
  return { p: A.clone().lerp(B, clamp(d / Math.max(1e-6, A.distanceTo(B)))), ry: fc(A, B) };
}
