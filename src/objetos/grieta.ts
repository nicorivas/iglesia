// La grieta, de cerca: por qué se raja el muro sur de la iglesia vieja (el final del episodio 0). Un trozo de ese muro,
// de 10,5 m, con la puerta, el alero y el suelo de delante, de 1390 a 1438. Junto a la puerta se entierra a los muertos
// y la tierra queda removida; el agua del alero cae justo ahí y moja el pie del muro. En el otoño de 1437, con las
// lluvias, el cimiento del tramo al oeste de la puerta asienta: ese tramo baja unos centímetros y la grieta se abre en
// arco por las juntas, desde la esquina del arco de la puerta. Al final viene un maestro a verla.
//
// Todo sale de serie/investigacion/la-grieta.md (§4): la causa que recomienda, cómo se ve y cómo crece. Lo que es
// criterio lo dice cada paso. El asiento está exagerado diez veces (25 cm), para que se lea en un teléfono; una línea de
// puntos sigue una junta de punta a punta, y lo que baja queda bajo ella. Por qué cede la tierra se ve en corte, de lado,
// en objetos/asiento.ts (Nico, 24-nov: «no entiendo cómo estás mostrando la caída del piso»); aquí, mirado desde arriba en
// diagonal, el suelo de delante es un bloque de tierra que se corta por la fosa y se hunde con el tramo (bloqueOeste).
import * as THREE from 'three';
import { Builder, beam, box, cached, meshOf } from '../motor/geometria';
import { flechaDeEpoca } from './flecha';
import { Kind, Mode } from '../motor/material';
import { V3, azar, rngOf } from '../motor/util';
import { crearPersonaje, posar } from '../gente/personaje';
import { MORTAR, TILE, WOOD2 } from '../obra/paleta';
import { FOSA_1437, fosa, ponTumba, tumbasViejas } from '../serie/cementerio';
import { Lluvia } from '../serie/lluvia';
import type { Objeto, Paso } from './tipos';

// ---------- medidas ----------
// x a lo largo del muro (x = 0 es x = -6,2 en la maqueta), z hacia afuera (la cara del sur en z = 0,5)
const X0 = -6, X1 = 4.5, T = 1.0, H = 6.8, HIL = 0.4, N = Math.round(H / HIL);
const PX = 2.2, PR = 0.8, PS = 1.9, AR = 0.42;           // la puerta: centro, radio del medio punto, arranque y canto del arco
const CIM = 1.3, CIM_SALE = 0.25;
const BAJA = 0.25;                                        // lo que baja el tramo, al final: exagerado diez veces (lo real, de 1 a 3 cm)

// el arco de la grieta: nace en el arranque oeste del arco de la puerta, sube hasta 1,8 m sobre la puerta y baja al zócalo
// unos 3 m al oeste (la-grieta.md §4). Lo de adentro es el tramo que baja.
// (el mismo que se dibuja en la maqueta, iglesia.ts: de la puerta sube a 45° por las juntas hasta 4 m, en x = -7,2, y baja
// al zócalo en x = -8,4; antes era un arco alto y angosto, hasta 4,5 m en x = -6,4)
const NACE = PX - PR - AR - 0.05, CLAVE = [-1.0, 4.0] as const, PIE = -2.2;
function techo(x: number) {                               // la altura de la grieta sobre cada x
  if (x < PIE || x > PX - PR) return -1;
  if (x <= CLAVE[0]) return 0.4 + (CLAVE[1] - 0.4) * Math.sin((x - PIE) / (CLAVE[0] - PIE) * Math.PI / 2);
  if (x <= NACE) return PS + (CLAVE[1] - PS) * Math.cos((x - CLAVE[0]) / (NACE - CLAVE[0]) * Math.PI / 2);
  return PS;                                              // la jamba oeste, bajo el arranque, baja con el tramo
}
const adentro = (x: number, y: number) => y < techo(x);

// ---------- el reloj: estaciones (cuatro por año); de 1390 a 1420 va abreviado ----------
const u = (a: number) => a < 1420 ? (a - 1390) * 8 / 30 : 8 + (a - 1420) * 4;
const D = { muro: [0, 8], sepulturas: [8, u(1430)], agua: [u(1430), u(1437.7)], grieta: [u(1437.7), u(1438.3)], maestro: [u(1438.3), u(1438.55)] } as const;
const DURACION = u(1438.6);
const asiento = (t: number) => BAJA * Math.min(1, Math.max(0, (t - D.grieta[0]) / (D.grieta[1] - D.grieta[0]))) ** 1.5;
const LLUVIAS = Array.from({ length: 8 }, (_, k) => u(1430.75 + k)).concat([u(1437.95)]);   // los otoños
// cuánto llueve: cada otoño, con una subida y una bajada de un octavo de estación (no de golpe)
const llueve = (t: number) => LLUVIAS.reduce((m, a) => Math.max(m, Math.min(1, (t - a) / 0.12, (a + 0.9 - t) / 0.12)), 0);

