// Una conversación en primer plano, para ver cómo se ven los personajes de cerca (version-final.md §5 y §7): Maestre
// Lope y Pero en 1446, cuando Pero ya es oficial y elige su marca (biblia, episodio 18). El diálogo es una muestra para
// probar los planos, no el guion del episodio: lo que dice cabe en lo documentado (los canteros firmaban las cuentas
// con su marca y la marca va en la cara vista, *labra* §6); que se pagara por pieza marcada es hipótesis y no se dice.
//
// Todo es función del tiempo t (segundos desde que empieza): la boca sigue las letras de la línea (vocales abiertas,
// m, b y p cerradas), los ojos parpadean cada tanto, quien escucha asiente al final de las frases, y la cámara corta
// entre el plano de los dos, los planos por encima del hombro y los primeros planos.
import * as THREE from 'three';
import { dynamic, scene } from '../motor/render';
import { Builder, Mx, box } from '../motor/geometria';
import { clamp, sm } from '../motor/util';
import { Gesto, Personaje, PoseP, crearPersonaje, gesto, posar } from '../gente/personaje';
import { COLOR, aspecto } from '../gente/personajes';

export const AÑO_CONV = 1446.7;
type Plano = 'dos' | 'sobreA' | 'sobreB' | 'cercaA' | 'cercaB';
type Ademan = 'mano' | 'senala' | 'pecho' | 'abre' | null;
interface Linea { quien: 0 | 1; texto: string; plano: Plano; ademan?: Ademan; cara?: Gesto; oyente?: Gesto }
const NOMBRES = ['Maestre Lope', 'Pero'], COLORES = [COLOR.lope, COLOR.pero];
const LINEAS: Linea[] = [
  { quien: 0, texto: 'Ya eres oficial. Te hace falta una marca.', plano: 'dos', ademan: 'mano', cara: { cejas: 0.3 } },
  { quien: 1, texto: '¿Una marca? ¿Para qué la quiero?', plano: 'sobreA', cara: { cejas: 0.9 }, ademan: 'pecho' },
  { quien: 0, texto: 'Para firmar en el cuaderno de la fábrica, como los demás. Y para ponerla en la cara de cada piedra que labres.', plano: 'cercaA', ademan: 'abre', oyente: { cejas: 0.4 } },
  { quien: 1, texto: '¿En todas?', plano: 'cercaB', cara: { cejas: 1, abre: 0.1 } },
  { quien: 0, texto: 'En las que salgan bien. Escógela con cuidado: no puede ser la de nadie más.', plano: 'sobreB', ademan: 'senala', cara: { ceno: 0.4, sonrisa: 0.2 } },
  { quien: 1, texto: 'Esta.', plano: 'dos', ademan: 'senala', cara: { sonrisa: 0.5 }, oyente: { cejas: 0.5 } },
  { quien: 0, texto: 'Bien. Ahora que no se te olvide cómo se hace.', plano: 'cercaA', cara: { sonrisa: 0.8 }, oyente: { sonrisa: 0.6 } },
];
// cuánto dura cada línea: lo que tarda en decirse, a unas 14 letras por segundo, y una pausa
const LETRAS = 14, PAUSA = 0.9;
const dura = (l: Linea) => 0.4 + l.texto.length / LETRAS + PAUSA;
export const INICIOS = LINEAS.reduce<number[]>((a, l, i) => (a.push(i ? a[i - 1] + dura(LINEAS[i - 1]) : 0.6), a), []);
export const DURACION = INICIOS[INICIOS.length - 1] + dura(LINEAS[LINEAS.length - 1]) + 0.8;

