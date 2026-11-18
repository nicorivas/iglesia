import * as THREE from 'three';

// ---------- material: colores planos, caras facetadas y dibujos nítidos en espacio de mundo ----------
// Cada vértice trae su tipo de superficie (aKind), cuándo aparece y cuándo se retira (aT),
// el punto desde donde crece (aPivot) y la altura a la que lo corta la vista interior (aCut).
// Tipos: 0 liso · 1 sillería · 2 madera · 3 teja · 4 vidriera · 5 pasto · 6 tierra · 7 fuego · 8 pizarra
//        9 sillar suelto (junta en cada borde) · 10 dovela (junta solo en los extremos)
// Cómo aparece (aMode): 0 crece desde su base · 1 baja colgado, como un sillar que se asienta · 2 aparece de golpe.
// Los modos 3, 4 y 5 son los mismos, pero corren con el reloj de un detalle (uTime2) en vez del de la obra.
// Lo que empieza o termina antes de uSettle no se anima: así, al detener la obra para mirar de cerca, nada queda a medio caer.
// aCut: altura a la que lo corta la vista interior; 100 + h, recorte del muro para mirar un detalle; 200, pieza
// que el detalle de la bóveda reemplaza mientras dura; 300, pieza del detalle que se puede cortar por su eje (uZCut);
// 400 + h, pieza que el detalle del tejado reemplaza y que, fuera de él, la vista interior corta a la altura h.
// uHide dice qué detalle está reemplazando sus piezas: 1 la bóveda, 2 el tejado.
// Los mismos números, con nombre, para escribirlos en las piezas.
export const Kind = { Liso: 0, Silleria: 1, Madera: 2, Teja: 3, Vidriera: 4, Pasto: 5, Tierra: 6, Fuego: 7, Pizarra: 8, Sillar: 9, Dovela: 10 } as const;
export const Mode = { Crece: 0, Cuelga: 1, DeGolpe: 2, DetalleCrece: 3, DetalleCuelga: 4, DetalleDeGolpe: 5 } as const;
export const Cut = { recorte: (h: number) => 100 + h, Reemplazada: 200, Eje: 300, tejado: (h: number) => 400 + h } as const;
export const U = { uTime: { value: 0 }, uCut: { value: 0 }, uSettle: { value: -1e9 }, uTime2: { value: 0 }, uDet: { value: 0 }, uHide: { value: 0 }, uZCut: { value: 1e5 } };
export const HEAD_V = `
attribute float aKind; attribute vec2 aT; attribute vec3 aPivot; attribute float aCut; attribute float aMode; attribute vec3 aLocal; attribute vec3 aSize;
uniform float uTime; uniform float uCut; uniform float uSettle; uniform float uTime2; uniform float uDet; uniform float uHide; uniform float uZCut;
varying vec3 vWorld; varying vec3 vWN; varying float vKind; varying float vCutT; varying float vZC; varying vec3 vLocal; varying vec3 vSize;
float eob(float x){ float c1 = 1.70158; float c3 = c1 + 1.0; return 1.0 + c3*pow(x-1.0,3.0) + c1*pow(x-1.0,2.0); }
`;
export const BEGIN_V = `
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
if (aCut > 399.5) vCutT = abs(uHide - 2.0) < 0.5 ? -1e5 : aCut - 400.0 + (1.0 - uCut) * 45.0;
else if (aCut > 299.5) vZC = uZCut;
else if (aCut > 199.5) vCutT = abs(uHide - 1.0) < 0.5 ? -1e5 : 1e5;
else if (aCut > 99.5) vCutT = aCut - 100.0 + (1.0 - uDet) * 45.0;
else if (aCut > 0.5) vCutT = aCut + (1.0 - uCut) * 45.0;
`;
// Los dibujos (juntas, tejas, plomos) son líneas de borde nítido con antialias de un píxel.
// Cuando se vuelven más finos que unos pocos píxeles se apagan, para que de lejos no hagan muaré.
export const HEAD_F = `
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
    vec3 bt = normalize(cross(n, tg));                        // a lo largo del faldón: una hilada cada 0,31 m
    float u = hc / 0.44, v = dot(w, bt) / 0.31, row = floor(v), col = floor(u);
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
export const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
mat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, U);
  s.vertexShader = HEAD_V + s.vertexShader.replace('#include <begin_vertex>', BEGIN_V);
  s.fragmentShader = HEAD_F + s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n if (vWorld.y > vCutT || vWorld.z > vZC) discard;\n diffuseColor.rgb *= pat(vWorld, normalize(cross(dFdx(vWorld), dFdy(vWorld))), vKind);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (vKind > 3.5 && vKind < 4.5) totalEmissiveRadiance += diffuseColor.rgb * 0.5;\n if (vKind > 6.5 && vKind < 7.5) totalEmissiveRadiance += diffuseColor.rgb * 1.4;');
};
export const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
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
export const nmat = new THREE.ShaderMaterial({
  uniforms: U, side: THREE.DoubleSide,
  vertexShader: HEAD_V + `#include <skinning_pars_vertex>
varying vec3 vVP;
void main(){
${BEGIN_V}
#include <skinbase_vertex>
#include <skinning_vertex>
  vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
  vVP = mv.xyz; gl_Position = projectionMatrix * mv;
}`,
  fragmentShader: `varying vec3 vWorld; varying float vCutT; varying float vZC; varying vec3 vVP;
void main(){
  if (vWorld.y > vCutT || vWorld.z > vZC) discard;
  gl_FragColor = vec4(normalize(cross(dFdx(vVP), dFdy(vVP))), -vVP.z);
}`,
});
