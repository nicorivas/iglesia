// La plaza, el mercado y el atrio de cerca (Nico, 23-nov: «agrega más detalle a la plaza, al pasto alrededor de la
// iglesia (¿realmente sería pasto?), al mercado»).
//
// - El atrio de la iglesia vieja no sería pasto: un cementerio en uso, que se pisa todos los días, es tierra apisonada,
//   con los montículos de las sepulturas, hierba seca en los bordes (en julio, en Castilla, la hierba está agostada),
//   cardos y malvas junto a los muros, y el camino gastado hasta la puerta. Hasta que se enlosa con la iglesia nueva.
// - La plaza: tierra con las rodadas de los carros y los caminos que se gastan hacia las calles, cantos sueltos, paja
//   junto al mercado, y un abrevadero de piedra al lado de la fuente.
// - El mercado de los lunes: los cuatro puestos de antes con lo suyo (verdura, fruta, telas, cacharros) y dos más (pan,
//   quesos y huevos), y en el suelo, sin toldo, uno de gallinas en jaulas y otro de grano en sacos con su medida. Lo que
//   se vende es lo de julio en la tierra de Madrid ⟨de trabajo⟩: berzas, cebollas, ajos en ristras, pepinos, melones,
//   ciruelas y peras tempranas.
// Todo con su propio azar, y el de los colores (azar) guardado y devuelto: lo demás de la villa sale igual.
// Las piezas sueltas (cestas, cántaros, sacos, la gallina) y la huella de los caminos son del pueblo entero
// (src/serie/pueblo/): las usan también las tiendas de las calles y los corrales. Lo que se vende (`mercancia`) se pone en
// un puesto de la plaza o en el tablero de una tienda.
import * as THREE from 'three';
import { BOXN, Builder, Mx, MxE, Pieza, beam, col } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3, azar, rngOf } from '../motor/util';
import { S } from '../obra/escena';
import { WOOD, WOOD2 } from '../obra/paleta';
import { CANTARO, CESTA, CIL, ESF, ICO0, ICO1, MATA, MIMBRE, MIMBRE_D, OLLA, PIEDRA, SACO, gallina } from './pueblo/enseres';
import { camino, gastarHuella, mancha, rodadas, tierra } from './pueblo/caminos';

export function construirMercado(t0: number) {
  const az = azar.guardar();
  plaza(rngOf(1407));
  mercado(t0, rngOf(1420));
  azar.devolver(az);
}
export function construirAtrio(trazaAtrio: number) {
  const az = azar.guardar();
  atrioDeTierra(1205, trazaAtrio);
  azar.devolver(az);
}

