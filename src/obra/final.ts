import * as THREE from 'three';
import { BOXN, Mx, MxE, beam, box } from '../motor/geometria';
import { V2, V3 } from '../motor/util';
import { AV, S, SMOKE } from './escena';
import { AC, APV } from './muros';
import { FIRE, GOLD, LIME, STONE, WOOD, WOOD2 } from './paleta';
import { BELL } from './torre';

import { Kind } from '../motor/material';
export function construirSuelo() {
// ---------- suelo y altar ----------
box(S, -15, 0, -9.5, 15, 0.12, 9.5, { color: 0xd2c0a0, kind: Kind.Silleria, t0: 97.2, pivot: new V3(15, 0, 0) });
for (let k = 0; k < 4; k++) S.tri(AC.clone().setY(0.12), APV[k].clone().setY(0.12), APV[k + 1].clone().setY(0.12), { color: 0xd2c0a0, kind: Kind.Silleria, t0: 97.2 });
box(S, 16.8, 0, -1.1, 17.9, 1.1, 1.1, { color: 0xf2e9d8, kind: Kind.Silleria, t0: 97.7 });
box(S, 16.7, 1.1, -1.2, 18.0, 1.22, 1.2, { color: GOLD, t0: 97.9 });
}
export function construirPrimeraPiedra() {
// primera piedra, bendecida y asentada en la cabecera
box(S, 20.3, 0.0, 5.6, 21.1, 0.6, 6.4, { color: STONE, kind: Kind.Silleria, t0: 16.4, t1: 23 });
box(S, 20.35, 0.6, 5.96, 21.05, 0.63, 6.04, { color: 0xb8322c, t0: 16.6, t1: 23 });
box(S, 20.66, 0.6, 5.65, 20.74, 0.63, 6.35, { color: 0xb8322c, t0: 16.6, t1: 23 });
}
export function construirUltimaEtapa() {
// ---------- última etapa: fundición de la campana, vidrieros, cruces de consagración ----------
{
  const x = -26.4, z = 7.6, o = { t0: 87.4, t1: 95.4 };
  AV(x - 3.6, z - 2.6, x + 2.6, z + 2.6);
  S.add(new THREE.CylinderGeometry(1.5, 1.5, 0.05, 14), Mx(x, 0.025, z), { color: 0x4b3a2e, ...o });
  for (const a of [0.6, 2.4, 4.0]) S.add(new THREE.ConeGeometry(0.75, 0.6, 7), Mx(x + Math.cos(a) * 2.2, 0.3, z + Math.sin(a) * 2.2), { color: 0x8c6a50, ...o });
  S.add(new THREE.LatheGeometry(BELL.map(p => V2(p.x * 1.25, p.y * 1.25)), 12), Mx(x, 0.05, z), { color: 0xb46e48, t0: 88.0, t1: 94.2 });
  box(S, x - 3.0, 0, z - 0.7, x - 1.7, 2.2, z + 0.7, { color: 0xa69479, kind: Kind.Silleria, ...o });
  box(S, x - 2.8, 0.3, z + 0.7, x - 1.9, 1.0, z + 0.78, { color: FIRE, kind: Kind.Fuego, ...o });
  beam(S, new V3(x - 1.75, 1.95, z), new V3(x - 0.15, 1.66, z), 0.16, 0.08, { color: FIRE, kind: Kind.Fuego, t0: 90.2, t1: 92.6 });   // bronce fundido
  SMOKE.push([x - 2.35, 2.5, z, 87.6, 95, 0.9]);
}
{
  const o = { t0: 86.6, t1: 96.6 };
  box(S, 12.2, 0.8, 16.9, 14.8, 0.9, 17.9, { color: WOOD, kind: Kind.Madera, ...o });
  for (const [x, z] of [[12.35, 17.05], [14.65, 17.05], [12.35, 17.75], [14.65, 17.75]]) box(S, x - 0.07, 0, z - 0.07, x + 0.07, 0.8, z + 0.07, { color: WOOD2, ...o });
  box(S, 12.4, 0.9, 17.0, 13.5, 0.92, 17.8, { color: LIME, ...o });
  [0x2a4fb8, 0xb8322c, 0xe8a832, 0x2f8a4e, 0x7a3fa0, 0x2a4fb8, 0xe8a832, 0xb8322c].forEach((c, i) =>
    box(S, 13.65 + (i % 4) * 0.27, 0.9, 17.05 + Math.floor(i / 4) * 0.36, 13.88 + (i % 4) * 0.27, 0.94, 17.35 + Math.floor(i / 4) * 0.36, { color: c, t0: 86.9 + i * 0.05, t1: 96.6 }));
  box(S, 15.4, 0, 16.9, 16.4, 1.15, 17.9, { color: 0xa69479, kind: Kind.Silleria, ...o });
  box(S, 15.65, 0.25, 17.9, 16.15, 0.7, 17.96, { color: FIRE, kind: Kind.Fuego, ...o });
  SMOKE.push([15.9, 1.4, 17.4, 86.8, 96.4, 0.5]);
}
{
  const CROSS = [];
  for (const xc of [-12, 0, 6, 12]) CROSS.push([new V3(xc + 1.75, 1.75, 10.13), new V3(0, 0, 1)]);
  for (const s of [1, -1]) CROSS.push([new V3(15.63, 1.75, 7 * s), new V3(1, 0, 0)]);
  for (let k = 0; k < 4; k++) { const m = APV[k].clone().lerp(APV[k + 1], 0.5), nr = new V3(m.x - AC.x, 0, m.z - AC.z).normalize(); CROSS.push([m.addScaledVector(nr, 0.73).setY(2.2), nr]); }
  for (const xc of [-6, 6]) CROSS.push([new V3(xc + 1.75, 1.75, -10.13), new V3(0, 0, -1)]);
  CROSS.forEach(([p, nr], i) => {
    const ry = Math.atan2(nr.x, nr.z), t0 = 99.9 + i * 0.28, q = p.clone().addScaledVector(nr, 0.04);
    S.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), MxE(p.x, p.y, p.z, Math.PI / 2, ry, 0), { color: 0xf4e9d0, t0, pivot: p });
    S.add(BOXN, MxE(q.x, q.y, q.z, 0, ry, 0, 0.5, 0.11, 0.04), { color: 0xb8322c, t0: t0 + 0.1, pivot: q });
    S.add(BOXN, MxE(q.x, q.y, q.z, 0, ry, 0, 0.11, 0.5, 0.04), { color: 0xb8322c, t0: t0 + 0.1, pivot: q });
  });
}
}
