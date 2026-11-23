// La ventana, de cerca: cómo se abre una ventana con vidriera en un muro de tres hojas. Un muro recto de 6,4 m y 1,2 m de
// grueso, ya levantado hasta la hilada de la ventana; desde ahí: el alféizar en tres piezas, las jambas con el derrame
// hacia adentro, las dos cimbras, el arco de siete dovelas con la clave al final, el arco abocinado de adentro, los lados,
// la espera, el descimbrado, la segunda espera, el muro de encima, la tracería en siete piezas, los hierros, los paneles de
// vidrio blanco de abajo arriba y la red de alambre.
//
// Las medidas y el orden salen de serie/investigacion/la-ventana.md («Para el modelo»); cada paso dice su fuente, y lo
// que es criterio o falta, lo dice. El muro (caras de 40 cm, hiladas de 35, tizones) sigue a el-muro.md, como muro.ts.
import * as THREE from 'three';
import { Builder, Pieza, beam, box } from '../motor/geometria';
import { Kind, Mode } from '../motor/material';
import { V3, rngOf } from '../motor/util';
import { EARTH, GRASS, MORTAR, ROPE, WOOD, WOOD2 } from '../obra/paleta';
import type { Objeto, Paso } from './tipos';

// ---------- medidas ----------
const HOJA = 0.4, H = 0.35, X0 = -3.2, X1 = 3.2;            // el grueso es ZF - ZI: 1,2 m
const ZF = 0.6, ZI = -0.6;                          // la cara de afuera y la de adentro
const W = 1.4, DER = 0.3, W2 = W + 2 * DER;          // la luz en el vidrio, el derrame por lado y la boca de adentro (2 m)
const ZS = 0.2;                                     // hasta aquí, la jamba de afuera (40 cm); desde aquí hacia adentro, el derrame
const ZG = 0.28;                                    // el plano del vidrio, a 32 cm de la cara de afuera
const N_ABAJO = 6, N_SILL = 6, N_ARR = 15, N = 21;  // hiladas: hechas, la del alféizar, el arranque (ocho de jamba), el total
const yH = (i: number) => i * H;
const YS = yH(N_SILL + 1), YA = yH(N_ARR);          // la cara de arriba del alféizar y el arranque: 2,8 m de luz recta
const ROSCA = 0.35, N_DOV = 3;                      // el arco: 35 cm de rosca; tres dovelas por lado y la clave
const TH_IN = 2 * Math.PI / 3, thK = TH_IN + (Math.PI - TH_IN) * 0.12;
const thEx = (s: number) => Math.PI - Math.acos((s / 2) / (s + ROSCA));
const yExt = (s: number) => YA + Math.sqrt((s + ROSCA) ** 2 - (s / 2) ** 2);
const Y_CLAVE = YA + W * Math.sin(Math.PI / 3);
// la luz del hueco a la altura z del grueso: recta en la jamba de afuera, abierta hacia adentro en el derrame
const luz = (z: number) => z >= ZS ? W : W + 2 * DER * (ZS - z) / (ZS - ZI);
const CORTE = 3.6;

// ---------- el reloj, en horas: una jornada son 10; las esperas van abreviadas (saltos) ----------
const J = 10;
const D = {
  alfeizar: [0, 12], jambas: [12, 108], cimbra: [108, 118], arco: [118, 134], adentro: [134, 146], lados: [146, 194],
  espera1: [194, 214], descimbrado: [214, 222], espera2: [222, 242], encima: [242, 290],
  traceria: [290, 310], hierros: [310, 314], vidrio: [314, 334], red: [334, 338],
} as const;
const DURACION = 344;
const hiladaJamba = (i: number) => { const k = i - N_SILL - 1; return [D.jambas[0] + k * 12, D.jambas[0] + (k + 1) * 12]; };
const hiladaArriba = (i: number, sobreArco: boolean) => { const k = i - N_ARR, f = sobreArco ? D.encima : D.lados; return [f[0] + k * 8, f[0] + (k + 1) * 8]; };

const PIEDRA = 0xe3c690, DOVELA = 0xead0a0, TRACERIA = 0xeedcb4, CAL = MORTAR, HIERRO = 0x3f3c48, VIDRIO = 0xffffff;
const R = rngOf(5530);
const tono = (hex: number, j: number) => { const c = new THREE.Color(hex); c.offsetHSL((R() - 0.5) * j * 0.15, 0, (R() - 0.5) * j); return c; };
const q = (x: number) => Math.round(x / 0.05) * 0.05;