const PASOS: Paso[] = [
  { nombre: 'El muro', desde: D.muro[0], hasta: D.muro[1],
    texto: 'El muro sur de la iglesia vieja, de un metro de grueso, con su puerta de medio punto. Lleva dos siglos en pie: los asientos que no hizo en sus primeros años ya no le hacen daño.',
    fuente: 'Heyman 1995, en la-grieta.md; la iglesia vieja es de trabajo ⟨por verificar⟩' },
  { nombre: 'Las sepulturas', desde: D.sepulturas[0], hasta: D.sepulturas[1],
    texto: 'Alrededor de la iglesia está el cementerio, y junto a la puerta se entierra donde se ve al entrar. La villa crece y hay más muertos: se cava cada vez más pegado al muro, y la tierra queda removida.',
    fuente: 'el cementerio alrededor y las tumbas a la vista de quien entra (Cayetano 1994); más pegado al muro: criterio' },
  { nombre: 'El agua', desde: D.agua[0], hasta: D.agua[1],
    texto: 'El tejado viejo no tiene canalón: el agua del alero cae en cortina justo sobre esas tumbas, se encharca al pie del muro y la humedad sube por el zócalo. El agua es lo que más se repite en las iglesias que se arruinan.',
    fuente: 'la visita de Segovia de 1446-1447 (Bartolomé 1995); la tierra contra el muro que lo humedecía, Mérida 1498 (Méndez 1991)' },
  { nombre: 'La grieta', desde: D.grieta[0], hasta: D.grieta[1],
    texto: 'En el otoño de 1437, con las lluvias, la tierra blanda cede bajo el cimiento, al oeste de la puerta. Ese tramo baja unos centímetros, y el muro no se dobla: se parte por las juntas, en arco, desde la esquina de la puerta. Las hiladas de adentro quedan más bajas que la línea de puntos, que sigue una junta, y la puerta roza. En el corte, la tierra empapada de debajo del cimiento se aprieta (sus vetas se doblan) y el suelo de delante baja con el muro. Aquí, el asiento está exagerado diez veces. Por qué cede la tierra, en corte: «La tierra que cede, en corte».',
    fuente: 'cómo se ve un asiento (Cazzani 2017; Burland), en la-grieta.md §4; que las sepulturas lo causaran es criterio ⟨por verificar⟩' },
  { nombre: 'El maestro', desde: D.maestro[0], hasta: D.maestro[1],
    texto: 'Se manda traer un maestro que la vea: si se puede reparar, cómo y cuánto cuesta.',
    fuente: '«que traxiessen maestros que la veyessen commo mejor e más sin costa se podiesse adobar» (Bartolomé 1995)' },
];

