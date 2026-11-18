// Arma todo y corre el bucle de dibujo.
import * as THREE from 'three';
import { E } from './estado';
import { U } from './motor/material';
import { camera, controls, edgeMat, render } from './motor/render';
import { construirObra } from './obra';
import { TOTAL, VISTA_CORTE } from './obra/calendario';
import { construirGrua, updCrane } from './vida/grua';
import { construirAmbiente, updCarts, updSmoke, updHens } from './vida/ambiente';
import { workers, updWorker, crearTrabajadores } from './vida/trabajadores';
import { construirSillar } from './cerca/sillar';
import { construirBoveda } from './cerca/boveda';
import { construirTejadoDetalle } from './cerca/tejado';
import { DETAILS, enterDetail, exitDetail, detTime, iniciarControl } from './cerca/control';
import { $, iniciarInterfaz, syncPlay, updLabels, updUI } from './interfaz';
import { _d, iniciarCamara, updCam } from './camara';

// Orden de construcción: el azar de la escena es una sola secuencia, así que este orden fija cómo se ve.
const church = construirObra();
construirGrua();
construirAmbiente();
DETAILS.push(construirSillar(), construirBoveda());
crearTrabajadores();
DETAILS.push(construirTejadoDetalle());   // al final: no usa el azar de la escena, pero así no corre nada de lo anterior
iniciarInterfaz(); iniciarControl(); iniciarCamara();

const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(0.05, clock.getDelta());
  if (E.det) {
    if (E.det.playing) { E.det.tau += dt * E.speed; E.a += dt * E.speed; }
    if (E.det.tau >= E.det.d.dur) exitDetail(true);
    else { E.t = detTime(E.det.d, E.det.tau); U.uSettle.value = E.t; }
  } else if (E.playing) {
    const t0 = E.t; E.t += dt * E.speed; E.a += dt * E.speed;
    const D = E.reduced ? null : DETAILS.find((d) => !d.seen && t0 < d.tDet && E.t >= d.tDet);
    if (D) { E.t = D.tDet; enterDetail(D, true); }
    if (E.t >= TOTAL) { E.t = TOTAL; E.playing = false; syncPlay(); }
  }
  else if (E.t >= TOTAL) E.a += dt;            // al final la gente sigue viva
  const t = E.t, a = E.a, det = E.det;
  if (!det && t < U.uSettle.value - 0.001) U.uSettle.value = -1e9;
  U.uTime.value = t; U.uTime2.value = det ? det.tau : 0; U.uHide.value = det && det.d.hide ? det.d.hide : 0;
  U.uDet.value += ((det && det.d.notch ? 1 : 0) - U.uDet.value) * Math.min(1, dt * 2.5);
  const cutOn = E.cutUser || (t > VISTA_CORTE[0] && t < VISTA_CORTE[1]);
  E.cutV += ((cutOn ? 1 : 0) - E.cutV) * Math.min(1, dt * 7); U.uCut.value = E.cutV;
  $('cutnote').hidden = !cutOn;
  for (const w of workers) updWorker(w, t, a);
  updCrane(t, a, dt); updCarts(t, a); updSmoke(t, a); updHens(t, a);
  // la escena del detalle; al volver, la piedra asentada se queda hasta que la obra la alcanza
  for (const D of DETAILS) if (!det || det.d !== D) D.group.visible = false;
  const L = E.detLinger;
  if (det) { det.d.group.visible = true; det.d.update(det.tau, a); }
  else if (L && t >= L.tDet - 0.05 && t < L.lingerTo) { L.group.visible = true; L.update(L.dur, a); L.linger(t); }
  else if (L) E.detLinger = null;
  updLabels(t); updUI(t);
  updCam(dt); controls.update(); render();
  requestAnimationFrame(frame);
}
syncPlay();

// ganchos para probar y sacar capturas desde el navegador
(window as any).__iglesia = { U, church, snap: () => { for (let i = 0; i < 200; i++) updCam(0.05); }, set: (v: number) => { E.t = v; }, play: (v: boolean) => { E.playing = v; syncPlay(); },
  cut: (v: boolean) => { E.cutUser = v; }, edges: (v: boolean) => { E.edgesOn = v; }, a: (v: number) => { E.a = v; },
  det: (v: number | null, play = false, key = 'sillar') => { if (v === null) { exitDetail(false); return; } if (!E.det) enterDetail(DETAILS.find((d) => d.key === key), false); E.det.tau = v; E.det.playing = play; syncPlay(); },
  detDone: () => exitDetail(true), ink: (k: number, g: number) => { edgeMat.uniforms.inkK.value = k; edgeMat.uniforms.inkG.value = g; },
  state: () => ({ t: E.t, tau: E.det && E.det.tau, det: E.det && E.det.d.key, tDet: DETAILS.map((d) => d.tDet), verts: church.geometry.attributes.position.count }),
  view: (x: number, y: number, z: number, zm: number) => { E.autoCam = false; E.camFree = true; _d.set(x, y, z).sub(controls.target); controls.target.add(_d); camera.position.add(_d); camera.zoom = zm; camera.updateProjectionMatrix(); },
  auto: () => { E.autoCam = true; } };
for (let i = 0; i < 200; i++) updCam(0.05);
requestAnimationFrame(frame);
