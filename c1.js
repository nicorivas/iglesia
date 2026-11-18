
// ---------- calendario de la obra (segundos de animación) ----------
// Muros: suben de la cabecera (este, x alto) hacia los pies (oeste), hilada a hilada.
const ew = (x) => clamp((16 - x) / 38);
const tWall = (x, z, y) => 22 + 21 * (0.6 * Math.min(1, y / 18) + 0.4 * ew(x));
const tTower = (x, z, y) => (y < 9 ? tWall(x, z, y) : 86.5 + 8.5 * (y - 9) / 24);
const glassT = (x) => 87.6 + 7 * ew(x) + rnd() * 0.6;
const PAINT_T = 98.4;

// ---------- paleta ----------
const STONE = 0xecdbba, STONE_B = 0xdfc9a1, STONE_D = 0xc8b08a, FOUND = 0xb8a78b, PLEM = 0xf1e6d0, RIB = 0xd8be94, GOLD = 0xe5ad42;
const TILE = 0xd26b47, TILE_D = 0xa84c33, SLATE = 0x5f6c8a, THATCH = 0xdcb862;
const GRASS = 0x9cc062, GRASS_D = 0x6b9a45, EARTH = 0x93613f, ROAD = 0xe8cb92, RUT = 0xcda66b, DUG = 0x75503a, YARD_C = 0xdec69a;
const PLASTER = 0xf6eedd, TIMBER = 0x6a4731, ROPE = 0xeedfb0, LIME = 0xf8f5ee, IRON = 0x585c66, DARKWIN = 0x34304a, FIRE = 0xff9b3a;
const LEAF = [0x7aab4f, 0x5f9446, 0x92bf5a], CYPRESS = 0x4b7d43, BARK = 0x6e4b33;
const S = new Builder();
const AVOID = [];                          // zonas donde no se siembra pasto ni flores
const AV = (x0, z0, x1, z1) => AVOID.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
const SMOKE = [];                          // chimeneas y fuegos: [x, y, z, t0, t1, tamaño]

// ---------- terreno: tierra a estratos, una capa de pasto y el camino hundido ----------
box(S, -40, -3.4, -26, 36, -0.45, 32, { color: EARTH, kind: 6 });
box(S, -40, -0.45, -26, 36, 0, 26.2, { color: GRASS, kind: 5 });
box(S, -40, -0.45, 28.8, 36, 0, 32, { color: GRASS, kind: 5 });
box(S, -40, -0.45, 26.2, 36, -0.18, 28.8, { color: ROAD });
for (const z of [26.95, 28.05]) box(S, -40, -0.18, z - 0.16, 36, -0.17, z + 0.16, { color: RUT });
for (let x = -39; x < 35.5; x += 1.6 + rnd() * 2.2) for (const z of [26.25, 28.75]) if (rnd() < 0.55)
  S.add(new THREE.DodecahedronGeometry(0.22, 0), Mx(x, -0.12, z + (rnd() - 0.5) * 0.25, 1, 0.6, 1, rnd() * 3), { color: 0xc4bcae, jitter: 0.05 });
AV(-41, 25.8, 37, 29.2);
// flecha al este
box(S, 27, 0, -0.22, 30.2, 0.06, 0.22, { color: 0xf3ead2 });
S.tri(new V3(30, 0.06, -1), new V3(32.6, 0.06, 0), new V3(30, 0.06, 1), { color: 0xf3ead2 });
AV(26, -1.6, 33.4, 1.6);

