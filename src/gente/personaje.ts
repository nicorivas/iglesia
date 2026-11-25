// Los personajes de la serie, para el primer plano (version-final.md §5.1 a §5.3): altura real, la cabeza de 1/5,5 de
// la altura (unos 30 cm en 1,65 m, dibujo animado moderado) y las manos un 15% más grandes. La cara es de dibujo (ver
// «la cara» y «el gesto», abajo): ojos con su blanco y la niña que mira, párpados, cejas curvas, seis narices y una boca
// con labios, dientes y lengua; las caras con nombre (CARAS) se usan en los episodios. Los rasgos van en una malla
// colgada del hueso de la cabeza, sin contorno: el trazo de tinta queda en la silueta.
//
// Es otra malla que la gente de la web (src/gente/persona.ts), que no cambia. El esqueleto es el mismo tipo de malla con
// huesos (cada vértice pegado entero a un hueso), con dos huesos más en la columna y el cuello.
import * as THREE from 'three';
import { Builder, Mx, MxE, Pieza, cached, meshOf } from '../motor/geometria';
import { depthMat, mat } from '../motor/material';
import { clamp } from '../motor/util';

const HUESOS = ['raiz', 'pelvis', 'torso', 'pecho', 'cuello', 'cabeza', 'hombroD', 'codoD', 'manoD', 'hombroI', 'codoI', 'manoI',
  'caderaD', 'rodillaD', 'tobilloD', 'caderaI', 'rodillaI', 'tobilloI'] as const;
type Hueso = typeof HUESOS[number];
export type HuesosP = Record<Hueso, THREE.Bone>;
const H = Object.fromEntries(HUESOS.map((n, i) => [n, i])) as Record<Hueso, number>;
const PADRE: Partial<Record<Hueso, Hueso>> = { pelvis: 'raiz', torso: 'pelvis', pecho: 'torso', cuello: 'pecho', cabeza: 'cuello',
  hombroD: 'pecho', codoD: 'hombroD', manoD: 'codoD', hombroI: 'pecho', codoI: 'hombroI', manoI: 'codoI',
  caderaD: 'pelvis', rodillaD: 'caderaD', tobilloD: 'rodillaD', caderaI: 'pelvis', rodillaI: 'caderaI', tobilloI: 'rodillaI' };

// ---------- el aspecto ----------
export type Sombrero = 'caperuza' | 'bonete' | 'ala' | 'toca' | 'pañuelo' | 'gorro' | 'paja' | 'capirote' | null;
export interface Aspecto {
  altura: number;                       // metros
  mujer?: boolean;
  tunica: number;                       // el color del personaje (§5.4)
  saya?: number;                        // las mujeres: la falda de otro color que el cuerpo (el sayuelo)
  calzas?: number; piel?: number;
  pelo?: { color: number; forma: 'corto' | 'largo' | 'calvo' | 'recogido' | 'trenza' };
  barba?: 'corta' | 'larga' | null;
  sombrero?: Sombrero; colorSombrero?: number;
  larga?: boolean;                      // ropa hasta el tobillo (maestros, mercader, clérigo, mujeres)
  delantal?: number | null;             // color del delantal (cuero o lienzo)
  manto?: number | null;                // un manto o capa sobre los hombros
  cinto?: number;
  complexion?: number;                  // 1 normal; más, más ancho
  nariz?: Nariz;                        // sin decir, sale de la persona misma (rasgos())
  ojos?: number;                        // el tamaño de los ojos (1 normal)
  parpado?: number;                     // cuánto abre el párpado en reposo (1; los viejos, menos)
  cejas?: 'finas' | 'normales' | 'gruesas';
}
export type Nariz = 'boton' | 'recta' | 'larga' | 'aguileña' | 'chata' | 'gorda';
// medidas del cuerpo en reposo (de pie, brazos colgando), para una altura dada
// Los niños (menos de 1,4 m) tienen la cabeza más grande para su alto: de 1/4,2 a 1 m hasta 1/5 cerca de 1,4; el cuerpo
// se achica para que la altura total siga siendo la real. Para un adulto, k es su altura sobre 1,65 m, como siempre.
export const esNiño = (a: Aspecto) => a.altura < 1.4;
function medidas(a: Aspecto) {
  const cab = esNiño(a) ? a.altura / (4.2 + Math.max(0, a.altura - 1.0) * 2.4) : a.altura / 5.5;
  const k = (a.altura - cab) / (1.65 - 1.65 / 5.5), w = (a.complexion ?? 1) * (a.mujer ? 0.92 : 1) * (esNiño(a) ? 1.06 : 1);
  return {
    k, cab, w,
    tobillo: 0.08 * k, rodilla: 0.44 * k, cadera: 0.8 * k, cintura: 0.94 * k, pecho: 1.1 * k, hombro: a.altura - cab - 0.03 * k,
    cuello: a.altura - cab - 0.02 * k, menton: a.altura - cab, anchoH: 0.19 * w * k, anchoC: 0.095 * k,
    brazo: 0.26 * k, antebrazo: 0.24 * k,
  };
}

// Los rasgos que no se dijeron salen de la persona misma (siempre los mismos para el mismo aspecto): los niños, nariz de
// botón, ojos grandes y cejas finas; ellas, cejas finas; los viejos, cejas gruesas y el párpado algo caído.
const NARIZ_EL: Nariz[] = ['recta', 'larga', 'chata', 'gorda', 'aguileña', 'boton'], NARIZ_ELLA: Nariz[] = ['boton', 'recta', 'chata', 'boton'];
export function rasgos(a: Aspecto) {
  const h = Math.abs(Math.round(a.tunica * 7 + a.altura * 1000 + (a.complexion ?? 1) * 100 + (a.pelo?.color ?? 0) * 3)) % 997;
  const viejo = new THREE.Color(a.pelo?.color ?? 0).getHSL({ h: 0, s: 0, l: 0 }).l > 0.7, niño = esNiño(a);
  return {
    nariz: a.nariz ?? (niño ? 'boton' : a.mujer ? NARIZ_ELLA[h % 4] : viejo ? (['gorda', 'aguileña', 'larga'] as Nariz[])[h % 3] : NARIZ_EL[h % 6]),
    ojos: a.ojos ?? (niño ? 1.12 : viejo ? 0.9 : 0.95 + (h % 5) * 0.025),
    parpado: a.parpado ?? (viejo ? 0.8 : 1),
    cejas: a.cejas ?? (niño || a.mujer ? 'finas' : viejo || h % 3 === 0 ? 'gruesas' : 'normales'),
  };
}

