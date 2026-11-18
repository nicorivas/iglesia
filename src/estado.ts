// El estado que cambia mientras corre la animación y que leen varias partes a la vez.
import type * as THREE from 'three';
import type { Detalle, DetActivo } from './cerca/detalle';
import { TOTAL } from './obra/calendario';



const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const E = {
  reduced,
  t: reduced ? TOTAL : 0,          // segundo de la obra (la línea de tiempo)
  a: 0,                            // reloj de la gente: sigue aunque la obra se detenga
  playing: !reduced, speed: 1,
  cutUser: false, cutV: 0,         // vista en corte pedida a mano, y cuánto está aplicada
  labelsOn: true, edgesOn: true,
  shown: -1,                       // qué etapa o paso muestra la ficha
  det: null as DetActivo | null,   // el detalle que se está mirando
  detLinger: null as Detalle | null,   // el que terminó y deja piezas hasta que la obra las alcance
  autoCam: true, camFree: false,
  camBack: null as null | { c: THREE.Vector3; dir: THREE.Vector3; zoom: number; until: number },
  craneA0: 0,                      // desde cuándo cuenta su ciclo la grúa
};
