// Los lugares de la villa: el escenario de toda la serie (Nico, 24-nov: «la serie entera sucede en el pueblo… y así lo
// usemos como escenario constante para distintos capítulos»). Cada lugar dice dónde está y una toma para mirarlo, que un
// episodio puede usar tal cual o como punto de partida (`LUGARES.herreria.toma`). El recorrido por todos, uno tras otro,
// es el «episodio» `villa` (episodios.ts): en el visor, Video y «La villa, lugar por lugar».
import * as THREE from 'three';
import type { Toma } from './camara';
import { RESERVAS } from './oficios';
import { PUERTAS, dondeReserva } from './barrios';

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
const reserva = (id: string) => {
  const r = RESERVAS.find((q) => q.id === id)!;
  return r.lado === 'toda' ? { ...r.frente, nombre: r.nombre } : { ...dondeReserva(r), nombre: r.nombre };
};
const edificio = (id: string, ancho: number, lado = 28, el = 16, du = 0): Lugar => { const r = reserva(id); return { nombre: r.nombre, toma: deFrente(r.x, r.z, r.ang, ancho, lado, el, du) }; };
// una puerta de la cerca, vista desde adentro
const puerta = (k: number, nombre: string, az: number): Lugar => {
  const [x, z] = PUERTAS[k], d = 7, a = az * Math.PI / 180;
  return { nombre, toma: { mira: P(x + Math.cos(a) * d, 4.2, z + Math.sin(a) * d), ancho: 24, az, el: 22 } };
};

export const LUGARES = {
  villa: { nombre: 'La villa', toma: { mira: P(-52, 4, 2), ancho: 210, az: 62, el: 30 } },
  plaza: { nombre: 'La plaza', toma: { mira: P(-31, 2.5, 0), ancho: 34, az: 58, el: 24 } },
  mercado: { nombre: 'El mercado de los lunes', toma: { mira: P(-32, 1.3, 13), ancho: 15, az: 64, el: 22 } },
  fuente: { nombre: 'La fuente', toma: { mira: P(-24.5, 1.2, -12), ancho: 11, az: 116, el: 20 } },
  atrio: { nombre: 'El atrio y el cementerio', toma: { mira: P(-1, 2, -2), ancho: 44, az: 70, el: 32 } },
  herreria: edificio('herreria', 10, 30, 42, -2.4),
  horno: edificio('horno', 13, -30, 38),
  alhondiga: edificio('alhondiga', 18, 20, 38),
  sinagoga: edificio('sinagoga', 17, 22, 36),
  meson: edificio('meson', 22, 24, 38),
  calleReal: { nombre: 'La calle real, a la puerta del norte', toma: { mira: P(-28, 2.2, -82), ancho: 24, az: 96, el: 24 } },
  tiendas: { nombre: 'Las tiendas de la calle real del oeste', toma: { mira: P(-104, 1.8, 0), ancho: 20, az: 18, el: 30, centro: [0.5, 0.56] } },
  calle: { nombre: 'Una calle', toma: { mira: P(-106, 1.8, -72), ancho: 18, az: 64, el: 34 } },
  corrales: { nombre: 'Los corrales de una manzana', toma: { mira: P(-72, 0.5, -56), ancho: 26, az: 50, el: 55 } },
  muralla: { nombre: 'La cerca, por fuera', toma: { mira: P(-148, 4, -36), ancho: 30, az: 214, el: 20, centro: [0.5, 0.56] } },
  caminoReal: { nombre: 'La puerta del sur, desde el camino real', toma: { mira: P(5, 4.5, 102), ancho: 22, az: 66, el: 16, centro: [0.5, 0.56] } },
  puertaNorte: puerta(2, 'La puerta del norte', 70),
  puertaSur: puerta(3, 'La puerta del sur', -100),
  puertaOeste: puerta(1, 'La puerta del oeste', 20),
  puertaEste: puerta(0, 'La puerta de la cantera', 200),
} satisfies Record<string, Lugar>;