// ---------- el atrio de tierra de la iglesia vieja ----------
function atrioDeTierra(desde: number, hasta: number) {
  const R = rngOf(1205), o = (extra: Pieza): Pieza => ({ t0: desde, t1: hasta, ...extra });
  // la tierra del atrio, pintada sobre el pasto (pueblo/caminos.ts, tierra): antes una caja, de borde recto y repasado por
  // el contorno. Entra un poco bajo la plaza (que la tapa) y deja un hueco con la iglesia y una franja al pie de sus
  // muros, de hierba que no se pisa (antes, cuatro tiras de pasto). Desde el 4-dic no depende del año: se ve siempre
  const abside = Array.from({ length: 9 }, (_, k): [number, number] => { const a = -Math.PI / 2 + k * Math.PI / 8; return [7 + 3.9 * Math.cos(a), 3.9 * Math.sin(a)]; });
  tierra([[-18, -17.4], [27.5, -17.4], [27.1, 15.1], [9, 16.1], [-6, 15.4], [-18, 15.9]], 0xcbb48a, [[[-13.95, 3.75], [-13.95, -3.75], ...abside]]);
  // el camino gastado, más claro: de la plaza a la puerta del sur, y de la calle del sur a la puerta, que se abre en un
  // ensanche delante de ella (líneas, pueblo/caminos.ts; antes, tres cajas rectas)
  camino([[-16.2, 6.5], [-11.5, 6.4], [-7.4, 5.7], [-4.8, 4.2]], 1.7, 'gastado');
  camino([[-3.4, 23.2], [-3.7, 19.2], [-4.0, 15.5], [-4.1, 11.8], [-4.5, 7.6], [-4.8, 4.2]], 1.8, 'gastado');   // (desde la calle del sur, por el pasto)
  mancha(-4.8, 4.7, 1.5, 'gastado');
  // la hierba agostada: manchas chatas en los bordes y alrededor de las sepulturas, matas secas, cardos y malvas
  const SECA = [0xb9b26a, 0xa9a85e, 0xc4b878, 0x9ea25a], FLOR_CARDO = 0x9a6fb0, FLOR_MALVA = 0xd88ab0;
  const libre = (x: number, z: number) => !(x > -14 && x < 10.6 && z > -3.6 && z < 3.6) && !(x > -16.2 && x < -3.1 && z > 4.2 && z < 7.4) && !(x > -4.9 && x < -3.1 && z > 6);
  for (let i = 0; i < 260; i++) {
    // más cerca de los bordes y de los muros, donde no se pisa
    const borde = R() < 0.6;
    let x = -16 + R() * 42.8, z = -16.3 + R() * 31.6;
    if (borde) { const lado = Math.floor(R() * 4); if (lado === 0) z = -16.3 + R() * 2.5; else if (lado === 1) z = 13 + R() * 2.4; else if (lado === 2) x = -16 + R() * 2.5; else x = 24 + R() * 2.8; }
    if (!libre(x, z)) continue;
    const r = R();
    if (r < 0.5) { const rx = 0.5 + R() * 1.1, rz = 0.4 + R() * 0.8, giro = R() * 3; manchaChata(x, z, rx, rz, giro, col(SECA[Math.floor(R() * 4)], 0.05), o({})); }
    else if (r < 0.85) for (let k = 0; k < 4; k++) S.add(MATA, MxE(x + (R() - 0.5) * 0.35, 0.12, z + (R() - 0.5) * 0.35, (R() - 0.5) * 0.7, R() * 3, (R() - 0.5) * 0.7, 0.06, 0.26 + R() * 0.12, 0.06), o({ color: SECA[Math.floor(R() * 4)], jitter: 0.06 }));
    else {                                                     // un cardo o una malva: tallo, hojas y la flor
      const flor = R() < 0.5 ? FLOR_CARDO : FLOR_MALVA, h = 0.35 + R() * 0.3;
      beam(S, new V3(x, 0, z), new V3(x, h, z), 0.025, 0.025, o({ color: 0x7f8a4a }));
      for (let k = 0; k < 3; k++) S.add(ESF, MxE(x + (R() - 0.5) * 0.2, 0.08 + k * 0.08, z + (R() - 0.5) * 0.2, 0, R() * 3, 0.4, 0.11, 0.02, 0.05), o({ color: 0x7f9a52 }));
      S.add(ESF, Mx(x, h + 0.03, z, 0.05, 0.05, 0.05), o({ color: flor }));
    }
  }
}

// una mancha chata de hierba agostada sobre la tierra: una cara plana a 2 cm, de borde torcido (antes, un cilindro de
// siete lados, y se veía el heptágono), sin costados. El torcido sale del lugar, no del azar
function manchaChata(x: number, z: number, rx: number, rz: number, giro: number, c: THREE.Color, o: Pieza) {
  const n = 16, f1 = (x * 12.9898 + z * 78.233) % 6.283, f2 = (x * 39.34 + z * 11.13) % 6.283, cg = Math.cos(giro), sg = Math.sin(giro);
  const P = (k: number) => {
    const a = k / n * Math.PI * 2, r = 1 + 0.22 * Math.sin(3 * a + f1) + 0.12 * Math.sin(5 * a + f2), u = Math.cos(a) * rx * r, v = Math.sin(a) * rz * r;
    return new V3(x + u * cg - v * sg, 0.02, z + u * sg + v * cg);
  };
  const centro = new V3(x, 0.02, z), op: Pieza = { ...o, _c: c, pivot: centro };
  for (let k = 0; k < n; k++) S.tri(centro, P(k + 1), P(k), op);
}

