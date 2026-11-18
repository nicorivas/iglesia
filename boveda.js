
// ---------- de cerca: cómo se cerraba una bóveda ----------
// El segundo tramo de la nave, de la cimbra al descimbrado. Mientras dura, el muro sur se recorta sobre los arranques,
// el tramo de la obra se esconde y lo reemplaza esta copia, armada con el mismo generador pero con el reloj del
// detalle (uTime2). La obra sigue avanzando despacio por detrás: cuando el detalle termina, ese tramo ya está
// cerrado y descimbrado en la obra, y la copia calza con él.
const VX = { xa: DETV.xa, xb: DETV.xb, za: -4.5, zb: 4.5, ys: 13, r: 4.5 };
VX.xc = (VX.xa + VX.xb) / 2; VX.hx = (VX.xb - VX.xa) / 2; VX.hz = (VX.zb - VX.za) / 2;
const VP = (u, v, dy = 0) => new V3(VX.xc + u * VX.hx, VX.ys + VX.r * Math.max(P(u), P(v)) + dy, v * VX.hz);
const Pinv = (y) => Math.sqrt(Math.max(0, 4 - 3 * y * y)) - 1;          // la s donde P(s) = y
const DV_T0 = NAVE_T(DETV.j) - 0.1, DV_T1 = NAVE_T(DETV.j) + 4.6 + 0.4, DV_DUR = 46;
const PLAT_Y = 12.48;
const VSTEPS = [
  { t0: 0, n: 'La cimbra', txt: 'Primero, los carpinteros arman sobre un tablado la cimbra: un molde de madera con la forma exacta de cada nervio. No se apoya directo en el tablado, sino sobre cuñas, para poder bajarla después.' },
  { t0: 7, n: 'Enjarje y dovelas', txt: 'Los nervios arrancan del muro con el enjarje: hiladas horizontales, cada una un poco más salida que la de abajo, que se sostienen solas. Desde ahí siguen las dovelas, labradas con la plantilla del nervio y apoyadas en la cimbra, que suben a la vez desde las cuatro esquinas.' },
  { t0: 17, n: 'La clave', txt: 'Donde se cruzan los nervios falta una pieza: la clave. Baja colgada de una polea sujeta a la armadura del tejado. Hasta que entra, los nervios no se sostienen solos; con ella, los arcos se aprietan entre sí.' },
  { t0: 21.5, n: 'La plementería', txt: 'Entre los nervios se tiende la plementería: piedras delgadas y livianas, hilada por hilada desde los arranques hacia la clave. Los nervios ya puestos sirven de apoyo; para cada hilada basta un molde liviano que se va corriendo.' },
  { t0: 31, n: 'Los riñones', txt: 'Encima, sobre los arranques, se echa cascote con argamasa. Ese relleno de los riñones, que nadie ve desde abajo, carga la bóveda justo donde empuja hacia afuera y la vuelve más estable.' },
  { t0: 35, n: 'Descimbrar', txt: 'Para mirar debajo, la cortamos por la mitad. Semanas después, cuando la cal ha fraguado, se sacan las cuñas a golpes y la cimbra baja unos centímetros. Si nada se mueve, la bóveda ya se sostiene sola. Era un momento delicado: si algo estaba mal, ahí se veía.' },
  { t0: 42, n: 'Tramo a tramo', txt: 'La madera se desarma y se vuelve a montar en el tramo siguiente, que ya tiene su propia cimbra. Así, tramo a tramo, se cierra la nave.' },
];
VSTEPS.forEach((s, i) => { s.t1 = i < VSTEPS.length - 1 ? VSTEPS[i + 1].t0 : DV_DUR; });

