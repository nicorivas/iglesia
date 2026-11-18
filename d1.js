
// ---------- gente, grúa y carreta (piezas que se mueven) ----------
const SKIN = 0xe1b894;
const TU = [0x6d8ed0, 0xc25f4c, 0x84a957, 0xd9a948, 0x8f6fc0, 0xc8864c, 0x55a3a0];
const easeOB = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const ease = (x) => x * x * (3 - 2 * x);
function dyn(b) { const m = new THREE.Mesh(b.geometry(), mat); m.customDepthMaterial = depthMat; m.castShadow = true; m.receiveShadow = true; return m; }
const geoCache = new Map();
function cached(key, fn) { if (!geoCache.has(key)) { const b = new Builder(); fn(b); geoCache.set(key, b.geometry()); } return geoCache.get(key); }
function meshOf(g) { const m = new THREE.Mesh(g, mat); m.customDepthMaterial = depthMat; m.castShadow = true; return m; }

function makePerson(c, hat = 0, tool = null) {
  const apron = tool === 'hammer' || tool === 'spade';
  const body = meshOf(cached(`p${c}|${hat}|${apron}`, (b) => {
    b.add(new THREE.CylinderGeometry(0.24, 0.38, 1.05, 6), Mx(0, 0.525, 0), { color: c });
    b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 6), Mx(0, 0.68, 0), { color: 0x5e4a3a });
    b.add(new THREE.IcosahedronGeometry(0.22, 0), Mx(0, 1.32, 0), { color: SKIN });
    if (hat === 1) b.add(new THREE.CylinderGeometry(0.17, 0.23, 0.17, 6), Mx(0, 1.52, 0), { color: 0x4f3d30 });
    if (hat === 2) b.add(new THREE.ConeGeometry(0.2, 0.52, 6), Mx(0, 1.72, 0), { color: GOLD });
    if (hat === 3) b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 8), Mx(0, 1.48, 0), { color: 0xdcc48c });
    if (hat === 4) b.add(new THREE.ConeGeometry(0.27, 0.42, 6), Mx(0, 1.44, -0.05), { color: c });
    if (hat === 5) b.add(BOXN, Mx(0, 1.4, -0.03, 0.48, 0.3, 0.46), { color: 0xf6f1e6 });
    if (apron) b.add(BOXN, Mx(0, 0.5, 0.25, 0.42, 0.62, 0.06), { color: 0xeee5d2 });
  }));
  const armG = (t) => cached(`a${c}|${t}`, (b) => {
    b.add(BOXN, Mx(0, -0.27, 0, 0.11, 0.54, 0.11), { color: c });
    b.add(new THREE.IcosahedronGeometry(0.075, 0), Mx(0, -0.58, 0), { color: SKIN });
    if (t === 'hammer') { b.add(BOXN, Mx(0, -0.6, 0.17, 0.05, 0.05, 0.36), { color: 0x7a5a3e }); b.add(BOXN, Mx(0, -0.6, 0.36, 0.13, 0.11, 0.16), { color: 0x6c7076 }); }
    if (t === 'spade') { b.add(BOXN, Mx(0, -0.6, 0.32, 0.05, 0.05, 0.75), { color: 0x7a5a3e }); b.add(BOXN, Mx(0, -0.6, 0.74, 0.22, 0.03, 0.26), { color: 0x7d8188 }); }
    if (t === 'plan') b.add(BOXN, Mx(-0.2, -0.6, 0.12, 0.52, 0.03, 0.38), { color: 0xf3ecdb });
  });
  const arm = meshOf(armG(tool)), arm2 = meshOf(armG(null));
  arm.position.set(0.29, 1.08, 0); arm2.position.set(-0.29, 1.08, 0);
  const load = meshOf(cached('load', (b) => b.add(BOXN, Mx(0, 0, 0, 0.7, 0.4, 0.45), { color: STONE, kind: 1 })));
  load.position.set(0, 1.62, 0); load.visible = false;
  body.add(arm, arm2, load);
  const g = new THREE.Group(); g.add(body);
  g.userData = { body, arm, arm2, load };
  if (tool === 'barrow') {                     // carretilla con su carga de piedra
    const bw = meshOf(cached('barrow', (b) => {
      box(b, -0.32, 0.32, 0.45, 0.32, 0.62, 1.2, { color: WOOD, kind: 2 });
      for (const x of [-0.26, 0.26]) beam(b, new V3(x, 0.45, 1.3), new V3(x, 0.68, 0.1), 0.07, 0.07, { color: WOOD2, kind: 2 });
      b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, 0.22, 1.32), { color: WOOD2, kind: 2 });
      for (const x of [-0.22, 0.22]) beam(b, new V3(x, 0, 0.62), new V3(x, 0.34, 0.62), 0.06, 0.06, { color: WOOD2, kind: 2 });
    }));
    const bl = meshOf(cached('bload', (b) => { box(b, -0.25, 0.62, 0.55, 0.05, 0.86, 0.9, { color: STONE, kind: 1 }); box(b, 0.02, 0.62, 0.75, 0.27, 0.82, 1.1, { color: STONE_B, kind: 1 }); }));
    bw.add(bl); g.add(bw); g.userData.barrow = bw; g.userData.bload = bl;
  }
  return g;
}

