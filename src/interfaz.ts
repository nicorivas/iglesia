// La página alrededor de la escena: rótulos, ficha de la etapa o del paso, barra de controles y teclas.
import { E } from './estado';
import { canvas, camera, renderer, DPR, SS, rtN, rtC, edgeMat, BG } from './motor/render';
import { clamp, V3 } from './motor/util';
import { ETAPAS_T, TOTAL } from './obra/calendario';
import { ETAPAS_TXT, FUENTES, LABELS } from './textos';
import { DETAILS, DCELLS, enterDetail, exitDetail, detJump, detailNear } from './cerca/control';
import { stepOf, type Detalle } from './cerca/detalle';



export const STAGES = ETAPAS_T.map(([t0, t1, y0, y1], i) => ({ t0, t1, y0, y1, ...ETAPAS_TXT[i] }));
export const stageAt = (t: number) => { for (let i = STAGES.length - 1; i >= 0; i--) if (t >= STAGES[i].t0) return i; return 0; };
export const yearAt = (t: number) => { const s = STAGES[stageAt(t)]; return Math.round(s.y0 + (s.y1 - s.y0) * clamp((t - s.t0) / (Math.min(s.t1, 100) - s.t0))); };
export const $ = (id: string) => document.getElementById(id) as HTMLElement;

// ---------- rótulos ----------
// Cada rótulo se abre cuando su pieza empieza y a los pocos segundos se recoge en un punto, para no tapar la obra;
// al pasar el puntero (o tocar) por el punto se vuelve a abrir. En un detalle van con su tiempo y no se recogen.
interface Lab { el: HTMLElement; chip: HTMLElement; stem: HTMLElement; p: InstanceType<typeof V3> | null; get: (() => InstanceType<typeof V3>) | null;
  t0: number; t1: number; on: boolean; min: boolean; peek: boolean; extra: number; dx: number; x?: number; y?: number; d?: Detalle }
let labWrap: HTMLElement, LAB: Lab[] = [], DLAB: Lab[] = [];
function makeLab(txt: string, p: number[] | (() => InstanceType<typeof V3>), t0: number, t1: number): Lab {
  const el = document.createElement('div'); el.className = 'lab';
  el.innerHTML = '<span class="chip"></span><i class="stem"></i><b class="dot" tabindex="-1"></b>';
  el.firstChild.textContent = txt; labWrap.appendChild(el);
  const L: Lab = { el, chip: el.querySelector('.chip'), stem: el.querySelector('.stem'), p: typeof p === 'function' ? null : new V3(p[0], p[1], p[2]),
    get: typeof p === 'function' ? p : null, t0, t1, on: false, min: false, peek: false, extra: 0, dx: 0 };
  const dot = el.querySelector('.dot');
  dot.addEventListener('pointerenter', () => { L.peek = true; });
  dot.addEventListener('pointerleave', () => { L.peek = false; });
  dot.addEventListener('click', () => { L.peek = !L.peek; });
  return L;
}
const _pv = new V3();
export function updLabels(t: number) {
  const w = canvas.clientWidth, h = canvas.clientHeight, vis: Lab[] = [], narrow = w < 560, det = E.det;
  for (const L of [...LAB, ...DLAB]) {
    const isD = !!L.d, tt = isD ? (det && det.d === L.d ? det.tau : -1) : (det ? -1e9 : t);
    const on = E.labelsOn && tt >= L.t0 && tt < L.t1;
    if (on !== L.on) { L.el.classList.toggle('on', on); L.on = on; if (!on) L.peek = false; }
    if (!on) continue;
    _pv.copy(isD ? L.get() : L.p).project(camera); L.x = (_pv.x + 1) / 2 * w; L.y = (1 - _pv.y) / 2 * h;
    const min = !L.peek && (narrow || (!isD && t - L.t0 > Math.min(4.5, 0.6 * (L.t1 - L.t0))));
    if (min !== L.min) { L.el.classList.toggle('min', min); L.min = min; }
    L.el.style.left = L.x.toFixed(1) + 'px'; L.el.style.top = L.y.toFixed(1) + 'px';
    if (!min) vis.push(L);
  }
  colocar(vis, w, h);
}

