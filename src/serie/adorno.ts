// Las piezas de detalle de la iglesia de la serie, las que hacen que se lea como gótica a la distancia del panorámico:
// la tracería de las ventanas y el rosetón, los pináculos con gabletes, ganchos y remate, las gárgolas, las bolas
// de la moldura (el adorno de fines del XV en Castilla), los canecillos bajo la cornisa y el tejado de teja curva,
// con la canal y la cobija en la geometría para que la luz las dibuje.
//
// Todo va a la malla de la obra (S) con su año, igual que el resto de iglesia.ts. Nada de esto lo usa la web.
import * as THREE from 'three';
import { Builder, Mx, Pieza, archPts, beam, box, placeShape } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V2, V3 } from '../motor/util';
import { S } from '../obra/escena';

// ---------- figuras planas ----------
// arco apuntado equilátero de ancho w y alto total h (si h pide más que el arco, las jambas suben rectas)
export function apuntado(w: number, h: number, n = 12) {
  const hs = Math.max(0, h - 0.866 * w), a = archPts(w, n), s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0);
  for (let i = a.length - 1; i >= 0; i--) s.lineTo(a[i].x, a[i].y + hs);
  s.closePath(); return s;
}
// los puntos de un arco apuntado, para usarlos como hueco (x desplazado en cx, desde y0)
function apuntadoPts(cx: number, y0: number, w: number, h: number, n = 10) {
  const hs = Math.max(0, h - 0.866 * w), a = archPts(w, n), out = [V2(cx - w / 2, y0), V2(cx + w / 2, y0)];
  for (let i = a.length - 1; i >= 0; i--) out.push(V2(cx + a[i].x, y0 + a[i].y + hs));
  return out;
}
export function carpanel(w: number, h: number) {
  const r = 0.3 * w, hs = h - r, s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hs);
  for (let i = 1; i < 16; i++) { const a = Math.PI * i / 16; s.lineTo(w / 2 * Math.cos(a), hs + r * Math.sin(a)); }
  s.lineTo(-w / 2, hs); s.closePath(); return s;
}
const circulo = (cx: number, cy: number, r: number, n = 14) => Array.from({ length: n }, (_, i) => V2(cx + r * Math.cos(2 * Math.PI * i / n), cy + r * Math.sin(2 * Math.PI * i / n)));
// una figura plana sobre un muro: c en la cara, afuera la normal, sale cuánto se adelanta su centro y grueso su espesor
export function sobre(sh: THREE.Shape, c: THREE.Vector3, afuera: THREE.Vector3, sale: number, grueso: number, o: Pieza) {
  placeShape(S, sh, c.clone().addScaledVector(afuera, sale), new V3(afuera.z, 0, -afuera.x), grueso, o);
}
// una puerta o ventana de medio punto: w de ancho y h hasta la clave
export function medioPunto(w: number, h: number) {
  const r = w / 2, hs = h - r, s = new THREE.Shape();
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hs);
  for (let i = 1; i < 16; i++) { const a = Math.PI * i / 16; s.lineTo(r * Math.cos(a), hs + r * Math.sin(a)); }
  s.lineTo(-r, hs); s.closePath(); return s;
}
// un marco: la figura de afuera con la de adentro como hueco
export function marco(afuera: THREE.Shape, adentro: THREE.Shape) {
  afuera.holes.push(new THREE.Path(adentro.getPoints())); return afuera;
}

