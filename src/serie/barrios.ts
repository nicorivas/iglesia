// La villa entera, para los episodios (Nico, 23-nov: «la estructura de la villa, ¿sería realista? ¿tan pocas casas?»).
// No lo era: la maqueta tiene unas veinticinco casas alrededor de la plaza y la iglesia, y Torrelaguna tenía a fines del
// XV unas 500 casas y unos 2.500 habitantes, y estaba «totalmente amurallada» (la-aldea.md, «Cuántas casas»). Aquí, lo
// que falta alrededor de la maqueta: la cerca, con sus cubos y cuatro puertas donde llegan los caminos; las calles, en
// manzanas alrededor de la plaza; y en cada manzana, casas pegadas que dan a la calle, con los corrales adentro. Salen
// unas 330 casas, más las de la maqueta: la villa de 1437, que sigue creciendo en el siglo (algunas casas son de
// después). Solo en los episodios, como la tierra de alrededor (la maqueta del visor sigue siendo la plaza y la
// iglesia). El trazado es de trabajo, sin plano de Torrelaguna detrás.
//
// Desde el 24-nov (Nico: «la serie entera sucede en el pueblo, por lo que tiene sentido que todo tenga un nivel de
// detalle similar, y así lo usemos como escenario constante para distintos capítulos»), todo con las piezas del pueblo
// (src/serie/pueblo/), las mismas de la plaza: cada casa es la de la maqueta (casa.ts), con su puerta, sus ventanas, su
// tejado de teja y lo que tiene a la puerta; las calles tienen su huella, sus rodadas o su reguera, cantos, hierba al pie
// de las paredes y guardacantones (calle.ts); y el medio de cada manzana está partido en corrales, uno por casa, entre
// tapias, con lo de su oficio (corral.ts). En las calles que llevan a las puertas hay tiendas. Y algunos edificios que la
// serie va a usar (oficios.ts): dónde están, en LUGARES (lugares.ts).
import * as THREE from 'three';
import { BOXN, Mx, Pieza } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3, rngOf } from '../motor/util';
import { S } from '../obra/escena';
import { casa, type Casa, type Frente } from './pueblo/casa';
import { aLaPuerta } from './pueblo/enseres';
import { alPie, calle, guardacanton } from './pueblo/calle';
import { LABORES, Tapias, corral, type Labor, type Solar } from './pueblo/corral';
import { Marco } from './pueblo/marco';
import type { Genero } from './mercado';
import { RESERVAS, type Lado, type ReservaLado } from './oficios';

type P2 = [number, number];
// la cerca: un polígono convexo, en sentido antihorario en (x, z); por dentro, la distancia a cada lado es positiva
export const CERCA: P2[] = [[47, -55], [47, 62], [20, 95], [-40, 112], [-105, 100], [-145, 55], [-152, -5], [-140, -60], [-95, -100], [-35, -108], [15, -90]];
export function aLaCerca(x: number, z: number) {
  let d = Infinity;
  for (let i = 0; i < CERCA.length; i++) {
    const a = CERCA[i], b = CERCA[(i + 1) % CERCA.length], ex = b[0] - a[0], ez = b[1] - a[1];
    d = Math.min(d, (ex * (z - a[1]) - ez * (x - a[0])) / Math.hypot(ex, ez));
  }
  return d;                                              // positivo adentro, en metros
}
// las puertas, donde los caminos cruzan la cerca (villa.ts, construirTierra): al este la de la cantera, al oeste, al
// norte y al sur
export const PUERTAS: P2[] = [[47, 20], [-151.4, 0], [-28.25, -105.6], [5, 99.25]];
// la maqueta: lo que ya está hecho (la plaza, la iglesia, sus calles y el campo de al lado)
const NUCLEO = { x0: -50, x1: 40, z0: -36, z1: 36 };
// las calles: líneas de 6 m de ancho; entre ellas, las manzanas (la manzana [i, j] va de XS[i] a XS[i + 1] y de ZS[j] a
// ZS[j + 1], menos la calle). Las calles reales, que llevan a las puertas: la del norte (x = -28), la del sur (x = 5) y la
// del oeste (z = 0); por ahí pasan los carros y ahí están las tiendas
export const XS = [-160, -122, -90, -55, -28, 5, 30, 50], ZS = [-115, -72, -40, 0, 40, 72, 115];
const ANCHO_CALLE = 6;
const esReal = (eje: 'x' | 'z', k: number, otro: number) => eje === 'x' ? (k === -28 && otro < 0) || (k === 5 && otro > 0) : k === 0 && otro < 0;

