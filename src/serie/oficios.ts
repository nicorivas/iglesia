// Los edificios de la villa que la serie va a usar como escenario (Nico, 24-nov: «así lo usemos como escenario constante
// para distintos capítulos»), cada uno con lo suyo a la vista: la herrería de maestre Farax (episodios 24 y 45), el horno
// de poya, el mesón del camino real, la alhóndiga del grano (Diego Ruiz trata en grano) y la sinagoga de la aljama (Don
// Samuel, episodios 57 y 58). Cada uno tiene su lugar reservado en el trazado (RESERVAS: el lado de manzana que da a la
// calle más cerca de un punto): barrios.ts arma las casas alrededor, y lugares.ts sabe dónde mirarlo.
//
// Lo que se apoya en una fuente: en la tierra de Madrid el herrero era casi siempre moro, con título de maestre (biblia,
// maestre Farax); el horno, del concejo o del señor, arrendado a un hornero que cobraba en pan, la poya (la-aldea.md §1);
// por Torrelaguna pasaba el camino real de Burgos a Madrid (la-aldea.md §3), y en la calle de la Estrella hay un edificio
// de los siglos XIV y XV que fue alhóndiga (ídem); Torrelaguna tenía aljama y sinagoga (biblia). Dónde estaba cada uno y
// cómo era, ⟨de trabajo⟩. El potro de herrar, el ramo del mesón y la pala del horno son lo común en Castilla.
import * as THREE from 'three';
import { Pieza } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3 } from '../motor/util';
import { FIRE } from '../obra/paleta';
import { humo } from './vida';
import { faldon } from './adorno';
import { casa, type Frente } from './pueblo/casa';
import { Marco } from './pueblo/marco';
import { ESF, ICO0, abrevadero, almiar, banco, carro, cobertizo, estercolero, gallinero, haces, horno, lena, pozo, sacos, tendedero } from './pueblo/enseres';
import { Tapias, type Solar } from './pueblo/corral';
import { mata } from './pueblo/calle';

type Azar = () => number;
// lo que deja un edificio en su lado de la manzana: su casa (para lo de la puerta) y lo que va en su solar de atrás
export interface Hecho { frente: Frente; patio?: (s: Solar, R: Azar) => void; sinSolar?: boolean }
// un edificio con su frente en la calle más cerca de `en` (x, z), w de frente y d de fondo; `fondo`: hasta dónde llega
// su solar, si lo quiere más largo que el de las casas
export interface Reserva { id: string; nombre: string; en: [number, number]; w: number; d?: number; fondo?: number;
  hacer: (x: number, z: number, ang: number, w: number, d: number, R: Azar) => Hecho }

const madera = (o: Pieza, color = 0x8a6446): Pieza => ({ ...o, color, kind: Kind.Madera });
const PIEDRA = 0xcdbb97, HIERRO = 0x3a3430;

