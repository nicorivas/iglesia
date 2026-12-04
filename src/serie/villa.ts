// La villa alrededor de la iglesia de la serie: la plaza con soportales, las casas de las calles de alrededor, el
// atrio con su cementerio, el olmo y el crucero, el rollo de la villa, la fuente, el mercado de los lunes, y afuera
// las huertas, las viñas y el camino de la cantera. Las casas aparecen a lo largo de los siglos: la aldea de 1200 es
// de casas bajas; las de dos pisos y los soportales son de la villa (desde 1390). Todas las fechas son de trabajo.
//
// Lo que se ve aquí no está contrastado pieza a pieza: la plaza con soportales, el rollo y el mercado son lo común de
// una villa castellana del XV ⟨por verificar en Torrelaguna⟩ (el mercado de los lunes sí, biblia: Diego Ruiz).
//
// Las casas, lo de sus puertas, sus corrales y las calles son las piezas del pueblo entero (src/serie/pueblo/): aquí
// solo se dice dónde va cada cosa, como en barrios.ts para el resto de la villa.
import * as THREE from 'three';
import { BOXN, Mx, MxE, Pieza, beam, box } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3, azar, rngOf } from '../motor/util';
import { S } from '../obra/escena';
import { DARKWIN, GOLD, TILE } from '../obra/paleta';
import { vivo } from './vida';
import { arbolVivo } from './viento';
import { sepultura } from './cementerio';
import { arbolEntero, armarCopa, armarModelo, armarTronco, modeloDe, plan } from './arboles';
import { MODELOS } from './modelos';
import { aLaCerca, construirBarrios, enElArrabal } from './barrios';
import { TRAZADO } from './trazado';
import { puente } from './pueblo/calle';
import { camino, rodadas } from './pueblo/caminos';
import { fuenteDeCaños } from './pueblo/fuente';
import { construirAtrio, construirMercado } from './mercado';
import type { Casa, Frente } from './pueblo/casa';
import { planear, type Lote, type Pide } from './pueblo/casas/planear';
import { armarCasa } from './pueblo/casas/armar';
import { REPARTO, sortear, type TipoCasa } from './pueblo/casas/recetas';
import { aLaPuerta, carro, choza } from './pueblo/enseres';
import { Marco } from './pueblo/marco';
import { LABORES, Tapias, corral } from './pueblo/corral';

const R = rngOf(1390);
const RA = rngOf(1194);
const ICO = new THREE.IcosahedronGeometry(1, 0);
const SUELO_PLAZA = 0xd9c39a, GRASS_LEJOS = 0x9ec46a;

// ---------- una casa de la maqueta ----------
// Desde el 2-dic, la del motor de casas (pueblo/casas/), como en el resto de la villa (Nico: «dale»): cada una sortea su
// tipo y lo demás con el azar de su lugar; la plaza le pide el soportal y, a la del concejo, sus armas. Aquí cada una es
// además un elemento con nombre, para mirarla sola en el taller. FRENTES guarda lo que queda de cada una para los
// enseres de la puerta (enseres()) y los corrales de atrás.
interface CasaPlaza { tipo: TipoCasa; lote: Lote; pide: Pide; Q: () => number; nombre?: string }
const UNA: Partial<Record<TipoCasa, number>> = { labrador: 0.45, artesano: 0.25, pobre: 0.3 };      // las bajas que quedan de antes
const ALDEANA: Partial<Record<TipoCasa, number>> = { pobre: 0.5, labrador: 0.35, pajar: 0.15 };     // las de la aldea, que se derriban
const lugar = (l: Lote, k = 0) => rngOf(Math.round(l.x * 131 + l.z * 71) + 977 + k);              // el mismo azar por lugar que barrios.ts
let nCasa = 0;
const FRENTES: Frente[] = [];
function casa(c: CasaPlaza) {
  const id = c.lote.t1 !== undefined ? 'villa/aldea-' + (++nCasa) : 'villa/casa-' + (++nCasa);
  const antes = S.elemento(id, c.nombre ?? (c.lote.t1 !== undefined ? 'Una casa de la aldea' : `Casa ${nCasa}`));
  FRENTES.push(armarCasa(planear(c.tipo, c.lote, c.Q, c.pide)));
  S.elemento(antes);
}

