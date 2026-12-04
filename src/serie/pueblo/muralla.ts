// La cerca de la villa, pieza a pieza (Nico, 24-nov: «mejora el muro»). Antes era una caja larga con almenas sueltas
// encima, cilindros lisos por cubos y las puertas, cajas con un hueco pintado. Ahora:
//
// - el lienzo: de mampostería entre verdugadas de ladrillo, con el alambor (el talud del pie, afuera), el adarve arriba,
//   el antepecho y las almenas con su remate en pirámide y una saetera cada dos, y el pretil de adentro;
// - el cubo: el tambor con su alambor, las verdugadas, el cordón a la altura del adarve, las saeteras hacia afuera y su
//   corona de almenas;
// - la puerta: una torre con el paso de verdad (abovedado, de una cara a la otra), los arcos de dovelas, las dos hojas de
//   madera abiertas contra los costados del paso, el matacán sobre el arco de afuera con el escudo, y sobre el de adentro
//   la hornacina con una imagen;
// - el postigo (la puerta chica de un lienzo) y la escalera que sube al adarve desde adentro.
//
// El aparejo es el de la cerca de Torrelaguna (Nico, 4-dic: «¿realmente se veían con los listones cruzados tan
// marcados?»: no). En el torreón de la Montera, de fines del XIV, la fábrica es de «grandes mampuestos careados y
// enripiados», con las esquinas de sillería, y verdugadas de dos hiladas de ladrillo a tizón cada 70 a 125 cm, que en el
// XV suelen ir a unos 110; el ladrillo es solo de la cara, y sobre las verdugadas quedan los mechinales del andamio
// (Gil Crespo, «Fábricas mixtas de piedra y ladrillo en la fortificación medieval madrileña», Anales del Instituto de
// Estudios Madrileños LIII, 2013, pp. 27-29). Los machones que armaban cajones (el aparejo toledano, el de las iglesias y
// las casas) no van: hasta el 4-dic, cada 2,6 m, dibujaban en el muro un enrejado de listones. La mampostería la pinta
// el sombreador (Kind.Mamposteria), y el ladrillo es el gastado, no el nuevo. La forma de las puertas sigue siendo lo
// común de las cercas de la tierra de Madrid ⟨de trabajo⟩, y el alto, de trabajo.
//
// El marco de un lienzo (marco.ts) va de a a b por u; v crece hacia adentro de la villa (la cerca se da en sentido
// antihorario).
import * as THREE from 'three';
import { BOXN, Mx, Pieza } from '../../motor/geometria';
import { Kind } from '../../motor/material';
import { V3, rngOf } from '../../motor/util';
import { S } from '../../obra/escena';
import { GOLD } from '../../obra/paleta';
import { Marco } from './marco';
import { mata } from './calle';
import { HILADA, JUNTA, verdugada } from './aparejo';
import { MATITAS, hiedra, mata as mataDeMonte, matita } from '../arboles';
import { camino, mancha } from './caminos';

type P2 = [number, number];
type Azar = () => number;
export const ALTO = 6.2, GRUESO = 1.8;
const MAMPOSTERIA = 0xd0c4a6, LADRILLO = 0xb27c5c, PIEDRA = 0xcdbb97, CLARA = 0xddd0b0, OSCURO = 0x2e2824, MADERA = 0x6e4630;
const CANTO = new THREE.DodecahedronGeometry(1, 0);
const PIRAMIDE = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0).toNonIndexed();
const VERDUGADAS = [1.5, 2.6, 3.7, 4.8];                   // y la de arriba, al pie del adarve (cada unos 110 cm)
const HILADAS = 2, SALE = 0.03;                              // dos hiladas, que salen 3 cm (de más, rayaban el muro)

export function marcoDe(a: P2, b: P2) { return new Marco(a[0], a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0])); }

// una almena: el merlón, su remate en pirámide y, si va, la saetera hacia afuera (v0: la cara de afuera)
// (de metro y medio de ancho y algo más de uno de alto, con un vano de 90 cm: antes eran de 1,1 por 1,0 y se veían
// dientes chicos)
function almena(m: Marco, u: number, y: number, v0: number, hondo: number, o: Pieza, saetera: boolean) {
  m.caja(u - 0.72, u + 0.72, y, y + 1.15, v0, v0 + hondo, o);
  m.pon(PIRAMIDE, u, y + 1.15, v0 + hondo / 2, 1.44, 0.5, hondo, o);
  if (saetera) m.caja(u - 0.05, u + 0.05, y + 0.2, y + 0.95, v0 - 0.02, v0 + 0.01, { ...o, color: OSCURO, kind: Kind.Liso });
}
const ALMENAS = 2.35;                                        // de una almena a la otra