// ---------- la herrería ----------
// La casa del herrero, angosta y de dos pisos, y a su lado la fragua: un portal abierto a la calle, con el tejado alto
// adelante y bajando hacia atrás, para que desde la calle se vea todo lo de adentro: contra la pared del fondo, el hogar
// de piedra con su lumbre, la campana y el cañón que sale por el tejado; el fuelle con su palanca, el yunque en su tajo,
// la pila de templar, las herramientas colgadas y los picos de la obra esperando el filo. Afuera, el potro de herrar.
function herreria(x: number, z: number, ang: number, w: number, d: number, R: Azar): Hecho {
  const t0 = 1405, hw = w / 2, m = new Marco(x, z, ang), wc = 4.4, wp = w - wc;   // de -hw a -hw + wp, el portal; lo demás, la casa
  const fr = casa({ x: m.P(hw - wc / 2, 0, 0).x, z: m.P(hw - wc / 2, 0, 0).z, ang, w: wc, d, pisos: 2, t0, chimenea: 1, muro: 0xe9d6b4, puertaEn: -0.6, vuela: [0, 0.3] }, R);
  const o: Pieza = { t0: t0 + 0.3 }, p = madera(o, 0x7a5a3c), u0 = -hw, u1 = -hw + wp;
  // el portal, de 3,6 m de hondo: la pared del fondo, dos pies derechos adelante, la carrera y el tejado de una sola agua,
  // alto adelante (así, desde la calle y desde arriba, se ve el hogar); detrás, el patio del carbón
  const dp = 3.6, yF = 4.55, yB = 3.4, vB = -dp - 0.8;
  m.caja(u0, u1, 0, 3.5, -dp - 0.35, -dp, { ...o, color: 0xe2d2b2, jitter: 0.03 });
  m.caja(u0, u1, 0, 0.06, -dp, 0, { ...o, color: 0xa89a82 });                              // el suelo, de tierra batida y ceniza
  for (const u of [u0 + 0.2, u1 - 0.15]) m.caja(u - 0.11, u + 0.11, 0, 4.4, -0.3, -0.08, p);
  m.caja(u0, u1, 4.3, 4.52, -0.32, -0.06, p);
  m.viga([u0 + 0.2, 4.4, -0.2], [u0 + 0.2, 3.5, -dp - 0.2], 0.14, 0.16, p, 'u');            // la viga del costado
  const A = m.P(u1 + 0.05, yB, vB), B = m.P(u0 - 0.25, yB, vB), arriba = m.P(u0, yF, 0.45);
  faldon(A, B, arriba, () => Math.hypot(0.45 - vB, yF - yB), () => t0, { color: 0xc4603e }, 1);
  const T = new Tapias({ t0 }); T.tramo(m.P(u0, 0, -dp - 0.35).x, m.P(u0, 0, -dp - 0.35).z, m.P(u0, 0, -d).x, m.P(u0, 0, -d).z); T.levantar();
  m.pon(ICO0, u0 + 1.4, 0.1, -dp - 2.2, 1.0, 0.5, 0.8, { ...o, color: 0x2e2a28 });          // el carbón
  lena(m.hijo(u1 - 1.1, -d + 0.35), o, R);
  // la fragua, contra el fondo
  const uF = u0 + 1.5, vF = -dp;
  m.caja(uF - 0.85, uF + 0.85, 0, 0.82, vF, vF + 1.1, { ...o, color: 0xb8a68a, kind: Kind.Silleria });
  m.caja(uF - 0.8, uF + 0.8, 0.82, 0.88, vF + 0.05, vF + 1.05, { ...o, color: 0x9a5a40 });
  m.caja(uF - 0.32, uF + 0.32, 0.88, 0.95, vF + 0.2, vF + 0.75, { ...o, color: 0x2e2a28 });
  m.caja(uF - 0.16, uF + 0.16, 0.9, 1.0, vF + 0.32, vF + 0.62, { ...o, color: FIRE, kind: Kind.Fuego });   // la lumbre
  m.ponQ(new THREE.CylinderGeometry(0.3, 0.95, 0.85, 4), uF, 2.0, vF + 0.5, new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), Math.PI / 4), new V3(1, 1, 0.75), { ...o, color: 0x8f877a });
  m.caja(uF - 0.28, uF + 0.28, 2.4, 5.2, vF + 0.12, vF + 0.66, { ...o, color: 0xd9ccb2 });
  m.caja(uF - 0.36, uF + 0.36, 5.2, 5.32, vF + 0.04, vF + 0.74, { ...o, color: 0x8f8270 });
  const boca = m.P(uF, 5.55, vF + 0.39);
  humo(new V3(boca.x, boca.y, boca.z), t0, 1e4);
  // el fuelle: dos tablas y el cuero, con la boca hacia el hogar, y la palanca que lo mueve
  const uB = uF + 0.95;
  m.caja(uB, uB + 1.4, 0.95, 1.01, vF + 0.3, vF + 0.9, madera(o));
  m.viga([uB + 0.02, 1.04, vF + 0.6], [uB + 1.4, 1.4, vF + 0.6], 0.6, 0.05, madera(o));
  m.caja(uB + 0.1, uB + 1.3, 1.0, 1.2, vF + 0.34, vF + 0.86, { ...o, color: 0x5a3a28 });
  m.viga([uB - 0.15, 0.98, vF + 0.6], [uB + 0.1, 0.98, vF + 0.6], 0.07, 0.07, { ...o, color: HIERRO });
  m.viga([uB + 1.6, 0, vF + 0.6], [uB + 1.6, 2.3, vF + 0.6], 0.12, 0.12, p, 'u');
  m.viga([uB + 0.6, 2.25, vF + 0.6], [uB + 2.2, 2.05, vF + 0.6], 0.07, 0.07, p, 'u');
  m.viga([uB + 1.3, 1.38, vF + 0.6], [uB + 1.0, 2.2, vF + 0.6], 0.015, 0.015, { ...o, color: 0x6a5a48 });
  // el yunque en su tajo, en el medio; la pila de templar junto al hogar; las herramientas en la pared del costado
  const uY = uF + 0.7, vY = -1.5;
  m.pon(new THREE.CylinderGeometry(0.28, 0.32, 0.55, 8), uY, 0.275, vY, 1, 1, 1, madera(o, 0x7a5a3c));
  m.caja(uY - 0.24, uY + 0.24, 0.55, 0.75, vY - 0.09, vY + 0.09, { ...o, color: HIERRO });
  m.ponQ(new THREE.ConeGeometry(0.07, 0.3, 6), uY + 0.38, 0.69, vY, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)), new V3(1, 1, 1), { ...o, color: HIERRO });
  m.caja(u0 + 0.3, u0 + 0.8, 0, 0.5, vF + 1.25, vF + 1.95, { ...o, color: PIEDRA, kind: Kind.Silleria });
  m.caja(u0 + 0.37, u0 + 0.73, 0.45, 0.52, vF + 1.32, vF + 1.88, { ...o, color: 0x3f5a6a });
  const lado = m.hijo(u1, -1.9, -Math.PI / 2);                  // en la pared de la casa, mirando al portal
  lado.caja(-1.0, 1.0, 1.6, 1.68, 0, 0.08, madera(o));
  for (let k = 0; k < 7; k++) { const u = -0.9 + k * 0.3, l = 0.35 + R() * 0.25; lado.caja(u - 0.02, u + 0.02, 1.6 - l, 1.6, 0.06, 0.1, { ...o, color: HIERRO }); }
  for (let k = 0; k < 3; k++) {                                   // picos y escodas de la obra, esperando el filo
    const u = uY + 0.9 + k * 0.32;
    m.viga([u, 0.02, vF + 0.45], [u + 0.08, 1.05, vF + 0.06], 0.04, 0.04, madera(o, 0xa07a55), 'u');
    m.caja(u + 0.02, u + 0.14, 1.0, 1.06, vF + 0.0, vF + 0.3, { ...o, color: HIERRO });
  }
  // el potro de herrar, en la calle delante del portal: cuatro pies, los largueros, el yugo y el torno
  const pu = u0 + 1.35, pv0 = 0.45, pv1 = 1.45;
  for (const u of [pu - 1.05, pu + 1.05]) for (const v of [pv0, pv1]) m.caja(u - 0.1, u + 0.1, 0, 1.9, v - 0.1, v + 0.1, p);
  for (const v of [pv0, pv1]) m.caja(pu - 1.2, pu + 1.2, 1.5, 1.66, v - 0.08, v + 0.08, p);
  m.caja(pu + 0.95, pu + 1.15, 1.15, 1.3, pv0 - 0.12, pv1 + 0.12, p);
  m.ponQ(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8), pu - 1.05, 0.9, (pv0 + pv1) / 2, new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), new V3(1, 1, 1), p);
  return { frente: fr };
}

