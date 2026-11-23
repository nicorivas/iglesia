// ---------- la armadura de la nave: par y nudillo ----------
// Como la castellana (Nuere 2010; López de Arenas, 1633, en Prieto Vives 1932). En la coronación de cada muro, tacos
// empotrados cada vara y una solera clavada encima. Tirantes pareados, cada 3 m, atan un muro con el otro por encima
// de donde irán las bóvedas, y a lo largo de cada muro corre un estribo, al mismo nivel. Los pares van muy juntos,
// cada 33 cm, todos iguales, clavados al estribo y a la hilera de la cumbrera, y un nudillo traba cada pareja a dos
// tercios de su largo. Encima, tablas clavadas en horizontal y la teja canal y cobija, a 45°.
// Un solo generador arma un tramo de la nave: la obra lo llama con sus horas, y el detalle del tejado con las suyas.
// Con la misma semilla salen los mismos colores, así que la copia del detalle calza pieza a pieza con la obra.
import * as THREE from 'three';
import { Builder, Pieza, beam, box } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V2, V3, rngOf } from '../motor/util';
import { jitR } from './bovedas';
import { TILE, TILE_D, WOOD, WOOD2 } from './paleta';

export const MURO_Y = 18;                                   // coronación de los muros de la nave
const SOL_Z = 4.85, SOL_W = 0.28, SOL_H = 0.12;             // solera, hacia el borde de afuera del muro (z = ±4,5 ± 0,7)
const TIR_H = 0.26, TIR_W = 0.2, TIR_SEP = 0.3, TIR_Z = 5.05; // tirantes: alto, ancho, media separación del par, largo
const PAR_W = 0.11, PAR_H = 0.2, PAR_PASO = 1 / 3, R2 = Math.SQRT2;
export const PAR_Y0 = MURO_Y + SOL_H + TIR_H, PAR_Z0 = SOL_Z + 0.13;   // el par apoya en el canto de afuera del estribo
export const TIR_Y = MURO_Y + SOL_H + TIR_H / 2;
export const parBajo = (z: number) => PAR_Y0 + PAR_Z0 - Math.abs(z);   // cara de abajo de los pares, a 45°
const parEje = (z: number) => parBajo(z) + PAR_H * R2 / 2;
export const tablaY = (z: number) => parBajo(z) + PAR_H * R2;          // cara de arriba de los pares, donde van las tablas
export const tejaY = (z: number) => tablaY(z) + 0.06;                  // donde asienta la teja: la tabla y el barro
export const ALERO_Z = 5.6, CUMBRE_Y = tejaY(0), NUDILLO_Z = PAR_Z0 / 3;
// el plano de las tejas: f = 0 en el alero, 1 en la cumbrera; s = 1 el faldón sur, -1 el norte
export const roofP = (s: number, f: number) => new V3(0, tejaY(ALERO_Z) + (CUMBRE_Y - tejaY(ALERO_Z)) * f, ALERO_Z * s * (1 - f));
export const normalFaldon = (s: number) => new V3(0, 1, s).normalize();
export const enFaldon = (s: number, f: number, x: number, h = 0) => roofP(s, f).setX(x).addScaledVector(normalFaldon(s), h);
// dónde va cada par, cada tirante y cada taco: posiciones fijas a lo largo de la nave, de x = 15 a -15
const enTramo = (xs: number[], xa: number, xb: number) => xs.filter((x) => x > xa && x <= xb);
const PARES_X = Array.from({ length: 90 }, (_, k) => 15 - PAR_PASO / 2 - k * PAR_PASO);
const TIRANTES_X = Array.from({ length: 11 }, (_, m) => 15 - 3 * m).map((x) => Math.max(-14.45, Math.min(14.45, x)));
const TACOS_X = Array.from({ length: 36 }, (_, i) => 15 - 0.42 - 0.84 * i);
export const paresX = (xa: number, xb: number) => enTramo(PARES_X, xa, xb);
export const tirantesX = (xa: number, xb: number) => enTramo(TIRANTES_X, xa, xb);

// cuándo aparece cada pieza; f es la fracción del faldón, del alero (0) a la cumbrera (1)
export interface TiemposArmadura {
  taco(x: number, s: number): number; solera(s: number): number; tirante(x: number): number; estribo(s: number): number;
  hilera(): number; par(x: number, s: number): number; nudillo(x: number): number; tabla(f: number, s: number): number;
  teja(f: number, s: number, col: number, cobija: boolean): number; alero(s: number): number; cumbrera(): number;
}
export interface OpcionesArmadura { cut: number; mode?: number; seed: number; tejas: 'dibujo' | 'piezas' | 'ninguna' }   // 'ninguna': la serie pone su propia teja (src/serie/adorno.ts)

