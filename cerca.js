
// ---------- de cerca: cómo se asentaba un sillar ----------
// La obra se detiene y la cámara sigue una piedra desde el suelo hasta lo alto del muro sur de la nave.
// Todo lo de esta escena es función del tiempo del detalle (tau): se puede pausar, avanzar y retroceder.
const T_SLOT = DET.blk ? DET.blk.T : 32.6, T_DET = T_SLOT - 0.03, DUR = 48;
const PY = Math.floor(SLOT.y / 2) * 2 + 0.06;                       // tablado del andamio, bajo la hilada
const HANG = SLOT.y + 1.8;                                          // la piedra espera colgada sobre su sitio
const CORE_Z0 = DET.blk ? Math.min(DET.blk.zc, DET.blk.z0) : 4.25, CORE_Z1 = DET.blk ? Math.max(DET.blk.zc, DET.blk.z0) : 4.7;
const W = (x, y, z) => new V3(x, y, z);
const seg = (x, a, b) => clamp((x - a) / (b - a));
const sm = (x) => x * x * (3 - 2 * x);
const DSTEPS = [
  { t0: 0, n: 'La tenaza', txt: 'El sillar llega labrado de la logia, con la marca de su cantero en la cara. Un peón le calza la tenaza: dos brazos de hierro cruzados cuyas puntas entran en agujeros hechos a los costados de la piedra. Cuando la soga tira, la tenaza se cierra, y cuanto más pesa la piedra, más aprieta.' },
  { t0: 6.5, n: 'La rueda', txt: 'Dos hombres caminan dentro de la rueda. Su peso la hace girar y el eje enrolla la soga. La rueda multiplica la fuerza, pero es lenta: subir una piedra hasta lo alto del muro tomaba varios minutos. Aquí va mucho más rápido.' },
  { t0: 14.5, n: 'La pluma gira', txt: 'Se gira la pluma para llevar la piedra sobre el muro. Una piedra de cientos de kilos colgada de una soga se mece y puede botar a un hombre del andamio, así que el asentador atrapa la cuerda de guía que cuelga de ella y la frena.' },
  { t0: 19.5, n: 'La cama de argamasa', txt: 'Mientras la piedra espera colgada, el asentador, el cantero que coloca las piezas, tiende con la paleta una cama de argamasa: cal, arena y agua. Un peón le sube más mezcla al hombro por la escalera.' },
  { t0: 25, n: 'Bajar despacio', txt: 'La piedra baja muy despacio y el asentador la guía con las manos. Si golpea la arista del sillar vecino, lo descantilla y hay que labrar otro.' },
  { t0: 30, n: 'Asentar', txt: 'Se abre la tenaza y la soga sube. Con la palanca corre la piedra hasta cerrar la junta, y con el mazo la asienta hasta que la argamasa rebalsa un poco por el borde.' },
  { t0: 35, n: 'Nivel y plomada', txt: 'El nivel es un triángulo de madera con una plomada que cuelga del vértice: si el hilo cae sobre la marca del centro, la hilada está horizontal. La plomada junto a la cara dice si el muro sube derecho.' },
  { t0: 39.5, n: 'El relleno', txt: 'Los sillares labrados forman solo las dos caras del muro. El hueco del medio se rellena con piedra sin labrar y argamasa, que sale mucho más barato que labrar todo el grueso.' },
  { t0: 44, n: 'Hilada a hilada', txt: 'Así, piedra a piedra, sube cada hilada. Mientras, la grúa ya baja por la siguiente. La argamasa de cal tarda meses en endurecer del todo: por eso los muros subían por temporadas, para que asentaran.' },
];
DSTEPS.forEach((s, i) => { s.t1 = i < DSTEPS.length - 1 ? DSTEPS[i + 1].t0 : DUR; });
const stepOf = (steps, tau) => { for (let i = steps.length - 1; i >= 0; i--) if (tau >= steps[i].t0) return i; return 0; };

