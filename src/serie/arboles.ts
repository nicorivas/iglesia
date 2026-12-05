// Los árboles de la serie, a escala real (Nico, 23-nov: «mejora los árboles»). Cada especie tiene su forma: el tronco
// con su grosor y su altura hasta la cruz, las ramas que salen de ahí, y la copa hecha de racimos de hojas (poliedros
// algo deformes, de dos o tres verdes, más claros arriba, donde da el sol). Se miran y se iteran en el taller, «Los
// árboles» (src/objetos/arboles.ts), con las cuatro estaciones.
//
// La copa no se ve de polígonos (Nico, 3-dic: «los árboles no funcionan tan bien con polígonos tan marcados»): se
// ilumina con la normal de cada vértice, la del racimo mezclada con la de la copa entera (Bulto, motor/geometria.ts), en
// bandas planas (Kind.Copa, motor/material.ts); y el contorno repasa solo el borde de cada bulto.
//
// Un árbol se arma en dos partes: el tronco (fijo, en la maqueta) y la copa con sus ramas (en su malla, para que el
// viento la meza: vida.ts, copa()). Lejos, con menos racimos.
import * as THREE from 'three';
import { Builder, Pieza } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3, rngOf } from '../motor/util';
import { MODELOS, meterMalla } from './modelos';

export type Especie = 'olmo' | 'encina' | 'chopo' | 'almendro' | 'olivo' | 'pino' | 'sauce';
export type Estacion = 'primavera' | 'verano' | 'otoño' | 'invierno';
export const ESPECIES: Especie[] = ['olmo', 'encina', 'chopo', 'almendro', 'olivo', 'pino', 'sauce'];
export const ESTACIONES: Estacion[] = ['verano', 'otoño', 'invierno', 'primavera'];

interface Forma {
  nombre: string;
  alto: number;                  // metros, de un árbol hecho
  cruz: number;                  // dónde se abre el tronco, en fracción del alto
  grueso: number;                // diámetro del tronco al pie, en fracción del alto
  ramas: [number, number];       // cuántas ramas salen de la cruz
  abre: number;                  // cuánto se abren las ramas desde la vertical (radianes)
  copa: [number, number, number];   // centro de la copa (fracción del alto) y sus semiejes ancho y alto (fracción del alto)
  racimos: number;               // cuántos racimos de hojas, de cerca
  tam: [number, number];         // radio de un racimo, en fracción del alto
  verde: number[]; otoño?: number[]; flor?: number[]; primavera?: number[];   // los colores; sin otoño, es de hoja perenne
  corteza: number;
  forma?: 'parasol' | 'cuelga' | 'huso';
}
export const FORMAS: Record<Especie, Forma> = {
  olmo: { nombre: 'olmo', alto: 15, cruz: 0.32, grueso: 0.055, ramas: [3, 4], abre: 0.55, copa: [0.66, 0.4, 0.31], racimos: 30, tam: [0.11, 0.16],
    verde: [0x5f9446, 0x6f9f4c, 0x7fae55], otoño: [0xd8b440, 0xc9a032, 0xe0c25a], primavera: [0x9cc75e, 0xa8d06a], corteza: 0x6e5a48 },
  encina: { nombre: 'encina', alto: 9, cruz: 0.24, grueso: 0.08, ramas: [4, 5], abre: 0.95, copa: [0.6, 0.58, 0.34], racimos: 28, tam: [0.14, 0.19],
    verde: [0x456c3d, 0x4f7a45, 0x5d8a4c], corteza: 0x5a5048 },
  chopo: { nombre: 'chopo', alto: 21, cruz: 0.28, grueso: 0.04, ramas: [3, 4], abre: 0.3, copa: [0.62, 0.15, 0.38], racimos: 24, tam: [0.065, 0.09],
    verde: [0x7fa84c, 0x8fb653, 0x9cbf5f], otoño: [0xe8c440, 0xf0d050, 0xd9b030], primavera: [0xb2d070, 0xc0d880], corteza: 0xcfc6b2, forma: 'huso' },
  almendro: { nombre: 'almendro', alto: 5.5, cruz: 0.24, grueso: 0.05, ramas: [3, 5], abre: 0.8, copa: [0.62, 0.5, 0.32], racimos: 16, tam: [0.14, 0.19],
    verde: [0x8fb560, 0x9bbf6a, 0xa8c477], otoño: [0xc8a050, 0xb88a48], flor: [0xf6e4ea, 0xfaeef2, 0xf0d0dc], corteza: 0x5a4436 },
  olivo: { nombre: 'olivo', alto: 5, cruz: 0.22, grueso: 0.09, ramas: [3, 4], abre: 0.75, copa: [0.6, 0.55, 0.36], racimos: 18, tam: [0.15, 0.2],
    verde: [0x8a9a72, 0x95a67e, 0xa3b08e], corteza: 0x7a7066 },
  pino: { nombre: 'pino piñonero', alto: 14, cruz: 0.62, grueso: 0.04, ramas: [4, 6], abre: 1.0, copa: [0.86, 0.42, 0.12], racimos: 18, tam: [0.09, 0.13],
    verde: [0x3f6a3a, 0x4a7742, 0x557f48], corteza: 0x8a5a40, forma: 'parasol' },
  sauce: { nombre: 'sauce', alto: 9, cruz: 0.26, grueso: 0.07, ramas: [3, 5], abre: 0.7, copa: [0.58, 0.48, 0.36], racimos: 22, tam: [0.11, 0.15],
    verde: [0x8fb560, 0x9fc06a, 0xaccb78], otoño: [0xc8c060, 0xb8b058], primavera: [0xb6d47e], corteza: 0x6a5a48, forma: 'cuelga' },
};

