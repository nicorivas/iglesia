// Una sepultura del cementerio de la iglesia: el montículo de tierra (fresca o ya con hierba), una losa con una cruz en
// relieve, o el montículo con su cabecera: una cruz de palo o una estela discoidal de piedra, con su cruz. Van de este a
// oeste, con la cabecera al oeste. Ficción verosímil (las estelas discoidales son de los cementerios medievales de la
// meseta ⟨por verificar⟩ para esta tierra).
import * as THREE from 'three';
import { BOXN, Builder, Mx, Pieza, beam } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3 } from '../motor/util';
import { S } from '../obra/escena';
import { WOOD2 } from '../obra/paleta';

const MONTON = new THREE.CylinderGeometry(1, 1, 1, 7, 1, false, 0, Math.PI).toNonIndexed();   // medio cilindro: el lomo
const DISCO = new THREE.CylinderGeometry(1, 1, 1, 12).toNonIndexed();
// el medio cilindro tumbado: el lomo hacia arriba (alto), a lo largo de u (largo) y de medio ancho r, girado ang
const tumbado = (x: number, z: number, ang: number, alto: number, largo: number, r: number) => new THREE.Matrix4().makeTranslation(x, 0, z)
  .multiply(new THREE.Matrix4().makeRotationY(ang + Math.PI / 2)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2))
  .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(alto, largo, r));
const TIERRA = 0x9a7a58, TIERRA_NUEVA = 0x7e5f44, HIERBA = 0x8fae5c, PIEDRA = 0xd8c8a6, PIEDRA_V = 0xc4b48e;

