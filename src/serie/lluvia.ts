// La lluvia: muchas gotas en una sola malla (una sola llamada al dibujar), que se mueven reescribiendo sus vértices en
// cada cuadro. Cada gota es un hilo de dos planos cruzados, inclinado por el viento; al llegar al suelo, salpica: un
// anillo chato que se abre y se apaga. La usan la maqueta en los episodios (vida.ts) y el taller (objetos/grieta.ts).
// Todo es función del segundo: un cuadro sale igual pida quien lo pida.
import * as THREE from 'three';
import { Builder, meshOf } from '../motor/geometria';
import { Kind } from '../motor/material';
import { SIN_TINTA } from '../motor/render';
import { rngOf } from '../motor/util';

// muchas copias de una figura chica, que se ponen una por una en cada cuadro (o se esconden, aplastadas en un punto)
class Enjambre {
  mesh: THREE.Mesh; private pos: Float32Array; private base: Float32Array; private nv: number;
  constructor(n: number, figura: (b: Builder) => void, color: number) {
    const b = new Builder();
    for (let i = 0; i < n; i++) figura(b);
    const g = b.geometry();
    this.mesh = meshOf(g); this.mesh.castShadow = false; this.mesh.frustumCulled = false;
    (this.mesh.geometry.attributes.color as THREE.BufferAttribute)?.array.fill(0);
    const col = new THREE.Color(color), c = this.mesh.geometry.attributes.color as THREE.BufferAttribute | undefined;
    if (c) for (let i = 0; i < c.count; i++) c.setXYZ(i, col.r, col.g, col.b);
    this.pos = (g.attributes.position as THREE.BufferAttribute).array as Float32Array;
    this.base = this.pos.slice(); this.nv = this.pos.length / 3 / n;
  }
  poner(i: number, x: number, y: number, z: number, s = 1, inclina = 0) {
    const o = i * this.nv * 3;
    for (let k = 0; k < this.nv; k++) {
      const j = o + k * 3, by = this.base[j + 1] * s;
      this.pos[j] = x + this.base[j] * s + inclina * by; this.pos[j + 1] = y + by; this.pos[j + 2] = z + this.base[j + 2] * s;
    }
  }
  esconder(i: number) { this.poner(i, 0, -500, 0, 0.0001); }
  listo() { (this.mesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; }
}

// un hilo de agua: dos planos cruzados, de `largo` hacia abajo desde el origen
const hilo = (largo: number, ancho: number) => (b: Builder) => {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  b.quad(V(-ancho, 0, 0), V(ancho, 0, 0), V(ancho, -largo, 0), V(-ancho, -largo, 0), { color: 0xffffff, kind: Kind.Agua });
  b.quad(V(0, 0, -ancho), V(0, 0, ancho), V(0, -largo, ancho), V(0, -largo, -ancho), { color: 0xffffff, kind: Kind.Agua });
};
// un anillo chato de seis lados, de radio 1
const anillo = (b: Builder) => {
  for (let k = 0; k < 6; k++) {
    const a0 = k / 6 * Math.PI * 2, a1 = (k + 1) / 6 * Math.PI * 2;
    const p = (a: number, r: number, y: number) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    b.quad(p(a0, 0.6, 0), p(a1, 0.6, 0), p(a1, 1, 0.12), p(a0, 1, 0.12), { color: 0xffffff, kind: Kind.Agua });
  }
};

// Una lluvia en una caja [x0, x1] × [z0, z1], desde `alto` hasta el suelo (y = suelo), con `n` gotas y `n / 4` salpicaduras.
// `suelo` puede ser una función: el alto del suelo en (x, z). Velocidad en m/s; el viento, en m de corrimiento por m de caída.
export class Lluvia {
  grupo = new THREE.Group();
  private gotas: Enjambre; private salpica: Enjambre; private G: { x: number; z: number; f: number; v: number }[] = []; private S: { x: number; z: number; f: number }[] = [];
  constructor(private o: { n: number; x0: number; x1: number; z0: number; z1: number; alto: number; suelo?: number; vel?: number; viento?: number; largo?: number; ancho?: number; color?: number; semilla?: number }) {
    const R = rngOf(o.semilla ?? 7), largo = o.largo ?? 0.7;
    this.gotas = new Enjambre(o.n, hilo(largo, o.ancho ?? 0.008), o.color ?? 0xcad8e8);
    this.salpica = new Enjambre(Math.round(o.n / 4), anillo, 0xdde6f0);
    for (let i = 0; i < o.n; i++) this.G.push({ x: o.x0 + R() * (o.x1 - o.x0), z: o.z0 + R() * (o.z1 - o.z0), f: R(), v: (o.vel ?? 9) * (0.85 + R() * 0.3) });
    for (let i = 0; i < Math.round(o.n / 4); i++) this.S.push({ x: o.x0 + R() * (o.x1 - o.x0), z: o.z0 + R() * (o.z1 - o.z0), f: R() });
    this.grupo.add(this.gotas.mesh, this.salpica.mesh);
    SIN_TINTA.push(this.gotas.mesh, this.salpica.mesh);           // sin contorno: hilos tan finos parpadeaban con él
  }
  // fuerza: de 0 a 1, cuántas gotas caen
  cuadro(seg: number, fuerza = 1, salpica = true) {
    const o = this.o, suelo = o.suelo ?? 0, caida = o.alto - suelo, viento = o.viento ?? 0.12;
    this.grupo.visible = fuerza > 0.01;
    if (!this.grupo.visible) return;
    this.G.forEach((g, i) => {
      if (i / this.G.length > fuerza) { this.gotas.esconder(i); return; }
      const u = ((seg * g.v / caida + g.f) % 1 + 1) % 1, y = o.alto - u * caida;
      this.gotas.poner(i, g.x + viento * u * caida, y, g.z, 1, -viento);
    });
    this.S.forEach((s, i) => {
      if (!salpica || i / this.S.length > fuerza) { this.salpica.esconder(i); return; }
      const u = ((seg * 1.6 + s.f) % 1 + 1) % 1;                 // cada salpicadura vive un cuarto de su vuelta
      if (u > 0.25) { this.salpica.esconder(i); return; }
      const e = u / 0.25;
      this.salpica.poner(i, s.x, suelo + 0.01, s.z, 0.04 + 0.16 * e);
    });
    this.gotas.listo(); this.salpica.listo();
  }
}
