import * as THREE from 'three';
import { Detalle, Rotulo } from './detalle';
import { guion } from './guion';
import { basketGeo } from './utileria';
import { aparece, espera, martilla, recibe } from '../gente/acciones';
import { makePerson, mano, pose, torsoDe } from '../gente/persona';
import { Builder, beam, box, cached, meshOf, segMesh, segTo } from '../motor/geometria';
import { Cut, Kind, Mode, U, depthMat, mat } from '../motor/material';
import { dynamic } from '../motor/render';
import { V3, W, clamp, fc, seg, sm } from '../motor/util';
import { CUMBRE_Y, MURO_Y, NUDILLO_Z, TIR_Y, TiemposArmadura, armaduraTramo, enFaldon, parBajo, tablaY } from '../obra/armadura';
import { TRAMO_DET, tiemposTramo } from '../obra/tejado';
import { TU, WOOD, WOOD2 } from '../obra/paleta';
import { RJ, TIPY } from '../vida/grua';
import { PASOS_TEJADO } from '../textos';

export function construirTejadoDetalle(): Detalle {

// ---------- de cerca: cómo se armaba el tejado ----------
// El tercer tramo de la nave, desde los tacos de la coronación hasta la cumbrera. Mientras dura, el tramo de la obra
// se esconde (uHide = 2) y lo reemplaza esta copia, armada con el mismo generador y la misma semilla pero con el
// reloj del detalle; la obra sigue avanzando despacio por detrás. Al volver, el tramo ya está tejado en la obra.
const { xa: XA, xb: XB, j: J } = TRAMO_DET, DUR = 50;
const OB = tiemposTramo(J);
const D_T0 = OB.taco(XB, 1) - 0.1, D_T1 = OB.cumbrera() + 0.2;
// las fases, una por paso de la ficha (los textos, en PASOS_TEJADO)
const G = guion({ solera: 0, tirantes: 5.5, subir: 10.5, pares: 17, nudillos: 26.5, tablas: 31, tejas: 35.5, tramo: 45.5 }, DUR), { T } = G;
const desde = (x: number) => (XB - x) / (XB - XA);          // 0 en el extremo de la cabecera, 1 en el de los pies

// --- la copia del tramo: mismas piezas y colores que la obra, con las horas del detalle ---
const TD: TiemposArmadura = {
  taco: (x, s) => T('solera', 0.5) + 1.3 * desde(x) + (s < 0 ? 0.3 : 0),
  solera: (s) => T('solera', 2.6) + (s < 0 ? 0.5 : 0),
  tirante: (x) => T('tirantes', 0.3) + 0.6 * (XB + 0.3 - x),
  estribo: (s) => T('tirantes', 3.2) + (s < 0 ? 0.4 : 0),
  hilera: () => T('pares', 0.2),
  par: (x, s) => T('pares', 0.6) + 7.2 * desde(x) + (s < 0 ? 0.3 : 0),
  nudillo: (x) => T('nudillos', 0.3) + 3.4 * desde(x),
  tabla: (f, s) => T('tablas', 0.3) + 3.6 * f + (s < 0 ? 0.25 : 0),
  teja: (f, s, col, cobija) => T('tejas', 0.6) + 8.0 * f + (cobija ? 0.28 : 0) + 0.012 * (((col % 14) + 14) % 14) + (s < 0 ? 0.15 : 0),
  alero: () => T('tejas', 0.3),
  cumbrera: () => T('tejas', 9.4),
};
const tdG = new THREE.Group(); tdG.visible = false; dynamic.add(tdG);
{
  const B = new Builder();
  armaduraTramo(B, XA, XB, TD, { cut: Cut.Eje, mode: Mode.DetalleCrece, seed: 500 + J, tejas: 'piezas' });   // se puede cortar por el eje
  const m = new THREE.Mesh(B.geometry(), mat); m.customDepthMaterial = depthMat; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
  tdG.add(m);
}

// --- la polea: una cabria sobre el par de tirantes del medio; la madera sube por entre los dos ---
const CAB = { x: 0, y: 20.4 }, TOP = TIR_Y + 0.13;
const cabria = meshOf(cached('cabria', (b) => {
  const o = { color: WOOD2, kind: Kind.Madera };
  for (const x of [0.3, -0.3]) for (const z of [0.7, -0.7]) beam(b, W(x, TOP, z), W(0, CAB.y, 0), 0.09, 0.09, o);
  beam(b, W(-0.3, CAB.y - 0.05, 0), W(0.3, CAB.y - 0.05, 0), 0.08, 0.08, o);
  b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, CAB.y - 0.2, 0), { color: 0x6c7076 });
}));
tdG.add(cabria);
// --- el cabrestante: arriba, en un tablado tendido entre dos pares de tirantes, al poniente de la cabria; dos hombres lo hacen girar empujando
// las barras, y la soga va del tambor a una polea de reenvío al pie de la cabria y de ahí sube a la polea ---
const CAP = W(-1.75, TOP + 0.05, 2.4), GUIA = W(-0.3, TOP + 0.22, 0.3), BARRA_Y = 1.2, R_HOMBRE = 0.92;
const tablado = meshOf(cached('tablado-cabrestante', (b) => {
  for (let k = 0; k < 9; k++) { const z = CAP.z - 1.1 + 0.245 * k; box(b, -3.45, TOP, z, -0.15, TOP + 0.05, z + 0.235, { color: k % 3 ? WOOD : WOOD2, kind: Kind.Madera }); }
  const o = { color: WOOD2, kind: Kind.Madera };                                   // el marco que sujeta el pie del tambor
  box(b, CAP.x - 0.45, TOP + 0.05, CAP.z - 0.45, CAP.x + 0.45, TOP + 0.2, CAP.z - 0.33, o);
  box(b, CAP.x - 0.45, TOP + 0.05, CAP.z + 0.33, CAP.x + 0.45, TOP + 0.2, CAP.z + 0.45, o);
  box(b, CAP.x - 0.45, TOP + 0.05, CAP.z - 0.33, CAP.x - 0.33, TOP + 0.2, CAP.z + 0.33, o);
  box(b, CAP.x + 0.33, TOP + 0.05, CAP.z - 0.33, CAP.x + 0.45, TOP + 0.2, CAP.z + 0.33, o);
  b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(GUIA.x, GUIA.y, GUIA.z), { color: 0x6c7076 });
  box(b, GUIA.x - 0.06, TOP, GUIA.z - 0.14, GUIA.x + 0.06, GUIA.y - 0.06, GUIA.z + 0.14, o);
}));
tdG.add(tablado);
const cabrestante = meshOf(cached('cabrestante', (b) => {                           // lo que gira: tambor, soga enrollada y barras
  const o = { color: WOOD2, kind: Kind.Madera };
  b.add(new THREE.CylinderGeometry(0.22, 0.24, 1.25, 12), new THREE.Matrix4().setPosition(0, 0.62, 0), o);
  b.add(new THREE.CylinderGeometry(0.255, 0.255, 0.34, 12), new THREE.Matrix4().setPosition(0, 0.42, 0), { color: 0xb89a66 });
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 12), new THREE.Matrix4().setPosition(0, 1.28, 0), o);
  box(b, -1.08, BARRA_Y - 0.05, -0.05, 1.08, BARRA_Y + 0.05, 0.05, { color: WOOD, kind: Kind.Madera });
  box(b, -0.05, BARRA_Y + 0.06, -1.08, 0.05, BARRA_Y + 0.16, 1.08, { color: WOOD, kind: Kind.Madera });
}));
cabrestante.position.copy(CAP); tdG.add(cabrestante);
const sogaA = segMesh(false, 0.04), sogaB = segMesh(false, 0.04), sogaC = segMesh(false, 0.04); tdG.add(sogaA, sogaB, sogaC);
// los pares que ya subieron, todos iguales, y el que va subiendo
const PAR_G = cached('par-suelto', (b) => box(b, -4, -0.1, -0.055, 4, 0.1, 0.055, { color: WOOD, kind: Kind.Madera }));
const PILA = Array.from({ length: 6 }, (_, i) => {
  const m = meshOf(PAR_G); m.position.set(1.4, TOP + 0.1 + 0.2 * Math.floor(i / 2), -0.85 - 0.16 * (i % 2)); tdG.add(m);
  return { m, t0: T('subir', 0.2 + 0.12 * i), usa: T('pares', 0.8 + 1.1 * i) };
});
const izado = meshOf(PAR_G); tdG.add(izado);
const Q_DERECHO = new THREE.Quaternion().setFromAxisAngle(W(0, 0, 1), Math.PI / 2);   // colgado de una punta
const Q_LARGO = new THREE.Quaternion().setFromAxisAngle(W(0, 1, 0), Math.PI / 2);     // tendido a lo largo de los tirantes
const Q_PILA = new THREE.Quaternion();                                                // atravesado, como los de la pila
// mientras empujan el cabrestante, el martillo va al cinto
const herramienta = (g: THREE.Object3D, v: boolean) => { const h = mano(g).children[0]; if (h) h.visible = v; };
const ENCIMA = W(1.4, TOP + 0.1 + 0.6, -0.93);             // donde queda, arriba de la pila

