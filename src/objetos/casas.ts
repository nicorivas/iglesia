// El muestrario del motor de casas (src/serie/pueblo/casas/), para iterarlo (Nico, 1-dic: «un motor procedural,
// generativo, de casas, para que puedas generar variación más fácil»): una fila por tipo, siete casas sueltas de cada
// uno, sorteadas con siete semillas, y adelante una calle de casas pegadas como salen en la villa. Con una persona al
// lado, para medirlas. Lo que se cambie en las recetas o en las piezas se ve aquí y en toda la villa. Se abre con
// ?taller=casas.
import * as THREE from 'three';
import { Builder, box } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3, rngOf } from '../motor/util';
import { crearPersonaje, posar } from '../gente/personaje';
import { RECETAS, REPARTO, entre, sortear, type TipoCasa } from '../serie/pueblo/casas/recetas';
import { planear } from '../serie/pueblo/casas/planear';
import { armarCasa } from '../serie/pueblo/casas/armar';
import type { Objeto, Paso } from './tipos';

const TIPOS: TipoCasa[] = ['pobre', 'labrador', 'artesano', 'mercader', 'principal', 'pajar'];
const FONDO = 18, HUECO = 3;
interface Sitio { tipo: TipoCasa; x: number; z: number; w: number; d: number; semilla: number; libres: [boolean, boolean] }
const SITIOS: Sitio[] = [];
let ancho = 0;
TIPOS.forEach((tipo, r) => {
  const z = -(r + 1) * FONDO, fila: Sitio[] = [];
  let x = 0;
  for (let s = 1; s <= 7; s++) {
    const R = rngOf(1000 * (r + 1) + s), w = entre(RECETAS[tipo].frente, R), d = entre(RECETAS[tipo].fondo, R);
    fila.push({ tipo, x: x + w / 2, z, w, d, semilla: 7000 + 100 * r + s, libres: [true, true] }); x += w + HUECO;
  }
  for (const f of fila) f.x -= (x - HUECO) / 2;
  SITIOS.push(...fila); ancho = Math.max(ancho, x);
});
{                                                                   // la calle: dieciséis casas pegadas, de una calle común
  const R = rngOf(4242), fila: Sitio[] = [];
  let x = 0;
  for (let s = 0; s < 16; s++) {
    const tipo = sortear(REPARTO.comun, R), w = entre(RECETAS[tipo].frente, R), d = entre(RECETAS[tipo].fondo, R);
    fila.push({ tipo, x: x + w / 2, z: 0, w, d, semilla: 9000 + s, libres: [s === 0, s === 15] }); x += w;
  }
  for (const f of fila) f.x -= x / 2;
  SITIOS.push(...fila); ancho = Math.max(ancho, x);
}
const PASOS: Paso[] = [
  ...TIPOS.map((t, k) => ({ nombre: RECETAS[t].nombre, desde: k, hasta: k + 1, texto: `Atrás, la fila ${k + 1}: ${RECETAS[t].texto}`,
    fuente: 'recetas.ts: lo de Torrelaguna (piedra y ladrillo, entramado, bodegas) de su folleto y de la Comunidad de Madrid; lo demás, de oficio ⟨de trabajo⟩' })),
  { nombre: 'Una calle', desde: TIPOS.length, hasta: TIPOS.length + 1, texto: 'Adelante, dieciséis casas pegadas como salen en una calle común de la villa: los tipos, sorteados con el reparto de esa calle.' },
];
const gente = [0x9a7a5a, 0x6c7a8c].map((t) => { const g = crearPersonaje({ altura: 1.65, tunica: t, calzas: 0x5a4a3a, pelo: { color: 0x4a3426, forma: 'corto' } }); posar(g, {}); return g; });

export const CASAS: Objeto = {
  id: 'casas', nombre: 'Las casas', unidad: 'tipo', porUnidad: 1, duracion: PASOS.length, velocidad: 0.4, pasos: PASOS,
  centro: new V3(0, 3, -TIPOS.length * FONDO / 2), radio: Math.max(ancho, TIPOS.length * FONDO) / 2.2, vista: { az: 90, el: 30 },
  construir(b: Builder) {
    box(b, -ancho / 2 - 8, -0.3, -(TIPOS.length + 1) * FONDO, ancho / 2 + 8, 0, 12, { color: 0xd2bd93, kind: Kind.Tierra });
    for (const s of SITIOS) {
      const R = rngOf(s.semilla);
      armarCasa(planear(s.tipo, { x: s.x, z: s.z, ang: 0, w: s.w, d: s.d, t0: -1e4, libres: s.libres }, R), b, false);
    }
  },
  partes: () => {
    const c = SITIOS[SITIOS.length - 16];
    gente[0].position.set(c.x - 1.5, 0, 2.2); gente[1].position.set(0, 0, -FONDO + 2.4);
    return gente as THREE.Object3D[];
  },
};
