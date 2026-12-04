// La fuente de la plaza (Nico, 4-dic: «mejora la fuente, será un lugar al que volvamos mucho en distintas micro
// historias»). Antes era un cilindro con agua y un palo con cuatro caños. Ahora es una fuente de caños de villa
// castellana, de las que hacía y reparaba el concejo: un pilón ochavado de losas de piedra con su brocal, sobre una grada
// y un enlosado donde se para la gente con los cántaros; en el medio, el pilar, con un mascarón y un caño de bronce en
// cada cara y su remate con bola y cruz de hierro. Por un rebosadero el agua pasa al abrevadero de las bestias, y de ahí
// sale por una reguera empedrada hasta el sumidero; alrededor, la tierra mojada (caminos.ts). El agua cae de los caños
// en arco y hace ondas donde cae (fluir, cada cuadro: vida.ts). Es ficción verosímil, como el resto de la plaza.
//
// Se arma con un marco (marco.ts): el pilón en el origen, el abrevadero hacia -u.
import * as THREE from 'three';
import { BOXN, Builder, Mx, Pieza, beam, cached, meshOf } from '../../motor/geometria';
import { Kind } from '../../motor/material';
import { SIN_TINTA, dynamic } from '../../motor/render';
import { V3 } from '../../motor/util';
import { CANTARO, ESF } from './enseres';
import { camino, mancha } from './caminos';
import { Marco } from './marco';

const PIEDRA = 0xd2c3a0, BROCAL = 0xdccdaa, AGUA = 0x86b6cc, CHORRO = 0xd8ecf5, MUSGO = 0x7f8c58, BRONCE = 0x8a6a3a, HIERRO = 0x3d3833;
const OCHAVO = Math.PI / 8;
// la grada (arriba), el pilón (arriba), su apotema por fuera, su grueso y el nivel del agua; en metros
const G = 0.2, H = 0.95, AP = 1.85, E = 0.22, NIVEL = 0.82;
const ochavado = (apotema: number, alto: number) => new THREE.CylinderGeometry(apotema / Math.cos(OCHAVO), apotema / Math.cos(OCHAVO), alto, 8, 1, false, OCHAVO);
// los caños: a qué alto salen, cuánto salen del pilar y con qué velocidad sale el agua (m/s)
const CAÑO_Y = 1.45, CAÑO_R = 0.6, SALE = 1.15;
const cae = Math.sqrt((CAÑO_Y - NIVEL) / 4.9), CAE_R = CAÑO_R + SALE * cae;   // dónde cae el chorro, desde el eje

interface Onda { m: THREE.Mesh; fase: number }
const ONDAS: Onda[] = [];

