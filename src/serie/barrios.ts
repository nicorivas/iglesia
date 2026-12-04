// La villa entera, para los episodios, sobre el trazado de Torrelaguna (Nico, 1-dic: «busca la vista de 1629 y rehaz el
// plano»). Antes era una cuadrícula de manzanas iguales dentro de una cerca de 3,6 ha, «sin plano de Torrelaguna
// detrás»: la villa que no fue nunca, porque las villas que crecieron solas tienen calles torcidas, de anchos distintos,
// con callejas y rinconadas, y manzanas de todas las formas. Ahora el trazado es el de verdad (trazado.ts, generado por
// scripts/plano/trazado.py): las calles de hoy dentro del recinto, de OpenStreetMap, que siguen las medievales, y la
// cerca de casi 8 ha y 1,1 km del plano de Herrera Casado, con sus seis puertas con nombre (Malacuera al sur, Uceda al
// este, la Montera y la del Berrueco al noreste, Buitrago al noroeste, Santa Fe al oeste) y el postigo. Afuera, del otro
// lado del arroyo Matachivos y saliendo por la puerta del Berrueco, el arrabal de la calle de la Ontanilla con la Fuente
// Gorda (la-aldea.md). La maqueta (la plaza, la iglesia y sus calles, NUCLEO) queda en el medio, donde está la de verdad,
// con una calle alrededor. Solo en los episodios, como la tierra de alrededor.
//
// Cada manzana se reparte así: por cada lado que da a la calle, lotes del frente que pida su tipo de casa. En la
// mayoría, una casa pegada a la de al lado, con su corral detrás; en otros, la tapia de un corral con su portón, o la de un
// solar vacío, porque las calles de una villa así tenían tanta tapia como fachada. El fondo de la casa y el del corral
// salen de lo que da la manzana ahí; lo que queda en el medio de las manzanas grandes son huertas. Las casas salen del
// motor de casas (pueblo/casas/): el tipo, del reparto de su calle (en las reales, tiendas y casas principales; en el
// arrabal, casas pobres y pajares), y cada una sorteada con su receta. Torrelaguna tenía a fines del XV unas 500 casas
// (la-aldea.md, «Cuántas casas»): aquí salen unas 370 entre la villa y el arrabal, más las de la maqueta; el resto del
// frente son tapias y solares.
//
// Todo con las piezas del pueblo (src/serie/pueblo/), las mismas de la plaza. Los edificios que la serie usa
// (oficios.ts) tienen su lugar reservado; dónde mirarlos, en LUGARES (lugares.ts).
import { Pieza } from '../motor/geometria';
import { Kind } from '../motor/material';
import { rngOf } from '../motor/util';
import { abrevadero, aLaPuerta, huerto } from './pueblo/enseres';
import { alPie, calle, guardacanton, mata } from './pueblo/calle';
import { SUELO_CORRAL, Tapias, corral, porton, type Labor, type Solar } from './pueblo/corral';
import { RECETAS, REPARTO, entre, sortear } from './pueblo/casas/recetas';
import { planear } from './pueblo/casas/planear';
import { armarCasa } from './pueblo/casas/armar';
import { Marco } from './pueblo/marco';
import { cubo, escalera, lienzo, marcoDe, pieDeLaCerca, postigo, puerta } from './pueblo/muralla';
import { alBorde, rayo, rect, sePisan, suelo, type P2 } from './pueblo/poligono';
import { RESERVAS, type Hecho, type Reserva } from './oficios';
import { TRAZADO, type Manzana, type PuertaT } from './trazado';

