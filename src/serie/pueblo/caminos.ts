// Los caminos como líneas (Nico, 4-dic: «los caminos todavía son polígonos muy rectos… quizás se puede hacer algo más
// procedural que conecte caminos con el entorno, y un camino se pueda especificar como una línea»). Antes cada camino era
// una caja o una tira de vigas sobre el suelo, de borde recto. Ahora un camino es una línea con su ancho y su clase, y
// no tiene geometría: al armar la villa, todos se pintan en un campo de distancias (dos texturas: una fina, de 8 cm,
// para la maqueta, y una gruesa, de 50 cm, para la villa entera y la tierra de alrededor), y el sombreador del suelo
// (motor/material.ts, caminos) los dibuja sobre el pasto, el campo y la tierra pisada. Como el borde está donde la
// distancia es cero, y esa distancia se tuerce con ruido, sale irregular; donde dos caminos se juntan, se funden solos.
// Es la técnica de los caminos de los juegos de mundo abierto (la distancia a la línea, horneada en una textura de
// mezcla, con ruido en el borde).
//
// Las clases: «senda», los caminos y el medio de las calles (sobre el pasto, la tierra del camino con su orilla de hierba
// pisada; sobre la tierra pisada, más oscuro); «gastado», lo que se gasta más claro (el atrio, los pasos de la plaza);
// «mojado», alrededor de la fuente y por donde corre el agua. Y las rodadas: un camino de carros lleva dos surcos, a
// 0,75 m de su eje.
import * as THREE from 'three';
import { U } from '../../motor/material';
import { adentro } from './poligono';

type P2 = [number, number];
export type Clase = 'senda' | 'gastado' | 'mojado';
const CANAL: Record<Clase, number> = { senda: 0, gastado: 1, mojado: 3 };
interface Trazo { p: P2[]; r: number; c: number }
const TRAZOS: Trazo[] = [], RODADOS: P2[][] = [];

// un camino: la línea de su eje, su ancho y su clase
export function camino(p: P2[], ancho: number, clase: Clase = 'senda') { if (p.length) TRAZOS.push({ p, r: ancho / 2, c: CANAL[clase] }); }
// una mancha redonda (un ensanche donde se para la gente, un charco que no se seca)
export function mancha(x: number, z: number, radio: number, clase: Clase) { camino([[x, z]], 2 * radio, clase); }
// las rodadas de un camino de carros: dos surcos a 0,75 m a cada lado de su eje
export function rodadas(p: P2[]) { if (p.length > 1) RODADOS.push(p); }

