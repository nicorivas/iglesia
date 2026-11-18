import type * as THREE from 'three';
import type { Builder, Pieza } from '../motor/geometria';
// Cimbra: molde de madera bajo un arco (puntos del intradós), con solera, montantes y puntales al suelo.
import { beam } from '../motor/geometria';
import { V3 } from '../motor/util';
import { WOOD, WOOD2 } from './paleta';


import { Kind } from '../motor/material';
export function cimbra(b: Builder, pts: THREE.Vector3[], baseY: number, floorY: number, w: number, t0: number, t1: number, side?: THREE.Vector3, x: Pieza = {}) {
  const o: Pieza = { color: WOOD, kind: Kind.Madera, t0, t1, jitter: 0.05, side, ...x };
  const dn = new V3(0, -0.28, 0);
  for (let i = 0; i < pts.length - 1; i++) beam(b, pts[i].clone().add(dn), pts[i + 1].clone().add(dn), w, 0.2, o);
  const A = pts[0].clone().setY(baseY), Z = pts[pts.length - 1].clone().setY(baseY);
  beam(b, A, Z, w * 0.9, 0.24, { ...o, color: WOOD2 });
  for (let i = 2; i < pts.length - 2; i += 2) { const p = pts[i]; if (p.y - 0.3 > baseY + 0.2) beam(b, p.clone().setY(baseY), p.clone().add(dn), w * 0.7, 0.16, o); }
  if (floorY < baseY - 0.5) for (const f of [0.25, 0.75]) { const p = A.clone().lerp(Z, f); beam(b, p.clone().setY(floorY), p, 0.22, 0.22, { ...o, color: WOOD2 }); }
}