// ---------- árboles ----------
const ICO = new THREE.IcosahedronGeometry(1, 0);
function tree(x, z, s = 1, kind = 0) {
  AV(x - 1.7 * s, z - 1.7 * s, x + 1.7 * s, z + 1.7 * s);
  if (kind === 1) {                                   // ciprés
    beam(S, new V3(x, 0, z), new V3(x, 0.9 * s, z), 0.3 * s, 0.3 * s, { color: BARK, kind: 2 });
    S.add(new THREE.ConeGeometry(0.95 * s, 4.8 * s, 6), Mx(x, 0.7 * s + 2.4 * s, z, 1, 1, 1, rnd() * 3), { color: CYPRESS, jitter: 0.03 });
    S.add(new THREE.ConeGeometry(0.7 * s, 2.2 * s, 6), Mx(x, 1.0 * s, z, 1, 1, 1, rnd() * 3), { color: 0x426f3b });
    return;
  }
  beam(S, new V3(x, 0, z), new V3(x, 2.1 * s, z), 0.4 * s, 0.4 * s, { color: BARK, kind: 2 });
  beam(S, new V3(x, 1.4 * s, z), new V3(x + 0.7 * s, 2.3 * s, z + 0.3 * s), 0.2 * s, 0.2 * s, { color: BARK, kind: 2 });
  S.add(ICO, Mx(x, 2.8 * s, z, 1.8 * s, 1.5 * s, 1.8 * s, rnd() * 3), { color: LEAF[1] });
  S.add(ICO, Mx(x + 0.55 * s, 3.8 * s, z + 0.3 * s, 1.3 * s, 1.15 * s, 1.3 * s, rnd() * 3), { color: LEAF[0] });
  S.add(ICO, Mx(x - 0.65 * s, 3.4 * s, z - 0.45 * s, 1.0 * s, 0.9 * s, 1.0 * s, rnd() * 3), { color: LEAF[2] });
}
[[-38.4, -24.2, 0.9], [-21.5, -23.6, 1, 1], [-15.5, -23.8, 1.05], [-6, -23.4, 1.1], [4.5, -24, 0.95, 1], [11, -23.4, 1], [19.5, -23.8, 1.1],
 [24.4, -23.6, 0.8, 1], [34.4, -24, 0.9], [34, -6.5, 1.1], [34.2, 9, 0.9, 1], [33.6, 18, 1], [32.6, 30.4, 0.8], [-38.6, 12, 0.9],
 [-38.4, 30.3, 0.75], [-12, 30.6, 0.7, 1], [12, 30.4, 0.75], [-30.6, 1.6, 0.8, 1], [-26, -3, 0.9]].forEach(([x, z, s, k]) => tree(x, z, s, k || 0));

