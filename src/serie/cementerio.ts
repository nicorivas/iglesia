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
export function sepultura(x: number, z: number, ang: number, r: () => number, desde: number, hasta = 1e4, b: Builder = S) {
  const tipo = r(), viejo = r() < 0.55, L = 1.8 + r() * 0.2, W = 0.62 + r() * 0.12, o: Pieza = { t0: desde, t1: hasta };
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u: number, y: number, v: number) => new V3(x + ca * u - sa * v, y, z - sa * u - ca * v);   // u a lo largo (cabecera en -u)
  const lomo = (color: number, alto: number) => b.add(MONTON, tumbado(x, z, ang, alto, L, W / 2), { ...o, color, kind: Kind.Tierra, jitter: 0.04 });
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
