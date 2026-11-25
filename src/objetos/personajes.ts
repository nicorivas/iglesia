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
import { Aspecto, PoseP, crearPersonaje, gesto, largoPaso, posar } from '../gente/personaje';
import { COLOR, CORO, aspecto } from '../gente/personajes';
import type { Objeto, Paso } from './tipos';

type Quien = keyof typeof COLOR;
const NOMBRES: Record<Quien, string> = { pero: 'Pero', lope: 'maestre Lope', guillen: 'Guillén', diego: 'Diego', ines: 'doña Inés', acan: 'Acán',
  gonzalo: 'Gonzalo', cura: 'el cura', samuel: 'don Samuel', farax: 'maestre Farax', sancho: 'Sancho', catalina: 'Catalina' };
const FILA_A: Quien[] = ['pero', 'lope', 'guillen', 'diego', 'ines', 'acan', 'gonzalo', 'cura', 'samuel', 'farax', 'sancho', 'catalina'];
const FILA_B: [Quien, number][] = [['pero', 1440], ['pero', 1455], ['pero', 1475], ['pero', 1495], ['lope', 1440], ['lope', 1458], ['catalina', 1450], ['catalina', 1495]];

// el coro: los vecinos, uno por uno, para ver lo que cambia de uno a otro: hombres con gorro, sombrero de paja o
// caperuza; mujeres con toca (las casadas) o pañuelo, y la saya de otro tono; una moza y una niña sin tocado, con trenza;
// un viejo, una vieja, niños y una niña con la cabeza grande para su alto
const C = CORO, osc = (c: number, f = 0.72) => new THREE.Color(c).multiplyScalar(f).getHex();
const CASTANO = 0x5a3b26, NEGRO = 0x2e2622, RUBIO = 0x9a7040, BLANCO = 0xd8d2c8;
const VECINOS: [string, Aspecto][] = [
  ['un vecino', { altura: 1.68, tunica: C[0], calzas: 0x5a4a3a, pelo: { color: CASTANO, forma: 'corto' }, barba: 'corta', sombrero: 'gorro', colorSombrero: osc(C[0]) }],
  ['una vecina con toca', { altura: 1.57, mujer: true, larga: true, tunica: 0x8a6a8a, saya: osc(0x8a6a8a), sombrero: 'toca', colorSombrero: 0xf1ebdd, delantal: 0xe8e2d2 }],
  ['un viejo', { altura: 1.62, tunica: C[3], calzas: 0x5a4a3a, pelo: { color: BLANCO, forma: 'calvo' }, barba: 'larga', complexion: 0.95 }],
  ['un niño', { altura: 1.18, tunica: C[2], calzas: 0x6a5a40, pelo: { color: RUBIO, forma: 'corto' } }],
  ['una vecina con pañuelo', { altura: 1.58, mujer: true, larga: true, tunica: 0x7a8a6a, saya: 0x5a4a3a, pelo: { color: NEGRO, forma: 'recogido' }, sombrero: 'pañuelo', colorSombrero: 0xc9a66b }],
  ['una moza', { altura: 1.55, mujer: true, larga: true, tunica: 0xb0603e, saya: 0x7a4a3a, pelo: { color: CASTANO, forma: 'trenza' } }],
  ['un labrador', { altura: 1.7, tunica: C[1], calzas: 0x6a5a40, pelo: { color: NEGRO, forma: 'corto' }, sombrero: 'paja', colorSombrero: 0xd8c08a, delantal: 0x8a6440, complexion: 1.1 }],
  ['una niña', { altura: 1.1, mujer: true, larga: true, tunica: 0xa07a8a, pelo: { color: 0x7a5232, forma: 'trenza' } }],
  ['una vieja', { altura: 1.52, mujer: true, larga: true, tunica: 0x5a5048, sombrero: 'toca', colorSombrero: 0xd8cdb8, manto: 0x3e3a36, pelo: { color: BLANCO, forma: 'recogido' } }],
  ['un mozo de melena', { altura: 1.66, tunica: C[5], calzas: 0x4a3a30, pelo: { color: CASTANO, forma: 'largo' }, barba: 'corta' }],
  ['un niño chico', { altura: 0.98, tunica: 0x8a9aa0, calzas: 0x6a5a40, pelo: { color: CASTANO, forma: 'corto' } }],
  ['una moza con pañuelo', { altura: 1.6, mujer: true, larga: true, tunica: 0x6a7aa0, saya: 0x4a4a5a, pelo: { color: RUBIO, forma: 'recogido' }, sombrero: 'pañuelo', colorSombrero: 0xb8705a, delantal: 0xe8e2d2 }],
];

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

// la pose y el gesto de cada uno en el segundo seg, para la pose k
const parpadeo = (s: number) => ((s % 4.3) + 4.3) % 4.3 < 0.13 ? 0.1 : 1;
function animar1(u: Uno, k: number, seg: number) {
  const s = seg + u.fase, base: PoseP = { respira: s * 1.3 }, a = (u.g.userData as { aspecto: Aspecto }).aspecto;
  u.g.rotation.y = k === 1 ? Math.PI / 2 : 0;           // al caminar, de perfil
  let p: PoseP = base, abre = 0, cejas = 0, sonrisa = 0;
  if (k === 0) p = { ...base, peso: 0.6 * Math.sin(s * 0.35), cabeza: [0.05 * Math.sin(s * 0.5), 0.25 * Math.sin(s * 0.27), 0] };
  else if (k === 1) {
    // el mismo paso que en los episodios (vida.ts): el largo sale de la altura y la prisa, la fase de lo andado
    const { largo } = largoPaso(a, u.vel);
    p = { ...base, paso: s * u.vel / largo * Math.PI, largo };
  }
  else if (k === 2) {
    p = { ...base, brazoD: [-0.45 - 0.25 * Math.sin(s * 1.7), 0.15, -1.0 - 0.3 * Math.sin(s * 2.3)], cabeza: [0.06 * Math.sin(s * 1.1), 0.2 * Math.sin(s * 0.6), 0.05 * Math.sin(s * 0.9)] };
    abre = Math.max(0, Math.sin(s * 9) * Math.sin(s * 1.3)); cejas = 0.4 * Math.max(0, Math.sin(s * 0.8)); sonrisa = 0.3 * Math.sin(s * 0.4);
  } else if (k === 3) p = { ...base, brazoD: [-1.45, 0.15, -0.08], manoD: 0, cabeza: [-0.25, 0.35, 0], giro: 0.2 };
  else if (k === 4) { const g = Math.abs(Math.sin(s * 2.4)); p = { ...base, lean: 0.25, brazoD: [-(0.4 + 1.3 * g), 0.05, -0.5], brazoI: [-0.7, 0.1, -0.8], cabeza: [0.3, 0, 0] }; }
  posar(u.g, p);
  gesto(u.g, { abre, cejas, sonrisa, parpado: parpadeo(s) });
}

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
