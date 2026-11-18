
// ---------- contrafuertes, pináculos, gárgolas y arbotantes ----------
const pinnacle = (x, y, z, t0, r = 0.55) => {
  box(S, x - r, y, z - r, x + r, y + 1.2, z + r, { color: STONE_B, kind: 1, t0 });
  S.add(new THREE.ConeGeometry(r * 1.45, 2.8, 4), Mx(x, y + 2.6, z, 1, 1, 1, Math.PI / 4), { color: STONE_B, t0: t0 + 0.25, pivot: new V3(x, y + 1.2, z) });
  S.add(new THREE.OctahedronGeometry(r * 0.32, 0), Mx(x, y + 4.1, z), { color: STONE_B, t0: t0 + 0.4, pivot: new V3(x, y + 3.9, z) });
};
// talud: cuña que escurre el agua en cada retranqueo
function slope(x, y, za, zb, s, hw, t0) {
  placeShape(S, new THREE.Shape([V2(0, 0), V2(zb - za, 0), V2(0, 0.5)]), new V3(x, y, za * s), new V3(0, 0, s), hw * 2, { color: STONE_B, kind: 1, t0 });
}
function flyer(x, s, sF) {
  const zb = 10.6 * s, L = 5.4, d = new V3(0, 0, -s);
  const yb = (u) => 12.4 + 2.2 * Math.sqrt(Math.max(0, 1 - (1 - u / L) ** 2));
  const yt = (u) => 15.0 + 0.6 * u / L;
  const N = 7;
  for (let i = 0; i < N; i++) {
    const u0 = L * i / N, u1 = L * (i + 1) / N;
    placeShape(S, new THREE.Shape([V2(0, yb(u0)), V2(u1 - u0, yb(u1)), V2(u1 - u0, yt(u1)), V2(0, yt(u0))]),
      new V3(x, 0, zb - s * u0), d, 0.9, { color: STONE_B, kind: 1, jitter: 0.04, t0: sF + 1.7 + i * 0.2 });
  }
  const pts = []; for (let i = 0; i <= 8; i++) { const u = L * i / 8; pts.push(new V3(x, yb(u), zb - s * u)); }
  cimbra(S, pts, 12.0, 12.0, 0.5, sF + 1.3, sF + 4.4);
}
const BX = [15, 9, 3, -3, -9, -15];
BX.forEach((x, k) => {
  const sF = 46.5 + k * 1.3;
  for (const s of [1, -1]) {
    const zi = 10.1, T = (y) => tWall(x, 12 * s, y);
    const sb = (y0, y1, za, zb, hw, c, t0) => box(S, x - hw, y0, Math.min(za * s, zb * s), x + hw, y1, Math.max(za * s, zb * s), { color: c, kind: 1, jitter: 0.03, t0 });
    sb(0, 0.7, zi, 12.85, 0.94, STONE_D, T(0));
    for (let i = 0; i < 5; i++) { const ya = 0.7 + i * 0.72; sb(ya, ya + 0.72, zi, 12.6, 0.72, STONE_B, T(ya)); }
    slope(x, 4.3, 12.2, 12.6, s, 0.72, T(4.3));
    for (let i = 0; i < 6; i++) { const ya = 4.3 + i * 4.3 / 6; sb(ya, ya + 4.3 / 6, zi, 12.2, 0.7, STONE_B, T(ya)); }
    for (let i = 0; i < 7; i++) { const ya = 8.6 + i * 0.914; sb(ya, ya + 0.914, 10.6, 12.2, 0.6, STONE_B, sF + i * 0.17); }
    // gárgola: un caño de piedra que escupe la lluvia lejos del muro
    beam(S, new V3(x, 8.42, 11.8 * s), new V3(x, 8.2, 13.35 * s), 0.34, 0.32, { color: STONE_D, kind: 1, t0: T(8.4) + 0.2 });
    box(S, x - 0.24, 7.95, 13.25 * s - 0.24, x + 0.24, 8.42, 13.25 * s + 0.24, { color: STONE_D, t0: T(8.4) + 0.3 });
    pinnacle(x, 15, 11.4 * s, sF + 3.0);
    flyer(x, s, sF);
    plan.push({ a: new V3(x, 0, 9.5 * s), b: new V3(x, 0, 12.6 * s), th: 1.44, rope: false });
  }
});
// contrafuertes radiales de la cabecera
for (const k of [1, 2, 3]) {
  const r = new V3().subVectors(APV[k], AC).normalize(), ry = Math.atan2(-r.z, r.x);
  const c = AC.clone().addScaledVector(r, AR + 1.75);
  S.add(BOXN, Mx(c.x, 0.35, c.z, 2.75, 0.7, 1.7, ry), { color: STONE_D, kind: 1, t0: tWall(c.x, c.z, 0), pivot: new V3(c.x, 0, c.z) });
  for (let i = 0; i < 18; i++) { const ya = 0.7 + i * (17.3 / 18); S.add(BOXN, Mx(c.x, ya + 17.3 / 36, c.z, 2.4, 17.3 / 18, 1.3, ry), { color: STONE_B, kind: 1, jitter: 0.03, t0: tWall(c.x, c.z, ya), pivot: new V3(c.x, ya, c.z) }); }
  const pc = AC.clone().addScaledVector(r, AR + 2.2);
  pinnacle(pc.x, 16.2, pc.z, 46.6 + k * 0.4, 0.5);
  plan.push({ a: AC.clone().addScaledVector(r, AR), b: AC.clone().addScaledVector(r, AR + 3.1), th: 1.4, rope: false });
}
// reloj de sol en el contrafuerte del sur: la jornada iba de sol a sol
{
  const t0 = tWall(3, 12, 6.5) + 0.6, o = { color: 0x4d4866, t0: t0 + 0.2, side: new V3(0, 0, 1) };
  box(S, 2.4, 5.25, 12.2, 3.6, 6.55, 12.27, { color: LIME, t0 });
  for (let i = 0; i < 7; i++) { const a = (-72 + i * 24) * Math.PI / 180; beam(S, new V3(3, 6.4, 12.29), new V3(3 + 0.52 * Math.sin(a), 6.4 - 0.52 * Math.cos(a), 12.29), 0.02, 0.05, o); }
  beam(S, new V3(3, 6.4, 12.27), new V3(3, 5.95, 12.8), 0.06, 0.06, { color: IRON, t0: t0 + 0.3 });
}