const PASOS: Paso[] = [
  { nombre: 'El alféizar', desde: D.alfeizar[0], hasta: D.alfeizar[1],
    texto: 'El muro llega a la hilada de la ventana. Se asientan tres piezas: afuera el vierteaguas, en talud para echar el agua; al medio, la pieza del vidrio; adentro, la del derrame.',
    fuente: 'Francia (Viollet-le-Duc, «appui»); las tres piezas, criterio; en Castilla, ⟨por verificar⟩' },
  { nombre: 'Las jambas', desde: D.jambas[0], hasta: D.jambas[1],
    texto: 'Ocho hiladas suben con el muro y el hueco queda abierto. Afuera, la jamba, con el rebajo del vidrio ya labrado; hacia adentro, el derrame: el hueco se abre 30 cm por lado, «talusada» por dentro, para que entre más luz. Las jambas se traban con las hiladas, una larga y una corta.',
    fuente: 'los huecos y las «cajas para vedrieras»: Torrelaguna, 1588 (Alonso 2017); el derrame: Villalpando, Toledo, 1552, y fray Lorenzo, 1639; la traba, ⟨por verificar⟩' },
  { nombre: 'La cimbra', desde: D.cimbra[0], hasta: D.cimbra[1],
    texto: 'Los carpinteros ponen dos pies derechos sobre el alféizar y encima dos camones, tablones recortados con la curva del arco, a 35 cm uno de otro, con tablas de camón a camón. El arco de adentro, más ancho, lleva su propia cimbra.',
    fuente: 'los carpinteros, Toledo (Yuste 2022); cimbras de ventana, Tortosa, 1428 (Lluis 2011); la forma y la cimbra de adentro, criterio. Las cuñas se dibujan, ⟨por verificar⟩' },
  { nombre: 'El arco', desde: D.arco[0], hasta: D.arco[1],
    texto: 'Siete dovelas labradas con plantilla y baivel: tres por lado y la clave. La primera de cada lado es el salmer. La clave va al final, labrada un poco más ancha y metida a golpes de mazo de madera, para que apriete las demás.',
    fuente: 'plantilla y baivel, Sevilla (Pinto 2006); siete dovelas, Vandelvira (XVI); la clave al final, Toledo, 1463, y Córdoba (García Ortega 2012); el mazo, Pseudo-Turriano, hacia 1570 (Huerta 2004); los dos lados a la vez, ⟨por verificar⟩' },
  { nombre: 'El arco de adentro', desde: D.adentro[0], hasta: D.adentro[1],
    texto: 'Sobre el derrame va un arco abocinado: se abre hacia adentro, como el hueco.',
    fuente: 'el tipo, en los tratados del XVI (Aranda 2019; Vandelvira); en una parroquia del XV, ⟨por verificar⟩' },
  { nombre: 'Los lados', desde: D.lados[0], hasta: D.lados[1],
    texto: 'Las hiladas de los costados siguen subiendo y se entregan contra el arco, con sus piezas cortadas a la curva. Lo que carga sobre el arco espera.',
    fuente: 'Córdoba (García Ortega 2012); la espera, cuenca de París (James 1989)' },
  { nombre: 'La espera', desde: D.espera1[0], hasta: D.espera1[1],
    texto: 'Con la cimbra puesta se esperaba de tres semanas a tres meses: en Tortosa, en 1428, 22 días. Aquí, 22 días.',
    fuente: 'Tortosa (Lluis 2011); James 1989' },
  { nombre: 'El descimbrado', desde: D.descimbrado[0], hasta: D.descimbrado[1],
    texto: 'Se bajan los camones: el arco se asienta unos milímetros y queda trabajando solo. Después se desarma la madera.',
    fuente: 'James 1989; cómo se aflojaba, ⟨por verificar⟩' },
  { nombre: 'La segunda espera', desde: D.espera2[0], hasta: D.espera2[1],
    texto: 'Unas cuatro semanas más antes de cargar el arco.',
    fuente: 'James 1989' },
  { nombre: 'Encima del arco', desde: D.encima[0], hasta: D.encima[1],
    texto: 'Después, el muro sigue por encima del arco.',
    fuente: 'James 1989' },
  { nombre: 'La tracería', desde: D.traceria[0], hasta: D.traceria[1],
    texto: 'Se pone después, en siete piezas: el parteluz, de una sola pieza, de pie sobre el alféizar; la barra del arranque, que cruza su cabeza y entra en las jambas; encima, el salmer en horquilla y los dos salmeres de los lados; y las cabezas de los dos arquillos y el óculo, en dos mitades. Las juntas se llenan de plomo; arriba, contra el arco, queda una junta abierta.',
    fuente: 'Viollet-le-Duc («meneau», Eu, siglo XV); Ungewitter 1890; el número de piezas, criterio. La otra manera, subirla con las jambas, también está documentada' },
  { nombre: 'Los hierros', desde: D.hierros[0], hasta: D.hierros[1],
    texto: 'Una barra en cada junta de paneles, cada 70 cm, empotrada 5 cm en las jambas y sellada con plomo, con orejas para las chavetas.',
    fuente: 'Ungewitter 1890; Brown 2019; Toledo (Yuste 2022)' },
  { nombre: 'La vidriera', desde: D.vidrio[0], hasta: D.vidrio[1],
    texto: 'El vidrio venía de Flandes; el vidriero lo cortaba, lo pintaba con grisalla y lo emplomaba en su taller. Los paneles, de 60 × 70 cm, suben envueltos en lienzo y se ponen de abajo arriba: cada uno en el rebajo, sobre la barra de abajo, con la pletina y sus chavetas, las varillas atadas con plomo y el rebajo lleno de mortero de cal. En una parroquia, lo probable es vidrio blanco, con figuras solo en la capilla mayor.',
    fuente: 'Toledo (Yuste 2022); Nieto 1997; Ungewitter 1890; Brown 2019; las vidrieras blancas a mitad de precio, 1533 (García Cuesta 1959); de abajo arriba, criterio' },
  { nombre: 'La red', desde: D.red[0], hasta: D.red[1],
    texto: 'Por fuera, una red de alambre en un marco de hierro.',
    fuente: 'Nieto 1997; García Cuesta 1959; Alonso Abad 2005' },
];