// --- la grúa en el detalle (coordenadas de la grúa: x, y iguales; z menos CZ) ---
const PICKL = W(0, PICK_Y, RJ), SETL = W(SLOT.x, SLOT.y, SLOT.z - CZ);
const tanD = (phi) => W(Math.cos(phi), 0, -Math.sin(phi));
function craneDetail(tau) {
  let phi = 0, hook, alpha = 0, block = null, yaw = 0, tilt = 0;
  if (tau < 6.5) {                                        // la tenaza baja abierta, entra en los agujeros y se cierra
    const down = sm(seg(tau, 0.4, 2.6)), seat = sm(seg(tau, 2.6, 4.2)), pull = sm(seg(tau, 4.4, 5.2));
    hook = W(0, PICK_Y + TONG_HP + 1.7 * (1 - down) + 0.14 * (1 - seat) + 0.03 * pull, RJ);
    alpha = pull > 0 ? 0.12 * (1 - pull) : 0.38 - 0.26 * seat;
    block = W(0, PICK_Y + 0.03 * pull, RJ);
  } else if (tau < 29.5) {
    let y, sway = 0, sw = W(0, 0, 0);
    if (tau < 14.5) {                                      // sube
      const u = seg(tau, 6.5, 14.5); y = PICK_Y + 0.03 + (HANG - PICK_Y - 0.03) * sm(u);
      sway = 0.05 * Math.sin(tau * 2.3) * Math.sin(Math.PI * u); yaw = 0.06 * Math.sin(tau * 1.3) * Math.sin(Math.PI * u);
      sw.set(sway, 0, 0.6 * sway);
    } else {
      y = HANG;
      const u = seg(tau, 14.5, 18.5); phi = PHI1 * sm(u);
      // la piedra se queda atrás al arrancar el giro, se adelanta al frenar y después oscila hasta que la atajan
      let d = u > 0 && u < 1 ? -0.7 * (1 - 2 * u) * Math.sin(Math.PI * u) : 0;
      if (tau >= 18.5) { const k = tau - 18.5; d = 0.45 * Math.exp(-k / 1.2 - Math.max(0, k - 0.5) / 0.45) * Math.sin(k * 2.6); }
      yaw = 0.12 * Math.sin(tau * 1.7) * Math.exp(-Math.max(0, tau - 18.5) / 0.9);
      sw = tanD(phi).multiplyScalar(d);
      if (tau >= 25) {                                     // baja despacio hasta tocar la cama
        const v = seg(tau, 25, 29.5); y = HANG + (SLOT.y + 0.04 - HANG) * (1 - Math.pow(1 - v, 2.4));
        sw.multiplyScalar(1 - v); sw.x += -0.035 * sm(seg(tau, 27, 29.5)); yaw *= 1 - v;
      }
    }
    const tip = tipAt(phi); block = W(tip.x, y, tip.z).add(sw);
    hook = block.clone(); hook.y += TONG_HP;
  } else {                                                // se abre la tenaza, sube, la pluma vuelve y baja por la siguiente
    const open = sm(seg(tau, 30, 30.8)), up = sm(seg(tau, 30.8, 33)), back = sm(seg(tau, 33, 38)), down = sm(seg(tau, 38, 43.5));
    alpha = 0.38 * open; phi = PHI1 * (1 - back);
    const tip = tipAt(phi), yUp = HANG + 2.5, y0 = SLOT.y + 0.03 + TONG_HP - 0.03 * open;
    const y = tau < 33 ? y0 + (yUp - y0) * up : yUp + (PICK_Y + TONG_HP - yUp) * down;
    hook = W(tip.x - 0.035 * (1 - up), y, tip.z);
    if (tau >= 36) block = PICKL.clone();                  // ya trajeron la siguiente
  }
  return { phi, hook, alpha, block, yaw, tilt };
}

