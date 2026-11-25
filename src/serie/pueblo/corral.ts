// El corral de una casa: el solar de detrás, entre tapias, con lo que pide el oficio de quien vive ahí (Nico, 24-nov:
// «mejora el detalle del pueblo»). Antes, el medio de cada manzana era un solo patio de tierra con algún árbol, un pozo o
// un cobertizo; ahora cada casa tiene el suyo, y lo de adentro sale de unas recetas:
//
// - labrador (la casa de la puerta carretera): la tejavana con el carro o los aperos (el arado, el trillo), el
//   estercolero, el gallinero y, si cabe, un almiar;
// - hortelano: el huerto con su reguera y el pozo de cigüeñal, y un árbol;
// - vino: las cubas bajo la tejavana, las tinajas, los haces de sarmientos y la parra;
// - casa: la parra sobre la puerta de atrás, el pozo de polea, la ropa tendida, el horno o la leña;
// - pobre: unas gallinas, la leña y el estercolero.
//
// Lo de cada solar se acomoda donde quepa: primero contra la casa, después contra el fondo y los costados, y lo suelto
// en el medio. El corral con gallinas y huerto está en la-aldea.md §1; lo demás, ⟨de trabajo⟩.
import { Pieza, beam } from '../../motor/geometria';
import { Kind } from '../../motor/material';
import { V3 } from '../../motor/util';
import { S } from '../../obra/escena';
import { arbolEntero, armarModelo, modeloDe, plan } from '../arboles';
import { MODELOS } from '../modelos';
import { Marco } from './marco';
import { almiar, arado, carro, cobertizo, cubas, estercolero, gallinero, haces, horno, huerto, lena, parra, pozo, tendedero, tinaja, trillo, colmenas } from './enseres';
import { mata } from './calle';

type Azar = () => number;
export type Labor = 'labrador' | 'hortelano' | 'vino' | 'casa' | 'pobre';
export const LABORES: Labor[] = ['labrador', 'hortelano', 'vino', 'casa', 'pobre'];

// Un solar: su marco con el origen en el medio de la pared de atrás de la casa y v hacia adentro del corral; de ancho
// (a lo largo de esa pared) por fondo
export interface Solar { m: Marco; ancho: number; fondo: number; t0: number; t1?: number; suelo?: boolean }   // suelo: ponerle el de tierra pisada (si no lo tiene ya debajo)

