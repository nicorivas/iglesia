// La villa alrededor de la iglesia de la serie: la plaza con soportales, las casas de las calles de alrededor, el
// atrio con su cementerio, el olmo y el crucero, el rollo de la villa, la fuente, el mercado de los lunes, y afuera
// las huertas, las viñas y el camino de la cantera. Las casas aparecen a lo largo de los siglos: la aldea de 1200 es
// de casas bajas; las de dos pisos y los soportales son de la villa (desde 1390). Todas las fechas son de trabajo.
//
// Lo que se ve aquí no está contrastado pieza a pieza: la plaza con soportales, el rollo y el mercado son lo común de
// una villa castellana del XV ⟨por verificar en Torrelaguna⟩ (el mercado de los lunes sí, biblia: Diego Ruiz).
import * as THREE from 'three';
import { BOXN, Mx, MxE, Pieza, beam, box } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3, rngOf } from '../motor/util';
import { S } from '../obra/escena';
import { DARKWIN, GOLD, TILE, TILE_D, TIMBER, WOOD, WOOD2 } from '../obra/paleta';
import { arista, faldon } from './adorno';
import { humo, vivo } from './vida';
import { arbolVivo } from './viento';
import { sepultura } from './cementerio';
import { arbolEntero, armarCopa, armarModelo, armarTronco, plan } from './arboles';
import { MODELOS } from './modelos';

let R = rngOf(1390);                    // let: las casas de la aldea se arman con otro azar (al final de construirVilla)
const RA = rngOf(1194);
const ICO = new THREE.IcosahedronGeometry(1, 0);
const MUROS = [0xf4ead6, 0xefe0c4, 0xf2e6d0, 0xe9d6b4, 0xf6efe0, 0xe8cfa8];      // cal, cal vieja y adobe revocado
const POSTIGOS = [0x5d87ad, 0x6b9a57, 0xb2594a, 0x8a6a9c, 0x7d4f2d];
const ZOCALO = 0xc9b99a, LOSA = 0xd6c6a4, SUELO_PLAZA = 0xd9c39a, GRASS_LEJOS = 0x9ec46a;
const pick = <T,>(a: T[]) => a[Math.floor(R() * a.length)];

