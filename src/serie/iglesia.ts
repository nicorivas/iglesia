// La iglesia de la serie, de la traza (1440) a la consagración (1497), con la románica vieja que se usa adentro hasta
// que se derriba (1496). La forma es la de Santa María Magdalena de Torrelaguna (investigacion/iglesias-modelo.md §2.2):
// tres naves de cinco tramos sin crucero, tres ábsides ochavados comunicados (el central más alto y más hondo),
// arbotantes, capillas de familia entre los contrafuertes, la torre de tres cuerpos con chapitel bajo a los pies del lado
// del Evangelio, la portada de los pies con alfiz y óculo, y al sur una portada como un retablo pintado (Aranda).
//
// El tiempo es el año: cada pieza trae el año en que aparece y, si se retira, en el que se va (aT del sombreador). Las
// fechas salen del plan de obra de abajo, que sigue a la biblia (las temporadas y los episodios). Así la línea de
// tiempo del visor se recorre sin recalcular nada. Todavía no es el catálogo pieza a pieza de version-final.md §3: los
// muros van por hiladas de 40 cm partidas en trozos de unos 3 m, no sillar a sillar.
//
// Reusa los generadores de la web: bóvedas con cimbras (vaultGen, cimbra), la armadura de par y nudillo a 45°
// (armaduraTramo) y los andamios (scaffold). Por eso la nave central tiene la sección de la web: muros en z = ±4,5,
// coronación a 18 m y clave a 17,5. Las alturas reales saldrían del levantamiento de Torrelaguna.
//
// Ejes: +x es el este (la cabecera), +z el sur. La gente, a escala real (1,65 m).
import * as THREE from 'three';
import { BOXN, Mx, Pieza, archPts, beam, box, placeShape } from '../motor/geometria';
import { Kind, Mode } from '../motor/material';
import { scene } from '../motor/render';
import { V2, V3, azar, clamp, rngOf } from '../motor/util';
import { poblar } from './gente';
import { S } from '../obra/escena';
import { TiemposBoveda, ribLine, vaultGen, jitR } from '../obra/bovedas';
import { cimbra } from '../obra/cimbra';
import { ALERO_Z, CUMBRE_Y, MURO_Y, TiemposArmadura, armaduraTramo, tejaY } from '../obra/armadura';
import { scaffold } from '../obra/andamios';
import { construirTierra, construirVilla } from './villa';
import { hornearCaminos } from './pueblo/caminos';
import { construirPais } from './pais';
import { armarVida, campana } from './vida';
import { FOSA_1437, cementerioViejo, fosa } from './cementerio';
import { apuntado, arista, bolas, canecillos, carpanel, faldon, gargola, marco, medioPunto, nido, pinaculo as pinaculoRico, roseton, sobre, traceria } from './adorno';
import { BELL } from '../obra/torre';
const GORRON = new THREE.CylinderGeometry(0.035, 0.035, 0.16, 8).rotateX(Math.PI / 2);   // el eje de una campana, a lo largo de z
import { DARKWIN, DUG, EARTH, FOUND, GOLD, GRASS, PLEM, TILE_D, WOOD, WOOD2 } from '../obra/paleta';

// ---------- el plan de obra, en años (1446.5 es mediados de 1446) ----------
// La línea de tiempo empieza con la iglesia románica: se levanta hacia 1200 (fecha de trabajo ⟨por verificar⟩; la
// tierra quedó en el arzobispado de Toledo en 1085 y la aldea se hizo villa en 1390, *toledo* §2). La obra nueva
// empieza en 1438, con el prólogo de la biblia.
export const AÑO0 = 1190, AÑO_OBRA = 1438, AÑO_FIN = 1500;
type Fase = [number, number];
export const PLAN = {
  traza: 1440.3,                         // ep. 7: estacas y cordeles
  zanjasCabecera: [1441.0, 1441.9] as Fase, primeraPiedra: 1441.6,
  cabecera: [1442.3, 1454.8] as Fase,    // los tres ábsides y el presbiterio, hilada a hilada
  techoProvisional: [1455.2, 1478.7] as Fase,
  capillaInes: [1456.5, 1460.8] as Fase, // ep. 27: se vende en 1456
  zanjasNave: [1454.2, 1455.0] as Fase,
  naveBaja: [1455.0, 1462.0] as Fase,    // muros laterales y pilares hasta 6 m; la parada (1462–1473) los deja así
  naveAlta: [1474.1, 1476.6] as Fase,    // muros laterales hasta arriba (después de la suscripción de 1474)
  pilaresAltos: [1474.5, 1475.5] as Fase, formeros: [1475.5, 1476.6] as Fase, claristorio: [1476.3, 1478.2] as Fase,
  fachada: [1476.0, 1479.5] as Fase, arbotantes: [1477.0, 1478.6] as Fase,
  armadura: [1478.6, 1480.6] as Fase, teja: [1480.6, 1481.9] as Fase,
  bovedaCabecera: [1481.0, 1482.3] as Fase, bovedasNave: [1482.4, 1489.0] as Fase, estrella: 1489.8,
  portadaSur: [1486.0, 1487.6] as Fase, torre: [1486.2, 1493.0] as Fase, chapitel: 1493.3, campana: 1493.5,
  vidrieras: [1494.0, 1494.9] as Fase, sinAndamios: 1495.3, derriboVieja: 1496.2, consagracion: 1497.3,
};
// la románica: cimientos, muros y ábside, tejado y espadaña (fechas de trabajo ⟨por verificar⟩)
export const VIEJA_PLAN = { zanjas: [1194.5, 1195.3] as Fase, muros: [1195.4, 1203.5] as Fase, tejado: [1203.6, 1205.8] as Fase, espadana: [1205.0, 1208.5] as Fase, grieta: 1437.7 };
const en = (f: Fase, x: number) => f[0] + (f[1] - f[0]) * clamp(x);
const este = (x: number) => clamp((24 - x) / 40);     // 0 en la cabecera, 1 a los pies: la obra va de este a oeste

// ---------- medidas ----------
const TRAMO = 6, X0 = -15, X1 = 15, XP = 20;           // cinco tramos; el presbiterio recto hasta x = 20, y su ochavo
const ZN = 4.5, ZL = 10.5, E = 1.2, FN = ZN + E / 2, FL = ZL + E / 2, XF = X0 - E;
const H_ALTA = MURO_Y, H_LAT = 11.0, T_ALTA = 12.9;    // coronación de la nave central (la de la web) y de las laterales
const YF = 7.0, YT = 11.4;                             // arranque y remate de los arcos formeros
const YS_N = 13, R_N = 4.5, YS_L = 7.0, R_L = 3.0;     // bóvedas: arranque y flecha, nave central y laterales
const CORTE = 9, CORTE_TECHO = 1, VIEJA_CORTE = 50;    // la planta corta la obra a 9 m y quita los tejados; la vieja no se corta en
                                                       // planta, pero entra en la sección (todo lo que tiene corte entre 1 y 99)

// dolomía dorada, como la de Torrelaguna en las fotos; B para contrafuertes y molduras, C para la portada pintada
const PIEDRA = 0xe3c690, PIEDRA_B = 0xd6b47e, PIEDRA_C = 0xeed8ab, VIEJA = 0xc9b48e;
const SS = Kind.SilleriaSerie;
type Cuando = (x: number, z: number, y: number) => number;

const piedra = (t0: number, o: Pieza = {}): Pieza => ({ color: PIEDRA, kind: SS, t0, cut: CORTE, ...o });
const molde = (t0: number, o: Pieza = {}): Pieza => ({ color: PIEDRA_B, kind: Kind.Liso, t0, cut: CORTE, ...o });

// ---------- muros por hiladas ----------
const HILADA = 0.4;
// un muro de a a b (ejes en planta), de y0 a y1: hiladas de 40 cm partidas en trozos de unos 3 m, cada una con su año
// huecos: [u0, u1, alto] a lo largo del muro (desde a): ahí las hiladas de abajo de «alto» no se ponen
function muro(a: [number, number], b: [number, number], y0: number, y1: number, t: number, cuando: Cuando, o: Pieza = {}, huecos: [number, number, number][] = []) {
  const A = new V3(a[0], 0, a[1]), d = new V3(b[0] - a[0], 0, b[1] - a[1]), L = d.length(); d.normalize();
  const side = new V3(-d.z, 0, d.x), nT = Math.max(1, Math.round(L / 3)), nH = Math.max(1, Math.round((y1 - y0) / HILADA)), hh = (y1 - y0) / nH;
  for (let i = 0; i < nH; i++) {
    const ya = y0 + i * hh;
    let trozos: [number, number][] = Array.from({ length: nT }, (_, k) => [-t / 2 + (L + t) * k / nT, -t / 2 + (L + t) * (k + 1) / nT]);
    for (const [h0, h1, alto] of huecos) if (ya < alto) trozos = trozos.flatMap(([p, q]) => [[p, Math.min(q, h0)], [Math.max(p, h1), q]] as [number, number][]).filter(([p, q]) => q - p > 0.05);
    for (const [u0, u1] of trozos) {
      // cada trozo se monta un milímetro sobre los vecinos: una rendija, aunque sea de milímetros, deja ver el fondo a
      // destellos cuando la cámara se mueve; lo que se monta queda adentro, y el orden por pieza (uSesgo) resuelve lo que coincide
      const p0 = A.clone().addScaledVector(d, u0 - 0.001), p1 = A.clone().addScaledVector(d, u1 + 0.001), m = p0.clone().lerp(p1, 0.5);
      beam(S, new V3(p0.x, ya + hh / 2, p0.z), new V3(p1.x, ya + hh / 2, p1.z), t, hh + 0.002,
        { color: PIEDRA, kind: SS, cut: CORTE, ...o, side, t0: cuando(m.x, m.z, ya), pivot: new V3(m.x, ya, m.z) });
    }
  }
}
// un bloque macizo (contrafuerte, pilar, cuerpo de torre) que sube por tramos de 1,2 m
function bloque(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, cuando: Cuando, o: Pieza = {}) {
  const n = Math.max(1, Math.round((y1 - y0) / 1.2)), h = (y1 - y0) / n, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
  for (let i = 0; i < n; i++) box(S, x0, y0 + i * h, z0, x1, y0 + (i + 1) * h + (i < n - 1 ? 0.002 : 0), z1, { color: PIEDRA_B, kind: SS, cut: CORTE, ...o, t0: cuando(xc, zc, y0 + i * h) });
}
// pilar de la nave: núcleo redondo con cuatro baquetones, basa ochavada y capitel corrido hasta el arranque de los
// formeros; de ahí arriba, macizo, metido en el muro
function pilar(x: number, z: number, cuando: Cuando) {
  const o = (y: number): Pieza => ({ color: PIEDRA, kind: Kind.Liso, cut: CORTE, t0: cuando(x, z, y) });
  S.add(new THREE.CylinderGeometry(0.8, 0.86, 0.55, 8), Mx(x, 0.275, z, 1, 1, 1, Math.PI / 8), o(0));
  const n = 5, y0 = 0.55, y1 = YF - 0.45, h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const yc = y0 + h * (i + 0.5), oi = o(y0 + h * i);
    S.add(new THREE.CylinderGeometry(0.5, 0.5, h, 10), Mx(x, yc, z), oi);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.add(new THREE.CylinderGeometry(0.17, 0.17, h, 8), Mx(x + a * 0.55, yc, z + b * 0.55), oi);
  }
  S.add(new THREE.CylinderGeometry(0.82, 0.62, 0.45, 8), Mx(x, YF - 0.225, z, 1, 1, 1, Math.PI / 8), o(YF - 0.45));
  bloque(x - 0.6, YF, z - 0.6, x + 0.6, YT, z + 0.6, cuando, { color: PIEDRA });
}
// un ochavo: los vértices de -90° a 90° alrededor de (cx, cz), mirando al este
const ochavo = (cx: number, cz: number, r: number) => [-90, -45, 0, 45, 90].map((g) => [cx + r * Math.cos(g * Math.PI / 180), cz + r * Math.sin(g * Math.PI / 180)] as [number, number]);