// ---------- la plaza: rodadas, caminos gastados, cantos, paja y el abrevadero ----------
function plaza(R: () => number) {
  const Y = 0.04;
  // los caminos que se gastan, más oscuros que la plaza: del camino del oeste a la iglesia, del camino del norte a la
  // fuente y al mercado. Son líneas (pueblo/caminos.ts), un poco torcidas, de borde irregular; y donde se juntan, se funden
  const gasta = (p: [number, number][], w: number) => { camino(p, w); gastarHuella(p[0], p[p.length - 1], R); };
  gasta([[-47, 0], [-38, 1.6], [-27, 3.6], [-16.2, 4.8]], 3.2);
  gasta([[-28.2, -24], [-27.4, -19.5], [-26, -15.6]], 2.4);
  gasta([[-25, -10.8], [-26.8, -4], [-28, 1], [-29, 5]], 2.0);
  gasta([[-29, 7.5], [-29.6, 10], [-31, 12]], 2.2);
  gasta([[-20, 22], [-20.6, 14], [-22.5, 5]], 2.0);
  mancha(-33, 12.5, 4.2, 'senda');                                   // donde se para la gente, entre los puestos
  // las rodadas de los carros: dos surcos del camino del oeste al de la cantera
  rodadas([[-47, 0], [-38, 1.6], [-27, 3.6], [-16.2, 4.8]]); gastarHuella([-47, -0.75], [-16.2, 4.05], R); gastarHuella([-47, 0.75], [-16.2, 5.55], R);
  // cantos sueltos y paja
  for (let i = 0; i < 160; i++) {
    const x = -46.5 + R() * 30, z = -23.5 + R() * 45;
    const r = R();
    if (r < 0.65) S.add(PIEDRA, Mx(x, Y, z, 0.05 + R() * 0.08, 0.03 + R() * 0.03, 0.05 + R() * 0.08, R() * 3), { color: R() < 0.5 ? 0xd3cbbd : 0xc4b9a4, jitter: 0.05 });
    else if (x < -22 && z > 4) for (let k = 0; k < 3; k++) S.add(BOXN, MxE(x + (R() - 0.5) * 0.4, Y + 0.004, z + (R() - 0.5) * 0.4, 0, R() * 3, 0, 0.32, 0.008, 0.02), { color: 0xe2c870 });   // paja, cerca del mercado
  }
  // (el abrevadero, desde el 4-dic, es de la fuente: pueblo/fuente.ts)
}

