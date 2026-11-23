// Labrar una dovela: de la montea a la pieza terminada. En el suelo del taller, el maestro dibuja a tamaño real el arco de
// la ventana (ventana.ts: el mismo arco, de 1,4 m de luz); de la montea sale la plantilla de la cara de una dovela; el
// bloque llega desbastado, se cajea, se marca con la plantilla, y se le quita la piedra que sobra: primero los lados (las
// juntas), después la curva de afuera (el trasdós) y al final la de abajo (el intradós), comprobando con regla, cercha y
// baivel. Se marca y se presenta sobre su dibujo.
//
// La montea, las plantillas, la cercha y la pieza cajeada tienen fuente (la-labra.md); el orden fino del corte es el de
// los tratados de cantería del XVI y va ⟨por verificar⟩ para el XV.
import * as THREE from 'three';
import { Builder, Pieza, beam, box } from '../motor/geometria';
import { Kind, Mode } from '../motor/material';
import { V3, rngOf } from '../motor/util';
import { WOOD, WOOD2 } from '../obra/paleta';
import type { Objeto, Paso } from './tipos';

// ---------- el arco de la ventana (el mismo de ventana.ts) y la dovela que se labra ----------
const W = 1.4, R_IN = W, R_EX = W + 0.35, N_DOV = 3, K = 1;      // la segunda dovela del lado izquierdo
const TH_IN = 2 * Math.PI / 3, TH_EX = Math.PI - Math.acos((W / 2) / R_EX), thK = TH_IN + (Math.PI - TH_IN) * 0.12;
const FONDO = 0.4;                                  // lo que entra en el muro: la jamba de afuera de la ventana (ventana.ts)
const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
// un punto del arco (en alzado: u a lo ancho, v hacia arriba, con el arranque en v = 0); la mitad izquierda tiene su
// centro en (W/2, 0) y la derecha, reflejada, en (-W/2, 0)
const P = (r: number, th: number, lado = -1) => { const p = V2(W / 2 + r * Math.cos(th), r * Math.sin(th)); if (lado > 0) p.x = -p.x; return p; };
const arcoPts = (r: number, ta: number, tb: number, lado = -1, m = 6) => Array.from({ length: m + 1 }, (_, k) => P(r, ta + (tb - ta) * k / m, lado));
const angDovela = (k: number) => Math.PI + (thK - Math.PI) * k / N_DOV;
const TA = angDovela(K), TB = angDovela(K + 1);
// la cara de la dovela en el alzado del arco
const CARA = [...arcoPts(R_IN, TA, TB), ...arcoPts(R_EX, TB, TA)];
// la misma cara, girada para que su eje quede derecho (así se apoya en el banco) y con la junta de abajo en v = 0
const giro = Math.PI / 2 - (TA + TB) / 2, c0 = V2(W / 2, 0);
const girar = (p: THREE.Vector2) => p.clone().sub(c0).rotateAround(V2(0, 0), giro);
const crudo = CARA.map(girar);
const umin0 = Math.min(...crudo.map((p) => p.x)), umax0 = Math.max(...crudo.map((p) => p.x)), vmin0 = Math.min(...crudo.map((p) => p.y));
const dU = -(umin0 + umax0) / 2, dV = -vmin0;
const enBanco = (p: THREE.Vector2) => { const q = girar(p); return V2(q.x + dU, q.y + dV); };
const A = enBanco(P(R_IN, TA)), B = enBanco(P(R_IN, TB)), Cc = enBanco(P(R_EX, TB)), Dd = enBanco(P(R_EX, TA));
const INTRADOS = arcoPts(R_IN, TA, TB).map(enBanco), EXTRADOS = arcoPts(R_EX, TB, TA).map(enBanco);
const PIEZA = [...INTRADOS, ...EXTRADOS];
// la caja que la encierra (1 cm más alta que el trasdós, para que lo que sobra arriba sea una pieza entera)
const U0 = Math.min(...PIEZA.map((p) => p.x)), U1 = Math.max(...PIEZA.map((p) => p.x)), V0 = Math.min(...PIEZA.map((p) => p.y)), V1 = Math.max(...PIEZA.map((p) => p.y)) + 0.01;

