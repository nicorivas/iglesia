// Entrar y salir de un detalle. La primera vez que la reproducción pasa por su momento entra solo; después, con el
// botón de la ficha o la C. En el del sillar la obra se detiene; en el de la bóveda avanza despacio, lo justo para que
// al volver ese tramo ya esté cerrado en la obra.
import { E } from '../estado';
import { U } from '../motor/material';
import { camera, controls } from '../motor/render';
import { clamp } from '../motor/util';
import { TOTAL } from '../obra/calendario';
import { $, stageAt, syncPlay } from '../interfaz';
import type { Detalle } from './detalle';

export const DETAILS: Detalle[] = [];
export let DCELLS: HTMLButtonElement[] = [];
export const detailNear = (t: number) => { const i = stageAt(t); return DETAILS.find((d) => d.stage === i) || DETAILS.reduce((p, d) => Math.abs(d.stage - i) < Math.abs(p.stage - i) ? d : p); };
export const detTime = (D: Detalle, tau: number) => D.tDet + (D.tEnd - D.tDet) * clamp(tau / D.dur);
export function detJump(v: number) { if (!E.det) return; E.det.tau = clamp(v, 0, E.det.d.dur - 0.01); E.camFree = false; }
export function enterDetail(D: Detalle, auto: boolean) {
  if (E.det) return;
  E.det = { d: D, tau: 0, playing: true, auto, wasPlaying: E.playing, t0: E.t, cam: { t: controls.target.clone(), p: camera.position.clone(), z: camera.zoom, auto: E.autoCam } };
  E.playing = false; E.t = D.tDet; U.uSettle.value = E.t; D.seen = true; E.detLinger = null; E.camBack = null; E.camFree = false; E.autoCam = false;
  $('dsteps').textContent = '';
  DCELLS = D.steps.map((st, k) => {
    const b = document.createElement('button'); b.title = st.n; b.setAttribute('aria-label', `Paso ${k + 1}: ${st.n}`);
    b.onclick = () => detJump(st.t0); $('dsteps').appendChild(b); return b;
  });
  E.shown = -1; syncPlay();
}
export function exitDetail(done: boolean) {
  if (!E.det) return;
  const d = E.det, D = d.d; E.det = null;
  E.detLinger = done && D.linger ? D : null; E.craneA0 = E.a; E.shown = -1;
  U.uHide.value = 0; U.uZCut.value = 1e5; D.group.visible = false;
  if (!d.auto) E.t = d.t0;                       // si se entró con el botón, se vuelve al año en que se estaba
  else if (done) E.t = D.tEnd;
  if (d.cam.auto) E.autoCam = true; else E.camBack = { c: d.cam.t, dir: d.cam.p.clone().sub(d.cam.t).normalize(), zoom: d.cam.z, until: 2.5 };
  E.playing = d.wasPlaying || d.auto; if (E.t >= TOTAL) E.playing = false; syncPlay();
}
export function iniciarControl() {
  $('detgo').onclick = () => enterDetail(DETAILS.find((d) => d.key === $('detgo').dataset.k) || DETAILS[0], false);
  $('detx').onclick = () => exitDetail(false);
}
