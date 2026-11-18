// La gente: una malla con esqueleto por persona (caderas, rodillas, tobillos, torso, cabeza, hombros, codos y
// manos), en el mismo estilo plano que la obra. Cada persona se dibuja de una vez, y una sola función, pose(), la
// pone en postura: al inclinarse dobla las rodillas, y al caminar mueve las piernas.
import * as THREE from 'three';
import { BOXN, Builder, Mx, beam, box, cached, meshOf } from '../motor/geometria';
import { Kind, depthMat, mat } from '../motor/material';
import { V3 } from '../motor/util';
import { GOLD, SKIN, STONE, STONE_B, WOOD, WOOD2 } from '../obra/paleta';

// ---------- esqueleto ----------
// Huesos en la postura de reposo (de pie, brazos colgando), en metros sin la escala 1,25 con que se dibuja a la gente.
const HUESOS = ['raiz', 'pelvis', 'torso', 'cabeza', 'hombroD', 'codoD', 'manoD', 'hombroI', 'codoI', 'manoI',
  'caderaD', 'rodillaD', 'tobilloD', 'caderaI', 'rodillaI', 'tobilloI'] as const;
type Hueso = typeof HUESOS[number];
export type Huesos = Record<Hueso, THREE.Bone>;
const H = Object.fromEntries(HUESOS.map((n, i) => [n, i])) as Record<Hueso, number>;
const PADRE: Partial<Record<Hueso, Hueso>> = { pelvis: 'raiz', torso: 'pelvis', cabeza: 'torso', hombroD: 'torso', codoD: 'hombroD', manoD: 'codoD',
  hombroI: 'torso', codoI: 'hombroI', manoI: 'codoI', caderaD: 'pelvis', rodillaD: 'caderaD', tobilloD: 'rodillaD', caderaI: 'pelvis', rodillaI: 'caderaI', tobilloI: 'rodillaI' };
const CADERA = 0.52, MUSLO = 0.26, PIERNA = 0.22, HOMBRO = 1.08, BRAZO = 0.28, ANTEBRAZO = 0.3;
// dónde queda cada articulación en reposo, en el espacio de la persona
const REPOSO: Record<Hueso, [number, number, number]> = {
  raiz: [0, 0, 0], pelvis: [0, CADERA, 0], torso: [0, CADERA, 0], cabeza: [0, 1.12, 0],
  hombroD: [0.29, HOMBRO, 0], codoD: [0.29, HOMBRO - BRAZO, 0], manoD: [0.29, HOMBRO - BRAZO - ANTEBRAZO, 0],
  hombroI: [-0.29, HOMBRO, 0], codoI: [-0.29, HOMBRO - BRAZO, 0], manoI: [-0.29, HOMBRO - BRAZO - ANTEBRAZO, 0],
  caderaD: [0.11, CADERA, 0], rodillaD: [0.11, CADERA - MUSLO, 0], tobilloD: [0.11, CADERA - MUSLO - PIERNA, 0],
  caderaI: [-0.11, CADERA, 0], rodillaI: [-0.11, CADERA - MUSLO, 0], tobilloI: [-0.11, CADERA - MUSLO - PIERNA, 0],
};