export function armaduraTramo(B: Builder, xa: number, xb: number, T: TiemposArmadura, X: OpcionesArmadura) {
  const R = rngOf(X.seed), mode = X.mode ?? 0, xc = (xa + xb) / 2;
  const o = (hex: number, j: number, t0: number, extra: Pieza = {}): Pieza => ({ _c: jitR(R, hex, j), kind: Kind.Madera, t0, cut: X.cut, mode, ...extra });
  for (const s of [1, -1]) for (const x of enTramo(TACOS_X, xa, xb))             // tacos, enrasados con la piedra
    box(B, x - 0.1, MURO_Y - 0.03, s * SOL_Z - 0.21, x + 0.1, MURO_Y + 0.004, s * SOL_Z + 0.21, o(WOOD2, 0.06, T.taco(x, s)));
  for (const s of [1, -1])                                                         // soleras, clavadas a los tacos
    beam(B, new V3(xb, MURO_Y + SOL_H / 2, s * SOL_Z), new V3(xa, MURO_Y + SOL_H / 2, s * SOL_Z), SOL_W, SOL_H, o(WOOD2, 0.04, T.solera(s)));
  for (const x of tirantesX(xa, xb)) for (const d of [TIR_SEP, -TIR_SEP])        // tirantes pareados, de muro a muro
    beam(B, new V3(x + d, TIR_Y, TIR_Z), new V3(x + d, TIR_Y, -TIR_Z), TIR_W, TIR_H, o(WOOD, 0.05, T.tirante(x + d)));
  for (const s of [1, -1])                                                         // estribos, al nivel de los tirantes
    beam(B, new V3(xb, TIR_Y, s * SOL_Z), new V3(xa, TIR_Y, s * SOL_Z), 0.26, TIR_H, o(WOOD2, 0.04, T.estribo(s)));
  beam(B, new V3(xb, tablaY(0) - 0.12, 0), new V3(xa, tablaY(0) - 0.12, 0), 0.09, 0.2, o(WOOD2, 0.04, T.hilera()));   // hilera
  const lado = new V3(1, 0, 0);
  for (const x of paresX(xa, xb)) for (const s of [1, -1])                         // pares: del alero a la hilera
    beam(B, new V3(x, parEje(ALERO_Z - 0.05), s * (ALERO_Z - 0.05)), new V3(x, parEje(0.05), s * 0.05), PAR_W, PAR_H, o(WOOD, 0.06, T.par(x, s), { side: lado }));
  for (const x of paresX(xa, xb))                                                 // nudillos, a dos tercios del par
    beam(B, new V3(x, parBajo(NUDILLO_Z) - 0.06, NUDILLO_Z + 0.04), new V3(x, parBajo(NUDILLO_Z) - 0.06, -NUDILLO_Z - 0.04), 0.09, 0.14, o(WOOD, 0.06, T.nudillo(x)));
  for (const s of [1, -1]) {                                                       // tablas, en horizontal
    const L = ALERO_Z * R2, n = normalFaldon(s), sube = new V3(0, 1, -s).normalize(), N = Math.ceil(L / 0.25);
    for (let k = 0; k < N; k++) {
      const d = Math.min(L - 0.12, 0.125 + 0.25 * k), z = s * (ALERO_Z - d / R2), p = new V3(0, tablaY(z), z).addScaledVector(n, 0.015);
      beam(B, p.clone().setX(xb), p.clone().setX(xa), 0.24, 0.03, o(0xcda070, 0.05, T.tabla(d / L, s), { side: sube }));
    }
  }
  // de aquí en adelante, la teja: lo último que se arma, para que el azar de la madera sea igual con y sin piezas
  const tejas = X.tejas === 'piezas';
  for (const s of [1, -1]) {
    const e = roofP(s, 0);
    if (X.tejas !== 'ninguna') beam(B, new V3(xb, e.y - 0.07, s * (ALERO_Z + 0.04)), new V3(xa, e.y - 0.07, s * (ALERO_Z + 0.04)), 0.16, 0.2, { _c: jitR(R, TILE_D, 0.03), t0: T.alero(s), cut: X.cut, mode });
    if (tejas) tejasFaldon(B, s, xa, xb, R, (f, col, cobija) => T.teja(f, s, col, cobija), { cut: X.cut, mode });
    else if (X.tejas === 'dibujo') for (let r = 0; r < 9; r++) {
      const a = roofP(s, r / 9), b = roofP(s, (r + 1) / 9), up = 0.07;            // el dibujo, a media altura de las tejas
      S_quad(B, new V3(xa, a.y + up, a.z), new V3(xb, a.y + up, a.z), new V3(xb, b.y + up, b.z), new V3(xa, b.y + up, b.z),
        { _c: jitR(R, TILE, 0.03), kind: Kind.Teja, t0: T.teja((r + 0.5) / 9, s, 0, false), cut: X.cut, mode, pivot: new V3(xc, a.y, a.z) });
    }
  }
  beam(B, new V3(xb, CUMBRE_Y + 0.08, 0), new V3(xa, CUMBRE_Y + 0.08, 0), 0.46, 0.3, { _c: jitR(R, TILE_D, 0.03), t0: T.cumbrera(), cut: X.cut, mode });
}
const S_quad = (B: Builder, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, o: Pieza) => B.quad(a, b, c, d, o);

