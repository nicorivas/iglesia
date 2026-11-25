// Los modelos hechos en Blender (scripts/blender/, armados con `npm run modelos` en src/modelos/): se leen como JSON y se
// meten en un Builder cara por cara, con su normal plana y el color que les toca, así tienen todo lo de las demás piezas
// (el año en que aparecen, el contorno, la sombra, el corte). La copa trae por cara un tono y una luz, y se pinta con la
// paleta de la especie y la estación (arboles.ts).
import * as THREE from 'three';
import type { Builder, Pieza } from '../motor/geometria';
import { V3 } from '../motor/util';

interface Malla { v: number[]; f: number[]; tl?: number[] }
export interface Modelo { alto: number; semilla: number; cruz: [number, number, number]; tronco: Malla; copa: Malla }
// todos los de src/modelos/, por su nombre (olmo-1, encina-joven…): el nombre empieza por la especie
const CRUDOS = import.meta.glob('../modelos/*.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const MODELOS: Record<string, Modelo> = Object.fromEntries(
  Object.entries(CRUDOS).map(([ruta, texto]) => [ruta.replace(/^.*\//, '').replace(/\.json$/, ''), JSON.parse(texto)]));

// una malla del modelo, con la matriz m, cada cara con color(cara)
export function meterMalla(b: Builder, malla: Malla, m: THREE.Matrix4, color: (cara: number) => THREE.Color, o: Pieza, pivote: THREE.Vector3) {
  const P = (i: number) => new V3(malla.v[3 * i], malla.v[3 * i + 1], malla.v[3 * i + 2]).applyMatrix4(m);
  const e1 = new V3(), e2 = new V3(), n = new V3();
  for (let c = 0; c < malla.f.length / 3; c++) {
    const a = P(malla.f[3 * c]), bb = P(malla.f[3 * c + 1]), cc = P(malla.f[3 * c + 2]);
    n.crossVectors(e1.subVectors(bb, a), e2.subVectors(cc, a));
    if (n.lengthSq() < 1e-12) continue;
    n.normalize();
    const col = color(c);
    for (const p of [a, bb, cc]) b.push(p, n, col, o, pivote);
  }
}