// ---------- el horno de poya ----------
// La casa del horno, con su puerta ancha, el poyo largo donde esperan las que traen el pan en tablas, la pala y los haces
// de sarmientos; detrás, en el solar, la bóveda del horno pegada a la casa, y más leña.
function hornoDePoya(x: number, z: number, ang: number, w: number, d: number, R: Azar): Hecho {
  const t0 = 1380, hw = w / 2;
  const fr = casa({ x, z, ang, w, d, pisos: 1, t0, chimenea: 1, puerta: 'sencilla', puertaEn: -hw + 1.6, hueco: [-hw + 2.4, hw], muro: 0xf2e6d0 }, R);
  const m = fr.m, o: Pieza = { t0: t0 + 0.5 };
  m.caja(-hw + 2.6, hw - 2.6, 0, 0.45, 0.02, 0.42, { ...o, color: PIEDRA, kind: Kind.Silleria });   // el poyo largo
  for (const [u0, n] of [[-hw + 2.9, 5], [-hw + 4.9, 4]] as const) {   // tablas con los panes
    m.caja(u0, u0 + 1.6, 0.45, 0.49, 0.06, 0.38, madera(o, 0xbb8652));
    for (let k = 0; k < n; k++) m.pon(ESF, u0 + 0.2 + k * 0.3, 0.53, 0.22, 0.12, 0.06, 0.12, { ...o, color: 0xe6d3ad, jitter: 0.04 });
  }
  m.viga([-hw + 2.45, 0.02, 0.5], [-hw + 2.75, 2.9, 0.08], 0.05, 0.05, madera(o, 0xa07a55), 'u');   // la pala
  m.caja(-hw + 2.5, -hw + 2.9, 2.6, 2.62, 0.04, 0.5, madera(o, 0xa07a55));
  haces(m.hijo(hw - 1.3, 0), o, 7, R);
  return { frente: fr, patio: (s, Q) => {
    const k = s.m, r = Math.min(1.5, s.ancho / 2 - 0.35);
    horno(k.hijo(0, r + 0.2, 0), { t0 }, r);
    if (s.fondo > 2 * r + 1.6) haces(k.hijo(0, s.fondo - 1.2, Math.PI), { t0 }, 6, Q);
  } };
}