// ---------- una casa ----------
// El frente mira hacia ang (0: +z; π/2: +x). x, z es el medio del frente. w de frente, d de fondo.
// vuela: cuánto sale el tejado por cada costado [-u, +u]; entre dos casas de una fila, nada, para que los tejados no se pisen
// t1: el año en que se derriba (las casas bajas de la aldea, cuando en su lugar se levanta una de la villa); id y nombre:
// los del elemento, si no es una casa de la villa
export interface Casa { x: number; z: number; ang: number; w: number; d: number; pisos: 1 | 2; soportal?: boolean; entramado?: boolean; balcon?: boolean; escudo?: boolean; t0: number; t1?: number; vuela?: [number, number]; id?: string; nombre?: string }
let nCasa = 0;
const FRENTES: { c: Casa; f: THREE.Vector3; l: THREE.Vector3; vf: number; vt: number }[] = [];   // para los enseres de la puerta (enseres())
export function casa(c: Casa) {
  const id = c.id ?? 'villa/casa-' + (++nCasa);
  const antes = S.elemento(id, c.nombre ?? (c.escudo ? 'La casa del concejo' : `Casa ${nCasa}`));
  const f = new V3(Math.sin(c.ang), 0, Math.cos(c.ang)), l = new V3(Math.cos(c.ang), 0, -Math.sin(c.ang));
  const P = (u: number, y: number, v: number) => new V3(c.x + l.x * u + f.x * v, y, c.z + l.z * u + f.z * v);
  const caja = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, o: Pieza) => {
    const m = P((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2);
    S.add(BOXN, Mx(m.x, m.y, m.z, u1 - u0, y1 - y0, v1 - v0, c.ang), { t0: c.t0, ...o });
  };
  const H1 = (c.pisos === 2 ? 3.0 : 3.1) + R() * 0.45, h = c.pisos === 2 ? H1 + 2.45 + R() * 0.5 : H1, hw = c.w / 2;
  const muro = pick(MUROS), postigo = pick(POSTIGOS), madera: Pieza = { color: TIMBER, kind: Kind.Madera };
  const vf = c.soportal ? -2.3 : 0;                              // frente del piso bajo
  const vt = c.pisos === 2 && !c.soportal ? 0.3 : 0;            // el piso alto vuela un poco sobre la calle
  caja(-hw, hw, 0, 0.6, -c.d, vf, { color: ZOCALO, kind: Kind.Silleria });
  caja(-hw + 0.02, hw - 0.02, 0.6, H1, -c.d + 0.02, vf - 0.02, { color: muro, jitter: 0.03 });
  if (c.pisos === 2) {
    caja(-hw, hw, H1, h, -c.d, vt, { color: muro, jitter: 0.03 });
    beam(S, P(-hw, H1 + 0.08, vt + 0.04), P(hw, H1 + 0.08, vt + 0.04), 0.14, 0.2, { ...madera, t0: c.t0, side: f });    // la viga del forjado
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
    beam(S, P(-hw, H1 - 0.05, -0.15), P(hw, H1 - 0.05, -0.15), 0.24, 0.18, { ...madera, t0: c.t0, side: f });
  }
  // puerta y ventanas del piso bajo
  const puerta = (u: number) => {
    caja(u - 0.72, u + 0.72, 0.6, 2.75, vf, vf + 0.08, { color: ZOCALO });
    caja(u - 0.55, u + 0.55, 0.6, 2.55, vf, vf + 0.12, { color: 0x6e4630, kind: Kind.Madera });
  };
  const ventana = (u: number, y: number, ww = 0.62, hh = 0.8) => {
    caja(u - ww / 2, u + ww / 2, y - hh / 2, y + hh / 2, vt, vt + 0.05, { color: DARKWIN });
    for (const s of [-1, 1]) caja(u + s * (ww / 2 + 0.02), u + s * (ww / 2 + ww / 2), y - hh / 2, y + hh / 2, vt, vt + 0.1, { color: postigo, jitter: 0.04 });
    caja(u - ww / 2 - 0.12, u + ww / 2 + 0.12, y - hh / 2 - 0.12, y - hh / 2, vt, vt + 0.16, { color: ZOCALO });
  };
  const nv = Math.max(1, Math.round(c.w / 2.4)), du = Math.floor(R() * nv);
  for (let i = 0; i < nv; i++) {
    const u = -hw + c.w * (i + 0.5) / nv;
    if (i === du) puerta(u);
    else if (c.soportal) caja(u - 0.35, u + 0.35, 1.3, 2.2, vf, vf + 0.05, { color: DARKWIN });
    else caja(u - 0.32, u + 0.32, 1.4, 2.2, vf, vf + 0.05, { color: DARKWIN });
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
  // la fachada de atrás: un ventanuco por piso y, en algunas, la puerta del corral
  for (let i = 0; i < Math.max(1, Math.round(c.w / 3.2)); i++) {
    const u = -hw + c.w * (i + 0.5) / Math.max(1, Math.round(c.w / 3.2)) + (R() - 0.5) * 0.6, vb0 = -c.d;
    const hueco = (y0: number, y1: number, ww: number, col: number) => caja(u - ww / 2, u + ww / 2, y0, y1, vb0 - 0.05, vb0, { color: col });
    if (i === 0 && R() < 0.6) { caja(u - 0.62, u + 0.62, 0.6, 2.6, vb0 - 0.06, vb0, { color: ZOCALO }); hueco(0.6, 2.45, 0.95, 0x6e4630); }
    else hueco(1.5, 2.1, 0.45, DARKWIN);
    if (c.pisos === 2) hueco(H1 + 1.0, H1 + 1.6, 0.5, DARKWIN);
  }
  if (c.entramado && c.pisos === 2) {                            // entramado de madera en el piso alto
    const n = Math.max(2, Math.round(c.w / 1.3));
    // todo bajo la línea del tejado (h - 8 cm): lo que entra en las canales asoma a trozos
    for (let i = 0; i <= n; i++) { const u = -hw + 0.06 + (c.w - 0.12) * i / n; caja(u - 0.07, u + 0.07, H1 + 0.18, h - 0.08, vt, vt + 0.06, madera); }
    caja(-hw, hw, h - 0.22, h - 0.08, vt, vt + 0.07, madera);
    for (const s of [-1, 1]) beam(S, P(s * (hw - 0.1), H1 + 0.2, vt + 0.04), P(s * (hw - c.w / n + 0.1), h - 0.15, vt + 0.04), 0.06, 0.1, { ...madera, t0: c.t0, side: f });
  }
  if (c.escudo) {                                                 // las armas de la villa sobre el portal del concejo
    const p = P(0, H1 + 1.5, vt + 0.06);
    S.add(BOXN, Mx(p.x, p.y, p.z, 0.8, 0.95, 0.12, c.ang), { color: 0xb33a2c, t0: c.t0 });
    S.add(BOXN, Mx(p.x + f.x * 0.06, p.y + 0.05, p.z + f.z * 0.06, 0.45, 0.55, 0.06, c.ang), { color: GOLD, t0: c.t0 });
  }
  // el tejado: dos faldones de teja con alero, los hastiales y la cumbrera
  const tg = 0.5, vo = vt + 0.5, vb = -c.d - 0.5, vr = (vo + vb) / 2, rise = (vo - vr) * tg, ye = h - 0.5 * tg;
  const [va, vd] = c.vuela ?? [0.3, 0.3], ua = -hw - va, ud = hw + vd;
  const teja: Pieza = { color: R() < 0.5 ? TILE : 0xc4603e, t0: c.t0 + 0.2 };
  faldon(P(ua, ye, vo), P(ud, ye, vo), P(ua, ye + rise, vr), () => Math.hypot(vo - vr, rise), () => c.t0 + 0.2, teja, 1);
  faldon(P(ud, ye, vb), P(ua, ye, vb), P(ud, ye + rise, vr), () => Math.hypot(vo - vr, rise), () => c.t0 + 0.2, teja, 1);
  arista(P(ua - 0.02, ye + rise, vr), P(ud + 0.02, ye + rise, vr), c.t0 + 0.2, { color: TILE_D }, 0.3);
  for (const s of [-1, 1]) S.tri(P(s * hw, h, vt), P(s * hw, h, -c.d), P(s * hw, ye + rise, vr), { color: muro, t0: c.t0 });
  if (R() < 0.7) {                                                // la chimenea, en el faldón de atrás
    const u = (R() - 0.5) * c.w * 0.6, v = vr - 1.2, p = P(u, 0, v), y0 = ye + (v - vb) * tg - 0.3, y1 = ye + rise + 0.9;
    box(S, p.x - 0.3, y0, p.z - 0.3, p.x + 0.3, y1, p.z + 0.3, { color: muro, t0: c.t0 });
    box(S, p.x - 0.38, y1, p.z - 0.38, p.x + 0.38, y1 + 0.14, p.z + 0.38, { color: 0x8f8270, t0: c.t0 });
    humo(new V3(p.x, y1 + 0.2, p.z), c.t0, c.t1 ?? 1e4);         // el humo del hogar, en los episodios (vida.ts)
  }
  if (c.t1 !== undefined) for (let i = 1; i < S.T.length; i += 2) S.T[i] = Math.min(S.T[i], c.t1);   // el elemento es solo esta casa
  FRENTES.push({ c, f, l, vf, vt });
  S.elemento(antes);
}

// ---------- árboles ----------
// Un árbol de la villa (src/serie/arboles.ts), vivo: su propia malla, que el viento dobla en los episodios (vida.ts,
// viento.ts). `s` es la escala de antes: el alto sale de ahí (un olmo de s = 2,2 mide 15 m), y la forma, de la especie;
// modelo: si es uno hecho en Blender (modelos.ts), ése.
const ALTO_POR_S = { olmo: 7, encina: 3.9, chopo: 8.5, almendro: 3.2 } as const;
export function arbol(x: number, z: number, tipo: 'olmo' | 'encina' | 'chopo' | 'almendro', s = 1, t0 = -1e4, modelo?: string) {
  const flex = tipo === 'encina' ? 0.6 : tipo === 'chopo' ? 1.3 : 1;
  if (modelo) { vivo(arbolVivo((b) => armarModelo(b, modelo, tipo, 0, 0, 'verano', { t0 }, 0.6), x, 0, z, MODELOS[modelo].alto, flex)); return; }
  const P = plan(tipo, ALTO_POR_S[tipo] * s, Math.round(x * 97 + z * 31));
  vivo(arbolVivo((b) => { armarTronco(b, P, 0, 0, { t0 }); armarCopa(b, P, new V3(0, 0, 0), 'verano', { t0 }); }, x, 0, z, P.alto, flex));
}

// ---------- la plaza: el rollo, la fuente y el mercado ----------
function rollo(x: number, z: number, t0: number) {
  const o: Pieza = { color: 0xd8c39a, kind: Kind.Liso, t0 };
  for (let k = 0; k < 3; k++) S.add(new THREE.CylinderGeometry(1.7 - 0.45 * k, 1.7 - 0.45 * k, 0.3, 8), Mx(x, 0.15 + 0.3 * k, z, 1, 1, 1, Math.PI / 8), o);
  S.add(new THREE.CylinderGeometry(0.28, 0.32, 4.2, 8), Mx(x, 0.9 + 2.1, z), o);
  S.add(new THREE.CylinderGeometry(0.45, 0.3, 0.4, 8), Mx(x, 5.3, z), o);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) beam(S, new V3(x, 5.25, z), new V3(x + a * 0.85, 5.35, z + b * 0.85), 0.16, 0.16, o);
  S.add(new THREE.ConeGeometry(0.4, 0.9, 8), Mx(x, 5.95, z), o);
  S.add(ICO, Mx(x, 6.5, z, 0.16, 0.16, 0.16), { ...o, color: GOLD });
}
function fuente(x: number, z: number, t0: number) {
  const o: Pieza = { color: 0xcdbb97, kind: Kind.Silleria, t0 };
  S.add(new THREE.CylinderGeometry(2.0, 2.1, 0.75, 12), Mx(x, 0.375, z), o);
  S.add(new THREE.CylinderGeometry(1.75, 1.75, 0.05, 12), Mx(x, 0.72, z), { color: 0x6f9fd0, t0 });
  S.add(new THREE.CylinderGeometry(0.3, 0.38, 2.0, 8), Mx(x, 1.0, z), { ...o, kind: Kind.Liso });
  S.add(new THREE.CylinderGeometry(0.7, 0.3, 0.3, 8), Mx(x, 2.1, z), { ...o, kind: Kind.Liso });
  S.add(ICO, Mx(x, 2.45, z, 0.22, 0.22, 0.22), { ...o, kind: Kind.Liso });
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) beam(S, new V3(x + a * 0.3, 1.5, z + b * 0.3), new V3(x + a * 0.62, 1.42, z + b * 0.62), 0.07, 0.07, { color: 0x8f8270, t0 });   // caños
}
// un puesto del mercado: cuatro palos, un toldo de color y lo que se vende sobre la tabla
function puesto(x: number, z: number, ang: number, toldo: number, t0: number) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (u: number, y: number, v: number) => new V3(x + c * u + s * v, y, z - s * u + c * v);
  const m: Pieza = { color: WOOD, kind: Kind.Madera, t0 };
  for (const [u, v] of [[-1.3, -0.8], [1.3, -0.8], [-1.3, 0.8], [1.3, 0.8]]) beam(S, P(u, 0, v), P(u, v < 0 ? 2.5 : 2.1, v), 0.1, 0.1, m);
  S.quad(P(-1.5, 2.5, -1.0), P(1.5, 2.5, -1.0), P(1.5, 2.05, 1.15), P(-1.5, 2.05, 1.15), { color: toldo, t0 });
  S.add(BOXN, Mx(...P(0, 0.85, 0.2).toArray(), 2.5, 0.08, 1.1, ang), m);
  for (const [u, col] of [[-0.8, 0xe6a94a], [0, 0x8fb35a], [0.8, 0xc65a4a]] as const) {
    S.add(BOXN, Mx(...P(u, 0.97, 0.2).toArray(), 0.6, 0.16, 0.5, ang), { color: WOOD2, kind: Kind.Madera, t0 });
    for (let k = 0; k < 4; k++) S.add(ICO, Mx(...P(u - 0.15 + 0.3 * (k % 2), 1.1, 0.08 + 0.24 * (k >> 1)).toArray(), 0.1, 0.1, 0.1), { color: col, jitter: 0.08, t0 });
  }
}