// ---------- árboles ----------
// Un árbol de la villa (src/serie/arboles.ts), vivo: su propia malla, que el viento dobla en los episodios (vida.ts,
// viento.ts). `s` es la escala de antes: el alto sale de ahí (un olmo de s = 2,2 mide 15 m), y la forma, de la especie;
// modelo: si es uno hecho en Blender (modelos.ts), ése.
const ALTO_POR_S = { olmo: 7, encina: 3.9, chopo: 8.5, almendro: 3.2 } as const;
// Desde el 24-nov, todos son de Blender (Nico: «junta los árboles»): el modelo de la especie que toque por su lugar,
// escalado al alto de antes y girado; los del motor quedan para las especies sin modelo y para la tierra de lejos.
export function arbol(x: number, z: number, tipo: 'olmo' | 'encina' | 'chopo' | 'almendro', s = 1, t0 = -1e4, modelo?: string) {
  const flex = tipo === 'encina' ? 0.6 : tipo === 'chopo' ? 1.3 : 1, semilla = Math.round(x * 97 + z * 31), nombre = modelo ?? modeloDe(tipo, semilla);
  if (nombre) {
    const escala = modelo ? 1 : ALTO_POR_S[tipo] * s / MODELOS[nombre].alto, giro = modelo ? 0.6 : (semilla % 628) / 100;
    vivo(arbolVivo((b) => armarModelo(b, nombre, tipo, 0, 0, 'verano', { t0 }, giro, 0, 'todo', escala), x, 0, z, MODELOS[nombre].alto * escala, flex));
    return;
  }
  const P = plan(tipo, ALTO_POR_S[tipo] * s, semilla);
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

const ALDEA: CasaPlaza[] = [];
export function construirVilla(trazaAtrio: number) {
  // ---------- el suelo ----------
  S.elemento('villa/suelo', 'El suelo de la plaza, el atrio y las calles');
  box(S, -47, 0, -24, -16.2, 0.04, 22, { color: SUELO_PLAZA, kind: Kind.SueloSerie });                                   // la plaza
  box(S, -16.2, 0, -16.5, 27, 0.05, 15.5, { color: 0xcdb68c, kind: Kind.Losas, t0: trazaAtrio });   // el atrio enlosado
  box(S, -14, 0, -24, 22, 0.035, -16.5, { color: 0xb9a57a, kind: Kind.SueloSerie, t0: 1205 });                            // el cementerio, de tierra
  // la calle del sur y el camino de la cantera, que sigue: líneas (pueblo/caminos.ts), con las rodadas de los carros
  camino([[-18.5, 24.4], [-6, 23.9], [8, 24.5], [27.5, 24.1]], 4.2);
  const CANTERA: [number, number][] = [[27.5, 24.1], [30.2, 21.3], [34, 20.1], [41, 20]];
  camino(CANTERA, 3.6); rodadas(CANTERA);

  // ---------- la plaza mayor: soportales al norte y al oeste ----------
  // una fila de casas pegadas: los tejados vuelan solo en las puntas libres de la fila (libre: [al empezar, al terminar]);
  // el tipo de cada casa, del reparto de esa fila (el de la plaza o el de una calle principal)
  const fila = (x0: number, x1: number, fijo: number, ang: number, eje: 'x' | 'z', reparto: Partial<Record<TipoCasa, number>>, sop: (u: number) => boolean, d = 8, libre: [boolean, boolean] = [true, true]) => {
    const l = new V3(Math.cos(ang), 0, -Math.sin(ang)), crece = eje === 'x' ? l.x > 0 : l.z > 0;   // ¿+u apunta hacia donde sigue la fila?
    for (let u = x0; u < x1 - 3;) {
      const w = Math.min(x1 - u, 5.5 + R() * 2.5), m = u + w / 2, dos = R() < 0.8, primera = u === x0, ultima = u + w >= x1 - 3;
      const t0 = dos ? 1300 + R() * 130 : 1185 + R() * 60, x = eje === 'x' ? m : fijo, z = eje === 'x' ? fijo : m;
      const a = primera && libre[0], c = ultima && libre[1];
      const lote: Lote = { x, z, ang, w, d, t0, libres: crece ? [a, c] : [c, a] }, Q = lugar(lote);
      casa({ tipo: sortear(dos ? reparto : UNA, Q), lote, Q, pide: { pisos: dos ? 2 : 1, soportal: dos && sop(m) } });
      // donde va una casa de la villa, antes hubo una casa baja de la aldea, más angosta y suelta, que se derriba para hacerla
      if (dos) {
        const vieja: Lote = { x, z, ang, w: w - 1.2, d: 6, t0: RA() < 0.6 ? 1170 : 1196 + RA() * 110, t1: t0 - 0.5, libres: [true, true] }, QA = lugar(vieja, 5003);
        ALDEA.push({ tipo: sortear(ALDEANA, QA), lote: vieja, Q: QA, pide: { pisos: 1 } });
      }
      u += w;
    }
  };
  fila(-41, -18, -24, 0, 'x', REPARTO.plaza, (m) => m < -21);                           // al norte, mirando al sur
  fila(-19, -4.5, -41.5, Math.PI / 2, 'z', REPARTO.plaza, () => true, 8, [true, false]);   // al oeste, mirando al este; al medio, el concejo
  fila(4.5, 19, -41.5, Math.PI / 2, 'z', REPARTO.plaza, () => true, 8, [false, true]);
  // la casa del concejo, con las armas de la villa (ficción verosímil: no hay una documentada antes de 1438, la-aldea.md)
  { const lote: Lote = { x: -41.5, z: 0, ang: Math.PI / 2, w: 9, d: 8, t0: 1395, libres: [false, false] };
    casa({ tipo: 'principal', lote, Q: lugar(lote), pide: { soportal: true, armas: true, balcon: true, puerta: 'portada' }, nombre: 'La casa del concejo' }); }
  fila(-40, -18, 22, Math.PI, 'x', REPARTO.plaza, () => false);                         // al sur, sin soportal
  // las calles de alrededor de la iglesia
  fila(-12, 24, 26.5, Math.PI, 'x', REPARTO.real, () => false, 7);                      // al sur, frente a la iglesia
  fila(-10, 18, -26, 0, 'x', REPARTO.real, () => false, 7);                             // al norte, detrás del cementerio
  S.elemento('villa/plaza', 'La plaza: el rollo, la fuente y el mercado');
  rollo(-29, 6, 1392);
  fuenteDeCaños(new Marco(-24, -13, 0), { t0: 1330 });              // la fuente, con su abrevadero (pueblo/fuente.ts)
  construirMercado(1420);                                            // el mercado y el suelo de la plaza (mercado.ts)
  // ---------- el atrio: el pretil, el olmo del concejo, el crucero y el cementerio ----------
  S.elemento('villa/atrio', 'El atrio: el pretil, el olmo, el crucero y el cementerio');
  construirAtrio(trazaAtrio);                                        // la tierra pisada del atrio viejo (mercado.ts)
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
  corralesDeLaMaqueta();
  // ---------- matas, flores y piedras en lo que queda de pasto ----------
  S.elemento('villa/pasto', 'Las matas, las flores y las piedras');
  const OCUPADO = [[-41.5, -36, -17.5, -32], [-41, 29.5, -17.5, 36], [-10.5, -36, 18.5, -32.5], [-50, -24, -16, 22.5], [-16.5, -17, 27.5, 16], [-14.5, -24.5, 22.5, -16], [-41.5, -33, -17.5, -23.5], [-50, -20, -41, 20],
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
  for (const c of ALDEA) casa(c);
  enseres();
}

// ---------- los corrales de detrás de las casas de la maqueta ----------
// Los de toda la villa (pueblo/corral.ts), entre la pared de atrás y el borde de la maqueta, en las tres filas que tienen
// sitio atrás: la del norte y la del sur de la plaza, y la del norte del cementerio. Con su propio azar, y el de los
// colores guardado: lo demás sale igual.
function corralesDeLaMaqueta() {
  const antes = S.elemento('villa/corrales', 'Los corrales de detrás de las casas'), az = azar.guardar();
  const Q = rngOf(1438), T = new Tapias({ t0: 1300 });
  const filas: [(c: Casa) => boolean, number][] = [[(c) => c.z === -24 && c.ang === 0, -35.6], [(c) => c.z === 22 && c.ang === Math.PI, 35.6], [(c) => c.z === -26 && c.ang === 0, -35.6]];
  for (const [es, borde] of filas) {
    for (const fr of FRENTES.filter((f) => f.c.t1 === undefined && es(f.c))) {
      const c = fr.c, haciaAfuera = borde > c.z ? 1 : -1, atras = c.z + haciaAfuera * c.d, fondo = Math.abs(borde - atras);
      if (fondo < 1.6) continue;
      corral({ m: new Marco(c.x, atras, haciaAfuera > 0 ? 0 : Math.PI), ancho: c.w, fondo, t0: c.t0, suelo: true }, LABORES[Math.floor(Q() * LABORES.length)], Q);
      for (const s of [-1, 1]) T.tramo(c.x + s * c.w / 2, atras, c.x + s * c.w / 2, borde);
      T.tramo(c.x - c.w / 2, borde, c.x + c.w / 2, borde);
    }
  }
  T.levantar();
  azar.devolver(az); S.elemento(antes);
}

// ---------- los enseres de las puertas y los carros (Nico, 23-nov: «agrega un poco más de detalle a todo») ----------
// A la puerta de algunas casas, un poyo de piedra, un montón de leña o una tinaja (pueblo/enseres.ts); y algunos carros.
// Con su propio azar.
function enseres() {
  crucero(3.5, -20.3, 1215);                                       // la cruz del cementerio, en medio de las sepulturas
  const E = rngOf(1437);
  for (const fr of FRENTES) aLaPuerta(fr, E);
  // los carros: dos ruedas, la caja y las varas
  for (const [x, z, ang, t0] of [[-22, 19.5, 0.3, 1300], [-44, -10, 1.6, 1350], [24, 21, -0.1, 1200], [-30.5, 9, 2.2, 1420]] as const) carro(new Marco(x, z, ang), { t0 });
}

// ---------- la sierra de lejos ----------
// La sierra de verdad, para los planos con horizonte (Nico, 2-dic: el alba del episodio 0, «con la sierra y el cielo
// arriba»): de la Cabrera a Somosierra y al Guadarrama, al norte y al oeste de Torrelaguna, a kilómetros y unos 800 m más
// alta. Va a escala por el ángulo con que se ve, no por su distancia: tres filas de cerros en un arco del oessuroeste al
// estenordeste, más altas y más pálidas cuanto más lejos (el aire de por medio), cada una con su perfil. Una cara en
// pendiente hacia la villa por cada tramo, para que la luz las distinga.
const LEJOS = 6000;
function sierraDeLejos() {
  const Q = rngOf(1561), rad = Math.PI / 180, A0 = -215, A1 = -15;
  const CAPAS = [
    { r: 1900, alto: [35, 100], color: 0x7d8a70, paso: 1.0 },
    { r: 3100, alto: [110, 250], color: 0x8a94a3, paso: 1.2 },
    { r: 4600, alto: [260, 470], color: 0x9da5b6, paso: 1.5 },
  ];
  for (const c of CAPAS) {
    const fase = Array.from({ length: 4 }, () => Q() * 6.3), picos = Array.from({ length: 6 }, () => [A0 + Q() * (A1 - A0), 2.5 + Q() * 7, 0.2 + Q() * 0.45]);
    const alto = (a: number) => {
      const lado = Math.min(1, (a - A0) / 25, (A1 - a) / 25);
      const ond = 0.45 + 0.2 * Math.sin(a * 0.09 + fase[0]) + 0.14 * Math.abs(Math.sin(a * 0.23 + fase[1])) + 0.09 * Math.abs(Math.sin(a * 0.61 + fase[2])) + 0.05 * Math.sin(a * 1.7 + fase[3]);
      const pico = picos.reduce((m, [ap, an, k]) => Math.max(m, k * Math.max(0, 1 - Math.abs(a - ap) / an)), 0);
      return Math.max(0, lado) * (c.alto[0] + (c.alto[1] - c.alto[0]) * Math.min(1, ond + pico));
    };
    // la cara de cada tramo, en dos: del pie a media ladera (que entra o sale, y así se ven los espolones) y de ahí a la cresta
    const media = (a: number, h: number) => [c.r - h * (0.75 + 0.5 * Math.sin(a * 0.47 + fase[1] * 2)), h * (0.5 + 0.12 * Math.sin(a * 0.71 + fase[2]))] as const;
    const P = (a: number, r: number, y: number) => new V3(r * Math.cos(a * rad), y, r * Math.sin(a * rad));
    // el punto de la fila k (0 el pie, 1 media ladera, 2 la cresta) en el ángulo a
    const F = (a: number, k: number) => { const h = alto(a); if (k === 2) return P(a, c.r, h); if (k === 1) { const [r, y] = media(a, h); return P(a, r, y); } return P(a, c.r - 1.6 * h - 30, -0.6); };
    // y su normal suave (Nico, 4-dic: «mejora el terreno a lo lejos… más realista y hermoso»: de caras planas se veía de
    // triángulos), de cara a la villa (material.ts, Lejos se ilumina con la normal de sus vértices)
    const N = (a: number, k: number) => {
      const tk = F(a, Math.min(2, k + 1)).sub(F(a, Math.max(0, k - 1))), ta = F(a + 0.4, k).sub(F(a - 0.4, k));
      const n = new V3().crossVectors(ta, tk).normalize();
      return n.y < 0 ? n.negate() : n;
    };
    for (let a = A0; a < A1 - 1e-6; a += c.paso) {
      const b = Math.min(A1, a + c.paso), ha = alto(a), hb = alto(b);
      if (ha < 1 && hb < 1) continue;
      for (let k = 0; k < 2; k++) {
        const col = new THREE.Color(c.color), o: Pieza = { kind: Kind.Lejos };   // (de un solo tono cada fila: con la luz suave, el tono de cada cara la rayaba)
        const v = [[a, k], [b, k + 1], [a, k + 1], [a, k], [b, k], [b, k + 1]] as const, pv = F(a, k);
        for (const [aa, kk] of v) S.push(F(aa, kk), N(aa, kk), col, o, pv);
      }
    }
  }
}

// ---------- la tierra de alrededor ----------
// Lo que hay más allá de la maqueta, hasta 330 m: campos de trigo, de cebada, barbechos, viñas y prados en parcelas, con
// encinas sueltas y en manchas, y los caminos que siguen. Solo para los episodios (la maqueta del visor sigue siendo una
// maqueta): sin esto, los planos de lejos muestran el negro de afuera. Lo que se siembra es lo de la tierra de
// Torrelaguna (cereal y viña, la-tierra-de-toledo.md); el reparto de las parcelas es de trabajo.
export function construirTierra() {
  // L: hasta dónde hay campos; LS: hasta dónde llegan el suelo y la sierra (desde el 1-dic, con la cerca de Torrelaguna,
  // la villa ocupa casi 400 m: la sierra empieza más allá)
  const T = rngOf(330), L = 330, LS = 460;
  box(S, -2 * LS, -0.6, -2 * LS, 2 * LS, -0.012, 2 * LS, { color: GRASS_LEJOS, kind: Kind.PastoSerie });   // (más allá de la sierra, para los planos de toda la villa)
  box(S, -LEJOS, -0.7, -LEJOS, LEJOS, -0.05, LEJOS, { color: 0xa9b679, kind: Kind.PastoSerie });          // y hasta el horizonte (sierraDeLejos)
  sierraDeLejos();
  // dentro de la villa (la maqueta, o dentro de la cerca de barrios.ts, con unos metros de ronda afuera, o el arrabal)
  const dentro = (x0: number, z0: number, x1: number, z1: number) => (x1 > -52 && x0 < 42 && z1 > -38 && z0 < 38) ||
    [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]].some(([x, z]) => aLaCerca(x, z) > -8 || enElArrabal(x, z, 6));
  // los caminos que salen de las puertas (trazado.ts) y su distancia
  const CAMINOS = Object.values(TRAZADO.caminos).flat();
  const aLinea = (x: number, z: number, lineas: [number, number][][]) => {
    let d = Infinity;
    for (const l of lineas) for (let i = 0; i < l.length - 1; i++) {
      const [ax, az] = l[i], [bx, bz] = l[i + 1], ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez;
      const t = L2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / L2)) : 0;
      d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t));
    }
    return d;
  };
  // la sierra al norte y al oeste (la villa está «al pie de la sierra»), que sube desde los 100 m; cerca, todo llano
  const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
  const alto = (x: number, z: number) => {
    // a escala: las primeras lomas de la sierra, de 20 a 35 m sobre la villa a 200-330 m (la sierra de verdad, con sus
    // 1.500 m, queda a kilómetros y no entra en el cuadro)
    const norte = sm((-z - 250) / 170), oeste = 0.7 * sm((-x - 250) / 150), k = Math.max(norte, oeste);
    if (k <= 0) return 0;
    const borde = sm((LS - Math.abs(x)) / 25) * sm((LS - Math.abs(z)) / 25);
    return k * borde * (22 + 8 * Math.sin(x * 0.017 + z * 0.011 + 1) + 5 * Math.sin(x * 0.049 - z * 0.031) + 2 * Math.sin(x * 0.13 + z * 0.09));
  };
  // un árbol de la tierra: una encina cerca de la cerca (a menos de 40 m), la de Blender, que se ve desde las puertas y en
  // los planos de la villa; más lejos, y los chopos del arroyo, el del motor con los racimos de lejos (pesa la sexta parte:
  // con los chopos de Blender, la villa tardaba el doble en armarse)
  const arbolDeLaTierra = (sp: 'encina' | 'chopo', x: number, z: number, alto: number, semilla: number) => {
    const nombre = sp === 'encina' && aLaCerca(x, z) > -30 ? modeloDe(sp, semilla) : undefined;
    if (nombre) armarModelo(S, nombre, sp, x, z, 'verano', {}, (semilla % 628) / 100, 0, 'todo', alto / MODELOS[nombre].alto);
    else arbolEntero(S, plan(sp, alto, semilla, true), x, z);
  };
  // el arroyo Matachivos, al este, que baja del norte pegado a la cerca (trazado.ts), con chopos en las orillas
  const ocupado = (x: number, z: number, m = 0) => alto(x, z) > 0.3 || aLinea(x, z, TRAZADO.arroyo) < 7 + m || aLinea(x, z, CAMINOS) < 3 + m;
  // (el azar de las hazas de antes, en cuadrícula: se gasta igual, para que lo que sigue —la sierra, los chopos, las
  // encinas— salga donde estaba)
  for (let x = -L; x < L; x += 72) for (let z = -L; z < L; z += 48) {
    const x0 = x + T() * 6, z0 = z + T() * 5, x1 = x + 72 - 1.5 - T() * 14, z1 = z + 48 - 1.5 - T() * 10;
    if (!dentro(x0 - 2, z0 - 2, x1 + 2, z1 + 2)) { T(); T(); T(); }
  }
  const lindes = hazas(dentro, alto, (x, z) => aLinea(x, z, TRAZADO.arroyo));
  // las lomas: una malla con la normal de su ladera en cada vértice, que se ilumina suave (Kind.Ladera), del verde del
  // monte y con las manchas del pasto; antes, de caras planas de dos verdes al azar, se veía de triángulos. Verde abajo
  // (encinar y monte), pardo arriba y con la roca clara en lo alto
  const PASO = 15, e = 1.5;
  const normal = (x: number, z: number) => new V3(-(alto(x + e, z) - alto(x - e, z)) / (2 * e), 1, -(alto(x, z + e) - alto(x, z - e)) / (2 * e)).normalize();
  for (let x = -LS; x < LS; x += PASO) for (let z = -LS; z < LS; z += PASO) {
    const h = [alto(x, z), alto(x + PASO, z), alto(x + PASO, z + PASO), alto(x, z + PASO)];
    if (Math.max(...h) < 0.2) continue;
    const p = [new V3(x, h[0] - 0.02, z), new V3(x + PASO, h[1] - 0.02, z), new V3(x + PASO, h[2] - 0.02, z + PASO), new V3(x, h[3] - 0.02, z + PASO)];
    const nv = p.map((q) => normal(q.x, q.z));
    for (const [a, b, c] of [[0, 2, 1], [0, 3, 2]]) {
      const y = (p[a].y + p[b].y + p[c].y) / 3; T();
      const col = new THREE.Color(y < 26 ? 0x76914c : y < 45 ? 0x83845a : y < 70 ? 0x9c9384 : 0xb8ae9c), pv = p[a].clone().add(p[b]).add(p[c]).divideScalar(3);
      for (const i of [a, b, c]) S.push(p[i], nv[i], col, { kind: Kind.Ladera }, pv);
    }
    if (h[0] > 1 && T() < 0.5) {                                              // encinas en la falda
      const xx = x + T() * PASO, zz = z + T() * PASO, yy = alto(xx, zz);
      arbolEntero(S, plan('encina', 6.5 + T() * 3, Math.round(xx * 3 + zz * 17), true), xx, zz, 'verano', {}, yy - 0.2);
    }
  }
  // el arroyo y sus chopos, cada 6 m de cauce
  for (const l of TRAZADO.arroyo) for (let i = 0; i < l.length - 1; i++) {
    const [ax, az] = l[i], [bx, bz] = l[i + 1], Lt = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / Lt, nz = (bx - ax) / Lt;
    if (Math.max(Math.abs(ax), Math.abs(az)) > LS) continue;
    beam(S, new V3(ax, 0.01, az), new V3(bx, 0.01, bz), 0.03, 3.2, { color: 0x86aecb, side: new V3(0, 1, 0) });
    for (let s = 0; s < Lt; s += 6) {
      const x0 = ax + (bx - ax) * s / Lt, z0 = az + (bz - az) * s / Lt;
      if (alto(x0, z0) > 0.3 || Math.max(Math.abs(x0), Math.abs(z0)) > L) continue;
      for (const sg of [-1, 1]) if (T() < 0.45) {                             // chopos de 18 a 24 m
        const x = x0 + sg * nx * (4 + T() * 2), z = z0 + sg * nz * (4 + T() * 2);
        if (aLaCerca(x, z) > -4 || enElArrabal(x, z, 2) || aLinea(x, z, CAMINOS) < 4) continue;
        arbolDeLaTierra('chopo', x, z, 18 + T() * 6, Math.round(x * 11 + z * 5));
      }
    }
  }
  // los puentes, donde los caminos cruzan el arroyo
  for (const [x, z, a] of TRAZADO.puentes) if (Math.max(Math.abs(x), Math.abs(z)) < L) puente(new Marco(x, z, -a), { t0: 1250 });
  // las eras, con sus almiares, y dos palomares
  for (const [ex, ez] of [[-232, 40], [-228, 78], [-110, 175]] as const) {
    S.add(new THREE.CylinderGeometry(7, 7, 0.05, 16), Mx(ex, 0.02, ez), { color: 0xe0cd96, kind: Kind.SueloSerie });
    for (let k = 0; k < 2; k++) { const a = T() * 6.3, r = 4.5; S.add(new THREE.ConeGeometry(2.4, 4.8, 9), Mx(ex + r * Math.cos(a), 2.4, ez + r * Math.sin(a)), { color: 0xd9b866, jitter: 0.05 }); }   // almiares de unos 5 m
  }
  for (const [px, pz] of [[245, -120], [-150, 160]] as const) {
    // un palomar redondo de unos 8 m de ancho y 6 de alto, con su alero y los agujeros de las palomas
    S.add(new THREE.CylinderGeometry(3.8, 4.0, 5.2, 14), Mx(px, 2.6, pz), { color: 0xe8dcc0, kind: Kind.Liso });
    S.add(new THREE.CylinderGeometry(3.95, 3.95, 0.25, 14), Mx(px, 4.0, pz), { color: 0xcdbb97 });
    S.add(new THREE.ConeGeometry(4.4, 2.0, 14), Mx(px, 6.2, pz), { color: TILE, kind: Kind.Teja });
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; S.add(BOXN, Mx(px + 3.85 * Math.cos(a), 4.5, pz + 3.85 * Math.sin(a), 0.2, 0.2, 0.2, -a), { color: DARKWIN }); }
  }
  // los caminos que salen de las puertas (trazado.ts), de 4 m, con sus rodadas: líneas (pueblo/caminos.ts)
  for (const l of CAMINOS) { camino(l, 4.0); rodadas(l); }
  // la villa entera: la cerca, las calles y las casas de alrededor de la maqueta (barrios.ts)
  const az = azar.guardar();
  construirBarrios();
  azar.devolver(az);
  // encinas: sueltas en los campos y en manchas
  // encinas a escala: de 7 a 10 m de alto (arboles.ts, de lejos: menos racimos)
  const encina = (x: number, z: number, s: number) => {
    if (ocupado(x, z, -3)) return;
    arbolDeLaTierra('encina', x, z, 7.8 * s, Math.round(x * 13 + z * 7));
  };
  for (let k = 0; k < 150; k++) {
    const x = (T() * 2 - 1) * L, z = (T() * 2 - 1) * L;
    if (dentro(x - 3, z - 3, x + 3, z + 3) || aLinea(x, z, CAMINOS) < 5) continue;
    encina(x, z, 0.8 + T() * 0.5);
  }
  // en las lindes de las hazas, alguna encina suelta
  for (const [x, z, s] of lindes) encina(x, z, s);
  // y en manchas, fuera de la cerca y del arrabal
  for (const [cx, cz] of [[-265, -205], [215, -250], [190, 130], [-200, 165], [60, 235]]) for (let k = 0; k < 40; k++) {
    const x = cx + (T() - 0.5) * 60, z = cz + (T() - 0.5) * 50, s = 0.9 + T() * 0.4;
    if (!dentro(x - 3, z - 3, x + 3, z + 3)) encina(x, z, s);
  }
}