// ---------- huecos ----------
// Ventana: un derrame de dos órdenes que sale del muro, así el vidrio queda hundido y en sombra; la tracería, y el
// hueco oscuro hasta que llega la vidriera. Con grueso (el del muro), también la cara de adentro, para la sección.
const desde = (sh: THREE.Shape, dy: number) => { const p = new THREE.Shape(sh.getPoints().map((q) => V2(q.x, q.y + dy))); return p; };
function ventana(c: THREE.Vector3, afuera: THREE.Vector3, w: number, h: number, cuando: Cuando, grueso = 0) {
  const t = cuando(c.x, c.z, c.y + h), tv = en(PLAN.vidrieras, este(c.x));
  sobre(marco(apuntado(w + 0.6, h + 0.55), desde(apuntado(w + 0.26, h + 0.25), 0.13)), c.clone().add(new V3(0, -0.25, 0)), afuera, 0.1, 0.2, molde(t));
  sobre(marco(apuntado(w + 0.26, h + 0.25), desde(apuntado(w, h), 0.12)), c.clone().add(new V3(0, -0.12, 0)), afuera, 0.16, 0.32, molde(t));
  sobre(traceria(w, h), c, afuera, 0.11, 0.1, molde(t + 0.05, { color: PIEDRA_C }));
  sobre(apuntado(w, h), c, afuera, 0.02, 0.04, { color: DARKWIN, t0: t, t1: tv, cut: CORTE });
  sobre(apuntado(w, h), c, afuera, 0.03, 0.04, { color: 0x6b6f8e, kind: Kind.Vidriera, t0: tv, cut: CORTE });
  if (grueso > 0) {                                   // la cara de adentro: el vidrio con su luz y un marco liso
    const ci = c.clone().addScaledVector(afuera, -grueso), adentro = afuera.clone().negate();
    sobre(marco(apuntado(w + 0.36, h + 0.3), desde(apuntado(w, h), 0.15)), ci.clone().add(new V3(0, -0.15, 0)), adentro, 0.06, 0.12, molde(t, { color: PIEDRA }));
    sobre(traceria(w, h), ci, adentro, 0.05, 0.06, molde(t + 0.05, { color: PIEDRA_C }));
    sobre(apuntado(w, h), ci, adentro, 0.01, 0.02, { color: DARKWIN, t0: t, t1: tv, cut: CORTE });
    sobre(apuntado(w, h), ci, adentro, 0.015, 0.02, { color: 0x6b6f8e, kind: Kind.Vidriera, t0: tv, cut: CORTE });
  }
}
// Portada abocinada: las arquivoltas se hunden en escalones desde el frente hasta la puerta, con un baquetón en cada
// rincón de las jambas que sigue por el arco. Como el muro no se cava, la portada sale de él en un antecuerpo con su
// alfiz. Con tímpano, la puerta es carpanel y arriba queda un relieve.
function portada(c: THREE.Vector3, afuera: THREE.Vector3, w: number, h: number, t: number, arquivoltas = 3, color = PIEDRA_B, timpano = false) {
  const paso = 0.26, d = new V3(afuera.z, 0, -afuera.x), Ow = w + 0.5 * arquivoltas + 0.8, Oh = h + 0.32 * arquivoltas + 0.7;
  const o = (dt: number, extra: Pieza = {}): Pieza => ({ color, kind: Kind.Liso, t0: t + dt, cut: CORTE, ...extra });
  for (let j = 1; j <= arquivoltas; j++) {            // capa j: de (j-1)·paso a j·paso desde el muro, con el hueco del orden j-1
    const hw = w + 0.5 * (j - 1), hh = h + 0.32 * (j - 1), hs = Math.max(0, hh - 0.866 * hw), arc = archPts(hw, 12);
    const pts = [V2(-Ow / 2, 0), V2(-hw / 2, 0)];
    for (const q of arc) pts.push(V2(q.x, q.y + hs));
    pts.push(V2(hw / 2, 0), V2(Ow / 2, 0), V2(Ow / 2, Oh), V2(-Ow / 2, Oh));
    sobre(new THREE.Shape(pts), c, afuera, (j - 0.5) * paso, paso, o(0.04 * j));
    if (j < arquivoltas || arquivoltas === 1) {      // el baquetón del rincón: fuste, capitel y la moldura que sigue el arco
      const hw2 = hw + 0.5, hs2 = Math.max(0, hh + 0.32 - 0.866 * hw2), dep = j * paso + 0.09, rr = 0.085;
      for (const sg of [-1, 1]) {
        const base = c.clone().addScaledVector(d, sg * (hw2 / 2 - 0.1)).addScaledVector(afuera, dep);
        S.add(new THREE.CylinderGeometry(rr, rr, hs2, 6), Mx(base.x, hs2 / 2, base.z), o(0.2));
        box(S, base.x - 0.16, hs2 - 0.22, base.z - 0.16, base.x + 0.16, hs2, base.z + 0.16, o(0.21));
        box(S, base.x - 0.15, 0, base.z - 0.15, base.x + 0.15, 0.35, base.z + 0.15, o(0.2));
      }
      const curva = new THREE.CatmullRomCurve3(archPts(hw2 - 0.2, 12).map((q) => c.clone().addScaledVector(d, q.x).add(new V3(0, q.y + hs2 + 0.02, 0)).addScaledVector(afuera, dep)));
      S.add(new THREE.TubeGeometry(curva, 20, rr, 5, false), new THREE.Matrix4(), o(0.22));
    }
  }
  // el alfiz: una moldura que enmarca el arco, y la cornisa del antecuerpo
  const fr = c.clone().addScaledVector(afuera, arquivoltas * paso);
  for (const [x0, x1, y0, y1] of [[-Ow / 2, -Ow / 2 + 0.2, 0.4, Oh - 0.15], [Ow / 2 - 0.2, Ow / 2, 0.4, Oh - 0.15], [-Ow / 2, Ow / 2, Oh - 0.35, Oh - 0.15]]) {
    const a = fr.clone().addScaledVector(d, x0), b = fr.clone().addScaledVector(d, x1);
    beam(S, a.clone().setY((y0 + y1) / 2).addScaledVector(afuera, 0.06), b.clone().setY((y0 + y1) / 2).addScaledVector(afuera, 0.06), 0.12, y1 - y0, { ...o(0.3), side: afuera });
  }
  const cs = c.clone().addScaledVector(afuera, arquivoltas * paso / 2);
  beam(S, cs.clone().addScaledVector(d, -Ow / 2 - 0.1).setY(Oh + 0.1), cs.clone().addScaledVector(d, Ow / 2 + 0.1).setY(Oh + 0.1), arquivoltas * paso + 0.3, 0.2, { ...o(0.32), side: afuera });
  // la puerta, y el tímpano con su relieve
  const madera: Pieza = { color: WOOD2, kind: Kind.Madera, t0: t + 0.4, cut: CORTE };
  if (timpano) {
    sobre(apuntado(w, h), c, afuera, 0.04, 0.08, o(0.3, { color: PIEDRA_C }));
    sobre(carpanel(w * 0.94, h * 0.66), c, afuera, 0.09, 0.04, madera);
    box(S, ...(caja(c.clone().addScaledVector(afuera, 0.12).setY(h * 0.66 + 0.06), d, afuera, w * 0.96, 0.24, 0.24)), o(0.32));
    figura(c.clone().addScaledVector(afuera, 0.1).setY(h * 0.7), afuera, Math.min(1.5, h * 0.28), 0x8f3a3a, t + 0.35);
  } else sobre(apuntado(w, h), c, afuera, 0.05, 0.06, madera);
  for (const sg of [-1, 1]) for (let k = 1; k <= 3; k++)            // clavos de la puerta, en filas
    S.add(new THREE.OctahedronGeometry(0.035, 0), Mx(...xyz(c.clone().addScaledVector(d, sg * w * 0.22).addScaledVector(afuera, 0.12).setY(h * 0.16 * k))), { color: 0x4a4650, t0: t + 0.45, cut: CORTE });
}
const xyz = (p: THREE.Vector3): [number, number, number] => [p.x, p.y, p.z];
// una caja centrada en p, de ancho a lo largo de d, alto y fondo hacia afuera
function caja(p: THREE.Vector3, d: THREE.Vector3, afuera: THREE.Vector3, ancho: number, alto: number, fondo: number): [number, number, number, number, number, number] {
  const ex = Math.abs(d.x) * ancho / 2 + Math.abs(afuera.x) * fondo / 2, ez = Math.abs(d.z) * ancho / 2 + Math.abs(afuera.z) * fondo / 2;
  return [p.x - ex, p.y, p.z - ez, p.x + ex, p.y + alto, p.z + ez];
}
// Una figura en relieve, como las de los tímpanos y los nichos: el manto, las manos juntas, la cabeza con su nimbo.
function figura(p: THREE.Vector3, afuera: THREE.Vector3, alto: number, manto: number, t: number, nimbo = true) {
  const a = alto, o: Pieza = { color: PIEDRA_C, kind: Kind.Liso, t0: t, cut: CORTE };
  sobre(new THREE.Shape([V2(-0.2 * a, 0), V2(0.2 * a, 0), V2(0.13 * a, 0.62 * a), V2(0.09 * a, 0.78 * a), V2(-0.09 * a, 0.78 * a), V2(-0.13 * a, 0.62 * a)]), p, afuera, 0.06, 0.12, { ...o, color: manto });
  const claro = new THREE.Color(manto).lerp(new THREE.Color(0xf3e9d6), 0.55).getHex();                // la túnica, entre los bordes del manto
  sobre(new THREE.Shape([V2(-0.05 * a, 0.0), V2(0.05 * a, 0.0), V2(0.04 * a, 0.6 * a), V2(-0.04 * a, 0.6 * a)]), p, afuera, 0.13, 0.04, { ...o, color: claro });
  if (nimbo) sobre(new THREE.Shape(Array.from({ length: 12 }, (_, i) => V2(0.13 * a * Math.cos(i * Math.PI / 6), 0.88 * a + 0.13 * a * Math.sin(i * Math.PI / 6)))), p, afuera, 0.05, 0.04, { ...o, color: GOLD });
  sobre(new THREE.Shape(Array.from({ length: 10 }, (_, i) => V2(0.075 * a * Math.cos(i * Math.PI / 5), 0.87 * a + 0.085 * a * Math.sin(i * Math.PI / 5)))), p, afuera, 0.1, 0.1, { ...o, color: 0xe7c9a3 });
  sobre(new THREE.Shape(Array.from({ length: 6 }, (_, i) => V2(0.04 * a * Math.cos(i * Math.PI / 3), 0.5 * a + 0.035 * a * Math.sin(i * Math.PI / 3)))), p, afuera, 0.16, 0.04, { ...o, color: 0xe7c9a3 });   // las manos juntas
}
function vano(c: THREE.Vector3, afuera: THREE.Vector3, w: number, h: number, t: number) {
  sobre(apuntado(w + 0.36, h + 0.2), c.clone().add(new V3(0, -0.1, 0)), afuera, 0.04, 0.1, molde(t));
  sobre(apuntado(w, h), c, afuera, 0.1, 0.04, { color: DARKWIN, t0: t, cut: CORTE });
}

// El retablo mayor, a la manera hispanoflamenca de fines del XV: un banco, tres cuerpos de cinco calles con tablas
// pintadas bajo doseletes dorados, la Magdalena en la calle del medio, el Calvario arriba y un guardapolvo alrededor.
// Mira al oeste; x es su frente e y0 el suelo del presbiterio. Las escenas son manchas de color, no historias.
const rect = (w: number, h: number) => new THREE.Shape([V2(-w / 2, 0), V2(w / 2, 0), V2(w / 2, h), V2(-w / 2, h)]);
function retablo(x: number, y0: number, t: number) {
  const n = new V3(-1, 0, 0), Rr = rngOf(1497), calles = [1.0, 1.0, 1.4, 1.0, 1.0], W = 5.4, cuerpos = [0.9, 2.05, 2.05, 2.05], H = 8.6;
  const o = (dt: number, color = GOLD): Pieza => ({ color, kind: Kind.Liso, t0: t + dt, cut: CORTE });
  const en0 = (u: number, y: number) => new V3(x, y, u);
  box(S, x, y0, -W / 2 - 0.1, x + 0.45, y0 + H - 1.6, W / 2 + 0.1, o(0, 0x9c6f2a));               // la caja
  const CIELO = [GOLD, 0x2f4d8c, GOLD, 0x3a6a5a, GOLD], SUELO = [0x6a8c4a, 0x9a7a4a, 0x7a6a8a], MANTO = [0xa8322e, 0x2f4d8c, 0x3c7a4a, 0xd9a948, 0x7a3a7a];
  let yb = y0;
  cuerpos.forEach((h, r) => {
    let u = -W / 2;
    calles.forEach((w, c) => {
      const uc = u + w / 2; u += w;
      if (c === 2 && (r === 1 || r === 2)) return;                                       // el nicho de la Magdalena
      const banco = r === 0, ph = h - (banco ? 0.2 : 0.5), base = en0(uc, yb + 0.1);
      sobre(rect(w - 0.12, ph), base, n, 0.05, 0.04, o(0.05, banco ? 0x7a3a3a : CIELO[Math.floor(Rr() * CIELO.length)]));
      sobre(rect(w - 0.12, ph * 0.32), base, n, 0.07, 0.02, o(0.06, SUELO[Math.floor(Rr() * SUELO.length)]));
      if (!banco) {
        const nf = Rr() < 0.5 ? 1 : 2;
        for (let f = 0; f < nf; f++) figura(en0(uc + (nf === 2 ? (f - 0.5) * w * 0.38 : 0), yb + 0.18), n, ph * 0.72, MANTO[Math.floor(Rr() * MANTO.length)], t + 0.08);
        sobre(marco(apuntado(w - 0.06, ph + 0.05), desde(apuntado(w - 0.26, ph - 0.12), 0.06)), en0(uc, yb + 0.1), n, 0.14, 0.06, o(0.1));   // el doselete
        for (const dx of [-0.32, 0, 0.32]) S.add(new THREE.ConeGeometry(0.07, 0.36, 4), Mx(x - 0.16, yb + h - 0.18, uc + dx * w), o(0.12));
      } else figura(en0(uc, yb + 0.1), n, ph * 0.8, MANTO[c % MANTO.length], t + 0.08, true);
    });
    // las entrecalles y la imposta de cada cuerpo
    let ue = -W / 2;
    for (let c = 0; c <= calles.length; c++) { beam(S, en0(ue, yb), en0(ue, yb + h), 0.12, 0.2, { ...o(0.1), side: n }); S.add(new THREE.ConeGeometry(0.09, 0.4, 4), Mx(x - 0.2, yb + h + 0.2, ue), o(0.12)); ue += calles[c] ?? 0; }
    beam(S, en0(-W / 2 - 0.05, yb + h), en0(W / 2 + 0.05, yb + h), 0.16, 0.24, { ...o(0.1), side: n });
    yb += h;
  });
  // la calle del medio: el nicho con la Magdalena de bulto, bajo un doselete grande
  const ym = y0 + cuerpos[0];
  sobre(rect(1.3, 4.0), en0(0, ym + 0.05), n, 0.03, 0.04, o(0.05, 0x2f4d8c));
  figura(en0(0, ym + 0.25), n, 2.6, 0xa8322e, t + 0.15);
  sobre(marco(apuntado(1.38, 4.1), desde(apuntado(1.12, 3.8), 0.05)), en0(0, ym), n, 0.18, 0.1, o(0.12));
  for (const dz of [-0.45, 0, 0.45]) S.add(new THREE.ConeGeometry(0.1, 0.55, 4), Mx(x - 0.2, ym + 4.25, dz), o(0.13));
  // el ático: el Calvario, con la Virgen y san Juan
  const ya = y0 + cuerpos.reduce((a, b) => a + b, 0);
  sobre(new THREE.Shape([V2(-1.5, 0), V2(1.5, 0), V2(1.5, 1.0), V2(0, 1.75), V2(-1.5, 1.0)]), en0(0, ya), n, 0.04, 0.3, o(0.15, 0x2f4d8c));
  beam(S, en0(0, ya + 0.1).add(new V3(-0.25, 0, 0)), en0(0, ya + 1.65).add(new V3(-0.25, 0, 0)), 0.1, 0.1, o(0.2, 0x5a3a28));
  beam(S, en0(-0.45, ya + 1.25).add(new V3(-0.25, 0, 0)), en0(0.45, ya + 1.25).add(new V3(-0.25, 0, 0)), 0.08, 0.08, o(0.2, 0x5a3a28));
  beam(S, en0(0, ya + 0.6).add(new V3(-0.3, 0, 0)), en0(0, ya + 1.3).add(new V3(-0.3, 0, 0)), 0.07, 0.12, o(0.21, 0xeadfcf));
  for (const dz of [-0.85, 0.85]) figura(en0(dz, ya + 0.08), n, 1.0, dz < 0 ? 0x2f4d8c : 0xa8322e, t + 0.22);
  // el guardapolvo: tablas inclinadas que cierran el retablo por los costados y arriba
  for (const sg of [-1, 1]) beam(S, new V3(x - 0.25, y0, sg * (W / 2 + 0.25)), new V3(x - 0.25, ya + 0.6, sg * (W / 2 + 0.25)), 0.4, 0.14, { ...o(0.25, 0x2f6a5a), side: new V3(-1, 0, sg * 0.8).normalize() });
  for (const sg of [-1, 1]) beam(S, new V3(x - 0.25, ya + 0.6, sg * (W / 2 + 0.25)), new V3(x - 0.25, ya + 2.0, 0), 0.4, 0.14, { ...o(0.25, 0x2f6a5a), side: new V3(-1, 0.6, 0).normalize() });
  S.add(new THREE.OctahedronGeometry(0.18, 0), Mx(x - 0.3, ya + 2.15, 0), o(0.3));
}
// ---------- contrafuertes, pináculos, arbotantes ----------
function pinaculo(x: number, y: number, z: number, t: number, s = 0.6, h = 2.4) {
  pinaculoRico(x, y, z, t, { color: PIEDRA_B, kind: Kind.Liso, cut: CORTE }, s, h);
}
function talud(o: THREE.Vector3, afuera: THREE.Vector3, fondo: number, alto: number, ancho: number, t: number) {
  placeShape(S, new THREE.Shape([V2(0, 0), V2(fondo, 0), V2(0, alto)]), o, afuera, ancho, molde(t));
}
function contrafuerte(p: THREE.Vector3, afuera: THREE.Vector3, alto: number, cuando: Cuando, fondo = 2.4, ancho = 1.3) {
  const lado = new V3(-afuera.z, 0, afuera.x), h1 = alto * 0.6, f2 = fondo * 0.68;
  const cuerpo = (f: number, y0: number, y1: number) => {
    const a = p.clone().addScaledVector(lado, -ancho / 2), b = p.clone().addScaledVector(lado, ancho / 2).addScaledVector(afuera, f);
    bloque(Math.min(a.x, b.x), y0, Math.min(a.z, b.z), Math.max(a.x, b.x), y1, Math.max(a.z, b.z), cuando);
  };
  cuerpo(fondo, 0, h1); talud(p.clone().addScaledVector(afuera, f2).setY(h1), afuera, fondo - f2, 0.7, ancho, cuando(p.x, p.z, h1));
  cuerpo(f2, h1, alto); talud(new V3(p.x, alto, p.z), afuera, f2, 0.9, ancho, cuando(p.x, p.z, alto));
  if (alto >= 8.5) gargola(p.clone().addScaledVector(afuera, f2).setY(alto - 0.45), afuera, cuando(p.x, p.z, alto), molde(0), alto > 12 ? 1.3 : 1.0);
}
function arbotante(x: number, dir: number) {
  const t = en(PLAN.arbotantes, este(x)), z0 = dir * FN, zp = dir * (FL + 0.3), L = Math.abs(zp - z0);
  const za = zp, zb = zp + dir * 1.5;
  bloque(x - 0.6, 8.5, Math.min(za, zb), x + 0.6, 15.2, Math.max(za, zb), (_x, _z, y) => t - 0.4 + 0.3 * (y - 8.5) / 6.7);
  pinaculo(x, 15.2, (za + zb) / 2, t - 0.05, 0.8, 3.2);
  gargola(new V3(x, 14.7, zb), new V3(0, 0, dir), t, molde(0), 1.2);
  const sh = new THREE.Shape(); sh.moveTo(0, 16.0); sh.lineTo(L, 14.4);
  for (let i = 16; i >= 0; i--) { const u = L * i / 16; sh.lineTo(u, 13.0 + 1.6 * Math.sqrt(Math.max(0, 1 - (u / L) ** 2))); }
  sh.closePath();
  placeShape(S, sh, new V3(x, 0, z0), new V3(0, 0, dir), 0.7, { color: PIEDRA_B, kind: SS, t0: t, cut: CORTE, pivot: new V3(x, 13, zp) });
}
// arco formero entre dos pilares: un anillo apuntado que llena el muro entre el arranque y el remate
// (un solo contorno: el arco no es un agujero, porque toca el borde de abajo en los arranques, y un agujero que toca el
// borde se triangula con triángulos que se pisan)
function formero(xa: number, xb: number, z: number, t: number, yArr = YF) {
  const w = xb - xa, arc = archPts(w, 16), pts = [V2(-w / 2, YT), V2(w / 2, YT)];
  for (let i = arc.length - 1; i >= 0; i--) pts.push(V2(arc[i].x, arc[i].y + yArr));
  placeShape(S, new THREE.Shape(pts), new V3((xa + xb) / 2, 0, z), new V3(1, 0, 0), E * 0.9, { color: PIEDRA, kind: SS, t0: t, cut: CORTE, pivot: new V3((xa + xb) / 2, yArr, z) });
}

