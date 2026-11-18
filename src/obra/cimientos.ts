import * as THREE from 'three';
import { BOXN, Mx, beam } from '../motor/geometria';
import { V3, rnd } from '../motor/util';
import { ew } from './calendario';
import { S, plan } from './escena';
import { DUG, FOUND, WOOD, WOOD2 } from './paleta';

import { Kind } from '../motor/material';
export function construirCimientos() {
// ---------- cuerdas de la traza y cimientos ----------
plan.forEach((f) => {
  const d = new V3().subVectors(f.b, f.a), L = d.length(); d.normalize();
  const ang = Math.atan2(-d.z, d.x), nSeg = Math.max(1, Math.round(L / 4));
  const midAll = f.a.clone().lerp(f.b, 0.5);
  if (f.rope) {
    const tr = 0.8 + 6.2 * ew(midAll.x) + rnd() * 0.4, tOff = 10.6 + 5.2 * ew(midAll.x);
    S.add(BOXN, Mx(midAll.x, 0.015, midAll.z, L, 0.03, 0.42, ang), { color: 0xfbf8ef, t0: tr, t1: tOff, pivot: f.a.clone() });   // línea de cal
    beam(S, f.a.clone().setY(0.12), f.b.clone().setY(0.12), 0.13, 0.13, { color: 0xd9a94f, t0: tr, t1: tOff, pivot: f.a.clone() });
    for (const p of [f.a, f.b]) beam(S, p.clone(), p.clone().setY(1.2), 0.22, 0.22, { color: 0x8a6a48, kind: Kind.Madera, t0: tr - 0.3, t1: tOff });
  }
  for (let i = 0; i < nSeg; i++) {
    const pa = f.a.clone().addScaledVector(d, L * i / nSeg), pb = f.a.clone().addScaledVector(d, L * (i + 1) / nSeg), mid = pa.clone().lerp(pb, 0.5);
    const tDig = 10.4 + 5.2 * ew(mid.x) + rnd() * 0.4, tFill = 15.8 + 5.4 * ew(mid.x) + rnd() * 0.3;
    S.add(BOXN, Mx(mid.x, 0.02, mid.z, L / nSeg + 0.04, 0.04, f.th + 1.5, ang), { color: DUG, kind: Kind.Tierra, t0: tDig, pivot: mid.clone() });
    S.add(BOXN, Mx(mid.x, 0.25, mid.z, L / nSeg + 0.04, 0.5, f.th + 0.8, ang), { color: FOUND, kind: Kind.Silleria, jitter: 0.03, t0: tFill, pivot: mid.clone() });
    if (f.rope && i % 2 === 0) {
      const nn = new V3(-d.z, 0, d.x); if (nn.dot(new V3(mid.x, 0, mid.z)) < 0) nn.negate();
      const pp = mid.clone().addScaledVector(nn, f.th / 2 + 1.7);
      S.add(new THREE.ConeGeometry(1.0, 0.8, 7), Mx(pp.x, 0.4, pp.z, 1, 1, 1, rnd() * 3), { color: 0x8c6a50, t0: tDig + 0.4, t1: tFill + 0.6 });
    }
  }
});
}
// La escuadra: con ella (y con el compás) se sacan los ángulos rectos de la traza; con cordel y estacas se pasan al
// suelo. La «cuerda de doce nudos» que se suele contar no aparece en ninguna fuente medieval.
export function construirEscuadra() {
  const o = { color: WOOD, kind: Kind.Madera, t0: 2.2, t1: 10.4 }, y = 0.09;
  const A = new V3(20, y, 12), B = new V3(22.6, y, 12), C = new V3(20, y, 9.9);
  beam(S, A.clone().add(new V3(-0.12, 0, 0)), B, 0.24, 0.12, o); beam(S, A.clone().add(new V3(0, 0, 0.12)), C, 0.24, 0.12, o);
  beam(S, A.clone().lerp(B, 0.62), A.clone().lerp(C, 0.62), 0.16, 0.1, { ...o, color: WOOD2 });
  for (const p of [A, B, C]) beam(S, p.clone().setY(0), p.clone().setY(0.8), 0.16, 0.16, { color: 0x8a6a48, kind: Kind.Madera, t0: 2.0, t1: 10.4 });
}