// Dónde va la ficha de cada rótulo abierto: encima de su punto, corrida a un lado o más arriba (el palito se alarga).
// Busca el lugar que no tape otra ficha, ni el palito o el punto de otro rótulo, ni la ficha de la etapa o el título,
// y que no se salga de la pantalla. Se colocan de abajo hacia arriba, y cada uno se queda donde estaba si sigue libre,
// para que no salten mientras gira la cámara.
type Caja = { l: number; r: number; t: number; b: number };
const tapa = (A: Caja, B: Caja, m = 0) => A.l < B.r + m && A.r > B.l - m && A.t < B.b + m && A.b > B.t - m;
const PASOS_X = [0, -0.5, 0.5, -1, 1];
function colocar(vis: Lab[], w: number, h: number) {
  const base = labWrap.getBoundingClientRect(), fijas: Caja[] = [];
  for (const id of ['card', 'top', 'cutnote']) {
    const el = $(id); if (!el || el.hidden) continue;
    const kids = id === 'top' ? Array.from(el.children) as HTMLElement[] : [el];
    for (const k of kids) { const r = k.getBoundingClientRect(); if (r.width && r.height && getComputedStyle(k).display !== 'none') fijas.push({ l: r.left - base.left, r: r.right - base.left, t: r.top - base.top, b: r.bottom - base.top }); }
  }
  vis.sort((p, q) => q.y - p.y);
  const puntos: Caja[] = vis.map((L) => ({ l: L.x - 7, r: L.x + 7, t: L.y - 12, b: L.y + 2 }));
  const fichas: Caja[] = [], palos: Caja[] = [];
  vis.forEach((L, i) => {
    const cw = L.chip.offsetWidth, chh = L.chip.offsetHeight, lim = Math.max(0, cw / 2 - 16);
    let best = { dx: 0, extra: 0, r: null as Caja, palo: null as Caja }, bestS = Infinity;
    for (const f of PASOS_X) for (let extra = 0; extra <= 168; extra += 8) {
      const dx = Math.round(f * lim), r = { l: L.x + dx - cw / 2, r: L.x + dx + cw / 2, b: L.y - 29 - extra, t: L.y - 29 - extra - chh };
      const palo = { l: L.x - 1, r: L.x + 1, t: r.b, b: L.y - 10 };
      let s = extra + Math.abs(f) * 14;
      for (const P of fichas) { if (tapa(r, P, 4)) s += 1000; if (tapa(palo, P, 2)) s += 600; }
      for (const P of palos) if (tapa(r, P, 3)) s += 400;
      for (const P of fijas) { if (tapa(r, P, 4)) s += 500; if (tapa(palo, P)) s += 200; }
      puntos.forEach((P, k) => { if (k !== i && tapa(r, P, 2)) s += 300; });
      s += 8 * (Math.max(0, 6 - r.l) + Math.max(0, r.r - (w - 6)) + Math.max(0, 6 - r.t));
      if (dx === L.dx && extra === L.extra) s -= 12;
      if (s < bestS) { bestS = s; best = { dx, extra, r, palo }; }
    }
    fichas.push(best.r); palos.push(best.palo);
    if (best.extra !== L.extra) { L.extra = best.extra; L.stem.style.height = (22 + best.extra) + 'px'; }
    if (best.dx !== L.dx) { L.dx = best.dx; L.chip.style.transform = best.dx ? `translateX(${best.dx}px)` : ''; }
  });
}

// ---------- controles ----------
let track: HTMLElement, SEG: HTMLElement[] = [];
const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } } };
const ICON_PLAY = '<polygon points="6 3 20 12 6 21 6 3"/>', ICON_PAUSE = '<rect x="14" y="4" width="4" height="16"/><rect x="6" y="4" width="4" height="16"/>';
export function syncPlay() { const p = E.det ? E.det.playing : E.playing; $('playicon').innerHTML = p ? ICON_PAUSE : ICON_PLAY; $('play').setAttribute('aria-label', p ? 'Pausar' : 'Reproducir'); }
export function jump(v: number) { if (E.det) exitDetail(false); E.t = clamp(v, 0, TOTAL); }
function setLabels(v: boolean) { E.labelsOn = v; $('labs').setAttribute('aria-pressed', String(v)); labWrap.hidden = !v; store.set('iglesia-rotulos', v ? '1' : '0'); }
function setFold(v: boolean) { $('card').classList.toggle('min', v); $('fold').setAttribute('aria-expanded', String(!v)); store.set('iglesia-ficha', v ? '0' : '1'); resize(); }