// ---------- las hazas ----------
// La tierra de alrededor (Nico, 4-dic: «mejora el terreno a lo lejos, de la primera vista. Más realista y hermoso»).
// Antes eran rectángulos iguales en cuadrícula, a lo largo de los ejes, de colores de primavera, y hasta 330 m. Ahora un
// mosaico de parcelas de lados torcidos que comparten sus esquinas (una cuadrícula girada y movida), muchas partidas en
// hazas largas, como se parte la tierra al heredarla, y entre una y otra la linde de hierba; hasta 1,5 km, que más allá
// la atmósfera las borra. Los colores son los de julio en la tierra de Torrelaguna (cereal y viña,
// la-tierra-de-toledo.md): el rastrojo de lo ya segado, el trigo y la cebada sin segar, el barbecho, lo arado, alguna
// legumbre verde y las viñas. Las rayas del rastrojo y los surcos las pinta el sombreador (Kind.Campo: su dirección y su
// paso van en la normal); las hileras de las viñas cercanas, de verdad. El reparto es de trabajo.
type P2 = [number, number];
interface TipoHaza { p: number; colores: number[]; paso: number; viña?: boolean }
const HAZAS: TipoHaza[] = [
  { p: 0.34, colores: [0xdcc584, 0xd5bb76, 0xe0cc8e, 0xd8c07c], paso: 0.45 },   // rastrojo
  { p: 0.17, colores: [0xd6ac52, 0xcca04a, 0xdcb660], paso: 0.3 },              // trigo y cebada sin segar
  { p: 0.14, colores: [0xb7a078, 0xad966e, 0xbea883], paso: 1.6 },              // barbecho, con su hierba seca
  { p: 0.1, colores: [0x9a7656, 0x8e6c4e, 0xa58060], paso: 0.9 },               // arado
  { p: 0.08, colores: [0x9fae62, 0x93a45a, 0xa9b46c], paso: 0.7 },              // garbanzos, yeros, algarrobas
  { p: 0.12, colores: [0xb39c74, 0xa99270], paso: 2.0, viña: true },           // viña
  { p: 0.05, colores: [], paso: 0 },                                           // prado: se queda la hierba
];
const VID = 0x6f9a3c;
function hazas(dentro: (x0: number, z0: number, x1: number, z1: number) => boolean, alto: (x: number, z: number) => number, alArroyo: (x: number, z: number) => number) {
  const RL = 1500, CX = 62, CZ = 44, GIRO = 0.21, cg = Math.cos(GIRO), sg = Math.sin(GIRO);
  const h = (i: number, j: number, k: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  // las esquinas, compartidas: la cuadrícula girada, ondulada en grande y movida en chico
  const esquina = (i: number, j: number): P2 => {
    const u = i * CX + (h(i, j, 1) - 0.5) * CX * 0.42, v = j * CZ + (h(i, j, 2) - 0.5) * CZ * 0.42;
    const x = u * cg - v * sg, z = u * sg + v * cg;
    return [x + 14 * Math.sin(z * 0.004 + 1.3), z + 11 * Math.sin(x * 0.0035 + 0.4)];
  };
  const lindes: [number, number, number][] = [];
  const N = Math.ceil(RL * 1.45 / Math.min(CX, CZ));
  for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
    const a = esquina(i, j), b = esquina(i + 1, j), c = esquina(i + 1, j + 1), d = esquina(i, j + 1);
    const cx = (a[0] + b[0] + c[0] + d[0]) / 4, cz = (a[1] + b[1] + c[1] + d[1]) / 4;
    if (Math.hypot(cx, cz) > RL) continue;
    const pts = [a, b, c, d, [cx, cz] as P2];
    const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
    if (dentro(Math.min(...xs) - 2, Math.min(...zs) - 2, Math.max(...xs) + 2, Math.max(...zs) + 2)) continue;
    if (pts.some(([x, z]) => alto(x, z) > 0.3 || alArroyo(x, z) < 9)) continue;   // las lomas de la sierra y la ribera del arroyo
    const R = rngOf(i * 7919 + j * 104729 + 17);
    // en hazas largas: el lado largo se queda, los cortos se parten
    const largoAB = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - d[0], c[1] - d[1]) > Math.hypot(d[0] - a[0], d[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]);
    const [p0, p1, p2, p3] = largoAB ? [a, b, c, d] : [b, c, d, a];
    const n = R() < 0.6 ? 2 + Math.floor(R() * 3) : 1;
    const lerp = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let k = 0; k < n; k++) {
      // los cortes no son parejos: cada heredero, lo suyo
      const t0 = k / n + (k ? (R() - 0.5) * 0.25 / n : 0), t1 = (k + 1) / n + (k < n - 1 ? (R() - 0.5) * 0.25 / n : 0);
      const q = [lerp(p0, p3, t0), lerp(p1, p2, t0), lerp(p1, p2, t1), lerp(p0, p3, t1)];
      let r = R(), tipo = HAZAS[HAZAS.length - 1];
      for (const t of HAZAS) { if (r < t.p) { tipo = t; break; } r -= t.p; }
      if (!tipo.colores.length) continue;
      // la linde: la haza, un metro adentro
      const mx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, mz = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, linde = 0.8 + R() * 0.8;
      const ins = q.map(([x, z]): P2 => { const L = Math.hypot(x - mx, z - mz) || 1; return [x + (mx - x) * linde / L, z + (mz - z) * linde / L]; });
      const L01 = Math.hypot(ins[1][0] - ins[0][0], ins[1][1] - ins[0][1]) || 1, dir: P2 = [(ins[1][0] - ins[0][0]) / L01, (ins[1][1] - ins[0][1]) / L01];
      const col = new THREE.Color(tipo.colores[Math.floor(R() * tipo.colores.length)]).offsetHSL((R() - 0.5) * 0.012, (R() - 0.5) * 0.06, (R() - 0.5) * 0.04);
      haza(ins, dir, tipo.paso * (0.85 + R() * 0.3), col);
      const lejos = Math.hypot(mx, mz);
      if (tipo.viña && lejos < 700) hileras(ins, dir);
      if (tipo.viña && lejos < 450 && R() < 0.4) {               // la choza del viñadero, que la guarda en julio y agosto (la-aldea.md §1)
        const e = ins[3], f = ins[2];
        choza(new Marco(e[0] + (f[0] - e[0]) * 0.3 - dir[1] * 2.2, e[1] + (f[1] - e[1]) * 0.3 + dir[0] * 2.2, Math.atan2(dir[0], dir[1])), {});
      }
      if (lejos < 450 && R() < 0.1) {                              // una pared de piedra seca por un lado
        const [e, f] = R() < 0.5 ? [q[0], q[1]] : [q[3], q[2]];
        beam(S, new V3(e[0], 0.32, e[1]), new V3(f[0], 0.32, f[1]), 0.45, 0.65, { color: 0xc9bc9e, kind: Kind.Silleria, jitter: 0.05 });
      }
    }
    if (Math.hypot(cx, cz) < 1000 && R() < 0.13) { const e = [a, b, c, d][Math.floor(R() * 4)]; lindes.push([e[0] + (R() - 0.5) * 3, e[1] + (R() - 0.5) * 3, 0.85 + R() * 0.4]); }
  }
  return lindes;
}
// una haza: el cuadrilátero q (en orden), con la dirección de sus rayas y su paso en la normal (material.ts, Campo)
function haza(q: P2[], dir: P2, paso: number, col: THREE.Color) {
  const n = new V3(dir[0], paso, dir[1]), Y = 0.01, o: Pieza = { kind: Kind.Campo };
  const pv = new V3((q[0][0] + q[2][0]) / 2, Y, (q[0][1] + q[2][1]) / 2);
  const P = q.map(([x, z]) => new V3(x, Y, z));
  for (const [i, j, k] of [[0, 1, 2], [0, 2, 3]]) { S.push(P[i], n, col, o, pv); S.push(P[j], n, col, o, pv); S.push(P[k], n, col, o, pv); }
}
// las hileras de una viña, a 2 m, a lo largo de dir y recortadas por la haza (convexa)
function hileras(q: P2[], dir: P2) {
  const nx = -dir[1], nz = dir[0], ss = q.map(([x, z]) => x * nx + z * nz), s0 = Math.min(...ss), s1 = Math.max(...ss);
  for (let s = s0 + 1; s < s1 - 0.5; s += 2) {
    // dónde entra y sale la recta (s = cte) del cuadrilátero
    const cortes: number[] = [];
    for (let k = 0; k < 4; k++) {
      const a = q[k], b = q[(k + 1) % 4], sa = ss[k], sb = ss[(k + 1) % 4];
      if ((sa - s) * (sb - s) > 0 || sa === sb) continue;
      const t = (s - sa) / (sb - sa), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      cortes.push(x * dir[0] + z * dir[1]);
    }
    if (cortes.length < 2) continue;
    const u0 = Math.min(...cortes) + 0.6, u1 = Math.max(...cortes) - 0.6;
    if (u1 - u0 < 1) continue;
    const P = (u: number) => new V3(dir[0] * u + nx * s, 0.3, dir[1] * u + nz * s);
    beam(S, P(u0), P(u1), 0.55, 0.5, { color: VID, jitter: 0.04 });
  }
}
