// Dibujar con una cámara en perspectiva en el visor (el primer plano de una conversación): las mismas tres pasadas de
// la web (src/motor/render.ts), con el contorno medido en perspectiva como el del video (src/serie/tinta.ts): un píxel
// mide más lejos que cerca, y la profundidad que se espera en el vecino sale del rayo de cada píxel.
import * as THREE from 'three';
import { nmat } from '../motor/material';
import { BG, GR, GR_GLSL, SS, pasadaDeNormales, renderer, rtC, rtN, scene } from '../motor/render';

export const tintaP = new THREE.ShaderMaterial({
  uniforms: { tN: { value: rtN.texture }, tC: { value: rtC.texture }, texel: { value: new THREE.Vector2(1, 1) }, pxk: { value: 0.001 },
    tanH: { value: new THREE.Vector2(0.1, 0.1) }, wid: { value: 2 }, sub: { value: SS }, on: { value: 1 }, ...GR },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tN; uniform sampler2D tC; uniform vec2 texel; uniform float pxk; uniform vec2 tanH;
uniform float wid; uniform float sub; uniform float on; uniform float inkK; uniform float inkG;
${GR_GLSL}
varying vec2 vUv;
vec4 S(vec2 uv){ vec4 v = texture2D(tN, uv); return v.w <= 0.0 ? vec4(0.0, 0.0, 1.0, 1e5) : v; }
float edge(vec2 uv){
  vec4 c = S(uv);
  if (c.w > 1e4) return 0.0;
  vec2 s = (uv * 2.0 - 1.0) * tanH;
  float nz = max(c.z - c.x * s.x - c.y * s.y, 0.25), px = c.w * pxk, e = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 dir = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0);
    vec2 o = dir * wid;
    vec4 q = S(uv + o * texel);
    float pred = c.w + (c.x * o.x + c.y * o.y) * px / nz;
    if (q.w - pred > px * (wid * 1.5 + 1.5)) e = fSil;
    vec4 h = S(uv + o * 0.5 * texel);
    if (h.w < 1e4 && dot(c.xyz, h.xyz) < plieg && abs(h.w - c.w) < 3.0 * max(1.0, c.w * 0.02)) e = max(e, fPlieg);
  }
  return e * (1.0 - neblina(c.w)) * lejano(c.w);
}
vec3 toS(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){
  float e = 0.0;
  if (on < 0.5) {}
  else if (sub > 1.5) { vec2 t = texel * 0.5; e = 0.25 * (edge(vUv + vec2(-t.x, -t.y)) + edge(vUv + vec2(t.x, -t.y)) + edge(vUv + vec2(-t.x, t.y)) + edge(vUv + t)); }
  else e = edge(vUv);
  vec3 s = gradar(toS(texture2D(tC, vUv).rgb));
  gl_FragColor = vec4(mix(s, pow(s, vec3(inkG)) * inkK, e), 1.0);
}`,
  depthTest: false, depthWrite: false,
});
const post = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tintaP); q.frustumCulled = false; post.add(q); }

export function renderPersp(cam: THREE.PerspectiveCamera) {
  renderer.shadowMap.autoUpdate = false;
  scene.overrideMaterial = nmat;
  renderer.setRenderTarget(rtN); renderer.setClearColor(0x000000, 0); renderer.clear(); pasadaDeNormales(() => renderer.render(scene, cam));
  scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = true;
  renderer.setRenderTarget(rtC); renderer.setClearColor(BG, 1); renderer.clear(); renderer.render(scene, cam);
  const th = Math.tan(cam.fov * Math.PI / 360);
  tintaP.uniforms.pxk.value = 2 * th / rtN.height;
  tintaP.uniforms.tanH.value.set(th * cam.aspect, th);
  tintaP.uniforms.texel.value.set(1 / rtN.width, 1 / rtN.height);
  renderer.setRenderTarget(null); renderer.render(post, postCam);
}