export function updUI(t: number) {
  const si = stageAt(t), det = E.det;
  SEG.forEach((el, k) => { el.classList.toggle('cur', k === si); (el.firstChild as HTMLElement).style.width = (clamp((t - STAGES[k].t0) / (STAGES[k].t1 - STAGES[k].t0)) * 100).toFixed(1) + '%'; });
  const y = yearAt(t); $('year').textContent = String(y); track.setAttribute('aria-valuenow', String(y));
  if (det) {                                     // la ficha cuenta el paso del detalle
    const st = det.d.steps, i = stepOf(st, det.tau), key = 100 + i;
    if (key !== E.shown) {
      E.shown = key; const s = st[i];
      $('snum').textContent = 'De cerca'; $('stitle').textContent = s.n; $('syears').textContent = `paso ${i + 1} de ${st.length}`;
      $('stext').textContent = s.txt;
      DCELLS.forEach((c, k) => { c.classList.toggle('cur', k === i); c.classList.toggle('done', k < i); });
      fuentes(det.d.src);
      $('card').classList.add('det'); $('app').classList.add('det'); $('detx').hidden = false; $('detgo').hidden = true; $('dsteps').hidden = false;
      $('hint').textContent = 'arrastra para girar · ← → pasos · Esc vuelve a la obra';
      if (canvas.clientWidth < 900) offsetView();
    }
    return;
  }
  const i = stageAt(t), s = STAGES[i], dg = DETAILS.find((d) => d.stage === i);
  $('detgo').hidden = !dg; if (dg && $('detgo').dataset.k !== dg.key) { $('detgo').dataset.k = dg.key; $('detgo').lastChild.textContent = dg.title; }
  if (i !== E.shown) {
    E.shown = i;
    $('card').classList.remove('det'); $('app').classList.remove('det'); $('detx').hidden = true; $('dsteps').hidden = true;
    $('hint').textContent = 'arrastra para girar · rueda para acercar · R oculta los rótulos · C de cerca';
    $('snum').textContent = `${i + 1} / ${STAGES.length}`; $('stitle').textContent = s.n;
    $('syears').textContent = s.y0 === s.y1 ? `${s.y0}` : `${s.y0}–${s.y1}`;
    $('stext').textContent = s.txt;
    const ul = $('scur'); ul.textContent = '';
    for (const c of s.cur) { const li = document.createElement('li'); li.textContent = c; ul.appendChild(li); }
    fuentes(s.src);
    if (canvas.clientWidth < 900) offsetView();
  }
}

// las fuentes de lo que cuenta la ficha: autor, obra y año, con enlace cuando lo hay
function fuentes(ids: string[] = []) {
  const ul = $('ssrc'); ul.textContent = '';
  for (const id of ids) {
    const f = FUENTES[id]; if (!f) continue;
    const li = document.createElement('li');
    if (f.url) { const a = document.createElement('a'); a.href = f.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = f.ref; li.appendChild(a); } else li.textContent = f.ref;
    ul.appendChild(li);
  }
  $('fuentes').hidden = !ul.childElementCount;
}

export function syncBg() { BG.set(getComputedStyle(document.body).backgroundColor); }

// La ficha no debe tapar la obra: en pantallas anchas la escena se corre a la derecha (y se achica si no
// cabe); en las angostas sube por encima de la ficha.
export function cardShift() {
  const w = canvas.clientWidth, h = canvas.clientHeight, card = $('card'), open = !card.classList.contains('min');
  return [w >= 900 && open ? Math.round((card.offsetWidth + 16) / 2) : 0, w < 900 && open ? Math.round(Math.min(card.offsetHeight, h * 0.45) / 2) : 0];
}
export function offsetView() { const w = canvas.clientWidth, h = canvas.clientHeight, [dx, dy] = cardShift(); camera.setViewOffset(w, h, -dx, dy, w, h); }
export function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false);
  const [dx] = cardShift(), asp = w / h, half = Math.max(42, 32 / asp, 50 * h / Math.max(1, w - 2 * dx));
  Object.assign(camera, { left: -half * asp, right: half * asp, top: half, bottom: -half });
  offsetView();
  const rw = Math.max(1, Math.round(w * DPR * SS)), rh = Math.max(1, Math.round(h * DPR * SS));
  rtN.setSize(rw, rh); rtC.setSize(Math.max(1, Math.round(w * DPR)), Math.max(1, Math.round(h * DPR)));
  edgeMat.uniforms.texel.value.set(1 / rw, 1 / rh);
  edgeMat.uniforms.wid.value = Math.max(1, Math.round(1.25 * DPR * SS));
}