type Pared = 'casa' | 'fondo' | 'izq' | 'der' | 'suelto';
export function corral(s: Solar, labor: Labor, R: Azar) {
  const { m, ancho: A, fondo: F } = s, o: Pieza = { t0: s.t0 + 0.5, t1: s.t1 };
  if (A < 2.4 || F < 1.6) return;
  if (s.suelo) m.caja(-A / 2, A / 2, 0.004, 0.012, 0, F, { t0: s.t0, t1: s.t1, color: 0xc4ad82 });
  const ocupado: [number, number, number, number][] = [];
  const cabe = (u0: number, u1: number, v0: number, v1: number) => u0 >= -A / 2 + 0.25 && u1 <= A / 2 - 0.25 && v0 >= 0.1 && v1 <= F - 0.25 &&
    ocupado.every(([a, b, c, d]) => u1 < a || u0 > b || v1 < c || v0 > d);
  // busca dónde poner algo de w de ancho y dep de hondo contra una pared (o suelto) y devuelve su marco
  const sitio = (pared: Pared, w: number, dep: number): Marco | null => {
    const prueba: [number, number, number][] = [];       // (u, v, giro) del origen de lo que se pone
    const paso = 0.5, desde = R();
    if (pared === 'casa' || pared === 'fondo') for (let t = 0; t < 1; t += paso / A) prueba.push([-A / 2 + w / 2 + 0.25 + ((desde + t) % 1) * Math.max(0, A - w - 0.5), pared === 'casa' ? 0.1 : F - 0.25, pared === 'casa' ? 0 : Math.PI]);
    else if (pared === 'izq' || pared === 'der') for (let t = 0; t < 1; t += paso / F) prueba.push([pared === 'izq' ? -A / 2 + 0.25 : A / 2 - 0.25, w / 2 + 0.1 + ((desde + t) % 1) * Math.max(0, F - w - 0.35), pared === 'izq' ? Math.PI / 2 : -Math.PI / 2]);
    else for (let k = 0; k < 12; k++) prueba.push([(R() - 0.5) * (A - w - 0.5), dep / 2 + 0.1 + R() * Math.max(0, F - dep - 0.35), R() < 0.5 ? 0 : Math.PI / 2]);
    for (const [u, v, g] of prueba) {
      let r: [number, number, number, number];
      if (pared === 'suelto') r = g === 0 ? [u - w / 2, u + w / 2, v - dep / 2, v + dep / 2] : [u - dep / 2, u + dep / 2, v - w / 2, v + w / 2];
      else if (g === 0) r = [u - w / 2, u + w / 2, v, v + dep];
      else if (g === Math.PI) r = [u - w / 2, u + w / 2, v - dep, v];
      else if (g > 0) r = [u, u + dep, v - w / 2, v + w / 2];
      else r = [u - dep, u, v - w / 2, v + w / 2];
      if (cabe(...r)) { ocupado.push(r); return m.hijo(u, v, g); }
    }
    return null;
  };
  // lo que va, en orden de importancia: si no cabe, no va
  const pon = (pared: Pared, w: number, dep: number, hacer: (k: Marco) => void) => { const k = sitio(pared, w, dep); if (k) hacer(k); return !!k; };
  const arbol = () => pon('suelto', 2.4, 2.4, (k) => {
    // de Blender (arboles.ts, modeloDe), al alto que toque; si la especie no tuviera modelo, el del motor
    const p = k.P(0, 0, 0), sp = R() < 0.55 ? 'almendro' : 'olivo', alto = 4.2 + R() * 1.8, semilla = Math.round(p.x * 7 + p.z * 13), nombre = modeloDe(sp, semilla);
    if (nombre) armarModelo(S, nombre, sp, p.x, p.z, 'verano', o, (semilla % 628) / 100, 0, 'todo', alto / MODELOS[nombre].alto);
    else arbolEntero(S, plan(sp, alto, semilla), p.x, p.z, 'verano', o);
  });
  switch (labor) {
    case 'labrador': {
      const tejavana = Math.min(A - 0.6, 5.5);
      if (tejavana >= 3 && F >= 5.5) pon('fondo', tejavana, 2.6, (k) => {
        cobertizo(k, o, tejavana, 2.4);
        if (R() < 0.6) carro(k.hijo(-0.3, 1.3, 0), o); else { arado(k.hijo(-tejavana / 2 + 0.4, 0.1), o); trillo(k.hijo(tejavana / 2 - 0.8, 0.05), o, R); }
      });
      else pon('casa', 3.3, 1.0, (k) => arado(k.hijo(-0.27, 0), o));
      pon(R() < 0.5 ? 'izq' : 'der', 1.9, 1.6, (k) => gallinero(k, o, R));
      pon('suelto', 1.6, 1.3, (k) => estercolero(k, o, R));
      if (A > 6 && F > 9) pon('suelto', 2.8, 2.8, (k) => almiar(k, o, 2.2 + R() * 0.6));
      break;
    }
    case 'hortelano': {
      const hw = Math.min(A - 0.7, 6), hl = Math.min(F * 0.55, 7);
      if (hw >= 2 && hl >= 2) pon('fondo', hw, hl, (k) => huerto(k.hijo(0, 0, 0), o, hw, hl, R));
      if (F > 4.5) pon('suelto', 4.0, 1.8, (k) => pozo(k.hijo(-1.3, 0), o, 'cigüeñal'));
      if (R() < 0.6) arbol();
      if (R() < 0.3) pon('izq', 2.0, 0.6, (k) => colmenas(k.hijo(0, 0.3), o, 3));
      break;
    }
    case 'vino': {
      const tejavana = Math.min(A - 0.6, 4.5);
      if (tejavana >= 2.6 && F >= 4.5) pon('fondo', tejavana, 2.4, (k) => { cobertizo(k, o, tejavana, 2.2); cubas(k.hijo(0, 1.1), o, Math.max(1, Math.floor((tejavana - 0.4) / 1.05))); });
      if (A >= 3.4 && F >= 3.5) pon('casa', Math.min(A - 0.6, 4), 2.4, (k) => parra(k, o, Math.min(A - 0.6, 4), 2.3, R));
      pon('izq', 1.2, 1.0, (k) => haces(k, o, 5, R));
      pon('der', 0.8, 0.8, (k) => { tinaja(k.hijo(0, 0.4), o); });
      break;
    }
    case 'casa': {
      if (A >= 3.4 && F >= 3.5) pon('casa', Math.min(A - 0.6, 4), 2.4, (k) => parra(k, o, Math.min(A - 0.6, 4), 2.3, R));
      if (F > 4) pon('suelto', 2.0, 2.0, (k) => pozo(k, o, 'polea'));
      if (R() < 0.6) pon(R() < 0.5 ? 'izq' : 'der', 2.4, 2.4, (k) => horno(k.hijo(0, 1.15), o));
      else pon('izq', 1.4, 0.9, (k) => lena(k.hijo(0, 0.45), o, R));
      if (F > 5) pon('suelto', 3.6, 0.6, (k) => tendedero(k, o, 3.2, R));
      if (R() < 0.3) arbol();
      break;
    }
    case 'pobre':
      pon(R() < 0.5 ? 'izq' : 'der', 1.9, 1.6, (k) => gallinero(k, o, R));
      pon('casa', 1.4, 0.9, (k) => lena(k.hijo(0, 0.45), o, R));
      pon('suelto', 1.6, 1.3, (k) => estercolero(k, o, R));
      break;
  }
  // y la hierba que crece contra las tapias, donde no se pisa
  for (let k = 0; k < 2 + Math.floor(R() * 3); k++) {
    const lado = Math.floor(R() * 3), u = lado === 0 ? -A / 2 + 0.3 : lado === 1 ? A / 2 - 0.3 : (R() - 0.5) * (A - 0.6), v = lado === 2 ? F - 0.3 : 0.4 + R() * (F - 0.8);
    if (!cabe(u - 0.2, u + 0.2, v - 0.2, v + 0.2)) continue;
    const p = m.P(u, 0, v); mata(p.x, p.z, R, o);
  }
}