// ---------- geometría en alzado (x, y) ----------
const V = (x: number, y: number) => new THREE.Vector2(x, y);
// un punto de un arco apuntado de luz s (centrado en x = 0): la mitad izquierda tiene su centro en (s/2, YA), la derecha
// en (-s/2, YA); r es el radio (s en el intradós, s + ROSCA en el extradós)
const Pa = (s: number, r: number, th: number, lado: number) => { const p = V(s / 2 + r * Math.cos(th), YA + r * Math.sin(th)); if (lado > 0) p.x = -p.x; return p; };
const arcoPts = (s: number, r: number, ta: number, tb: number, lado: number, m = 4) => Array.from({ length: m + 1 }, (_, k) => Pa(s, r, ta + (tb - ta) * k / m, lado));
// lo alto del extradós de un arco de luz s en x (-inf fuera)
function techo(x: number, s: number) {
  const ax = Math.abs(x);
  if (ax >= s / 2 + ROSCA) return -Infinity;
  return YA + Math.sqrt(Math.max(0, (s + ROSCA) ** 2 - (s / 2 + ax) ** 2));
}
// el rectángulo [x0,x1] × [y0,y1] menos el arco de luz s (el hueco y sus dovelas), por su borde de abajo
function recortado(x0: number, x1: number, y0: number, y1: number, s: number): THREE.Vector2[] | null {
  const xs = new Set<number>([x0, x1]);
  for (let k = 1; k < 10; k++) xs.add(x0 + (x1 - x0) * k / 10);
  for (const g of [-1, 1]) { const xe = g * (s / 2 + ROSCA); if (xe > x0 && xe < x1) xs.add(xe); }
  if (x0 < 0 && x1 > 0) xs.add(0);
  const pts: THREE.Vector2[] = [];
  for (const x of [...xs].sort((a, c) => a - c)) pts.push(V(x, Math.min(y1, Math.max(y0, techo(x, s)))));
  if (pts.every((p) => p.y >= y1 - 1e-4)) return null;
  return [...pts, V(x1, y1), V(x0, y1)];
}
// prismas: un polígono en alzado (x, y) entre z0 y z1, o en planta (x, z) entre y0 y y1, o en sección (z, y) entre x0 y
// x1; con un bisel en los cantos de las caras, para que se lean las juntas
const extruir = (pts: THREE.Vector2[], largo: number, bisel: number) => new THREE.ExtrudeGeometry(new THREE.Shape(pts),
  bisel ? { depth: largo - 2 * bisel, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 1, curveSegments: 6 } : { depth: largo, bevelEnabled: false });
function alzado(b: Builder, pts: THREE.Vector2[], z0: number, z1: number, o: Pieza, bisel = 0.015) {
  b.add(extruir(pts, z1 - z0, bisel), new THREE.Matrix4().makeTranslation(0, 0, z0 + bisel), o);
}
function planta(b: Builder, pts: THREE.Vector2[], y0: number, y1: number, o: Pieza, bisel = 0.015) {
  // forma en (x, -z), extruida hacia +y: (u, v, w) → (u, w, -v)
  b.add(extruir(pts.map((p) => V(p.x, -p.y)), y1 - y0, bisel), new THREE.Matrix4().makeTranslation(0, y0 + bisel, 0).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)), o);
}
function seccion(b: Builder, pts: THREE.Vector2[], x0: number, x1: number, o: Pieza, bisel = 0.015) {
  // forma en (-z, y), extruida hacia +x: (u, v, w) → (w, v, -u)
  const m = new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(0, 1, 0), new V3(1, 0, 0)).setPosition(x0 + bisel, 0, 0);
  b.add(extruir(pts.map((p) => V(-p.x, p.y)), x1 - x0, bisel), m, o);
}
// un sólido entre dos caras de igual número de puntos, una en z = za y otra en z = zb (el arco abocinado)
function entre(b: Builder, pa: THREE.Vector2[], za: number, pb: THREE.Vector2[], zb: number, o: Pieza) {
  const A = pa.map((p) => new V3(p.x, p.y, za)), B = pb.map((p) => new V3(p.x, p.y, zb));
  const caja = new THREE.Box3().setFromPoints([...A, ...B]);
  const oo: Pieza = { ...o, pivot: new V3((caja.min.x + caja.max.x) / 2, caja.min.y, (caja.min.z + caja.max.z) / 2), _c: o._c ?? tono(DOVELA, 0.04) };
  for (const [P, Q, cara] of [[A, pa, 1], [B, pb, -1]] as const)
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(Q, [])) { if (cara > 0) b.tri(P[i], P[j], P[k], oo); else b.tri(P[i], P[k], P[j], oo); }
  for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; b.quad(A[i], A[j], B[j], B[i], oo); }
}

