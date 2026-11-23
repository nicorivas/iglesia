// Los episodios en código: cada uno es una lista de planos, y cada plano dice, para cada segundo s desde su comienzo,
// qué hora es en la obra, qué hora tiene la gente y dónde está la cámara. Todo es función de s: el cuadro n de un plano
// es siempre el instante n / 30, y se puede pedir cualquiera.
//
// Por ahora la obra es la de la web (sus segundos de animación, src/obra/calendario.ts) y no el catálogo con fechas.
// El formato completo del episodio, sobre el guion por fases, es la etapa 4 de version-final.md.
import * as THREE from 'three';
import { ISO, Toma, acercar, suave } from './camara';

export const FPS = 30;
export type Escena = 'obra' | 'maqueta';   // la obra de la web, o la iglesia de la serie (iglesia.ts); la maqueta es su año 1500

export interface Plano {
  nombre: string;
  escena?: Escena;                // por omisión, la obra
  dur: number;                    // segundos
  obra: (s: number) => number;    // segundo de la obra de la web
  gente: (s: number) => number;   // reloj de la gente
  camara: (s: number) => Toma;
}
export const cuadros = (p: Plano) => Math.round(p.dur * FPS);

// «El sillar de Pero» (version-final.md §10.2), el corazón del episodio 17. Va armándose por partes: hoy, la salida
// de video con la escena de la web. La obra está en 1443, en los cimientos (segundo 18 de la web), y la cámara entra
// desde el panorámico hasta el taller de los canteros (la «logia» de la web; en pantalla, «taller», como en las cuentas de Toledo), donde va a estar el banco de Pero.
const OBRA_1443 = 18;
const TALLER = new THREE.Vector3(-27, 1.0, 20.6);
const PANO: Toma = { mira: new THREE.Vector3(-9, 2, 7), ancho: 70, az: ISO.az, el: ISO.el };
const BANCO: Toma = { mira: TALLER, ancho: 3.5, az: 80, el: 4 };   // a la altura de los ojos, por el lado abierto del taller

// Una toma a la altura de los ojos: la cámara a yOjo metros del suelo, mirando hacia arriba lo que haga falta.
function aOjos(mira: THREE.Vector3, ancho: number, fov: number, az: number, yOjo = 1.65): Toma {
  const d = ancho / (1080 / 1920) / 2 / Math.tan(fov * Math.PI / 360);
  return { mira, ancho, az, el: Math.asin(Math.max(-0.99, Math.min(0.99, (yOjo - mira.y) / d))) * 180 / Math.PI, fov };
}
// Fotos fijas de la iglesia de la serie terminada, para decidir cómo se ve (un cuadro por plano). «hoy» es la iglesia
// de la web terminada, con la misma cámara que el panorámico, para comparar.
const fija = (nombre: string, escena: Escena, toma: Toma): Plano => ({ nombre, escena, dur: 1 / FPS, obra: () => (escena === 'maqueta' ? 1500 : 104), gente: () => 10, camara: () => toma });
const PANO_SO: Toma = { mira: new THREE.Vector3(-1, 7, 2), ancho: 78, az: 135, el: ISO.el };
const PANO_SE: Toma = { mira: new THREE.Vector3(3, 7, 0), ancho: 78, az: ISO.az, el: ISO.el };

export const EPISODIOS: Record<string, Plano[]> = {
  maqueta: [
    fija('panoramico-suroeste', 'maqueta', PANO_SO),
    fija('panoramico-sureste', 'maqueta', PANO_SE),
    fija('plaza', 'maqueta', aOjos(new THREE.Vector3(-16.2, 16.5, -3.5), 23, 72, 174)),
    fija('portada-sur', 'maqueta', aOjos(new THREE.Vector3(-6, 8.5, 11.5), 17, 56, 102)),
    fija('cabecera', 'maqueta', { mira: new THREE.Vector3(16, 10, 0), ancho: 44, az: 12, el: 16, fov: 26 }),
  ],
  // una vuelta entera a la iglesia terminada, en 12 segundos, desde la altura del panorámico
  vuelta: [{ nombre: 'vuelta', escena: 'maqueta', dur: 12, obra: () => 1500, gente: () => 10,
    camara: (s) => ({ ...PANO_SO, mira: new THREE.Vector3(1, 6, 0), ancho: 74, az: 135 + 360 * suave(s / 12), el: 28 }) }],
  hoy: [
    fija('panoramico-suroeste', 'obra', PANO_SO),
    fija('panoramico-sureste', 'obra', PANO_SE),
  ],
  e17: [
    { nombre: 'panoramico', dur: 3, obra: () => OBRA_1443, gente: (s) => 200 + s, camara: () => PANO },
    { nombre: 'acercamiento', dur: 5, obra: () => OBRA_1443, gente: (s) => 203 + s, camara: (s) => acercar(PANO, BANCO, suave(s / 5)) },
  ],
};
