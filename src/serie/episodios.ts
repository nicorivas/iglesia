// Los episodios en código: cada uno es una lista de planos, y cada plano dice, para cada segundo s desde su comienzo,
// qué hora es en la obra, qué hora tiene la gente y dónde está la cámara. Todo es función de s: el cuadro n de un plano
// es siempre el instante n / 30, y se puede pedir cualquiera.
//
// Por ahora la obra es la de la web (sus segundos de animación, src/obra/calendario.ts) y no el catálogo con fechas.
// El formato completo del episodio, sobre el guion por fases, es la etapa 4 de version-final.md.
import * as THREE from 'three';
import { ISO, Toma, acercar, suave } from './camara';
import { E0 } from './e0';
import { LUGARES } from './lugares';

export { FPS, cuadros, conLlamado } from './plano';
export type { Escena, Plano } from './plano';
import { FPS, type Escena, type Plano } from './plano';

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

// La villa, lugar por lugar (lugares.ts): tres segundos en cada uno, con su nombre, un lunes de julio de 1437. Es para
// mirar el escenario de la serie y elegir de dónde sale cada plano de un episodio.
const RECORRIDO: Plano[] = Object.values(LUGARES).map((l) => ({
  nombre: l.nombre, escena: 'maqueta' as const, dur: 3, obra: () => 1437.55, gente: (s: number) => 30 + s, animo: { viento: 0.06 },
  camara: (s: number) => ({ ...l.toma, ancho: l.toma.ancho * (1 - 0.06 * suave(s / 3)), az: l.toma.az + 4 * suave(s / 3) }),
  textos: () => [{ tipo: 'año' as const, txt: '1437', a: 1 }, { tipo: 'linea' as const, txt: l.nombre, a: 1 }],
}));

export const EPISODIOS: Record<string, Plano[]> = {
  // el prólogo, «La iglesia de antes»: el primer video (e0.ts)
  e0: E0,
  villa: RECORRIDO,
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
