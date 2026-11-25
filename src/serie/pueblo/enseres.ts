// Los enseres del pueblo: lo que hay a la puerta de las casas, en los corrales y en los talleres (Nico, 24-nov: «mejora
// el detalle del pueblo; recuerda utilizar modularidad»). Cada uno se arma en un marco (marco.ts) con su origen en el
// pie de la cosa: los que van contra una pared la tienen detrás, en v = 0, y crecen hacia +v. Todos reciben la pieza
// con sus años (o) y, si eligen algo, su propio azar: así se usan en la plaza, en un corral o en un episodio sin mover
// el azar de lo demás.
//
// Lo que se apoya en una fuente: las bodegas y el vino (casi todas las casas de las aldeas madrileñas tenían «cuevas o
// bodegas subterráneas», la-aldea.md §1), el corral con gallinas y huerto, el trillo y el arado de bueyes. Lo demás
// (el cigüeñal del pozo, el horno del corral, el emparrado, las colmenas de corcho) es lo común de una casa de labor
// castellana ⟨de trabajo⟩.
import * as THREE from 'three';
import { BOXN, Mx, Pieza } from '../../motor/geometria';
import { Kind } from '../../motor/material';
import { V3, rngOf } from '../../motor/util';
import { S } from '../../obra/escena';
import { TILE, WOOD, WOOD2 } from '../../obra/paleta';
import { faldon } from '../adorno';
import { Marco } from './marco';
import type { Frente } from './casa';

type Azar = () => number;
const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
// ---------- las piezas sueltas, compartidas (la plaza, el mercado, los corrales) ----------
export const ESF = new THREE.SphereGeometry(1, 8, 6), ICO0 = new THREE.IcosahedronGeometry(1, 0), ICO1 = new THREE.IcosahedronGeometry(1, 1);
export const CIL = new THREE.CylinderGeometry(1, 1, 1, 10), PIEDRA = new THREE.DodecahedronGeometry(1, 0), MATA = new THREE.ConeGeometry(1, 1, 4).toNonIndexed();
export const CESTA = new THREE.LatheGeometry([V2(0, 0), V2(0.82, 0), V2(1, 0.55), V2(1.06, 1), V2(1.12, 1.04), V2(1.0, 1.06), V2(0.94, 1.0)], 12);
export const CANTARO = new THREE.LatheGeometry([V2(0, 0), V2(0.5, 0), V2(0.9, 0.35), V2(1, 0.6), V2(0.8, 0.88), V2(0.38, 1.02), V2(0.34, 1.2), V2(0.44, 1.26), V2(0.3, 1.26)], 10);
export const OLLA = new THREE.LatheGeometry([V2(0, 0), V2(0.7, 0), V2(1, 0.4), V2(0.95, 0.75), V2(0.78, 0.9), V2(0.86, 1), V2(0.7, 1)], 10);
export const SACO = new THREE.LatheGeometry([V2(0, 0), V2(0.85, 0.02), V2(1, 0.3), V2(0.98, 0.75), V2(0.9, 0.95), V2(0.94, 1.02), V2(0, 0.97)], 9);
export const TINAJA = new THREE.LatheGeometry([V2(0, 0), V2(0.18, 0), V2(0.32, 0.25), V2(0.36, 0.5), V2(0.28, 0.78), V2(0.17, 0.86), V2(0.19, 0.92), V2(0, 0.92)], 9);
export const TRONCO = new THREE.CylinderGeometry(0.11, 0.11, 1, 6).toNonIndexed();
const CUPULA = new THREE.SphereGeometry(1, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2);
const RUEDA = new THREE.CylinderGeometry(1, 1, 1, 10);
const ACOSTADO = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));     // un cilindro a lo largo de u
const DE_FRENTE = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));    // a lo largo de v
export const MIMBRE = 0xb08a56, MIMBRE_D = 0x8e6c40;
const PIEDRA_C = 0xcdbb97, ADOBE = 0xd8b48a, CAL = 0xefe6d2, PAJA = 0xd9b866, BARRO = 0x6a5038;
const madera = (o: Pieza, color = WOOD): Pieza => ({ ...o, color, kind: Kind.Madera });