// --- piezas de la escena ---
const detG = new THREE.Group(); detG.visible = false; dynamic.add(detG);
const DM = (g) => { const m = meshOf(g); detG.add(m); return m; };
const MORTAR = 0xeee8db;
const setBlock = DM(SILLAR_G);
const bed = DM(cached('bed', (b) => b.add(BOXN, Mx(0, 0.5, 0, 1, 1, 1), { color: MORTAR })));
const bead = DM(cached('bead', (b) => b.add(BOXN, Mx(0, 0.5, 0, 1, 1, 1), { color: 0xe4ddcd })));
const coreFill = DM(cached('corefill', (b) => b.add(BOXN, Mx(0, 0.5, 0, 1, 1, 1), { color: CORE })));
const RUB = [];
for (let i = 0; i < 7; i++) {
  const m = DM(cached(`rub${i % 3}`, (b) => b.add(new THREE.DodecahedronGeometry(0.1 + 0.03 * (i % 3), 0), Mx(0, 0, 0, 1, 0.75, 1), { color: [0xc9b08a, 0xb79f7c, 0xd5c3a0][i % 3] })));
  RUB.push({ m, end: W(SLOT.x - 0.45 + (i % 4) * 0.3 + rnd() * 0.06, SLOT.y + 0.1 + Math.floor(i / 4) * 0.12, (CORE_Z0 + CORE_Z1) / 2 + (rnd() - 0.5) * 0.12), t0: 40.6 + i * 0.09, r: rnd() * 6 });
}
// gaveta con la mezcla, escalera y espuerta de cascote sobre el tablado
const TUB = W(SLOT.x - 1.85, PY, SLOT.z + 1.6);
DM(cached('tub', (b) => {
  box(b, -0.45, 0, -0.3, 0.45, 0.32, 0.3, { color: WOOD, kind: 2 });
  box(b, -0.38, 0.32, -0.23, 0.38, 0.33, 0.23, { color: 0x8a6a48 });
})).position.copy(TUB);
const tubMix = DM(cached('tubmix', (b) => b.add(BOXN, Mx(0, 0.5, 0, 0.76, 1, 0.46), { color: MORTAR })));
const LAD = { x: -1.6, y0: PY - 2, y1: PY + 1.05, z0: SLOT.z + 2.0, z1: SLOT.z + 2.4 };
DM(cached('ladder', (b) => {
  const o = { color: WOOD2, kind: 2 };
  for (const s of [-0.28, 0.28]) beam(b, W(s, LAD.y0, LAD.z0), W(s, LAD.y1, LAD.z1), 0.08, 0.08, o);
  for (let i = 1; i < 10; i++) { const f = i / 10; beam(b, W(-0.28, LAD.y0 + (LAD.y1 - LAD.y0) * f, LAD.z0 + (LAD.z1 - LAD.z0) * f), W(0.28, LAD.y0 + (LAD.y1 - LAD.y0) * f, LAD.z0 + (LAD.z1 - LAD.z0) * f), 0.05, 0.05, { color: WOOD, kind: 2 }); }
})).position.x = LAD.x;
const basketG = cached('basket', (b) => {
  b.add(new THREE.CylinderGeometry(0.27, 0.2, 0.3, 8), Mx(0, 0.15, 0), { color: 0xc9a35a });
  for (const [x, z, c] of [[-0.08, 0.05, 0xc9b08a], [0.09, -0.04, 0xb79f7c], [0, -0.1, 0xd5c3a0]]) b.add(new THREE.DodecahedronGeometry(0.1, 0), Mx(x, 0.3, z, 1, 0.7, 1), { color: c });
});
const basket = meshOf(basketG); detG.add(basket);
const B0 = W(SLOT.x - 1.15, PY, SLOT.z + 0.85), BH = W(-0.55, PY, SLOT.z + 1.15);
// nivel de plomada: un triángulo de madera con un hilo y su plomo
const level = new THREE.Group(); detG.add(level);
level.add(meshOf(cached('nivel', (b) => {
  const o = { color: 0xc89a5e, kind: 2 };
  beam(b, W(-0.55, 0, 0), W(0, 0.78, 0), 0.06, 0.06, o); beam(b, W(0.55, 0, 0), W(0, 0.78, 0), 0.06, 0.06, o);
  beam(b, W(-0.32, 0.33, 0), W(0.32, 0.33, 0), 0.05, 0.05, o);
  box(b, -0.008, 0.29, 0.026, 0.008, 0.37, 0.03, { color: 0x3d3a48 });
})));
const lvString = segMesh(true, 0.012), lvBob = meshOf(cached('bob', (b) => b.add(new THREE.OctahedronGeometry(0.045, 0), Mx(0, 0, 0, 1, 1.5, 1), { color: IRON })));
level.add(lvString, lvBob);
const plString = segMesh(true, 0.022), plBob = meshOf(cached('bob2', (b) => b.add(new THREE.ConeGeometry(0.08, 0.22, 6), new THREE.Matrix4().makeRotationX(Math.PI), { color: IRON })));
detG.add(plString, plBob);
const guide = segMesh(false, 0.04); detG.add(guide);