// ---------- dónde está cada cosa en el taller ----------
const MX = -1.3, MZ = 1.9, YM = 0.035;              // la montea: un suelo de yeso; el arranque del arco en z = MZ, y el arco hacia -z
const BX = 1.1, BZ = 1.0, YB = 0.5;                 // el banco: la cara de arriba de la dovela mira al cielo
const enMontea = (p: THREE.Vector2, y = YM + 0.003) => new V3(MX + p.x, y, MZ - p.y);

// ---------- el reloj, en horas ----------
const Hr = {
  montea: [0, 3], plantilla: [3, 4.5], bloque: [4.5, 5.5], cajeado: [5.5, 9.5], marcar: [9.5, 11.5], juntas: [11.5, 15],
  trasdos: [15, 17], intrados: [17, 20.5], baivel: [20.5, 21.5], marcas: [21.5, 22.5], presentar: [22.5, 24],
} as const;
const DURACION = 25;

const PIEDRA = 0xe3c690, BRUTO = 0xcbb487, YESO = 0xf3ede2, TRAZO = 0x4a3a33, SUELO = 0xb99d76, HIERRO = 0x7d8088, ACERO = 0xa9adb5;
const R = rngOf(6161);
const tono = (hex: number, j: number) => { const c = new THREE.Color(hex); c.offsetHSL((R() - 0.5) * j * 0.15, 0, (R() - 0.5) * j); return c; };

const PASOS: Paso[] = [
  { nombre: 'La montea', desde: Hr.montea[0], hasta: Hr.montea[1],
    texto: 'El maestro dibuja el arco a tamaño real en un suelo de yeso: la línea del arranque, las dos curvas de cada mitad con el compás, desde el arranque contrario, y las juntas, que apuntan al centro de su curva.',
    fuente: 'las monteas: Sevilla (Ruiz de la Rosa 2023). Las juntas al centro: ⟨por verificar⟩, es la geometría del arco' },
  { nombre: 'La plantilla', desde: Hr.plantilla[0], hasta: Hr.plantilla[1],
    texto: 'De la montea se saca la plantilla de la cara de la dovela. En Sevilla las dovelas se labraban «según una plantilla para su sección, y un baivel que define los ángulos de los lechos». En Toledo las plantillas las hacía un carpintero con el dibujo del maestro; en 1453 se hicieron de plomo y estaño, porque las de madera se torcían. Las dovelas de un lado son iguales: una plantilla sirve para todas, y dada vuelta, para las del otro lado.',
    fuente: 'Sevilla (Pinto 2006); Toledo (Yuste 2022). Una plantilla para todas: criterio, de la geometría' },
  { nombre: 'El bloque', desde: Hr.bloque[0], hasta: Hr.bloque[1],
    texto: 'La piedra llega de la cantera desbastada, con creces, y se pone en el banco.',
    fuente: 'Toledo (Yuste 2022)' },
  { nombre: 'El cajeado', desde: Hr.cajeado[0], hasta: Hr.cajeado[1],
    texto: 'Primero se labra una caja: un bloque de caras planas, a regla y escuadra, justo del tamaño que encierra la dovela. Las curvas vienen después.',
    fuente: '«tallando una pieza cajeada» (Rabasa 2007); regla y escuadra, Toledo (Yuste 2022)' },
  { nombre: 'Marcar', desde: Hr.marcar[0], hasta: Hr.marcar[1],
    texto: 'Se apoya la plantilla en la cara de arriba y se dibuja su contorno. Se hace lo mismo en la de abajo, y con la regla se unen las dos por los costados.',
    fuente: '⟨por verificar⟩: es el método de los tratados de cantería del XVI' },
  { nombre: 'Las juntas', desde: Hr.juntas[0], hasta: Hr.juntas[1],
    texto: 'Se quita la piedra que sobra a los lados, hasta las líneas: las juntas quedan planas, y se comprueban con la regla.',
    fuente: '⟨por verificar⟩: el orden es el de los tratados del XVI' },
  { nombre: 'El trasdós', desde: Hr.trasdos[0], hasta: Hr.trasdos[1],
    texto: 'Después, la curva de afuera. Queda metida en el muro, y se labra con menos esmero que lo que se ve.',
    fuente: 'menos esmero en lo que queda dentro del muro (De la Torre, en la-labra.md); el orden, ⟨por verificar⟩' },
  { nombre: 'El intradós', desde: Hr.intrados[0], hasta: Hr.intrados[1],
    texto: 'Al final, la curva de abajo, la que se ve desde la ventana. Se rebaja poco a poco y se comprueba con la cercha, una regla curva.',
    fuente: 'la cercha: «labrados en cercha y a regla», Torrelaguna, 1588 (Alonso 2017); el orden, ⟨por verificar⟩' },
  { nombre: 'El baivel', desde: Hr.baivel[0], hasta: Hr.baivel[1],
    texto: 'Con el baivel, una escuadra con un lado recto y otro curvo, se comprueba que la junta y la curva formen el ángulo de la montea.',
    fuente: 'Sevilla, «un baivel que define los ángulos de los lechos» (Pinto 2006); Valencia (Iñurria 1999)' },
  { nombre: 'Las marcas', desde: Hr.marcas[0], hasta: Hr.marcas[1],
    texto: 'Se marca qué dovela es (aquí, la segunda) y el cantero pone su señal.',
    fuente: 'las señales de los pedreros: Toledo (Yuste 2022); la marca de posición, ⟨por verificar⟩' },
  { nombre: 'Sobre la montea', desde: Hr.presentar[0], hasta: Hr.presentar[1],
    texto: 'Terminada, se presenta sobre su dibujo, para ver que calce.',
    fuente: '⟨por verificar⟩' },
];