// ---------- a la puerta ----------
// un poyo de piedra contra la pared
export function poyo(m: Marco, o: Pieza, largo = 1.2) { m.caja(-largo / 2, largo / 2, 0, 0.42, -0.2, 0.2, { ...o, color: PIEDRA_C, kind: Kind.Silleria }); }
// la leña apilada contra la pared: siete troncos en tres filas (el azar, solo para el tono de cada uno)
export function lena(m: Marco, o: Pieza, R: Azar) {
  for (let k = 0; k < 7; k++) {
    const fila = k < 3 ? 0 : k < 5 ? 1 : 2, i = k < 3 ? k : k < 5 ? k - 3 : 0, y = 0.11 + fila * 0.19, u = (i - (fila === 0 ? 1 : fila === 1 ? 0.5 : 0)) * 0.22;
    m.ponQ(TRONCO, 0, y, -0.1 + u, ACOSTADO, new V3(1, 1, 1), { ...o, color: R() < 0.5 ? 0x8a6040 : 0x9a7050, kind: Kind.Madera });
  }
}
export function tinaja(m: Marco, o: Pieza) { m.pon(TINAJA, 0, 0, 0, 1, 1, 1, { ...o, color: 0xb8704a, jitter: 0.05 }); }
// un cántaro y una cesta junto a la puerta
export function cantaroYCesta(m: Marco, o: Pieza) {
  m.pon(CANTARO, -0.25, 0, 0.1, 0.2, 0.4, 0.2, { ...o, color: 0xc78456 });
  m.pon(CESTA, 0.3, 0, 0.15, 0.24, 0.2, 0.24, { ...o, color: MIMBRE, kind: Kind.Madera });
}
// un banco de madera contra la pared
export function banco(m: Marco, o: Pieza, largo = 1.6) {
  m.caja(-largo / 2, largo / 2, 0.42, 0.48, 0.02, 0.38, madera(o, WOOD2));
  for (const u of [-largo / 2 + 0.15, largo / 2 - 0.15]) m.caja(u - 0.04, u + 0.04, 0, 0.42, 0.06, 0.34, madera(o, WOOD2));
}
// haces de sarmientos (lo que arde en el horno), acostados contra la pared
export function haces(m: Marco, o: Pieza, n: number, R: Azar) {
  for (let k = 0; k < n; k++) {
    const fila = k < Math.ceil(n / 2) ? 0 : 1, i = fila ? k - Math.ceil(n / 2) : k;
    m.ponQ(CIL, (i - (n - 1) / 4) * 0.5 + fila * 0.25, 0.22 + fila * 0.36, 0.25, ACOSTADO, new V3(0.22, 1.1 + R() * 0.2, 0.22), { ...o, color: R() < 0.5 ? 0x8a6a4a : 0x7a5c3e, kind: Kind.Madera });
  }
}
// unas macetas en el alféizar (y es la altura del alféizar)
export function macetas(m: Marco, o: Pieza, y: number, n: number, R: Azar) {
  for (let k = 0; k < n; k++) {
    const u = (k - (n - 1) / 2) * 0.2;
    m.pon(CIL, u, y + 0.07, 0.1, 0.06, 0.14, 0.06, { ...o, color: 0xb8704a });
    m.pon(ICO0, u, y + 0.2, 0.1, 0.1, 0.09, 0.1, { ...o, color: R() < 0.6 ? 0x5f9446 : 0x7fae55 }, R() * 3);
    if (R() < 0.5) m.pon(ESF, u + 0.03, y + 0.27, 0.12, 0.03, 0.03, 0.03, { ...o, color: R() < 0.5 ? 0xd8434a : 0xf1ebdd });
  }
}

// Lo que hay a la puerta de una casa, contra la pared y a un lado de la puerta: un poyo, la leña, una tinaja o, en
// algunas, un cántaro con su cesta, un banco o unos haces de sarmientos. E decide qué y de qué lado (la plaza de la
// maqueta lo usa con su azar de siempre); lo nuevo, el azar de la casa.
export function aLaPuerta(fr: Frente, E: Azar) {
  const { c, m, vf } = fr, o: Pieza = { t0: c.t0 + 0.3, t1: c.t1 ?? 1e4 };
  const libre = (u: number) => fr.puertas.every((p) => Math.abs(u - p) > (fr.carretera ? 2.3 : 1.45));
  let lado = (E() < 0.5 ? -1 : 1) * (c.w / 2 - 0.9);
  if (!libre(lado)) lado = -lado;
  const r = E();
  if (!libre(lado)) return;
  const k = (v: number) => m.hijo(lado, vf + v);
  if (r < 0.35) poyo(k(0.22), o);
  else if (r < 0.6) lena(k(0.36), o, E);
  else if (r < 0.8) tinaja(k(0.4), o);
  else {
    const D = rngOf(Math.round(c.x * 37 + c.z * 101) + 5), q = D();
    if (q < 0.4) cantaroYCesta(k(0.05), o); else if (q < 0.7) banco(k(0.02), o); else haces(k(0), o, 4, D);
  }
}

