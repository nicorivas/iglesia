// El dibujo de un cuadro del video: las mismas tres pasadas de la web (src/motor/render.ts), al doble de resolución, y
// una cuarta que reduce a 1080×1920 promediando de a cuatro píxeles.
//
// El contorno es el de la web medido en perspectiva. En la web la cámara es ortográfica y un píxel mide lo mismo en toda
// la imagen; aquí mide más lejos que cerca (`px = profundidad · pxk`), y la profundidad que se espera en el vecino sale
// del rayo de cada píxel y no solo de la normal, y toda la tolerancia escala con el píxel (los cambios 1 y 2 de
// version-final.md §9.2). El ancho va en píxeles del cuadro al doble: 5 son 2,5 del cuadro final. Los bordes entre
// piezas (ids) y la regla de línea por tipo (cambios 3 y 4) esperan al catálogo.
import * as THREE from 'three';
import { nmat } from '../motor/material';
import { BG, GR, GR_GLSL, pasadaDeNormales, renderer, scene } from '../motor/render';

export const ANCHO = 1080, ALTO = 1920, SUPER = 2, ASPECTO = ANCHO / ALTO;
const W2 = ANCHO * SUPER, H2 = ALTO * SUPER;

const rtN = new THREE.WebGLRenderTarget(W2, H2, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
const rtC = new THREE.WebGLRenderTarget(W2, H2, { samples: 4, colorSpace: THREE.SRGBColorSpace });
const rtO = new THREE.WebGLRenderTarget(W2, H2, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
const rtF = new THREE.WebGLRenderTarget(ANCHO, ALTO, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });

export const tinta = new THREE.ShaderMaterial({
  uniforms: { tN: { value: rtN.texture }, tC: { value: rtC.texture }, texel: { value: new THREE.Vector2(1 / W2, 1 / H2) },
    pxk: { value: 0.001 }, tanH: { value: new THREE.Vector2(0.1, 0.1) }, wid: { value: 5 }, ...GR },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tN; uniform sampler2D tC; uniform vec2 texel; uniform float pxk; uniform vec2 tanH;
uniform float wid; uniform float inkK; uniform float inkG;
${GR_GLSL}
varying vec2 vUv;
vec4 S(vec2 uv){ vec4 v = texture2D(tN, uv); return v.w <= 0.0 ? vec4(0.0, 0.0, 1.0, 1e5) : v; }
float edge(vec2 uv){
  vec4 c = S(uv);
  if (c.w > 1e4) return 0.0;
  vec2 s = (uv * 2.0 - 1.0) * tanH;                 // pendiente del rayo de este píxel, en la vista
  float nz = max(c.z - c.x * s.x - c.y * s.y, 0.25), px = c.w * pxk, e = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 dir = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0);
    vec2 o = dir * wid;
    vec4 q = S(uv + o * texel);
    float pred = c.w + (c.x * o.x + c.y * o.y) * px / nz;
    if (q.w - pred > px * (wid * 1.5 + 1.5)) e = fSil;   // toda la tolerancia en píxeles: los 6 cm fijos de la web borraban lo chico de cerca
    vec4 h = S(uv + o * 0.5 * texel);
    if (h.w < 1e4 && dot(c.xyz, h.xyz) < plieg && abs(h.w - c.w) < 3.0) e = max(e, fPlieg);
  }
  return e * (1.0 - neblina(c.w)) * lejano(c.w);
}
vec3 toS(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){
  float e = edge(vUv);
  vec3 s = gradar(toS(texture2D(tC, vUv).rgb));
  gl_FragColor = vec4(mix(s, pow(s, vec3(inkG)) * inkK, e), 1.0);
}`,
  depthTest: false, depthWrite: false,
});
// de a cuatro: con filtro lineal, muestrear justo en la esquina entre cuatro píxeles es su promedio; y da vuelta la
// imagen para que la primera fila que se lee sea la de arriba. Encima van los textos (cuadro.ts), ya a 1080×1920.
const vacia = new THREE.DataTexture(new Uint8Array(4), 1, 1); vacia.needsUpdate = true;
const reducir = new THREE.ShaderMaterial({
  uniforms: { tO: { value: rtO.texture }, tT: { value: vacia }, uT: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tO; uniform sampler2D tT; uniform float uT; varying vec2 vUv;
void main(){
  vec2 q = vec2(vUv.x, 1.0 - vUv.y);
  vec3 c = texture2D(tO, q).rgb;
  if (uT > 0.5) { vec4 t = texture2D(tT, q); c = mix(c, t.rgb, t.a); }
  gl_FragColor = vec4(c, 1.0);
}`,
  depthTest: false, depthWrite: false,
});
const plano = (m: THREE.Material) => { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return s; };
const pTinta = plano(tinta), pReducir = plano(reducir), camPost = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export const pixeles = new Uint8Array(ANCHO * ALTO * 4);
// dibuja la escena con esta cámara, pone encima los textos si los hay, y deja el cuadro en `pixeles`, fila de arriba
// primero, en RGBA
export function dibujarCuadro(cam: THREE.PerspectiveCamera, textos: THREE.Texture | null = null) {
  reducir.uniforms.tT.value = textos ?? vacia; reducir.uniforms.uT.value = textos ? 1 : 0;
  renderer.shadowMap.autoUpdate = false;
  scene.overrideMaterial = nmat;
  renderer.setRenderTarget(rtN); renderer.setClearColor(0x000000, 0); renderer.clear(); pasadaDeNormales(() => renderer.render(scene, cam));
  scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = true;
  renderer.setRenderTarget(rtC); renderer.setClearColor(BG, 1); renderer.clear(); renderer.render(scene, cam);
  const th = Math.tan(cam.fov * Math.PI / 360);
  tinta.uniforms.pxk.value = 2 * th / H2;
  tinta.uniforms.tanH.value.set(th * cam.aspect, th);
  renderer.setRenderTarget(rtO); renderer.render(pTinta, camPost);
  renderer.setRenderTarget(rtF); renderer.render(pReducir, camPost);
  renderer.readRenderTargetPixels(rtF, 0, 0, ANCHO, ALTO, pixeles);
  renderer.setRenderTarget(null);
  return pixeles;
}