// ---------- tejado: armadura primero, tejas después ----------
const RC = 17.5, RA = 9.02;    // alturas de corte para la vista interior
for (let k = 0; k <= 15; k++) {
  const x = 15 - 2 * k, o = { color: WOOD, kind: 2, t0: 56.5 + k * 0.42, cut: RC, jitter: 0.05, pivot: new V3(x, 18, 0) };
  const L = new V3(x, 18.15, -5.35), R = new V3(x, 18.15, 5.35), A = new V3(x, 25.3, 0), K = new V3(x, 18.15, 0);
  beam(S, L, R, 0.28, 0.3, o); beam(S, L, A, 0.28, 0.32, o); beam(S, R, A, 0.28, 0.32, o); beam(S, K, A, 0.26, 0.26, o);
  beam(S, new V3(x, 20.6, 0), L.clone().lerp(A, 0.55), 0.2, 0.2, o); beam(S, new V3(x, 20.6, 0), R.clone().lerp(A, 0.55), 0.2, 0.2, o);
}
const roofP = (s, f) => new V3(0, 17.8 + (25.65 - 17.8) * f, 5.65 * s * (1 - f));
for (let j = 0; j < 5; j++) {
  const xb = j === 0 ? 15 : 15 - 6 * j, xa = j === 4 ? -15.5 : 15 - 6 * (j + 1), tp = 58 + j * 1.05;
  beam(S, new V3(xa, 25.35, 0), new V3(xb, 25.35, 0), 0.3, 0.3, { color: WOOD2, kind: 2, t0: tp, cut: RC });
  for (const s of [1, -1]) {
    for (const f of [0.3, 0.65]) { const p = roofP(s, f); beam(S, new V3(xa, p.y - 0.15, p.z), new V3(xb, p.y - 0.15, p.z), 0.24, 0.24, { color: WOOD2, kind: 2, t0: tp + 0.2, cut: RC }); }
    beam(S, new V3(xa, 17.68, 5.72 * s), new V3(xb, 17.68, 5.72 * s), 0.18, 0.28, { color: TILE_D, t0: 60.8 + j * 1.25, cut: RC });
    for (let r = 0; r < 9; r++) {
      const a = roofP(s, r / 9), b = roofP(s, (r + 1) / 9);
      S.quad(new V3(xa, a.y, a.z), new V3(xb, a.y, a.z), new V3(xb, b.y, b.z), new V3(xa, b.y, b.z),
        { color: TILE, kind: 3, jitter: 0.03, t0: 61 + j * 1.25 + r * 0.13, cut: RC, pivot: new V3((xa + xb) / 2, a.y, a.z) });
    }
  }
  beam(S, new V3(xa, 25.8, 0), new V3(xb, 25.8, 0), 0.52, 0.36, { color: TILE_D, t0: 62.4 + j * 1.25, cut: RC });   // caballete
}
// cubierta de la cabecera
const APEX = new V3(15, 25.65, 0);
const dirK = (k) => new V3().subVectors(APV[k], AC).normalize();
for (let k = 0; k <= 4; k++) beam(S, AC.clone().addScaledVector(dirK(k), 5.3).setY(18.1), new V3(15, 25.3, 0), 0.26, 0.3, { color: WOOD, kind: 2, t0: 57 + k * 0.15, cut: RC });
for (let k = 0; k < 4; k++) {
  const e0 = AC.clone().addScaledVector(dirK(k), 5.65).setY(17.8), e1 = AC.clone().addScaledVector(dirK(k + 1), 5.65).setY(17.8);
  for (let r = 0; r < 9; r++) {
    const f0 = r / 9, f1 = (r + 1) / 9;
    S.quad(e0.clone().lerp(APEX, f0), e1.clone().lerp(APEX, f0), e1.clone().lerp(APEX, f1), e0.clone().lerp(APEX, f1),
      { color: TILE, kind: 3, jitter: 0.03, t0: 60 + r * 0.15 + k * 0.08, cut: RC });
  }
  beam(S, AC.clone().addScaledVector(dirK(k), 5.72).setY(17.68), AC.clone().addScaledVector(dirK(k + 1), 5.72).setY(17.68), 0.18, 0.28, { color: TILE_D, t0: 59.8, cut: RC });
  if (k > 0) beam(S, AC.clone().addScaledVector(dirK(k), 5.65).setY(17.95), APEX.clone().add(new V3(0, 0.15, 0)), 0.4, 0.32, { color: TILE_D, t0: 61.6 + k * 0.1, cut: RC });
}
// naves laterales: tejado a un agua, por debajo de los ventanales altos
for (const s of [1, -1]) {
  const lo = (x) => new V3(x, 8.95, 10.65 * s), hi = (x) => new V3(x, 10.7, 5.25 * s);
  for (let x = 15; x >= -15; x -= 1.5) beam(S, lo(x).add(new V3(0, -0.1, 0)), hi(x).add(new V3(0, -0.1, 0)), 0.22, 0.24, { color: WOOD, kind: 2, t0: 57.2 + ew(x) * 4, cut: RA });
  beam(S, new V3(-15.6, 8.86, 10.72 * s), new V3(15.6, 8.86, 10.72 * s), 0.16, 0.24, { color: TILE_D, t0: 62.9, cut: RA });
  for (let j = 0; j < 5; j++) {
    const xb = j === 0 ? 15.6 : 15 - 6 * j, xa = j === 4 ? -15.6 : 15 - 6 * (j + 1);
    for (let r = 0; r < 4; r++) {
      const a = lo(0).lerp(hi(0), r / 4), b = lo(0).lerp(hi(0), (r + 1) / 4);
      S.quad(new V3(xa, a.y, a.z), new V3(xb, a.y, a.z), new V3(xb, b.y, b.z), new V3(xa, b.y, b.z),
        { color: TILE, kind: 3, jitter: 0.03, t0: 63.2 + j * 1.0 + r * 0.2, cut: RA, pivot: new V3((xa + xb) / 2, a.y, a.z) });
    }
  }
}
// hastial de piedra sobre la fachada
placeShape(S, new THREE.Shape([V2(-5.3, 0), V2(5.3, 0), V2(0, 7.5)]), new V3(-15, 18, 0), new V3(0, 0, 1), 1.4, { color: STONE, kind: 1, t0: 62.6, cut: RC });

