import * as THREE from 'three';
import { Detalle, Rotulo } from './detalle';
import { guion } from './guion';
import { aparece, espera, martilla, recibe } from '../gente/acciones';
import { basketGeo, rubGeo } from './utileria';
import { makePerson, pose, torsoDe } from '../gente/persona';
import { Builder, Mx, P, beam, box, cached, meshOf, segMesh, segTo } from '../motor/geometria';
import { Cut, Kind, Mode, U, depthMat, mat } from '../motor/material';
import { dynamic } from '../motor/render';
import { V2, V3, W, clamp, fc, rnd, seg, sm } from '../motor/util';
import { haunchFill, vaultGen } from '../obra/bovedas';
import { NAVE_T } from '../obra/calendario';
import { DETV } from '../obra/muros';
import { GOLD, TU, WOOD, WOOD2 } from '../obra/paleta';
import { PASOS_BOVEDA } from '../textos';

export function construirBoveda(): Detalle {

// ---------- de cerca: cómo se cerraba una bóveda ----------
// El segundo tramo de la nave, de la cimbra al descimbrado. Mientras dura, el muro sur se recorta sobre los arranques,
// el tramo de la obra se esconde y lo reemplaza esta copia, armada con el mismo generador pero con el reloj del
// detalle (uTime2). La obra sigue avanzando despacio por detrás: cuando el detalle termina, ese tramo ya está
// cerrado y descimbrado en la obra, y la copia calza con él.
const VX = { xa: DETV.xa, xb: DETV.xb, za: -4.5, zb: 4.5, ys: 13, r: 4.5, xc: (DETV.xa + DETV.xb) / 2, hx: (DETV.xb - DETV.xa) / 2, hz: 4.5 };
const VP = (u, v, dy = 0) => new V3(VX.xc + u * VX.hx, VX.ys + VX.r * Math.max(P(u), P(v)) + dy, v * VX.hz);
const Pinv = (y) => Math.sqrt(Math.max(0, 4 - 3 * y * y)) - 1;          // la s donde P(s) = y
const DV_T0 = NAVE_T(DETV.j) - 0.1, DV_T1 = NAVE_T(DETV.j) + 4.6 + 0.4, DV_DUR = 46;
// las fases del detalle, una por paso de la ficha (los textos, en PASOS_BOVEDA)
const G = guion({ tablado: 0, clave: 4.5, cimbras: 9, nervios: 14, plementeria: 22, senos: 31, descimbrar: 35, tramo: 42 }, DV_DUR), { T } = G;
const PLAT_Y = 12.48;

// --- la bóveda del detalle: misma geometría y color que la de la obra, otros tiempos ---
const vdetG = new THREE.Group(); vdetG.visible = false; dynamic.add(vdetG);
const VM = (b) => { const m = new THREE.Mesh(b.geometry(), mat); m.customDepthMaterial = depthMat; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; vdetG.add(m); return m; };
const VTIMES = {
  rib: (h, i) => i === 0 ? -1e4 : T('nervios', 0.4) + 1.25 * (i - 1) + 0.12 * h,      // el enjarje ya está: se hizo con el muro
  tra: (i, N) => T('nervios', 0.3) + 1.15 * Math.min(i, N - 1 - i),
  web: (cy) => T('plementeria') + 8.2 * (cy - VX.ys) / VX.r,
};
const VB = new Builder(), FB2 = new Builder();
const VR = vaultGen(VB, VX.xa, VX.xb, VX.za, VX.zb, VX.ys, VX.r, 0.36, VTIMES, { seed: 100 + DETV.j, cut: Cut.Eje, mode: Mode.DetalleCrece, hang: true });
haunchFill(FB2, VX.xa, VX.xb, VX.za, VX.zb, VX.ys, VX.r, -1e4, { cut: Cut.Eje, mode: Mode.DetalleCrece }, VR);
VM(VB); const vFill = VM(FB2);
// cimbras sobre el tablado: solera, pies derechos y el arco, de los extremos hacia arriba; después se retiran
const CBd = new Builder(), PBd = new Builder();
function cimbraD(B, pts, baseY, w, t0, tOut) {
  const o = (t, c = WOOD) => ({ color: c, kind: Kind.Madera, jitter: 0.05, t0: t, t1: tOut + rnd() * 0.5, cut: Cut.Eje, mode: Mode.DetalleCrece });
  const dn = new V3(0, -0.28, 0), n = pts.length - 1;
  beam(B, pts[0].clone().setY(baseY), pts[n].clone().setY(baseY), w * 0.9, 0.24, o(t0, WOOD2));
  for (let i = 2, k = 0; i < n - 1; i += 2, k++) { const p = pts[i]; if (i !== n / 2 && p.y - 0.3 > baseY + 0.2) beam(B, p.clone().setY(baseY), p.clone().add(dn), w * 0.7, 0.16, o(t0 + 0.3 + 0.1 * k)); }
  for (let i = 0; i < n; i++) beam(B, pts[i].clone().add(dn), pts[i + 1].clone().add(dn), w, 0.2, o(t0 + 0.9 + 0.22 * Math.min(i, n - 1 - i)));
}
const DIAG = [1, -1].map(sg => { const pts = []; for (let i = 0; i <= 12; i++) { const q = -1 + 2 * i / 12; pts.push(VP(q, q * sg, -0.12)); } return pts; });
DIAG.forEach((pts, k) => cimbraD(CBd, pts, VX.ys - 0.25, 0.3, T('cimbras', 0.2) + 1.2 * k, T('descimbrar', 5) + 0.3 * k));
const TRA = []; for (let i = 0; i <= 12; i++) { const v = -1 + 2 * i / 12; TRA.push(new V3(VX.xa, VX.ys + VX.r * P(v) - 0.13, v * VX.hz)); }
cimbraD(CBd, TRA, VX.ys - 0.25, 0.3, T('cimbras', 3.2), T('descimbrar', 5.6));
// el puntal: sostiene la clave a su altura exacta antes de que lleguen los nervios
beam(CBd, W(VX.xc, PLAT_Y, 0), W(VX.xc, VX.ys + VX.r - 0.36 * 0.65 - 0.02, 0), 0.28, 0.28, { color: WOOD2, kind: Kind.Madera, t0: T('tablado', 2.6), t1: T('descimbrar', 5.3), cut: Cut.Eje, mode: Mode.DetalleCrece });
const vCim = VM(CBd);
// el tablado: vigas metidas en los mechinales y tablones encima
for (const [x, t] of [[VX.xa + 0.2, T('tablado', 0.6)], [VX.xc, T('tablado', 0.8)], [VX.xb - 0.25, T('tablado', 1)]]) box(PBd, x - 0.14, PLAT_Y - 0.36, -4.4, x + 0.14, PLAT_Y - 0.08, 4.4, { color: WOOD2, kind: Kind.Madera, t0: t, t1: T('descimbrar', 6.6), cut: Cut.Eje, mode: Mode.DetalleCrece });
for (let k = 0; k < 9; k++) { const z0 = -3.78 + k * 0.84; box(PBd, VX.xa - 0.25, PLAT_Y - 0.08, z0 + 0.02, VX.xb - 0.05, PLAT_Y, z0 + 0.8, { color: 0xcda070, kind: Kind.Madera, jitter: 0.05, t0: T('tablado', 1.1) + 0.13 * k, t1: T('descimbrar', 6.2) + 0.08 * k, cut: Cut.Eje, mode: Mode.DetalleCrece }); }
VM(PBd);
// cuñas bajo las soleras: un par de cuñas encontradas; al descimbrar, una sale a golpes
const WEDGE_G = cached('wedge', (b) => {
  const sh = new THREE.Shape([V2(-0.25, 0), V2(0.25, 0), V2(-0.25, 0.075)]);
  b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }), Mx(0, 0, -0.11), { color: 0x7a5236, kind: Kind.Madera, cut: Cut.Eje });
  b.add(new THREE.ExtrudeGeometry(new THREE.Shape([V2(0.25, 0.15), V2(-0.25, 0.15), V2(0.25, 0.075)]), { depth: 0.22, bevelEnabled: false }), Mx(0, 0, -0.11), { color: 0x9a6a44, kind: Kind.Madera, cut: Cut.Eje });
});
const WEDGES = [];
DIAG.forEach((pts) => { const A = pts[0], Z = pts[12]; for (const f of [0.12, 0.88]) WEDGES.push({ p: new V3(A.x + (Z.x - A.x) * f, PLAT_Y, A.z + (Z.z - A.z) * f), dir: new V3(Z.x - A.x, 0, Z.z - A.z).normalize() }); });
for (const z of [-3.55, 3.55]) WEDGES.push({ p: new V3(VX.xa, PLAT_Y, z), dir: new V3(0, 0, 1) });
WEDGES.forEach((w, i) => { w.m = meshOf(WEDGE_G); w.m.position.copy(w.p); w.m.rotation.y = Math.atan2(-w.dir.z, w.dir.x); w.t0 = T('cimbras', 3.6) + i * 0.12; w.out = T('descimbrar', 1.6) + (w.p.z < 0 ? 0 : 0.5) + (i % 2) * 0.6; vdetG.add(w.m); });
// la clave se sube primero y queda sobre el puntal
const vKey = meshOf(cached('vkey', (b) => b.add(new THREE.CylinderGeometry(0.54, 0.54, 0.47, 8), Mx(0, 0, 0), { color: GOLD, cut: Cut.Eje }))); vdetG.add(vKey);
const vRope = segMesh(false, 0.06); vdetG.add(vRope);
// cascote que cae de la espuerta a los riñones
const VRUB = [];
for (let i = 0; i < 8; i++) {
  const m = meshOf(rubGeo(i % 3)); vdetG.add(m);
  VRUB.push({ m, end: new V3(8.15 + (i % 3) * 0.25, 15.6 + Math.floor(i / 3) * 0.2, -3.25 - (i % 2) * 0.3), t0: T('senos', 1.2) + (i % 4) * 0.12 + (i > 3 ? 1.4 : 0), r: rnd() * 6 });
}
// la gente: dos carpinteros, cuatro canteros (uno por esquina) y un peón con la espuerta
const CARP = [TU[3], TU[6]].map((c) => { const g = makePerson(c, 1, 'hammer'); vdetG.add(g); return g; });
const MASONS = [[1, 1, 0x8f6fc0], [1, -1, TU[1]], [-1, 1, TU[0]], [-1, -1, TU[4]]].map(([a, b, c]) => {
  const g = makePerson(c, b > 0 ? 1 : 0, 'hammer'), board = meshOf(cached('board', (bb) => box(bb, -0.65, -0.06, -0.24, 0.65, 0, 0.24, { color: 0xcda070, kind: Kind.Madera })));
  vdetG.add(g, board); return { g, board, a, b };
});
const vLab = makePerson(TU[5], 4, null); vdetG.add(vLab);
const vBasket = meshOf(basketGeo()); vdetG.add(vBasket);