const dynamic = new THREE.Group(); scene.add(dynamic);
const workers = [];
function worker(d) {
  const g = makePerson(d.c ?? TU[workers.length % TU.length], d.hat || 0, d.tool || null);
  if (d.p) g.position.set(...d.p);
  g.rotation.y = d.ry || 0;
  const w = { ...d, g, ph: d.ph ?? rnd() * 6 };
  if (d.path) { w.path = d.path.map(p => new V3(...p)); w.len = 0; for (let i = 1; i < w.path.length; i++) w.len += w.path[i].distanceTo(w.path[i - 1]); }
  (d.parent || dynamic).add(g); workers.push(w); return w;
}
function updWorker(w, t, a) {
  const g = w.g, sOut = clamp((t - (w.t1 - 0.3)) / 0.3);
  const sIn = w.t0 < U.uSettle.value && t >= w.t0 ? 1 : clamp((t - w.t0) / 0.35);
  if (det) { const k = det.d.key; w.near = w.near || {}; if (w.near[k] === undefined) w.near[k] = det.d.near(w); if (w.near[k]) { g.visible = false; return; } }
  const s = (sIn <= 0 ? 0 : easeOB(sIn)) * (1 - sOut);
  g.visible = s > 0.001; if (!g.visible) return;
  g.scale.setScalar(1.25 * s);
  const { body, arm, arm2, load } = g.userData, ph = w.ph;
  body.rotation.set(0, 0, 0); body.position.y = 0; arm.rotation.set(0, 0, 0); arm2.rotation.set(0, 0, 0); load.visible = false;
  if (w.act === 'hammer') { arm.rotation.x = -(0.5 + 1.1 * Math.abs(Math.sin(a * 4.2 + ph))); arm2.rotation.x = -0.6; }
  else if (w.act === 'dig') { const k = Math.sin(a * 2.6 + ph); body.rotation.x = 0.3 + 0.22 * k; arm.rotation.x = -(0.9 + 0.5 * k); arm2.rotation.x = arm.rotation.x; }
  else if (w.act === 'plan') { arm.rotation.x = -1.15; arm2.rotation.x = -1.15; body.rotation.z = Math.sin(a + ph) * 0.03; }
  else if (w.act === 'bless') { arm.rotation.x = -2.4 + Math.sin(a * 1.5) * 0.25; arm2.rotation.x = -0.4; }
  else if (w.act === 'tread') { body.position.y = Math.abs(Math.sin(a * 5)) * 0.05; arm.rotation.x = Math.sin(a * 5) * 0.4 - 0.6; arm2.rotation.x = -Math.sin(a * 5) * 0.4 - 0.6; body.rotation.x = 0.15; }
  else if (w.act === 'walk') {
    let dd = (a * w.speed + ph * 3) % (2 * w.len); const fwd = dd < w.len; if (!fwd) dd = 2 * w.len - dd;
    let i = 1; while (i < w.path.length - 1 && dd > w.path[i].distanceTo(w.path[i - 1])) { dd -= w.path[i].distanceTo(w.path[i - 1]); i++; }
    const A = w.path[i - 1], B = w.path[i], seg = A.distanceTo(B);
    g.position.copy(A).lerp(B, clamp(dd / seg));
    const dir = new V3().subVectors(B, A).multiplyScalar(fwd ? 1 : -1);
    g.rotation.y = Math.atan2(dir.x, dir.z);
    body.position.y = Math.abs(Math.sin(a * 7 + ph)) * 0.06;
    const carrying = w.carry && fwd;
    load.visible = carrying && !g.userData.barrow;
    if (g.userData.barrow) { g.userData.bload.visible = fwd; arm.rotation.x = -0.75; arm2.rotation.x = -0.75; body.rotation.x = 0.12; }
    else if (carrying) { arm.rotation.x = -2.9; arm2.rotation.x = -2.9; } else { arm.rotation.x = Math.sin(a * 7 + ph) * 0.5; arm2.rotation.x = -Math.sin(a * 7 + ph) * 0.5; }
  } else { body.rotation.z = Math.sin(a * 1.1 + ph) * 0.03; arm.rotation.x = -0.12 + Math.sin(a * 0.9 + ph) * 0.08; }
}

