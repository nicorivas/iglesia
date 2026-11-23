import * as THREE from 'three';

// ---------- material: colores planos, caras facetadas y dibujos nítidos en espacio de mundo ----------
// Cada vértice trae su tipo de superficie (aKind), cuándo aparece y cuándo se retira (aT),
// el punto desde donde crece (aPivot) y la altura a la que lo corta la vista interior (aCut).
// Tipos: 0 liso · 1 sillería · 2 madera · 3 teja · 4 vidriera · 5 pasto · 6 tierra · 7 fuego · 8 pizarra
//        9 sillar suelto (junta en cada borde) · 10 dovela (junta solo en los extremos)
//        11, 12, 13 y 14, solo de la serie: sillería en hiladas de 40 cm, hiladas de teja, losas de suelo y vidrio blanco
// Cómo aparece (aMode): 0 crece desde su base · 1 baja colgado, como un sillar que se asienta · 2 aparece de golpe.
// Los modos 3, 4 y 5 son los mismos, pero corren con el reloj de un detalle (uTime2) en vez del de la obra.
// Lo que empieza o termina antes de uSettle no se anima: así, al detener la obra para mirar de cerca, nada queda a medio caer.
// aCut: altura a la que lo corta la vista interior; 100 + h, recorte del muro para mirar un detalle; 200, pieza
// que el detalle de la bóveda reemplaza mientras dura; 300, pieza del detalle que se puede cortar por su eje (uZCut);
// 400 + h, pieza que el detalle del tejado reemplaza y que, fuera de él, la vista interior corta a la altura h.
// uHide dice qué detalle está reemplazando sus piezas: 1 la bóveda, 2 el tejado.
// Los mismos números, con nombre, para escribirlos en las piezas.
export const Kind = { Liso: 0, Silleria: 1, Madera: 2, Teja: 3, Vidriera: 4, Pasto: 5, Tierra: 6, Fuego: 7, Pizarra: 8, Sillar: 9, Dovela: 10, SilleriaSerie: 11, TejaSerie: 12, Losas: 13, VidrioBlanco: 14 } as const;
export const Mode = { Crece: 0, Cuelga: 1, DeGolpe: 2, DetalleCrece: 3, DetalleCuelga: 4, DetalleDeGolpe: 5 } as const;
export const Cut = { recorte: (h: number) => 100 + h, Reemplazada: 200, Eje: 300, tejado: (h: number) => 400 + h } as const;
export const U = { uTime: { value: 0 }, uCut: { value: 0 }, uSettle: { value: -1e9 }, uTime2: { value: 0 }, uDet: { value: 0 }, uHide: { value: 0 }, uZCut: { value: 1e5 },
  uSec: { value: 0 }, uSecN: { value: new THREE.Vector2(0, 1) }, uSecD: { value: 0 }, uPoche: { value: 0 }, uPocheTinte: { value: 0 }, uSecPieza: { value: 0 }, uSesgo: { value: 0 } };
