// El país de lejos: la tierra de más allá de los campos, hasta el horizonte (Nico, 4-dic, con una foto aérea de lomas y
// cielo de fondo: «la composición de las montañas es un poco falsa (serían demasiado altas?), y el borde de esos
// polígonos es falso… la vegetación no parece tan realista»). Antes la sierra eran tres filas de cerros a 2-5 km, cada
// una de un color, paradas sobre un llano sin nada, como bambalinas, con el perfil de tramos rectos de un grado. Ahora es
// una sola malla de alturas, del borde de la tierra de alrededor (villa.ts, a 920 m) hasta 60 km, a la distancia de
// verdad: la campiña ondulada, el piedemonte que sube hacia el noroeste, la sierra de la Cabrera a 10 km (granito, con
// sus canchos), Somosierra detrás, el Guadarrama al oeste a 40 km, el cerro de San Pedro, y al este la cuesta de los
// páramos del otro lado del Jarama. La tierra se curva (a 40 km, cien metros por debajo del horizonte). Lo que hay encima
// (el monte de encinas, las hazas, el granito) lo pinta el sombreador (material.ts, pais), y el aire la aclara con la
// distancia (apariencia.ts, atmosfera).
//
// La malla es polar, con el centro en la villa: un rayo cada cuarto de grado (de cerca, el perfil de una cresta lejana
// no se ve de tramos) y anillos cada vez más separados hacia afuera (cada uno, del 1 al 4 % más lejos que el anterior),
// que es como se ve desde la villa. Va en su propia malla con índices (cada vértice se comparte entre seis triángulos: en el
// constructor de siempre, pesaría seis veces más), colgada de la tierra de alrededor: se ve cuando ella se ve.
//
// Las alturas son de trabajo, sobre las de verdad (desde Torrelaguna, a 745 m: la Cabrera, 1.400-1.560 m; Somosierra,
// 1.800-2.100; Peñalara, 2.428), algo más bajas: con todo su alto, la Cabrera tapaba medio cielo de los planos.
import * as THREE from 'three';
import { Kind, mat } from '../motor/material';

