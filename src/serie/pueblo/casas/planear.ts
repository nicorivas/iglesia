// Sortear una casa: de su receta (recetas.ts) y su lote, todo lo que la hace ésta y no otra, como datos (PlanCasa). Nada
// de geometría: armar.ts la levanta. Así una casa se puede mirar, guardar o cambiar a mano antes de armarla.
//
// Los huecos no van en cuadrícula: primero la puerta (y la tienda, si tiene), donde le toca a su oficio; después las
// ventanas, cada una en un lugar libre al azar, y las del piso alto sin mirar las de abajo. Las medidas, de un puñado de
// tamaños, como los hacía cada albañil.
import type { Genero } from '../../mercado';
import { COLORES, LADRILLOS, MADERAS, RECETAS, TEJAS, entre, sortear, uno, type ClasePuerta, type Muro, type TipoCasa } from './recetas';

type Azar = () => number;
const GENEROS: Genero[] = ['telas', 'cacharros', 'pan', 'quesos', 'verdura', 'fruta'];

export type ClaseHueco = 'ventana' | 'ventanuco' | 'bocin' | 'balconera';
export interface Hueco { piso: 0 | 1; u: number; w: number; y0: number; y1: number; clase: ClaseHueco; reja: boolean; postigos: 'abiertos' | 'cerrados' | 'nada' }
export interface Puerta { clase: ClasePuerta; u: number; w: number; alto: number; partida: boolean }
// el lote: el medio del frente en (x, z), mirando hacia ang (0: +z), w de frente y d de fondo
export interface Lote {
  x: number; z: number; ang: number; w: number; d: number; t0: number; t1?: number;
  libres?: [boolean, boolean];        // los costados sin vecina (-u, +u): ahí vuela el alero, o el tejado hace limatesa
  genero?: Genero;
}
// Lo que quien arma la casa le pide además de su receta (la plaza: el soportal, las armas del concejo). Lo que no se pide
// se sortea como siempre, con el mismo azar: las casas que no piden nada salen igual.
export interface Pide {
  pisos?: 1 | 2;              // 2: de dos pisos; 1: de uno, con o sin sobrado
  soportal?: boolean;         // el piso bajo metido, y el alto sobre pies derechos (fuerza los dos pisos)
  puerta?: ClasePuerta;
  balcon?: boolean;
  armas?: boolean;            // las armas de la villa pintadas en medio del piso alto (la casa del concejo)
}
export interface PlanCasa {
  tipo: TipoCasa; lote: Lote;
  pisos: 1 | 2; sobrado: boolean; H1: number; h: number;      // h: el alto del muro hasta el alero
  bajo: Muro; alto: Muro; colorBajo: number; colorAlto: number; zocalo: number; esquinas: 'silleria' | 'ladrillo' | 'nada'; ladrillo: number;
  saledizo: number; solana: boolean; soportal: boolean; armas: boolean;
  puerta: Puerta; huecos: Hueco[]; tienda?: { u: number; genero: Genero };
  tejado: { tg: number; alero: number; vuela: [number, number]; limas: [boolean, boolean]; hastial: boolean; color: number };
  chimenea: null | { u: number; redonda: boolean }; humero: boolean; humo: boolean;
  escudo: boolean; bodega: number[]; madera: number;
}

// el ancho de la puerta (con sus jambas) de cada clase
const anchoPuerta = (c: ClasePuerta, R: Azar) => c === 'sencilla' ? 1.05 + R() * 0.3 : c === 'portada' ? 2.6 + R() * 0.5 : c === 'carretera' ? 3.0 + R() * 0.5 : 2.2 + R() * 0.6;