// --- la bóveda del detalle: misma geometría y color que la de la obra, otros tiempos ---
const vdetG = new THREE.Group(); vdetG.visible = false; dynamic.add(vdetG);
const VM = (b) => { const m = new THREE.Mesh(b.geometry(), mat); m.customDepthMaterial = depthMat; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; vdetG.add(m); return m; };
const VTIMES = {
  rib: (h, i, k) => i === 0 ? 7.4 + 0.5 * k + 0.12 * h : 9.0 + 1.25 * (i - 1) + 0.12 * h,
  tra: (i, N) => 8.9 + 1.15 * Math.min(i, N - 1 - i),
  web: (cy) => 22 + 8.2 * (cy - VX.ys) / VX.r,
};
const VB = new Builder(), FB2 = new Builder();
const VR = vaultGen(VB, VX.xa, VX.xb, VX.za, VX.zb, VX.ys, VX.r, 0.36, VTIMES, { seed: 100 + DETV.j, cut: 300, mode: 3, hang: true });
haunchFill(FB2, VX.xa, VX.xb, VX.za, VX.zb, VX.ys, VX.r, -1e4, { cut: 300, mode: 3 }, VR);
VM(VB); const vFill = VM(FB2);
// cimbras sobre el tablado: solera, pies derechos y el arco, de los extremos hacia arriba; después se retiran
const CBd = new Builder(), PBd = new Builder();
function cimbraD(B, pts, baseY, w, t0, tOut) {
  const o = (t, c = WOOD) => ({ color: c, kind: 2, jitter: 0.05, t0: t, t1: tOut + rnd() * 0.5, cut: 300, mode: 3 });
  const dn = new V3(0, -0.28, 0), n = pts.length - 1;
  beam(B, pts[0].clone().setY(baseY), pts[n].clone().setY(baseY), w * 0.9, 0.24, o(t0, WOOD2));
  for (let i = 2, k = 0; i < n - 1; i += 2, k++) { const p = pts[i]; if (p.y - 0.3 > baseY + 0.2) beam(B, p.clone().setY(baseY), p.clone().add(dn), w * 0.7, 0.16, o(t0 + 0.3 + 0.1 * k)); }
  for (let i = 0; i < n; i++) beam(B, pts[i].clone().add(dn), pts[i + 1].clone().add(dn), w, 0.2, o(t0 + 0.9 + 0.22 * Math.min(i, n - 1 - i)));
}
const DIAG = [1, -1].map(sg => { const pts = []; for (let i = 0; i <= 12; i++) { const q = -1 + 2 * i / 12; pts.push(VP(q, q * sg, -0.12)); } return pts; });
DIAG.forEach((pts, k) => cimbraD(CBd, pts, VX.ys - 0.25, 0.3, 2.1 + 1.2 * k, 40.0 + 0.3 * k));
const TRA = []; for (let i = 0; i <= 12; i++) { const v = -1 + 2 * i / 12; TRA.push(new V3(VX.xa, VX.ys + VX.r * P(v) - 0.13, v * VX.hz)); }
cimbraD(CBd, TRA, VX.ys - 0.25, 0.3, 4.4, 40.6);
const vCim = VM(CBd);
// el tablado: vigas metidas en los mechinales y tablones encima
for (const [x, t] of [[VX.xa + 0.2, 0.6], [VX.xc, 0.8], [VX.xb - 0.25, 1.0]]) box(PBd, x - 0.14, PLAT_Y - 0.36, -4.4, x + 0.14, PLAT_Y - 0.08, 4.4, { color: WOOD2, kind: 2, t0: t, t1: 41.6, cut: 300, mode: 3 });
for (let k = 0; k < 9; k++) { const z0 = -3.78 + k * 0.84; box(PBd, VX.xa - 0.25, PLAT_Y - 0.08, z0 + 0.02, VX.xb - 0.05, PLAT_Y, z0 + 0.8, { color: 0xcda070, kind: 2, jitter: 0.05, t0: 1.1 + 0.13 * k, t1: 41.2 + 0.08 * k, cut: 300, mode: 3 }); }
VM(PBd);
// cuñas bajo las soleras: un par de cuñas encontradas; al descimbrar, una sale a golpes
const WEDGE_G = cached('wedge', (b) => {
  const sh = new THREE.Shape([V2(-0.25, 0), V2(0.25, 0), V2(-0.25, 0.075)]);
  b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }), Mx(0, 0, -0.11), { color: 0x7a5236, kind: 2, cut: 300 });
  b.add(new THREE.ExtrudeGeometry(new THREE.Shape([V2(0.25, 0.15), V2(-0.25, 0.15), V2(0.25, 0.075)]), { depth: 0.22, bevelEnabled: false }), Mx(0, 0, -0.11), { color: 0x9a6a44, kind: 2, cut: 300 });
});
const WEDGES = [];
DIAG.forEach((pts) => { const A = pts[0], Z = pts[12]; for (const f of [0.12, 0.88]) WEDGES.push({ p: new V3(A.x + (Z.x - A.x) * f, PLAT_Y, A.z + (Z.z - A.z) * f), dir: new V3(Z.x - A.x, 0, Z.z - A.z).normalize() }); });
for (const z of [-3.55, 3.55]) WEDGES.push({ p: new V3(VX.xa, PLAT_Y, z), dir: new V3(0, 0, 1) });
WEDGES.forEach((w, i) => { w.m = meshOf(WEDGE_G); w.m.position.copy(w.p); w.m.rotation.y = Math.atan2(-w.dir.z, w.dir.x); w.t0 = 5.2 + i * 0.18; w.out = 36.6 + (w.p.z < 0 ? 0 : 0.5) + (i % 2) * 0.6; vdetG.add(w.m); });
// la clave baja colgada de una polea en la armadura
const vKey = meshOf(cached('vkey', (b) => b.add(new THREE.CylinderGeometry(0.54, 0.54, 0.47, 8), Mx(0, 0, 0), { color: GOLD, cut: 300 }))); vdetG.add(vKey);
const vRope = segMesh(false, 0.06); vdetG.add(vRope);
// cascote que cae de la espuerta a los riñones
const VRUB = [];
for (let i = 0; i < 8; i++) {
  const m = meshOf(cached(`rub${i % 3}`, () => {})); vdetG.add(m);
  VRUB.push({ m, end: new V3(8.15 + (i % 3) * 0.25, 15.6 + Math.floor(i / 3) * 0.2, -3.25 - (i % 2) * 0.3), t0: 32.2 + (i % 4) * 0.12 + (i > 3 ? 1.4 : 0), r: rnd() * 6 });
}
// la gente: dos carpinteros, cuatro canteros (uno por esquina) y un peón con la espuerta
const CARP = [TU[3], TU[6]].map((c) => { const g = makePerson(c, 1, 'hammer'); vdetG.add(g); return g; });
const MASONS = [[1, 1, 0x8f6fc0], [1, -1, TU[1]], [-1, 1, TU[0]], [-1, -1, TU[4]]].map(([a, b, c]) => {
  const g = makePerson(c, b > 0 ? 1 : 0, 'hammer'), board = meshOf(cached('board', (bb) => box(bb, -0.65, -0.06, -0.24, 0.65, 0, 0.24, { color: 0xcda070, kind: 2 })));
  vdetG.add(g, board); return { g, board, a, b };
});
const vLab = makePerson(TU[5], 4, null); vdetG.add(vLab);
const vBasket = meshOf(basketG); vdetG.add(vBasket);
const popS = (tau, t0, t1) => { const i = clamp((tau - t0) / 0.35), o = clamp((tau - (t1 - 0.3)) / 0.3); return Math.max(0.001, (i <= 0 ? 0 : easeOB(i)) * (1 - o)); };
const hammerPose = (g, a, ph, lean = 0.2) => pose(g, { lean, ar: -(0.5 + 1.1 * Math.abs(Math.sin(a * 4.2 + ph))), al: -0.6 });