// --- grúa de rueda ---
// La pluma gira sobre el mástil; su punta pasa sobre el sillar del detalle. La soga baja de la punta, corre por
// la pluma y el mástil y se enrolla en el eje de la rueda, donde caminan dos hombres.
const CZ = 13.6;
const SLOT = DET.blk ? new V3((DET.blk.x0 + DET.blk.x1) / 2, DET.blk.ya, (DET.blk.z0 + DET.blk.z1) / 2) : new V3(2.4, 10.8, 4.95);
const RJ = Math.hypot(SLOT.x, SLOT.z - CZ), PHI1 = Math.atan2(SLOT.x, SLOT.z - CZ), TIPY = 20.85, PICK_Y = 0.12;
const BLK = { w: DET.blk ? DET.blk.x1 - DET.blk.x0 : 1.2, h: DET.blk ? DET.blk.yb - DET.blk.ya : 0.6, d: DET.blk ? DET.blk.z1 - DET.blk.z0 : 0.5 };
const crane = new THREE.Group(); crane.position.set(0, 0, CZ); dynamic.add(crane);
{
  const b = new Builder(), o = { color: WOOD, kind: 2, jitter: 0.05 };
  for (const x of [-1.05, 1.05]) {
    beam(b, new V3(x, 0.15, -0.8), new V3(x, 0.15, 6.4), 0.3, 0.3, o);
    beam(b, new V3(x, 0.15, 1.4), new V3(x, 3.3, 3.2), 0.24, 0.24, o);
    beam(b, new V3(x, 0.15, 5.0), new V3(x, 3.3, 3.2), 0.24, 0.24, o);
    beam(b, new V3(x, 0.15, 2.4), new V3(0, 6.5, 0), 0.2, 0.2, o);
  }
  for (const z of [-0.6, 6.2]) beam(b, new V3(-1.2, 0.3, z), new V3(1.2, 0.3, z), 0.26, 0.26, o);
  beam(b, new V3(0, 0, 0), new V3(0, 21.6, 0), 0.5, 0.5, { ...o, color: WOOD2 });
  beam(b, new V3(0, 0.2, -2.6), new V3(0, 6.5, 0), 0.22, 0.22, o);
  beam(b, new V3(0, 21.0, 0.28), new V3(0, 3.62, 3.2), 0.05, 0.05, { color: ROPE });       // soga del mástil al eje
  box(b, -0.3, 20.85, 0.2, 0.3, 21.25, 0.45, { color: 0x6c7076 });                           // roldana del mástil
  for (const x of [-0.4, 0.4]) box(b, x - 0.08, 0, RJ - 0.38, x + 0.08, PICK_Y, RJ + 0.38, { color: WOOD2, kind: 2 });   // calces para la piedra
  crane.add(dyn(b));
}
const wheel = (() => {
  const b = new Builder(), o = { color: 0xb88a5c, kind: 2, jitter: 0.04 }, R = 2.9, N = 16;
  const rim = (x, i) => new V3(x, R * Math.cos(i / N * Math.PI * 2), R * Math.sin(i / N * Math.PI * 2));
  for (let i = 0; i < N; i++) {
    for (const x of [-0.8, 0.8]) beam(b, rim(x, i), rim(x, i + 1), 0.18, 0.22, o);
    beam(b, rim(-0.8, i), rim(0.8, i), 0.14, 0.14, { ...o, color: WOOD2 });
  }
  for (let i = 0; i < 4; i++) for (const x of [-0.8, 0.8]) beam(b, rim(x, i * 2), rim(x, i * 2 + 8), 0.14, 0.14, o);
  beam(b, new V3(-1.3, 0, 0), new V3(1.3, 0, 0), 0.22, 0.22, { ...o, color: WOOD2 });
  b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2), { color: ROPE });   // tambor con la soga enrollada
  for (const x of [-0.3, 0, 0.3]) b.add(new THREE.CylinderGeometry(0.335, 0.335, 0.04, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(x, 0, 0), { color: 0xcdb98a });
  const m = dyn(b); m.position.set(0, 3.3, 3.2); crane.add(m); return m;
})();
const jib = new THREE.Group(); jib.position.set(0, 21.3, 0); crane.add(jib);
{
  const b = new Builder(), o = { color: WOOD, kind: 2, jitter: 0.05 };
  beam(b, new V3(0, 0, -1.6), new V3(0, 0, RJ + 0.45), 0.36, 0.42, o);
  beam(b, new V3(0, -3.2, 0), new V3(0, 0, 4.6), 0.22, 0.22, o);
  beam(b, new V3(0, 0.1, -1.6), new V3(0, 1.0, 0), 0.18, 0.18, o);
  box(b, -0.45, -0.1, -1.9, 0.45, 0.5, -1.2, { color: STONE, kind: 1 });
  box(b, -0.2, -0.5, RJ - 0.2, 0.2, -0.1, RJ + 0.2, { color: 0x6c7076 });
  beam(b, new V3(0, -0.27, 0.3), new V3(0, -0.27, RJ), 0.05, 0.05, { color: ROPE });     // la soga corre bajo la pluma
  jib.add(dyn(b));
}
// trozo de soga o hilo entre dos puntos
const SEGG = cached('seg', (b) => b.add(BOXN, Mx(0, 0.5, 0, 1, 1, 1), { color: ROPE }));
const SEGI = cached('segi', (b) => b.add(BOXN, Mx(0, 0.5, 0, 1, 1, 1), { color: 0x4a4650 }));
const _up = new V3(0, 1, 0), _sd = new V3();
function segMesh(dark, w = 0.06) { const m = meshOf(dark ? SEGI : SEGG); m.userData.w = w; return m; }
function segTo(m, A, B) {
  _sd.subVectors(B, A); const L = _sd.length();
  m.visible = L > 1e-3; if (!m.visible) return;
  m.position.copy(A); m.quaternion.setFromUnitVectors(_up, _sd.divideScalar(L)); m.scale.set(m.userData.w, L, m.userData.w);
}
// el sillar: labrado, con la marca de su cantero en la cara y los agujeros de la tenaza a los costados
const SILLAR_G = cached('sillar', (b) => {
  b.add(BOXN, Mx(0, BLK.h / 2, 0, BLK.w, BLK.h, BLK.d), { kind: 9, _c: DET.blk ? DET.blk.color : new THREE.Color(STONE) });
  const mk = { color: 0x8a7458 }, zf = BLK.d / 2 + 0.003;
  box(b, 0.22, 0.18, zf - 0.006, 0.25, 0.42, zf, mk);                                   // marca: una flecha con travesaño
  beam(b, new V3(0.235, 0.42, zf - 0.003), new V3(0.15, 0.32, zf - 0.003), 0.006, 0.03, mk);
  beam(b, new V3(0.235, 0.42, zf - 0.003), new V3(0.32, 0.32, zf - 0.003), 0.006, 0.03, mk);
  box(b, 0.17, 0.24, zf - 0.006, 0.3, 0.27, zf, mk);
  for (const s of [-1, 1]) box(b, s * BLK.w / 2 - 0.004, 0.31, -0.06, s * BLK.w / 2 + 0.004, 0.41, 0.06, { color: 0x5e5246 });
});
// la tenaza: dos brazos de hierro cruzados; cuando la soga tira, las puntas aprietan los agujeros
const TONG_HP = 0.95;
const tongArm = (s) => cached(`tong${s}`, (b) => {
  const io = { color: IRON }, cx = s * (BLK.w / 2 + 0.06), cy = 0.36 - TONG_HP, u = new V3(-cx, -cy, 0).normalize();
  beam(b, new V3(cx, cy, s * 0.035), new V3(u.x * 0.55, u.y * 0.55, s * 0.035), 0.06, 0.07, io);
  beam(b, new V3(cx, cy, s * 0.035), new V3(cx - s * 0.11, cy, s * 0.035), 0.06, 0.06, io);
  beam(b, new V3(u.x * 0.55, u.y * 0.55, s * 0.035), new V3(0, 0.62, 0), 0.035, 0.035, io);
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8), new THREE.Matrix4().makeRotationX(Math.PI / 2), io);
});
const tongs = new THREE.Group(); crane.add(tongs);
const tongA = meshOf(tongArm(1)), tongB = meshOf(tongArm(-1)); tongs.add(tongA, tongB);
{ const r = meshOf(cached('ring', (b) => b.add(new THREE.TorusGeometry(0.1, 0.03, 5, 10), Mx(0, 0.72, 0), { color: IRON }))); tongs.add(r); }
const rope = segMesh(false, 0.07); crane.add(rope);
const cLoad = meshOf(SILLAR_G); crane.add(cLoad);
// dos hombres caminan dentro de la rueda
const treaders = [-0.38, 0.38].map((x, i) => { const g = makePerson(TU[2 + i * 3], i ? 0 : 3); g.position.set(x, 0.43, 3.2); g.rotation.y = Math.PI; g.scale.setScalar(1.25); crane.add(g); return g; });
function craneTarget(t) {
  if (t > 56) return 18.6;
  if (t > 46) return 15.4;
  return clamp(18 * ((t - 22) / 21 - 0.4 * ew(0)) / 0.6, 1, 18.3);
}
const tipAt = (phi) => new V3(RJ * Math.sin(phi), TIPY, RJ * Math.cos(phi));
// El ciclo de la obra: engancha en el suelo, sube, gira, baja al muro, suelta, vuelve y baja por la siguiente.
let craneA0 = 0;
function craneMain(t, a) {
  const c = (((a - craneA0) % 12) + 12) % 12 / 12, yTop = 19.4, yT = craneTarget(t);
  let phi = 0, y = PICK_Y, held = true, alpha = 0;
  if (c < 0.12) { y = PICK_Y; alpha = clamp(0.35 - c / 0.06 * 0.35, 0, 0.35); }
  else if (c < 0.4) y = PICK_Y + (yTop - PICK_Y) * ease((c - 0.12) / 0.28);
  else if (c < 0.55) { y = yTop; phi = PHI1 * ease((c - 0.4) / 0.15); }
  else if (c < 0.7) { phi = PHI1; y = yTop + (yT - yTop) * ease((c - 0.55) / 0.15); }
  else if (c < 0.78) { phi = PHI1; y = yT; alpha = clamp((c - 0.74) / 0.04) * 0.35; }
  else if (c < 0.84) { phi = PHI1; held = false; alpha = 0.35; y = yT + (yTop - yT) * ease((c - 0.78) / 0.06); }
  else if (c < 0.92) { held = false; alpha = 0.35; y = yTop; phi = PHI1 * (1 - ease((c - 0.84) / 0.08)); }
  else { held = false; alpha = 0.35; y = yTop + (PICK_Y + 0.1 - yTop) * ease((c - 0.92) / 0.08); }
  const tip = tipAt(phi), hook = new V3(tip.x, y + TONG_HP, tip.z);
  const block = held ? new V3(tip.x, y, tip.z) : (c >= 0.84 ? new V3(0, PICK_Y, RJ) : null);
  return { phi, hook, alpha, block, yaw: held ? 0 : 0 };
}
let ropeL = null, treadPh = 0, treadV = 0;
function poseCrane(st, dt) {
  jib.rotation.y = st.phi;
  tongs.position.copy(st.hook); tongs.rotation.set(st.tilt || 0, st.yaw || 0, 0);
  tongA.rotation.z = st.alpha; tongB.rotation.z = -st.alpha;
  tongs.visible = st.hook.y < TIPY - 0.3;
  const tip = tipAt(st.phi), ring = new V3(0, 0.72, 0).applyEuler(tongs.rotation).add(st.hook);
  segTo(rope, tip, ring);
  cLoad.visible = !!st.block; if (st.block) { cLoad.position.copy(st.block); cLoad.rotation.set(st.tilt || 0, st.yaw || 0, 0); }
  // la rueda gira lo que la soga se acorta o se alarga; los hombres caminan a ese paso
  const L = tip.distanceTo(ring);
  if (ropeL === null || Math.abs(L - ropeL) > 3) ropeL = L;
  const dL = L - ropeL; ropeL = L;
  wheel.rotation.x = L / 1.1;
  treadPh += dL * 2.6; treadV += (Math.min(1, Math.abs(dL) / Math.max(dt, 1e-3) / 1.2) - treadV) * Math.min(1, dt * 6);
  treaders.forEach((g, i) => {
    const { body, arm, arm2 } = g.userData, p = treadPh + i * 1.7, k = treadV;
    body.position.y = Math.abs(Math.sin(p * 2)) * 0.06 * k; body.rotation.x = 0.06 + 0.12 * k;
    arm.rotation.x = -0.5 + Math.sin(p * 2) * 0.45 * k; arm2.rotation.x = -0.5 - Math.sin(p * 2) * 0.45 * k;
  });
}
function updCrane(t, a, dt) {
  const sIn = clamp((t - 23.5) / 0.6), sOut = clamp((t - 69.2) / 0.4);
  const s = (sIn <= 0 ? 0 : easeOB(sIn)) * (1 - sOut);
  crane.visible = s > 0.001; if (!crane.visible) return;
  crane.scale.setScalar(s);
  poseCrane(det && det.d.crane ? det.d.crane(det.tau) : craneMain(t, a), dt);
}

