// La flecha de los insertos (lo que baja), dibujada como en un papel de la época (Nico, 4-dic: «las flechas quizás
// podrían ser un poco más estilizadas, como para ser más parte de la época»): plana, de almagre, con la punta de
// lengüeta como la de un virote y las dos plumas en la cola; antes, un cilindro y un cono rojos. Mide un metro y apunta
// hacia abajo; está en el plano XY (de frente a +z): quien la use la gira hacia su cámara.
import * as THREE from 'three';
import type { Builder } from '../motor/geometria';

export const ALMAGRE = 0xa8432b;
const FORMA = (() => {
  const s = new THREE.Shape();
  // la punta, abajo (y = -0,2), con sus lengüetas; el astil, fino; arriba, las dos plumas
  s.moveTo(0, -0.2); s.lineTo(0.17, 0.1); s.lineTo(0.06, 0.04); s.lineTo(0.035, 0.06);
  s.lineTo(0.035, 0.66); s.lineTo(0.14, 0.86); s.lineTo(0.14, 0.95); s.lineTo(0.035, 0.8);
  s.lineTo(-0.035, 0.8); s.lineTo(-0.14, 0.95); s.lineTo(-0.14, 0.86); s.lineTo(-0.035, 0.66);
  s.lineTo(-0.035, 0.06); s.lineTo(-0.06, 0.04); s.lineTo(-0.17, 0.1); s.closePath();
  return s;
})();
// la flecha en un Builder; giro: la que va en un corte de lado se gira un cuarto de vuelta para mirar a su cámara
export function flechaDeEpoca(b: Builder, giro = 0, escala = 1) {
  const g = new THREE.ExtrudeGeometry(FORMA, { depth: 0.035, bevelEnabled: false });
  b.add(g, new THREE.Matrix4().makeRotationY(giro).multiply(new THREE.Matrix4().makeScale(escala, escala, escala)), { color: ALMAGRE });
}