// --- la gente: cuatro carpinteros (también tejan: el contrato los obliga a dejarlo «tejado con su barro») y un peón ---
const CARP = [TU[3], TU[6], TU[0], TU[2]].map((c) => { const g = makePerson(c, 1, 'hammer'); tdG.add(g); return g; });
const peon = makePerson(TU[5], 4, null); tdG.add(peon);
const cesto = meshOf(basketGeo()); tdG.add(cesto);
const TEJAS_G = cached('tejas-cesto', (b) => { for (let i = 0; i < 4; i++) box(b, -0.16 + 0.08 * i, 0.12, -0.14, -0.1 + 0.08 * i, 0.2, 0.14, { color: 0xd26b47 }); });
const tejasCesto = meshOf(TEJAS_G); cesto.add(tejasCesto);
const S_TOP = MURO_Y;                                          // de pie sobre la coronación, por dentro de la solera
const frente = (tau: number, t0: number, dur: number) => clamp((tau - t0) / dur);

function pon(g: THREE.Object3D, s: number, p: THREE.Vector3, mira: THREE.Vector3) {
  g.visible = s > 0.002; g.scale.setScalar(1.25 * s); g.position.copy(p); g.rotation.y = fc(p, mira);
}
function updTejado(tau: number, a: number) {
  // para ver los nudillos, la copia se corta por el eje de la nave: se ve por dentro el faldón norte
  const corte = sm(seg(tau, T('nudillos', -0.3), T('nudillos', 0.7))) * (1 - sm(seg(tau, T('tablas', -0.4), T('tablas', 0.4))));
  U.uZCut.value = corte > 0.001 ? 0.6 + 6 * (1 - corte) : 1e5;
  // la cabria y la soga: desde que suben los pares hasta que empiezan las tablas
  const cs = aparece(tau, T('subir'), T('tablas'));
  cabria.visible = cs > 0.002; cabria.scale.set(1, cs, 1); cabria.position.y = TOP * (1 - cs);
  tablado.visible = cabria.visible; tablado.scale.set(1, cs, 1); tablado.position.y = TOP * (1 - cs);
  cabrestante.visible = cabria.visible; cabrestante.scale.set(1, cs, 1); cabrestante.position.y = CAP.y * cs + TOP * (1 - cs);
  // el par que sube entre los tirantes, gira sobre la pila y baja a su lugar
  // el par que sube colgado de una punta, derecho, por entre los dos tirantes; arriba lo tumban a lo largo de los
  // tirantes, lo giran sobre la pila y lo bajan a su lugar
  const iz = seg(tau, T('subir', 0.6), T('subir', 4.4)), u = sm(iz), tumba = sm(seg(tau, T('subir', 4.4), T('subir', 5.0)));
  const gira = sm(seg(tau, T('subir', 5.0), T('subir', 5.6))), baja = sm(seg(tau, T('subir', 5.6), T('subir', 6.1)));
  const alto = W(0, CAB.y - 1.3, 0), pos = W(0, 3.3, 0).lerp(W(0, CAB.y - 1.1 - 4, 0), u).lerp(alto, tumba).lerp(ENCIMA, baja);
  // el cabrestante da vuelta y cuarto mientras sube el par (arranca y para de a poco)
  const giro = 2.5 * Math.PI * u;
  cabrestante.rotation.y = giro;
  izado.visible = tau >= T('subir', 0.6) && tau < PILA[5].usa + 1.1;
  izado.position.copy(pos);
  izado.quaternion.copy(Q_DERECHO).slerp(Q_LARGO, tumba).slerp(Q_PILA, gira);
  const colgado = tau >= T('subir', 0.6) && tau < T('subir', 5.6);
  const amarre = colgado ? izado.localToWorld(W(4 * (1 - tumba), 0.1, 0)) : null;     // la soga va a la punta y, al tumbarlo, al medio
  sogaA.visible = sogaB.visible = sogaC.visible = cabria.visible;
  if (cabria.visible) {
    const polea = W(0, (CAB.y - 0.2) * cs + TOP * (1 - cs), 0), guia = GUIA.clone().setY(GUIA.y * cs + TOP * (1 - cs));
    const tambor = cabrestante.position.clone().add(W(0, 0.42 * cs, 0)), haciaGuia = guia.clone().sub(tambor).setY(0).normalize();
    segTo(sogaA, tambor.addScaledVector(haciaGuia, 0.26), guia.clone().add(W(0, 0.1, 0)));         // del tambor a la de reenvío
    segTo(sogaC, guia.clone().add(W(0, 0.1, 0)), polea.clone().add(W(0, 0, 0.16)));                 // de ahí sube a la polea
    if (colgado) segTo(sogaB, amarre, polea.clone().add(W(0, 0, -0.16)));                          // y baja al par
    else segTo(sogaB, W(0, polea.y - 1.2, -0.16), polea.clone().add(W(0, 0, -0.16)));
  }
  for (const p of PILA) { const s = aparece(tau, p.t0, p.usa); p.m.visible = s > 0.002; p.m.scale.set(1, s, s); }

  // --- los carpinteros, fase por fase ---
  const [c0, c1, c2, c3] = CARP;
  for (const g of CARP) herramienta(g, true);
  const ff = frente(tau, T('pares', 0.6), 7.2), xf = XB - 6 * ff;             // por dónde van los pares
  const fn = frente(tau, T('nudillos', 0.3), 3.4), xn = XB - 6 * fn;          // y los nudillos
  const ft = frente(tau, T('tablas', 0.3), 3.6), fj = frente(tau, T('tejas', 0.6), 8.0);
  const sMuro = aparece(tau, T('solera', 0.2), T('pares', 9.4));
  const sArriba = aparece(tau, T('subir', 0.3), T('nudillos', 4.4));
  const sFaldon = aparece(tau, T('tablas', 0.1), T('tramo', 0.6));
  if (tau < T('tirantes')) {                                          // clavan tacos y soleras
    const P = [W(1.6, S_TOP, 4.2), W(-1.4, S_TOP, 4.2), W(1.1, S_TOP, -4.2), W(-1.9, S_TOP, -4.2)];
    CARP.forEach((g, i) => { pon(g, sMuro, P[i], P[i].clone().setZ(Math.sign(P[i].z) * 4.85)); martilla(g, a, i * 1.7, 0.55); });
  } else if (tau < T('subir')) {                                      // empujan los tirantes de un muro al otro y clavan los estribos
    const k = tau < T('tirantes', 2.2) ? 0 : 1, xt = [XB, 0][k];
    const P = [W(xt + 0.55, S_TOP, 4.2), W(xt - 0.55, S_TOP, 4.2), W(xt + 0.55, S_TOP, -4.2), W(xt - 0.55, S_TOP, -4.2)];
    CARP.forEach((g, i) => {
      pon(g, sMuro, P[i], W(xt, S_TOP + 0.5, 0));
      if (tau > T('tirantes', 3.4)) martilla(g, a, i * 1.3, 0.5);
      else if (i < 2) pose(g, { lean: 0.35, ar: -1.4, al: -1.4 });   // empujan
      else recibe(g, 0.1, -1.6);                                      // reciben del otro lado
    });
  } else if (tau < T('pares')) {                                      // dos empujan el cabrestante; dos, sobre los tirantes, reciben el par
    const P = [W(0.3, TOP, -1.35), W(-0.3, TOP, -1.35)];
    [c0, c1].forEach((g, i) => { pon(g, sArriba, P[i], W(0, CAB.y - 1.3, 0)); if (tau > T('subir', 3.6) && tau < T('subir', 5.7)) recibe(g, -0.05, -2.2); else espera(g); });
    // cada uno detrás de su barra, de cara a donde camina; el paso sale del camino recorrido, para que no patinen
    [c2, c3].forEach((g, i) => {
      herramienta(g, false);
      const ang = giro + i * Math.PI - 0.38, p = W(CAP.x + R_HOMBRE * Math.cos(ang), CAP.y, CAP.z - R_HOMBRE * Math.sin(ang));
      pon(g, sArriba, p, p.clone().add(W(-Math.sin(ang), 0, -Math.cos(ang))));
      pose(g, { lean: 0.3, ar: -1.3, al: -1.3, er: -0.35, el: -0.35, walk: giro * R_HOMBRE * 4.2 + i * 1.6, stride: 0.4 * clamp(iz * (1 - iz) * 12) });
    });
  } else if (tau < T('nudillos')) {                                   // clavan cada par al estribo y a la hilera
    pon(c0, sMuro, W(xf - 0.5, TIR_Y + 0.13, 4.5), W(xf, TIR_Y, 4.85)); martilla(c0, a, 0, 0.5);
    pon(c2, sMuro, W(xf - 0.5, TIR_Y + 0.13, -4.5), W(xf, TIR_Y, -4.85)); martilla(c2, a, 1.7, 0.5);
    pon(c1, sArriba, W(xf + 0.45, tablaY(0.9), 0.9), W(xf, tablaY(0) - 0.1, 0)); martilla(c1, a, 0.9, 0.25);
    pon(c3, sArriba, W(xf + 0.45, tablaY(0.9), -0.9), W(xf, tablaY(0) - 0.1, 0)); martilla(c3, a, 2.4, 0.25);
  } else if (tau < T('tablas')) {                                     // de pie en el nudillo anterior, clavan el siguiente
    pon(c1, sArriba, W(xn + 0.35, parBajo(NUDILLO_Z) + 0.01, 0.35), W(xn, parBajo(NUDILLO_Z), 0.35)); martilla(c1, a, 0.4, 0.4);
    pon(c3, sArriba, W(xn + 0.35, parBajo(NUDILLO_Z) + 0.01, -0.45), W(xn, parBajo(NUDILLO_Z), -0.45)); martilla(c3, a, 2.0, 0.4);
    for (const g of [c0, c2]) g.visible = false;
  } else {                                                            // tablas y después tejas, sobre cada faldón
    const f = tau < T('tejas') ? Math.max(0.03, ft - 0.08) : Math.min(0.93, fj + 0.1), mira = tau < T('tejas') ? 0.25 : -0.25;
    const X = [1.3, -1.2, 1.5, -1.0], Sg = [1, 1, -1, -1];
    CARP.forEach((g, i) => {
      const p = enFaldon(Sg[i], f, X[i]), m = enFaldon(Sg[i], clamp(f + mira, 0, 1), X[i]);
      pon(g, sFaldon, p, m);
      if (tau < T('tejas')) martilla(g, a, i * 1.4, 0.55);
      else pose(g, { lean: 0.65, ar: -1.0 - 0.25 * Math.abs(Math.sin(a * 2.6 + i)), al: -0.9, er: -0.4, el: -0.4 });   // asienta la teja
    });
  }
  // el peón trae la teja en el cesto, por el faldón sur
  const sp = aparece(tau, T('tejas', 0.2), T('tramo', 0.6));
  const pp = enFaldon(1, Math.min(0.9, fj + 0.16), 0.1), pm = enFaldon(1, fj, 0.1);
  pon(peon, sp, pp, pm); pose(peon, { lean: 0.35, ar: -1.0, al: -1.0 });
  cesto.visible = peon.visible; peon.updateMatrixWorld(true);
  cesto.position.copy(torsoDe(peon).localToWorld(W(0, 0.08, 0.46))); cesto.rotation.set(0, peon.rotation.y, 0); cesto.scale.setScalar(sp);
}

