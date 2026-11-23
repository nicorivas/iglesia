// La cámara del video (version-final.md §7): una sola, en perspectiva, y siempre función pura del tiempo del plano.
// Una toma dice qué mira, el ancho de cuadro en ese punto, el azimut y la elevación. Si no pide otro campo, sale de la
// lente de la serie, que depende del ancho: casi ortográfica en el panorámico, normal en el detalle.
import * as THREE from 'three';
import { ASPECTO } from './tinta';

export interface Toma {
  mira: THREE.Vector3;   // el punto al centro del cuadro
  ancho: number;         // metros de ancho de cuadro en ese punto
  az: number;            // grados, desde el este (+x) hacia el sur (+z)
  el: number;            // grados sobre el horizonte
  fov?: number;          // campo vertical en grados, si no es el de la lente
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

// lo que cabe de la escena, hacia adelante y atrás del punto mirado, para ajustar near y far a cada cuadro
const RADIO = 320;
export function poner(cam: THREE.PerspectiveCamera, k: Toma) {
  const fov = k.fov ?? lente(k.ancho), d = k.ancho / ASPECTO / 2 / Math.tan(fov * rad / 2);
  cam.fov = fov; cam.aspect = ASPECTO;
  cam.near = Math.max(d - RADIO, d * 0.04, 0.02); cam.far = d + RADIO;
  cam.position.copy(k.mira).addScaledVector(haciaCamara(k.az, k.el), d);
  cam.up.set(0, 1, 0); cam.lookAt(k.mira);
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
