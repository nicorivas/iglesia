// Los personajes, para mirarlos de cerca y darles forma (Nico, 23-nov: «veamos el detalle de los personajes también en
// taller, y variaciones, para que te pueda dar feedback general, y así los iteramos»). Tres filas: adelante, los de la
// biblia en 1460; al medio, cómo envejecen; atrás, los vecinos (el coro), con sus variaciones. El reloj del taller pasa
// por las poses y los gestos: de pie, caminando, hablando, señalando y trabajando. Se arman con src/gente/personaje.ts y
// src/gente/personajes.ts, lo mismo que la maqueta y la conversación: lo que se cambie ahí se ve aquí y en los episodios.
// Simples y medio rígidos, a propósito (biblia, «Decisiones de Nico»).
import * as THREE from 'three';
import { Builder, box } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3 } from '../motor/util';
import { Aspecto, crearPersonaje } from '../gente/personaje';
import { posarEn } from '../gente/poses';
import { COLOR, aspecto } from '../gente/personajes';
import { BLANCO, VECINOS } from '../gente/vecinos';
import type { Objeto, Paso } from './tipos';

type Quien = keyof typeof COLOR;
const NOMBRES: Record<Quien, string> = { pero: 'Pero', lope: 'maestre Lope', guillen: 'Guillén', diego: 'Diego', ines: 'doña Inés', acan: 'Acán',
  gonzalo: 'Gonzalo', cura: 'el cura', samuel: 'don Samuel', farax: 'maestre Farax', sancho: 'Sancho', catalina: 'Catalina', madre: 'la madre de Pero' };
const FILA_A: Quien[] = ['pero', 'lope', 'guillen', 'diego', 'ines', 'acan', 'gonzalo', 'cura', 'samuel', 'farax', 'sancho', 'catalina', 'madre'];
const FILA_B: [Quien, number][] = [['pero', 1437], ['pero', 1440], ['pero', 1455], ['pero', 1475], ['pero', 1495], ['lope', 1440], ['lope', 1458], ['catalina', 1437], ['catalina', 1450], ['catalina', 1495]];


interface Uno { g: THREE.Object3D; fase: number; vel: number }
const GENTE: Uno[] = [];
const PASO = 1.35;
function fila(aspectos: Aspecto[], z: number) {
  aspectos.forEach((a, k) => {
    const g = crearPersonaje(a); g.position.set((k - (aspectos.length - 1) / 2) * PASO, 0, z);
    // la prisa de cada uno al caminar: los niños, ligeros; los viejos, despacio
    const vel = a.altura < 1.4 ? 1.5 : a.pelo?.color === BLANCO ? 0.85 : a.mujer ? 1.1 : 1.25;
    GENTE.push({ g, fase: k * 1.37 + z, vel });
  });
}
fila(FILA_A.map((q) => aspecto(q, 1460)), 0);
fila(FILA_B.map(([q, año]) => aspecto(q, año)), -3.5);
fila(VECINOS.map(([, a]) => a), -7);

const lista = (xs: string[]) => xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1];
const QUIEN = `Adelante, en 1460, de izquierda a derecha: ${lista(FILA_A.map((q) => NOMBRES[q]))}. Al medio, cómo envejecen: Pero a los 14, 29, 49 y 69 años; maestre Lope a los 48 y 66; Catalina a los 18 y 63. Atrás, los vecinos: ${lista(VECINOS.map(([n]) => n))}.`;
const POSES = ['De pie', 'Caminando', 'Hablando', 'Señalando', 'Trabajando'] as const;
const PASOS: Paso[] = POSES.map((p, k) => ({
  nombre: p, desde: k, hasta: k + 1,
  texto: k === 0 ? `${QUIEN} Respiran, cambian el peso de pie y parpadean.` : {
    Caminando: 'De perfil y en el lugar, como en una cinta: el pie apoyado va hacia atrás parejo y despega con la punta; el otro pasa por el aire con la rodilla doblada y pisa con el talón. La cadera sube y baja y gira con la pierna que avanza; los hombros, al revés; los brazos, contra las piernas. Cada uno a su paso: los niños más rápido, los viejos despacio.',
    Hablando: 'La boca se abre y se cierra, las cejas suben, las manos acompañan.',
    Señalando: 'El brazo derecho estirado y la cabeza hacia lo que se señala.',
    Trabajando: 'Un golpe con el brazo derecho, como con el mazo o la escoda, inclinados hacia adelante.',
  }[p as Exclude<typeof p, 'De pie'>] ?? '',
  fuente: 'la forma de la gente: version-final.md §5; los personajes y sus colores: la biblia y src/gente/personajes.ts',
}));

// la pose y el gesto de cada uno en el segundo seg, para la pose k (gente/poses.ts)
function animar1(u: Uno, k: number, seg: number) { posarEn(u.g, k, seg + u.fase, u.vel); }

export const PERSONAJES: Objeto = {
  id: 'personajes', nombre: 'Los personajes', unidad: 'pose', porUnidad: 1, duracion: POSES.length, velocidad: 0.25, pasos: PASOS,
  centro: new V3(0, 1.2, -3.2), radio: 4.2, vista: { az: 90, el: 18 },
  construir(b: Builder) {
    box(b, -9.5, -0.2, -9, 9.5, 0, 2.2, { color: 0xd9c39a, kind: Kind.Tierra });   // la plaza
  },
  partes: () => GENTE.map((u) => u.g),
  animar(t: number, seg = 0) {
    const k = Math.min(POSES.length - 1, Math.max(0, Math.floor(t)));
    for (const u of GENTE) animar1(u, k, seg);
  },
};