// ---------- los suelos de tierra sobre el pasto ----------
// Un suelo de tierra en medio del pasto (el atrio de la iglesia vieja, el cementerio, la tierra de la villa que entra en
// la maqueta) tampoco se hace con una caja (Nico, 4-dic: «se nota demasiado el borde entre el pasto y el suelo de la
// iglesia… por el render de bordes destacados»): la caja tiene costados, el contorno los repasa y su borde es recto. Es
// un polígono (con huecos, si los tiene) y su color, que el sombreador pinta sobre el pasto con el borde torcido y una
// orilla de hierba pisada, como un camino. Donde dos se tocan, el borde entre sus colores también se tuerce. Solo en la
// maqueta (la textura fina).
interface Area { p: P2[]; huecos: P2[][]; rgb: [number, number, number]; s: number }
const AREAS: Area[] = [];
export function tierra(p: P2[], color: number, huecos: P2[][] = []) {
  AREAS.push({ p, huecos, rgb: [(color >> 16) & 255, (color >> 8) & 255, color & 255], s: AREAS.length * 1.7 + 0.3 });
}
// un ruido suave para torcer el borde entre dos suelos (en metros, de -1 a 1)
const ruido = (x: number, z: number, s: number) => 0.55 * Math.sin(x * 0.53 + s) * Math.sin(z * 0.47 + 1.7 * s) + 0.3 * Math.sin((x - z) * 1.31 + 2.3 * s) + 0.15 * Math.sin((x + z) * 2.9 + s);
// El borde de afuera de un suelo, torcido en grande (Nico, 4-dic: «el límite entre la tierra y el pasto es demasiado
// recto»): el punto donde se mide la distancia se corre hasta unos 2 m, en ondas de 15 a 40 m, así el lado recto del
// polígono sale en entrantes y salientes; el sombreador le pone encima el torcido chico. El mismo para todos los suelos
// (los que se tocan se tuercen juntos); los huecos (la iglesia en el atrio) no se tuercen.
const torcer = (x: number, z: number): P2 => [
  x + 1.3 * Math.sin(0.16 * x + 0.07 * z + 0.4) + 0.7 * Math.sin(-0.05 * x + 0.21 * z + 2.1) + 0.35 * Math.sin(0.43 * x - 0.31 * z),
  z + 1.3 * Math.sin(0.06 * x + 0.17 * z + 1.3) + 0.7 * Math.sin(0.23 * x - 0.04 * z + 0.6) + 0.35 * Math.sin(0.29 * x + 0.47 * z + 2.2),
];
// la distancia con signo al borde de un polígono (negativa adentro)
function aPoligono(P: P2[], x: number, z: number) {
  let d = Infinity;
  for (let k = 0; k < P.length; k++) d = Math.min(d, aSegmento(x, z, P[k], P[(k + 1) % P.length]));
  return adentro(P, x, z) ? -d : d;
}
function pintarAreas(L: Lienzo) {
  const mejor = new Float32Array(L.W * L.H).fill(Infinity);
  for (const A of AREAS) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of A.p) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const m = L.rango + 2.5;                                       // (lo que se corre el borde)
    const i0 = Math.max(0, Math.floor((x0 - m - L.x0) / L.paso)), i1 = Math.min(L.W - 1, Math.ceil((x1 + m - L.x0) / L.paso));
    const j0 = Math.max(0, Math.floor((z0 - m - L.z0) / L.paso)), j1 = Math.min(L.H - 1, Math.ceil((z1 + m - L.z0) / L.paso));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = L.x0 + (i + 0.5) * L.paso, z = L.z0 + (j + 0.5) * L.paso, [tx, tz] = torcer(x, z);
      // el suelo: adentro del polígono torcido y afuera de cada hueco (sin torcer)
      let d = aPoligono(A.p, tx, tz);
      for (const h of A.huecos) d = Math.max(d, -aPoligono(h, x, z));
      const q = j * L.W + i, ix = q * 4, v = Math.max(0, Math.min(255, Math.round((0.5 + d / (2 * L.rango)) * 255)));
      if (v < L.d[ix]) L.d[ix] = v;
      const de = d + 0.35 * ruido(x, z, A.s);                   // el color: el del suelo más adentro, con el borde torcido
      if (de < mejor[q]) { mejor[q] = de; L.d[ix + 1] = A.rgb[0]; L.d[ix + 2] = A.rgb[1]; L.d[ix + 3] = A.rgb[2]; }
    }
  }
}

// el color de la tierra de los caminos sobre el pasto
export const TIERRA_CAMINO = 0xd3bd92;
// lo que gasta el azar una tira de huella de las de antes (calle.ts, huella): quien dejó de llamarla lo gasta igual, para
// que lo que sigue (los cantos de la calle, la paja de la plaza) quede donde estaba
export function gastarHuella(a: P2, b: P2, R: () => number) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let i = 0; i < 2 * n; i++) R(); }

