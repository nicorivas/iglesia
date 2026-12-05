// La vida de la maqueta, en segundos: el viento en los árboles, los pájaros, las campanas que tañen y la gente que se
// mueve (una mujer que va al mercado, niños que juegan junto al olmo, vecinos que cruzan la plaza, un pastor con sus
// ovejas). El resto de la maqueta corre en años; esto corre en el reloj de la gente de un plano (episodios.ts), así que
// solo se ve en los episodios. Todo es función del segundo y del año: un cuadro se puede pedir en cualquier orden y sale
// igual (version-final.md §8.2).
//
// Lo que hace cada uno sale de serie/investigacion/la-aldea.md; dónde y cuándo, de cada episodio.
import * as THREE from 'three';
import { Builder, Mx, cached, meshOf } from '../motor/geometria';
import { dynamic } from '../motor/render';
import { rngOf } from '../motor/util';
import { Aspecto, CARAS, Gesto, PoseP, conParpadeo, crearPersonaje, gesto, hablar, largoPaso, posar } from '../gente/personaje';
import { CORO, aspecto } from '../gente/personajes';
import { TUMBA_1432 } from './cementerio';
import { Lluvia } from './lluvia';
import { Vivo, calmar, soplar } from './viento';
import { fluir } from './pueblo/fuente';
import { CIGÜEÑA, MULA, OVEJA, VENCEJO } from './animales';

// lo que solo se ve en los episodios: la gente que anda y los pájaros
export const vida = new THREE.Group(); vida.visible = false; dynamic.add(vida);

// ---------- el viento en los árboles ----------
// Cada árbol de la villa es un árbol vivo (viento.ts): su malla se dobla con las rachas, las ramas cabecean y las hojas
// tiemblan. Fuera de los episodios, quietos.
const VIVOS: Vivo[] = [];
export function vivo(v: Vivo) { dynamic.add(v.mesh); VIVOS.push(v); return v; }
// el viento solo en los árboles, para la vista normal del visor (sin gente ni pájaros)
export function soplarArboles(seg: number, fuerza: number) { for (const v of VIVOS) soplar(v, seg, fuerza); }
export const VIENTO = { fuerza: 0.6 };
// ---------- las campanas ----------
// Las de la espadaña cuelgan de su yugo y voltean sobre él cuando tañen (`tañer`, en segundos del plano).
interface Campana { m: THREE.Mesh; fase: number; eje: 'x' | 'z' }
const CAMPANAS: Campana[] = [];
let nCampana = 0;
// eje: el eje del yugo, a lo largo del muro donde cuelga
export function campana(yugo: THREE.Vector3, eje: 'x' | 'z', armar: (b: Builder) => void) {
  const m = meshOf(cached('campana-' + (++nCampana), armar)); m.position.copy(yugo); dynamic.add(m);
  CAMPANAS.push({ m, fase: nCampana * 1.1, eje });
}
function tocar(seg: number, tañen: [number, number][]) {
  let a = 0;
  for (const [t0, t1] of tañen) a = Math.max(a, Math.min(1, (seg - t0) / 1.2, (t1 - seg) / 1.5));
  for (const c of CAMPANAS) c.m.rotation[c.eje] = Math.max(0, a) * 1.1 * Math.sin(seg * 2.6 + c.fase);
}