// ---------- bóvedas: cimbras, enjarje, nervios, clave, plementería y relleno de los riñones ----------
// Un mismo generador arma cada tramo para la obra (con sus tiempos) y para el detalle (con los suyos): misma
// geometría y mismo azar de color, así la bóveda del detalle calza exacta con la de la obra al volver.
const rngOf = (seed) => { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const jitR = (R, hex, j) => new THREE.Color(hex).offsetHSL((R() - 0.5) * j * 0.15, 0, (R() - 0.5) * j);
const FILL_C = 0xc2ab86;
// nervio: el primer tramo es el enjarje (tres hiladas horizontales que vuelan del muro); el resto, dovelas con perfil
function ribLine(B, pts, w, tAt, X, R) {
  const mode = (X.mode || 0) + (X.hang ? 1 : 0);
  const a = pts[0], c = pts[1], d = new V3(c.x - a.x, 0, c.z - a.z), run = d.length(); d.normalize();
  const ry = Math.atan2(-d.z, d.x), hh = (c.y - a.y) / 3;
  for (let k = 0; k < 3; k++) {
    const m = a.clone().lerp(c, (k + 0.5) / 3);
    B.add(BOXN, Mx(m.x, a.y + hh * (k + 0.5), m.z, run / 3 + w * 1.4, hh, w * 1.25, ry), { _c: jitR(R, RIB, 0.03), kind: 9, t0: tAt(0, k), cut: X.cut, mode, pivot: new V3(m.x, a.y + hh * k, m.z) });
  }
  for (let i = 1; i < pts.length - 1; i++) beam(B, pts[i], pts[i + 1], w, w * 1.15, { _c: jitR(R, RIB, 0.03), kind: 10, geom: RIBG, t0: tAt(i), cut: X.cut, mode });
}
function vaultGen(B, xa, xb, za, zb, ys, r, rw, T, X = {}) {
  const R = X.R || rngOf(X.seed || 1), base = X.mode || 0;
  const xc = (xa + xb) / 2, zc = (za + zb) / 2, hx = (xb - xa) / 2, hz = (zb - za) / 2;
  const p = (u, v, dy = 0) => new V3(xc + u * hx, ys + r * Math.max(P(u), P(v)) + dy, zc + v * hz);
  if (T.cim) for (const sg of [1, -1]) { const pts = []; for (let i = 0; i <= 12; i++) { const q = -1 + 2 * i / 12; pts.push(p(q, q * sg, -0.12)); } cimbra(B, pts, ys - 0.25, 0.12, 0.3, T.cim[0], T.cim[1], undefined, { cut: X.cut }); }
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b], h) => {
    const pts = []; for (let i = 0; i <= 6; i++) { const q = 1 - i / 6; pts.push(p(a * q, b * q, -0.05)); }
    ribLine(B, pts, rw, (i, k = 0) => T.rib(h, i, k), X, R);
  });
  if (T.key !== undefined) B.add(new THREE.CylinderGeometry(rw * 1.5, rw * 1.5, rw * 1.3, 8), Mx(xc, ys + r, zc), { color: GOLD, t0: T.key, pivot: new V3(xc, ys + r - 0.3, zc), cut: X.cut, mode: base + (X.hang ? 1 : 0) });
  const G = 10;
  const web = (A, Bp, C) => { const cy = (A.y + Bp.y + C.y) / 3; B.tri(A, Bp, C, { _c: jitR(R, PLEM, 0.02), kind: 1, t0: T.web(cy, (A.x + Bp.x + C.x) / 3, (A.z + Bp.z + C.z) / 3), cut: X.cut, mode: base }); };
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const u0 = -1 + 2 * i / G, u1 = u0 + 2 / G, v0 = -1 + 2 * j / G, v1 = v0 + 2 / G;
    const a = p(u0, v0), b = p(u1, v0), c = p(u1, v1), d = p(u0, v1);
    if ((u0 + u1) * (v0 + v1) > 0) { web(a, b, c); web(a, c, d); } else { web(a, b, d); web(b, c, d); }
  }
  if (T.tra !== undefined) transverse(B, xa, za, zb, ys, r, rw * 1.1, T, X, R);
  if (T.fill !== undefined) haunchFill(B, xa, xb, za, zb, ys, r, T.fill, X, R);
  return R;
}
// arco fajón entre dos tramos
function transverse(B, x, za, zb, ys, r, rw, T, X, R) {
  const zc = (za + zb) / 2, hz = (zb - za) / 2, N = 12, pts = [];
  for (let i = 0; i <= N; i++) { const v = -1 + 2 * i / N; pts.push(new V3(x, ys + r * P(v) - 0.05, zc + v * hz)); }
  const mode = (X.mode || 0) + (X.hang ? 1 : 0);
  for (let i = 0; i < N; i++) beam(B, pts[i], pts[i + 1], rw, rw * 1.2, { _c: jitR(R, RIB, 0.03), kind: 10, geom: RIBG, t0: T.tra(i, N), cut: X.cut, mode, pivot: i < N / 2 ? pts[i] : pts[i + 1] });
  if (T.cim) cimbra(B, pts.map(q => q.clone().add(new V3(0, -0.08, 0))), ys - 0.25, 0.12, 0.3, T.cim[0], T.cim[1], undefined, { cut: X.cut });
}
// relleno de los riñones: cascote y argamasa hasta cerca de un tercio de la altura, sobre los arranques. Es una sola
// superficie: plana donde la bóveda queda más abajo, y escondida bajo la plementería donde la bóveda sube por encima.
function haunchFill(B, xa, xb, za, zb, ys, r, t0, X, R) {
  const xc = (xa + xb) / 2, zc = (za + zb) / 2, hx = (xb - xa) / 2, hz = (zb - za) / 2, top = ys + 0.73 * r, G = 16;
  const W = (u, v) => ys + r * Math.max(P(u), P(v));
  const H = (u, v) => { const w = W(u, v); return new V3(xc + u * hx, w < top ? top : w - 0.06, zc + v * hz); };
  const c = jitR(R, FILL_C, 0.03);
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const u0 = -1 + 2 * i / G, u1 = u0 + 2 / G, v0 = -1 + 2 * j / G, v1 = v0 + 2 / G;
    if ([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].every(([u, v]) => W(u, v) >= top)) continue;   // todo bajo la plementería
    const a = H(u0, v0), b = H(u1, v0), cc = H(u1, v1), d = H(u0, v1);
    const pv = new V3((a.x + cc.x) / 2, ys, (a.z + cc.z) / 2);
    B.quad(a, b, cc, d, { _c: c, t0, cut: X.cut, mode: X.mode || 0, pivot: pv });
  }
}
const NAVE_T = (j) => 71.5 + 2.4 * j, AISLE_T = (j) => 72.6 + 2.2 * j;
// los tiempos de la obra: cimbra, nervios desde las esquinas, clave, plementería de abajo arriba, relleno
const vaultTimes = (s, ys, r) => ({ cim: [s, s + 4.6], rib: (h, i, k) => s + 0.3 + 0.18 * i + 0.04 * k, key: s + 1.5, web: (cy) => s + 1.9 + 1.5 * (cy - ys) / r,
  tra: (i, N) => s + 0.3 + 0.18 * Math.min(i, N - 1 - i), fill: s + 3.6 });