export function iniciarInterfaz() {
  labWrap = $('labels');
  LAB = LABELS.map((l) => makeLab(...l));
  DLAB = DETAILS.flatMap((d) => d.labels.map((l) => { const L = makeLab(...l); L.d = d; return L; }));
  track = $('track');
  SEG = STAGES.map((s, i) => {
    const el = document.createElement('div'); el.className = 'seg'; el.style.flex = `${s.t1 - s.t0} 1 0`; el.title = s.n;
    el.innerHTML = `<div class="fill"></div><span>${i + 1}<span class="nm">${s.sh}</span></span>`;
    track.appendChild(el); return el;
  });
  $('play').onclick = () => { if (E.det) { E.det.playing = !E.det.playing; syncPlay(); return; } if (!E.playing && E.t >= TOTAL) E.t = 0; E.playing = !E.playing; syncPlay(); };
  $('prev').onclick = () => {
    const det = E.det;
    if (det) { const st = det.d.steps, i = stepOf(st, det.tau); detJump(det.tau - st[i].t0 > 1.5 ? st[i].t0 : st[Math.max(0, i - 1)].t0); return; }
    const i = stageAt(E.t); jump(E.t - STAGES[i].t0 > 1.5 ? STAGES[i].t0 : STAGES[Math.max(0, i - 1)].t0);
  };
  $('next').onclick = () => {
    const det = E.det;
    if (det) { const st = det.d.steps, i = stepOf(st, det.tau); if (i < st.length - 1) detJump(st[i + 1].t0); else exitDetail(true); return; }
    const i = stageAt(E.t); jump(i < STAGES.length - 1 ? STAGES[i + 1].t0 : TOTAL);
  };
  $('speed').onclick = () => { E.speed = E.speed === 1 ? 2 : E.speed === 2 ? 0.5 : 1; $('speed').textContent = (E.speed === 0.5 ? '½' : E.speed) + '×'; };
  $('cut').onclick = () => { E.cutUser = !E.cutUser; $('cut').setAttribute('aria-pressed', String(E.cutUser)); };
  $('labs').onclick = () => setLabels(!E.labelsOn);
  setLabels(store.get('iglesia-rotulos') !== '0');
  $('fold').onclick = () => setFold(!$('card').classList.contains('min'));
  setFold(store.get('iglesia-ficha') === '0');
  let dragging = false;
  const scrub = (e: PointerEvent) => { const r = track.getBoundingClientRect(); jump(clamp((e.clientX - r.left) / r.width) * TOTAL); };
  track.addEventListener('pointerdown', (e) => { dragging = true; track.setPointerCapture(e.pointerId); scrub(e); });
  track.addEventListener('pointermove', (e) => { if (dragging) scrub(e); });
  track.addEventListener('pointerup', () => { dragging = false; });
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { jump(E.t - 2); e.preventDefault(); } if (e.key === 'ArrowRight') { jump(E.t + 2); e.preventDefault(); } });
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tg = e.target as HTMLElement;
    if (tg.closest && (tg.closest('button') || tg === track)) return;
    if (e.code === 'Space') { $('play').click(); e.preventDefault(); }
    if (e.key === 'ArrowRight') $('next').click();
    if (e.key === 'ArrowLeft') $('prev').click();
    if (e.key === 'r' || e.key === 'R') $('labs').click();
    if (e.key === 'c' || e.key === 'C') { if (E.det) exitDetail(false); else enterDetail(detailNear(E.t), false); }
    if (e.key === 'Escape' && E.det) exitDetail(false);
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncBg);
  new MutationObserver(syncBg).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  syncBg();
  window.addEventListener('resize', resize); resize();
}
