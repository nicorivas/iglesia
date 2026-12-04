// Levantar una casa sorteada (planear.ts): los muros de lo que sean, con su zócalo y sus esquinas; el piso alto, a ras, en
// saledizo sobre canes o con solana; la puerta y los huecos donde dijo el plan; el tejado de dos aguas, con limatesa en un
// costado libre o con el hastial a la calle; la chimenea, o el humo entre las tejas. En la plaza, el soportal: el piso bajo
// metido 2,3 m y el alto sobre pies derechos con sus zapatas (o columnas de piedra, en la casa principal).
//
// Los muros llevan su aparejo en la geometría, sin texturas (el estilo de la serie: el detalle sale de la luz y la
// sombra): el tapial, las líneas de sus cajones; la mampostería, piedras sueltas que asoman; el aparejo toledano, las
// verdugadas de ladrillo; el entramado, sus maderos, que no cruzan las ventanas.
//
// Devuelve el Frente de siempre (casa.ts), para lo que se arrima a la puerta (enseres.ts) y lo del pie de la fachada.
import * as THREE from 'three';
import { Builder, Pieza, beam, box } from '../../../motor/geometria';
import { Kind } from '../../../motor/material';
import { V3, rngOf } from '../../../motor/util';
import { S } from '../../../obra/escena';
import { DARKWIN } from '../../../obra/paleta';
import { faldon } from '../../adorno';
import { humo } from '../../vida';
import { mercancia } from '../../mercado';
import { zarcera } from '../enseres';
import { altoVerdugada, machon, verdugada } from '../aparejo';
import { Marco } from '../marco';
import { LOSA, ZOCALO, type Casa, type Frente } from '../casa';
import type { Hueco, PlanCasa } from './planear';
import type { Muro } from './recetas';

const OSCURO = 0x2a2420, HIERRO = 0x3a3430, SILLAR = 0xd6c6a2, ARMAS = [0xb33a2c, 0xe0b44a];
const DE_FRENTE = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
const oscuro = (c: number, k = 0.86) => new THREE.Color(c).multiplyScalar(k).getHex();