// ---------- hornear ----------
interface Lienzo { x0: number; z0: number; paso: number; W: number; H: number; rango: number; d: Uint8Array<ArrayBuffer> }
function lienzo(x0: number, z0: number, x1: number, z1: number, paso: number, rango: number): Lienzo {
  const W = Math.ceil((x1 - x0) / paso), H = Math.ceil((z1 - z0) / paso), d = new Uint8Array(W * H * 4);
  d.fill(255);
  return { x0, z0, paso, W, H, rango, d };
}
// la distancia de (x, z) al segmento a-b
function aSegmento(x: number, z: number, a: P2, b: P2) {
  const ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez;
  const t = L2 > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / L2)) : 0;
  return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t);
}
// recorre los píxeles del lienzo a menos de `alcance` del segmento y le pasa a f el índice y la distancia
function cerca(L: Lienzo, a: P2, b: P2, alcance: number, f: (i: number, d: number) => void) {
  const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - alcance - L.x0) / L.paso)), i1 = Math.min(L.W - 1, Math.ceil((Math.max(a[0], b[0]) + alcance - L.x0) / L.paso));
  const j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - alcance - L.z0) / L.paso)), j1 = Math.min(L.H - 1, Math.ceil((Math.max(a[1], b[1]) + alcance - L.z0) / L.paso));
  for (let j = j0; j <= j1; j++) {
    const z = L.z0 + (j + 0.5) * L.paso;
    for (let i = i0; i <= i1; i++) f((j * L.W + i) * 4, aSegmento(L.x0 + (i + 0.5) * L.paso, z, a, b));
  }
}
function pintar(L: Lienzo) {
  for (const t of TRAZOS) {
    const segs: [P2, P2][] = t.p.length === 1 ? [[t.p[0], t.p[0]]] : t.p.slice(1).map((q, i) => [t.p[i], q]);
    for (const [a, b] of segs) cerca(L, a, b, t.r + L.rango, (i, d) => {
      const v = Math.max(0, Math.min(255, Math.round((0.5 + (d - t.r) / (2 * L.rango)) * 255)));
      if (v < L.d[i + t.c]) L.d[i + t.c] = v;
    });
  }
  for (const p of RODADOS) for (let k = 0; k < p.length - 1; k++) cerca(L, p[k], p[k + 1], 2.5, (i, d) => {
    const v = Math.min(255, Math.round(d / 2.5 * 255));
    if (v < L.d[i + 2]) L.d[i + 2] = v;
  });
}
function textura(L: Lienzo) {
  const t = new THREE.DataTexture(L.d, L.W, L.H, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}
// la maqueta, con el detalle de las rodadas de la plaza
export const FINO = { x0: -60, z0: -48, x1: 52, z1: 46, paso: 0.08, rango: 2 };
// Pinta todos los caminos que se pidieron hasta ahora y prende su dibujo en el sombreador. Se llama una vez, con la villa
// armada (iglesia.ts).
export function hornearCaminos() {
  const F = lienzo(FINO.x0, FINO.z0, FINO.x1, FINO.z1, FINO.paso, FINO.rango);
  pintar(F);
  // la gruesa abarca todos los caminos, con lo que alcanza su borde
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const p of [...TRAZOS.map((t) => t.p), ...RODADOS]) for (const [x, z] of p) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  const G = lienzo(Math.floor(x0 - 12), Math.floor(z0 - 12), Math.ceil(x1 + 12), Math.ceil(z1 + 12), 0.5, 4);
  pintar(G);
  const A = lienzo(FINO.x0, FINO.z0, FINO.x1, FINO.z1, FINO.paso, FINO.rango);
  pintarAreas(A);
  U.uCamF.value = textura(F); U.uCamG.value = textura(G); U.uSueF.value = textura(A); U.uSueOn.value = AREAS.length ? 1 : 0;
  U.uCamFB.value.set(F.x0, F.z0, 1 / (F.W * F.paso), 1 / (F.H * F.paso));
  U.uCamGB.value.set(G.x0, G.z0, 1 / (G.W * G.paso), 1 / (G.H * G.paso));
  U.uCamR.value.set(F.rango, G.rango);
  const c = new THREE.Color(TIERRA_CAMINO); U.uSenda.value.set(c.r, c.g, c.b);
  U.uCamOn.value = 1;
  return { fino: [F.W, F.H], grueso: [G.W, G.H], trazos: TRAZOS.length, areas: AREAS.length };
}
