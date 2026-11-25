// La gente de la maqueta: los personajes de la biblia, cada uno mientras vive y está en la villa, y un coro de vecinos
// que conversan en la plaza, compran en el mercado o pasan. Son los personajes del primer plano (src/gente/personaje.ts)
// a escala real; de lejos se reconocen por el color (version-final.md §5.4). Los años de cada uno salen de la biblia;
// dónde está cada uno es de trabajo. No se mueven: el visor recorre años, no segundos.
import * as THREE from 'three';
import { dynamic } from '../motor/render';
import { rngOf } from '../motor/util';
import { Aspecto, CARAS, Gesto, PoseP, crearPersonaje, gesto, posar } from '../gente/personaje';
import { PUESTOS } from './mercado';
import { CORO, aspecto } from '../gente/personajes';

interface Vecino { id: string; g: THREE.Object3D; desde: number; hasta: number }
const GENTE: Vecino[] = [];
const R = rngOf(1438);

function poner(id: string, a: Aspecto, x: number, z: number, mira: [number, number], desde: number, hasta: number, pose: PoseP = {}, cara?: Gesto) {
  const g = crearPersonaje(a);
  g.position.set(x, 0.05, z); g.rotation.y = Math.atan2(mira[0] - x, mira[1] - z);
  posar(g, { peso: (R() - 0.5) * 1.4, respira: R() * 6, cabeza: [(R() - 0.5) * 0.2, (R() - 0.5) * 0.5, 0], ...pose });
  if (cara) gesto(g, cara);
  dynamic.add(g); GENTE.push({ id, g, desde, hasta });
}
const vecino = (i: number): Aspecto => {
  const mujer = i % 3 === 1, c = CORO[i % CORO.length];
  return mujer ? { altura: 1.55 + R() * 0.06, mujer, tunica: c, larga: true, sombrero: 'toca', colorSombrero: R() < 0.5 ? 0xf1ebdd : 0xd8cdb8, delantal: R() < 0.5 ? 0xe8e2d2 : null }
    : { altura: 1.62 + R() * 0.08, tunica: c, calzas: 0x5a4a3a, pelo: { color: [0x5a3b26, 0x2e2622, 0x8a6a48, 0xb8b2aa][i % 4], forma: 'corto' },
      barba: R() < 0.5 ? 'corta' : null, sombrero: (['gorro', 'paja', null, 'caperuza'] as const)[i % 4], colorSombrero: new THREE.Color(c).multiplyScalar(0.7).getHex() };
};
const charla = (gesto: number): PoseP => gesto > 0.66 ? { brazoD: [-0.4, 0.2, -1.1], manoD: -0.5 } : gesto > 0.33 ? { brazoD: [0.15, -0.1, -1.2], brazoI: [0.15, -0.1, -1.2] } : {};