type Azar = () => number;
// la cerca: antihoraria en (x, z), por dentro a la izquierda de cada lado
export const CERCA: P2[] = TRAZADO.cerca;
export const ARRABAL: P2[] = TRAZADO.arrabal;
export const PUERTAS: PuertaT[] = TRAZADO.puertas;
// la distancia a la cerca: positiva adentro, en metros
export function aLaCerca(x: number, z: number) { return alBorde(CERCA, x, z); }
export function enElArrabal(x: number, z: number, margen = 0) { return alBorde(ARRABAL, x, z) > -margen; }
// hacia dónde queda adentro, desde una puerta (unitario, en (x, z))
export function haciaAdentro(p: PuertaT): P2 {
  const a = CERCA[p.lado], b = CERCA[(p.lado + 1) % CERCA.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
}
// la maqueta: lo que ya está hecho (la plaza, la iglesia, sus calles y el campo de al lado)
const NUCLEO = { x0: -50, x1: 40, z0: -36, z1: 36 };

const TIERRA = 0xd2bd93, CORRAL = SUELO_CORRAL;

export function construirBarrios() {
  const R = rngOf(500);
  const n = NUCLEO;
  suelo(CERCA, 0.006, { color: TIERRA, kind: Kind.SueloSerie }, [orillaDe(n)]);
  suelo(ARRABAL, 0.004, { color: TIERRA, kind: Kind.SueloSerie });
  cerca();
  calles(rngOf(501));
  let casas = 0;
  TRAZADO.manzanas.forEach((M, k) => { casas += manzana(M, k, R); });
  fuenteGorda();
  return casas;
}

// El agujero del suelo de la villa donde va la maqueta, con el borde torcido: la tierra de la villa entra en el pasto de
// la maqueta entre 30 cm y casi 5 m, cada 70 cm, en ondas de unos 35, 12 y 4 m (Nico, 4-dic: el borde recto se notaba
// demasiado contra el pasto; y después, con ondas de solo 2 m, «el límite entre la tierra y el pasto es demasiado
// recto»). Es una cara plana, sin costados: no la repasa el contorno.
function orillaDe(n: typeof NUCLEO): P2[] {
  const esquinas: P2[] = [[n.x0, n.z0], [n.x0, n.z1], [n.x1, n.z1], [n.x1, n.z0]], adentro: P2[] = [[1, 0], [0, -1], [-1, 0], [0, 1]], P: P2[] = [];
  for (let i = 0; i < 4; i++) {
    const a = esquinas[i], b = esquinas[(i + 1) % 4], m = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.7);
    for (let k = 0; k < m; k++) {
      const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m;
      const r = 0.3 + 4.4 * (0.5 + 0.24 * Math.sin(x * 0.18 + z * 0.17 + 0.7) + 0.16 * Math.sin(x * 0.52 - z * 0.49 + 1.3) + 0.08 * Math.sin(x * 1.4 + z * 1.3));
      P.push([x + adentro[i][0] * r, z + adentro[i][1] * r]);
    }
  }
  return P;
}

// ---------- la cerca: lienzos, cubos cada 40 m, las puertas, el postigo y las escaleras al adarve ----------
// Las piezas, en pueblo/muralla.ts; aquí, dónde va cada una.
function cerca() {
  const o: Pieza = { t0: 1300 }, R = rngOf(1300), N = CERCA.length, cubos: [number, number, number][] = [];
  const lado = (i: number) => { const a = CERCA[i], b = CERCA[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, L, ex: (b[0] - a[0]) / L, ez: (b[1] - a[1]) / L }; };
  // hacia afuera: a la derecha de cada lado; en un vértice, entre los dos
  const afuera = (i: number) => { const p = lado((i - 1 + N) % N), q = lado(i); return Math.atan2(-p.ex - q.ex, p.ez + q.ez); };
  for (let i = 0; i < N; i++) {
    const { a, b, L, ex, ez } = lado(i);
    const en = (s: number): P2 => [a[0] + ex * s, a[1] + ez * s];
    const cortes = PUERTAS.filter((p) => p.lado === i).map((p) => (p.x - a[0]) * ex + (p.z - a[1]) * ez).sort((p, q) => p - q);
    const postigos = TRAZADO.postigos.filter(([k]) => k === i).map(([, s]) => s);
    let s0 = 0;
    for (const s of cortes) {
      if (s - 4.2 > s0 + 0.5) lienzo(en(s0), en(s - 4.2), o, R);
      puerta(marcoDe(a, b).hijo(s, 0), o);
      // la escalera al adarve, adentro, del lado de la puerta donde quepa, subiendo hacia afuera de ella
      if (s + 15 < L) escalera(a, b, s + 4.8, s + 14.3, o); else if (s > 15) escalera(a, b, s - 4.8, s - 14.3, o);
      s0 = s + 4.2;
    }
    lienzo(en(s0), en(L), o, R);
    for (const s of postigos) postigo(a, b, s, o);
    cubo(a[0], a[1], 3.4, afuera(i), o); cubos.push([a[0], a[1], 3.4]);
    const m = Math.floor(L / 40), normal = Math.atan2(-ex, ez);
    for (let k = 1; k < m; k++) {
      const s = L * k / m;
      if (cortes.every((c) => Math.abs(c - s) > 16) && postigos.every((t) => Math.abs(t - s) > 5)) { cubo(...en(s), 3.0, normal, o); cubos.push([...en(s), 3.0]); }
    }
  }
  pieDeLaCerca(CERCA, cubos);                                     // la tierra al pie, por fuera (muralla.ts)
}