// ---------- la gente que anda ----------
// Cada uno sigue un guion que se repite: tramos que camina (a 1,2 m/s, salvo que diga otra cosa) y esperas con una pose
// y, si se le ve la cara de cerca, un gesto (personaje.ts: CARAS, hablar); fuera de esas esperas, la cara en reposo.
type Paso = { anda: [number, number][]; vel?: number } | { espera: number; pose?: (u: number, s: number) => PoseP; mira?: [number, number]; cara?: (u: number, s: number) => Gesto };
interface Andante { g: THREE.Object3D; pasos: Paso[]; dur: number; desfase: number; desde: number; hasta: number; solo?: keyof Animo; conCara?: boolean }
const ANDANTES: Andante[] = [];
const largo = (p: [number, number][]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const suaveV = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const durPaso = (p: Paso) => 'anda' in p ? largo(p.anda) / (p.vel ?? 1.2) : p.espera;
// solo: si está, el andante sale solo en los planos cuyo ánimo lo pide (los que van a misa, solo cuando hay misa)
function andante(a: Aspecto, pasos: Paso[], o: { desfase?: number; desde?: number; hasta?: number; solo?: keyof Animo } = {}) {
  const g = crearPersonaje(a); vida.add(g);
  ANDANTES.push({ g, pasos, dur: pasos.reduce((s, p) => s + durPaso(p), 0), desfase: o.desfase ?? 0, desde: o.desde ?? 1190, hasta: o.hasta ?? 1501, solo: o.solo });
  return g;
}
// De una espera a la siguiente, la pose, la cara y hacia dónde mira pasan en MEZCLA segundos, no de golpe (Nico, 4-dic:
// el hortelano «se ve un movimiento poco fluido»: cada espera empezaba con su pose, y el brazo saltaba)
const MEZCLA = 0.45;
const BRAZO: [number, number, number] = [0.05, 0.06, -0.15], CERO3: [number, number, number] = [0, 0, 0];
const mezcla3 = (a: [number, number, number] | undefined, b: [number, number, number] | undefined, def: [number, number, number], k: number): [number, number, number] | undefined =>
  !a && !b ? undefined : [0, 1, 2].map((i) => (a ?? def)[i] + ((b ?? def)[i] - (a ?? def)[i]) * k) as [number, number, number];
function mezclarPose(a: PoseP, b: PoseP, k: number): PoseP {
  const n = (x?: number, y?: number) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k;
  return { ...b, lean: n(a.lean, b.lean), giro: n(a.giro, b.giro), ladeo: n(a.ladeo, b.ladeo), manoD: n(a.manoD, b.manoD), manoI: n(a.manoI, b.manoI), peso: n(a.peso, b.peso),
    cabeza: mezcla3(a.cabeza, b.cabeza, CERO3, k), brazoD: mezcla3(a.brazoD, b.brazoD, BRAZO, k), brazoI: mezcla3(a.brazoI, b.brazoI, BRAZO, k) };
}
function mezclarGesto(a: Gesto, b: Gesto, k: number): Gesto {
  const out: Gesto = { ...b };
  for (const c of ['abre', 'ancho', 'sonrisa', 'asimetria', 'cejas', 'ceno', 'pena', 'parpado', 'feliz'] as const) {
    const def = c === 'parpado' ? 1 : 0;
    if (a[c] !== undefined || b[c] !== undefined) out[c] = (a[c] ?? def) + ((b[c] ?? def) - (a[c] ?? def)) * k;
  }
  if (a.mira || b.mira) { const ma = a.mira ?? [0, 0], mb = b.mira ?? [0, 0]; out.mira = [ma[0] + (mb[0] - ma[0]) * k, ma[1] + (mb[1] - ma[1]) * k]; }
  return out;
}
const angulo = (a: number, b: number, k: number) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; };
function mover(A: Andante, seg: number, año: number, animo: Animo) {
  A.g.visible = año >= A.desde && año < A.hasta && (!A.solo || !!animo[A.solo]);
  if (!A.g.visible) return;
  let t = ((seg + A.desfase) % A.dur + A.dur) % A.dur, ultimo: [number, number] = [A.g.position.x, A.g.position.z];
  let antes: Paso | null = A.pasos.length > 1 ? A.pasos[A.pasos.length - 1] : null;
  for (const p of A.pasos) {
    const d = durPaso(p);
    if (t > d) { if ('anda' in p) ultimo = p.anda[p.anda.length - 1]; t -= d; antes = p; continue; }
    if ('anda' in p) {
      let resta = t * (p.vel ?? 1.2);
      for (let i = 0; i < p.anda.length - 1; i++) {
        const a = p.anda[i], b = p.anda[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (resta > L && i < p.anda.length - 2) { resta -= L; continue; }
        const u = Math.min(1, resta / L);
        A.g.position.set(a[0] + (b[0] - a[0]) * u, 0.05, a[1] + (b[1] - a[1]) * u);
        A.g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
        break;
      }
      // el largo del paso sale de la altura, la ropa y la prisa (personaje.ts); la fase de la pierna sigue a lo andado y
      // la zancada sale del largo, así los pies no patinan
      const v = p.vel ?? 1.2, { largo, corre } = largoPaso((A.g.userData as { aspecto: Aspecto }).aspecto, v);
      posar(A.g, { paso: t * v / largo * Math.PI, largo, corre, respira: seg * 1.3 });
      if (A.conCara) { gesto(A.g, {}); A.conCara = false; }
    } else {
      A.g.position.set(ultimo[0], 0.05, ultimo[1]);
      const prev = antes && 'espera' in antes && t < MEZCLA ? antes : null, k = prev ? suaveV(t / MEZCLA) : 1;
      let pose: PoseP = p.pose ? p.pose(t / p.espera, t) : {};
      if (prev) pose = mezclarPose(prev.pose ? prev.pose(1, prev.espera) : {}, pose, k);
      if (p.mira) {
        const rumbo = Math.atan2(p.mira[0] - ultimo[0], p.mira[1] - ultimo[1]);
        A.g.rotation.y = prev?.mira ? angulo(Math.atan2(prev.mira[0] - ultimo[0], prev.mira[1] - ultimo[1]), rumbo, k) : rumbo;
      }
      posar(A.g, { respira: seg * 1.3, ...pose });
      if (p.cara || prev?.cara) {
        let cara: Gesto = p.cara ? p.cara(t / p.espera, t) : {};
        if (prev) cara = mezclarGesto(prev.cara ? prev.cara(1, prev.espera) : {}, cara, k);
        gesto(A.g, conParpadeo(cara, seg + A.desfase * 0.37)); A.conCara = true;
      } else if (A.conCara) { gesto(A.g, {}); A.conCara = false; }
    }
    return;
  }
}

// ---------- los pájaros ----------
// Vencejos que giran sobre la plaza (llegan en primavera y se van en verano ⟨por verificar⟩) y las cigüeñas del nido
// de la espadaña: una en el nido, la otra planeando en círculos.
interface Pajaro { g: THREE.Group; d: THREE.Mesh; i: THREE.Mesh; vuelo: (seg: number) => { p: THREE.Vector3; rumbo: number; aleteo: number }; desde: number; hasta: number }
const PAJAROS: Pajaro[] = [];
function pajaro(cuerpo: THREE.BufferGeometry, ala: THREE.BufferGeometry, vuelo: Pajaro['vuelo'], desde = 1190, hasta = 1501) {
  const g = new THREE.Group(), d = meshOf(ala), i = meshOf(ala); i.scale.x = -1;
  g.add(meshOf(cuerpo), d, i); vida.add(g);
  PAJAROS.push({ g, d, i, vuelo, desde, hasta });
}
function volar(seg: number, año: number) {
  for (const P of PAJAROS) {
    P.g.visible = año >= P.desde && año < P.hasta;
    if (!P.g.visible) continue;
    const v = P.vuelo(seg);
    P.g.position.copy(v.p); P.g.rotation.set(0, v.rumbo, 0);
    P.d.rotation.z = v.aleteo; P.i.rotation.z = -v.aleteo;
  }
}

// ---------- el humo de los hogares ----------
// Bocanadas que suben de las chimeneas, crecen, se tuercen con el viento y se deshacen; una de cada tres casas tiene el
// fuego prendido.
interface Humo { base: THREE.Vector3; bocanadas: THREE.Mesh[]; desde: number; hasta: number; f: number }
const HUMOS: Humo[] = [];
let nHumo = 0;
const BOCANADA = cached('bocanada', (b) => b.add(new THREE.IcosahedronGeometry(1, 0), Mx(0, 0, 0, 1, 1, 1), { color: 0xe2dfd9 }));
// Una columna delgada que sube y se tuerce con el viento, de bocanadas chicas que crecen y se deshacen arriba (Nico,
// 2-dic: de lejos, las cuatro bocanadas gordas de antes se veían como bolitas blancas sobre la chimenea)
const N_BOCANADAS = 8;
export function humo(base: THREE.Vector3, desde: number, hasta: number) {
  if (nHumo++ % 3) return;
  const bocanadas = Array.from({ length: N_BOCANADAS }, () => { const m = meshOf(BOCANADA); m.castShadow = false; vida.add(m); return m; });
  HUMOS.push({ base, bocanadas, desde, hasta, f: nHumo * 0.73 });
}
function humear(seg: number, año: number) {
  for (const H of HUMOS) {
    const v = año >= H.desde && año < H.hasta;
    H.bocanadas.forEach((m, k) => {
      m.visible = v; if (!v) return;
      const u = ((seg / 7 + k / N_BOCANADAS + H.f) % 1 + 1) % 1, lleva = Math.pow(u, 1.6);
      m.position.set(H.base.x + 3.2 * lleva + 0.12 * Math.sin(seg * 1.1 + k * 1.7), H.base.y + 6 * u, H.base.z - 1.2 * lleva);
      m.scale.setScalar(Math.max(0.001, (0.26 + 0.5 * u) * (1 - Math.pow(u, 3))));   // se pisan: una columna, no cuentas
      m.rotation.set(u * 2 + k, u * 3, 0);
    });
  }
}

// ---------- las ovejas ----------
interface Rebaño { ovejas: THREE.Mesh[]; ruta: (seg: number) => { x: number; z: number; rumbo: number }; desde: number; hasta: number }
const REBAÑOS: Rebaño[] = [];

// ---------- armar: lo llama construirIglesia, después de la villa ----------
// grieta: el año en que se raja la iglesia vieja (VIEJA_PLAN, iglesia.ts), para el maestro que viene a verla; MAESTRO,
// dónde se para a mirarla, a unos tres metros del muro sur (e0.ts lo encuadra)
export const MAESTRO: [number, number] = [-5.4, 6.4];
// cuándo está maestre Lope (y el cura, y Pero) frente a la grieta: después del plano de la grieta, que corre el año de
// 1437,65 a 1438,25 (e0.ts); antes, con grieta + 0,3, aparecían de la nada en medio de ese plano (Nico, 4-dic)
// los años del prólogo, en que la gente de la villa que se ve de cerca es la de la biblia (Pero de niño, Catalina, su
// madre); antes y después, vecinos cualquiera; y dónde está enterrado el padre de Pero
const PROLOGO = [1436.4, 1439.5] as const, PADRE: [number, number] = [TUMBA_1432.x, TUMBA_1432.z];
export function armarVida(grieta: number) {
  const VISITA = grieta + 0.6;
  const R = rngOf(1437);
  // las vecinas: unas con toca y otras con pañuelo, la saya de otro tono que el cuerpo
  const RV = rngOf(1437);                // un azar propio para la ropa: no corre el de lo demás
  const vecina = (c: number, o: Partial<Aspecto> = {}): Aspecto => {
    const pañuelo = RV() < 0.45;
    return { altura: 1.56 + R() * 0.05, mujer: true, tunica: c, saya: new THREE.Color(c).multiplyScalar(0.72).getHex(), larga: true, pelo: { color: 0x4a3426, forma: 'recogido' },
      sombrero: pañuelo ? 'pañuelo' : 'toca', colorSombrero: pañuelo ? [0xc9a66b, 0x8a9a7a, 0xb8705a][Math.floor(RV() * 3)] : 0xf1ebdd, delantal: 0xe8e2d2, ...o };
  };
  const vecino = (c: number, o: Partial<Aspecto> = {}): Aspecto => ({ altura: 1.63 + R() * 0.07, tunica: c, calzas: 0x5a4a3a, pelo: { color: 0x4a3426, forma: 'corto' }, sombrero: 'gorro', colorSombrero: new THREE.Color(c).multiplyScalar(0.7).getHex(), ...o });
  // los niños y las niñas: la cabeza grande para el alto (personaje.ts); ellas con trenza y saya larga
  const niño = (c: number, niña = false): Aspecto => niña
    ? { altura: 1.08 + RV() * 0.1, mujer: true, larga: true, tunica: c, pelo: { color: 0x7a5232, forma: 'trenza' } }
    : { altura: 1.1 + RV() * 0.12, tunica: c, calzas: 0x6a5a40, pelo: { color: 0x6a4a2a, forma: 'corto' } };

  // La mujer que va al mercado: sale de su casa en la calle del norte, cruza la plaza y llega al puesto de las verduras
  // (el del toldo rojo, villa.ts); pregunta señalando, paga, recibe y vuelve. Detrás de la tabla, el hortelano que le
  // vende: ordena lo suyo mientras espera, la mira cuando llega, le contesta, cobra y le da. Los dos van al mismo reloj
  // (el guion de él dura lo mismo que el de ella), para el plano y contraplano del episodio 0 (e0.ts). El mercado es de
  // 1420 en la maqueta.
  const PUESTO = { x: -31.5, z: 13.5, ang: -0.2 }, enPuesto = (u: number, v: number): [number, number] =>
    [PUESTO.x + Math.cos(PUESTO.ang) * u + Math.sin(PUESTO.ang) * v, PUESTO.z - Math.sin(PUESTO.ang) * u + Math.cos(PUESTO.ang) * v];
  const ELLA = enPuesto(0, -0.85), EL = enPuesto(0, 0.95), CASA: [number, number] = [-23.5, 3.5];
  const ida = Math.hypot(ELLA[0] - CASA[0], ELLA[1] - CASA[1]) / 1.2;
  const compra: PoseP = { brazoD: [-0.55, 0.1, -0.7], manoD: -0.4, cabeza: [0.05, 0, 0] };
  // (en los años del prólogo, la que compra es la madre de Pero, viuda: los personajes de la biblia son la gente de la
  // villa, aunque el texto no los nombre; Nico, 4-dic: «si 20 capítulos más tarde mostramos la boda… un flashback»)
  const compradora = vecina(0xb0603e, { sombrero: 'pañuelo', colorSombrero: 0xc9a66b });
  const comprar = (a: Aspecto, desde: number, hasta: number) => andante(a, [
    { anda: [CASA, ELLA] },
    // (señala y pregunta, y después se queda en la pose de comprar: dos esperas, para que una pase a la otra sin salto)
    { espera: 1.1, mira: EL, pose: (u) => ({ brazoD: [-0.9 * Math.sin(Math.min(1, u * 1.1) * Math.PI), 0.1, -0.3], cabeza: [0.3, 0, 0] }), cara: (_u, s) => hablar(s, { sonrisa: 0.3, mira: [0.15, -0.8] }) },
    { espera: 1.1, mira: EL, pose: () => compra, cara: (_u, s) => hablar(s + 1.1, { ...CARAS.sonrie, mira: [0, 0.35] }, 0.8) },
    { espera: 2.5, mira: EL, pose: (u) => ({ ...compra, brazoD: [-0.5, 0.1, -0.5 - 0.4 * Math.sin(u * Math.PI * 3)] }), cara: (u) => ({ ...CARAS.sonrie, sonrisa: 0.6 + 0.3 * u, mira: [0, 0.3] }) },
    { espera: 1.2, mira: EL, pose: () => ({ brazoI: [-0.6, 0.1, -0.9], cabeza: [0.1, 0, 0] }), cara: () => ({ ...CARAS.rie, abre: 0.3, mira: [0, 0.2] }) },
    { anda: [ELLA, CASA] },
    { espera: 4 },
  ], { desde, hasta, desfase: 0 });
  comprar(compradora, 1420, PROLOGO[0]); comprar(aspecto('madre', 1437), PROLOGO[0], PROLOGO[1]); comprar(compradora, PROLOGO[1], 1501);
  const tabla: PoseP = { lean: 0.22, brazoD: [-0.65, 0.12, -0.45], brazoI: [-0.65, 0.12, -0.45], cabeza: [0.35, 0, 0] };
  const hortelano = andante({ altura: 1.67, tunica: 0x8a7350, calzas: 0x5a4a3a, pelo: { color: 0x9a9088, forma: 'corto' }, barba: 'corta', sombrero: 'paja', colorSombrero: 0xd8c08a,
    delantal: 0xe0d8c4, nariz: 'gorda', complexion: 1.15 }, [
    { espera: ida - 0.6, mira: ELLA, pose: (u) => ({ ...tabla, giro: 0.25 * Math.sin(u * 9), brazoD: [-0.65 - 0.2 * Math.sin(u * 23), 0.12, -0.45] }), cara: () => ({ mira: [0.2, -0.7], parpado: 0.85 }) },
    { espera: 0.6 + 2.2, mira: ELLA, pose: (u) => ({ ...tabla, lean: 0.12 * (1 - u), cabeza: [0.1 - 0.1 * u, 0, 0.06] }),
      cara: (u, s) => mezclarGesto({ ...CARAS.sorpresa, abre: 0, mira: [0, 0.1] }, hablar(s, CARAS.sonrie), suaveV((u - 0.22) / 0.1)) },
    { espera: 2.5, mira: ELLA, pose: () => ({ brazoD: [-0.9, 0.1, -0.5], manoD: -0.5, cabeza: [0.12, 0, 0] }), cara: (u, s) => mezclarGesto(hablar(s * 0.8, { ...CARAS.sonrie, mira: [0, -0.4] }, 0.7), { ...CARAS.sonrie, feliz: 0.6, mira: [0, 0.1] }, suaveV((u - 0.45) / 0.1)) },
    { espera: 1.2, mira: ELLA, pose: () => ({ brazoD: [-1.2, 0.05, -0.25], brazoI: [-1.1, 0.05, -0.3], cabeza: [0.05, 0, 0.08] }), cara: () => CARAS.rie },
    { espera: ida + 4, mira: ELLA, pose: (u) => ({ ...tabla, giro: 0.25 * Math.sin(u * 13), brazoI: [-0.65 - 0.2 * Math.sin(u * 31), 0.12, -0.45] }) },
  ], { desde: 1420, desfase: 0 });
  hortelano.position.set(EL[0], 0.05, EL[1]);                 // no camina: las esperas lo dejan donde está
  // a misa: cuando tañen, los vecinos van de la plaza y de la calle a la puerta del sur y entran (adentro no se ven);
  // entran al cementerio por sus puertas (cementerio.ts: la de la plaza, en z 4 a 7,6; la de la calle, en x -5,3 a -2,7)
  // y van por el camino, sin pisar las sepulturas de junto a la puerta
  const PUERTA: [number, number] = [-4, 4.6], ADENTRO: [number, number] = [-4, 2.0];
  const misa: [Aspecto, [number, number][], number][] = [
    [vecina(0x6c5a7a, { manto: 0x3e3448 }), [[-22, 6], [-12, 6.5], [-5.4, 6.5], PUERTA, ADENTRO], 0],
    [vecino(0x7a6a50, { manto: 0x5a4a3a }), [[-21, 7.5], [-16.8, 6.6], [-5.6, 6.6], PUERTA, ADENTRO], 1.2],
    [vecina(0x9a7a5a), [[-6, 21], [-5, 12], PUERTA, ADENTRO], 0.5],
    [vecino(0x5e6e7e), [[3, 20], [-3.6, 15.8], [-3.8, 8], PUERTA, ADENTRO], 2.5],
    [niño(0xa08a6a), [[-5.5, 21.5], [-4.6, 12], PUERTA, ADENTRO], 1.0],
    [vecina(0x8c6f55, { manto: 0x4a3c30 }), [[-24, 0], [-17, 6.3], [-5.2, 6.3], PUERTA, ADENTRO], 3.4],
  ];
  for (const [a, ruta, d] of misa) andante(a, [{ anda: ruta, vel: 1.05 }, { espera: 80 }], { desfase: -d, desde: 1210, solo: 'misa' });
  // maestre Lope, que vino de Toledo a ver la pared rajada («que traxiessen maestros que la veyessen», la-grieta.md;
  // Nico, 4-dic: que sea Lope, el que después traza la iglesia nueva), con su aspecto de la biblia: mira la grieta,
  // la señala, se acerca
  // la señala y se queda mirándola con las manos atrás; de cerca, la cara: primero preocupado, después la duda
  andante(aspecto('lope', 1438), [
    { anda: [[-3, 9], MAESTRO], vel: 0.8 },
    // (el brazo sube a señalar en 0,4 s, y la cara pasa de una a otra en 0,3: antes, de un cuadro al otro, y en el
    // plano de cerca el brazo aparecía de golpe; Nico, 4-dic)
    { espera: 4.5, mira: [-6.4, 3.3], pose: (u) => mezclarPose({ cabeza: [-0.42, 0, 0], brazoD: [0.05, 0.06, -0.15], manoD: 0 }, { cabeza: [-0.42, 0, 0.08], brazoD: [-2.0, 0.2, -0.05], manoD: -0.3 }, suaveV((u - 0.43) / 0.09)),
      cara: (u, s) => { const mira: [number, number] = [0, 0.8], a = { ...CARAS.preocupa, mira };
        return mezclarGesto(mezclarGesto(a, hablar(s, a, 0.6), suaveV((u - 0.43) / 0.06)), { ...CARAS.duda, asimetria: 0.6, mira }, suaveV((u - 0.78) / 0.06)); } },
    { espera: 60, mira: [-6.4, 3.3], pose: () => ({ cabeza: [-0.3, 0.2, 0], brazoD: [0.35, -0.15, -1.6], brazoI: [0.35, -0.15, -1.6] }), cara: () => ({ ...CARAS.duda, mira: [0, 0.6] }) },
  ], { desde: VISITA, hasta: 1438.6 });
  // don Fernando, el cura, ya está junto al muro cuando llega Lope: le muestra la grieta y después se queda con las manos
  // juntas; y Pero, de lejos, bajo la lluvia, mira al maestro (en 1440 entra de aprendiz con él)
  andante(aspecto('cura', 1437), [
    { espera: 5.5, mira: [-6.4, 3.6], pose: (u) => ({ cabeza: [-0.35, 0, 0], brazoD: mezcla3([-2.1, 0.25, -0.05], [-0.4, 0.05, -0.6], BRAZO, suaveV((u - 0.85) / 0.08)), manoD: -0.3 }) },
    { espera: 60, mira: [-5.6, 4.0], pose: () => ({ cabeza: [-0.2, 0.15, 0], brazoD: [-0.4, 0.05, -0.6], brazoI: [-0.4, 0.05, -0.6] }), cara: () => ({ ...CARAS.preocupa }) },
  ], { desde: VISITA, hasta: 1438.6 }).position.set(-6.9, 0, 6.9);
  andante(aspecto('pero', 1437.8), [{ espera: 70, mira: MAESTRO, pose: () => ({ cabeza: [0.05, 0, 0] }) }], { desde: VISITA, hasta: 1438.6 }).position.set(-3.4, 0, 8.1);
  // en el verano de 1437, al mediodía, la madre de Pero y él junto a la sepultura de su padre (la de 1432, delante del
  // tramo que después se raja: cementerio.ts)
  const [tx, tz] = PADRE;
  andante(aspecto('madre', 1437), [{ espera: 70, mira: [tx, tz], pose: () => ({ cabeza: [0.4, 0, 0], brazoD: [-0.35, 0.05, -0.55], brazoI: [-0.35, 0.05, -0.55] }) }], { desde: 1437.5, hasta: 1437.62 }).position.set(tx - 0.3, 0, tz + 1.05);
  andante(aspecto('pero', 1437), [{ espera: 70, mira: [tx, tz], pose: () => ({ cabeza: [0.3, 0, 0] }) }], { desde: 1437.5, hasta: 1437.62 }).position.set(tx + 0.45, 0, tz + 1.0);
  // dos que cruzan la plaza, cada uno a su paso
  andante(vecino(CORO[1]), [{ anda: [[-44, -2], [-18, 4]] }, { espera: 3, mira: [-14, 4] }, { anda: [[-18, 4], [-44, -2]] }, { espera: 2 }], { desfase: 6 });
  andante(vecina(CORO[4], { delantal: null }), [{ anda: [[-20, -12], [-38, 6]], vel: 1.0 }, { espera: 2 }, { anda: [[-38, 6], [-20, -12]], vel: 1.0 }, { espera: 2 }], { desfase: 3 });
  // a la fuente y de vuelta
  // (al caño del sur de la fuente, rodeando el abrevadero: pueblo/fuente.ts)
  andante(vecina(0x7a8aa0), [{ anda: [[-36, -20], [-30, -8], [-24, -10.65]], vel: 1.0 }, { espera: 5, mira: [-24, -13], pose: (u) => ({ lean: 0.5 * Math.sin(Math.min(1, u * 2) * Math.PI), brazoD: [-1.0, 0.1, -0.3], brazoI: [-1.0, 0.1, -0.3] }) }, { anda: [[-24, -10.65], [-30, -8], [-36, -20]], vel: 0.9 }, { espera: 3 }], { desde: 1330, desfase: 14.5 });
  // niños que se persiguen alrededor del olmo; en los años del prólogo, Pero (de 11) y Catalina (de 5), que se casan en
  // 1452 (la biblia): la boda podrá volver a este olmo
  const pts: [number, number][] = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [-11 + 3.2 * Math.cos(a), 18.6 + 2.4 * Math.sin(a)]; });
  for (let k = 0; k < 2; k++) {
    const anonimo = niño(CORO[(k * 3 + 2) % CORO.length], k % 2 === 1), suyo = k === 0 ? aspecto('pero', 1437) : aspecto('catalina', 1437);
    const correr = (a: Aspecto, desde: number, hasta: number) => andante(a, [{ anda: pts, vel: 2.6 }], { desfase: k * 1.6, desde, hasta });
    correr(anonimo, 1250, PROLOGO[0]); correr(suyo, PROLOGO[0], PROLOGO[1]); correr(anonimo, PROLOGO[1], 1501);
  }

  // los vencejos: ocho, en dos corros sobre la plaza
  const cuerpoV = VENCEJO.cuerpo(), alaV = VENCEJO.ala();
  for (let k = 0; k < 8; k++) {
    const cx = k < 4 ? -30 : -18, cz = k < 4 ? -2 : 6, r = 9 + 6 * R(), y = 13 + 7 * R(), w = (0.8 + 0.4 * R()) * (k % 2 ? 1 : -1), f = R() * 6.3;
    pajaro(cuerpoV, alaV, (s) => {
      const a = s * w + f;
      return { p: new THREE.Vector3(cx + r * Math.cos(a), y + 1.5 * Math.sin(a * 2.3), cz + r * Math.sin(a)), rumbo: -a + (w > 0 ? 0 : Math.PI), aleteo: 0.6 * Math.sin(s * 26 + f) * (Math.sin(s * 0.9 + f) > 0 ? 1 : 0.15) };
    });
  }
  // las cigüeñas: el nido está en la espadaña de la vieja desde 1230 (iglesia.ts)
  const cuerpoC = CIGÜEÑA.vuelo(), alaC = CIGÜEÑA.ala();
  // la que vuelve al nido: llega planeando desde el este y se posa (segundos 0 a 5 de cada 40), se queda, y vuelve a salir.
  // Al llegar se queda un momento en el aire, medio metro sobre el nido, y ahí se cambia por la de pie (la de al lado,
  // `otra`), que trae las alas abiertas, baja aleteando y las pliega; al salir, al revés. Antes se cambiaba en el nido,
  // de un cuadro al otro, y la cigüeña saltaba (Nico, 4-dic: «las cigüeñas también»)
  const NIDO = new THREE.Vector3(-13, 13.45 + 0.7, -0.45), ARRIBA = NIDO.clone().add(new THREE.Vector3(0, 0.45, 0));
  const DESDE = new THREE.Vector3(14, 17.5, -12), FUERA = new THREE.Vector3(-36, 24, 14), RUMBO_POSADA = -2.4;
  const POSA = 4.6, SALE = 25, ALZA = 0.4, LEVANTA = SALE + ALZA, FUERA_DE_VISTA = new THREE.Vector3(0, -100, 0);
  const enVuelo = (u: number): THREE.Vector3 => {
    if (u < POSA) { const e = 1 - (1 - u / POSA) ** 2; return DESDE.clone().lerp(ARRIBA, e).add(new THREE.Vector3(0, 2.5 * Math.sin(e * Math.PI) * (1 - e), 0)); }
    if (u < LEVANTA) return ARRIBA.clone();
    if (u < 32) { const e = ((u - LEVANTA) / (32 - LEVANTA)) ** 1.5; return ARRIBA.clone().lerp(FUERA, e); }
    const e = (u - 32) / 8, a = e * Math.PI;                     // de vuelta al este, en un arco por el sur
    return FUERA.clone().lerp(DESDE, e).add(new THREE.Vector3(0, 3 * Math.sin(a), 18 * Math.sin(a)));
  };
  const batir = (s: number) => 0.5 + 0.5 * Math.sin(s * 9);   // el aleteo fuerte, al frenar y al despegar
  pajaro(cuerpoC, alaC, (s) => {
    const u = ((s % 40) + 40) % 40, p = enVuelo(u), q = enVuelo(u + 0.05), posada = u >= POSA && u < LEVANTA;
    // se gira hacia donde va a quedar antes de posarse, y al salir parte mirando hacia allá
    const gira = u < POSA ? suaveV((u - POSA + 0.8) / 0.7) : u < 32 ? 1 - suaveV((u - LEVANTA) / 0.6) : 0;
    const frena = (u > POSA - 1.4 && u < POSA) || (u >= LEVANTA && u < LEVANTA + 1.2);
    return { p: posada ? FUERA_DE_VISTA : p, rumbo: angulo(Math.atan2(q.x - p.x, q.z - p.z), RUMBO_POSADA, gira),
      aleteo: frena ? batir(s) : 0.12 + 0.3 * Math.max(0, Math.sin(s * 0.7)) * Math.sin(s * 4.5) };
  }, 1230, 1496.2);
  // la que está en el nido, de pie, crotorando de vez en cuando (la cabeza atrás y el pico arriba)
  const pie = CIGÜEÑA.dePie(), cab = CIGÜEÑA.cabeza();
  // dos pollos en el nido, en verano (la-aldea.md: cigüeñas con pollos en julio)
  const pollo = CIGÜEÑA.pollo();
  for (const [dx, dz, r] of [[0.35, 0.1, 1.2], [0.25, -0.3, 2.4]] as const) { const m = meshOf(pollo); m.position.set(-13 + dx, 13.45, dz); m.rotation.y = r; vida.add(m); POLLOS.push(m); }
  const enNido = new THREE.Group(), cabeza = meshOf(cab); cabeza.position.set(0, 0.8, 0.27);
  enNido.add(meshOf(pie), cabeza); enNido.position.set(-13, 13.45, 0.25); enNido.rotation.y = 0.6; vida.add(enNido);
  PAJAROS.push({ g: enNido, d: cabeza, i: cabeza, desde: 1230, hasta: 1496.2,
    vuelo: () => ({ p: enNido.position, rumbo: 0.6, aleteo: 0 }) });
  // la que llegó, de pie a su lado mientras está posada; las dos crotoran al encontrarse. Trae las alas de la que vuela:
  // abiertas mientras baja al nido, se pliegan (se acortan hasta quedar bajo el negro del lomo) y no se ven más
  const otra = new THREE.Group(), cabeza2 = meshOf(cab), alaD = meshOf(alaC), alaI = meshOf(alaC); cabeza2.position.set(0, 0.8, 0.27);
  for (const a of [alaD, alaI]) a.position.set(0, 0.76, 0);
  otra.add(meshOf(pie), cabeza2, alaD, alaI); otra.position.set(NIDO.x, NIDO.y - 0.7, NIDO.z); otra.rotation.y = RUMBO_POSADA; vida.add(otra);
  const enElNido = new THREE.Vector3();
  PAJAROS.push({ g: otra, d: alaD, i: alaI, desde: 1230, hasta: 1496.2,
    vuelo: (s) => {
      const u = ((s % 40) + 40) % 40;
      if (u < POSA || u >= LEVANTA) return { p: FUERA_DE_VISTA, rumbo: RUMBO_POSADA, aleteo: 0 };
      const abajo = u < SALE ? suaveV((u - POSA) / ALZA) : 1 - suaveV((u - SALE) / ALZA);
      const abiertas = u < SALE ? 1 - suaveV((u - POSA - 0.15) / 0.5) : suaveV((u - SALE + 0.3) / 0.5);
      alaD.visible = alaI.visible = abiertas > 0.01;
      alaD.scale.x = 0.15 + 0.85 * abiertas; alaI.scale.x = -alaD.scale.x;
      return { p: enElNido.set(NIDO.x, NIDO.y - 0.7 + (ARRIBA.y - NIDO.y) * (1 - abajo), NIDO.z), rumbo: RUMBO_POSADA, aleteo: abiertas * batir(s) };
    } });
  const crotora = (s: number) => { const u = ((s % 40) + 40) % 40; return Math.max(u >= 5 && u < 9 ? Math.sin((u - 5) / 4 * Math.PI) : 0, Math.max(0, Math.sin(s * 0.45)) ** 8 * 0.6); };   // (sin saltos al empezar y al terminar)
  CROTORAR.push((s) => { const c = crotora(s); cabeza.rotation.x = -1.2 * c + 0.15 * c * Math.sin(s * 30); cabeza2.rotation.x = -1.2 * c + 0.15 * c * Math.sin(s * 31 + 1); });

  armarLluvia();
  // un pastor con sus ovejas, por el camino de la cantera, afuera de la villa
  const oveja = OVEJA();
  const ovejas: THREE.Mesh[] = [];
  for (let k = 0; k < 14; k++) { const m = meshOf(oveja); m.userData = { dx: (R() - 0.5) * 3.0, dz: -k * 0.75 - R() * 0.6, f: R() * 6 }; vida.add(m); ovejas.push(m); }
  // el pastor va detrás, al mismo paso: los dos dan la vuelta en el mismo segundo (34 m a 0,7 m/s)
  const ruta = (s: number) => { const x = 50 - ((s * 0.7) % 34); return { x, z: 20.2 + 0.4 * Math.sin(x * 0.2), rumbo: -Math.PI / 2 }; };
  REBAÑOS.push({ ovejas, ruta, desde: 1190, hasta: 1501 });
  andante(vecino(0x8a7a5a, { sombrero: 'paja', colorSombrero: 0xd8c08a, manto: 0x6a5a48 }), [{ anda: [[50, 20.6], [16, 20.6]], vel: 0.7 }]);

  // al alba, al campo: tres labradores con sus mulas (uno con dos) y, más atrás, el pastor del concejo con su rebaño. En
  // el alba del episodio 0 (segundos 0 a 7) van por la calle del Hospital, de la plaza hacia afuera
  const RL = rngOf(1438), mula = (pelo: number, atras: number, lado = 0): Seguidor => ({ m: meshOf(MULA(pelo)), atras, lado, f: RL() * 6 });
  const labrador = (c: number) => vecino(c, { sombrero: 'paja', colorSombrero: 0xd8c08a });
  recua(AL_CAMPO, 1.15, 28, labrador(0x7a6a4e), [mula(0x6e5a48, 1.9)]);
  recua(AL_CAMPO, 1.1, 52, labrador(0x5f6b5a), [mula(0x857a70, 1.9), mula(0x6e5a48, 4.2, 0.3)]);
  recua(AL_CAMPO, 1.2, 80, labrador(0x8a5a40), [mula(0x5e4a3a, 1.9)]);
  const rebaño: Seguidor[] = Array.from({ length: 22 }, (_, k) => ({ m: meshOf(oveja), atras: -(1.5 + (k % 11) * 0.9 + RL() * 0.6), lado: (RL() - 0.5) * 2.6, f: RL() * 6, oveja: true }));
  recua(AL_CAMPO, 0.8, 4, vecino(0x8a7a5a, { sombrero: 'paja', colorSombrero: 0xd8c08a, manto: 0x6a5a48 }), rebaño);
}
const CROTORAR: ((s: number) => void)[] = [];
const POLLOS: THREE.Mesh[] = [];