// ---------- el cementerio del atrio ----------
function tumbas(x0: number, x1: number, z0: number, z1: number, t0: number, t1: number) {
  // (las mismas llamadas al azar de la villa que antes, para que lo que viene después salga igual; el detalle de cada
  // sepultura sale de su propio azar)
  for (let x = x0; x < x1; x += 1.6 + R() * 0.5) for (let z = z0; z < z1; z += 2.6 + R() * 0.4) {
    if (R() < 0.25) continue;
    const t = t0 + R() * (t1 - t0), giro = (R() - 0.5) * 0.1;
    R();
    sepultura(x, z, Math.PI / 2 + giro, rngOf(Math.round(x * 131 + z * 17)), t);
  }
}
function crucero(x: number, z: number, t0: number) {
  const o: Pieza = { color: 0xd8c39a, t0 };
  for (let k = 0; k < 3; k++) box(S, x - 1.1 + 0.3 * k, 0.25 * k, z - 1.1 + 0.3 * k, x + 1.1 - 0.3 * k, 0.25 * (k + 1), z + 1.1 - 0.3 * k, o);
  beam(S, new V3(x, 0.75, z), new V3(x, 4.2, z), 0.26, 0.26, o);
  beam(S, new V3(x, 3.6, z - 0.6), new V3(x, 3.6, z + 0.6), 0.2, 0.22, o);
  beam(S, new V3(x, 4.2, z), new V3(x, 4.5, z), 0.16, 0.16, o);
}

