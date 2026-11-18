import { makePerson } from '../gente/persona';
import { U } from '../motor/material';
import { dynamic } from '../motor/render';
import { V3, clamp, easeOB, rnd } from '../motor/util';
import { AISLE_T, NAVE_T, ew, tTower, tWall } from '../obra/calendario';
import { BX } from '../obra/contrafuertes';
import { TC } from '../obra/muros';
import { TU } from '../obra/paleta';

import { E } from '../estado';

export const workers = [];
export function worker(d) {
  const g = makePerson(d.c ?? TU[workers.length % TU.length], d.hat || 0, d.tool || null);
  if (d.p) g.position.set(d.p[0], d.p[1], d.p[2]);
  g.rotation.y = d.ry || 0;
  const w = { ...d, g, ph: d.ph ?? rnd() * 6 };
  if (d.path) { w.path = d.path.map(p => new V3(...p)); w.len = 0; for (let i = 1; i < w.path.length; i++) w.len += w.path[i].distanceTo(w.path[i - 1]); }
  (d.parent || dynamic).add(g); workers.push(w); return w;
}
export function updWorker(w, t, a) {
  const g = w.g, sOut = clamp((t - (w.t1 - 0.3)) / 0.3);
  const sIn = w.t0 < U.uSettle.value && t >= w.t0 ? 1 : clamp((t - w.t0) / 0.35);
  const det = E.det;
  if (det) { const k = det.d.key; w.near = w.near || {}; if (w.near[k] === undefined) w.near[k] = det.d.near(w); if (w.near[k]) { g.visible = false; return; } }
  const s = (sIn <= 0 ? 0 : easeOB(sIn)) * (1 - sOut);
  g.visible = s > 0.001; if (!g.visible) return;
  g.scale.setScalar(1.25 * s);
  const { body, arm, arm2, load } = g.userData, ph = w.ph;
  body.rotation.set(0, 0, 0); body.position.y = 0; arm.rotation.set(0, 0, 0); arm2.rotation.set(0, 0, 0); load.visible = false;
  if (w.act === 'hammer') { arm.rotation.x = -(0.5 + 1.1 * Math.abs(Math.sin(a * 4.2 + ph))); arm2.rotation.x = -0.6; }
  else if (w.act === 'dig') { const k = Math.sin(a * 2.6 + ph); body.rotation.x = 0.3 + 0.22 * k; arm.rotation.x = -(0.9 + 0.5 * k); arm2.rotation.x = arm.rotation.x; }
  else if (w.act === 'plan') { arm.rotation.x = -1.15; arm2.rotation.x = -1.15; body.rotation.z = Math.sin(a + ph) * 0.03; }
  else if (w.act === 'bless') { arm.rotation.x = -2.4 + Math.sin(a * 1.5) * 0.25; arm2.rotation.x = -0.4; }
  else if (w.act === 'tread') { body.position.y = Math.abs(Math.sin(a * 5)) * 0.05; arm.rotation.x = Math.sin(a * 5) * 0.4 - 0.6; arm2.rotation.x = -Math.sin(a * 5) * 0.4 - 0.6; body.rotation.x = 0.15; }
  else if (w.act === 'walk') {
    let dd = (a * w.speed + ph * 3) % (2 * w.len); const fwd = dd < w.len; if (!fwd) dd = 2 * w.len - dd;
    let i = 1; while (i < w.path.length - 1 && dd > w.path[i].distanceTo(w.path[i - 1])) { dd -= w.path[i].distanceTo(w.path[i - 1]); i++; }
    const A = w.path[i - 1], B = w.path[i], seg = A.distanceTo(B);
    g.position.copy(A).lerp(B, clamp(dd / seg));
    const dir = new V3().subVectors(B, A).multiplyScalar(fwd ? 1 : -1);
    g.rotation.y = Math.atan2(dir.x, dir.z);
    body.position.y = Math.abs(Math.sin(a * 7 + ph)) * 0.06;
    const carrying = w.carry && fwd;
    load.visible = carrying && !g.userData.barrow;
    if (g.userData.barrow) { g.userData.bload.visible = fwd; arm.rotation.x = -0.75; arm2.rotation.x = -0.75; body.rotation.x = 0.12; }
    else if (carrying) { arm.rotation.x = -2.9; arm2.rotation.x = -2.9; } else { arm.rotation.x = Math.sin(a * 7 + ph) * 0.5; arm2.rotation.x = -Math.sin(a * 7 + ph) * 0.5; }
  } else { body.rotation.z = Math.sin(a * 1.1 + ph) * 0.03; arm.rotation.x = -0.12 + Math.sin(a * 0.9 + ph) * 0.08; }
}