// ---------- casas: zócalo de piedra, revoque, entramado de madera, postigos y chimenea ----------
function house(x, z, w, d, h, o = {}) {
  const ry = o.ry || 0, ca = Math.cos(ry), sa = Math.sin(ry);
  const at = (u, y, v) => new V3(x + u * ca + v * sa, y, z - u * sa + v * ca);
  const Ua = new V3(ca, 0, -sa), Va = new V3(sa, 0, ca);
  const hb = (u0, y0, v0, u1, y1, v1, oo) => { const c = at((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2); S.add(BOXN, Mx(c.x, c.y, c.z, u1 - u0, y1 - y0, v1 - v0, ry), oo); };
  const hw = w / 2, hd = d / 2, wall = o.wall ?? PLASTER, sh = o.shut ?? 0x5d87ad;
  AV(at(-hw - 1, 0, -hd - 1).x, at(-hw - 1, 0, -hd - 1).z, at(hw + 1, 0, hd + 1).x, at(hw + 1, 0, hd + 1).z);
  hb(-hw - 0.1, 0, -hd - 0.1, hw + 0.1, 0.55, hd + 0.1, { color: 0xcfc1a5, kind: 1 });
  hb(-hw, 0.55, -hd, hw, h, hd, { color: wall });
  const rh = d * 0.6, k = rh / hd, ov = 0.45, rt = o.thatch ? 0.5 : 0.26;
  placeShape(S, new THREE.Shape([V2(-hd, 0), V2(hd, 0), V2(0, rh)]), at(0, h, 0), Va.clone(), w, { color: wall });
  for (const s of [1, -1]) beam(S, at(0, h - k * ov + rt * 0.55, s * (hd + ov)), at(0, h + rh + rt * 0.55, 0), w + 2 * ov, rt,
    { color: o.thatch ? THATCH : (o.roof ?? TILE), kind: o.thatch ? 0 : 3, side: Ua });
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
    const n = Math.max(2, Math.round(f.L / 1.5)), step = f.L / n, B = (s0, y0, s1, y1, dep, ht, c, off) => beam(S, f.P(s0, y0, off), f.P(s1, y1, off), dep, ht, { color: c, kind: c === TIMBER ? 2 : 0, side: f.out });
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
    box(S, p.x - 0.32, y0, p.z - 0.32, p.x + 0.32, y1, p.z + 0.32, { color: 0xc5b597, kind: 1 });
    box(S, p.x - 0.4, y1, p.z - 0.4, p.x + 0.4, y1 + 0.16, p.z + 0.4, { color: 0x8f8270 });
    SMOKE.push([p.x, y1 + 0.3, p.z, -1e4, 1e9, 0.7]);
  }
  if (o.wood) for (let i = 0; i < 7; i++) {                  // leña apilada junto a la casa
    const p = faces[1].P(-hd + 0.6 + (i % 4) * 0.4 + (i > 3 ? 0.2 : 0), 0, 0.35);
    beam(S, p.clone().add(Ua.clone().multiplyScalar(-0.0)).setY(0.18 + (i > 3 ? 0.34 : 0)), p.clone().addScaledVector(Ua, 0.9).setY(0.18 + (i > 3 ? 0.34 : 0)), 0.34, 0.34, { color: i % 2 ? WOOD : WOOD2, kind: 2 });
  }
}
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
  S.add(new THREE.CylinderGeometry(0.85, 0.92, 0.9, 10), Mx(x, 0.45, z), { color: 0xc9bea9, kind: 1 });
  S.add(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 10), Mx(x, 0.86, z), { color: 0x4a70a8 });
  for (const s of [-1, 1]) beam(S, new V3(x + s * 0.78, 0.6, z), new V3(x + s * 0.78, 2.1, z), 0.14, 0.14, { color: WOOD2, kind: 2 });
  beam(S, new V3(x - 0.95, 1.85, z), new V3(x + 0.95, 1.85, z), 0.1, 0.1, { color: WOOD, kind: 2 });
  for (const s of [-1, 1]) beam(S, new V3(x, 2.05, z + s * 0.75), new V3(x, 2.55, z), 1.9, 0.12, { color: TILE, kind: 3, side: new V3(1, 0, 0) });
  beam(S, new V3(x, 1.85, z), new V3(x, 1.2, z), 0.03, 0.03, { color: ROPE });
  box(S, x - 0.16, 0.95, z - 0.16, x + 0.16, 1.25, z + 0.16, { color: WOOD2, kind: 2 });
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
  for (const [x, z] of posts) beam(S, new V3(x, 0, z), new V3(x, 0.95, z), 0.12, 0.12, { color: 0x9c7650, kind: 2 });
  for (const y of [0.4, 0.78]) {
    beam(S, new V3(x0, y, z0), new V3(x1, y, z0), 0.06, 0.08, { color: 0xb08a60, kind: 2 });
    beam(S, new V3(x0, y, z1), new V3(x0 + 2.2, y, z1), 0.06, 0.08, { color: 0xb08a60, kind: 2 });
    beam(S, new V3(x0 + 3.4, y, z1), new V3(x1, y, z1), 0.06, 0.08, { color: 0xb08a60, kind: 2 });
    beam(S, new V3(x0, y, z0), new V3(x0, y, z1), 0.06, 0.08, { color: 0xb08a60, kind: 2 });
    beam(S, new V3(x1, y, z0), new V3(x1, y, z1), 0.06, 0.08, { color: 0xb08a60, kind: 2 });
  }
}
// almiar
{
  const x = -24.4, z = -24; AV(x - 1.5, z - 1.5, x + 1.5, z + 1.5);
  S.add(new THREE.CylinderGeometry(1.0, 1.1, 1.1, 9), Mx(x, 0.55, z), { color: 0xe3c159 });
  S.add(new THREE.ConeGeometry(1.15, 1.3, 9), Mx(x, 1.75, z), { color: 0xd4ae48 });
  beam(S, new V3(x, 2.2, z), new V3(x, 2.7, z), 0.08, 0.08, { color: WOOD2, kind: 2 });
}