// ---------- el carro ----------
// dos ruedas, la caja y las varas; las varas hacia +u
export function carro(m: Marco, o: Pieza) {
  const p: Pieza = { color: WOOD, kind: Kind.Madera, jitter: 0.05, ...o };
  for (const v of [-0.75, 0.75]) m.ponQ(RUEDA, 0, 0.55, v, DE_FRENTE, new V3(0.55, 0.1, 0.55), { ...p, color: WOOD2 });
  m.caja(-0.95, 0.95, 0.7, 0.86, -0.65, 0.65, p);
  for (const v of [-0.62, 0.62]) m.caja(-0.95, 0.95, 0.84, 1.16, v - 0.03, v + 0.03, p);
  for (const v of [-0.35, 0.35]) m.viga([0.9, 0.78, v], [2.6, 0.2, v], 0.08, 0.08, { ...p, color: WOOD2 });
}

// ---------- el pozo ----------
// el brocal de piedra con el agua oscura adentro; y con qué se saca: un cigüeñal (el palo largo con el contrapeso, que
// sube el cubo) o una polea en dos pilares
export function pozo(m: Marco, o: Pieza, saca: 'cigüeñal' | 'polea' | 'nada' = 'nada') {
  m.pon(new THREE.CylinderGeometry(0.75, 0.8, 0.8, 10), 0, 0.4, 0, 1, 1, 1, { ...o, color: PIEDRA_C, kind: Kind.Silleria });
  m.pon(new THREE.CylinderGeometry(0.5, 0.5, 0.82, 10), 0, 0.42, 0, 1, 1, 1, { ...o, color: 0x2e3440 });
  const palo = madera(o, 0x7a5a3c), soga: Pieza = { ...o, color: 0xc9b07a };
  if (saca === 'cigüeñal') {
    m.viga([1.8, 0, 0], [1.8, 3.05, 0], 0.18, 0.18, palo, 'u');                           // el pie derecho
    m.viga([1.8 + 0.12, 2.95, 0], [1.8 - 0.12, 2.95, 0], 0.08, 0.12, { ...o, color: 0x4a4038 });   // el eje
    const a: [number, number, number] = [3.3, 1.65, 0], c: [number, number, number] = [-0.05, 4.6, 0];
    m.viga(a, c, 0.1, 0.1, palo, 'v');                                                    // la pértiga
    m.pon(PIEDRA, 3.35, 1.45, 0, 0.32, 0.28, 0.3, { ...o, color: 0xc4b9a4 });             // el contrapeso
    m.viga([0, 4.55, 0], [0, 1.35, 0], 0.025, 0.025, soga);
    m.pon(new THREE.CylinderGeometry(0.15, 0.12, 0.26, 8), 0, 1.2, 0, 1, 1, 1, madera(o, WOOD2));
  } else if (saca === 'polea') {
    for (const u of [-0.62, 0.62]) m.caja(u - 0.13, u + 0.13, 0.78, 2.3, -0.13, 0.13, { ...o, color: PIEDRA_C, kind: Kind.Silleria });
    m.caja(-0.8, 0.8, 2.3, 2.46, -0.12, 0.12, madera(o, 0x7a5a3c));
    m.ponQ(RUEDA, 0, 2.15, 0, ACOSTADO, new V3(0.14, 0.06, 0.14), { ...o, color: 0x4a4038 });
    m.viga([0.1, 2.05, 0], [0.1, 1.25, 0], 0.02, 0.02, soga);
    m.pon(new THREE.CylinderGeometry(0.15, 0.12, 0.26, 8), 0.1, 1.1, 0, 1, 1, 1, madera(o, WOOD2));
  }
}