// --- la gente ---
function toolMesh(key, fn) { const m = meshOf(cached(key, fn)); m.visible = false; return m; }
const mason = makePerson(0x8f6fc0, 1, null), helper = makePerson(TU[5], 4, null), hooker = makePerson(TU[0], 3, null);
for (const g of [mason, helper, hooker]) { g.scale.setScalar(1.25); detG.add(g); }
const TOOL = {
  trowel: toolMesh('trowel', (b) => { beam(b, W(0, -0.6, -0.02), W(0, -0.6, 0.14), 0.04, 0.04, { color: WOOD2 }); box(b, -0.08, -0.62, 0.14, 0.08, -0.605, 0.42, { color: 0xa2a6ae }); }),
  mallet: toolMesh('mallet', (b) => { beam(b, W(0, -0.6, -0.02), W(0, -0.6, 0.42), 0.05, 0.05, { color: WOOD2 }); box(b, -0.14, -0.71, 0.4, 0.14, -0.49, 0.6, { color: 0xa9784a, kind: 2 }); }),
  bar: toolMesh('bar', (b) => beam(b, W(0, -0.55, 0.02), W(0, -1.6, 0.34), 0.05, 0.05, { color: IRON })),
};
mason.userData.arm.add(TOOL.trowel, TOOL.mallet, TOOL.bar);
const hod = meshOf(cached('hod', (b) => {
  box(b, -0.16, -0.14, -0.38, 0.16, 0.12, 0.38, { color: WOOD, kind: 2 });
  box(b, -0.12, 0.12, -0.32, 0.12, 0.14, 0.32, { color: MORTAR });
  beam(b, W(0, -0.14, 0.1), W(0, -0.75, 0.1), 0.05, 0.05, { color: WOOD2 });
}));
hod.position.set(0.3, 1.5, -0.05); helper.userData.body.add(hod);
const M0 = W(SLOT.x - 0.85, PY, SLOT.z + 1.2), H0 = W(-BLK.w / 2 - 0.42, 0, CZ + RJ - 0.05);
const fc = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const angLerp = (a, b, f) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f;
function pose(g, o) {
  const { body, arm, arm2 } = g.userData;
  body.position.y = o.bob || 0; body.rotation.set(o.lean || 0, 0, o.roll || 0);
  arm.rotation.set(o.ar ?? -0.1, 0, o.arz || 0); arm2.rotation.set(o.al ?? -0.1, 0, o.alz || 0);
}
const _hp = new V3();
const handOf = (g, right = true) => { g.updateMatrixWorld(true); return (right ? g.userData.arm : g.userData.arm2).localToWorld(_hp.set(0, -0.6, 0)).clone(); };

