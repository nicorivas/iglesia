// El muro, de cerca: cómo se levanta un muro de sillería, pieza por pieza. Un trozo de muro de 6 m con su esquina y una
// vuelta de 4 m, de 1,2 m de grueso: un muro de tres hojas, dos caras de sillería de 40 cm y, entre ellas, el relleno de
// piedra y cal, hecho hilada a hilada; sobre un cimiento de mampostería en zanja, rematado con dos hiladas de piedras
// planas que salen (los relejes); con un zócalo de dos pies; y el andamio metido en el muro por los mechinales. Los dos
// extremos quedan dentados (adarajas), como se dejaba un muro que otro seguiría, y ahí se ve su sección.
//
// Las medidas y el orden salen de serie/investigacion/el-muro.md («Para el modelo»): cada paso dice su fuente, y lo que
// no la tiene va ⟨por verificar⟩. Lo que es criterio (cuánto mide una hilada dentro del rango, el orden fino) se dice.
import * as THREE from 'three';
import { Builder, Pieza, beam, box } from '../motor/geometria';
import { Kind, Mode } from '../motor/material';
import { V3, rngOf } from '../motor/util';
import { EARTH, GRASS, MORTAR, ROPE, WOOD, WOOD2 } from '../obra/paleta';
import type { Objeto, Paso } from './tipos';

// ---------- medidas (el-muro.md, «Los números») ----------
const T = 1.2, HOJA = 0.4;                         // el grueso (1,04-1,50 m en Córdoba) y cada cara (40 cm)
const H = 0.35, N = 12;                            // la hilada (26-43 cm; 35 es criterio) y cuántas sobre el zócalo
const ZOCALO = 0.55, SALE_ZOC = 0.02;              // el zócalo: una hilada de dos pies, que sale una pulgada por dentro
const PROF = 1.8;                                  // la zanja (1,5-2 m en parroquias)
const RELEJE = 0.25;                               // el cimiento sale 25 cm a cada lado (20-30)
const C = 0.05;                                    // todo mide múltiplos de 5 cm: así el relleno calza justo entre las caras
// el muro A corre de x = -3 a 3 (cara de afuera en z = +0,6); la vuelta B, de z = 0,6 a -3,4 (cara de afuera en x = 3)
const XA0 = -3, XA1 = 3, ZB1 = -3.4, XB0 = XA1 - T;
const DIENTE = 0.4;                                // las adarajas: en las hiladas impares el muro empieza 40 cm más adentro
const MECHINALES = [-2.2, -0.4, 1.4], HUECO = 0.15;   // cada 1,8 m, de 15 × 15 cm, en las hiladas 4 y 8 (Francia)
const Y_CIM = 0.1;                                 // el cimiento termina 10 cm sobre el suelo; ahí arranca el zócalo
const Y0 = Y_CIM + 0.02 + ZOCALO;                  // sobre el zócalo (y la capa fina de mortero), la primera hilada
const yHilada = (i: number) => Y0 + i * H;

// ---------- el reloj, en horas de trabajo: una jornada son 10 ----------
// (en horas y no en jornadas para que cada sillar baje rápido comparado con su hilada: se ven de a pocos en el aire)
const J = 10;
const D = {
  replanteo: [0, 1 * J], zanja: [1 * J, 5 * J], cimiento: [5 * J, 9 * J], relejes: [8 * J, 9 * J], zocalo: [9.2 * J, 10.6 * J],
  hiladas: [10.6 * J, (10.6 + N * 1.2) * J], desmonte: [(11 + N * 1.2) * J, (13 + N * 1.2) * J],
} as const;
const hilada = (i: number) => [D.hiladas[0] + i * 1.2 * J, D.hiladas[0] + (i + 1) * 1.2 * J];
const DURACION = D.desmonte[1] + 0.6 * J;