// --- carreta de bueyes ---
function makeCart() {
  const g = new THREE.Group();
  const b = new Builder();
  box(b, -0.75, 0.75, -1.1, 0.75, 1.0, 1.1, { color: WOOD, kind: 2 });
  for (const x of [-0.75, 0.68]) box(b, x, 1.0, -1.1, x + 0.07, 1.35, 1.1, { color: WOOD2, kind: 2 });
  box(b, -0.5, 1.0, -0.8, 0.15, 1.5, -0.1, { color: STONE, kind: 1 }); box(b, -0.05, 1.0, 0.05, 0.55, 1.45, 0.8, { color: STONE_B, kind: 1 });
  beam(b, new V3(0, 0.85, 1.1), new V3(0, 0.95, 2.6), 0.12, 0.12, { color: WOOD2, kind: 2 });
  box(b, -0.42, 0.75, 2.4, 0.42, 1.55, 4.2, { color: 0xe8ddc8 });           // buey
  box(b, -0.25, 1.15, 4.2, 0.25, 1.6, 4.75, { color: 0xe8ddc8 });
  box(b, -0.36, 1.55, 4.3, 0.36, 1.65, 4.4, { color: 0xd9cfb8 });
  for (const [x, z] of [[-0.3, 2.6], [0.3, 2.6], [-0.3, 4.0], [0.3, 4.0]]) box(b, x - 0.1, 0, z - 0.1, x + 0.1, 0.8, z + 0.1, { color: 0xcfc3ab });
  box(b, -0.5, 1.55, 2.5, 0.5, 1.65, 2.62, { color: WOOD2, kind: 2 });
  g.add(dyn(b));
  const wg = cached('wheel', (b2) => { b2.add(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2), { color: WOOD2, kind: 2 }); b2.add(BOXN, Mx(0, 0, 0, 0.2, 1.1, 0.12), { color: WOOD, kind: 2 }); });
  const wl = meshOf(wg), wr = meshOf(wg); wl.position.set(-0.9, 0.62, 0); wr.position.set(0.9, 0.62, 0); g.add(wl, wr);
  g.userData.wheels = [wl, wr];
  dynamic.add(g); return g;
}
const carts = [0, 0.5].map(ph => ({ g: makeCart(), ph }));
function updCarts(t, a) {
  for (const c of carts) {
    const on = t > 11 && t < 45;
    const u = (a / 18 + c.ph) % 1, s = on ? Math.min(1, u / 0.04, (1 - u) / 0.04) : 0;
    c.g.visible = s > 0.001; if (!c.g.visible) continue;
    c.g.scale.setScalar(s);
    c.g.position.set(37 - 54 * u, -0.18, 27.5); c.g.rotation.y = -Math.PI / 2;
    for (const w of c.g.userData.wheels) w.rotation.x = 54 * u / 0.62;
  }
}