export function fuenteDeCaños(m: Marco, o: Pieza) {
  const piedra: Pieza = { ...o, color: PIEDRA, kind: Kind.Sillar, jitter: 0.04 }, labrada: Pieza = { ...o, color: BROCAL, kind: Kind.Silleria, jitter: 0.03 };
  // el enlosado, a ras del suelo, y la grada
  m.pon(ochavado(3.1, 0.05), 0, 0.025, 0, 1, 1, 1, { ...o, color: 0xcbb995, kind: Kind.Losas });
  m.pon(ochavado(2.25, G - 0.05), 0, 0.05 + (G - 0.05) / 2, 0, 1, 1, 1, { ...o, color: 0xc9b892, kind: Kind.Silleria });
  // el pilón: ocho losas en pie, con su brocal encima (que vuela un poco por fuera) y el verdín a la altura del agua
  const lado = 2 * AP * Math.tan(OCHAVO), ladoIn = 2 * (AP - E) * Math.tan(OCHAVO);
  for (let k = 0; k < 8; k++) {
    const f = k * Math.PI / 4, s = Math.sin(f), c = Math.cos(f), r = AP - E / 2;
    m.pon(BOXN, r * s, (G + H) / 2, r * c, lado, H - G, E, piedra, f);
    m.pon(BOXN, (r + 0.03) * s, H + 0.045, (r + 0.03) * c, lado * 1.06, 0.09, E + 0.1, { ...piedra, color: BROCAL }, f);
    const ri = AP - E - 0.007;
    m.pon(BOXN, ri * s, NIVEL + 0.035, ri * c, ladoIn, 0.07, 0.012, { ...o, color: MUSGO }, f);
  }
  m.pon(ochavado(AP - E - 0.01, 0.04), 0, NIVEL - 0.02, 0, 1, 1, 1, { ...o, color: AGUA, kind: Kind.Agua });
  // el pilar: el plinto en el agua, el fuste de hiladas, la cornisa y el remate con su bola y la cruz de hierro
  m.pon(ochavado(0.42, NIVEL + 0.14 - G), 0, (G + NIVEL + 0.14) / 2, 0, 1, 1, 1, labrada);
  m.pon(BOXN, 0, (NIVEL + 0.14 + 2.3) / 2, 0, 0.5, 2.3 - NIVEL - 0.14, 0.5, { ...o, color: PIEDRA, kind: Kind.SilleriaSerie, jitter: 0.03 });
  m.pon(BOXN, 0, 2.36, 0, 0.68, 0.12, 0.68, { ...piedra, color: BROCAL });
  m.pon(new THREE.ConeGeometry(0.42, 0.75, 4), 0, 2.42 + 0.375, 0, 1, 1, 1, { ...o, color: BROCAL, jitter: 0.03 }, Math.PI / 4);
  m.pon(ESF, 0, 3.24, 0, 0.11, 0.11, 0.11, { ...o, color: BROCAL });
  m.pon(BOXN, 0, 3.52, 0, 0.035, 0.42, 0.035, { ...o, color: HIERRO });
  m.pon(BOXN, 0, 3.6, 0, 0.24, 0.035, 0.035, { ...o, color: HIERRO });
  // en cada cara, el mascarón y el caño
  const DISCO = new THREE.CylinderGeometry(0.15, 0.15, 0.05, 12).rotateX(Math.PI / 2), TUBO = new THREE.CylinderGeometry(0.026, 0.034, 0.36, 8).rotateX(Math.PI / 2);
  for (let k = 0; k < 4; k++) {
    const f = k * Math.PI / 2, s = Math.sin(f), c = Math.cos(f);
    m.pon(DISCO, 0.27 * s, CAÑO_Y, 0.27 * c, 1, 1, 1, { ...o, color: 0xdccfb0 }, f);
    m.pon(TUBO, (0.27 + 0.18) * s, CAÑO_Y, (0.27 + 0.18) * c, 1, 1, 1, { ...o, color: BRONCE }, f);
  }
  // el rebosadero, hacia -u: un canalillo de piedra sobre la grada que vierte en el abrevadero
  m.caja(-2.55, -AP + 0.05, H - 0.12, H - 0.04, -0.13, 0.13, piedra);
  m.caja(-2.5, -AP, H - 0.04, H - 0.03, -0.06, 0.06, { ...o, color: AGUA, kind: Kind.Agua });
  // el abrevadero: cuatro losas, el fondo y el agua, a lo largo de v
  const ab = m.hijo(-2.85, 0), LA = 1.9, AA = 0.5, alto = 0.66;
  ab.caja(-AA, AA, 0, alto, -LA, -LA + 0.16, piedra); ab.caja(-AA, AA, 0, alto, LA - 0.16, LA, piedra);
  ab.caja(-AA, -AA + 0.16, 0, alto, -LA + 0.16, LA - 0.16, piedra); ab.caja(AA - 0.16, AA, 0, alto, -LA + 0.16, LA - 0.16, piedra);
  ab.caja(-AA + 0.16, AA - 0.16, 0, 0.18, -LA + 0.16, LA - 0.16, { ...o, color: 0xb8a884 });
  ab.caja(-AA + 0.16, AA - 0.16, 0.5, 0.54, -LA + 0.16, LA - 0.16, { ...o, color: AGUA, kind: Kind.Agua });
  ab.caja(-AA + 0.17, AA - 0.17, 0.54, 0.585, -LA + 0.17, LA - 0.17, { ...o, color: MUSGO });            // (el verdín, que asoma)
  ab.caja(-AA + 0.18, AA - 0.18, 0.585, 0.6, -LA + 0.18, LA - 0.18, { ...o, color: AGUA, kind: Kind.Agua });
  // la reguera: del abrevadero al sumidero, empedrada a los lados, con su hilo de agua
  const RG: [number, number][] = [[-2.85, -LA], [-3.15, -3.4], [-2.75, -5.4], [-3.3, -7.7]];
  for (let i = 0; i < RG.length - 1; i++) {
    const a = RG[i], b = RG[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = -(b[1] - a[1]) / L, nv = (b[0] - a[0]) / L;
    // (con lado 'y', el primer número es el alto y el segundo el ancho)
    for (const sg of [-1, 1]) m.viga([a[0] + nu * sg * 0.17, 0.06, a[1] + nv * sg * 0.17], [b[0] + nu * sg * 0.17, 0.06, b[1] + nv * sg * 0.17], 0.08, 0.12, { ...o, color: 0xc4b48e, kind: Kind.Silleria, jitter: 0.05 }, 'y');
    m.viga([a[0], 0.046, a[1]], [b[0], 0.046, b[1]], 0.006, 0.2, { ...o, color: AGUA, kind: Kind.Agua }, 'y');
  }
  const fin = RG[RG.length - 1];
  m.caja(fin[0] - 0.25, fin[0] + 0.25, 0.04, 0.06, fin[1] - 0.25, fin[1] + 0.25, { ...o, color: 0x5d564c });            // el sumidero
  for (const d of [-0.12, 0, 0.12]) m.caja(fin[0] + d - 0.02, fin[0] + d + 0.02, 0.06, 0.075, fin[1] - 0.22, fin[1] + 0.22, { ...o, color: HIERRO });
  // la tierra mojada alrededor (caminos.ts): un anillo fuera del enlosado, el abrevadero y la reguera
  const W = (u: number, v: number): [number, number] => { const p = m.P(u, 0, v); return [p.x, p.z]; };
  mancha(...W(0, 0), 3.65, 'mojado');
  mancha(...W(-2.85, 0), 2.3, 'mojado');
  camino(RG.map(([u, v]) => W(u, v)), 1.3, 'mojado');
  mancha(...W(...fin), 0.9, 'mojado');
  // en la grada, los cántaros de quien espera turno; uno, tumbado
  for (const [u, v, giro, tumbado] of [[1.2, -1.95, 0.4, 0], [1.55, -1.75, 1.2, 0], [-1.1, 2.05, 0, 1]] as const) {
    const p = m.P(u, 0, v);
    if (tumbado) m.b.add(CANTARO, new THREE.Matrix4().compose(new V3(p.x, G + 0.12, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, m.ang + giro, 0)), new V3(0.2, 0.4, 0.2)), { ...o, color: 0xc78456, jitter: 0.04 });
    else m.pon(CANTARO, u, G, v, 0.2, 0.4, 0.2, { ...o, color: 0xc78456, jitter: 0.04 }, giro);
  }
  // el agua que corre: los chorros (sin contorno: son hilos) y las ondas donde caen, que se mueven (fluir)
  const t0 = o.t0 ?? -1e4, chorros = new Builder(), ag: Pieza = { color: CHORRO, kind: Kind.Agua, t0 };
  for (let k = 0; k < 4; k++) {
    const f = k * Math.PI / 2, s = Math.sin(f), c = Math.cos(f), lado = m.P(c, 0, -s).sub(m.P(0, 0, 0));
    const punto = (t: number) => { const r = CAÑO_R + SALE * t; return m.P(r * s, CAÑO_Y - 4.9 * t * t, r * c); };
    for (let i = 0; i < 8; i++) beam(chorros, punto(cae * i / 8), punto(cae * (i + 1) / 8), 0.045 - 0.012 * i / 8, 0.03, { ...ag, side: lado });
    const p = m.P(CAE_R * s, NIVEL + 0.01, CAE_R * c);
    chorros.add(ESF, Mx(p.x, p.y, p.z, 0.1, 0.035, 0.1), ag);                                               // donde cae, la espuma
  }
  // el que vierte del rebosadero
  for (let i = 0; i < 4; i++) {
    const punto = (t: number) => m.P(-2.5 - 0.5 * t, H - 0.035 - 4.9 * t * t, 0);
    const T = Math.sqrt((H - 0.6) / 4.9);
    beam(chorros, punto(T * i / 4), punto(T * (i + 1) / 4), 0.09, 0.02, { ...ag, side: m.P(0, 0, 1).sub(m.P(0, 0, 0)) });
  }
  const mc = meshOf(chorros.geometry()); mc.castShadow = false; dynamic.add(mc); SIN_TINTA.push(mc);
  const ONDA = cached('onda-' + t0, (b) => b.add(new THREE.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), Mx(0, 0, 0), ag));
  for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) {
    const f = k * Math.PI / 2, p = m.P(CAE_R * Math.sin(f), NIVEL + 0.006 + j * 0.001, CAE_R * Math.cos(f));
    const om = meshOf(ONDA); om.position.copy(p); om.castShadow = false; dynamic.add(om); SIN_TINTA.push(om);
    ONDAS.push({ m: om, fase: j / 3 + k * 0.17 });
  }
  fluir(0);
}
// las ondas en el segundo seg: cada una crece desde donde cae el chorro y se borra antes de llegar a la pared
export function fluir(seg: number) {
  for (const o of ONDAS) {
    const u = ((seg / 1.2 + o.fase) % 1 + 1) % 1, r = 0.05 + 0.42 * u;
    o.m.scale.set(r, 1, r); o.m.visible = u < 0.88;
  }
}