// ---------- una hilada del muro ----------
function hiladaDe(b: Builder, i: number) {
  const y0 = yH(i), y1 = y0 + H, hecha = i < N_ABAJO, alfeizar = i === N_SILL, jamba = i > N_SILL && i < N_ARR, arriba = i >= N_ARR;
  // cuándo: en la hilada del alféizar y en las de jamba, de la ventana hacia las puntas; arriba, los lados primero y lo
  // que carga sobre el arco después de las dos esperas
  const tiempo = (x0: number, x1: number, f: number, fase: number) => {
    if (hecha) return -1e4;
    if (alfeizar) return D.alfeizar[0] + 12 * (0.1 + fase * 0.5 + 0.35 * f);
    const [c0, c1] = jamba ? hiladaJamba(i) : hiladaArriba(i, x1 > -(W2 / 2 + ROSCA) && x0 < W2 / 2 + ROSCA);
    return c0 + (c1 - c0) * (fase * 0.62 + (fase ? 0.3 : 0.55) * f);
  };
  const fx = (x: number) => Math.abs(x) / X1;
  const sillar = (x0: number, x1: number, z0: number, z1: number) => {
    const o: Pieza = { _c: tono(PIEDRA, 0.07), mode: Mode.Cuelga, t0: tiempo(x0, x1, fx((x0 + x1) / 2), 0), cut: CORTE };
    const s = z0 >= ZS - 1e-6 ? W : W2;              // la hoja de afuera choca con el arco de afuera; lo demás, con el de adentro
    if (!arriba || x1 <= -(s / 2 + ROSCA) || x0 >= s / 2 + ROSCA || y0 >= yExt(s)) { box(b, x0, y0, z0, x1, y1, z1, { ...o, kind: Kind.Sillar }); return; }
    const p = recortado(x0, x1, y0, y1, s); if (p) alzado(b, p, z0, z1, o);
  };
  const relleno = (x0: number, x1: number, z0: number, z1: number) => {
    const o: Pieza = { _c: tono(CAL, 0.03), mode: Mode.Crece, t0: tiempo(x0, x1, fx((x0 + x1) / 2), 1), cut: CORTE };
    if (!arriba || x1 <= -(W2 / 2 + ROSCA) || x0 >= W2 / 2 + ROSCA || y0 >= yExt(W2)) { box(b, x0, y0 - 0.02, z0, x1, y1 - 0.02, z1, o); return; }
    const p = recortado(x0, x1, y0 - 0.02, y1 - 0.02, W2); if (p) alzado(b, p, z0, z1, o, 0);
  };
  // los tramos de muro corriente, a cada lado del hueco
  const larga = (i + 100) % 2 === 0;
  const xT = jamba ? (larga ? 1.8 : 1.5) : alfeizar ? 1.3 : 0;
  const tramos: [number, number][] = xT ? [[X0, -xT], [xT, X1]] : [[X0, X1]];
  for (const [x0, x1] of tramos) {
    // las dos caras, con un tizón cada dos o tres sillares; las juntas, corridas de hilada a hilada
    const caras: [number, number, number][][] = [[], []];
    for (const k of [0, 1]) {
      let x = x0, hasta = 1 + Math.floor(R() * 2);
      if ((i + k) % 2) { const l = q(0.2 + R() * 0.2); if (x1 - x > l + 0.3) { caras[k].push([x, x + l, 0.25]); x += l; } }
      while (x1 - x > 1e-6) {
        const tizon = hasta-- <= 0; let l = tizon ? 0.35 : q(0.4 + R() * 0.3);
        if (x1 - (x + l) < 0.3) l = x1 - x;
        if (tizon) hasta = 2 + Math.floor(R() * 2);
        caras[k].push([x, x + l, tizon ? HOJA : 0.25]); x += l;
      }
    }
    const [frente, atras] = caras;
    for (const [u0, u1, fo] of frente) sillar(u0, u1, ZF - fo, ZF);
    for (const [u0, u1, fo] of atras) sillar(u0, u1, ZI, ZI + fo);
    const cortes = new Set<number>([x0, x1]);
    for (const [u0, u1] of [...frente, ...atras]) { cortes.add(u0); cortes.add(u1); }
    for (let x = Math.ceil(x0 / 0.8) * 0.8; x < x1; x += 0.8) cortes.add(Math.round(x * 100) / 100);
    const xs = [...cortes].filter((x) => x >= x0 - 1e-6 && x <= x1 + 1e-6).sort((p, r) => p - r);
    const fondo = (lista: [number, number, number][], x: number) => lista.find(([u0, u1]) => x > u0 && x < u1)?.[2] ?? 0.25;
    for (let k = 0; k < xs.length - 1; k++) {
      const a = xs[k], c = xs[k + 1]; if (c - a < 1e-4) continue;
      const m = (a + c) / 2;
      relleno(a, c, ZI + fondo(atras, m), ZF - fondo(frente, m));
    }
  }
  if (alfeizar) {
    // el alféizar en tres piezas, en sección (z, y): el vierteaguas en talud, la pieza del vidrio y la del derrame
    const o = (t: number): Pieza => ({ _c: tono(DOVELA, 0.04), mode: Mode.Cuelga, t0: D.alfeizar[0] + t, cut: CORTE });
    seccion(b, [V(0.3, y0), V(ZF + 0.06, y0), V(ZF + 0.06, y1 - 0.08), V(0.3, y1)], -xT, xT, o(1));
    seccion(b, [V(0.0, y0), V(0.3, y0), V(0.3, y1), V(0.0, y1)], -xT, xT, o(4));
    seccion(b, [V(ZI, y0), V(0.0, y0), V(0.0, y1), V(ZI, y1)], -xT, xT, o(7));
  }
  if (jamba) {
    // a cada lado: la jamba de afuera (40 cm de fondo, larga o corta), un sillar de cara hasta el tramo, la pieza del
    // derrame (de 35 cm, a lo largo del derrame), una pieza de la cara de adentro, y relleno en lo que queda
    const xj = W / 2 + (larga ? 0.7 : 0.45), d = 0.35;
    const xr = (z: number) => luz(z) / 2;            // el borde del hueco, en valor absoluto
    for (const g of [-1, 1]) {
      const X = (x: number) => g * x;
      const t0 = (f: number) => tiempo(-1, 1, f, 0);
      box(b, Math.min(X(xj), X(W / 2)), y0, ZS, Math.max(X(xj), X(W / 2)), y1, ZF, { _c: tono(PIEDRA, 0.06), kind: Kind.Sillar, mode: Mode.Cuelga, t0: t0(0), cut: CORTE });
      box(b, Math.min(X(xT), X(xj)), y0, ZF - 0.25, Math.max(X(xT), X(xj)), y1, ZF, { _c: tono(PIEDRA, 0.06), kind: Kind.Sillar, mode: Mode.Cuelga, t0: t0(0.2), cut: CORTE });
      planta(b, [V(X(xr(ZS)), ZS), V(X(xr(ZS) + d), ZS), V(X(xr(ZI) + d), ZI), V(X(xr(ZI)), ZI)], y0, y1, { _c: tono(PIEDRA, 0.06), mode: Mode.Cuelga, t0: t0(0.05), cut: CORTE });
      const xb = xr(ZI) + d;
      box(b, Math.min(X(xT), X(xb)), y0, ZI, Math.max(X(xT), X(xb)), y1, ZI + HOJA, { _c: tono(PIEDRA, 0.06), kind: Kind.Sillar, mode: Mode.Cuelga, t0: t0(0.25), cut: CORTE });
      planta(b, [V(X(xT), ZI + HOJA), V(X(xT), ZF - 0.25), V(X(xj), ZF - 0.25), V(X(xj), ZS), V(X(xr(ZS) + d), ZS), V(X(xb), ZI), V(X(xb), ZI + HOJA)],
        y0 - 0.02, y1 - 0.02, { _c: tono(CAL, 0.03), mode: Mode.Crece, t0: tiempo(-1, 1, 0.1, 1), cut: CORTE }, 0);
    }
  }
}

