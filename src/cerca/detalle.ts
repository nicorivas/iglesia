// Lo que debe traer un detalle para que la interfaz lo maneje: sus pasos, rótulos, encuadres y momentos en la obra.
import type * as THREE from 'three';



export interface Paso { t0: number; t1: number; n: string; txt: string }
// texto, dónde apunta (se pregunta en cada cuadro, porque las piezas se mueven), desde y hasta qué segundo del detalle
export type Rotulo = [string, () => THREE.Vector3, number, number];
// qué mirar: un punto, el ancho y alto que deben caber, y desde qué dirección (si no, la isométrica)
export interface Encuadre { c: THREE.Vector3; w: number; h: number; dir?: THREE.Vector3 }

export interface Detalle {
  key: string;
  stage: number;               // en qué etapa aparece su botón
  title: string;
  tDet: number;                // en qué segundo de la obra entra
  tEnd: number;                // y en cuál deja la obra al terminar (igual a tDet si la obra se detiene)
  dur: number;                 // cuánto dura, en segundos del detalle
  steps: Paso[];
  labels: Rotulo[];
  group: THREE.Group;          // sus piezas: solo visibles mientras dura
  update(tau: number, a: number): void;
  frame(tau: number): Encuadre;
  near(w: { g: THREE.Object3D; path?: THREE.Vector3[] }): boolean;   // gente de la obra que estorba y se aparta
  crane?: (tau: number) => unknown;            // si mueve la grúa, su postura en cada momento
  linger?: (t: number) => void;                // si deja piezas puestas al volver, hasta lingerTo
  lingerTo?: number;
  hide?: 1 | 2;                // esconde las piezas de la obra que reemplaza: 1 las de la bóveda (corte 200), 2 las del tejado (400 + h)
  notch?: boolean;             // abre el recorte del muro (corte 100 + h)
  seen: boolean;
  src?: string[];              // fuentes de lo que cuentan sus pasos (claves de FUENTES en textos.ts)
}

export interface DetActivo {
  d: Detalle; tau: number; playing: boolean; auto: boolean; wasPlaying: boolean; t0: number;
  cam: { t: THREE.Vector3; p: THREE.Vector3; z: number; auto: boolean };
}

export const stepOf = (steps: Paso[], tau: number) => { for (let i = steps.length - 1; i >= 0; i--) if (tau >= steps[i].t0) return i; return 0; };