const PIEDRA = 0xcdbb97, TIERRA = 0xd2bd93, CORRAL = 0xc4ad82;
const GENEROS: Genero[] = ['telas', 'cacharros', 'pan', 'quesos', 'verdura', 'fruta'];

export function construirBarrios() {
  const R = rngOf(500);
  suelo();
  cerca();
  calles(rngOf(501));
  let n = 0;
  for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < ZS.length - 1; j++) {
    const x0 = XS[i] + 3, x1 = XS[i + 1] - 3, z0 = ZS[j] + 3, z1 = ZS[j + 1] - 3;
    if (x1 > NUCLEO.x0 - 2 && x0 < NUCLEO.x1 + 2 && z1 > NUCLEO.z0 - 2 && z0 < NUCLEO.z1 + 2) continue;
    const toda = RESERVAS.find((r) => r.i === i && r.j === j && r.lado === 'toda');
    if (toda && toda.lado === 'toda') toda.manzana(x0, z0, x1, z1, rngOf(i * 31 + j * 7 + 11));     // una manzana entera para un edificio
    else n += manzana(i, j, x0, z0, x1, z1, R);
  }
  return n;
}

// el suelo de tierra de las calles: lo que queda dentro de la cerca alrededor de la maqueta
function suelo() {
  const bandas: [number, number, number, number][] = [[-400, -400, NUCLEO.x0, 400], [NUCLEO.x1, -400, 400, 400], [NUCLEO.x0, -400, NUCLEO.x1, NUCLEO.z0], [NUCLEO.x0, NUCLEO.z1, NUCLEO.x1, 400]];
  for (const [x0, z0, x1, z1] of bandas) {
    const p = recortar([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
    for (let i = 1; i < p.length - 1; i++) S.tri(new V3(p[0][0], 0.006, p[0][1]), new V3(p[i][0], 0.006, p[i][1]), new V3(p[i + 1][0], 0.006, p[i + 1][1]), { color: TIERRA });
  }
}
// un polígono convexo recortado por la cerca (Sutherland–Hodgman)
function recortar(sujeto: P2[]): P2[] {
  let out = sujeto;
  for (let i = 0; i < CERCA.length && out.length; i++) {
    const a = CERCA[i], b = CERCA[(i + 1) % CERCA.length], ex = b[0] - a[0], ez = b[1] - a[1];
    const lado = (p: P2) => ex * (p[1] - a[1]) - ez * (p[0] - a[0]);
    const entra = out; out = [];
    for (let k = 0; k < entra.length; k++) {
      const p = entra[k], q = entra[(k + 1) % entra.length], sp = lado(p), sq = lado(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
  }
  return out;
}

// ---------- la cerca: lienzos de mampostería con almenas, cubos cada 40 m y las puertas ----------
function cerca() {
  const ALTO = 6.2, GRUESO = 1.8, o: Pieza = { color: PIEDRA, kind: Kind.Silleria, jitter: 0.04, t0: 1300 };
  const lienzo = (a: P2, b: P2) => {
    const ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez), ang = Math.atan2(-ez, ex);
    if (L < 0.5) return;
    S.add(BOXN, Mx((a[0] + b[0]) / 2, ALTO / 2, (a[1] + b[1]) / 2, L, ALTO, GRUESO, ang), o);
    for (let s = 1; s < L - 0.6; s += 2.2) {                   // las almenas, del lado de afuera del adarve
      const x = a[0] + ex * s / L, z = a[1] + ez * s / L, nx = ez / L, nz = -ex / L;   // la normal hacia afuera
      S.add(BOXN, Mx(x + nx * GRUESO * 0.3, ALTO + 0.45, z + nz * GRUESO * 0.3, 1.1, 0.9, GRUESO * 0.4, ang), o);
    }
  };
  const cubo = (x: number, z: number, r = 3.0) => {
    S.add(new THREE.CylinderGeometry(r, r * 1.08, ALTO + 2, 12), Mx(x, (ALTO + 2) / 2, z), o);
    S.add(new THREE.CylinderGeometry(r + 0.25, r + 0.25, 0.5, 12), Mx(x, ALTO + 2.25, z), o);
    for (let k = 0; k < 8; k++) {                                // sus almenas, en el borde
      const a = (k + 0.5) / 8 * Math.PI * 2;
      S.add(BOXN, Mx(x + (r - 0.05) * Math.cos(a), ALTO + 2.95, z + (r - 0.05) * Math.sin(a), 0.5, 0.9, 1.0, -a), o);
    }
  };
  for (let i = 0; i < CERCA.length; i++) {
    const a = CERCA[i], b = CERCA[(i + 1) % CERCA.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez);
    // los tramos, con el hueco de las puertas de este lado
    const cortes = PUERTAS.map(([px, pz]) => ({ s: ((px - a[0]) * ex + (pz - a[1]) * ez) / L, d: Math.abs((ex * (pz - a[1]) - ez * (px - a[0])) / L) }))
      .filter((c) => c.d < 2 && c.s > 0 && c.s < L).map((c) => c.s).sort((p, q) => p - q);
    let s0 = 0;
    const en = (s: number): P2 => [a[0] + ex * s / L, a[1] + ez * s / L];
    for (const s of cortes) { lienzo(en(s0), en(s - 4.2)); puerta(en(s), Math.atan2(-ez, ex), o); s0 = s + 4.2; }
    lienzo(en(s0), en(L));
    cubo(a[0], a[1], 3.4);
    for (let k = 1; k < Math.floor(L / 40); k++) { const s = L * k / Math.floor(L / 40); if (cortes.every((c) => Math.abs(c - s) > 9)) cubo(...en(s)); }
  }
}
// una puerta: la torre sobre el camino, con el arco de medio punto a cada lado, y adentro las hojas de madera abiertas
function puerta([x, z]: P2, ang: number, o: Pieza) {
  const l = new V3(Math.cos(ang), 0, -Math.sin(ang)), f = new V3(Math.sin(ang), 0, Math.cos(ang));
  S.add(BOXN, Mx(x, 4.9, z, 8.4, 9.8, 6.4, ang), o);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {                    // almenas
    const p = new V3(x, 10.25, z).addScaledVector(l, -3.3 + k * 2.2).addScaledVector(f, s * 2.9);
    S.add(BOXN, Mx(p.x, p.y, p.z, 1.1, 0.9, 0.6, ang), o);
  }
  const hueco: Pieza = { color: 0x3a3028, t0: 1300 };
  for (const s of [-1, 1]) {
    const p = new V3(x, 2.1, z).addScaledVector(f, s * 3.22);
    S.add(BOXN, Mx(p.x, p.y, p.z, 3.6, 4.2, 0.06, ang), hueco);
    const q = new V3(x, 4.2, z).addScaledVector(f, s * 3.22);            // el medio punto: un disco sobre el hueco
    S.add(new THREE.CylinderGeometry(1.8, 1.8, 0.06, 14), new THREE.Matrix4().makeTranslation(q.x, q.y, q.z).multiply(new THREE.Matrix4().makeRotationY(ang)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), hueco);
    // la clave y las dovelas del arco, en piedra más clara, y una saetera arriba
    for (let k = 0; k < 9; k++) {
      const a = Math.PI - (k + 0.5) * Math.PI / 9, c = new V3(x, 4.2, z).addScaledVector(l, 2.15 * Math.cos(a)).addScaledVector(f, s * 3.24).add(new V3(0, 2.15 * Math.sin(a), 0));
      S.add(BOXN, Mx(c.x, c.y, c.z, 0.6, 0.6, 0.08, ang), { color: 0xddd0b0, kind: Kind.Sillar, t0: 1300 });
    }
    const sa = new V3(x, 7.6, z).addScaledVector(f, s * 3.23);
    S.add(BOXN, Mx(sa.x, sa.y, sa.z, 0.18, 1.1, 0.07, ang), hueco);
  }
}

// ---------- las calles: su suelo y sus esquinas ----------
// Cada calle, de cruce en cruce, lo que queda dentro de la cerca y fuera de la maqueta
function calles(R: () => number) {
  const dentro = (x: number, z: number) => aLaCerca(x, z) > 3.5 && !(x > NUCLEO.x0 - 0.5 && x < NUCLEO.x1 + 0.5 && z > NUCLEO.z0 - 0.5 && z < NUCLEO.z1 + 0.5);
  const tramo = (a: P2, b: P2, real: boolean) => {
    // lo que queda adentro, en pasos de un metro (puede partirse en dos por la maqueta)
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L);
    let ini: P2 | null = null;
    for (let k = 0; k <= n; k++) {
      const p: P2 = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], adentro = dentro(...p);
      if (adentro && !ini) ini = p;
      if ((!adentro || k === n) && ini) { const fin: P2 = adentro ? p : [a[0] + (b[0] - a[0]) * (k - 1) / n, a[1] + (b[1] - a[1]) * (k - 1) / n]; if (Math.hypot(fin[0] - ini[0], fin[1] - ini[1]) > 4) calle(ini, fin, ANCHO_CALLE, R, real); ini = null; }
    }
  };
  const Z = [-120, ...ZS, 120], X = [-160, ...XS];
  for (const x of XS) for (let j = 0; j < Z.length - 1; j++) tramo([x, Z[j] + 3], [x, Z[j + 1] - 3], esReal('x', x, (Z[j] + Z[j + 1]) / 2));
  for (const z of ZS) for (let i = 0; i < X.length - 1; i++) tramo([X[i] + 3, z], [X[i + 1] - 3, z], esReal('z', z, (X[i] + X[i + 1]) / 2));
  // los guardacantones, en las esquinas de las manzanas que dan a una calle real
  for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < ZS.length - 1; j++) for (const [x, z, sx, sz] of [[XS[i] + 3, ZS[j] + 3, 1, 1], [XS[i + 1] - 3, ZS[j] + 3, -1, 1], [XS[i] + 3, ZS[j + 1] - 3, 1, -1], [XS[i + 1] - 3, ZS[j + 1] - 3, -1, -1]]) {
    if (!dentro(x - sx * 1.5, z - sz * 1.5) || aLaCerca(x + sx * 3, z + sz * 3) < 6 || R() < 0.45) continue;
    guardacanton(x - sx * 0.3, z - sz * 0.3);
  }
}