// ---------- los arcos: el de afuera, de siete dovelas, y el abocinado de adentro ----------
function arcos(b: Builder) {
  const dovelas = (s: number) => {
    const out: THREE.Vector2[][] = [];
    for (let k = 0; k < N_DOV; k++) {
      const ta = Math.PI + (thK - Math.PI) * k / N_DOV, tb = Math.PI + (thK - Math.PI) * (k + 1) / N_DOV;
      for (const lado of [-1, 1]) out.push([...arcoPts(s, s, ta, tb, lado), ...arcoPts(s, s + ROSCA, tb, ta, lado)]);
    }
    out.push([...arcoPts(s, s, thK, TH_IN, -1, 3), ...arcoPts(s, s, TH_IN, thK, 1, 3).slice(1), ...arcoPts(s, s + ROSCA, thK, thEx(s), 1, 3), ...arcoPts(s, s + ROSCA, thEx(s), thK, -1, 3).slice(1)]);
    return out;                                       // de abajo arriba, alternando los lados, y la clave al final
  };
  const afuera = dovelas(W), adentro = dovelas(W2), n = afuera.length;
  afuera.forEach((pts, k) => alzado(b, pts, ZS, ZF, { _c: tono(DOVELA, 0.05), mode: Mode.Cuelga, t0: D.arco[0] + (D.arco[1] - D.arco[0]) * 0.85 * k / (n - 1), cut: CORTE }));
  // el abocinado: cada dovela va de su forma en el arco de afuera (en z = ZS) a la del de adentro (en la cara)
  adentro.forEach((pts, k) => entre(b, afuera[k], ZS, pts, ZI, { mode: Mode.Cuelga, t0: D.adentro[0] + (D.adentro[1] - D.adentro[0]) * 0.85 * k / (n - 1), cut: CORTE }));
}

