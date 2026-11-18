import * as THREE from 'three';
import { Mx, archPts, beam, box, placeShape } from '../motor/geometria';
import { V2, V3 } from '../motor/util';
import { AV, S, SMOKE } from './escena';
import { FIRE, IRON, LIME, STONE, WOOD, WOOD2, YARD_C } from './paleta';

import { Kind } from '../motor/material';
export function construirObrador() {
// ---------- obrador: logia de los canteros, sala de trazas, cal, fragua ----------
const YARD = { t0: 10.6, t1: 99.3 };
box(S, -39.6, 0, 14.4, 25.2, 0.03, 25.8, { color: 0xc4a777, t0: 10.3, t1: 99.6 });
box(S, -39.4, 0, 14.6, 25, 0.06, 25.6, { color: YARD_C, t0: 10.3, t1: 99.6 });
AV(-40, 14, 25.8, 26.2);
// logia: cobertizo de madera abierto hacia el camino
for (const [x, z] of [[-32, 16.6], [-24, 16.6], [-32, 22.4], [-24, 22.4], [-28, 16.6], [-28, 22.4]])
  beam(S, new V3(x, 0, z), new V3(x, 3.3, z), 0.3, 0.3, { color: WOOD2, kind: Kind.Madera, ...YARD, t0: YARD.t0 + 0.4 });
box(S, -32.2, 0, 16.42, -23.8, 3.1, 16.58, { color: 0xa8784a, kind: Kind.Madera, ...YARD, t0: YARD.t0 + 0.6 });
for (const s of [1, -1]) beam(S, new V3(-28, 3.0, 19.5 + s * 3.5), new V3(-28, 5.0, 19.5), 9.2, 0.22, { color: 0xa47a50, kind: Kind.Madera, side: new V3(1, 0, 0), ...YARD, t0: YARD.t0 + 0.9 });
beam(S, new V3(-32.7, 5.12, 19.5), new V3(-23.3, 5.12, 19.5), 0.3, 0.26, { color: WOOD2, kind: Kind.Madera, ...YARD, t0: YARD.t0 + 1.0 });
// plantillas de madera colgadas: arco, nervio y moldura
([[new THREE.Shape(archPts(1.0, 8)), -31],
 [new THREE.Shape([V2(-0.25, 0), V2(0.25, 0), V2(0.25, 0.5), V2(0.1, 0.72), V2(0.1, 1.0), V2(-0.1, 1.0), V2(-0.1, 0.72), V2(-0.25, 0.5)]), -29.5],
 [new THREE.Shape([V2(0, 0), V2(0.7, 0), V2(0.7, 0.2), V2(0.5, 0.26), V2(0.45, 0.5), V2(0.22, 0.56), V2(0.16, 0.9), V2(0, 0.9)]), -27.9],
 [new THREE.Shape(archPts(0.8, 8)), -26.2]] as [THREE.Shape, number][]).forEach(([sh, x]) =>
  placeShape(S, sh, new V3(x, 1.25, 16.64), new V3(1, 0, 0), 0.05, { color: 0xeccf96, ...YARD, t0: 22.6 }));
for (const x of [-30.2, -27.6, -25]) {
  box(S, x - 0.9, 0, 20.2, x + 0.9, 0.75, 21.0, { color: WOOD, kind: Kind.Madera, ...YARD, t0: 22.2 });
  box(S, x - 0.55, 0.75, 20.25, x + 0.55, 1.35, 20.95, { color: STONE, kind: Kind.Silleria, jitter: 0.04, ...YARD, t0: 22.4 });
}
// sala de trazas: un suelo de yeso donde el maestro dibuja las piezas a tamaño real
{
  const o = { color: 0x5b5f7e, ...YARD, t0: 22.9 };
  box(S, -38.8, 0, 16.3, -33.2, 0.09, 22.2, { color: LIME, ...YARD, t0: 22.6 });
  const line = (a, b) => beam(S, new V3(a[0], 0.1, a[1]), new V3(b[0], 0.1, b[1]), 0.06, 0.02, o);
  for (const [w, cx, cz] of [[3.2, -36.6, 21.6], [4.0, -36.6, 21.6], [1.6, -34.4, 18.3]]) {
    const pts = archPts(w, 12);
    for (let i = 0; i < pts.length - 1; i++) line([cx + pts[i].x, cz - pts[i].y], [cx + pts[i + 1].x, cz - pts[i + 1].y]);
    line([cx - w / 2, cz], [cx + w / 2, cz]);
  }
  line([-36.6, 21.6], [-36.6, 18.4]);
  beam(S, new V3(-34.8, 0.12, 21.3), new V3(-33.9, 0.12, 20.5), 0.06, 0.06, { color: IRON, ...YARD, t0: 23 });
  beam(S, new V3(-34.8, 0.12, 21.3), new V3(-34.4, 0.12, 20.2), 0.06, 0.06, { color: IRON, ...YARD, t0: 23 });
}
// piedra de la cantera
for (let ix = 0; ix < 4; ix++) for (let iz = 0; iz < 3; iz++) for (let iy = 0; iy < 3 - (ix + iz) % 2; iy++)
  box(S, -20 + ix * 1.25, iy * 0.62, 19.3 + iz * 0.95, -18.95 + ix * 1.25, iy * 0.62 + 0.6, 20.1 + iz * 0.95,
    { color: STONE, kind: Kind.Silleria, jitter: 0.06, t0: 12 + (ix + iz + iy) * 0.25, t1: 99 });
// alberca de cal, tonel, arena
for (const [a, b] of [[[-12.6, 22.5], [-9.4, 22.5]], [[-12.6, 24.5], [-9.4, 24.5]], [[-12.6, 22.5], [-12.6, 24.5]], [[-9.4, 22.5], [-9.4, 24.5]]])
  beam(S, new V3(a[0], 0.2, a[1]), new V3(b[0], 0.2, b[1]), 0.24, 0.4, { color: WOOD, kind: Kind.Madera, t0: 12.5, t1: 99 });
box(S, -12.5, 0, 22.6, -9.5, 0.3, 24.4, { color: LIME, t0: 12.8, t1: 99 });
S.add(new THREE.CylinderGeometry(0.4, 0.36, 0.95, 9), Mx(-13.5, 0.48, 23.4), { color: WOOD2, kind: Kind.Madera, t0: 12.9, t1: 99 });
S.add(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 9), Mx(-13.5, 0.96, 23.4), { color: 0x4a70a8, t0: 12.9, t1: 99 });
S.add(new THREE.ConeGeometry(1.5, 1.2, 8), Mx(-7.6, 0.6, 23.6), { color: 0xe1cb98, t0: 12.7, t1: 99 });
// horno de cal: la caliza se cuece días enteros y sale convertida en cal viva
{
  const x = -4.4, z = 24.0, o = { t0: 11, t1: 99.3 };
  S.add(new THREE.CylinderGeometry(1.2, 1.5, 2.4, 10), Mx(x, 1.2, z), { color: 0xb9a387, kind: Kind.Silleria, ...o });
  S.add(new THREE.CylinderGeometry(1.32, 1.32, 0.25, 10), Mx(x, 2.45, z), { color: 0x9a8a74, ...o });
  box(S, x - 0.45, 0.06, z + 1.2, x + 0.45, 0.85, z + 1.52, { color: FIRE, kind: Kind.Fuego, ...o });
  box(S, x - 0.62, 0.85, z + 1.15, x + 0.62, 1.05, z + 1.58, { color: 0x9a8a74, ...o });
  SMOKE.push([x, 2.7, z, 11.2, 99, 1.1]);
}
// fragua: el herrero afila y templa los cinceles que la piedra desgasta
{
  const o = { t0: 22.2, t1: 97 };
  for (const [x, z, h] of [[6.2, 19.2, 2.3], [9.8, 19.2, 2.3], [6.2, 21.2, 2.85], [9.8, 21.2, 2.85]]) beam(S, new V3(x, 0, z), new V3(x, h, z), 0.24, 0.24, { color: WOOD2, kind: Kind.Madera, ...o });
  beam(S, new V3(8, 2.3, 18.7), new V3(8, 2.98, 21.7), 4.6, 0.18, { color: 0xa47a50, kind: Kind.Madera, side: new V3(1, 0, 0), ...o, t0: o.t0 + 0.3 });
  box(S, 6.1, 0, 19.05, 9.9, 2.3, 19.2, { color: 0x9a6e44, kind: Kind.Madera, ...o, t0: o.t0 + 0.2 });
  box(S, 6.05, 0, 19.1, 6.2, 2.4, 21.2, { color: 0x9a6e44, kind: Kind.Madera, ...o, t0: o.t0 + 0.2 });
  box(S, 6.5, 0, 19.4, 7.9, 0.95, 20.5, { color: 0xb3a083, kind: Kind.Silleria, ...o });
  box(S, 6.75, 0.95, 19.6, 7.65, 1.02, 20.3, { color: FIRE, kind: Kind.Fuego, ...o });
  box(S, 6.95, 1.0, 19.45, 7.45, 3.3, 19.85, { color: 0x9a8a74, kind: Kind.Silleria, ...o });
  S.add(new THREE.CylinderGeometry(0.22, 0.26, 0.55, 8), Mx(8.5, 0.28, 22.0), { color: WOOD2, kind: Kind.Madera, ...o });
  box(S, 8.15, 0.55, 21.82, 8.9, 0.78, 22.18, { color: IRON, ...o });
  box(S, 8.9, 0.62, 21.92, 9.15, 0.74, 22.08, { color: IRON, ...o });
  S.add(new THREE.CylinderGeometry(0.36, 0.33, 0.7, 9), Mx(6.9, 0.35, 22.0), { color: WOOD2, kind: Kind.Madera, ...o });
  S.add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 9), Mx(6.9, 0.7, 22.0), { color: 0x4a70a8, ...o });
  // piedra de amolar en su bastidor
  for (const x of [9.75, 10.35]) beam(S, new V3(x, 0, 22.6), new V3(x, 0.9, 22.6), 0.12, 0.12, { color: WOOD2, kind: Kind.Madera, ...o });
  S.add(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 12), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(10.05, 0.75, 22.6), { color: 0xb9b2a4, ...o });
  SMOKE.push([7.2, 3.55, 19.65, 22.4, 96.8, 0.6]);
}
// madera para la armadura y, en el suelo, una pareja de pares con su nudillo, presentada antes de subirla
for (let i = 0; i < 9; i++) beam(S, new V3(18, 0.25 + (i % 3) * 0.5, 20.4 + Math.floor(i / 3) * 0.55), new V3(24, 0.25 + (i % 3) * 0.5, 20.4 + Math.floor(i / 3) * 0.55),
  0.45, 0.45, { color: WOOD, kind: Kind.Madera, jitter: 0.06, t0: 56.2 + i * 0.12, t1: 70, pivot: new V3(21, 0, 21) });
{
  const o = { color: WOOD, kind: Kind.Madera, t0: 56.8, t1: 69.8, jitter: 0.05 }, y = 0.16;
  const L = new V3(18.2, y, 24.8), R = new V3(23.8, y, 24.8), A = new V3(21, y, 22.0);
  beam(S, L, A, 0.2, 0.14, o); beam(S, R, A, 0.2, 0.14, { ...o, t0: 57.6 });
  beam(S, L.clone().lerp(A, 2 / 3), R.clone().lerp(A, 2 / 3), 0.16, 0.12, { ...o, t0: 58.2 });
}
}
