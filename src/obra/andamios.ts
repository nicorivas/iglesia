// ---------- andamios: pies derechos, tablones y almojayas metidas en los mechinales ----------
import { BOXN, Mx, beam } from '../motor/geometria';
import { V3, rnd } from '../motor/util';
import { ew, tTower, tWall } from './calendario';
import { AC, APV, BAYS, TC, TW } from './muros';
import { WOOD, WOOD2 } from './paleta';

import { S } from './escena';
import { Kind } from '../motor/material';
export function scaffold(x0, z0, x1, z1, inner, spans, y1, T, tEnd) {
  const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), d = new V3(dx / L, 0, dz / L);
  let n = new V3(-d.z, 0, d.x); if (n.dot(new V3((x0 + x1) / 2 - inner.x, 0, (z0 + z1) / 2 - inner.z)) < 0) n.negate();
  const at = (u, y, v) => new V3(x0 + d.x * u + n.x * v, y, z0 + d.z * u + n.z * v);
  const face = 0.7, v1 = face + 0.5, v2 = face + 1.7;
  for (const [ua, ub] of spans) for (let y = 0; y < y1 - 0.5; y += 2) {
    const yb = y + 2, mid = at((ua + ub) / 2, 0, 0);
    const o = { color: WOOD, kind: Kind.Madera, jitter: 0.06, t0: T(mid.x, mid.z, Math.min(yb, y1)) - 0.5, t1: tEnd(mid.x) };
    for (const u of [ua, ub]) for (const v of [v1, v2]) beam(S, at(u, y, v), at(u, yb + (yb >= y1 - 0.5 ? 1 : 0), v), 0.16, 0.16, o);
    for (const u of [ua, ub]) beam(S, at(u, yb - 0.1, face - 0.35), at(u, yb - 0.1, v2 + 0.25), 0.12, 0.12, { ...o, color: WOOD2 });
    const pm = at((ua + ub) / 2, yb, (v1 + v2) / 2), ang = Math.atan2(-d.z, d.x);
    S.add(BOXN, Mx(pm.x, pm.y + 0.02, pm.z, ub - ua + 0.5, 0.08, v2 - v1 + 0.5, ang), { ...o, color: 0xcda070, pivot: pm });
    if ((y / 2) % 2 === 0) beam(S, at(ua, y, v2 + 0.1), at(ub, yb, v2 + 0.1), 0.1, 0.1, { ...o, color: WOOD2 });
  }
}
export function construirAndamios() {
const bayspans = BAYS.map(xc => [xc + 15 - 1.9, xc + 15 + 1.9]);
for (const s of [1, -1]) {
  scaffold(-15, 9.5 * s, 15, 9.5 * s, new V3(0, 0, 0), bayspans, 9, tWall, (x) => 44.6 + ew(x) * 1.4);
  scaffold(-15, 4.5 * s, 15, 4.5 * s, new V3(0, 0, 0), bayspans, 18, tWall, (x) => 43.6 + ew(x) * 1.4);
}
for (let k = 0; k < 4; k++) { const a = APV[k], b = APV[k + 1]; scaffold(a.x, a.z, b.x, b.z, AC, [[0.35, a.distanceTo(b) - 0.35]], 18, tWall, () => 43.4); }
[[-1, -1, 1, -1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([a, b, c, d]) =>
  scaffold(TC.x + a * TW, b * TW, TC.x + c * TW, d * TW, TC, [[0.5, 2 * TW - 0.5]], 33, tTower, () => 97.8 + rnd() * 0.8));
}