// ---------- cuerpo ----------
// túnica hasta la rodilla y calzas; los clérigos (sombrero 2) y quien pida robe, hábito hasta el suelo
export interface Ropa { hat?: number; apron?: boolean; robe?: boolean }
function cuerpo(c: number, { hat = 0, apron = false, robe = false }: Ropa) {
  return cached(`persona|${c}|${hat}|${apron}|${robe}`, (b) => {
    const calza = new THREE.Color(c).multiplyScalar(0.55), zapato = 0x4a3527;
    if (!robe) for (const s of [1, -1]) {
      const d = s > 0 ? 'D' : 'I', x = 0.11 * s;
      b.add(BOXN, Mx(x, CADERA - MUSLO / 2, 0, 0.13, MUSLO, 0.14), { _c: calza, bone: H[`cadera${d}`] });
      b.add(BOXN, Mx(x, CADERA - MUSLO - PIERNA / 2, 0, 0.12, PIERNA, 0.13), { _c: calza, bone: H[`rodilla${d}`] });
      b.add(BOXN, Mx(x, 0.035, 0.045, 0.12, 0.07, 0.23), { color: zapato, bone: H[`tobillo${d}`] });
    }
    // falda de la túnica, o hábito hasta el suelo
    if (robe) b.add(new THREE.CylinderGeometry(0.25, 0.38, 0.56, 6), Mx(0, 0.3, 0), { color: c, bone: H.pelvis });
    else b.add(new THREE.CylinderGeometry(0.25, 0.33, 0.3, 6), Mx(0, 0.42, 0), { color: c, bone: H.pelvis });
    b.add(new THREE.CylinderGeometry(0.235, 0.26, 0.58, 6), Mx(0, 0.81, 0), { color: c, bone: H.torso });
    b.add(new THREE.CylinderGeometry(0.265, 0.265, 0.07, 6), Mx(0, 0.64, 0), { color: 0x5e4a3a, bone: H.torso });
    if (apron) b.add(BOXN, Mx(0, 0.56, 0.27, 0.42, 0.58, 0.06), { color: 0xeee5d2, bone: H.torso });
    b.add(new THREE.IcosahedronGeometry(0.22, 0), Mx(0, 1.32, 0), { color: SKIN, bone: H.cabeza });
    const sombrero = { color: 0x4f3d30, bone: H.cabeza };
    if (hat === 1) b.add(new THREE.CylinderGeometry(0.17, 0.23, 0.17, 6), Mx(0, 1.52, 0), sombrero);
    if (hat === 2) b.add(new THREE.ConeGeometry(0.2, 0.52, 6), Mx(0, 1.72, 0), { color: GOLD, bone: H.cabeza });
    if (hat === 3) b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 8), Mx(0, 1.48, 0), { color: 0xdcc48c, bone: H.cabeza });
    if (hat === 4) b.add(new THREE.ConeGeometry(0.27, 0.42, 6), Mx(0, 1.44, -0.05), { color: c, bone: H.cabeza });
    if (hat === 5) b.add(BOXN, Mx(0, 1.4, -0.03, 0.48, 0.3, 0.46), { color: 0xf6f1e6, bone: H.cabeza });
    for (const s of [1, -1]) {
      const d = s > 0 ? 'D' : 'I', x = 0.29 * s;
      b.add(BOXN, Mx(x, HOMBRO - BRAZO / 2, 0, 0.115, BRAZO, 0.115), { color: c, bone: H[`hombro${d}`] });
      b.add(BOXN, Mx(x, HOMBRO - BRAZO - (ANTEBRAZO - 0.05) / 2, 0, 0.1, ANTEBRAZO - 0.05, 0.1), { color: c, bone: H[`codo${d}`] });
      b.add(new THREE.IcosahedronGeometry(0.075, 0), Mx(x, HOMBRO - BRAZO - ANTEBRAZO + 0.02, 0), { color: SKIN, bone: H[`mano${d}`] });
    }
  });
}

// ---------- herramientas, en la mano: el origen es el centro de la mano y lo que se toma apunta hacia adelante ----------
export const herramienta = (nombre: string, fn?: (b: Builder) => void) => cached(`h|${nombre}`, fn || HERRAMIENTAS[nombre]);
const HERRAMIENTAS: Record<string, (b: Builder) => void> = {
  hammer: (b) => { b.add(BOXN, Mx(0, -0.02, 0.17, 0.05, 0.05, 0.36), { color: 0x7a5a3e }); b.add(BOXN, Mx(0, -0.02, 0.36, 0.13, 0.11, 0.16), { color: 0x6c7076 }); },
  spade: (b) => { b.add(BOXN, Mx(0, -0.02, 0.32, 0.05, 0.05, 0.75), { color: 0x7a5a3e }); b.add(BOXN, Mx(0, -0.02, 0.74, 0.22, 0.03, 0.26), { color: 0x7d8188 }); },
  plan: (b) => b.add(BOXN, Mx(-0.2, -0.02, 0.12, 0.52, 0.03, 0.38), { color: 0xf3ecdb }),
};

