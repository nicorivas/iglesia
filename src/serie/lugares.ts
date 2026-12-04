// Los lugares de la villa: el escenario de toda la serie (Nico, 24-nov: «la serie entera sucede en el pueblo… y así lo
// usemos como escenario constante para distintos capítulos»). Cada lugar dice dónde está y una toma para mirarlo, que un
// episodio puede usar tal cual o como punto de partida (`LUGARES.herreria.toma`). El recorrido por todos, uno tras otro,
// es el «episodio» `villa` (episodios.ts): en el visor, Video y «La villa, lugar por lugar».
//
// Desde el 1-dic la villa está sobre el trazado de Torrelaguna (trazado.ts): las calles y las puertas tienen su nombre de
// verdad, y las tomas de afuera de la maqueta salen de ahí.
import * as THREE from 'three';
import type { Toma } from './camara';
import { PUERTAS, dondeReserva, haciaAdentro } from './barrios';
import { TRAZADO } from './trazado';
import type { PuertaT } from './trazado';

export interface Lugar { nombre: string; toma: Toma }
const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const grados = (r: number) => r * 180 / Math.PI;
// de frente a una fachada que mira hacia ang (su medio en x, z), desde la calle y un poco de lado
// (du: corrido a lo largo de la fachada, hacia +u de la casa)
function deFrente(x: number, z: number, ang: number, ancho: number, lado = 28, el = 16, du = 0, alto = 2.6, sale = 1.6): Toma {
  const fx = Math.sin(ang), fz = Math.cos(ang), lx = Math.cos(ang), lz = -Math.sin(ang);
  // (más abajo que el centro de siempre: arriba van el año y el nombre)
  return { mira: P(x + fx * sale + lx * du, alto, z + fz * sale + lz * du), ancho, az: grados(Math.atan2(fz, fx)) + lado, el, centro: [0.5, 0.56] };
}
const edificio = (id: string, ancho: number, lado = 28, el = 16, du = 0): Lugar => { const r = dondeReserva(id); return { nombre: r.nombre, toma: deFrente(r.x, r.z, r.ang, ancho, lado, el, du) }; };
const puertaDe = (id: string) => PUERTAS.find((p) => p.id === id)!;
// una puerta de la cerca, vista desde adentro, un poco de lado
const puerta = (p: PuertaT, nombre: string, lado = 18): Lugar => {
  const [ix, iz] = haciaAdentro(p), az = grados(Math.atan2(iz, ix)) + lado, d = 7;
  return { nombre, toma: { mira: P(p.x + ix * d, 4.2, p.z + iz * d), ancho: 24, az, el: 22 } };
};
// la misma, desde afuera, desde el camino
const desdeAfuera = (p: PuertaT, nombre: string, lado = 24, d = 6, ancho = 26): Lugar => {
  const [ix, iz] = haciaAdentro(p), az = grados(Math.atan2(-iz, -ix)) + lado;
  return { nombre, toma: { mira: P(p.x - ix * d, 4.5, p.z - iz * d), ancho, az, el: 16, centro: [0.5, 0.56] } };
};
// por una calle, a `d` metros de la puerta donde llega, mirando hacia ella
function porLaCalle(calle: string, puertaId: string, d: number, ancho: number, lado = 0, el = 24): Toma {
  const p = puertaDe(puertaId);
  const pts = TRAZADO.calles.filter((c) => c.nombre === calle).flatMap((c) => c.p);
  // el punto de la calle a d metros de la puerta, y de ahí hacia adentro
  const q = pts.reduce((m, v) => Math.abs(Math.hypot(v[0] - p.x, v[1] - p.z) - d) < Math.abs(Math.hypot(m[0] - p.x, m[1] - p.z) - d) ? v : m, pts[0]);
  const az = grados(Math.atan2(q[1] - p.z, q[0] - p.x)) + lado;
  return { mira: P(q[0], 2.2, q[1]), ancho, az, el };
}
// el medio de la manzana más grande de la villa: sus corrales
const corrales = (() => {
  const M = TRAZADO.manzanas.filter((m) => m.tipo === 'villa').map((m) => {
    let a = 0, cx = 0, cz = 0;
    for (let i = 0; i < m.p.length; i++) { const [x0, z0] = m.p[i], [x1, z1] = m.p[(i + 1) % m.p.length], c = x0 * z1 - x1 * z0; a += c; cx += (x0 + x1) * c; cz += (z0 + z1) * c; }
    return { a: a / 2, x: cx / (3 * a), z: cz / (3 * a) };
  }).sort((p, q) => q.a - p.a)[0];
  return M;
})();
// la cerca por fuera: el medio del lado entre la Montera y la puerta de Uceda, con el arroyo y sus chopos delante
const muralla = (() => {
  const i = puertaDe('Montera').lado + 1, a = TRAZADO.cerca[i], b = TRAZADO.cerca[(i + 1) % TRAZADO.cerca.length];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L;   // hacia afuera
  return { mira: P((a[0] + b[0]) / 2 + nx * 4, 4, (a[1] + b[1]) / 2 + nz * 4), az: grados(Math.atan2(nz, nx)) - 35 };
})();