// ---------- las cimbras: dos camones por arco, pies derechos con cuñas, tablas de camón a camón ----------
function cimbras(b: Builder) {
  const [c0] = D.cimbra, [d0, d1] = D.descimbrado;
  const madera = (t0: number, t1: number, extra: Pieza = {}): Pieza => ({ color: WOOD, kind: Kind.Madera, mode: Mode.Cuelga, t0, t1, cut: CORTE, ...extra });
  const yT = YA - 0.25;
  // un camón: el tablón recortado a la curva del arco de luz s, en z; con su tirante y dos tornapuntas
  const camon = (s: number, z: number, t0: number) => {
    const r = s - 0.035, arriba: THREE.Vector2[] = [];
    for (let k = 0; k <= 8; k++) arriba.push(Pa(s, r, Math.PI - (Math.PI - TH_IN) * k / 8, -1));
    for (let k = 7; k >= 0; k--) arriba.push(Pa(s, r, Math.PI - (Math.PI - TH_IN) * k / 8, 1));
    const abajo = arriba.slice().reverse().map((p) => V(p.x * 0.8, YA + (p.y - YA) * 0.55 - 0.02));
    alzado(b, [...arriba, ...abajo], z - 0.025, z + 0.025, madera(t0, d0 + 4), 0);
    beam(b, new V3(-s / 2 + 0.03, yT, z), new V3(s / 2 - 0.03, yT, z), 0.06, 0.1, madera(t0 - 0.5, d0 + 4, { side: new V3(0, 0, 1), color: WOOD2 }));
    for (const x of [-(s / 2 - 0.15), s / 2 - 0.15]) beam(b, new V3(x, yT + 0.05, z), new V3(x * 0.85, YA + 0.15, z), 0.05, 0.05, madera(t0, d0 + 4, { side: new V3(0, 0, 1) }));
  };
  // los pies derechos, sobre el alféizar, con sus cuñas (se quitan primero)
  for (const z of [0.45, -0.3]) for (const g of [-1, 1]) {
    const x = g * (luz(z) / 2 - 0.15);
    box(b, x - 0.05, YS, z - 0.05, x + 0.05, yT - 0.14, z + 0.05, madera(c0, d1, { color: WOOD2, mode: Mode.Crece }));
    box(b, x - 0.07, yT - 0.14, z - 0.07, x + 0.07, yT - 0.05, z + 0.07, madera(c0 + 1, d0 + 1, { color: 0xc89a5a }));
  }
  camon(W, ZS + 0.04, c0 + 2); camon(W, ZS + 0.37, c0 + 2.5);             // la del arco de afuera: dos camones a 33 cm
  camon(luz(-0.05), -0.05, c0 + 4); camon(luz(-0.55), -0.55, c0 + 4.5);  // la del de adentro, más ancha
  // las tablas, siguiendo cada intradós: rectas en el arco de afuera, abiertas en el abocinado
  const m = 16;
  for (let k = 0; k < m; k++) {
    const u = (k + 0.5) / m, lado = u < 0.5 ? -1 : 1, v = lado < 0 ? u * 2 : (1 - u) * 2, th = Math.PI - (Math.PI - TH_IN) * v;
    const p = (s: number, z: number) => { const q2 = Pa(s, s - 0.02, th, lado); return new V3(q2.x, q2.y, z); };
    const tg = new V3(-Math.sin(th) * (lado < 0 ? 1 : -1), Math.cos(th), 0).normalize();
    const t0 = c0 + 6 + k * 0.2;
    beam(b, p(W, ZS + 0.01), p(W, ZF - 0.02), 0.08, 0.03, madera(t0, d0 + 5, { side: tg }));
    beam(b, p(luz(ZS - 0.01), ZS - 0.01), p(luz(ZI + 0.02), ZI + 0.02), 0.08, 0.03, madera(t0 + 0.1, d0 + 5, { side: tg }));
  }
}