// ---------- teja curva: canal y cobija ----------
// Poco más de 40 cm de largo y unos 25 de ancho (los fueros castellanos fijaban medidas parecidas). Las canales van
// boca arriba, cada una sobre su cama de barro; las cobijas, boca abajo, tapan la junta entre dos canales. Calzan con
// el dibujo de teja del sombreador: una canal en x = 0,44·k y una cobija en 0,22 + 0,44·k, e hiladas cada 0,31 m a
// lo largo del faldón, en las mismas juntas. Así, de lejos, la copia del detalle y la obra se ven iguales.
export const TEJA_PASO = 0.44, TEJA_HILADA = 0.31, TEJA_L = 0.42, BARRO = 0x9c7650;
const R_CANAL = 0.125, R_COBIJA = 0.135;
const MEDIA: Record<string, THREE.BufferGeometry> = {};
function media(cobija: boolean) {                     // medio anillo con su grosor, el largo en z de 0 a 1
  const k = String(cobija);
  if (MEDIA[k]) return MEDIA[k];
  const r = cobija ? R_COBIJA : R_CANAL, e = 0.022, N = 4, sg = cobija ? 1 : -1, sh = new THREE.Shape();
  for (let i = 0; i <= N; i++) { const a = Math.PI * i / N, p = V2(Math.cos(a) * r, sg * Math.sin(a) * r); if (i) sh.lineTo(p.x, p.y); else sh.moveTo(p.x, p.y); }
  for (let i = N; i >= 0; i--) { const a = Math.PI * i / N; sh.lineTo(Math.cos(a) * (r - e), sg * Math.sin(a) * (r - e)); }
  return (MEDIA[k] = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 1 }));
}
const CAJA = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
export function tejasFaldon(B: Builder, s: number, xa: number, xb: number, R: () => number, t: (f: number, col: number, cobija: boolean) => number, o: Pieza) {
  const A = roofP(s, 0), Z = roofP(s, 1), L = A.distanceTo(Z), up = Z.clone().sub(A).divideScalar(L);
  const n = normalFaldon(s), ex = new V3(-s, 0, 0);                 // ex deja la base derecha en los dos faldones
  // las juntas de las hiladas caen donde las dibuja el sombreador: donde dot(p, bt) es múltiplo de la hilada
  const tg = new V3(-n.z, 0, n.x).normalize(), bt = new V3().crossVectors(n, tg).normalize();
  const v0 = A.dot(bt) / TEJA_HILADA, d0 = (((v0 % 1) + 1) % 1) * TEJA_HILADA * (up.dot(bt) < 0 ? 1 : -1);
  let d = d0 > 0.12 ? d0 - TEJA_HILADA : d0;
  const filas: number[] = []; for (; d < L - 0.12; d += TEJA_HILADA) filas.push(d);
  const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
  filas.forEach((d) => {
    const largo = Math.min(TEJA_L, L - d + 0.02), f = (d + TEJA_HILADA / 2) / L, base = A.clone().addScaledVector(up, d);
    for (let c = Math.floor(lo / TEJA_PASO) - 1; c <= Math.ceil(hi / TEJA_PASO) + 1; c++) {
      for (const cobija of [false, true]) {
        const x = TEJA_PASO * (c + (cobija ? 0.5 : 0));
        if (x <= lo || x > hi) continue;
        const h = cobija ? R_CANAL - 0.03 : R_CANAL, p = base.clone().setX(x).addScaledVector(n, h);
        const m = new THREE.Matrix4().makeBasis(ex, n, up).scale(new V3(1, 1, largo)).setPosition(p), t0 = t(f, c, cobija);
        if (!cobija) {                                                         // la cama de barro bajo la canal
          const mb = new THREE.Matrix4().makeBasis(ex, n, up).scale(new V3(0.2, 0.05, largo * 0.8)).setPosition(base.clone().setX(x).addScaledVector(n, -0.03).addScaledVector(up, largo * 0.4));
          B.add(CAJA, mb, { ...o, _c: jitR(R, BARRO, 0.04), t0: t0 - 0.3, pivot: p.clone() });
        }
        B.add(media(cobija), m, { ...o, _c: jitR(R, TILE, 0.05), kind: Kind.Liso, t0, pivot: p.clone() });
      }
    }
  });
}