export const LUGARES = {
  villa: { nombre: 'La villa', toma: { mira: P(-5, 4, -15), ancho: 420, az: 70, el: 32 } },
  plaza: { nombre: 'La plaza', toma: { mira: P(-31, 2.5, 0), ancho: 34, az: 58, el: 24 } },
  mercado: { nombre: 'El mercado de los lunes', toma: { mira: P(-32, 1.3, 13), ancho: 15, az: 64, el: 22 } },
  fuente: { nombre: 'La fuente', toma: { mira: P(-24.5, 1.2, -12), ancho: 11, az: 116, el: 20 } },
  atrio: { nombre: 'El atrio y el cementerio', toma: { mira: P(-1, 2, -2), ancho: 44, az: 70, el: 32 } },
  herreria: edificio('herreria', 14, 30, 46, -2.4),
  horno: edificio('horno', 15, -30, 46),
  alhondiga: edificio('alhondiga', 18, 20, 38),
  sinagoga: edificio('sinagoga', 18, 22, 44),
  meson: edificio('meson', 22, 24, 42),
  calleReal: { nombre: 'La calle de la Estrella, a la puerta de Buitrago', toma: porLaCalle('Calle de la Estrella', 'Buitrago', 55, 26, 8, 32) },
  tiendas: { nombre: 'Las tiendas de la calle del Cardenal Cisneros', toma: { ...porLaCalle('Calle del Cardenal Cisneros', 'Malacuera', 40, 20, 28, 30), centro: [0.5, 0.56] } },
  calle: { nombre: 'Una calleja', toma: porLaCalle('Travesía de la Redondilla', 'Berrueco', 60, 18, 20, 34) },
  corrales: { nombre: 'Los corrales y las huertas de una manzana', toma: { mira: P(corrales.x, 0.5, corrales.z), ancho: 44, az: 50, el: 55 } },
  muralla: { nombre: 'La cerca y el arroyo, por fuera', toma: { mira: muralla.mira, ancho: 44, az: muralla.az, el: 18, centro: [0.5, 0.56] } },
  caminoReal: desdeAfuera(puertaDe('Malacuera'), 'La puerta de Malacuera, desde el camino de Madrid'),
  arrabal: { nombre: 'La Fuente Gorda, en el arrabal', toma: { mira: P(TRAZADO.fuenteGorda[0], 1.4, TRAZADO.fuenteGorda[1]), ancho: 20, az: 70, el: 30 } },
  puertaMalacuera: puerta(puertaDe('Malacuera'), 'La puerta de Malacuera'),
  puertaUceda: puerta(puertaDe('Uceda'), 'La puerta de Uceda'),
  puertaMontera: puerta(puertaDe('Montera'), 'La puerta Montera'),
  puertaBerrueco: puerta(puertaDe('Berrueco'), 'La puerta del Berrueco'),
  puertaBuitrago: puerta(puertaDe('Buitrago'), 'La puerta de Buitrago'),
  puertaSantaFe: puerta(puertaDe('SantaFe'), 'La puerta de Santa Fe'),
} satisfies Record<string, Lugar>;