for (let j = 0; j < 5; j++) {
  const xb = 15 - 6 * j, xa = xb - 6;
  vaultGen(S, xa, xb, -4.5, 4.5, 13, 4.5, 0.36, vaultTimes(NAVE_T(j), 13, 4.5), { seed: 100 + j, cut: j === DETV.j ? 200 : 0 });
  for (const s of [1, -1]) {
    const za = Math.min(4.5 * s, 9.5 * s), zb = Math.max(4.5 * s, 9.5 * s);
    vaultGen(S, xa, xb, za, zb, 5.6, 2.8, 0.26, vaultTimes(AISLE_T(j), 5.6, 2.8), { seed: 200 + j * 2 + (s > 0 ? 0 : 1) });
    if (j === 0) transverse(S, 15, za, zb, 5.6, 2.8, 0.3, vaultTimes(AISLE_T(0), 5.6, 2.8), {}, rngOf(300 + s));
  }
}
transverse(S, 15, -4.5, 4.5, 13, 4.5, 0.4, vaultTimes(70.4, 13, 4.5), {}, rngOf(310));
{ // bóveda de la cabecera: nervios que convergen en una clave
  const s = 70.4, ys = 13, r = 4.5, R = rngOf(320), pt = (k, q, a = 0) => {
    const e = k < 4 ? APV[k].clone().lerp(APV[k + 1], a) : APV[4].clone();
    const p = AC.clone().lerp(e, q); p.y = ys + r * P(q); return p;
  };
  for (let k = 0; k <= 4; k++) {
    const pts = []; for (let i = 0; i <= 6; i++) pts.push(pt(k, 1 - i / 6).add(new V3(0, -0.05, 0)));
    ribLine(S, pts, 0.36, (i, kk = 0) => s + 0.3 + 0.18 * i + 0.04 * kk, {}, R);
    cimbra(S, pts.map(q => q.clone().add(new V3(0, -0.1, 0))), ys - 0.25, 0.12, 0.3, s, s + 4.6);
  }
  S.add(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 8), Mx(15, ys + r, 0), { color: GOLD, t0: s + 1.5, pivot: new V3(15, ys + r - 0.3, 0) });
  for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
    const a0 = i / 6, a1 = (i + 1) / 6, q0 = j / 6, q1 = (j + 1) / 6;
    for (const [A, Bp, C] of [[pt(k, q0, a0), pt(k, q0, a1), pt(k, q1, a1)], [pt(k, q0, a0), pt(k, q1, a1), pt(k, q1, a0)]]) {
      const cy = (A.y + Bp.y + C.y) / 3; S.tri(A, Bp, C, { _c: jitR(R, PLEM, 0.02), kind: 1, t0: s + 1.9 + 1.5 * (cy - ys) / r });
    }
  }
}