// ---------- el muro, partido: lo de afuera del arco, fijo; lo de adentro, el tramo que baja ----------
const R = rngOf(1437);
const PIEDRA = 0xc9b48e;
const tono = (j = 0.05) => { const c = new THREE.Color(PIEDRA); c.offsetHSL((R() - 0.5) * j * 0.15, 0, (R() - 0.5) * j); return c; };
// lado: si la pieza toca el hueco de la puerta, de qué lado (su borde sigue la jamba y el trasdós del arco)
interface Trozo { x0: number; x1: number; y0: number; y1: number; c: THREE.Color; lado?: -1 | 1 }
const FIJO: Trozo[] = [], BAJO: Trozo[] = [];
const RE = PR + AR;                                          // el trasdós del arco
// el borde del hueco a la altura y, del lado s: la jamba bajo el arranque; arriba, el trasdós; sobre la clave, nada
const borde = (y: number, s: -1 | 1) => y < PS ? PX + s * PR : y < PS + RE ? PX + s * Math.sqrt(Math.max(0, RE * RE - (y - PS) ** 2)) : PX;
for (let i = 0; i < N; i++) {
  const y0 = i * HIL, y1 = y0 + HIL, enHueco = y0 < PS + RE;
  const juntas: number[] = [X0];
  for (let x = X0 + (i % 2 ? 0.35 : 0.7); x < X1 - 0.3; x += 0.6 + R() * 0.35) juntas.push(x);
  juntas.push(X1);
  const izq = enHueco ? Math.max(borde(y0, -1), borde(y1, -1), y0 < PS && y1 > PS ? PX - PR : -1e9) : PX, der = enHueco ? Math.min(borde(y0, 1), borde(y1, 1), y0 < PS && y1 > PS ? PX + PR : 1e9) : PX;
  for (let k = 0; k < juntas.length - 1; k++) {
    const a = juntas[k], b = juntas[k + 1];
    const partes: [number, number, (-1 | 1)?][] = !enHueco || b <= Math.min(borde(y0, -1), borde(y1, -1)) - 0.01 || a >= Math.max(borde(y0, 1), borde(y1, 1)) + 0.01 ? [[a, b]]
      : ([[a, Math.min(b, izq), -1], [Math.max(a, der), b, 1]] as [number, number, -1 | 1][]).filter(([p, q]) => q - p > 0.12);
    for (const [p, q, lado] of partes) (adentro((p + q) / 2, (y0 + y1) / 2) ? BAJO : FIJO).push({ x0: p, x1: q, y0, y1, c: tono(), lado });
  }
}
const JUNTA = 0.018;
// el contorno de una pieza: un rectángulo, o, si toca el hueco, con el borde de ese lado siguiendo la jamba y el arco
function contorno(s: Trozo, j: number) {
  const y0 = s.y0 + j, y1 = s.y1 - j, sh = new THREE.Shape();
  if (!s.lado) { sh.moveTo(s.x0 + j, y0); sh.lineTo(s.x1 - j, y0); sh.lineTo(s.x1 - j, y1); sh.lineTo(s.x0 + j, y1); sh.closePath(); return sh; }
  const pts: [number, number][] = [];
  const ys = [y0]; for (let k = 1; k < 8; k++) ys.push(y0 + (y1 - y0) * k / 8); ys.push(y1);
  if (s.y0 < PS && s.y1 > PS) { ys.push(PS - 1e-4, PS + 1e-4); ys.sort((a, b) => a - b); }
  for (const y of ys) pts.push([borde(y, s.lado) - s.lado * j, y]);
  const lejos = s.lado < 0 ? s.x0 + j : s.x1 - j;
  sh.moveTo(lejos, y0);
  for (const [x, y] of pts) sh.lineTo(s.lado < 0 ? Math.min(x, s.x1 + 0.6) : Math.max(x, s.x0 - 0.6), y);
  sh.lineTo(lejos, y1); sh.closePath();
  return sh;
}
function sillar(b: Builder, s: Trozo) {
  if (!s.lado) {
    box(b, s.x0 + JUNTA / 2, s.y0 + JUNTA / 2, -T / 2, s.x1 - JUNTA / 2, s.y1 - JUNTA / 2, T / 2, { _c: s.c, kind: Kind.Sillar });
    box(b, s.x0, s.y0, -T / 2 + 0.03, s.x1, s.y1, T / 2 - 0.03, { color: MORTAR });
    return;
  }
  b.add(new THREE.ExtrudeGeometry(contorno(s, JUNTA / 2), { depth: T, bevelEnabled: false, curveSegments: 4 }), new THREE.Matrix4().makeTranslation(0, 0, -T / 2), { _c: s.c, kind: Kind.Sillar });
  b.add(new THREE.ExtrudeGeometry(contorno(s, -0.004), { depth: T - 0.06, bevelEnabled: false, curveSegments: 4 }), new THREE.Matrix4().makeTranslation(0, 0, -T / 2 + 0.03), { color: MORTAR });
}
// las dovelas del arco de la puerta, once, algo más claras que el muro, con la clave al medio: las del lado oeste bajan
// con el tramo (una junta se abre en la clave); y la chambrana, una moldura que sale sobre el trasdós, y las impostas
function dovelas(b: Builder, oeste: boolean) {
  const n = 11, clara = () => { const c = tono(0.04); c.offsetHSL(0, 0, 0.05); return c; };
  for (let k = 0; k < n; k++) {
    const a0 = Math.PI * k / n, a1 = Math.PI * (k + 1) / n, med = (a0 + a1) / 2;
    if (k !== (n - 1) / 2 && med > Math.PI / 2 !== oeste) continue;
    if (k === (n - 1) / 2 && oeste) continue;                         // la clave queda del lado fijo
    const r0 = PR, r1 = RE, sh = new THREE.Shape(), j = 0.008;
    const P = (r: number, a: number) => [PX + r * Math.cos(a), PS + r * Math.sin(a)] as const;
    sh.moveTo(...P(r0, a0 + j)); sh.lineTo(...P(r1 - 0.005, a0 + j * 0.6)); sh.lineTo(...P(r1 - 0.005, a1 - j * 0.6)); sh.lineTo(...P(r0, a1 - j)); sh.closePath();
    b.add(new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }), new THREE.Matrix4().makeTranslation(0, 0, -T / 2), { _c: clara(), kind: Kind.Dovela });
  }
  const molde = { color: 0xd8c7a2, kind: Kind.Liso };
  const media = (r0: number, r1: number, desde: number, hasta: number) => {
    const sh = new THREE.Shape(), m = 18;
    for (let i = 0; i <= m; i++) { const a = desde + (hasta - desde) * i / m; i ? sh.lineTo(PX + r1 * Math.cos(a), PS + r1 * Math.sin(a)) : sh.moveTo(PX + r1 * Math.cos(a), PS + r1 * Math.sin(a)); }
    for (let i = m; i >= 0; i--) { const a = desde + (hasta - desde) * i / m; sh.lineTo(PX + r0 * Math.cos(a), PS + r0 * Math.sin(a)); }
    sh.closePath(); return sh;
  };
  // la chambrana, que sale 5 cm del muro; la mitad oeste baja con el tramo
  b.add(new THREE.ExtrudeGeometry(media(RE - 0.01, RE + 0.13, oeste ? Math.PI / 2 : 0, oeste ? Math.PI : Math.PI / 2), { depth: 0.05, bevelEnabled: false }), new THREE.Matrix4().makeTranslation(0, 0, T / 2), molde);
  // la imposta, en el arranque, de cada lado
  const s = oeste ? -1 : 1;
  box(b, s < 0 ? PX - RE - 0.18 : PX + PR, PS - 0.14, T / 2 - 0.02, s < 0 ? PX - PR : PX + RE + 0.18, PS, T / 2 + 0.05, molde);
}
function cimiento(b: Builder, x0: number, x1: number) {
  box(b, x0, -CIM, -T / 2 - CIM_SALE, x1, -0.02, T / 2 + CIM_SALE, { color: 0xa8957a, jitter: 0.05 });
}

