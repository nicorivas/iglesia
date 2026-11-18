// Utilería que comparten los detalles: la espuerta con cascote y las piedras sueltas.
import * as THREE from 'three';
import { cached, Mx } from '../motor/geometria';

export const basketGeo = () => cached('basket', (b) => {
  b.add(new THREE.CylinderGeometry(0.27, 0.2, 0.3, 8), Mx(0, 0.15, 0), { color: 0xc9a35a });
  for (const [x, z, c] of [[-0.08, 0.05, 0xc9b08a], [0.09, -0.04, 0xb79f7c], [0, -0.1, 0xd5c3a0]]) b.add(new THREE.DodecahedronGeometry(0.1, 0), Mx(x, 0.3, z, 1, 0.7, 1), { color: c });
});
export const rubGeo = (i: number) => cached(`rub${i}`, (b) => b.add(new THREE.DodecahedronGeometry(0.1 + 0.03 * i, 0), Mx(0, 0, 0, 1, 0.75, 1), { color: [0xc9b08a, 0xb79f7c, 0xd5c3a0][i] }));