// ---------- colores ----------
const PIEDRA = 0xe3c690, CAL = MORTAR, RIPIO = 0xb9a383, MAMPOSTERIA = 0xa8957a, LOSA = 0xbfae90, ESTACA = 0x8a6a48, ALMAGRE = 0x9a4a32;
const CORTE = 2.3;                                 // la planta corta el muro a 2,3 m; el suelo, solo la sección
const R = rngOf(4471);
const tono = (hex: number, j: number) => { const c = new THREE.Color(hex); c.offsetHSL((R() - 0.5) * j * 0.15, 0, (R() - 0.5) * j); return c; };
const q = (x: number) => Math.round(x / C) * C;

const PASOS: Paso[] = [
  { nombre: 'El replanteo', desde: D.replanteo[0], hasta: D.replanteo[1],
    texto: 'El maestro clava estacas y tiende cordeles: así se marcan en el suelo las zanjas, «a cordel y nivel y plomada».',
    fuente: 'contrato de Torrelaguna, 1588 (Alonso 2017); Sevilla, 1546 (Alonso 2012)' },
  { nombre: 'La zanja', desde: D.zanja[0], hasta: D.zanja[1],
    texto: 'Se cava hasta lo firme, un poco más ancha que el cimiento. En las parroquias de Córdoba, de 1,5 a 2 m. Aquí, 1,8 m.',
    fuente: 'Torrelaguna, 1588 (Alonso 2017); Córdoba (García Ortega 2009)' },
  { nombre: 'El cimiento', desde: D.cimiento[0], hasta: D.cimiento[1],
    texto: 'La zanja se llena por capas horizontales de piedra sin labrar y mortero de cal, con piedras chicas y cantos en los huecos. Arriba, dos hiladas de piedras planas que salen a cada lado del muro, los relejes, y una capa fina de mortero a nivel, donde se marca la cara de adentro del muro.',
    fuente: 'Córdoba (García Ortega 2009); Sevilla (Pinto 2006); Torrelaguna, 1588 (Alonso 2017)' },
  { nombre: 'El zócalo', desde: D.zocalo[0], hasta: D.zocalo[1],
    texto: 'La primera hilada es más alta: dos pies, unos 56 cm, y sale una pulgada por dentro.',
    fuente: 'contrato de Torrelaguna, 1588, para una capilla (Alonso 2017)' },
  { nombre: 'Las hiladas', desde: D.hiladas[0], hasta: D.hiladas[1],
    texto: 'Un muro de tres hojas: dos caras de sillería y, en medio, piedra sin labrar y mortero. Cada hilada tiene un solo alto. Se asientan los sillares de las dos caras sobre una cama de cal y arena, nivelados con lajas en la junta y comprobados con nivel, plomada y cordel, con las juntas corridas respecto de la hilada de abajo; después se llena el centro hasta la altura de la hilada. Los sillares, de 40 a 70 cm de largo, no se repiten: la traba castellana es de un solo tipo de pieza.',
    fuente: 'Córdoba (García Ortega 2009); Sevilla (Pinto 2006); Toledo (Yuste 2022). El alto de 35 cm es criterio, dentro de 26-43 cm' },
  { nombre: 'Los tizones', desde: hilada(0)[0], hasta: hilada(1)[1], detalle: true,
    texto: 'Cada dos o tres sillares va uno puesto de punta, que entra 40 cm y traba la cara con el relleno. Ninguna piedra cruza el muro de cara a cara: para un muro de 1,2 m harían falta piezas enormes.',
    fuente: 'Córdoba (García Ortega 2009). Cada cuánto, en Castilla: ⟨por verificar⟩' },
  { nombre: 'La esquina', desde: hilada(2)[0], hasta: hilada(3)[1], detalle: true,
    texto: 'Primero se ponen las esquinas. Una hilada lleva la piedra larga en un muro y la siguiente en el otro: así los dos muros quedan trabados.',
    fuente: '⟨por verificar⟩: es lo normal en sillería, pero no está dicho en una fuente castellana' },
  { nombre: 'El andamio', desde: hilada(3)[0], hasta: hilada(8)[1], detalle: true,
    texto: 'Cada cuatro hiladas, un nivel de andamio: se dejan huecos en la cara del muro, los mechinales, se meten los maderos, se atan con soga de esparto y se clavan las tablas. Lo arman los carpinteros, con ayuda de pedreros y peones.',
    fuente: 'materiales y oficios, Toledo (Yuste 2022); medidas, Francia (Baud y otros 1996). En Castilla: ⟨por verificar⟩' },
  { nombre: 'El desmonte', desde: D.desmonte[0], hasta: D.desmonte[1],
    texto: 'Terminado el muro, el andamio se desarma de arriba abajo. Los maderos que no salen se cortan dentro del hueco, y los mechinales quedan abiertos o se tapan.',
    fuente: 'Francia (Baud y otros 1996). En Castilla: ⟨por verificar⟩' },
];