// ---------- prismas ----------
// en el banco: un polígono (u, v) de la cara, que se levanta de y0 a y1; u va en x y v hacia -z
function enPlano(b: Builder, pts: THREE.Vector2[], y0: number, y1: number, x: number, z: number, o: Pieza) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: y1 - y0, bevelEnabled: false, curveSegments: 6 });
  b.add(g, new THREE.Matrix4().makeTranslation(x, y0, z).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)), o);
}
// un trazo en un plano horizontal: una línea fina de a a c
const trazo = (b: Builder, a: THREE.Vector3, c: THREE.Vector3, o: Pieza) => beam(b, a, c, 0.012, 0.004, { color: TRAZO, mode: Mode.DeGolpe, ...o });
function linea(b: Builder, pts: THREE.Vector3[], t0: number, t1: number, extra: Pieza = {}) {
  for (let k = 0; k < pts.length - 1; k++) trazo(b, pts[k], pts[k + 1], { t0: t0 + (t1 - t0) * k / Math.max(1, pts.length - 1), ...extra });
}

// ---------- la montea ----------
function montea(b: Builder) {
  const [m0, m1] = Hr.montea, f = (x: number) => m0 + (m1 - m0) * x;
  box(b, MX - 1.6, 0, MZ - 2.15, MX + 1.6, YM, MZ + 0.75, { color: YESO });
  const M = (p: THREE.Vector2) => enMontea(p);
  linea(b, [M(V2(-1.35, 0)), M(V2(1.35, 0))], f(0), f(0.04));                       // el arranque
  for (const s of [-1, 1]) linea(b, [M(V2(s * W / 2, -0.6)), M(V2(s * W / 2, 0))], f(0.04), f(0.08));   // las jambas
  for (const s of [-1, 1]) {                                                           // los centros, con su cruz
    const c = M(V2(-s * W / 2, 0));
    trazo(b, c.clone().add(new V3(-0.06, 0, 0)), c.clone().add(new V3(0.06, 0, 0)), { t0: f(0.1) });
    trazo(b, c.clone().add(new V3(0, 0, -0.06)), c.clone().add(new V3(0, 0, 0.06)), { t0: f(0.1) });
  }
  // las curvas: intradós y extradós de cada mitad, cada una desde el arranque contrario
  for (const [lado, a, c] of [[-1, 0.12, 0.3], [1, 0.3, 0.48]] as const) {
    linea(b, arcoPts(R_IN, Math.PI, TH_IN, lado, 14).map(M), f(a), f(a + 0.08));
    linea(b, arcoPts(R_EX, Math.PI, TH_EX, lado, 14).map(M), f(a + 0.09), f(c));
    // el compás: una estaca en el centro y la cuerda tendida mientras se dibuja
    const cen = M(V2(-lado * W / 2, 0)), punta = M(P(R_EX, (Math.PI + TH_EX) / 2, lado));
    box(b, cen.x - 0.02, YM, cen.z - 0.02, cen.x + 0.02, YM + 0.12, cen.z + 0.02, { color: WOOD2, kind: Kind.Madera, mode: Mode.DeGolpe, t0: f(a), t1: f(c) });
    beam(b, cen.clone().setY(YM + 0.1), punta.clone().setY(YM + 0.02), 0.01, 0.01, { color: 0xeedfb0, mode: Mode.DeGolpe, t0: f(a), t1: f(c) });
  }
  // las juntas: de cada dovela y de la clave, del intradós al extradós
  const js: [number, number][] = [];
  for (let k = 0; k <= N_DOV; k++) for (const lado of [-1, 1]) js.push([angDovela(k), lado]);
  js.forEach(([th, lado], k) => linea(b, [M(P(R_IN, th, lado)), M(P(R_EX, th, lado))], f(0.5 + 0.45 * k / js.length), f(0.5 + 0.45 * (k + 1) / js.length)));
}