// ---------- los racimos: poliedros algo deformes, de unas pocas variantes, para que no se repitan ----------
const VARIANTES: THREE.BufferGeometry[][] = [[], []];
function racimoGeo(r: () => number, cerca: boolean) {
  const lista = VARIANTES[cerca ? 1 : 0];
  if (lista.length < 6) {
    const g = new THREE.IcosahedronGeometry(1, cerca ? 1 : 0).toNonIndexed(), p = g.attributes.position, rr = rngOf(lista.length * 7 + (cerca ? 3 : 1)), corr = new Map<string, number>();
    for (let i = 0; i < p.count; i++) {
      const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      if (!corr.has(k)) corr.set(k, 0.82 + rr() * 0.36);
      const f = corr.get(k)!; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f);
    }
    // la normal de cada vértice, la de la esfera de antes de deformarlo (la deformación es a lo largo del radio): el
    // racimo se ilumina redondo (material.ts, Copa)
    const nr = g.attributes.normal, d = new V3();
    for (let i = 0; i < p.count; i++) { d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); nr.setXYZ(i, d.x, d.y, d.z); }
    lista.push(g);
  }
  return lista[Math.floor(r() * lista.length)];
}

// ---------- el plan de un árbol: el tronco, las ramas y los racimos, en metros, desde el pie ----------
export interface Plan { especie: Especie; alto: number; cruz: THREE.Vector3; grueso: number; lejos: boolean;
  ramas: { a: THREE.Vector3; b: THREE.Vector3; r: number }[]; racimos: { p: THREE.Vector3; s: THREE.Vector3; rot: number; luz: number; k: number }[] }