// ---------- el cuerpo ----------
// Formas limpias, pocas y enteras: el cuerpo es un solo perfil que gira (torno), partido en bandas por hueso; el pelo,
// la barba y las capuchas son cáscaras de la misma elipse de la cabeza, con su borde bien dibujado. Así no hay piezas
// que se crucen ni caras que se pisen, y el contorno queda en la silueta.
const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
// un perfil [radio, alto] entre dos alturas: los puntos de adentro y los extremos interpolados
function tramo(perfil: [number, number][], y0: number, y1: number): THREE.Vector2[] {
  const en = (y: number) => { for (let i = 0; i < perfil.length - 1; i++) { const [r0, a0] = perfil[i], [r1, a1] = perfil[i + 1]; if (y >= a0 && y <= a1) return r0 + (r1 - r0) * (y - a0) / Math.max(1e-6, a1 - a0); } return perfil[y < perfil[0][1] ? 0 : perfil.length - 1][0]; };
  return [V2(en(y0), y0), ...perfil.filter(([, y]) => y > y0 + 1e-4 && y < y1 - 1e-4).map(([r, y]) => V2(r, y)), V2(en(y1), y1)];
}
const torno = (pts: THREE.Vector2[], n = 12, phi0 = 0, phiL = Math.PI * 2) => new THREE.LatheGeometry(pts, n, phi0, phiL);
// la cáscara de una elipse entre dos ángulos polares que cambian con el azimut (phi = 0 es el frente, +z)
function cascara(rx: number, ry: number, rz: number, phiA: number, phiB: number, th0: (phi: number) => number, th1: (phi: number) => number, nP = 16, nT = 8) {
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nP; i++) {
    const phi = phiA + (phiB - phiA) * i / nP, a = th0(phi), z = th1(phi);
    for (let j = 0; j <= nT; j++) { const th = a + (z - a) * j / nT; pos.push(rx * Math.sin(th) * Math.sin(phi), ry * Math.cos(th), rz * Math.sin(th) * Math.cos(phi)); }
  }
  for (let i = 0; i < nP; i++) for (let j = 0; j < nT; j++) { const p = i * (nT + 1) + j, q = p + nT + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const CIL = (r0: number, r1: number, h: number, n = 10) => new THREE.CylinderGeometry(r1, r0, h, n);
const ESF = (n = 10, m = 8) => new THREE.SphereGeometry(1, n, m);
const oscuro = (c: number, f = 0.78) => new THREE.Color(c).multiplyScalar(f).getHex();
// la esclavina de la caperuza: arranca en el cuello, se apoya en los hombros y cae un palmo
const esclavina = (anchoH: number, k: number) => torno([[0.272, -0.21], [0.27, -0.11], [0.258, -0.035], [0.2, 0.01], [0.115, 0.04], [0.085, 0.055]].map(([r, y]) => V2(r * anchoH / 0.2, y * k)), 14);

function cuerpo(a: Aspecto) {
  const key = 'pj2|' + JSON.stringify(a);
  return cached(key, (b: Builder) => {
    const M = medidas(a), k = M.k, w = M.w, piel = a.piel ?? 0xe7b996, calza = a.calzas ?? oscuro(a.tunica, 0.5);
    const o = (color: number, hueso: Hueso, extra: Pieza = {}): Pieza => ({ color, bone: H[hueso], ...extra });
    const zap = 0x4a3527, cinto = a.cinto ?? 0x5e4a3a, tun = a.tunica, PLANO = 0.78;
    // el perfil del cuerpo, del ruedo al cuello: la ropa corta llega a la rodilla, la larga al tobillo
    const hom = M.hombro, mujer = !!a.mujer && !esNiño(a), sh = a.mujer ? 0.88 : 1, hip = a.mujer ? 1.08 : 1;
    // la mujer: la falda acampanada hasta el suelo, la cintura fina y el cuerpo ceñido; el hombre, la túnica recta
    const perfil: [number, number][] = (a.larga
      ? (mujer ? [[0.31, 0.04], [0.285, 0.28], [0.24, 0.58], [0.175 * hip, M.cadera / k], [0.136, M.cintura / k]]
        : [[0.26, 0.05], [0.245, 0.3], [0.215, 0.6], [0.18 * hip, M.cadera / k], [0.152, M.cintura / k]])
      : [[0.2, M.rodilla / k - 0.05], [0.19, 0.55], [0.172 * hip, M.cadera / k], [0.15, M.cintura / k]] as [number, number][])
      .concat((mujer ? [[0.148, 1.03], [0.178, M.pecho / k], [0.18 * sh, 1.2], [0.188 * sh, hom / k - 0.07], [0.17 * sh, hom / k - 0.02], [0.108, hom / k + 0.015], [0.056, hom / k + 0.03]]
        : [[0.158, 1.03], [0.17, M.pecho / k], [0.186 * sh, 1.2], [0.192 * sh, hom / k - 0.07], [0.175 * sh, hom / k - 0.02], [0.115, hom / k + 0.015], [0.06, hom / k + 0.03]]) as [number, number][])
      .map(([r, y]) => [r * w * k, y * k]);
    const ruedo = perfil[0][1], banda = (y0: number, y1: number, color: number, hueso: Hueso, n = 12) =>
      b.add(torno(tramo(perfil, y0, y1), n), Mx(0, 0, 0, 1, 1, PLANO), o(color, hueso));
    const saya = a.saya ?? tun;
    banda(ruedo, ruedo + 0.05 * k, oscuro(saya), 'pelvis');                  // el ruedo, más oscuro
    banda(ruedo + 0.05 * k, M.cintura, saya, 'pelvis');
    banda(M.cintura, M.pecho, tun, 'torso');
    banda(M.pecho, perfil[perfil.length - 1][1], tun, 'pecho');
    // el cinto: un anillo apenas más grueso que la cintura, y la bolsa colgando
    b.add(torno(tramo(perfil, M.cintura - 0.025 * k, M.cintura + 0.025 * k).map((p) => V2(p.x + 0.007, p.y)), 12), Mx(0, 0, 0, 1, 1, PLANO), o(cinto, 'torso'));
    if (!a.larga && !a.mujer) b.add(ESF(8, 6), Mx(0.1 * k, M.cintura - 0.08 * k, 0.1 * k, 0.04 * k, 0.055 * k, 0.025 * k), o(0x7a5a3c, 'pelvis'));
    // el delantal y el manto siguen el mismo perfil, un poco más afuera
    if (a.delantal) b.add(torno(tramo(perfil, ruedo + 0.06 * k, M.cintura + 0.12 * k).map((p) => V2(p.x * 1.04 + 0.004, p.y)), 8, -0.75, 1.5), Mx(0, 0, 0, 1, 1, PLANO), o(a.delantal, 'pelvis'));
    if (a.manto) b.add(torno(tramo(perfil, ruedo + 0.12 * k, hom + 0.015 * k).map((p) => V2(p.x * 1.1 + 0.01, p.y)), 12, 0.8, Math.PI * 2 - 1.6), Mx(0, 0, -0.005, 1, 1, PLANO), o(a.manto, 'pecho'));
    // las piernas (con ropa corta) y los zapatos, redondos
    for (const s of [1, -1]) {
      const d = s > 0 ? 'D' : 'I', x = M.anchoC * s * 0.62;
      if (!a.larga) {
        b.add(CIL(0.058 * k, 0.065 * k, M.cadera - M.rodilla, 8), Mx(x, (M.cadera + M.rodilla) / 2, 0), o(calza, `cadera${d}` as Hueso));
        b.add(CIL(0.042 * k, 0.056 * k, M.rodilla - M.tobillo, 8), Mx(x, (M.rodilla + M.tobillo) / 2, 0), o(calza, `rodilla${d}` as Hueso));
        b.add(ESF(8, 6), Mx(x, M.rodilla, 0, 0.056 * k, 0.056 * k, 0.056 * k), o(calza, `rodilla${d}` as Hueso));
      }
      b.add(ESF(10, 6), Mx(x, 0.045 * k, 0.035 * k, 0.055 * k, 0.048 * k, 0.12 * k), o(zap, `tobillo${d}` as Hueso));
    }
    // los brazos: dos troncos de cono de la misma medida en el codo, la bocamanga y la mano (un 15% más grande)
    for (const s of [1, -1]) {
      const fino = a.mujer ? 0.88 : 1, d = s > 0 ? 'D' : 'I', x = M.anchoH * s, yH = hom - 0.03 * k, r0 = 0.047 * k * fino, r1 = 0.042 * k * fino, r2 = 0.037 * k * fino;
      b.add(ESF(10, 8), Mx(x, yH, 0, r0, r0, r0), o(tun, `hombro${d}` as Hueso));
      b.add(CIL(r1, r0, M.brazo), Mx(x, yH - M.brazo / 2, 0), o(tun, `hombro${d}` as Hueso));
      b.add(ESF(10, 8), Mx(x, yH - M.brazo, 0, r1, r1, r1), o(tun, `codo${d}` as Hueso));
      b.add(CIL(r2, r1, M.antebrazo - 0.035 * k), Mx(x, yH - M.brazo - (M.antebrazo - 0.035 * k) / 2, 0), o(tun, `codo${d}` as Hueso));
      b.add(CIL(r2 + 0.004, r2 + 0.004, 0.03 * k), Mx(x, yH - M.brazo - M.antebrazo + 0.02 * k, 0), o(oscuro(tun), `codo${d}` as Hueso));
      const ym = yH - M.brazo - M.antebrazo - 0.045 * k, mk = (a.mujer ? 1.02 : 1.15) * k;
      b.add(ESF(10, 8), Mx(x, ym, 0.004, 0.025 * mk, 0.055 * mk, 0.042 * mk), o(piel, `mano${d}` as Hueso));
      b.add(ESF(8, 6), MxE(x - s * 0.006, ym + 0.008 * mk, 0.036 * mk, 0.35, 0, 0, 0.013 * mk, 0.028 * mk, 0.015 * mk), o(piel, `mano${d}` as Hueso));
    }
    // la cabeza: un huevo de facetas finas, la nariz chica y las orejas
    const cy = M.menton + M.cab * 0.5, rx = M.cab * 0.4, ry = M.cab * 0.5, rz = M.cab * 0.44;
    b.add(CIL(0.042 * k, 0.048 * k, 0.07 * k, 10), Mx(0, M.cuello + 0.02 * k, 0), o(piel, 'cuello'));
    b.add(ESF(16, 12), Mx(0, cy, 0, rx, ry, rz), o(piel, 'cabeza'));
    // la nariz, de seis formas (Nico, 23-nov: «narices distintas»): el puente baja de entre los ojos, la punta y las alas a
    // los lados; apenas más oscura que la piel, para que se lea de frente
    const nz = o(oscuro(piel, 0.95), 'cabeza');
    const nar = (y: number, z: number, inc: number, sx: number, sy: number, sz: number, x = 0, pz = nz) =>
      b.add(ESF(10, 8), MxE(x, cy - ry * y, rz * z, inc, 0, 0, rx * sx, ry * sy, rz * sz), pz);
    const alas = (y: number, z: number, f = 1) => { for (const l of [1, -1]) nar(y, z - 0.01, 0, 0.048 * f, 0.04, 0.045, l * rx * 0.078 * f); };
    switch (rasgos(a).nariz) {
      case 'boton': nar(0.2, 0.97, 0, 0.11, 0.09, 0.09); break;
      case 'chata': nar(0.22, 0.96, -0.3, 0.15, 0.08, 0.07); alas(0.25, 0.91, 1.15); break;
      case 'recta': nar(0.13, 0.96, -0.2, 0.075, 0.14, 0.06); nar(0.24, 1.0, 0, 0.09, 0.075, 0.08); alas(0.26, 0.94); break;
      case 'larga': nar(0.15, 0.98, -0.32, 0.075, 0.18, 0.07); nar(0.3, 1.04, 0, 0.085, 0.075, 0.085); alas(0.31, 0.95); break;
      case 'aguileña': nar(0.12, 0.99, -0.35, 0.075, 0.15, 0.08); nar(0.28, 1.03, 0.45, 0.085, 0.09, 0.07); alas(0.29, 0.93); break;
      case 'gorda': nar(0.23, 0.97, 0, 0.16, 0.13, 0.12, 0, o(new THREE.Color(oscuro(piel, 0.95)).lerp(new THREE.Color(0xd0707a), 0.15).getHex(), 'cabeza')); break;
    }
    for (const s of [1, -1]) b.add(ESF(8, 6), Mx(s * rx * 0.97, cy - ry * 0.08, -rz * 0.04, rx * 0.1, ry * 0.17, rz * 0.13), o(piel, 'cabeza'));
    // las mejillas, apenas rosadas, en las mujeres y los niños
    if (a.mujer || esNiño(a)) for (const s of [1, -1]) b.add(ESF(8, 6), MxE(s * rx * 0.5, cy - ry * 0.26, rz * 0.79, 0, s * 0.55, 0, rx * 0.17, ry * 0.1, rz * 0.06), o(new THREE.Color(piel).lerp(new THREE.Color(0xe0706a), 0.4).getHex(), 'cabeza'));
    // el pelo: una cáscara cuyo borde va por la frente, sobre las orejas y baja por la nuca
    const pelo = a.pelo ?? { color: 0x5a3b26, forma: 'corto' };
    // el pañuelo de ellas tapa todo el pelo; el de ellos deja ver el de la frente
    const cubre = a.sombrero === 'toca' || a.sombrero === 'caperuza' || (!!a.mujer && a.sombrero === 'pañuelo'), cubreAtras = cubre || a.sombrero === 'pañuelo';
    const casco = (ex: number, th: (phi: number) => number, phiA = -Math.PI, phiB = Math.PI, th0: (phi: number) => number = () => 0, ey = ex) =>
      b.add(cascara(rx * ex, ry * ey, rz * (ex + 0.01), phiA, phiB, th0, th, 24, 7), Mx(0, cy + ry * (ey - ex) * 0.6, 0), o(pelo.color, 'cabeza'));
    // con volumen arriba (se lee como pelo, no como casco). Ellos: el borde de la frente en mechones redondos, sobre
    // las orejas; ellas: partido al medio, sin flequillo, que baja por las sienes y tapa las orejas.
    const ella = !!a.mujer && pelo.forma !== 'corto', nM = esNiño(a) ? 5 : 7;
    const mechon = (phi: number) => (esNiño(a) ? 0.05 : 0.04) * Math.max(0, Math.cos(phi)) * Math.pow(Math.abs(Math.sin(phi * nM)), 0.7);
    const borde = (phi: number) => ella
      ? Math.PI * (0.29 + 0.25 * Math.pow(Math.abs(Math.sin(phi)), 1.5) + 0.3 * Math.max(0, -Math.cos(phi)))
      : Math.PI * (0.35 + 0.1 * Math.pow(Math.abs(Math.sin(phi)), 2) + (pelo.forma === 'largo' ? 0.45 : pelo.forma === 'corto' ? 0.24 : 0.3) * Math.max(0, -Math.cos(phi)) + mechon(phi));
    // bajo un sombrero, pegado a la cabeza y sin volumen, para que no asome a través de él
    const vol = a.sombrero ? 0 : 1, ex = 1.025 + 0.02 * vol, ey = 1.025 + 0.045 * vol;
    if (!cubre && pelo.forma !== 'calvo') b.add(cascara(rx * ex, ry * ey, rz * (ex + 0.01), -Math.PI, Math.PI, () => 0, borde, 56, 8), Mx(0, cy + ry * 0.015 * vol, 0), o(pelo.color, 'cabeza'));
    // la raya al medio de ellas: una línea apenas más oscura sobre la frente
    if (!cubre && ella && a.sombrero !== 'pañuelo') b.add(cascara(rx * 1.05, ry * 1.075, rz * 1.06, -0.045, 0.045, () => 0.06, () => Math.PI * 0.28, 2, 4), Mx(0, cy + ry * 0.015, 0), o(oscuro(pelo.color, 0.7), 'cabeza'));
    if (!cubre && pelo.forma === 'calvo') casco(1.025, () => Math.PI * 0.62, Math.PI / 2 + 0.4, Math.PI * 1.5 - 0.4, () => Math.PI * 0.46);
    // la melena, que cae por la espalda hasta los hombros; el moño, atrás; la trenza, colgando por la espalda
    if (!cubreAtras && pelo.forma === 'largo') b.add(torno([V2(rx * 1.04, cy - ry * 0.1), V2(rx * 1.12, cy - ry * 0.7), V2(rx * 1.0, cy - ry * 1.35)], 12, Math.PI / 2 + 0.55, Math.PI - 1.1), Mx(0, 0, -rz * 0.1, 1, 1, 0.95), o(pelo.color, 'cabeza'));
    if (!cubreAtras && pelo.forma === 'recogido') b.add(ESF(10, 8), Mx(0, cy + ry * 0.12, -rz * 1.05, rx * 0.42, ry * 0.36, rz * 0.36), o(pelo.color, 'cabeza'));
    if (!cubreAtras && pelo.forma === 'trenza') for (let i = 0; i < 6; i++) b.add(ESF(8, 6), Mx(0, cy - ry * (0.55 + i * 0.36), -rz * (1.0 - i * 0.03), rx * (0.2 - i * 0.012), ry * 0.2, rz * 0.18), o(pelo.color, 'cabeza'));
    // la barba: la misma cáscara por debajo de la boca, que sube por los carrillos hasta las patillas; el bigote encima
    if (a.barba) {
      // un bulto redondo que tapa la quijada y la barbilla; la boca va sobre él (ver BARBA en crearPersonaje)
      const larga = a.barba === 'larga' ? 1.3 : 1;
      b.add(ESF(14, 10), Mx(0, cy - ry * (0.62 + 0.1 * (larga - 1)), rz * 0.28, rx * 0.84, ry * 0.42 * larga, rz * 0.74), o(pelo.color, 'cabeza'));
      b.add(ESF(10, 6), MxE(0, cy - ry * 0.34, rz * 1.0, 0.25, 0, 0, rx * 0.3, ry * 0.06, rz * 0.08), o(pelo.color, 'cabeza'));
    }
    // los sombreros, un poco más grandes que los de verdad (se leen de lejos)
    const sc = a.colorSombrero ?? a.tunica, top = cy + ry;
    // una capucha: la cáscara de la cabeza, más grande, con la ventana de la cara abierta adelante (±abre radianes)
    const capucha = (abre: number, color: number, baja = 0.78) =>
      b.add(cascara(rx * 1.2, ry * 1.13, rz * 1.17, abre, Math.PI * 2 - abre, () => 0, () => Math.PI * baja, 20, 9), Mx(0, cy + ry * 0.03, -rz * 0.05), o(color, 'cabeza'));
    switch (a.sombrero) {
      case 'caperuza':                 // capucha, esclavina sobre los hombros y la cola (liripipe) colgando atrás
        capucha(0.8, sc);
        b.add(esclavina(M.anchoH, k), Mx(0, hom, -0.012, 1, 1, 0.9), o(sc, 'pecho'));
        b.add(new THREE.ConeGeometry(0.04 * k, 0.34 * k, 8), MxE(0, cy - ry * 0.3, -rz * 1.3, -2.8, 0, 0), o(sc, 'cabeza'));
        break;
      case 'bonete': b.add(CIL(rx * 1.05, rx * 1.1, ry * 0.58, 12), Mx(0, top + ry * 0.12, -rz * 0.03, 1, 1, 1.08), o(sc, 'cabeza')); break;
      case 'ala':
        b.add(CIL(rx * 2.3, rx * 2.3, 0.018 * k, 16), Mx(0, top - ry * 0.18, -rz * 0.03), o(sc, 'cabeza'));
        b.add(CIL(rx * 1.04, rx * 0.86, ry * 0.5, 12), Mx(0, top + ry * 0.07, -rz * 0.03), o(sc, 'cabeza'));
        break;
      case 'paja':
        b.add(CIL(rx * 2.9, rx * 2.9, 0.018 * k, 16), Mx(0, top - ry * 0.2, -rz * 0.03), o(sc, 'cabeza'));
        b.add(new THREE.ConeGeometry(rx * 1.08, ry * 0.7, 12), Mx(0, top + ry * 0.13, -rz * 0.03), o(sc, 'cabeza'));
        break;
      case 'gorro': b.add(cascara(rx * 1.09, ry * 1.1, rz * 1.1, -Math.PI, Math.PI, () => 0, () => Math.PI * 0.42, 18, 5), Mx(0, cy, -rz * 0.02), o(sc, 'cabeza')); break;
      case 'capirote': b.add(new THREE.ConeGeometry(rx * 1.12, ry * 1.2, 12), Mx(0, top + ry * 0.35, -rz * 0.08), o(sc, 'cabeza')); break;
      case 'pañuelo':                  // un paño atado a la nuca, que tapa la cabeza y deja ver el pelo de la frente
        b.add(cascara(rx * 1.1, ry * 1.1, rz * 1.1, -Math.PI, Math.PI, () => 0, (phi) => Math.PI * (0.31 + 0.36 * Math.max(0, -Math.cos(phi)) + 0.2 * Math.pow(Math.abs(Math.sin(phi)), 1.5)), 28, 7), Mx(0, cy + ry * 0.02, -rz * 0.02), o(sc, 'cabeza'));
        b.add(ESF(8, 6), Mx(0, cy - ry * 0.32, -rz * 1.12, rx * 0.2, ry * 0.15, rz * 0.14), o(sc, 'cabeza'));
        b.add(new THREE.ConeGeometry(rx * 0.16, ry * 0.5, 6), MxE(0, cy - ry * 0.62, -rz * 1.12, 0.15, 0, 0), o(sc, 'cabeza'));
        break;
      case 'toca':                     // toca blanca que envuelve la cabeza y el cuello, y el velo por la espalda
        capucha(0.62, sc, 0.74);
        b.add(CIL(rx * 1.12, rx * 0.92, ry * 0.85, 14), Mx(0, cy - ry * 0.86, -rz * 0.08, 1, 1, 1.05), o(sc, 'cuello'));
        b.add(torno([V2(rx * 1.45, cy - ry * 1.8), V2(rx * 1.3, cy - ry * 0.9), V2(rx * 1.2, cy + ry * 0.2)], 12, Math.PI / 2 + 0.6, Math.PI - 1.2), Mx(0, 0, -rz * 0.08), o(sc, 'cabeza'));
        break;
    }
  });
}

// ---------- la cara ----------
// Nico, 23-nov: «itera los rostros, para que sean más expresivos: ojos más anchos, bocas más definidas, narices
// distintas». Una sola malla por persona, colgada del hueso de la cabeza, que se rehace en cada gesto. Cada rasgo es una
// cinta entre dos bordes, dibujada en el plano de la cara (x a lo ancho, y a lo alto, en metros desde el centro de la
// cabeza) y pegada sobre el huevo de la cabeza (o la barba), apenas afuera; cada cinta es una pieza, así la de arriba
// gana siempre (material.ts, uSesgo). Los rasgos:
//  - los ojos: el blanco, la niña (que mira hacia donde se le diga) con su brillo, y el párpado de arriba, un trazo
//    oscuro que baja al entrecerrar; el de abajo sube al sonreír de verdad, y al reír el ojo queda en arco;
//  - las cejas: un trazo curvo, más grueso adentro, que sube, baja, se junta y baja por dentro (enojo) o sube por dentro
//    (pena);
//  - la boca: los labios, el hueco (una línea si está cerrada), los dientes de arriba y la lengua; las comisuras suben o
//    bajan, la boca se ensancha o se redondea, y puede torcerse a un lado.
type P2 = [number, number];
const SEG = 12;
const linea = (f: (t: number) => P2): P2[] => Array.from({ length: SEG + 1 }, (_, i) => f(-1 + 2 * i / SEG));
class Rostro {
  mesh: THREE.Mesh; private pos: Float32Array; private ini = new Map<string, number>();
  constructor(private sup: (x: number, y: number) => number, private cy: number, cintas: [string, number][]) {
    const b = new Builder(), V = () => new THREE.Vector3();
    cintas.forEach(([nombre, color], k) => {
      this.ini.set(nombre, k * SEG * 6);
      const pivot = new THREE.Vector3(k * 0.01, 0, 0);             // una pieza por cinta
      for (let i = 0; i < SEG; i++) b.quad(V(), V(), V(), V(), { color, pivot });
    });
    const g = b.geometry();
    this.mesh = meshOf(g); this.mesh.castShadow = false; this.mesh.frustumCulled = false;
    this.pos = (g.attributes.position as THREE.BufferAttribute).array as Float32Array;
  }
  // la cinta entre dos bordes de SEG + 1 puntos, a `sale` metros de la piel
  cinta(nombre: string, arriba: P2[], abajo: P2[], sale: number) {
    let j = this.ini.get(nombre)! * 3;
    const pon = ([x, y]: P2) => { this.pos[j++] = x; this.pos[j++] = this.cy + y; this.pos[j++] = this.sup(x, y) + sale; };
    for (let i = 0; i < SEG; i++) { pon(abajo[i]); pon(abajo[i + 1]); pon(arriba[i + 1]); pon(abajo[i]); pon(arriba[i + 1]); pon(arriba[i]); }
  }
  esconder(nombre: string) { const v = this.ini.get(nombre)!; this.pos.fill(0, v * 3, (v + SEG * 6) * 3); }
  listo() { (this.mesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; }
}
export interface Cara { rostro: Rostro; cy: number; rx: number; ry: number; rz: number; cab: number; ojos: number; parpado: number; cejaT: number; mujer: boolean; barba: boolean; pelo: number }

export interface Personaje extends THREE.Group { userData: { huesos: HuesosP; cara: Cara; aspecto: Aspecto; M: ReturnType<typeof medidas> } }
export function crearPersonaje(a: Aspecto): Personaje {
  const M = medidas(a);
  const malla = new THREE.SkinnedMesh(cuerpo(a), mat);
  malla.customDepthMaterial = depthMat; malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false;
  // las articulaciones en reposo
  const yH = M.hombro - 0.03 * M.k, xC = M.anchoC * 0.62;
  const REPOSO: Record<Hueso, [number, number, number]> = {
    raiz: [0, 0, 0], pelvis: [0, M.cadera, 0], torso: [0, M.cintura - 0.04 * M.k, 0], pecho: [0, M.pecho, 0], cuello: [0, M.cuello, 0], cabeza: [0, M.menton + 0.02 * M.k, 0],
    hombroD: [M.anchoH, yH, 0], codoD: [M.anchoH, yH - M.brazo, 0], manoD: [M.anchoH, yH - M.brazo - M.antebrazo, 0],
    hombroI: [-M.anchoH, yH, 0], codoI: [-M.anchoH, yH - M.brazo, 0], manoI: [-M.anchoH, yH - M.brazo - M.antebrazo, 0],
    caderaD: [xC, M.cadera, 0], rodillaD: [xC, M.rodilla, 0], tobilloD: [xC, M.tobillo, 0],
    caderaI: [-xC, M.cadera, 0], rodillaI: [-xC, M.rodilla, 0], tobilloI: [-xC, M.tobillo, 0],
  };
  const huesos = {} as HuesosP;
  for (const n of HUESOS) {
    const b = new THREE.Bone(), p = REPOSO[n], q = PADRE[n] ? REPOSO[PADRE[n]!] : [0, 0, 0];
    b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); huesos[n] = b;
    if (PADRE[n]) huesos[PADRE[n]!].add(b);
  }
  malla.add(huesos.raiz); malla.updateMatrixWorld(true);
  malla.bind(new THREE.Skeleton(HUESOS.map((n) => huesos[n])));
  const g = new THREE.Group() as Personaje; g.add(malla);
  // la cara, en el espacio del hueso de la cabeza (su origen está en el mentón)
  const cab = huesos.cabeza, base = REPOSO.cabeza[1], cy = M.menton + M.cab * 0.5 - base, rx = M.cab * 0.4, ry = M.cab * 0.5, rz = M.cab * 0.44;
  const pelo = a.pelo?.color ?? 0x5a3b26, gris = new THREE.Color(pelo).getHSL({ h: 0, s: 0, l: 0 }).l > 0.55, R = rasgos(a);
  const cejaC = a.pelo?.forma === 'calvo' || gris ? 0x8a8078 : new THREE.Color(pelo).multiplyScalar(0.7).getHex();
  const piel = a.piel ?? 0xe7b996, hacia = (c: number, f: number) => new THREE.Color(piel).lerp(new THREE.Color(c), f).getHex();
  // la piel donde se pegan los rasgos: la cabeza, o la barba si sale más (la boca va sobre ella)
  const larga = a.barba === 'larga' ? 1.3 : 1, yBarba = -ry * (0.62 + 0.1 * (larga - 1));
  const sup = (x: number, y: number) => {
    const h = rz * Math.sqrt(Math.max(0.02, 1 - (x / rx) ** 2 - (y / ry) ** 2));
    if (!a.barba) return h;
    const q = 1 - (x / (0.84 * rx)) ** 2 - ((y - yBarba) / (0.42 * ry * larga)) ** 2;
    return q > 0 ? Math.max(h, 0.28 * rz + 0.74 * rz * Math.sqrt(q)) : h;
  };
  const labio = a.mujer ? hacia(0xc0485a, 0.45) : hacia(0xa0504a, 0.28), NIÑA = 0x2a1e1a, BLANCO = 0xf1ebe2;
  const rostro = new Rostro(sup, cy, [
    ['labioA', labio], ['labioB', labio], ['boca', 0x4a1a20], ['dientes', 0xf1ebe0], ['lengua', 0xb85560],
    ['blancoD', BLANCO], ['blancoI', BLANCO], ['niñaD', NIÑA], ['niñaI', NIÑA], ['brilloD', 0xffffff], ['brilloI', 0xffffff],
    ['parpadoD', 0x2a1e1c], ['parpadoI', 0x2a1e1c], ['cejaD', cejaC], ['cejaI', cejaC]]);
  cab.add(rostro.mesh);
  const cejaT = ry * { finas: 0.024, normales: 0.036, gruesas: 0.052 }[R.cejas];
  g.userData = { huesos, cara: { rostro, cy, rx, ry, rz, cab: M.cab, ojos: R.ojos, parpado: R.parpado, cejaT, mujer: !!a.mujer, barba: !!a.barba, pelo }, aspecto: a, M };
  posar(g, {}); gesto(g, {});
  return g;
}

// ---------- postura ----------
// Ángulos en radianes. lean: el torso hacia adelante; giro: el torso gira sobre la cintura; cabeza: [inclina, gira,
// ladea]; brazos: [adelante (negativo) o atrás, hacia el costado, codo]; peso: el peso pasa a una pierna (-1 a 1);
// respira: fase de la respiración. paso: la fase del caminar (2π, dos pasos); con largo (metros por paso) la zancada
// sale de modo que el pie apoyado no patine; zancada, el ángulo a mano. Si camina y no se le dan los brazos, los
// brazos van solos, contra las piernas.
export interface PoseP {
  lean?: number; giro?: number; ladeo?: number; cabeza?: [number, number, number];
  brazoD?: [number, number, number]; brazoI?: [number, number, number]; manoD?: number; manoI?: number;
  peso?: number; respira?: number; paso?: number; zancada?: number; largo?: number; corre?: boolean;
}

// El paso (Nico, 23-nov: «mejora el caminar»). Cada pierna pasa algo más de la mitad del ciclo apoyada: va de adelante
// hacia atrás a ritmo parejo (el pie plantado no patina), con la rodilla apenas doblada al recibir el peso; al final
// se levanta el talón y despega con la punta. El resto va por el aire, con la rodilla doblada que se estira antes de
// pisar con el talón. La cadera sube y baja lo justo para que el pie de apoyo toque el suelo, se corre hacia él y gira
// con la pierna que avanza; los hombros giran al revés, y la cabeza queda mirando adelante.
// el largo de un paso, en metros: unos 0,38 de la altura a 1,2 m/s, más con prisa; con ropa larga, más corto (la falda
// no deja abrir las piernas). Desde 2 m/s, corre. Lo usan los que caminan en los episodios (vida.ts) y el taller.
export function largoPaso(a: Aspecto, vel: number) {
  const corre = vel > 2;
  return { corre, largo: a.altura * (corre ? 0.5 : a.larga ? 0.3 : 0.38) * Math.min(1.35, Math.sqrt(vel / (corre ? 2.6 : 1.2))) };
}
const suave = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
function pierna(f: number, s: number, corre: boolean) {
  const ap = corre ? 0.4 : 0.56, u = f - Math.floor(f), K = corre ? 1.35 : 1;
  if (u < ap) {
    const v = u / ap;
    return {
      a: s * (1 - 2 * v),
      rod: s * K * (0.4 * Math.sin(Math.PI * Math.min(1, v / 0.4)) + 0.9 * suave((v - 0.72) / 0.28)),
      tob: -0.3 * s * (1 - suave(v / 0.15)) + 0.9 * s * suave((v - 0.65) / 0.35),
    };
  }
  const v = (u - ap) / (1 - ap);
  return {
    a: -s + 2 * s * suave(v),
    rod: s * K * (v < 0.3 ? 0.9 + 1.1 * suave(v / 0.3) : 2.0 * (1 - suave((v - 0.3) / 0.62))),
    tob: 0.9 * s * (1 - suave(v / 0.3)) - 0.3 * s * suave((v - 0.6) / 0.4),
  };
}

export function posar(g: THREE.Object3D, p: PoseP) {
  const h = (g.userData as Personaje['userData']).huesos, M = (g.userData as Personaje['userData']).M;
  const peso = p.peso ?? 0, r = Math.sin(p.respira ?? 0), k = M.k;
  const muslo = M.cadera - M.rodilla, pantorrilla = M.rodilla - M.tobillo, L = muslo + pantorrilla;
  let aD = 0, aI = 0, kD = 0, kI = 0, fD = 0, fI = 0, baja = 0, lado = 0, gira = 0, lean = p.lean ?? 0;
  let bD = p.brazoD, bI = p.brazoI;
  if (p.paso !== undefined) {
    const f = p.paso / (Math.PI * 2), corre = !!p.corre;
    // con largo, la zancada sale de lo que avanza el cuerpo mientras el pie está apoyado (menos lo que rueda el pie)
    // con ropa larga, la zancada no pasa de 0,32: la falda es rígida y el pie no debe salir de ella más que la punta
    const s0 = p.largo !== undefined ? Math.asin(Math.min(0.85, Math.max(0, ((corre ? 0.8 : 1.12) * p.largo - 0.22 * k) / (2 * L)))) : (p.zancada ?? 0.4);
    const s = (g.userData as Personaje['userData']).aspecto.larga ? Math.min(0.32, s0) : s0;
    const D = pierna(f, s, corre), I = pierna(f + 0.5, s, corre);
    aD = D.a; aI = I.a; kD = D.rod; kI = I.rod; fD = D.tob; fI = I.tob;
    // lo que alcanza cada pierna hacia abajo (el talón o la punta, si el pie está inclinado); la que más alcanza apoya
    const alcanza = (a: number, kn: number, t: number) => muslo * Math.cos(a) + pantorrilla * Math.cos(a - kn) + 0.11 * k * Math.sin(Math.max(0, t)) + 0.05 * k * Math.sin(Math.max(0, -t));
    baja = Math.max(alcanza(aD, kD, fD), alcanza(aI, kI, fI)) - L;
    lado = 0.018 * k * Math.cos(2 * Math.PI * (f - 0.28));
    gira = -0.22 * (aD - aI) / 2;
    lean += corre ? 0.18 : 0.04;
    const brazo = (a: number): [number, number, number] => [0.85 * a, 0.07, -0.22 - 0.5 * Math.max(0, -0.85 * a) - (corre ? 0.9 : 0)];
    bD = bD ?? brazo(aD); bI = bI ?? brazo(aI);
  }
  // el peso en una pierna: la cadera se corre hacia esa pierna y la otra rodilla se afloja
  h.pelvis.position.set(peso * 0.03 * k + lado, M.cadera - 0.004 * Math.abs(peso) + baja, 0);
  h.pelvis.rotation.set(0, gira, peso * 0.05 + lado * 2.2);
  kD += Math.max(0, -peso) * 0.18; kI += Math.max(0, peso) * 0.18;
  h.caderaD.rotation.set(-aD - Math.max(0, -peso) * 0.06, 0, -peso * 0.05 - lado * 2.2); h.rodillaD.rotation.set(kD, 0, 0); h.tobilloD.rotation.set(aD - kD + fD + Math.max(0, -peso) * 0.06, 0, peso * 0.05);
  h.caderaI.rotation.set(-aI - Math.max(0, peso) * 0.06, 0, -peso * 0.05 - lado * 2.2); h.rodillaI.rotation.set(kI, 0, 0); h.tobilloI.rotation.set(aI - kI + fI + Math.max(0, peso) * 0.06, 0, peso * 0.05);
  h.torso.rotation.set(lean * 0.5, (p.giro ?? 0) * 0.5 - gira * 1.6, -peso * 0.04 + (p.ladeo ?? 0) * 0.5 - lado * 2.6);
  h.pecho.rotation.set(lean * 0.5 - r * 0.015, (p.giro ?? 0) * 0.5, (p.ladeo ?? 0) * 0.5);
  h.pecho.scale.set(1 + r * 0.012, 1, 1 + r * 0.02);
  const c = p.cabeza ?? [0, 0, 0];
  h.cuello.rotation.set(c[0] * 0.4 - lean * 0.3, c[1] * 0.4 + gira * 0.6, c[2] * 0.4);
  h.cabeza.rotation.set(c[0] * 0.6 - lean * 0.3, c[1] * 0.6, c[2] * 0.6);
  bD = bD ?? [0.05, 0.06, -0.15]; bI = bI ?? [0.05, 0.06, -0.15];
  h.hombroD.rotation.set(bD[0], 0, bD[1]); h.codoD.rotation.set(bD[2], 0, 0); h.manoD.rotation.set(p.manoD ?? 0, 0, 0);
  h.hombroI.rotation.set(bI[0], 0, -bI[1]); h.codoI.rotation.set(bI[2], 0, 0); h.manoI.rotation.set(p.manoI ?? 0, 0, 0);
}

// ---------- el gesto ----------
// abre: cuánto abre la boca (0 a 1); ancho: la boca ancha (1) o en «o» (-1); sonrisa: las comisuras arriba (1) o abajo
// (-1); asimetria: la boca torcida y una ceja más alta (-1 a 1, el lado); cejas: suben (1) o bajan (-1); ceno: las cejas
// se juntan y bajan por dentro (enojo); pena: suben por dentro; parpado: 1 abierto, 0 cerrado, más de 1 muy abierto
// (sorpresa); feliz: el párpado de abajo sube (al sonreír de verdad; en 1, el ojo en arco); mira: hacia dónde mira la
// niña ([-1 a 1] a su izquierda o derecha, abajo o arriba).
export interface Gesto { abre?: number; ancho?: number; sonrisa?: number; asimetria?: number; cejas?: number; ceno?: number; pena?: number; parpado?: number; feliz?: number; mira?: [number, number] }
// Las caras con nombre, para usarlas en los episodios sin rehacerlas («necesitamos hacer muchos capítulos»)
export const CARAS = {
  neutra: {},
  sonrie: { sonrisa: 0.85, cejas: 0.15, feliz: 0.35 },
  rie: { sonrisa: 1, abre: 0.6, ancho: 0.7, cejas: 0.45, feliz: 1 },
  sorpresa: { abre: 0.7, ancho: -1, cejas: 1, parpado: 1.25 },
  enojo: { ceno: 1, sonrisa: -0.55, parpado: 0.72, cejas: -0.2, ancho: 0.3 },
  pena: { pena: 1, sonrisa: -0.7, parpado: 0.72, mira: [0, -0.7] },
  duda: { asimetria: 1, cejas: 0.2, sonrisa: -0.15, ancho: -0.3, mira: [0.7, 0.6] },
  miedo: { pena: 0.7, cejas: 0.9, abre: 0.3, ancho: 0.4, parpado: 1.2, sonrisa: -0.35 },
  sueno: { parpado: 0.32, cejas: -0.15, sonrisa: -0.1, mira: [0, -0.4] },
  preocupa: { ceno: 0.45, pena: 0.55, sonrisa: -0.45, parpado: 0.95, mira: [0, 0.7] },
} satisfies Record<string, Gesto>;
// hablar: la boca sigue las sílabas sobre una cara de base; s en segundos
export function hablar(s: number, base: Gesto = {}, fuerza = 1): Gesto {
  const abre = Math.max(0, Math.sin(s * 9)) * (0.22 + 0.3 * Math.abs(Math.sin(s * 1.3))) * fuerza;
  return { ...base, abre: Math.max(base.abre ?? 0, abre), ancho: (base.ancho ?? 0) + 0.25 * Math.sin(s * 2.1), cejas: (base.cejas ?? 0) + 0.25 * Math.max(0, Math.sin(s * 0.9)) };
}
// un parpadeo cada `cada` segundos, de un octavo de segundo
export const parpadeo = (s: number, cada = 3.7) => ((s % cada) + cada) % cada < 0.12 ? 0.08 : 1;
export const conParpadeo = (g: Gesto, s: number): Gesto => ({ ...g, parpado: (g.parpado ?? 1) * parpadeo(s) });
// de una cara a otra (u de 0 a 1)
export function mezclaGesto(a: Gesto, b: Gesto, u: number): Gesto {
  const m = (k: Exclude<keyof Gesto, 'mira'>, d = 0) => (a[k] ?? d) + ((b[k] ?? d) - (a[k] ?? d)) * u;
  const ma = a.mira ?? [0, 0], mb = b.mira ?? [0, 0];
  return { abre: m('abre'), ancho: m('ancho'), sonrisa: m('sonrisa'), asimetria: m('asimetria'), cejas: m('cejas'), ceno: m('ceno'), pena: m('pena'),
    parpado: m('parpado', 1), feliz: m('feliz'), mira: [ma[0] + (mb[0] - ma[0]) * u, ma[1] + (mb[1] - ma[1]) * u] };
}

export function gesto(g: THREE.Object3D, e: Gesto) {
  const c = (g.userData as Personaje['userData']).cara, F = c.rostro, { rx, ry, cab } = c;
  const abre = clamp(e.abre ?? 0), ancho = clamp(e.ancho ?? 0, -1, 1), son = clamp(e.sonrisa ?? 0, -1, 1), asim = clamp(e.asimetria ?? 0, -1, 1);
  const cj = clamp(e.cejas ?? 0, -1, 1), ce = clamp(e.ceno ?? 0), pe = clamp(e.pena ?? 0), feliz = clamp(e.feliz ?? 0);
  const mx = clamp(e.mira?.[0] ?? 0, -1, 1), my = clamp(e.mira?.[1] ?? 0, -1, 1);
  const par = clamp((e.parpado ?? 1) * c.parpado + 0.15 * Math.min(0, my), 0, 1.3), p = Math.min(1, par), crece = Math.max(0, par - 1);
  for (const s of [1, -1]) {
    const L = s > 0 ? 'D' : 'I', ex = s * rx * 0.37, ey = -ry * 0.02;
    const A = 0.062 * cab * c.ojos * (1 + 0.25 * crece), B = 0.05 * cab * c.ojos * (1 + 0.7 * crece), Ri = 0.037 * cab * c.ojos;
    // el párpado de arriba (un arco que baja, ladeado con el enojo o la pena) y el de abajo (que sube al reír)
    const un = (x: number) => (x - ex) / A;
    const sobre = (x: number) => { const u = un(x); return ey + B * (2 * p - 1) - 0.35 * B * u * u + (0.3 * ce - 0.25 * pe) * B * u * s; };
    const bajo = (x: number) => { const u = un(x); return ey - B + 2.1 * B * feliz + 0.45 * B * feliz * (1 - u * u); };
    const hb = (x: number) => { const u = un(x); return Math.abs(u) >= 1 ? 0 : B * Math.sqrt(1 - u * u); };
    const techo = (x: number) => Math.min(ey + hb(x), sobre(x)), piso = (x: number) => Math.max(ey - hb(x), bajo(x));
    const X = (t: number) => ex + A * t;
    F.cinta('blanco' + L, linea((t) => [X(t), Math.max(techo(X(t)), piso(X(t)))]), linea((t) => [X(t), piso(X(t))]), 0.004);
    // un círculo dentro de lo que se ve del ojo
    const circulo = (nombre: string, cx: number, cy: number, r: number, sale: number) => {
      const y0 = (t: number) => { const x = cx + r * t; return Math.max(cy - r * Math.sqrt(1 - t * t), piso(x)); };
      F.cinta(nombre, linea((t) => { const x = cx + r * t; return [x, Math.max(Math.min(cy + r * Math.sqrt(1 - t * t), techo(x)), y0(t))]; }), linea((t) => [cx + r * t, y0(t)]), sale);
    };
    const ix = ex + mx * (A - Ri) * 0.95, iy = ey + my * Math.max(0, B - Ri) * 0.9;
    circulo('niña' + L, ix, iy, Ri, 0.0046);
    circulo('brillo' + L, ix + 0.38 * Ri, iy + 0.38 * Ri, 0.32 * Ri, 0.0052);
    // el trazo del párpado: sigue el borde de arriba de lo que se ve; en ellas, más grueso y con la punta hacia afuera
    const T = 0.011 * cab * (c.mujer ? 1.3 : 1);
    const borde = (t: number) => { const x = X(1.1 * t); return Math.max(Math.min(sobre(x), ey + hb(x)), piso(x)); };
    const grosor = (t: number) => T * (0.5 + 0.5 * (1 - t * t)) + (c.mujer ? T * 1.2 * Math.max(0, t * s - 0.6) : 0);
    F.cinta('parpado' + L, linea((t) => [X(1.1 * t), borde(t) + 0.75 * grosor(t) + (c.mujer ? T * 0.8 * Math.max(0, t * s - 0.7) : 0)]), linea((t) => [X(1.1 * t), borde(t) - 0.25 * grosor(t)]), 0.0055);
    // la ceja: t de -1 (adentro) a 1 (afuera)
    const bx = s * rx * 0.38, by = ry * (0.21 + 0.075 * cj + 0.035 * asim * s), bw = 0.16 * rx;
    const yc = (t: number) => by + ry * (0.03 + 0.025 * Math.max(0, cj)) * (1 - t * t) - ry * 0.075 * ce * (1 - t) / 2 + ry * 0.085 * pe * (1 - t) / 2 - ry * 0.02 * pe * (1 + t) / 2;
    const gr = (t: number) => c.cejaT * (1 - 0.5 * Math.pow((t + 1) / 2, 1.3));
    F.cinta('ceja' + L, linea((t) => [bx + s * bw * t, yc(t) + gr(t) / 2]), linea((t) => [bx + s * bw * t, yc(t) - gr(t) / 2]), 0.0045);
  }
  // la boca: la línea del medio sube en las comisuras al sonreír; al abrir, se separan el labio de arriba (poco) y el de
  // abajo (mucho); en «o» se achica y se redondea
  const ym = -ry * (0.44 + 0.03 * abre), w = rx * (0.21 + 0.07 * ancho - 0.04 * abre * Math.max(0, -ancho));
  const yc = (t: number) => ym + son * 0.085 * ry * t * t + asim * 0.03 * ry * t;
  const gap = (t: number) => abre * 0.22 * ry * Math.pow(Math.max(0, 1 - t * t), 0.5 + 0.35 * Math.max(0, ancho));
  const lt = (t: number) => ry * 0.026 * (0.45 + 0.55 * (1 - t * t));
  const kA = 0.25 + 0.2 * Math.max(0, -ancho) - 0.12 * Math.max(0, son);
  const sA = (t: number) => yc(t) + lt(t) / 2 + gap(t) * kA, sB = (t: number) => yc(t) - lt(t) / 2 - gap(t) * (1 - kA);
  const X = (t: number) => w * t, sale = 0.004;
  F.cinta('boca', linea((t) => [X(t), sA(t)]), linea((t) => [X(t), sB(t)]), sale + 0.0006);
  if (c.barba) F.esconder('labioA');                          // el bigote lo tapa
  else F.cinta('labioA', linea((t) => [X(t) * 1.02, sA(t) + ry * (c.mujer ? 0.022 : 0.016) * Math.pow(1 - t * t, 0.7)]), linea((t) => [X(t) * 1.02, sA(t) - 0.001]), sale);
  F.cinta('labioB', linea((t) => [X(t), sB(t) + 0.001]), linea((t) => [X(t), sB(t) - ry * (c.mujer ? 0.034 : 0.026) * Math.pow(1 - t * t, 0.6)]), sale);
  if (abre > 0.12) F.cinta('dientes', linea((t) => [X(0.78 * t), sA(0.78 * t) - 0.0005]), linea((t) => { const u = 0.78 * t; return [X(u), Math.max(sB(u), sA(u) - Math.min(gap(u) * 0.32, 0.045 * ry))]; }), sale + 0.0012);
  else F.esconder('dientes');
  if (abre > 0.3) F.cinta('lengua', linea((t) => { const u = 0.62 * t; return [X(u), Math.min(sA(u), sB(u) + gap(u) * 0.3 * (1 - 0.5 * t * t))]; }), linea((t) => [X(0.62 * t), sB(0.62 * t)]), sale + 0.0012);
  else F.esconder('lengua');
  F.listo();
}
export const huesosP = (g: THREE.Object3D) => (g.userData as Personaje['userData']).huesos;