export function armarCasa(p: PlanCasa, b: Builder = S, conHumo = true): Frente {
  const L = p.lote, w = L.w, hw = w / 2, d = L.d, t0 = L.t0, { H1, h } = p;
  const D = rngOf(Math.round(L.x * 53 + L.z * 97) + 31);          // el azar del aparejo (no cambia lo que se sorteó)
  const m = new Marco(L.x, L.z, L.ang, b), i0 = b.T.length;
  const caja = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, o: Pieza) => m.caja(u0, u1, y0, y1, v0, v1, { t0, ...o });
  const madera: Pieza = { color: p.madera, kind: Kind.Madera, jitter: 0.04 };
  const vt = p.saledizo, vs = p.solana ? -1.4 : vt;                // el frente del piso alto
  const vf = p.soportal ? -2.3 : 0;                                // y el del bajo
  const mf = vf ? m.hijo(0, vf) : m;                               // la puerta y la tienda van en el frente del bajo
  const cajaF = (u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, o: Pieza) => mf.caja(u0, u1, y0, y1, v0, v1, { t0, ...o });
  const P = p.puerta;
  const topeBajo = p.pisos === 2 ? H1 : h;
  const piedra = (k: Muro) => k === 'mamposteria' || k === 'toledano';
  const vDe = (q: Hueco) => q.piso === 0 || p.pisos === 1 ? vf : vs;   // en qué plano de fachada va un hueco
  // ---------- los muros ----------
  const lienzo = (k: Muro, color: number): Pieza => ({ color, jitter: k === 'mamposteria' ? 0.05 : 0.03 });
  if (p.zocalo) caja(-hw, hw, 0, p.zocalo, -d, vf + 0.03, { color: piedra(p.bajo) ? oscuro(p.colorBajo, 0.9) : ZOCALO, kind: Kind.Silleria });
  caja(-hw + 0.02, hw - 0.02, p.zocalo, topeBajo, -d + 0.02, vf, lienzo(p.bajo, p.colorBajo));
  if (p.pisos === 2) {
    caja(-hw + 0.02, hw - 0.02, H1, h, -d + 0.02, vs, lienzo(p.alto, p.colorAlto));
    if (vt > 0) {                                                   // el saledizo: los canes y la carrera sobre ellos
      for (let u = -hw + 0.3; u < hw - 0.2; u += 0.55) caja(u - 0.07, u + 0.07, H1 - 0.2, H1, -0.3, vt + 0.04, madera);
      caja(-hw, hw, H1 - 0.02, H1 + 0.16, vt - 0.14, vt + 0.02, madera);
    } else if (p.soportal) soportal();
    else if (!p.solana) beam(b, m.P(-hw, H1 + 0.06, 0.04), m.P(hw, H1 + 0.06, 0.04), 0.14, 0.18, { ...madera, t0, side: m.f });   // la viga del forjado
    if (p.solana) solana();
  }
  aparejo(p.bajo, p.colorBajo, p.zocalo || 0.15, topeBajo, vf);
  if (p.pisos === 2) aparejo(p.alto, p.colorAlto, H1 + 0.18, h, vs);
  esquinas();

  // ---------- la puerta, la tienda y los huecos ----------
  if (P.clase === 'sencilla') sencilla(P.u, P.w, P.alto); else if (P.clase === 'portada') portada(P.u, P.w, P.alto); else if (P.clase === 'carretera') carretera(P.u, P.w, P.alto); else obrador(P.u, P.w);
  if (p.tienda) tienda(p.tienda.u);
  for (const q of p.huecos) hueco(q);
  for (const u of p.bodega) zarcera(m, { t0 }, u, vf);
  if (p.escudo) escudo(P.u, P.alto);
  if (p.armas) armas();
  atras();

  // ---------- el tejado y la chimenea ----------
  const T = p.tejado, vc = (vt - d) / 2;                            // el tejado cubre de -d a vt (también la solana)
  const fr = T.hastial ? m.hijo(0, vc, Math.PI / 2) : m.hijo(0, vc);
  const largo = T.hastial ? (d + vt) / 2 : hw, ancho = T.hastial ? hw : (d + vt) / 2;
  const cumbrera = tejado(fr, largo, ancho, h, T.tg, T.alero, T.hastial ? [T.alero, T.alero] : T.vuela, T.limas, T.color, p.pisos === 2 ? p.colorAlto : p.colorBajo, t0);
  if (p.chimenea) {
    // en el faldón de atrás, cerca del muro de un costado o en medio
    const cu = p.chimenea.u, cv = -d * 0.62, q = m.P(cu, 0, cv);
    const y0 = cumbrera - (T.hastial ? Math.abs(cu) : Math.abs(cv - vc)) * T.tg - 0.4, y1 = cumbrera + 0.8 + D() * 0.4, color = p.pisos === 2 ? p.colorAlto : p.colorBajo;
    if (p.chimenea.redonda) {
      b.add(new THREE.CylinderGeometry(0.26, 0.3, y1 - y0, 10), new THREE.Matrix4().makeTranslation(q.x, (y0 + y1) / 2, q.z), { color, t0 });
      b.add(new THREE.ConeGeometry(0.42, 0.4, 10), new THREE.Matrix4().makeTranslation(q.x, y1 + 0.2, q.z), { color: T.color, kind: Kind.Teja, t0 });
    } else {
      box(b, q.x - 0.3, y0, q.z - 0.3, q.x + 0.3, y1, q.z + 0.3, { color, t0 });
      box(b, q.x - 0.38, y1, q.z - 0.38, q.x + 0.38, y1 + 0.14, q.z + 0.38, { color: 0x8f8270, t0 });
    }
    if (conHumo && p.humo) humo(new V3(q.x, y1 + 0.25, q.z), t0, L.t1 ?? 1e4);
  } else if (conHumo && p.humo && p.humero) { const q = m.P((D() - 0.5) * w * 0.5, 0, vc); humo(new V3(q.x, cumbrera + 0.1, q.z), t0, L.t1 ?? 1e4); }

  if (L.t1 !== undefined) for (let i = i0 + 1; i < b.T.length; i += 2) b.T[i] = Math.min(b.T[i], L.t1);
  const c: Casa = { x: L.x, z: L.z, ang: L.ang, w, d, pisos: p.pisos, t0, t1: L.t1 };
  return { c, m, vf, vt: vs, H1, h, cumbrera, puertas: [P.u], carretera: P.clase === 'carretera' };

  // ======================================================================================================================
  // el aparejo de un muro, en la fachada (de y0 a y1, en v)
  function aparejo(k: Muro, color: number, y0: number, y1: number, v: number) {
    const huecosEn = (y: number) => [...(v === vf ? [{ u: P.u, w: P.w + 0.2, y0: 0, y1: P.alto + 0.3 }] : []), ...(p.tienda && v === vf ? [{ u: p.tienda.u, w: 2.9, y0: 0, y1: 2.6 }] : []),
      ...p.huecos.filter((q) => vDe(q) === v).map((q) => ({ u: q.u, w: q.w + 0.3, y0: q.y0 - 0.15, y1: q.y1 + 0.15 }))].filter((q) => y > q.y0 && y < q.y1);
    // una línea horizontal que salta los huecos
    // los tramos de una línea horizontal a la altura y, saltando los huecos
    const tramos = (y: number) => {
      const out: [number, number][] = [];
      let u0 = -hw;
      for (const q of huecosEn(y).sort((a, b2) => a.u - b2.u)) { if (q.u - q.w / 2 > u0 + 0.05) out.push([u0, q.u - q.w / 2]); u0 = Math.max(u0, q.u + q.w / 2); }
      if (hw > u0 + 0.05) out.push([u0, hw]);
      return out;
    };
    const linea = (y: number, alto: number, o: Pieza, sale = 0.025) => { for (const [a, c] of tramos(y + alto / 2)) caja(a, c, y, y + alto, v, v + sale, o); };
    const libreEn = (u: number, y: number, r = 0.3) => huecosEn(y).every((q) => Math.abs(u - q.u) > q.w / 2 + r);
    if (k === 'tapial') {                                           // los cajones: una línea cada 85 cm y sus juntas
      const o: Pieza = { color: oscuro(color, 0.9) };
      for (let y = y0 + 0.85; y < y1 - 0.15; y += 0.85) {
        linea(y - 0.025, 0.05, o, 0.015);
        for (let u = -hw + 0.6 + D() * 1.4; u < hw - 0.3; u += 1.9 + D() * 0.8) if (libreEn(u, y + 0.4)) caja(u - 0.025, u + 0.025, y, Math.min(y + 0.85, y1), v, v + 0.012, o);
      }
    } else if (k === 'mamposteria') {                              // piedras que asoman del revoco
      for (let n = 0; n < Math.round(w * (y1 - y0) * 0.6); n++) {
        const u = (D() * 2 - 1) * (hw - 0.3), y = y0 + 0.15 + D() * (y1 - y0 - 0.3), a = 0.22 + D() * 0.25, e = 0.13 + D() * 0.12;
        if (libreEn(u, y, a)) caja(u - a / 2, u + a / 2, y - e / 2, y + e / 2, v, v + 0.02, { color: oscuro(color, 0.9 + D() * 0.14), jitter: 0.03 });
      }
    } else if (k === 'toledano') {                                 // las verdugadas de ladrillo entre los cajones de piedra
      // (las piezas, en aparejo.ts: con su canto y su sombra)
      const o: Pieza = { color: p.ladrillo, jitter: 0.04, t0 }, av = altoVerdugada(2), bandas: number[] = [];
      for (let y = y0 + 0.75; y < y1 - 0.25; y += 0.95) bandas.push(y);
      for (const y of bandas) for (const [a, c] of tramos(y + av / 2)) verdugada(m, a, c, y, v, 1, o);
      const desde = [y0, ...bandas.map((y) => y + av)], hasta = [...bandas, y1];
      for (let u = -hw + 1.3 + D() * 0.4; u < hw - 1; u += 1.7 + D() * 0.3) for (let i = 0; i < desde.length; i++) {
        const ya = desde[i], yb = hasta[i];
        if (yb - ya > 0.3 && [ya + 0.1, (ya + yb) / 2, yb - 0.1].every((y) => libreEn(u, y, 0.42))) machon(m, u, ya, yb, v, 1, o);
      }
    } else if (k === 'entramado') {                                // los maderos: soleras, pies derechos que no cruzan las ventanas, tornapuntas
      const n = Math.max(2, Math.round(w / 1.25));
      linea(y0, 0.15, madera, 0.06); caja(-hw, hw, y1 - 0.2, y1 - 0.06, v, v + 0.07, madera);
      for (let i = 0; i <= n; i++) { const u = -hw + 0.07 + (w - 0.14) * i / n; if (libreEn(u, (y0 + y1) / 2, 0.12)) caja(u - 0.07, u + 0.07, y0 + 0.15, y1 - 0.2, v, v + 0.06, madera); }
      for (const s of [-1, 1]) if (libreEn(s * (hw - w / n / 2), (y0 + y1) / 2, 0.3)) beam(b, m.P(s * (hw - 0.1), y0 + 0.2, v + 0.04), m.P(s * (hw - w / n + 0.1), y1 - 0.25, v + 0.04), 0.06, 0.1, { ...madera, t0, side: m.f });
    }
  }
  // las esquinas de la fachada: sillares o ladrillos a soga y tizón
  function esquinas() {
    if (p.esquinas === 'nada') return;
    const sill = p.esquinas === 'silleria', o: Pieza = sill ? { color: SILLAR, kind: Kind.Sillar } : { color: p.ladrillo, jitter: 0.03 };
    const paso = sill ? 0.42 : 0.24, largo = sill ? [0.56, 0.34] : [0.46, 0.24];
    const tramo = (y0: number, y1: number, v: number) => {
      for (let k = 0, y = y0; y < y1 - 0.05; k++, y += paso) for (const s of [-1, 1]) {
        const an = largo[(k + (s > 0 ? 1 : 0)) % 2];
        caja(s < 0 ? -hw : hw - an, s < 0 ? -hw + an : hw, y, Math.min(y + paso - 0.02, y1), v, v + 0.03, o);
      }
    };
    tramo(p.zocalo || 0, topeBajo, vf);
    if (p.pisos === 2 && p.alto !== 'entramado') tramo(H1 + 0.18, h - 0.1, vs);
  }
  // el soportal: el suelo enlosado, los pies derechos sobre basas con sus zapatas (en la casa principal, columnas de
  // piedra) y la carrera que carga el piso alto
  function soportal() {
    caja(-hw, hw, 0, 0.06, vf, 0, { color: LOSA, kind: Kind.Losas });
    const n = Math.max(2, Math.round(w / 2.6)), col = p.tipo === 'principal';
    for (let i = 0; i <= n; i++) {
      const u = -hw + 0.18 + (w - 0.36) * i / n;
      caja(u - 0.2, u + 0.2, 0, col ? 0.3 : 0.45, -0.35, 0.05, { color: ZOCALO, kind: Kind.Silleria });
      if (col) m.pon(new THREE.CylinderGeometry(0.15, 0.17, H1 - 0.62, 10), u, 0.3 + (H1 - 0.62) / 2, -0.15, 1, 1, 1, { color: SILLAR, kind: Kind.Sillar, t0 });
      else caja(u - 0.11, u + 0.11, 0.45, H1 - 0.32, -0.26, -0.04, madera);
      caja(u - 0.5, u + 0.5, H1 - 0.32, H1 - 0.12, -0.27, -0.03, madera);
    }
    beam(b, m.P(-hw, H1 - 0.05, -0.15), m.P(hw, H1 - 0.05, -0.15), 0.24, 0.18, { ...madera, t0, side: m.f });
  }
  // las armas de la villa, pintadas en medio del piso alto (la casa del concejo)
  function armas() {
    const y = H1 + (h - H1) * 0.32;
    caja(-0.42, 0.42, y, y + 1.0, vs, vs + 0.12, { color: ARMAS[0] });
    caja(-0.24, 0.24, y + 0.26, y + 0.8, vs + 0.09, vs + 0.15, { color: ARMAS[1] });
  }
  // la solana: el piso alto metido, con su suelo de tablas volado, los pies derechos y la baranda
  function solana() {
    caja(-hw, hw, H1 - 0.06, H1 + 0.1, -1.4, vt + 0.12, madera);
    for (const s of [-1, 1]) caja(s < 0 ? -hw + 0.02 : hw - 0.3, s < 0 ? -hw + 0.3 : hw - 0.02, H1, h, -1.4, vt, lienzo(p.alto, p.colorAlto));
    const n = Math.max(2, Math.round((w - 0.6) / 1.9));
    for (let i = 0; i <= n; i++) {
      const u = -hw + 0.4 + (w - 0.8) * i / n;
      caja(u - 0.08, u + 0.08, H1 + 0.1, h - 0.12, vt - 0.2, vt - 0.04, madera);
      caja(u - 0.3, u + 0.3, h - 0.24, h - 0.12, vt - 0.22, vt - 0.02, madera);
    }
    caja(-hw + 0.3, hw - 0.3, h - 0.12, h + 0.02, vt - 0.24, vt, madera);
    caja(-hw + 0.3, hw - 0.3, H1 + 0.92, H1 + 1.0, vt - 0.16, vt - 0.06, madera);
    for (let u = -hw + 0.45; u < hw - 0.35; u += 0.24) caja(u - 0.025, u + 0.025, H1 + 0.1, H1 + 0.92, vt - 0.13, vt - 0.09, madera);
  }

  // ---------- las puertas ----------
  // sencilla: el umbral de piedra, el marco (de piedra en los muros de piedra; si no, de madera con su dintel) y la hoja
  function sencilla(u: number, ww: number, alto: number) {
    const hw2 = ww / 2;
    cajaF(u - hw2 - 0.08, u + hw2 + 0.08, 0, 0.14, 0, 0.3, { color: ZOCALO, kind: Kind.Silleria });
    if (piedra(p.bajo) || p.tipo === 'principal') cajaF(u - hw2, u + hw2, 0.14, alto + 0.2, 0, 0.08, { color: SILLAR, kind: Kind.Sillar });
    else { for (const s of [-1, 1]) cajaF(u + s * hw2 - (s > 0 ? 0.12 : 0), u + s * hw2 + (s > 0 ? 0 : 0.12), 0.14, alto, 0, 0.08, madera); cajaF(u - hw2 - 0.25, u + hw2 + 0.25, alto, alto + 0.16, 0, 0.1, madera); }
    if (p.puerta.partida) {
      cajaF(u - hw2 + 0.13, u + hw2 - 0.13, 0.14, 1.25, 0, 0.12, { color: p.madera, kind: Kind.Madera });
      cajaF(u - hw2 + 0.13, u + hw2 - 0.13, 1.25, alto - 0.02, 0, 0.09, { color: OSCURO });
    } else cajaF(u - hw2 + 0.13, u + hw2 - 0.13, 0.14, alto - 0.02, 0, 0.12, { color: p.madera, kind: Kind.Madera });
  }
  // la portada: arco de medio punto de dovelas largas sobre jambas de sillares
  function portada(u: number, ww: number, alto: number) {
    const RA = Math.max(0.7, Math.min(1.0, (ww - 1.1) / 2)), YA = Math.max(1.6, alto - RA), o: Pieza = { color: SILLAR, kind: Kind.Sillar, t0 };
    cajaF(u - RA - 0.55, u + RA + 0.55, 0, 0.14, 0, 0.34, { color: ZOCALO, kind: Kind.Silleria });
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const y0 = 0.14 + k * (YA - 0.14) / 4, y1 = y0 + (YA - 0.14) / 4, an = k % 2 ? 0.32 : 0.48;
      cajaF(s < 0 ? u - RA - an : u + RA, s < 0 ? u - RA : u + RA + an, y0, y1, 0, 0.07, o);
    }
    const n = 11;
    for (let k = 0; k < n; k++) {
      const a = Math.PI - (k + 0.5) * Math.PI / n, ca = Math.cos(a), sa = Math.sin(a), lg = k % 2 ? 0.5 : 0.68;
      beam(b, mf.P(u + RA * ca, YA + RA * sa, 0.035), mf.P(u + (RA + lg) * ca, YA + (RA + lg) * sa, 0.035), 0.07, Math.PI * (RA + lg / 2) / n * 0.94, { ...o, side: mf.f });
    }
    cajaF(u - RA + 0.02, u + RA - 0.02, 0.14, YA, 0, 0.1, { color: p.madera, kind: Kind.Madera });
    mf.ponQ(new THREE.CylinderGeometry(RA - 0.02, RA - 0.02, 0.06, 16), u, YA, 0.03, DE_FRENTE, new V3(1, 1, 1), { color: p.madera, kind: Kind.Madera, t0 });
    for (const y of [0.7, 1.6]) cajaF(u - RA + 0.08, u + RA - 0.08, y, y + 0.05, 0.1, 0.115, { color: HIERRO });
  }
  // la puerta carretera: jambas, la carrera de madera encima, dos hojas (a veces una abierta) y los guardacantones
  function carretera(u: number, ww: number, alto: number) {
    const AC = (ww - 0.7) / 2;
    for (const s of [-1, 1]) {
      cajaF(s < 0 ? u - AC - 0.34 : u + AC, s < 0 ? u - AC : u + AC + 0.34, 0, alto, 0, 0.06, piedra(p.bajo) ? { color: SILLAR, kind: Kind.Sillar } : { color: p.ladrillo, jitter: 0.03 });
      mf.pon(new THREE.CylinderGeometry(0.15, 0.22, 0.65, 7), u + s * (AC + 0.55), 0.325, 0.3, 1, 1, 1, { color: 0xcdbb97, t0 });
    }
    cajaF(u - AC - 0.5, u + AC + 0.5, alto, alto + 0.28, 0, 0.14, madera);
    const abierta = D() < 0.35;
    cajaF(u - AC, u, 0.02, alto, 0, 0.1, { color: p.madera, kind: Kind.Madera });
    if (abierta) cajaF(u, u + AC, 0, alto, 0, 0.02, { color: OSCURO });
    else cajaF(u + 0.01, u + AC, 0.02, alto, 0, 0.1, { color: oscuro(p.madera, 1.08), kind: Kind.Madera });
    for (const y of [0.55, alto - 0.6]) cajaF(u - AC + 0.06, abierta ? u - 0.06 : u + AC - 0.06, y, y + 0.06, 0.1, 0.115, { color: HIERRO });
  }
  // el obrador: el hueco ancho del taller, con su dintel, el tablero de abajo cerrado y la mitad de arriba abierta
  function obrador(u: number, ww: number) {
    const a = ww / 2 - 0.12;
    cajaF(u - a, u + a, 0.1, 2.3, 0, 0.03, { color: OSCURO });
    for (const s of [-1, 1]) cajaF(u + s * a - (s > 0 ? 0 : 0.14), u + s * a + (s > 0 ? 0.14 : 0), 0, 2.3, 0, 0.1, madera);
    cajaF(u - a - 0.3, u + a + 0.3, 2.3, 2.48, 0, 0.12, madera);
    cajaF(u - a, u + a, 0.1, 0.95, 0, 0.08, { color: p.madera, kind: Kind.Madera });
    cajaF(u - a - 0.05, u + a + 0.05, 0.95, 1.02, -0.05, 0.3, madera);                       // el tablero, donde se trabaja
  }
  // la tienda (como las de la maqueta): el hueco, el tablero, el tejadillo y lo que vende (mercado.ts)
  function tienda(u: number) {
    cajaF(u - 1.05, u + 1.05, 0.95, 2.35, 0, 0.04, { color: OSCURO });
    cajaF(u - 1.2, u + 1.2, 2.35, 2.52, 0, 0.1, madera);
    const mt = mf.hijo(u, 0.77, Math.PI), Pm = (pu: number, y: number, pv: number) => mt.P(pu, y, pv), o: Pieza = { color: 0xbb8652, kind: Kind.Madera, t0 };
    for (const pu of [-1.3, 1.3]) mt.viga([pu, 0, -0.8], [pu, 2.25, -0.8], 0.1, 0.1, o, 'u');
    mt.viga([-1.3, 2.2, -0.8], [1.3, 2.2, -0.8], 0.06, 0.06, o, 'u');
    mt.caja(-1.25, 1.25, 0.81, 0.89, -0.35, 0.75, o);
    for (const pu of [-1.1, 1.1]) mt.viga([pu, 0, -0.25], [pu, 0.81, -0.25], 0.07, 0.07, o, 'u');
    if (!p.soportal) faldon(mf.P(u - 1.5, 2.3, 1.8), mf.P(u + 1.5, 2.3, 1.8), mf.P(u, 2.85, 0.05), () => Math.hypot(1.75, 0.55), () => t0, { color: p.tejado.color }, 1, b);   // bajo el soportal no hace falta
    mercancia(Pm, mt.ang, p.tienda!.genero, t0, D, b);
  }
  // ---------- las ventanas ----------
  function hueco(q: Hueco) {
    const v = vDe(q), { u } = q, a = q.w / 2, deMadera = (q.piso === 0 ? !piedra(p.bajo) : !piedra(p.alto)) && p.tipo !== 'principal';
    caja(u - a, u + a, q.y0, q.y1, v, v + 0.05, { color: q.clase === 'bocin' && q.postigos === 'cerrados' ? p.madera : DARKWIN, kind: q.clase === 'bocin' && q.postigos === 'cerrados' ? Kind.Madera : undefined });
    // el alféizar y el dintel: de piedra, o un madero en los muros de tierra
    if (q.clase !== 'balconera') caja(u - a - 0.08, u + a + 0.08, q.y0 - 0.09, q.y0, v, v + 0.12, deMadera ? madera : { color: ZOCALO });
    caja(u - a - (deMadera ? 0.2 : 0.06), u + a + (deMadera ? 0.2 : 0.06), q.y1, q.y1 + (deMadera ? 0.13 : 0.1), v, v + 0.07, deMadera ? madera : { color: ZOCALO });
    if (q.clase === 'bocin' && q.postigos === 'cerrados') { caja(u - a + 0.05, u + a - 0.05, (q.y0 + q.y1) / 2 - 0.03, (q.y0 + q.y1) / 2 + 0.03, v + 0.05, v + 0.07, { color: HIERRO }); return; }
    if (q.reja) for (let k = 1; k < 4; k++) { const x = u - a + q.w * k / 4; caja(x - 0.014, x + 0.014, q.y0 - 0.04, q.y1 + 0.04, v + 0.06, v + 0.09, { color: HIERRO }); }
    if (q.reja) for (const y of [q.y0 + (q.y1 - q.y0) * 0.33, q.y0 + (q.y1 - q.y0) * 0.67]) caja(u - a - 0.03, u + a + 0.03, y - 0.014, y + 0.014, v + 0.09, v + 0.11, { color: HIERRO });
    if (q.postigos === 'abiertos' && !q.reja) for (const s of [-1, 1]) caja(u + s * (a + 0.02), u + s * (a + q.w / 2), q.y0, q.y1, v, v + 0.08, { color: p.madera, kind: Kind.Madera });
    if (q.postigos === 'cerrados' && !q.reja) {
      caja(u - a + 0.02, u + a - 0.02, q.y0 + 0.02, q.y1 - 0.02, v + 0.05, v + 0.08, { color: p.madera, kind: Kind.Madera });
      caja(u - 0.012, u + 0.012, q.y0 + 0.04, q.y1 - 0.04, v + 0.08, v + 0.09, { color: OSCURO });
    }
    if (q.clase === 'balconera') {                                   // el balcón de madera
      caja(u - 1.05, u + 1.05, H1 + 0.12, H1 + 0.24, v, v + 0.75, madera);
      for (let k = 0; k <= 6; k++) caja(u - 1.0 + 2.0 * k / 6 - 0.03, u - 1.0 + 2.0 * k / 6 + 0.03, H1 + 0.24, H1 + 1.15, v + 0.62, v + 0.7, madera);
      caja(u - 1.05, u + 1.05, H1 + 1.12, H1 + 1.22, v + 0.6, v + 0.74, madera);
    }
  }
  // las armas, en piedra, sobre la portada: el escudo, su bordura y el yelmo encima
  function escudo(u: number, alto: number) {
    const y = alto + 0.95, o: Pieza = { color: SILLAR, kind: Kind.Sillar };
    caja(u - 0.36, u + 0.36, y, y + 0.8, 0, 0.1, o);
    m.pon(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 12, 1, false, Math.PI / 2, Math.PI), u, y, 0.05, 1, 1, 1, { ...o, t0 });
    caja(u - 0.26, u + 0.26, y + 0.05, y + 0.7, 0.1, 0.14, { color: oscuro(SILLAR, 0.92) });
    caja(u - 0.2, u + 0.2, y + 0.82, y + 1.12, 0, 0.12, o);
  }
  // la fachada de atrás, al corral: la puerta y un ventanuco o dos
  function atras() {
    const n = Math.max(1, Math.round(w / 3.4));
    for (let i = 0; i < n; i++) {
      const u = -hw + w * (i + 0.5) / n + (D() - 0.5) * 0.6;
      const h0 = (y0: number, y1: number, ww: number, col: number) => caja(u - ww / 2, u + ww / 2, y0, y1, -d - 0.05, -d, { color: col });
      if (i === 0) { caja(u - 0.6, u + 0.6, 0, 2.3, -d - 0.06, -d, { color: ZOCALO }); h0(0.05, 2.15, 0.9, p.madera); }
      else if (D() < 0.6) h0(1.5, 1.95, 0.38, DARKWIN);
      if (p.pisos === 2 && D() < 0.7) h0(H1 + 0.9, H1 + 1.4, 0.42, DARKWIN);
    }
  }
}

