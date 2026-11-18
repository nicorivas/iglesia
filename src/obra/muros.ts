// ---------- muros ----------
// Cada muro se levanta sillar a sillar: hiladas de 60 cm, juntas a tresbolillo (cada hilada corre medio
// sillar) y cada pieza baja colgada hasta su cama. Los sillares llevan su propio azar, aparte del de la
// escena, para que el resto del dibujo no cambie si cambia la cantidad de piedras.
import * as THREE from 'three';
import { BOXN, Pieza, archPts, beam, placeShape } from '../motor/geometria';
import { V2, V3 } from '../motor/util';
import { PAINT_T, glassT, tTower, tWall } from './calendario';
import { cimbra } from './cimbra';
import { S, plan } from './escena';
import { CORE, GOLD, IRON, STONE, STONE_B, STONE_D } from './paleta';

import { Cut, Kind, Mode } from '../motor/material';

export let seedB = 91;
export const rndB = () => { seedB = (seedB + 0x6D2B79F5) | 0; let t = Math.imul(seedB ^ (seedB >>> 15), 1 | seedB); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const colB = (hex, j) => new THREE.Color(hex).offsetHSL((rndB() - 0.5) * j * 0.15, 0, (rndB() - 0.5) * j);
// El sillar que se mira de cerca: muro sur de la nave, hilada de 10,8 m, entre el ventanal del tramo
// central y el siguiente. Alrededor, el muro se arma como era: dos caras de sillería y un relleno.
// el sillar del detalle: dónde va y lo que anota la obra al construirlo (posición, hora, color)
export interface Hueco { x0: number; x1: number; z0: number; z1: number; zc: number; ya: number; yb: number; T: number; color: THREE.Color }
export const DET: { split: (c: THREE.Vector3, ya: number) => boolean; slot: (c: THREE.Vector3, ya: number) => boolean; blk: Hueco | null } = { split: (c, ya) => c.x > -1.6 && c.x < 5.7 && ya > 8.9 && ya < 12.1, slot: (c, ya) => Math.abs(c.x - 2.4) < 0.05 && Math.abs(ya - 10.8) < 0.05, blk: null };
// La bóveda que se mira de cerca es la del segundo tramo de la nave (x de 3 a 9). Para verla, el muro sur se
// recorta encima de los arranques, solo mientras dura ese detalle.
export const DETV = { xa: 3, xb: 9, j: 1, cutY: 12.0, sect: (p: THREE.Vector3) => (p.x > DETV.xa - 0.45 && p.x < DETV.xb + 0.45 ? Cut.recorte(DETV.cutY) : 0) };
export function cutIv(iv, a, c) { const out = []; for (const [p, q] of iv) { if (c <= p || a >= q) { out.push([p, q]); continue; } if (a > p) out.push([p, a]); if (c < q) out.push([c, q]); } return out; }
// vano de un muro: centro a lo largo del muro, ancho, desde y hasta qué altura, y qué lleva
export interface Vano { c: number; w: number; ys: number; ye: number; cim?: boolean; glass?: boolean; portal?: boolean }
export interface MuroOpts {
  center?: THREE.Vector3; ext?: boolean; color?: number; t1?: number; cut?: number;
  plinth?: boolean; strings?: number[]; cornice?: boolean; found?: boolean; rope?: boolean;   // zócalo, impostas, cornisa, cimiento, cordel de la traza
  split?: (c: THREE.Vector3, ya: number) => boolean; slot?: (c: THREE.Vector3, ya: number) => boolean;   // muro de tres hojas y sillar del detalle
  sect?: (p: THREE.Vector3) => number; sectU?: number[];                                              // recorte para el detalle de la bóveda
}
export function wall(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, th: number, ops: Vano[], T: (x: number, z: number, y: number) => number, o: MuroOpts = {}) {
  const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
  const d = new V3(dx / L, 0, dz / L), n = new V3(-d.z, 0, d.x);
  const basis = new THREE.Matrix4().makeBasis(d, new V3(0, 1, 0), n);
  const at = (u, y, v = 0) => new V3(x0 + d.x * u + n.x * v, y, z0 + d.z * u + n.z * v);
  const wb = (u0, u1, ya, yb, va, vb, oo) => {
    const v0 = Math.min(va, vb), v1 = Math.max(va, vb), a0 = Math.min(u0, u1), a1 = Math.max(u0, u1);
    const m = basis.clone().scale(new V3(a1 - a0, yb - ya, v1 - v0));
    m.setPosition(at((a0 + a1) / 2, (ya + yb) / 2, (v0 + v1) / 2)); S.add(BOXN, m, oo);
  };
  const ext = o.ext ? th / 2 : 0;
  const CU = (p) => (o.sect && o.sect(p)) || o.cut;        // el recorte del detalle de la bóveda, si la pieza cae en él
  let out = 0;
  if (o.center) { const m = at(L / 2, 0); out = Math.sign(n.x * (m.x - o.center.x) + n.z * (m.z - o.center.z)) || 1; }
  if (o.found !== false) plan.push({ a: at(-ext, 0), b: at(L + ext, 0), th, rope: o.rope !== false });
  const top = (op) => op.ye + 0.866 * op.w;
  const nC = Math.max(1, Math.round((y1 - y0) / 0.6)), hC = (y1 - y0) / nC;
  for (let i = 0; i < nC; i++) {
    const ya = y0 + i * hC, yb = ya + hC;
    let iv = [[-ext, L + ext]];
    for (const op of ops) if (yb > op.ys + 0.01 && ya < top(op) - 0.01) iv = cutIv(iv, op.c - op.w / 2, op.c + op.w / 2);
    for (const [ua, ub] of iv) {
      if (ub - ua < 0.05) continue;
      // cortes cada 1,2 m, corridos medio sillar en las hiladas impares; ninguna pieza de menos de 30 cm
      const off = (i % 2) * 0.6, cuts = [ua];
      for (let u = off + Math.ceil((ua + 0.3 - off) / 1.2) * 1.2; u < ub - 0.3; u += 1.2) cuts.push(u);
      cuts.push(ub);
      for (let k = 0; k < cuts.length - 1; k++) {
        const b0 = cuts[k], b1 = cuts[k + 1], um = (b0 + b1) / 2, c = at(um, ya);
        const T0 = T(c.x, c.z, ya) + 0.004 * um + rndB() * 0.05;
        const base: Pieza = { kind: Kind.Sillar, mode: Mode.Cuelga, t1: o.t1, cut: CU(c), _c: colB(o.color || STONE, 0.05) };
        // las piezas de los extremos (jambas y esquinas) atraviesan el muro; las de en medio, solo si no es la zona del detalle
        if (!(o.split && k > 0 && k < cuts.length - 2 && o.split(c, ya))) { wb(b0, b1, ya, yb, -th / 2, th / 2, { ...base, t0: T0 }); continue; }
        const so = out || 1, fo = 0.5, fi = 0.45, slot = o.slot && o.slot(c, ya);
        wb(b0, b1, ya, yb, -so * th / 2, -so * (th / 2 - fi), { ...base, t0: T0 - 0.12, _c: colB(o.color || STONE, 0.05) });
        wb(b0, b1, ya, yb, so * (th / 2 - fo), so * th / 2, { ...base, t0: T0, mode: slot ? Mode.DeGolpe : Mode.Cuelga });
        wb(b0, b1, ya, yb - 0.1, -so * (th / 2 - fi), so * (th / 2 - fo), { _c: colB(CORE, 0.04), t0: T0 + 0.15, mode: slot ? Mode.DeGolpe : Mode.Crece, t1: o.t1, cut: CU(c) });
        if (slot) {
          const p0 = at(b0, ya, so * (th / 2 - fo)), p1 = at(b1, ya, so * th / 2), q = at(b0, ya, -so * (th / 2 - fi));
          DET.blk = { x0: Math.min(p0.x, p1.x), x1: Math.max(p0.x, p1.x), z0: Math.min(p0.z, p1.z), z1: Math.max(p0.z, p1.z), zc: q.z, ya, yb, T: T0, color: base._c.clone() };
        }
      }
    }
  }
  // molduras del lado de afuera: zócalo, impostas bajo las ventanas y cornisa
  if (out) {
    const mold = (y, hg, pr, color, tt, skip) => {
      let iv = [[-ext - pr, L + ext + pr]];
      for (const op of ops) if (skip(op)) iv = cutIv(iv, op.c - op.w / 2 - (op.portal ? 0.95 : 0), op.c + op.w / 2 + (op.portal ? 0.95 : 0));
      if (o.sectU) iv = iv.flatMap(([p, q]) => { const r = [p, ...o.sectU.filter(u => u > p && u < q), q]; return r.slice(1).map((v, i) => [r[i], v]); });
      for (const [ua, ub] of iv) if (ub - ua > 0.05) {
        const c = at((ua + ub) / 2, y);
        wb(ua, ub, y, y + hg, out * th / 2, out * (th / 2 + pr), { color, kind: Kind.Silleria, t0: tt(c), t1: o.t1, cut: CU(c) });
      }
    };
    if (o.plinth !== false) mold(y0, 0.7, 0.24, STONE_D, (c) => T(c.x, c.z, y0 + 0.2), (op) => op.ys < y0 + 0.7);
    for (const ys of o.strings || []) mold(ys - 0.24, 0.24, 0.2, STONE_B, (c) => T(c.x, c.z, ys), (op) => op.ys < ys && top(op) > ys - 0.24);
    if (o.cornice) mold(y1 - 0.42, 0.42, 0.34, STONE_B, (c) => T(c.x, c.z, y1 - 0.3), () => false);
  }
  for (const op of ops) {
    const h = 0.866 * op.w, pts = archPts(op.w, 12), base = at(op.c, op.ye);
    const tA = T(base.x, base.z, op.ye + h * 0.3);
    const left = new THREE.Shape([...pts.slice(0, 7), new THREE.Vector2(-op.w / 2, h)]);
    const right = new THREE.Shape([...pts.slice(6), new THREE.Vector2(op.w / 2, h)]);
    for (const sh of [left, right]) placeShape(S, sh, base, d, th, { color: o.color || STONE, kind: Kind.Silleria, t0: tA, jitter: 0.03, cut: CU(base) });
    if (op.cim) cimbra(S, pts.map(p => at(op.c + p.x, op.ye + p.y)), op.ye - 0.15, op.ys, th * 0.7, tA - 0.6, tA + 4, n);
    if (op.glass) {
      if (op.w >= 1.9) {                       // tracería: parteluz, dos arquillos y un óculo
        const mo = { color: STONE, kind: Kind.Silleria, t0: tA + 0.8, cut: CU(base) };
        wb(op.c - 0.09, op.c + 0.09, op.ys, op.ye, -th * 0.16, th * 0.16, mo);
        const sub = archPts(op.w / 2 - 0.05, 8);
        for (const sg of [-1, 1]) for (let i = 0; i < sub.length - 1; i++)
          beam(S, at(op.c + sg * op.w / 4 + sub[i].x, op.ye + sub[i].y), at(op.c + sg * op.w / 4 + sub[i + 1].x, op.ye + sub[i + 1].y), th * 0.3, 0.12, { ...mo, side: n });
        const m = basis.clone().scale(new V3(1, 1, th * 0.3 / 0.14)); m.setPosition(at(op.c, op.ye + h * 0.56));
        S.add(new THREE.TorusGeometry(op.w * 0.16, 0.07, 4, 14), m, mo);
      }
      const g = [new THREE.Vector2(-op.w / 2, op.ys - op.ye), new THREE.Vector2(op.w / 2, op.ys - op.ye), ...pts.slice().reverse()];
      const m = basis.clone(); m.setPosition(base);
      S.add(new THREE.ShapeGeometry(new THREE.Shape(g)), m, { color: 0xffffff, kind: Kind.Vidriera, t0: glassT(base.x), pivot: at(op.c, op.ys) });
    }
    if (op.portal) {                           // portada: arquivoltas, tímpano, puertas y gablete
      const ARC = [STONE_B, STONE, STONE_B], PAINT = [0x3d5ea8, 0xb8433a, 0xe2ae45];
      for (let k = 1; k <= 3; k++) {
        const wk = op.w + 0.5 * k, pk = archPts(wk, 14), dep = 0.17 * (k + 1), v = out * (th / 2 + dep / 2);
        for (const [paint, c0, t0, t1] of [[0, ARC[k - 1], tA + 0.2 * k, PAINT_T], [1, PAINT[k - 1], PAINT_T + 0.08 * k, undefined]]) {
          const oo = { color: c0, kind: paint ? Kind.Liso : Kind.Silleria, t0, t1, side: n };
          for (let i = 0; i < pk.length - 1; i++) beam(S, at(op.c + pk[i].x, op.ye + pk[i].y, v), at(op.c + pk[i + 1].x, op.ye + pk[i + 1].y, v), dep, 0.3, { ...oo, pivot: base });
          for (const sg of [-1, 1]) beam(S, at(op.c + sg * wk / 2, op.ys, v), at(op.c + sg * wk / 2, op.ye, v), dep, 0.3, oo);
        }
      }
      wb(op.c - op.w / 2 - 0.05, op.c + op.w / 2 + 0.05, op.ye - 0.4, op.ye, -th * 0.3, th * 0.3, { color: STONE_B, kind: Kind.Silleria, t0: tA });
      const tym = new THREE.Shape(pts);
      placeShape(S, tym, base, d, th * 0.5, { color: STONE, kind: Kind.Silleria, t0: tA + 0.4, t1: PAINT_T });
      placeShape(S, tym, base, d, th * 0.5, { color: 0x3d5a9e, t0: PAINT_T + 0.1 });
      const mand = new THREE.Shape(); mand.absellipse(0, h * 0.45, op.w * 0.13, h * 0.3, 0, Math.PI * 2);
      placeShape(S, mand, at(op.c, op.ye, out * (th * 0.25 + 0.03)), d, 0.06, { color: GOLD, t0: PAINT_T + 0.3 });
      for (const sg of [-1, 1]) wb(op.c + sg * 0.02, op.c + sg * (op.w / 2 - 0.05), op.ys, op.ye - 0.4, -0.1, 0.1, { color: 0x8a5734, kind: Kind.Madera, t0: 96.6 });
      for (const y of [0.7, 1.7, 2.6]) wb(op.c - op.w / 2 + 0.1, op.c + op.w / 2 - 0.1, y, y + 0.1, out * 0.1, out * 0.15, { color: IRON, t0: 96.7 });
      placeShape(S, new THREE.Shape([V2(-2.2, 0), V2(2.2, 0), V2(0, 4.95)]), at(op.c, op.ye + 0.2, out * (th / 2 + 0.08)), d, 0.16, { color: STONE_B, kind: Kind.Silleria, t0: tA + 1.2 });
    }
  }
}

// la planta: tramos de la nave, centro, cabecera y torre
export const BAYS = [-12, -6, 0, 6, 12], CEN = new V3(0, 0, 0);
export const AC = new V3(15, 0, 0), AR = 4.5;
export const APV = [0, 1, 2, 3, 4].map(k => { const a = (-90 + 45 * k) * Math.PI / 180; return new V3(15 + AR * Math.cos(a), 0, AR * Math.sin(a)); });
export const TC = new V3(-18.6, 0, 0), TW = 2.95;
export function construirMuros() {
for (const s of [1, -1]) {
  // nave central: arcos formeros abajo, ventanales altos arriba
  wall(-15, 4.5 * s, 15, 4.5 * s, 0, 18, 1.4, BAYS.flatMap(xc => [
    { c: xc + 15, w: 4.4, ys: 0, ye: 3.8, cim: true },
    { c: xc + 15, w: 2.4, ys: 11, ye: 13.4, cim: true, glass: true }]), tWall, { center: CEN, plinth: false, cornice: true, split: s === 1 ? DET.split : null, slot: s === 1 ? DET.slot : null,
      sect: s === 1 ? DETV.sect : null, sectU: s === 1 ? [DETV.xa - 0.45 + 15, DETV.xb + 0.45 + 15] : null });
  // nave lateral; al sur, la portada en el segundo tramo
  wall(-15, 9.5 * s, 15, 9.5 * s, 0, 9, 1.2, BAYS.map(xc => (s === 1 && xc === -6)
    ? { c: xc + 15, w: 2.6, ys: 0, ye: 3.4, cim: true, portal: true }
    : { c: xc + 15, w: 2.2, ys: 2.6, ye: 5.4, cim: true, glass: true }), tWall, { ext: true, center: CEN, strings: [2.55], cornice: true });
  wall(15, 4.5 * s, 15, 9.5 * s, 0, 9, 1.2, [{ c: 2.5, w: 1.8, ys: 2.6, ye: 5.4, cim: true, glass: true }], tWall, { center: CEN, strings: [2.55], cornice: true });
}
// fachada de los pies
wall(-15, -9.5, -15, 9.5, 0, 9, 1.4, [{ c: 9.5, w: 2.6, ys: 0, ye: 3.2, cim: true }], tWall, { ext: true, center: CEN });
wall(-15, -4.5, -15, 4.5, 9, 18, 1.4, [], tWall, { found: false });
// cabecera poligonal (ábside)
for (let k = 0; k < 4; k++) {
  const a = APV[k], b = APV[k + 1], L = a.distanceTo(b);
  wall(a.x, a.z, b.x, b.z, 0, 18, 1.4, [{ c: L / 2, w: 2.0, ys: 3.5, ye: 10.2, cim: true, glass: true }], tWall, { ext: true, center: AC, strings: [3.45], cornice: true });
}
// torre de los pies, con impostas que marcan sus cuerpos
[[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([a, b, c, d], i) => {
  const ops: Vano[] = [{ c: TW, w: 2.0, ys: 26.5, ye: 28.6 }];
  if (i === 1) ops.push({ c: TW, w: 2.6, ys: 0, ye: 3.2 });
  if (i === 3) ops.push({ c: TW, w: 2.4, ys: 0, ye: 3.0, cim: true });
  wall(TC.x + a * TW, b * TW, TC.x + c * TW, d * TW, 0, 33, 1.3, ops, tTower, { ext: true, found: i !== 1, center: TC, strings: [9, 17.6, 26.2] });
});
}