// --- rótulos ---
const RT: Rotulo[] = [
  ['Tacos de madera, enrasados con la piedra', () => W(2.16, MURO_Y + 0.05, 4.85), T('solera', 0.8), T('solera', 2.8)],
  ['Solera, clavada a los tacos', () => W(-1.0, MURO_Y + 0.12, 4.85), T('solera', 3.0), T('tirantes')],
  ['Tirantes de a dos: atan un muro con el otro', () => W(0, TIR_Y + 0.15, 2.2), T('tirantes', 2.2), T('tirantes', 4.4)],
  ['Estribo', () => W(-1.8, TIR_Y + 0.15, 4.85), T('tirantes', 3.6), T('subir')],
  ['Cabrestante: lo hacen girar y enrolla la soga', () => W(CAP.x, CAP.y + 1.4, CAP.z), T('subir', 0.5), T('subir', 2.9)],
  ['Polea: la madera sube desde abajo', () => W(0, CAB.y - 0.2, 0), T('subir', 3.0), T('subir', 5.4)],
  ['Todos los pares, cortados iguales', () => W(2.8, TOP + 0.6, -0.9), T('subir', 5.5), T('pares', 0.8)],
  ['Hilera', () => W(2.3, tablaY(0) - 0.15, 0), T('pares', 1.0), T('pares', 3.6)],
  ['Par: clavado al estribo y a la hilera', () => W(2.5, parBajo(2.4) + 0.15, 2.4), T('pares', 3.8), T('pares', 8.4)],
  ['Para mirar adentro, la cortamos por la mitad', () => W(-2.4, tablaY(0.6) + 0.2, 0.6), T('nudillos', 0.6), T('nudillos', 2.4)],
  ['Nudillo: traba cada pareja', () => W(1.6, parBajo(NUDILLO_Z) - 0.1, -0.6), T('nudillos', 2.0), T('nudillos', 4.3)],
  ['Tablas clavadas en horizontal', () => enFaldon(1, 0.35, -1.9, 0), T('tablas', 1.2), T('tablas', 4.3)],
  ['Cama de barro', () => enFaldon(1, 0.06, -2.2, 0.02), T('tejas', 0.9), T('tejas', 2.9)],
  ['Canal: boca arriba, lleva el agua', () => enFaldon(1, 0.12, -0.88, 0.08), T('tejas', 2.6), T('tejas', 5.4)],
  ['Cobija: boca abajo, tapa la junta', () => enFaldon(1, 0.2, 0.66, 0.2), T('tejas', 4.0), T('tejas', 6.8)],
  ['Cumbrera', () => W(-1.5, CUMBRE_Y + 0.35, 0), T('tejas', 9.4), T('tramo', 1.6)],
];