// ---------- una manzana: casas pegadas en sus cuatro lados, los corrales adentro ----------
// Lo que una calle tiene reservado para un edificio (oficios.ts, RESERVAS) va en su lugar, y las casas, alrededor.
// dónde queda el frente de un edificio reservado: su medio en la calle y hacia dónde mira
export function dondeReserva(r: ReservaLado) {
  const x0 = XS[r.i] + 3, x1 = XS[r.i + 1] - 3, z0 = ZS[r.j] + 3, z1 = ZS[r.j + 1] - 3;
  return r.lado === 'n' ? { x: r.centro, z: z0, ang: Math.PI } : r.lado === 's' ? { x: r.centro, z: z1, ang: 0 } : r.lado === 'o' ? { x: x0, z: r.centro, ang: -Math.PI / 2 } : { x: x1, z: r.centro, ang: Math.PI / 2 };
}
// el rectángulo de una manzana (sin las calles)
export function rectManzana(i: number, j: number) { return { x0: XS[i] + 3, x1: XS[i + 1] - 3, z0: ZS[j] + 3, z1: ZS[j + 1] - 3 }; }

function manzana(mi: number, mj: number, x0: number, z0: number, x1: number, z1: number, R: () => number) {
  const ancho = x1 - x0, hondo = z1 - z0;
  if (ancho < 8 || hondo < 8) return 0;
  const d = Math.min(8, hondo / 2 - 0.5), dx = Math.min(8, ancho / 2 - 0.5), columnas = hondo - 2 * d > 4;
  // el patio de adentro, que se parte en corrales: los de los lados n y s llegan hasta el medio; los de o y e, lw de hondo
  const cx0 = columnas ? x0 + dx : x0, cx1 = columnas ? x1 - dx : x1, cz0 = z0 + d, cz1 = z1 - d, zm = (cz0 + cz1) / 2;
  const lw = columnas ? Math.min(9, (cx1 - cx0) / 3) : 0;
  const tapias = new Tapias({ t0: 1260 });
  const Q = rngOf(mi * 31 + mj * 7 + 11);                 // el azar de lo de adentro (corrales y enseres)
  let n = 0;
  // de a hacia b por el borde de la calle; las casas miran a `ang` y se meten `fondo` en la manzana
  const fila = (lado: Lado, ax: number, az: number, bx: number, bz: number, ang: number, fondo: number, ponerCorrales: boolean) => {
    const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, f = new V3(Math.sin(ang), 0, Math.cos(ang));
    const l = new V3(Math.cos(ang), 0, -Math.sin(ang)), adelante = l.x * ux + l.z * uz > 0;     // ¿+u de la casa va hacia b?
    const real = lado === 'n' ? esReal('z', z0 - 3, (x0 + x1) / 2) : lado === 's' ? esReal('z', z1 + 3, (x0 + x1) / 2) : lado === 'o' ? esReal('x', x0 - 3, (z0 + z1) / 2) : esReal('x', x1 + 3, (z0 + z1) / 2);
    const reservas = RESERVAS.filter((r): r is ReservaLado => r.i === mi && r.j === mj && r.lado === lado)
      .map((r) => ({ r, s0: (lado === 'n' || lado === 's' ? r.centro - ax : r.centro - az) * (lado === 'n' || lado === 's' ? Math.sign(ux) : Math.sign(uz)) - r.w / 2 }))
      .sort((p, q) => p.s0 - q.s0);
    const lugar = (s: number, w: number) => ({ x: ax + ux * (s + w / 2), z: az + uz * (s + w / 2) });
    const adentro = (s: number, w: number, fd: number) => {
      const { x, z } = lugar(s, w);
      return ([[x - ux * w / 2, z - uz * w / 2], [x + ux * w / 2, z + uz * w / 2], [x - ux * w / 2 - f.x * fd, z - uz * w / 2 - f.z * fd], [x + ux * w / 2 - f.x * fd, z + uz * w / 2 - f.z * fd]] as P2[]).every(([ex, ez]) => aLaCerca(ex, ez) > 4);
    };
    const hechas: { s: number; w: number; fr: Frente; patio?: (s: Solar, R: () => number) => void; labor?: Labor; sinSolar?: boolean }[] = [];
    for (let s = 0; s < L - 2.5;) {
      const res = reservas.find((q) => q.s0 <= s + 0.01 && q.s0 + q.r.w > s);
      if (res) {
        if (adentro(res.s0, res.r.w, res.r.d ?? fondo)) {
          const { x, z } = lugar(res.s0, res.r.w), hecho = res.r.hacer(x, z, ang, res.r.w, res.r.d ?? fondo, Q);
          hechas.push({ s: res.s0, w: res.r.w, fr: hecho.frente, patio: hecho.patio, sinSolar: hecho.sinSolar });
        }
        s = res.s0 + res.r.w; continue;
      }
      let w = 5 + R() * 3.2; if (L - s - w < 3.5) w = L - s;
      const sig = reservas.find((q) => q.s0 > s + 0.01 && q.s0 < s + w + 3.5);
      if (sig) { w = sig.s0 - s; if (w < 3.5) { s = sig.s0; continue; } }
      const r = R(), dos = r < 0.3, t0 = r > 0.9 ? 1440 + R() * 55 : 1250 + R() * 180;
      if (adentro(s, w, fondo)) {
        const q = Q(), primera = s < 0.01, ultima = s + w > L - 2.6;
        const principal = dos && q < 0.22, labrador = !dos && w >= 5.8 && q > 0.6, tienda = real && !labrador && w >= 5.4 && Q() < 0.35;
        const va = (lado === 'o' || lado === 'e') ? 0 : 0.3, vu: [number, number] = adelante ? [primera ? va : 0, ultima ? va : 0] : [ultima ? va : 0, primera ? va : 0];
        const { x, z } = lugar(s, w);
        const c: Casa = { x, z, ang, w, d: fondo, pisos: dos ? 2 : 1, t0, vuela: vu,
          puerta: principal ? 'dovelas' : labrador ? 'carretera' : 'sencilla', esquinas: principal, rejas: principal, bodega: Q() < 0.6,
          entramado: dos && !principal && Q() < 0.35, balcon: dos && Q() < 0.2, tienda: tienda ? GENEROS[Math.floor(Q() * GENEROS.length)] : undefined,
          chimenea: 0.6, humo: 0.25 };
        const fr = casa(c, R);
        aLaPuerta(fr, Q); alPie(fr, Q);
        const labor: Labor = labrador ? 'labrador' : tienda ? 'casa' : LABORES[1 + Math.floor(Q() * (LABORES.length - 1))];
        hechas.push({ s, w, fr, labor });
        n++;
      }
      s += w;
    }
    if (!ponerCorrales) return;
    // los corrales: detrás de cada casa, recortados al patio
    for (const h of hechas) {
      if (h.sinSolar) continue;
      const { x, z } = lugar(h.s, h.w), a0 = { x: x - ux * h.w / 2, z: z - uz * h.w / 2 }, a1 = { x: x + ux * h.w / 2, z: z + uz * h.w / 2 };
      let r: [number, number, number, number];                    // x0, x1, z0, z1 del solar
      if (lado === 'n' || lado === 's') r = [Math.max(Math.min(a0.x, a1.x), cx0 + lw), Math.min(Math.max(a0.x, a1.x), cx1 - lw), lado === 'n' ? cz0 : zm, lado === 'n' ? zm : cz1];
      else r = [lado === 'o' ? cx0 : cx1 - lw, lado === 'o' ? cx0 + lw : cx1, Math.max(Math.min(a0.z, a1.z), cz0), Math.min(Math.max(a0.z, a1.z), cz1)];
      if (r[1] - r[0] < 2.4 || r[3] - r[2] < 1.6) continue;
      const [sx0, sx1, sz0, sz1] = r, mx = (sx0 + sx1) / 2, mz = (sz0 + sz1) / 2;
      // el solar mira desde la pared de la casa hacia adentro
      const s: Solar = lado === 'n' ? { m: new Marco(mx, sz0, 0), ancho: sx1 - sx0, fondo: sz1 - sz0, t0: h.fr.c.t0 }
        : lado === 's' ? { m: new Marco(mx, sz1, Math.PI), ancho: sx1 - sx0, fondo: sz1 - sz0, t0: h.fr.c.t0 }
        : lado === 'o' ? { m: new Marco(sx0, mz, Math.PI / 2), ancho: sz1 - sz0, fondo: sx1 - sx0, t0: h.fr.c.t0 }
        : { m: new Marco(sx1, mz, -Math.PI / 2), ancho: sz1 - sz0, fondo: sx1 - sx0, t0: h.fr.c.t0 };
      if (h.patio) h.patio(s, Q); else corral(s, h.labor ?? 'casa', Q);
      // las tapias: los cuatro lados menos el de la casa, y menos los que dan a otras casas (el borde del patio)
      const lados: [number, number, number, number][] = [[sx0, sz0, sx1, sz0], [sx0, sz1, sx1, sz1], [sx0, sz0, sx0, sz1], [sx1, sz0, sx1, sz1]];
      for (const [p0, q0, p1, q1] of lados) {
        const enX = Math.abs(q0 - q1) < 1e-6, k = enX ? q0 : p0;   // enX: el lado corre a lo largo de x, en z = k
        if (enX && (Math.abs(k - cz0) < 0.01 || Math.abs(k - cz1) < 0.01)) continue;
        if (!enX && columnas && (Math.abs(k - cx0) < 0.01 || Math.abs(k - cx1) < 0.01)) continue;
        tapias.tramo(p0, q0, p1, q1);
      }
    }
  };
  fila('n', x0, z0, x1, z0, Math.PI, d, true);              // al norte, mirando al norte
  fila('s', x0, z1, x1, z1, 0, d, true);                    // al sur
  if (columnas) {
    fila('o', x0, z0 + d, x0, z1 - d, -Math.PI / 2, dx, true);     // al oeste
    fila('e', x1, z0 + d, x1, z1 - d, Math.PI / 2, dx, true);      // al este
  }
  // el suelo del patio: tierra pisada, si está entero dentro de la cerca
  if (cx1 - cx0 > 3 && cz1 - cz0 > 2) {
    const recorte = (x: number, z: number) => aLaCerca(x, z) > 5;
    if (recorte(cx0, cz0) && recorte(cx1, cz1) && recorte(cx0, cz1) && recorte(cx1, cz0))
      S.add(BOXN, Mx((cx0 + cx1) / 2, 0.009, (cz0 + cz1) / 2, cx1 - cx0, 0.006, cz1 - cz0), { color: CORRAL });
  }
  tapias.levantar();
  return n;
}