// ---------- el horno del corral ----------
// la bóveda de adobe encalada sobre su poyo, con la boca hacia +v y un tubo de humo
export function horno(m: Marco, o: Pieza, r = 0.95) {
  m.pon(new THREE.CylinderGeometry(r + 0.12, r + 0.15, 0.55, 10), 0, 0.275, 0, 1, 1, 1, { ...o, color: ADOBE, kind: Kind.Silleria });
  m.pon(CUPULA, 0, 0.54, 0, r, r * 0.85, r, { ...o, color: CAL });
  m.caja(-0.28, 0.28, 0.6, 0.95, r - 0.25, r + 0.02, { ...o, color: 0x2a2420 });          // la boca
  m.caja(-0.36, 0.36, 0.95, 1.05, r - 0.2, r + 0.06, { ...o, color: PIEDRA_C });           // su dintel
  m.pon(new THREE.CylinderGeometry(0.11, 0.13, 0.5, 6), 0, 0.54 + r * 0.8, r * 0.35, 1, 1, 1, { ...o, color: CAL });
}

// ---------- gallinas y gallinero ----------
// una gallina (la de las jaulas del mercado): el cuerpo, la cabeza y la cresta, mirando hacia `a` (en el mundo)
export function gallina(p: THREE.Vector3, a: number, col: number, o: Pieza) {
  S.add(ESF, Mx(p.x, p.y, p.z, 0.1, 0.1, 0.14, a), { ...o, color: col, jitter: 0.05 });
  const h = p.clone().add(new V3(Math.sin(a) * 0.12, 0.1, Math.cos(a) * 0.12));
  S.add(ESF, Mx(h.x, h.y, h.z, 0.05, 0.06, 0.05), { ...o, color: col });
  S.add(BOXN, Mx(h.x, h.y + 0.06, h.z, 0.015, 0.04, 0.05, a), { ...o, color: 0xc8302a });
}
// el gallinero contra la pared: una caseta baja con su tejadillo, la gatera y la rampa; delante, unas gallinas
export function gallinero(m: Marco, o: Pieza, R: Azar) {
  m.caja(-0.8, 0.8, 0, 1.05, 0, 1.0, { ...o, color: ADOBE, kind: Kind.Silleria });
  m.caja(-0.95, 0.95, 1.05, 1.13, -0.05, 1.25, { ...o, color: TILE });
  m.caja(0.2, 0.5, 0.25, 0.6, 1.0, 1.02, { ...o, color: 0x2a2420 });
  m.viga([0.35, 0.25, 1.02], [0.35, 0.02, 1.55], 0.22, 0.03, madera(o, WOOD2), 'u');
  for (let k = 0; k < 3; k++) {
    const p = m.P(-0.6 + k * 0.55 + (R() - 0.5) * 0.3, 0.12, 1.5 + R() * 0.9);
    gallina(p, m.ang + R() * 6.3, R() < 0.6 ? 0xa0623a : R() < 0.5 ? 0xf1ebdd : 0x3a3430, o);
  }
}

// ---------- techados ----------
// una tejavana contra la pared: pies derechos adelante, una carrera y el faldón de teja que baja de la pared (alto) a
// la carrera (bajo); de ancho por fondo
export function cobertizo(m: Marco, o: Pieza, ancho: number, fondo: number, alto = 2.7, bajo = 2.2) {
  const n = Math.max(2, Math.round(ancho / 2.2)), p = madera(o, 0x8a6446);
  m.caja(-ancho / 2 - 0.1, ancho / 2 + 0.1, 0, alto + 0.1, -0.15, 0.12, { ...o, color: 0xd8c29a, jitter: 0.04 });   // la pared de atrás, más alta que la tapia
  for (let i = 0; i <= n; i++) { const u = -ancho / 2 + 0.12 + (ancho - 0.24) * i / n; m.caja(u - 0.09, u + 0.09, 0, bajo, fondo - 0.18, fondo, p); }
  m.caja(-ancho / 2, ancho / 2, bajo - 0.02, bajo + 0.16, fondo - 0.2, fondo + 0.02, p);
  for (let i = 0; i <= n; i++) { const u = -ancho / 2 + 0.12 + (ancho - 0.24) * i / n; m.viga([u, alto, 0.05], [u, bajo + 0.16, fondo + 0.1], 0.08, 0.1, p, 'u'); }
  const A = m.P(-ancho / 2 - 0.15, bajo + 0.2, fondo + 0.35), B = m.P(ancho / 2 + 0.15, bajo + 0.2, fondo + 0.35), arriba = m.P(0, alto + 0.08, 0.02);
  const largo = Math.hypot(fondo + 0.33, alto - bajo - 0.12);
  faldon(A, B, arriba, () => largo, () => o.t0 ?? -1e4, { color: TILE, t1: o.t1 }, 1);
}
// un almiar chico de paja, en el corral
export function almiar(m: Marco, o: Pieza, alto = 2.4) {
  m.pon(new THREE.CylinderGeometry(alto * 0.5, alto * 0.52, alto * 0.35, 10), 0, alto * 0.175, 0, 1, 1, 1, { ...o, color: PAJA, jitter: 0.05 });
  m.pon(new THREE.ConeGeometry(alto * 0.5, alto * 0.65, 10), 0, alto * 0.35 + alto * 0.325 - 0.01, 0, 1, 1, 1, { ...o, color: 0xd4b05e, jitter: 0.05 });
  m.viga([0, alto * 0.95, 0], [0, alto * 1.1, 0], 0.06, 0.06, madera(o, 0x7a5a3c));
}