// ---------- las tapias ----------
// Las paredes de los corrales, de adobe sobre un zócalo, con su albardilla de teja. Se juntan antes por línea, para que dos
// solares vecinos no levanten dos tapias en el mismo lugar (se pisarían): `tramo` las anota, `levantar` las hace.
export class Tapias {
  private lineas = new Map<string, { eje: 'x' | 'z'; k: number; tramos: [number, number][] }>();
  constructor(private o: Pieza = {}, private alto = 1.9) {}
  // un tramo de tapia de (x0, z0) a (x1, z1): solo paralelos a los ejes
  tramo(x0: number, z0: number, x1: number, z1: number) {
    const eje = Math.abs(x1 - x0) < 1e-3 ? 'z' : 'x', k = eje === 'z' ? x0 : z0, a = eje === 'z' ? Math.min(z0, z1) : Math.min(x0, x1), b = eje === 'z' ? Math.max(z0, z1) : Math.max(x0, x1);
    if (b - a < 0.3) return;
    const clave = eje + (Math.round(k * 100) / 100);
    const l = this.lineas.get(clave) ?? { eje, k, tramos: [] }; l.tramos.push([a, b]); this.lineas.set(clave, l);
  }
  levantar() {
    for (const { eje, k, tramos } of this.lineas.values()) {
      tramos.sort((p, q) => p[0] - q[0]);
      const unidos: [number, number][] = [];
      for (const t of tramos) { const u = unidos[unidos.length - 1]; if (u && t[0] <= u[1] + 0.05) u[1] = Math.max(u[1], t[1]); else unidos.push([...t]); }
      for (const [a, b] of unidos) {
        // (20 cm más a cada punta: en las esquinas se traban, y contra una casa se meten en su muro)
        const p = eje === 'z' ? new V3(k, 0, a - 0.2) : new V3(a - 0.2, 0, k), q = eje === 'z' ? new V3(k, 0, b + 0.2) : new V3(b + 0.2, 0, k), h = this.alto;
        beam(S, p.clone().setY(0.25), q.clone().setY(0.25), 0.46, 0.5, { ...this.o, color: 0xc9bc9e, kind: Kind.Silleria });
        beam(S, p.clone().setY(0.5 + (h - 0.5) / 2 - 0.005), q.clone().setY(0.5 + (h - 0.5) / 2 - 0.005), 0.4, h - 0.5, { ...this.o, color: 0xd8c29a, jitter: 0.04 });
        beam(S, p.clone().setY(h + 0.05), q.clone().setY(h + 0.05), 0.56, 0.11, { ...this.o, color: 0xc4603e });
      }
    }
    this.lineas.clear();
  }
}