// ---------- el campo: huertas, viñas, trigo y el camino ----------
function surcos(x0: number, x1: number, z0: number, z1: number, color: number, linea: number, paso: number, t0: number, alto = 0.06) {
  box(S, x0, 0, z0, x1, alto, z1, { color, t0 });
  for (let x = x0 + paso / 2; x < x1; x += paso) box(S, x - paso * 0.18, alto, z0 + 0.3, x + paso * 0.18, alto + 0.05, z1 - 0.3, { color: linea, t0 });
}
function vina(x0: number, x1: number, z0: number, z1: number, t0: number) {
  box(S, x0, 0, z0, x1, 0.05, z1, { color: 0xc8a473, t0 });
  for (let x = x0 + 0.8; x < x1 - 0.4; x += 1.6) for (let z = z0 + 0.8; z < z1 - 0.4; z += 1.4) {
    beam(S, new V3(x, 0.05, z), new V3(x, 0.45, z), 0.1, 0.1, { color: 0x7d5a3c, t0 });
    S.add(ICO, Mx(x, 0.6, z, 0.42, 0.3, 0.42, R() * 3), { color: R() < 0.5 ? 0x6f9a3c : 0x7fa848, t0 });
  }
}
function tapia(pts: [number, number][], alto: number, t0: number, color = 0xd2bd94) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = new V3(pts[i][0], alto / 2, pts[i][1]), b = new V3(pts[i + 1][0], alto / 2, pts[i + 1][1]);
    beam(S, a, b, 0.45, alto, { color, kind: Kind.Silleria, t0 });
    beam(S, a.clone().setY(alto + 0.05), b.clone().setY(alto + 0.05), 0.55, 0.1, { color: 0xc4b089, t0 });
  }
}