// ---------- el huerto, la parra y el estercolero ----------
// un huerto de ancho (u) por largo (v), desde el origen hacia +v: la tierra oscura, los surcos con lo plantado (berzas,
// habas, cebollas) y una reguera al lado
export function huerto(m: Marco, o: Pieza, ancho: number, largo: number, R: Azar) {
  m.caja(-ancho / 2, ancho / 2, 0, 0.05, 0, largo, { ...o, color: 0x8c5e3c });
  const verdes = [0x6f9a45, 0x7fae55, 0x5f8a3e];
  for (let u = -ancho / 2 + 0.45; u < ancho / 2 - 0.3; u += 0.7) {
    const c = verdes[Math.floor(R() * 3)], berza = R() < 0.35;
    if (berza) for (let v = 0.4; v < largo - 0.3; v += 0.55) m.pon(ICO0, u, 0.14, v, 0.2, 0.13, 0.2, { ...o, color: c }, R() * 3);
    else m.caja(u - 0.12, u + 0.12, 0.05, 0.2, 0.25, largo - 0.25, { ...o, color: c, jitter: 0.04 });
  }
  m.caja(ancho / 2 - 0.12, ancho / 2 + 0.12, 0.05, 0.058, 0, largo, { ...o, color: 0x7a9fbf });   // la reguera, con agua
}
// el emparrado: pies derechos adelante (en v = fondo), maderos desde la pared y la parra encima, con la cepa
export function parra(m: Marco, o: Pieza, ancho: number, fondo: number, R: Azar, alto = 2.35) {
  const p = madera(o, 0x7a5a3c), n = Math.max(1, Math.round(ancho / 2.4));
  for (let i = 0; i <= n; i++) {
    const u = -ancho / 2 + ancho * i / n;
    m.viga([u, 0, fondo], [u, alto, fondo], 0.1, 0.1, p, 'u');
    m.viga([u, alto, 0.02], [u, alto, fondo + 0.1], 0.07, 0.07, p, 'u');
  }
  m.viga([-ancho / 2, alto + 0.07, fondo], [ancho / 2, alto + 0.07, fondo], 0.06, 0.06, p);
  const cepa = -ancho / 2 + 0.3;
  m.viga([cepa, 0, fondo - 0.25], [cepa + 0.15, alto, fondo - 0.2], 0.09, 0.09, madera(o, 0x5a4436), 'u');
  const hojas = Math.max(3, Math.round(ancho * fondo / 1.8));
  for (let k = 0; k < hojas; k++) {
    const u = -ancho / 2 + 0.3 + R() * (ancho - 0.6), v = 0.3 + R() * (fondo - 0.3);
    m.pon(ICO0, u, alto + 0.14, v, 0.75 + R() * 0.3, 0.16, 0.65 + R() * 0.3, { ...o, color: R() < 0.5 ? 0x7fa848 : 0x6f9a3c }, R() * 3);
    if (R() < 0.35) m.pon(ESF, u, alto - 0.12, v, 0.07, 0.12, 0.07, { ...o, color: 0x9fb85a });   // un racimo verde (es julio)
  }
}
export function estercolero(m: Marco, o: Pieza, R: Azar) {
  for (let k = 0; k < 3; k++) m.pon(ICO0, (R() - 0.5) * 0.8, 0.05, (R() - 0.5) * 0.6, 0.8 + R() * 0.3, 0.32 + R() * 0.12, 0.65, { ...o, color: k ? BARRO : 0x7a5c40 }, R() * 3);
  for (let k = 0; k < 4; k++) m.pon(BOXN, (R() - 0.5) * 1.2, 0.3 + R() * 0.1, (R() - 0.5) * 0.8, 0.4, 0.012, 0.03, { ...o, color: PAJA }, R() * 3);
}

