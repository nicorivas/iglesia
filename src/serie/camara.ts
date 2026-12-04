// La cámara del video (version-final.md §7): una sola, en perspectiva, y siempre función pura del tiempo del plano.
// Una toma dice qué mira, el ancho de cuadro en ese punto, el azimut y la elevación. Si no pide otro campo, sale de la
// lente de la serie, que depende del ancho: casi ortográfica en el panorámico, normal en el detalle.
import * as THREE from 'three';
import { ASPECTO, CENTRO } from './cuadro';

export interface Toma {
  mira: THREE.Vector3;   // el punto al centro del cuadro
  ancho: number;         // metros de ancho de cuadro en ese punto
  az: number;            // grados, desde el este (+x) hacia el sur (+z)
  el: number;            // grados sobre el horizonte
  fov?: number;          // campo vertical en grados, si no es el de la lente
  centro?: [number, number];   // dónde cae `mira` en el cuadro, en fracciones desde arriba a la izquierda; por omisión,
                               // el centro de lo que Instagram deja libre (CENTRO, en cuadro.ts)
}

// ancho de cuadro (m) → campo vertical (°); entre los puntos se interpola sobre el logaritmo del ancho
const LENTE: [number, number][] = [[200, 2], [60, 2.5], [30, 8], [10, 25], [4, 40], [1, 40]];
export function lente(ancho: number) {
  if (ancho >= LENTE[0][0]) return LENTE[0][1];
  for (let i = 0; i < LENTE.length - 1; i++) {
    const [w0, f0] = LENTE[i], [w1, f1] = LENTE[i + 1];
    if (ancho >= w1) return f0 + (f1 - f0) * (Math.log(w0 / ancho) / Math.log(w0 / w1));
  }
  return LENTE[LENTE.length - 1][1];
}

// la vista isométrica de la web: desde el sureste, a 35,26° sobre el horizonte
export const ISO = { az: 45, el: Math.asin(1 / Math.sqrt(3)) * 180 / Math.PI };

const rad = Math.PI / 180;
export function haciaCamara(az: number, el: number) {
  return new THREE.Vector3(Math.cos(el * rad) * Math.cos(az * rad), Math.sin(el * rad), Math.cos(el * rad) * Math.sin(az * rad));
}
// los ejes del cuadro (derecha y arriba) para una dirección de cámara
function ejes(az: number, el: number) {
  const atras = haciaCamara(az, el), der = new THREE.Vector3(0, 1, 0).cross(atras).normalize();
  return { atras, der, arriba: atras.clone().cross(der).normalize() };
}

// lo que cabe de la escena, hacia adelante y atrás del punto mirado, para ajustar near y far a cada cuadro (en los planos
// de toda la villa, que desde el 1-dic mide casi 400 m, más: lo que cabe en el cuadro)
const RADIO = 320;
export function poner(cam: THREE.PerspectiveCamera, k: Toma) {
  const fov = k.fov ?? lente(k.ancho), d = k.ancho / ASPECTO / 2 / Math.tan(fov * rad / 2);
  cam.fov = fov; cam.aspect = ASPECTO;
  const radio = Math.max(RADIO, k.ancho * 1.6);
  // con el horizonte en el cuadro (o cerca), el fondo llega al país de lejos (pais.ts), hasta el Guadarrama: hasta donde
  // el rayo de arriba del cuadro toca el suelo, o 60 km
  const H = d * Math.sin(k.el * rad), arriba = (k.el - fov / 2) * rad;
  cam.near = Math.max(d - radio, d * 0.04, 0.02); cam.far = Math.max(d + radio, arriba > 0.015 ? Math.min(60000, H / Math.sin(arriba) * 1.15) : 60000);
  // la cámara apunta a un punto corrido, para que lo mirado quede en `centro` y no en el medio del cuadro
  const [cx, cy] = k.centro ?? [CENTRO.x, CENTRO.y], e = ejes(k.az, k.el);
  const apunta = k.mira.clone().addScaledVector(e.der, (0.5 - cx) * k.ancho).addScaledVector(e.arriba, (cy - 0.5) * k.ancho / ASPECTO);
  cam.position.copy(apunta).addScaledVector(e.atras, d);
  cam.up.set(0, 1, 0); cam.lookAt(apunta);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// curva suave de 0 a 1, con velocidad y aceleración cero en las puntas
export const suave = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };

// Acercar o alejar en un solo plano (§7.3). El ancho cambia parejo en escala logarítmica, W = W0 · (W1 / W0)^e, y el
// centro se mueve con el ancho para que lo mirado no se escape: C = F + W · (o0 → o1), con F el punto al que se llega y
// o dónde está F en el cuadro, en anchos. El azimut y la elevación giran sobre todo al final, ya cerca.
export function acercar(a: Toma, b: Toma, e: number): Toma {
  const ancho = a.ancho * Math.pow(b.ancho / a.ancho, e), g = suave((e - 0.35) / 0.65);
  const az = a.az + (b.az - a.az) * g, el = a.el + (b.el - a.el) * g;
  const ea = ejes(a.az, a.el), rel = a.mira.clone().sub(b.mira);
  const o0x = rel.dot(ea.der) / a.ancho, o0y = rel.dot(ea.arriba) / a.ancho;
  const ox = o0x * (1 - e), oy = o0y * (1 - e), et = ejes(az, el);
  const mira = b.mira.clone().addScaledVector(et.der, ox * ancho).addScaledVector(et.arriba, oy * ancho);
  return { mira, ancho, az, el };
}

// Una curva que pasa por los puntos (xs, ys) sin pasarse: cúbica por tramos con las pendientes de Fritsch y Butland, que
// no inventa subidas ni bajadas entre dos puntos, y con pendiente cero en las puntas. Sirve para que el año, el ancho o
// el rumbo de la cámara corran parejo por una lista de momentos, sin detenerse en cada uno.
export function curva(xs: number[], ys: number[]) {
  const n = xs.length, d: number[] = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) continue;
    const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
// Un recorrido de cámara por varias tomas, cada una en su segundo: el ancho corre sobre su logaritmo y el resto parejo.
export function recorrido(claves: [number, Toma][]) {
  const s = claves.map((c) => c[0]), k = claves.map((c) => c[1]);
  const lw = curva(s, k.map((t) => Math.log(t.ancho))), az = curva(s, k.map((t) => t.az)), el = curva(s, k.map((t) => t.el));
  const x = curva(s, k.map((t) => t.mira.x)), y = curva(s, k.map((t) => t.mira.y)), z = curva(s, k.map((t) => t.mira.z));
  return (t: number): Toma => ({ mira: new THREE.Vector3(x(t), y(t), z(t)), ancho: Math.exp(lw(t)), az: az(t), el: el(t) });
}