// ---------- la tracería: siete piezas ----------
const MW = 0.16, BW = 0.1;                          // el parteluz y el ancho de los arquillos y del óculo
const SL = W / 2 - MW / 2, XL = (W / 2 + MW / 2) / 2;   // la luz de cada arquillo y su centro
// un punto del arquillo de centro xc: mitad izquierda con centro en (xc + SL/2, YA), mitad derecha en (xc - SL/2, YA)
const Pl = (xc: number, r: number, th: number, lado: number) => lado < 0 ? V(xc + SL / 2 + r * Math.cos(th), YA + r * Math.sin(th)) : V(xc - SL / 2 + r * Math.cos(th), YA + r * Math.sin(th));
const lPts = (xc: number, r: number, ta: number, tb: number, lado: number, m = 6) => Array.from({ length: m + 1 }, (_, k) => Pl(xc, r, ta + (tb - ta) * k / m, lado));
// el óculo, tangente a los dos arquillos y al arco grande (cálculo: 2·√((W/2)² + h²) = W + SL + BW)
const HOC = Math.sqrt(((W + SL + BW) / 2) ** 2 - (W / 2) ** 2), YOC = YA + HOC, ROC = W - (W + SL + BW) / 2 - 0.01;
function traceria(b: Builder) {
  const [t0, t1] = D.traceria, o = (f: number): Pieza => ({ _c: tono(TRACERIA, 0.03), mode: Mode.Cuelga, t0: t0 + (t1 - t0) * f, cut: CORTE });
  const z0 = ZG - 0.125, z1 = ZG + 0.125;
  // el parteluz: una pieza, del alféizar al arranque
  alzado(b, [V(-MW / 2, YS), V(MW / 2, YS), V(MW / 2, YA), V(-MW / 2, YA)], z0, z1, o(0));
  // la barra del arranque, que cruza la cabeza del parteluz y entra en las jambas
  beam(b, new V3(-W / 2 - 0.05, YA - 0.02, ZG - 0.03), new V3(W / 2 + 0.05, YA - 0.02, ZG - 0.03), 0.03, 0.03, { color: HIERRO, mode: Mode.DeGolpe, t0: t0 + (t1 - t0) * 0.15, cut: CORTE });
  const a1 = Math.PI - (Math.PI - TH_IN) * 0.35, b1 = (Math.PI - TH_IN) * 0.35;   // la junta entre los salmeres y las cabezas
  // el salmer en horquilla: las dos mitades de adentro de los arquillos, que se juntan sobre el parteluz
  const cruce = Math.acos((XL + SL / 2) / (SL + BW));   // dónde se cortan los dos extradoses, en x = 0
  alzado(b, [...lPts(-XL, SL, 0, b1, 1), ...lPts(-XL, SL + BW, b1, cruce, 1), ...lPts(XL, SL + BW, Math.PI - cruce, a1, -1).slice(1), ...lPts(XL, SL, a1, Math.PI, -1)], z0, z1, o(0.25));
  // los salmeres de los lados, contra las jambas
  alzado(b, [...lPts(-XL, SL, Math.PI, a1, -1), ...lPts(-XL, SL + BW, a1, Math.PI, -1)], z0, z1, o(0.35));
  alzado(b, [...lPts(XL, SL, 0, b1, 1), ...lPts(XL, SL + BW, b1, 0, 1)], z0, z1, o(0.4));
  // las cabezas de los arquillos, de junta a junta por la punta
  const eR = Math.acos((SL / 2) / (SL + BW)), eL = Math.PI - eR;   // el vértice del extradós de cada mitad
  for (const [xc, f] of [[-XL, 0.55], [XL, 0.62]] as const)
    alzado(b, [...lPts(xc, SL, a1, TH_IN, -1), ...lPts(xc, SL, Math.PI / 3, b1, 1).slice(1), ...lPts(xc, SL + BW, b1, eR, 1), ...lPts(xc, SL + BW, eL, a1, -1).slice(1)], z0, z1, o(f));
  // el óculo, en dos mitades
  for (const [g, f] of [[-1, 0.8], [1, 0.88]] as const) {
    const pts: THREE.Vector2[] = [];
    for (let k = 0; k <= 12; k++) { const a = Math.PI / 2 + g * Math.PI * k / 12; pts.push(V(ROC * Math.cos(a), YOC + ROC * Math.sin(a))); }
    for (let k = 12; k >= 0; k--) { const a = Math.PI / 2 + g * Math.PI * k / 12; pts.push(V((ROC - BW) * Math.cos(a), YOC + (ROC - BW) * Math.sin(a))); }
    alzado(b, pts, z0, z1, o(f));
  }
}

