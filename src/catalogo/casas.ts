// Las casas, una por tipo: la que sale del motor de casas (src/serie/pueblo/casas/: las recetas, el plan y cómo se arma)
// con la semilla que se elija, suelta o entre medianeras, con una persona al lado para medirla. Lo que se cambie en las
// recetas o en las piezas se ve aquí y en toda la villa.
import * as THREE from 'three';
import { Builder } from '../motor/geometria';
import { rngOf } from '../motor/util';
import { crearPersonaje, posar } from '../gente/personaje';
import { RECETAS, entre, type TipoCasa } from '../serie/pueblo/casas/recetas';
import { planear } from '../serie/pueblo/casas/planear';
import { armarCasa } from '../serie/pueblo/casas/armar';
import type { Pieza } from './tipos';

const TIPOS: TipoCasa[] = ['pobre', 'labrador', 'artesano', 'mercader', 'principal', 'pajar'];

export const CASAS_P: Pieza[] = TIPOS.map((tipo): Pieza => ({
  id: 'casa-' + tipo, nombre: RECETAS[tipo].nombre, grupo: 'Casas', archivo: 'src/serie/pueblo/casas/recetas.ts', nota: RECETAS[tipo].texto,
  ajustes: [
    { id: 'semilla', nombre: 'Semilla', tipo: 'rango', min: 1, max: 60, paso: 1, def: 1, rearma: true },
    { id: 'lados', nombre: 'Costados', tipo: 'lista', opciones: ['sueltos', 'entre medianeras'], def: 'sueltos', rearma: true },
  ],
  armar(v) {
    const R = rngOf(7000 + 97 * TIPOS.indexOf(tipo) + Number(v.semilla)), w = entre(RECETAS[tipo].frente, R), d = entre(RECETAS[tipo].fondo, R);
    const libre = v.lados === 'sueltos', b = new Builder();
    // el frente mira a +z (la calle), de modo que la cámara la abre de frente
    armarCasa(planear(tipo, { x: 0, z: 0, ang: 0, w, d, t0: -1e4, libres: [libre, libre] }, R), b, false);
    const g = new THREE.Group(), m = b.mesh(); g.add(m);
    const h = crearPersonaje({ altura: 1.65, tunica: 0x6c7a8c, calzas: 0x5a4a3a, pelo: { color: 0x4a3426, forma: 'corto' } }); posar(h, {});
    h.position.set(w / 2 + 1.2, 0, 1.6); g.add(h);
    return g;
  },
}));
