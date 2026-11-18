// ---------- bóvedas: cimbras, enjarje, nervios, clave, plementería y relleno de los riñones ----------
// Un mismo generador arma cada tramo para la obra (con sus tiempos) y para el detalle (con los suyos): misma
// geometría y mismo azar de color, así la bóveda del detalle calza exacta con la de la obra al volver.
import * as THREE from 'three';
import { BOXN, Builder, Mx, P, RIBG, beam } from '../motor/geometria';
import { V3, rngOf } from '../motor/util';
import { AISLE_T, NAVE_T, tWall } from './calendario';
import { cimbra } from './cimbra';
import { S } from './escena';
import { AC, APV, DETV } from './muros';
import { FILL_C, GOLD, PLEM, RIB, WOOD2 } from './paleta';


import { Kind, Cut } from '../motor/material';
export const jitR = (R, hex, j) => new THREE.Color(hex).offsetHSL((R() - 0.5) * j * 0.15, 0, (R() - 0.5) * j);
// nervio: el primer tramo es el enjarje (tres hiladas horizontales que vuelan del muro); el resto, dovelas con perfil
// tiempos de un tramo: cimbra [puesta, retiro], dovelas (h: medio nervio, i: dovela, k: hilada del enjarje), clave, plementería (por altura), fajón y relleno
export interface TiemposBoveda { enj?: (p: THREE.Vector3) => number; cim?: number[]; rib: (h: number, i: number, k?: number) => number; key?: number; web: (cy: number, x?: number, z?: number) => number; tra?: (i: number, N: number) => number; fill?: number }
// para quién se arma: semilla del color (o el azar ya en curso), corte, modo de aparición y si las dovelas bajan colgadas
export interface OpcionesBoveda { seed?: number; R?: () => number; cut?: number; mode?: number; hang?: boolean }
export function ribLine(B: Builder, pts: THREE.Vector3[], w: number, tAt: (i: number, k?: number, p?: THREE.Vector3) => number, X: OpcionesBoveda, R: () => number) {
  const mode = (X.mode || 0) + (X.hang ? 1 : 0);
  const a = pts[0], c = pts[1], d = new V3(c.x - a.x, 0, c.z - a.z), run = d.length(); d.normalize();
  const ry = Math.atan2(-d.z, d.x), hh = (c.y - a.y) / 3;
  for (let k = 0; k < 3; k++) {
    const m = a.clone().lerp(c, (k + 0.5) / 3);
    B.add(BOXN, Mx(m.x, a.y + hh * (k + 0.5), m.z, run / 3 + w * 1.4, hh, w * 1.25, ry), { _c: jitR(R, RIB, 0.03), kind: Kind.Sillar, t0: tAt(0, k, new V3(m.x, a.y + hh * k, m.z)), cut: X.cut, mode, pivot: new V3(m.x, a.y + hh * k, m.z) });
  }
  for (let i = 1; i < pts.length - 1; i++) beam(B, pts[i], pts[i + 1], w, w * 1.15, { _c: jitR(R, RIB, 0.03), kind: Kind.Dovela, geom: RIBG, t0: tAt(i), cut: X.cut, mode });
}
export function vaultGen(B: Builder, xa: number, xb: number, za: number, zb: number, ys: number, r: number, rw: number, T: TiemposBoveda, X: OpcionesBoveda = {}) {
  const R = X.R || rngOf(X.seed || 1), base = X.mode || 0;
  const xc = (xa + xb) / 2, zc = (za + zb) / 2, hx = (xb - xa) / 2, hz = (zb - za) / 2;
  const p = (u, v, dy = 0) => new V3(xc + u * hx, ys + r * Math.max(P(u), P(v)) + dy, zc + v * hz);
  // la clave se pone primero, sobre un puntal a su altura; los nervios llegan después hasta ella
  if (T.cim) beam(B, new V3(xc, 0.12, zc), new V3(xc, ys + r - rw * 0.65 - 0.02, zc), 0.28, 0.28, { color: WOOD2, kind: Kind.Madera, t0: T.cim[0], t1: T.cim[1], cut: X.cut });
  if (T.cim) for (const sg of [1, -1]) { const pts = []; for (let i = 0; i <= 12; i++) { const q = -1 + 2 * i / 12; pts.push(p(q, q * sg, -0.12)); } cimbra(B, pts, ys - 0.25, 0.12, 0.3, T.cim[0], T.cim[1], undefined, { cut: X.cut }); }
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b], h) => {
    const pts = []; for (let i = 0; i <= 6; i++) { const q = 1 - i / 6; pts.push(p(a * q, b * q, -0.05)); }
    // el enjarje (i = 0) se levanta con el muro, mucho antes que el resto de la bóveda
    ribLine(B, pts, rw, (i, k = 0, q?) => (i === 0 && T.enj && q ? T.enj(q) : T.rib(h, i, k)), X, R);
  });
  if (T.key !== undefined) B.add(new THREE.CylinderGeometry(rw * 1.5, rw * 1.5, rw * 1.3, 8), Mx(xc, ys + r, zc), { color: GOLD, t0: T.key, pivot: new V3(xc, ys + r - 0.3, zc), cut: X.cut, mode: base + (X.hang ? 1 : 0) });
  const G = 10;
  const web = (A, Bp, C) => { const cy = (A.y + Bp.y + C.y) / 3; B.tri(A, Bp, C, { _c: jitR(R, PLEM, 0.02), kind: Kind.Silleria, t0: T.web(cy, (A.x + Bp.x + C.x) / 3, (A.z + Bp.z + C.z) / 3), cut: X.cut, mode: base }); };
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const u0 = -1 + 2 * i / G, u1 = u0 + 2 / G, v0 = -1 + 2 * j / G, v1 = v0 + 2 / G;
    const a = p(u0, v0), b = p(u1, v0), c = p(u1, v1), d = p(u0, v1);
    if ((u0 + u1) * (v0 + v1) > 0) { web(a, b, c); web(a, c, d); } else { web(a, b, d); web(b, c, d); }
  }
  if (T.tra !== undefined) transverse(B, xa, za, zb, ys, r, rw * 1.1, T, X, R);
  if (T.fill !== undefined) haunchFill(B, xa, xb, za, zb, ys, r, T.fill, X, R);
  return R;
}
// arco fajón entre dos tramos
export function transverse(B: Builder, x: number, za: number, zb: number, ys: number, r: number, rw: number, T: TiemposBoveda, X: OpcionesBoveda, R: () => number) {
  const zc = (za + zb) / 2, hz = (zb - za) / 2, N = 12, pts = [];
  for (let i = 0; i <= N; i++) { const v = -1 + 2 * i / N; pts.push(new V3(x, ys + r * P(v) - 0.05, zc + v * hz)); }
  const mode = (X.mode || 0) + (X.hang ? 1 : 0);
  for (let i = 0; i < N; i++) beam(B, pts[i], pts[i + 1], rw, rw * 1.2, { _c: jitR(R, RIB, 0.03), kind: Kind.Dovela, geom: RIBG, t0: T.tra(i, N), cut: X.cut, mode, pivot: i < N / 2 ? pts[i] : pts[i + 1] });
  if (T.cim) cimbra(B, pts.map(q => q.clone().add(new V3(0, -0.08, 0))), ys - 0.25, 0.12, 0.3, T.cim[0], T.cim[1], undefined, { cut: X.cut });
}
// relleno de los riñones: cascote y argamasa hasta cerca de un tercio de la altura, sobre los arranques. Es una sola
// superficie: plana donde la bóveda queda más abajo, y escondida bajo la plementería donde la bóveda sube por encima.
export function haunchFill(B: Builder, xa: number, xb: number, za: number, zb: number, ys: number, r: number, t0: number, X: OpcionesBoveda, R: () => number) {
  const xc = (xa + xb) / 2, zc = (za + zb) / 2, hx = (xb - xa) / 2, hz = (zb - za) / 2, top = ys + 0.73 * r, G = 16;
  const W = (u, v) => ys + r * Math.max(P(u), P(v));
  const H = (u, v) => { const w = W(u, v); return new V3(xc + u * hx, w < top ? top : w - 0.06, zc + v * hz); };
  const c = jitR(R, FILL_C, 0.03);
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const u0 = -1 + 2 * i / G, u1 = u0 + 2 / G, v0 = -1 + 2 * j / G, v1 = v0 + 2 / G;
    if ([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].every(([u, v]) => W(u, v) >= top)) continue;   // todo bajo la plementería
    const a = H(u0, v0), b = H(u1, v0), cc = H(u1, v1), d = H(u0, v1);
    const pv = new V3((a.x + cc.x) / 2, ys, (a.z + cc.z) / 2);
    B.quad(a, b, cc, d, { _c: c, t0, cut: X.cut, mode: X.mode || 0, pivot: pv });
  }
}
// los tiempos de la obra: cimbra, nervios desde las esquinas, clave, plementería de abajo arriba, relleno
export const vaultTimes = (s: number, ys: number, r: number): TiemposBoveda => ({ enj: (p) => tWall(p.x, p.z, p.y) + 0.2, cim: [s, s + 4.6], rib: (h, i, k) => s + 0.3 + 0.18 * i + 0.04 * k, key: s + 0.15, web: (cy) => s + 1.9 + 1.5 * (cy - ys) / r,
  tra: (i, N) => s + 0.3 + 0.18 * Math.min(i, N - 1 - i), fill: s + 3.6 });
