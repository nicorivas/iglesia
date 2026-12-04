// Desde el 1-dic, las casas de la villa salen del motor de casas (casas/: recetas por tipo, planear y armar), y desde el
// 2-dic también las de la plaza de la maqueta; ésta queda para los edificios de oficios.ts.
//
// La casa de la villa: una sola para toda la serie, de la plaza a la última calle (Nico, 24-nov: «la serie entera sucede
// en el pueblo, por lo que tiene sentido que todo tenga un nivel de detalle similar»). Antes había dos: la de la
// maqueta, con su teja, sus postigos y su soportal, y una sencilla «para de lejos» en el resto de la villa. Ahora todas
// son ésta, con lo que pida cada una:
//
// - la puerta: sencilla (de madera, con su marco y el umbral de piedra; a veces partida, con la hoja de arriba abierta),
//   con arco de dovelas (la portada de las casas principales) o la puerta carretera del corral, por donde entra el carro;
// - las ventanas bajas, con su alféizar y a veces con reja o con postigos; las altas, con postigos;
// - el obrador abierto a la calle (la tienda: el hueco, el tablero, el tejadillo y lo que vende, mercado.ts);
// - las esquinas de sillería, el soportal, el entramado, el balcón, el escudo del concejo;
// - las zarceras de la bodega al pie del muro (casi todas las casas tenían bodega, la-aldea.md §1);
// - el tejado de teja con su cumbrera y los hastiales, la chimenea y su humo.
//
// El azar: lo que ya decidía la casa de la maqueta (altos, color, postigos, la puerta, la chimenea) sale del azar de
// quien la arma, en el mismo orden de antes, para que la plaza salga igual; lo nuevo sale del azar propio de la casa
// (por su lugar), así no mueve nada de lo demás.
import * as THREE from 'three';
import { Builder, Pieza, beam, box } from '../../motor/geometria';
import { Kind } from '../../motor/material';
import { V3, rngOf } from '../../motor/util';
import { S } from '../../obra/escena';
import { DARKWIN, GOLD, TILE, TILE_D, TIMBER } from '../../obra/paleta';
import { arista, faldon } from '../adorno';
import { humo } from '../vida';
import { mercancia, type Genero } from '../mercado';
import { macetas, zarcera } from './enseres';
import { Marco } from './marco';

export const MUROS = [0xf4ead6, 0xefe0c4, 0xf2e6d0, 0xe9d6b4, 0xf6efe0, 0xe8cfa8];      // cal, cal vieja y adobe revocado
export const POSTIGOS = [0x5d87ad, 0x6b9a57, 0xb2594a, 0x8a6a9c, 0x7d4f2d];
export const ZOCALO = 0xc9b99a, LOSA = 0xd6c6a4;
const PUERTA = 0x6e4630, OSCURO = 0x2a2420, HIERRO = 0x3a3430;
const DE_FRENTE = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));

// El frente mira hacia ang (0: +z; π/2: +x). x, z es el medio del frente. w de frente, d de fondo.
// vuela: cuánto sale el tejado por cada costado [-u, +u]; entre dos casas de una fila, nada, para que los tejados no se pisen
// t1: el año en que se derriba (las casas bajas de la aldea, cuando en su lugar se levanta una de la villa); id y nombre:
// los del elemento, si quien la arma le abre uno
export interface Casa {
  x: number; z: number; ang: number; w: number; d: number; pisos: 1 | 2;
  soportal?: boolean; entramado?: boolean; balcon?: boolean; escudo?: boolean;
  t0: number; t1?: number; vuela?: [number, number]; id?: string; nombre?: string;
  puerta?: 'sencilla' | 'dovelas' | 'carretera';
  tienda?: Genero;            // el piso bajo, un obrador abierto a la calle que vende esto
  rejas?: boolean;            // todas las ventanas bajas con reja (si no, algunas)
  esquinas?: boolean;         // esquinas de sillería
  bodega?: boolean;           // zarceras al pie del muro
  chimenea?: number;          // la probabilidad de que tenga chimenea (0,7), y de que eche humo (1)
  humo?: number;
  muro?: number;              // el color del muro, si no se elige al azar
  hueco?: [number, number];   // en la fachada, de u0 a u1, un tramo sin ventanas bajas (para lo que se arrime ahí)
  piedra?: boolean;           // los muros de sillería, no de cal (la alhóndiga)
  nave?: number;              // una sola pieza alta, de este alto, con ventanas chicas arriba (la sinagoga)
  puertaEn?: number;          // dónde va la puerta (u), si no al azar
}
// lo que queda de la casa para arrimarle cosas: su marco, dónde está el frente del piso bajo (vf) y del alto (vt), sus
// alturas y dónde están sus puertas (u)
export interface Frente { c: Casa; m: Marco; vf: number; vt: number; H1: number; h: number; cumbrera: number; puertas: number[]; carretera: boolean }