// ---------- obrador: logia de los canteros, sala de trazas, cal, fragua ----------
const YARD = { t0: 10.6, t1: 99.3 };
box(S, -39.6, 0, 14.4, 25.2, 0.03, 25.8, { color: 0xc4a777, t0: 10.3, t1: 99.6 });
box(S, -39.4, 0, 14.6, 25, 0.06, 25.6, { color: YARD_C, t0: 10.3, t1: 99.6 });
AV(-40, 14, 25.8, 26.2);
// logia: cobertizo de madera abierto hacia el camino
for (const [x, z] of [[-32, 16.6], [-24, 16.6], [-32, 22.4], [-24, 22.4], [-28, 16.6], [-28, 22.4]])
  beam(S, new V3(x, 0, z), new V3(x, 3.3, z), 0.3, 0.3, { color: WOOD2, kind: 2, ...YARD, t0: YARD.t0 + 0.4 });
box(S, -32.2, 0, 16.42, -23.8, 3.1, 16.58, { color: 0xa8784a, kind: 2, ...YARD, t0: YARD.t0 + 0.6 });
for (const s of [1, -1]) beam(S, new V3(-28, 3.0, 19.5 + s * 3.5), new V3(-28, 5.0, 19.5), 9.2, 0.22, { color: 0xa47a50, kind: 2, side: new V3(1, 0, 0), ...YARD, t0: YARD.t0 + 0.9 });
beam(S, new V3(-32.7, 5.12, 19.5), new V3(-23.3, 5.12, 19.5), 0.3, 0.26, { color: WOOD2, kind: 2, ...YARD, t0: YARD.t0 + 1.0 });
// plantillas de madera colgadas: arco, nervio y moldura
[[new THREE.Shape(archPts(1.0, 8)), -31],
 [new THREE.Shape([V2(-0.25, 0), V2(0.25, 0), V2(0.25, 0.5), V2(0.1, 0.72), V2(0.1, 1.0), V2(-0.1, 1.0), V2(-0.1, 0.72), V2(-0.25, 0.5)]), -29.5],
 [new THREE.Shape([V2(0, 0), V2(0.7, 0), V2(0.7, 0.2), V2(0.5, 0.26), V2(0.45, 0.5), V2(0.22, 0.56), V2(0.16, 0.9), V2(0, 0.9)]), -27.9],
 [new THREE.Shape(archPts(0.8, 8)), -26.2]].forEach(([sh, x]) =>
  placeShape(S, sh, new V3(x, 1.25, 16.64), new V3(1, 0, 0), 0.05, { color: 0xeccf96, ...YARD, t0: 22.6 }));
for (const x of [-30.2, -27.6, -25]) {
  box(S, x - 0.9, 0, 20.2, x + 0.9, 0.75, 21.0, { color: WOOD, kind: 2, ...YARD, t0: 22.2 });
  box(S, x - 0.55, 0.75, 20.25, x + 0.55, 1.35, 20.95, { color: STONE, kind: 1, jitter: 0.04, ...YARD, t0: 22.4 });
}
// sala de trazas: un suelo de yeso donde el maestro dibuja las piezas a tamaño real
{
  const o = { color: 0x5b5f7e, ...YARD, t0: 22.9 };
  box(S, -38.8, 0, 16.3, -33.2, 0.09, 22.2, { color: LIME, ...YARD, t0: 22.6 });
  const line = (a, b) => beam(S, new V3(a[0], 0.1, a[1]), new V3(b[0], 0.1, b[1]), 0.06, 0.02, o);
  for (const [w, cx, cz] of [[3.2, -36.6, 21.6], [4.0, -36.6, 21.6], [1.6, -34.4, 18.3]]) {
    const pts = archPts(w, 12);
    for (let i = 0; i < pts.length - 1; i++) line([cx + pts[i].x, cz - pts[i].y], [cx + pts[i + 1].x, cz - pts[i + 1].y]);
    line([cx - w / 2, cz], [cx + w / 2, cz]);
  }
  line([-36.6, 21.6], [-36.6, 18.4]);
  beam(S, new V3(-34.8, 0.12, 21.3), new V3(-33.9, 0.12, 20.5), 0.06, 0.06, { color: IRON, ...YARD, t0: 23 });
  beam(S, new V3(-34.8, 0.12, 21.3), new V3(-34.4, 0.12, 20.2), 0.06, 0.06, { color: IRON, ...YARD, t0: 23 });
}
// piedra de la cantera
for (let ix = 0; ix < 4; ix++) for (let iz = 0; iz < 3; iz++) for (let iy = 0; iy < 3 - (ix + iz) % 2; iy++)
  box(S, -20 + ix * 1.25, iy * 0.62, 19.3 + iz * 0.95, -18.95 + ix * 1.25, iy * 0.62 + 0.6, 20.1 + iz * 0.95,
    { color: STONE, kind: 1, jitter: 0.06, t0: 12 + (ix + iz + iy) * 0.25, t1: 99 });
