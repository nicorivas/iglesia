import * as THREE from 'three';
import { Mx, beam, box } from '../motor/geometria';
import { V2, V3 } from '../motor/util';
import { pinnacle } from './contrafuertes';
import { S } from './escena';
import { TC } from './muros';
import { GOLD, STONE_B, WOOD2 } from './paleta';

import { Kind } from '../motor/material';
export const BELL = [V2(0.0, 1.3), V2(0.3, 1.28), V2(0.42, 1.1), V2(0.48, 0.7), V2(0.6, 0.3), V2(0.82, 0.04), V2(0.84, 0.0)];
export function construirTorre() {
// ---------- torre: cornisa, chapitel, pináculos, campana ----------
box(S, TC.x - 3.8, 33, -3.8, TC.x + 3.8, 33.6, 3.8, { color: STONE_B, kind: Kind.Silleria, t0: 95.2 });
// aguja de piedra: en el siglo XV las agujas castellanas eran de piedra (Burgos, 1442-1458); la pizarra llega con Felipe II
S.add(new THREE.ConeGeometry(4.0, 13, 8), Mx(TC.x, 40.1, 0, 1, 1, 1, Math.PI / 8), { color: STONE_B, kind: Kind.Silleria, t0: 95.8, pivot: new V3(TC.x, 33.6, 0) });
for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) pinnacle(TC.x + a * 3.35, 33.6, b * 3.35, 96.3, 0.42);
S.add(new THREE.OctahedronGeometry(0.3, 0), Mx(TC.x, 46.65, 0), { color: GOLD, t0: 96.85 });
beam(S, new V3(TC.x, 46.4, 0), new V3(TC.x, 48.6, 0), 0.2, 0.2, { color: GOLD, t0: 96.9 });
beam(S, new V3(TC.x, 47.9, -0.6), new V3(TC.x, 47.9, 0.6), 0.18, 0.18, { color: GOLD, t0: 97.0 });
beam(S, new V3(TC.x, 28.2, -2.3), new V3(TC.x, 28.2, 2.3), 0.3, 0.3, { color: WOOD2, kind: Kind.Madera, t0: 94.3 });
S.add(new THREE.LatheGeometry(BELL, 12), Mx(TC.x, 26.75, 0), { color: 0xcb8f3f, t0: 94.7, pivot: new V3(TC.x, 28, 0) });
}
