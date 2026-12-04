import * as THREE from 'three';

// ---------- constructor de geometría ----------
// Las opciones de cada pieza de la malla. Con el tipo, una opción mal escrita no compila.
export interface Pieza {
  color?: number; jitter?: number; _c?: THREE.Color;   // color, cuánto varía de pieza a pieza, o un color ya decidido
  kind?: number; mode?: number; cut?: number;           // tipo de superficie, cómo aparece y código de corte (ver material.ts)
  t0?: number; t1?: number;                             // segundo en que aparece y en que se retira
  pivot?: THREE.Vector3;                                // desde dónde crece
  side?: THREE.Vector3; geom?: THREE.BufferGeometry;    // solo para beam: hacia dónde mira su ancho, y otra pieza en vez de caja
  bone?: number;                                        // solo para la gente: a qué hueso del esqueleto va pegada
  bulto?: Bulto;                                        // solo para las copas de los árboles (Kind.Copa): ver Bulto
}
// La copa entera como un volumen (centro y semiejes, en el mundo): la normal de cada vértice de un racimo se mezcla, en la
// medida k, con la de ese elipsoide, para que la luz caiga en la copa como en una sola masa con bultos (material.ts, Copa)
export interface Bulto { c: THREE.Vector3; r: THREE.Vector3; k: number }
// la normal de n mezclada con la del bulto en p (n queda cambiada)
export function alBulto(n: THREE.Vector3, p: THREE.Vector3, B: Bulto) {
  const e = new THREE.Vector3((p.x - B.c.x) / (B.r.x * B.r.x), (p.y - B.c.y) / (B.r.y * B.r.y), (p.z - B.c.z) / (B.r.z * B.r.z));
  if (e.lengthSq() < 1e-12) return n;
  return n.multiplyScalar(1 - B.k).add(e.normalize().multiplyScalar(B.k)).normalize();
}
import { Kind, depthMat, mat } from './material';
import { V2, V3, rnd } from './util';
import { ROPE } from '../obra/paleta';