// ---------- tejados ----------
const TEJA_A = 0xcf6a45, TEJA_B = 0xb95a3a, TEJA_V = 0xa9553a;   // la teja de la iglesia, la de las capillas (más tostada) y la de la vieja
const tejaO = (color: number, extra: Pieza = {}): Pieza => ({ color, cut: CORTE_TECHO, ...extra });
function quad(a: number[], b: number[], c: number[], d: number[], o: Pieza) { S.quad(new V3(a[0], a[1], a[2]), new V3(b[0], b[1], b[2]), new V3(c[0], c[1], c[2]), new V3(d[0], d[1], d[2]), o); }
function tri(a: number[], b: number[], c: number[], o: Pieza) { S.tri(new V3(a[0], a[1], a[2]), new V3(b[0], b[1], b[2]), new V3(c[0], c[1], c[2]), o); }
const V = (a: number[]) => new V3(a[0], a[1], a[2]);
// un faldón de cuatro lados: el alero de a a b, y c, un punto de la línea de arriba (sobre a)
function techo4(a: number[], b: number[], c: number[], tiempo: (f: number) => number, color = TEJA_A, bandas = 3, extra: Pieza = {}) {
  const A = V(a), B = V(b), C = V(c), d = B.clone().sub(A).normalize(), up = C.clone().sub(A), L = up.addScaledVector(d, -up.dot(d)).length();
  faldon(A, B, C, () => L, tiempo, tejaO(color, extra), bandas);
}
// un faldón de tres lados, con la punta sobre el medio del alero
function techo3(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, tiempo: (f: number) => number, color = TEJA_A, extra: Pieza = {}) {
  const L = a.distanceTo(b), H = c.distanceTo(a.clone().lerp(b, 0.5));
  faldon(a, b, c, (u) => H * Math.max(0, 1 - Math.abs(2 * u / L - 1)), tiempo, tejaO(color, extra), 2);
}
// el tejado de un ochavo: cuatro faldones de tres lados y sus limatesas
function techoOchavo(cx: number, cz: number, r: number, ya: number, yc: number, tiempo: (f: number) => number, color = TEJA_A) {
  const v = ochavo(cx, cz, r), C = new V3(cx, yc, cz);
  for (let i = 0; i < v.length - 1; i++) techo3(new V3(v[i][0], ya, v[i][1]), new V3(v[i + 1][0], ya, v[i + 1][1]), C, tiempo, color);
  // las limatesas: una fila de cobijas fina, que empieza un poco adentro del alero (si no, asoma como una viga)
  for (const p of v) arista(new V3(p[0], ya, p[1]).lerp(C, 0.03), C, tiempo(1), tejaO(TILE_D), 0.2);
}
// las horas de la armadura de un tramo de la nave, en años (las mismas piezas que el tejado de la web)
function tiemposArmadura(xa: number, xb: number): TiemposArmadura {
  const xc = (xa + xb) / 2, A = PLAN.armadura, T = PLAN.teja, e = este;
  return {
    taco: (x) => en(A, 0.1 * e(x)), solera: (s) => en(A, 0.05 + 0.1 * e(xc)) + (s < 0 ? 0.05 : 0),
    tirante: (x) => en(A, 0.15 + 0.2 * e(x)), estribo: (s) => en(A, 0.2 + 0.2 * e(xc)) + (s < 0 ? 0.05 : 0),
    hilera: () => en(A, 0.35 + 0.4 * e(xb)), par: (x, s) => en(A, 0.38 + 0.4 * e(x)) + (s < 0 ? 0.03 : 0), nudillo: (x) => en(A, 0.45 + 0.4 * e(x)),
    tabla: (f, s) => en(A, 0.75 + 0.2 * e(xc) + 0.05 * f) + (s < 0 ? 0.03 : 0),
    teja: (f) => en(T, 0.8 * e(xc) + 0.15 * f), alero: () => en(T, 0.8 * e(xc)), cumbrera: () => en(T, 0.8 * e(xc) + 0.18),
  };
}
// las horas de una bóveda que empieza en s: cimbra, clave, nervios, plementos y relleno, en algo más de un año
const tiemposBoveda = (s: number, ys: number, r: number, conCimbra = true): TiemposBoveda => ({
  cim: conCimbra ? [s, s + 1.1] : undefined, key: s + 0.05, rib: (_h, i, k = 0) => s + 0.1 + 0.06 * i + 0.01 * k,
  web: (cy) => s + 0.5 + 0.35 * (cy - ys) / r, tra: (i, N) => s + 0.1 + 0.06 * Math.min(i, N - 1 - i), fill: s + 0.9,
});
// bóveda de un ochavo: nervios que convergen en una clave, con sus cimbras
function bovedaOchavo(cx: number, cz: number, rad: number, ys: number, r: number, rw: number, s: number, seed: number) {
  const V = ochavo(cx, cz, rad).map(([x, z]) => new V3(x, 0, z)), C = new V3(cx, 0, cz), R = rngOf(seed);
  const pt = (k: number, q: number, a = 0) => { const e = k < 4 ? V[k].clone().lerp(V[k + 1], a) : V[4].clone(); const p = C.clone().lerp(e, q); p.y = ys + r * Math.sqrt(Math.max(0, 1 - q * q)) * 0.98; return p; };
  for (let k = 0; k <= 4; k++) {
    const pts = []; for (let i = 0; i <= 6; i++) pts.push(pt(k, 1 - i / 6).add(new V3(0, -0.05, 0)));
    ribLine(S, pts, rw, (i, kk = 0) => s + 0.1 + 0.06 * i + 0.01 * kk, { cut: CORTE }, R);
    cimbra(S, pts.map((q) => q.clone().add(new V3(0, -0.1, 0))), ys - 0.25, 0.12, 0.3, s, s + 1.1, undefined, { cut: CORTE });
  }
  S.add(new THREE.CylinderGeometry(rw * 1.6, rw * 1.6, rw * 1.3, 8), Mx(cx, ys + r, cz), { color: GOLD, t0: s + 0.05, cut: CORTE });
  for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
    const a0 = i / 6, a1 = (i + 1) / 6, q0 = j / 6, q1 = (j + 1) / 6;
    for (const [A, B, Cc] of [[pt(k, q0, a0), pt(k, q0, a1), pt(k, q1, a1)], [pt(k, q0, a0), pt(k, q1, a1), pt(k, q1, a0)]]) {
      const cy = (A.y + B.y + Cc.y) / 3; S.tri(A, B, Cc, { _c: jitR(R, PLEM, 0.02), kind: Kind.Silleria, t0: s + 0.5 + 0.35 * (cy - ys) / r, cut: CORTE });
    }
  }
}

// Cada parte de la obra es un elemento con su propia malla (S.elemento), para mirarla sola en el taller del visor.
const lado = (s: number) => s < 0 ? 'norte' : 'sur';