// ---------- la planta de cada hilada, en una cuadrícula de 5 cm ----------
const NX = Math.round((XA1 - XA0) / C), NZ = Math.round((0.6 - ZB1) / C);
const ix = (x: number) => Math.round((x - XA0) / C), iz = (z: number) => Math.round((z - ZB1) / C);
const par = (i: number) => (i + 100) % 2 === 0;   // el zócalo es la hilada -1
function dentro(i: number, cx: number, cz: number) {
  const xa0 = XA0 + (par(i) ? 0 : DIENTE), zb1 = ZB1 + (par(i) ? 0 : DIENTE);
  return (cx > xa0 && cz > -T / 2 && cz < T / 2) || (cx > XB0 && cx < XA1 && cz > zb1 && cz < 0.6);
}

interface Rect { x0: number; x1: number; z0: number; z1: number }
// a lo largo de la cara de un muro: hacia dónde corre, dónde está y hacia dónde entra el sillar
interface Cara { eje: 'x' | 'z'; fijo: number; adentro: number; s0: number; s1: number }
// cuándo se asienta cada pieza: primero la esquina, y de ahí hacia los dos extremos (0 en la esquina, 1 en las puntas)
const fA = (x: number) => (XA1 - x) / (XA1 - XA0), fB = (z: number) => (0.6 - z) / (0.6 - ZB1);