export const BOXN = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), ZERO3 = new V3();
export function col(hex, jitter) {
  const c = new THREE.Color(hex);
  if (jitter) c.offsetHSL((rnd() - 0.5) * jitter * 0.15, 0, (rnd() - 0.5) * jitter);
  return c;
}
export class Builder {
  P: number[]; N: number[]; C: number[]; K: number[]; T: number[]; V: number[]; X: number[]; M: number[]; L: number[]; Z: number[]; B: number[] = [];
  // el número de cada pieza (cambia cuando cambia el punto de apoyo o el año): la serie lo usa para ordenar en
  // profundidad, de forma fija, dos caras de piezas distintas que caen en el mismo plano (ver material.ts, uSesgo)
  Q: number[] = []; private pieza = 0; private ultima = '';
  // Los elementos (solo la serie): partes con nombre de lo que se construye —la cabecera, la torre, una casa—, cada una
  // con su propia malla, para mirarla sola. Lo que se agrega va al elemento abierto; sin abrir ninguno, todo queda en una
  // sola malla, como en la web. Cambiar de elemento solo cambia los arreglos donde se escribe.
  private partes = new Map<string, Arreglos>(); private abierto = ''; private nombres = new Map<string, string>();
  constructor() { this.P = []; this.N = []; this.C = []; this.K = []; this.T = []; this.V = []; this.X = []; this.M = []; this.L = []; this.Z = []; }
  private arreglos(): Arreglos { const { P, N, C, K, T, V, X, M, L, Z, B, Q } = this; return { P, N, C, K, T, V, X, M, L, Z, B, Q }; }
  private cargar(a: Arreglos) { Object.assign(this, a); }
  // abre el elemento id (lo crea si no existe) y devuelve el que estaba abierto, para volver a él; '' es el resto
  elemento(id = '', nombre?: string): string {
    if (nombre) this.nombres.set(id, nombre);
    const antes = this.abierto;
    if (id === antes) return antes;
    this.partes.set(antes, this.arreglos());
    this.cargar(this.partes.get(id) ?? { P: [], N: [], C: [], K: [], T: [], V: [], X: [], M: [], L: [], Z: [], B: [], Q: [] });
    this.abierto = id;
    return antes;
  }
  push(p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color, o: Pieza, pv: THREE.Vector3, lc = ZERO3, sz = ZERO3) {
    this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.C.push(c.r, c.g, c.b);
    this.K.push(o.kind ?? 0); this.T.push(o.t0 ?? -1e4, o.t1 ?? 1e4); this.V.push(pv.x, pv.y, pv.z); this.X.push(o.cut ?? 0);
    this.M.push(o.mode ?? 0); this.L.push(lc.x, lc.y, lc.z); this.Z.push(sz.x, sz.y, sz.z); this.B.push(o.bone ?? -1);
    const k = pv.x + ',' + pv.y + ',' + pv.z + ',' + (o.t0 ?? 0);
    if (k !== this.ultima) { this.ultima = k; this.pieza++; }
    this.Q.push(this.pieza);
  }
  add(geom: THREE.BufferGeometry, m: THREE.Matrix4, o: Pieza = {}) {
    const g = geom.index ? geom.toNonIndexed() : geom;
    const pa = g.attributes.position, na = g.attributes.normal;
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const pts = []; const bb = new THREE.Box3();
    for (let i = 0; i < pa.count; i++) { const v = new V3().fromBufferAttribute(pa, i).applyMatrix4(m); pts.push(v); bb.expandByPoint(v); }
    const pv = o.pivot || new V3((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2);
    const c = o._c || col(o.color ?? 0xffffff, o.jitter);
    const n = new V3(), sill = o.kind === Kind.Sillar || o.kind === Kind.Dovela, sz = sill ? new V3().setFromMatrixScale(m) : ZERO3, lc = new V3();
    for (let i = 0; i < pa.count; i++) {
      n.fromBufferAttribute(na, i).applyMatrix3(nm).normalize();
      if (o.bulto) alBulto(n, pts[i], o.bulto);
      if (sill) lc.fromBufferAttribute(pa, i);
      this.push(pts[i], n, c, o, pv, sill ? lc : ZERO3, sz);
    }
  }
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, o: Pieza = {}) {
    const n = new V3().subVectors(b, a).cross(new V3().subVectors(c, a)).normalize();
    const pv = o.pivot || a.clone().add(b).add(c).divideScalar(3);
    const cc = o._c || col(o.color ?? 0xffffff, o.jitter);
    this.push(a, n, cc, o, pv); this.push(b, n, cc, o, pv); this.push(c, n, cc, o, pv);
  }
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, o: Pieza = {}) {
    const cc = o._c || col(o.color ?? 0xffffff, o.jitter);
    const pv = o.pivot || a.clone().add(b).add(c).add(d).multiplyScalar(0.25);
    this.tri(a, b, c, { ...o, _c: cc, pivot: pv }); this.tri(a, c, d, { ...o, _c: cc, pivot: pv });
  }
  geometry() {
    const g = new THREE.BufferGeometry(); const f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3)); g.setAttribute('color', f(this.C, 3));
    g.setAttribute('aKind', f(this.K, 1)); g.setAttribute('aT', f(this.T, 2)); g.setAttribute('aPivot', f(this.V, 3)); g.setAttribute('aCut', f(this.X, 1));
    g.setAttribute('aMode', f(this.M, 1)); g.setAttribute('aLocal', f(this.L, 3)); g.setAttribute('aSize', f(this.Z, 3)); g.setAttribute('aPieza', f(this.Q, 1));
    if (this.B.some((v) => v >= 0)) {           // gente: cada vértice entero a un solo hueso
      const n = this.B.length, si = new Float32Array(n * 4), sw = new Float32Array(n * 4);
      this.B.forEach((v, i) => { si[i * 4] = Math.max(0, v); sw[i * 4] = 1; });
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    }
    g.computeBoundingSphere(); return g;
  }
  mesh(shadow = true) {
    const m = new THREE.Mesh(this.geometry(), mat);
    m.customDepthMaterial = depthMat; m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false;
    return m;
  }
  // Con elementos, un grupo con una malla por elemento: cada una lleva en userData su id, su nombre, entre qué tiempos
  // aparecen sus piezas (desde la primera hasta la última) y su caja. Sin elementos, la malla única de siempre.
  malla(shadow = true): THREE.Object3D {
    if (!this.partes.size) return this.mesh(shadow);
    this.partes.set(this.abierto, this.arreglos());
    const g = new THREE.Group();
    for (const [id, a] of this.partes) {
      if (!a.P.length) continue;
      this.cargar(a);
      const m = this.mesh(shadow);
      let desde = Infinity, hasta = -Infinity;
      for (let i = 0; i < a.T.length; i += 2) if (a.T[i] > -1e3) { desde = Math.min(desde, a.T[i]); hasta = Math.max(hasta, a.T[i]); }
      m.geometry.computeBoundingBox();
      m.name = id || 'resto';
      m.userData = { elemento: id, nombre: this.nombres.get(id) ?? id, desde: isFinite(desde) ? desde : null, hasta: isFinite(hasta) ? hasta : null, caja: m.geometry.boundingBox!.clone() };
      g.add(m);
    }
    this.cargar(this.partes.get(this.abierto)!);
    return g;
  }
}
type Arreglos = { P: number[]; N: number[]; C: number[]; K: number[]; T: number[]; V: number[]; X: number[]; M: number[]; L: number[]; Z: number[]; B: number[]; Q: number[] };