// ---------- tracería ----------
// La piedra que llena el hueco de una ventana gótica: dos luces apuntadas con un parteluz y, arriba, un óculo con
// cuatro lóbulos; en las angostas, una luz con un óculo chico. Es una placa con agujeros, de barras de unos 10 cm.
export function traceria(w: number, h: number, m = 0.1) {
  const s = apuntado(w, h), hs = Math.max(0, h - 0.866 * w);
  if (w < 1.3) {                                    // una luz y un óculo en la cabeza
    const lw = w - 2 * m, r = 0.2 * w, yc = hs + 0.866 * w - m - r - 0.08 * w;
    s.holes.push(new THREE.Path(apuntadoPts(0, m, lw, Math.max(lw, yc - r - 2 * m - m))));
    s.holes.push(new THREE.Path(circulo(0, yc, r)));
    return s;
  }
  const lw = (w - 3 * m) / 2, lh = 0.866 * lw, r = 0.22 * w;
  const yc = hs + Math.sqrt(Math.max(0, (w - m - r) ** 2 - (w / 2) ** 2));
  const yl = Math.min(hs - 0.05 * w, yc - r - m - lh);
  for (const sg of [-1, 1]) s.holes.push(new THREE.Path(apuntadoPts(sg * (m / 2 + lw / 2), m, lw, yl - m + lh)));
  for (let k = 0; k < 4; k++) {                     // cuatrilóbulo: cuatro agujeros redondos alrededor del centro
    const a = Math.PI / 4 + k * Math.PI / 2;
    s.holes.push(new THREE.Path(circulo(0.55 * r * Math.cos(a), yc + 0.55 * r * Math.sin(a), 0.3 * r, 10)));
  }
  return s;
}
// el rosetón: un disco con una flor de ocho pétalos, un centro y ocho luces chicas entre los pétalos
export function roseton(r: number) {
  const s = new THREE.Shape(circulo(0, 0, r, 32));
  s.holes.push(new THREE.Path(circulo(0, 0, 0.17 * r, 12)));
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, b = a + Math.PI / 8;
    s.holes.push(new THREE.Path(circulo(0.58 * r * Math.cos(a), 0.58 * r * Math.sin(a), 0.2 * r, 12)));
    s.holes.push(new THREE.Path(circulo(0.86 * r * Math.cos(b), 0.86 * r * Math.sin(b), 0.08 * r, 8)));
  }
  return s;
}

// ---------- pináculo, gárgola, bolas, canecillos ----------
const ganchoG = new THREE.TetrahedronGeometry(1, 0);
// Pináculo: fuste cuadrado, cuatro gabletes, la aguja con ganchos en las aristas y un remate en cruz de hojas.
export function pinaculo(x: number, y: number, z: number, t: number, o: Pieza, s = 0.6, h = 2.4) {
  const f = h * 0.4, ag = h * 0.6 - s * 0.3;
  box(S, x - s / 2, y, z - s / 2, x + s / 2, y + f, z + s / 2, { ...o, t0: t });
  box(S, x - s * 0.58, y + f - 0.08, z - s * 0.58, x + s * 0.58, y + f + 0.02, z + s * 0.58, { ...o, t0: t + 0.03 });
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {        // gabletes, uno por cara
    placeShape(S, new THREE.Shape([V2(-s / 2, 0), V2(s / 2, 0), V2(0, s * 0.62)]), new V3(x + dx * s * 0.45, y + f, z + dz * s * 0.45), new V3(dz, 0, -dx), s * 0.12, { ...o, t0: t + 0.06 });
  }
  const yb = y + f + 0.02, R = s * 0.5;
  S.add(new THREE.ConeGeometry(R * Math.SQRT2, ag, 4), Mx(x, yb + ag / 2, z, 1, 1, 1, Math.PI / 4), { ...o, t0: t + 0.08, pivot: new V3(x, yb, z) });
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const q of [0.22, 0.47, 0.7]) {   // ganchos
    const p = new V3(x + a * R * (1 - q), yb + ag * q, z + b * R * (1 - q)), k = s * 0.11 * (1 - q * 0.5);
    S.add(ganchoG, Mx(p.x + a * k * 0.5, p.y, p.z + b * k * 0.5, k, k, k, Math.atan2(a, b)), { ...o, t0: t + 0.1 });
  }
  const yr = yb + ag;                                                  // remate: una bola y cuatro hojas en cruz
  S.add(new THREE.OctahedronGeometry(s * 0.14, 0), Mx(x, yr + s * 0.06, z), { ...o, t0: t + 0.12 });
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.add(ganchoG, Mx(x + a * s * 0.13, yr + s * 0.2, z + b * s * 0.13, s * 0.09, s * 0.12, s * 0.09), { ...o, t0: t + 0.12 });
  S.add(new THREE.OctahedronGeometry(s * 0.1, 0), Mx(x, yr + s * 0.36, z, 1, 1.6, 1), { ...o, t0: t + 0.13 });
}
// Gárgola: el animal que escupe el agua del tejado lejos del muro. p es donde sale de la piedra; afuera, hacia dónde.
export function gargola(p: THREE.Vector3, afuera: THREE.Vector3, t: number, o: Pieza, largo = 1.2) {
  const lado = new V3(-afuera.z, 0, afuera.x), q = p.clone().addScaledVector(afuera, largo).add(new V3(0, -0.12, 0));
  beam(S, p, q, 0.26, 0.28, { ...o, t0: t, side: lado });                                 // el cuerpo
  const cab = q.clone().addScaledVector(afuera, 0.12).add(new V3(0, 0.04, 0));
  beam(S, q.clone().addScaledVector(afuera, -0.05), cab.clone().addScaledVector(afuera, 0.16), 0.3, 0.34, { ...o, t0: t + 0.02, side: lado });   // la cabeza
  for (const sg of [-1, 1]) S.add(ganchoG, Mx(cab.x + lado.x * sg * 0.1, cab.y + 0.22, cab.z + lado.z * sg * 0.1, 0.07, 0.11, 0.07), { ...o, t0: t + 0.03 });   // orejas
  beam(S, cab.clone().addScaledVector(afuera, 0.17).add(new V3(0, -0.06, 0)), cab.clone().addScaledVector(afuera, 0.22).add(new V3(0, -0.06, 0)), 0.12, 0.07, { color: 0x4a3f36, t0: t + 0.03, cut: o.cut, side: lado });   // la boca
  for (const sg of [-1, 1]) beam(S, p.clone().addScaledVector(afuera, 0.45).addScaledVector(lado, sg * 0.1).add(new V3(0, -0.06, 0)), p.clone().addScaledVector(afuera, 0.35).addScaledVector(lado, sg * 0.1).add(new V3(0, -0.34, 0)), 0.07, 0.07, { ...o, t0: t + 0.02 });   // patas
}
const bolaG = new THREE.IcosahedronGeometry(1, 0);
// una fila de bolas de a a b, cada paso; r su radio
export function bolas(a: THREE.Vector3, b: THREE.Vector3, paso: number, r: number, t: number, o: Pieza) {
  const L = a.distanceTo(b), n = Math.max(1, Math.round(L / paso));
  for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); S.add(bolaG, Mx(p.x, p.y + r, p.z, r, r, r), { ...o, t0: t + 0.002 * i }); }
}
// canecillos: los modillones bajo la cornisa, de a a b, salen hacia afuera
export function canecillos(a: THREE.Vector3, b: THREE.Vector3, afuera: THREE.Vector3, paso: number, t: number, o: Pieza, sale = 0.32, alto = 0.3) {
  const L = a.distanceTo(b), n = Math.max(1, Math.round(L / paso)), lado = new V3(-afuera.z, 0, afuera.x);
  for (let i = 0; i <= n; i++) {
    const p = a.clone().lerp(b, i / n);
    beam(S, p.clone().add(new V3(0, -alto / 2, 0)), p.clone().addScaledVector(afuera, sale).add(new V3(0, -alto / 2 + 0.04, 0)), 0.16, alto, { ...o, t0: t, side: lado });
  }
}