// alberca de cal, tonel, arena
for (const [a, b] of [[[-12.6, 22.5], [-9.4, 22.5]], [[-12.6, 24.5], [-9.4, 24.5]], [[-12.6, 22.5], [-12.6, 24.5]], [[-9.4, 22.5], [-9.4, 24.5]]])
  beam(S, new V3(a[0], 0.2, a[1]), new V3(b[0], 0.2, b[1]), 0.24, 0.4, { color: WOOD, kind: 2, t0: 12.5, t1: 99 });
box(S, -12.5, 0, 22.6, -9.5, 0.3, 24.4, { color: LIME, t0: 12.8, t1: 99 });
S.add(new THREE.CylinderGeometry(0.4, 0.36, 0.95, 9), Mx(-13.5, 0.48, 23.4), { color: WOOD2, kind: 2, t0: 12.9, t1: 99 });
S.add(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 9), Mx(-13.5, 0.96, 23.4), { color: 0x4a70a8, t0: 12.9, t1: 99 });
S.add(new THREE.ConeGeometry(1.5, 1.2, 8), Mx(-7.6, 0.6, 23.6), { color: 0xe1cb98, t0: 12.7, t1: 99 });
// horno de cal: la caliza se cuece días enteros y sale convertida en cal viva
{
  const x = -4.4, z = 24.0, o = { t0: 11, t1: 99.3 };
  S.add(new THREE.CylinderGeometry(1.2, 1.5, 2.4, 10), Mx(x, 1.2, z), { color: 0xb9a387, kind: 1, ...o });
  S.add(new THREE.CylinderGeometry(1.32, 1.32, 0.25, 10), Mx(x, 2.45, z), { color: 0x9a8a74, ...o });
  box(S, x - 0.45, 0.06, z + 1.2, x + 0.45, 0.85, z + 1.52, { color: FIRE, kind: 7, ...o });
  box(S, x - 0.62, 0.85, z + 1.15, x + 0.62, 1.05, z + 1.58, { color: 0x9a8a74, ...o });
  SMOKE.push([x, 2.7, z, 11.2, 99, 1.1]);
}
// fragua: el herrero afila y templa los cinceles que la piedra desgasta
{
  const o = { t0: 22.2, t1: 97 };
  for (const [x, z, h] of [[6.2, 19.2, 2.3], [9.8, 19.2, 2.3], [6.2, 21.2, 2.85], [9.8, 21.2, 2.85]]) beam(S, new V3(x, 0, z), new V3(x, h, z), 0.24, 0.24, { color: WOOD2, kind: 2, ...o });
  beam(S, new V3(8, 2.3, 18.7), new V3(8, 2.98, 21.7), 4.6, 0.18, { color: 0xa47a50, kind: 2, side: new V3(1, 0, 0), ...o, t0: o.t0 + 0.3 });
  box(S, 6.1, 0, 19.05, 9.9, 2.3, 19.2, { color: 0x9a6e44, kind: 2, ...o, t0: o.t0 + 0.2 });
  box(S, 6.05, 0, 19.1, 6.2, 2.4, 21.2, { color: 0x9a6e44, kind: 2, ...o, t0: o.t0 + 0.2 });
  box(S, 6.5, 0, 19.4, 7.9, 0.95, 20.5, { color: 0xb3a083, kind: 1, ...o });
  box(S, 6.75, 0.95, 19.6, 7.65, 1.02, 20.3, { color: FIRE, kind: 7, ...o });
  box(S, 6.95, 1.0, 19.45, 7.45, 3.3, 19.85, { color: 0x9a8a74, kind: 1, ...o });
  S.add(new THREE.CylinderGeometry(0.22, 0.26, 0.55, 8), Mx(8.5, 0.28, 22.0), { color: WOOD2, kind: 2, ...o });
  box(S, 8.15, 0.55, 21.82, 8.9, 0.78, 22.18, { color: IRON, ...o });
  box(S, 8.9, 0.62, 21.92, 9.15, 0.74, 22.08, { color: IRON, ...o });
  S.add(new THREE.CylinderGeometry(0.36, 0.33, 0.7, 9), Mx(6.9, 0.35, 22.0), { color: WOOD2, kind: 2, ...o });
  S.add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 9), Mx(6.9, 0.7, 22.0), { color: 0x4a70a8, ...o });
  // piedra de amolar en su bastidor
  for (const x of [9.75, 10.35]) beam(S, new V3(x, 0, 22.6), new V3(x, 0.9, 22.6), 0.12, 0.12, { color: WOOD2, kind: 2, ...o });
  S.add(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 12), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(10.05, 0.75, 22.6), { color: 0xb9b2a4, ...o });
  SMOKE.push([7.2, 3.55, 19.65, 22.4, 96.8, 0.6]);
}
// madera para la armadura y una cercha armada en el suelo
for (let i = 0; i < 9; i++) beam(S, new V3(18, 0.25 + (i % 3) * 0.5, 20.4 + Math.floor(i / 3) * 0.55), new V3(24, 0.25 + (i % 3) * 0.5, 20.4 + Math.floor(i / 3) * 0.55),
  0.45, 0.45, { color: WOOD, kind: 2, jitter: 0.06, t0: 56.2 + i * 0.12, t1: 70, pivot: new V3(21, 0, 21) });
{
  const o = { color: WOOD, kind: 2, t0: 56.8, t1: 69.8, jitter: 0.05 }, y = 0.16;
  const L = new V3(18.2, y, 24.8), R = new V3(23.8, y, 24.8), A = new V3(21, y, 22.8), K = new V3(21, y, 24.8);
  beam(S, L, R, 0.24, 0.24, o); beam(S, L, A, 0.24, 0.24, o); beam(S, R, A, 0.24, 0.24, { ...o, t0: 57.6 }); beam(S, K, A, 0.22, 0.22, { ...o, t0: 58.2 });
}