// ---------- los aperos ----------
// el arado de bueyes, en el suelo junto a la pared: el timón, la cama, la reja de hierro y la esteva
export function arado(m: Marco, o: Pieza) {
  const p = madera(o, 0x8a6446);
  m.viga([-1.3, 0.12, 0.35], [1.1, 0.42, 0.35], 0.08, 0.08, p);             // el timón
  m.viga([1.0, 0.35, 0.35], [1.45, 0.08, 0.35], 0.1, 0.12, p);              // la cama
  m.viga([1.45, 0.08, 0.35], [1.85, 0.05, 0.35], 0.07, 0.05, { ...o, color: 0x585c66 });   // la reja
  m.viga([1.35, 0.15, 0.35], [1.6, 1.0, 0.25], 0.05, 0.05, p);             // la esteva
}
// el trillo apoyado en la pared: el tablero con sus piedras (lo que trilla) y dos travesaños
export function trillo(m: Marco, o: Pieza, R: Azar) {
  const p = madera(o, 0xa07a55), lado = new V3(m.l.x, 0, m.l.z);
  const a = m.P(0, 0.02, 0.5), c = m.P(0, 1.5, 0.08);
  S.add(BOXN, new THREE.Matrix4().makeBasis(lado, c.clone().sub(a).normalize(), lado.clone().cross(c.clone().sub(a).normalize())).scale(new V3(0.95, a.distanceTo(c), 0.06)).setPosition(a.clone().add(c).multiplyScalar(0.5)), p);
  for (let k = 0; k < 10; k++) {                                               // las piedras, en la cara de afuera
    const t = 0.15 + 0.7 * R(), u = (R() - 0.5) * 0.8, q = a.clone().lerp(c, t).addScaledVector(lado, u).addScaledVector(m.f, 0.04);
    S.add(BOXN, Mx(q.x, q.y, q.z, 0.05, 0.04, 0.03, m.ang), { ...o, color: 0xe8e2d4 });
  }
}
// una tendedera: dos palos, la cuerda y la ropa (camisas, sábanas, un paño de color)
export function tendedero(m: Marco, o: Pieza, largo: number, R: Azar) {
  const p = madera(o, 0x7a5a3c);
  for (const u of [-largo / 2, largo / 2]) m.viga([u, 0, 0], [u, 1.95, 0], 0.07, 0.07, p, 'u');
  m.viga([-largo / 2, 1.85, 0], [largo / 2, 1.85, 0], 0.015, 0.015, { ...o, color: 0xc9b07a });
  const ROPA = [0xf4efe4, 0xf4efe4, 0xe8dcc0, 0xb33a3a, 0x3a5a9a, 0xd9a05b];
  for (let u = -largo / 2 + 0.25; u < largo / 2 - 0.4;) {
    const w = 0.45 + R() * 0.7, h = 0.45 + R() * 0.5;
    if (u + w > largo / 2 - 0.15) break;
    m.caja(u, u + w, 1.85 - h, 1.86, -0.006, 0.006, { ...o, color: ROPA[Math.floor(R() * ROPA.length)] });
    u += w + 0.08 + R() * 0.3;
  }
}
// colmenas de corcho en fila sobre un poyo, cada una con su losa encima
export function colmenas(m: Marco, o: Pieza, n: number) {
  m.caja(-n * 0.3, n * 0.3, 0, 0.3, -0.25, 0.25, { ...o, color: PIEDRA_C, kind: Kind.Silleria });
  for (let k = 0; k < n; k++) {
    const u = -n * 0.3 + 0.3 + k * 0.6;
    m.pon(new THREE.CylinderGeometry(0.21, 0.23, 0.7, 9), u, 0.65, 0, 1, 1, 1, { ...o, color: 0x6e5238, jitter: 0.05 });
    m.caja(u - 0.27, u + 0.27, 1.0, 1.05, -0.25, 0.25, { ...o, color: 0xc4b9a4 });
    m.caja(u - 0.05, u + 0.05, 0.35, 0.42, 0.2, 0.235, { ...o, color: 0x2a2420 });
  }
}
// cubas de vino acostadas sobre calzos, con sus aros
export function cubas(m: Marco, o: Pieza, n: number) {
  for (let k = 0; k < n; k++) {
    const u = (k - (n - 1) / 2) * 1.05;
    m.ponQ(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 12), u, 0.5, 0, DE_FRENTE, new V3(1, 1, 1), madera(o, 0x8a6040));
    for (const v of [-0.32, 0.32]) m.ponQ(new THREE.CylinderGeometry(0.44, 0.44, 0.05, 12), u, 0.5, v, DE_FRENTE, new V3(1, 1, 1), { ...o, color: 0x4a4038 });
    for (const v of [-0.3, 0.3]) m.caja(u - 0.4, u + 0.4, 0, 0.12, v - 0.06, v + 0.06, madera(o, WOOD2));
  }
}
// adobes secándose en el suelo, en filas, con la gradilla (el molde) al lado
export function adobera(m: Marco, o: Pieza, filas: number, cols: number) {
  for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) m.caja(j * 0.5, j * 0.5 + 0.4, 0, 0.1, i * 0.35, i * 0.35 + 0.25, { ...o, color: 0xc9a77c, jitter: 0.04 });
  const g = madera(o, 0x8a6446), u0 = cols * 0.5 + 0.2;
  m.caja(u0, u0 + 0.5, 0, 0.12, 0, 0.04, g); m.caja(u0, u0 + 0.5, 0, 0.12, 0.26, 0.3, g);
  m.caja(u0, u0 + 0.04, 0, 0.12, 0, 0.3, g); m.caja(u0 + 0.46, u0 + 0.5, 0, 0.12, 0, 0.3, g);
  m.pon(ICO0, u0 + 1.1, 0, 0.2, 0.55, 0.25, 0.5, { ...o, color: 0x9a7a54 });               // el barro amasado
}
// la choza del viñadero: un cono de ramas y paja sobre un zócalo de piedra seca, con la entrada hacia +v
export function choza(m: Marco, o: Pieza) {
  m.pon(new THREE.CylinderGeometry(1.45, 1.55, 0.55, 9), 0, 0.275, 0, 1, 1, 1, { ...o, color: 0xc9bc9e, kind: Kind.Silleria });
  m.pon(new THREE.ConeGeometry(1.7, 2.6, 9), 0, 0.55 + 1.3 - 0.01, 0, 1, 1, 1, { ...o, color: 0xb59a68, jitter: 0.05 });
  m.caja(-0.32, 0.32, 0, 1.2, 1.3, 1.62, { ...o, color: 0x2a2420 });
  m.viga([0, 3.05, 0], [0.12, 3.5, 0.05], 0.05, 0.05, { ...o, color: 0x7a5a3c });
}
// un pilón de piedra para las bestias, con agua
export function abrevadero(m: Marco, o: Pieza, largo = 3.4) {
  m.caja(-largo / 2, largo / 2, 0, 0.62, -0.5, 0.5, { ...o, color: PIEDRA_C, kind: Kind.Silleria });
  m.caja(-largo / 2 + 0.12, largo / 2 - 0.12, 0.55, 0.6, -0.38, 0.38, { ...o, color: 0x6f9fd0 });
}
// sacos de grano apilados, cerrados (la alhóndiga, el mesón)
export function sacos(m: Marco, o: Pieza, n: number, R: Azar) {
  for (let k = 0; k < n; k++) {
    const fila = k % 2, u = (Math.floor(k / 2) - (n - 1) / 4) * 0.55;
    m.pon(SACO, u, 0, fila * 0.5, 0.24 + R() * 0.03, 0.62 + R() * 0.1, 0.24, { ...o, color: 0xcdb88e, jitter: 0.05 });
  }
}
// la bodega bajo la casa se ve desde la calle por sus zarceras (respiraderos al pie del muro)
export function zarcera(m: Marco, o: Pieza, u: number, v: number) {
  m.caja(u - 0.22, u + 0.22, 0.12, 0.34, v, v + 0.025, { ...o, color: 0x2a2420 });
  m.caja(u - 0.3, u + 0.3, 0.34, 0.42, v, v + 0.06, { ...o, color: PIEDRA_C });
}
