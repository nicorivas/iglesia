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
import { aLaCerca, construirBarrios } from './barrios';
import { construirAtrio, construirMercado } from './mercado';
import { casa as armarCasa, type Casa, type Frente } from './pueblo/casa';
import { aLaPuerta, carro, choza } from './pueblo/enseres';
import { Marco } from './pueblo/marco';
import { LABORES, Tapias, corral } from './pueblo/corral';

let R = rngOf(1390);                    // let: las casas de la aldea se arman con otro azar (al final de construirVilla)
const RA = rngOf(1194);
const ICO = new THREE.IcosahedronGeometry(1, 0);
const SUELO_PLAZA = 0xd9c39a, GRASS_LEJOS = 0x9ec46a;

// ---------- una casa de la maqueta ----------
// La casa es la del pueblo entero (pueblo/casa.ts); aquí cada una es además un elemento con nombre, para mirarla sola
// en el taller. FRENTES guarda lo que queda de cada una para los enseres de la puerta (enseres()).
let nCasa = 0;
const FRENTES: Frente[] = [];
function casa(c: Casa) {
  const id = c.id ?? 'villa/casa-' + (++nCasa);
  const antes = S.elemento(id, c.nombre ?? (c.escudo ? 'La casa del concejo' : `Casa ${nCasa}`));
  FRENTES.push(armarCasa(c, R));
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
function fuente(x: number, z: number, t0: number) {
  const o: Pieza = { color: 0xcdbb97, kind: Kind.Silleria, t0 };
  S.add(new THREE.CylinderGeometry(2.0, 2.1, 0.75, 12), Mx(x, 0.375, z), o);
  S.add(new THREE.CylinderGeometry(1.75, 1.75, 0.05, 12), Mx(x, 0.72, z), { color: 0x6f9fd0, t0 });
  S.add(new THREE.CylinderGeometry(0.3, 0.38, 2.0, 8), Mx(x, 1.0, z), { ...o, kind: Kind.Liso });
  S.add(new THREE.CylinderGeometry(0.7, 0.3, 0.3, 8), Mx(x, 2.1, z), { ...o, kind: Kind.Liso });
  S.add(ICO, Mx(x, 2.45, z, 0.22, 0.22, 0.22), { ...o, kind: Kind.Liso });
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) beam(S, new V3(x + a * 0.3, 1.5, z + b * 0.3), new V3(x + a * 0.62, 1.42, z + b * 0.62), 0.07, 0.07, { color: 0x8f8270, t0 });   // caños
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
  // Van al final y con su propio azar, para que la villa de 1500 salga igual que sin ellas.
  const r0 = R; R = rngOf(1195);
  for (const c of ALDEA) casa(c);
  R = r0;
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

// ---------- la tierra de alrededor ----------
// Lo que hay más allá de la maqueta, hasta 330 m: campos de trigo, de cebada, barbechos, viñas y prados en parcelas, con
// encinas sueltas y en manchas, y los caminos que siguen. Solo para los episodios (la maqueta del visor sigue siendo una
// maqueta): sin esto, los planos de lejos muestran el negro de afuera. Lo que se siembra es lo de la tierra de
// Torrelaguna (cereal y viña, la-tierra-de-toledo.md); el reparto de las parcelas es de trabajo.
export function construirTierra() {
  const T = rngOf(330), L = 330;
  box(S, -L, -0.6, -L, L, -0.012, L, { color: GRASS_LEJOS, kind: Kind.Pasto });
  // dentro de la villa (la maqueta, o dentro de la cerca de barrios.ts, con unos metros de ronda afuera)
  const dentro = (x0: number, z0: number, x1: number, z1: number) => (x1 > -52 && x0 < 42 && z1 > -38 && z0 < 38) ||
    [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]].some(([x, z]) => aLaCerca(x, z) > -6);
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
  // un árbol de la tierra: una encina cerca de la cerca (a menos de 40 m), la de Blender, que se ve desde las puertas y en
  // los planos de la villa; más lejos, y los chopos del arroyo, el del motor con los racimos de lejos (pesa la sexta parte:
  // con los chopos de Blender, la villa tardaba el doble en armarse)
  const arbolDeLaTierra = (sp: 'encina' | 'chopo', x: number, z: number, alto: number, semilla: number) => {
    const nombre = sp === 'encina' && aLaCerca(x, z) > -40 ? modeloDe(sp, semilla) : undefined;
    if (nombre) armarModelo(S, nombre, sp, x, z, 'verano', {}, (semilla % 628) / 100, 0, 'todo', alto / MODELOS[nombre].alto);
    else arbolEntero(S, plan(sp, alto, semilla, true), x, z);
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
    if (c === 0xc8a473) {
      for (let zz = z0 + 1; zz < z1 - 0.5; zz += 2) box(S, x0 + 0.5, 0.02, zz - 0.3, x1 - 0.5, 0.55, zz + 0.3, { color: 0x6f9a3c, jitter: 0.04 });   // las hileras de la viña, a 2 m
      // y en algunas, la choza del viñadero, que la guarda en julio y agosto (la-aldea.md §1); con su propio azar
      const CH = rngOf(Math.round(x0 * 7 + z0 * 13));
      if (!tapia && CH() < 0.6) choza(new Marco(x0 + 4 + CH() * (x1 - x0 - 8), z1 + 1.6, 0), {});
    }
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
      arbolDeLaTierra('chopo', x, z, 18 + T() * 6, Math.round(x * 11 + z * 5));
    }
  }
  // las eras, con sus almiares, y dos palomares
  for (const [ex, ez] of [[54, -6], [60, 10], [-70, 128]] as const) {
    S.add(new THREE.CylinderGeometry(7, 7, 0.05, 16), Mx(ex, 0.02, ez), { color: 0xe0cd96 });
    for (let k = 0; k < 2; k++) { const a = T() * 6.3, r = 4.5; S.add(new THREE.ConeGeometry(2.4, 4.8, 9), Mx(ex + r * Math.cos(a), 2.4, ez + r * Math.sin(a)), { color: 0xd9b866, jitter: 0.05 }); }   // almiares de unos 5 m
  }
  for (const [px, pz] of [[66, -24], [-110, 132]] as const) {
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
  box(S, 3.3, -0.012, 36, 6.7, 0.03, L, { color: 0xd3bd92 });                 // y el del sur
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
    if (dentro(x - 3, z - 3, x + 3, z + 3) || Math.abs(z - 20) < 4 || Math.abs(x + 28) < 4) continue;
    encina(x, z, 0.8 + T() * 0.5);
  }
  for (const [cx, cz] of [[-150, -120], [120, -170], [180, 120], [-200, 160], [60, 230]]) for (let k = 0; k < 40; k++) encina(cx + (T() - 0.5) * 60, cz + (T() - 0.5) * 50, 0.9 + T() * 0.4);
}
