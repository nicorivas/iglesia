// --- grúa de rueda ---
// La pluma gira sobre el mástil; su punta pasa sobre el sillar del detalle. La soga baja de la punta, corre por
// la pluma y el mástil y se enrolla en el eje de la rueda, donde caminan dos hombres.
import * as THREE from 'three';
import { E } from '../estado';
import { makePerson, pose } from '../gente/persona';
import { BOXN, Builder, Mx, beam, box, cached, dyn, meshOf, segMesh, segTo } from '../motor/geometria';
import { dynamic } from '../motor/render';
import { V3, clamp, ease, easeOB } from '../motor/util';
import { ew } from '../obra/calendario';
import { DET } from '../obra/muros';
import { IRON, ROPE, STONE, TU, WOOD, WOOD2 } from '../obra/paleta';

import { Kind } from '../motor/material';
export const CZ = 13.6, TIPY = 20.85, PICK_Y = 0.12, TONG_HP = 0.95;
// se arman después de los muros: el sillar del detalle toma su lugar y su color de ahí
export let SLOT, RJ, PHI1, BLK, crane, wheel, jib, SILLAR_G, tongs, tongA, tongB, rope, cLoad, treaders;
export const tongArm = (s) => cached(`tong${s}`, (b) => {
  const io = { color: IRON }, cx = s * (BLK.w / 2 + 0.06), cy = 0.36 - TONG_HP, u = new V3(-cx, -cy, 0).normalize();
  beam(b, new V3(cx, cy, s * 0.035), new V3(u.x * 0.55, u.y * 0.55, s * 0.035), 0.06, 0.07, io);
  beam(b, new V3(cx, cy, s * 0.035), new V3(cx - s * 0.11, cy, s * 0.035), 0.06, 0.06, io);
  beam(b, new V3(u.x * 0.55, u.y * 0.55, s * 0.035), new V3(0, 0.62, 0), 0.035, 0.035, io);
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8), new THREE.Matrix4().makeRotationX(Math.PI / 2), io);
});
export function construirGrua() {
SLOT = DET.blk ? new V3((DET.blk.x0 + DET.blk.x1) / 2, DET.blk.ya, (DET.blk.z0 + DET.blk.z1) / 2) : new V3(2.4, 10.8, 4.95);
RJ = Math.hypot(SLOT.x, SLOT.z - CZ); PHI1 = Math.atan2(SLOT.x, SLOT.z - CZ);
BLK = { w: DET.blk ? DET.blk.x1 - DET.blk.x0 : 1.2, h: DET.blk ? DET.blk.yb - DET.blk.ya : 0.6, d: DET.blk ? DET.blk.z1 - DET.blk.z0 : 0.5 };
crane = new THREE.Group(); crane.position.set(0, 0, CZ); dynamic.add(crane);
{
  const b = new Builder(), o = { color: WOOD, kind: Kind.Madera, jitter: 0.05 };
  for (const x of [-1.05, 1.05]) {
    beam(b, new V3(x, 0.15, -0.8), new V3(x, 0.15, 6.4), 0.3, 0.3, o);
    beam(b, new V3(x, 0.15, 1.4), new V3(x, 3.3, 3.2), 0.24, 0.24, o);
    beam(b, new V3(x, 0.15, 5.0), new V3(x, 3.3, 3.2), 0.24, 0.24, o);
    beam(b, new V3(x, 0.15, 2.4), new V3(0, 6.5, 0), 0.2, 0.2, o);
  }
  for (const z of [-0.6, 6.2]) beam(b, new V3(-1.2, 0.3, z), new V3(1.2, 0.3, z), 0.26, 0.26, o);
  beam(b, new V3(0, 0, 0), new V3(0, 21.6, 0), 0.5, 0.5, { ...o, color: WOOD2 });
  beam(b, new V3(0, 0.2, -2.6), new V3(0, 6.5, 0), 0.22, 0.22, o);
  beam(b, new V3(0, 21.0, 0.28), new V3(0, 3.62, 3.2), 0.05, 0.05, { color: ROPE });       // soga del mástil al eje
  box(b, -0.3, 20.85, 0.2, 0.3, 21.25, 0.45, { color: 0x6c7076 });                           // roldana del mástil
  for (const x of [-0.4, 0.4]) box(b, x - 0.08, 0, RJ - 0.38, x + 0.08, PICK_Y, RJ + 0.38, { color: WOOD2, kind: Kind.Madera });   // calces para la piedra
  crane.add(dyn(b));
}
wheel = (() => {
  const b = new Builder(), o = { color: 0xb88a5c, kind: Kind.Madera, jitter: 0.04 }, R = 2.9, N = 16;
  const rim = (x, i) => new V3(x, R * Math.cos(i / N * Math.PI * 2), R * Math.sin(i / N * Math.PI * 2));
  for (let i = 0; i < N; i++) {
    for (const x of [-0.8, 0.8]) beam(b, rim(x, i), rim(x, i + 1), 0.18, 0.22, o);
    beam(b, rim(-0.8, i), rim(0.8, i), 0.14, 0.14, { ...o, color: WOOD2 });
  }
  for (let i = 0; i < 4; i++) for (const x of [-0.8, 0.8]) beam(b, rim(x, i * 2), rim(x, i * 2 + 8), 0.14, 0.14, o);
  beam(b, new V3(-1.3, 0, 0), new V3(1.3, 0, 0), 0.22, 0.22, { ...o, color: WOOD2 });
  b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2), { color: ROPE });   // tambor con la soga enrollada
  for (const x of [-0.3, 0, 0.3]) b.add(new THREE.CylinderGeometry(0.335, 0.335, 0.04, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(x, 0, 0), { color: 0xcdb98a });
  const m = dyn(b); m.position.set(0, 3.3, 3.2); crane.add(m); return m;
})();
jib = new THREE.Group(); jib.position.set(0, 21.3, 0); crane.add(jib);
{
  const b = new Builder(), o = { color: WOOD, kind: Kind.Madera, jitter: 0.05 };
  beam(b, new V3(0, 0, -1.6), new V3(0, 0, RJ + 0.45), 0.36, 0.42, o);
  beam(b, new V3(0, -3.2, 0), new V3(0, 0, 4.6), 0.22, 0.22, o);
  beam(b, new V3(0, 0.1, -1.6), new V3(0, 1.0, 0), 0.18, 0.18, o);
  box(b, -0.45, -0.1, -1.9, 0.45, 0.5, -1.2, { color: STONE, kind: Kind.Silleria });
  box(b, -0.2, -0.5, RJ - 0.2, 0.2, -0.1, RJ + 0.2, { color: 0x6c7076 });
  beam(b, new V3(0, -0.27, 0.3), new V3(0, -0.27, RJ), 0.05, 0.05, { color: ROPE });     // la soga corre bajo la pluma
  jib.add(dyn(b));
}
// el sillar: labrado, con la marca de su cantero en la cara y los agujeros de la tenaza a los costados
SILLAR_G = cached('sillar', (b) => {
  b.add(BOXN, Mx(0, BLK.h / 2, 0, BLK.w, BLK.h, BLK.d), { kind: Kind.Sillar, _c: DET.blk ? DET.blk.color : new THREE.Color(STONE) });
  const mk = { color: 0x8a7458 }, zf = BLK.d / 2 + 0.003;
  box(b, 0.22, 0.18, zf - 0.006, 0.25, 0.42, zf, mk);                                   // marca: una flecha con travesaño
  beam(b, new V3(0.235, 0.42, zf - 0.003), new V3(0.15, 0.32, zf - 0.003), 0.006, 0.03, mk);
  beam(b, new V3(0.235, 0.42, zf - 0.003), new V3(0.32, 0.32, zf - 0.003), 0.006, 0.03, mk);
  box(b, 0.17, 0.24, zf - 0.006, 0.3, 0.27, zf, mk);
  for (const s of [-1, 1]) box(b, s * BLK.w / 2 - 0.004, 0.31, -0.06, s * BLK.w / 2 + 0.004, 0.41, 0.06, { color: 0x5e5246 });
});
// la tenaza: dos brazos de hierro cruzados; cuando la soga tira, las puntas aprietan los agujeros
tongs = new THREE.Group(); crane.add(tongs);
tongA = meshOf(tongArm(1)); tongB = meshOf(tongArm(-1)); tongs.add(tongA, tongB);
{ const r = meshOf(cached('ring', (b) => b.add(new THREE.TorusGeometry(0.1, 0.03, 5, 10), Mx(0, 0.72, 0), { color: IRON }))); tongs.add(r); }
rope = segMesh(false, 0.07); crane.add(rope);
cLoad = meshOf(SILLAR_G); crane.add(cLoad);
// dos hombres caminan dentro de la rueda
treaders = [-0.38, 0.38].map((x, i) => { const g = makePerson(TU[2 + i * 3], i ? 0 : 3); g.position.set(x, 0.43, 3.2); g.rotation.y = Math.PI; g.scale.setScalar(1.25); crane.add(g); return g; });
}
export function craneTarget(t) {
  if (t > 56) return 18.6;
  if (t > 46) return 15.4;
  return clamp(18 * ((t - 22) / 21 - 0.4 * ew(0)) / 0.6, 1, 18.3);
}
export const tipAt = (phi) => new V3(RJ * Math.sin(phi), TIPY, RJ * Math.cos(phi));
// El ciclo de la obra: engancha en el suelo, sube, gira, baja al muro, suelta, vuelve y baja por la siguiente.
export function craneMain(t, a) {
  const c = (((a - E.craneA0) % 12) + 12) % 12 / 12, yTop = 19.4, yT = craneTarget(t);
  let phi = 0, y = PICK_Y, held = true, alpha = 0;
  if (c < 0.12) { y = PICK_Y; alpha = clamp(0.35 - c / 0.06 * 0.35, 0, 0.35); }
  else if (c < 0.4) y = PICK_Y + (yTop - PICK_Y) * ease((c - 0.12) / 0.28);
  else if (c < 0.55) { y = yTop; phi = PHI1 * ease((c - 0.4) / 0.15); }
  else if (c < 0.7) { phi = PHI1; y = yTop + (yT - yTop) * ease((c - 0.55) / 0.15); }
  else if (c < 0.78) { phi = PHI1; y = yT; alpha = clamp((c - 0.74) / 0.04) * 0.35; }
  else if (c < 0.84) { phi = PHI1; held = false; alpha = 0.35; y = yT + (yTop - yT) * ease((c - 0.78) / 0.06); }
  else if (c < 0.92) { held = false; alpha = 0.35; y = yTop; phi = PHI1 * (1 - ease((c - 0.84) / 0.08)); }
  else { held = false; alpha = 0.35; y = yTop + (PICK_Y + 0.1 - yTop) * ease((c - 0.92) / 0.08); }
  const tip = tipAt(phi), hook = new V3(tip.x, y + TONG_HP, tip.z);
  const block = held ? new V3(tip.x, y, tip.z) : (c >= 0.84 ? new V3(0, PICK_Y, RJ) : null);
  return { phi, hook, alpha, block, yaw: held ? 0 : 0 };
}
export let ropeL = null, treadPh = 0, treadV = 0;
export function poseCrane(st, dt) {
  jib.rotation.y = st.phi;
  tongs.position.copy(st.hook); tongs.rotation.set(st.tilt || 0, st.yaw || 0, 0);
  tongA.rotation.z = st.alpha; tongB.rotation.z = -st.alpha;
  // con eslinga (para la madera) no hay tenaza: la soga termina en el gancho, y la carga la pone el detalle
  tongs.visible = !st.sling && st.hook.y < TIPY - 0.3;
  const tip = tipAt(st.phi), ring = st.sling ? st.hook.clone() : new V3(0, 0.72, 0).applyEuler(tongs.rotation).add(st.hook);
  segTo(rope, tip, ring);
  cLoad.visible = !!st.block; if (st.block) { cLoad.position.copy(st.block); cLoad.rotation.set(st.tilt || 0, st.yaw || 0, 0); }
  // la rueda gira lo que la soga se acorta o se alarga; los hombres caminan a ese paso
  const L = tip.distanceTo(ring);
  if (ropeL === null || Math.abs(L - ropeL) > 3) ropeL = L;
  const dL = L - ropeL; ropeL = L;
  wheel.rotation.x = L / 1.1;
  treadPh += dL * 2.6; treadV += (Math.min(1, Math.abs(dL) / Math.max(dt, 1e-3) / 1.2) - treadV) * Math.min(1, dt * 6);
  treaders.forEach((g, i) => {
    const p = (treadPh + i * 1.7) * 2, k = treadV;
    pose(g, { walk: p, stride: 0.5 * k, lean: 0.06 + 0.12 * k, ar: -0.5 + Math.sin(p) * 0.45 * k, al: -0.5 - Math.sin(p) * 0.45 * k });
  });
}
export function updCrane(t, a, dt) {
  const sIn = clamp((t - 23.5) / 0.6), sOut = clamp((t - 69.2) / 0.4);
  const s = (sIn <= 0 ? 0 : easeOB(sIn)) * (1 - sOut);
  crane.visible = s > 0.001; if (!crane.visible) return;
  crane.scale.setScalar(s);
  poseCrane(E.det && E.det.d.crane ? E.det.d.crane(E.det.tau) : craneMain(t, a), dt);
}