// ---------- muros ----------
// Cada muro se levanta sillar a sillar: hiladas de 60 cm, juntas a tresbolillo (cada hilada corre medio
// sillar) y cada pieza baja colgada hasta su cama. Los sillares llevan su propio azar, aparte del de la
// escena, para que el resto del dibujo no cambie si cambia la cantidad de piedras.
let seedB = 91;
const rndB = () => { seedB = (seedB + 0x6D2B79F5) | 0; let t = Math.imul(seedB ^ (seedB >>> 15), 1 | seedB); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const colB = (hex, j) => new THREE.Color(hex).offsetHSL((rndB() - 0.5) * j * 0.15, 0, (rndB() - 0.5) * j);
// El sillar que se mira de cerca: muro sur de la nave, hilada de 10,8 m, entre el ventanal del tramo
// central y el siguiente. Alrededor, el muro se arma como era: dos caras de sillería y un relleno.
const DET = { split: (c, ya) => c.x > -1.6 && c.x < 5.7 && ya > 8.9 && ya < 12.1, slot: (c, ya) => Math.abs(c.x - 2.4) < 0.05 && Math.abs(ya - 10.8) < 0.05, blk: null };
const CORE = 0xb59f7c;
// La bóveda que se mira de cerca es la del segundo tramo de la nave (x de 3 a 9). Para verla, el muro sur se
// recorta encima de los arranques, solo mientras dura ese detalle.
const DETV = { xa: 3, xb: 9, j: 1, cutY: 12.0 };
DETV.sect = (p) => (p.x > DETV.xa - 0.45 && p.x < DETV.xb + 0.45 ? 100 + DETV.cutY : 0);
const plan = [];
function cutIv(iv, a, c) { const out = []; for (const [p, q] of iv) { if (c <= p || a >= q) { out.push([p, q]); continue; } if (a > p) out.push([p, a]); if (c < q) out.push([c, q]); } return out; }
function wall(x0, z0, x1, z1, y0, y1, th, ops, T, o = {}) {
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
        const base = { kind: 9, mode: 1, t1: o.t1, cut: CU(c), _c: colB(o.color || STONE, 0.05) };
        // las piezas de los extremos (jambas y esquinas) atraviesan el muro; las de en medio, solo si no es la zona del detalle
        if (!(o.split && k > 0 && k < cuts.length - 2 && o.split(c, ya))) { wb(b0, b1, ya, yb, -th / 2, th / 2, { ...base, t0: T0 }); continue; }
        const so = out || 1, fo = 0.5, fi = 0.45, slot = o.slot && o.slot(c, ya);
        wb(b0, b1, ya, yb, -so * th / 2, -so * (th / 2 - fi), { ...base, t0: T0 - 0.12, _c: colB(o.color || STONE, 0.05) });
        wb(b0, b1, ya, yb, so * (th / 2 - fo), so * th / 2, { ...base, t0: T0, mode: slot ? 2 : 1 });
        wb(b0, b1, ya, yb - 0.1, -so * (th / 2 - fi), so * (th / 2 - fo), { _c: colB(CORE, 0.04), t0: T0 + 0.15, mode: slot ? 2 : 0, t1: o.t1, cut: CU(c) });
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
        wb(ua, ub, y, y + hg, out * th / 2, out * (th / 2 + pr), { color, kind: 1, t0: tt(c), t1: o.t1, cut: CU(c) });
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
    for (const sh of [left, right]) placeShape(S, sh, base, d, th, { color: o.color || STONE, kind: 1, t0: tA, jitter: 0.03, cut: CU(base) });
    if (op.cim) cimbra(S, pts.map(p => at(op.c + p.x, op.ye + p.y)), op.ye - 0.15, op.ys, th * 0.7, tA - 0.6, tA + 4, n);
    if (op.glass) {
      if (op.w >= 1.9) {                       // tracería: parteluz, dos arquillos y un óculo
        const mo = { color: STONE, kind: 1, t0: tA + 0.8, cut: CU(base) };
        wb(op.c - 0.09, op.c + 0.09, op.ys, op.ye, -th * 0.16, th * 0.16, mo);
        const sub = archPts(op.w / 2 - 0.05, 8);
        for (const sg of [-1, 1]) for (let i = 0; i < sub.length - 1; i++)
          beam(S, at(op.c + sg * op.w / 4 + sub[i].x, op.ye + sub[i].y), at(op.c + sg * op.w / 4 + sub[i + 1].x, op.ye + sub[i + 1].y), th * 0.3, 0.12, { ...mo, side: n });
        const m = basis.clone().scale(new V3(1, 1, th * 0.3 / 0.14)); m.setPosition(at(op.c, op.ye + h * 0.56));
        S.add(new THREE.TorusGeometry(op.w * 0.16, 0.07, 4, 14), m, mo);
      }
      const g = [new THREE.Vector2(-op.w / 2, op.ys - op.ye), new THREE.Vector2(op.w / 2, op.ys - op.ye), ...pts.slice().reverse()];
      const m = basis.clone(); m.setPosition(base);
      S.add(new THREE.ShapeGeometry(new THREE.Shape(g)), m, { color: 0xffffff, kind: 4, t0: glassT(base.x), pivot: at(op.c, op.ys) });
    }
    if (op.portal) {                           // portada: arquivoltas, tímpano, puertas y gablete
      const ARC = [STONE_B, STONE, STONE_B], PAINT = [0x3d5ea8, 0xb8433a, 0xe2ae45];
      for (let k = 1; k <= 3; k++) {
        const wk = op.w + 0.5 * k, pk = archPts(wk, 14), dep = 0.17 * (k + 1), v = out * (th / 2 + dep / 2);
        for (const [paint, c0, t0, t1] of [[0, ARC[k - 1], tA + 0.2 * k, PAINT_T], [1, PAINT[k - 1], PAINT_T + 0.08 * k, undefined]]) {
          const oo = { color: c0, kind: paint ? 0 : 1, t0, t1, side: n };
          for (let i = 0; i < pk.length - 1; i++) beam(S, at(op.c + pk[i].x, op.ye + pk[i].y, v), at(op.c + pk[i + 1].x, op.ye + pk[i + 1].y, v), dep, 0.3, { ...oo, pivot: base });
          for (const sg of [-1, 1]) beam(S, at(op.c + sg * wk / 2, op.ys, v), at(op.c + sg * wk / 2, op.ye, v), dep, 0.3, oo);
        }
      }
      wb(op.c - op.w / 2 - 0.05, op.c + op.w / 2 + 0.05, op.ye - 0.4, op.ye, -th * 0.3, th * 0.3, { color: STONE_B, kind: 1, t0: tA });
      const tym = new THREE.Shape(pts);
      placeShape(S, tym, base, d, th * 0.5, { color: STONE, kind: 1, t0: tA + 0.4, t1: PAINT_T });
      placeShape(S, tym, base, d, th * 0.5, { color: 0x3d5a9e, t0: PAINT_T + 0.1 });
      const mand = new THREE.Shape(); mand.absellipse(0, h * 0.45, op.w * 0.13, h * 0.3, 0, Math.PI * 2);
      placeShape(S, mand, at(op.c, op.ye, out * (th * 0.25 + 0.03)), d, 0.06, { color: GOLD, t0: PAINT_T + 0.3 });
      for (const sg of [-1, 1]) wb(op.c + sg * 0.02, op.c + sg * (op.w / 2 - 0.05), op.ys, op.ye - 0.4, -0.1, 0.1, { color: 0x8a5734, kind: 2, t0: 96.6 });
      for (const y of [0.7, 1.7, 2.6]) wb(op.c - op.w / 2 + 0.1, op.c + op.w / 2 - 0.1, y, y + 0.1, out * 0.1, out * 0.15, { color: IRON, t0: 96.7 });
      placeShape(S, new THREE.Shape([V2(-2.2, 0), V2(2.2, 0), V2(0, 4.95)]), at(op.c, op.ye + 0.2, out * (th / 2 + 0.08)), d, 0.16, { color: STONE_B, kind: 1, t0: tA + 1.2 });
    }
  }
}