// ---------- la grieta dibujada: oscura, a lo largo del borde del tramo, desde la puerta ----------
// Oscura, pero del pardo de la piedra en sombra, no negra (Nico, 2-dic: «me molesta que se vea negra»); el hueco que se
// abre, un poco más hondo que la raya.
// En cada hilada, el borde entre lo de adentro y lo de afuera; se arma en orden desde la puerta, así crece desde ahí.
function lineaGrieta(b: Builder) {
  const seg: [number, number, number, number][] = [];       // x0, y0, x1, y1
  const lados = (i: number) => {
    const fila = BAJO.filter((s) => Math.abs(s.y0 - i * HIL) < 1e-6);
    return fila.length ? [Math.min(...fila.map((s) => s.x0)), Math.max(...fila.map((s) => s.x1))] : null;
  };
  const filas = Array.from({ length: N }, (_, i) => lados(i)), iPS = Math.floor(PS / HIL);
  let top = 0; for (let i = 0; i < N; i++) if (filas[i]) top = i;
  for (let i = iPS; i <= top; i++) {                          // el lado de la puerta, subiendo
    const f = filas[i]; if (!f) continue;
    seg.push([f[1], i * HIL, f[1], (i + 1) * HIL]);
    const g = filas[i + 1]; if (g && i < top) seg.push([f[1], (i + 1) * HIL, g[1], (i + 1) * HIL]);
  }
  { const f = filas[top]!; seg.push([f[1], (top + 1) * HIL, f[0], (top + 1) * HIL]); }   // arriba
  for (let i = top; i >= 1; i--) {                            // el lado oeste, bajando hasta el zócalo
    const f = filas[i]; if (!f) continue;
    seg.push([f[0], (i + 1) * HIL, f[0], i * HIL]);
    const g = filas[i - 1]; if (g) seg.push([f[0], i * HIL, g[0], i * HIL]);
  }
  seg.forEach(([x0, y0, x1, y1], k) => {
    const t0 = D.grieta[0] + (D.grieta[1] - D.grieta[0]) * 0.9 * k / seg.length, lado = new V3(0, 0, 1);
    // (en beam, el primer grueso va hacia afuera del muro y el segundo es el ancho que se ve)
    const a = new V3(x0, y0, T / 2 + 0.012), c = new V3(x1, y1, T / 2 + 0.012);
    // (sin el borde claro de la maqueta: con el asiento exagerado, quedaría flotando sobre el hueco)
    beam(b, a, c, 0.016, 0.035, { color: 0x6e5a45, t0, side: lado, mode: Mode.DeGolpe });
  });
}