// ---------- las calles: su suelo ----------
function calles(R: Azar) {
  for (const c of [...TRAZADO.calles, ...TRAZADO.callesArrabal]) for (let i = 0; i < c.p.length - 1; i++) {
    const a = c.p[i], b = c.p[i + 1];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.8) calle(a, b, c.ancho, R, !!c.real);
  }
}

// ---------- los edificios reservados: en el lado de manzana que da a la calle más cerca de donde se pidió ----------
interface Lugar { r: Reserva; k: number; i: number; s0: number; x: number; z: number; ang: number }
const RESERVADOS: Lugar[] = RESERVAS.map((r) => {
  let mejor: Lugar | null = null, dmin = Infinity;
  TRAZADO.manzanas.forEach((M, k) => M.p.forEach((a, i) => {
    if (!M.calle[i]) return;
    const b = M.p[(i + 1) % M.p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < r.w + 1) return;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, t = Math.max(0, Math.min(L, (r.en[0] - a[0]) * ux + (r.en[1] - a[1]) * uz));
    const d = Math.hypot(r.en[0] - a[0] - ux * t, r.en[1] - a[1] - uz * t);
    if (d >= dmin) return;
    dmin = d;
    const s0 = Math.max(0.3, Math.min(L - r.w - 0.3, t - r.w / 2)), sm = s0 + r.w / 2;
    mejor = { r, k, i, s0, x: a[0] + ux * sm, z: a[1] + uz * sm, ang: Math.atan2(uz, -ux) };
  }));
  if (!mejor) throw new Error('no hay lugar para ' + r.id);
  return mejor;
});
// dónde queda el frente de un edificio reservado: su medio en la calle y hacia dónde mira
export function dondeReserva(id: string) { const l = RESERVADOS.find((q) => q.r.id === id)!; return { x: l.x, z: l.z, ang: l.ang, nombre: l.r.nombre }; }

// ---------- una manzana: casas, tapias y corrales en los lados que dan a la calle; huertas en el medio ----------
type Tipo = 'casa' | 'corral' | 'solar';
interface Lote { mx: number; mz: number; ux: number; uz: number; fx: number; fz: number; ang: number; w: number; d: number; t0: number; tipo: Tipo;
  huella: number; labor?: Labor; hecho?: Hecho; fondo?: number }