// ---------- dónde: en el atrio, al sur de la cabecera que sube; la iglesia vieja detrás ----------
const A0 = new THREE.Vector3(8.4, 0.05, 15.2), B0 = new THREE.Vector3(9.7, 0.05, 15.0);   // Lope y Pero
const EJE = B0.clone().sub(A0).setY(0).normalize(), LADO = new THREE.Vector3(-EJE.z, 0, EJE.x);   // LADO apunta a la cámara (al sur)
let A: Personaje, B: Personaje;
export function armarConversacion() {
  A = crearPersonaje(aspecto('lope', AÑO_CONV)); B = crearPersonaje(aspecto('pero', AÑO_CONV));
  A.position.copy(A0); B.position.copy(B0);
  A.rotation.y = Math.atan2(EJE.x, EJE.z); B.rotation.y = Math.atan2(-EJE.x, -EJE.z);
  A.visible = B.visible = false;
  dynamic.add(A, B);
  armarPaisaje();
}
export function mostrarConversacion(v: boolean) { A.visible = B.visible = paisaje.visible = v; }

// ---------- el paisaje de lejos ----------
// En la isométrica la maqueta flota sobre el fondo; a la altura de los ojos se vería el borde del mundo. Para el primer
// plano, alrededor de la maqueta sigue el campo (tablas de cultivo de colores de la meseta) y en el horizonte, lomas
// que se aclaran y se vuelven azules con la distancia.
let paisaje: THREE.Mesh;
function armarPaisaje() {
  const b = new Builder(), R = (i: number) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
  // el suelo de afuera rodea la maqueta sin meterse debajo (dos superficies casi juntas pelean de lejos), en losas de
  // 100 m: un triángulo enorme pierde precisión de profundidad
  for (let x = -900; x < 900; x += 100) for (let z = -900; z < 900; z += 100) {
    const x0 = x, x1 = x + 100, z0 = z, z1 = z + 100;
    for (const [a0, a1, c0, c1] of [[x0, Math.min(x1, -50), z0, z1], [Math.max(x0, 40), x1, z0, z1], [Math.max(x0, -50), Math.min(x1, 40), z0, Math.min(z1, -36)], [Math.max(x0, -50), Math.min(x1, 40), Math.max(z0, 36), z1]])
      if (a1 > a0 && c1 > c0) box(b, a0, -0.6, c0, a1, 0, c1, { color: 0xb9b675 });
  }
  const CAMPOS = [0xd9bf6a, 0xc7a35a, 0x9fae5e, 0xb08a5a, 0xcbb97a, 0x8fa25a];
  for (let i = 0; i < 160; i++) {
    const a = R(i) * Math.PI * 2, r = 70 + R(i + 300) * 260, x = Math.cos(a) * r, z = Math.sin(a) * r, w = 20 + R(i + 600) * 40, d = 14 + R(i + 900) * 30;
    if (Math.abs(x + 5) < 60 && Math.abs(z) < 48) continue;
    b.add(new THREE.BoxGeometry(1, 1, 1), Mx(x, 0.05 + 0.04 * (i % 3), z, w, 0.1, d, R(i + 1200) * 0.6 - 0.3), { color: CAMPOS[i % CAMPOS.length] });   // de distinto alto: lejos, un centímetro no alcanza
  }
  for (let i = 0; i < 26; i++) {                                     // las lomas del horizonte
    const a = i / 26 * Math.PI * 2 + R(i + 50) * 0.2, r = 380 + R(i + 70) * 160, h = 18 + R(i + 90) * 40;
    const lejos = (r - 380) / 160, c = new THREE.Color(0x8fa07a).lerp(new THREE.Color(0xb7c8d6), 0.35 + 0.4 * lejos);
    b.add(new THREE.IcosahedronGeometry(1, 1), Mx(Math.cos(a) * r, -h * 0.2, Math.sin(a) * r, 90 + R(i + 110) * 80, h, 60 + R(i + 130) * 50, a), { _c: c });
  }
  paisaje = b.mesh(false); paisaje.visible = false; scene.add(paisaje);
}