export function plan(especie: Especie, alto: number, semilla: number, lejos = false): Plan {
  const F = FORMAS[especie], R = rngOf(semilla), H = alto;
  const ladea = new V3((R() - 0.5) * 0.08 * H, 0, (R() - 0.5) * 0.08 * H);
  const cruz = new V3(0, F.cruz * H, 0).add(ladea.clone().multiplyScalar(F.cruz));
  const C = new V3(0, F.copa[0] * H, 0).add(ladea.clone().multiplyScalar(0.6)), RX = F.copa[1] * H, RY = F.copa[2] * H;
  const ramas: Plan['ramas'] = [];
  const n = F.ramas[0] + Math.floor(R() * (F.ramas[1] - F.ramas[0] + 1)), az0 = R() * 6.3;
  const puntas: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const az = az0 + i / n * Math.PI * 2 + (R() - 0.5) * 0.6, inc = F.abre * (0.75 + R() * 0.5);
    const dir = new V3(Math.sin(inc) * Math.cos(az), Math.cos(inc), Math.sin(inc) * Math.sin(az));
    // hasta el borde de la copa en esa dirección, un poco adentro
    const fin = C.clone().add(new V3(dir.x * RX * 0.72, (dir.y - 0.35) * RY * 0.9, dir.z * RX * 0.72));
    if (F.forma === 'parasol') fin.y = C.y - RY * 0.1;
    const medio = cruz.clone().lerp(fin, 0.5).add(new V3((R() - 0.5) * 0.06 * H, 0.04 * H, (R() - 0.5) * 0.06 * H));
    const g = F.grueso * H * 0.5 * 0.62;
    ramas.push({ a: cruz.clone(), b: medio, r: g }, { a: medio, b: fin, r: g * 0.65 });
    puntas.push(fin);
    // ramillas desde la punta, y de cada una otras dos más finas (lo que se ve en invierno)
    // (lejos, las de hoja perenne no las muestran nunca: quedan dentro de la copa; el azar se gasta igual)
    for (let k = 0; k < 3; k++) {
      const q = fin.clone().add(new V3((R() - 0.5) * RX * 0.55, (0.15 + R() * 0.35) * RY * (F.forma === 'cuelga' ? -0.6 : 1), (R() - 0.5) * RX * 0.55));
      if (!lejos || F.otoño) ramas.push({ a: fin, b: q, r: g * 0.34 });
      if (!lejos) for (let j = 0; j < 2; j++) {
        const w = q.clone().add(new V3((R() - 0.5) * RX * 0.35, (0.05 + R() * 0.25) * RY * (F.forma === 'cuelga' ? -0.8 : 1), (R() - 0.5) * RX * 0.35));
        ramas.push({ a: q, b: w, r: g * 0.16 });
      }
    }
  }
  // el tronco sigue un poco arriba de la cruz en los árboles de guía (chopo, pino)
  if (F.forma === 'huso') ramas.push({ a: cruz.clone(), b: C.clone().add(new V3(0, RY * 0.6, 0)), r: F.grueso * H * 0.5 * 0.6 });
  // los racimos: repartidos en la copa, más afuera que adentro y más arriba que abajo; algunos en la punta de cada rama
  const racimos: Plan['racimos'] = [];
  const N = Math.max(4, Math.round(F.racimos * (lejos ? 0.4 : 1)));
  const pone = (p: THREE.Vector3) => {
    const t = (F.tam[0] + R() * (F.tam[1] - F.tam[0])) * H * (lejos ? 1.35 : 1);
    const s = F.forma === 'cuelga' ? new V3(t * 0.9, t * 1.5, t * 0.9) : F.forma === 'parasol' ? new V3(t * 1.4, t * 0.6, t * 1.4) : F.forma === 'huso' ? new V3(t, t * 1.6, t) : new V3(t, t * 0.85, t);
    const luz = Math.min(1, Math.max(0, (p.y - (C.y - RY)) / (2 * RY)));
    racimos.push({ p: F.forma === 'cuelga' ? p.clone().add(new V3(0, -t * 0.5, 0)) : p, s, rot: R() * 6.3, luz, k: R() });
  };
  for (const p of puntas) pone(p.clone().add(new V3(0, RY * 0.15, 0)));
  for (let i = puntas.length; i < N; i++) {
    const u = R(), az = R() * 6.3, el = Math.asin(Math.min(1, Math.max(-1, 2 * Math.pow(u, 0.7) - 1))), rad = 0.55 + 0.45 * Math.sqrt(R());
    pone(C.clone().add(new V3(Math.cos(el) * Math.cos(az) * RX * rad, Math.sin(el) * RY * rad, Math.cos(el) * Math.sin(az) * RX * rad)));
  }
  return { especie, alto: H, cruz, grueso: F.grueso * H, lejos, ramas, racimos };
}

