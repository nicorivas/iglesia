import * as THREE from 'three';

// ---------- material: colores planos, caras facetadas y dibujos nítidos en espacio de mundo ----------
// Cada vértice trae su tipo de superficie (aKind), cuándo aparece y cuándo se retira (aT),
// el punto desde donde crece (aPivot) y la altura a la que lo corta la vista interior (aCut).
// Tipos: 0 liso · 1 sillería · 2 madera · 3 teja · 4 vidriera · 5 pasto · 6 tierra · 7 fuego · 8 pizarra
//        9 sillar suelto (junta en cada borde) · 10 dovela (junta solo en los extremos)
//        11, 12, 13 y 14, solo de la serie: sillería en hiladas de 40 cm, hiladas de teja, losas de suelo y vidrio blanco
//        15 lejos · 16 agua · 17 y 18, solo de la serie: pasto y tierra pisada con manchas · 19 copa de árbol · 20 campo
// Cómo aparece (aMode): 0 crece desde su base · 1 baja colgado, como un sillar que se asienta · 2 aparece de golpe.
// Los modos 3, 4 y 5 son los mismos, pero corren con el reloj de un detalle (uTime2) en vez del de la obra.
// Lo que empieza o termina antes de uSettle no se anima: así, al detener la obra para mirar de cerca, nada queda a medio caer.
// aCut: altura a la que lo corta la vista interior; 100 + h, recorte del muro para mirar un detalle; 200, pieza
// que el detalle de la bóveda reemplaza mientras dura; 300, pieza del detalle que se puede cortar por su eje (uZCut);
// 400 + h, pieza que el detalle del tejado reemplaza y que, fuera de él, la vista interior corta a la altura h.
// uHide dice qué detalle está reemplazando sus piezas: 1 la bóveda, 2 el tejado.
// Los mismos números, con nombre, para escribirlos en las piezas.
export const Kind = { Liso: 0, Silleria: 1, Madera: 2, Teja: 3, Vidriera: 4, Pasto: 5, Tierra: 6, Fuego: 7, Pizarra: 8, Sillar: 9, Dovela: 10, SilleriaSerie: 11, TejaSerie: 12, Losas: 13, VidrioBlanco: 14, Lejos: 15, Agua: 16, PastoSerie: 17, SueloSerie: 18, Copa: 19, Campo: 20, Ladera: 21, Mamposteria: 22 } as const;   // Lejos: el país de lejos (serie/pais.ts), con la luz de sus laderas y lo que hay encima pintado (pais); Agua: la lluvia, casi sin sombra propia (un hilo de agua no tiene cara a la sombra)
// PastoSerie y SueloSerie: el pasto y la tierra pisada de la serie, con sus manchas (la web sigue con Pasto y Tierra, lisos)
// Copa: el follaje de los árboles de la serie, que se ilumina con la normal de sus vértices (no la de la cara) y en bandas
// Campo: una haza de la tierra de alrededor, con sus surcos o su rastrojo en rayas; la dirección y el paso de las rayas
// van en la normal de sus vértices (que el campo, plano, no usa para la luz): (cos a, paso, sin a)
// Ladera: las lomas de la tierra de alrededor, con las manchas del pasto y la luz suave de la normal de sus vértices
// Mamposteria: la piedra de la cerca (muralla.ts), en mampuestos grandes de lados torcidos con su junta, y la humedad al pie
export const Mode = { Crece: 0, Cuelga: 1, DeGolpe: 2, DetalleCrece: 3, DetalleCuelga: 4, DetalleDeGolpe: 5 } as const;
export const Cut = { recorte: (h: number) => 100 + h, Reemplazada: 200, Eje: 300, tejado: (h: number) => 400 + h } as const;
const VACIA = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); VACIA.needsUpdate = true;
export const U = { uTime: { value: 0 }, uCut: { value: 0 }, uSettle: { value: -1e9 }, uTime2: { value: 0 }, uDet: { value: 0 }, uHide: { value: 0 }, uZCut: { value: 1e5 },
  uSec: { value: 0 }, uSecN: { value: new THREE.Vector2(0, 1) }, uSecD: { value: 0 }, uPoche: { value: 0 }, uPocheTinte: { value: 0 }, uSecPieza: { value: 0 }, uSesgo: { value: 0 },
  // la atmósfera (apariencia.ts, atmosfera): desde dónde, en cuántos metros, hasta cuánto y si está; y su color
  uNiebla: { value: new THREE.Vector4(0, 1, 0, 0) }, uNieblaColor: { value: new THREE.Vector3(1, 1, 1) },
  // y la de los kilómetros, que se suma a la de cerca: en cuántos metros, hasta cuánto y su color, más azul y más oscuro
  // que el cielo (el país de lejos, pais.ts: los montes lejanos se ven azules contra el cielo, no se borran en él)
  uNieblaL: { value: new THREE.Vector2(20000, 0) }, uNieblaLC: { value: new THREE.Vector3(1, 1, 1) },
  // el cielo de los planos con horizonte (serie/apariencia.ts, atmosfera; CIELO_GLSL): si está, la altura y el ancho de
  // la franja rosa del alba y su fuerza, la fuerza de la sombra de la tierra; sus colores, y hacia dónde está el sol. Y
  // la neblina baja: en cuántos metros de distancia, hasta qué altura, hasta cuánto y si está
  uCielo: { value: new THREE.Vector4(0, 0.12, 0.07, 0) }, uCielo2: { value: new THREE.Vector4(0, 0, 0, 0) },
  uCZen: { value: new THREE.Vector3(0.5, 0.6, 0.8) }, uCHor: { value: new THREE.Vector3(0.8, 0.8, 0.85) }, uCSol: { value: new THREE.Vector3(1, 0.85, 0.7) },
  uCFranja: { value: new THREE.Vector3(0.9, 0.6, 0.6) }, uCSombra: { value: new THREE.Vector3(0.5, 0.55, 0.7) }, uSolDir: { value: new THREE.Vector3(0, 1, 0) },
  uNieblaB: { value: new THREE.Vector4(2000, 30, 0, 0) },
  // los caminos (serie/pueblo/caminos.ts): el campo de distancias fino (la maqueta) y el grueso (todo), dónde está cada
  // uno, cuántos metros cubre su codificación, si están, y el color de la tierra de los caminos sobre el pasto
  uCamF: { value: VACIA }, uCamG: { value: VACIA }, uCamFB: { value: new THREE.Vector4(0, 0, 1, 1) }, uCamGB: { value: new THREE.Vector4(0, 0, 1, 1) },
  uCamR: { value: new THREE.Vector2(2, 4) }, uCamOn: { value: 0 }, uSenda: { value: new THREE.Vector3(0.6, 0.5, 0.3) },
  // los suelos de tierra sobre el pasto (caminos.ts, tierra): distancia y color, en la textura fina
  uSueF: { value: VACIA }, uSueOn: { value: 0 } };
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
varying vec3 vWorld; varying vec3 vWN; varying float vKind; varying float vCutT; varying float vZC; varying vec3 vLocal; varying vec3 vSize; varying float vSec; varying float vPoche; varying float vVista; varying float vPie;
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
// El cielo (Nico, 4-dic: «¿cómo crees que se podría manejar en general esta vista?»): un degradé del horizonte al cenit,
// más cálido del lado del sol; en el alba, del lado contrario, la franja rosa (el cinturón de Venus) y debajo, a ras del
// horizonte, la sombra de la tierra, azul gris. Lo usa la cúpula del cielo (apariencia.ts) y la atmósfera: lo de lejos se
// aclara hacia el color del horizonte en esa dirección, no hacia un color fijo.
export const CIELO_GLSL = `
uniform vec4 uCielo; uniform vec4 uCielo2; uniform vec3 uCZen; uniform vec3 uCHor; uniform vec3 uCSol; uniform vec3 uCFranja; uniform vec3 uCSombra; uniform vec3 uSolDir;
vec3 cieloEn(vec3 d){
  float el = asin(clamp(d.y, -1.0, 1.0));
  vec2 h = normalize(d.xz + vec2(1e-5)), hs = normalize(uSolDir.xz + vec2(1e-5));
  float cs = dot(h, hs), haciaSol = 0.5 + 0.5 * cs, contra = smoothstep(0.1, -0.7, cs);
  vec3 hor = mix(uCHor, uCSol, haciaSol * haciaSol * haciaSol);
  vec3 c = mix(hor, uCZen, pow(smoothstep(0.0, 1.2, max(el, 0.0)), 0.6));
  c = mix(c, uCFranja, exp(-pow((el - uCielo.y) / uCielo.z, 2.0)) * contra * uCielo.w);
  c = mix(c, uCSombra, (1.0 - smoothstep(0.0, uCielo.y * 0.75, el)) * contra * uCielo2.x);
  c += uCSol * pow(max(dot(d, uSolDir), 0.0), 12.0) * 0.35;
  return c;
}
vec3 horizonteEn(vec3 d){ return cieloEn(normalize(vec3(d.x, 0.01, d.z))); }
`;
// Los dibujos (juntas, tejas, plomos) son líneas de borde nítido con antialias de un píxel.
// Cuando se vuelven más finos que unos pocos píxeles se apagan, para que de lejos no hagan muaré.
export const HEAD_F = `
varying vec3 vWorld; varying vec3 vWN; varying float vKind; varying float vCutT; varying float vZC; varying vec3 vLocal; varying vec3 vSize; varying float vSec; varying float vPoche; uniform vec2 uSecN; uniform float uPocheTinte;
varying float vVista; varying float vPie; uniform vec4 uNiebla; uniform vec2 uNieblaL; uniform vec3 uNieblaColor; uniform vec3 uNieblaLC; uniform vec4 uNieblaB;
${CIELO_GLSL}
uniform sampler2D uCamF; uniform sampler2D uCamG; uniform vec4 uCamFB; uniform vec4 uCamGB; uniform vec2 uCamR; uniform float uCamOn; uniform vec3 uSenda;
uniform sampler2D uSueF; uniform float uSueOn;
float h13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float lineAA(float c, float wd){ float fw = max(fwidth(c), 1e-4); float d = abs(fract(c + 0.5) - 0.5); return 1.0 - smoothstep(wd*0.5 - fw*0.6, wd*0.5 + fw*0.6, d); }
float bandAA(float f, float a, float b, float fw){ return smoothstep(a - fw, a + fw, f) * (1.0 - smoothstep(b - fw, b + fw, f)); }
float near(float c){ return 1.0 - smoothstep(0.16, 0.34, fwidth(c)); }
// Las manchas del suelo de la serie (Nico, 3-dic, con un mapa ilustrado de referencia: «lo que más tendríamos que
// mejorar es la textura de los pastos y las calles»): un ruido suave en el plano, cortado en tres tonos planos de borde
// nítido, como manchas de acuarela recortadas; nada de degradé. Cada escala se apaga cuando de lejos una mancha ocupa
// pocos píxeles (lejos), para que no hierva.
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h13(vec3(i, 41.0)), h13(vec3(i + vec2(1.0, 0.0), 41.0)), f.x), mix(h13(vec3(i + vec2(0.0, 1.0), 41.0)), h13(vec3(i + 1.0, 41.0)), f.x), f.y); }
float fbm(vec2 p){ return 0.6 * vn(p) + 0.28 * vn(p * 2.3 + 17.7) + 0.12 * vn(p * 5.1 - 9.3); }
float lejos(vec2 q){ vec2 d = fwidth(q); return 1.0 - smoothstep(0.08, 0.22, max(d.x, d.y)); }
vec3 tonos(float v, float a, float b, vec3 osc, vec3 cla){ float fw = max(fwidth(v), 1e-4) * 0.7;
  return mix(mix(osc, vec3(1.0), smoothstep(a - fw, a + fw, v)), cla, smoothstep(b - fw, b + fw, v)); }
float mancha(float v, float a){ float fw = max(fwidth(v), 1e-4) * 0.7; return smoothstep(a - fw, a + fw, v); }
// La luz de las copas (Nico, 3-dic: «los árboles no funcionan tan bien con polígonos tan marcados… que se vean algo como
// la ilustración: con sombras y luces y un borde marcado»): con la normal suave de cada vértice (la del racimo mezclada
// con la de la copa entera, arboles.ts) y en tres bandas planas de borde nítido, como un dibujo: lo que da al sol, el medio
// tono y lo que queda a la sombra.
bool esCopa(){ return vKind > 18.5 && vKind < 19.5; }
bool esSuave(){ return esCopa() || (vKind > 20.5 && vKind < 21.5) || (vKind > 14.5 && vKind < 15.5); }
// de lejos (de los 50 a los 160 m), el borde entre la luz y la sombra de una copa se quiebra en matas de hojas de un
// metro: liso, cruzaba todas las copas con la misma diagonal, y cada una parecía de polígonos y ladeada para el mismo
// lado (Nico, 4-dic). De cerca, las bandas como siempre
float copaLejos(){ float lj = smoothstep(50.0, 160.0, distance(vWorld, cameraPosition)); return lj * 0.32 * (vn(vec2(vWorld.x + 0.6 * vWorld.y, vWorld.z - 0.5 * vWorld.y) * 0.8) - 0.5); }
float bandas(float x){ float fw = clamp(fwidth(x), 1e-3, 0.08); return 0.42 * smoothstep(0.06 - fw, 0.06 + fw, x) + 0.58 * smoothstep(0.38 - fw, 0.38 + fw, x); }
// El país de lejos (serie/pais.ts): de los 1,5 km al horizonte, una malla de alturas del color del pasto agostado, y aquí
// lo que hay encima, sin geometría y a la escala de verdad: el monte de encinas (manchas grandes, más en las laderas y
// en lo alto, hechas de copas de 3 a 4 m de radio que de cerca se ven una a una y de lejos se juntan en su verde), las
// hazas de la campiña (una cuadrícula girada y torcida de parcelas, partidas en hazas, cada una con su cultivo de julio,
// y la linde), y el granito de la sierra. Todo en tonos planos de borde nítido, como el resto del suelo, y cada escala se
// apaga cuando de lejos ocupa pocos píxeles.
// Sin derivadas (fwidth): el país está hecho de triángulos que de lejos miden unos pocos píxeles, y en el borde de cada
// triángulo las derivadas de este GPU saltan (así salían las rayas claras de la sierra de antes, en la dovela). Lo que
// mide un píxel en el suelo sale de la distancia (vPie, del vértice) y de lo inclinado que se ve el suelo.
float apaga(float pie, float P){ return 1.0 - smoothstep(0.08, 0.22, pie / P); }
float pieDe(vec3 w, vec3 n){ return vPie / max(abs(dot(normalize(cameraPosition - w), n)), 0.05); }
vec3 tonosA(float v, float a, float b, vec3 osc, vec3 cla, float fw){ return mix(mix(osc, vec3(1.0), smoothstep(a - fw, a + fw, v)), cla, smoothstep(b - fw, b + fw, v)); }
float corte(float v, float a, float fw){ return smoothstep(a - fw, a + fw, v); }
float raya(float c, float wd, float fw){ float d = abs(fract(c + 0.5) - 0.5); return 1.0 - smoothstep(wd * 0.5 - fw * 0.6, wd * 0.5 + fw * 0.6, d); }
vec3 pais(vec3 w){
  float r = length(w.xz), sl = sqrt(max(0.0, 1.0 - vWN.y * vWN.y)), y = w.y;
  float pie = pieDe(w, vWN);                                   // metros por píxel, en el peor sentido
  float cerca = smoothstep(1500.0, 2100.0, r);                 // hasta 1,5 km están las hazas de verdad (villa.ts)
  // el monte: dónde hay (las manchas) y qué tan cerrado (en el centro de la mancha, más); más en las laderas, y en la
  // sierra solo en la falda: arriba, el pasto ralo y el granito
  float mv = fbm(w.xz / 1300.0 + 5.1) + 0.25 * fbm(w.xz / 330.0 + 2.7) + 0.7 * sl + 0.12 * smoothstep(40.0, 200.0, y) - 0.5 * smoothstep(240.0, 420.0, y) - 0.02;
  float monte = corte(mv, 0.74, pie * 0.0015 + 0.0015) * cerca, denso = smoothstep(0.74, 0.95, mv);
  // lo alto de la sierra, en granito: lo más empinado y lo más alto, en manchas
  float rv = fbm(w.xz / 420.0 + 9.4) + (y - 260.0) / 330.0 + 0.9 * sl, roca = corte(rv, 1.0, pie * 0.006 + 0.006);
  // el pasto agostado, en manchas, debajo de todo
  float pv = fbm(w.xz / 240.0 + 3.3), fp = pie / 240.0 + 0.004, ap = apaga(pie, 240.0);
  vec3 c = mix(vec3(1.0), mix(mix(vec3(0.9, 0.92, 0.88), vec3(1.0), corte(pv, 0.36, fp)), vec3(1.06, 1.04, 0.96), corte(pv, 0.64, fp)), ap);
  // las hazas, en lo llano y bajo, fuera del monte: la cuadrícula girada y torcida, cada fila corrida (no se alinean las
  // lindes), y cada parcela partida a lo largo en dos, tres o cuatro hazas
  float campo = cerca * (1.0 - smoothstep(0.1, 0.2, sl)) * (1.0 - smoothstep(260.0, 420.0, y)) * (1.0 - monte);
  if (campo > 0.0) {
    vec2 u = mat2(0.978, -0.209, 0.209, 0.978) * w.xz;
    u += 18.0 * vec2(sin(u.y * 0.0031 + 1.3), sin(u.x * 0.0027 + 0.4));
    vec2 g = u / vec2(150.0, 95.0);
    g.x += h13(vec3(floor(g.y), 0.0, 61.0));
    vec2 id = floor(g);
    float nh = floor(1.0 + 3.99 * h13(vec3(id, 64.0))), sub = floor(fract(g.y) * nh);
    vec2 idh = vec2(id.x, id.y * 4.0 + sub);
    float t = h13(vec3(idh, 62.0));
    vec3 cul = t < 0.34 ? vec3(1.18, 1.16, 1.12) : t < 0.51 ? vec3(1.15, 1.02, 0.72) : t < 0.65 ? vec3(0.98, 0.94, 1.0)
      : t < 0.75 ? vec3(0.83, 0.70, 0.73) : t < 0.83 ? vec3(0.86, 1.03, 0.84) : t < 0.95 ? vec3(0.95, 0.92, 0.98) : vec3(1.0);
    cul *= 1.0 + (h13(vec3(idh, 63.0)) - 0.5) * 0.08;
    c = mix(c, mix(vec3(1.06, 1.0, 0.93), cul, apaga(pie, 95.0 / nh * 2.5)), campo);   // de lejos, el término medio de los cultivos
    float fl = pie / 95.0 * nh;
    float linde = max(raya(g.x, 0.03, pie / 150.0), raya(g.y * nh, 0.08, fl)) * (1.0 - smoothstep(0.08, 0.17, fl));
    c *= 1.0 - 0.14 * linde * campo;
  }
  // el monte: el suelo debajo, algo más verde, y las copas, en una cuadrícula de 8 m, cada una corrida en su celda
  if (monte > 0.0) {
    vec2 q = w.xz / 8.0, id = floor(q), f = fract(q) - 0.5;
    vec2 o = (vec2(h13(vec3(id, 71.0)), h13(vec3(id, 72.0))) - 0.5) * 0.36;
    float rr = 0.32 + 0.12 * h13(vec3(id, 73.0)), hay = step(h13(vec3(id, 74.0)), 0.45 + 0.5 * denso), fw = pie / 8.0 * 0.7 + 0.01;
    float copa = (1.0 - corte(length(f - o) - rr, 0.0, fw)) * hay;
    float luz = (1.0 - corte(length(f - o + vec2(0.1, 0.1)) - rr * 0.62, 0.0, fw)) * copa;   // el lado del sol
    vec3 suelo = vec3(0.85, 0.9, 0.82), verde = vec3(0.2, 0.32, 0.33), claro = vec3(0.28, 0.41, 0.38);   // (sobre el pasto)
    vec3 cerc = mix(suelo, mix(verde, claro, luz), copa);
    vec3 medio = mix(suelo, verde * 1.1, 0.45 + 0.4 * denso);   // de lejos: lo que cubren las copas
    c = mix(c, c * mix(medio, cerc, apaga(pie, 8.0)), monte);
  }
  return mix(c, vec3(0.92, 0.98, 1.28) * c, roca * (1.0 - monte * 0.6));
}
// La mampostería de la cerca (Nico, 4-dic: «la muralla no se ve tan bien»): en Torrelaguna, «grandes mampuestos careados
// y enripiados» entre las verdugadas (Gil Crespo 2013, el torreón de la Montera). Aquí, en hiladas toscas de unos 36 cm,
// piedras de 30 a 90 cm de largo, cada una de su tono, con la junta oscura; todo torcido con un ruido de unos 7 cm, para
// que no salga de ladrillos. Y al pie, la mancha de la humedad, verdosa, de borde torcido. Sin derivadas: la cerca es de
// cajas largas (ver el país).
vec3 mamposteria(vec3 w){
  vec3 n = vWN;
  if (abs(n.y) > 0.7) return vec3(1.0);                       // lo de arriba (el adarve, las almenas): liso
  float pie = pieDe(w, n), u = abs(n.x) > abs(n.z) ? w.z : w.x;
  vec2 p = vec2(u, w.y);
  p += vec2(vn(p * 1.4), vn(p * 1.4 + 7.3)) * 0.14 - 0.07;   // torcido
  float fila = floor(p.y / 0.36), fy = fract(p.y / 0.36);
  float x = p.x / 0.62 + h13(vec3(fila, 0.0, 91.0)) * 7.0 + (fy - 0.5) * (h13(vec3(fila, 1.0, 94.0)) - 0.5) * 0.5;
  float id = floor(x), fx = fract(x);
  float parte = h13(vec3(id, fila, 92.0)) < 0.4 ? 0.3 + 0.4 * h13(vec3(id, fila, 93.0)) : 2.0;   // algunas, partidas en dos
  float dj = min(min(fx, 1.0 - fx) * 0.62, abs(fx - parte) * 0.62);
  dj = min(dj, min(fy, 1.0 - fy) * 0.36);
  float cual = id * 2.0 + step(parte, fx);
  float ap = apaga(pie, 0.45), t = h13(vec3(cual, fila, 83.0));
  vec3 tono = t < 0.22 ? vec3(0.9, 0.9, 0.9) : t < 0.45 ? vec3(1.06, 1.03, 0.96) : t < 0.62 ? vec3(0.96, 0.96, 1.0) : t < 0.8 ? vec3(1.02, 0.97, 0.9) : vec3(1.0);
  float junta = 1.0 - corte(dj, 0.02, pie * 0.6 + 0.003);
  vec3 c = mix(vec3(1.0), tono * (1.0 - 0.2 * junta), ap);
  // la humedad al pie: hasta 40-90 cm, torcida
  float hum = 1.0 - corte(w.y, 0.4 + 0.5 * fbm(vec2(u / 1.7, 3.1)), pie * 0.8 + 0.01);
  return c * mix(vec3(1.0), vec3(0.8, 0.86, 0.76), hum);
}
vec3 pat(vec3 w, vec3 n, float k){
  if (k > 14.5 && k < 15.5) return pais(w);                   // el país de lejos
  if (k > 21.5 && k < 22.5) return mamposteria(w);            // la piedra de la cerca
  if (k > 15.5 && k < 16.5) return vec3(0.8);                 // el agua (antes caía en la dovela, sin tamaño: de ahí salía
                                                              // este 0,8, y unas rayas claras en los bordes de cada cara)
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
  if (k > 19.5 && k < 20.5) {                                 // campo: rayas (surcos, rastrojo, hileras) y manchas grandes
    float paso = vWN.y / max(length(vWN.xz), 1e-3), pie = pieDe(w, vec3(0.0, 1.0, 0.0));   // (sin derivadas, como el país)
    vec2 dir = normalize(vWN.xz + vec2(1e-5, 0.0));
    float sr = dot(w.xz, dir) / paso, ry = raya(sr, 0.34, pie / paso) * (1.0 - smoothstep(0.16, 0.34, pie / paso));
    vec2 q1 = w.xz / 26.0 + 11.0;
    vec3 c = mix(vec3(1.0), tonosA(fbm(q1), 0.36, 0.66, vec3(0.88, 0.86, 0.84), vec3(1.08, 1.07, 1.02), pie / 26.0 + 1e-3), apaga(pie, 26.0));
    return c * (1.0 - 0.16 * ry);
  }
  if (k > 18.5 && k < 19.5) return vec3(1.0);                 // copa: sin dibujo (la luz la hace en bandas)
  if (k > 20.5 && k < 21.5) {                                 // las laderas: lo mismo que el pasto, sin derivadas (las lomas
    if (vWN.y < 0.7) return vec3(1.0);                        // son una malla de triángulos chicos: ver el país)
    vec2 q1 = w.xz / 34.0, q2 = w.xz / 6.0 + 23.0, q3 = w.xz / 0.9 + 71.0;
    float pie = pieDe(w, vWN);
    vec3 c = mix(vec3(1.0), tonosA(fbm(q1), 0.40, 0.62, vec3(0.70, 0.82, 0.66), vec3(1.18, 1.10, 0.78), pie / 34.0 + 1e-3), apaga(pie, 34.0));
    c *= mix(vec3(1.0), tonosA(fbm(q2), 0.34, 0.70, vec3(0.84, 0.90, 0.84), vec3(1.09, 1.07, 0.92), pie / 6.0 + 1e-3), apaga(pie, 6.0));
    c *= 1.0 - 0.2 * apaga(pie, 0.9) * corte(vn(q3), 0.76, pie / 0.9 * 0.7 + 1e-3);
    return c;
  }
  if (k > 16.5 && k < 17.5) {                                 // pasto de la serie: manchas grandes de lo más verde y lo
    if (an.y < 0.7) return vec3(1.0);                         // agostado, otras chicas encima y las matas, de medio metro
    vec2 q1 = w.xz / 34.0, q2 = w.xz / 6.0 + 23.0, q3 = w.xz / 0.9 + 71.0;
    vec3 c = mix(vec3(1.0), tonos(fbm(q1), 0.40, 0.62, vec3(0.70, 0.82, 0.66), vec3(1.18, 1.10, 0.78)), lejos(q1));
    c *= mix(vec3(1.0), tonos(fbm(q2), 0.34, 0.70, vec3(0.84, 0.90, 0.84), vec3(1.09, 1.07, 0.92)), lejos(q2));
    c *= 1.0 - 0.2 * lejos(q3) * mancha(vn(q3), 0.76);
    return c;
  }
  if (k > 17.5 && k < 18.5) {                                 // tierra pisada de la serie: manchas de tierra más apretada
    if (an.y < 0.7) return vec3(1.0);                         // y más suelta, y las piedrecitas, claras u oscuras
    vec2 q1 = w.xz / 6.0 + 3.0, q = w.xz / 0.4, id = floor(q), f = fract(q) - 0.5;
    vec3 c = mix(vec3(1.0), tonos(fbm(q1), 0.36, 0.66, vec3(0.86, 0.84, 0.82), vec3(1.10, 1.08, 1.05)), lejos(q1));
    float h = h13(vec3(id, 51.0)), r = 0.07 + 0.1 * h13(vec3(id, 54.0));
    vec2 o = (vec2(h13(vec3(id, 52.0)), h13(vec3(id, 53.0))) - 0.5) * (0.9 - 2.0 * r);
    float d = length(f - o) - r, fw = max(fwidth(d), 1e-4) * 0.7;
    float canto = (1.0 - smoothstep(-fw, fw, d)) * step(h, 0.4) * lejos(q * 0.5);
    return c * mix(1.0, h < 0.17 ? 1.22 : 0.74, canto);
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
// Los caminos (serie/pueblo/caminos.ts; Nico, 4-dic: «los caminos todavía son polígonos muy rectos… que un camino se
// pueda especificar como una línea»): cada uno es una línea con su ancho, y aquí se pintan sobre el pasto, el campo y la
// tierra pisada desde un campo de distancias (r: caminos y calles; g: lo gastado, más claro; b: la distancia al eje de
// los que tienen rodadas; a: lo mojado). El borde, a la distancia cero, se tuerce con ruido en dos escalas: así sale
// irregular, y donde dos caminos se juntan se funden solos. Sobre el pasto, una orilla de hierba pisada y seca.
vec4 campoDeCaminos(vec2 xz, out float rango){
  vec2 uf = (xz - uCamFB.xy) * uCamFB.zw;
  if (uf.x > 0.003 && uf.y > 0.003 && uf.x < 0.997 && uf.y < 0.997) { rango = uCamR.x; return texture2D(uCamF, uf); }
  vec2 ug = (xz - uCamGB.xy) * uCamGB.zw; rango = uCamR.y;
  if (ug.x < 0.0 || ug.y < 0.0 || ug.x > 1.0 || ug.y > 1.0) return vec4(1.0);
  return texture2D(uCamG, ug);
}
float dentroAA(float d){ float fw = clamp(fwidth(d), 1e-4, 0.5) * 0.7; return 1.0 - smoothstep(-fw, fw, d); }
vec3 aLineal(vec3 s){ return mix(s / 12.92, pow((s + 0.055) / 1.055, vec3(2.4)), step(0.04045, s)); }
vec3 caminos(vec3 c, vec3 w, vec3 n, float k){
  if (abs(n.y) < 0.7) return c;
  float n1 = (fbm(w.xz / 2.6 + 7.0) - 0.5) * 2.0, n2 = (vn(w.xz / 0.42 + 3.0) - 0.5) * 2.0;
  // y un torcido grande, de unos diez metros (Nico, 4-dic: «el límite entre la tierra y el pasto es demasiado recto»):
  // con solo el de 2,6 m, el borde ondeaba en chico pero seguía la recta del polígono o de la línea
  float n0 = (fbm(w.xz / 9.0 + 13.0) - 0.5) * 2.0, n3 = (fbm(w.xz / 13.0 + 31.0) - 0.5) * 2.0;
  // los suelos de tierra sobre el pasto (caminos.ts, tierra), con su borde torcido y su orilla de hierba pisada
  float eS = 0.0;
  if (uSueOn > 0.5 && k < 17.5) {
    vec2 uf = (w.xz - uCamFB.xy) * uCamFB.zw;
    if (uf.x > 0.0 && uf.y > 0.0 && uf.x < 1.0 && uf.y < 1.0) {
      vec4 s = texture2D(uSueF, uf);
      float dS = (s.r - 0.5) * 2.0 * uCamR.x + 0.5 * n1 + 0.12 * n2 + 0.5 * n3;
      eS = dentroAA(dS);
      c = mix(c, c * vec3(1.12, 1.04, 0.72), dentroAA(dS - 0.45) * (1.0 - eS) * 0.85);
      c = mix(c, aLineal(s.gba) * pat(w, n, 18.0), eS);
    }
  }
  float rango; vec4 t = campoDeCaminos(w.xz, rango);
  float dR = (t.r - 0.5) * 2.0 * rango + 0.4 * n1 + 0.09 * n2 + 0.5 * n0;
  float dG = (t.g - 0.5) * 2.0 * rango + 0.3 * n1 + 0.07 * n2 + 0.35 * n0;
  float dA = (t.a - 0.5) * 2.0 * rango + 0.45 * n1 + 0.1 * n2 + 0.5 * n0;
  // las rodadas (Nico, 4-dic: «¿por qué se ven esos rieles en el camino?»): eran dos rayas oscuras de 18 cm, parejas, a
  // 75 cm del eje, como rieles. Una rodada de verdad es una huella ancha y despareja: de 20 a 40 cm, que ondea, más
  // marcada en unos tramos que en otros, y apenas más oscura que el camino
  float dB = abs(t.b * 2.5 - 0.75 + 0.07 * n1) - (0.1 + 0.09 * fbm(w.xz / 5.0 + 21.0)) + 0.05 * n2;
  float marca = smoothstep(0.32, 0.62, fbm(w.xz / 11.0 + 5.0));
  float eR = dentroAA(dR), eG = dentroAA(dG), eA = dentroAA(dA), eB = dentroAA(dB) * max(eR, eG) * marca;
  // sobre el pasto y el campo: la tierra del camino, con su orilla
  vec3 cg = c, suelo = uSenda * pat(w, n, 18.0);
  cg = mix(cg, cg * vec3(1.12, 1.04, 0.72), dentroAA(dR - 0.5) * (1.0 - eR) * 0.85);
  cg = mix(cg, suelo, eR);
  cg = mix(cg, suelo * 1.06, eG * (1.0 - eR));
  cg *= mix(vec3(1.0), vec3(0.88, 0.92, 0.84), eA);
  // sobre la tierra pisada (o pintada): el medio, más oscuro; lo gastado, más claro (los tonos de las tiras de antes)
  vec3 ce = c;
  ce *= mix(vec3(1.0), vec3(0.9, 0.86, 0.78), eR);
  ce *= mix(vec3(1.0), vec3(1.16, 1.2, 1.3), eG);
  ce *= mix(vec3(1.0), vec3(0.7, 0.68, 0.66), eA);
  return mix(cg, ce, (k > 17.5 && k < 18.5) ? 1.0 : eS) * mix(vec3(1.0), vec3(0.86, 0.83, 0.78), eB);
}
`;
export const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
mat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, U);
  // la copa busca su sombra medio metro afuera, a lo largo de su normal suave: si no, las caras del lado del sol que
  // miran un poco para otro lado se tapan con las de al lado en el mapa de sombras y salen triángulos oscuros
  s.vertexShader = HEAD_V + s.vertexShader.replace('#include <begin_vertex>', BEGIN_V).replace('#include <project_vertex>', '#include <project_vertex>\n vVista = -mvPosition.z;\n vPie = (projectionMatrix[3][3] > 0.5 ? 1.0 : vVista) * 2.0 / (projectionMatrix[1][1] * 1200.0);\n' + SESGO)
    .replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace('shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias',
      'shadowWorldNormal * ( directionalLightShadows[ i ].shadowNormalBias + ( aKind > 18.5 && aKind < 19.5 ? 0.5 : 0.0 ) )'));
  s.fragmentShader = HEAD_F + s.fragmentShader
    .replace('#include <lights_lambert_pars_fragment>', THREE.ShaderChunk.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
      'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n if (esCopa()) dotNL = bandas(dotNL + copaLejos());'))
    .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n if (esSuave()) normal = normalize((viewMatrix * vec4(vWN, 0.0)).xyz);')
    .replace('#include <color_fragment>', '#include <color_fragment>\n if (vWorld.y > vCutT || vWorld.z > vZC || dot(vWorld.xz, uSecN) > vSec) discard;\n vec3 nCara = normalize(cross(dFdx(vWorld), dFdy(vWorld)));\n diffuseColor.rgb *= pat(vWorld, nCara, vKind);\n if (uCamOn > 0.5 && vKind > 16.5 && vKind < 20.5 && (vKind < 18.5 || vKind > 19.5)) diffuseColor.rgb = caminos(diffuseColor.rgb, vWorld, nCara, vKind);')
    // la atmósfera: lo que queda más allá de lo que mira la toma se aclara hacia el color del cielo; la de cerca, en
    // cientos de metros, y la de los kilómetros (el país de lejos)
    .replace('#include <fog_fragment>', '#include <fog_fragment>\n if (uNiebla.w > 0.5) { float xN = max(0.0, vVista - uNiebla.x); vec3 cN = uNieblaColor, cL = uNieblaLC;\n if (uCielo.x > 0.5) { vec3 hz = horizonteEn(normalize(vWorld - cameraPosition)); cN = hz; cL = hz * uNieblaLC; }\n gl_FragColor.rgb = mix(mix(gl_FragColor.rgb, cN, uNiebla.z * (1.0 - exp(-xN / uNiebla.y))), cL, uNieblaL.y * (1.0 - exp(-xN / uNieblaL.x)));\n if (uNieblaB.w > 0.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, cN, uNieblaB.z * (1.0 - exp(-xN / uNieblaB.x)) * exp(-max(0.0, vWorld.y) / uNieblaB.y)); }')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (vPoche > 0.5 && !gl_FrontFacing) { totalEmissiveRadiance = mix(vec3(0.30, 0.17, 0.085), diffuseColor.rgb * 0.58, uPocheTinte); diffuseColor.rgb = vec3(0.0); }\n if (vKind > 3.5 && vKind < 4.5) totalEmissiveRadiance += diffuseColor.rgb * 0.5;\n if (vKind > 13.5 && vKind < 14.5) totalEmissiveRadiance += diffuseColor.rgb * 0.3;\n if (vKind > 6.5 && vKind < 7.5) totalEmissiveRadiance += diffuseColor.rgb * 1.4;\n if (vKind > 15.5 && vKind < 16.5) totalEmissiveRadiance += diffuseColor.rgb * 0.7;');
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
  fragmentShader: `varying vec3 vWorld; varying float vCutT; varying float vZC; varying vec3 vVP; varying float vSec; uniform vec2 uSecN; varying vec3 vWN; varying float vKind;
void main(){
  if (vWorld.y > vCutT || vWorld.z > vZC || dot(vWorld.xz, uSecN) > vSec) discard;
  vec3 n = normalize(cross(dFdx(vVP), dFdy(vVP)));
  // la copa, con su normal suave: así el contorno no repasa los pliegues entre sus caras, solo el borde de cada bulto
  if (vKind > 18.5 && vKind < 19.5) n = normalize((viewMatrix * vec4(vWN, 0.0)).xyz);
  gl_FragColor = vec4(n, -vVP.z);
}`,
});