// --- lo que pasa en cada momento ---
function updDetail(tau, a) {
  for (const g of DPROPS) g.scale.setScalar(g === basket ? 1 : 1.25);
  // el sillar ya en el muro: corrido unos centímetros hasta la palanca, y bajando con cada golpe de mazo
  const shift = -0.035 * (1 - sm(seg(tau, 31.9, 32.6)));
  const taps = [33.2, 33.9, 34.6].reduce((s, k) => s + sm(seg(tau, k, k + 0.12)), 0);
  const by = SLOT.y + 0.04 - 0.01 * sm(seg(tau, 29.5, 30)) - 0.01 * taps;
  setBlock.visible = tau >= 29.5;
  setBlock.position.set(SLOT.x + shift, Math.max(SLOT.y, by), SLOT.z);
  // la cama: tres pasadas de paleta desde la junta hacia afuera; después la piedra la aplasta
  const spread = Math.min(1, 0.42 * sm(seg(tau, 21.2, 22.0)) + 0.36 * sm(seg(tau, 22.4, 23.2)) + 0.22 * sm(seg(tau, 23.6, 24.4)));
  const th = tau < 29.5 ? 0.04 : Math.max(0, by - SLOT.y);
  bed.visible = spread > 0.01 && th > 0.002;
  const bw = BLK.w - 0.04;
  bed.scale.set(bw * spread, th, BLK.d - 0.05); bed.position.set(SLOT.x + bw / 2 - bw * spread / 2 + (tau >= 29.5 ? shift : 0), SLOT.y, SLOT.z);
  const ooze = clamp((0.04 - th) / 0.03) * (tau >= 29.5 ? 1 : 0);
  bead.visible = ooze > 0.02; bead.scale.set(BLK.w * 0.96, 0.06 * ooze + 0.005, 0.06 * ooze); bead.position.set(SLOT.x, SLOT.y - 0.008, (DET.blk ? DET.blk.z1 : SLOT.z + 0.25) + 0.02 * ooze);
  // la mezcla de la gaveta: baja con cada palada y sube cuando el peón vacía el capacho
  const mix = 0.22 - 0.05 * sm(seg(tau, 20.4, 20.9)) + 0.09 * sm(seg(tau, 23.4, 24.1)) - 0.05 * sm(seg(tau, 41.8, 42.2));
  tubMix.position.set(TUB.x, TUB.y + 0.08, TUB.z); tubMix.scale.set(1, mix, 1);
  // relleno: cascote que cae de la espuerta y argamasa que lo cubre
  for (const r of RUB) {
    const u = seg(tau, r.t0, r.t0 + 0.45); r.m.visible = u > 0;
    if (!r.m.visible) continue;
    const st = W(SLOT.x - 0.25, PY + 1.55, SLOT.z + 0.55);
    r.m.position.lerpVectors(st, r.end, u); r.m.position.y += Math.sin(Math.PI * u) * 0.25 * (1 - u);
    r.m.rotation.set(r.r + u * 3, r.r, u * 2);
  }
  const fill = sm(seg(tau, 42.3, 43.6));
  coreFill.visible = fill > 0.01;
  if (DET.blk) { coreFill.scale.set(DET.blk.x1 - DET.blk.x0, (DET.blk.yb - 0.1 - DET.blk.ya) * fill, CORE_Z1 - CORE_Z0); coreFill.position.set(SLOT.x, SLOT.y, (CORE_Z0 + CORE_Z1) / 2); }

  // el asentador
  const ryS = fc(M0, SLOT), ryT = fc(M0, TUB), ryB = fc(M0, B0);
  let ry = ryS, o = { lean: -0.06, ar: -0.15, al: -0.15 }, tool = null, mpos = M0.clone();
  if (tau < 18.6) o = { lean: -0.08 + 0.02 * Math.sin(a), ar: -0.12, al: -0.12 };
  else if (tau < 20.3) o = { lean: 0.05, ar: -2.5, al: -0.3 };                                          // ataja la cuerda de guía
  else if (tau < 21.1) { const f = sm(seg(tau, 20.3, 20.7)); ry = angLerp(ryS, ryT, f) ; o = { lean: 0.5 * f, ar: -0.9 - 0.4 * sm(seg(tau, 20.6, 21.0)), al: -0.4 }; tool = 'trowel'; }
  else if (tau < 24.5) {
    ry = angLerp(ryT, ryS, sm(seg(tau, 21.1, 21.4))); tool = 'trowel';
    const ph = [[21.2, 22.0], [22.4, 23.2], [23.6, 24.4]].reduce((s, [p, q]) => s + seg(tau, p, q), 0);
    o = { lean: 0.42, ar: -1.45 + 0.12 * Math.sin(ph * Math.PI * 2), arz: -0.5 + (ph % 1) * 1.0, al: -0.55 };
  }
  else if (tau < 29.6) { const f = seg(tau, 25, 29.5); o = { lean: 0.1 + 0.32 * f, ar: -2.4 + 1.15 * f + 0.05 * Math.sin(tau * 9) * seg(tau, 28.5, 29.4), al: -2.4 + 1.15 * f }; }
  else if (tau < 31.2) o = { lean: 0.05, ar: -0.3, al: -0.3 };
  else if (tau < 32.8) { tool = 'bar'; const f = sm(seg(tau, 31.2, 31.5)); o = { lean: 0.5 * f, ar: -0.75 * f + 0.25 * Math.sin(seg(tau, 31.9, 32.6) * Math.PI), al: -0.7 * f }; }
  else if (tau < 34.95) {
    tool = 'mallet';
    let sw = -2.3; for (const k of [33.2, 33.9, 34.6]) { if (tau > k - 0.45 && tau < k) sw = -2.3 + 1.2 * sm(seg(tau, k - 0.16, k)); if (tau >= k && tau < k + 0.25) sw = -1.1 - 1.2 * sm(seg(tau, k, k + 0.25)); }
    o = { lean: 0.38, ar: sw, al: -0.6 };
  }
  else if (tau < 35.6) o = { lean: 0.45, ar: -1.25, al: -1.25 };
  else if (tau < 37.8) o = { lean: 0.42, ar: -0.45, al: -0.45 };
  else if (tau < 39.6) o = { lean: 0.15, ar: -1.45, al: -0.2 };                                         // la plomada
  else if (tau < 41.5) {
    ry = angLerp(ryS, ryB, sm(seg(tau, 39.6, 39.9)) * (1 - sm(seg(tau, 39.95, 40.3))));
    o = { lean: 0.5 * (1 - sm(seg(tau, 39.95, 40.3))) + 0.25 * sm(seg(tau, 40.3, 41.0)), ar: -1.0 - 0.6 * sm(seg(tau, 39.95, 40.4)), al: -1.0 - 0.6 * sm(seg(tau, 39.95, 40.4)) };
  }
  else if (tau < 43.7) {
    tool = 'trowel'; const f = sm(seg(tau, 41.5, 41.8)) * (1 - sm(seg(tau, 42.0, 42.3)));
    ry = angLerp(ryS, ryT, f); o = { lean: 0.45, ar: -1.3 + 0.15 * Math.sin(tau * 7) * seg(tau, 42.3, 43.6), al: -0.5 };
  }
  else o = { lean: -0.04, ar: -0.15, al: -0.15 };
  mason.position.copy(mpos); mason.rotation.y = ry; pose(mason, o);
  for (const k in TOOL) TOOL[k].visible = tool === k;
  // el peón: sube la mezcla por la escalera, la vacía en la gaveta y después trae la espuerta de cascote
  const LB = W(LAD.x, LAD.y0, LAD.z0 + 0.42), LT = W(LAD.x, PY, LAD.z1 - 0.15), P1 = W(-1.5, PY, SLOT.z + 1.85), P2 = W(TUB.x - 0.85, PY, TUB.z + 0.1), P3 = W(-1.1, PY, SLOT.z + 1.85);
  const Q2 = W(B0.x - 0.62, PY, B0.z - 0.05), toB0 = [P3, W(-0.2, PY, SLOT.z + 0.9), Q2];
  let hp = P3.clone(), hry = fc(P3, SLOT), ho = { lean: 0.02 * Math.sin(a * 1.1), ar: -0.1, al: -0.1 }, carry = false;
  const walk = (pts, t0, t1) => {                       // camina por una lista de puntos, al paso
    const f = seg(tau, t0, t1); let L = 0; for (let i = 1; i < pts.length; i++) L += pts[i].distanceTo(pts[i - 1]);
    let d = f * L, i = 1; while (i < pts.length - 1 && d > pts[i].distanceTo(pts[i - 1])) { d -= pts[i].distanceTo(pts[i - 1]); i++; }
    const A = pts[i - 1], B = pts[i]; hp = A.clone().lerp(B, clamp(d / Math.max(1e-6, A.distanceTo(B)))); hry = fc(A, B);
    if (f > 0 && f < 1) { const w = Math.sin(tau * 7); ho = { bob: Math.abs(w) * 0.06, ar: w * 0.45, al: -w * 0.45 }; }
  };
  if (tau < 19) { hp = LB.clone(); hry = Math.PI; ho = {}; }
  else if (tau < 21.2) { hp = LB.clone().lerp(LT, seg(tau, 19, 21.2)); hry = Math.PI; ho = { lean: -0.05, ar: -2.6 + 0.4 * Math.sin(tau * 6), al: -2.6 - 0.4 * Math.sin(tau * 6) }; }
  else if (tau < 23.2) walk([LT, P1, P2], 21.2, 23.2);
  else if (tau < 24.3) { hp = P2.clone(); hry = fc(P2, TUB); const f = sm(seg(tau, 23.25, 23.6)) * (1 - sm(seg(tau, 23.9, 24.25))); ho = { lean: 0.35 * f, roll: -0.3 * f, ar: -0.8, al: -0.3 }; }
  else if (tau < 25.8) walk([P2, P3], 24.3, 25.8);
  else if (tau >= 36 && tau < 36.4) { hry = fc(P3, BH); const f = sm(seg(tau, 36, 36.3)); ho = { lean: 0.32 * f, ar: -1.0, al: -1.0 }; carry = tau > 36.3; }
  else if (tau >= 36.4 && tau < 38.4) { walk(toB0, 36.4, 38.4); carry = true; }
  else if (tau >= 38.4 && tau < 38.9) { hp = Q2.clone(); hry = fc(Q2, B0); const f = sm(seg(tau, 38.4, 38.75)); ho = { lean: 0.32 * f, ar: -1.0, al: -1.0 }; carry = tau < 38.75; }
  else if (tau >= 38.9 && tau < 40.6) walk(toB0.slice().reverse(), 38.9, 40.6);
  hod.visible = tau < 24.3; hod.rotation.z = -1.4 * sm(seg(tau, 23.3, 23.7)) * (1 - sm(seg(tau, 23.9, 24.2)));
  helper.position.copy(hp); helper.rotation.y = hry; pose(helper, ho);
  // la espuerta: junto al peón, en sus brazos, junto al asentador, volcada sobre el hueco y de vuelta en el tablado
  basket.rotation.set(0, 0, 0);
  if (carry) { ho.ar = ho.al = -1.0; pose(helper, ho); helper.updateMatrixWorld(true); basket.position.copy(helper.userData.body.localToWorld(W(0, 0.6, 0.46))); basket.rotation.y = hry; }
  else if (tau < 36.3) basket.position.copy(BH);
  else if (tau >= 39.95 && tau < 41.2) {
    const lift = sm(seg(tau, 39.95, 40.4)) * (1 - sm(seg(tau, 40.95, 41.2))), tip = sm(seg(tau, 40.4, 40.9)) * (1 - sm(seg(tau, 40.95, 41.2)));
    basket.position.lerpVectors(B0, W(SLOT.x - 0.25, PY + 1.35, SLOT.z + 0.7), lift);
    basket.rotation.set(-1.9 * tip, 0, 0);
  } else basket.position.copy(B0);
  // el peón de abajo: calza la tenaza, se retira y da la voz
  let kp = H0.clone(), ko = { lean: -0.05, ar: -0.2, al: -0.2 };
  if (tau >= 2.6 && tau < 4.5) { const f = sm(seg(tau, 2.6, 3.0)) * (1 - sm(seg(tau, 4.2, 4.5))); ko = { lean: 0.48 * f, ar: -0.95 * f - 0.2, al: -0.95 * f - 0.2 }; }
  else if (tau >= 4.5) { kp.lerp(W(H0.x - 0.9, 0, H0.z - 0.7), sm(seg(tau, 4.5, 5.6))); if (tau > 5.6 && tau < 6.9) ko = { lean: -0.08, ar: -2.9 + 0.2 * Math.sin(tau * 9), al: -0.2 }; else ko = { lean: -0.12, ar: -0.2, al: -0.2 }; }
  hooker.position.copy(kp); hooker.rotation.y = fc(kp, W(0, 0, CZ + RJ)); pose(hooker, ko);
  // cuerda de guía: cuelga de una esquina; el asentador la ataja y después la suelta
  const st = craneDetail(tau);
  if (tau >= 6.5 && tau < 29.5) {
    const c0 = W(st.block.x - BLK.w / 2, st.block.y + 0.05, st.block.z + CZ + BLK.d / 2);
    let c1 = c0.clone().add(W(-0.25 * Math.sin(tau * 1.9), -2.1, 0.3));
    if (tau >= 18.6 && tau < 20.3) c1 = handOf(mason).add(W(0, -0.05, 0));
    guide.visible = true; segTo(guide, c0, c1);
  } else guide.visible = false;
  // nivel sobre la junta con el vecino, la plomada a lo largo de la cara
  const lv = sm(seg(tau, 35.0, 35.4)) * (1 - sm(seg(tau, 37.4, 37.75)));
  level.visible = lv > 0.01; level.scale.setScalar(Math.max(0.001, lv));
  level.position.set(SLOT.x + BLK.w / 2, (DET.blk ? DET.blk.yb : SLOT.y + BLK.h) + 0.005, SLOT.z + 0.12);
  const sw = 0.35 * Math.exp(-Math.max(0, tau - 35.4) / 0.6) * Math.cos((tau - 35.4) * 8);
  const apex = W(0, 0.78, 0.045), bobP = W(Math.sin(sw) * 0.44, 0.78 - Math.cos(sw) * 0.44, 0.045);
  segTo(lvString, apex, bobP); lvBob.position.copy(bobP);
  const pl = tau >= 37.9 && tau < 39.6;
  plString.visible = plBob.visible = pl;
  if (pl) { const h = handOf(mason), sw2 = 0.12 * Math.exp(-(tau - 37.9) / 0.5) * Math.sin((tau - 37.9) * 6); const bp = W(h.x + sw2, h.y - 1.75 * sm(seg(tau, 37.9, 38.3)), h.z); segTo(plString, h, bp); plBob.position.copy(bp); }
}