function manzana(M: Manzana, k: number, R: Azar) {
  const P = M.p, N = P.length, arrabal = M.tipo === 'arrabal';
  const Q = rngOf(k * 7919 + 13);                          // el azar de lo de adentro (corrales, enseres, huertas)
  const T = new Tapias({ t0: 1260 });
  suelo(P, 0.009, { color: CORRAL, kind: Kind.SueloSerie });
  // lo que ya está puesto: casas, frentes de corral y solares
  const ocupado: P2[][] = [];
  const cabe = (r: P2[], salvo = -1) => r.every(([x, z]) => alBorde(P, x, z) > -0.15) && P.every((v) => !dentroDe(r, v)) &&
    ocupado.every((o, j) => j === salvo || !sePisan(o, r));
  const lotes: Lote[] = [];
  let casas = 0;
  for (let i = 0; i < N; i++) {
    const tipoCalle = M.calle[i];
    if (!tipoCalle) continue;
    const a = P[i], b = P[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 3.4) continue;
    // u a lo largo del lado; f hacia la calle (la derecha de u: la manzana va antihoraria)
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, fx = uz, fz = -ux, ang = Math.atan2(fx, fz), real = tipoCalle === 2 && !arrabal;
    const reservas = RESERVADOS.filter((q) => q.k === k && q.i === i).sort((p, q) => p.s0 - q.s0);
    const en = (s: number) => ({ x: a[0] + ux * s, z: a[1] + uz * s });
    for (let s = 0; s < L - 3.2;) {
      const res = reservas.find((q) => q.s0 <= s + 0.01 && q.s0 + q.r.w > s);
      if (res) {
        const { x, z } = en(res.s0 + res.r.w / 2), d = res.r.d ?? 8, fp = rect(x, z, ux, uz, fx, fz, res.r.w, d);
        if (cabe(fp)) {
          const hecho = res.r.hacer(x, z, ang, res.r.w, d, Q);
          ocupado.push(fp);
          lotes.push({ mx: x, mz: z, ux, uz, fx, fz, ang, w: res.r.w, d, t0: hecho.frente.c.t0, tipo: 'casa', huella: ocupado.length - 1, hecho, fondo: res.r.fondo });
        }
        s = res.s0 + res.r.w; continue;
      }
      // el tipo de casa que toca en esta calle (pueblo/casas/recetas.ts), y con él, el frente del lote
      const tc = sortear(REPARTO[arrabal ? 'arrabal' : real ? 'real' : 'comun'], R), receta = RECETAS[tc];
      let w = entre(receta.frente, R); if (L - s - w < 3.2) w = L - s;
      const sig = reservas.find((q) => q.s0 > s + 0.01 && q.s0 < s + w + 3.2);
      if (sig) { w = sig.s0 - s; if (w < 3.2) { s = sig.s0; continue; } }
      const { x: mx, z: mz } = en(s + w / 2), D = rayo(P, mx - fx * 0.05, mz - fz * 0.05, -fx, -fz);
      const r = R(), q = Q();
      const pCasa = arrabal ? 0.45 : real ? 0.84 : 0.6, pCorral = arrabal ? 0.32 : real ? 0.12 : 0.28;
      const tipo: Tipo = D < 4.4 || w < 3.8 ? 'solar' : q < pCasa ? 'casa' : q < pCasa + pCorral ? 'corral' : 'solar';
      const t0 = r > 0.93 ? 1440 + R() * 55 : 1250 + R() * 180;
      if (tipo === 'casa') {
        let d = Math.min(entre(receta.fondo, R), Math.max(4.4, D * 0.5 - 0.2)), fp: P2[] | null = null;
        for (; d >= 4.4; d -= 0.7) { const f = rect(mx, mz, ux, uz, fx, fz, w, d); if (cabe(f)) { fp = f; break; } }
        if (!fp) { s += 0.8; continue; }
        // la casa, del motor de casas: sorteada con su propio azar (por su lugar), para que cambiar una receta no mueva
        // el resto de la villa
        const primera = s < 0.01, ultima = s + w > L - 0.1;                   // (+u de la casa va hacia a)
        const plan = planear(tc, { x: mx, z: mz, ang, w, d, t0, libres: [ultima, primera] }, rngOf(Math.round(mx * 131 + mz * 71) + 977));
        const fr = armarCasa(plan);
        aLaPuerta(fr, Q); alPie(fr, Q);
        ocupado.push(fp);
        const labor: Labor = tc === 'labrador' || tc === 'pajar' ? 'labrador' : tc === 'pobre' ? 'pobre' : tc === 'mercader' ? 'casa' : Q() < 0.5 ? 'vino' : tc === 'principal' ? 'hortelano' : 'casa';
        lotes.push({ mx, mz, ux, uz, fx, fz, ang, w, d, t0, tipo, huella: ocupado.length - 1, labor });
        casas++;
      } else {
        const fp = rect(mx, mz, ux, uz, fx, fz, w, 0.6);
        if (!cabe(fp)) { s += 0.8; continue; }
        ocupado.push(fp);
        lotes.push({ mx, mz, ux, uz, fx, fz, ang, w, d: 0, t0, tipo, huella: ocupado.length - 1, labor: R() < 0.5 ? 'labrador' : 'hortelano' });
      }
      s += w;
    }
  }
  // los guardacantones, en las esquinas que dan a una calle real
  for (let i = 0; i < N; i++) {
    const a = P[(i - 1 + N) % N], v = P[i], b = P[(i + 1) % N];
    if (M.calle[(i - 1 + N) % N] !== 2 && M.calle[i] !== 2) continue;
    if ((v[0] - a[0]) * (b[1] - v[1]) - (v[1] - a[1]) * (b[0] - v[0]) <= 0 || R() < 0.45) continue;   // solo en las esquinas salientes
    const e1 = norm(v[0] - a[0], v[1] - a[1]), e2 = norm(b[0] - v[0], b[1] - v[1]), ox = e1[1] + e2[1], oz = -e1[0] - e2[0], L = Math.hypot(ox, oz) || 1;
    guardacanton(v[0] + ox / L * 0.3, v[1] + oz / L * 0.3);
  }
  // los solares: detrás de cada casa, o desde la calle en los corrales y solares, hasta la mitad de lo que da la manzana
  for (const lt of lotes) {
    if (lt.hecho?.sinSolar) continue;
    const { ux, uz, fx, fz, w } = lt, bx = lt.mx - fx * lt.d, bz = lt.mz - fz * lt.d;
    const Dp = rayo(P, bx - fx * 0.05, bz - fz * 0.05, -fx, -fz);
    let F = Math.min(lt.fondo ?? 24, Dp * (lt.d ? 0.5 : 0.6)), r: P2[] | null = null;
    for (; F >= 2; F -= 0.8) { const c = rect(bx, bz, ux, uz, fx, fz, w - 0.02, F); if (cabe(c, lt.d ? -1 : lt.huella)) { r = c; break; } }
    const o: Pieza = { t0: lt.t0 };
    if (!r) {                                                   // sin sitio atrás: solo la tapia a la calle
      if (!lt.d) T.tramo(bx - ux * w / 2, bz - uz * w / 2, bx + ux * w / 2, bz + uz * w / 2);
      continue;
    }
    if (lt.d) ocupado.push(r); else ocupado[lt.huella] = r;
    const sol: Solar = { m: new Marco(bx, bz, lt.ang + Math.PI), ancho: w, fondo: F, t0: lt.t0 };
    if (lt.hecho?.patio) lt.hecho.patio(sol, Q);
    else if (lt.tipo === 'solar') baldio(sol, Q);
    else corral(sol, lt.labor ?? 'casa', Q, 0.7);
    T.tramo(r[0][0], r[0][1], r[3][0], r[3][1]); T.tramo(r[1][0], r[1][1], r[2][0], r[2][1]); T.tramo(r[3][0], r[3][1], r[2][0], r[2][1]);
    if (!lt.d) {                                                // la tapia de la calle; la del corral, con su portón
      if (lt.tipo === 'corral' && w > 4) {
        const g = w > 6 ? 3.2 : 2.8, u0 = (Q() - 0.5) * (w - g - 1.4), e0 = u0 - g / 2 - 0.5, e1 = u0 + g / 2 + 0.5;
        T.tramo(bx - ux * w / 2, bz - uz * w / 2, bx + ux * e0, bz + uz * e0);
        T.tramo(bx + ux * e1, bz + uz * e1, bx + ux * w / 2, bz + uz * w / 2);
        porton(new Marco(bx + ux * u0, bz + uz * u0, lt.ang), g, o);
      } else T.tramo(bx - ux * w / 2, bz - uz * w / 2, bx + ux * w / 2, bz + uz * w / 2);
    }
  }
  T.levantar();
  // en el medio de las manzanas grandes, lo que queda: huertas
  let xa = Infinity, xb = -Infinity, za = Infinity, zb = -Infinity;
  for (const [x, z] of P) { xa = Math.min(xa, x); xb = Math.max(xb, x); za = Math.min(za, z); zb = Math.max(zb, z); }
  const lado = P.reduce((m, v, i) => { const b = P[(i + 1) % N], L = Math.hypot(b[0] - v[0], b[1] - v[1]); return L > m.L ? { L, ux: (b[0] - v[0]) / L, uz: (b[1] - v[1]) / L } : m; }, { L: 0, ux: 1, uz: 0 });
  for (let t = 0; t < 40; t++) {
    const x = xa + Q() * (xb - xa), z = za + Q() * (zb - za), w = 3 + Q() * 3, l = 4 + Q() * 5;
    if (alBorde(P, x, z) < 3) continue;
    const r = rect(x, z, lado.ux, lado.uz, lado.uz, -lado.ux, w, l);
    if (!cabe(r) || !ocupado.every((o) => !sePisan(o, rect(x, z, lado.ux, lado.uz, lado.uz, -lado.ux, w + 2, l + 2)))) continue;
    ocupado.push(r);
    huerto(new Marco(x, z, Math.atan2(-lado.uz, lado.ux)), { t0: 1260 }, w, l, Q);
  }
  return casas;
}
const norm = (x: number, z: number): P2 => { const L = Math.hypot(x, z) || 1; return [x / L, z / L]; };
// ¿está v adentro de un rectángulo (convexo, en cualquier sentido), con un margen?
function dentroDe(r: P2[], v: P2, margen = 0.1) {
  let signo = 0;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const c = ((b[0] - a[0]) * (v[1] - a[1]) - (b[1] - a[1]) * (v[0] - a[0])) / L;
    if (Math.abs(c) < margen) return false;
    const sg = Math.sign(c);
    if (signo && sg !== signo) return false;
    signo = sg;
  }
  return true;
}

