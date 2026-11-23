// Los personajes de la serie, para el primer plano (version-final.md §5.1 a §5.3): altura real, la cabeza de 1/5,5 de
// la altura (unos 30 cm en 1,65 m, dibujo animado moderado) y las manos un 15% más grandes. La cara es de dibujo: ojos
// de óvalo oscuro que parpadean, cejas que suben, bajan y giran, una nariz chica y una boca con formas (cerrada,
// abierta, ancha, «o», sonrisa, apretada, triste). Los rasgos son piezas sueltas colgadas del hueso de la cabeza, sin
// contorno: el trazo de tinta queda en la silueta.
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
export type Sombrero = 'caperuza' | 'bonete' | 'ala' | 'toca' | 'gorro' | 'paja' | 'capirote' | null;
export interface Aspecto {
  altura: number;                       // metros
  mujer?: boolean;
  tunica: number;                       // el color del personaje (§5.4)
  calzas?: number; piel?: number;
  pelo?: { color: number; forma: 'corto' | 'largo' | 'calvo' | 'recogido' };
  barba?: 'corta' | 'larga' | null;
  sombrero?: Sombrero; colorSombrero?: number;
  larga?: boolean;                      // ropa hasta el tobillo (maestros, mercader, clérigo, mujeres)
  delantal?: number | null;             // color del delantal (cuero o lienzo)
  manto?: number | null;                // un manto o capa sobre los hombros
  cinto?: number;
  complexion?: number;                  // 1 normal; más, más ancho
}
// medidas del cuerpo en reposo (de pie, brazos colgando), para una altura dada
function medidas(a: Aspecto) {
  const k = a.altura / 1.65, cab = a.altura / 5.5, w = (a.complexion ?? 1) * (a.mujer ? 0.92 : 1);
  return {
    k, cab, w,
    tobillo: 0.08 * k, rodilla: 0.44 * k, cadera: 0.8 * k, cintura: 0.94 * k, pecho: 1.1 * k, hombro: a.altura - cab - 0.03 * k,
    cuello: a.altura - cab - 0.02 * k, menton: a.altura - cab, anchoH: 0.19 * w * k, anchoC: 0.095 * k,
    brazo: 0.26 * k, antebrazo: 0.24 * k,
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
    const hom = M.hombro, sh = a.mujer ? 0.92 : 1, hip = a.mujer ? 1.08 : 1;
    const perfil: [number, number][] = (a.larga
      ? [[0.26, 0.05], [0.245, 0.3], [0.215, 0.6], [0.18 * hip, M.cadera / k], [0.152, M.cintura / k]]
      : [[0.2, M.rodilla / k - 0.05], [0.19, 0.55], [0.172 * hip, M.cadera / k], [0.15, M.cintura / k]] as [number, number][])
      .concat([[0.158, 1.03], [0.17, M.pecho / k], [0.186 * sh, 1.2], [0.192 * sh, hom / k - 0.07], [0.175 * sh, hom / k - 0.02], [0.115, hom / k + 0.015], [0.06, hom / k + 0.03]] as [number, number][])
      .map(([r, y]) => [r * w * k, y * k]);
    const ruedo = perfil[0][1], banda = (y0: number, y1: number, color: number, hueso: Hueso, n = 12) =>
      b.add(torno(tramo(perfil, y0, y1), n), Mx(0, 0, 0, 1, 1, PLANO), o(color, hueso));
    banda(ruedo, ruedo + 0.05 * k, oscuro(tun), 'pelvis');                   // el ruedo, más oscuro
    banda(ruedo + 0.05 * k, M.cintura, tun, 'pelvis');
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
      const d = s > 0 ? 'D' : 'I', x = M.anchoH * s, yH = hom - 0.03 * k, r0 = 0.047 * k, r1 = 0.042 * k, r2 = 0.037 * k;
      b.add(ESF(10, 8), Mx(x, yH, 0, r0, r0, r0), o(tun, `hombro${d}` as Hueso));
      b.add(CIL(r1, r0, M.brazo), Mx(x, yH - M.brazo / 2, 0), o(tun, `hombro${d}` as Hueso));
      b.add(ESF(10, 8), Mx(x, yH - M.brazo, 0, r1, r1, r1), o(tun, `codo${d}` as Hueso));
      b.add(CIL(r2, r1, M.antebrazo - 0.035 * k), Mx(x, yH - M.brazo - (M.antebrazo - 0.035 * k) / 2, 0), o(tun, `codo${d}` as Hueso));
      b.add(CIL(r2 + 0.004, r2 + 0.004, 0.03 * k), Mx(x, yH - M.brazo - M.antebrazo + 0.02 * k, 0), o(oscuro(tun), `codo${d}` as Hueso));
      const ym = yH - M.brazo - M.antebrazo - 0.045 * k, mk = 1.15 * k;
      b.add(ESF(10, 8), Mx(x, ym, 0.004, 0.025 * mk, 0.055 * mk, 0.042 * mk), o(piel, `mano${d}` as Hueso));
      b.add(ESF(8, 6), MxE(x - s * 0.006, ym + 0.008 * mk, 0.036 * mk, 0.35, 0, 0, 0.013 * mk, 0.028 * mk, 0.015 * mk), o(piel, `mano${d}` as Hueso));
    }
    // la cabeza: un huevo de facetas finas, la nariz chica y las orejas
    const cy = M.menton + M.cab * 0.5, rx = M.cab * 0.4, ry = M.cab * 0.5, rz = M.cab * 0.44;
    b.add(CIL(0.042 * k, 0.048 * k, 0.07 * k, 10), Mx(0, M.cuello + 0.02 * k, 0), o(piel, 'cuello'));
    b.add(ESF(16, 12), Mx(0, cy, 0, rx, ry, rz), o(piel, 'cabeza'));
    b.add(ESF(8, 6), MxE(0, cy - ry * 0.14, rz * 0.94, 0.3, 0, 0, rx * 0.09, ry * 0.12, rz * 0.12), o(oscuro(piel, 0.94), 'cabeza'));
    for (const s of [1, -1]) b.add(ESF(8, 6), Mx(s * rx * 0.97, cy - ry * 0.08, -rz * 0.04, rx * 0.1, ry * 0.17, rz * 0.13), o(piel, 'cabeza'));
    // el pelo: una cáscara cuyo borde va por la frente, sobre las orejas y baja por la nuca
    const pelo = a.pelo ?? { color: 0x5a3b26, forma: 'corto' };
    const cubre = a.sombrero === 'toca' || a.sombrero === 'caperuza';
    const casco = (ex: number, th: (phi: number) => number, phiA = -Math.PI, phiB = Math.PI, th0: (phi: number) => number = () => 0) =>
      b.add(cascara(rx * ex, ry * ex, rz * (ex + 0.01), phiA, phiB, th0, th, 18, 7), Mx(0, cy, 0), o(pelo.color, 'cabeza'));
    // pegado a la cabeza (2,5%): se lee como pelo, no como casco; el borde baja de la frente a las sienes y a la nuca
    if (!cubre && pelo.forma !== 'calvo') casco(1.025, (phi) => Math.PI * (0.35 + 0.1 * Math.pow(Math.abs(Math.sin(phi)), 2) + (pelo.forma === 'largo' ? 0.45 : 0.24) * Math.max(0, -Math.cos(phi))));
    if (!cubre && pelo.forma === 'calvo') casco(1.025, () => Math.PI * 0.62, Math.PI / 2 + 0.4, Math.PI * 1.5 - 0.4, () => Math.PI * 0.46);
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
      case 'toca':                     // toca blanca que envuelve la cabeza y el cuello, y el velo por la espalda
        capucha(0.62, sc, 0.74);
        b.add(CIL(rx * 1.12, rx * 0.92, ry * 0.85, 14), Mx(0, cy - ry * 0.86, -rz * 0.08, 1, 1, 1.05), o(sc, 'cuello'));
        b.add(torno([V2(rx * 1.45, cy - ry * 1.8), V2(rx * 1.3, cy - ry * 0.9), V2(rx * 1.2, cy + ry * 0.2)], 12, Math.PI / 2 + 0.6, Math.PI - 1.2), Mx(0, 0, -rz * 0.08), o(sc, 'cabeza'));
        break;
    }
  });
}