// ---------- la lluvia ----------
// La lluvia de lluvia.ts alrededor de la iglesia vieja, la cortina que chorrea del alero del sur justo sobre las
// sepulturas de junto a la puerta (la-grieta.md: el agua es la causa que más se repite en las visitas), y los charcos.
const LLUEVE: Lluvia[] = [];
const CHARCOS: THREE.Mesh[] = [];
function armarLluvia() {
  LLUEVE.push(new Lluvia({ n: 1600, x0: -28, x1: 14, z0: -14, z1: 24, alto: 16, vel: 9, viento: 0.14, largo: 0.8, semilla: 3 }));
  LLUEVE.push(new Lluvia({ n: 240, x0: -13.5, x1: 6.8, z0: 3.68, z1: 3.86, alto: 6.75, vel: 6.5, viento: 0, largo: 0.55, ancho: 0.012, color: 0xd4e0ee, semilla: 5 }));
  for (const l of LLUEVE) vida.add(l.grupo);
  const charco = cached('charco', (b) => b.add(new THREE.CylinderGeometry(1, 1, 0.02, 9), Mx(0, 0.012, 0, 1, 1, 1), { color: 0x8e9cae }));
  for (const [x, z, r] of [[-7.2, 4.0, 0.9], [-5.2, 4.3, 0.6], [-2.6, 4.1, 0.7], [-9.6, 4.2, 0.5], [-3.6, 6.2, 0.8], [-12, 9, 1.1]] as const) {
    const m = meshOf(charco); m.position.set(x, 0, z); m.scale.set(r, 1, r * 0.7); m.castShadow = false; vida.add(m); CHARCOS.push(m);
  }
}
function llover(seg: number, año: number, fuerza: number) {
  LLUEVE[0]?.cuadro(seg, fuerza);
  LLUEVE[1]?.cuadro(seg, año < 1496.2 ? Math.min(1, fuerza * 1.5) : 0);
  for (const c of CHARCOS) c.visible = fuerza > 0.01;
}
function pastorear(seg: number, año: number) {
  for (const R of REBAÑOS) {
    const v = año >= R.desde && año < R.hasta, c = R.ruta(seg);
    for (const m of R.ovejas) {
      m.visible = v; if (!v) continue;
      // (bajar a pastar y volver a levantar la cabeza lleva un rato: antes pasaba de un cuadro al otro, y la oveja saltaba;
      // y al andar, apenas se mece: antes rebotaba)
      const u = m.userData, ramonea = suaveV((Math.sin(seg * 0.8 + u.f) - 0.45) / 0.35);
      m.position.set(c.x - 2.2 + u.dz + 0.25 * Math.sin(seg * 0.5 + u.f), -0.04 * ramonea, c.z + u.dx);
      m.rotation.set(0.25 * ramonea, c.rumbo + 0.3 * Math.sin(seg * 0.3 + u.f), 0.025 * Math.sin(seg * 3.5 + u.f) * (1 - ramonea));
    }
  }
}