function updVault(tau, a) {
  // corte por el eje de la nave mientras se descimbra, para ver la cimbra bajo la bóveda
  const cut = sm(seg(tau, T('descimbrar'), T('descimbrar', 1))) * (1 - sm(seg(tau, T('descimbrar', 6.4), T('tramo', 0.4))));
  U.uZCut.value = cut > 0.001 ? 4.7 - 4.7 * cut : 1e5;
  // relleno de los riñones: sube desde los arranques
  const f = sm(seg(tau, T('senos', 0.8), T('senos', 3.8)));
  vFill.visible = f > 0.002; vFill.scale.set(1, Math.max(0.001, f), 1); vFill.position.y = VX.ys * (1 - f);
  // la cimbra baja unos centímetros cuando salen las cuñas
  vCim.position.y = -0.12 * sm(seg(tau, T('descimbrar', 3.4), T('descimbrar', 4.3)));
  for (const w of WEDGES) {
    const s = aparece(tau, w.t0, w.out + 0.9), k = sm(seg(tau, w.out, w.out + 0.5));
    w.m.visible = s > 0.002; w.m.scale.setScalar(s);
    w.m.position.copy(w.p).addScaledVector(w.dir, -0.55 * k);
  }
  // la clave: baja colgada, la ajustan a golpes y la soga se va
  const kd = sm(seg(tau, T('clave', 0.5), T('clave', 2.9))), sway = 0.08 * Math.sin(tau * 2.2) * (1 - kd);
  vKey.visible = tau >= T('clave', 0.5); vKey.position.set(VX.xc + sway, VX.ys + VX.r + 4.5 * (1 - kd), 0);
  const ropeUp = sm(seg(tau, T('clave', 3.3), T('clave', 4.3)));
  vRope.visible = tau >= T('clave', 0.5) && tau < T('clave', 4.3); if (vRope.visible) segTo(vRope, vKey.position.clone().add(W(0, 0.24 + 4 * ropeUp, 0)), W(VX.xc, 32, 0));
  for (const r of VRUB) {
    const u = seg(tau, r.t0, r.t0 + 0.5); r.m.visible = u > 0 && tau < T('descimbrar');
    if (!r.m.visible) continue;
    const st = vLab.position.clone().add(W(0.55, 1.4, -0.55));
    r.m.position.lerpVectors(st, r.end, u); r.m.position.y += Math.sin(Math.PI * u) * 0.3 * (1 - u); r.m.rotation.set(r.r + u * 3, r.r, u * 2);
  }
  // carpinteros: arman el tablado, el puntal y las cimbras, reciben la clave y, al final, aflojan la cimbra
  const cOn = tau < T('nervios', 6) ? aparece(tau, T('tablado', 0.4), T('cimbras', 4.8)) : aparece(tau, T('descimbrar', 0.4), T('descimbrar', 6.6));
  const cPos = tau < T('nervios', 6) ? [W(4.85, PLAT_Y, -1.15), W(7.15, PLAT_Y, 1.15)] : [W(4.45, PLAT_Y, -2.7), W(7.55, PLAT_Y, -2.7)];
  const cLook = tau < T('nervios', 6) ? [W(6, 13, 0), W(6, 13, 0)] : [WEDGES[0].p, WEDGES[3].p];
  CARP.forEach((g, i) => {
    g.visible = cOn > 0.002; g.scale.setScalar(1.25 * cOn); g.position.copy(cPos[i]); g.rotation.y = fc(cPos[i], cLook[i]);
    const busy = tau < T('nervios', 6) ? (tau > T('tablado', 1.4) && tau < T('clave', 0.3)) || (tau > T('cimbras', 0.4) && tau < T('cimbras', 4.6)) : (tau > T('descimbrar', 1.4) && tau < T('descimbrar', 3.4));
    if (busy) martilla(g, a, i * 1.7, tau < T('nervios', 6) ? 0.15 : 0.45);
    else if (tau > T('clave', 1.1) && tau < T('clave', 3.1)) recibe(g);   // reciben la clave
    else espera(g);
  });
  // canteros: cada uno sube con su nervio, se junta con los otros en la clave y después tiende la plementería
  const front = clamp((tau - T('nervios', 0.4)) / 1.25 + 1, 0, 6), webH = VX.ys + VX.r * clamp((tau - T('plementeria')) / 8.2);
  MASONS.forEach((m, i) => {
    const s = aparece(tau, T('cimbras', 4.8) + i * 0.12, T('senos', 0.2));
    m.g.visible = m.board.visible = s > 0.002; m.g.scale.setScalar(1.25 * s);
    if (!m.g.visible) return;
    let q, y, look;
    if (tau < T('plementeria')) { q = Math.max(0.3, 1 - (front + 0.4) / 6); const F = VP(m.a * q, m.b * q); y = Math.max(PLAT_Y, F.y - 1.55); look = F; }
    else { const hy = clamp((webH - 0.7 - VX.ys) / VX.r, 0, 1); q = Math.min(0.82, Math.max(0.12, Pinv(hy))); y = VX.ys + VX.r * P(q); look = W(VX.xc, y + 0.5, 0); }
    const F = VP(m.a * q, m.b * q), pos = W(F.x - m.a * (tau < T('plementeria') ? 0.75 : 0.35), y, F.z - m.b * (tau < T('plementeria') ? 0.2 : 0.35));
    m.g.position.copy(pos); m.g.rotation.y = fc(pos, look);
    m.board.position.copy(pos); m.board.rotation.y = m.g.rotation.y; m.board.visible = m.g.visible && y > PLAT_Y + 0.05 && tau < T('plementeria');
    const busy = tau < T('plementeria') ? (tau > T('nervios', 0.6) && front < 6) : (tau > T('plementeria', 0.3) && tau < T('plementeria', 8.6));
    if (busy) martilla(m.g, a, i * 1.3, 0.3); else espera(m.g, 0.05, -0.2);
  });
  // el peón echa el cascote sobre los riñones del lado noreste
  const lp = W(7.55, VX.ys + VX.r * P(0.49), -2.2), ls = aparece(tau, T('senos'), T('descimbrar', 0.2));
  vLab.visible = ls > 0.002; vLab.scale.setScalar(1.25 * ls); vLab.position.copy(lp); vLab.rotation.y = fc(lp, W(9, 0, -4.5));
  const tip = sm(seg(tau, T('senos', 1), T('senos', 1.4))) * (1 - sm(seg(tau, T('senos', 1.9), T('senos', 2.3)))) + sm(seg(tau, T('senos', 2.4), T('senos', 2.8))) * (1 - sm(seg(tau, T('senos', 3.3), T('senos', 3.7))));
  pose(vLab, { lean: 0.25 * tip, ar: -1.0 - 0.4 * tip, al: -1.0 - 0.4 * tip });
  vBasket.visible = vLab.visible; vLab.updateMatrixWorld(true);
  vBasket.position.copy(torsoDe(vLab).localToWorld(W(0, 0.10 + 0.25 * tip, 0.48))); vBasket.rotation.set(0, vLab.rotation.y, 0); vBasket.rotateX(1.7 * tip); vBasket.scale.setScalar(ls);
}