// --- rótulos del detalle ---
const _wp = new V3();
const DLABELS = [
  ['Tenaza', () => tongs.getWorldPosition(_wp).add(W(0, 0.9, 0)), 0.6, 13],
  ['Marca del cantero', () => W(0.23, PICK_Y + 0.42, CZ + RJ + BLK.d / 2), 1.2, 6.5],
  ['Rueda de pisar: dos hombres caminan dentro', () => W(0, 6.3, CZ + 3.2), 6.8, 14.5],
  ['Cuerda de guía', () => guide.getWorldPosition(_wp).add(W(0, -1.0, 0)), 15.2, 20.3],
  ['Asentador', () => mason.getWorldPosition(_wp).add(W(0, 2.3, 0)), 19.6, 24.5],
  ['Cama de argamasa', () => W(SLOT.x + 0.3, SLOT.y + 0.04, SLOT.z + 0.2), 21.4, 25],
  ['Peón con la mezcla al hombro', () => helper.getWorldPosition(_wp).add(W(0, 2.4, 0)), 19.6, 24.2],
  ['Palanca', () => handOf(mason).add(W(0, -0.4, 0)), 31.5, 32.8],
  ['Mazo', () => handOf(mason).add(W(0, 0.3, 0)), 33, 34.9],
  ['La argamasa rebalsa por la junta', () => W(SLOT.x - 0.3, SLOT.y, SLOT.z + 0.3), 33.4, 35],
  ['Nivel', () => level.getWorldPosition(_wp).add(W(0, 0.85, 0)), 35.4, 37.5],
  ['Plomada', () => plBob.getWorldPosition(_wp), 38.2, 39.6],
  ['Relleno: piedra sin labrar y argamasa', () => W(SLOT.x, SLOT.y + 0.6, (CORE_Z0 + CORE_Z1) / 2), 40.6, 44.5],
];