// ---------- los rasgos de la cara: piezas sueltas en el hueso de la cabeza ----------
const RASGO = (color: number, geo: () => THREE.BufferGeometry, key: string) => { const m = meshOf(cached('rasgo|' + key + color, (b) => b.add(geo(), new THREE.Matrix4(), { color }))); m.castShadow = false; return m; };
export interface Cara { ojos: THREE.Mesh[]; cejas: THREE.Mesh[]; boca: THREE.Mesh; labio: THREE.Mesh[]; cy: number; rx: number; ry: number; rz: number; pelo: number }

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
  const sobreCara = (m: THREE.Mesh, x: number, y: number, sale = 0.004) => {
    const nx = x / rx, ny = (y - cy) / ry, z = rz * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + sale;
    m.position.set(x, y, z); m.rotation.set(-Math.asin(clamp(ny * 0.6, -0.9, 0.9)), Math.atan2(x / rx, z / rz) * 0.9, 0); cab.add(m); return m;
  };
  const OJO = 0x231d26, pelo = a.pelo?.color ?? 0x5a3b26, gris = new THREE.Color(pelo).getHSL({ h: 0, s: 0, l: 0 }).l > 0.55;
  const cejaC = a.pelo?.forma === 'calvo' || gris ? 0x8a8078 : new THREE.Color(pelo).multiplyScalar(0.7).getHex();
  const ojos = [1, -1].map((s) => sobreCara(RASGO(OJO, () => new THREE.SphereGeometry(1, 10, 8), 'ojo'), s * rx * 0.37, cy - ry * 0.02));
  for (const o of ojos) {
    o.scale.set(rx * 0.075, ry * 0.085, 0.006);
    const brillo = RASGO(0xffffff, () => new THREE.SphereGeometry(1, 6, 4), 'brillo'); brillo.position.set(0.35, 0.4, 1.1); brillo.scale.set(0.3, 0.26, 0.4); o.add(brillo);
  }
  const cejas = [1, -1].map((s) => sobreCara(RASGO(cejaC, () => new THREE.BoxGeometry(1, 1, 1), 'ceja'), s * rx * 0.38, cy + ry * 0.2, 0.006));
  for (const c of cejas) c.scale.set(rx * 0.3, ry * 0.045, 0.012);
  const yb = cy - ry * 0.44, sb = a.barba ? rz * 0.15 : 0.002;            // con barba, la boca va sobre ella
  const boca = sobreCara(RASGO(0x5a2226, () => new THREE.SphereGeometry(1, 12, 6), 'boca'), 0, yb, sb);
  const labio = [1, -1].map(() => sobreCara(RASGO(0x6e3030, () => new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0, 0), 'labio'), 0, yb, sb + 0.004));
  labio[1].rotation.z = Math.PI;
  for (const l of labio) l.scale.set(rx * 0.24, ry * 0.022, 0.008);
  g.userData = { huesos, cara: { ojos, cejas, boca, labio, cy, rx, ry, rz, pelo }, aspecto: a, M };
  posar(g, {}); gesto(g, {});
  return g;
}