// ---------- el suelo de delante: un bloque de tierra con las sepulturas, cortado por la fosa ----------
// Las sepulturas son las de la maqueta (cementerio.ts, tumbasViejas: Nico, 24-nov, «hay que hacer iguales los cementerios
// en ambos casos»), las que caen en este trozo: aquí x = 0 es x = -6,2 en la maqueta, y la cara del muro, z = 0,5, es
// z = 3,3. La de 1437, pegada al zócalo delante del tramo que baja: en el verano, la fosa abierta; después, la sepultura.
//
// Se mira desde arriba, en diagonal (Nico, 24-nov: «de frente no deja ver cómo se mueve la tierra realmente; quizás lo
// mejor sería volver a una vista de 45, top-down, isométrica»), y el suelo de delante es un bloque de tierra de 2,5 m de
// hondo. Mientras se mira el corte, se le quita la esquina de delante de la puerta, desde la mitad de la fosa de 1437:
// queda a la vista la tierra cortada de través por la fosa, más honda que el cimiento, y al fondo la de debajo del
// cimiento. Cuando el tramo baja, la tierra baja con él (hunde): junto al muro, todo lo que está sobre el fondo del
// cimiento baja entero, y menos al alejarse; debajo, la tierra empapada se aprieta, de entero junto al cimiento a nada en
// el fondo. Las caras del bloque son celdas chicas, cada una del color de su estrato, y se deforman: los estratos se doblan.
const DX = 6.2, DZ = -2.8, FRENTE_Z = 5.6, Z0 = T / 2, FONDO = -CIM - 1.2;
const FX = FOSA_1437.x + DX, FZ = FOSA_1437.z + DZ;           // en este trozo
const FOSA = { z0: FZ - 0.37, z1: FZ + 0.37, y: -1.95 };      // la fosa de 1437, de través: más honda que el cimiento
const ABRE = u(FOSA_1437.abre), ENTIERRA = u(FOSA_1437.entierra);
const sm = (e0: number, e1: number, v: number) => { const k = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
// cuánto baja el punto (x, y, z) de la tierra cuando el tramo bajó a
const hunde = (a: number, x: number, y: number, z: number) => a * (x < PIE ? sm(PIE - 1, PIE, x) : 1 - sm(PX - PR, PX - PR + 0.35, x)) *
  (1 - sm(0.75, 1.75, z)) * Math.min(1, Math.max(0, (y - FONDO) / (-CIM - FONDO)));
// los colores: el suelo pisado, la tierra en sus tres estratos (los mismos de Kind.Tierra, material.ts), la tierra suelta
// de la fosa y la tierra empapada; lo que llega con el tiempo va en una capa encima, que aparece de golpe
const SUELO = 0xcbb48a, TIERRA = 0x9a7350, SUELTA = 0x6a4e38, EMPAPADA = 0x4c3a2e;
const estrato = (y: number) => y > -0.95 ? 1 : y > -2.1 ? 0.87 : 0.74;
// y unas vetas, líneas más oscuras dentro de los estratos, que es lo que se ve doblarse cuando la tierra se aprieta
const VETAS = [-0.6, -1.65, -2.05], VETA = 0x5b3f2a, GV = 0.035;
const enVeta = (y: number) => VETAS.some((v) => Math.abs(y - v) < GV / 2);
const BORDES_VETAS = VETAS.flatMap((v) => [v - GV / 2, v + GV / 2]);
const mojada = (d: number) => u(1436.7) + (u(1437.8) - u(1436.7)) * Math.min(1, Math.max(0, d));   // se empapa de arriba abajo
// cada capa va un escalón más cerca de la cámara que la de abajo (aPieza: ver uSesgo en material.ts), además de salir un
// poco de la cara: con el lente casi paralelo la cámara está lejos, y salir solo no alcanza para que no se pisen
interface Capa { c: number; f?: number; t0?: number; sale?: number; e?: number }
// las juntas de una cara: cada `paso` entre a y b, más las que tienen que caer en un borde de color
function cortes(a: number, b: number, paso: number, bordes: number[] = []) {
  const v = [a, b, ...bordes.filter((x) => x > a && x < b)];
  for (let x = a + paso; x < b - 1e-6; x += paso) v.push(x);
  return [...new Set(v.map((x) => Math.round(x * 1e4) / 1e4))].sort((p, q) => p - q);
}
// una cara de celdas: P lleva (s, t) al espacio; cada celda, con sus capas (la de abajo siempre; las otras, salidas hacia n)
const CERO = new V3();
let ESCALONES: number[] = [];
function cara(b: Builder, ss: number[], ts: number[], P: (s: number, t: number) => THREE.Vector3, n: THREE.Vector3, capas: (s: number, t: number) => Capa[]) {
  for (let i = 0; i + 1 < ss.length; i++) for (let j = 0; j + 1 < ts.length; j++) {
    const k = [P(ss[i], ts[j]), P(ss[i + 1], ts[j]), P(ss[i + 1], ts[j + 1]), P(ss[i], ts[j + 1])];
    for (const c of capas((ss[i] + ss[i + 1]) / 2, (ts[j] + ts[j + 1]) / 2)) {
      const q = k.map((p) => p.clone().addScaledVector(n, c.sale ?? 0)), col = new THREE.Color(c.c).multiplyScalar(c.f ?? 1);
      const o = c.t0 === undefined ? {} : { t0: c.t0, mode: Mode.DeGolpe };
      for (const p of [q[0], q[1], q[2], q[0], q[2], q[3]]) { b.push(p, n, col, o, CERO); ESCALONES.push(c.e ?? 0); }
    }
  }
}
const YS = cortes(FONDO, 0, 0.1, [-0.95, -CIM, FOSA.y, -2.1, -2.3, ...BORDES_VETAS]);
const ZS = [...cortes(Z0, 2.0, 0.1, [FOSA.z0, FOSA.z1, 1.9]), 3.2, 4.4, FRENTE_Z];
const BANDAS = [FONDO, -2.1, -0.95, 0, ...BORDES_VETAS].sort((p, q) => p - q);
const tierra = (y: number): Capa => ({ c: TIERRA, f: estrato(y) });
const conVeta = (y: number, capas: Capa[]): Capa[] => enVeta(y) ? [...capas, { c: VETA, sale: 0.015, e: 3 }] : capas;
const corrida = (_: number, y: number) => conVeta(y, [tierra(y)]);
// la tierra cortada de través por la fosa (x = FX): la fosa, de tierra suelta, y, debajo y hacia el muro, la que se empapa
function deTraves(z: number, y: number): Capa[] {
  if (z > FOSA.z0 && z < FOSA.z1 && y > FOSA.y) return [...conVeta(y, [tierra(y)]), { c: SUELTA, t0: ABRE, sale: 0.02, e: 4 }];
  if (y < -CIM && y > -2.3 && z < 1.9) return conVeta(y, [tierra(y), { c: EMPAPADA, t0: mojada((-CIM - y) + Math.max(0, z - FOSA.z1) / 0.45), sale: 0.01, e: 2 }]);
  return conVeta(y, [tierra(y)]);
}
// la de debajo del cimiento (z = Z0): bajo el tramo, la que se empapa
function bajoElCimiento(x: number, y: number): Capa[] {
  if (y < -CIM && y > -2.3 && x > PIE - 0.4 && x < PX - PR + 0.3) return conVeta(y, [tierra(y), { c: EMPAPADA, t0: mojada((-CIM - y) + Math.abs(x - FX) / 3), sale: 0.01, e: 2 }]);
  return conVeta(y, [tierra(y)]);
}
const A = (x: number, y: number, z: number) => new V3(x, y, z);
const XE = [...cortes(FX, 2.2, 0.1, [PX - PR, PX - PR + 0.3]), 3.2, X1 + 0.5];
// el bloque al oeste de la fosa (siempre), con la cara de través; y el del este, delante de la puerta (fuera del corte)
function bloqueOeste(b: Builder) {
  const XS = [X0 - 0.5, -4.5, -3.0, ...cortes(-2.6, FX, 0.15)];
  cara(b, XS, ZS, (x, z) => A(x, 0, z), new V3(0, 1, 0), () => [{ c: SUELO }]);
  cara(b, ZS, YS, (z, y) => A(FX, y, z), new V3(1, 0, 0), deTraves);
  cara(b, [X0 - 0.5, FX], BANDAS, (x, y) => A(x, y, FRENTE_Z), new V3(0, 0, 1), corrida);
  cara(b, [Z0, FRENTE_Z], BANDAS, (z, y) => A(X0 - 0.5, y, z), new V3(-1, 0, 0), corrida);
  // y la de debajo del cimiento, al fondo del corte (dentro del bloque del este cuando está puesto)
  cara(b, XE, YS, (x, y) => A(x, y, Z0), new V3(0, 0, 1), bajoElCimiento);
}
function bloqueEste(b: Builder) {
  cara(b, XE, ZS, (x, z) => A(x, 0, z), new V3(0, 1, 0), () => [{ c: SUELO }]);
  cara(b, [FX, X1 + 0.5], BANDAS, (x, y) => A(x, y, FRENTE_Z), new V3(0, 0, 1), corrida);
  cara(b, [Z0, FRENTE_Z], BANDAS, (z, y) => A(X1 + 0.5, y, z), new V3(1, 0, 0), corrida);
}
// una malla de tierra que se deforma: guarda dónde estaba cada vértice y lo baja según hunde
function tierraViva(hace: (b: Builder) => void) {
  const b = new Builder(); ESCALONES = []; hace(b);
  const g = b.geometry(), m = meshOf(g);
  g.setAttribute('aPieza', new THREE.Float32BufferAttribute(ESCALONES, 1));
  m.frustumCulled = false; m.receiveShadow = true;
  return { m, quieta: Float32Array.from(g.attributes.position.array as ArrayLike<number>), a: -1 };
}
function hundir(T: ReturnType<typeof tierraViva>, a: number) {
  if (Math.abs(a - T.a) < 1e-6) return;
  T.a = a;
  const p = T.m.geometry.attributes.position as THREE.BufferAttribute, v = p.array as Float32Array, q = T.quieta;
  for (let i = 0; i < v.length; i += 3) v[i + 1] = q[i + 1] - hunde(a, q[i], q[i + 1], q[i + 2]);
  p.needsUpdate = true;
}
// las sepulturas, menos la de 1437 (en el orden de la lista, que es el de siempre: el azar de los colores no cambia)
function sepulturas(b: Builder) {
  for (const T of tumbasViejas()) {
    const x = T.x + DX, z = T.z + DZ;
    if (T.semilla === 1437 || x - 1.1 < X0 - 0.5 || x + 1.1 > X1 + 0.5 || z - 0.5 < 0.7 || z + 0.5 > FRENTE_Z) continue;
    ponTumba(T, 1e4, b, DX, DZ, u);
  }
}
// la de 1437, en su origen (se mueve con la tierra): entera, con la fosa abierta antes; y cortada por la mitad
const T1437 = tumbasViejas().find((T) => T.semilla === 1437)!;
// el alero: la última hilada de tejas que sale sobre el muro
function alero(b: Builder) {
  box(b, X0, H, -T / 2 - 0.1, X1, H + 0.12, T / 2 + 0.45, { color: 0xb8a37c });
  for (let x = X0; x < X1; x += 0.3) box(b, x + 0.02, H + 0.12, T / 2 - 0.2, x + 0.27, H + 0.24, T / 2 + 0.5, { color: TILE, kind: Kind.Teja });
}

// ---------- lo que se mueve: el tramo que baja, la mancha de humedad, la cortina de agua y el maestro ----------
const tramo = meshOf(cached('grieta-tramo', (b) => { for (const s of BAJO) sillar(b, s); dovelas(b, true); cimiento(b, PIE, PX - PR); }));
// el mismo tramo, marcado: las piedras tiradas hacia un tono cálido, para que de frente se vea qué parte baja entera
// (Nico, 24-nov: «la vista de frente al muro no se entiende cuando se raja»)
const MARCA = new THREE.Color(0xe8956a);
const tramoMarcado = meshOf(cached('grieta-tramo-marcado', (b) => { for (const s of BAJO) sillar(b, { ...s, c: s.c.clone().lerp(MARCA, 0.38) }); dovelas(b, true); cimiento(b, PIE, PX - PR); }));
const FLECHA = cached('grieta-flecha', (b) => flechaDeEpoca(b));
// (en el medio del tramo que baja: el arco de la grieta, techo)
const flechas = [[-1.2, 2.2], [0.1, 1.4]].map(([x, y]) => { const m = meshOf(FLECHA); m.castShadow = false; m.position.set(x, y, T / 2 + 0.35); m.userData.y = y; return m; });
// y una en la tierra, en el corte: delante del cimiento del tramo, que baja con él
const flechaTierra = meshOf(FLECHA); flechaTierra.castShadow = false; flechaTierra.scale.setScalar(0.75);
const mancha = meshOf(cached('grieta-mancha', (b) => box(b, X0 + 0.1, 0, T / 2 + 0.003, PX - PR - 0.05, 1, T / 2 + 0.008, { color: 0x8f7a58 })));
const agua = new THREE.Group();
// la lluvia (lluvia.ts): la de todo el cuadro y la cortina que chorrea del alero, sobre las sepulturas
// sobre el gris del inserto, la lluvia algo más azul que la de la maqueta: blanca, casi no se veía
const AZUL = 0x8aaad0;
const LLUVIA = new Lluvia({ n: 260, x0: X0, x1: X1, z0: -1.5, z1: 0.45, alto: 9, vel: 8.5, viento: 0.14, largo: 0.7, color: AZUL, semilla: 11 });
const DELANTE = new Lluvia({ n: 380, x0: X0, x1: X1, z0: 0.75, z1: 4.5, alto: 9, vel: 8.5, viento: 0.14, largo: 0.7, color: AZUL, semilla: 13 });
const CORTINA = new Lluvia({ n: 220, x0: X0, x1: X1, z0: T / 2 + 0.4, z1: T / 2 + 0.48, alto: H + 0.1, vel: 6.5, viento: 0, largo: 0.5, ancho: 0.012, color: 0xd4e0ee, semilla: 12 });
// mientras se mira el corte, sin la esquina de delante de la puerta: la lluvia y la cortina, solo al oeste de la fosa (y
// la de delante, lejos del muro, donde el suelo no baja y la salpicadura cae en él)
const DELANTE_O = new Lluvia({ n: 200, x0: X0, x1: FX, z0: 1.6, z1: 4.5, alto: 9, vel: 8.5, viento: 0.14, largo: 0.7, color: AZUL, semilla: 14 });
const CORTINA_O = new Lluvia({ n: 140, x0: X0, x1: FX, z0: T / 2 + 0.4, z1: T / 2 + 0.48, alto: H + 0.1, vel: 6.5, viento: 0, largo: 0.5, ancho: 0.012, color: 0xd4e0ee, semilla: 15 });
agua.add(LLUVIA.grupo, DELANTE.grupo, CORTINA.grupo, DELANTE_O.grupo, CORTINA_O.grupo);
// el suelo de delante: los dos bloques de tierra, las sepulturas y la de 1437, que baja y se ladea con la tierra
const oeste = tierraViva(bloqueOeste), este = tierraViva(bloqueEste);
const tumbas = meshOf(cached('grieta-tumbas', sepulturas));
const [nueva, mitad] = (() => {
  const az = azar.guardar();                // (el azar de los colores de la maqueta no cambia)
  const r = [meshOf(cached('grieta-1437', (b) => { ponTumba(T1437, 1e4, b, -T1437.x, -T1437.z, u); fosa(0, 0, Math.PI, ABRE, ENTIERRA, b); })),
    meshOf(cached('grieta-1437-mitad', (b) => ponTumba(T1437, 1e4, b, -T1437.x, -T1437.z, u, 0)))];
  azar.devolver(az);
  return r;
})();
const tumba37 = new THREE.Group(); tumba37.add(nueva, mitad); tumba37.position.set(FX, 0, FZ);
const CORTE = [u(1436.6), D.maestro[0]] as const;
// en el corte: dónde estaban el suelo, junto al muro, y el fondo del cimiento (líneas de puntos)
const antes = meshOf(cached('grieta-antes', (b) => {
  const o = { color: 0xfbf6ea, t0: D.grieta[0] };
  for (let z = Z0 + 0.04; z < 2.1; z += 0.3) box(b, FX + 0.12, -0.02, z, FX + 0.14, 0.02, z + 0.16, o);
  for (let x = FX + 0.06; x < X1 + 0.3; x += 0.3) box(b, x, -CIM - 0.02, Z0 + CIM_SALE + 0.01, x + 0.16, -CIM + 0.02, Z0 + CIM_SALE + 0.03, o);
}));
// el agua que se mete por la tierra suelta de la fosa y llega a la de debajo, en el corte de través: gotas que bajan
const FILTRA = cached('grieta-filtra-x', (b) => box(b, -0.01, -0.06, -0.03, 0.01, 0.06, 0.03, { color: 0x7fb2d8 }));
const FILTRAS = Array.from({ length: 24 }, (_, k) => { const m = meshOf(FILTRA); m.castShadow = false; agua.add(m); return { m, z: FOSA.z0 + 0.06 + ((k * 0.37) % 1) * (FOSA.z1 - FOSA.z0 - 0.12), f: (k * 0.618) % 1 }; });
const maestro = crearPersonaje({ altura: 1.66, tunica: 0x5b6e8c, larga: true, calzas: 0x3e3a36, pelo: { color: 0x6a5a4a, forma: 'corto' }, barba: 'corta', sombrero: 'bonete', colorSombrero: 0x2e2a30, manto: 0x46506a });
maestro.position.set(0.2, 0, 2.6); maestro.rotation.y = Math.PI * 0.95;

export const GRIETA_OBJ: Objeto = {
  id: 'grieta', nombre: 'Por qué se raja la iglesia vieja', unidad: 'año', porUnidad: 4, duracion: DURACION, velocidad: 5, pasos: PASOS,
  centro: new V3(-0.3, 1.2, 1.4), radio: 7, vista: { az: 45, el: 35 },   // en modo explicativo: desde arriba, en diagonal (Nico, 24-nov)
  saltos: [{ desde: 0, hasta: 8, dias: 30 }],
  construir(b: Builder) {
    // la tierra de debajo del muro, hasta su cara (lo de delante son los bloques que se deforman: bloqueOeste, bloqueEste)
    box(b, X0 - 0.5, FONDO, -T / 2 - CIM_SALE - 1.4, X1 + 0.5, -0.06, Z0 - 0.01, { color: TIERRA, kind: Kind.Tierra });
    box(b, X0 - 0.5, -0.06, -3.0, X1 + 0.5, 0, Z0 - 0.01, { color: SUELO });
    for (const v of VETAS) for (const x of [X0 - 0.53, X1 + 0.5]) box(b, x, v - GV / 2, -T / 2 - CIM_SALE - 1.4, x + 0.03, v + GV / 2, Z0 - 0.01, { color: VETA });
    for (const s of FIJO) sillar(b, s);
    dovelas(b, false);
    cimiento(b, X0, PIE); cimiento(b, PX - PR, X1);
    // la hoja de la puerta, de madera, metida en el vano
    const hoja = new THREE.Shape(); hoja.moveTo(PX - PR + 0.04, 0.02); hoja.lineTo(PX + PR - 0.04, 0.02); hoja.lineTo(PX + PR - 0.04, PS);
    for (let i = 1; i < 16; i++) { const a = Math.PI * i / 16; hoja.lineTo(PX + (PR - 0.04) * Math.cos(a), PS + (PR - 0.04) * Math.sin(a)); }
    hoja.lineTo(PX - PR + 0.04, PS); hoja.closePath();
    b.add(new THREE.ExtrudeGeometry(hoja, { depth: 0.08, bevelEnabled: false }), new THREE.Matrix4().makeTranslation(0, 0, -0.1), { color: WOOD2, kind: Kind.Madera });
    alero(b); lineaGrieta(b);
    // la línea de puntos: una junta de punta a punta (a 3,2 m), y la del zócalo; lo que baja queda bajo ellas
    for (const y of [3.2, 0.4]) for (let x = X0 + 0.1; x < X1 - 0.1; x += 0.3) if (x < PX - RE - 0.05 || x > PX + RE + 0.05 || y > PS + RE) box(b, x, y - 0.02, T / 2 + 0.03, x + 0.16, y + 0.02, T / 2 + 0.05, { color: 0xfbf6ea, t0: D.grieta[0] });
    // donde la grieta se abre: sobre cada sillar del tramo que baja que tiene encima uno fijo, un hueco oscuro metido en
    // ese sillar (no se ve hasta que baja), para que se lea como grieta y no se vea la cara de arriba de los sillares
    for (const p of BAJO) {
      if (p.lado) continue;
      let libres: [number, number][] = [[p.x0, p.x1]];
      for (const q of BAJO) if (Math.abs(q.y0 - p.y1) < 1e-6) libres = libres.flatMap(([a, c]) => q.x1 <= a || q.x0 >= c ? [[a, c]] : ([[a, q.x0], [q.x1, c]] as [number, number][]).filter(([m, n]) => n - m > 0.01));
      for (const [a, c] of libres) box(b, a, p.y1 - BAJA, -T / 2 + 0.04, c, p.y1 + 0.004, T / 2 - 0.012, { color: 0x76624b, t0: D.grieta[0] });
    }
  },
  partes: () => [tramo, tramoMarcado, ...flechas, flechaTierra, mancha, agua, oeste.m, este.m, tumbas, tumba37, antes, maestro],
  animar(t: number, seg = t, lluvia?: number) {
    const marca = t >= D.grieta[0] - 0.3 && t < D.maestro[0];
    tramo.visible = !marca; tramoMarcado.visible = marca;
    const a = asiento(t);
    tramo.position.y = tramoMarcado.position.y = -a;
    for (const f of flechas) { f.visible = marca; f.position.y = f.userData.y - a; }
    const h = Math.min(1, Math.max(0, (t - D.agua[0]) / (D.agua[1] - D.agua[0])));
    mancha.visible = h > 0.01; mancha.scale.y = Math.max(0.001, 0.15 + 0.75 * h);
    // la tierra baja con el tramo; la sepultura de 1437, encima, baja y se ladea hacia el muro
    hundir(oeste, a); hundir(este, a);
    tumba37.position.y = -hunde(a, FX, 0, FZ);
    tumba37.rotation.x = -Math.atan((hunde(a, FX, 0, FOSA.z0) - hunde(a, FX, 0, FOSA.z1)) / (FOSA.z1 - FOSA.z0));
    const corte = t >= CORTE[0] && t < CORTE[1];                       // sin la esquina de delante de la puerta
    este.m.visible = nueva.visible = !corte; mitad.visible = antes.visible = corte;
    flechaTierra.visible = marca && corte; flechaTierra.position.set((FX + PX - PR) / 2 + 0.05, -0.75 - a, Z0 + CIM_SALE + 0.25);
    const f = Math.max(0, Math.min(1, lluvia ?? llueve(t)));
    agua.visible = f > 0.01;
    LLUVIA.cuadro(seg, f); DELANTE.cuadro(seg, corte ? 0 : f); CORTINA.cuadro(seg, corte ? 0 : f);
    DELANTE_O.cuadro(seg, corte ? f : 0); CORTINA_O.cuadro(seg, corte ? f : 0, false);
    for (const g of FILTRAS) {
      const v = ((seg * 0.45 + g.f) % 1 + 1) % 1, y = -0.1 - 2.1 * v;
      g.m.visible = corte; g.m.position.set(FX + 0.15, y - hunde(a, FX, y, g.z), g.z);
    }
    maestro.visible = t >= D.maestro[0];
    const m = Math.min(1, Math.max(0, (t - D.maestro[0]) / (D.maestro[1] - D.maestro[0])));
    posar(maestro, { cabeza: [-0.45, 0.1, 0], brazoD: m > 0.3 ? [-1.45, 0.12, -0.1] : [0.05, 0.06, -0.15] });
  },
};