// ---------- torre: cornisa, chapitel, pináculos, campana ----------
box(S, TC.x - 3.8, 33, -3.8, TC.x + 3.8, 33.6, 3.8, { color: STONE_B, kind: 1, t0: 95.2 });
S.add(new THREE.ConeGeometry(5.0, 13, 4), Mx(TC.x, 40.1, 0, 1, 1, 1, Math.PI / 4), { color: SLATE, kind: 8, t0: 95.8, pivot: new V3(TC.x, 33.6, 0) });
for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) pinnacle(TC.x + a * 3.35, 33.6, b * 3.35, 96.3, 0.42);
S.add(new THREE.OctahedronGeometry(0.3, 0), Mx(TC.x, 46.65, 0), { color: GOLD, t0: 96.85 });
beam(S, new V3(TC.x, 46.4, 0), new V3(TC.x, 48.6, 0), 0.2, 0.2, { color: GOLD, t0: 96.9 });
beam(S, new V3(TC.x, 47.9, -0.6), new V3(TC.x, 47.9, 0.6), 0.18, 0.18, { color: GOLD, t0: 97.0 });
const BELL = [V2(0.0, 1.3), V2(0.3, 1.28), V2(0.42, 1.1), V2(0.48, 0.7), V2(0.6, 0.3), V2(0.82, 0.04), V2(0.84, 0.0)];
beam(S, new V3(TC.x, 28.2, -2.3), new V3(TC.x, 28.2, 2.3), 0.3, 0.3, { color: WOOD2, kind: 2, t0: 94.3 });
S.add(new THREE.LatheGeometry(BELL, 12), Mx(TC.x, 26.75, 0), { color: 0xcb8f3f, t0: 94.7, pivot: new V3(TC.x, 28, 0) });