// ---------- la boca: una forma por letra ----------
function letra(ch: string): Gesto {
  const c = ch.toLowerCase();
  if ('aá'.includes(c)) return { abre: 0.85, ancho: 0.3 };
  if ('eé'.includes(c)) return { abre: 0.5, ancho: 0.7 };
  if ('ií'.includes(c)) return { abre: 0.28, ancho: 1 };
  if ('oó'.includes(c)) return { abre: 0.65, ancho: -0.8 };
  if ('uú'.includes(c)) return { abre: 0.3, ancho: -1 };
  if ('mbp'.includes(c)) return { abre: 0, ancho: 0 };
  if ('fv'.includes(c)) return { abre: 0.12, ancho: 0.3 };
  if (/[a-zñ]/.test(c)) return { abre: 0.3, ancho: 0.2 };
  return { abre: 0, ancho: 0 };
}
function boca(texto: string, t: number): Gesto {
  const k = t * LETRAS;
  if (k < 0 || k >= texto.length) return { abre: 0, ancho: 0 };
  const i = Math.floor(k), f = sm(k - i), a = letra(texto[i]), b = letra(texto[Math.min(texto.length - 1, i + 1)]);
  return { abre: (a.abre! * (1 - f) + b.abre! * f) * 0.9, ancho: a.ancho! * (1 - f) + b.ancho! * f };
}
// pseudoazar sin estado, para parpadeos y pequeños movimientos
const h1 = (x: number) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };
function parpado(t: number, semilla: number) {
  const periodo = 3.4, k = Math.floor((t + semilla) / periodo), t0 = k * periodo + h1(k + semilla) * 1.8, d = t + semilla - t0;
  return d >= 0 && d < 0.16 ? Math.abs(d - 0.08) / 0.08 : 1;
}
const mezcla = (a: Gesto, b: Gesto, f: number): Gesto => {
  const out: Gesto = {};
  for (const k of ['abre', 'ancho', 'sonrisa', 'cejas', 'ceno'] as const) out[k] = (a[k] ?? 0) * (1 - f) + (b[k] ?? 0) * f;
  return out;
};

// ---------- los ademanes: brazo derecho [adelante, costado, codo] y la mano ----------
const REPOSO: [number, number, number] = [0.05, 0.08, -0.18];
function ademan(a: Ademan, f: number): { brazo: [number, number, number]; mano: number; brazoI?: [number, number, number] } {
  const lerp = (p: [number, number, number]): [number, number, number] => [REPOSO[0] + (p[0] - REPOSO[0]) * f, REPOSO[1] + (p[1] - REPOSO[1]) * f, REPOSO[2] + (p[2] - REPOSO[2]) * f];
  switch (a) {
    case 'mano': return { brazo: lerp([-0.35, 0.18, -1.25]), mano: -0.5 * f };
    case 'abre': return { brazo: lerp([-0.45, 0.35, -1.0]), mano: -0.9 * f, brazoI: [REPOSO[0] - 0.4 * f, REPOSO[1] + 0.3 * f, REPOSO[2] - 0.9 * f] };
    case 'senala': return { brazo: lerp([-1.05, 0.05, -0.25]), mano: 0.1 * f };
    case 'pecho': return { brazo: lerp([-0.35, -0.25, -1.9]), mano: 0.2 * f };
    default: return { brazo: REPOSO, mano: 0 };
  }
}

