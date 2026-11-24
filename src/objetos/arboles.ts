// Los árboles, para iterarlos (Nico, 23-nov: «mejora los árboles; genera varios en el taller para que los podamos iterar
// más rápido»): las especies de la serie en fila, cada una hecha y joven, a escala real y con una persona al lado para
// medirlas, en las cuatro estaciones (el reloj del taller). Se arman con src/serie/arboles.ts, lo mismo que usa la
// maqueta: lo que se cambie ahí se ve aquí y en los episodios.
import * as THREE from 'three';
import { Builder, box } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3 } from '../motor/util';
import { crearPersonaje, posar } from '../gente/personaje';
import { ESPECIES, ESTACIONES, FORMAS, armarCopa, armarModelo, armarTronco, plan } from '../serie/arboles';
import { MODELOS } from '../serie/modelos';
import { Vivo, arbolVivo, soplar } from '../serie/viento';
import type { Objeto, Paso } from './tipos';

// la fila: cada especie con su ancho de copa, la hecha atrás y la joven adelante
const SITIOS: { x: number; especie: (typeof ESPECIES)[number]; alto: number; semilla: number; z: number }[] = [];
const BLENDER: { nombre: string; x: number; z: number }[] = [];
{
  let x = 0;
  for (const [i, e] of ESPECIES.entries()) {
    const F = FORMAS[e], w = 2 * F.copa[1] * F.alto;
    SITIOS.push({ x: x + w / 2, especie: e, alto: F.alto, semilla: 100 + i, z: 0 });
    SITIOS.push({ x: x + w / 2 + w * 0.15, especie: e, alto: F.alto * 0.55, semilla: 200 + i, z: 9 + F.copa[1] * F.alto * 0.6 });
    x += w + 3;
  }
  // la prueba de Blender (23-nov): tres olmos hechos allá, a la izquierda de todo, para compararlos con el de aquí
  for (const [nombre, dx, dz] of [['olmo-1', 0, 0], ['olmo-2', 15, -2], ['olmo-joven', 8, 12]] as const) BLENDER.push({ nombre, x: -12 - 20 + dx, z: dz });
  const mitad = x / 2; for (const s of SITIOS) s.x -= mitad; for (const s of BLENDER) s.x -= mitad;
}
const ANCHO = [...SITIOS, ...BLENDER].reduce((m, s) => Math.max(m, Math.abs(s.x)), 0) * 2 + 16;
const PASOS: Paso[] = ESTACIONES.map((e, k) => ({
  nombre: e[0].toUpperCase() + e.slice(1), desde: k, hasta: k + 1,
  texto: {
    verano: 'A la izquierda, tres olmos hechos en Blender (la prueba). Después, los de aquí: olmo, encina, chopo, almendro, olivo, pino piñonero y sauce; cada uno hecho, atrás, y joven, adelante. Las personas miden 1,65 m. Sopla viento en rachas: va y viene de brisa a fuerte en un minuto; el tronco se dobla más arriba, las ramas cabecean y las hojas tiemblan.',
    otoño: 'Los de hoja caduca amarillean: el olmo, el chopo, el almendro y el sauce. La encina, el olivo y el pino siguen verdes.',
    invierno: 'Sin hojas, se ve cómo se abre cada uno: el olmo en vaso, el chopo derecho, el almendro torcido.',
    primavera: 'El almendro florece antes de echar la hoja; los otros, de un verde más claro.',
  }[e],
  fuente: 'las alturas de los árboles hechos (olmo, 15 m; encina, 9; chopo, 21; almendro, 5,5; olivo, 5; pino, 14; sauce, 9): de manual, para que la escala sea real',
}));
const gente = [-1, 1].map((s) => { const g = crearPersonaje({ altura: 1.65, tunica: s < 0 ? 0x9a7a5a : 0x6c7a8c, calzas: 0x5a4a3a, pelo: { color: 0x4a3426, forma: 'corto' }, sombrero: 'paja', colorSombrero: 0xd8c08a }); posar(g, {}); return g; });

export const ARBOLES: Objeto = {
  id: 'arboles', nombre: 'Los árboles', unidad: 'estación', porUnidad: 1, duracion: 4, velocidad: 0.3, pasos: PASOS,
  centro: new V3(0, 6, 6), radio: ANCHO / 2.7, vista: { az: 90, el: 8 },
  construir(b: Builder) {
    box(b, -ANCHO / 2, -0.3, -12, ANCHO / 2, 0, 24, { color: 0x9cc062, kind: Kind.Pasto });
  },
  // cada árbol es su malla, para que el viento la doble (viento.ts); se arman los de una estación cuando hace falta
  partes: () => {
    const o = BLENDER[0], a = SITIOS.find((s) => s.especie === 'olmo')!;
    gente[0].position.set(o.x + 1.6, 0, o.z + 3); gente[1].position.set(a.x + 1.6, 0, a.z + 2.5);
    return [...gente, bosque] as THREE.Object3D[];
  },
  animar(t: number, seg = 0) {
    const k = Math.min(3, Math.max(0, Math.floor(t)));
    if (k !== enEstacion) {
      if (!ARMADOS[k]) ARMADOS[k] = armarEstacion(ESTACIONES[k]);
      bosque.clear(); for (const v of ARMADOS[k]) bosque.add(v.mesh);
      enEstacion = k;
    }
    const fuerza = 0.55 + 0.45 * Math.sin(seg * 0.105 + 1.2);   // de brisa a fuerte, en un minuto
    for (const v of ARMADOS[k]) soplar(v, seg, fuerza);
  },
};
const bosque = new THREE.Group(), ARMADOS: Vivo[][] = [];
let enEstacion = -1;
function armarEstacion(e: (typeof ESTACIONES)[number]): Vivo[] {
  const out: Vivo[] = [];
  for (const s of SITIOS) {
    const P = plan(s.especie, s.alto, s.semilla), F = FORMAS[s.especie];
    out.push(arbolVivo((b) => { armarTronco(b, P, 0, 0); armarCopa(b, P, new V3(0, 0, 0), e); }, s.x, 0, s.z, s.alto, F.forma === 'huso' ? 1.3 : s.especie === 'encina' || s.especie === 'olivo' ? 0.6 : 1));
  }
  for (const s of BLENDER) out.push(arbolVivo((b) => armarModelo(b, s.nombre, 'olmo', 0, 0, e), s.x, 0, s.z, MODELOS[s.nombre].alto, 1));
  return out;
}