// un solar sin casa: la tierra con hierba, unas piedras de lo que fue una casa, y a veces unos sacos de adobe que se secan
function baldio(s: Solar, R: Azar) {
  const { m, ancho: A, fondo: F } = s, o: Pieza = { t0: s.t0 };
  m.caja(-A / 2, A / 2, 0.004, 0.014, 0, F, { ...o, color: 0xb9b07a, kind: Kind.SueloSerie, jitter: 0.04 });
  for (let k = 0; k < 4 + Math.floor(A * F / 12); k++) { const p = m.P((R() - 0.5) * (A - 0.6), 0, 0.3 + R() * (F - 0.6)); mata(p.x, p.z, R, o); }
  if (R() < 0.5) {                                             // el arranque de una pared caída
    const v = 0.8 + R() * Math.max(0.2, F - 2);
    m.caja(-A / 2 + 0.3, -A / 2 + 0.3 + Math.min(A - 0.6, 2 + R() * 3), 0, 0.5 + R() * 0.6, v, v + 0.5, { ...o, color: 0xcdbb97, kind: Kind.Silleria, jitter: 0.05 });
  }
}

// ---------- la Fuente Gorda, en su plazoleta de la calle de la Ontanilla ----------
// El caño en un frente de piedra, el pilón y el abrevadero largo donde bebe el ganado de paso (la-aldea.md).
function fuenteGorda() {
  const [x, z] = TRAZADO.fuenteGorda, m = new Marco(x, z, 0.3), o: Pieza = { t0: 1300 };
  m.caja(-1.6, 1.6, 0, 2.2, -0.5, 0, { ...o, color: 0xcdbb97, kind: Kind.Silleria });
  m.caja(-1.8, 1.8, 2.2, 2.45, -0.6, 0.1, { ...o, color: 0xc4b089 });
  m.caja(-0.08, 0.08, 1.0, 1.08, 0, 0.35, { ...o, color: 0x8f8270 });                       // el caño
  m.caja(-1.2, 1.2, 0, 0.7, 0, 1.4, { ...o, color: 0xcdbb97, kind: Kind.Silleria });         // el pilón
  m.caja(-1.05, 1.05, 0.62, 0.67, 0.12, 1.28, { ...o, color: 0x6f9fd0 });
  abrevadero(m.hijo(0, 3.4), o, 6.5);
}