// ---------- armar ----------
const TRONCO = new THREE.CylinderGeometry(0.72, 1, 1, 7, 1).toNonIndexed();   // ahusado: arriba más fino
function palo(b: Builder, a: THREE.Vector3, c: THREE.Vector3, r: number, o: Pieza) {
  const d = c.clone().sub(a), L = d.length(); if (L < 1e-3) return;
  const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize());
  b.add(TRONCO, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, new V3(r, L, r)), o);
}
// el tronco, del pie a la cruz (en el lugar x, z)
export function armarTronco(b: Builder, P: Plan, x: number, z: number, o: Pieza = {}, y = 0) {
  const F = FORMAS[P.especie], base = new V3(x, y, z);
  palo(b, base, base.clone().add(P.cruz).add(new V3(0, P.grueso * 0.3, 0)), P.grueso * 0.5, { color: F.corteza, kind: Kind.Madera, jitter: 0.04, ...o });
  if (P.especie === 'olivo') palo(b, base.clone().add(new V3(0.15, 0, -0.1)), base.clone().add(P.cruz).add(new V3(0.35, 0, 0.25)), P.grueso * 0.32, { color: F.corteza, kind: Kind.Madera, jitter: 0.04, ...o });
}
// las ramas y la copa, con el origen en `o0` (la cruz, si la copa va en su malla; el pie del árbol si no)
export function armarCopa(b: Builder, P: Plan, o0: THREE.Vector3, est: Estacion = 'verano', o: Pieza = {}) {
  const F = FORMAS[P.especie], ramas: Pieza = { color: F.corteza, kind: Kind.Madera, jitter: 0.04, ...o };
  for (const r of P.ramas) palo(b, r.a.clone().add(o0), r.b.clone().add(o0), r.r, ramas);
  const caduca = !!F.otoño;
  if (est === 'invierno' && caduca) return;
  const colores = est === 'otoño' && F.otoño ? F.otoño : est === 'primavera' && F.flor ? F.flor : est === 'primavera' && F.primavera ? F.primavera : F.verde;
  // lejos, los racimos de veinte caras; de cerca, de ochenta (antes se decidía por cuántos racimos tenía el árbol, y una
  // encina de lejos, con once, salía con los de cerca: la tierra de alrededor pesaba el doble)
  // (los chopos, también de lejos con los de ochenta: altos y sueltos contra el cielo, los de veinte se veían de
  // polígonos y, como todos los racimos venían derechos, cada copa parecía ladearse para el mismo lado; Nico, 4-dic)
  const cerca = !P.lejos || P.especie === 'chopo';
  // la copa entera como un bulto: la caja de sus racimos (geometria.ts, Bulto)
  const caja = new THREE.Box3();
  for (const c of P.racimos) { caja.expandByPoint(c.p.clone().add(c.s)); caja.expandByPoint(c.p.clone().sub(c.s)); }
  // (lejos, la copa se ilumina casi como una sola masa: con k 0,5, cada racimo de veinte caras se veía de polígonos)
  const bulto = { c: caja.getCenter(new V3()).add(o0), r: caja.getSize(new V3()).multiplyScalar(0.5), k: P.lejos ? 0.8 : 0.5 };
  for (const c of P.racimos) {
    // en primavera el almendro, en flor: la mayoría de los racimos, blancos; algunos todavía verdes
    const lista = est === 'primavera' && F.flor && c.k < 0.25 ? F.verde : colores;
    const col = new THREE.Color(lista[Math.floor(c.k * lista.length) % lista.length]).offsetHSL(0, 0, (c.luz - 0.5) * 0.12);
    const geo = racimoGeo(() => c.k, cerca);
    // lejos, cada racimo algo volcado, cada uno a su lado (del azar que ya tiene, para no mover lo demás)
    const vuelco = P.lejos ? new THREE.Euler((c.k - 0.5) * 0.7, c.rot, ((c.rot * 7.3) % 1 - 0.5) * 0.7) : new THREE.Euler(0, c.rot, 0);
    b.add(geo, new THREE.Matrix4().compose(c.p.clone().add(o0), new THREE.Quaternion().setFromEuler(vuelco), c.s), { _c: col, kind: Kind.Copa, ...o, bulto });
  }
}
// un árbol entero en un solo constructor (lejos, o en el taller): el pie en (x, z)
export function arbolEntero(b: Builder, P: Plan, x: number, z: number, est: Estacion = 'verano', o: Pieza = {}, y = 0) {
  armarTronco(b, P, x, z, o, y);
  armarCopa(b, P, new V3(x, y, z), est, o);
}