export function casa(c: Casa, R: () => number, b: Builder = S): Frente {
  const m = new Marco(c.x, c.z, c.ang, b), D = rngOf(Math.round(c.x * 131 + c.z * 71) + 977);
  const i0 = b.T.length;
  const caja = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, o: Pieza) => m.caja(u0, u1, y0, y1, v0, v1, { t0: c.t0, ...o });
  const pick = <T,>(a: T[]) => a[Math.floor(R() * a.length)];
  const H1a = (c.pisos === 2 ? 3.0 : 3.1) + R() * 0.45, ha = c.pisos === 2 ? H1a + 2.45 + R() * 0.5 : H1a, hw = c.w / 2;
  const H1 = c.nave ?? H1a, h = c.nave ?? ha;
  const muroAzar = pick(MUROS), postigo = pick(POSTIGOS), muro = c.muro ?? (c.piedra ? 0xd8c8a6 : muroAzar), madera: Pieza = { color: TIMBER, kind: Kind.Madera };
  const lienzo: Pieza = c.piedra ? { color: muro, kind: Kind.SilleriaSerie, jitter: 0.02 } : { color: muro, jitter: 0.03 };
  const vf = c.soportal ? -2.3 : 0;                              // frente del piso bajo
  const vt = c.pisos === 2 && !c.soportal ? 0.3 : 0;            // el piso alto vuela un poco sobre la calle
  caja(-hw, hw, 0, 0.6, -c.d, vf, { color: ZOCALO, kind: Kind.Silleria });
  caja(-hw + 0.02, hw - 0.02, 0.6, H1, -c.d + 0.02, vf - 0.02, lienzo);
  if (c.pisos === 2) {
    caja(-hw, hw, H1, h, -c.d, vt, lienzo);
    beam(b, m.P(-hw, H1 + 0.08, vt + 0.04), m.P(hw, H1 + 0.08, vt + 0.04), 0.14, 0.2, { ...madera, t0: c.t0, side: m.f });    // la viga del forjado
  }
  if (c.soportal) {                                              // soportal: pies derechos sobre basas, zapatas y carrera
    caja(-hw, hw, 0, 0.06, vf, 0, { color: LOSA, kind: Kind.Losas });
    const n = Math.max(2, Math.round(c.w / 2.6));
    for (let i = 0; i <= n; i++) {
      const u = -hw + 0.18 + (c.w - 0.36) * i / n;
      caja(u - 0.2, u + 0.2, 0, 0.45, -0.35, 0.05, { color: ZOCALO });
      caja(u - 0.11, u + 0.11, 0.45, H1 - 0.32, -0.26, -0.04, { ...madera, jitter: 0.04 });
      caja(u - 0.5, u + 0.5, H1 - 0.32, H1 - 0.12, -0.27, -0.03, { ...madera, jitter: 0.04 });
    }
    beam(b, m.P(-hw, H1 - 0.05, -0.15), m.P(hw, H1 - 0.05, -0.15), 0.24, 0.18, { ...madera, t0: c.t0, side: m.f });
  }

  // ---------- las puertas ----------
  // sencilla: el umbral de piedra (un escalón), el marco y la hoja; a veces partida, con la de arriba abierta
  const sencilla = (u: number) => {
    caja(u - 0.78, u + 0.78, 0, 0.14, vf, vf + 0.32, { color: ZOCALO, kind: Kind.Silleria });
    caja(u - 0.72, u + 0.72, 0.14, 2.62, vf, vf + 0.08, { color: ZOCALO });
    if (D() < 0.3) {
      caja(u - 0.55, u + 0.55, 0.14, 1.3, vf, vf + 0.12, { color: PUERTA, kind: Kind.Madera });
      caja(u - 0.55, u + 0.55, 1.3, 2.42, vf, vf + 0.09, { color: OSCURO });
    } else caja(u - 0.55, u + 0.55, 0.14, 2.42, vf, vf + 0.12, { color: PUERTA, kind: Kind.Madera });
  };
  // con arco de medio punto de dovelas largas, sobre jambas de sillares: la portada de una casa principal
  const RA = 0.92, YA = 1.95;
  const dovelas = (u: number) => {
    const piedra: Pieza = { color: 0xd6c6a2, kind: Kind.Sillar, t0: c.t0 };
    caja(u - RA - 0.55, u + RA + 0.55, 0, 0.14, vf, vf + 0.34, { color: ZOCALO, kind: Kind.Silleria });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const y0 = 0.14 + k * (YA - 0.14) / 4, y1 = y0 + (YA - 0.14) / 4, an = k % 2 ? 0.32 : 0.48;
      caja(s < 0 ? u - RA - an : u + RA, s < 0 ? u - RA : u + RA + an, y0, y1, vf, vf + 0.07, piedra);
    }
    const n = 11;
    for (let k = 0; k < n; k++) {
      const a = Math.PI - (k + 0.5) * Math.PI / n, ca = Math.cos(a), sa = Math.sin(a), largo = k % 2 ? 0.5 : 0.68;
      beam(b, m.P(u + RA * ca, YA + RA * sa, vf + 0.035), m.P(u + (RA + largo) * ca, YA + (RA + largo) * sa, vf + 0.035), 0.07, Math.PI * (RA + largo / 2) / n * 0.94, { ...piedra, side: m.f });
    }
    caja(u - RA + 0.02, u + RA - 0.02, 0.14, YA, vf, vf + 0.1, { color: PUERTA, kind: Kind.Madera });
    m.ponQ(new THREE.CylinderGeometry(RA - 0.02, RA - 0.02, 0.06, 16), u, YA, vf + 0.03, DE_FRENTE, new V3(1, 1, 1), { color: PUERTA, kind: Kind.Madera, t0: c.t0 });
    for (const y of [0.7, 1.6]) caja(u - RA + 0.08, u + RA - 0.08, y, y + 0.05, vf + 0.1, vf + 0.115, { color: HIERRO });
  };
  // la puerta carretera del corral: jambas de sillares, la carrera de madera encima, dos hojas con sus herrajes (a veces
  // una abierta) y los guardacantones, que la defienden de las ruedas
  const AC = 1.3, carretera = (u: number) => {
    const alto = 2.75;
    for (const s of [-1, 1]) {
      caja(s < 0 ? u - AC - 0.34 : u + AC, s < 0 ? u - AC : u + AC + 0.34, 0, alto, vf, vf + 0.06, { color: ZOCALO, kind: Kind.Sillar });
      m.pon(new THREE.CylinderGeometry(0.15, 0.22, 0.65, 7), u + s * (AC + 0.55), 0.325, vf + 0.3, 1, 1, 1, { color: 0xcdbb97, t0: c.t0 });
    }
    caja(u - AC - 0.5, u + AC + 0.5, alto, alto + 0.3, vf, vf + 0.14, { ...madera });
    const abierta = D() < 0.35;
    caja(u - AC, u, 0.02, alto, vf, vf + 0.1, { color: PUERTA, kind: Kind.Madera });
    if (abierta) caja(u, u + AC, 0, alto, vf, vf + 0.02, { color: OSCURO });
    else caja(u + 0.01, u + AC, 0.02, alto, vf, vf + 0.1, { color: 0x7a5236, kind: Kind.Madera });
    for (const y of [0.55, 2.1]) caja(u - AC + 0.06, abierta ? u - 0.06 : u + AC - 0.06, y, y + 0.06, vf + 0.1, vf + 0.115, { color: HIERRO });
  };

  // ---------- las ventanas ----------
  const reja = (u: number, ww: number, y0: number, y1: number, v: number) => {
    for (let k = 1; k < 4; k++) { const x = u - ww / 2 + ww * k / 4; caja(x - 0.014, x + 0.014, y0 - 0.04, y1 + 0.04, v, v + 0.028, { color: HIERRO }); }
    for (const y of [y0 + (y1 - y0) * 0.33, y0 + (y1 - y0) * 0.67]) caja(u - ww / 2 - 0.03, u + ww / 2 + 0.03, y - 0.014, y + 0.014, v + 0.028, v + 0.05, { color: HIERRO });
  };
  const baja = (u: number, ww: number, y0: number, y1: number) => {
    caja(u - ww / 2, u + ww / 2, y0, y1, vf, vf + 0.05, { color: DARKWIN });
    caja(u - ww / 2 - 0.1, u + ww / 2 + 0.1, y0 - 0.1, y0, vf, vf + 0.14, { color: ZOCALO });
    if (c.rejas || D() < 0.35) reja(u, ww, y0, y1, vf + 0.06);
    else if (!c.soportal && D() < 0.4) for (const s of [-1, 1]) caja(u + s * (ww / 2 + 0.02), u + s * ww, y0, y1, vf, vf + 0.1, { color: postigo, jitter: 0.04 });
    if (c.bodega && D() < 0.75) zarcera(m, { t0: c.t0 }, u, vf);
  };
  const ventana = (u: number, y: number, ww = 0.62, hh = 0.8) => {
    caja(u - ww / 2, u + ww / 2, y - hh / 2, y + hh / 2, vt, vt + 0.05, { color: DARKWIN });
    for (const s of [-1, 1]) caja(u + s * (ww / 2 + 0.02), u + s * (ww / 2 + ww / 2), y - hh / 2, y + hh / 2, vt, vt + 0.1, { color: postigo, jitter: 0.04 });
    caja(u - ww / 2 - 0.12, u + ww / 2 + 0.12, y - hh / 2 - 0.12, y - hh / 2, vt, vt + 0.16, { color: ZOCALO });
    if (D() < 0.18) macetas(m.hijo(u, vt + 0.04), { t0: c.t0 + 0.3, t1: c.t1 }, y - hh / 2, 2 + Math.floor(D() * 2), D);
  };
  // ---------- la tienda: el hueco del obrador, el tablero, el tejadillo y lo que vende ----------
  const tienda = (u: number, g: Genero) => {
    caja(u - 1.05, u + 1.05, 0.95, 2.35, vf, vf + 0.04, { color: OSCURO });
    caja(u - 1.2, u + 1.2, 2.35, 2.52, vf, vf + 0.1, { ...madera });
    const mt = m.hijo(u, vf + 0.77, Math.PI), P = (pu: number, y: number, pv: number) => mt.P(pu, y, pv);
    const o: Pieza = { color: 0xbb8652, kind: Kind.Madera, t0: c.t0 };
    for (const pu of [-1.3, 1.3]) mt.viga([pu, 0, -0.8], [pu, 2.25, -0.8], 0.1, 0.1, o, 'u');
    mt.viga([-1.3, 2.2, -0.8], [1.3, 2.2, -0.8], 0.06, 0.06, o, 'u');
    mt.caja(-1.25, 1.25, 0.81, 0.89, -0.35, 0.75, o);
    for (const pu of [-1.1, 1.1]) mt.viga([pu, 0, -0.25], [pu, 0.81, -0.25], 0.07, 0.07, o, 'u');
    const A = m.P(u - 1.5, 2.3, vf + 1.8), B = m.P(u + 1.5, 2.3, vf + 1.8), arriba = m.P(u, 2.85, vf + 0.05);
    faldon(A, B, arriba, () => Math.hypot(1.75, 0.55), () => c.t0, { color: TILE }, 1, b);
    mercancia(P, mt.ang, g, c.t0, D);
  };

  // ---------- el piso bajo y el alto, hueco a hueco ----------
  const nv = Math.max(1, Math.round(c.w / 2.4)), du = Math.floor(R() * nv);
  const us = Array.from({ length: nv }, (_, i) => -hw + c.w * (i + 0.5) / nv);
  const tipo = c.soportal ? 'sencilla' : (c.puerta ?? 'sencilla');
  const ancha = tipo === 'carretera' && c.w >= 5.6 ? AC + 0.6 : tipo === 'dovelas' ? RA + 0.75 : 0.78;
  const esCarretera = tipo === 'carretera' && c.w >= 5.6;
  const uP = c.puertaEn ?? Math.max(-hw + ancha + 0.15, Math.min(hw - ancha - 0.15, us[du]));
  const libre = (u: number, medio: number) => Math.abs(u - uP) > ancha + medio + 0.2 && !(c.hueco && u + medio > c.hueco[0] && u - medio < c.hueco[1]);
  const uT = c.tienda && !c.soportal ? us.find((u, i) => i !== du && libre(u, 1.3) && Math.abs(u) < hw - 1.35) : undefined;
  for (let i = 0; i < nv; i++) {
    const u = us[i];
    if (i === du) { if (esCarretera) carretera(uP); else if (tipo === 'dovelas') dovelas(uP); else sencilla(uP); }
    if (i === du && c.puertaEn === undefined) { /* el hueco es de la puerta */ }
    else if (u === uT) tienda(u, c.tienda!);
    else if (c.nave) {                                          // una ventana chica y alta, con su derrame de piedra
      if (libre(u, 0.34)) {
        caja(u - 0.34, u + 0.34, H1 - 2.4, H1 - 1.2, vf, vf + 0.06, { color: ZOCALO });
        caja(u - 0.22, u + 0.22, H1 - 2.28, H1 - 1.32, vf, vf + 0.08, { color: DARKWIN });
      }
    }
    else if (libre(u, 0.45)) { if (c.soportal) baja(u, 0.7, 1.3, 2.2); else baja(u, 0.64, 1.4, 2.2); }
    if (c.pisos === 2) {
      if (c.balcon && i % 2 === 0) {                            // puerta balconera con su balcón de madera
        caja(u - 0.45, u + 0.45, H1 + 0.25, H1 + 2.25, vt, vt + 0.05, { color: DARKWIN });
        for (const s of [-1, 1]) caja(u + s * 0.47, u + s * 0.92, H1 + 0.25, H1 + 2.25, vt, vt + 0.1, { color: postigo, jitter: 0.04 });
        caja(u - 1.05, u + 1.05, H1 + 0.12, H1 + 0.24, vt, vt + 0.75, { ...madera });
        for (let k = 0; k <= 6; k++) caja(u - 1.0 + 2.0 * k / 6 - 0.03, u - 1.0 + 2.0 * k / 6 + 0.03, H1 + 0.24, H1 + 1.15, vt + 0.62, vt + 0.7, { ...madera });
        caja(u - 1.05, u + 1.05, H1 + 1.12, H1 + 1.22, vt + 0.6, vt + 0.74, { ...madera });
      } else ventana(u, H1 + 1.35);
    }
  }
  // las esquinas de sillería, en el piso bajo (y en el alto, si no es de entramado)
  if (c.esquinas && !c.soportal) {
    const esq = (y0: number, y1: number, v: number) => {
      for (let k = 0, y = y0; y < y1 - 0.05; k++, y += 0.42) for (const s of [-1, 1]) {
        const an = (k + (s > 0 ? 1 : 0)) % 2 ? 0.34 : 0.56;
        caja(s < 0 ? -hw : hw - an, s < 0 ? -hw + an : hw, y, Math.min(y + 0.42, y1), v, v + 0.03, { color: 0xd6c6a2, kind: Kind.Sillar });
      }
    };
    esq(0.6, H1, vf);
    if (c.pisos === 2 && !c.entramado) esq(H1 + 0.2, h - 0.15, vt);
  }
  // la fachada de atrás: un ventanuco por piso y, en algunas, la puerta del corral
  for (let i = 0; i < Math.max(1, Math.round(c.w / 3.2)); i++) {
    const u = -hw + c.w * (i + 0.5) / Math.max(1, Math.round(c.w / 3.2)) + (R() - 0.5) * 0.6, vb0 = -c.d;
    const hueco = (y0: number, y1: number, ww: number, col: number) => caja(u - ww / 2, u + ww / 2, y0, y1, vb0 - 0.05, vb0, { color: col });
    if (i === 0 && R() < 0.6) { caja(u - 0.62, u + 0.62, 0.6, 2.6, vb0 - 0.06, vb0, { color: ZOCALO }); hueco(0.6, 2.45, 0.95, PUERTA); }
    else hueco(1.5, 2.1, 0.45, DARKWIN);
    if (c.pisos === 2) hueco(H1 + 1.0, H1 + 1.6, 0.5, DARKWIN);
  }
  if (c.entramado && c.pisos === 2) {                            // entramado de madera en el piso alto
    const n = Math.max(2, Math.round(c.w / 1.3));
    // todo bajo la línea del tejado (h - 8 cm): lo que entra en las canales asoma a trozos
    for (let i = 0; i <= n; i++) { const u = -hw + 0.06 + (c.w - 0.12) * i / n; caja(u - 0.07, u + 0.07, H1 + 0.18, h - 0.08, vt, vt + 0.06, madera); }
    caja(-hw, hw, h - 0.22, h - 0.08, vt, vt + 0.07, madera);
    for (const s of [-1, 1]) beam(b, m.P(s * (hw - 0.1), H1 + 0.2, vt + 0.04), m.P(s * (hw - c.w / n + 0.1), h - 0.15, vt + 0.04), 0.06, 0.1, { ...madera, t0: c.t0, side: m.f });
  }
  if (c.escudo) {                                                 // las armas de la villa sobre el portal del concejo
    m.caja(-0.4, 0.4, H1 + 1.025, H1 + 1.975, vt, vt + 0.12, { color: 0xb33a2c, t0: c.t0 });
    m.caja(-0.225, 0.225, H1 + 1.275, H1 + 1.825, vt + 0.09, vt + 0.15, { color: GOLD, t0: c.t0 });
  }
  // el tejado: dos faldones de teja con alero, los hastiales y la cumbrera
  const tg = 0.5, vo = vt + 0.5, vb = -c.d - 0.5, vr = (vo + vb) / 2, rise = (vo - vr) * tg, ye = h - 0.5 * tg;
  const [va, vd] = c.vuela ?? [0.3, 0.3], ua = -hw - va, ud = hw + vd;
  const teja: Pieza = { color: R() < 0.5 ? TILE : 0xc4603e, t0: c.t0 + 0.2 };
  faldon(m.P(ua, ye, vo), m.P(ud, ye, vo), m.P(ua, ye + rise, vr), () => Math.hypot(vo - vr, rise), () => c.t0 + 0.2, teja, 1, b);
  faldon(m.P(ud, ye, vb), m.P(ua, ye, vb), m.P(ud, ye + rise, vr), () => Math.hypot(vo - vr, rise), () => c.t0 + 0.2, teja, 1, b);
  arista(m.P(ua - 0.02, ye + rise, vr), m.P(ud + 0.02, ye + rise, vr), c.t0 + 0.2, { color: TILE_D }, 0.3);
  for (const s of [-1, 1]) b.tri(m.P(s * hw, h, vt), m.P(s * hw, h, -c.d), m.P(s * hw, ye + rise, vr), { color: muro, t0: c.t0 });
  if (R() < (c.chimenea ?? 0.7)) {                                // la chimenea, en el faldón de atrás
    const u = (R() - 0.5) * c.w * 0.6, v = vr - 1.2, p = m.P(u, 0, v), y0 = ye + (v - vb) * tg - 0.3, y1 = ye + rise + 0.9;
    box(b, p.x - 0.3, y0, p.z - 0.3, p.x + 0.3, y1, p.z + 0.3, { color: muro, t0: c.t0 });
    box(b, p.x - 0.38, y1, p.z - 0.38, p.x + 0.38, y1 + 0.14, p.z + 0.38, { color: 0x8f8270, t0: c.t0 });
    if (c.humo === undefined || D() < c.humo) humo(new V3(p.x, y1 + 0.2, p.z), c.t0, c.t1 ?? 1e4);   // el humo del hogar (vida.ts)
  }
  if (c.t1 !== undefined) for (let i = i0 + 1; i < b.T.length; i += 2) b.T[i] = Math.min(b.T[i], c.t1);   // todo lo de esta casa
  return { c, m, vf, vt, H1, h, cumbrera: ye + rise, puertas: [uP], carretera: esCarretera };
}
