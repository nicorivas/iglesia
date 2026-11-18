import * as THREE from 'three';
import { BOXN, Mx, beam, box, cached, meshOf } from '../motor/geometria';
import { V3 } from '../motor/util';
import { GOLD, SKIN, STONE, STONE_B, WOOD, WOOD2 } from '../obra/paleta';

import { Kind } from '../motor/material';
export function makePerson(c, hat = 0, tool = null) {
  const apron = tool === 'hammer' || tool === 'spade';
  const body = meshOf(cached(`p${c}|${hat}|${apron}`, (b) => {
    b.add(new THREE.CylinderGeometry(0.24, 0.38, 1.05, 6), Mx(0, 0.525, 0), { color: c });
    b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 6), Mx(0, 0.68, 0), { color: 0x5e4a3a });
    b.add(new THREE.IcosahedronGeometry(0.22, 0), Mx(0, 1.32, 0), { color: SKIN });
    if (hat === 1) b.add(new THREE.CylinderGeometry(0.17, 0.23, 0.17, 6), Mx(0, 1.52, 0), { color: 0x4f3d30 });
    if (hat === 2) b.add(new THREE.ConeGeometry(0.2, 0.52, 6), Mx(0, 1.72, 0), { color: GOLD });
    if (hat === 3) b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 8), Mx(0, 1.48, 0), { color: 0xdcc48c });
    if (hat === 4) b.add(new THREE.ConeGeometry(0.27, 0.42, 6), Mx(0, 1.44, -0.05), { color: c });
    if (hat === 5) b.add(BOXN, Mx(0, 1.4, -0.03, 0.48, 0.3, 0.46), { color: 0xf6f1e6 });
    if (apron) b.add(BOXN, Mx(0, 0.5, 0.25, 0.42, 0.62, 0.06), { color: 0xeee5d2 });
  }));
  const armG = (t) => cached(`a${c}|${t}`, (b) => {
    b.add(BOXN, Mx(0, -0.27, 0, 0.11, 0.54, 0.11), { color: c });
    b.add(new THREE.IcosahedronGeometry(0.075, 0), Mx(0, -0.58, 0), { color: SKIN });
    if (t === 'hammer') { b.add(BOXN, Mx(0, -0.6, 0.17, 0.05, 0.05, 0.36), { color: 0x7a5a3e }); b.add(BOXN, Mx(0, -0.6, 0.36, 0.13, 0.11, 0.16), { color: 0x6c7076 }); }
    if (t === 'spade') { b.add(BOXN, Mx(0, -0.6, 0.32, 0.05, 0.05, 0.75), { color: 0x7a5a3e }); b.add(BOXN, Mx(0, -0.6, 0.74, 0.22, 0.03, 0.26), { color: 0x7d8188 }); }
    if (t === 'plan') b.add(BOXN, Mx(-0.2, -0.6, 0.12, 0.52, 0.03, 0.38), { color: 0xf3ecdb });
  });
  const arm = meshOf(armG(tool)), arm2 = meshOf(armG(null));
  arm.position.set(0.29, 1.08, 0); arm2.position.set(-0.29, 1.08, 0);
  const load = meshOf(cached('load', (b) => b.add(BOXN, Mx(0, 0, 0, 0.7, 0.4, 0.45), { color: STONE, kind: Kind.Silleria })));
  load.position.set(0, 1.62, 0); load.visible = false;
  body.add(arm, arm2, load);
  const g = new THREE.Group(); g.add(body);
  g.userData = { body, arm, arm2, load };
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

// postura de una persona: inclinación del cuerpo y giro de cada brazo
// inclinación (lean) y ladeo (roll) del cuerpo, un salto (bob), y cada brazo hacia adelante (ar, al) y hacia el lado (arz, alz)
export interface Pose { lean?: number; roll?: number; bob?: number; ar?: number; al?: number; arz?: number; alz?: number }
export function pose(g: THREE.Object3D, o: Pose) {
  const { body, arm, arm2 } = g.userData;
  body.position.y = o.bob || 0; body.rotation.set(o.lean || 0, 0, o.roll || 0);
  arm.rotation.set(o.ar ?? -0.1, 0, o.arz || 0); arm2.rotation.set(o.al ?? -0.1, 0, o.alz || 0);
}
export const _hp = new V3();
export const handOf = (g, right = true) => { g.updateMatrixWorld(true); return (right ? g.userData.arm : g.userData.arm2).localToWorld(_hp.set(0, -0.6, 0)).clone(); };