const ALDEA: Casa[] = [];
export function construirVilla(trazaAtrio: number) {
  // ---------- el suelo ----------
  S.elemento('villa/suelo', 'El suelo de la plaza, el atrio y las calles');
  box(S, -47, 0, -24, -16.2, 0.04, 22, { color: SUELO_PLAZA });                                   // la plaza
  box(S, -16.2, 0, -16.5, 27, 0.05, 15.5, { color: 0xcdb68c, kind: Kind.Losas, t0: trazaAtrio });   // el atrio enlosado
  box(S, -14, 0, -24, 22, 0.035, -16.5, { color: 0xb9a57a, t0: 1205 });                            // el cementerio, de tierra
  box(S, -18, 0, 22, 27, 0.03, 26.5, { color: 0xd3bd92 });                                         // la calle del sur
  box(S, 27, 0, 18, 40, 0.03, 22, { color: 0xd3bd92 });                                            // el camino de la cantera
  for (const z of [19.2, 20.8]) box(S, 27, 0.03, z - 0.15, 40, 0.04, z + 0.15, { color: 0xbfa476 });

  // ---------- la plaza mayor: soportales al norte y al oeste ----------
  // una fila de casas pegadas: los tejados vuelan solo en las puntas libres de la fila (libre: [al empezar, al terminar])
  const fila = (x0: number, x1: number, fijo: number, ang: number, eje: 'x' | 'z', o: Partial<Casa>, sop: (u: number) => boolean, libre: [boolean, boolean] = [true, true]) => {
    const l = new V3(Math.cos(ang), 0, -Math.sin(ang)), crece = eje === 'x' ? l.x > 0 : l.z > 0;   // ¿+u apunta hacia donde sigue la fila?
    for (let u = x0; u < x1 - 3;) {
      const w = Math.min(x1 - u, 5.5 + R() * 2.5), m = u + w / 2, dos = R() < 0.8, primera = u === x0, ultima = u + w >= x1 - 3;
      const antes = primera && libre[0] ? 0.3 : 0, despues = ultima && libre[1] ? 0.3 : 0;
      const entramado = dos && R() < 0.4, balcon = dos && R() < 0.5, t0 = dos ? 1300 + R() * 130 : 1185 + R() * 60;   // en este orden: el azar
      casa({ x: eje === 'x' ? m : fijo, z: eje === 'x' ? fijo : m, ang, w, d: 8, pisos: dos ? 2 : 1, soportal: dos && sop(m), entramado, balcon, t0, vuela: crece ? [antes, despues] : [despues, antes], ...o });
      // donde va una casa de la villa, antes hubo una casa baja de la aldea, más angosta y suelta, que se derriba para hacerla
      if (dos) ALDEA.push({ x: eje === 'x' ? m : fijo, z: eje === 'x' ? fijo : m, ang, w: w - 1.2, d: 6, pisos: 1, t0: RA() < 0.6 ? 1170 : 1196 + RA() * 110, t1: t0 - 0.5,
        id: 'villa/aldea-' + (ALDEA.length + 1), nombre: 'Una casa de la aldea' });
      u += w;
    }
  };
  fila(-41, -18, -24, 0, 'x', {}, (m) => m < -21);                      // al norte, mirando al sur
  fila(-19, -4.5, -41.5, Math.PI / 2, 'z', {}, () => true, [true, false]);   // al oeste, mirando al este; al medio, el concejo
  fila(4.5, 19, -41.5, Math.PI / 2, 'z', {}, () => true, [false, true]);
  // la casa del concejo, con su escudo (ficción verosímil: no hay una documentada antes de 1438, la-aldea.md)
  casa({ x: -41.5, z: 0, ang: Math.PI / 2, w: 9, d: 8, pisos: 2, soportal: true, escudo: true, balcon: true, t0: 1395, vuela: [0, 0] });
  fila(-40, -18, 22, Math.PI, 'x', {}, () => false);                    // al sur, sin soportal
  // las calles de alrededor de la iglesia
  fila(-12, 24, 26.5, Math.PI, 'x', { d: 7 }, () => false);             // al sur, frente a la iglesia
  fila(-10, 18, -26, 0, 'x', { d: 7 }, () => false);                    // al norte, detrás del cementerio
  S.elemento('villa/plaza', 'La plaza: el rollo, la fuente y el mercado');
  rollo(-29, 6, 1392);
  fuente(-24, -13, 1330);
  for (const [x, z, a, c] of [[-35, 10, 0.1, 0xe8b74a], [-31.5, 13.5, -0.2, 0xc65a4a], [-36.5, 15.5, 0.25, 0x6c8fc4], [-27.5, 15.8, 0, 0x8fb35a]] as const) puesto(x, z, a, c, 1420);
  // ---------- el atrio: el pretil, el olmo del concejo, el crucero y el cementerio ----------
  S.elemento('villa/atrio', 'El atrio: el pretil, el olmo, el crucero y el cementerio');
  tapia([[-14, -16.5], [-14, -24], [22, -24], [22, -16.5]], 1.0, 1210);
  arbol(-11, 18.6, 'olmo', 2.2, 1250, 'olmo-2');                     // el de Blender (la prueba del 23-nov): 16 m de alto
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; S.add(BOXN, Mx(-11 + 1.4 * Math.cos(a), 0.22, 18.6 + 1.4 * Math.sin(a), 0.9, 0.44, 0.45, -a + Math.PI / 2), { color: 0xd2bd94, t0: 1260 }); }
  crucero(-20, 9, 1420);
  tumbas(-12.5, 20, -23, -17, 1205, 1497);
  // ---------- árboles y campo ----------
  S.elemento('villa/campo', 'Los árboles y el campo');
  // a escala real (Nico, 23-nov: «es importante que todo tenga escalas correctas»): olmo de 15 m, encina de 8 a 10,
  // chopo de 20, almendro de 5. Los chopos, al noreste, junto a la viña: más al sur taparían la cabecera
  for (const [x, z, t, s] of [[-25, -19.5, 'olmo', 2.1], [-44, -30, 'almendro', 1.7], [-14.5, -31, 'encina', 2.4], [21, -31, 'encina', 2.3], [28.4, -17, 'chopo', 2.4],
    [28.4, -23.5, 'chopo', 2.2], [28.4, -30, 'chopo', 2.5], [28.4, -10.5, 'chopo', 2.3], [-46, 28, 'encina', 2.5], [-6, 33, 'almendro', 1.6], [14, 33, 'almendro', 1.7],
    [31, 34, 'almendro', 1.6]] as const) arbol(x, z, t, s);
  vina(30, 39.5, -34, -14, 1200);
  surcos(30, 39.5, -12, 8, 0xd9b55a, 0xe8c76c, 0.9, 1180);                 // trigo
  surcos(30, 39.5, 10, 17, 0x9a6b45, 0x86593a, 1.0, 1180, 0.04);           // barbecho arado
  surcos(-8, 10, 29, 35.5, 0x8c5e3c, 0x7fb153, 0.7, 1240, 0.08);          // huerta
  tapia([[-8.5, 28.8], [-8.5, 35.8], [10.5, 35.8], [10.5, 28.8]], 0.9, 1240);
  // ---------- matas, flores y piedras en lo que queda de pasto ----------
  S.elemento('villa/pasto', 'Las matas, las flores y las piedras');
  const OCUPADO = [[-50, -24, -16, 22.5], [-16.5, -17, 27.5, 16], [-14.5, -24.5, 22.5, -16], [-41.5, -33, -17.5, -23.5], [-50, -20, -41, 20],
    [-41, 21.5, -17.5, 30.5], [-12.5, 22, 24.5, 34], [-10.5, -34, 18.5, -23.5], [29.5, -34.5, 40, 17.5], [-9, 28.3, 11, 36.3], [26.5, 17.5, 40, 22.5]];
  const MATA = new THREE.ConeGeometry(0.1, 0.5, 3).toNonIndexed(), PIEDRA = new THREE.DodecahedronGeometry(0.24, 0);
  const FLOR = [0xfbf6ea, 0xf5cd4f, 0xee93ad, 0xb9a3ec];
  for (let i = 0; i < 900; i++) {
    const x = -49.5 + R() * 89, z = -35.5 + R() * 71;
    if (OCUPADO.some(([a, b, c, d]) => x > a && x < c && z > b && z < d)) continue;
    const r = R();
    if (r < 0.55) for (let k = 0; k < 3; k++) S.add(MATA, MxE(x + (R() - 0.5) * 0.3, 0.2, z + (R() - 0.5) * 0.3, (R() - 0.5) * 0.6, R() * 3, (R() - 0.5) * 0.6), { color: 0x6b9a45, jitter: 0.06 });
    else if (r < 0.88) { const c = FLOR[Math.floor(R() * 4)]; for (let k = 0; k < 3; k++) { const fx = x + (R() - 0.5) * 0.7, fz = z + (R() - 0.5) * 0.7; box(S, fx - 0.1, 0, fz - 0.1, fx + 0.1, 0.18, fz + 0.1, { color: c }); } }
    else S.add(PIEDRA, Mx(x, 0.06, z, 1.2, 0.6, 1.2, R() * 3), { color: 0xd3cbbd, jitter: 0.04 });
  }
  // ---------- la aldea: las casas bajas que había antes que las de la villa (el prólogo, episodio 0) ----------
  // Van al final y con su propio azar, para que la villa de 1500 salga igual que sin ellas.
  const r0 = R; R = rngOf(1195);
  for (const c of ALDEA) casa(c);
  R = r0;
  enseres();
}