// x, z: el centro; ang: el giro (0, de este a oeste); r: un azar propio; desde/hasta: los años
// forma: el tipo (losa < 0,25 ≤ cruz de palo < 0,6 ≤ estela) y si es vieja (con hierba), si se quiere fija
// corte: hasta qué u se dibuja el lomo (0 es el medio; la cabecera, en -u), para mostrarla cortada (objetos/grieta.ts)
export function sepultura(x: number, z: number, ang: number, r: () => number, desde: number, hasta = 1e4, b: Builder = S, forma?: { tipo: number; viejo: boolean }, corte?: number) {
  const tipo0 = r(), viejo0 = r() < 0.55, tipo = forma?.tipo ?? tipo0, viejo = forma?.viejo ?? viejo0, L = 1.8 + r() * 0.2, W = 0.62 + r() * 0.12, o: Pieza = { t0: desde, t1: hasta };
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u: number, y: number, v: number) => new V3(x + ca * u - sa * v, y, z - sa * u - ca * v);   // u a lo largo (cabecera en -u)
  const lomo = (color: number, alto: number) => {
    const fin = Math.min(L / 2, corte ?? L / 2), c = P((fin - L / 2) / 2, 0, 0);
    b.add(MONTON, tumbado(c.x, c.z, ang, alto, fin + L / 2, W / 2), { ...o, color, kind: Kind.Tierra, jitter: 0.04 });
  };
  if (tipo < 0.25) {
    // la losa, con una cruz en relieve
    b.add(BOXN, Mx(x, 0.07, z, L * 0.95, 0.14, W, ang), { ...o, color: PIEDRA_V, kind: Kind.Liso, jitter: 0.04 });
    const c = P(-L * 0.12, 0.15, 0);
    b.add(BOXN, Mx(c.x, c.y, c.z, L * 0.55, 0.03, 0.08, ang), { ...o, color: PIEDRA, kind: Kind.Liso });
    const cc = P(-L * 0.25, 0.15, 0);
    b.add(BOXN, Mx(cc.x, cc.y, cc.z, 0.08, 0.03, W * 0.6, ang), { ...o, color: PIEDRA, kind: Kind.Liso });
    return;
  }
  lomo(viejo ? HIERBA : r() < 0.5 ? TIERRA : TIERRA_NUEVA, viejo ? 0.2 : 0.3);
  const cab = P(-L / 2 - 0.08, 0, 0);
  if (tipo < 0.6) {
    // la cruz de palo
    beam(b, cab, cab.clone().setY(1.0), 0.07, 0.07, { ...o, color: WOOD2, kind: Kind.Madera, jitter: 0.06 });
    const a = P(-L / 2 - 0.08, 0.74, -0.27), c = P(-L / 2 - 0.08, 0.74, 0.27);
    beam(b, a, c, 0.06, 0.06, { ...o, color: WOOD2, kind: Kind.Madera, jitter: 0.06 });
  } else {
    // la estela discoidal: el fuste, el disco y su cruz
    b.add(BOXN, Mx(cab.x, 0.28, cab.z, 0.12, 0.56, 0.2, ang), { ...o, color: PIEDRA, kind: Kind.Liso, jitter: 0.05 });
      b.add(DISCO, new THREE.Matrix4().makeTranslation(cab.x, 0.78, cab.z).multiply(new THREE.Matrix4().makeRotationY(ang)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(0.27, 0.12, 0.27)),
      { ...o, color: PIEDRA, kind: Kind.Liso, jitter: 0.05 });
    const f = P(-L / 2 - 0.08 + 0.07, 0.78, 0);
    b.add(BOXN, Mx(f.x, f.y, f.z, 0.03, 0.34, 0.07, ang), { ...o, color: PIEDRA_V, kind: Kind.Liso });
    b.add(BOXN, Mx(f.x, f.y, f.z, 0.03, 0.07, 0.34, ang), { ...o, color: PIEDRA_V, kind: Kind.Liso });
  }
}
// una fosa abierta, con la tierra sacada al lado y la pala clavada
export function fosa(x: number, z: number, ang: number, desde: number, hasta = 1e4, b: Builder = S) {
  const o: Pieza = { t0: desde, t1: hasta };
  b.add(BOXN, Mx(x, -0.005, z, 1.9, 0.03, 0.75, ang), { ...o, color: 0x4a3a2c });
  const ca = Math.cos(ang), sa = Math.sin(ang), m = new V3(x - sa * 0.95, 0, z - ca * 0.95);
  b.add(MONTON, tumbado(m.x, m.z, ang, 0.42, 1.7, 0.45), { ...o, color: TIERRA_NUEVA, kind: Kind.Tierra });
  beam(b, new V3(m.x + ca * 0.6, 0.1, m.z - sa * 0.6), new V3(m.x + ca * 0.75, 1.15, m.z - sa * 0.6), 0.05, 0.05, { ...o, color: WOOD2, kind: Kind.Madera });
  b.add(BOXN, Mx(m.x + ca * 0.58, 0.18, m.z - sa * 0.6, 0.06, 0.28, 0.2, ang), { ...o, color: 0x6c7076 });
}