// ---------- al alba, al campo ----------
// Es julio, la siega: al alba los labradores salen de la villa con sus mulas, con la albarda y los serones, por la calle
// del Hospital y la de la Santísima Trinidad hacia la puerta de Uceda; detrás, el pastor con el rebaño del concejo (la
// dula), las ovejas delante (Nico, 2-dic: «las calles están vacías»). Cada uno anda su camino a su paso, una vuelta tras
// otra; las bestias y las ovejas lo siguen por el mismo camino, cada una a su distancia y corrida a un lado.
const AL_CAMPO: [number, number][] = [[43, -10], [45.6, -7.4], [45.65, 3.6], [47, 8], [98.3, 81.5], [124.5, 64.4], [165.6, 32.2], [169, 14.5], [174.4, 15.5], [215, 40], [260, 60]];
interface Seguidor { m: THREE.Mesh; atras: number; lado: number; f: number; oveja?: boolean }
interface Recua { camino: [number, number][]; largo: number; vel: number; desfase: number; dur: number; siguen: Seguidor[] }
const RECUAS: Recua[] = [];
function enCamino(c: [number, number][], d: number) {
  for (let i = 0; i < c.length - 1; i++) {
    const a = c[i], b = c[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d > L && i < c.length - 2) { d -= L; continue; }
    const u = Math.max(0, Math.min(1, d / L)), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, dx, dz };
  }
  return { x: c[0][0], z: c[0][1], dx: 1, dz: 0 };
}
function recua(camino: [number, number][], vel: number, d0: number, quien: Aspecto, siguen: Seguidor[], pausa = 3) {
  const largo0 = largo(camino), dur = largo0 / vel + pausa, desfase = d0 / vel;
  andante(quien, [{ anda: camino, vel }, { espera: pausa }], { desfase, desde: 1300 });
  for (const s of siguen) { s.m.castShadow = true; vida.add(s.m); }
  RECUAS.push({ camino, largo: largo0, vel, desfase, dur, siguen });
}
function arrear(seg: number, año: number) {
  for (const R of RECUAS) {
    const t = ((seg + R.desfase) % R.dur + R.dur) % R.dur, d = Math.min(R.largo, t * R.vel), anda = t * R.vel < R.largo;
    for (const s of R.siguen) {
      s.m.visible = año >= 1300;
      const q = enCamino(R.camino, Math.max(0, d - s.atras)), nx = -q.dz, nz = q.dx, paso = anda ? seg * (s.oveja ? 7 : 5) + s.f : 0;
      const ramonea = s.oveja ? suaveV((Math.sin(seg * 0.8 + s.f) - 0.6) / 0.3) : 0;
      s.m.position.set(q.x + nx * s.lado + (s.oveja ? 0.2 * Math.sin(seg * 0.5 + s.f) : 0), s.oveja ? -0.04 * ramonea : 0.025 * Math.abs(Math.sin(paso)), q.z + nz * s.lado);
      s.m.rotation.set(0.25 * ramonea, Math.atan2(q.dx, q.dz) + (s.oveja ? 0.25 * Math.sin(seg * 0.3 + s.f) : 0), (s.oveja ? 0.02 : 0.03) * Math.sin(paso) * (1 - ramonea));
    }
  }
}