// ---------- los enseres de las puertas y los carros (Nico, 23-nov: «agrega un poco más de detalle a todo») ----------
// A la puerta de algunas casas, un poyo de piedra, un montón de leña o una tinaja; y algunos carros. Con su propio azar.
const TINAJA = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.18, 0), new THREE.Vector2(0.32, 0.25), new THREE.Vector2(0.36, 0.5), new THREE.Vector2(0.28, 0.78), new THREE.Vector2(0.17, 0.86), new THREE.Vector2(0.19, 0.92), new THREE.Vector2(0, 0.92)], 9);
const TRONCO = new THREE.CylinderGeometry(0.11, 0.11, 1, 6).toNonIndexed();
function enseres() {
  crucero(3.5, -20.3, 1215);                                       // la cruz del cementerio, en medio de las sepulturas
  const E = rngOf(1437);
  for (const { c, f, l, vf, vt } of FRENTES) {
    const t0 = c.t0 + 0.3, t1 = c.t1 ?? 1e4, o = (extra: Pieza): Pieza => ({ t0, t1, ...extra });
    const lado = (E() < 0.5 ? -1 : 1) * (c.w / 2 - 0.9), base = new V3(c.x, 0, c.z).addScaledVector(l, lado).addScaledVector(f, (c.soportal ? vf : vt) + 0.35);
    const r = E();
    if (r < 0.35) box(S, base.x - 0.6 * Math.abs(l.x) - 0.2 * Math.abs(f.x), 0, base.z - 0.6 * Math.abs(l.z) - 0.2 * Math.abs(f.z), base.x + 0.6 * Math.abs(l.x) + 0.2 * Math.abs(f.x), 0.42, base.z + 0.6 * Math.abs(l.z) + 0.2 * Math.abs(f.z), o({ color: 0xcdbb97, kind: Kind.Silleria }));
    else if (r < 0.6) {                                            // la leña, apilada contra la pared
      for (let k = 0; k < 7; k++) {
        const fila = k < 3 ? 0 : k < 5 ? 1 : 2, i = k < 3 ? k : k < 5 ? k - 3 : 0, y = 0.11 + fila * 0.19, u = (i - (fila === 0 ? 1 : fila === 1 ? 0.5 : 0)) * 0.22;
        const p = base.clone().addScaledVector(f, -0.1 + u);
        S.add(TRONCO, new THREE.Matrix4().makeTranslation(p.x, y, p.z).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(l.x, l.z))).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), o({ color: E() < 0.5 ? 0x8a6040 : 0x9a7050, kind: Kind.Madera }));
      }
    } else if (r < 0.8) S.add(TINAJA, Mx(base.x, 0, base.z, 1, 1, 1), o({ color: 0xb8704a, jitter: 0.05 }));
  }
  // los carros: dos ruedas, la caja y las varas
  for (const [x, z, ang, t0] of [[-22, 19.5, 0.3, 1300], [-44, -10, 1.6, 1350], [24, 21, -0.1, 1200], [-30.5, 9, 2.2, 1420]] as const) {
    const ca = Math.cos(ang), sa = Math.sin(ang), P = (u: number, y: number, v: number) => new V3(x + ca * u + sa * v, y, z - sa * u + ca * v);
    const o: Pieza = { color: WOOD, kind: Kind.Madera, t0, jitter: 0.05 };
    for (const v of [-0.75, 0.75]) S.add(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 10), new THREE.Matrix4().makeTranslation(P(0, 0.55, v).x, 0.55, P(0, 0.55, v).z).multiply(new THREE.Matrix4().makeRotationY(ang)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), { ...o, color: WOOD2 });
    const m = P(0, 0.78, 0);
    S.add(BOXN, Mx(m.x, 0.78, m.z, 1.9, 0.16, 1.3, ang), o);
    for (const v of [-0.62, 0.62]) S.add(BOXN, Mx(P(0, 1, v).x, 1.0, P(0, 1, v).z, 1.9, 0.32, 0.06, ang), o);
    for (const v of [-0.35, 0.35]) beam(S, P(0.9, 0.78, v), P(2.6, 0.2, v), 0.08, 0.08, { ...o, color: WOOD2 });
  }
}

