// Los personajes de la biblia, uno por uno, y los vecinos del coro: para mirar a una persona sola, con la edad que
// tiene en el año que se elija, en una pose y con una cara. Se arman con src/gente/personaje.ts (el cuerpo, la ropa, la
// cara) y src/gente/personajes.ts (el aspecto de cada uno por año): lo que se cambie ahí se ve aquí, en los episodios y
// en la maqueta.
import * as THREE from 'three';
import { CARAS, crearPersonaje, type Aspecto } from '../gente/personaje';
import { COLOR, aspecto } from '../gente/personajes';
import { POSES, posarEn } from '../gente/poses';
import { VECINOS } from '../gente/vecinos';
import type { Ajuste, Pieza } from './tipos';

type Quien = keyof typeof COLOR;
// quién es, en una línea (la biblia), y los años en que se lo puede mirar: desde que aparece hasta que muere
const QUIENES: Record<Quien, { nombre: string; nota: string; desde: number; hasta: number; def: number }> = {
  pero: { nombre: 'Pero', nota: 'El protagonista: nace en 1426, aprendiz en 1440, maestro desde 1485.', desde: 1430, hasta: 1497, def: 1440 },
  lope: { nombre: 'Maestre Lope', nota: 'El maestro de Toledo que traza la iglesia; nació hacia 1392.', desde: 1430, hasta: 1460, def: 1438 },
  guillen: { nombre: 'Maestre Guillén', nota: 'El maestro nuevo, del norte; llega en 1474.', desde: 1474, hasta: 1500, def: 1476 },
  diego: { nombre: 'Diego Ruiz', nota: 'Vecino rico, primer mayordomo de la fábrica (1438); muere en 1458.', desde: 1436, hasta: 1458, def: 1440 },
  ines: { nombre: 'Doña Inés', nota: 'La viuda de Diego; compra una capilla entre contrafuertes.', desde: 1440, hasta: 1500, def: 1460 },
  acan: { nombre: 'Maestre Açan', nota: 'Carpintero mudéjar: arma el tejado entre 1478 y 1482.', desde: 1460, hasta: 1500, def: 1480 },
  gonzalo: { nombre: 'Gonzalo, el calero', nota: 'Cuece la cal en el horno de las afueras; padre de Catalina.', desde: 1430, hasta: 1480, def: 1440 },
  cura: { nombre: 'Don Fernando, el cura', nota: 'Viejo en 1440; le muestra la grieta a Lope en 1437.', desde: 1430, hasta: 1455, def: 1437 },
  samuel: { nombre: 'Don Samuel', nota: 'Físico de la aljama.', desde: 1450, hasta: 1492, def: 1460 },
  farax: { nombre: 'Maestre Farax', nota: 'Herrero mudéjar de la obra, desde 1449.', desde: 1449, hasta: 1490, def: 1460 },
  sancho: { nombre: 'Sancho, el carretero', nota: 'Trae la piedra de la cantera; sus bueyes tienen nombre.', desde: 1440, hasta: 1495, def: 1460 },
  catalina: { nombre: 'Catalina', nota: 'Hija del calero, nacida en 1432; de niña juega con Pero en el olmo; se casan en 1452.', desde: 1436, hasta: 1497, def: 1437 },
  madre: { nombre: 'La madre de Pero', nota: 'Viuda desde 1432; en el prólogo compra en el mercado y visita la sepultura.', desde: 1430, hasta: 1460, def: 1437 },
};
const ORDEN: Quien[] = ['pero', 'catalina', 'madre', 'lope', 'cura', 'diego', 'ines', 'gonzalo', 'sancho', 'farax', 'samuel', 'acan', 'guillen'];
const nombresCaras = Object.keys(CARAS) as (keyof typeof CARAS)[];

// lo que se puede mover de una persona: la pose y la cara (y el año, para los de la biblia, que los vuelve a armar)
const POSE: Ajuste = { id: 'pose', nombre: 'Pose', tipo: 'lista', opciones: POSES, def: 'de pie' };
const CARA: Ajuste = { id: 'cara', nombre: 'Cara', tipo: 'lista', opciones: ['la de la pose', ...nombresCaras], def: 'la de la pose' };
function animar(g: THREE.Object3D, seg: number, v: Record<string, string | number>) {
  const k = Math.max(0, POSES.indexOf(String(v.pose) as (typeof POSES)[number]));
  const cara = String(v.cara) === 'la de la pose' ? undefined : String(v.cara) as keyof typeof CARAS;
  posarEn(g, k, seg, 1.2, cara);
}

export const PERSONAS: Pieza[] = [
  ...ORDEN.map((q): Pieza => {
    const Q = QUIENES[q];
    return {
      id: q, nombre: Q.nombre, grupo: 'Personajes', archivo: 'src/gente/personajes.ts', nota: Q.nota,
      ajustes: [{ id: 'año', nombre: 'Año', tipo: 'rango', min: Q.desde, max: Q.hasta, paso: 1, def: Q.def, rearma: true }, POSE, CARA],
      armar: (v) => crearPersonaje(aspecto(q, Number(v.año))),
      animar,
    };
  }),
  ...VECINOS.map(([nombre, a]: [string, Aspecto], k): Pieza => ({
    id: 'vecino-' + (k + 1), nombre: nombre[0].toUpperCase() + nombre.slice(1), grupo: 'Vecinos', archivo: 'src/objetos/personajes.ts',
    nota: 'Del coro: los vecinos que llenan la villa, sin nombre.', ajustes: [POSE, CARA],
    armar: () => crearPersonaje(a), animar,
  })),
];
