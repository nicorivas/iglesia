import * as THREE from 'three';
import { BOXN, Builder, Mx, beam, box, cached, dyn, meshOf } from '../motor/geometria';
import { dynamic } from '../motor/render';
import { V3, rnd } from '../motor/util';
import { STONE, STONE_B, WOOD, WOOD2 } from '../obra/paleta';

import { SMOKE } from '../obra/escena';
import { Kind } from '../motor/material';
let carts = [], hens = [];
// --- carreta de bueyes ---
export function makeCart() {
  const g = new THREE.Group();
  const b = new Builder();
  box(b, -0.75, 0.75, -1.1, 0.75, 1.0, 1.1, { color: WOOD, kind: Kind.Madera });
  for (const x of [-0.75, 0.68]) box(b, x, 1.0, -1.1, x + 0.07, 1.35, 1.1, { color: WOOD2, kind: Kind.Madera });
  box(b, -0.5, 1.0, -0.8, 0.15, 1.5, -0.1, { color: STONE, kind: Kind.Silleria }); box(b, -0.05, 1.0, 0.05, 0.55, 1.45, 0.8, { color: STONE_B, kind: Kind.Silleria });
  beam(b, new V3(0, 0.85, 1.1), new V3(0, 0.95, 2.6), 0.12, 0.12, { color: WOOD2, kind: Kind.Madera });
  box(b, -0.42, 0.75, 2.4, 0.42, 1.55, 4.2, { color: 0xe8ddc8 });           // buey
  box(b, -0.25, 1.15, 4.2, 0.25, 1.6, 4.75, { color: 0xe8ddc8 });
  box(b, -0.36, 1.55, 4.3, 0.36, 1.65, 4.4, { color: 0xd9cfb8 });
  for (const [x, z] of [[-0.3, 2.6], [0.3, 2.6], [-0.3, 4.0], [0.3, 4.0]]) box(b, x - 0.1, 0, z - 0.1, x + 0.1, 0.8, z + 0.1, { color: 0xcfc3ab });
  box(b, -0.5, 1.55, 2.5, 0.5, 1.65, 2.62, { color: WOOD2, kind: Kind.Madera });
  g.add(dyn(b));
  const wg = cached('wheel', (b2) => { b2.add(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2), { color: WOOD2, kind: Kind.Madera }); b2.add(BOXN, Mx(0, 0, 0, 0.2, 1.1, 0.12), { color: WOOD, kind: Kind.Madera }); });
  const wl = meshOf(wg), wr = meshOf(wg); wl.position.set(-0.9, 0.62, 0); wr.position.set(0.9, 0.62, 0); g.add(wl, wr);
  g.userData.wheels = [wl, wr];
  dynamic.add(g); return g;
}
export function updCarts(t, a) {
  for (const c of carts) {
    const on = t > 11 && t < 45;
    const u = (a / 18 + c.ph) % 1, s = on ? Math.min(1, u / 0.04, (1 - u) / 0.04) : 0;
    c.g.visible = s > 0.001; if (!c.g.visible) continue;
    c.g.scale.setScalar(s);
    c.g.position.set(37 - 54 * u, -0.18, 27.5); c.g.rotation.y = -Math.PI / 2;
    for (const w of c.g.userData.wheels) w.rotation.x = 54 * u / 0.62;
  }
}

// --- humo de chimeneas y fuegos: bolitas que suben, crecen y se deshacen ---
export const puffG = cached('puff', (b) => b.add(new THREE.IcosahedronGeometry(0.34, 0), Mx(0, 0, 0), { color: 0xf3f1ee }));
export const puffs = [];
export function updSmoke(t, a) {
  for (const q of puffs) {
    const on = t >= q.t0 && t < q.t1; q.m.visible = on; if (!on) continue;
    const u = (a * 0.22 + q.ph) % 1, k = Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.55 + u * 0.9) * q.s;
    q.m.visible = k > 0.02;
    q.m.position.set(q.p.x + u * 1.1 * q.s, q.p.y + u * 3.2 * q.s, q.p.z - u * 0.6 * q.s);
    q.m.scale.setScalar(Math.max(0.001, k)); q.m.rotation.set(u * 2 + q.rot, q.rot, 0);
  }
}

// --- gallinas que picotean entre las casas ---
export const henG = cached('hen', (b) => {
  box(b, -0.17, 0.2, -0.22, 0.17, 0.48, 0.2, { color: 0xfbf7ee });
  box(b, -0.1, 0.36, -0.34, 0.1, 0.6, -0.18, { color: 0xf0ebe0 });
  box(b, -0.09, 0.46, 0.14, 0.09, 0.66, 0.32, { color: 0xfbf7ee });
  box(b, -0.03, 0.66, 0.16, 0.03, 0.74, 0.3, { color: 0xd23a2c });
  box(b, -0.04, 0.53, 0.32, 0.04, 0.58, 0.42, { color: 0xf0a230 });
  for (const x of [-0.07, 0.07]) box(b, x - 0.02, 0, -0.02, x + 0.02, 0.2, 0.02, { color: 0xf0a230 });
});
export function updHens(t, a) {
  for (const h of hens) {
    const c = (a * 0.7 + h.ph) % 4;
    h.m.rotation.x = c < 0.9 ? Math.max(0, Math.sin(c * Math.PI * 4)) * 0.6 : 0;
    const turn = Math.floor((a * 0.7 + h.ph) / 4);
    h.m.rotation.y = h.ry + Math.sin(turn * 1.7 + h.ph) * 1.4;
    const wob = Math.sin(turn * 2.3 + h.ph) * 0.5;
    h.m.position.set(h.x + wob, 0, h.z + Math.cos(turn * 1.9 + h.ph) * 0.5);
  }
}
export function construirAmbiente() {
  carts = [0, 0.5].map(ph => ({ g: makeCart(), ph }));
for (const [x, y, z, t0, t1, s] of SMOKE) for (let i = 0; i < 4; i++) {
  const m = meshOf(puffG); m.castShadow = false; dynamic.add(m);
  puffs.push({ m, p: new V3(x, y, z), t0, t1, ph: i / 4 + rnd() * 0.1, s, rot: rnd() * 3 });
}
hens = [[-31.4, -15.6], [-30.2, -16.1], [-32.6, -15.3], [-29.4, -15.2], [-37.2, 10.2], [-36.1, 9.6], [27.8, -16.6]].map(([x, z], i) => {
  const m = meshOf(henG); m.position.set(x, 0, z); m.rotation.y = rnd() * 6; dynamic.add(m);
  return { m, x, z, ph: rnd() * 10, ry: m.rotation.y };
});
}