export function construirBovedas() {
for (let j = 0; j < 5; j++) {
  const xb = 15 - 6 * j, xa = xb - 6;
  vaultGen(S, xa, xb, -4.5, 4.5, 13, 4.5, 0.36, vaultTimes(NAVE_T(j), 13, 4.5), { seed: 100 + j, cut: j === DETV.j ? Cut.Reemplazada : 0 });
  for (const s of [1, -1]) {
    const za = Math.min(4.5 * s, 9.5 * s), zb = Math.max(4.5 * s, 9.5 * s);
    vaultGen(S, xa, xb, za, zb, 5.6, 2.8, 0.26, vaultTimes(AISLE_T(j), 5.6, 2.8), { seed: 200 + j * 2 + (s > 0 ? 0 : 1) });
    if (j === 0) transverse(S, 15, za, zb, 5.6, 2.8, 0.3, vaultTimes(AISLE_T(0), 5.6, 2.8), {}, rngOf(300 + s));
  }
}
transverse(S, 15, -4.5, 4.5, 13, 4.5, 0.4, vaultTimes(70.4, 13, 4.5), {}, rngOf(310));
{ // bóveda de la cabecera: nervios que convergen en una clave
  const s = 70.4, ys = 13, r = 4.5, R = rngOf(320), pt = (k, q, a = 0) => {
    const e = k < 4 ? APV[k].clone().lerp(APV[k + 1], a) : APV[4].clone();
    const p = AC.clone().lerp(e, q); p.y = ys + r * P(q); return p;
  };
  for (let k = 0; k <= 4; k++) {
    const pts = []; for (let i = 0; i <= 6; i++) pts.push(pt(k, 1 - i / 6).add(new V3(0, -0.05, 0)));
    ribLine(S, pts, 0.36, (i, kk = 0, q?) => (i === 0 && q ? tWall(q.x, q.z, q.y) + 0.2 : s + 0.3 + 0.18 * i + 0.04 * kk), {}, R);
    cimbra(S, pts.map(q => q.clone().add(new V3(0, -0.1, 0))), ys - 0.25, 0.12, 0.3, s, s + 4.6);
  }
  S.add(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 8), Mx(15, ys + r, 0), { color: GOLD, t0: s + 0.15, pivot: new V3(15, ys + r - 0.3, 0) });
  beam(S, new V3(15, 0.12, 0), new V3(15, ys + r - 0.27, 0), 0.28, 0.28, { color: WOOD2, kind: Kind.Madera, t0: s, t1: s + 4.6 });
  for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
    const a0 = i / 6, a1 = (i + 1) / 6, q0 = j / 6, q1 = (j + 1) / 6;
    for (const [A, Bp, C] of [[pt(k, q0, a0), pt(k, q0, a1), pt(k, q1, a1)], [pt(k, q0, a0), pt(k, q1, a1), pt(k, q1, a0)]]) {
      const cy = (A.y + Bp.y + C.y) / 3; S.tri(A, Bp, C, { _c: jitR(R, PLEM, 0.02), kind: Kind.Silleria, t0: s + 1.9 + 1.5 * (cy - ys) / r });
    }
  }
}
}
