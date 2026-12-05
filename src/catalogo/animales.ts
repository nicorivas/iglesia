// Los animales de la villa, solos (src/serie/animales.ts): la oveja, que camina o pasta; la mula de carga; la cigüeña,
// de pie en el nido crotorando o en vuelo, y su pollo; el vencejo. Lo que se cambie allá se ve aquí y en los episodios.
import * as THREE from 'three';
import { meshOf } from '../motor/geometria';
import { CIGÜEÑA, MULA, OVEJA, VENCEJO } from '../serie/animales';
import type { Pieza } from './tipos';

const suave = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
// dos alas colgadas de un cuerpo: la derecha y la izquierda (espejada)
function conAlas(cuerpo: THREE.BufferGeometry, ala: THREE.BufferGeometry) {
  const g = new THREE.Group(), d = meshOf(ala), i = meshOf(ala); i.scale.x = -1;
  g.add(meshOf(cuerpo), d, i); g.userData.alas = [d, i]; return g;
}
const batir = (o: THREE.Object3D, a: number) => { const [d, i] = o.userData.alas as THREE.Mesh[]; d.rotation.z = a; i.rotation.z = -a; };

export const ANIMALES_P: Pieza[] = [
  {
    id: 'oveja', nombre: 'Oveja', grupo: 'Animales', archivo: 'src/serie/animales.ts', nota: 'Del rebaño del pastor (el plano del campo): 1,2 m de largo, 70 cm a la cruz.', suelo: 0x9cc062,
    ajustes: [{ id: 'hace', nombre: 'Hace', tipo: 'lista', opciones: ['camina', 'pasta', 'quieta'], def: 'camina' }],
    armar: () => { const g = new THREE.Group(), m = meshOf(OVEJA()); g.add(m); g.userData.m = m; return g; },
    // lo mismo que en el rebaño (vida.ts, pastorear): baja a pastar y sube la cabeza de a poco; al andar, apenas se mece
    animar(o, seg, v) {
      const m = o.userData.m as THREE.Mesh, ramonea = v.hace === 'pasta' ? suave((Math.sin(seg * 0.8) + 0.2) / 0.35) : 0, anda = v.hace === 'camina' ? 1 : 0;
      m.position.set(0, -0.04 * ramonea, 0); m.rotation.set(0.25 * ramonea, 0, 0.025 * Math.sin(seg * 3.5) * anda * (1 - ramonea));
    },
  },
  {
    id: 'mula', nombre: 'Mula de carga', grupo: 'Animales', archivo: 'src/serie/animales.ts', nota: 'De las recuas que traen la piedra y el grano: 2 m de largo, 1,4 a la cruz, con albarda y serones.',
    ajustes: [{ id: 'pelo', nombre: 'Pelo', tipo: 'lista', opciones: ['castaño', 'pardo', 'tordo'], def: 'castaño', rearma: true }],
    armar: (v) => meshOf(MULA(({ castaño: 0x6e5a48, pardo: 0x5e4a3a, tordo: 0x857a70 } as Record<string, number>)[String(v.pelo)] ?? 0x6e5a48)),
  },
  {
    id: 'ciguena', nombre: 'Cigüeña', grupo: 'Animales', archivo: 'src/serie/animales.ts', nota: 'La del nido de la espadaña: de pie, algo más de un metro; en vuelo, dos metros de punta a punta.',
    ajustes: [{ id: 'hace', nombre: 'Hace', tipo: 'lista', opciones: ['de pie', 'crotora', 'vuela', 'se posa'], def: 'crotora', rearma: true }],
    armar(v) {
      if (v.hace === 'vuela' || v.hace === 'se posa') { const g = conAlas(CIGÜEÑA.vuelo(), CIGÜEÑA.ala()); g.position.y = 1.2; return g; }
      const g = new THREE.Group(), cab = meshOf(CIGÜEÑA.cabeza()); cab.position.set(0, 0.8, 0.27);
      g.add(meshOf(CIGÜEÑA.dePie()), cab); g.userData.cab = cab; return g;
    },
    animar(o, seg, v) {
      if (v.hace === 'vuela') { batir(o, 0.12 + 0.3 * Math.max(0, Math.sin(seg * 0.7)) * Math.sin(seg * 4.5)); return; }
      if (v.hace === 'se posa') { batir(o, 0.5 + 0.5 * Math.sin(seg * 9)); o.position.y = 1.2 + 0.08 * Math.sin(seg * 9); return; }
      const cab = o.userData.cab as THREE.Mesh | undefined; if (!cab) return;
      const c = v.hace === 'crotora' ? Math.max(0, Math.sin(seg * 0.9)) ** 3 : 0;
      cab.rotation.x = -1.2 * c + 0.15 * c * Math.sin(seg * 30);
    },
  },
  {
    id: 'pollo-ciguena', nombre: 'Pollo de cigüeña', grupo: 'Animales', archivo: 'src/serie/animales.ts', nota: 'En julio, casi del tamaño de los padres.',
    ajustes: [], armar: () => meshOf(CIGÜEÑA.pollo()),
  },
  {
    id: 'vencejo', nombre: 'Vencejo', grupo: 'Animales', archivo: 'src/serie/animales.ts', nota: 'Los que giran sobre la plaza: 18 cm, alas de 42.',
    ajustes: [], armar: () => { const g = conAlas(VENCEJO.cuerpo(), VENCEJO.ala()); g.position.y = 0.6; return g; },
    animar(o, seg) { batir(o, 0.6 * Math.sin(seg * 26) * (Math.sin(seg * 0.9) > 0 ? 1 : 0.15)); },
  },
];
