// ---------- casas: zócalo de piedra, revoque, entramado de madera, postigos y chimenea ----------
import * as THREE from 'three';
import { BOXN, Mx, beam, box, placeShape } from '../motor/geometria';
import { V2, V3, clamp, rnd } from '../motor/util';
import { AV, S, SMOKE } from './escena';
import { DARKWIN, PLASTER, ROPE, THATCH, TILE, TILE_D, TIMBER, WOOD, WOOD2 } from './paleta';
import { ICO } from './terreno';

// ry: giro; wall/roof/shut: colores de muro, tejado y postigos; timber: entramado; thatch: techo de paja; chim: chimenea (±1, a qué lado); wood: leña; door: en qué vano va la puerta

import { Kind } from '../motor/material';
export interface CasaOpts { ry?: number; wall?: number; roof?: number; shut?: number; timber?: boolean; thatch?: boolean; chim?: number; wood?: boolean; door?: number }
export function house(x: number, z: number, w: number, d: number, h: number, o: CasaOpts = {}) {
  const ry = o.ry || 0, ca = Math.cos(ry), sa = Math.sin(ry);
  const at = (u, y, v) => new V3(x + u * ca + v * sa, y, z - u * sa + v * ca);
  const Ua = new V3(ca, 0, -sa), Va = new V3(sa, 0, ca);
  const hb = (u0, y0, v0, u1, y1, v1, oo) => { const c = at((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2); S.add(BOXN, Mx(c.x, c.y, c.z, u1 - u0, y1 - y0, v1 - v0, ry), oo); };
  const hw = w / 2, hd = d / 2, wall = o.wall ?? PLASTER, sh = o.shut ?? 0x5d87ad;
  AV(at(-hw - 1, 0, -hd - 1).x, at(-hw - 1, 0, -hd - 1).z, at(hw + 1, 0, hd + 1).x, at(hw + 1, 0, hd + 1).z);
  hb(-hw - 0.1, 0, -hd - 0.1, hw + 0.1, 0.55, hd + 0.1, { color: 0xcfc1a5, kind: Kind.Silleria });
  hb(-hw, 0.55, -hd, hw, h, hd, { color: wall });
  const rh = d * 0.6, k = rh / hd, ov = 0.45, rt = o.thatch ? 0.5 : 0.26;
  placeShape(S, new THREE.Shape([V2(-hd, 0), V2(hd, 0), V2(0, rh)]), at(0, h, 0), Va.clone(), w, { color: wall });
  for (const s of [1, -1]) beam(S, at(0, h - k * ov + rt * 0.55, s * (hd + ov)), at(0, h + rh + rt * 0.55, 0), w + 2 * ov, rt,
    { color: o.thatch ? THATCH : (o.roof ?? TILE), kind: o.thatch ? Kind.Liso : Kind.Teja, side: Ua });
  beam(S, at(-hw - ov - 0.05, h + rh + rt + 0.1, 0), at(hw + ov + 0.05, h + rh + rt + 0.1, 0), 0.4, 0.3, { color: o.thatch ? 0xbf9746 : TILE_D, side: Va });
  // cuatro fachadas: s recorre la fachada, off es cuánto sobresale
  const faces = [
    { L: w, P: (s, y, off) => at(s, y, hd + off), out: Va },
    { L: d, P: (s, y, off) => at(hw + off, y, -s), out: Ua, gable: true },
    { L: w, P: (s, y, off) => at(-s, y, -hd - off), out: Va.clone().negate() },
    { L: d, P: (s, y, off) => at(-hw - off, y, s), out: Ua.clone().negate(), gable: true },
  ];
  const ym = 0.55 + (h - 0.55) * 0.5;
  faces.forEach((f, fi) => {
    const n = Math.max(2, Math.round(f.L / 1.5)), step = f.L / n, B = (s0, y0, s1, y1, dep, ht, c, off) => beam(S, f.P(s0, y0, off), f.P(s1, y1, off), dep, ht, { color: c, kind: c === TIMBER ? Kind.Madera : Kind.Liso, side: f.out });
    if (o.timber) {
      for (let i = 0; i <= n; i++) { const s = clamp(-f.L / 2 + i * step, -f.L / 2 + 0.1, f.L / 2 - 0.1); B(s, 0.55, s, h, 0.1, 0.2, TIMBER, 0.04); }
      for (const y of [0.62, ym, h - 0.08]) B(-f.L / 2, y, f.L / 2, y, 0.1, 0.16, TIMBER, 0.05);
      B(-f.L / 2 + 0.1, 0.62, -f.L / 2 + step - 0.1, ym, 0.1, 0.14, TIMBER, 0.05);
      B(f.L / 2 - 0.1, 0.62, f.L / 2 - step + 0.1, ym, 0.1, 0.14, TIMBER, 0.05);
      if (f.gable) { B(0, h, 0, h + rh - 0.2, 0.1, 0.18, TIMBER, 0.04); B(-hd * 0.5, h, 0, h + rh * 0.55, 0.1, 0.14, TIMBER, 0.04); B(hd * 0.5, h, 0, h + rh * 0.55, 0.1, 0.14, TIMBER, 0.04); }
    }
    const win = (s, yc) => {
      B(s - 0.29, yc, s + 0.29, yc, 0.08, 0.66, DARKWIN, 0.03);
      for (const g of [-1, 1]) B(s + g * 0.3, yc, s + g * 0.62, yc, 0.07, 0.7, sh, 0.06);
      B(s - 0.4, yc - 0.4, s + 0.4, yc - 0.4, 0.16, 0.1, 0xdcd0b6, 0.08);
    };
    const yc = o.timber ? ym + (h - ym) * 0.5 : 0.55 + (h - 0.55) * 0.56;
    if (fi === 0) {
      const di = o.door ?? Math.floor(n / 2), sd = -f.L / 2 + (di + 0.5) * step;
      B(sd - 0.56, 1.02, sd + 0.56, 1.02, 0.1, 2.04, 0xdcd0b6, 0.08);
      B(sd - 0.42, 0.95, sd + 0.42, 0.95, 0.06, 1.84, 0x7d4f2d, 0.14);
      B(sd - 0.62, 0.06, sd + 0.62, 0.06, 0.55, 0.12, 0xcfc1a5, 0.32);
      for (let i = 0; i < n; i++) if (i !== di) win(-f.L / 2 + (i + 0.5) * step, yc);
    } else if (fi === 1 || fi === 2) win(0, yc);
    if (f.gable && !o.timber) B(-0.2, h + rh * 0.38, 0.2, h + rh * 0.38, 0.06, 0.3, DARKWIN, 0.03);
  });
  if (o.chim) {
    const p = at(o.chim * hw * 0.55, 0, -hd * 0.35), y0 = h + rh * 0.3, y1 = h + rh + 1.0;
    box(S, p.x - 0.32, y0, p.z - 0.32, p.x + 0.32, y1, p.z + 0.32, { color: 0xc5b597, kind: Kind.Silleria });
    box(S, p.x - 0.4, y1, p.z - 0.4, p.x + 0.4, y1 + 0.16, p.z + 0.4, { color: 0x8f8270 });
    SMOKE.push([p.x, y1 + 0.3, p.z, -1e4, 1e9, 0.7]);
  }
  if (o.wood) for (let i = 0; i < 7; i++) {                  // leña apilada junto a la casa
    const p = faces[1].P(-hd + 0.6 + (i % 4) * 0.4 + (i > 3 ? 0.2 : 0), 0, 0.35);
    beam(S, p.clone().add(Ua.clone().multiplyScalar(-0.0)).setY(0.18 + (i > 3 ? 0.34 : 0)), p.clone().addScaledVector(Ua, 0.9).setY(0.18 + (i > 3 ? 0.34 : 0)), 0.34, 0.34, { color: i % 2 ? WOOD : WOOD2, kind: Kind.Madera });
  }
}
export function construirPueblo() {
house(-34, -19, 5.6, 4.2, 3.3, { timber: true, chim: 1 });
house(-26.5, -21, 4.4, 3.8, 2.8, { wall: 0xf0d9a6, roof: 0xbd5a3e, shut: 0x6b9a57, chim: -1 });
house(-35.2, -9.8, 4.8, 4.2, 3.0, { ry: Math.PI / 2, wall: 0xf3dacb, shut: 0xb2594a, chim: 1, wood: true });
house(-28.4, -13.2, 3.8, 3.4, 2.6, { thatch: true, timber: true });
house(-35, -1.5, 4.4, 3.8, 3.1, { timber: true, shut: 0x6b9a57 });
house(29.5, -21, 5.6, 4.2, 3.4, { timber: true, chim: -1, shut: 0xb2594a, wood: true });
house(31.8, -13.5, 4, 3.6, 2.8, { ry: Math.PI / 2, wall: 0xf0d9a6, shut: 0x5d87ad });

// pozo
{
  const x = -30.5, z = -6.5; AV(x - 1.6, z - 1.6, x + 1.6, z + 1.6);
  S.add(new THREE.CylinderGeometry(0.85, 0.92, 0.9, 10), Mx(x, 0.45, z), { color: 0xc9bea9, kind: Kind.Silleria });
  S.add(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 10), Mx(x, 0.86, z), { color: 0x4a70a8 });
  for (const s of [-1, 1]) beam(S, new V3(x + s * 0.78, 0.6, z), new V3(x + s * 0.78, 2.1, z), 0.14, 0.14, { color: WOOD2, kind: Kind.Madera });
  beam(S, new V3(x - 0.95, 1.85, z), new V3(x + 0.95, 1.85, z), 0.1, 0.1, { color: WOOD, kind: Kind.Madera });
  for (const s of [-1, 1]) beam(S, new V3(x, 2.05, z + s * 0.75), new V3(x, 2.55, z), 1.9, 0.12, { color: TILE, kind: Kind.Teja, side: new V3(1, 0, 0) });
  beam(S, new V3(x, 1.85, z), new V3(x, 1.2, z), 0.03, 0.03, { color: ROPE });
  box(S, x - 0.16, 0.95, z - 0.16, x + 0.16, 1.25, z + 0.16, { color: WOOD2, kind: Kind.Madera });
}
// huerto con cerca
{
  const x0 = -38.4, x1 = -32.8, z0 = 3.6, z1 = 8.2; AV(x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.6);
  box(S, x0 + 0.2, 0, z0 + 0.2, x1 - 0.2, 0.1, z1 - 0.2, { color: 0x8c5e3c });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
    const x = x0 + 0.75 + i * 0.6, z = z0 + 0.75 + r * 1.05;
    S.add(ICO, Mx(x, 0.24, z, 0.24, 0.2, 0.24, rnd() * 3), { color: r % 2 ? 0x7fb153 : 0x5f9a4a, jitter: 0.04 });
  }
  const posts = [];
  for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 5) posts.push([x, z0], [x, z1]);
  for (let z = z0 + (z1 - z0) / 4; z < z1 - 0.01; z += (z1 - z0) / 4) posts.push([x0, z], [x1, z]);
  for (const [x, z] of posts) beam(S, new V3(x, 0, z), new V3(x, 0.95, z), 0.12, 0.12, { color: 0x9c7650, kind: Kind.Madera });
  for (const y of [0.4, 0.78]) {
    beam(S, new V3(x0, y, z0), new V3(x1, y, z0), 0.06, 0.08, { color: 0xb08a60, kind: Kind.Madera });
    beam(S, new V3(x0, y, z1), new V3(x0 + 2.2, y, z1), 0.06, 0.08, { color: 0xb08a60, kind: Kind.Madera });
    beam(S, new V3(x0 + 3.4, y, z1), new V3(x1, y, z1), 0.06, 0.08, { color: 0xb08a60, kind: Kind.Madera });
    beam(S, new V3(x0, y, z0), new V3(x0, y, z1), 0.06, 0.08, { color: 0xb08a60, kind: Kind.Madera });
    beam(S, new V3(x1, y, z0), new V3(x1, y, z1), 0.06, 0.08, { color: 0xb08a60, kind: Kind.Madera });
  }
}
// almiar
{
  const x = -24.4, z = -24; AV(x - 1.5, z - 1.5, x + 1.5, z + 1.5);
  S.add(new THREE.CylinderGeometry(1.0, 1.1, 1.1, 9), Mx(x, 0.55, z), { color: 0xe3c159 });
  S.add(new THREE.ConeGeometry(1.15, 1.3, 9), Mx(x, 1.75, z), { color: 0xd4ae48 });
  beam(S, new V3(x, 2.2, z), new V3(x, 2.7, z), 0.08, 0.08, { color: WOOD2, kind: Kind.Madera });
}
}