export function construirIglesia() {
  const R = rngOf(1497);
  S.elemento('terreno', 'El terreno');

  // ---------- el terreno, la plaza y el atrio ----------
  box(S, -50, -3.4, -36, 40, -0.45, 36, { color: EARTH, kind: Kind.Tierra });
  box(S, -50, -0.45, -36, 40, 0, 36, { color: GRASS, kind: Kind.PastoSerie });

  // ---------- la iglesia vieja: románica, chica, hecha hacia 1200, en uso hasta 1496, adentro de la nave nueva ----------
  // Una nave con tejado de madera, el ábside semicircular, la puerta al sur y la espadaña a los pies. Sube hilada a
  // hilada como la nueva, y en 1496 se derriba.
  S.elemento('vieja', 'La iglesia vieja');
  {
    const V = VIEJA_PLAN, dv = PLAN.derriboVieja, vieja = (t1: number, extra: Pieza = {}): Pieza => ({ color: VIEJA, kind: SS, t1, cut: VIEJA_CORTE, ...extra });
    const cV: Cuando = (x, _z, y) => en(V.muros, 0.85 * y / 7 + 0.15 * clamp((9.8 - x) / 23));
    const semicirculo = (cx: number, r: number, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const g = (-90 + 180 * i / n) * Math.PI / 180; return [cx + r * Math.cos(g), r * Math.sin(g)] as [number, number]; });
    const muros: [[number, number], [number, number]][] = [[[-13, -2.8], [7, -2.8]], [[-13, 2.8], [7, 2.8]], [[-13, -2.8], [-13, 2.8]]];
    const AB = semicirculo(7, 2.8);
    for (let i = 0; i < AB.length - 1; i++) muros.push([AB[i], AB[i + 1]]);
    for (const [a, b] of muros) {
      muro(a, b, 0, 7, 1.0, cV, vieja(dv + 0.25 + 0.1 * R()));
      const A = new V3(a[0], 0, a[1]), C = new V3(b[0], 0, b[1]), d = C.clone().sub(A).normalize(); A.addScaledVector(d, -0.6); C.addScaledVector(d, 0.6);
      beam(S, A.clone().setY(0.03), C.clone().setY(0.03), 1.6, 0.06, { color: DUG, t0: en(V.zanjas, 0.3 * clamp((9.8 - a[0]) / 23)), t1: V.zanjas[1] + 0.3, side: new V3(-d.z, 0, d.x) });
    }
    // la espadaña: el muro de los pies sube con dos vanos y sus campanas
    const cE: Cuando = (_x, _z, y) => en(V.espadana, (y - 7) / 6.4);
    nido(-13, 13.25, 0, 1230, PLAN.derriboVieja, 0.3);             // en la espadaña de la vieja
    // los dos vanos atraviesan el muro, de 9,6 a 11 m, con su medio punto: por ahí se ven las campanas
    muro([-13, -2.0], [-13, 2.0], 7, 9.6, 1.0, cE, vieja(dv + 0.1));
    muro([-13, -2.0], [-13, 2.0], 9.6, 11.0, 1.0, cE, vieja(dv + 0.1), [[0.55, 1.55, 11.0], [2.45, 3.45, 11.0]]);
    muro([-13, -2.0], [-13, 2.0], 11.0, 12.4, 1.0, cE, vieja(dv + 0.1));
    tri([-13.5, 12.4, -2.0], [-13.5, 12.4, 2.0], [-13.5, 13.4, 0], vieja(dv + 0.1, { kind: Kind.Liso, t0: V.espadana[1] }));
    tri([-12.5, 12.4, -2.0], [-12.5, 12.4, 2.0], [-12.5, 13.4, 0], vieja(dv + 0.1, { kind: Kind.Liso, t0: V.espadana[1] }));
    for (const z of [-0.95, 0.95]) {
      for (const x of [-13.5, -12.5]) sobre(medioPunto(1.0, 0.5), new V3(x, 11.0, z), new V3(x < -13 ? -1 : 1, 0, 0), 0.01, 0.04, { color: DARKWIN, t0: cE(0, 0, 11.3), t1: dv + 0.1 });
      // la campana cuelga de su yugo, a 10,6 m, y voltea de través al muro cuando tañe (vida.ts). El yugo, de madera,
      // con sus abrazaderas de hierro, gira con ella sobre dos gorrones metidos en las jambas del vano (Nico, 4-dic: «las
      // campanas, que hoy están volando»: colgaban del aire, sin yugo)
      const tc: Pieza = { t0: V.espadana[1] + 0.3, t1: dv + 0.05 };
      campana(new V3(-13.0, 10.6, z), 'z', (b) => {
        b.add(new THREE.LatheGeometry(BELL, 10), Mx(0, -0.6, 0, 0.45, 0.45, 0.45), { ...tc, color: 0xcb8f3f });
        b.add(BOXN, Mx(0, 0.11, 0, 0.34, 0.26, 0.84), { ...tc, color: 0x6b4c34, kind: Kind.Madera });          // el yugo
        b.add(BOXN, Mx(0, 0.28, 0, 0.26, 0.1, 0.6), { ...tc, color: 0x6b4c34, kind: Kind.Madera });           // su lomo
        for (const s of [-1, 1]) {
          b.add(BOXN, Mx(0, 0.04, s * 0.13, 0.36, 0.2, 0.035), { ...tc, color: 0x3d3833 });                  // las abrazaderas
          b.add(GORRON, Mx(0, 0, s * 0.49, 1, 1, 1), { ...tc, color: 0x3d3833 });                            // los gorrones
        }
      });
      for (const s of [-1, 1]) box(S, -13.12, 10.5, z + s * 0.5 - 0.02, -12.88, 10.66, z + s * 0.5 + 0.02, { color: 0x3d3833, t0: tc.t0, t1: tc.t1 });   // sus quicios
    }
    // el tejado: los pares (más abajo), las tablas encima y la teja después
    const tT = V.tejado;
    for (const s of [-1, 1]) {
      quad([-13.7, 6.75, s * 3.6], [7, 6.75, s * 3.6], [7, 9.3, 0], [-13.7, 9.3, 0], { color: WOOD, kind: Kind.Madera, t0: en(tT, 0.36), t1: en(tT, 0.6), cut: VIEJA_CORTE });
      techo4([-13.7, 6.8, s * 3.7], [7, 6.8, s * 3.7], [-13.7, 9.4, 0], (q) => en(tT, 0.55 + 0.3 * q), TEJA_V, 2, { t1: dv });
    }
    const AT = semicirculo(7, 3.5);
    for (let i = 0; i < AT.length - 1; i++) techo3(new V3(AT[i][0], 6.2, AT[i][1]), new V3(AT[i + 1][0], 6.2, AT[i + 1][1]), new V3(7, 8.4, 0), () => en(tT, 0.8), TEJA_V, { t1: dv });
    tri([7, 6.8, -3.5], [7, 9.4, 0], [7, 6.8, 3.5], vieja(dv + 0.2, { kind: Kind.Liso, t0: en(tT, 0.5) }));
    tri([-13, 7.0, -3.3], [-13, 9.4, 0], [-13, 7.0, 3.3], vieja(dv + 0.2, { kind: Kind.Liso, t0: en(tT, 0.3) }));
    // la puerta al sur y ventanas estrechas, de medio punto
    sobre(medioPunto(1.6, 2.7), new V3(-4, 0, 3.3), new V3(0, 0, 1), 0.02, 0.06, { color: WOOD2, kind: Kind.Madera, t0: cV(-4, 0, 3), t1: dv + 0.3 });
    for (const x of [-9, -1, 5]) for (const z of [-3.3, 3.3]) sobre(medioPunto(0.45, 1.4), new V3(x, 4.4, z), new V3(0, 0, Math.sign(z)), 0.02, 0.05, { color: DARKWIN, t0: cV(x, z, 5.8), t1: dv + 0.3 });
    // Lo que se le agregó el 23-nov para que se vea cómo se hizo, como la nueva: el andamio mientras suben los muros, los
    // pares del tejado antes de las tablas, la portada de medio punto con tres arquivoltas y su cimbra, y los canecillos
    // bajo el alero. Con el azar guardado, para que lo que viene después salga con los mismos colores.
    const az = azar.guardar();
    {
      const centro = new V3(-3, 0, 0), retiro = () => en(tT, 0.95), cO: Cuando = (x, z, y) => y < 7 ? cV(x, z, y) : cE(x, z, y);
      const tramos = (L: number) => { const n = Math.round(L / 4); return Array.from({ length: n }, (_, i) => [i * L / n, (i + 1) * L / n] as [number, number]); };
      scaffold(-13, 2.8, 7, 2.8, centro, tramos(20), 7, cV, retiro);
      scaffold(-13, -2.8, 7, -2.8, centro, tramos(20), 7, cV, retiro);
      scaffold(-13, -2.8, -13, 2.8, centro, [[0, 5.6]], 12.4, cO, () => V.espadana[1] + 0.25);
      const A3 = semicirculo(7, 2.8, 3);
      for (let i = 0; i < A3.length - 1; i++) scaffold(A3[i][0], A3[i][1], A3[i + 1][0], A3[i + 1][1], new V3(7, 0, 0), [[0, Math.hypot(A3[i + 1][0] - A3[i][0], A3[i + 1][1] - A3[i][1])]], 7, cV, retiro);
      // los pares, de a dos cada 60 cm, con un tirante cada tres, y la hilera en la cumbre: suben de la cabecera a los pies
      const madera = (t0: number): Pieza => ({ color: WOOD, kind: Kind.Madera, t0, t1: dv, cut: VIEJA_CORTE, jitter: 0.05 });
      const tPar = (x: number) => en(tT, 0.04 + 0.3 * clamp((7 - x) / 20.7));
      beam(S, new V3(-13.5, 9.28, 0), new V3(6.9, 9.28, 0), 0.16, 0.2, madera(tT[0]));
      for (let x = 6.7, i = 0; x > -13.5; x -= 0.6, i++) {
        for (const s of [-1, 1]) beam(S, new V3(x, 6.85, s * 3.55), new V3(x, 9.22, s * 0.08), 0.12, 0.15, madera(tPar(x)));
        if (i % 3 === 0) beam(S, new V3(x, 6.95, -3.25), new V3(x, 6.95, 3.25), 0.16, 0.18, { ...madera(tPar(x) - 0.05), color: WOOD2 });
      }
      // la portada: tres arquivoltas de medio punto que salen escalonadas del muro, sobre jambas, y encima un tejaroz con
      // canecillos (lo común en las portadas románicas de la tierra ⟨por verificar⟩); el arco se hace sobre su cimbra
      const PX = -4, YS = 1.9, R0 = 0.8, AN = 0.25, Z0 = 3.3, portada = (t0: number): Pieza => vieja(dv + 0.25, { color: 0xd8c7a2, t0 });
      for (let k = 0; k < 3; k++) {
        const r = R0 + AN * k, zk = Z0 + 0.14 * (k + 1);
        for (const sx of [-1, 1]) box(S, PX + sx * r - (sx < 0 ? AN : 0), 0, Z0, PX + sx * r + (sx > 0 ? AN : 0), YS, zk, portada(cV(PX, Z0, 0.5)));
        // cada arquivolta, de dovelas: sectores de anillo con su junta, que salen del muro hasta zk (antes eran vigas, y
        // en las juntas quedaban dientes; Nico, 23-nov: «las piedras alrededor de la puerta no se ven bien»)
        const nd = 9 + 2 * k;
        for (let i = 0; i < nd; i++) {
          const a0 = Math.PI * i / nd + 0.006, a1 = Math.PI * (i + 1) / nd - 0.006, sh = new THREE.Shape();
          sh.moveTo(PX + r * Math.cos(a0), YS + r * Math.sin(a0));
          for (const a of [a0, (a0 + a1) / 2, a1]) sh.lineTo(PX + (r + AN) * Math.cos(a), YS + (r + AN) * Math.sin(a));
          sh.lineTo(PX + r * Math.cos(a1), YS + r * Math.sin(a1)); sh.lineTo(PX + r * Math.cos((a0 + a1) / 2), YS + r * Math.sin((a0 + a1) / 2)); sh.closePath();
          S.add(new THREE.ExtrudeGeometry(sh, { depth: zk - Z0 - 0.002, bevelEnabled: false }), new THREE.Matrix4().makeTranslation(0, 0, Z0 + 0.001),
            { ...portada(cV(PX, Z0, YS + (r + AN / 2) * Math.sin((a0 + a1) / 2))), color: i === (nd - 1) / 2 ? 0xe0d0ac : 0xd8c7a2 });
        }
      }
      const arco = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return new V3(PX + R0 * Math.cos(a), YS + R0 * Math.sin(a), Z0 + 0.25); });
      cimbra(S, arco, YS - 0.1, 0, 0.5, cV(PX, Z0, YS) - 0.25, cV(PX, Z0, YS + 1.6) + 0.5, new V3(0, 0, 1));
      box(S, PX - 1.9, 3.72, Z0, PX + 1.9, 3.86, Z0 + 0.62, portada(cV(PX, Z0, 4.2)));
      canecillos(new V3(PX - 1.7, 3.7, Z0), new V3(PX + 1.7, 3.7, Z0), new V3(0, 0, 1), 0.55, cV(PX, Z0, 4.2), vieja(dv + 0.25, { kind: Kind.Liso }), 0.5, 0.2);
      // los canecillos bajo el alero, en los dos muros largos
      for (const s of [-1, 1]) canecillos(new V3(-12.6, 6.72, s * 3.3), new V3(6.6, 6.72, s * 3.3), new V3(0, 0, s), 0.95, en(V.muros, 0.97), vieja(dv + 0.25, { kind: Kind.Liso }), 0.3, 0.24);
    }
    // más detalle (Nico, 23-nov: «se ve un poco plano»): el zócalo que sale al pie de los muros, las esquinas de piedra
    // más clara, la cornisa sobre los canecillos, las semicolumnas y los canecillos del ábside, su ventana, el arco de
    // dovelas de cada ventana, la imposta de la espadaña y la cruz del hastial del ábside
    {
      const clara = (t0: number, extra: Pieza = {}): Pieza => vieja(dv + 0.25, { color: 0xd8c7a2, t0, jitter: 0.04, ...extra });
      const zocalo = (a: [number, number], b: [number, number]) => {
        const A = new V3(a[0], 0.28, a[1]), B = new V3(b[0], 0.28, b[1]);
        beam(S, A, B, 1.16, 0.56, { ...clara(cV(a[0], a[1], 0.3)), color: 0xc6b28a });
      };
      zocalo([-13.5, 2.8], [-5.6, 2.8]); zocalo([-2.4, 2.8], [7, 2.8]); zocalo([-13.5, -2.8], [7, -2.8]); zocalo([-13, -3.3], [-13, 3.3]);
      const A8 = semicirculo(7, 2.8, 8);
      for (let i = 0; i < A8.length - 1; i++) zocalo(A8[i], A8[i + 1]);
      // las esquinas de los pies: sillares más claros, uno largo y uno corto por hilada, alternados
      for (const sz of [-1, 1]) for (let i = 0; i < 15; i++) {
        const y0 = 0.56 + i * 0.4, largo = i % 2 ? 0.62 : 0.34, t = cV(-13, sz * 2.8, y0);
        box(S, -13.52, y0, sz > 0 ? 3.3 - 0.02 : -3.3 - 0.02, -13.52 + largo, y0 + 0.39, sz > 0 ? 3.32 : -3.28, clara(t));
        const z0 = sz * 3.3, z1 = sz * (3.3 - (i % 2 ? 0.34 : 0.62));
        box(S, -13.52, y0, Math.min(z0, z1), -13.5, y0 + 0.39, Math.max(z0, z1), clara(t));
      }
      // la cornisa, sobre los canecillos de los muros largos
      for (const sz of [-1, 1]) box(S, -13.55, 6.72, sz > 0 ? 3.28 : -3.68, 7.0, 6.82, sz > 0 ? 3.68 : -3.28, clara(en(V.muros, 0.98)));
      // el ábside: semicolumnas con su capitel, canecillos bajo el alero y una ventana al este, sobre el eje
      for (const g of [-55, -20, 20, 55]) {
        const r = g * Math.PI / 180, p = new V3(7 + 3.36 * Math.cos(r), 0, 3.36 * Math.sin(r));
        S.add(new THREE.CylinderGeometry(0.15, 0.15, 5.5, 8), Mx(p.x, 0.56 + 2.75, p.z), clara(cV(p.x, p.z, 3)));
        S.add(BOXN, Mx(p.x, 6.16, p.z, 0.42, 0.26, 0.42, -r), clara(cV(p.x, p.z, 6)));
      }
      for (let i = 0; i < A8.length - 1; i++) {
        const a = new V3(A8[i][0], 6.05, A8[i][1]), b = new V3(A8[i + 1][0], 6.05, A8[i + 1][1]), m = a.clone().lerp(b, 0.5);
        const afuera = new V3(m.x - 7, 0, m.z).normalize(), d = afuera.clone().multiplyScalar(0.5);
        canecillos(a.clone().add(d), b.clone().add(d), afuera, 0.8, en(V.muros, 0.97), vieja(dv + 0.25, { kind: Kind.Liso }), 0.26, 0.22);
      }
      sobre(medioPunto(0.38, 1.3), new V3(10.31, 3.2, 0), new V3(1, 0, 0), 0.01, 0.05, { color: DARKWIN, t0: cV(10, 0, 4.5), t1: dv + 0.3 });
      // el arco de dovelas de cada ventana y su alféizar
      const arcoVentana = (c: THREE.Vector3, n: THREE.Vector3, r: number, t: number) => {
        const lado = new V3(-n.z, 0, n.x);
        for (let i = 0; i < 7; i++) {
          const a0 = Math.PI * i / 7, a1 = Math.PI * (i + 1) / 7, rm = r + 0.1;
          const p0 = c.clone().addScaledVector(lado, rm * Math.cos(a0)).add(new V3(0, rm * Math.sin(a0), 0)).addScaledVector(n, 0.04);
          const p1 = c.clone().addScaledVector(lado, rm * Math.cos(a1)).add(new V3(0, rm * Math.sin(a1), 0)).addScaledVector(n, 0.04);
          beam(S, p0, p1, 0.1, 0.2, clara(t, { side: n }));
        }
        const s0 = c.clone().addScaledVector(lado, -r - 0.12).setY(c.y - (1.4 - r) - 0.08).addScaledVector(n, 0.05), s1 = c.clone().addScaledVector(lado, r + 0.12).setY(c.y - (1.4 - r) - 0.08).addScaledVector(n, 0.05);
        beam(S, s0, s1, 0.14, 0.1, clara(t, { side: n }));
      };
      for (const x of [-9, -1, 5]) for (const z of [-3.3, 3.3]) arcoVentana(new V3(x, 4.4 + 1.4 - 0.225, z), new V3(0, 0, Math.sign(z)), 0.225, cV(x, z, 5.8));
      arcoVentana(new V3(10.31, 3.2 + 1.3 - 0.19, 0), new V3(1, 0, 0), 0.19, cV(10, 0, 4.5));
      // la imposta de la espadaña, a la altura del arranque de los vanos, y la cruz sobre el hastial del ábside
      box(S, -13.58, 9.5, -2.06, -12.42, 9.62, 2.06, clara(en(V.espadana, 0.5)));
      box(S, -13.58, 12.32, -2.06, -12.42, 12.44, 2.06, clara(V.espadana[1]));
      beam(S, new V3(7.05, 9.3, 0), new V3(7.05, 10.35, 0), 0.13, 0.13, clara(tT[1]));
      beam(S, new V3(7.05, 10.0, -0.3), new V3(7.05, 10.0, 0.3), 0.12, 0.12, clara(tT[1]));
    }
    azar.devolver(az);
    // La grieta del muro sur (ep. 0 y 1), en el otoño de 1437, con las lluvias. Es la de un asiento del cimiento al oeste
    // de la puerta, en tierra removida por las sepulturas y mojada por el agua del alero (la-grieta.md, §4): un arco (∩)
    // que nace en el arranque oeste de la portada, sube en escalera por las juntas hasta 2 m sobre el arranque y baja al
    // zócalo unos 3 m al oeste; crece desde la puerta (objetos/grieta.ts, el mismo arco: techo).
    // Cómo se dibuja (Nico, 2-dic: «me molesta que se vea negra»): no una raya negra con borde blanco, sino la sombra de
    // la propia piedra. Adentro, un pardo hondo; alrededor, el labio de la piedra rota, más oscuro que el muro; más ancha
    // arriba, donde más se abrió (4 cm), y fina como un pelo en las puntas; las esquinas de los sillares desconchadas, más
    // claras; unas ramitas finas, y al pie la cal de las juntas que se cayó. Todo a ras del muro (2 mm): lo que sobresalía
    // (3 cm) se dibujaba con su contorno de tinta, y ese contorno era lo que la hacía negra.
    // Sigue las juntas de la sillería (Nico, 4-dic: «la rajadura es un poco extraña»: era un arco alto y angosto de
    // escalones de 13 cm que cortaban las piedras, como el perfil de una torre). La piedra es de hiladas de 40 cm y
    // sillares de 80, cada hilada corrida media pieza (material.ts, SilleriaSerie): la grieta sube por una junta vertical
    // hasta la hilada de arriba y sigue por la junta de lecho media pieza, como suben las grietas de un asiento en un muro
    // de sillería. Del arranque del arco de la puerta sube en escalera a 45° hasta la clave, 2 m más arriba y 2 m al
    // oeste, y de ahí baja al zócalo, primero en escalera y después casi a plomo, en zigzag por las juntas.
    {
      const H = 0.4, junta = (fila: number, x: number) => 0.4 * fila - 0.8 * Math.round((0.4 * fila - x) / 0.8);   // la junta vertical de esa hilada más cerca de x
      const RG = rngOf(1437), pts: [number, number][] = [];
      let fila = 5, x = junta(5, -5.2);
      pts.push([x, fila * H]);
      for (; fila < 10; fila++) { pts.push([x, (fila + 1) * H]); x -= 0.4; pts.push([x, (fila + 1) * H]); }   // la subida, a 45°
      for (fila = 9; fila >= 1; fila--) {                                                                    // la bajada
        const izq = fila >= 7 || fila % 2 === 1;                                                             // en escalera y después en zigzag
        x += izq ? -0.4 : 0.4;
        pts.push([x, (fila + 1) * H], [x, fila * H]);
      }
      const Z = 3.3, lado = new V3(0, 0, 1), n = pts.length - 1, t1 = dv + 0.3;
      // (los tonos, del de la piedra, VIEJA: la grieta a dos tercios de su luz y el labio a nueve décimos. Más oscura, con la
      // luz gris de la lluvia, se ve negra)
      const HONDO = 0x8b765c, LABIO = 0xb3a07e, DESCONCHE = 0xe2d2ae, CAL = 0xd8ccb0;
      const ancho = (i: number) => 0.008 + 0.034 * Math.pow(Math.sin(Math.PI * Math.min(1, (i + 0.5) / n * 1.15)), 0.8);   // más ancha hacia la clave
      const cuando = (i: number) => V.grieta + 0.5 * i / pts.length;
      for (let i = 0; i < n; i++) {
        const [xa, ya] = pts[i], [xb, yb] = pts[i + 1];
        if (Math.hypot(xb - xa, yb - ya) < 0.01) continue;
        const t0 = cuando(i), w = ancho(i), horiz = Math.abs(yb - ya) < 0.01, ext = horiz ? (w / 2 + 0.004) * Math.sign(xb - xa) : 0;
        // (en beam, el primer grueso va según `side`, hacia afuera del muro, y el segundo es el ancho que se ve)
        const a = new V3(xa - ext, ya, Z + 0.004), b = new V3(xb + ext, yb, Z + 0.004);
        beam(S, a, b, 0.002, w, { color: HONDO, t0, t1, side: lado, mode: Mode.DeGolpe });
        beam(S, a.clone().setZ(Z + 0.0015), b.clone().setZ(Z + 0.0015), 0.002, w + 0.026, { color: LABIO, t0, t1, side: lado, mode: Mode.DeGolpe });   // el labio
        // un desconche: la esquina de un sillar que saltó, a un lado de la grieta
        if (RG() < 0.55) {
          const u = RG(), s = RG() < 0.5 ? -1 : 1, x = xa + (xb - xa) * u, y = ya + (yb - ya) * u, dw = 0.04 + RG() * 0.06, dh = 0.03 + RG() * 0.05;
          const dx = horiz ? 0 : s * (w / 2 + 0.013 + dw / 2), dy = horiz ? s * (w / 2 + 0.013 + dh / 2) : 0;
          box(S, x + dx - dw / 2, y + dy - dh / 2, Z, x + dx + dw / 2, y + dy + dh / 2, Z + 0.0035, { color: DESCONCHE, jitter: 0.04, t0, t1, mode: Mode.DeGolpe });
        }
      }
      // las ramitas: grietas finas que salen de la principal, cortas, hacia arriba y afuera
      for (let k = 0; k < 4; k++) {
        const i = 2 + Math.floor(RG() * (n - 4)), [x, y] = pts[i], ang = (RG() < 0.5 ? 0.4 : Math.PI - 0.4) + (RG() - 0.5) * 0.6, L = 0.12 + RG() * 0.2;
        beam(S, new V3(x, y, Z + 0.004), new V3(x + Math.cos(ang) * L, y + Math.sin(ang) * L, Z + 0.004), 0.002, 0.007, { color: HONDO, t0: cuando(i) + 0.1, t1, side: lado, mode: Mode.DeGolpe });
      }
      // la cal que se cayó de las juntas, al pie del muro, bajo la puerta y bajo la punta oeste
      for (const [x0, t0] of [[pts[0][0], cuando(2)], [pts[n][0], cuando(n - 1)]] as const) for (let k = 0; k < 7; k++) {
        const x = x0 + (RG() - 0.5) * 0.5, z = Z + 0.06 + RG() * 0.3, e = 0.02 + RG() * 0.035;
        box(S, x - e, 0, z - e, x + e, e * 0.9, z + e, { color: CAL, jitter: 0.05, t0, t1, mode: Mode.DeGolpe });
      }
    }
    // el cementerio alrededor de la iglesia vieja, con su pretil y las sepulturas en filas al sur (cementerio.ts); la
    // última, en 1437, cavada pegada al zócalo junto a la puerta (la de la grieta). Con su propio azar de colores.
    {
      const az = azar.guardar();
      cementerioViejo(1210, PLAN.traza);
      azar.devolver(az);
      fosa(FOSA_1437.x, FOSA_1437.z, Math.PI, FOSA_1437.abre, FOSA_1437.entierra);          // abierta en el verano; después, la sepultura
      // después de que el maestro la ve, un puntal contra el muro, al oeste de la grieta, hasta que se derriba
      beam(S, new V3(-9.6, 0.05, 7.6), new V3(-8.4, 4.4, 3.5), 0.24, 0.24, { color: WOOD, kind: Kind.Madera, t0: V.grieta + 0.85, t1: dv - 0.1 });
      box(S, -10.0, 0, 7.3, -9.2, 0.18, 7.9, { color: WOOD2, kind: Kind.Madera, t0: V.grieta + 0.85, t1: dv - 0.1 });
      S.add(BOXN, Mx(FOSA_1437.x + 1.75, 0.25, FOSA_1437.z + 0.45, 0.7, 0.5, 1.2, 0.1), { color: 0x9a7a58, t0: FOSA_1437.abre, t1: FOSA_1437.entierra });  // la tierra sacada, al lado
    }
  }

  // ---------- la traza (1440) y los cimientos ----------
  S.elemento('traza', 'La traza y los cimientos');
  const ejes: [number, number, number, number, boolean][] = [   // x0, z0, x1, z1, de la cabecera
    [X0 - E / 2, -ZL, X0 - E / 2, ZL, false], [X0, -ZL, X1, -ZL, false], [X0, ZL, X1, ZL, false], [X0, -ZN, X1, -ZN, false], [X0, ZN, X1, ZN, false],
    [X1, -ZN, XP, -ZN, true], [X1, ZN, XP, ZN, true],
  ];
  for (const [x, z] of [[X1, 7.5], [X1, -7.5], [XP, 0]] as const) { const r = z === 0 ? ZN : 3.0, v = ochavo(x, z, r); for (let i = 0; i < 4; i++) ejes.push([v[i][0], v[i][1], v[i + 1][0], v[i + 1][1], true]); }
  for (const [x0, z0, x1, z1, cab] of ejes) {
    const fin = cab ? PLAN.zanjasCabecera : PLAN.zanjasNave;
    const A = new V3(x0, 0.08, z0), C = new V3(x1, 0.08, z1);
    beam(S, A, C, 0.05, 0.05, { color: 0xf3ead2, t0: PLAN.traza + 0.05 * este(x0), t1: fin[0] + 0.1 });
    for (const p of [A, C]) box(S, p.x - 0.08, 0, p.z - 0.08, p.x + 0.08, 0.6, p.z + 0.08, { color: WOOD, t0: PLAN.traza, t1: fin[1] });
    const d = C.clone().sub(A).normalize(); A.addScaledVector(d, -0.8); C.addScaledVector(d, 0.8);
    beam(S, A.clone().setY(0.03), C.clone().setY(0.03), 1.8, 0.06, { color: DUG, t0: fin[0] + 0.2 * este(x0), t1: fin[1] + 0.2, side: new V3(-d.z, 0, d.x) });
    beam(S, A.clone().setY(0.07), C.clone().setY(0.07), 1.6, 0.08, { color: FOUND, t0: fin[1] - 0.1 + 0.1 * este(x0), side: new V3(-d.z, 0, d.x) });
  }
  box(S, XP + ZN - 0.4, 0.1, -0.4, XP + ZN + 0.4, 0.6, 0.4, { color: PIEDRA_C, t0: PLAN.primeraPiedra, t1: PLAN.cabecera[0] + 0.5 });

  // ---------- la cabecera (1442–1455): el ochavo central, el presbiterio y los ábsides laterales ----------
  const cCab: Cuando = (x, _z, y) => en(PLAN.cabecera, 0.9 * y / H_ALTA + 0.1 * clamp((XP + ZN - x) / 10));
  const cCabLat: Cuando = (x, _z, y) => en([PLAN.cabecera[0] + 0.6, PLAN.cabecera[0] + 8.5], 0.9 * y / H_LAT + 0.1 * clamp((X1 + 3 - x) / 4));
  S.elemento('cabecera/ochavo', 'El ochavo de la cabecera');
  const OC = ochavo(XP, 0, ZN);
  for (let i = 0; i < OC.length - 1; i++) {
    muro(OC[i], OC[i + 1], 0, H_ALTA, E, cCab);
    const m = [(OC[i][0] + OC[i + 1][0]) / 2, (OC[i][1] + OC[i + 1][1]) / 2], n = new V3(m[0] - XP, 0, m[1]).normalize();
    const c = new V3(m[0], 0, m[1]).addScaledVector(n, E / 2);
    if (i === 1 || i === 2) ventana(c.clone().setY(6.5), n, 1.6, 9.0, cCab, E);
    else ventana(c.clone().setY(12.2), n, 1.5, 4.4, cCab, E);
  }
  // en lo alto del ochavo, una imposta con bolas (el adorno de fines del XV en Castilla) y la cornisa con canecillos
  for (let i = 0; i < OC.length - 1; i++) {
    const a = new V3(OC[i][0], 0, OC[i][1]), b = new V3(OC[i + 1][0], 0, OC[i + 1][1]), m = a.clone().lerp(b, 0.5), n = new V3(m.x - XP, 0, m.z).normalize();
    const fa = a.clone().addScaledVector(n, E / 2), fb = b.clone().addScaledVector(n, E / 2), tt = cCab(m.x, m.z, 16.5);
    beam(S, fa.clone().setY(16.45).addScaledVector(n, 0.12), fb.clone().setY(16.45).addScaledVector(n, 0.12), 0.3, 0.22, { ...molde(tt), side: n });
    bolas(fa.clone().lerp(fb, 0.08).setY(16.56).addScaledVector(n, 0.18), fb.clone().lerp(fa, 0.08).setY(16.56).addScaledVector(n, 0.18), 0.55, 0.12, tt, molde(0, { color: PIEDRA_C }));
    beam(S, fa.clone().setY(H_ALTA - 0.18).addScaledVector(n, 0.2), fb.clone().setY(H_ALTA - 0.18).addScaledVector(n, 0.2), 0.5, 0.36, { ...molde(cCab(m.x, m.z, H_ALTA)), side: n });
    canecillos(fa.clone().setY(H_ALTA - 0.36), fb.clone().setY(H_ALTA - 0.36), n, 0.75, cCab(m.x, m.z, H_ALTA), molde(0));
  }
  for (const g of [-45, 0, 45]) {
    const a = g * Math.PI / 180, n = new V3(Math.cos(a), 0, Math.sin(a)), p = new V3(XP + FN * Math.cos(a), 0, FN * Math.sin(a));
    contrafuerte(p, n, 15.5, cCab, 2.2, 1.2);
    pinaculo(p.x + n.x * 0.75, 16.4, p.z + n.z * 0.75, cCab(p.x, p.z, 16.4), 0.7, 3.0);
  }
  for (const s of [-1, 1]) {
    // el presbiterio: pilares, el formero que lo abre al ábside lateral y el muro alto
    S.elemento('cabecera/presbiterio', 'El presbiterio');
    for (const x of [X1, XP]) bloque(x - 0.6, 0, s * ZN - 0.6, x + 0.6, YT, s * ZN + 0.6, cCab, { color: PIEDRA });
    formero(X1 + 0.6, XP - 0.6, s * ZN, cCab(17.5, 0, YF));
    muro([X1 - 0.6, s * ZN], [XP, s * ZN], YT, H_ALTA, E, cCab);
    ventana(new V3((X1 + XP) / 2, 13.4, s * FN), new V3(0, 0, s), 1.7, 3.6, cCab, E);
    // el ábside lateral
    S.elemento('cabecera/abside-' + lado(s), 'El ábside ' + lado(s));
    const OL = ochavo(X1, s * 7.5, 3.0);
    for (let i = 0; i < OL.length - 1; i++) {
      muro(OL[i], OL[i + 1], 0, H_LAT, E, cCabLat);
      if (i === 1 || i === 2) {
        const m = [(OL[i][0] + OL[i + 1][0]) / 2, (OL[i][1] + OL[i + 1][1]) / 2], n = new V3(m[0] - X1, 0, m[1] - s * 7.5).normalize();
        ventana(new V3(m[0], 3.6, m[1]).addScaledVector(n, E / 2), n, 1.2, 5.0, cCabLat, E);
      }
    }
    for (const g of [-45, 0, 45]) {
      const a = g * Math.PI / 180, n = new V3(Math.cos(a), 0, Math.sin(a));
      contrafuerte(new V3(X1 + 3.6 * Math.cos(a), 0, s * 7.5 + 3.6 * Math.sin(a)), n, 9.0, cCabLat, 1.6, 1.0);
    }
  }
  // un techo de madera provisional sobre la cabecera mientras se hace la nave (ep. 26, 1455)
  S.elemento('cabecera/techo-provisional', 'El techo provisional de la cabecera');
  for (const s of [-1, 1]) quad([X1 - 0.6, H_ALTA + 0.2, s * (FN + 0.3)], [XP + ZN + 0.8, H_ALTA + 0.2, s * (FN + 0.3)], [XP + ZN + 0.8, H_ALTA + 2.8, 0], [X1 - 0.6, H_ALTA + 2.8, 0],
    { color: WOOD, kind: Kind.Madera, t0: PLAN.techoProvisional[0], t1: PLAN.techoProvisional[1], cut: CORTE_TECHO });

  // las capillas entre contrafuertes: lado (-1 norte, 1 sur), tramo, alto y cuándo se hacen
  const CAPILLAS: [number, number, number, Fase][] = [[-1, 1, 8.0, [1476.0, 1478.0]], [-1, 2, 9.4, PLAN.capillaInes], [-1, 3, 8.0, [1477.0, 1479.0]], [1, 2, 8.0, [1478.0, 1480.5]], [1, 3, 8.0, [1479.0, 1481.5]]];
  // ---------- la nave: muros laterales, pilares, formeros y muro alto ----------
  const cLat: Cuando = (x, _z, y) => y < 6 ? en(PLAN.naveBaja, 0.85 * y / 6 + 0.15 * este(x)) : en(PLAN.naveAlta, 0.85 * (y - 6) / (H_LAT - 6) + 0.15 * este(x));
  const cPilar: Cuando = (x, _z, y) => y < 6 ? en([1458.5, PLAN.naveBaja[1]], 0.8 * y / 6 + 0.2 * este(x)) : en(PLAN.pilaresAltos, 0.8 * (y - 6) / (YT - 6) + 0.2 * este(x));
  const cAlto: Cuando = (x, _z, y) => en(PLAN.claristorio, 0.8 * (y - YT) / (H_ALTA - YT) + 0.2 * este(x));
  for (const s of [-1, 1]) {
    // el muro de la nave lateral, con el arco de entrada de cada capilla (4 m de luz, arranque a 4,2 m)
    S.elemento('nave/muro-' + lado(s), 'El muro ' + lado(s) + ' de la nave');
    const arcos = CAPILLAS.filter(([cs]) => cs === s).map(([, k]) => [TRAMO * k + 1, TRAMO * k + 5, 8.0] as [number, number, number]);
    muro([X0, s * ZL], [X1, s * ZL], 0, H_LAT, E, cLat, {}, arcos);
    for (const [u0, u1] of arcos) {
      const hh = H_LAT / Math.round(H_LAT / HILADA), yTop = Math.ceil(8.0 / hh) * hh;    // hasta la primera hilada entera
      const xc = X0 + (u0 + u1) / 2, w = u1 - u0, arc = archPts(w, 14), pts = [V2(-w / 2, yTop), V2(w / 2, yTop)];
      for (let i = arc.length - 1; i >= 0; i--) pts.push(V2(arc[i].x, arc[i].y + 4.2));
      placeShape(S, new THREE.Shape(pts), new V3(xc, 0, s * ZL), new V3(1, 0, 0), E, { color: PIEDRA, kind: SS, t0: cLat(xc, 0, 4.2), cut: CORTE, pivot: new V3(xc, 4.2, s * ZL) });
    }
    box(S, X0 - E, H_LAT - 0.3, s > 0 ? FL - 0.1 : -FL - 0.4, X1, H_LAT, s > 0 ? FL + 0.4 : -FL + 0.1, molde(cLat(0, 0, H_LAT)));
    S.elemento('nave/pilares', 'Los pilares de la nave');
    for (const x of [-9, -3, 3, 9]) pilar(x, s * ZN, cPilar);
    S.elemento('nave/formeros', 'Los arcos formeros');
    const P = [X0, -9, -3, 3, 9, X1];
    for (let k = 0; k < 5; k++) formero(P[k] + (k ? 0.6 : 0), P[k + 1] - 0.6, s * ZN, en(PLAN.formeros, este(P[k])));
    S.elemento('nave/muro-alto-' + lado(s), 'El muro alto ' + lado(s) + ' de la nave');
    muro([X0, s * ZN], [X1 - 0.6, s * ZN], YT, H_ALTA, E, cAlto);
    for (let k = 0; k < 5; k++) ventana(new V3(X0 + TRAMO * (k + 0.5), 13.4, s * FN), new V3(0, 0, s), 1.7, 3.6, cAlto, E);
    box(S, X0 - E, H_ALTA - 0.35, s > 0 ? FN - 0.1 : -FN - 0.45, XP, H_ALTA, s > 0 ? FN + 0.45 : -FN + 0.1, molde(cAlto(0, 0, H_ALTA)));
    canecillos(new V3(X0 - 0.4, H_ALTA - 0.35, s * FN), new V3(XP - 0.3, H_ALTA - 0.35, s * FN), new V3(0, 0, s), 0.75, cAlto(0, 0, H_ALTA), molde(0));
    S.elemento('nave/muro-' + lado(s));
    for (const [xa, xb] of [[X0 - 0.2, -9.9], [-8.1, -3.9], [-2.1, 2.1], [3.9, 8.1], [9.9, X1 - 0.2]])
      canecillos(new V3(xa, H_LAT - 0.3, s * FL), new V3(xb, H_LAT - 0.3, s * FL), new V3(0, 0, s), 0.7, cLat(0, 0, H_LAT), molde(0), 0.28, 0.26);
  }

  // ---------- contrafuertes, arbotantes y capillas de los costados ----------
  // al norte: la torre en el primer tramo y capillas en el 2, 3 (la de doña Inés) y 4; al sur: la portada pintada en el
  // 2 y capillas en el 3 y el 4. Cada capilla con su año.
  for (const s of [-1, 1]) {
    S.elemento('nave/contrafuertes', 'Los contrafuertes y los arbotantes de la nave');
    for (const x of [-9, -3, 3, 9]) { contrafuerte(new V3(x, 0, s * FL), new V3(0, 0, s), 9.0, cLat, 2.6, 1.3); arbotante(x, s); }
    for (let k = 0; k < 5; k++) {
      const cap = CAPILLAS.find(([cs, ck]) => cs === s && ck === k), xc = X0 + TRAMO * (k + 0.5);
      if ((s < 0 && k === 0) || (s > 0 && k === 1)) continue;          // la torre y la portada sur
      if (cap) S.elemento(`capilla/${lado(s)}-${k + 1}`, cap[2] > 9 ? 'La capilla de doña Inés' : `La capilla ${lado(s)} del tramo ${k + 1}`);
      else S.elemento('nave/muro-' + lado(s));
      if (!cap) { ventana(new V3(xc, 5.4, s * FL), new V3(0, 0, s), 1.4, 4.0, cLat, E); continue; }
      const [, , h, f] = cap, z1 = s * (FL + 2.6), cc: Cuando = (_x, _z, y) => en(f, 0.9 * y / h);
      muro([xc - 2.35, z1], [xc + 2.35, z1], 0, h, 0.9, cc);
      for (const x of [xc - 2.3, xc + 2.3]) muro([x, s * FL], [x, z1], 0, h, 0.5, cc);
      ventana(new V3(xc, 2.6, z1 + s * 0.45), new V3(0, 0, s), 1.1, 3.4, cc, 0.9);
      techo4([xc - 2.6, h - 0.05, z1 + s * 0.85], [xc + 2.6, h - 0.05, z1 + s * 0.85], [xc - 2.6, h + 0.95, s * FL], (q) => f[1] - 0.2 + 0.2 * q, TEJA_B);
      if (h > 9) {                                                       // la de doña Inés: cresta y escudo (ep. 47, 1482)
        for (const x of [xc - 2.2, xc + 2.2]) pinaculo(x, h, z1 + s * 0.2, f[1], 0.5, 2.0);
        sobre(new THREE.Shape([V2(-0.45, 0.9), V2(0.45, 0.9), V2(0.45, 0.25), V2(0, -0.25), V2(-0.45, 0.25)]), new V3(xc, 6.4, z1 + s * 0.45), new V3(0, 0, s), 0.04, 0.1, { color: 0xb33a2c, t0: 1482.6, cut: CORTE });
        sobre(new THREE.Shape([V2(-0.25, 0.75), V2(0.25, 0.75), V2(0.25, 0.3), V2(0, 0.0), V2(-0.25, 0.3)]), new V3(xc, 6.4, z1 + s * 0.45), new V3(0, 0, s), 0.1, 0.04, { color: GOLD, t0: 1482.7, cut: CORTE });
      }
    }
  }

  // ---------- la portada sur, como un retablo pintado (ep. 55, 1486) ----------
  S.elemento('portada-sur', 'La portada sur');
  {
    const xc = X0 + TRAMO * 1.5, z = FL, n = new V3(0, 0, 1), P = PLAN.portadaSur;
    bloque(xc - 2.5, 0, z, xc + 2.5, 10.4, z + 0.8, (_x, _z, y) => en(P, 0.5 * y / 10.4), { color: PIEDRA_C, kind: Kind.Liso });
    portada(new V3(xc, 0, z + 0.8), n, 2.4, 4.8, en(P, 0.3), 3, PIEDRA_C, true);
    for (const dx of [-1.4, 0, 1.4]) {
      sobre(apuntado(0.95, 2.1), new V3(xc + dx, 5.8, z + 0.8), n, 0.02, 0.06, { color: 0x2f4d8c, t0: en(P, 0.85), cut: CORTE });
      box(S, xc + dx - 0.17, 5.95, z + 0.9, xc + dx + 0.17, 7.25, z + 1.05, { color: PIEDRA_C, t0: en(P, 0.7), cut: CORTE });
      S.add(new THREE.IcosahedronGeometry(0.15, 0), Mx(xc + dx, 7.42, z + 0.97), { color: PIEDRA_C, t0: en(P, 0.72), cut: CORTE });
    }
    for (const dx of [-1.25, 1.25]) {
      sobre(new THREE.Shape([V2(-0.5, 1), V2(0.5, 1), V2(0.5, 0.3), V2(0, -0.3), V2(-0.5, 0.3)]), new V3(xc + dx, 8.6, z + 0.8), n, 0.02, 0.1, { color: 0xb33a2c, t0: en(P, 0.9), cut: CORTE });
      sobre(new THREE.Shape([V2(-0.28, 0.82), V2(0.28, 0.82), V2(0.28, 0.32), V2(0, 0.02), V2(-0.28, 0.32)]), new V3(xc + dx, 8.6, z + 0.8), n, 0.1, 0.04, { color: GOLD, t0: en(P, 0.95), cut: CORTE });
    }
    for (const dx of [-2.3, 2.3]) pinaculo(xc + dx, 10.4, z + 0.5, en(P, 0.6), 0.5, 2.2);
    pinaculo(xc, 10.4, z + 0.5, en(P, 0.65), 0.6, 2.8);
  }

  // ---------- la fachada de los pies ----------
  S.elemento('fachada', 'La fachada de los pies');
  {
    const n = new V3(-1, 0, 0), F = PLAN.fachada;
    const cF: Cuando = (_x, _z, y) => y < 6 ? en([1460.0, PLAN.naveBaja[1]], y / 6) : en(F, (y - 6) / (H_ALTA - 6));
    muro([X0 - E / 2, -FN], [X0 - E / 2, FN], 0, H_ALTA, E, cF);
    const hastial = new THREE.Shape([V2(-FN - 0.3, H_ALTA), V2(FN + 0.3, H_ALTA), V2(0, CUMBRE_Y + 0.5)]);
    nido(X0 - E / 2, CUMBRE_Y + 0.35, 0, 1484, 1e4, 0.8);           // las cigüeñas vuelven al hastial nuevo
    placeShape(S, hastial, new V3(X0 - E / 2, 0, 0), new V3(0, 0, 1), E, piedra(F[1], { pivot: new V3(X0 - E / 2, H_ALTA, 0) }));
    portada(new V3(XF, 0, 0), n, 3.0, 5.8, cF(0, 0, 6.5), 3, PIEDRA_B, true);   // la de los pies, con la Magdalena en el tímpano
    const ro = new THREE.TorusGeometry(1.55, 0.22, 6, 24); ro.rotateY(Math.PI / 2);
    S.add(ro, Mx(XF - 0.1, 14.2, 0), molde(cF(0, 0, 15.8)));
    const vi = new THREE.CircleGeometry(1.4, 24); vi.rotateY(-Math.PI / 2);
    S.add(vi, Mx(XF - 0.05, 14.2, 0), { color: DARKWIN, t0: cF(0, 0, 15.8), t1: PLAN.vidrieras[1], cut: CORTE });
    S.add(vi, Mx(XF - 0.06, 14.2, 0), { color: 0x6b6f8e, kind: Kind.Vidriera, t0: PLAN.vidrieras[1], cut: CORTE });
    sobre(roseton(1.4), new V3(XF, 14.2, 0), n, 0.13, 0.12, molde(cF(0, 0, 15.9), { color: PIEDRA_C }));
    for (const s of [-1, 1]) { contrafuerte(new V3(XF, 0, s * (FN + 0.4)), n, 16.0, cF, 2.4, 1.6); pinaculo(XF - 1.0, 16.9, s * (FN + 0.4), F[1], 0.9, 3.8); }
    const sh = new THREE.Shape([V2(FN, 0), V2(FL + 0.6, 0), V2(FL + 0.6, H_LAT), V2(FN, T_ALTA)]);
    placeShape(S, sh, new V3(X0 - E / 2, 0, 0), new V3(0, 0, 1), E, piedra(en(F, 0.1), { pivot: new V3(X0 - E / 2, 0, 8) }));
    portada(new V3(XF, 0, (FN + FL) / 2 + 0.3), n, 1.9, 4.0, en(F, 0.2), 2);
    contrafuerte(new V3(XF, 0, FL - 0.4), n, 9.5, cF, 1.8, 1.2);
    contrafuerte(new V3(X0 - E / 2 + 0.2, 0, FL + 0.6), new V3(0, 0, 1), 9.5, cF, 1.8, 1.2);
  }

  // ---------- la torre (1486–1494): tres cuerpos, cornisa con pináculos y chapitel bajo ----------
  S.elemento('torre', 'La torre');
  {
    const cx = -12.9, cz = -(FN + 3.7), L = 7.4, T = PLAN.torre;
    const cT: Cuando = (_x, _z, y) => en(T, y / 29.2);
    const cuerpo = (y0: number, y1: number, l: number) => {
      for (const [a, b] of [[[cx - l / 2, cz - l / 2], [cx + l / 2, cz - l / 2]], [[cx + l / 2, cz - l / 2], [cx + l / 2, cz + l / 2]], [[cx + l / 2, cz + l / 2], [cx - l / 2, cz + l / 2]], [[cx - l / 2, cz + l / 2], [cx - l / 2, cz - l / 2]]] as [number, number][][])
        muro(a as [number, number], b as [number, number], y0, y1, 1.6, cT);
    };
    const faja = (y: number, l: number) => box(S, cx - l / 2, y, cz - l / 2, cx + l / 2, y + 0.45, cz + l / 2, molde(cT(0, 0, y)));
    cuerpo(0, 13, L - 1.6); faja(12.8, L + 0.5);
    cuerpo(13.25, 21.2, L - 2.0); faja(21.0, L + 0.2);
    cuerpo(21.45, 28.6, L - 2.4);
    box(S, cx - L / 2 - 0.4, 28.4, cz - L / 2 - 0.4, cx + L / 2 + 0.4, 29.2, cz + L / 2 + 0.4, molde(en(T, 1)));
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = cx + a * (L / 2), z = cz + b * (L / 2);
      bloque(x - 0.7, 0, z - 0.7, x + 0.7, 12.8, z + 0.7, cT);
      bloque(x - 0.45, 13.2, z - 0.45, x + 0.45, 21.0, z + 0.45, cT, { kind: Kind.Liso });
      pinaculo(x - a * 0.1, 21.45, z - b * 0.1, cT(0, 0, 22), 0.6, 2.6);
      bloque(x - a * 0.4 - 0.35, 21.6, z - b * 0.4 - 0.35, x - a * 0.4 + 0.35, 28.4, z - b * 0.4 + 0.35, cT, { kind: Kind.Liso });
      pinaculo(x - a * 0.2, 29.2, z - b * 0.2, PLAN.chapitel - 0.1, 0.8, 3.6);
    }
    const caras: [THREE.Vector3, number, number][] = [[new V3(1, 0, 0), 1, 0], [new V3(-1, 0, 0), -1, 0], [new V3(0, 0, 1), 0, 1], [new V3(0, 0, -1), 0, -1]];
    for (const [n, ax, az] of caras) {
      vano(new V3(cx + ax * (L - 0.4) / 2, 15.8, cz + az * (L - 0.4) / 2), n, 0.7, 2.2, cT(0, 0, 18));
      const t = new V3(-n.z, 0, n.x);
      for (const k of [-1, 1]) vano(new V3(cx + ax * (L - 0.8) / 2, 23.3, cz + az * (L - 0.8) / 2).addScaledVector(t, k * 1.25), n, 1.1, 3.6, cT(0, 0, 27));
    }
    S.add(new THREE.ConeGeometry(3.1, 6.8, 8), Mx(cx, 29.2 + 3.4, cz, 1, 1, 1, Math.PI / 8), molde(PLAN.chapitel, { pivot: new V3(cx, 29.2, cz) }));
    for (let k = 0; k < 8; k++) for (const q of [0.2, 0.4, 0.6, 0.8]) {             // ganchos en las aristas del chapitel
      const th = k * Math.PI / 4, r = 3.1 * (1 - q) + 0.1;
      S.add(new THREE.TetrahedronGeometry(0.2 * (1 - q * 0.4), 0), Mx(cx + r * Math.sin(th), 29.2 + 6.8 * q, cz + r * Math.cos(th), 1, 1.3, 1, th), molde(PLAN.chapitel + 0.1));
    }
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [a * (L / 2 + 0.25), b * (L / 2 + 0.25)]).flatMap((p, i, arr) => i ? [[arr[i - 1], p]] : []))
      bolas(new V3(cx + a[0], 29.2, cz + a[1]), new V3(cx + b[0], 29.2, cz + b[1]), 0.75, 0.14, PLAN.chapitel - 0.2, molde(0, { color: PIEDRA_C }));
    // las campanas en los vanos de arriba, cada una con su yugo
    for (const [n, ax, az] of caras) {
      const t = new V3(-n.z, 0, n.x), p = new V3(cx + ax * (L - 0.8) / 2, 0, cz + az * (L - 0.8) / 2).addScaledVector(t, -1.25).addScaledVector(n, 0.12);
      S.add(new THREE.LatheGeometry(BELL, 10), Mx(p.x, 24.35, p.z, 0.42, 0.42, 0.42), { color: 0xcb8f3f, t0: PLAN.campana + 0.1, cut: CORTE });
      beam(S, p.clone().addScaledVector(t, -0.55).setY(25.05), p.clone().addScaledVector(t, 0.55).setY(25.05), 0.2, 0.22, { color: WOOD2, kind: Kind.Madera, t0: PLAN.campana, cut: CORTE, side: n });
    }
    S.add(new THREE.OctahedronGeometry(0.28, 0), Mx(cx, 36.15, cz), { color: GOLD, t0: PLAN.chapitel + 0.3, cut: CORTE });
    beam(S, new V3(cx, 36.1, cz), new V3(cx, 37.6, cz), 0.1, 0.1, { color: 0x585c66, t0: PLAN.chapitel + 0.35, cut: CORTE });
    beam(S, new V3(cx - 0.45, 37.0, cz), new V3(cx + 0.45, 37.0, cz), 0.1, 0.1, { color: 0x585c66, t0: PLAN.chapitel + 0.35, cut: CORTE });
    S.add(new THREE.LatheGeometry(BELL, 12), Mx(cx, 23.4, cz, 1.1, 1.1, 1.1), { color: 0xcb8f3f, t0: PLAN.campana, cut: CORTE });   // ep. 59: la campana
    portada(new V3(cx - L / 2, 0, cz), new V3(-1, 0, 0), 1.3, 2.9, cT(0, 0, 3), 1);
    // andamios alrededor de la torre mientras sube
    const inner = new V3(cx, 0, cz), d = L / 2 + 0.6;
    for (const [x0, z0, x1, z1] of [[cx - d, cz - d, cx + d, cz - d], [cx + d, cz - d, cx + d, cz + d], [cx - d, cz + d, cx - d, cz - d]])
      scaffold(x0, z0, x1, z1, inner, [[0.3, 2 * d - 0.3]], 28.6, cT, () => PLAN.sinAndamios);
  }

  // ---------- andamios de los muros laterales, en los tramos sin capilla ----------
  S.elemento('andamios', 'Los andamios de la nave');
  for (const [s, k] of [[1, 0], [-1, 4], [1, 4]] as const) {
    const xa = X0 + TRAMO * k + 0.8, xb = X0 + TRAMO * (k + 1) - 0.8, z = s * (FL + 0.1);
    scaffold(xa, z, xb, z, new V3((xa + xb) / 2, 0, 0), [[0, xb - xa]], H_LAT, cLat, () => PLAN.teja[1]);
  }

  // ---------- tejados (1478–1482) ----------
  S.elemento('tejado/nave', 'El tejado de la nave y la cabecera');
  for (const [xa, xb] of [[X1, XP], [9, X1], [3, 9], [-3, 3], [-9, -3], [X0 - 0.6, -9]])
    {
    armaduraTramo(S, xa, xb, tiemposArmadura(xa, xb), { cut: CORTE_TECHO, seed: 700 + Math.round(xa * 10), tejas: 'ninguna' });
    const ye = tejaY(ALERO_Z), xc = (xa + xb) / 2;
    for (const s of [-1, 1]) {
      techo4([xa, ye, s * ALERO_Z], [xb, ye, s * ALERO_Z], [xa, CUMBRE_Y, 0], (q) => en(PLAN.teja, 0.8 * este(xc) + 0.15 * q), TEJA_A, 4);
      // la tabla del alero, dos centímetros bajo la teja: así no asoma entre las canales
      beam(S, new V3(xa, ye - 0.1, s * (ALERO_Z - 0.06)), new V3(xb, ye - 0.1, s * (ALERO_Z - 0.06)), 0.14, 0.16, { color: TILE_D, t0: en(PLAN.teja, 0.8 * este(xc)), cut: CORTE_TECHO });
    }
  }
  techoOchavo(XP, 0, ALERO_Z, tejaY(ALERO_Z), CUMBRE_Y, (q) => en(PLAN.teja, 0.05 + 0.1 * q));
  S.elemento('tejado/laterales', 'Los tejados de las naves laterales');
  for (const s of [-1, 1]) {
    for (const [xa, xb] of [[XF + 0.2, -9], [-9, -3], [-3, 3], [3, 9], [9, X1]]) techo4([xa, H_LAT + 0.02, s * (FL + 0.6)], [xb, H_LAT + 0.02, s * (FL + 0.6)], [xa, T_ALTA, s * FN], (q) => en(PLAN.teja, 0.3 + 0.5 * este(xb) + 0.1 * q));
    techoOchavo(X1, s * 7.5, 4.0, H_LAT + 0.02, T_ALTA - 0.4, (q) => en(PLAN.teja, 0.2 + 0.1 * q));   // el alero sobre la coronación del muro, no debajo
    tri([X1, T_ALTA, s * FN], [X1, H_LAT + 0.02, s * (FL + 0.6)], [X1 + 0.6, T_ALTA - 0.4, s * 7.5], { ...tejaO(TEJA_A), t0: en(PLAN.teja, 0.2) });   // teja: la junta entre los dos tejados no asoma
  }

  // ---------- bóvedas (1481–1490) ----------
  S.elemento('bovedas/cabecera', 'Las bóvedas de la cabecera');
  bovedaOchavo(XP, 0, ZN, YS_N, R_N, 0.36, PLAN.bovedaCabecera[0], 320);
  vaultGen(S, X1, XP, -ZN, ZN, YS_N, R_N, 0.36, tiemposBoveda(PLAN.bovedaCabecera[0] + 0.6, YS_N, R_N), { seed: 321, cut: CORTE });
  for (const s of [-1, 1]) bovedaOchavo(X1, s * 7.5, 3.0, YS_L, R_L, 0.26, PLAN.bovedaCabecera[0] + 0.3, 330 + s);
  const B5 = [[9, X1], [3, 9], [-3, 3], [-9, -3], [X0, -9]];
  B5.forEach(([xa, xb], j) => {
    const s0 = en(PLAN.bovedasNave, j / 5);
    // sobre la iglesia vieja: un tablado a la altura del arranque; la cimbra y el puntal se apoyan ahí (ep. 46)
    const viejaDebajo = xa < 9.8 && xb > -13.5, yTab = viejaDebajo ? YS_N - 0.9 : 0.12;
    S.elemento('bovedas/nave', 'Las bóvedas de la nave');
    vaultGen(S, xa, xb, -ZN, ZN, YS_N, R_N, 0.36, tiemposBoveda(s0, YS_N, R_N, !viejaDebajo), { seed: 100 + j, cut: CORTE });
    if (viejaDebajo) {
      box(S, xa + 0.1, yTab - 0.16, -ZN + 0.6, xb - 0.1, yTab, ZN - 0.6, { color: 0xcda070, kind: Kind.Madera, t0: s0 - 0.15, t1: s0 + 1.2, cut: CORTE });
      const xc = (xa + xb) / 2, hx = (xb - xa) / 2, hz = ZN;
      const P = (q: number) => Math.sqrt(Math.max(0, 4 - (Math.abs(q) + 1) ** 2)) / Math.sqrt(3);
      const p = (u: number, v: number, dy = 0) => new V3(xc + u * hx, YS_N + R_N * Math.max(P(Math.min(1, Math.abs(u))), P(Math.min(1, Math.abs(v)))) + dy, v * hz);
      for (const sg of [1, -1]) { const pts = []; for (let i = 0; i <= 12; i++) { const q = -1 + 2 * i / 12; pts.push(p(q, q * sg, -0.12)); } cimbra(S, pts, YS_N - 0.25, yTab, 0.3, s0, s0 + 1.1, undefined, { cut: CORTE }); }
      beam(S, new V3(xc, yTab, 0), new V3(xc, YS_N + R_N - 0.25, 0), 0.28, 0.28, { color: WOOD2, kind: Kind.Madera, t0: s0, t1: s0 + 1.1, cut: CORTE });
    }
    S.elemento('bovedas/laterales', 'Las bóvedas de las naves laterales');
    for (const s of [-1, 1]) vaultGen(S, xa, xb, Math.min(s * ZN, s * ZL), Math.max(s * ZN, s * ZL), YS_L, R_L, 0.26, tiemposBoveda(s0 + 0.4, YS_L, R_L), { seed: 200 + j * 2 + (s > 0 ? 0 : 1), cut: CORTE });
  });
  // la estrella de la capilla de doña Inés (ep. 54, 1490): nervios en estrella sobre su planta
  S.elemento('bovedas/estrella', 'La estrella de la capilla de doña Inés');
  {
    const xc = 0, zc = -(FL + 1.3), t = PLAN.estrella, y = 8.6, Rr = rngOf(340);
    const c = new V3(xc, y + 0.7, zc), pts = [[-2.2, -1.2], [0, -1.2], [2.2, -1.2], [2.2, 0], [2.2, 1.2], [0, 1.2], [-2.2, 1.2], [-2.2, 0]];
    pts.forEach(([dx, dz], i) => { const a = new V3(xc + dx, y, zc + dz), m = a.clone().lerp(c, 0.5).add(new V3(0, 0.25, 0)); ribLine(S, [a, m, c], 0.18, (k) => t + 0.05 * k + 0.02 * i, { cut: CORTE }, Rr); });
    S.add(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 8), Mx(xc, y + 0.75, zc), { color: GOLD, t0: t + 0.3, cut: CORTE });
  }

  // ---------- adentro: el presbiterio, el retablo mayor, las rejas de las capillas, sepulturas, la pila y el púlpito ----------
  // Lo que se ve con la planta o la sección. Fechas de trabajo: el retablo se asienta para la consagración.
  S.elemento('interior', 'El interior: el presbiterio, el altar, las rejas, las sepulturas, la pila y el púlpito');
  {
    const C = PLAN.consagracion, IN = { cut: CORTE };
    // el presbiterio, alzado 60 cm sobre la nave, con sus gradas
    const pr = [V2(16.0, -3.85), V2(XP, -3.85), ...[-45, 0, 45].map((g) => V2(XP + 3.55 * Math.cos(g * Math.PI / 180), 3.55 * Math.sin(g * Math.PI / 180))), V2(XP, 3.85), V2(16.0, 3.85)];
    const gP = new THREE.ExtrudeGeometry(new THREE.Shape(pr.map((q) => V2(q.x, -q.y))), { depth: 0.6, bevelEnabled: false }); gP.rotateX(-Math.PI / 2);
    S.add(gP, new THREE.Matrix4().makeTranslation(0, 0.05, 0), { color: 0xd8c4a0, kind: Kind.Losas, t0: PLAN.bovedaCabecera[1], ...IN });
    for (let k = 0; k < 3; k++) box(S, 16.0 - 0.36 * (k + 1), 0.05, -3.6, 16.0 - 0.36 * k, 0.05 + 0.2 * (3 - k), 3.6, { color: 0xd2bd94, t0: PLAN.bovedaCabecera[1], ...IN });
    // el altar mayor con su frontal, la cruz y dos candeleros
    const xa = XP - 0.2;
    box(S, xa - 0.55, 0.65, -1.3, xa + 0.55, 1.65, 1.3, { color: 0xe6d3ad, t0: C - 0.4, ...IN });
    box(S, xa - 0.62, 0.72, -1.25, xa - 0.55, 1.6, 1.25, { color: 0xa8322e, t0: C - 0.2, ...IN });
    box(S, xa - 0.64, 1.45, -1.25, xa - 0.6, 1.58, 1.25, { color: GOLD, t0: C - 0.2, ...IN });
    box(S, xa - 0.6, 1.65, -1.35, xa + 0.6, 1.7, 1.35, { color: 0xf5efe2, t0: C - 0.2, ...IN });
    beam(S, new V3(xa + 0.1, 1.7, 0), new V3(xa + 0.1, 2.5, 0), 0.06, 0.06, { color: GOLD, t0: C - 0.1, ...IN });
    beam(S, new V3(xa + 0.1, 2.3, -0.22), new V3(xa + 0.1, 2.3, 0.22), 0.05, 0.05, { color: GOLD, t0: C - 0.1, ...IN });
    for (const z of [-0.9, 0.9]) { beam(S, new V3(xa + 0.1, 1.7, z), new V3(xa + 0.1, 2.15, z), 0.06, 0.06, { color: GOLD, t0: C - 0.1, ...IN }); beam(S, new V3(xa + 0.1, 2.15, z), new V3(xa + 0.1, 2.35, z), 0.04, 0.04, { color: 0xf8f3e8, t0: C - 0.1, ...IN }); }
    S.elemento('interior/retablo', 'El retablo mayor');
    retablo(XP + 2.55, 0.65, C - 0.6);
    S.elemento('interior');
    // las rejas de las capillas: barrotes de hierro, tres fajas y una crestería; la de doña Inés, con dorados
    for (const [cs, k, h] of CAPILLAS) {
      const xc = X0 + TRAMO * (k + 0.5), z = cs * (ZL - E / 2 - 0.12), t = PLAN.capillaInes[1] + (h > 9 ? 1 : 20 + k), hierro: Pieza = { color: 0x3f3c48, t0: t, ...IN };
      for (let x = xc - 1.9; x <= xc + 1.91; x += 0.19) beam(S, new V3(x, 0.05, z), new V3(x, 4.1, z), 0.045, 0.045, hierro);
      for (const y of [0.25, 2.0, 4.1]) beam(S, new V3(xc - 1.95, y, z), new V3(xc + 1.95, y, z), 0.08, 0.12, hierro);
      for (let x = xc - 1.8; x <= xc + 1.81; x += 0.45) S.add(new THREE.TetrahedronGeometry(0.16, 0), Mx(x, 4.32, z, 0.8, 1.6, 0.8, Math.PI / 4), h > 9 ? { color: GOLD, t0: t, ...IN } : hierro);
    }
    // el sepulcro de doña Inés (ep. 51, 1484): el arca y su bulto yacente, con toca y manto granate
    {
      const z = -(FL + 1.3), t = 1484.6, o: Pieza = { color: 0xe2cfa6, t0: t, ...IN };
      box(S, -1.15, 0.05, z - 0.55, 1.15, 0.95, z + 0.55, o);
      for (let x = -0.9; x <= 0.91; x += 0.6) sobre(apuntado(0.36, 0.55), new V3(x, 0.2, z + 0.55), new V3(0, 0, 1), 0.02, 0.04, { color: 0xc9b083, t0: t, ...IN });
      box(S, -1.0, 0.95, z - 0.36, 0.75, 1.17, z + 0.36, { color: 0xa83a3e, t0: t + 0.1, ...IN });
      box(S, 0.75, 0.95, z - 0.2, 1.05, 1.2, z + 0.2, { color: 0xf1ebdd, t0: t + 0.1, ...IN });
      S.add(new THREE.IcosahedronGeometry(0.13, 0), Mx(0.88, 1.24, z), { color: 0xe7c9a3, t0: t + 0.1, ...IN });
      box(S, 0.05, 1.17, z - 0.08, 0.3, 1.25, z + 0.08, { color: 0xe7c9a3, t0: t + 0.1, ...IN });
      sobre(new THREE.Shape([V2(-0.3, 0.3), V2(0.3, 0.3), V2(0.3, -0.05), V2(0, -0.3), V2(-0.3, -0.05)]), new V3(0, 0.45, z - 0.55), new V3(0, 0, -1), 0.02, 0.05, { color: 0xb33a2c, t0: t, ...IN });
    }
    // sepulturas en el suelo de la nave, con su cruz
    const Rs = rngOf(1484);
    for (let x = -13; x < 13; x += 2.4) for (const z of [-2.4, -0.6, 1.2]) {
      if (Rs() < 0.45) continue;
      const t = 1484 + Rs() * 15, xx = x + Rs() * 0.4;
      box(S, xx, 0.05, z, xx + 2.0, 0.07, z + 1.0, { color: 0xbba383, t0: t, ...IN });
      box(S, xx + 0.4, 0.07, z + 0.46, xx + 1.6, 0.075, z + 0.54, { color: 0x8f7a5e, t0: t, ...IN });
      box(S, xx + 0.55, 0.07, z + 0.25, xx + 0.63, 0.075, z + 0.75, { color: 0x8f7a5e, t0: t, ...IN });
    }
    // la pila del bautismo, a los pies de la nave del sur
    S.add(new THREE.CylinderGeometry(0.55, 0.62, 0.3, 8), Mx(-12.5, 0.2, 7.5), { color: 0xd8c39a, t0: C - 1, ...IN });
    S.add(new THREE.CylinderGeometry(0.22, 0.3, 0.6, 8), Mx(-12.5, 0.65, 7.5), { color: 0xd8c39a, t0: C - 1, ...IN });
    S.add(new THREE.CylinderGeometry(0.75, 0.45, 0.55, 12), Mx(-12.5, 1.22, 7.5), { color: 0xe6d3ad, t0: C - 1, ...IN });
    S.add(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 12), Mx(-12.5, 1.48, 7.5), { color: 0x7ba7d4, t0: C - 1, ...IN });
    // el púlpito, arrimado a un pilar del norte: el vaso ochavado, la escalera y el tornavoz
    {
      const x = 3, z = -ZN + 1.15, o: Pieza = { color: 0xe2cfa6, kind: Kind.Liso, t0: C - 0.8, ...IN };
      S.add(new THREE.CylinderGeometry(0.16, 0.24, 1.7, 8), Mx(x, 0.9, z), o);
      S.add(new THREE.CylinderGeometry(0.62, 0.3, 0.5, 8), Mx(x, 2.0, z), o);
      S.add(new THREE.CylinderGeometry(0.62, 0.62, 1.0, 8), Mx(x, 2.75, z), o);
      for (let k = 0; k < 8; k++) box(S, x - 1.9 + k * 0.2, 0.05, z - 0.6 - 0.05, x - 1.7 + k * 0.2, 0.05 + 0.24 * (k + 1), z - 0.15, { color: 0xc9b083, t0: C - 0.8, ...IN });
      S.add(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 8), Mx(x, 5.0, z - 0.25), { color: WOOD2, kind: Kind.Madera, t0: C - 0.7, ...IN });
      S.add(new THREE.ConeGeometry(0.85, 0.6, 8), Mx(x, 5.36, z - 0.25), { color: GOLD, t0: C - 0.7, ...IN });
    }
  }

  // ---------- la villa: la plaza, las casas, el atrio con su cementerio y el campo (villa.ts) ----------
  S.elemento('villa', 'La villa');
  construirVilla(PLAN.traza - 0.2);
  // la tierra de alrededor, hasta 330 m: solo para los episodios, que si no ven el negro fuera de la maqueta (al
  // final, para no mover el azar de lo demás)
  S.elemento('tierra', 'La tierra de alrededor');
  construirTierra();
  S.elemento('');
  hornearCaminos();                                                // los caminos que se pidieron, al suelo (pueblo/caminos.ts)

  const malla = S.malla(); scene.add(malla);
  const tierra = malla.children.find((m) => m.userData.elemento === 'tierra');
  if (tierra) { tierra.visible = false; malla.userData.tierra = tierra; tierra.add(construirPais()); }   // y más allá, hasta el horizonte (pais.ts)

  // ---------- la gente: los personajes de la biblia en sus años y los vecinos (gente.ts) ----------
  poblar();
  armarVida(VIEJA_PLAN.grieta);
  return malla;
}
