import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ---------- render ----------
import { U, nmat } from './material';
import { V3 } from './util';

import { E } from '../estado';
export const canvas = document.getElementById('c');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });   // el antialias lo hace el búfer de color
export const DPR = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;          // sombra de borde nítido
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.autoClear = false;

export const scene = new THREE.Scene();
export const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 600);
export const target = new V3(-1, 9, 1);
camera.position.copy(target).add(new V3(1, 1, 1).normalize().multiplyScalar(200));
camera.lookAt(target);
export const controls = new OrbitControls(camera, canvas);
controls.target.copy(target);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minPolarAngle = 0.5; controls.maxPolarAngle = 1.32;
controls.minZoom = 0.7; controls.maxZoom = 12;
controls.screenSpacePanning = true;
controls.update();

// Luz de dibujo animado: sol tibio desde el suroeste y cielo frío, así la cara a la sombra queda azulada.
scene.add(new THREE.HemisphereLight(0xdde4ff, 0x9c8a70, 1.2));
export const sun = new THREE.DirectionalLight(0xfff0d4, 2.9);
sun.position.set(-45, 80, 55); sun.target.position.set(0, 0, 0);
sun.castShadow = true;
export const SHADOW = renderer.capabilities.maxTextureSize >= 8192 ? 4096 : 2048;
sun.shadow.mapSize.set(SHADOW, SHADOW);
Object.assign(sun.shadow.camera, { left: -64, right: 64, top: 64, bottom: -64, near: 10, far: 260 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
export const fill = new THREE.DirectionalLight(0xd0daff, 0.45);
fill.position.set(60, 30, -25); scene.add(fill);

// lo que se mueve (gente, grúa, carretas, detalles) cuelga de este grupo
export const dynamic = new THREE.Group(); scene.add(dynamic);

// ---------- contorno de tinta: pasada de normales y composición ----------
export const SS = DPR < 1.5 ? 2 : 1;               // en pantallas de densidad 1 el contorno se calcula al doble y se promedia
export const rtN = new THREE.WebGLRenderTarget(4, 4, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
export const rtC = new THREE.WebGLRenderTarget(4, 4, { samples: 4, colorSpace: THREE.SRGBColorSpace });   // la escena, con antialias
export const INK = { k: 0.78, g: 1.68 };           // tinta = color^g · k (en sRGB): más oscuro y más saturado que el original
// Lo que el panel «Render» del visor ajusta en la composición (src/visor/ajustes.ts). Los valores de partida son los de
// siempre, y la gradación (exposición, contraste, saturación, calidez) solo corre con grado en 1: la web no la prende.
// Los contornos (este, el de perspectiva del visor y el del video) comparten estos mismos objetos.
export const GR = { inkK: { value: INK.k }, inkG: { value: INK.g }, fSil: { value: 1 }, fPlieg: { value: 0.8 }, plieg: { value: 0.6 },
  grado: { value: 0 }, expo: { value: 1 }, contr: { value: 1 }, satu: { value: 1 }, calid: { value: 0 },
  niebla: U.uNiebla, nieblaL: U.uNieblaL,         // la atmósfera (material.ts): el contorno se apaga con ella
  // y de dónde a dónde se apaga el contorno de lo lejano, en metros de profundidad (los episodios: apariencia.ts,
  // atmosfera; la web, nunca)
  tintaLejos: { value: new THREE.Vector2(1e9, 2e9) } };
export const GR_GLSL = `uniform float fSil; uniform float fPlieg; uniform float plieg; uniform vec4 niebla; uniform vec2 nieblaL; uniform vec2 tintaLejos;
float lejano(float w){ return 1.0 - smoothstep(tintaLejos.x, tintaLejos.y, w); }
float neblina(float w){ float x = max(0.0, w - niebla.x); return niebla.w > 0.5 ? 1.0 - (1.0 - niebla.z * (1.0 - exp(-x / niebla.y))) * (1.0 - nieblaL.y * (1.0 - exp(-x / nieblaL.x))) : 0.0; }
uniform float grado; uniform float expo; uniform float contr; uniform float satu; uniform float calid;
vec3 gradar(vec3 s){
  if (grado < 0.5) return s;
  s *= expo;
  s = (s - 0.5) * contr + 0.5;
  s = mix(vec3(dot(s, vec3(0.2126, 0.7152, 0.0722))), s, satu);
  s *= vec3(1.0 + calid * 0.07, 1.0 + calid * 0.01, 1.0 - calid * 0.08);
  return clamp(s, 0.0, 1.0);
}
`;
export const edgeMat = new THREE.ShaderMaterial({
  uniforms: { tN: { value: rtN.texture }, tC: { value: rtC.texture }, texel: { value: new THREE.Vector2(1, 1) }, pxw: { value: 0.1 }, wid: { value: 2 }, sub: { value: SS },
    on: { value: 1 }, ...GR },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tN; uniform sampler2D tC; uniform vec2 texel; uniform float pxw; uniform float wid; uniform float sub;
uniform float on; uniform float inkK; uniform float inkG;
${GR_GLSL}
varying vec2 vUv;
vec4 S(vec2 uv){ vec4 v = texture2D(tN, uv); return v.w <= 0.0 ? vec4(0.0, 0.0, 1.0, 1e5) : v; }
float edge(vec2 uv){
  vec4 c = S(uv);
  if (c.w > 1e4) return 0.0;
  float e = 0.0, nz = max(c.z, 0.25);
  for (int i = 0; i < 4; i++) {
    vec2 dir = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0);
    vec2 o = dir * wid;
    vec4 q = S(uv + o * texel);
    float pred = c.w + (c.x * o.x + c.y * o.y) * pxw / nz;
    if (q.w - pred > pxw * wid * 1.5 + 0.06) e = fSil;
    vec4 h = S(uv + o * 0.5 * texel);
    if (h.w < 1e4 && dot(c.xyz, h.xyz) < plieg && abs(h.w - c.w) < 3.0) e = max(e, fPlieg);
  }
  return e * (1.0 - neblina(c.w));
}
vec3 toS(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){
  float e = 0.0;
  if (on > 0.5) {
    if (sub > 1.5) { vec2 t = texel * 0.5; e = 0.25 * (edge(vUv + vec2(-t.x, -t.y)) + edge(vUv + vec2(t.x, -t.y)) + edge(vUv + vec2(-t.x, t.y)) + edge(vUv + t)); }
    else e = edge(vUv);
  }
  vec3 s = gradar(toS(texture2D(tC, vUv).rgb));
  gl_FragColor = vec4(mix(s, pow(s, vec3(inkG)) * inkK, e), 1.0);
}`,
  depthTest: false, depthWrite: false,
});
export const post = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), edgeMat); q.frustumCulled = false; post.add(q); }

// Lo que se dibuja sin contorno de tinta (la lluvia: Nico, 2-dic, «a veces parpadea y se ve rara»): hilos de un píxel o
// dos que el contorno oscurecía enteros y que, al moverse, aparecían y desaparecían). En la pasada de normales se esconden.
export const SIN_TINTA: THREE.Object3D[] = [];
export function pasadaDeNormales(dibujar: () => void) {
  const antes = SIN_TINTA.map((o) => o.visible);
  for (const o of SIN_TINTA) o.visible = false;
  dibujar();
  SIN_TINTA.forEach((o, i) => { o.visible = antes[i]; });
}

// color de fondo de la página, que la escena usa al limpiar
export const BG = new THREE.Color();
// tres pasadas: normales y profundidad para el contorno, la escena con sus sombras, y la composición con el trazo
export function render() {
  renderer.shadowMap.autoUpdate = false;
  scene.overrideMaterial = nmat;
  renderer.setRenderTarget(rtN); renderer.setClearColor(0x000000, 0); renderer.clear(); pasadaDeNormales(() => renderer.render(scene, camera));
  scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = true;
  renderer.setRenderTarget(rtC); renderer.setClearColor(BG, 1); renderer.clear(); renderer.render(scene, camera);
  edgeMat.uniforms.pxw.value = (camera.top - camera.bottom) / camera.zoom / rtN.height; edgeMat.uniforms.on.value = E.edgesOn ? 1 : 0;
  renderer.setRenderTarget(null); renderer.render(post, postCam);
}
