// Un marco local en planta, para armar una pieza del pueblo (una casa, un pozo, un puesto) sin pensar en hacia dónde
// mira: el origen en (x, z), u a lo largo, v hacia adelante (con ang = 0, +z; con ang = π/2, +x) e y arriba. Es el mismo
// convenio de las casas y los puestos de antes (Mx con el giro ang): la caja de u0 a u1 es la caja de x0 a x1 girada.
import * as THREE from 'three';
import { BOXN, Builder, Mx, Pieza, beam } from '../../motor/geometria';
import { V3 } from '../../motor/util';
import { S } from '../../obra/escena';

export class Marco {
  readonly f: THREE.Vector3; readonly l: THREE.Vector3;
  constructor(readonly x: number, readonly z: number, readonly ang: number, readonly b: Builder = S) {
    this.f = new V3(Math.sin(ang), 0, Math.cos(ang)); this.l = new V3(Math.cos(ang), 0, -Math.sin(ang));
  }
  P(u: number, y: number, v: number) { return new V3(this.x + this.l.x * u + this.f.x * v, y, this.z + this.l.z * u + this.f.z * v); }
  // una caja, de u0 a u1, de y0 a y1 y de v0 a v1
  caja(u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, o: Pieza) {
    const m = this.P((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2);
    this.b.add(BOXN, Mx(m.x, m.y, m.z, u1 - u0, y1 - y0, v1 - v0, this.ang), o);
  }
  // una pieza suelta (su origen en u, y, v), escalada y girada además `giro` sobre la vertical
  pon(g: THREE.BufferGeometry, u: number, y: number, v: number, sx: number, sy: number, sz: number, o: Pieza, giro = 0) {
    const p = this.P(u, y, v);
    this.b.add(g, Mx(p.x, p.y, p.z, sx, sy, sz, this.ang + giro), o);
  }
  // una pieza suelta con su propia orientación (cuaternión en el marco)
  ponQ(g: THREE.BufferGeometry, u: number, y: number, v: number, q: THREE.Quaternion, s: THREE.Vector3, o: Pieza) {
    const giro = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), this.ang).multiply(q);
    this.b.add(g, new THREE.Matrix4().compose(this.P(u, y, v), giro, s), o);
  }
  // una viga de un punto a otro (en el marco); `ancho` va hacia `lado` (por omisión, hacia adelante: v)
  viga(a: [number, number, number], c: [number, number, number], ancho: number, alto: number, o: Pieza, lado: 'v' | 'u' | 'y' = 'v') {
    const side = lado === 'v' ? this.f : lado === 'u' ? this.l : new V3(0, 1, 0);
    beam(this.b, this.P(...a), this.P(...c), ancho, alto, { ...o, side });
  }
  // otro marco, corrido a (u, v) y girado `giro` dentro de éste
  hijo(u: number, v: number, giro = 0) { const p = this.P(u, 0, v); return new Marco(p.x, p.z, this.ang + giro, this.b); }
}