// --- encuadres: la coronación, la armadura entera, el faldón sur y, al final, el tejado de la nave ---
const DIR = new V3(1, 1.6, 1.1).normalize();
const FR = [
  { c: W(0.2, MURO_Y + 0.4, 0.8), w: 14, h: 10 },
  { c: W(-0.6, 19.4, 1.0), w: 13.5, h: 10.5 },
  { c: W(0, 20.6, 0.2), w: 14, h: 11 },
  { c: W(0, 20.4, 2.4), w: 12, h: 9.5 },
];
function marco(tau: number) {
  const k1 = sm(seg(tau, T('subir', -0.4), T('subir', 0.8))), k2 = sm(seg(tau, T('pares', 0.2), T('pares', 1.6))), k3 = sm(seg(tau, T('tablas', 0.6), T('tablas', 2.4)));
  const out = sm(seg(tau, T('tramo', 0.6), T('tramo', 3.6)));
  let f = FR[0];
  for (const [k, F] of [[k1, FR[1]], [k2, FR[2]], [k3, FR[3]]] as [number, typeof FR[0]][]) f = { c: f.c.clone().lerp(F.c, k), w: f.w + (F.w - f.w) * k, h: f.h + (F.h - f.h) * k };
  return { c: f.c.clone().lerp(W(-3, 20.4, 0.5), out), dir: DIR, w: f.w * (1 + 0.7 * out), h: f.h * (1 + 0.7 * out) };
}
// la grúa de la obra se aparta: la pluma mira al sur, lejos del tejado
const GRUA = { phi: 0, hook: W(0, TIPY - 1.4, RJ), alpha: 0.35, block: null, yaw: 0, sling: true };
function cerca(w: { g: THREE.Object3D; path?: THREE.Vector3[] }) {
  const pts = w.path ? w.path : [w.g.position];
  return pts.some((p) => p.x > XA - 0.8 && p.x < XB + 0.8 && p.y > 15);
}
return { key: 'tejado', stage: 4, title: 'De cerca: cómo se armaba el tejado', tDet: D_T0, tEnd: D_T1, dur: DUR, steps: G.pasos(PASOS_TEJADO), labels: RT,
  group: tdG, update: updTejado, frame: marco, near: cerca, crane: () => GRUA, hide: 2, seen: false,
  src: ['nuere2010', 'prieto1932', 'contreras2024', 'garciaNistal', 'graciani1998', 'vannucci2020', 'caro2006'] };
}