// El orden fijo de las caras que se pisan (solo la serie; la web lo deja en 0). Dos caras de piezas distintas en el mismo
// plano pelean por el píxel, y al mover la cámara se ve una y otra alternándose. Cada pieza trae su número (aPieza, del
// Builder) y se acerca a la cámara (pieza mod 16) escalones de uSesgo, medidos en el búfer de profundidad (como el
// polygonOffset de WebGL, pero por pieza): así gana siempre la misma, a cualquier distancia, y el corrimiento es parejo
// en todo el triángulo aunque sea enorme. Un escalón son 4 pasos del búfer de 24 bits.
export function sesgo(on = true) { U.uSesgo.value = on ? 4 / 8388608 : 0; }
// La sección (solo la serie): con uSec en 1, las piezas de la iglesia (aCut entre 1 y 99) se cortan con un plano vertical,
// de normal uSecN en planta, a la distancia uSecD del origen; la web nunca la prende. Con uPoche en 1, lo que queda cortado
// (en planta o en sección) se rellena: la cara de atrás de una pieza maciza cortada se pinta de un color plano, como el
// poché de un plano de arquitecto. Con uPocheTinte en 1 (el taller del visor), el relleno toma el color de cada pieza,
// oscurecido. Con uSecPieza en 1 (los objetos del taller), la planta y la sección no cortan las piezas: quitan las que
// quedan del otro lado (por su punto de apoyo), como una maqueta desarmada, y se ven las piezas enteras.
export const HEAD_V = `
attribute float aKind; attribute vec2 aT; attribute vec3 aPivot; attribute float aCut; attribute float aMode; attribute vec3 aLocal; attribute vec3 aSize; attribute float aPieza;
uniform float uSesgo; uniform float uSecPieza; uniform vec2 uSecN;
uniform float uTime; uniform float uCut; uniform float uSettle; uniform float uTime2; uniform float uDet; uniform float uHide; uniform float uZCut; uniform float uSec; uniform float uSecD; uniform float uPoche;
varying vec3 vWorld; varying vec3 vWN; varying float vKind; varying float vCutT; varying float vZC; varying vec3 vLocal; varying vec3 vSize; varying float vSec; varying float vPoche;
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
bool porPieza = uSecPieza > 0.5 && aCut > 0.5 && aCut < 99.5;
if (porPieza && (aPivot.y > aCut + (1.0 - uCut) * 45.0 || (uSec > 0.5 && dot(aPivot.xz, uSecN) > uSecD))) transformed = aPivot;
vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vWN = normalize(mat3(modelMatrix) * normal);
vKind = aKind; vLocal = aLocal; vSize = aSize;
vCutT = 1e5; vZC = 1e5;
if (aCut > 399.5) vCutT = abs(uHide - 2.0) < 0.5 ? -1e5 : aCut - 400.0 + (1.0 - uCut) * 45.0;
else if (aCut > 299.5) vZC = uZCut;
else if (aCut > 199.5) vCutT = abs(uHide - 1.0) < 0.5 ? -1e5 : 1e5;
else if (aCut > 99.5) vCutT = aCut - 100.0 + (1.0 - uDet) * 45.0;
else if (aCut > 0.5) vCutT = porPieza ? 1e5 : aCut + (1.0 - uCut) * 45.0;
vSec = (aCut > 0.5 && aCut < 99.5 && !porPieza) ? uSecD + (1.0 - uSec) * 1e5 : 1e5;
float escalon = mod(aPieza, 16.0);
vPoche = (uPoche > 0.5 && aCut > 0.5 && aCut < 99.5 && (uCut > 0.01 || uSec > 0.5) && (aKind < 0.5 || (aKind > 4.5 && aKind < 6.5) || (aKind > 8.5 && aKind < 11.5))) ? 1.0 : 0.0;
`;
// el orden fijo de las caras que se pisan (ver uSesgo); vVP, la profundidad del contorno, no cambia
const SESGO = 'gl_Position.z -= escalon * uSesgo * gl_Position.w;';
// Los dibujos (juntas, tejas, plomos) son líneas de borde nítido con antialias de un píxel.
// Cuando se vuelven más finos que unos pocos píxeles se apagan, para que de lejos no hagan muaré.
export const HEAD_F = `
varying vec3 vWorld; varying vec3 vWN; varying float vKind; varying float vCutT; varying float vZC; varying vec3 vLocal; varying vec3 vSize; varying float vSec; varying float vPoche; uniform vec2 uSecN; uniform float uPocheTinte;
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
  if (k > 10.5 && k < 11.5) {                                 // sillería de la serie: hiladas de 40 cm, a tamaño real (la web no la usa)
    if (an.y < 0.7) {
      float ry = w.y / 0.4, row = floor(ry), cx = hc / 0.8 + row * 0.5;
      float nr = near(ry);
      float j = max(lineAA(ry, 0.07), lineAA(cx, 0.035)) * nr;
      float tint = 1.0 + (h13(vec3(row, floor(cx), 3.0)) - 0.5) * 0.07 * nr;
      return vec3(tint * (1.0 - 0.13 * j));
    }
    return vec3(1.0);
  }
  if (k > 11.5 && k < 12.5) {                                 // teja de la serie: canal y cobija van en la geometría; aquí,
    float v = vLocal.y, row = floor(v), nr = near(v);         // las hiladas y el tono de cada teja (aLocal: tejas e hiladas)
    float m = 1.0 - 0.22 * lineAA(v, 0.12) * nr;
    m *= 1.0 + (h13(vec3(row, floor(vLocal.x), 9.0)) - 0.5) * 0.18 * nr;
    return vec3(m);
  }
  if (k > 13.5 && k < 14.5) {                                 // vidrio blanco: rombos casi incoloros, cada uno de su tono, con plomo
    vec2 q = vec2(hc, w.y) / 0.16;
    vec2 r = vec2(q.x + q.y, q.x - q.y) * 0.7071;
    float hh = h13(vec3(floor(r), 7.0));
    vec3 c = vec3(0.80, 0.86, 0.80) + vec3(-0.03, 0.0, 0.04) * hh + (hh - 0.5) * 0.06;
    float lead = max(lineAA(r.x, 0.14), lineAA(r.y, 0.14)) * near(r.x);
    return mix(c, vec3(0.20, 0.20, 0.24), lead);
  }
  if (k > 12.5 && k < 13.5) {                                 // losas del suelo: cuadrícula de 0,9 m a junta corrida
    float cx = w.x / 0.9, cz = w.z / 0.6 + floor(w.x / 0.9) * 0.5;
    float j = max(lineAA(cx, 0.04), lineAA(cz, 0.05)) * near(cx);
    return vec3((1.0 + (h13(vec3(floor(cx), floor(cz), 6.0)) - 0.5) * 0.08 * near(cx)) * (1.0 - 0.16 * j));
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
  s.vertexShader = HEAD_V + s.vertexShader.replace('#include <begin_vertex>', BEGIN_V).replace('#include <project_vertex>', '#include <project_vertex>\n' + SESGO);
  s.fragmentShader = HEAD_F + s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n if (vWorld.y > vCutT || vWorld.z > vZC || dot(vWorld.xz, uSecN) > vSec) discard;\n diffuseColor.rgb *= pat(vWorld, normalize(cross(dFdx(vWorld), dFdy(vWorld))), vKind);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (vPoche > 0.5 && !gl_FrontFacing) { totalEmissiveRadiance = mix(vec3(0.30, 0.17, 0.085), diffuseColor.rgb * 0.58, uPocheTinte); diffuseColor.rgb = vec3(0.0); }\n if (vKind > 3.5 && vKind < 4.5) totalEmissiveRadiance += diffuseColor.rgb * 0.5;\n if (vKind > 13.5 && vKind < 14.5) totalEmissiveRadiance += diffuseColor.rgb * 0.3;\n if (vKind > 6.5 && vKind < 7.5) totalEmissiveRadiance += diffuseColor.rgb * 1.4;');
};
export const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
depthMat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, U);
  s.vertexShader = HEAD_V + s.vertexShader.replace('#include <begin_vertex>', BEGIN_V);
  s.fragmentShader = 'varying vec3 vWorld; varying float vCutT; varying float vZC; varying float vSec; uniform vec2 uSecN;\n' + s.fragmentShader.replace('void main() {', 'void main() {\n if (vWorld.y > vCutT || vWorld.z > vZC || dot(vWorld.xz, uSecN) > vSec) discard;');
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
  ${SESGO}
}`,
  fragmentShader: `varying vec3 vWorld; varying float vCutT; varying float vZC; varying vec3 vVP; varying float vSec; uniform vec2 uSecN;
void main(){
  if (vWorld.y > vCutT || vWorld.z > vZC || dot(vWorld.xz, uSecN) > vSec) discard;
  gl_FragColor = vec4(normalize(cross(dFdx(vVP), dFdy(vVP))), -vVP.z);
}`,
});