export function poblar() {
  // ---------- el coro: corrillos en la plaza, en el mercado y por las calles ----------
  const corrillo = (cx: number, cz: number, n: number, r: number, i0: number) => {
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + R(); poner('coro', vecino(i0 + k), cx + Math.cos(a) * r, cz + Math.sin(a) * r, [cx, cz], 1190, 1501, charla(R())); }
  };
  corrillo(-24, -8.4, 3, 0.95, 0);        // junto a la fuente (afuera del pilón, que mide 2,1 m de radio)
  corrillo(-33.5, -6, 2, 0.7, 3);
  corrillo(-21.5, 14.5, 3, 0.9, 5);
  for (const [x, z, mx, mz, i] of [[-34.6, 8.6, -35, 10, 8], [-28.8, 13.3, -27.5, 15.8, 9], [-36.4, 13.9, -36.5, 15.5, 10], [-27.4, 14.2, -27.5, 15.8, 11]] as const)
    poner('coro', vecino(i), x, z, [mx, mz], 1420, 1501, { brazoD: [-0.5, 0.1, -0.6] });          // comprando en el mercado (en el del toldo rojo compra la de vida.ts)
  for (const [x, z, mx, mz, i] of [[-30, -2, -20, 6, 12], [-19, 3.5, -30, -12, 13], [-38, -15, -30, 0, 14], [-10, 20.5, 5, 22, 15]] as const)
    poner('coro', vecino(i), x, z, [mx, mz], 1190, 1501, { paso: R() * 6, zancada: 0.35 });           // de paso
  for (const [x, z] of [[-12.6, 20.6], [-9.6, 20.9]] as const)                                     // niños junto al olmo
    poner('niños', { altura: 1.1, tunica: CORO[(x * 7) & 3], calzas: 0x6a5a40, pelo: { color: 0x6a4a2a, forma: 'corto' } }, x, z, [-11, 18.6], 1190, 1501, { brazoD: [-0.8, 0.2, -0.3] });

  // ---------- los personajes de la biblia, cada uno en sus años ----------
  poner('pero', aspecto('pero', 1460), 12.5, 17.2, [13.6, 16.4], 1440, 1485, { brazoD: [0.1, 0.05, -0.9] });
  poner('lope', aspecto('lope', 1450), 13.6, 16.4, [12.5, 17.2], 1440, 1461.5, { brazoD: [0.35, -0.15, -1.6], brazoI: [0.35, -0.15, -1.6] });   // las manos atrás
  poner('pero-maestro', aspecto('pero', 1490), -19.5, 6.5, [-15, 0], 1485, 1497.3, { brazoD: [-0.3, 0.1, -0.5] });
  poner('guillen', aspecto('guillen', 1478), -5.5, 17.4, [-6, 12], 1474, 1485, { brazoD: [-0.6, 0.3, -0.8], manoD: -0.6, cabeza: [0.1, 0, 0] });
  poner('diego', aspecto('diego', 1450), -32.6, 10.2, [-35, 10], 1438, 1458.5, { brazoI: [-0.5, 0.15, -1.2] });
  poner('ines', aspecto('ines', 1470), -21.6, -6.2, [-15, -6], 1452, 1484.5);
  poner('catalina', aspecto('catalina', 1470), -21.5, -14.3, [-24, -13], 1446, 1501, { brazoD: [-0.3, 0.1, -1.0] });
  poner('cura', aspecto('cura', 1445), -18.4, 1.6, [-25, 3], 1438, 1455.5);
  poner('cura', { ...aspecto('cura', 1490), pelo: { color: 0x3a2a22, forma: 'corto' } }, -18.4, 1.6, [-25, 3], 1455.5, 1501);
  poner('samuel', aspecto('samuel', 1460), -26.2, -3.2, [-24, -6], 1449, 1492.5, { brazoD: [-0.25, 0.1, -0.9] });
  poner('farax', aspecto('farax', 1470), -38.4, -17.6, [-36, -16], 1449, 1501, { brazoD: [0.1, 0.25, -0.2], brazoI: [0.1, 0.25, -0.2] });
  poner('sancho', aspecto('sancho', 1460), -43.8, 20.8, [-38, 16], 1440, 1487.5);
  poner('gonzalo', aspecto('gonzalo', 1450), -30.2, 16.6, [-31.5, 13.5], 1440, 1475);
  poner('acan', aspecto('acan', 1480), 19.6, 17.4, [17, 15], 1478, 1482.5, { brazoD: [-0.2, 0.1, -1.3] });

  // ---------- los que venden en el mercado (mercado.ts), detrás de su puesto; el de las verduras es el hortelano de
  // vida.ts. Al final, para no mover el azar de los de antes ----------
  const VENDE: Record<string, Aspecto> = {
    fruta: { altura: 1.57, mujer: true, larga: true, tunica: 0x9a6a4a, saya: 0x6a4a3a, sombrero: 'pañuelo', colorSombrero: 0xd9a05b, delantal: 0xe8e2d2, pelo: { color: 0x3a2a22, forma: 'recogido' } },
    telas: { altura: 1.69, tunica: 0x3a5a7a, larga: true, pelo: { color: 0x2e2622, forma: 'corto' }, barba: 'corta', sombrero: 'gorro', colorSombrero: 0x2a3a52, manto: 0x6a2a2a, nariz: 'larga' },
    cacharros: { altura: 1.66, tunica: 0x8a6a4a, calzas: 0x5a4a3a, pelo: { color: 0x5a3b26, forma: 'corto' }, barba: 'corta', delantal: 0x7a5a3c, complexion: 1.1, nariz: 'chata' },
    pan: { altura: 1.55, mujer: true, larga: true, tunica: 0xa08a6a, sombrero: 'toca', colorSombrero: 0xf4f0e6, delantal: 0xf1ebdd, complexion: 1.15, nariz: 'boton' },
    quesos: { altura: 1.6, mujer: true, larga: true, tunica: 0x6a7a5a, saya: 0x4a4a3a, sombrero: 'pañuelo', colorSombrero: 0x8a9a7a, delantal: 0xe8e2d2, pelo: { color: 0x5a3b26, forma: 'recogido' } },
  };
  const tabla: PoseP = { lean: 0.1, brazoD: [-0.55, 0.12, -0.5], brazoI: [-0.55, 0.12, -0.5] };
  for (const [x, z, ang, , g] of PUESTOS) {
    if (!VENDE[g]) continue;
    const s = Math.sin(ang), c = Math.cos(ang);
    poner('mercado', VENDE[g], x + s * 0.95, z + c * 0.95, [x - s * 3, z - c * 3], 1420, 1501, tabla, g === 'pan' ? CARAS.sonrie : g === 'telas' ? { cejas: 0.2, sonrisa: 0.2 } : {});
  }
  poner('mercado', { altura: 1.52, mujer: true, larga: true, tunica: 0x7a6a5a, sombrero: 'pañuelo', colorSombrero: 0xb8705a, manto: 0x5a4a3a, pelo: { color: 0xd8d2c8, forma: 'recogido' }, nariz: 'gorda' },
    -31.6, 19.4, [-33, 16], 1420, 1501, { brazoD: [-0.4, 0.1, -1.2], brazoI: [-0.3, 0.1, -1.3] }, CARAS.sonrie);              // la de las gallinas
  poner('mercado', { altura: 1.7, tunica: 0x9a8a6a, calzas: 0x5a4a3a, pelo: { color: 0x4a3426, forma: 'corto' }, sombrero: 'paja', colorSombrero: 0xd8c08a, nariz: 'recta' },
    -36.8, 6.3, [-34, 4], 1420, 1501, { brazoD: [0.35, -0.15, -1.6], brazoI: [0.35, -0.15, -1.6] });                          // el del grano
}
// quién está en el año t; en la conversación se esconden los dos que hablan (salen ahí en primer plano)
export function verGente(t: number, ocultar: string[] = []) {
  for (const v of GENTE) v.g.visible = t >= v.desde && t < v.hasta && !ocultar.includes(v.id);
}
