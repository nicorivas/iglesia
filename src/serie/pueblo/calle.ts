// El suelo de las calles y lo que deja el uso: la tierra gastada por el medio, las rodadas de los carros en las calles
// que llevan a las puertas, la reguera por donde corre el agua en las demás, los cantos sueltos, la hierba seca al pie de
// las paredes (en julio, en Castilla, agostada) y los guardacantones de las esquinas, que las defienden de las ruedas.
// Es lo mismo que tiene la plaza de la maqueta (mercado.ts), para toda la villa. Las calles son de tierra: empedradas,
// en la villa del XV, solo alguna de las principales, y aquí ninguna ⟨de trabajo⟩.
import * as THREE from 'three';
import { Mx, MxE, Pieza, beam } from '../../motor/geometria';
import { V3 } from '../../motor/util';
import { S } from '../../obra/escena';
import { MATA, PIEDRA } from './enseres';
import type { Frente } from './casa';

type P2 = [number, number];
type Azar = () => number;
export const SECA = [0xb9b26a, 0xa9a85e, 0xc4b878, 0x9ea25a];

// Una huella de a a b, de ancho w, a la altura y, en trozos un poco torcidos y de ancho que varía (la plaza la usa para
// los caminos que se gastan y las rodadas; las calles, para su medio)
export function huella(a: P2, b: P2, w: number, color: number, R: Azar, y: number, o: Pieza = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 3), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, ww = w * (0.8 + 0.4 * R());
    const p = new V3(a[0] + (b[0] - a[0]) * u0, y, a[1] + (b[1] - a[1]) * u0), q = new V3(a[0] + (b[0] - a[0]) * u1, y, a[1] + (b[1] - a[1]) * u1);
    const lat = (R() - 0.5) * 0.5;
    p.x += nx * lat; p.z += nz * lat; q.x += nx * lat * 0.5; q.z += nz * lat * 0.5;
    beam(S, p, q, 0.006, ww, { ...o, color, side: new V3(0, 1, 0) });
  }
}

// Una calle de a a b (su eje), de ancho: la huella del medio, las rodadas o la reguera y los cantos. `real`: un camino
// que lleva a una puerta de la cerca (por ahí pasan los carros)
export function calle(a: P2, b: P2, ancho: number, R: Azar, real = false, o: Pieza = {}) {
  const Y = 0.012, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux;
  huella(a, b, ancho * (real ? 0.6 : 0.45), real ? 0xdcc8a0 : 0xd8c39a, R, Y, o);
  const corre = (d: number): [P2, P2] => [[a[0] + nx * d, a[1] + nz * d], [b[0] + nx * d, b[1] + nz * d]];
  if (real) for (const d of [-0.75, 0.75]) huella(...corre(d), 0.18, 0xbfa67a, R, Y + 0.004, o);
  else {                                                       // la reguera: una raya más oscura, un poco corrida del medio
    const d = (R() - 0.5) * 0.6;
    huella(...corre(d), 0.22, 0xc0a77c, R, Y + 0.003, o);
  }
  for (let s = 2 + R() * 4; s < L - 1; s += 3 + R() * 5) {    // los cantos sueltos
    const d = (R() - 0.5) * ancho * 0.8, x = a[0] + ux * s + nx * d, z = a[1] + uz * s + nz * d;
    S.add(PIEDRA, Mx(x, Y, z, 0.05 + R() * 0.09, 0.03 + R() * 0.03, 0.05 + R() * 0.09, R() * 3), { ...o, color: R() < 0.5 ? 0xd3cbbd : 0xc4b9a4, jitter: 0.05 });
  }
}

// la hierba seca al pie de una pared: tres o cuatro matas en (x, z)
export function mata(x: number, z: number, R: Azar, o: Pieza = {}) {
  for (let k = 0; k < 3 + (R() < 0.4 ? 1 : 0); k++)
    S.add(MATA, MxE(x + (R() - 0.5) * 0.3, 0.1, z + (R() - 0.5) * 0.3, (R() - 0.5) * 0.7, R() * 3, (R() - 0.5) * 0.7, 0.06, 0.22 + R() * 0.12, 0.06), { ...o, color: SECA[Math.floor(R() * 4)], jitter: 0.06 });
}
// al pie de la fachada de una casa, donde no hay puerta: unas matas de hierba seca
export function alPie(fr: Frente, R: Azar) {
  const { c, m, vf } = fr, hw = c.w / 2, o: Pieza = { t0: c.t0 + 1, t1: c.t1 };
  for (let u = -hw + 0.3 + R() * 1.5; u < hw - 0.3; u += 1.8 + R() * 3) {
    if (fr.puertas.some((p) => Math.abs(u - p) < (fr.carretera ? 2.4 : 1.1))) continue;
    if (R() < 0.45) continue;
    const p = m.P(u, 0, vf + 0.22);
    mata(p.x, p.z, R, o);
  }
}
// un guardacantón: el poste de piedra de una esquina
export function guardacanton(x: number, z: number, o: Pieza = {}) {
  S.add(new THREE.CylinderGeometry(0.17, 0.24, 0.75, 7), Mx(x, 0.375, z), { ...o, color: 0xcdbb97 });
}