// una hilada: i = -1 es el zócalo
function hiladaDe(b: Builder, i: number) {
  const zoc = i < 0;
  const [c0, c1] = zoc ? D.zocalo : hilada(i), dur = c1 - c0, y0 = zoc ? Y_CIM + 0.02 : yHilada(i), y1 = zoc ? Y0 : y0 + H;
  const p = par(i), xa0 = XA0 + (p ? 0 : DIENTE), zb1 = ZB1 + (p ? 0 : DIENTE);
  const ocupado = new Uint8Array(NX * NZ);        // 1 piedra, 2 hueco (mechinal)
  const marcar = (r: Rect, v: number) => { for (let a = ix(r.x0); a < ix(r.x1); a++) for (let c = iz(r.z0); c < iz(r.z1); c++) if (a >= 0 && a < NX && c >= 0 && c < NZ) ocupado[c * NX + a] = v; };
  const sillar = (r: Rect, f: number, ya = y0, yb = y1, fuera: Partial<Rect> = {}) => {
    marcar(r, 1);
    const s = { ...r, ...fuera };
    box(b, s.x0, ya, s.z0, s.x1, yb, s.z1, { _c: tono(PIEDRA, 0.07), kind: Kind.Sillar, mode: Mode.Cuelga, t0: c0 + dur * 0.55 * f, cut: CORTE });
  };
  // los mechinales: un hueco de 15 cm al pie de la hilada, y encima un trozo de sillar que hace de dintel
  const huecos: [number, number][] = i === 3 || i === 7 ? MECHINALES.map((x) => [x, x + HUECO]) : [];
  // Las caras: tramos llenos de sillares de 40 a 70 cm; cada dos o tres, un tizón (de punta, más corto de cara y que
  // entra los 40 cm de la hoja); los demás, de 25 cm de fondo. En la esquina, la piedra larga (70 × 40) va en un muro
  // en las hiladas pares y en el otro en las impares; en el rincón de adentro, igual.
  const caras: Cara[] = [
    { eje: 'x', fijo: T / 2, adentro: -1, s0: xa0, s1: p ? XA1 - 0.7 : XA1 - HOJA },                 // A, afuera
    { eje: 'x', fijo: -T / 2, adentro: 1, s0: xa0, s1: p ? XB0 + HOJA : XB0 },                       // A, adentro
    { eje: 'z', fijo: XA1, adentro: -1, s0: zb1, s1: p ? 0.6 - HOJA : 0.6 - 0.7 },                   // B, afuera
    { eje: 'z', fijo: XB0, adentro: 1, s0: zb1, s1: p ? -T / 2 : -T / 2 + HOJA },                    // B, adentro
  ];
  if (p) sillar({ x0: XA1 - 0.7, x1: XA1, z0: T / 2 - HOJA, z1: T / 2 }, 0);
  else sillar({ x0: XA1 - HOJA, x1: XA1, z0: T / 2 - 0.7, z1: T / 2 }, 0);
  caras.forEach((cara, k) => {
    const bloq = k === 0 ? huecos : [];
    const tramos: [number, number][] = []; let s = cara.s0;
    for (const [a, c] of bloq) { if (a > s + 1e-6) tramos.push([s, Math.min(a, cara.s1)]); s = Math.max(s, c); }
    if (cara.s1 > s + 1e-6) tramos.push([s, cara.s1]);
    let hasta = 1 + Math.floor(R() * 2);            // cuántos sillares faltan para el próximo tizón
    for (const [a, c] of tramos) {
      const piezas: [number, number, boolean][] = []; let x = a;
      while (c - x > 1e-6) {
        const tizon = hasta-- <= 0;
        let l = tizon ? 0.35 : q(0.4 + R() * 0.3);
        if (c - (x + l) < 0.3) l = c - x;
        if (tizon) hasta = 2 + Math.floor(R() * 2);
        piezas.push([x, x + l, tizon]); x += l;
      }
      for (const [u0, u1, tizon] of piezas) {
        const fondo = tizon ? HOJA : 0.25;
        const v0 = cara.adentro > 0 ? cara.fijo : cara.fijo - fondo, v1 = cara.adentro > 0 ? cara.fijo + fondo : cara.fijo;
        const r = cara.eje === 'x' ? { x0: u0, x1: u1, z0: v0, z1: v1 } : { x0: v0, x1: v1, z0: u0, z1: u1 };
        // el zócalo sale una pulgada por la cara de adentro
        const fuera: Partial<Rect> = zoc && cara.adentro > 0 ? (cara.eje === 'x' ? { z0: v0 - SALE_ZOC } : { x0: v0 - SALE_ZOC }) : {};
        sillar(r, cara.eje === 'x' ? fA((u0 + u1) / 2) : fB((u0 + u1) / 2), y0, y1, fuera);
      }
    }
  });
  for (const [a, c] of huecos) {
    marcar({ x0: a, x1: c, z0: T / 2 - 0.25, z1: T / 2 }, 2);
    sillar({ x0: a, x1: c, z0: T / 2 - 0.25, z1: T / 2 }, fA(a), y0 + HUECO, y1);
  }
  // el relleno: lo que queda libre dentro del muro, en rectángulos de no más de 80 cm (una pieza larga asomaría en la
  // sección del taller); un poco más bajo que los sillares y con ripio asomando, como queda antes de la hilada siguiente
  const abiertos = new Map<string, Rect>(), rects: Rect[] = [];
  const corte = (v: number) => Math.abs(v / 0.8 - Math.round(v / 0.8)) < 1e-6;
  for (let c = 0; c <= NZ; c++) {
    const fila = new Set<string>();
    if (corte(ZB1 + c * C)) { for (const r of abiertos.values()) rects.push(r); abiertos.clear(); }
    if (c < NZ) {
      let a = 0;
      while (a < NX) {
        const libre = (k: number) => k < NX && ocupado[c * NX + k] === 0 && dentro(i, XA0 + (k + 0.5) * C, ZB1 + (c + 0.5) * C);
        if (!libre(a)) { a++; continue; }
        let e = a + 1; while (libre(e) && !corte(XA0 + e * C)) e++;
        const key = a + ',' + e; fila.add(key);
        const r = abiertos.get(key);
        if (r) r.z1 = ZB1 + (c + 1) * C; else abiertos.set(key, { x0: XA0 + a * C, x1: XA0 + e * C, z0: ZB1 + c * C, z1: ZB1 + (c + 1) * C });
        a = e;
      }
    }
    for (const [key, r] of abiertos) if (!fila.has(key)) { rects.push(r); abiertos.delete(key); }
  }
  for (const r of rects) {
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, f = cz > -T / 2 ? fA(cx) : fB(cz);
    const t0 = c0 + dur * (0.62 + 0.3 * f);
    box(b, r.x0, y0 - 0.02, r.z0, r.x1, y1 - 0.02, r.z1, { _c: tono(CAL, 0.03), mode: Mode.Crece, t0, cut: CORTE });
    const area = (r.x1 - r.x0) * (r.z1 - r.z0), mg = 0.08;
    if (r.x1 - r.x0 < 2 * mg + 0.1 || r.z1 - r.z0 < 2 * mg + 0.1) continue;
    for (let k = 0; k < Math.floor(area * 7); k++) {
      const s = 0.06 + R() * 0.05, x = r.x0 + mg + R() * (r.x1 - r.x0 - 2 * mg), z = r.z0 + mg + R() * (r.z1 - r.z0 - 2 * mg);
      b.add(CANTO_G, new THREE.Matrix4().compose(new V3(x, y1 - 0.04, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), new V3(s, s * 0.7, s)),
        { _c: tono(RIPIO, 0.08), mode: Mode.Crece, t0: t0 + 0.05, cut: CORTE });
    }
  }
  // el cordel de la hilada: se tiende a la altura de su cara de arriba mientras se asienta
  const cordel: Pieza = { color: ROPE, mode: Mode.DeGolpe, t0: c0, t1: c0 + dur * 0.6, cut: CORTE };
  beam(b, new V3(xa0 - 0.6, y1 + 0.01, T / 2 + 0.03), new V3(XA1 + 0.6, y1 + 0.01, T / 2 + 0.03), 0.015, 0.015, cordel);
  beam(b, new V3(XA1 + 0.03, y1 + 0.01, 0.6 + 0.6), new V3(XA1 + 0.03, y1 + 0.01, zb1 - 0.6), 0.015, 0.015, cordel);
}
const CANTO_G = new THREE.DodecahedronGeometry(1, 0);

