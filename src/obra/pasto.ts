import * as THREE from 'three';
import { Mx, MxE, box } from '../motor/geometria';
import { rnd } from '../motor/util';
import { AV, AVOID, S } from './escena';
import { GRASS_D } from './paleta';

export function construirPasto() {
// ---------- pasto, flores y piedras sueltas donde no hay obra ----------
AV(-25, -14.4, 24.6, 14.4);   // la iglesia con sus andamios y zanjas
AV(17, 5, 26.5, 16);          // la cuerda de nudos y el maestro
{
  const TUFT = new THREE.ConeGeometry(0.1, 0.5, 3).toNonIndexed(), PEB = new THREE.DodecahedronGeometry(0.24, 0);
  const FLOW = [0xfbf6ea, 0xf5cd4f, 0xee93ad, 0xb9a3ec];
  for (let i = 0; i < 560; i++) {
    const x = -39.5 + rnd() * 75, z = -25.5 + rnd() * 57;
    if (AVOID.some(([a, b, c, d]) => x > a && x < c && z > b && z < d)) continue;
    const r = rnd();
    if (r < 0.5) for (let k = 0; k < 3; k++) S.add(TUFT, MxE(x + (rnd() - 0.5) * 0.3, 0.2, z + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.6, rnd() * 3, (rnd() - 0.5) * 0.6), { color: GRASS_D, jitter: 0.06 });
    else if (r < 0.86) { const c = FLOW[Math.floor(rnd() * 4)]; for (let k = 0; k < 3; k++) { const fx = x + (rnd() - 0.5) * 0.7, fz = z + (rnd() - 0.5) * 0.7; box(S, fx - 0.11, 0, fz - 0.11, fx + 0.11, 0.2, fz + 0.11, { color: c }); } }
    else if (r < 0.92) S.add(PEB, Mx(x, 0.06, z, 1.2, 0.6, 1.2, rnd() * 3), { color: 0xd3cbbd, jitter: 0.04 });
  }
}
}