function updVault(tau, a) {
  // corte por el eje de la nave mientras se descimbra, para ver la cimbra bajo la bóveda
  const cut = sm(seg(tau, 35, 36)) * (1 - sm(seg(tau, 41.4, 42.4)));
  U.uZCut.value = cut > 0.001 ? 4.7 - 4.7 * cut : 1e5;
  // relleno de los riñones: sube desde los arranques
  const f = sm(seg(tau, 31.8, 34.8));
  vFill.visible = f > 0.002; vFill.scale.set(1, Math.max(0.001, f), 1); vFill.position.y = VX.ys * (1 - f);
  // la cimbra baja unos centímetros cuando salen las cuñas
  vCim.position.y = -0.12 * sm(seg(tau, 38.4, 39.3));
  for (const w of WEDGES) {
    const s = popS(tau, w.t0, w.out + 0.9), k = sm(seg(tau, w.out, w.out + 0.5));
    w.m.visible = s > 0.002; w.m.scale.setScalar(s);
    w.m.position.copy(w.p).addScaledVector(w.dir, -0.55 * k);
  }
  // la clave: baja colgada, la ajustan a golpes y la soga se va
  const kd = sm(seg(tau, 17.4, 19.6)), sway = 0.08 * Math.sin(tau * 2.2) * (1 - kd);
  vKey.visible = tau >= 17.4; vKey.position.set(VX.xc + sway, VX.ys + VX.r + 4.5 * (1 - kd) - 0.012 * [20.0, 20.6, 21.2].reduce((s, t) => s + sm(seg(tau, t, t + 0.1)), 0) / 3, 0);
  const ropeUp = sm(seg(tau, 19.9, 20.9));
  vRope.visible = tau >= 17.4 && tau < 21; if (vRope.visible) segTo(vRope, vKey.position.clone().add(W(0, 0.24 + 4 * ropeUp, 0)), W(VX.xc, 32, 0));
  for (const r of VRUB) {
    const u = seg(tau, r.t0, r.t0 + 0.5); r.m.visible = u > 0 && tau < 35;
    if (!r.m.visible) continue;
    const st = vLab.position.clone().add(W(0.55, 1.4, -0.55));
    r.m.position.lerpVectors(st, r.end, u); r.m.position.y += Math.sin(Math.PI * u) * 0.3 * (1 - u); r.m.rotation.set(r.r + u * 3, r.r, u * 2);
  }
  // carpinteros: arman la cimbra y, al final, sacan las cuñas del lado norte
  const cOn = tau < 20 ? popS(tau, 0.4, 7.0) : popS(tau, 35.4, 41.6);
  const cPos = tau < 20 ? [W(4.55, PLAT_Y, -1.35), W(7.45, PLAT_Y, 1.35)] : [W(4.45, PLAT_Y, -2.7), W(7.55, PLAT_Y, -2.7)];
  const cLook = tau < 20 ? [W(6, 13, -0.4), W(6, 13, 0.4)] : [WEDGES[0].p, WEDGES[3].p];
  CARP.forEach((g, i) => {
    g.visible = cOn > 0.002; g.scale.setScalar(1.25 * cOn); g.position.copy(cPos[i]); g.rotation.y = fc(cPos[i], cLook[i]);
    const busy = tau < 20 ? tau > 1.6 && tau < 6.8 : (tau > 36.4 && tau < 38.4);
    if (busy) hammerPose(g, a, i * 1.7, tau < 20 ? 0.15 : 0.45); else pose(g, { lean: -0.05, ar: -0.15, al: -0.15 });
  });
  // canteros: cada uno sube con su nervio, se junta con los otros en la clave y después tiende la plementería
  const front = clamp((tau - 9.0) / 1.25 + 1, 0, 6), webH = VX.ys + VX.r * clamp((tau - 22) / 8.2);
  MASONS.forEach((m, i) => {
    const s = popS(tau, 7.0 + i * 0.12, 31.2);
    m.g.visible = m.board.visible = s > 0.002; m.g.scale.setScalar(1.25 * s);
    if (!m.g.visible) return;
    let q, y, look;
    if (tau < 17) { q = Math.max(0.12, 1 - (front + 0.4) / 6); const F = VP(m.a * q, m.b * q); y = Math.max(PLAT_Y, F.y - 1.55); look = F; }
    else if (tau < 21.5) { q = 0.3 + 0.0 * seg(tau, 17, 17.5); const F = VP(m.a * q, m.b * q); y = F.y - 1.35; look = W(VX.xc, VX.ys + VX.r, 0); }
    else { const hy = clamp((webH - 0.7 - VX.ys) / VX.r, 0, 1); q = Math.min(0.82, Math.max(0.12, Pinv(hy))); y = VX.ys + VX.r * P(q); look = W(VX.xc, y + 0.5, 0); }
    const F = VP(m.a * q, m.b * q), pos = W(F.x - m.a * (tau < 21.5 ? 0.75 : 0.35), y, F.z - m.b * (tau < 21.5 ? 0.2 : 0.35));
    m.g.position.copy(pos); m.g.rotation.y = fc(pos, look);
    m.board.position.copy(pos); m.board.rotation.y = m.g.rotation.y; m.board.visible = m.g.visible && y > PLAT_Y + 0.05 && tau < 21.5;
    const busy = tau < 17 ? (tau > 9.2 && front < 6) : tau < 21.5 ? (tau > 19.8 && tau < 21.3) : (tau > 22.3 && tau < 30.6);
    if (busy) hammerPose(m.g, a, i * 1.3, 0.3); else pose(m.g, { lean: 0.05, ar: tau > 17.5 && tau < 19.8 ? -2.3 : -0.2, al: tau > 17.5 && tau < 19.8 ? -2.3 : -0.2 });
  });
  // el peón echa el cascote sobre los riñones del lado noreste
  const lp = W(7.55, VX.ys + VX.r * P(0.49), -2.2), ls = popS(tau, 31.0, 35.2);
  vLab.visible = ls > 0.002; vLab.scale.setScalar(1.25 * ls); vLab.position.copy(lp); vLab.rotation.y = fc(lp, W(9, 0, -4.5));
  const tip = sm(seg(tau, 32.0, 32.4)) * (1 - sm(seg(tau, 32.9, 33.3))) + sm(seg(tau, 33.4, 33.8)) * (1 - sm(seg(tau, 34.3, 34.7)));
  pose(vLab, { lean: 0.25 * tip, ar: -1.0 - 0.4 * tip, al: -1.0 - 0.4 * tip });
  vBasket.visible = vLab.visible; vLab.updateMatrixWorld(true);
  vBasket.position.copy(vLab.userData.body.localToWorld(W(0, 0.62 + 0.25 * tip, 0.48))); vBasket.rotation.set(0, vLab.rotation.y, 0); vBasket.rotateX(1.7 * tip); vBasket.scale.setScalar(ls);
}

