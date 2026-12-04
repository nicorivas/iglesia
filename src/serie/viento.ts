// El viento en los árboles (Nico, 23-nov: «es importante que se muevan los árboles, agrega realidad»). Cada árbol vivo
// es su propia malla, y en cada cuadro se le mueven los vértices: el tronco se dobla más cuanto más alto (la base
// queda quieta); las ramas cabecean con su propio ritmo, más las de afuera; las hojas tiemblan rápido y poco. El viento
// viene en rachas que cruzan el lugar de oeste a este: un árbol las recibe un poco después que el de su izquierda. Todo
// es función del segundo, así un cuadro sale igual pida quien lo pida (el video).
//
// Lo usan el taller («Los árboles») y la maqueta en los episodios (vida.ts). Cuánto se mueve, a escala: con viento
// fuerte, la punta de un olmo de 15 m va y viene unos 30 cm y en una racha se recuesta hasta algo más de un metro; las
// hojas tiemblan unos 5 a 10 cm. Antes era la mitad más y bastante más rápido (hasta 2,6 m/s la punta; ahora 1,1), «para
// que se lea en un teléfono»; Nico, 3-dic: «el viento debería ser un poco más tenue y lento en los árboles».
import * as THREE from 'three';
import { Builder, meshOf } from '../motor/geometria';
import { Kind } from '../motor/material';

export interface Vivo {
  mesh: THREE.Mesh; base: Float32Array; pos: Float32Array;
  alto: number; flex: number; fase: number; x0: number;
  h: Float32Array; r: Float32Array; ph: Float32Array; hoja: Uint8Array;   // por vértice: altura relativa, lejos del eje, fase y si es hoja
}
// arma un árbol en su propia malla (el pie en el origen) y lo pone en (x, y, z)
export function arbolVivo(armar: (b: Builder) => void, x: number, y: number, z: number, alto: number, flex = 1): Vivo {
  const b = new Builder(); armar(b);
  const g = b.geometry(), mesh = meshOf(g);
  mesh.position.set(x, y, z); mesh.frustumCulled = false;
  const pos = (g.attributes.position as THREE.BufferAttribute).array as Float32Array, n = pos.length / 3;
  const kind = g.attributes.aKind as THREE.BufferAttribute | undefined;
  const h = new Float32Array(n), r = new Float32Array(n), ph = new Float32Array(n), hoja = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const px = pos[3 * i], py = pos[3 * i + 1], pz = pos[3 * i + 2];
    h[i] = Math.pow(Math.max(0, py) / alto, 1.8);
    r[i] = Math.hypot(px, pz) / alto;
    // la fase sale de la posición: los vértices que coinciden (de caras vecinas) se mueven juntos y la copa no se rasga
    const s = Math.sin(px * 12.9898 + py * 78.233 + pz * 37.719) * 43758.5453;
    ph[i] = (s - Math.floor(s)) * Math.PI * 2;
    hoja[i] = kind && Math.round(kind.getX(i)) === Kind.Madera ? 0 : 1;
  }
  return { mesh, base: pos.slice(), pos, alto, flex, fase: (x * 0.37 + z * 0.23) % (Math.PI * 2), x0: x, h, r, ph, hoja };
}

// la racha que llega a x en el segundo t: entre 0,15 y 1
export const racha = (t: number) => Math.min(1, Math.max(0.12, 0.55 + 0.25 * Math.sin(t * 0.31) + 0.17 * Math.sin(t * 0.73 + 1) + 0.1 * Math.sin(t * 1.9 + 2) + 0.12 * Math.max(0, Math.sin(t * 0.13)) ** 6));
const DIR = new THREE.Vector2(1, 0.3).normalize();        // de oeste a este, algo hacia el sur

// mueve el árbol en el segundo seg; fuerza: de 0 (calma) a 1 (viento fuerte). El árbol se recuesta con el viento y
// va y viene alrededor de eso; las ramas de afuera cabecean; las hojas tiemblan. Un poco más que lo real, para que en
// un teléfono se vea (Nico, 23-nov: «no veo el efecto del viento»).
export function soplar(v: Vivo, seg: number, fuerza: number) {
  const t = seg - v.x0 / 7;                                // la racha cruza a unos 7 m/s
  const w = fuerza * racha(t * 0.7);                       // (las rachas, un tercio más lentas)
  const om = 2 * Math.PI * 0.3 / Math.sqrt(v.alto / 10);   // los árboles altos van más lento
  const recuesta = w * v.alto * 0.035 * v.flex;
  const vaiven = w * Math.sin(t * om + v.fase) * v.alto * 0.027 * v.flex;
  const { base, pos, h, r, ph, hoja } = v, n = h.length, A = v.alto;
  for (let i = 0; i < n; i++) {
    const cabecea = w * v.flex * r[i] * A * 0.08 * Math.sin(t * 1.5 + ph[i] * 0.35);
    const tiembla = hoja[i] ? w * (0.05 + 0.06 * r[i]) * Math.sin(t * 4.0 + ph[i]) : 0;
    const d = (recuesta + vaiven) * h[i] + cabecea * h[i];
    pos[3 * i] = base[3 * i] + DIR.x * d + tiembla * 0.7;
    pos[3 * i + 1] = base[3 * i + 1] - 0.5 * d * d / Math.max(4, A * (0.3 + base[3 * i + 1] / A)) + tiembla * 0.4;
    pos[3 * i + 2] = base[3 * i + 2] + DIR.y * d + tiembla * 0.7;
  }
  (v.mesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
}
// de vuelta a como se armó
export function calmar(v: Vivo) {
  v.pos.set(v.base);
  (v.mesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
}
