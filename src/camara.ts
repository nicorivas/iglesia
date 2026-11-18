// La cámara: sigue cada etapa de la obra mientras nadie la mueva, y en un detalle va al encuadre de cada momento.
import { E } from './estado';
import { camera, controls, canvas } from './motor/render';
import { V3 } from './motor/util';
import { cardShift, stageAt } from './interfaz';
import type { Encuadre } from './cerca/detalle';

export const ISO = new V3(1, 1, 1).normalize();
// acerca la cámara a un encuadre (punto, dirección y zoom) con un suavizado que no depende de los cuadros por segundo
export function camDrive(goal: { c: InstanceType<typeof V3>; dir: InstanceType<typeof V3>; zoom: number }, dt: number, k: number) {
  const f = 1 - Math.exp(-dt * k);
  const off = camera.position.clone().sub(controls.target), dist = off.length();
  const dir = off.normalize().lerp(goal.dir, f).normalize();
  controls.target.lerp(goal.c, f); camera.position.copy(controls.target).addScaledVector(dir, dist);
  camera.zoom += (goal.zoom - camera.zoom) * f; camera.updateProjectionMatrix();
}
// el zoom con que cabe un encuadre en lo que deja libre la ficha
export function frameZoom(fr: Encuadre) {
  const w = canvas.clientWidth, h = canvas.clientHeight, [dx, dy] = cardShift();
  const fw = Math.max(0.3, (w - 2 * dx) / w), fh = Math.max(0.3, (h - 2 * dy) / h);
  return Math.min(2 * camera.top * fh / fr.h, 2 * camera.right * fw / fr.w);
}

// al principio se acerca al suelo; si la persona mueve la vista, se queda donde la dejó
const CAM = [[1.2, 5, 3, -3], [1.16, 4, 3, -2], [1.12, -1, 8, 1], [1.1, -1, 10, 1], [1.07, -1, 11, 1], [1.1, -1, 10, 1], [1.05, -1, 14, 1]];
export const _d = new V3();
export function updCam(dt: number) {
  const det = E.det;
  if (det) { if (!E.camFree) { const fr = det.d.frame(det.tau); camDrive({ c: fr.c, dir: fr.dir || ISO, zoom: frameZoom(fr) }, dt, det.tau < 1.5 ? 2.2 : 3.2); } return; }
  if (E.camBack) { camDrive(E.camBack, dt, 2.4); E.camBack.until -= dt; if (E.camBack.until <= 0) E.camBack = null; return; }
  if (!E.autoCam) return;
  const [z, x, y, zz] = CAM[stageAt(E.t)], k = Math.min(1, dt * 1.6);
  camera.zoom += (z - camera.zoom) * k; camera.updateProjectionMatrix();
  _d.set(x, y, zz).sub(controls.target).multiplyScalar(k); controls.target.add(_d); camera.position.add(_d);
}
export function iniciarCamara() {
  controls.addEventListener('start', () => { if (E.det) E.camFree = true; E.camBack = null; });
  controls.addEventListener('start', () => { if (!E.det) E.autoCam = false; });
}
