// Los modelos hechos en Blender (scripts/blender/, armados con `npm run modelos` en src/modelos/): se leen como JSON y se
// meten en un Builder cara por cara, con su normal plana y el color que les toca, así tienen todo lo de las demás piezas
// (el año en que aparecen, el contorno, la sombra, el corte). La copa trae por cara un tono y una luz (tl), pero desde el
// 3-dic se pinta de un solo verde de la paleta de la especie y la estación, con normales suaves (arboles.ts, armarModelo).
import * as THREE from 'three';
import { alBulto, type Builder, type Bulto, type Pieza } from '../motor/geometria';
import { V3 } from '../motor/util';

interface Malla { v: number[]; f: number[]; tl?: number[] }
export interface Modelo { alto: number; semilla: number; cruz: [number, number, number]; tronco: Malla; copa: Malla }
// todos los de src/modelos/, por su nombre (olmo-1, encina-joven…): el nombre empieza por la especie
const CRUDOS = import.meta.glob('../modelos/*.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const MODELOS: Record<string, Modelo> = Object.fromEntries(
  Object.entries(CRUDOS).map(([ruta, texto]) => [ruta.replace(/^.*\//, '').replace(/\.json$/, ''), JSON.parse(texto)]));

// una malla del modelo, con la matriz m, cada cara con color(cara). suave (las copas): cada vértice con su normal, el
// promedio de las de sus caras, mezclada con la del bulto de toda la malla (geometria.ts, Bulto; material.ts, Copa)
export function meterMalla(b: Builder, malla: Malla, m: THREE.Matrix4, color: (cara: number) => THREE.Color, o: Pieza, pivote: THREE.Vector3, suave = false) {
  const P: THREE.Vector3[] = [], nf = malla.f.length / 3;
  for (let i = 0; i < malla.v.length / 3; i++) P.push(new V3(malla.v[3 * i], malla.v[3 * i + 1], malla.v[3 * i + 2]).applyMatrix4(m));
  const e1 = new V3(), e2 = new V3(), n = new V3(), nn = new V3();
  let NV: THREE.Vector3[] = [], bulto: Bulto | null = null;
  if (suave) {
    NV = P.map(() => new V3());
    for (let c = 0; c < nf; c++) {
      const [i, j, k] = [malla.f[3 * c], malla.f[3 * c + 1], malla.f[3 * c + 2]];
      n.crossVectors(e1.subVectors(P[j], P[i]), e2.subVectors(P[k], P[i]));   // (sin normalizar: pesa por el área)
      NV[i].add(n); NV[j].add(n); NV[k].add(n);
    }
    for (const v of NV) v.normalize();
    const caja = new THREE.Box3().setFromPoints(P);
    bulto = { c: caja.getCenter(new V3()), r: caja.getSize(new V3()).multiplyScalar(0.5), k: 0.45 };
  }
  for (let c = 0; c < nf; c++) {
    const ix = [malla.f[3 * c], malla.f[3 * c + 1], malla.f[3 * c + 2]];
    n.crossVectors(e1.subVectors(P[ix[1]], P[ix[0]]), e2.subVectors(P[ix[2]], P[ix[0]]));
    if (n.lengthSq() < 1e-12) continue;
    n.normalize();
    const col = color(c);
    for (const i of ix) b.push(P[i], bulto ? alBulto(nn.copy(NV[i]), P[i], bulto) : n, col, o, pivote);
  }
}
