import * as THREE from 'three';
import { Mx, beam, box } from '../motor/geometria';
import { V3, rnd } from '../motor/util';
import { AV, S } from './escena';
import { BARK, CYPRESS, EARTH, GRASS, LEAF, ROAD, RUT } from './paleta';

import { Kind } from '../motor/material';
export function construirTerreno() {
// ---------- terreno: tierra a estratos, una capa de pasto y el camino hundido ----------
box(S, -40, -3.4, -26, 36, -0.45, 32, { color: EARTH, kind: Kind.Tierra });
box(S, -40, -0.45, -26, 36, 0, 26.2, { color: GRASS, kind: Kind.Pasto });
box(S, -40, -0.45, 28.8, 36, 0, 32, { color: GRASS, kind: Kind.Pasto });
box(S, -40, -0.45, 26.2, 36, -0.18, 28.8, { color: ROAD });
for (const z of [26.95, 28.05]) box(S, -40, -0.18, z - 0.16, 36, -0.17, z + 0.16, { color: RUT });
for (let x = -39; x < 35.5; x += 1.6 + rnd() * 2.2) for (const z of [26.25, 28.75]) if (rnd() < 0.55)
  S.add(new THREE.DodecahedronGeometry(0.22, 0), Mx(x, -0.12, z + (rnd() - 0.5) * 0.25, 1, 0.6, 1, rnd() * 3), { color: 0xc4bcae, jitter: 0.05 });
AV(-41, 25.8, 37, 29.2);
// flecha al este
box(S, 27, 0, -0.22, 30.2, 0.06, 0.22, { color: 0xf3ead2 });
S.tri(new V3(30, 0.06, -1), new V3(32.6, 0.06, 0), new V3(30, 0.06, 1), { color: 0xf3ead2 });
AV(26, -1.6, 33.4, 1.6);
}
// ---------- árboles ----------
export const ICO = new THREE.IcosahedronGeometry(1, 0);
export function tree(x, z, s = 1, kind = 0) {
  AV(x - 1.7 * s, z - 1.7 * s, x + 1.7 * s, z + 1.7 * s);
  if (kind === 1) {                                   // ciprés
    beam(S, new V3(x, 0, z), new V3(x, 0.9 * s, z), 0.3 * s, 0.3 * s, { color: BARK, kind: Kind.Madera });
    S.add(new THREE.ConeGeometry(0.95 * s, 4.8 * s, 6), Mx(x, 0.7 * s + 2.4 * s, z, 1, 1, 1, rnd() * 3), { color: CYPRESS, jitter: 0.03 });
    S.add(new THREE.ConeGeometry(0.7 * s, 2.2 * s, 6), Mx(x, 1.0 * s, z, 1, 1, 1, rnd() * 3), { color: 0x426f3b });
    return;
  }
  beam(S, new V3(x, 0, z), new V3(x, 2.1 * s, z), 0.4 * s, 0.4 * s, { color: BARK, kind: Kind.Madera });
  beam(S, new V3(x, 1.4 * s, z), new V3(x + 0.7 * s, 2.3 * s, z + 0.3 * s), 0.2 * s, 0.2 * s, { color: BARK, kind: Kind.Madera });
  S.add(ICO, Mx(x, 2.8 * s, z, 1.8 * s, 1.5 * s, 1.8 * s, rnd() * 3), { color: LEAF[1] });
  S.add(ICO, Mx(x + 0.55 * s, 3.8 * s, z + 0.3 * s, 1.3 * s, 1.15 * s, 1.3 * s, rnd() * 3), { color: LEAF[0] });
  S.add(ICO, Mx(x - 0.65 * s, 3.4 * s, z - 0.45 * s, 1.0 * s, 0.9 * s, 1.0 * s, rnd() * 3), { color: LEAF[2] });
}
export function construirArboles() {
[[-38.4, -24.2, 0.9], [-21.5, -23.6, 1, 1], [-15.5, -23.8, 1.05], [-6, -23.4, 1.1], [4.5, -24, 0.95, 1], [11, -23.4, 1], [19.5, -23.8, 1.1],
 [24.4, -23.6, 0.8, 1], [34.4, -24, 0.9], [34, -6.5, 1.1], [34.2, 9, 0.9, 1], [33.6, 18, 1], [32.6, 30.4, 0.8], [-38.6, 12, 0.9],
 [-38.4, 30.3, 0.75], [-12, 30.6, 0.7, 1], [12, 30.4, 0.75], [-30.6, 1.6, 0.8, 1], [-26, -3, 0.9]].forEach(([x, z, s, k]) => tree(x, z, s, k || 0));
}
