// Los árboles, uno por especie: el del motor (hecho de su plan, src/serie/arboles.ts) o, si la especie tiene, uno de los
// hechos en Blender (src/modelos/, scripts/blender/), en la estación y con el alto que se elija, con viento en rachas y
// una persona al lado para medirlo. Lo que se cambie en arboles.ts o en los modelos se ve aquí y en toda la villa.
import * as THREE from 'three';
import { Builder } from '../motor/geometria';
import { crearPersonaje, posar } from '../gente/personaje';
import { ESPECIES, ESTACIONES, FORMAS, armarCopa, armarModelo, armarTronco, plan, type Especie, type Estacion } from '../serie/arboles';
import { MODELOS } from '../serie/modelos';
import { arbolVivo, soplar, type Vivo } from '../serie/viento';
import { V3 } from '../motor/util';
import type { Pieza } from './tipos';

const NOMBRE: Record<Especie, string> = { olmo: 'Olmo', encina: 'Encina', chopo: 'Chopo', almendro: 'Almendro', olivo: 'Olivo', pino: 'Pino piñonero', sauce: 'Sauce' };
const flexDe = (e: Especie) => (FORMAS[e].forma === 'huso' ? 1.3 : e === 'encina' || e === 'olivo' ? 0.6 : 1);
const MEDIDA = { altura: 1.65, tunica: 0x9a7a5a, calzas: 0x5a4a3a, pelo: { color: 0x4a3426, forma: 'corto' as const }, sombrero: 'paja' as const, colorSombrero: 0xd8c08a };

export const ARBOLES_P: Pieza[] = ESPECIES.map((e): Pieza => {
  const hechos = Object.keys(MODELOS).filter((n) => n.split('-')[0] === e).sort();
  const F = FORMAS[e];
  return {
    id: 'arbol-' + e, nombre: NOMBRE[e], grupo: 'Árboles', archivo: hechos.length ? 'src/serie/arboles.ts · src/modelos/ (Blender)' : 'src/serie/arboles.ts',
    nota: `Hecho, unos ${Math.round(F.alto)} m. ${hechos.length ? `Modelos de Blender: ${hechos.join(', ')}.` : 'Sin modelo de Blender: el del motor.'}`,
    suelo: 0x9cc062,
    ajustes: [
      { id: 'modelo', nombre: 'Modelo', tipo: 'lista', opciones: ['motor', ...hechos], def: hechos.find((n) => !n.endsWith('-joven')) ?? 'motor', rearma: true },
      { id: 'estación', nombre: 'Estación', tipo: 'lista', opciones: ESTACIONES, def: 'verano', rearma: true },
      { id: 'alto', nombre: 'Alto (motor)', tipo: 'rango', min: Math.round(F.alto * 0.3), max: Math.round(F.alto * 1.3), paso: 0.5, def: Math.round(F.alto), unidad: 'm', rearma: true },
      { id: 'semilla', nombre: 'Semilla (motor)', tipo: 'rango', min: 1, max: 40, paso: 1, def: 1, rearma: true },
      { id: 'viento', nombre: 'Viento', tipo: 'rango', min: 0, max: 1, paso: 0.05, def: 0.55 },
    ],
    armar(v) {
      const g = new THREE.Group(), est = String(v['estación']) as Estacion, modelo = String(v.modelo);
      let vivo: Vivo;
      if (modelo !== 'motor' && MODELOS[modelo]) vivo = arbolVivo((b: Builder) => armarModelo(b, modelo, e, 0, 0, est), 0, 0, 0, MODELOS[modelo].alto, flexDe(e));
      else {
        const alto = Number(v.alto), P = plan(e, alto, Number(v.semilla) * 37 + 100);
        vivo = arbolVivo((b: Builder) => { armarTronco(b, P, 0, 0); armarCopa(b, P, new V3(0, 0, 0), est); }, 0, 0, 0, alto, flexDe(e));
      }
      g.add(vivo.mesh); g.userData.vivo = vivo;
      const h = crearPersonaje(MEDIDA); posar(h, {});
      const caja = new THREE.Box3().setFromObject(vivo.mesh);
      h.position.set(caja.max.x + 1.2, 0, 1); g.add(h);
      return g;
    },
    animar(o, seg, v) { const vivo = o.userData.vivo as Vivo | undefined; if (vivo) soplar(vivo, seg, Number(v.viento)); },
  };
});