const rad = Math.PI / 180, KM = 1000;
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- el ruido: de valor, en capas ----------
function hash(i: number, j: number, s: number) {
  let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function ruido(x: number, z: number, s: number) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// de 0 a 1, suave (también para las manchas del monte: monte.ts)
export function capas(x: number, z: number, s: number, n: number) {
  let f = 0, a = 0.5, t = 0;
  for (let k = 0; k < n; k++) { f += a * ruido(x, z, s + k); t += a; x = x * 2.03 + 1.7; z = z * 2.03 - 3.1; a *= 0.5; }
  return f / t;
}
// de 0 a 1, en crestas (lo que da los canchos y los espolones)
function crestas(x: number, z: number, s: number, n: number) {
  let f = 0, a = 0.5, t = 0;
  for (let k = 0; k < n; k++) { f += a * (1 - Math.abs(2 * ruido(x, z, s + k) - 1)); t += a; x = x * 2.07 - 0.9; z = z * 2.07 + 2.3; a *= 0.5; }
  return f / t;
}

// ---------- las sierras ----------
// Cada sierra es una línea de cumbres: rumbo (grados desde el norte, hacia el este), distancia (km), alto (m sobre la
// villa) y medio ancho de su falda (km)
type Cumbre = [number, number, number, number];
const SIERRAS: Cumbre[][] = [
  // la sierra de la Cabrera, al noroeste: granito, de los 285° a los 340°, a 9-11 km
  [[282, 11.8, 140, 1.5], [289, 10.9, 330, 1.8], [298, 10.2, 410, 1.9], [306, 9.8, 360, 1.8], [313, 9.5, 490, 2.0], [320, 9.6, 430, 1.9], [327, 9.9, 470, 1.9], [334, 10.5, 300, 1.7], [341, 11.3, 150, 1.5]],
  // Somosierra y la sierra del Rincón, al norte, detrás: a 24-42 km
  [[332, 25, 560, 5], [346, 26, 800, 6], [2, 29, 960, 6.5], [20, 33, 1000, 7], [38, 38, 860, 7], [54, 43, 520, 6]],
  // el Guadarrama, al oeste: la Cuerda Larga y Peñalara, a 36-50 km
  [[246, 42, 620, 6], [258, 38, 980, 7], [272, 37, 1150, 7], [287, 41, 1250, 7], [300, 46, 1420, 7], [312, 50, 1120, 6], [323, 47, 760, 5]],
  // el cerro de San Pedro, solo, al suroeste
  [[241, 14.2, 520, 2.6], [247, 14.0, 470, 2.3]],
];
const aXZ = (rumbo: number, km: number): [number, number] => [Math.sin(rumbo * rad) * km * KM, -Math.cos(rumbo * rad) * km * KM];
const LINEAS = SIERRAS.map((s) => s.map(([r, d, h, w]) => { const [x, z] = aXZ(r, d); return { x, z, h, w: w * KM }; }));
// la caja de cada sierra con su falda (lo de afuera ni se mira: la malla tiene un cuarto de millón de vértices)
const CAJAS = LINEAS.map((L) => { const m = Math.max(...L.map((c) => c.w)) * 1.3; return [Math.min(...L.map((c) => c.x)) - m, Math.min(...L.map((c) => c.z)) - m, Math.max(...L.map((c) => c.x)) + m, Math.max(...L.map((c) => c.z)) + m]; });

// cuánto de una ventana de rumbos (centro c, medio ancho w, en grados) hay en el rumbo a
function enRumbo(a: number, c: number, w: number) { const d = Math.abs(((a - c + 540) % 360) - 180); return sm(0, 1, (w - d) / (w * 0.5)); }

// la altura del país en (x, z), en metros (x al este, z al sur, como la escena)
export function altoPais(x: number, z: number) {
  const r = Math.hypot(x, z), km = r / KM, curva = r * r / (2 * 6.371e6) * 0.87;
  const fuera = sm(1550, 2700, r);
  if (fuera <= 0) return -0.05 - curva;
  const rumbo = (Math.atan2(x, -z) / rad + 360) % 360;
  // lo ondulado de la campiña: lomas de un par de kilómetros y otras chicas encima, más altas más lejos
  // (nada más fino que unos cientos de metros: la malla, que se abre hacia afuera, no lo alcanza a dibujar, y su luz
  // sale rayada a lo largo de los rayos)
  let h = (capas(x / 2100, z / 2100, 1, 3) - 0.42) * 80 * sm(1.6, 6, km) + (capas(x / 950, z / 950, 7, 2) - 0.45) * 18;
  // el piedemonte: sube hacia la sierra, al noroeste
  h += 170 * sm(1.8, 9, km) * enRumbo(rumbo, 315, 80) * (0.7 + 0.6 * capas(x / 2600, z / 2600, 3, 2));
  // los páramos del este, del otro lado del Jarama: la cuesta, a unos 7-10 km, y arriba casi llano, más alto hacia afuera
  const este = enRumbo(rumbo, 100, 75);
  if (este > 0) {
    const rc = 8.2 + 2.6 * (capas(rumbo / 7, 0.5, 11, 3) - 0.5) * 2, barranco = 0.75 + 0.5 * crestas(x / 900, z / 900, 13, 3);
    h += este * sm(rc - 0.6, rc + 0.35, km) * Math.min(230, 105 + 9 * Math.max(0, km - rc)) * barranco;
  }
  // las sierras: cada una, de su línea de cumbres hacia afuera, con su falda; y la cresta en canchos
  for (let s = 0; s < LINEAS.length; s++) {
    const L = LINEAS[s], [cx0, cz0, cx1, cz1] = CAJAS[s];
    if (x < cx0 || x > cx1 || z < cz0 || z > cz1) continue;
    let mejor = Infinity, hh = 0, ww = 1;
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1], ex = b.x - a.x, ez = b.z - a.z, L2 = ex * ex + ez * ez;
      const t = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / L2)), d = Math.hypot(x - a.x - ex * t, z - a.z - ez * t);
      if (d < mejor) { mejor = d; hh = a.h + (b.h - a.h) * t; ww = a.w + (b.w - a.w) * t; }
    }
    // la falda, torcida: no es la misma a lo largo de toda la sierra (espolones y vaguadas)
    const t = mejor / (ww * (0.75 + 0.5 * capas(x / 1700, z / 1700, 21, 2)));
    if (t >= 1) continue;
    // la falda, suave abajo, y arriba la cresta más empinada, en canchos (de unos 500 m: más finos, la malla no los dibuja)
    const f = 0.62 * (1 - t) * (1 - t) * (1 + 2 * t) + 0.38 * Math.pow(1 - t, 4);
    h += hh * f * (0.72 + 0.4 * crestas(x / 1500, z / 1500, 31, 3)) + hh * f * f * 0.32 * (crestas(x / 560, z / 560, 41, 2) - 0.45);
  }
  return fuera * h - 0.05 - curva;
}

