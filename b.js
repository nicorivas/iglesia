import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const V3 = THREE.Vector3, V2 = (x, y) => new THREE.Vector2(x, y);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let seed = 7;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- render ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });   // el antialias lo hace el búfer de color
const DPR = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;          // sombra de borde nítido
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.autoClear = false;

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 600);
const target = new V3(-1, 9, 1);
camera.position.copy(target).add(new V3(1, 1, 1).normalize().multiplyScalar(200));
camera.lookAt(target);
const controls = new OrbitControls(camera, canvas);
controls.target.copy(target);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minPolarAngle = 0.5; controls.maxPolarAngle = 1.32;
controls.minZoom = 0.7; controls.maxZoom = 12;
controls.screenSpacePanning = true;
controls.update();

// Luz de dibujo animado: sol tibio desde el suroeste y cielo frío, así la cara a la sombra queda azulada.
scene.add(new THREE.HemisphereLight(0xdde4ff, 0x9c8a70, 1.2));
const sun = new THREE.DirectionalLight(0xfff0d4, 2.9);
sun.position.set(-45, 80, 55); sun.target.position.set(0, 0, 0);
sun.castShadow = true;
const SHADOW = renderer.capabilities.maxTextureSize >= 8192 ? 4096 : 2048;
sun.shadow.mapSize.set(SHADOW, SHADOW);
Object.assign(sun.shadow.camera, { left: -64, right: 64, top: 64, bottom: -64, near: 10, far: 260 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xd0daff, 0.45);
fill.position.set(60, 30, -25); scene.add(fill);

// ---------- material: colores planos, caras facetadas y dibujos nítidos en espacio de mundo ----------
// Cada vértice trae su tipo de superficie (aKind), cuándo aparece y cuándo se retira (aT),
// el punto desde donde crece (aPivot) y la altura a la que lo corta la vista interior (aCut).
// Tipos: 0 liso · 1 sillería · 2 madera · 3 teja · 4 vidriera · 5 pasto · 6 tierra · 7 fuego · 8 pizarra
//        9 sillar suelto (junta en cada borde) · 10 dovela (junta solo en los extremos)
// Cómo aparece (aMode): 0 crece desde su base · 1 baja colgado, como un sillar que se asienta · 2 aparece de golpe.
// Los modos 3, 4 y 5 son los mismos, pero corren con el reloj de un detalle (uTime2) en vez del de la obra.
// Lo que empieza o termina antes de uSettle no se anima: así, al detener la obra para mirar de cerca, nada queda a medio caer.
// aCut: altura a la que lo corta la vista interior; 100 + h, recorte del muro para mirar un detalle; 200, pieza
// que el detalle reemplaza mientras dura; 300, pieza del detalle que se puede cortar por su eje (uZCut).
const U = { uTime: { value: 0 }, uCut: { value: 0 }, uSettle: { value: -1e9 }, uTime2: { value: 0 }, uDet: { value: 0 }, uHide: { value: 0 }, uZCut: { value: 1e5 } };
const HEAD_V = `
attribute float aKind; attribute vec2 aT; attribute vec3 aPivot; attribute float aCut; attribute float aMode; attribute vec3 aLocal; attribute vec3 aSize;
uniform float uTime; uniform float uCut; uniform float uSettle; uniform float uTime2; uniform float uDet; uniform float uHide; uniform float uZCut;
varying vec3 vWorld; varying vec3 vWN; varying float vKind; varying float vCutT; varying float vZC; varying vec3 vLocal; varying vec3 vSize;
float eob(float x){ float c1 = 1.70158; float c3 = c1 + 1.0; return 1.0 + c3*pow(x-1.0,3.0) + c1*pow(x-1.0,2.0); }
`;
const BEGIN_V = `
vec3 transformed = vec3(position);
bool dm = aMode > 2.5;
float tt = dm ? uTime2 : uTime, md = dm ? aMode - 3.0 : aMode;
bool hang = md > 0.5 && md < 1.5;
float pin = clamp((tt - aT.x) / (hang ? (dm ? 1.1 : 0.6) : 0.5), 0.0, 1.0);
if ((!dm && aT.x < uSettle) || md > 1.5) pin = step(aT.x, tt);
float pout = clamp((tt - aT.y) / 0.35, 0.0, 1.0);
if (!dm && aT.y < uSettle) pout = step(aT.y, tt);
float keep = 1.0 - pout*pout;
if (hang) {
  float k = 1.0 - pin;
  float sc = pin <= 0.0 ? 0.0 : clamp(pin / 0.14, 0.0, 1.0);
  vec3 r = (transformed - aPivot) * (sc * keep);
  float ang = 0.2 * k * sin(aT.x * 37.0 + k * 8.0), ca = cos(ang), sa = sin(ang);
  r.xz = vec2(ca * r.x - sa * r.z, sa * r.x + ca * r.z);
  transformed = aPivot + r;
  transformed.y += (dm ? 1.8 : 1.2) * k * k;
} else {
  float sc = (pin <= 0.0 ? 0.0 : eob(pin)) * keep;
  transformed = aPivot + (transformed - aPivot) * sc;
}
vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vWN = normalize(mat3(modelMatrix) * normal);
vKind = aKind; vLocal = aLocal; vSize = aSize;
vCutT = 1e5; vZC = 1e5;
if (aCut > 299.5) vZC = uZCut;
else if (aCut > 199.5) vCutT = uHide > 0.5 ? -1e5 : 1e5;
else if (aCut > 99.5) vCutT = aCut - 100.0 + (1.0 - uDet) * 45.0;
else if (aCut > 0.5) vCutT = aCut + (1.0 - uCut) * 45.0;
`;
// Los dibujos (juntas, tejas, plomos) son líneas de borde nítido con antialias de un píxel.
// Cuando se vuelven más finos que unos pocos píxeles se apagan, para que de lejos no hagan muaré.
const HEAD_F = `
varying vec3 vWorld; varying vec3 vWN; varying float vKind; varying float vCutT; varying float vZC; varying vec3 vLocal; varying vec3 vSize;
float h13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float lineAA(float c, float wd){ float fw = max(fwidth(c), 1e-4); float d = abs(fract(c + 0.5) - 0.5); return 1.0 - smoothstep(wd*0.5 - fw*0.6, wd*0.5 + fw*0.6, d); }
float bandAA(float f, float a, float b, float fw){ return smoothstep(a - fw, a + fw, f) * (1.0 - smoothstep(b - fw, b + fw, f)); }
float near(float c){ return 1.0 - smoothstep(0.16, 0.34, fwidth(c)); }
vec3 pat(vec3 w, vec3 n, float k){
  vec3 an = abs(n);
  vec3 tg = normalize(vec3(-n.z, 0.0, n.x) + vec3(1e-4, 0.0, 0.0));
  float hc = dot(w, tg);
  if (k > 0.5 && k < 1.5) {                                   // sillería: hiladas a soga, juntas finas
    if (an.y < 0.7) {
      float ry = w.y / 0.6, row = floor(ry), cx = hc / 1.2 + row * 0.5;
      float nr = near(ry);
      float j = max(lineAA(ry, 0.08), lineAA(cx, 0.04)) * nr;
      float tint = 1.0 + (h13(vec3(row, floor(cx), 3.0)) - 0.5) * 0.06 * nr;
      return vec3(tint * (1.0 - 0.14 * j));
    }
    float cx = w.x / 0.9, cz = w.z / 0.9 + floor(w.x / 0.9) * 0.5;
    float j = max(lineAA(cx, 0.05), lineAA(cz, 0.05)) * near(cx);
    return vec3((1.0 + (h13(vec3(floor(cx), floor(cz), 5.0)) - 0.5) * 0.05 * near(cx)) * (1.0 - 0.1 * j));
  }
  if (k > 2.5 && k < 3.5) {                                   // teja árabe: cobijas claras, canales oscuros, filas
    float u = hc / 0.44, v = w.y / 0.32, row = floor(v), col = floor(u);
    float f = fract(u), fw = fwidth(u), nr = near(u);
    float cap = bandAA(f, 0.2, 0.8, fw);
    float lit = bandAA(f, 0.2, 0.5, fw);
    float m = mix(0.8, mix(1.0, 1.1, lit), cap);
    m *= 1.0 - 0.22 * lineAA(v, 0.14) * near(v);
    m *= 1.0 + (h13(vec3(row, col, 9.0)) - 0.5) * 0.08;
    return vec3(mix(0.96, m, nr));
  }
  if (k > 3.5 && k < 4.5) {                                   // vidriera: rombos de color con plomo
    vec2 q = vec2(hc, w.y) / 0.34;
    vec2 r = vec2(q.x + q.y, q.x - q.y) * 0.7071;
    vec2 cell = floor(r);
    float hh = h13(vec3(cell, 2.0));
    vec3 c = hh < 0.3 ? vec3(0.16, 0.30, 0.72) : hh < 0.52 ? vec3(0.72, 0.16, 0.14) : hh < 0.72 ? vec3(0.92, 0.66, 0.18) : hh < 0.86 ? vec3(0.20, 0.52, 0.30) : vec3(0.48, 0.24, 0.62);
    float lead = max(lineAA(r.x, 0.16), lineAA(r.y, 0.16)) * near(r.x);
    return mix(c, vec3(0.10, 0.09, 0.13), lead);
  }
  if (k > 5.5 && k < 6.5 && an.y < 0.5) {                     // tierra: estratos de corte limpio
    float fw = fwidth(w.y);
    float s1 = smoothstep(-0.95 - fw, -0.95 + fw, w.y), s2 = smoothstep(-2.1 - fw, -2.1 + fw, w.y);
    return vec3(mix(0.74, mix(0.87, 1.0, s1), s2));
  }
  if (k > 9.5) {                                              // dovela: junta solo en sus dos extremos
    float jd = (0.5 - abs(vLocal.x)) * vSize.x, fw = fwidth(jd);
    float j = 1.0 - smoothstep(0.026 - fw * 0.6, 0.026 + fw * 0.6, jd);
    return vec3(1.0 - 0.2 * j * (1.0 - smoothstep(0.1, 0.2, fw)));
  }
  if (k > 8.5) {                                              // sillar suelto: junta fina en cada borde de la pieza
    vec3 dd = (0.5 - abs(vLocal)) * vSize;                    // distancia a cada par de caras, en metros
    float jd = dd.x + dd.y + dd.z - min(dd.x, min(dd.y, dd.z)) - max(dd.x, max(dd.y, dd.z));   // al borde más cercano de esta cara
    float fw = fwidth(jd);
    float j = 1.0 - smoothstep(0.024 - fw * 0.6, 0.024 + fw * 0.6, jd);
    return vec3(1.0 - 0.15 * j * (1.0 - smoothstep(0.1, 0.2, fw)));
  }
  if (k > 7.5) {                                              // pizarra: hiladas de lajas
    float v = w.y / 0.3, row = floor(v), u = hc / 0.38 + mod(row, 2.0) * 0.5;
    float j = max(lineAA(v, 0.12), lineAA(u, 0.06)) * near(v);
    return vec3((1.0 + (h13(vec3(row, floor(u), 4.0)) - 0.5) * 0.12) * (1.0 - 0.25 * j));
  }
  return vec3(1.0);
}
`;
const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
mat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, U);
  s.vertexShader = HEAD_V + s.vertexShader.replace('#include <begin_vertex>', BEGIN_V);
  s.fragmentShader = HEAD_F + s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n if (vWorld.y > vCutT || vWorld.z > vZC) discard;\n diffuseColor.rgb *= pat(vWorld, normalize(cross(dFdx(vWorld), dFdy(vWorld))), vKind);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (vKind > 3.5 && vKind < 4.5) totalEmissiveRadiance += diffuseColor.rgb * 0.5;\n if (vKind > 6.5 && vKind < 7.5) totalEmissiveRadiance += diffuseColor.rgb * 1.4;');
};
const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
depthMat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, U);
  s.vertexShader = HEAD_V + s.vertexShader.replace('#include <begin_vertex>', BEGIN_V);
  s.fragmentShader = 'varying vec3 vWorld; varying float vCutT; varying float vZC;\n' + s.fragmentShader.replace('void main() {', 'void main() {\n if (vWorld.y > vCutT || vWorld.z > vZC) discard;');
};

