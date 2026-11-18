import * as THREE from 'three';
import { beam, placeShape } from '../motor/geometria';
import { V2, V3 } from '../motor/util';
import { ew } from './calendario';
import { S } from './escena';
import { AC, APV } from './muros';
import { STONE, TILE, TILE_D, WOOD, WOOD2 } from './paleta';

import { Kind } from '../motor/material';
export const RC = 17.5, RA = 9.02;    // alturas de corte para la vista interior
export const roofP = (s, f) => new V3(0, 17.8 + (25.65 - 17.8) * f, 5.65 * s * (1 - f));
export const APEX = new V3(15, 25.65, 0);
export const dirK = (k) => new V3().subVectors(APV[k], AC).normalize();
export function construirTejado() {
// ---------- tejado: armadura primero, tejas después ----------
for (let k = 0; k <= 15; k++) {
  const x = 15 - 2 * k, o = { color: WOOD, kind: Kind.Madera, t0: 56.5 + k * 0.42, cut: RC, jitter: 0.05, pivot: new V3(x, 18, 0) };
  const L = new V3(x, 18.15, -5.35), R = new V3(x, 18.15, 5.35), A = new V3(x, 25.3, 0), K = new V3(x, 18.15, 0);
  beam(S, L, R, 0.28, 0.3, o); beam(S, L, A, 0.28, 0.32, o); beam(S, R, A, 0.28, 0.32, o); beam(S, K, A, 0.26, 0.26, o);
  beam(S, new V3(x, 20.6, 0), L.clone().lerp(A, 0.55), 0.2, 0.2, o); beam(S, new V3(x, 20.6, 0), R.clone().lerp(A, 0.55), 0.2, 0.2, o);
}
for (let j = 0; j < 5; j++) {
  const xb = j === 0 ? 15 : 15 - 6 * j, xa = j === 4 ? -15.5 : 15 - 6 * (j + 1), tp = 58 + j * 1.05;
  beam(S, new V3(xa, 25.35, 0), new V3(xb, 25.35, 0), 0.3, 0.3, { color: WOOD2, kind: Kind.Madera, t0: tp, cut: RC });
  for (const s of [1, -1]) {
    for (const f of [0.3, 0.65]) { const p = roofP(s, f); beam(S, new V3(xa, p.y - 0.15, p.z), new V3(xb, p.y - 0.15, p.z), 0.24, 0.24, { color: WOOD2, kind: Kind.Madera, t0: tp + 0.2, cut: RC }); }
    beam(S, new V3(xa, 17.68, 5.72 * s), new V3(xb, 17.68, 5.72 * s), 0.18, 0.28, { color: TILE_D, t0: 60.8 + j * 1.25, cut: RC });
    for (let r = 0; r < 9; r++) {
      const a = roofP(s, r / 9), b = roofP(s, (r + 1) / 9);
      S.quad(new V3(xa, a.y, a.z), new V3(xb, a.y, a.z), new V3(xb, b.y, b.z), new V3(xa, b.y, b.z),
        { color: TILE, kind: Kind.Teja, jitter: 0.03, t0: 61 + j * 1.25 + r * 0.13, cut: RC, pivot: new V3((xa + xb) / 2, a.y, a.z) });
    }
  }
  beam(S, new V3(xa, 25.8, 0), new V3(xb, 25.8, 0), 0.52, 0.36, { color: TILE_D, t0: 62.4 + j * 1.25, cut: RC });   // caballete
}
// cubierta de la cabecera
for (let k = 0; k <= 4; k++) beam(S, AC.clone().addScaledVector(dirK(k), 5.3).setY(18.1), new V3(15, 25.3, 0), 0.26, 0.3, { color: WOOD, kind: Kind.Madera, t0: 57 + k * 0.15, cut: RC });
for (let k = 0; k < 4; k++) {
  const e0 = AC.clone().addScaledVector(dirK(k), 5.65).setY(17.8), e1 = AC.clone().addScaledVector(dirK(k + 1), 5.65).setY(17.8);
  for (let r = 0; r < 9; r++) {
    const f0 = r / 9, f1 = (r + 1) / 9;
    S.quad(e0.clone().lerp(APEX, f0), e1.clone().lerp(APEX, f0), e1.clone().lerp(APEX, f1), e0.clone().lerp(APEX, f1),
      { color: TILE, kind: Kind.Teja, jitter: 0.03, t0: 60 + r * 0.15 + k * 0.08, cut: RC });
  }
  beam(S, AC.clone().addScaledVector(dirK(k), 5.72).setY(17.68), AC.clone().addScaledVector(dirK(k + 1), 5.72).setY(17.68), 0.18, 0.28, { color: TILE_D, t0: 59.8, cut: RC });
  if (k > 0) beam(S, AC.clone().addScaledVector(dirK(k), 5.65).setY(17.95), APEX.clone().add(new V3(0, 0.15, 0)), 0.4, 0.32, { color: TILE_D, t0: 61.6 + k * 0.1, cut: RC });
}
// naves laterales: tejado a un agua, por debajo de los ventanales altos
for (const s of [1, -1]) {
  const lo = (x) => new V3(x, 8.95, 10.65 * s), hi = (x) => new V3(x, 10.7, 5.25 * s);
  for (let x = 15; x >= -15; x -= 1.5) beam(S, lo(x).add(new V3(0, -0.1, 0)), hi(x).add(new V3(0, -0.1, 0)), 0.22, 0.24, { color: WOOD, kind: Kind.Madera, t0: 57.2 + ew(x) * 4, cut: RA });
  beam(S, new V3(-15.6, 8.86, 10.72 * s), new V3(15.6, 8.86, 10.72 * s), 0.16, 0.24, { color: TILE_D, t0: 62.9, cut: RA });
  for (let j = 0; j < 5; j++) {
    const xb = j === 0 ? 15.6 : 15 - 6 * j, xa = j === 4 ? -15.6 : 15 - 6 * (j + 1);
    for (let r = 0; r < 4; r++) {
      const a = lo(0).lerp(hi(0), r / 4), b = lo(0).lerp(hi(0), (r + 1) / 4);
      S.quad(new V3(xa, a.y, a.z), new V3(xb, a.y, a.z), new V3(xb, b.y, b.z), new V3(xa, b.y, b.z),
        { color: TILE, kind: Kind.Teja, jitter: 0.03, t0: 63.2 + j * 1.0 + r * 0.2, cut: RA, pivot: new V3((xa + xb) / 2, a.y, a.z) });
    }
  }
}
// hastial de piedra sobre la fachada
placeShape(S, new THREE.Shape([V2(-5.3, 0), V2(5.3, 0), V2(0, 7.5)]), new V3(-15, 18, 0), new V3(0, 0, 1), 1.4, { color: STONE, kind: Kind.Silleria, t0: 62.6, cut: RC });
}
