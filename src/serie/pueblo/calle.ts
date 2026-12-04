// El suelo de las calles y lo que deja el uso: la tierra pisada por el medio (más oscura: apretada, con la humedad y lo
// que dejan las bestias; así la calle se distingue de la plaza, más clara), las rodadas de los carros en las calles
// que llevan a las puertas, los cantos sueltos, la hierba seca al pie de las paredes (en julio, en Castilla, agostada) y
// los guardacantones de las esquinas, que las defienden de las ruedas. El medio y las rodadas son caminos (caminos.ts):
// líneas que el sombreador pinta con el borde irregular; antes eran tiras de vigas rectas (y la reguera, que no cabe en
// la textura gruesa de los caminos, ya no se dibuja).
// Es lo mismo que tiene la plaza de la maqueta (mercado.ts), para toda la villa. Las calles son de tierra: empedradas,
// en la villa del XV, solo alguna de las principales, y aquí ninguna ⟨de trabajo⟩.
import * as THREE from 'three';
import { Mx, MxE, Pieza } from '../../motor/geometria';
import { Kind } from '../../motor/material';
import { S } from '../../obra/escena';
import { camino, gastarHuella, rodadas } from './caminos';
import { MATA, PIEDRA } from './enseres';
import type { Frente } from './casa';
import type { Marco } from './marco';

type P2 = [number, number];
type Azar = () => number;
export const SECA = [0xb9b26a, 0xa9a85e, 0xc4b878, 0x9ea25a];

// Una calle de a a b (su eje), de ancho: la huella del medio, las rodadas o la reguera y los cantos. `real`: un camino
// que lleva a una puerta de la cerca (por ahí pasan los carros)
export function calle(a: P2, b: P2, ancho: number, R: Azar, real = false, o: Pieza = {}) {
  const Y = 0.012, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux;
  camino([a, b], ancho * (real ? 0.6 : 0.45)); gastarHuella(a, b, R);
  if (real) { rodadas([a, b]); gastarHuella(a, b, R); gastarHuella(a, b, R); }
  else { R(); gastarHuella(a, b, R); }                         // (la reguera de antes: su azar)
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
// un puente de piedra de un ojo, donde un camino cruza el arroyo: el marco en el medio, u a lo largo del camino. Los
// estribos a los lados del agua, el tablero con su pretil y las rampas de tierra a cada punta
export function puente(m: Marco, o: Pieza = {}, largo = 9, ancho = 4.4) {
  const piedra: Pieza = { ...o, color: 0xcdbb97, kind: Kind.Silleria, jitter: 0.04 }, hl = largo / 2, hw = ancho / 2;
  for (const s of [-1, 1]) {
    m.caja(s > 0 ? 1.8 : -hl, s > 0 ? hl : -1.8, -0.2, 0.6, -hw, hw, piedra);                 // los estribos
    m.caja(-hl, hl, 0.85, 1.45, s * hw - (s > 0 ? 0.35 : 0), s * hw + (s > 0 ? 0 : 0.35), piedra);   // el pretil
    m.viga([s * (hl + 2.6), 0.0, 0], [s * hl, 0.72, 0], ancho, 0.26, { ...o, color: 0xd3bd92 }, 'v');   // la rampa
  }
  m.caja(-hl, hl, 0.6, 0.85, -hw, hw, piedra);                                             // el tablero, sobre el ojo
  m.caja(-1.8, 1.8, 0.45, 0.6, -hw, hw, { ...piedra, color: 0xb8a888 });                    // las dovelas del ojo, por debajo
  m.caja(-hl, hl, 0.85, 0.88, -hw + 0.35, hw - 0.35, { ...o, color: 0xd3bd92 });           // la tierra del paso
}