// ---------- persona ----------
// tool: lo que lleva en la mano derecha ('hammer', 'spade', 'plan') o 'barrow' (empuja una carretilla).
// La piedra que se carga en la cabeza (load) y la carretilla quedan escondidas hasta que alguien las use.
export function makePerson(c: number, hat = 0, tool: string | null = null, ropa: Ropa = {}) {
  const apron = tool === 'hammer' || tool === 'spade';
  const malla = new THREE.SkinnedMesh(cuerpo(c, { hat, apron, robe: ropa.robe ?? hat === 2 }), mat);
  malla.customDepthMaterial = depthMat; malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false;
  const huesos = {} as Huesos;
  for (const n of HUESOS) {
    const b = new THREE.Bone(), p = REPOSO[n], q = PADRE[n] ? REPOSO[PADRE[n]] : [0, 0, 0];
    b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); huesos[n] = b;
    if (PADRE[n]) huesos[PADRE[n]].add(b);
  }
  malla.add(huesos.raiz); malla.updateMatrixWorld(true);
  malla.bind(new THREE.Skeleton(HUESOS.map((n) => huesos[n])));
  const g = new THREE.Group(); g.add(malla);
  if (tool && HERRAMIENTAS[tool]) huesos.manoD.add(meshOf(herramienta(tool)));
  const load = meshOf(cached('load', (b) => b.add(BOXN, Mx(0, 0, 0, 0.7, 0.4, 0.45), { color: STONE, kind: Kind.Silleria })));
  load.position.set(0, 1.62 - CADERA, 0); load.visible = false; huesos.torso.add(load);
  g.userData = { huesos, load };
  if (tool === 'barrow') {                     // carretilla con su carga de piedra
    const bw = meshOf(cached('barrow', (b) => {
      box(b, -0.32, 0.32, 0.45, 0.32, 0.62, 1.2, { color: WOOD, kind: Kind.Madera });
      for (const x of [-0.26, 0.26]) beam(b, new V3(x, 0.45, 1.3), new V3(x, 0.68, 0.1), 0.07, 0.07, { color: WOOD2, kind: Kind.Madera });
      b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, 0.22, 1.32), { color: WOOD2, kind: Kind.Madera });
      for (const x of [-0.22, 0.22]) beam(b, new V3(x, 0, 0.62), new V3(x, 0.34, 0.62), 0.06, 0.06, { color: WOOD2, kind: Kind.Madera });
    }));
    const bl = meshOf(cached('bload', (b) => { box(b, -0.25, 0.62, 0.55, 0.05, 0.86, 0.9, { color: STONE, kind: Kind.Silleria }); box(b, 0.02, 0.62, 0.75, 0.27, 0.82, 1.1, { color: STONE_B, kind: Kind.Silleria }); }));
    bw.add(bl); g.add(bw); g.userData.barrow = bw; g.userData.bload = bl;
  }
  return g;
}
export const huesosDe = (g: THREE.Object3D) => g.userData.huesos as Huesos;
export const mano = (g: THREE.Object3D, derecha = true) => huesosDe(g)[derecha ? 'manoD' : 'manoI'];
export const torsoDe = (g: THREE.Object3D) => huesosDe(g).torso;
const _hp = new V3();
// dónde está la mano en el mundo (para colgarle un hilo o apuntarle un rótulo)
export const handOf = (g: THREE.Object3D, derecha = true) => { g.updateMatrixWorld(true); return mano(g, derecha).getWorldPosition(_hp).clone(); };

// ---------- postura ----------
// lean: el torso se inclina desde la cadera (y, si es mucho, se doblan las rodillas); roll: se ladea; bob: salto.
// ar/al: cada brazo hacia adelante (negativo) o atrás; arz/alz: hacia el costado; er/el: cuánto se dobla cada codo.
// walk: fase del paso (las piernas se mueven solas), stride: largo del paso; crouch: cuánto se agacha.
export interface Pose { lean?: number; roll?: number; bob?: number; ar?: number; al?: number; arz?: number; alz?: number;
  er?: number; el?: number; walk?: number; stride?: number; crouch?: number; head?: number }
export function pose(g: THREE.Object3D, o: Pose) {
  const h = huesosDe(g), lean = o.lean ?? 0, cr = o.crouch ?? Math.max(0, lean - 0.15) * 0.7;
  let thD = -cr, thI = -cr, knD = 2 * cr, knI = 2 * cr, bob = o.bob ?? 0;
  if (o.walk !== undefined) {
    const s = o.stride ?? 0.45, p = o.walk;
    thD += -s * Math.sin(p); thI += s * Math.sin(p);
    knD += 1.2 * s * Math.max(0, Math.cos(p)); knI += 1.2 * s * Math.max(0, -Math.cos(p));
    if (o.bob === undefined) bob = Math.abs(Math.sin(p)) * 0.05 * s / 0.45;
  }
  h.pelvis.position.y = CADERA - (MUSLO + PIERNA) * (1 - Math.cos(cr)) + bob;
  h.caderaD.rotation.set(thD, 0, 0); h.rodillaD.rotation.set(knD, 0, 0); h.tobilloD.rotation.set(-(thD + knD), 0, 0);
  h.caderaI.rotation.set(thI, 0, 0); h.rodillaI.rotation.set(knI, 0, 0); h.tobilloI.rotation.set(-(thI + knI), 0, 0);
  h.torso.rotation.set(lean, 0, o.roll ?? 0);
  h.cabeza.rotation.set(o.head ?? -lean * 0.35, 0, 0);
  h.hombroD.rotation.set(o.ar ?? -0.1, 0, o.arz ?? 0); h.hombroI.rotation.set(o.al ?? -0.1, 0, o.alz ?? 0);
  h.codoD.rotation.set(o.er ?? -0.12, 0, 0); h.codoI.rotation.set(o.el ?? -0.12, 0, 0);
}