const VLABELS = [
  ['Tablado sobre vigas metidas en los muros', () => W(4.1, PLAT_Y, 2.2), 0.8, 3.6],
  ['Cimbra: el molde de cada nervio', () => W(VX.xc + 0.6, 16.6, 0.6), 3.4, 7],
  ['Cuñas', () => WEDGES[0].p.clone().add(W(0, 0.2, 0)), 5.4, 7.2],
  ['Enjarje: hiladas horizontales que salen del muro', () => W(VX.xb - 0.25, 13.7, 4.05), 7.7, 11],
  ['Dovela', () => VP(0.5, 0.5, 0.15), 11.8, 16.2],
  ['Arco fajón', () => W(VX.xa, VX.ys + VX.r * P(0.55), 0.55 * VX.hz), 12.5, 16.5],
  ['Polea colgada de la armadura', () => W(VX.xc, 22.5, 0), 17.4, 19.6],
  ['Clave', () => vKey.position.clone().add(W(0, 0.35, 0)), 18.2, 21.5],
  ['Plementería: piedra delgada y liviana', () => VP(-0.35, -0.55, 0.05), 23.5, 31],
  ['Riñones: cascote y argamasa', () => W(8.3, VX.ys + 0.73 * VX.r, -3.3), 32.4, 35.4],
  ['Se sacan las cuñas a golpes', () => WEDGES[0].p.clone().add(W(0, 0.2, 0)), 36.4, 38.4],
  ['La cimbra baja y la bóveda queda sola', () => W(VX.xc, 16.4, -1.2), 38.6, 40.8],
  ['La cimbra del tramo siguiente', () => W(0, 16.6, 0), 42.6, DV_DUR],
];
// la cámara mira más desde arriba que en la obra, para ver la bóveda por encima del muro sur
const VDIR = new V3(1, 1.6, 1.1).normalize();
function vaultFrame(tau) {
  const low = sm(seg(tau, 34.6, 35.6)) * (1 - sm(seg(tau, 41.6, 42.6))), out = sm(seg(tau, 42.4, 45));
  const c = W(VX.xc, 15.2 - 0.9 * low, 0.2).lerp(W(3.0, 15.4, 0), out);
  return { c, dir: VDIR, w: (17 - 2 * low) * (1 + 0.45 * out), h: (12.5 - 1.5 * low) * (1 + 0.45 * out) };
}
function nearVault(w) {
  const pts = w.path ? w.path : [w.g.position];
  return pts.some(p => p.x > VX.xa - 1 && p.x < VX.xb + 1 && p.y > 10 && Math.abs(p.z) < 5);
}
const DV = { key: 'boveda', stage: 5, title: 'De cerca: cómo se cerraba una bóveda', tDet: DV_T0, tEnd: DV_T1, dur: DV_DUR, steps: VSTEPS, labels: VLABELS,
  group: vdetG, update: updVault, frame: vaultFrame, near: nearVault, hide: true, notch: true, seen: false };