// ---------- el tejado de dos aguas ----------
// En el marco f (origen en el medio de la planta), la cumbrera a lo largo de u, de -lu a lu; los faldones bajan hacia ±v
// hasta los muros (a ±lv, de alto h) y vuelan `alero`. vuela: lo que sale el tejado por cada punta; limas: si esa punta,
// en vez del hastial, tiene un faldón triangular (limatesa), con la misma pendiente. Devuelve la altura de la cumbrera.
function tejado(f: Marco, lu: number, lv: number, h: number, tg: number, alero: number, vuela: [number, number], limas: [boolean, boolean], color: number, muro: number, t0: number) {
  const b = f.b, ye = h - alero * tg, vo = lv + alero, rise = vo * tg, cumbrera = ye + rise;
  // la limatesa necesita sitio: si la casa es más angosta que honda, no cabe en las dos puntas (o en ninguna)
  const largoCon = (a: boolean, c: boolean) => 2 * lu + (a ? alero : vuela[0]) + (c ? alero : vuela[1]) - (a ? vo : 0) - (c ? vo : 0);
  if (limas[0] && limas[1] && largoCon(true, true) < 0.6) limas = [true, false];
  if ((limas[0] || limas[1]) && largoCon(limas[0], limas[1]) < 0.6) limas = [false, false];
  const ua = -lu - (limas[0] ? alero : vuela[0]), ub = lu + (limas[1] ? alero : vuela[1]), L = ub - ua;
  const largo = Math.hypot(vo, rise), o: Pieza = { color }, cuando = () => t0 + 0.2;
  const cresta = (a: THREE.Vector3, c: THREE.Vector3, w: number) => beam(b, a.add(new V3(0, 0.05, 0)), c.add(new V3(0, 0.05, 0)), w, w * 0.45, { color: oscuro(color, 0.8), t0: t0 + 0.2 });
  // los dos faldones largos, de la esquina del alero a la cumbrera; en una punta con limatesa se acortan (la limatesa
  // corre en planta lo mismo que el faldón: vo)
  const lg = (s: number, enA: boolean, enB: boolean) => Math.max(0.01, largo * Math.min(1, enA ? s / vo : 1, enB ? (L - s) / vo : 1));
  faldon(f.P(ua, ye, vo), f.P(ub, ye, vo), f.P(ua, cumbrera, 0), (s) => lg(s, limas[0], limas[1]), cuando, o, 1, b);
  faldon(f.P(ub, ye, -vo), f.P(ua, ye, -vo), f.P(ub, cumbrera, 0), (s) => lg(s, limas[1], limas[0]), cuando, o, 1, b);
  const c0 = ua + (limas[0] ? vo : 0), c1 = ub - (limas[1] ? vo : 0);
  cresta(f.P(c0 - 0.02, cumbrera, 0), f.P(c1 + 0.02, cumbrera, 0), 0.3);
  for (const [k, s] of [[0, -1], [1, 1]] as const) {
    const ue = s < 0 ? ua : ub, uc = s < 0 ? c0 : c1;
    if (limas[k]) {
      // el faldón de la punta: un triángulo desde el alero del costado hasta la punta de la cumbrera, y sus limatesas
      faldon(f.P(ue, ye, s < 0 ? -vo : vo), f.P(ue, ye, s < 0 ? vo : -vo), f.P(uc, cumbrera, 0), (q) => Math.max(0.01, largo * (1 - Math.abs(q / vo - 1))), cuando, o, 1, b);
      for (const sv of [-1, 1]) cresta(f.P(ue, ye, sv * vo), f.P(uc, cumbrera, 0), 0.24);
    } else {
      const x = s * lu;                                                 // el hastial: el triángulo del muro hasta la cumbrera
      b.tri(f.P(x, h, lv), f.P(x, h, -lv), f.P(x, h + lv * tg, 0), { color: muro, t0 });
      b.tri(f.P(x, h, -lv), f.P(x, h, lv), f.P(x, h + lv * tg, 0), { color: muro, t0 });
    }
  }
  return cumbrera;
}