// ---------- el lienzo ----------
export function lienzo(a: P2, b: P2, o: Pieza, R: Azar) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.5) return;
  const R2 = rngOf(Math.round(a[0] * 131 + a[1] * 71 + b[0] * 17));   // (lo nuevo, con su azar: el de la villa sigue igual)
  const m = marcoDe(a, b), G = GRUESO, piedra: Pieza = { ...o, color: MAMPOSTERIA, kind: Kind.Mamposteria, jitter: 0.03 }, ladrillo: Pieza = { ...o, color: LADRILLO };
  m.caja(0, L, 0, ALTO, -G / 2, G / 2, piedra);
  // el alambor: el talud del pie, afuera, de 1,5 m de alto y 70 cm de vuelo
  S.quad(m.P(0, 0, -G / 2 - 0.7), m.P(0, 1.5, -G / 2 + 0.01), m.P(L, 1.5, -G / 2 + 0.01), m.P(L, 0, -G / 2 - 0.7), piedra);
  // el aparejo, en las dos caras: las verdugadas, de dos hiladas con su junta metida (aparejo.ts)
  for (const lado of [-1, 1] as const) for (const y of [...VERDUGADAS, ALTO - 0.26]) verdugada(m, 0, L, y, lado * G / 2, lado, ladrillo, HILADAS, SALE);
  // los mechinales del andamio, afuera: un hueco sobre la verdugada, cada dos metros y algo, en una o dos de ellas
  for (const y of VERDUGADAS.slice(1)) {
    if (R2() < 0.55) continue;
    for (let u = 0.8 + R2() * 2; u < L - 0.5; u += 2 + R2() * 0.8)
      S.quad(m.P(u - 0.07, y + 0.165, -G / 2 - 0.004), m.P(u + 0.07, y + 0.165, -G / 2 - 0.004), m.P(u + 0.07, y + 0.29, -G / 2 - 0.004), m.P(u - 0.07, y + 0.29, -G / 2 - 0.004), { ...o, color: 0x4a3e34, kind: Kind.Liso });
  }
  // arriba: el antepecho y las almenas hacia afuera, y el pretil hacia adentro
  m.caja(0, L, ALTO, ALTO + 0.9, -G / 2, -G / 2 + 0.55, piedra);
  let k = 0;
  for (let u = 1.1; u < L - 0.8; u += ALMENAS, k++) almena(m, u, ALTO + 0.9, -G / 2, 0.55, piedra, k % 2 === 0);
  m.caja(0, L, ALTO, ALTO + 0.45, G / 2 - 0.35, G / 2, piedra);
  // la hierba seca al pie, de los dos lados
  for (let u = 1 + R() * 3; u < L - 1; u += 3 + R() * 4) {
    const p = m.P(u, 0, R() < 0.5 ? -G / 2 - 0.95 : G / 2 + 0.25);
    mata(p.x, p.z, R, { t0: (o.t0 ?? 0) + 5 });
  }
  verdor(m, L, o, R2);
}