// ---------- contorno de tinta ----------
// Una pasada guarda la normal de cada cara y su profundidad; otra traza un borde donde hay un salto de
// profundidad (silueta) o un cambio fuerte de normal (pliegue). El trazo no es negro: es el mismo color
// de lo que hay debajo, más oscuro y más saturado, como la tinta de un ilustrador que repasa con el tono
// de cada cosa. Así cada pieza queda delineada con el mismo ancho a cualquier distancia.
const nmat = new THREE.ShaderMaterial({
  uniforms: U, side: THREE.DoubleSide,
  vertexShader: HEAD_V + `varying vec3 vVP;
void main(){
${BEGIN_V}
  vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
  vVP = mv.xyz; gl_Position = projectionMatrix * mv;
}`,
  fragmentShader: `varying vec3 vWorld; varying float vCutT; varying float vZC; varying vec3 vVP;
void main(){
  if (vWorld.y > vCutT || vWorld.z > vZC) discard;
  gl_FragColor = vec4(normalize(cross(dFdx(vVP), dFdy(vVP))), -vVP.z);
}`,
});
const SS = DPR < 1.5 ? 2 : 1;               // en pantallas de densidad 1 el contorno se calcula al doble y se promedia
const rtN = new THREE.WebGLRenderTarget(4, 4, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
const rtC = new THREE.WebGLRenderTarget(4, 4, { samples: 4, colorSpace: THREE.SRGBColorSpace });   // la escena, con antialias
const INK = { k: 0.78, g: 1.68 };           // tinta = color^g · k (en sRGB): más oscuro y más saturado que el original
const edgeMat = new THREE.ShaderMaterial({
  uniforms: { tN: { value: rtN.texture }, tC: { value: rtC.texture }, texel: { value: new THREE.Vector2(1, 1) }, pxw: { value: 0.1 }, wid: { value: 2 }, sub: { value: SS },
    on: { value: 1 }, inkK: { value: INK.k }, inkG: { value: INK.g } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tN; uniform sampler2D tC; uniform vec2 texel; uniform float pxw; uniform float wid; uniform float sub;
uniform float on; uniform float inkK; uniform float inkG;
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
    if (q.w - pred > pxw * wid * 1.5 + 0.06) e = 1.0;
    vec4 h = S(uv + o * 0.5 * texel);
    if (h.w < 1e4 && dot(c.xyz, h.xyz) < 0.6 && abs(h.w - c.w) < 3.0) e = max(e, 0.8);
  }
  return e;
}
vec3 toS(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){
  float e = 0.0;
  if (on > 0.5) {
    if (sub > 1.5) { vec2 t = texel * 0.5; e = 0.25 * (edge(vUv + vec2(-t.x, -t.y)) + edge(vUv + vec2(t.x, -t.y)) + edge(vUv + vec2(-t.x, t.y)) + edge(vUv + t)); }
    else e = edge(vUv);
  }
  vec3 s = toS(texture2D(tC, vUv).rgb);
  gl_FragColor = vec4(mix(s, pow(s, vec3(inkG)) * inkK, e), 1.0);
}`,
  depthTest: false, depthWrite: false,
});
const post = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), edgeMat); q.frustumCulled = false; post.add(q); }

// ---------- constructor de geometría ----------
const BOXN = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), ZERO3 = new V3();
function col(hex, jitter) {
  const c = new THREE.Color(hex);
  if (jitter) c.offsetHSL((rnd() - 0.5) * jitter * 0.15, 0, (rnd() - 0.5) * jitter);
  return c;
}
class Builder {
  constructor() { this.P = []; this.N = []; this.C = []; this.K = []; this.T = []; this.V = []; this.X = []; this.M = []; this.L = []; this.Z = []; }
  push(p, n, c, o, pv, lc = ZERO3, sz = ZERO3) {
    this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.C.push(c.r, c.g, c.b);
    this.K.push(o.kind ?? 0); this.T.push(o.t0 ?? -1e4, o.t1 ?? 1e4); this.V.push(pv.x, pv.y, pv.z); this.X.push(o.cut ?? 0);
    this.M.push(o.mode ?? 0); this.L.push(lc.x, lc.y, lc.z); this.Z.push(sz.x, sz.y, sz.z);
  }
  add(geom, m, o = {}) {
    const g = geom.index ? geom.toNonIndexed() : geom;
    const pa = g.attributes.position, na = g.attributes.normal;
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const pts = []; const bb = new THREE.Box3();
    for (let i = 0; i < pa.count; i++) { const v = new V3().fromBufferAttribute(pa, i).applyMatrix4(m); pts.push(v); bb.expandByPoint(v); }
    const pv = o.pivot || new V3((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2);
    const c = o._c || col(o.color ?? 0xffffff, o.jitter);
    const n = new V3(), sill = o.kind === 9 || o.kind === 10, sz = sill ? new V3().setFromMatrixScale(m) : ZERO3, lc = new V3();
    for (let i = 0; i < pa.count; i++) {
      n.fromBufferAttribute(na, i).applyMatrix3(nm).normalize();
      if (sill) lc.fromBufferAttribute(pa, i);
      this.push(pts[i], n, c, o, pv, sill ? lc : ZERO3, sz);
    }
  }
  tri(a, b, c, o = {}) {
    const n = new V3().subVectors(b, a).cross(new V3().subVectors(c, a)).normalize();
    const pv = o.pivot || a.clone().add(b).add(c).divideScalar(3);
    const cc = o._c || col(o.color ?? 0xffffff, o.jitter);
    this.push(a, n, cc, o, pv); this.push(b, n, cc, o, pv); this.push(c, n, cc, o, pv);
  }
  quad(a, b, c, d, o = {}) {
    const cc = o._c || col(o.color ?? 0xffffff, o.jitter);
    const pv = o.pivot || a.clone().add(b).add(c).add(d).multiplyScalar(0.25);
    this.tri(a, b, c, { ...o, _c: cc, pivot: pv }); this.tri(a, c, d, { ...o, _c: cc, pivot: pv });
  }
  geometry() {
    const g = new THREE.BufferGeometry(); const f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3)); g.setAttribute('color', f(this.C, 3));
    g.setAttribute('aKind', f(this.K, 1)); g.setAttribute('aT', f(this.T, 2)); g.setAttribute('aPivot', f(this.V, 3)); g.setAttribute('aCut', f(this.X, 1));
    g.setAttribute('aMode', f(this.M, 1)); g.setAttribute('aLocal', f(this.L, 3)); g.setAttribute('aSize', f(this.Z, 3));
    g.computeBoundingSphere(); return g;
  }
  mesh(shadow = true) {
    const m = new THREE.Mesh(this.geometry(), mat);
    m.customDepthMaterial = depthMat; m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false;
    return m;
  }
}

// ---------- ayudas ----------
const Mx = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) =>
  new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(sx, sy, sz));
const MxE = (x, y, z, rx, ry, rz, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz));
function box(b, x0, y0, z0, x1, y1, z1, o) { b.add(BOXN, Mx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0), o); }
// Viga de a a c. w es el ancho hacia o.side (si se da) y h el alto perpendicular.
function beam(b, a, c, w, h, o = {}) {      // con o.geom se usa otra pieza en vez de una caja (p. ej. RIBG)
  const d = new V3().subVectors(c, a); const L = d.length(); d.normalize();
  let side;
  if (o.side) side = o.side.clone().addScaledVector(d, -o.side.dot(d)).normalize();
  else { const up = Math.abs(d.y) > 0.95 ? new V3(1, 0, 0) : new V3(0, 1, 0); side = new V3().crossVectors(d, up).normalize(); }
  const up2 = new V3().crossVectors(side, d).normalize();
  const m = new THREE.Matrix4().makeBasis(d, up2, side); m.scale(new V3(L, h, w)); m.setPosition(a.clone().add(c).multiplyScalar(0.5));
  b.add(o.geom || BOXN, m, { ...o, pivot: o.pivot || a.clone() });
}
// perfil de nervio: ancho arriba, donde recibe la plementería, y biselado hasta una arista abajo
const RIBG = (() => {
  const sh = new THREE.Shape([V2(-0.5, 0.5), V2(-0.5, 0.05), V2(-0.24, -0.3), V2(-0.08, -0.5), V2(0.08, -0.5), V2(0.24, -0.3), V2(0.5, 0.05), V2(0.5, 0.5)]);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false });
  g.rotateY(Math.PI / 2); g.translate(-0.5, 0, 0);
  return g;
})();
// Arco apuntado equilátero normalizado: P(±1)=0 en los arranques, P(0)=1 en la clave.
const P = (s) => { s = Math.min(1, Math.abs(s)); return Math.sqrt(Math.max(0, 4 - (s + 1) * (s + 1))) / Math.sqrt(3); };
const archPts = (w, n = 12) => { const a = []; for (let i = 0; i <= n; i++) { const s = -1 + 2 * i / n; a.push(new THREE.Vector2(s * w / 2, P(s) * 0.866 * w)); } return a; };
// Coloca una figura plana (x a lo largo de d, y hacia arriba) extruida con su grosor centrado.
function placeShape(b, shape, origin, d, depth, o) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 });
  const up = new V3(0, 1, 0), n = new V3().crossVectors(d, up);
  const m = new THREE.Matrix4().makeBasis(d, up, n);
  m.setPosition(origin.clone().addScaledVector(n, -depth / 2));
  b.add(g, m, o);
}
// Cimbra: molde de madera bajo un arco (puntos del intradós), con solera, montantes y puntales al suelo.
const WOOD = 0xbb8652, WOOD2 = 0x93613b;
function cimbra(b, pts, baseY, floorY, w, t0, t1, side, x = {}) {
  const o = { color: WOOD, kind: 2, t0, t1, jitter: 0.05, side, ...x };
  const dn = new V3(0, -0.28, 0);
  for (let i = 0; i < pts.length - 1; i++) beam(b, pts[i].clone().add(dn), pts[i + 1].clone().add(dn), w, 0.2, o);
  const A = pts[0].clone().setY(baseY), Z = pts[pts.length - 1].clone().setY(baseY);
  beam(b, A, Z, w * 0.9, 0.24, { ...o, color: WOOD2 });
  for (let i = 2; i < pts.length - 2; i += 2) { const p = pts[i]; if (p.y - 0.3 > baseY + 0.2) beam(b, p.clone().setY(baseY), p.clone().add(dn), w * 0.7, 0.16, o); }
  if (floorY < baseY - 0.5) for (const f of [0.25, 0.75]) { const p = A.clone().lerp(Z, f); beam(b, p.clone().setY(floorY), p, 0.22, 0.22, { ...o, color: WOOD2 }); }
}
