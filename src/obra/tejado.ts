// ---------- el tejado de la obra ----------
// La nave, tramo a tramo, con la armadura de par y nudillo (armadura.ts); la cabecera ochavada, con sus limas; las
// naves laterales, a un agua, por debajo de los ventanales altos; y el hastial de piedra sobre la fachada.
// Va de la cabecera a los pies: primero tacos, soleras, tirantes y estribos, después los pares y los nudillos, las
// tablas y, por último, la teja de cada tramo.
import * as THREE from 'three';
import { beam, placeShape } from '../motor/geometria';
import { Cut, Kind } from '../motor/material';
import { V2, V3 } from '../motor/util';
import { ALERO_Z, CUMBRE_Y, TiemposArmadura, armaduraTramo, roofP, tejaY } from './armadura';
import { ew } from './calendario';
import { S } from './escena';
import { AC, APV } from './muros';
import { STONE, TILE, TILE_D, WOOD } from './paleta';

export const RC = 17.5, RA = 9.02;    // alturas de corte para la vista interior
// el tramo que reemplaza el detalle del tejado: el tercero desde la cabecera, de x = 3 a x = -3
export const TRAMO_DET = { j: 2, xa: -3, xb: 3 };
export const tramoX = (j: number) => ({ xb: 15 - 6 * j, xa: 15 - 6 * (j + 1) });
// las horas de la obra para el tramo j
export const tiemposTramo = (j: number): TiemposArmadura => {
  const { xa, xb } = tramoX(j), xc = (xa + xb) / 2;
  return {
    taco: (x) => 56.2 + 2.0 * ew(x), solera: (s) => 56.5 + 2.0 * ew(xc) + (s < 0 ? 0.15 : 0),
    tirante: (x) => 56.9 + 2.2 * ew(x), estribo: (s) => 57.2 + 2.2 * ew(xc) + (s < 0 ? 0.15 : 0),
    hilera: () => 57.5 + 4.2 * ew(xb), par: (x, s) => 57.6 + 4.2 * ew(x) + (s < 0 ? 0.1 : 0), nudillo: (x) => 58.1 + 4.2 * ew(x),
    tabla: (f, s) => 59.2 + 4.2 * ew(xc) + 1.3 * f + (s < 0 ? 0.1 : 0),
    teja: (f) => 61 + 1.25 * j + f * 1.2, alero: () => 60.8 + 1.25 * j, cumbrera: () => 62.4 + 1.25 * j,
  };
};
export const APEX = new V3(15, CUMBRE_Y, 0);
export const dirK = (k: number) => new V3().subVectors(APV[k], AC).normalize();
export function construirTejado() {
// ---------- la nave ----------
for (let j = 0; j < 5; j++) {
  const { xa, xb } = tramoX(j), det = j === TRAMO_DET.j;
  armaduraTramo(S, xa, xb, tiemposTramo(j), { cut: det ? Cut.tejado(RC) : RC, seed: 500 + j, tejas: 'dibujo' });
}
// ---------- la cabecera: limas desde cada esquina del ochavo hasta la cumbrera, y entre ellas, pares ----------
const eave = (k: number, r = ALERO_Z) => AC.clone().addScaledVector(dirK(k), r).setY(tejaY(r));
for (let k = 0; k <= 4; k++) beam(S, eave(k, ALERO_Z - 0.3).add(new V3(0, -0.3, 0)), APEX.clone().add(new V3(0, -0.3, 0)), 0.2, 0.26, { color: WOOD, kind: Kind.Madera, t0: 57 + k * 0.15, cut: RC });
for (let k = 0; k < 4; k++) {
  for (let i = 1; i < 6; i++) {                                    // pares entre las limas, hasta la cumbrera
    const e = eave(k, ALERO_Z - 0.3).lerp(eave(k + 1, ALERO_Z - 0.3), i / 6).add(new V3(0, -0.3, 0));
    beam(S, e, APEX.clone().add(new V3(0, -0.45, 0)), 0.11, 0.2, { color: WOOD, kind: Kind.Madera, t0: 57.4 + k * 0.15 + i * 0.05, cut: RC });
  }
  const e0 = eave(k), e1 = eave(k + 1);
  for (let r = 0; r < 9; r++) {
    const f0 = r / 9, f1 = (r + 1) / 9, up = new V3(0, 0.07, 0);
    S.quad(e0.clone().lerp(APEX, f0).add(up), e1.clone().lerp(APEX, f0).add(up), e1.clone().lerp(APEX, f1).add(up), e0.clone().lerp(APEX, f1).add(up),
      { color: TILE, kind: Kind.Teja, jitter: 0.03, t0: 60 + r * 0.15 + k * 0.08, cut: RC });
  }
  beam(S, eave(k, ALERO_Z + 0.04).add(new V3(0, -0.07, 0)), eave(k + 1, ALERO_Z + 0.04).add(new V3(0, -0.07, 0)), 0.16, 0.2, { color: TILE_D, t0: 59.8, cut: RC });
  if (k > 0) beam(S, eave(k).add(new V3(0, 0.15, 0)), APEX.clone().add(new V3(0, 0.15, 0)), 0.36, 0.28, { color: TILE_D, t0: 61.6 + k * 0.1, cut: RC });
}
// ---------- naves laterales: a un agua, por debajo de los ventanales altos ----------
for (const s of [1, -1]) {
  const lo = (x: number) => new V3(x, 8.95, 10.65 * s), hi = (x: number) => new V3(x, 10.7, 5.25 * s);
  for (let x = 15; x >= -15; x -= 0.5) beam(S, lo(x).add(new V3(0, -0.1, 0)), hi(x).add(new V3(0, -0.1, 0)), 0.12, 0.2, { color: WOOD, kind: Kind.Madera, t0: 57.2 + ew(x) * 4, cut: RA });
  beam(S, new V3(-15.6, 8.86, 10.72 * s), new V3(15.6, 8.86, 10.72 * s), 0.16, 0.24, { color: TILE_D, t0: 62.9, cut: RA });
  for (let j = 0; j < 5; j++) {
    const xb = j === 0 ? 15.6 : 15 - 6 * j, xa = j === 4 ? -15.6 : 15 - 6 * (j + 1);
    for (let r = 0; r < 4; r++) {
      const a = lo(0).lerp(hi(0), r / 4), b = lo(0).lerp(hi(0), (r + 1) / 4);
      S.quad(new V3(xa, a.y, a.z), new V3(xb, a.y, a.z), new V3(xb, b.y, b.z), new V3(xa, b.y, b.z),
        { color: TILE, kind: Kind.Teja, jitter: 0.03, t0: 63.2 + j * 1.0 + r * 0.2, cut: RA, pivot: new V3((xa + xb) / 2, a.y, a.z) });
    }
  }
}
// ---------- hastial de piedra sobre la fachada, hasta la cumbrera ----------
placeShape(S, new THREE.Shape([V2(-5.3, 0), V2(5.3, 0), V2(0, CUMBRE_Y - 18 + 0.1)]), new V3(-15, 18, 0), new V3(0, 0, 1), 1.4, { color: STONE, kind: Kind.Silleria, t0: 62.6, cut: RC });
}
export { roofP };