// ---------- cada cuadro ----------
// tañen: cuándo voltean las campanas; viento: cuánto se mecen las copas; lluvia: de 0 a 1; misa: salen los que van a misa
export interface Animo { tañen?: [number, number][]; viento?: number; lluvia?: number; misa?: boolean }
export function vivir(seg: number, año: number, o: Animo = {}) {
  VIENTO.fuerza = Math.min(1, (o.viento ?? 0.045) / 0.07);            // viento: el de antes, en radianes; 0,07 es fuerte
  for (const v of VIVOS) soplar(v, seg, VIENTO.fuerza);
  tocar(seg, o.tañen ?? []);
  fluir(seg);
  for (const A of ANDANTES) mover(A, seg, año, o);
  for (const m of POLLOS) { m.visible = año >= 1230 && año < 1496.2 && año % 1 > 0.35 && año % 1 < 0.7; m.rotation.x = 0.15 * Math.sin(seg * 2 + m.rotation.y); }
  llover(seg, año, o.lluvia ?? 0);
  volar(seg, año); pastorear(seg, año); humear(seg, año); arrear(seg, año);
  for (const f of CROTORAR) f(seg);
}
// fuera de los episodios: todo quieto y sin la gente que anda
export function quieto() {
  for (const v of VIVOS) calmar(v);
  for (const c of CAMPANAS) c.m.rotation.set(0, 0, 0);
}