// ---------- la alhóndiga ----------
// La casa del grano, de piedra, con portada de dovelas, esquinas de sillería y rejas; delante, un carro con sacos que se
// descargan y la medida; en el solar, los sacos bajo una tejavana.
function alhondiga(x: number, z: number, ang: number, w: number, d: number, R: Azar): Hecho {
  const t0 = 1360, hw = w / 2;
  const fr = casa({ x, z, ang, w, d, pisos: 2, piedra: true, puerta: 'dovelas', esquinas: true, rejas: true, t0, chimenea: 0, puertaEn: 0 }, R);
  const m = fr.m, o: Pieza = { t0: t0 + 0.5 };
  carro(m.hijo(-hw + 2.2, 2.6, Math.PI), o);
  sacos(m.hijo(-hw + 4.1, 0.45, 0), o, 4, R);
  sacos(m.hijo(3.3, 0.35, 0), o, 6, R);
  m.pon(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 10, 1, true), 4.6, 0.1, 0.6, 1, 1, 1, madera(o, 0x93613b));   // el celemín
  m.pon(ICO0, 4.9, 0.02, 0.85, 0.3, 0.04, 0.25, { ...o, color: 0xd9b866 });
  return { frente: fr, patio: (s, Q) => {
    const k = s.m, tw = Math.min(s.ancho - 0.6, 4.5);
    if (tw > 2.5 && s.fondo > 4) { const c = k.hijo(0, s.fondo - 0.25, Math.PI); cobertizo(c, { t0 }, tw, 2.4); sacos(c.hijo(0, 1.0), { t0 }, Math.floor(tw / 0.55) * 2, Q); }
  } };
}

// ---------- la sinagoga ----------
// Una sala alta y sencilla, sin adornos por fuera (las sinagogas castellanas se adornaban por dentro): muros encalados,
// las ventanas chicas arriba, la puerta de dovelas y el tejado más alto que el de las casas de al lado.
function sinagoga(x: number, z: number, ang: number, w: number, d: number, R: Azar): Hecho {
  const fr = casa({ x, z, ang, w, d, pisos: 1, nave: 7.4, t0: 1350, puerta: 'dovelas', puertaEn: 0, chimenea: 0, muro: 0xf2ead8 }, R);
  const m = fr.m, o: Pieza = { t0: 1350.5 };
  for (const s of [-1, 1]) m.caja(s * 2.3 - 0.6, s * 2.3 + 0.6, 0, 0.45, 0.02, 0.42, { ...o, color: PIEDRA, kind: Kind.Silleria });   // poyos a la puerta
  for (const s of [-1, 1]) { const p = m.P(s * (w / 2 - 0.4), 0, 0.25); mata(p.x, p.z, R, o); }
  return { frente: fr, sinSolar: true };
}