// ---------- tejado de teja curva ----------
// Un faldón entre el alero (de A a B) y su remate: la canal y la cobija van en la geometría, una canal cada 44 cm, y
// la luz las dibuja de lejos; las hiladas y el tono de cada teja los pone el sombreador (Kind.TejaSerie), que lee en
// aLocal la posición del vértice en el faldón medida en tejas (a lo largo del alero) y en hiladas (pendiente arriba).
// largo(u) dice cuánto mide el faldón pendiente arriba en el punto u del alero: constante en un faldón de cuatro
// lados, hasta cero en las puntas de uno de tres. tiempo(f) da el año de la banda que empieza a la fracción f.
const TEJA = 0.44, HILADA = 0.31, COBIJA = 0.05;
const PERFIL: [number, number][] = [[0, 0], [0.3, 0], [0.42, 1], [0.58, 1], [0.7, 0], [1, 0]];
export function faldon(A: THREE.Vector3, B: THREE.Vector3, hacia: THREE.Vector3, largo: (u: number) => number, tiempo: (f: number) => number, o: Pieza, bandas = 3, b: Builder = S) {
  const d = B.clone().sub(A), L = d.length(); d.normalize();
  const sube = hacia.clone().sub(A); sube.addScaledVector(d, -sube.dot(d)).normalize();
  const n = new V3().crossVectors(d, sube); if (n.y < 0) n.negate();
  const N = Math.max(1, Math.round(L / TEJA)), p = L / N, c = new THREE.Color(o.color ?? 0xd26b47);
  const P = (u: number, v: number, h: number) => A.clone().addScaledVector(d, u).addScaledVector(sube, v).addScaledVector(n, h);
  const nn = new V3(), e1 = new V3(), e2 = new V3(), lc = new V3(), ZZ = new V3();
  for (let k = 0; k < bandas; k++) {
    const f0 = k / bandas, f1 = (k + 1) / bandas, t0 = tiempo(f0);
    const pv = P(L / 2, largo(L / 2) * f0, 0), op: Pieza = { kind: Kind.TejaSerie, ...o, t0 };
    for (let i = 0; i < N; i++) for (let j = 0; j < PERFIL.length - 1; j++) {
      const ua = p * (i + PERFIL[j][0]), ub = p * (i + PERFIL[j + 1][0]), ha = COBIJA * PERFIL[j][1], hb = COBIJA * PERFIL[j + 1][1];
      const la = largo(ua), lb = largo(ub);
      if (la < 1e-3 && lb < 1e-3) continue;
      const q = [P(ua, la * f0, ha), P(ub, lb * f0, hb), P(ub, lb * f1, hb), P(ua, la * f1, ha)];
      const uv = [[ua, la * f0], [ub, lb * f0], [ub, lb * f1], [ua, la * f1]];
      for (const [a, bb, cc] of [[0, 1, 2], [0, 2, 3]]) {
        e1.subVectors(q[bb], q[a]); e2.subVectors(q[cc], q[a]); nn.crossVectors(e1, e2);
        if (nn.lengthSq() < 1e-10) continue;
        nn.normalize(); if (nn.dot(n) < 0) nn.negate();
        for (const m of [a, bb, cc]) b.push(q[m], nn, c, op, pv, lc.set(uv[m][0] / p, uv[m][1] / HILADA, 0), ZZ);
      }
    }
  }
}
// la arista de un tejado (cumbrera o limatesa): una fila de cobijas, de a a b
export function arista(a: THREE.Vector3, b: THREE.Vector3, t: number, o: Pieza, w = 0.34) {
  beam(S, a.clone().add(new V3(0, 0.05, 0)), b.clone().add(new V3(0, 0.05, 0)), w, w * 0.45, { ...o, t0: t });
}