const BAYS = [-12, -6, 0, 6, 12], CEN = new V3(0, 0, 0);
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
const AC = new V3(15, 0, 0), AR = 4.5;
const APV = [0, 1, 2, 3, 4].map(k => { const a = (-90 + 45 * k) * Math.PI / 180; return new V3(15 + AR * Math.cos(a), 0, AR * Math.sin(a)); });
for (let k = 0; k < 4; k++) {
  const a = APV[k], b = APV[k + 1], L = a.distanceTo(b);
  wall(a.x, a.z, b.x, b.z, 0, 18, 1.4, [{ c: L / 2, w: 2.0, ys: 3.5, ye: 10.2, cim: true, glass: true }], tWall, { ext: true, center: AC, strings: [3.45], cornice: true });
}
// torre de los pies, con impostas que marcan sus cuerpos
const TC = new V3(-18.6, 0, 0), TW = 2.95;
[[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([a, b, c, d], i) => {
  const ops = [{ c: TW, w: 2.0, ys: 26.5, ye: 28.6 }];
  if (i === 1) ops.push({ c: TW, w: 2.6, ys: 0, ye: 3.2 });
  if (i === 3) ops.push({ c: TW, w: 2.4, ys: 0, ye: 3.0, cim: true });
  wall(TC.x + a * TW, b * TW, TC.x + c * TW, d * TW, 0, 33, 1.3, ops, tTower, { ext: true, found: i !== 1, center: TC, strings: [9, 17.6, 26.2] });
});