// ---------- el mesón ----------
// En el camino real, la calle que sube de la puerta de Malacuera, por donde entra el camino de Madrid: la casa del
// mesón, de dos pisos, con la puerta carretera, el ramo colgado (la señal de que se vende vino) y un pilón para las
// bestias; detrás, el corral grande con las cuadras y sus pesebres, el pozo, los carros, el almiar y la ropa tendida.
function meson(x: number, z: number, ang: number, w: number, d: number, R: Azar): Hecho {
  const t0 = 1395, hw = w / 2, o: Pieza = { t0: t0 + 0.5 };
  const fr = casa({ x, z, ang, w, d, pisos: 2, puerta: 'carretera', puertaEn: -2.2, balcon: true, t0, chimenea: 1, muro: 0xf4ead6 }, R);
  const m = fr.m;
  // el ramo: un manojo verde colgado de un hierro sobre la puerta
  m.viga([-0.4, 3.05, 0.02], [-0.4, 3.05, 0.75], 0.03, 0.03, { ...o, color: HIERRO });
  m.viga([-0.4, 3.05, 0.7], [-0.4, 2.75, 0.7], 0.012, 0.012, { ...o, color: 0x6a5a48 });
  m.pon(ICO0, -0.4, 2.55, 0.7, 0.28, 0.32, 0.26, { ...o, color: 0x6f9a45 });
  banco(m.hijo(1.2, 0.02), o, 2.2);
  abrevadero(m.hijo(hw - 2.0, 1.5), o, 3.2);
  return { frente: fr, patio: (s, Q) => {
    const k = s.m, A = s.ancho, F = s.fondo;
    // las cuadras: una tejavana larga contra la tapia del fondo, con el pesebre corrido y las tablas que separan
    if (F > 8) {
      const largo = A - 1.0, cu = k.hijo(0, F - 0.25, Math.PI);
      cobertizo(cu, o, largo, 3.6, 3.0, 2.4);
      cu.caja(-largo / 2 + 0.3, largo / 2 - 0.3, 0.55, 0.95, 0.15, 0.75, madera(o, 0x7a5a3c));
      for (let u = -largo / 2 + 1.5; u < largo / 2 - 1; u += 3.2) cu.caja(u - 0.05, u + 0.05, 0, 1.4, 0.15, 2.4, madera(o, 0x8a6446));
    }
    const vm = Math.min(F - 4.5, Math.max(3, F / 2 - 1));
    pozo(k.hijo(-A / 4, vm), o, 'polea');
    abrevadero(k.hijo(-A / 4 + 2.2, vm, Math.PI / 2), o, 2.6);
    carro(k.hijo(A / 4, Math.max(2.6, vm - 1.5), 0.3), o);
    if (F > 14) carro(k.hijo(-A / 4 + 0.5, vm + 3.5, -0.2), o);
    if (A > 11 && F > 10) almiar(k.hijo(A / 2 - 2.6, vm + 2.0), o, 2.6);
    estercolero(k.hijo(A / 2 - 1.8, 1.8), o, Q);
    gallinero(k.hijo(-A / 2 + 0.25, 2.4, Math.PI / 2), o, Q);
    tendedero(k.hijo(0, 1.4), o, 3, Q);
    haces(k.hijo(A / 2 - 0.25, vm, -Math.PI / 2), o, 6, Q);
  } };
}

// ---------- dónde va cada uno ----------
// (dónde, en el trazado de Torrelaguna, ⟨de trabajo⟩ salvo la alhóndiga, en la calle de la Estrella)
export const RESERVAS: Reserva[] = [
  { id: 'herreria', nombre: 'La herrería', en: [-128, -44], w: 9, hacer: herreria },
  { id: 'horno', nombre: 'El horno de poya', en: [-58, -12], w: 8, hacer: hornoDePoya },
  { id: 'alhondiga', nombre: 'La alhóndiga', en: [-118, -94], w: 13, hacer: alhondiga },
  { id: 'sinagoga', nombre: 'La sinagoga', en: [-22, -104], w: 10, d: 13, hacer: sinagoga },
  { id: 'meson', nombre: 'El mesón', en: [-14, 100], w: 15, d: 8, fondo: 22, hacer: meson },
];