// ---------- el nido de cigüeñas ----------
// Un nido de ramas en lo alto de un hastial o de la espadaña, con una cigüeña de pie y otra echada.
export function nido(x: number, y: number, z: number, t0: number, t1 = 1e4, ry = 0) {
  const o = (color: number, j = 0): Pieza => ({ color, jitter: j, t0, t1 });
  S.add(new THREE.CylinderGeometry(0.85, 0.6, 0.45, 9), Mx(x, y + 0.22, z), o(0x8a6a48, 0.05));
  S.add(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 9), Mx(x, y + 0.45, z), o(0x6e5238));
  for (let k = 0; k < 7; k++) {                                   // ramas que asoman
    const a = k * 0.9 + 0.3, p = new V3(x + 0.8 * Math.cos(a), y + 0.3 + 0.1 * (k % 2), z + 0.8 * Math.sin(a));
    beam(S, p, p.clone().add(new V3(0.35 * Math.cos(a + 1.2), 0.08, 0.35 * Math.sin(a + 1.2))), 0.05, 0.05, o(0x7a5a3c));
  }
  const ciguena = (px: number, pz: number, a: number, dePie: boolean) => {
    const f = new V3(Math.sin(a), 0, Math.cos(a)), y0 = y + 0.48 + (dePie ? 0.55 : 0.05);
    if (dePie) for (const s of [-1, 1]) beam(S, new V3(px + f.z * s * 0.08, y + 0.48, pz - f.x * s * 0.08), new V3(px + f.z * s * 0.08, y0 + 0.05, pz - f.x * s * 0.08), 0.04, 0.04, o(0xe0603a));
    S.add(ICO1, Mx(px, y0 + 0.18, pz, 0.2, 0.2, 0.36, a), o(0xf6f3ec));
    for (const s of [-1, 1]) S.add(new THREE.BoxGeometry(1, 1, 1), Mx(px + f.z * s * 0.15 - f.x * 0.12, y0 + 0.2, pz - f.x * s * 0.15 - f.z * 0.12, 0.08, 0.14, 0.4, a), o(0x2b2b33));
    const cuello = new V3(px + f.x * 0.22, y0 + 0.3, pz + f.z * 0.22), cab = cuello.clone().add(new V3(f.x * 0.06, dePie ? 0.4 : 0.22, f.z * 0.06));
    beam(S, cuello, cab, 0.08, 0.08, o(0xf6f3ec));
    S.add(ICO1, Mx(cab.x, cab.y, cab.z, 0.09, 0.09, 0.1, a), o(0xf6f3ec));
    beam(S, cab, cab.clone().add(new V3(f.x * 0.32, -0.08, f.z * 0.32)), 0.04, 0.05, o(0xe0603a));
  };
  ciguena(x - 0.2 * Math.cos(ry), z + 0.2 * Math.sin(ry), ry + 0.4, true);
  ciguena(x + 0.25 * Math.cos(ry), z - 0.25 * Math.sin(ry), ry + 2.6, false);
}
const ICO1 = new THREE.IcosahedronGeometry(1, 0);