// ---------- el pie de la cerca, por fuera ----------
// (Nico, 4-dic: «¿se vería realmente así el borde entre el piso y la muralla?»: no. El pasto llegaba parejo y verde hasta
// el alambor, y lo cortaba en una raya recta.) Al pie de un muro así no crece el pasto: cae el agua del muro y salpica,
// se junta lo que se desmorona, pasan la gente y el ganado por la ronda. Una franja de tierra de ancho desparejo, de 2 a
// 4 m, con el borde torcido y su orilla de hierba pisada (los caminos, caminos.ts), más oscura y húmeda pegada a la piedra,
// que da la vuelta a cada cubo; las piedras caídas y las matas las pone cada lienzo (verdor).
export function pieDeLaCerca(cerca: P2[], cubos: [number, number, number][]) {
  const N = cerca.length, G = GRUESO, pie = G / 2 + 0.7;          // el pie del alambor, desde el eje del muro
  const fuera = (i: number): P2 => { const a = cerca[i], b = cerca[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; };
  for (let i = 0; i < N; i++) {
    const a = cerca[i], b = cerca[(i + 1) % N], n = fuera(i), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const P = (s: number, d: number): P2 => [a[0] + (b[0] - a[0]) * s / L + n[0] * d, a[1] + (b[1] - a[1]) * s / L + n[1] * d];
    // de a tramos de 8 m (que se pisan un poco), cada uno de su ancho
    for (let s = 0; s < L; s += 8) {
      const s1 = Math.min(L, s + 9), x = a[0] + s * 0.37 + a[1] * 0.11;
      const ancho = 2.6 + 2.6 * (0.5 + 0.3 * Math.sin(x * 0.13) + 0.2 * Math.sin(x * 0.41 + 1.7));
      camino([P(s, pie - 0.4 + ancho / 2), P(s1, pie - 0.4 + ancho / 2)], ancho);
      camino([P(s, pie + 0.15), P(s1, pie + 0.15)], 1.1, 'mojado');
    }
  }
  for (const [x, z, r] of cubos) { mancha(x, z, r + 0.75 + 2.2, 'senda'); mancha(x, z, r + 0.75 + 0.5, 'mojado'); }
}

// ---------- lo verde de la cerca ----------
// (Nico, 4-dic: «¿habría vegetación a su alrededor? ¿enredaderas?») Lo que crece en una cerca de cincuenta años a la
// que nadie le quita las plantas: la hiedra en manchas, más en los tramos de sombra (los que miran al norte); al pie, por
// fuera, zarzas, jaras y hierba alta; y en las juntas, de la mitad para arriba, el jaramago amarillo, la valeriana roja,
// alguna alcaparra y alguna higuera chica. Todo de trabajo ⟨sin fuente para Torrelaguna⟩, y con su propio azar.
function verdor(m: Marco, L: number, o: Pieza, R: Azar) {
  const G = GRUESO, ov: Pieza = { ...o, t0: (o.t0 ?? 0) + 8 }, fuera = m.f.clone().negate(), norte = Math.max(0, -fuera.z);
  // la cara de afuera en (u, y): sobre el alambor hasta 1,5 m, y después el muro
  const cara = (u: number, y: number) => m.P(u, y, -G / 2 - SALE - (y < 1.5 ? 0.7 * (1 - y / 1.5) : 0));
  for (let u = 2 + R() * 8; u < L - 2.5; u += 6 + R() * 12) {
    if (R() > 0.18 + 0.5 * norte) continue;
    const ancho = 2 + R() * 3, alto = Math.min(ALTO + 0.4, 2.5 + R() * 4), sem = Math.round(u * 13 + m.x * 7 + m.z * 3);
    hiedra(S, (du, y) => cara(Math.min(L - 0.4, Math.max(0.4, u + du)), y), fuera, ancho, alto, sem, ov);
  }
  for (let u = 1 + R() * 2; u < L - 1; u += 1.2 + R() * 1.8) {
    const r = R(), claro = Math.sin(u * 0.21 + m.x * 0.05) + Math.sin(u * 0.53 + m.z * 0.07);   // a trechos, nada
    if (r < 0.25 || claro < -0.6) continue;
    const p = m.P(u, 0, -G / 2 - 0.9 - R() * 1.4);
    mataDeMonte(S, p.x, p.z, -0.05, 0.5 + R() * 0.9, Math.round(p.x * 17 + p.z * 5), ov);
  }
  for (let u = 3 + R() * 8; u < L - 2; u += 5 + R() * 10) {
    const t = R(), y = 2.2 + R() * (ALTO - 2.4), r = t < 0.8 ? 0.28 + R() * 0.17 : 0.5 + R() * 0.25;
    const color = t < 0.4 ? MATITAS.jaramago : t < 0.68 ? MATITAS.valeriana : t < 0.8 ? MATITAS.alcaparra : MATITAS.higuera;
    matita(S, cara(u, y).addScaledVector(fuera, r * 0.5), color, r, Math.round(u * 29 + m.x * 3 + y * 11), ov);
  }
  // las piedras caídas al pie, de lo que se desmorona
  for (let u = 1 + R() * 4; u < L - 1; u += 2.5 + R() * 4) {
    if (R() < 0.45) continue;
    const p = m.P(u, 0.04, -G / 2 - 0.75 - R() * 1.4), t = 0.1 + R() * 0.2;
    S.add(CANTO, Mx(p.x, p.y, p.z, t * (1 + R() * 0.6), t * 0.6, t, R() * 3), { ...ov, color: 0xc9bea4, jitter: 0.08 });
  }
  // y en lo alto, entre las almenas, el jaramago
  for (let u = 2 + R() * 6; u < L - 1; u += 4 + R() * 8) matita(S, m.P(u, ALTO + 1.0, -G / 2 + 0.3), MATITAS.jaramago, 0.2 + R() * 0.1, Math.round(u * 31 + m.z * 5), ov);
}

// ---------- el cubo ----------
// afuera: hacia dónde mira (para las saeteras), en radianes de x hacia z
export function cubo(x: number, z: number, r: number, afuera: number, o: Pieza) {
  const piedra: Pieza = { ...o, color: MAMPOSTERIA, kind: Kind.Mamposteria, jitter: 0.03 }, H = ALTO + 1.8;
  const cil = (r0: number, r1: number, y0: number, y1: number, p: Pieza) => S.add(new THREE.CylinderGeometry(r0, r1, y1 - y0, 16), Mx(x, (y0 + y1) / 2, z), p);
  cil(r, r + 0.75, 0, 1.5, piedra);                              // el alambor
  cil(r, r, 0, H, piedra);                                       // el tambor
  for (const y of [...VERDUGADAS, ALTO - 0.26]) for (let k = 0; k < HILADAS; k++) {    // las verdugadas: dos hiladas con su junta
    const y0 = y + k * (HILADA + JUNTA), rr = r + SALE - (k % 2) * 0.01;
    cil(rr, rr, y0, y0 + HILADA, { ...o, color: LADRILLO });
  }
  cil(r + 0.14, r + 0.14, ALTO + 0.02, ALTO + 0.2, { ...o, color: CLARA });   // el cordón
  // las saeteras, hacia afuera
  for (const da of [-0.7, 0, 0.7]) {
    const a = afuera + da, p = new V3(x + (r + 0.005) * Math.cos(a), 3.9, z + (r + 0.005) * Math.sin(a));
    S.add(BOXN, Mx(p.x, p.y, p.z, 0.1, 1.0, 0.05, -a + Math.PI / 2), { ...o, color: OSCURO });
    const q = new V3(x + (r + 0.04) * Math.cos(a), 3.32, z + (r + 0.04) * Math.sin(a));
    S.add(BOXN, Mx(q.x, q.y, q.z, 0.5, 0.12, 0.12, -a + Math.PI / 2), { ...o, color: CLARA });
  }
  // la corona: el antepecho en dieciséis tramos y ocho almenas
  for (let k = 0; k < 16; k++) {
    const a = (k + 0.5) / 16 * Math.PI * 2, rr = r - 0.27, c = new V3(x + rr * Math.cos(a), H + 0.45, z + rr * Math.sin(a));
    S.add(BOXN, Mx(c.x, c.y, c.z, 2 * Math.PI * r / 16 * 1.04, 0.9, 0.54, -a + Math.PI / 2), piedra);
    if (k % 2 === 0) {
      const mm = new Marco(x + rr * Math.cos(a), z + rr * Math.sin(a), -a - Math.PI / 2);   // (v hacia el centro del cubo)
      almena(mm, 0, H + 0.9, -0.27, 0.54, piedra, Math.abs(Math.atan2(Math.sin(a - afuera), Math.cos(a - afuera))) < 1.3);
    }
  }
}

// ---------- la puerta ----------
// La torre sobre el camino, de `ancho` a lo largo de la cerca y `hondo` de través, con el paso abovedado de una cara a la
// otra (3,6 m de luz, 3,6 de alto hasta el arranque del arco). m: el marco del lienzo, con el origen en el medio de la
// puerta (v hacia adentro).
export function puerta(m: Marco, o: Pieza, imagen = true) {
  const W = 9.0, D = 6.6, H = ALTO + 4.0, luz = 1.8, Y0 = 3.6, YA = Y0 + luz, piedra: Pieza = { ...o, color: MAMPOSTERIA, kind: Kind.Mamposteria, jitter: 0.03 };
  const ladrillo: Pieza = { ...o, color: LADRILLO }, clara: Pieza = { ...o, color: CLARA, kind: Kind.Sillar };
  // los dos machos a los lados del paso y el cuerpo de encima
  for (const s of [-1, 1]) m.caja(s < 0 ? -W / 2 : luz, s < 0 ? -luz : W / 2, 0, H, -D / 2, D / 2, piedra);
  m.caja(-luz - 0.01, luz + 0.01, YA, H, -D / 2, D / 2, piedra);
  // la bóveda del paso (medio cañón, vista desde abajo) y las enjutas de cada cara
  m.ponQ(new THREE.CylinderGeometry(luz, luz, D, 16, 1, true, Math.PI / 2, Math.PI), 0, Y0, 0, new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), new V3(1, 1, 1), { ...o, color: 0xbfae8c });
  for (const v of [-D / 2, D / 2]) {
    const arco = (t: number) => m.P(luz * Math.cos(t), Y0 + luz * Math.sin(t), v);
    for (const [esq, t0, t1] of [[m.P(-luz, YA, v), Math.PI / 2, Math.PI], [m.P(luz, YA, v), 0, Math.PI / 2]] as const)
      for (let k = 0; k < 6; k++) S.tri(esq, arco(t0 + (t1 - t0) * k / 6), arco(t0 + (t1 - t0) * (k + 1) / 6), piedra);
    // las dovelas, en piedra más clara, y las jambas
    const sale = v < 0 ? -0.04 : 0.04;
    for (let k = 0; k < 11; k++) {
      const t = Math.PI - (k + 0.5) * Math.PI / 11, giro = new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), t - Math.PI / 2);
      m.ponQ(BOXN, (luz + 0.32) * Math.cos(t), Y0 + (luz + 0.32) * Math.sin(t), v + sale / 2, giro, new V3(0.56, 0.64, Math.abs(sale) + 0.02), clara);
    }
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) m.caja(s < 0 ? -luz - 0.5 : luz, s < 0 ? -luz : luz + 0.5, k * 0.9, k * 0.9 + 0.88, Math.min(v, v + sale), Math.max(v, v + sale), clara);
    // las verdugadas de las caras, a los lados del arco
    for (const y of VERDUGADAS) for (const s of [-1, 1]) if (y < Y0 - 0.1) verdugada(m, s < 0 ? -W / 2 : luz + 0.5, s < 0 ? -luz - 0.5 : W / 2, y, v, sale < 0 ? -1 : 1, ladrillo, HILADAS, SALE);
  }
  // el suelo del paso: el camino, gastado
  m.caja(-luz, luz, 0, 0.05, -D / 2, D / 2, { ...o, color: 0xcbb48a });
  // las hojas, abiertas contra los costados, con sus herrajes
  const entre = (a: number, b: number): [number, number] => [Math.min(a, b), Math.max(a, b)];
  for (const s of [-1, 1]) {
    m.caja(...entre(s * (luz - 0.12), s * (luz - 0.02)), 0.05, Y0 + 0.4, -D / 2 + 0.6, -D / 2 + 0.6 + luz, { ...o, color: MADERA, kind: Kind.Madera });
    for (const y of [0.7, 2.2, 3.5]) m.caja(...entre(s * (luz - 0.14), s * (luz - 0.1)), y, y + 0.08, -D / 2 + 0.65, -D / 2 + 0.55 + luz, { ...o, color: 0x3a3430 });
  }
  // arriba: el antepecho y las almenas en los cuatro lados
  const corona = (u0: number, u1: number, v: number, hacia: -1 | 1, eje: 'u' | 'v') => {
    let k = 0;
    if (eje === 'u') { m.caja(u0, u1, H, H + 0.9, hacia < 0 ? v : v - 0.55, hacia < 0 ? v + 0.55 : v, piedra); for (let u = u0 + 0.85; u < u1 - 0.6; u += ALMENAS, k++) almena(m, u, H + 0.9, hacia < 0 ? v : v - 0.55, 0.55, piedra, hacia < 0 && k % 2 === 0); }
    else { const mm = m.hijo(v, 0, hacia < 0 ? Math.PI / 2 : -Math.PI / 2); mm.caja(u0, u1, H, H + 0.9, 0, 0.55, piedra); for (let u = u0 + 0.85; u < u1 - 0.6; u += ALMENAS) almena(mm, u, H + 0.9, 0, 0.55, piedra, false); }
  };
  corona(-W / 2, W / 2, -D / 2, -1, 'u'); corona(-W / 2, W / 2, D / 2, 1, 'u');
  corona(-D / 2 + 0.55, D / 2 - 0.55, -W / 2, -1, 'v'); corona(-D / 2 + 0.55, D / 2 - 0.55, W / 2, 1, 'v');
  for (const y of [...VERDUGADAS.slice(0, 3).map((y) => y + 4.4), H - 0.26]) for (const s of [-1, 1] as const) verdugada(m, -W / 2, W / 2, y, s * D / 2, s, ladrillo, HILADAS, SALE);
  // afuera, sobre el arco: el escudo y el matacán en sus ménsulas, con sus troneras
  const vf = -D / 2;
  m.caja(-0.45, 0.45, YA + 0.45, YA + 1.5, vf - 0.1, vf + 0.01, { ...o, color: 0xb33a2c });
  m.caja(-0.26, 0.26, YA + 0.65, YA + 1.3, vf - 0.16, vf - 0.08, { ...o, color: GOLD });
  for (const u of [-1.3, -0.45, 0.45, 1.3]) m.viga([u, H - 1.9, vf], [u, H - 1.3, vf - 0.75], 0.25, 0.3, { ...o, color: PIEDRA }, 'u');
  m.caja(-1.6, 1.6, H - 1.3, H - 0.05, vf - 0.8, vf + 0.01, piedra);
  for (const u of [-0.9, 0, 0.9]) m.caja(u - 0.05, u + 0.05, H - 1.05, H - 0.4, vf - 0.82, vf - 0.79, { ...o, color: OSCURO });
  // adentro, sobre el arco: la hornacina con su imagen (la Virgen de la puerta)
  if (imagen) {
    const vi = D / 2;
    m.caja(-0.55, 0.55, YA + 0.5, YA + 2.1, vi - 0.01, vi + 0.12, { ...o, color: CLARA });
    m.caja(-0.38, 0.38, YA + 0.62, YA + 1.85, vi + 0.11, vi + 0.13, { ...o, color: 0x3a4a6a });
    m.pon(new THREE.ConeGeometry(0.2, 0.75, 8), 0, YA + 0.68, vi + 0.05, 1, 1, 0.6, { ...o, color: 0x5a7ab0 });
    m.pon(new THREE.SphereGeometry(0.09, 8, 6), 0, YA + 1.5, vi + 0.06, 1, 1, 1, { ...o, color: 0xe8c9a0 });
    m.caja(-0.62, 0.62, YA + 2.1, YA + 2.22, vi - 0.01, vi + 0.3, { ...o, color: 0xc4603e });
  }
}