// ---------- ayudas ----------
export const Mx = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) =>
  new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(sx, sy, sz));
export const MxE = (x, y, z, rx, ry, rz, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz));
export function box(b: Builder, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o?: Pieza) { b.add(BOXN, Mx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0), o); }
// Viga de a a c. w es el ancho hacia o.side (si se da) y h el alto perpendicular.
export function beam(b: Builder, a: THREE.Vector3, c: THREE.Vector3, w: number, h: number, o: Pieza = {}) {      // con o.geom se usa otra pieza en vez de una caja (p. ej. RIBG)
  const d = new V3().subVectors(c, a); const L = d.length(); d.normalize();
  let side;
  if (o.side) side = o.side.clone().addScaledVector(d, -o.side.dot(d)).normalize();
  else { const up = Math.abs(d.y) > 0.95 ? new V3(1, 0, 0) : new V3(0, 1, 0); side = new V3().crossVectors(d, up).normalize(); }
  const up2 = new V3().crossVectors(side, d).normalize();
  const m = new THREE.Matrix4().makeBasis(d, up2, side); m.scale(new V3(L, h, w)); m.setPosition(a.clone().add(c).multiplyScalar(0.5));
  b.add(o.geom || BOXN, m, { ...o, pivot: o.pivot || a.clone() });
}
// perfil de nervio: ancho arriba, donde recibe la plementería, y biselado hasta una arista abajo
export const RIBG = (() => {
  const sh = new THREE.Shape([V2(-0.5, 0.5), V2(-0.5, 0.05), V2(-0.24, -0.3), V2(-0.08, -0.5), V2(0.08, -0.5), V2(0.24, -0.3), V2(0.5, 0.05), V2(0.5, 0.5)]);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false });
  g.rotateY(Math.PI / 2); g.translate(-0.5, 0, 0);
  return g;
})();
// Arco apuntado equilátero normalizado: P(±1)=0 en los arranques, P(0)=1 en la clave.
export const P = (s) => { s = Math.min(1, Math.abs(s)); return Math.sqrt(Math.max(0, 4 - (s + 1) * (s + 1))) / Math.sqrt(3); };
export const archPts = (w, n = 12) => { const a = []; for (let i = 0; i <= n; i++) { const s = -1 + 2 * i / n; a.push(new THREE.Vector2(s * w / 2, P(s) * 0.866 * w)); } return a; };
// Coloca una figura plana (x a lo largo de d, y hacia arriba) extruida con su grosor centrado.
export function placeShape(b: Builder, shape: THREE.Shape, origin: THREE.Vector3, d: THREE.Vector3, depth: number, o?: Pieza) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 });
  const up = new V3(0, 1, 0), n = new V3().crossVectors(d, up);
  const m = new THREE.Matrix4().makeBasis(d, up, n);
  m.setPosition(origin.clone().addScaledVector(n, -depth / 2));
  b.add(g, m, o);
}
// ---------- mallas sueltas para lo que se mueve ----------
export function dyn(b) { const m = new THREE.Mesh(b.geometry(), mat); m.customDepthMaterial = depthMat; m.castShadow = true; m.receiveShadow = true; return m; }
export const geoCache = new Map();
export function cached(key, fn) { if (!geoCache.has(key)) { const b = new Builder(); fn(b); geoCache.set(key, b.geometry()); } return geoCache.get(key); }
export function meshOf(g) { const m = new THREE.Mesh(g, mat); m.customDepthMaterial = depthMat; m.castShadow = true; return m; }

// trozo de soga o hilo entre dos puntos
export const SEGG = cached('seg', (b) => b.add(BOXN, Mx(0, 0.5, 0, 1, 1, 1), { color: ROPE }));
export const SEGI = cached('segi', (b) => b.add(BOXN, Mx(0, 0.5, 0, 1, 1, 1), { color: 0x4a4650 }));
export const _up = new V3(0, 1, 0), _sd = new V3();
export function segMesh(dark, w = 0.06) { const m = meshOf(dark ? SEGI : SEGG); m.userData.w = w; return m; }
export function segTo(m, A, B) {
  _sd.subVectors(B, A); const L = _sd.length();
  m.visible = L > 1e-3; if (!m.visible) return;
  m.position.copy(A); m.quaternion.setFromUnitVectors(_up, _sd.divideScalar(L)); m.scale.set(m.userData.w, L, m.userData.w);
}
