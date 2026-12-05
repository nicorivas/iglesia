// Una pieza del catálogo: algo de la serie que se mira solo en el visor («Piezas»), sin armar la villa ni la iglesia,
// para iterarlo rápido y comentarlo (Nico, 5-dic: «si estamos trabajando en una persona, que puedas iterar directamente
// a la persona y yo la veo en un previsualizador a solo esa persona, en vez de tener que regenerar toda una escena»).
//
// Hay dos clases:
// - un retrato: se arma sola en el origen, de pie sobre y = 0, y se mira con la cámara en perspectiva, con la luz que
//   se elija y sus ajustes (la edad, la pose, la estación, la semilla…): `armar` y, si se mueve, `animar`;
// - un objeto del taller (src/objetos/): lo que se construye por pasos, con su reloj, en la vista isométrica: `objeto`.
//
// Cada pieza dice en qué archivo se arma (`archivo`): es lo que se toca para cambiarla.
import type * as THREE from 'three';
import type { Objeto } from '../objetos/tipos';

export type Grupo = 'Personajes' | 'Vecinos' | 'Animales' | 'Árboles' | 'Casas' | 'Cómo se construye' | 'Muestrarios';
export const GRUPOS: Grupo[] = ['Personajes', 'Vecinos', 'Animales', 'Árboles', 'Casas', 'Cómo se construye', 'Muestrarios'];

export type Valor = number | string;
export type Valores = Record<string, Valor>;
interface AjusteBase { id: string; nombre: string; rearma?: boolean }   // rearma: al cambiarlo se vuelve a armar (si no, solo se anima)
export type Ajuste =
  | (AjusteBase & { tipo: 'rango'; min: number; max: number; paso: number; def: number; unidad?: string })
  | (AjusteBase & { tipo: 'lista'; opciones: readonly string[]; def: string });

export interface Pieza {
  id: string;                 // su dirección en el visor: #pieza-<id>
  nombre: string;
  grupo: Grupo;
  archivo: string;            // dónde se arma: lo que se toca para cambiarla
  nota?: string;              // una línea: qué es, de dónde sale
  ajustes: Ajuste[];
  luz?: string;               // la luz con que abre (serie/luces.ts, LUCES)
  suelo?: number;             // el color del suelo de alrededor (si no, tierra)
  // un retrato: se arma sola, de pie en el origen
  armar?(v: Valores): THREE.Object3D;
  animar?(o: THREE.Object3D, seg: number, v: Valores): void;
  // un objeto del taller: su reloj y sus pasos
  objeto?: Objeto;
}

export const valoresDe = (p: Pieza): Valores => Object.fromEntries(p.ajustes.map((a) => [a.id, a.def]));
