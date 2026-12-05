// Las poses de muestra de la gente, para mirar a alguien solo (el muestrario de los personajes en el taller, y cada
// personaje en «Piezas» del visor): de pie, caminando, hablando, señalando y trabajando, en el segundo s. Encima, si se
// pide, una de las caras con nombre (CARAS). Lo que hace cada uno en un episodio no sale de aquí sino de su guion
// (serie/vida.ts); aquí está lo mismo que allá, para verlo de cerca.
import type * as THREE from 'three';
import { Aspecto, CARAS, Gesto, PoseP, gesto, largoPaso, posar } from './personaje';

export const POSES = ['de pie', 'caminando', 'hablando', 'señalando', 'trabajando'] as const;
export type Pose = (typeof POSES)[number];
const parpadeo = (s: number) => ((s % 4.3) + 4.3) % 4.3 < 0.13 ? 0.1 : 1;

// k: el índice de la pose en POSES; vel: la prisa al caminar (m/s); cara: una de CARAS, o la que trae la pose
export function posarEn(g: THREE.Object3D, k: number, s: number, vel = 1.2, cara?: keyof typeof CARAS) {
  const base: PoseP = { respira: s * 1.3 }, a = (g.userData as { aspecto: Aspecto }).aspecto;
  g.rotation.y = k === 1 ? Math.PI / 2 : 0;           // al caminar, de perfil
  let p: PoseP = base, abre = 0, cejas = 0, sonrisa = 0;
  if (k === 0) p = { ...base, peso: 0.6 * Math.sin(s * 0.35), cabeza: [0.05 * Math.sin(s * 0.5), 0.25 * Math.sin(s * 0.27), 0] };
  else if (k === 1) {
    // el mismo paso que en los episodios (vida.ts): el largo sale de la altura y la prisa, la fase de lo andado
    const { largo } = largoPaso(a, vel);
    p = { ...base, paso: s * vel / largo * Math.PI, largo };
  }
  else if (k === 2) {
    p = { ...base, brazoD: [-0.45 - 0.25 * Math.sin(s * 1.7), 0.15, -1.0 - 0.3 * Math.sin(s * 2.3)], cabeza: [0.06 * Math.sin(s * 1.1), 0.2 * Math.sin(s * 0.6), 0.05 * Math.sin(s * 0.9)] };
    abre = Math.max(0, Math.sin(s * 9) * Math.sin(s * 1.3)); cejas = 0.4 * Math.max(0, Math.sin(s * 0.8)); sonrisa = 0.3 * Math.sin(s * 0.4);
  } else if (k === 3) p = { ...base, brazoD: [-1.45, 0.15, -0.08], manoD: 0, cabeza: [-0.25, 0.35, 0], giro: 0.2 };
  else if (k === 4) { const gl = Math.abs(Math.sin(s * 2.4)); p = { ...base, lean: 0.25, brazoD: [-(0.4 + 1.3 * gl), 0.05, -0.5], brazoI: [-0.7, 0.1, -0.8], cabeza: [0.3, 0, 0] }; }
  posar(g, p);
  // la cara pedida reemplaza la de la pose; al hablar, la boca sigue igual
  const c: Gesto = cara && cara !== 'neutra' ? { ...CARAS[cara] } : { cejas, sonrisa };
  gesto(g, { ...c, abre: Math.max(c.abre ?? 0, abre), parpado: (c.parpado ?? 1) * parpadeo(s) });
}