// ---------- el mercado ----------
export type Genero = 'verdura' | 'fruta' | 'telas' | 'cacharros' | 'pan' | 'quesos';
// los puestos: dónde, hacia dónde y el color del toldo (los cuatro primeros son los de antes; el del toldo rojo es el
// del plano y contraplano del episodio 0)
export const PUESTOS: [number, number, number, number, Genero][] = [
  [-35, 10, 0.1, 0xe8b74a, 'fruta'], [-31.5, 13.5, -0.2, 0xc65a4a, 'verdura'], [-36.5, 15.5, 0.25, 0x6c8fc4, 'telas'], [-27.5, 15.8, 0, 0x8fb35a, 'cacharros'],
  [-39.2, 12.6, 0.15, 0xd9a05b, 'pan'], [-24.6, 11.6, -0.35, 0x9a7ab0, 'quesos'],
];
function mercado(t0: number, R: () => number) {
  for (const [x, z, a, c, g] of PUESTOS) puesto(x, z, a, c, g, t0, R);
  gallinas(-33.2, 18.8, 0.2, t0, R);
  grano(-38.4, 7.0, -0.3, t0, R);
}
// un puesto: cuatro palos, el toldo con su fleco, la tabla y lo que se vende
function puesto(x: number, z: number, ang: number, toldo: number, g: Genero, t0: number, R: () => number) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (u: number, y: number, v: number) => new V3(x + c * u + s * v, y, z - s * u + c * v);
  const m: Pieza = { color: WOOD, kind: Kind.Madera, t0 }, o = (col: number, extra: Pieza = {}): Pieza => ({ color: col, t0, ...extra });
  for (const [u, v] of [[-1.3, -0.8], [1.3, -0.8], [-1.3, 0.8], [1.3, 0.8]]) beam(S, P(u, 0, v), P(u, v < 0 ? 2.5 : 2.1, v), 0.1, 0.1, m);
  S.quad(P(-1.5, 2.5, -1.0), P(1.5, 2.5, -1.0), P(1.5, 2.05, 1.15), P(-1.5, 2.05, 1.15), o(toldo));
  // el fleco del toldo, adelante: picos del mismo color, más oscuros
  const fl = new THREE.Color(toldo).multiplyScalar(0.8).getHex();
  for (let k = 0; k < 10; k++) { const u0 = -1.5 + k * 0.3; S.tri(P(u0, 2.5, -1.0), P(u0 + 0.3, 2.5, -1.0), P(u0 + 0.15, 2.3, -1.02), o(fl)); }
  beam(S, P(-1.3, 2.2, -0.8), P(1.3, 2.2, -0.8), 0.06, 0.06, m);                 // el travesaño de adelante, para colgar
  S.add(BOXN, Mx(...P(0, 0.85, 0.2).toArray(), 2.5, 0.08, 1.1, ang), m);
  for (const [u, v] of [[-1.1, -0.25], [1.1, -0.25], [-1.1, 0.65], [1.1, 0.65]]) beam(S, P(u, 0, v), P(u, 0.81, v), 0.07, 0.07, m);   // las patas
  mercancia(P, ang, g, t0, R);
}