// ---------- el cementerio de la iglesia vieja ----------
// Nico, 24-nov: «mejora un poco el cementerio: está demasiado pegado a la iglesia, se ve raro; agrega detalle», y después
// «hay que hacer iguales los cementerios en ambos casos». Un recinto alrededor de la iglesia con su pretil de piedra y
// tres entradas (la de la plaza, la de la calle del sur y la del cementerio del norte), y las sepulturas en filas al sur,
// de este a oeste con la cabecera al oeste, dejando libre el paso a la puerta. Las más viejas, lejos y ya con hierba; las
// nuevas, cada vez más cerca, hasta las de los años 1420 y 1430 junto a la puerta, donde se ven al entrar; y la de 1437,
// cavada en el verano al pie del zócalo, delante del tramo que se raja (la-grieta.md). Algunas, con su cerco de cantos.
// En medio, la cruz del cementerio sobre dos gradas; contra el muro, al este de la puerta, un poyo de piedra. Al norte,
// pocas. La lista de las sepulturas es una sola (tumbasViejas): la arma la maqueta, y los insertos del episodio 0
// (objetos/grieta.ts, objetos/asiento.ts) toman de ahí las que caen en su trozo, así son las mismas.
const CANTO = new THREE.DodecahedronGeometry(1, 0);
export const RECINTO = { x0: -16, x1: 11.5, z0: -7, z1: 14.5 };
export interface Tumba { x: number; z: number; ang: number; t: number; cerco: boolean; semilla: number; forma?: { tipo: number; viejo: boolean } }
// la de 1437: la fosa abierta en el verano, y la sepultura desde que se entierra. Pegada al zócalo, bajo el tramo que
// después se asienta, y a un metro de la jamba de la puerta (Nico, 4-dic: pegada a la puerta «no tiene ningún sentido»;
// antes estaba en x = -5,78, casi en la jamba)
export const FOSA_1437 = { x: -6.9, z: 3.92, abre: 1437.45, entierra: 1437.6 };
// la de 1432, delante del tramo que se raja: la del padre de Pero (la biblia; vida.ts pone ahí a su viuda y a su hijo)
export const TUMBA_1432 = { x: -7.4, z: 4.95 };
// el puntal que se pone después de que el maestro la ve (iglesia.ts): su pie, para no enterrar ahí
const PIE_PUNTAL = [-9.6, 7.6] as const;
let LISTA: Tumba[] | null = null;
export function tumbasViejas(): Tumba[] {
  if (LISTA) return LISTA;
  const R = (() => { let s = 1210; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
  const { x0, x1, z0, z1 } = RECINTO, out: Tumba[] = [];
  const dSeg = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => {
    const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
    return Math.hypot(x - ax - vx * t, z - az - vz * t);
  };
  // dónde no van las filas: los pasos a la puerta y el que cruza el maestro, el pie del puntal, junto a los muros
  const libre = (x: number, z: number) => !(z > 3.6 && z < 7.6 && x < -2.6) && !(x > -5.6 && x < -2.4 && z > 6) &&
    dSeg(x, z, -3, 9, -5.4, 6.4) > 1.3 && dSeg(x, z, 0, z0, 0, -3.3) > 1.6 && Math.hypot(x - PIE_PUNTAL[0], z - PIE_PUNTAL[1]) > 1.6 &&
    z < z1 - 0.8 && x > x0 + 1.2 && x < x1 - 1.2;
  let k = 0;
  const pon = (x: number, z: number, t: number, cerco: boolean, forma?: Tumba['forma']) => out.push({ x, z, ang: (R() - 0.5) * 0.14, t, cerco, semilla: 1210 + ++k, forma });
  // al sur, en filas: de las más viejas (lejos) a las más nuevas (cerca)
  for (let z = 7.8; z <= 13.6; z += 1.3 + R() * 0.15) for (let x = x0 + 1.4 + R() * 0.6; x < x1 - 1.2; x += 2.3 + R() * 0.45) {
    if (!libre(x, z) || R() < 0.18) { R(); R(); continue; }
    const lejos = (z - 7.8) / 5.8, t = 1215 + (1 - lejos) * 160 + R() * 45;
    pon(x + (R() - 0.5) * 0.25, z + (R() - 0.5) * 0.15, t, R() < 0.3);
  }
  // al norte, pocas y viejas
  for (let z = -6.2; z <= -4.6; z += 1.4) for (let x = x0 + 1.6; x < x1 - 1.6; x += 2.6 + R() * 0.8) {
    if (!libre(x, z) || R() < 0.55) continue;
    pon(x, z, 1215 + R() * 120, R() < 0.3);
  }
  // las de los años 1420 y 1430, cada vez más cerca del muro, junto a la puerta; la de 1432, delante del tramo que se
  // raja (es la «más vieja» del corte, objetos/asiento.ts: montículo con hierba y cruz de palo)
  pon(-11.6, 7.2, 1418.5, false); pon(-8.0, 7.15, 1422.3, true);
  pon(-11.6, 5.1, 1426.2, false); pon(-9.6, 5.0, 1429.4, true); pon(TUMBA_1432.x, TUMBA_1432.z, 1432.1, false, { tipo: 0.4, viejo: true });
  // y la de 1437, fresca, con su cruz de palo (antes, la fosa abierta: iglesia.ts)
  out.push({ x: FOSA_1437.x, z: FOSA_1437.z, ang: 0, t: FOSA_1437.entierra, cerco: false, semilla: 1437, forma: { tipo: 0.4, viejo: false } });
  return (LISTA = out);
}
// una sepultura de la lista, en un Builder; dx, dz la corren (los insertos tienen su propio origen) y cuando pasa los
// años a su reloj
export function ponTumba(T: Tumba, hasta: number, b: Builder = S, dx = 0, dz = 0, cuando = (a: number) => a, corte?: number) {
  let s = T.semilla * 7919 % 2147483647 || 1;
  const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const x = T.x + dx, z = T.z + dz, t0 = cuando(T.t);
  sepultura(x, z, T.ang, r, t0, hasta, b, T.forma, corte);
  if (!T.cerco) return;
  for (let k = 0; k < 14; k++) {                                       // el cerco de cantos
    const a = k / 14 * Math.PI * 2, px = x + 1.15 * Math.cos(a), pz = z + 0.48 * Math.sin(a);
    b.add(CANTO, Mx(px, 0.04, pz, 0.09 + r() * 0.04, 0.06, 0.09 + r() * 0.04, r() * 3), { t0, t1: hasta, color: 0xd3cbbd, jitter: 0.06 });
  }
}
export function cementerioViejo(desde: number, hasta: number) {
  const o = (extra: Pieza): Pieza => ({ t0: desde, t1: hasta, ...extra });
  // el pretil: mampostería de 85 cm con su albardilla, y los pilares de las entradas
  const { x0, x1, z0, z1 } = RECINTO, ALTO = 0.85, G = 0.5;
  const tramo = (ax: number, az: number, bx: number, bz: number) => {
    const L = Math.hypot(bx - ax, bz - az); if (L < 0.2) return;
    const ang = Math.atan2(-(bz - az), bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2;
    S.add(BOXN, Mx(mx, ALTO / 2, mz, L, ALTO, G, ang), o({ color: 0xcdbb97, kind: Kind.Silleria, jitter: 0.04 }));
    S.add(BOXN, Mx(mx, ALTO + 0.05, mz, L + 0.04, 0.1, G + 0.12, ang), o({ color: 0xd8c7a2 }));
  };
  const pilar = (x: number, z: number) => {
    S.add(BOXN, Mx(x, 0.7, z, 0.62, 1.4, 0.62), o({ color: 0xcdbb97, kind: Kind.Silleria }));
    S.add(new THREE.SphereGeometry(0.2, 8, 6), Mx(x, 1.55, z), o({ color: 0xd8c7a2 }));
  };
  // al oeste, la entrada de la plaza (z 4 a 7,6); al sur, la de la calle (x -5,3 a -2,7); al norte, la del otro cementerio
  tramo(x0, z0, x0, 4.0); tramo(x0, 7.6, x0, z1); pilar(x0, 4.0); pilar(x0, 7.6);
  tramo(x0, z1, -5.3, z1); tramo(-2.7, z1, x1, z1); pilar(-5.3, z1); pilar(-2.7, z1);
  tramo(x1, z1, x1, z0);
  tramo(x1, z0, 1.3, z0); tramo(-1.3, z0, x0, z0); pilar(1.3, z0); pilar(-1.3, z0);
  for (const T of tumbasViejas()) ponTumba(T, hasta);
  // la cruz del cementerio, sobre dos gradas
  const cx = -9.6, cz = 10.6;
  S.add(BOXN, Mx(cx, 0.11, cz, 1.6, 0.22, 1.6), o({ color: 0xd2c19c, kind: Kind.Silleria }));
  S.add(BOXN, Mx(cx, 0.33, cz, 1.1, 0.22, 1.1), o({ color: 0xd2c19c, kind: Kind.Silleria }));
  beam(S, new V3(cx, 0.44, cz), new V3(cx, 2.9, cz), 0.2, 0.2, o({ color: 0xd8c8a6 }));
  beam(S, new V3(cx - 0.55, 2.35, cz), new V3(cx + 0.55, 2.35, cz), 0.16, 0.18, o({ color: 0xd8c8a6, side: new V3(0, 0, 1) }));
  // el poyo de piedra contra el muro, al este de la puerta
  S.add(BOXN, Mx(1.2, 0.22, 3.62, 6.6, 0.44, 0.55), o({ color: 0xcdbb97, kind: Kind.Silleria }));
}