// ---------- la tierra de alrededor ----------
// Lo que hay más allá de la maqueta, hasta 330 m: campos de trigo, de cebada, barbechos, viñas y prados en parcelas, con
// encinas sueltas y en manchas, y los caminos que siguen. Solo para los episodios (la maqueta del visor sigue siendo una
// maqueta): sin esto, los planos de lejos muestran el negro de afuera. Lo que se siembra es lo de la tierra de
// Torrelaguna (cereal y viña, la-tierra-de-toledo.md); el reparto de las parcelas es de trabajo.
export function construirTierra() {
  const T = rngOf(330), L = 330;
  box(S, -L, -0.6, -L, L, -0.012, L, { color: GRASS_LEJOS, kind: Kind.Pasto });
  const dentro = (x0: number, z0: number, x1: number, z1: number) => x1 > -52 && x0 < 42 && z1 > -38 && z0 < 38;
  // la sierra al norte y al oeste (la villa está «al pie de la sierra»), que sube desde los 100 m; cerca, todo llano
  const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  const alto = (x: number, z: number) => {
    // a escala: las primeras lomas de la sierra, de 20 a 35 m sobre la villa a 200-330 m (la sierra de verdad, con sus
    // 1.500 m, queda a kilómetros y no entra en el cuadro)
    const norte = sm((-z - 120) / 170), oeste = 0.7 * sm((-x - 160) / 150), k = Math.max(norte, oeste);
    if (k <= 0) return 0;
    const borde = sm((L - Math.abs(x)) / 25) * sm((L - Math.abs(z)) / 25);
    return k * borde * (22 + 8 * Math.sin(x * 0.017 + z * 0.011 + 1) + 5 * Math.sin(x * 0.049 - z * 0.031) + 2 * Math.sin(x * 0.13 + z * 0.09));
  };
  // el arroyo, al este, de norte a sur, con chopos en las orillas
  const arroyo = (z: number) => 78 + 16 * Math.sin(z * 0.019) + 6 * Math.sin(z * 0.07);
  const ocupado = (x: number, z: number, m = 0) => alto(x, z) > 0.3 || Math.abs(x - arroyo(z)) < 7 + m;
  const CAMPOS = [0xd9b55a, 0xcfa94e, 0xe2c46e, 0x9a6b45, 0x8c5e3c, 0x8fb35a, 0x9cbf5f, 0xc8a473];
  // las hazas, a escala: de 50 a 90 m por 35 a 60 (media hectárea a hectárea y media); los surcos, a un metro
  for (let x = -L; x < L; x += 72) for (let z = -L; z < L; z += 48) {
    const x0 = x + T() * 6, z0 = z + T() * 5, x1 = x + 72 - 1.5 - T() * 14, z1 = z + 48 - 1.5 - T() * 10;
    if (dentro(x0 - 2, z0 - 2, x1 + 2, z1 + 2)) continue;
    const r = T(), c = CAMPOS[Math.floor(T() * CAMPOS.length)], tapia = T() < 0.3;
    if (r < 0.12 || ocupado(x0, z0) || ocupado(x1, z1) || ocupado(x0, z1) || ocupado(x1, z0)) continue;   // prado, sierra o arroyo
    box(S, x0, -0.012, z0, x1, 0.02, z1, { color: c, jitter: 0.04 });
    if (c === 0xc8a473) for (let zz = z0 + 1; zz < z1 - 0.5; zz += 2) box(S, x0 + 0.5, 0.02, zz - 0.3, x1 - 0.5, 0.55, zz + 0.3, { color: 0x6f9a3c, jitter: 0.04 });   // las hileras de la viña, a 2 m
    else if (c !== 0x9a6b45 && c !== 0x8c5e3c) for (let zz = z0 + 0.55; zz < z1 - 0.3; zz += 1.1) box(S, x0 + 0.3, 0.02, zz - 0.05, x1 - 0.3, 0.05, zz + 0.05, { color: new THREE.Color(c).multiplyScalar(0.9).getHex() });   // los surcos
    if (tapia) {                                                               // una pared de piedra seca, al sur y al este
      box(S, x0 - 0.6, 0, z1 + 0.25, x1 + 0.6, 0.65, z1 + 0.7, { color: 0xc9bc9e, kind: Kind.Silleria, jitter: 0.05 });
      box(S, x1 + 0.25, 0, z0 - 0.6, x1 + 0.7, 0.65, z1 + 0.7, { color: 0xc9bc9e, kind: Kind.Silleria, jitter: 0.05 });
    }
  }
  // la sierra: una malla de caras planas, verde abajo (encinar y monte), parda arriba y con la roca clara en lo alto
  const PASO = 15;
  for (let x = -L; x < L; x += PASO) for (let z = -L; z < L; z += PASO) {
    const h = [alto(x, z), alto(x + PASO, z), alto(x + PASO, z + PASO), alto(x, z + PASO)];
    if (Math.max(...h) < 0.2) continue;
    const p = [new V3(x, h[0] - 0.02, z), new V3(x + PASO, h[1] - 0.02, z), new V3(x + PASO, h[2] - 0.02, z + PASO), new V3(x, h[3] - 0.02, z + PASO)];
    for (const [a, b, c] of [[0, 2, 1], [0, 3, 2]]) {
      const y = (p[a].y + p[b].y + p[c].y) / 3, j = T();
      const col = y < 18 ? (j < 0.5 ? 0x6f8f4a : 0x7d9a52) : y < 45 ? (j < 0.5 ? 0x8a8a5a : 0x7a7f52) : y < 70 ? 0x9c9384 : 0xb8ae9c;
      S.tri(p[a], p[b], p[c], { color: col, jitter: 0.04 });
    }
    if (h[0] > 1 && T() < 0.5) {                                              // encinas en la falda
      const xx = x + T() * PASO, zz = z + T() * PASO, yy = alto(xx, zz);
      arbolEntero(S, plan('encina', 6.5 + T() * 3, Math.round(xx * 3 + zz * 17), true), xx, zz, 'verano', {}, yy - 0.2);
    }
  }
  // el arroyo y sus chopos
  for (let z = -L; z < L; z += 6) {
    const xa = arroyo(z), xb = arroyo(z + 6);
    beam(S, new V3(xa, 0.01, z), new V3(xb, 0.01, z + 6), 3.2, 0.03, { color: 0x86aecb, side: new V3(1, 0, 0) });
    if (alto(xa, z) > 0.3) continue;
    for (const s of [-1, 1]) if (T() < 0.45) {                                // chopos de 18 a 24 m
      const x = xa + s * (4 + T() * 2);
      arbolEntero(S, plan('chopo', 18 + T() * 6, Math.round(x * 11 + z * 5), true), x, z);
    }
  }
  // las eras, con sus almiares, y dos palomares
  for (const [ex, ez] of [[54, -6], [60, 10], [-64, -14]] as const) {
    S.add(new THREE.CylinderGeometry(7, 7, 0.05, 16), Mx(ex, 0.02, ez), { color: 0xe0cd96 });
    for (let k = 0; k < 2; k++) { const a = T() * 6.3, r = 4.5; S.add(new THREE.ConeGeometry(2.4, 4.8, 9), Mx(ex + r * Math.cos(a), 2.4, ez + r * Math.sin(a)), { color: 0xd9b866, jitter: 0.05 }); }   // almiares de unos 5 m
  }
  for (const [px, pz] of [[66, -24], [-72, 34]] as const) {
    // un palomar redondo de unos 8 m de ancho y 6 de alto, con su alero y los agujeros de las palomas
    S.add(new THREE.CylinderGeometry(3.8, 4.0, 5.2, 14), Mx(px, 2.6, pz), { color: 0xe8dcc0, kind: Kind.Liso });
    S.add(new THREE.CylinderGeometry(3.95, 3.95, 0.25, 14), Mx(px, 4.0, pz), { color: 0xcdbb97 });
    S.add(new THREE.ConeGeometry(4.4, 2.0, 14), Mx(px, 6.2, pz), { color: TILE, kind: Kind.Teja });
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; S.add(BOXN, Mx(px + 3.85 * Math.cos(a), 4.5, pz + 3.85 * Math.sin(a), 0.2, 0.2, 0.2, -a), { color: DARKWIN }); }
  }
  // los caminos: el de la cantera sigue al este, otro sale al oeste desde la plaza y otro al norte
  box(S, 40, -0.012, 18, L, 0.03, 22, { color: 0xd3bd92 });
  box(S, -L, -0.012, -1.6, -50, 0.03, 1.6, { color: 0xd3bd92 });
  box(S, -30, -0.012, -L, -26.5, 0.03, -36, { color: 0xd3bd92 });
  // encinas: sueltas en los campos y en manchas
  // encinas a escala: de 7 a 10 m de alto (arboles.ts, de lejos: menos racimos)
  const encina = (x: number, z: number, s: number) => {
    if (ocupado(x, z, -3)) return;
    arbolEntero(S, plan('encina', 7.8 * s, Math.round(x * 13 + z * 7), true), x, z);
  };
  for (let k = 0; k < 150; k++) {
    const x = (T() * 2 - 1) * L, z = (T() * 2 - 1) * L;
    if (dentro(x - 3, z - 3, x + 3, z + 3) || Math.abs(z - 20) < 4 || Math.abs(x + 28) < 4) continue;
    encina(x, z, 0.8 + T() * 0.5);
  }
  for (const [cx, cz] of [[-150, -120], [120, -170], [180, 120], [-200, 160], [60, 230]]) for (let k = 0; k < 40; k++) encina(cx + (T() - 0.5) * 60, cz + (T() - 0.5) * 50, 0.9 + T() * 0.4);
}