// Lo que se vende, sobre una mesa de 2,5 por 1,1 m a 0,89 de alto (de u = -1,25 a 1,25 y de v = -0,35 a 0,75), lo que
// cuelga de un travesaño a 2,2 m en v = -0,8 (el lado de quien compra) y lo que va en el suelo delante. P: el marco del
// puesto o de la tienda (el mismo convenio que Marco.P); ang, hacia dónde mira
export function mercancia(P: (u: number, y: number, v: number) => THREE.Vector3, ang: number, g: Genero, t0: number, R: () => number, b: Builder = S) {
  const o = (col: number, extra: Pieza = {}): Pieza => ({ color: col, t0, ...extra });
  const en = (geo: THREE.BufferGeometry, u: number, y: number, v: number, sx: number, sy: number, sz: number, col: number, giro = 0, extra: Pieza = {}) =>
    b.add(geo, Mx(...P(u, y, v).toArray(), sx, sy, sz, ang + giro), o(col, extra));
  const cesta = (u: number, v: number, r: number, h: number, y = 0.89) => en(CESTA, u, y, v, r, h, r, MIMBRE, 0, { kind: Kind.Madera, jitter: 0.06 });
  const monton = (u: number, v: number, r: number, y: number, n: number, pieza: (pu: number, py: number, pv: number) => void) => {
    for (let k = 0; k < n; k++) { const a = R() * 6.3, rr = r * Math.sqrt(R()); pieza(u + rr * Math.cos(a), y + (1 - rr / r) * r * 0.5 + R() * 0.02, v + rr * Math.sin(a)); }
  };
  switch (g) {
    case 'verdura': {
      // berzas, cebollas moradas y doradas, pepinos; las ristras de ajos y cebollas colgando; habas en una cesta en el suelo
      for (const u of [-0.85, -0.5]) for (const v of [0.0, 0.35]) {
        en(ICO1, u, 1.0, v, 0.13, 0.11, 0.13, 0x7fae5a, R() * 3, { jitter: 0.06 });
        for (let k = 0; k < 4; k++) { const a = k * 1.57 + R(); en(ESF, u + 0.1 * Math.cos(a), 0.95, v + 0.1 * Math.sin(a), 0.11, 0.03, 0.07, 0x5f9446, -a, { jitter: 0.05 }); }
      }
      cesta(0.05, 0.2, 0.26, 0.18);
      monton(0.05, 0.2, 0.22, 1.06, 14, (pu, py, pv) => en(ESF, pu, py, pv, 0.045, 0.04, 0.045, R() < 0.5 ? 0xa04a6a : 0xd9a25a));
      for (let k = 0; k < 9; k++) en(CIL, 0.55 + (k % 3) * 0.08, 0.93 + Math.floor(k / 3) * 0.045, 0.05 + (R() - 0.5) * 0.05, 0.022, 0.18, 0.022, 0x5a8a3c, 0, { jitter: 0.05 });
      for (const [u, col] of [[-1.0, 0xf1ebdd], [-0.6, 0xf1ebdd], [0.7, 0xb05a6a], [1.05, 0xd9a25a]] as const) {
        beam(S, P(u, 2.2, -0.8), P(u, 1.55, -0.8), 0.015, 0.015, o(0xc9b07a));
        for (let k = 0; k < 8; k++) en(ESF, u + (k % 2 ? 0.025 : -0.025), 2.1 - k * 0.075, -0.8, col === 0xf1ebdd ? 0.032 : 0.042, 0.04, 0.035, col);
      }
      cesta(-0.7, -0.7, 0.24, 0.22, 0);
      monton(-0.7, -0.7, 0.2, 0.2, 18, (pu, py, pv) => en(ESF, pu, py, pv, 0.03, 0.018, 0.05, 0x7fa850, R() * 3));
      break;
    }
    case 'fruta':
      for (const [u, col, n] of [[-0.8, 0xc6443a, 16], [-0.15, 0xd4c060, 14], [0.5, 0x6a3a6a, 22]] as const) {
        cesta(u, 0.2, 0.28, 0.16);
        monton(u, 0.2, 0.24, 1.04, n, (pu, py, pv) => en(ESF, pu, py, pv, col === 0x6a3a6a ? 0.025 : 0.035, col === 0x6a3a6a ? 0.025 : 0.035, col === 0x6a3a6a ? 0.025 : 0.035, col, 0, { jitter: 0.08 }));
      }
      for (let k = 0; k < 5; k++) en(ESF, 0.95 + (k % 2) * 0.12, 0.98, -0.05 + k * 0.14, 0.13, 0.1, 0.1, k % 2 ? 0xc8c870 : 0x8fae5a, R(), { jitter: 0.06 });   // melones
      for (let k = 0; k < 4; k++) en(ESF, -0.6 + k * 0.35, 0.18, -0.75, 0.18, 0.15, 0.15, 0x8fae5a, R(), { jitter: 0.06 });                                  // y en el suelo
      break;
    case 'telas': {
      const TELAS = [0xb33a3a, 0x3a5a9a, 0xe8dcc0, 0x6a8a4a, 0x8a5a9a, 0xd9a05b, 0x4a3a30];
      for (let k = 0; k < 6; k++) b.add(CIL, new THREE.Matrix4().compose(P(-0.9 + k * 0.17, 0.97, 0.45), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ang, Math.PI / 2)), new V3(0.08, 0.85, 0.08)), o(TELAS[k % 7], { jitter: 0.04 }));
      for (let k = 0; k < 7; k++) en(BOXN, 0.6 + (R() - 0.5) * 0.04, 0.92 + k * 0.05, 0.0, 0.5, 0.045, 0.38, TELAS[(k + 3) % 7], (R() - 0.5) * 0.15);
      for (const [u, col] of [[-0.75, TELAS[0]], [0.1, TELAS[1]], [0.85, TELAS[5]]] as const) en(BOXN, u, 1.68, -0.8, 0.6, 1.0, 0.012, col, 0, { jitter: 0.03 });   // colgadas del travesaño
      en(CIL, 0.6, 1.12, -0.25, 0.012, 0.6, 0.012, 0x4a3a30, 0, {});                                                                                       // la vara de medir
      break;
    }
    case 'cacharros':
      for (let k = 0; k < 4; k++) en(CANTARO, -0.95 + k * 0.28, 0.89, 0.05 + (k % 2) * 0.3, 0.12, 0.24, 0.12, [0xb8704a, 0xc78456, 0x6f8f5a, 0xb8704a][k], 0, { jitter: 0.04 });
      for (let k = 0; k < 3; k++) en(OLLA, 0.2 + k * 0.28, 0.89, 0.3, 0.12, 0.13, 0.12, 0xa8603e, 0, { jitter: 0.05 });
      for (let k = 0; k < 8; k++) en(CIL, 0.85, 0.9 + k * 0.018, -0.1, 0.16, 0.014, 0.16, k % 2 ? 0xe8e0d0 : 0xd8cbb0);                                    // platos apilados
      for (let k = 0; k < 5; k++) en(CANTARO, -1.0 + k * 0.42, 0, -0.75 - (k % 2) * 0.15, 0.2, 0.42, 0.2, k % 2 ? 0xc78456 : 0xb8704a, 0, { jitter: 0.05 });   // los grandes, en el suelo
      break;
    case 'pan':
      for (const [u, v] of [[-0.75, 0.2], [0.05, 0.25]] as const) {
        cesta(u, v, 0.34, 0.18);
        monton(u, v, 0.28, 1.08, 7, (pu, py, pv) => en(ESF, pu, py, pv, 0.11, 0.055, 0.11, 0xc8904a, R() * 3, { jitter: 0.06 }));
      }
      for (let k = 0; k < 6; k++) en(ESF, 0.7 + (k % 3) * 0.24, 0.95, -0.05 + Math.floor(k / 3) * 0.3, 0.11, 0.06, 0.11, 0xb8803a, R(), { jitter: 0.06 });
      for (let k = 0; k < 3; k++) en(new THREE.TorusGeometry(1, 0.35, 6, 10), 0.85, 2.0 - k * 0.22, -0.8, 0.08, 0.08, 0.08, 0xc8904a);                     // roscas colgadas
      break;
    case 'quesos':
      for (let k = 0; k < 5; k++) en(CIL, -0.85 + (k % 3) * 0.3, 0.935 + Math.floor(k / 3) * 0.09, 0.1 + Math.floor(k / 3) * 0.05, 0.12, 0.09, 0.12, 0xe8d8a0, 0, { jitter: 0.04 });
      cesta(0.45, 0.2, 0.24, 0.16);
      monton(0.45, 0.2, 0.2, 1.04, 16, (pu, py, pv) => en(ESF, pu, py, pv, 0.022, 0.03, 0.022, R() < 0.5 ? 0xf3ede0 : 0xd8b48a));                    // huevos
      en(CIL, 0.95, 0.89, 0.25, 0.1, 0.12, 0.1, 0x8a6a48, 0, { kind: Kind.Madera });                                                                    // la medida del aceite
      for (let k = 0; k < 2; k++) en(ESF, -0.4 + k * 0.6, 0.25, -0.7, 0.18, 0.25, 0.14, 0x6a4a30, R(), { jitter: 0.05 });                               // odres de vino, en el suelo
      break;
  }
  if (g === 'verdura') {                                          // la romana: el brazo, el gancho y el pilón
    const a = P(0.35, 2.2, -0.8), b = P(0.35, 1.75, -0.8);
    beam(S, a, b, 0.01, 0.01, o(0x4a4038));
    beam(S, P(0.05, 1.75, -0.8), P(0.75, 1.75, -0.8), 0.02, 0.02, o(0x5a4a3a));
    en(ESF, 0.7, 1.66, -0.8, 0.04, 0.05, 0.04, 0x4a4038);
  }
}
// gallinas en jaulas de mimbre, en el suelo, sobre una manta
function gallinas(x: number, z: number, ang: number, t0: number, R: () => number) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (u: number, y: number, v: number) => new V3(x + c * u + s * v, y, z - s * u + c * v), o = (col: number, extra: Pieza = {}): Pieza => ({ color: col, t0, ...extra });
  S.add(BOXN, Mx(...P(0, 0.01, 0).toArray(), 2.2, 0.02, 1.4, ang), o(0x9a6a4a, { jitter: 0.03 }));
  for (let j = 0; j < 3; j++) {
    const u = -0.7 + j * 0.7;
    for (let k = 0; k <= 5; k++) for (const v of [-0.3, 0.3]) beam(S, P(u - 0.3 + k * 0.12, 0.02, v), P(u - 0.3 + k * 0.12, 0.5, v), 0.02, 0.02, o(MIMBRE, { kind: Kind.Madera }));
    for (const v of [-0.3, 0.3]) for (const y of [0.04, 0.5]) beam(S, P(u - 0.3, y, v), P(u + 0.3, y, v), 0.03, 0.03, o(MIMBRE_D, { kind: Kind.Madera }));
    S.add(BOXN, Mx(...P(u, 0.52, 0).toArray(), 0.64, 0.04, 0.64, ang), o(MIMBRE, { kind: Kind.Madera }));
    for (let k = 0; k < 2; k++) {                                // dos gallinas por jaula
      const p = P(u - 0.12 + k * 0.24, 0.17, (R() - 0.5) * 0.2), col = R() < 0.5 ? 0xf1ebdd : 0xa0623a, a = ang + R() * 3;
      gallina(p, a, col, { t0 });
    }
  }
  for (let k = 0; k < 2; k++) S.add(CESTA, Mx(...P(1.3, 0, -0.3 + k * 0.6).toArray(), 0.22, 0.2, 0.22), o(MIMBRE, { kind: Kind.Madera, jitter: 0.06 }));
}
// grano en sacos, abiertos, con la medida (el celemín)
function grano(x: number, z: number, ang: number, t0: number, R: () => number) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (u: number, y: number, v: number) => new V3(x + c * u + s * v, y, z - s * u + c * v), o = (col: number, extra: Pieza = {}): Pieza => ({ color: col, t0, ...extra });
  for (let k = 0; k < 5; k++) {
    const p = P(-1.0 + k * 0.5, 0, (k % 2) * 0.35), r = 0.22 + R() * 0.04, h = 0.55 + R() * 0.15;
    S.add(SACO, Mx(p.x, 0, p.z, r, h, r), o(0xcdb88e, { jitter: 0.05 }));
    S.add(CIL, Mx(p.x, h * 0.98, p.z, r * 0.9, 0.02, r * 0.9), o(k % 2 ? 0xd9b866 : 0xc9a050, { jitter: 0.04 }));
  }
  const m = P(1.3, 0, -0.1);
  S.add(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 10, 1, true), Mx(m.x, 0.1, m.z), o(WOOD2, { kind: Kind.Madera }));
  S.add(CIL, Mx(m.x, 0.01, m.z, 0.17, 0.02, 0.17), o(WOOD2, { kind: Kind.Madera }));
  S.add(ICO0, Mx(...P(1.6, 0.03, 0.3).toArray(), 0.3, 0.04, 0.25), o(0xd9b866));   // lo que se cae al medir
}