export function planear(tipo: TipoCasa, lote: Lote, R: Azar, pide: Pide = {}): PlanCasa {
  const r = RECETAS[tipo], w = lote.w, hw = w / 2, libres = lote.libres ?? [false, false], soportal = !!pide.soportal;
  // ---------- el cuerpo ----------
  const p = soportal || pide.pisos === 2 ? 'dos' : pide.pisos === 1 ? (r.pisos.sobrado && R() < r.pisos.sobrado / (r.pisos.uno + r.pisos.sobrado) ? 'sobrado' : 'uno') : sortear(r.pisos, R);
  const pisos: 1 | 2 = p === 'dos' ? 2 : 1, sobrado = p === 'sobrado';
  const H1 = entre(r.alto1, R), h = pisos === 2 ? H1 + entre(r.alto2, R) : sobrado ? H1 + 0.9 + R() * 0.5 : H1;
  // ---------- los muros ----------
  const bajo = sortear(r.bajo, R);
  let alto: Muro = pisos === 2 && Object.keys(r.alto).length ? sortear(r.alto, R) : bajo;
  if (bajo === 'cal' && alto !== 'entramado') alto = 'cal';            // la cal se da a toda la fachada
  const colorBajo = uno(COLORES[bajo], R), colorAlto = alto === bajo ? colorBajo : uno(COLORES[alto], R);
  const zocalo = bajo === 'tapial' || bajo === 'adobe' ? 0.5 + R() * 0.25 : R() < r.zocalo ? 0.4 + R() * 0.25 : 0;
  const esquinas = sortear(r.esquinas, R), ladrillo = uno(LADRILLOS, R);
  const saledizo = pisos === 2 && !soportal && R() < r.saledizo ? 0.45 + R() * 0.4 : 0;
  const solana = pisos === 2 && !saledizo && !soportal && R() < r.solana;
  // ---------- la puerta y la tienda ----------
  const ocupado: { piso: 0 | 1; u: number; w: number }[] = [];
  const libre = (piso: 0 | 1, u: number, ww: number, sep = 0.45) => Math.abs(u) + ww / 2 <= hw - 0.3 && ocupado.every((o) => o.piso !== piso || Math.abs(u - o.u) >= (ww + o.w) / 2 + sep);
  const sitio = (piso: 0 | 1, ww: number, sep = 0.45): number | null => {
    for (let k = 0; k < 16; k++) { const u = (R() * 2 - 1) * (hw - ww / 2 - 0.3); if (libre(piso, u, ww, sep)) return u; }
    return null;
  };
  let tienda: PlanCasa['tienda'];
  if (R() < r.tienda && w >= 5.4) {
    const u = (R() < 0.5 ? -1 : 1) * (hw - 1.55 - R() * 0.4);
    tienda = { u, genero: lote.genero ?? uno(GENEROS, R) }; ocupado.push({ piso: 0, u, w: 2.6 });
  }
  let clase = pide.puerta ?? sortear(r.puerta, R);
  if ((clase === 'carretera' && w < 5.6) || (clase === 'portada' && w < 4.8) || (clase === 'obrador' && w < 4.6)) clase = 'sencilla';
  let pw = anchoPuerta(clase, R);
  if (clase === 'carretera' || clase === 'portada') pw = Math.min(pw, w - 1.2);
  // la carretera, hacia un costado (al corral se entra derecho); las demás, donde caigan
  let pu = clase === 'carretera' ? (R() < 0.5 ? -1 : 1) * Math.max(0, hw - pw / 2 - 0.4 - R() * 0.8) : sitio(0, pw, 0.3) ?? 0;
  if (!libre(0, pu, pw, 0.3)) pu = sitio(0, pw, 0.3) ?? pu;
  const alto0 = clase === 'sencilla' ? (tipo === 'pobre' ? 1.85 + R() * 0.2 : 2.05 + R() * 0.35) : clase === 'portada' ? 2.6 + R() * 0.3 : clase === 'carretera' ? 2.6 + R() * 0.4 : 2.25;
  const puerta: Puerta = { clase, u: pu, w: pw, alto: Math.min(alto0, H1 - 0.35), partida: clase === 'sencilla' && R() < 0.3 };
  ocupado.push({ piso: 0, u: pu, w: pw });
  // ---------- las ventanas ----------
  const huecos: Hueco[] = [];
  const ventana = (piso: 0 | 1, chico: boolean, reja: boolean) => {
    const ww = chico ? 0.3 + R() * 0.15 : 0.55 + R() * 0.25, hh = chico ? 0.36 + R() * 0.18 : 0.7 + R() * 0.3;
    const u = sitio(piso, ww + (chico ? 0 : 0.5));
    if (u === null) return;
    const base = piso === 0 ? (chico ? 1.5 + R() * 0.35 : 1.05 + R() * 0.4) : H1 + (chico ? 1.0 + R() * 0.35 : 0.75 + R() * 0.3);
    const y1 = Math.min(base + hh, (piso === 0 ? (pisos === 2 ? H1 : h) : h) - 0.3);
    if (y1 - base < 0.25) return;
    const postigos = chico ? 'nada' : R() < 0.55 ? 'abiertos' : R() < 0.55 ? 'cerrados' : 'nada';
    huecos.push({ piso, u, w: ww, y0: base, y1, clase: chico ? 'ventanuco' : 'ventana', reja, postigos });
    ocupado.push({ piso, u, w: ww + (chico ? 0 : 0.5) });
  };
  if (pide.armas) ocupado.push({ piso: 1, u: 0, w: 1.5 });
  const nb = Math.round(entre(r.bajas, R));
  for (let k = 0; k < nb; k++) ventana(0, R() < r.ventanuco, R() < r.reja);
  if (pisos === 2) {
    if (pide.balcon ?? R() < r.balcon) {                                           // la puerta balconera, con su balcón de madera
      const u = sitio(1, 2.2);
      if (u !== null) { huecos.push({ piso: 1, u, w: 0.85, y0: H1 + 0.2, y1: Math.min(H1 + 2.1, h - 0.25), clase: 'balconera', reja: false, postigos: 'abiertos' }); ocupado.push({ piso: 1, u, w: 2.2 }); }
    }
    const na = Math.round(entre(r.altas, R));
    for (let k = 0; k < na; k++) ventana(1, R() < r.ventanuco, R() < r.reja * 0.15);
  } else if (sobrado) {                                            // el ventano del sobrado, por donde se sube la paja
    const ww = 0.6 + R() * 0.3, u = sitio(1, ww, 0.6);
    if (u !== null) { huecos.push({ piso: 1, u, w: ww, y0: H1 + 0.15, y1: Math.min(H1 + 0.15 + 0.5 + R() * 0.2, h - 0.15), clase: 'bocin', reja: false, postigos: R() < 0.6 ? 'cerrados' : 'nada' }); ocupado.push({ piso: 1, u, w: ww }); }
  }
  if (tipo === 'pajar') {                                           // el bocín, alto, y a veces un ventanuco
    const ww = 0.85 + R() * 0.35, u = Math.max(-hw + ww / 2 + 0.4, Math.min(hw - ww / 2 - 0.4, pu + (R() - 0.5) * 1.5));
    huecos.push({ piso: 1, u, w: ww, y0: h - 1.45 - R() * 0.3, y1: h - 0.45, clase: 'bocin', reja: false, postigos: R() < 0.55 ? 'cerrados' : 'nada' });
    if (R() < 0.4) ventana(0, true, false);
  }
  // ---------- el tejado, la chimenea, lo demás ----------
  const hastial = !soportal && R() < r.hastial && w <= 8.5;
  const alero = 0.35 + R() * 0.2;
  const limas: [boolean, boolean] = [!hastial && libres[0] && R() < 0.5, !hastial && libres[1] && R() < 0.5];
  const tejado = { tg: entre(r.pendiente, R), alero, vuela: [libres[0] ? alero : 0, libres[1] ? alero : 0] as [number, number], limas, hastial, color: uno(TEJAS, R) };
  const conChimenea = R() < r.chimenea;
  const chimenea = conChimenea ? { u: R() < 0.5 ? (R() < 0.5 ? -1 : 1) * (hw - 0.55) : (R() - 0.5) * w * 0.5, redonda: R() < 0.25 } : null;
  const humero = !conChimenea && R() < r.humero;
  const humo = conChimenea ? R() < 0.25 : humero && R() < 0.3;
  const escudo = puerta.clase === 'portada' && !soportal && R() < r.escudo;   // bajo el soportal no cabe
  const bodega: number[] = [];
  if (R() < r.bodega) for (let k = 0; k < 1 + Math.floor(R() * 2); k++) { const u = sitio(0, 0.6, 0.2); if (u !== null) { bodega.push(u); ocupado.push({ piso: 0, u, w: 0.6 }); } }
  return { tipo, lote, pisos, sobrado, H1, h, bajo, alto, colorBajo, colorAlto, zocalo, esquinas, ladrillo, saledizo, solana, soportal, armas: !!pide.armas, puerta, huecos, tienda,
    tejado, chimenea, humero, humo, escudo, bodega, madera: uno(MADERAS, R) };
}