// ---------- el suelo y la zanja ----------
// La zanja es 15 cm más ancha que el cimiento a cada lado (2 m para un cimiento de 1,7): «con ventaja». Celdas de 20 cm,
// alineadas con ella; lo que no se cava va en rectángulos grandes, partidos en x = 0, donde corta la sección del taller.
const SX0 = -5.4, SX1 = 5.4, SZ0 = -5.4, SZ1 = 4.6, CS = 0.2, HOLGURA = 0.15;
const CIM: Rect[] = [                              // el cimiento: el muro, con 25 cm de releje a cada lado
  { x0: XA0 - RELEJE, x1: XA1 + RELEJE, z0: -T / 2 - RELEJE, z1: T / 2 + RELEJE },
  { x0: XB0 - RELEJE, x1: XA1 + RELEJE, z0: ZB1 - RELEJE, z1: -T / 2 - RELEJE },
];
const enRect = (r: Rect, x: number, z: number, m = 0) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;
const enZanja = (x: number, z: number) => CIM.some((r) => enRect(r, x, z, HOLGURA));
function suelo(b: Builder) {
  const pasto = new THREE.Color(GRASS), tierra = new THREE.Color(EARTH);
  const nx = Math.round((SX1 - SX0) / CS), nz = Math.round((SZ1 - SZ0) / CS), medio = Math.round(-SX0 / CS);
  const zanja = (a: number, c: number) => enZanja(SX0 + (a + 0.5) * CS, SZ0 + (c + 0.5) * CS);
  const abiertos = new Map<string, Rect>(), rects: Rect[] = [];
  for (let c = 0; c <= nz; c++) {
    const fila = new Set<string>();
    for (let a = 0; c < nz && a < nx;) {
      if (zanja(a, c)) { a++; continue; }
      let e = a + 1; while (e < nx && e !== medio && !zanja(e, c)) e++;
      const key = a + ',' + e; fila.add(key);
      const r = abiertos.get(key);
      if (r) r.z1 = SZ0 + (c + 1) * CS; else abiertos.set(key, { x0: SX0 + a * CS, x1: SX0 + e * CS, z0: SZ0 + c * CS, z1: SZ0 + (c + 1) * CS });
      a = e;
    }
    for (const [key, r] of abiertos) if (!fila.has(key)) { rects.push(r); abiertos.delete(key); }
  }
  const FONDO = -PROF - 0.6;
  for (const r of rects) {
    box(b, r.x0, -0.12, r.z0, r.x1, 0, r.z1, { _c: pasto, kind: Kind.Pasto, cut: 50 });
    box(b, r.x0, FONDO, r.z0, r.x1, -0.12, r.z1, { _c: tierra, kind: Kind.Tierra, cut: 50 });
  }
  // la zanja: celdas que se van (t1) mientras se cava, de la esquina a las puntas; el fondo queda. Las de la holgura,
  // fuera del cimiento, se vuelven a llenar de tierra cuando el cimiento está hecho.
  for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) {
    if (!zanja(a, c)) continue;
    const x = SX0 + a * CS, z = SZ0 + c * CS, cx = x + CS / 2, cz = z + CS / 2;
    const enA = cz > -T / 2 - RELEJE - HOLGURA, t1 = D.zanja[0] + (D.zanja[1] - D.zanja[0]) * (enA ? 0.6 * fA(cx) : 0.6 + 0.4 * fB(cz));
    box(b, x, -0.12, z, x + CS, 0, z + CS, { _c: pasto, kind: Kind.Pasto, t1, cut: 50 });
    box(b, x, -PROF, z, x + CS, -0.12, z + CS, { _c: tierra, kind: Kind.Tierra, t1: t1 + 1, cut: 50 });
    box(b, x, FONDO, z, x + CS, -PROF, z + CS, { _c: tierra, kind: Kind.Tierra, cut: 50 });
    if (CIM.some((r) => enRect(r, cx, cz))) continue;
    const t0 = D.cimiento[1] + 2 + 3 * (enA ? fA(cx) : fB(cz));
    box(b, x, -PROF, z, x + CS, -0.12, z + CS, { _c: tierra, kind: Kind.Tierra, mode: Mode.Crece, t0, cut: 50 });
    box(b, x, -0.12, z, x + CS, 0, z + CS, { _c: pasto, kind: Kind.Pasto, mode: Mode.Crece, t0: t0 + 0.5, cut: 50 });
  }
}
// el cimiento: capas de mampostería con ripio, dos hiladas de piedras planas (la de abajo sale los 25 cm del releje; la
// de arriba, la mitad) y una capa fina de mortero, con la línea de la cara de adentro marcada
function cimiento(b: Builder) {
  const CORTES_X = [-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4];   // trozos que terminan en x = 0, donde corta la sección
  const trozos = (r: Rect): Rect[] => {
    if (r.x1 - r.x0 > r.z1 - r.z0) {
      const xs = [r.x0, ...CORTES_X.filter((x) => x > r.x0 + 1e-6 && x < r.x1 - 1e-6), r.x1];
      return xs.slice(0, -1).map((x, k) => ({ ...r, x0: x, x1: xs[k + 1] }));
    }
    const n = Math.max(1, Math.round((r.z1 - r.z0) / 0.8));
    return Array.from({ length: n }, (_, k) => ({ ...r, z1: r.z1 - k * (r.z1 - r.z0) / n, z0: r.z1 - (k + 1) * (r.z1 - r.z0) / n }));
  };
  const cuando = (r: Rect) => r.z0 > -T / 2 - RELEJE - 1e-6 ? fA((r.x0 + r.x1) / 2) : fB((r.z0 + r.z1) / 2);
  const [a0, a1] = [D.cimiento[0], D.relejes[0]], capas = 5, Y_REL = Y_CIM - 0.4, alto = (Y_REL + PROF) / capas;
  for (let k = 0; k < capas; k++) {
    const ya = -PROF + k * alto, yb = ya + alto;
    for (const r of CIM) for (const p of trozos(r)) {
      const t0 = a0 + (a1 - a0) * (k + 0.8 * cuando(p)) / capas;
      box(b, p.x0, ya, p.z0, p.x1, yb, p.z1, { _c: tono(MAMPOSTERIA, 0.04), mode: Mode.Crece, t0, cut: CORTE });
      const area = (p.x1 - p.x0) * (p.z1 - p.z0);
      for (let m = 0; m < area * 5; m++) {
        const s = 0.1 + R() * 0.08, x = p.x0 + 0.12 + R() * (p.x1 - p.x0 - 0.24), z = p.z0 + 0.12 + R() * (p.z1 - p.z0 - 0.24);
        b.add(CANTO_G, new THREE.Matrix4().compose(new V3(x, yb - 0.03, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), new V3(s, s * 0.7, s)),
          { _c: tono(RIPIO, 0.1), mode: Mode.Crece, t0: t0 + 0.5, cut: CORTE });
      }
    }
  }
  // las dos hiladas de piedras planas, puestas por tabla, en dos filas a lo ancho
  const [r0, r1] = D.relejes;
  ([[Y_REL, Y_CIM - 0.2, RELEJE], [Y_CIM - 0.2, Y_CIM, RELEJE / 2]] as const).forEach(([ya, yb, sale], k) => {
    const rs: Rect[] = [{ x0: XA0 - sale, x1: XA1 + sale, z0: -T / 2 - sale, z1: T / 2 + sale }, { x0: XB0 - sale, x1: XA1 + sale, z0: ZB1 - sale, z1: -T / 2 - sale }];
    for (const r of rs) for (const p of trozos(r)) {
      const largo = p.x1 - p.x0 > p.z1 - p.z0;
      for (const [u0, u1] of [[0, 0.5], [0.5, 1]]) {
        const s: Rect = largo ? { ...p, z0: p.z0 + u0 * (p.z1 - p.z0), z1: p.z0 + u1 * (p.z1 - p.z0) } : { ...p, x0: p.x0 + u0 * (p.x1 - p.x0), x1: p.x0 + u1 * (p.x1 - p.x0) };
        box(b, s.x0, ya, s.z0, s.x1, yb, s.z1, { _c: tono(LOSA, 0.08), kind: Kind.Sillar, mode: Mode.Cuelga, t0: r0 + (r1 - r0) * (k + 0.8 * cuando(p)) / 2.4, cut: CORTE });
      }
    }
  });
  // la capa fina de mortero, a nivel, y la cara de adentro marcada en ella
  const tm = r1 - 0.3 * J;
  for (const r of [{ x0: XA0 - RELEJE / 2, x1: XA1 + RELEJE / 2, z0: -T / 2 - RELEJE / 2, z1: T / 2 + RELEJE / 2 }, { x0: XB0 - RELEJE / 2, x1: XA1 + RELEJE / 2, z0: ZB1 - RELEJE / 2, z1: -T / 2 - RELEJE / 2 }])
    for (const p of trozos(r)) box(b, p.x0, Y_CIM, p.z0, p.x1, Y_CIM + 0.02, p.z1, { _c: tono(CAL, 0.02), mode: Mode.DeGolpe, t0: tm, cut: CORTE });
  const linea: Pieza = { color: ALMAGRE, mode: Mode.DeGolpe, t0: tm + 0.2 * J, cut: CORTE };
  for (const [x0, x1] of [[XA0, 0], [0, XB0]]) box(b, x0, Y_CIM + 0.02, -T / 2 - 0.01, x1, Y_CIM + 0.026, -T / 2 + 0.01, linea);   // partida en x = 0, por la sección
  box(b, XB0 - 0.01, Y_CIM + 0.02, ZB1, XB0 + 0.01, Y_CIM + 0.026, -T / 2 - 0.01, linea);
}
// el replanteo: estacas fuera de la zanja y cordeles por las cuatro caras, que se quitan cuando el muro ya asoma
function replanteo(b: Builder) {
  const [r0, r1] = D.replanteo, quita = D.zocalo[1];
  const estaca = (x: number, z: number, t: number) => box(b, x - 0.04, 0, z - 0.04, x + 0.04, 0.55, z + 0.04, { color: ESTACA, kind: Kind.Madera, mode: Mode.DeGolpe, t0: t, t1: quita });
  const cord = (a: THREE.Vector3, c: THREE.Vector3, t: number) => beam(b, a, c, 0.015, 0.015, { color: ROPE, mode: Mode.DeGolpe, t0: t, t1: quita });
  const lineas: [number, number, number, number][] = [[XA0 - 1, T / 2, XA1 + 1.3, T / 2], [XA0 - 1, -T / 2, XA1 + 1.3, -T / 2], [XA1, 0.6 + 1.3, XA1, ZB1 - 1], [XB0, 0.6 + 1.3, XB0, ZB1 - 1]];
  lineas.forEach(([x0, z0, x1, z1], k) => {
    const t = r0 + (r1 - r0) * k / 4;
    estaca(x0, z0, t); estaca(x1, z1, t + 0.5);
    cord(new V3(x0, 0.45, z0), new V3(x1, 0.45, z1), t + 1);
  });
}
// El andamio de la cara de afuera del muro A, cada cuatro hiladas: maderos de 8 cm metidos en los mechinales, un larguero
// que los recibe por afuera atado a los pies derechos, y dos tablas encima (80 cm de plataforma). Las medidas son de
// Francia [dara13]; los materiales, de Toledo [yuste2022]; el tipo de andamio en Castilla, ⟨por verificar⟩.
function andamio(b: Builder) {
  const madera = (t0: number, t1: number): Pieza => ({ color: WOOD, kind: Kind.Madera, mode: Mode.Cuelga, t0, t1, cut: CORTE });
  const PIES = [-2.9, -1.3, 0.5, 2.3], zp = T / 2 + 1.05;
  [3, 7].forEach((i, nivel) => {
    const y = yHilada(i), puesto = hilada(i)[1] - 1;
    const quita = D.desmonte[0] + (D.desmonte[1] - D.desmonte[0]) * (1 - nivel) * 0.5;
    const ya = y + HUECO / 2;                       // el eje del madero, al medio del hueco
    for (const x of MECHINALES) beam(b, new V3(x + HUECO / 2, ya, T / 2 - 0.2), new V3(x + HUECO / 2, ya, zp + 0.2), 0.08, 0.08, { ...madera(puesto, quita), side: new V3(1, 0, 0), color: WOOD2 });
    beam(b, new V3(PIES[0] - 0.1, ya - 0.08, zp), new V3(PIES[3] + 0.1, ya - 0.08, zp), 0.08, 0.08, { ...madera(puesto - 0.5, quita), side: new V3(0, 0, 1), color: WOOD2 });
    for (let k = 0; k < 2; k++) {
      const z0 = T / 2 + 0.05 + k * 0.4;
      box(b, XA0 + 0.3, ya + 0.04, z0, XA1 - 0.5, ya + 0.08, z0 + 0.38, madera(puesto + 0.5 + 0.5 * k, quita - 0.5));
    }
    // los pies derechos crecen con cada nivel
    for (const x of PIES) box(b, x - 0.05, nivel ? yHilada(3) + 1.0 : 0, zp - 0.05, x + 0.05, y + 1.0, zp + 0.05, { ...madera(puesto - 1, D.desmonte[1] - 2 * nivel), mode: Mode.Crece });
  });
}

export const MURO: Objeto = {
  id: 'muro', nombre: 'Un muro de sillería, de cerca', unidad: 'día', porUnidad: J, duracion: DURACION, velocidad: 14, pasos: PASOS,
  centro: new V3(0.6, 1.2, -0.8), radio: 5.4, corte: 0,
  construir(b: Builder) {
    suelo(b); replanteo(b); cimiento(b);
    hiladaDe(b, -1);
    for (let i = 0; i < N; i++) hiladaDe(b, i);
    andamio(b);
  },
};