const VLABELS: Rotulo[] = [
  ['Enjarje: se levantó con el muro', () => W(VX.xb - 0.25, 13.7, 4.05), T('tablado', 0.8), T('tablado', 4.4)],
  ['Tablado', () => W(4.1, PLAT_Y, 2.2), T('tablado', 1.2), T('tablado', 3.8)],
  ['Puntal', () => W(VX.xc, 15.2, 0), T('tablado', 3), T('clave', 0.7)],
  ['La clave va primero, sobre el puntal', () => vKey.position.clone().add(W(0, 0.35, 0)), T('clave', 1.9), T('cimbras', 0.6)],
  ['Cimbra: el molde de cada nervio', () => W(VX.xc + 0.6, 16.6, 0.6), T('cimbras', 2), T('nervios')],
  ['Dovela', () => VP(0.5, 0.5, 0.15), T('nervios', 2.6), T('nervios', 7.2)],
  ['Arco fajón', () => W(VX.xa, VX.ys + VX.r * P(0.55), 0.55 * VX.hz), T('nervios', 3.4), T('nervios', 7.8)],
  ['Plementería: piedra delgada y liviana', () => VP(-0.35, -0.55, 0.05), T('plementeria', 1.5), T('senos')],
  ['Senos: cascote y argamasa', () => W(8.3, VX.ys + 0.73 * VX.r, -3.3), T('senos', 1.4), T('descimbrar', 0.4)],
  ['Se afloja la cimbra', () => WEDGES[0].p.clone().add(W(0, 0.2, 0)), T('descimbrar', 1.4), T('descimbrar', 3.4)],
  ['La cimbra baja y la bóveda queda sola', () => W(VX.xc, 16.4, -1.2), T('descimbrar', 3.6), T('descimbrar', 5.8)],
  ['La cimbra del tramo siguiente', () => W(0, 16.6, 0), T('tramo', 0.6), DV_DUR],
];
// la cámara mira más desde arriba que en la obra, para ver la bóveda por encima del muro sur
const VDIR = new V3(1, 1.6, 1.1).normalize();
function vaultFrame(tau) {
  const low = sm(seg(tau, T('senos', 3.6), T('descimbrar', 0.6))) * (1 - sm(seg(tau, T('descimbrar', 6.6), T('tramo', 0.6)))), out = sm(seg(tau, T('tramo', 0.4), T('tramo', 3)));
  const c = W(VX.xc, 15.2 - 0.9 * low, 0.2).lerp(W(3.0, 15.4, 0), out);
  return { c, dir: VDIR, w: (17 - 2 * low) * (1 + 0.45 * out), h: (12.5 - 1.5 * low) * (1 + 0.45 * out) };
}
function nearVault(w) {
  const pts = w.path ? w.path : [w.g.position];
  return pts.some(p => p.x > VX.xa - 1 && p.x < VX.xb + 1 && p.y > 10 && Math.abs(p.z) < 5);
}
return { key: 'boveda', stage: 5, title: 'De cerca: cómo se cerraba una bóveda', tDet: DV_T0, tEnd: DV_T1, dur: DV_DUR, steps: G.pasos(PASOS_BOVEDA), labels: VLABELS,
  group: vdetG, update: updVault, frame: vaultFrame, near: nearVault, hide: 1, notch: true, seen: false,
  src: ['rabasa2007', 'perez2016', 'voigts2021', 'tracing', 'james1989'] };
}
