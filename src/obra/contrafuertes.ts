// ---------- contrafuertes, pináculos, gárgolas y arbotantes ----------
import * as THREE from 'three';
import { BOXN, Mx, beam, box, placeShape } from '../motor/geometria';
import { V2, V3 } from '../motor/util';
import { tWall } from './calendario';
import { cimbra } from './cimbra';
import { S, plan } from './escena';
import { AC, APV, AR } from './muros';
import { IRON, LIME, STONE_B, STONE_D } from './paleta';

import { Kind } from '../motor/material';
export const pinnacle = (x, y, z, t0, r = 0.55) => {
  box(S, x - r, y, z - r, x + r, y + 1.2, z + r, { color: STONE_B, kind: Kind.Silleria, t0 });
  S.add(new THREE.ConeGeometry(r * 1.45, 2.8, 4), Mx(x, y + 2.6, z, 1, 1, 1, Math.PI / 4), { color: STONE_B, t0: t0 + 0.25, pivot: new V3(x, y + 1.2, z) });
  S.add(new THREE.OctahedronGeometry(r * 0.32, 0), Mx(x, y + 4.1, z), { color: STONE_B, t0: t0 + 0.4, pivot: new V3(x, y + 3.9, z) });
};
// talud: cuña que escurre el agua en cada retranqueo
export function slope(x, y, za, zb, s, hw, t0) {
  placeShape(S, new THREE.Shape([V2(0, 0), V2(zb - za, 0), V2(0, 0.5)]), new V3(x, y, za * s), new V3(0, 0, s), hw * 2, { color: STONE_B, kind: Kind.Silleria, t0 });
}
export function flyer(x, s, sF) {
  const zb = 10.6 * s, L = 5.4, d = new V3(0, 0, -s);
  const yb = (u) => 12.4 + 2.2 * Math.sqrt(Math.max(0, 1 - (1 - u / L) ** 2));
  const yt = (u) => 15.0 + 0.6 * u / L;
  const N = 7;
  for (let i = 0; i < N; i++) {
    const u0 = L * i / N, u1 = L * (i + 1) / N;
    placeShape(S, new THREE.Shape([V2(0, yb(u0)), V2(u1 - u0, yb(u1)), V2(u1 - u0, yt(u1)), V2(0, yt(u0))]),
      new V3(x, 0, zb - s * u0), d, 0.9, { color: STONE_B, kind: Kind.Silleria, jitter: 0.04, t0: sF + 1.7 + i * 0.2 });
  }
  const pts = []; for (let i = 0; i <= 8; i++) { const u = L * i / 8; pts.push(new V3(x, yb(u), zb - s * u)); }
  cimbra(S, pts, 12.0, 12.0, 0.5, sF + 1.3, sF + 4.4);
}
export const BX = [15, 9, 3, -3, -9, -15];
export function construirContrafuertes() {
BX.forEach((x, k) => {
  const sF = 46.5 + k * 1.3;
  for (const s of [1, -1]) {
    const zi = 10.1, T = (y) => tWall(x, 12 * s, y);
    const sb = (y0, y1, za, zb, hw, c, t0) => box(S, x - hw, y0, Math.min(za * s, zb * s), x + hw, y1, Math.max(za * s, zb * s), { color: c, kind: Kind.Silleria, jitter: 0.03, t0 });
    sb(0, 0.7, zi, 12.85, 0.94, STONE_D, T(0));
    for (let i = 0; i < 5; i++) { const ya = 0.7 + i * 0.72; sb(ya, ya + 0.72, zi, 12.6, 0.72, STONE_B, T(ya)); }
    slope(x, 4.3, 12.2, 12.6, s, 0.72, T(4.3));
    for (let i = 0; i < 6; i++) { const ya = 4.3 + i * 4.3 / 6; sb(ya, ya + 4.3 / 6, zi, 12.2, 0.7, STONE_B, T(ya)); }
    for (let i = 0; i < 7; i++) { const ya = 8.6 + i * 0.914; sb(ya, ya + 0.914, 10.6, 12.2, 0.6, STONE_B, sF + i * 0.17); }
    // gárgola: un caño de piedra que escupe la lluvia lejos del muro
    beam(S, new V3(x, 8.42, 11.8 * s), new V3(x, 8.2, 13.35 * s), 0.34, 0.32, { color: STONE_D, kind: Kind.Silleria, t0: T(8.4) + 0.2 });
    box(S, x - 0.24, 7.95, 13.25 * s - 0.24, x + 0.24, 8.42, 13.25 * s + 0.24, { color: STONE_D, t0: T(8.4) + 0.3 });
    pinnacle(x, 15, 11.4 * s, sF + 3.0);
    flyer(x, s, sF);
    plan.push({ a: new V3(x, 0, 9.5 * s), b: new V3(x, 0, 12.6 * s), th: 1.44, rope: false });
  }
});
// contrafuertes radiales de la cabecera
for (const k of [1, 2, 3]) {
  const r = new V3().subVectors(APV[k], AC).normalize(), ry = Math.atan2(-r.z, r.x);
  const c = AC.clone().addScaledVector(r, AR + 1.75);
  S.add(BOXN, Mx(c.x, 0.35, c.z, 2.75, 0.7, 1.7, ry), { color: STONE_D, kind: Kind.Silleria, t0: tWall(c.x, c.z, 0), pivot: new V3(c.x, 0, c.z) });
  for (let i = 0; i < 18; i++) { const ya = 0.7 + i * (17.3 / 18); S.add(BOXN, Mx(c.x, ya + 17.3 / 36, c.z, 2.4, 17.3 / 18, 1.3, ry), { color: STONE_B, kind: Kind.Silleria, jitter: 0.03, t0: tWall(c.x, c.z, ya), pivot: new V3(c.x, ya, c.z) }); }
  const pc = AC.clone().addScaledVector(r, AR + 2.2);
  pinnacle(pc.x, 16.2, pc.z, 46.6 + k * 0.4, 0.5);
  plan.push({ a: AC.clone().addScaledVector(r, AR), b: AC.clone().addScaledVector(r, AR + 3.1), th: 1.4, rope: false });
}
// reloj de sol en el contrafuerte del sur: la jornada iba de sol a sol
{
  const t0 = tWall(3, 12, 6.5) + 0.6, o = { color: 0x4d4866, t0: t0 + 0.2, side: new V3(0, 0, 1) };
  box(S, 2.4, 5.25, 12.2, 3.6, 6.55, 12.27, { color: LIME, t0 });
  for (let i = 0; i < 7; i++) { const a = (-72 + i * 24) * Math.PI / 180; beam(S, new V3(3, 6.4, 12.29), new V3(3 + 0.52 * Math.sin(a), 6.4 - 0.52 * Math.cos(a), 12.29), 0.02, 0.05, o); }
  beam(S, new V3(3, 6.4, 12.27), new V3(3, 5.95, 12.8), 0.06, 0.06, { color: IRON, t0: t0 + 0.3 });
}
}
