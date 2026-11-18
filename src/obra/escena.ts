// Lo que comparten las partes de la obra mientras se construye: la malla única, las zonas sin pasto,
// las chimeneas con humo y las líneas de cimiento.
import { Builder } from '../motor/geometria';

export const S = new Builder();
export const AVOID = [];                          // zonas donde no se siembra pasto ni flores
export const AV = (x0, z0, x1, z1) => AVOID.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
export const SMOKE = [];                          // chimeneas y fuegos: [x, y, z, t0, t1, tamaño]

export const plan = [];