// ---------- el monte: las encinas apretadas y las matas (monte.ts) ----------
// Una encina de monte, de lejos (Nico, 4-dic: «la vegetación no parece tan realista»): la copa ancha y baja, casi hasta
// el suelo, de cuatro a seis racimos en un bulto achatado, y apenas el pie del tronco (en el monte, las copas se tocan y
// los troncos no se ven). Un solo verde, oscuro, por copa. Pesa la cuarta parte de un árbol de lejos con su plan.
const VERDES_MONTE = [0x4a6840, 0x527044, 0x5a7849, 0x62804e];   // (algo más claros que al principio: lejos se veían negros)
export function encinaDeMonte(b: Builder, x: number, z: number, y: number, alto: number, semilla: number, o: Pieza = {}) {
  const R = rngOf(semilla), W = alto * (0.55 + 0.2 * R()), H = alto * (0.36 + 0.06 * R()), cy = y + alto - H;
  const pie = new V3(x, y - 0.3, z), c = new V3(x + (R() - 0.5) * 0.1 * alto, cy, z + (R() - 0.5) * 0.1 * alto);
  palo(b, pie, new V3(x, cy - H * 0.4, z), alto * 0.045, { color: FORMAS.encina.corteza, kind: Kind.Madera, ...o });
  const bulto = { c: c.clone(), r: new V3(W, H, W), k: 0.8 }, verde = new THREE.Color(VERDES_MONTE[Math.floor(R() * VERDES_MONTE.length)]);
  const n = 4 + Math.floor(R() * 3), az0 = R() * 6.3;
  const pone = (p: THREE.Vector3, sx: number, sy: number) =>
    b.add(racimoGeo(R, false), new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * 6.3, 0)), new V3(sx, sy, sx)), { _c: verde, kind: Kind.Copa, ...o, bulto });
  pone(c.clone().add(new V3(0, H * 0.25, 0)), W * 0.62, H * 0.85);
  for (let i = 0; i < n; i++) {
    const a = az0 + i / n * Math.PI * 2 + (R() - 0.5) * 0.5, r = W * (0.45 + 0.15 * R());
    pone(c.clone().add(new V3(Math.cos(a) * r, -H * 0.15 + R() * H * 0.25, Math.sin(a) * r)), W * (0.42 + 0.12 * R()), H * (0.6 + 0.2 * R()));
  }
}
// una mata del monte, de uno o dos racimos: jara (verde oscuro), retama (verde amarillo, de escobas) o cantueso (gris)
const MATAS = [0x55643f, 0x5b6a42, 0x55643f, 0x8b9447, 0x707b5b];
export function mata(b: Builder, x: number, z: number, y: number, alto: number, semilla: number, o: Pieza = {}) {
  const R = rngOf(semilla), verde = new THREE.Color(MATAS[Math.floor(R() * MATAS.length)]), W = alto * (0.7 + 0.5 * R());
  const c = new V3(x, y + alto * 0.42, z), bulto = { c: c.clone(), r: new V3(W, alto * 0.55, W), k: 0.5 };
  const n = 1 + Math.floor(R() * 2);
  for (let i = 0; i < n; i++) {
    const p = c.clone().add(new V3((R() - 0.5) * W * 0.8, 0, (R() - 0.5) * W * 0.8));
    b.add(racimoGeo(R, false), new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * 6.3, 0)), new V3(W * 0.7, alto * 0.55, W * 0.7)), { _c: verde, kind: Kind.Copa, ...o, bulto });
  }
}