// ---------- los hierros, los paneles de vidrio blanco y la red ----------
const hw = (y: number) => y <= YA ? W / 2 : Math.max(0, Math.sqrt(W * W - (y - YA) ** 2) - W / 2);   // la media luz del hueco a la altura y
function vidriera(b: Builder) {
  const [h0, h1] = D.hierros, [v0, v1] = D.vidrio, filas = [0, 1, 2, 3, 4].map((k) => YS + 0.7 * k);
  const hierro = (t0: number): Pieza => ({ color: HIERRO, mode: Mode.DeGolpe, t0, cut: CORTE });
  // las barras, en cada junta de paneles, empotradas 5 cm
  for (let k = 1; k < 4; k++) beam(b, new V3(-W / 2 - 0.05, filas[k], ZG - 0.03), new V3(W / 2 + 0.05, filas[k], ZG - 0.03), 0.03, 0.01, hierro(h0 + (h1 - h0) * k / 4));
  // los paneles, por vano, de abajo arriba, con sus dos varillas
  let n = 0;
  for (let k = 0; k < 4; k++) for (const g of [-1, 1]) {
    const xa = g < 0 ? -W / 2 - 0.015 : MW / 2 - 0.015, xb = g < 0 ? -MW / 2 + 0.015 : W / 2 + 0.015, ya = filas[k], yb = filas[k + 1], t0 = v0 + (v1 - v0) * 0.7 * n++ / 8;
    alzado(b, [V(xa, ya), V(xb, ya), V(xb, yb), V(xa, yb)], ZG - 0.0015, ZG + 0.0015, { color: VIDRIO, kind: Kind.VidrioBlanco, mode: Mode.Cuelga, t0, cut: CORTE }, 0);
    for (const f of [1 / 3, 2 / 3]) beam(b, new V3(xa + 0.01, ya + 0.7 * f, ZG - 0.02), new V3(xb - 0.01, ya + 0.7 * f, ZG - 0.02), 0.008, 0.008, hierro(t0 + 0.6));
  }
  // la cabeza: un solo vidrio detrás de la tracería, que llena los arquillos, el óculo y lo que queda entre ellos
  const cab: THREE.Vector2[] = [];
  for (let k = 0; k <= 16; k++) { const y = YA + (Y_CLAVE - YA) * k / 16; cab.push(V(-hw(y) - 0.015, y)); }
  for (let k = 15; k >= 0; k--) { const y = YA + (Y_CLAVE - YA) * k / 16; cab.push(V(hw(y) + 0.015, y)); }
  alzado(b, cab, ZG - 0.0015, ZG + 0.0015, { color: VIDRIO, kind: Kind.VidrioBlanco, mode: Mode.Cuelga, t0: v0 + (v1 - v0) * 0.8, cut: CORTE }, 0);
  // la red de alambre, por fuera, en su marco de hierro
  const [r0] = D.red, zr = ZF - 0.08, alambre = (a: THREE.Vector3, c: THREE.Vector3, t: number) => beam(b, a, c, 0.004, 0.004, { color: 0x9a9aa2, mode: Mode.DeGolpe, t0: t, cut: CORTE });
  const marco: THREE.Vector3[] = [];
  for (let k = 0; k <= 16; k++) { const y = YS + (Y_CLAVE - YS) * k / 16; marco.push(new V3(-hw(y), y, zr)); }
  for (let k = 16; k >= 0; k--) { const y = YS + (Y_CLAVE - YS) * k / 16; marco.push(new V3(hw(y), y, zr)); }
  for (let k = 0; k < marco.length - 1; k++) beam(b, marco[k], marco[k + 1], 0.02, 0.02, { color: HIERRO, mode: Mode.DeGolpe, t0: r0, cut: CORTE });
  for (let x = -W / 2 + 0.14; x < W / 2 - 0.05; x += 0.14) { let y = YS; while (hw(y + 0.02) > Math.abs(x) && y < Y_CLAVE) y += 0.02; alambre(new V3(x, YS, zr), new V3(x, y, zr), r0 + 1); }
  for (let y = YS + 0.14; y < Y_CLAVE - 0.05; y += 0.14) alambre(new V3(-hw(y), y, zr), new V3(hw(y), y, zr), r0 + 2);
}

export const VENTANA: Objeto = {
  id: 'ventana', nombre: 'Un muro con su ventana y su vidriera', unidad: 'día', porUnidad: J, duracion: DURACION, velocidad: 12, pasos: PASOS,
  centro: new V3(0, 4.4, 0), radio: 4.6, corte: 0,
  saltos: [{ desde: D.espera1[0], hasta: D.espera1[1], dias: 22 }, { desde: D.espera2[0], hasta: D.espera2[1], dias: 28 }],
  construir(b: Builder) {
    for (const [x0, x1] of [[-4.8, 0], [0, 4.8]]) {
      box(b, x0, -0.12, -3.2, x1, 0, 3.2, { color: GRASS, kind: Kind.Pasto, cut: 50 });
      box(b, x0, -1.0, -3.2, x1, -0.12, 3.2, { color: EARTH, kind: Kind.Tierra, cut: 50 });
    }
    for (let i = 0; i < N; i++) hiladaDe(b, i);
    cimbras(b); arcos(b); traceria(b); vidriera(b);
    // el cordel de cada hilada de jamba mientras se asienta
    for (let i = N_SILL + 1; i < N_ARR; i++) {
      const [c0, c1] = hiladaJamba(i), y1 = yH(i + 1);
      beam(b, new V3(X0 - 0.5, y1 + 0.01, ZF + 0.03), new V3(X1 + 0.5, y1 + 0.01, ZF + 0.03), 0.015, 0.015, { color: ROPE, mode: Mode.DeGolpe, t0: c0, t1: c0 + (c1 - c0) * 0.6, cut: CORTE });
    }
  },
};