// el color del suelo (el del pasto agostado, que el sombreador pinta encima): más verde cerca, como el de la tierra de
// alrededor; más gris arriba en la sierra, donde ya no hay cultivo
const C_CERCA = new THREE.Color(0x9ec46a), C_PASTO = new THREE.Color(0xbaa56f), C_ALTO = new THREE.Color(0xaeab8c);

// ---------- la malla ----------
// El borde de adentro es el cuadrado de la tierra de alrededor (villa.ts, construirTierra: de lado 2·920 m): se apoya en
// él, sin pisarlo. Después, los anillos.
// Los anillos, más juntos donde están las crestas que se recortan contra el cielo (de 6 a 14 km, la Cabrera; si no, el
// perfil sale de escalones: cada rayo toma la cumbre en un anillo o en el siguiente)
const LADO = 920, RAYOS = 1440, HASTA = 62000;
const crece = (r: number) => r < 6000 ? 1.04 : r < 14500 ? 1.012 : r < 30000 ? 1.02 : 1.03;
export function construirPais(): THREE.Mesh {
  const anillos: number[] = [];
  for (let r = LADO * Math.SQRT2 * 1.01; r < HASTA; r *= crece(r)) anillos.push(r);
  const NA = anillos.length + 1, nv = RAYOS * NA;
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3);
  const col = new THREE.Color(), n = new THREE.Vector3();
  for (let i = 0; i < RAYOS; i++) {
    const a = i / RAYOS * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const borde = LADO / Math.max(Math.abs(ca), Math.abs(sa));
    for (let j = 0; j < NA; j++) {
      const r = j === 0 ? borde : anillos[j - 1], x = r * ca, z = r * sa, y = altoPais(x, z), v = (i * NA + j) * 3;
      P[v] = x; P[v + 1] = y; P[v + 2] = z;
      col.copy(C_CERCA).lerp(C_PASTO, sm(1600, 3200, r)).lerp(C_ALTO, sm(220, 480, y));
      C[v] = col.r; C[v + 1] = col.g; C[v + 2] = col.b;
    }
  }
  // la normal de cada vértice, de los de al lado en la malla (la que la luz ve es la de la malla, no la del relieve fino)
  const ta = new THREE.Vector3(), tr = new THREE.Vector3(), q = (i: number, j: number) => ((i + RAYOS) % RAYOS * NA + j) * 3;
  for (let i = 0; i < RAYOS; i++) for (let j = 0; j < NA; j++) {
    const a = q(i + 1, j), b = q(i - 1, j), c = q(i, Math.min(NA - 1, j + 1)), d = q(i, Math.max(0, j - 1)), v = q(i, j);
    ta.set(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]); tr.set(P[c] - P[d], P[c + 1] - P[d + 1], P[c + 2] - P[d + 2]);
    n.crossVectors(tr, ta).normalize(); if (n.y < 0) n.negate();
    N[v] = n.x; N[v + 1] = n.y; N[v + 2] = n.z;
  }
  const idx = new Uint32Array(RAYOS * (NA - 1) * 6);
  let k = 0;
  for (let i = 0; i < RAYOS; i++) {
    const i2 = (i + 1) % RAYOS;
    for (let j = 0; j < NA - 1; j++) {
      const a = i * NA + j, b = i2 * NA + j, c = i2 * NA + j + 1, d = i * NA + j + 1;
      idx[k++] = a; idx[k++] = d; idx[k++] = c; idx[k++] = a; idx[k++] = c; idx[k++] = b;
    }
  }
  // lo que pide el material de la serie: el tipo (Lejos: material.ts, pais), siempre puesto (aT), y el punto de apoyo en
  // el mismo vértice (así crecer no lo mueve)
  const g = new THREE.BufferGeometry(), f = (a: Float32Array, m: number) => new THREE.BufferAttribute(a, m);
  const lleno = (m: number, v: number) => new Float32Array(nv * m).fill(v);
  const T = new Float32Array(nv * 2); for (let i = 0; i < nv; i++) { T[2 * i] = -1e4; T[2 * i + 1] = 1e4; }
  g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('color', f(C, 3));
  g.setAttribute('aKind', f(lleno(1, Kind.Lejos), 1)); g.setAttribute('aT', f(T, 2)); g.setAttribute('aPivot', f(P.slice(), 3));
  g.setAttribute('aCut', f(lleno(1, 0), 1)); g.setAttribute('aMode', f(lleno(1, 0), 1)); g.setAttribute('aLocal', f(lleno(3, 0), 3));
  g.setAttribute('aSize', f(lleno(3, 0), 3)); g.setAttribute('aPieza', f(lleno(1, 0), 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat);
  m.name = 'pais'; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false;
  return m;
}