// ---------- lo verde de los muros (muralla.ts) ----------
// Una mancha de hiedra contra un muro: racimos chicos achatados contra la cara, apretados (de cerca no se ven sus caras;
// grandes, se veían hexágonos apilados), en filas que suben desde el pie, más angostas
// arriba y con la orilla de arriba despareja. `cara(u, y)`: el punto de la cara del muro (afuera de ella) a u del medio de
// la mancha y a la altura y; `afuera`: hacia dónde mira la cara. Un solo verde, oscuro, por mancha.
const HIEDRAS = [0x3a5430, 0x425c33, 0x4a6537];
export function hiedra(b: Builder, cara: (u: number, y: number) => THREE.Vector3, afuera: THREE.Vector3, ancho: number, alto: number, semilla: number, o: Pieza = {}) {
  const R = rngOf(semilla), verde = new THREE.Color(HIEDRAS[Math.floor(R() * HIEDRAS.length)]);
  const giro = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), Math.atan2(afuera.x, afuera.z));
  const centro = cara(0, alto * 0.5), bulto = { c: centro.clone().addScaledVector(afuera, -0.6), r: new V3(ancho * 0.5 + 0.5, alto * 0.5 + 0.3, ancho * 0.5 + 0.5), k: 0.25 };
  for (let y = 0.25; y < alto; y += 0.4 + R() * 0.15) {
    const t = y / alto, w = ancho * (1 - 0.55 * t * t) * (0.8 + 0.4 * R()), n = Math.max(1, Math.round(w / 0.5));
    for (let i = 0; i < n; i++) {
      if (t > 0.6 && R() < t - 0.45) continue;                                  // la orilla de arriba, despareja
      const u = (n === 1 ? 0 : -w / 2 + w * i / (n - 1)) + (R() - 0.5) * 0.3, s = 0.28 + 0.14 * R();
      const q = cara(u, y + (R() - 0.5) * 0.2).addScaledVector(afuera, 0.05 + R() * 0.08);
      b.add(racimoGeo(R, false), new THREE.Matrix4().compose(q, giro, new V3(s * 1.2, s, 0.2 + 0.1 * R())), { _c: verde, kind: Kind.Copa, ...o, bulto });
    }
  }
}
// una matita que sale de una junta o del pie de un muro: el jaramago (amarillo), la valeriana (roja), una higuera chica,
// la alcaparra que cuelga
export const MATITAS = { jaramago: 0xd8c23e, valeriana: 0xc0566a, higuera: 0x5f7d3a, alcaparra: 0x6d8a4a } as const;
export function matita(b: Builder, p: THREE.Vector3, color: number, r: number, semilla: number, o: Pieza = {}) {
  const R = rngOf(semilla), c = new THREE.Color(color), bulto = { c: p.clone(), r: new V3(r, r * 0.8, r), k: 0.5 };
  const n = r > 0.4 ? 3 : 1 + Math.floor(R() * 2);
  for (let i = 0; i < n; i++) {
    const q = p.clone().add(new V3((R() - 0.5) * r, (R() - 0.3) * r * 0.6, (R() - 0.5) * r)), s = r * (0.55 + 0.3 * R());
    b.add(racimoGeo(R, false), new THREE.Matrix4().compose(q, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * 6.3, 0)), new V3(s, s * 0.8, s)), { _c: c, kind: Kind.Copa, ...o, bulto });
  }
}

// ---------- los árboles hechos en Blender (modelos.ts): el mismo color por especie y estación ----------
// nombre: el del modelo (olmo-1…); giro: radianes, para que dos iguales no se vean iguales
// parte: el árbol entero, solo el tronco con las ramas, o solo la copa (para su malla, que el viento mece: entonces x, y,
// z es el origen de esa malla y el modelo se corre para que la cruz quede ahí)
// escala: para que dos del mismo modelo no midan lo mismo (la cruz, para la copa en su malla, también se escala)
export function armarModelo(b: Builder, nombre: string, especie: Especie, x: number, z: number, est: Estacion = 'verano', o: Pieza = {}, giro = 0, y = 0, parte: 'todo' | 'tronco' | 'copa' = 'todo', escala = 1) {
  const M = MODELOS[nombre], F = FORMAS[especie];
  const m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(giro)).multiply(new THREE.Matrix4().makeScale(escala, escala, escala));
  if (parte === 'copa') m.multiply(new THREE.Matrix4().makeTranslation(-M.cruz[0], -M.cruz[1], -M.cruz[2]));
  const pie = new V3(x, y, z), corteza = new THREE.Color(F.corteza);
  if (parte !== 'copa') meterMalla(b, M.tronco, m, () => corteza, { kind: Kind.Madera, ...o }, pie);
  if (parte === 'tronco' || (est === 'invierno' && F.otoño)) return;
  const lista = est === 'otoño' && F.otoño ? F.otoño : est === 'primavera' && F.flor ? F.flor : est === 'primavera' && F.primavera ? F.primavera : F.verde;
  // un solo verde por copa (Nico, 3-dic: con el tono y la luz de cada cara, la copa se veía de triángulos): lo claro y lo
  // oscuro los pone la luz, en bandas (material.ts, Copa). El tono, por el giro, para que dos iguales no sean del mismo verde
  const verde = new THREE.Color(lista[Math.floor(((giro * 7.13) % 1 + 1) % 1 * lista.length) % lista.length]);
  meterMalla(b, M.copa, m, () => verde, { kind: Kind.Copa, ...o }, parte === 'copa' ? pie : pie.clone().setY(y + M.cruz[1] * escala), true);
}
// un modelo de Blender de esa especie (de los hechos, o el joven), elegido por la semilla; ninguno si no hay
export function modeloDe(especie: Especie, semilla: number, joven = false): string | undefined {
  const n = Object.keys(MODELOS).filter((k) => k.split('-')[0] === especie && k.endsWith('-joven') === joven).sort();
  return n.length ? n[Math.abs(Math.round(semilla)) % n.length] : undefined;
}
