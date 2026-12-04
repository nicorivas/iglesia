// Los objetos de detalle: una parte de la obra hecha de verdad, pieza por pieza, para mirarla sola en el taller del
// visor y mostrar cómo se construye. Cada uno tiene su propio reloj (en jornadas de obra, desde que empieza) y sus pasos,
// con lo que se enseña de cada uno y de dónde sale. Se construye en su propio Builder, en el origen, y el taller lo muestra
// sin la iglesia alrededor.
import type * as THREE from 'three';
import type { Builder } from '../motor/geometria';

// un paso de la secuencia (los que no son «detalle» se siguen uno a otro) o un detalle que pasa mientras tanto
// fuente: de dónde sale lo que enseña (o ⟨por verificar⟩), en corto; el detalle está en la investigación
export interface Paso { nombre: string; desde: number; hasta: number; texto: string; fuente?: string; detalle?: boolean }
export interface Objeto {
  id: string;
  nombre: string;
  unidad: string; porUnidad: number;               // cómo se lee su reloj: «día», de 10 horas
  duracion: number; velocidad: number;              // en horas de su reloj, y cuántas pasan por segundo al reproducir
  pasos: Paso[];
  centro: THREE.Vector3; radio: number;             // para encuadrarlo
  corte?: number;                                   // la sección del taller pasa por x = corte (de través)
  vista?: { az: number; el: number };               // desde dónde se mira al abrirlo (grados), si no, desde donde esté la cámara
  // esperas abreviadas: el tramo [desde, hasta] del reloj vale `dias` jornadas de verdad (el contador las suma)
  saltos?: { desde: number; hasta: number; dias: number }[];
  construir(b: Builder): void;
  // lo que se mueve entero (un trozo de muro que se asienta): mallas propias, que el taller cuelga de la del objeto, y
  // `animar`, que las pone en su lugar para la hora t del reloj; seg son segundos de verdad, para lo que se mueve
  // siempre al mismo paso aunque el reloj corra más o menos (la lluvia); lluvia, si quien lo muestra (un plano de un
  // episodio) dice cuánto llueve, de 0 a 1: si no, lo dice el reloj del objeto
  partes?(): THREE.Object3D[];
  animar?(t: number, seg?: number, lluvia?: number): void;
}