export function crearTrabajadores() {
// ---------- quién trabaja en cada etapa ----------
const PI = Math.PI, tDig = (x) => 10.4 + 5.2 * ew(x), tFill = (x) => 15.8 + 5.4 * ew(x);
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
// la traza
worker({ p: [21.4, 0, 14.6], ry: PI * 0.85, act: 'plan', t0: 0.3, t1: 10.2, c: 0x5b4a7a, hat: 1, tool: 'plan' });
worker({ p: [20.3, 0, 12.5], ry: -2.4, act: 'idle', t0: 2, t1: 10.2, c: TU[0] });
worker({ p: [23.9, 0, 12.4], ry: -1.6, act: 'idle', t0: 2, t1: 10.2, c: TU[3], hat: 3 });
worker({ p: [20.4, 0, 6.8], ry: -0.4, act: 'idle', t0: 2, t1: 10.2, c: TU[2] });
worker({ p: [16.1, 0, -10.9], ry: -PI / 2, act: 'hammer', tool: 'hammer', t0: 0.8, t1: 10.2, c: TU[1] });
worker({ p: [-15.9, 0, 10.6], ry: PI * 0.75, act: 'hammer', tool: 'hammer', t0: 4.6, t1: 10.2, c: TU[4] });
worker({ path: [[-13, 0, 11.3], [12, 0, 11.3]], act: 'walk', speed: 1.6, t0: 1, t1: 10.2, c: TU[5] });
// los cimientos
for (const [x, z, ry] of [[12, 11.4, PI], [4, 11.4, PI], [-4, 11.4, PI], [-12, 11.4, PI], [10, -11.4, 0], [-2, -11.4, 0], [8, 6.6, PI], [-6, 6.6, PI], [19.9, 1.6, -PI / 2], [-23.4, 1, PI / 2]])
  worker({ p: [x, 0, z], ry, act: 'dig', tool: 'spade', t0: tDig(x) + 0.2, t1: tFill(x) + 0.3, hat: x % 8 === 0 ? 3 : 0 });
worker({ path: [[9.5, 0, 12.6], [9.5, 0, 17.5]], act: 'walk', speed: 1.3, carry: true, t0: 11, t1: 21.5 });
worker({ path: [[-8.5, 0, 12.6], [-10.5, 0, 21.5]], act: 'walk', speed: 1.2, carry: true, t0: 13, t1: 21.8 });
worker({ p: [-2.6, 0, 25.7], ry: face(-2.6, 25.7, -4.4, 24), act: 'dig', tool: 'spade', t0: 11.4, t1: 99, c: TU[1] });
// primera piedra: el obispo bendice, un noble la paga y dos canteros la asientan
worker({ p: [21.9, 0, 7.4], ry: face(21.9, 7.4, 20.7, 6), act: 'bless', t0: 16.2, t1: 20, c: 0xf1ece0, hat: 2 });
worker({ p: [19.4, 0, 7.5], ry: face(19.4, 7.5, 20.7, 6), act: 'idle', t0: 16.3, t1: 20, c: 0x9c2f3d, hat: 1 });
worker({ p: [21.7, 0, 5.1], ry: face(21.7, 5.1, 20.7, 6), act: 'hammer', tool: 'hammer', t0: 16.4, t1: 20 });
for (const [x, z] of [[23.2, 8.9], [21.4, 9.4], [19.7, 9.2], [24, 7.4]]) worker({ p: [x, 0, z], ry: face(x, z, 20.7, 6), act: 'idle', t0: 16.5 + rnd() * 0.4, t1: 20, hat: rnd() < 0.4 ? 5 : 0 });
// muros y pilares
for (const x of [-30.2, -27.6, -25]) worker({ p: [x, 0, 19.45], ry: 0, act: 'hammer', tool: 'hammer', t0: 22.3, t1: 96, hat: x < -29 ? 1 : 0 });
worker({ p: [-36.6, 0.09, 22.75], ry: PI, act: 'plan', tool: 'plan', t0: 22.9, t1: 96, c: 0x5b4a7a, hat: 1 });
worker({ p: [8.5, 0, 21.2], ry: 0, act: 'hammer', tool: 'hammer', t0: 22.6, t1: 96.8, c: 0x6b6f7a, hat: 4 });
worker({ p: [-11, 0, 25.2], ry: PI, act: 'dig', tool: 'spade', t0: 22.3, t1: 80, c: TU[6] });
for (const ph of [0, 3.1]) worker({ path: [[-16.4, 0, 21.9], [-1.3, 0, 21.9]], act: 'walk', speed: 1.5, carry: true, t0: 23.5, t1: 69.4, ph });
worker({ path: [[-15.6, 0, 18.7], [-2.6, 0, 16.6]], act: 'walk', speed: 1.1, tool: 'barrow', t0: 23.2, t1: 69.2, c: TU[3] });
worker({ path: [[-6.6, 0, 21.0], [-2.4, 0, 18.6]], act: 'walk', speed: 0.9, tool: 'barrow', t0: 24, t1: 69.2, c: TU[0], ph: 2 });
worker({ p: [1.3, 0, 22.6], ry: -1.3, act: 'idle', t0: 23.5, t1: 69.4, c: TU[0], hat: 3 });
for (const xc of [6, -6]) for (const y of [2, 4, 6, 8])
  worker({ p: [xc + 0.6, y + 0.06, 11.2], ry: PI, act: 'hammer', tool: 'hammer', t0: tWall(xc, 9.5, y) + 0.2, t1: y < 8 ? tWall(xc, 9.5, y + 2) + 0.3 : 44.4 });
for (const xc of [0, -12]) for (const y of [10, 12, 14, 16])
  worker({ p: [xc - 0.5, y + 0.06, 6.3], ry: PI, act: 'hammer', tool: 'hammer', t0: tWall(xc, 4.5, y) + 0.2, t1: y < 16 ? tWall(xc, 4.5, y + 2) + 0.3 : 43.4 });
// arbotantes
for (const k of [1, 3]) { const x = BX[k], sF = 46.5 + k * 1.3; worker({ p: [x + 0.15, 15.0, 11.3], ry: PI, act: 'hammer', tool: 'hammer', t0: sF + 1.0, t1: sF + 2.9 }); }
// tejado
for (const [x, t0] of [[9, 57.6], [1, 59.2], [-7, 61]]) worker({ p: [x + 0.6, 18.45, 2.3], ry: -PI / 2, act: 'hammer', tool: 'hammer', t0, t1: t0 + 3.6, hat: 1 });
for (const [x, t0] of [[8, 61.6], [2, 63.4], [-5, 65.6]]) worker({ p: [x, 20.3, 4.1], ry: PI, act: 'hammer', tool: 'hammer', t0, t1: t0 + 3 });
for (const x of [19.4, 22.6]) worker({ p: [x, 0, 25.4], ry: PI, act: 'hammer', tool: 'hammer', t0: 56.4, t1: 69.6, hat: 1 });
// bóvedas
[12, 6, 0, -6, -12].forEach((xc, j) => worker({ p: [xc + 0.9, 17.55, 1.1], ry: -2.2, act: 'hammer', tool: 'hammer', t0: NAVE_T(j) + 0.5, t1: NAVE_T(j) + 3.6 }));
for (const j of [1, 3]) worker({ p: [15 - 6 * j - 3, 8.45, 7.2], ry: PI, act: 'hammer', tool: 'hammer', t0: AISLE_T(j) + 0.5, t1: AISLE_T(j) + 3.6 });
// torre, campana y vidrieras
for (const y of [12, 18, 24, 30]) worker({ p: [TC.x + 0.8, y + 0.06, 4.7], ry: PI, act: 'hammer', tool: 'hammer', t0: tTower(0, 0, y) + 0.2, t1: tTower(0, 0, y + 6) + 0.2 });
worker({ p: [-24.5, 0, 8.9], ry: face(-24.5, 8.9, -26.4, 7.6), act: 'dig', tool: 'spade', t0: 87.6, t1: 95, c: TU[1] });
worker({ p: [-28.6, 0, 9.6], ry: face(-28.6, 9.6, -28.6, 7.6), act: 'idle', t0: 87.7, t1: 95, c: TU[5], hat: 4 });
worker({ p: [13.4, 0, 18.5], ry: PI, act: 'plan', t0: 86.8, t1: 96.6, c: TU[4] });
worker({ p: [14.3, 0, 16.3], ry: 0, act: 'plan', t0: 86.9, t1: 96.6, c: TU[6], hat: 5 });
// consagración, frente a la portada del sur
worker({ p: [-6, 0, 12.1], ry: 0, act: 'bless', t0: 99.4, t1: 1e9, c: 0xf1ece0, hat: 2 });
for (const x of [-7.1, -4.9]) worker({ p: [x, 0, 12.0], ry: 0, act: 'idle', t0: 99.45, t1: 1e9, c: 0xf1ece0 });
for (let i = 0; i < 18; i++) {
  const row = Math.floor(i / 6), x = -12 + (i % 6) * 2.1 + row * 0.9, z = 14.6 + row * 1.8;
  worker({ p: [x, 0, z], ry: face(x, z, -6, 12) + (rnd() - 0.5) * 0.3, act: 'idle', t0: 99.5 + i * 0.06, t1: 1e9, hat: [0, 1, 5, 0, 4][i % 5] });
}
}