// ---------- suelo y altar ----------
box(S, -15, 0, -9.5, 15, 0.12, 9.5, { color: 0xd2c0a0, kind: 1, t0: 97.2, pivot: new V3(15, 0, 0) });
for (let k = 0; k < 4; k++) S.tri(AC.clone().setY(0.12), APV[k].clone().setY(0.12), APV[k + 1].clone().setY(0.12), { color: 0xd2c0a0, kind: 1, t0: 97.2 });
box(S, 16.8, 0, -1.1, 17.9, 1.1, 1.1, { color: 0xf2e9d8, kind: 1, t0: 97.7 });
box(S, 16.7, 1.1, -1.2, 18.0, 1.22, 1.2, { color: GOLD, t0: 97.9 });

// ---------- andamios: pies derechos, tablones y almojayas metidas en los mechinales ----------
function scaffold(x0, z0, x1, z1, inner, spans, y1, T, tEnd) {
  const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), d = new V3(dx / L, 0, dz / L);
  let n = new V3(-d.z, 0, d.x); if (n.dot(new V3((x0 + x1) / 2 - inner.x, 0, (z0 + z1) / 2 - inner.z)) < 0) n.negate();
  const at = (u, y, v) => new V3(x0 + d.x * u + n.x * v, y, z0 + d.z * u + n.z * v);
  const face = 0.7, v1 = face + 0.5, v2 = face + 1.7;
  for (const [ua, ub] of spans) for (let y = 0; y < y1 - 0.5; y += 2) {
    const yb = y + 2, mid = at((ua + ub) / 2, 0, 0);
    const o = { color: WOOD, kind: 2, jitter: 0.06, t0: T(mid.x, mid.z, Math.min(yb, y1)) - 0.5, t1: tEnd(mid.x) };
    for (const u of [ua, ub]) for (const v of [v1, v2]) beam(S, at(u, y, v), at(u, yb + (yb >= y1 - 0.5 ? 1 : 0), v), 0.16, 0.16, o);
    for (const u of [ua, ub]) beam(S, at(u, yb - 0.1, face - 0.35), at(u, yb - 0.1, v2 + 0.25), 0.12, 0.12, { ...o, color: WOOD2 });
    const pm = at((ua + ub) / 2, yb, (v1 + v2) / 2), ang = Math.atan2(-d.z, d.x);
    S.add(BOXN, Mx(pm.x, pm.y + 0.02, pm.z, ub - ua + 0.5, 0.08, v2 - v1 + 0.5, ang), { ...o, color: 0xcda070, pivot: pm });
    if ((y / 2) % 2 === 0) beam(S, at(ua, y, v2 + 0.1), at(ub, yb, v2 + 0.1), 0.1, 0.1, { ...o, color: WOOD2 });
  }
}
const bayspans = BAYS.map(xc => [xc + 15 - 1.9, xc + 15 + 1.9]);
for (const s of [1, -1]) {
  scaffold(-15, 9.5 * s, 15, 9.5 * s, new V3(0, 0, 0), bayspans, 9, tWall, (x) => 44.6 + ew(x) * 1.4);
  scaffold(-15, 4.5 * s, 15, 4.5 * s, new V3(0, 0, 0), bayspans, 18, tWall, (x) => 43.6 + ew(x) * 1.4);
}
for (let k = 0; k < 4; k++) { const a = APV[k], b = APV[k + 1]; scaffold(a.x, a.z, b.x, b.z, AC, [[0.35, a.distanceTo(b) - 0.35]], 18, tWall, () => 43.4); }
[[-1, -1, 1, -1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([a, b, c, d]) =>
  scaffold(TC.x + a * TW, b * TW, TC.x + c * TW, d * TW, TC, [[0.5, 2 * TW - 0.5]], 33, tTower, () => 97.8 + rnd() * 0.8));

// ---------- cuerdas de la traza y cimientos ----------
plan.forEach((f) => {
  const d = new V3().subVectors(f.b, f.a), L = d.length(); d.normalize();
  const ang = Math.atan2(-d.z, d.x), nSeg = Math.max(1, Math.round(L / 4));
  const midAll = f.a.clone().lerp(f.b, 0.5);
  if (f.rope) {
    const tr = 0.8 + 6.2 * ew(midAll.x) + rnd() * 0.4, tOff = 10.6 + 5.2 * ew(midAll.x);
    S.add(BOXN, Mx(midAll.x, 0.015, midAll.z, L, 0.03, 0.42, ang), { color: 0xfbf8ef, t0: tr, t1: tOff, pivot: f.a.clone() });   // línea de cal
    beam(S, f.a.clone().setY(0.12), f.b.clone().setY(0.12), 0.13, 0.13, { color: 0xd9a94f, t0: tr, t1: tOff, pivot: f.a.clone() });
    for (const p of [f.a, f.b]) beam(S, p.clone(), p.clone().setY(1.2), 0.22, 0.22, { color: 0x8a6a48, kind: 2, t0: tr - 0.3, t1: tOff });
  }
  for (let i = 0; i < nSeg; i++) {
    const pa = f.a.clone().addScaledVector(d, L * i / nSeg), pb = f.a.clone().addScaledVector(d, L * (i + 1) / nSeg), mid = pa.clone().lerp(pb, 0.5);
    const tDig = 10.4 + 5.2 * ew(mid.x) + rnd() * 0.4, tFill = 15.8 + 5.4 * ew(mid.x) + rnd() * 0.3;
    S.add(BOXN, Mx(mid.x, 0.02, mid.z, L / nSeg + 0.04, 0.04, f.th + 1.5, ang), { color: DUG, kind: 6, t0: tDig, pivot: mid.clone() });
    S.add(BOXN, Mx(mid.x, 0.25, mid.z, L / nSeg + 0.04, 0.5, f.th + 0.8, ang), { color: FOUND, kind: 1, jitter: 0.03, t0: tFill, pivot: mid.clone() });
    if (f.rope && i % 2 === 0) {
      const nn = new V3(-d.z, 0, d.x); if (nn.dot(new V3(mid.x, 0, mid.z)) < 0) nn.negate();
      const pp = mid.clone().addScaledVector(nn, f.th / 2 + 1.7);
      S.add(new THREE.ConeGeometry(1.0, 0.8, 7), Mx(pp.x, 0.4, pp.z, 1, 1, 1, rnd() * 3), { color: 0x8c6a50, t0: tDig + 0.4, t1: tFill + 0.6 });
    }
  }
});
// cuerda de doce nudos tendida en triángulo 3-4-5
{
  const A = new V3(20, 0.1, 12), B = new V3(23.6, 0.1, 12), C = new V3(20, 0.1, 7.2), o = { color: ROPE, t0: 2.2, t1: 10.4 };
  beam(S, A, B, 0.09, 0.09, o); beam(S, B, C, 0.09, 0.09, o); beam(S, C, A, 0.09, 0.09, o);
  const per = [[A, B, 3], [B, C, 5], [C, A, 4]];
  for (const [p, q, n] of per) for (let i = 0; i < n; i++) { const k = p.clone().lerp(q, i / n); box(S, k.x - 0.14, 0.02, k.z - 0.14, k.x + 0.14, 0.26, k.z + 0.14, { color: 0x9c7a50, t0: 2.4 + i * 0.05, t1: 10.4 }); }
  for (const p of [A, B, C]) beam(S, p.clone().setY(0), p.clone().setY(0.8), 0.16, 0.16, { color: 0x8a6a48, kind: 2, t0: 2.0, t1: 10.4 });
}
// primera piedra, bendecida y asentada en la cabecera
box(S, 20.3, 0.0, 5.6, 21.1, 0.6, 6.4, { color: STONE, kind: 1, t0: 16.4, t1: 23 });
box(S, 20.35, 0.6, 5.96, 21.05, 0.63, 6.04, { color: 0xb8322c, t0: 16.6, t1: 23 });
box(S, 20.66, 0.6, 5.65, 20.74, 0.63, 6.35, { color: 0xb8322c, t0: 16.6, t1: 23 });

// ---------- última etapa: fundición de la campana, vidrieros, cruces de consagración ----------
{
  const x = -26.4, z = 7.6, o = { t0: 87.4, t1: 95.4 };
  AV(x - 3.6, z - 2.6, x + 2.6, z + 2.6);
  S.add(new THREE.CylinderGeometry(1.5, 1.5, 0.05, 14), Mx(x, 0.025, z), { color: 0x4b3a2e, ...o });
  for (const a of [0.6, 2.4, 4.0]) S.add(new THREE.ConeGeometry(0.75, 0.6, 7), Mx(x + Math.cos(a) * 2.2, 0.3, z + Math.sin(a) * 2.2), { color: 0x8c6a50, ...o });
  S.add(new THREE.LatheGeometry(BELL.map(p => V2(p.x * 1.25, p.y * 1.25)), 12), Mx(x, 0.05, z), { color: 0xb46e48, t0: 88.0, t1: 94.2 });
  box(S, x - 3.0, 0, z - 0.7, x - 1.7, 2.2, z + 0.7, { color: 0xa69479, kind: 1, ...o });
  box(S, x - 2.8, 0.3, z + 0.7, x - 1.9, 1.0, z + 0.78, { color: FIRE, kind: 7, ...o });
  beam(S, new V3(x - 1.75, 1.95, z), new V3(x - 0.15, 1.66, z), 0.16, 0.08, { color: FIRE, kind: 7, t0: 90.2, t1: 92.6 });   // bronce fundido
  SMOKE.push([x - 2.35, 2.5, z, 87.6, 95, 0.9]);
}
{
  const o = { t0: 86.6, t1: 96.6 };
  box(S, 12.2, 0.8, 16.9, 14.8, 0.9, 17.9, { color: WOOD, kind: 2, ...o });
  for (const [x, z] of [[12.35, 17.05], [14.65, 17.05], [12.35, 17.75], [14.65, 17.75]]) box(S, x - 0.07, 0, z - 0.07, x + 0.07, 0.8, z + 0.07, { color: WOOD2, ...o });
  box(S, 12.4, 0.9, 17.0, 13.5, 0.92, 17.8, { color: LIME, ...o });
  [0x2a4fb8, 0xb8322c, 0xe8a832, 0x2f8a4e, 0x7a3fa0, 0x2a4fb8, 0xe8a832, 0xb8322c].forEach((c, i) =>
    box(S, 13.65 + (i % 4) * 0.27, 0.9, 17.05 + Math.floor(i / 4) * 0.36, 13.88 + (i % 4) * 0.27, 0.94, 17.35 + Math.floor(i / 4) * 0.36, { color: c, t0: 86.9 + i * 0.05, t1: 96.6 }));
  box(S, 15.4, 0, 16.9, 16.4, 1.15, 17.9, { color: 0xa69479, kind: 1, ...o });
  box(S, 15.65, 0.25, 17.9, 16.15, 0.7, 17.96, { color: FIRE, kind: 7, ...o });
  SMOKE.push([15.9, 1.4, 17.4, 86.8, 96.4, 0.5]);
}
{
  const CROSS = [];
  for (const xc of [-12, 0, 6, 12]) CROSS.push([new V3(xc + 1.75, 1.75, 10.13), new V3(0, 0, 1)]);
  for (const s of [1, -1]) CROSS.push([new V3(15.63, 1.75, 7 * s), new V3(1, 0, 0)]);
  for (let k = 0; k < 4; k++) { const m = APV[k].clone().lerp(APV[k + 1], 0.5), nr = new V3(m.x - AC.x, 0, m.z - AC.z).normalize(); CROSS.push([m.addScaledVector(nr, 0.73).setY(2.2), nr]); }
  for (const xc of [-6, 6]) CROSS.push([new V3(xc + 1.75, 1.75, -10.13), new V3(0, 0, -1)]);
  CROSS.forEach(([p, nr], i) => {
    const ry = Math.atan2(nr.x, nr.z), t0 = 99.9 + i * 0.28, q = p.clone().addScaledVector(nr, 0.04);
    S.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), MxE(p.x, p.y, p.z, Math.PI / 2, ry, 0), { color: 0xf4e9d0, t0, pivot: p });
    S.add(BOXN, MxE(q.x, q.y, q.z, 0, ry, 0, 0.5, 0.11, 0.04), { color: 0xb8322c, t0: t0 + 0.1, pivot: q });
    S.add(BOXN, MxE(q.x, q.y, q.z, 0, ry, 0, 0.11, 0.5, 0.04), { color: 0xb8322c, t0: t0 + 0.1, pivot: q });
  });
}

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

const church = S.mesh();
scene.add(church);