// ---------- postura ----------
// Ángulos en radianes. lean: el torso hacia adelante; giro: el torso gira sobre la cintura; cabeza: [inclina, gira,
// ladea]; brazos: [adelante (negativo) o atrás, hacia el costado, codo]; peso: el peso pasa a una pierna (-1 a 1);
// respira: fase de la respiración.
export interface PoseP {
  lean?: number; giro?: number; ladeo?: number; cabeza?: [number, number, number];
  brazoD?: [number, number, number]; brazoI?: [number, number, number]; manoD?: number; manoI?: number;
  peso?: number; respira?: number; paso?: number; zancada?: number;
}
export function posar(g: THREE.Object3D, p: PoseP) {
  const h = (g.userData as Personaje['userData']).huesos, M = (g.userData as Personaje['userData']).M;
  const peso = p.peso ?? 0, r = Math.sin(p.respira ?? 0);
  let thD = 0, thI = 0, knD = 0, knI = 0;
  if (p.paso !== undefined) { const s = p.zancada ?? 0.4; thD = -s * Math.sin(p.paso); thI = s * Math.sin(p.paso); knD = 1.1 * s * Math.max(0, Math.cos(p.paso)); knI = 1.1 * s * Math.max(0, -Math.cos(p.paso)); }
  // el peso en una pierna: la cadera se corre hacia esa pierna y la otra rodilla se afloja
  h.pelvis.position.set(peso * 0.03 * M.k, M.cadera - 0.004 * Math.abs(peso), 0);
  h.pelvis.rotation.set(0, 0, peso * 0.05);
  knD += Math.max(0, -peso) * 0.18; knI += Math.max(0, peso) * 0.18;
  h.caderaD.rotation.set(thD - Math.max(0, -peso) * 0.06, 0, -peso * 0.05); h.rodillaD.rotation.set(knD, 0, 0); h.tobilloD.rotation.set(-(thD + knD) + Math.max(0, -peso) * 0.06, 0, peso * 0.05);
  h.caderaI.rotation.set(thI - Math.max(0, peso) * 0.06, 0, -peso * 0.05); h.rodillaI.rotation.set(knI, 0, 0); h.tobilloI.rotation.set(-(thI + knI) + Math.max(0, peso) * 0.06, 0, peso * 0.05);
  h.torso.rotation.set((p.lean ?? 0) * 0.5, (p.giro ?? 0) * 0.5, -peso * 0.04 + (p.ladeo ?? 0) * 0.5);
  h.pecho.rotation.set((p.lean ?? 0) * 0.5 - r * 0.015, (p.giro ?? 0) * 0.5, (p.ladeo ?? 0) * 0.5);
  h.pecho.scale.set(1 + r * 0.012, 1, 1 + r * 0.02);
  const c = p.cabeza ?? [0, 0, 0];
  h.cuello.rotation.set(c[0] * 0.4 - (p.lean ?? 0) * 0.3, c[1] * 0.4, c[2] * 0.4);
  h.cabeza.rotation.set(c[0] * 0.6 - (p.lean ?? 0) * 0.3, c[1] * 0.6, c[2] * 0.6);
  const bD = p.brazoD ?? [0.05, 0.06, -0.15], bI = p.brazoI ?? [0.05, 0.06, -0.15];
  h.hombroD.rotation.set(bD[0], 0, bD[1]); h.codoD.rotation.set(bD[2], 0, 0); h.manoD.rotation.set(p.manoD ?? 0, 0, 0);
  h.hombroI.rotation.set(bI[0], 0, -bI[1]); h.codoI.rotation.set(bI[2], 0, 0); h.manoI.rotation.set(p.manoI ?? 0, 0, 0);
}