// ---------- el banco, la piedra y su labra ----------
function labra(b: Builder) {
  const piedra = (t0: number, t1 = 1e4, extra: Pieza = {}): Pieza => ({ _c: tono(PIEDRA, 0.03), mode: Mode.DeGolpe, t0, t1, ...extra });
  // el banco: una piedra que sostiene el bloque a la altura de trabajo
  box(b, BX - 0.3, 0, BZ - 0.26, BX + 0.3, YB, BZ + 0.26, { _c: tono(0xbfae90, 0.05), kind: Kind.Sillar });
  const caja = { u0: U0, u1: U1, v0: V0, v1: V1 };
  const ox = BX, oz = BZ;                          // el centro de la cara de arriba queda sobre el banco
  // el bloque desbastado, con creces: más grande y un poco torcido, con dos bultos
  const cb = Hr.cajeado, bruto: Pieza = { _c: tono(BRUTO, 0.05), mode: Mode.Cuelga, t0: Hr.bloque[0] + 0.3 };
  const m = new THREE.Matrix4().compose(new V3(ox, YB + FONDO / 2 + 0.04, oz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.02, 0.06, -0.03)),
    new V3(caja.u1 - caja.u0 + 0.14, FONDO + 0.1, caja.v1 - caja.v0 + 0.12));
  b.add(BRUTO_G, m, { ...bruto, t1: cb[0] + (cb[1] - cb[0]) * 0.75 });
  for (const [dx, dz, s] of [[-0.15, 0.05, 0.12], [0.18, -0.1, 0.1]] as const)
    b.add(ICO, new THREE.Matrix4().compose(new V3(ox + dx, YB + FONDO + 0.08, oz + dz), new THREE.Quaternion(), new V3(s, s * 0.6, s)), { ...bruto, t1: cb[0] + (cb[1] - cb[0]) * 0.3 });
  // La caja: la dovela y los cuatro sobrantes, que juntos son un bloque recto; aparecen cuando el bruto se va
  const tCaja = cb[0] + (cb[1] - cb[0]) * 0.72;
  const enB = (pts: THREE.Vector2[], t0: number, t1: number, color = PIEDRA) => enPlano(b, pts.map((p) => V2(p.x, p.y - (V0 + V1) / 2)), YB, YB + FONDO, ox, oz, piedra(t0, t1, { _c: tono(color, 0.02) }));
  const [j0] = Hr.juntas, [s0] = Hr.trasdos, [i0, i1] = Hr.intrados;
  enB([V2(U0, V0), A, Dd], tCaja, j0 + 1);                                             // la junta izquierda
  enB([B, V2(U1, V0), Cc], tCaja, j0 + 2.5);                                           // la junta derecha
  enB([Dd, ...EXTRADOS.slice().reverse().slice(1, -1), Cc, V2(U1, V1), V2(U0, V1)], tCaja, s0 + 1);   // lo que sobra sobre el trasdós
  enB([A, B, ...INTRADOS.slice(1, -1).reverse()], tCaja, i0 + 2.2);                    // lo que sobra bajo el intradós
  // la dovela misma: queda en el banco hasta que se presenta en la montea
  enB(PIEZA, tCaja, Hr.presentar[0] + 0.4);
  // las astillas que caen al suelo con cada corte
  for (const [t, n] of [[cb[0] + 1, 14], [j0 + 1, 8], [j0 + 2.5, 8], [s0 + 1, 10], [i0 + 2.2, 10]] as const)
    for (let k = 0; k < n; k++) {
      const s = 0.025 + R() * 0.04;
      b.add(ICO, new THREE.Matrix4().compose(new V3(BX + (R() - 0.5) * 1.3, s * 0.5, BZ + 0.45 + R() * 0.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), new V3(s, s * 0.7, s)),
        { _c: tono(PIEDRA, 0.08), mode: Mode.Crece, t0: t + R() * 0.6 });
    }
  // marcar: la plantilla sobre la cara de arriba, el contorno, y las líneas de los costados
  const [k0] = Hr.marcar, yTop = YB + FONDO;
  const sobre = (p: THREE.Vector2, y = yTop + 0.003) => new V3(ox + p.x, y, oz - (p.y - (V0 + V1) / 2));
  enPlano(b, PIEZA.map((p) => V2(p.x, p.y - (V0 + V1) / 2)), yTop + 0.001, yTop + 0.016, ox, oz, { color: WOOD, kind: Kind.Madera, mode: Mode.Cuelga, t0: k0, t1: k0 + 0.9 });
  const fin = Hr.presentar[0] + 0.4;
  linea(b, [...PIEZA, PIEZA[0]].map((p) => sobre(p)), k0 + 0.5, k0 + 1.0, { t1: fin, cut: 0 });
  for (const p of [A, B, Cc, Dd]) trazo(b, sobre(p, yTop - 0.002), sobre(p, YB + 0.002), { t0: k0 + 1.4, t1: fin });
  // las herramientas: la regla y la escuadra con el cajeado y las juntas; la cercha contra el intradós; el baivel al final
  const yS = 0.012, mesa = (x: number, z: number) => new V3(BX + x, yS, BZ - 0.75 + z);
  const metal = (t0: number, t1 = 1e4): Pieza => ({ color: ACERO, mode: Mode.DeGolpe, t0, t1 });
  beam(b, mesa(-0.55, 0), mesa(0.45, 0), 0.04, 0.012, metal(cb[0]));                                         // la regla
  beam(b, mesa(-0.5, 0.12), mesa(-0.1, 0.12), 0.035, 0.012, metal(cb[0] + 0.5));                            // la escuadra
  beam(b, mesa(-0.5, 0.12), mesa(-0.5, 0.42), 0.035, 0.012, metal(cb[0] + 0.5));
  // la cercha: una tabla curva con la forma del intradós, apoyada sobre él mientras se comprueba, y después en el suelo
  const cerchaPts = (dy: number) => [...INTRADOS.map((p) => V2(p.x, p.y - dy)), ...INTRADOS.slice().reverse().map((p) => V2(p.x, p.y - dy - 0.05))];
  enPlano(b, cerchaPts((V0 + V1) / 2).map((p) => V2(p.x, p.y + 0.0)), yTop + 0.02, yTop + 0.035, ox, oz, { color: WOOD2, kind: Kind.Madera, mode: Mode.DeGolpe, t0: i1 - 1.0, t1: Hr.baivel[0] });
  enPlano(b, cerchaPts(0).map((p) => V2(p.x * 0.9, p.y)), 0.005, 0.02, BX + 0.2, BZ - 1.25, { color: WOOD2, kind: Kind.Madera, mode: Mode.DeGolpe, t0: Hr.baivel[0] });
  // el baivel, apoyado en la esquina entre la junta izquierda y el intradós
  // (dos brazos: uno recto por la junta, afuera de la pieza, y otro curvo por el intradós, debajo)
  const dj = Dd.clone().sub(A).normalize(), nj = V2(-dj.y, dj.x);
  const recto = [A, A.clone().addScaledVector(dj, 0.3), A.clone().addScaledVector(dj, 0.3).addScaledVector(nj, 0.03), A.clone().addScaledVector(nj, 0.03)];
  const curvo = [...INTRADOS.slice(0, 3), ...INTRADOS.slice(0, 3).reverse().map((p) => V2(p.x, p.y - 0.03))];
  const tb: Pieza = { color: HIERRO, mode: Mode.DeGolpe, t0: Hr.baivel[0] + 0.2, t1: Hr.baivel[1] + 0.3 };
  for (const pts of [recto, curvo]) enPlano(b, pts.map((p) => V2(p.x, p.y - (V0 + V1) / 2)), yTop + 0.004, yTop + 0.016, ox, oz, tb);
  // las marcas: «II» cerca del trasdós, y la señal del cantero al medio
  const [n0] = Hr.marcas, mid = V2((U0 + U1) / 2, (V0 + V1) / 2), alto = V2(mid.x, V1 - 0.1);
  for (const dx of [-0.025, 0.025]) trazo(b, sobre(V2(alto.x + dx, alto.y - 0.04)), sobre(V2(alto.x + dx, alto.y + 0.04)), { t0: n0 + 0.2, t1: fin });
  linea(b, [sobre(V2(mid.x - 0.06, mid.y - 0.06)), sobre(V2(mid.x + 0.06, mid.y + 0.06))], n0 + 0.5, n0 + 0.6, { t1: fin });
  linea(b, [sobre(V2(mid.x - 0.06, mid.y + 0.06)), sobre(V2(mid.x + 0.06, mid.y - 0.06)), sobre(V2(mid.x + 0.1, mid.y - 0.06))], n0 + 0.6, n0 + 0.8, { t1: fin });
  // el mazo y el cincel, al lado del banco
  beam(b, new V3(BX - 0.75, 0.04, BZ + 0.1), new V3(BX - 0.75, 0.04, BZ + 0.38), 0.03, 0.03, { color: WOOD2, kind: Kind.Madera, t0: Hr.bloque[0] });
  box(b, BX - 0.83, 0, BZ + 0.34, BX - 0.67, 0.12, BZ + 0.48, { color: WOOD2, kind: Kind.Madera, t0: Hr.bloque[0] });
  beam(b, new V3(BX - 0.6, 0.015, BZ + 0.05), new V3(BX - 0.6, 0.015, BZ + 0.27), 0.018, 0.018, { color: HIERRO, t0: Hr.bloque[0] });
  // sobre la montea: la dovela terminada, puesta sobre su dibujo
  enPlano(b, CARA, YM + 0.004, YM + 0.004 + FONDO, MX, MZ, { _c: tono(PIEDRA, 0.02), mode: Mode.Cuelga, t0: Hr.presentar[0] + 0.6 });
}
const ICO = new THREE.IcosahedronGeometry(1, 0);
// el bloque en bruto: una caja con los vértices movidos al azar, de caras quebradas
const BRUTO_G = (() => {
  const g = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2), p = g.attributes.position, Rb = rngOf(77), mov = new Map<string, number[]>();
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join();
    if (!mov.has(k)) mov.set(k, [(Rb() - 0.5) * 0.08, (Rb() - 0.5) * 0.08, (Rb() - 0.5) * 0.08]);
    const d = mov.get(k)!; p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
  }
  return g.toNonIndexed();
})();

export const DOVELA: Objeto = {
  id: 'dovela', nombre: 'Labrar una dovela', unidad: 'hora', porUnidad: 1, duracion: DURACION, velocidad: 1.1, pasos: PASOS,
  centro: new V3(-0.5, 0.4, 0.9), radio: 2.1, vista: { az: 50, el: 52 },
  construir(b: Builder) {
    box(b, -3.2, -0.4, -1.3, 2.2, 0, 3.0, { color: SUELO, kind: Kind.Tierra });
    montea(b); labra(b);
  },
};