// --- humo de chimeneas y fuegos: bolitas que suben, crecen y se deshacen ---
const puffG = cached('puff', (b) => b.add(new THREE.IcosahedronGeometry(0.34, 0), Mx(0, 0, 0), { color: 0xf3f1ee }));
const puffs = [];
for (const [x, y, z, t0, t1, s] of SMOKE) for (let i = 0; i < 4; i++) {
  const m = meshOf(puffG); m.castShadow = false; dynamic.add(m);
  puffs.push({ m, p: new V3(x, y, z), t0, t1, ph: i / 4 + rnd() * 0.1, s, rot: rnd() * 3 });
}
function updSmoke(t, a) {
  for (const q of puffs) {
    const on = t >= q.t0 && t < q.t1; q.m.visible = on; if (!on) continue;
    const u = (a * 0.22 + q.ph) % 1, k = Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.55 + u * 0.9) * q.s;
    q.m.visible = k > 0.02;
    q.m.position.set(q.p.x + u * 1.1 * q.s, q.p.y + u * 3.2 * q.s, q.p.z - u * 0.6 * q.s);
    q.m.scale.setScalar(Math.max(0.001, k)); q.m.rotation.set(u * 2 + q.rot, q.rot, 0);
  }
}

// --- gallinas que picotean entre las casas ---
const henG = cached('hen', (b) => {
  box(b, -0.17, 0.2, -0.22, 0.17, 0.48, 0.2, { color: 0xfbf7ee });
  box(b, -0.1, 0.36, -0.34, 0.1, 0.6, -0.18, { color: 0xf0ebe0 });
  box(b, -0.09, 0.46, 0.14, 0.09, 0.66, 0.32, { color: 0xfbf7ee });
  box(b, -0.03, 0.66, 0.16, 0.03, 0.74, 0.3, { color: 0xd23a2c });
  box(b, -0.04, 0.53, 0.32, 0.04, 0.58, 0.42, { color: 0xf0a230 });
  for (const x of [-0.07, 0.07]) box(b, x - 0.02, 0, -0.02, x + 0.02, 0.2, 0.02, { color: 0xf0a230 });
});
const hens = [[-31.4, -15.6], [-30.2, -16.1], [-32.6, -15.3], [-29.4, -15.2], [-37.2, 10.2], [-36.1, 9.6], [27.8, -16.6]].map(([x, z], i) => {
  const m = meshOf(henG); m.position.set(x, 0, z); m.rotation.y = rnd() * 6; dynamic.add(m);
  return { m, x, z, ph: rnd() * 10, ry: m.rotation.y };
});
function updHens(t, a) {
  for (const h of hens) {
    const c = (a * 0.7 + h.ph) % 4;
    h.m.rotation.x = c < 0.9 ? Math.max(0, Math.sin(c * Math.PI * 4)) * 0.6 : 0;
    const turn = Math.floor((a * 0.7 + h.ph) / 4);
    h.m.rotation.y = h.ry + Math.sin(turn * 1.7 + h.ph) * 1.4;
    const wob = Math.sin(turn * 2.3 + h.ph) * 0.5;
    h.m.position.set(h.x + wob, 0, h.z + Math.cos(turn * 1.9 + h.ph) * 0.5);
  }
}