// ---------- la cara ----------
// abre: cuánto abre la boca (0 a 1); ancho: la boca ancha (1) o en «o» (-1); sonrisa: las comisuras arriba (1) o abajo
// (-1); cejas: suben (1) o bajan (-1); ceño: las cejas se juntan y bajan por dentro; parpado: 1 abierto, 0 cerrado.
export interface Gesto { abre?: number; ancho?: number; sonrisa?: number; cejas?: number; ceno?: number; parpado?: number; asimetria?: number }
export function gesto(g: THREE.Object3D, e: Gesto) {
  const c = (g.userData as Personaje['userData']).cara, { rx, ry, cy } = c;
  const abre = clamp(e.abre ?? 0), ancho = clamp(e.ancho ?? 0, -1, 1), son = clamp(e.sonrisa ?? 0, -1, 1), par = clamp(e.parpado ?? 1);
  for (const o of c.ojos) o.scale.y = ry * 0.13 * Math.max(0.12, par);
  const cj = e.cejas ?? 0, ce = e.ceno ?? 0;
  c.cejas.forEach((m, i) => {
    const s = i === 0 ? 1 : -1;
    m.position.y = cy + ry * (0.2 + 0.07 * cj - 0.03 * ce + (i === 0 ? 0.03 : -0.03) * (e.asimetria ?? 0));
    m.rotation.z = s * (0.25 * ce - 0.12 * cj);
  });
  const w = rx * (0.24 + 0.07 * ancho - 0.03 * abre);
  c.boca.scale.set(rx * (0.17 + 0.06 * ancho), ry * (0.01 + 0.14 * abre), 0.01);
  c.boca.position.y = cy - ry * (0.44 + 0.05 * abre);
  c.labio.forEach((l, i) => {
    l.scale.x = w; l.position.y = cy - ry * (0.44 - 0.02 * son);
    l.rotation.z = (i === 0 ? 1 : -1) * 0.35 * son + (i === 0 ? 0 : Math.PI);
    l.visible = abre < 0.25;
  });
}
export const huesosP = (g: THREE.Object3D) => (g.userData as Personaje['userData']).huesos;