// ---------- el estado en el instante t ----------
export interface EstadoConv { linea: number; quien: string; color: number; texto: string; plano: Plano }
export function conversar(t: number, cam: THREE.PerspectiveCamera, libre: boolean): EstadoConv | null {
  let i = -1; for (let k = 0; k < LINEAS.length; k++) if (t >= INICIOS[k]) i = k;
  const L = i >= 0 ? LINEAS[i] : null, tl = L ? t - INICIOS[i] : 0, hablando = L ? tl < L.texto.length / LETRAS + 0.2 : false;
  [A, B].forEach((p, quien) => {
    const habla = L && L.quien === quien, base: Gesto = habla ? (L!.cara ?? {}) : (L?.oyente ?? {}), sem = quien * 1.7;
    // la cara: la de la línea, que entra y sale suave, más la boca y el parpadeo
    const fCara = L ? sm(clamp(tl / 0.4)) * (1 - sm(clamp((tl - dura(L) + 0.5) / 0.5))) : 0;
    const g = mezcla({}, base, fCara);
    if (habla && hablando) { const m = boca(L!.texto, tl - 0.2); g.abre = Math.max(g.abre ?? 0, m.abre ?? 0); g.ancho = m.ancho; }
    g.parpado = parpado(t, sem);
    gesto(p, g);
    // el cuerpo: respira, se apoya en una pierna y la cabeza se mueve apenas; quien escucha asiente al final de las frases
    let nod = 0;
    if (!habla && L) { const fin = L.texto.length / LETRAS + 0.2; nod = Math.max(0, Math.sin(clamp((tl - fin + 0.5) / 0.7) * Math.PI)) * 0.16; }
    if (habla && hablando) nod = Math.sin(tl * 5.3 + sem) * 0.035 + Math.sin(tl * 2.1) * 0.03;
    const fA = habla ? sm(clamp((tl - 0.15) / 0.45)) * (1 - sm(clamp((tl - L!.texto.length / LETRAS - 0.1) / 0.6))) : 0;
    const ad = ademan(habla ? L!.ademan ?? null : null, fA);
    const pose: PoseP = {
      respira: t * 1.5 + sem, peso: Math.sin(t * 0.23 + sem * 2) * 0.7, lean: habla ? 0.03 : -0.01,
      cabeza: [nod + 0.04 * Math.sin(t * 0.7 + sem), 0.05 * Math.sin(t * 0.37 + sem * 3), 0.03 * Math.sin(t * 0.5 + sem)],
      brazoD: ad.brazo, manoD: ad.mano, brazoI: ad.brazoI,
    };
    posar(p, pose);
  });
  if (!libre) ponerCamara(cam, L ? L.plano : 'dos', L ? tl : t);
  return L ? { linea: i, quien: NOMBRES[L.quien], color: COLORES[L.quien], texto: L.texto, plano: L.plano } : null;
}

// ---------- los planos ----------
const OJOS = 1.5;
// el medio de la cara, un poco abajo para que entren los hombros
const cara = (p: Personaje) => { const M = p.userData.M; return p.position.clone().setY(M.menton + M.cab * 0.42); };
function ponerCamara(cam: THREE.PerspectiveCamera, plano: Plano, tl: number) {
  const m = A0.clone().lerp(B0, 0.5), deriva = 1 - 0.03 * clamp(tl / 6);   // un acercamiento muy lento durante cada plano
  const cabeza = (p: THREE.Vector3) => p.clone().setY(OJOS + 0.05);
  let pos: THREE.Vector3, mira: THREE.Vector3, fov: number;
  switch (plano) {
    case 'dos': pos = m.clone().addScaledVector(LADO, 3.0 * deriva).setY(1.5); mira = m.clone().setY(1.3); fov = 30; break;
    case 'sobreA': pos = A0.clone().addScaledVector(EJE, -0.75 * deriva).addScaledVector(LADO, 0.42).setY(1.62); mira = cabeza(B0).addScaledVector(LADO, 0.05); fov = 30; break;
    case 'sobreB': pos = B0.clone().addScaledVector(EJE, 0.75 * deriva).addScaledVector(LADO, 0.42).setY(1.62); mira = cabeza(A0).addScaledVector(LADO, 0.05); fov = 30; break;
    case 'cercaA': pos = A0.clone().addScaledVector(EJE, 1.4 * deriva).addScaledVector(LADO, 0.55).setY(1.52); mira = cara(A); fov = 24; break;
    case 'cercaB': pos = B0.clone().addScaledVector(EJE, -1.4 * deriva).addScaledVector(LADO, 0.55).setY(1.52); mira = cara(B); fov = 24; break;
  }
  cam.position.copy(pos); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(mira); cam.updateProjectionMatrix();
}
export function inicioDeLinea(i: number) { return INICIOS[clamp(i, 0, LINEAS.length - 1)]; }
export const nLineas = LINEAS.length;
export const centroConv = () => A0.clone().lerp(B0, 0.5).setY(1.3);