// --- encuadres: abajo en el gancho, se sube con la piedra, arriba en el muro ---
const FA = { c: W(0.5, 1.7, CZ + RJ - 1.8), w: 13, h: 11.5 }, FB = { c: W(SLOT.x - 0.5, SLOT.y + 1.1, SLOT.z + 1.1), w: 11.5, h: 9.6 };
function detailFrame(tau) {
  let f = 0;
  if (tau >= 6.5) f = sm(seg(tau, 7.3, 14.2));
  const out = 1 + 0.55 * sm(seg(tau, 44.5, 47.5));
  return { c: FA.c.clone().lerp(FB.c, f), w: (FA.w + (FB.w - FA.w) * f) * out, h: (FA.h + (FB.h - FA.h) * f) * out };
}

// al volver a la obra: la piedra, la junta y el relleno quedan hasta que la obra los alcanza; la gente se retira
const DPROPS = [mason, helper, hooker, basket];
function lingerDetail(t) {
  const k = Math.max(0.001, 1 - clamp((t - T_DET) / 0.25));
  for (const g of DPROPS) g.scale.setScalar(g === basket ? k : 1.25 * k);
  setBlock.visible = t < T_SLOT;
  for (const m of [bead, coreFill, ...RUB.map(r => r.m)]) if (t >= T_SLOT + 0.15) m.visible = false;
  for (const m of [level, plString, plBob, guide]) m.visible = false;
}
// la gente de la obra que quedaría encima de la escena se aparta mientras dura el detalle
function nearDetail(w) {
  const pts = w.path ? w.path : [w.g.position];
  return pts.some(p => p.distanceTo(M0) < 3.2 || Math.hypot(p.x, p.z - (CZ + RJ)) < 3);
}

const DS = { key: 'sillar', stage: 2, title: 'De cerca: cómo se asentaba un sillar', tDet: T_DET, tEnd: T_DET, dur: DUR, steps: DSTEPS, labels: DLABELS,
  group: detG, update: updDetail, frame: detailFrame, near: nearDetail, crane: craneDetail, linger: lingerDetail, lingerTo: T_SLOT + 0.2, seen: false };