// ---------- el postigo: la puerta chica de un lienzo ----------
export function postigo(a: P2, b: P2, s: number, o: Pieza) {
  const m = marcoDe(a, b), G = GRUESO;
  for (const v of [-G / 2 - 0.02, G / 2 - 0.01]) {
    m.caja(s - 0.55, s + 0.55, 0, 2.1, v, v + 0.03, { ...o, color: OSCURO });
    m.pon(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 12), s, 2.1, v + 0.015, 1, 1, 1, { ...o, color: OSCURO });
  }
  m.caja(s - 0.5, s + 0.5, 0, 2.05, -G / 2 - 0.05, -G / 2 - 0.02, { ...o, color: MADERA, kind: Kind.Madera });
  for (let k = 0; k < 7; k++) { const t = Math.PI - (k + 0.5) * Math.PI / 7; m.caja(s + 0.78 * Math.cos(t) - 0.14, s + 0.78 * Math.cos(t) + 0.14, 2.1 + 0.78 * Math.sin(t) - 0.14, 2.1 + 0.78 * Math.sin(t) + 0.14, -G / 2 - 0.06, -G / 2 + 0.01, { ...o, color: CLARA }); }
}

// ---------- la escalera al adarve ----------
// arrimada a la cara de adentro de un lienzo, de u0 hacia u1 (sube hacia u1), de 1,1 m de ancho
export function escalera(a: P2, b: P2, u0: number, u1: number, o: Pieza) {
  const m = marcoDe(a, b), G = GRUESO, n = Math.round(ALTO / 0.2), paso = (u1 - u0) / n, piedra: Pieza = { ...o, color: PIEDRA, kind: Kind.Silleria };
  for (let k = 0; k < n; k++) {
    const ua = u0 + paso * k, ub = ua + paso;
    m.caja(Math.min(ua, ub), Math.max(ua, ub), 0, (k + 1) * ALTO / n, G / 2, G / 2 + 1.1, piedra);
  }
  // el pretil del lado de afuera de la escalera
  m.viga([u0, 0.7, G / 2 + 1.0], [u1, ALTO + 0.7, G / 2 + 1.0], 0.16, 0.25, piedra);
}
