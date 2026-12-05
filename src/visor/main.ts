// El visor de la serie (visor.html), el taller de Valdeara: un solo lugar para mirar, iterar y comentar todo lo de la
// serie (Nico, 5-dic: «ordena todo… que sea fácil entregar feedback, y que sea rápido de generar los distintos
// elementos»). Cuatro secciones, arriba:
//
// - Piezas: una cosa sola del catálogo (src/catalogo/): una persona, un animal, un árbol, una casa, o un objeto de los
//   que enseñan cómo se construye (el taller, con su reloj). Se arma en un momento, sin la villa ni la iglesia.
// - Episodios: cada episodio en el cuadro de Instagram, con sus textos, plano por plano (video.ts).
// - La obra: la iglesia de 1190 a 1500, con los episodios de la biblia en la línea de tiempo, la conversación y una
//   parte sola. La iglesia se arma la primera vez que se entra aquí o a Episodios (tarda unos segundos).
// - Revisiones: las rondas de comentarios, con su antes y después (revisiones.ts; solo en el Artifact privado).
//
// La dirección dice qué se mira, con un nombre llano después de «#» (lo único que pasa por el enlace de un Artifact):
// #pieza-lope, #plano-e0-mercado, #episodio-e0, #obra, #revision-2026-12-04-ronda. Los enlaces de antes, con ?video=,
// ?taller=, ?t=…, siguen abriendo donde decían (enlace.ts). «Comentar» comenta lo que se mira (comentarios.ts).
import * as THREE from 'three';
import { U, sesgo } from '../motor/material';
import { BG, DPR, SS, camera, canvas, controls, edgeMat, render, renderer, rtC, rtN } from '../motor/render';
import { V3 } from '../motor/util';
import { AÑO0, AÑO_FIN, AÑO_OBRA, PLAN, VIEJA_PLAN, construirIglesia } from '../serie/iglesia';
import { verGente } from '../serie/gente';
import { quieto, soplarArboles } from '../serie/vida';
import { S as MALLA } from '../obra/escena';
import { Episodio, leerEpisodios } from './episodios';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { AÑO_CONV, DURACION, INICIOS, armarConversacion, centroConv, conversar, inicioDeLinea, mostrarConversacion, nLineas } from './conversacion';
import { renderPersp, tintaP } from './perspectiva';
import { AJ, armarAjustes } from './ajustes';
import { armarTaller } from './taller';
import { abrirEnlace, enlaceDe, Vista } from './enlace';
import { Video, armarVideo } from './video';
import { armarPiezas } from './piezas';
import { armarComentarios, type Lugar } from './comentarios';
import { armarRevisiones } from './revisiones';
import { areaLibre } from './area';
import { CATALOGO, GRUPOS, piezaDe } from '../catalogo';

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
// un nombre llano para la dirección: «se parte» → se-parte, «cigüeñas» → ciguenas
const llano = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// las revisiones son conversaciones de trabajo: solo en el Artifact privado (visor-web.mjs), no en la página del sitio
const PRIVADO = import.meta.env.DEV || import.meta.env.VITE_PRIVADO === '1';
BG.set('#1e1e2e'); U.uPoche.value = 1;
const EP = leerEpisodios();
const COLORES = ['#f5e0dc', '#f38ba8', '#fab387', '#f9e2af', '#a6e3a1', '#94e2d5', '#89b4fa', '#cba6f7', '#f2cdcd'];

// ---------- el estado de «La obra» ----------
// abre en la iglesia terminada; reproducir desde ahí vuelve a 1190
const S = { t: AÑO_FIN, playing: false, vel: 1, corte: 0, cutV: 0, secV: 0 };   // corte: 0 nada, 1 planta, 2 sección
// la conversación: su reloj, si corre, y si la cámara la maneja quien mira (después de arrastrar) en vez del guion
const C = { activa: false, t: 0, corre: true, libre: false, lineaLibre: -1, antes: AÑO_FIN, cercaK: 1 };   // cercaK: para probar el z-fighting
const camP = new THREE.PerspectiveCamera(30, 1, 0.05, 600);
const controlsP = new OrbitControls(camP, canvas); controlsP.enabled = false; controlsP.enableDamping = true; controlsP.dampingFactor = 0.1;
const CIELO = new THREE.Color('#d6e2ec'), FONDO = new THREE.Color('#1e1e2e');
// La pista tiene dos escalas: los siglos de la románica (1190–1438) ocupan el primer 16%, y la obra nueva (1438–1500)
// el resto. Reproducir avanza parejo por la pista: los siglos pasan rápido y los años de la obra, despacio.
const FR = 0.16;
const pos = (t: number) => t < AÑO_OBRA ? FR * (t - AÑO0) / (AÑO_OBRA - AÑO0) : FR + (1 - FR) * (t - AÑO_OBRA) / (AÑO_FIN - AÑO_OBRA);
const tDePos = (p: number) => p < FR ? AÑO0 + (AÑO_OBRA - AÑO0) * p / FR : AÑO_OBRA + (AÑO_FIN - AÑO_OBRA) * (p - FR) / (1 - FR);
const actual = (): Episodio | null => { let e: Episodio | null = null; for (const x of EP) if (x.año <= S.t + 1e-4) e = x; return e; };
function ir(t: number) { S.t = Math.min(AÑO_FIN, Math.max(AÑO0, t)); }
function irEpisodio(d: number) {
  const a = actual(), i = a ? EP.indexOf(a) : -1, j = Math.min(EP.length - 1, Math.max(0, i + d));
  if (d < 0 && a && S.t - a.año > 0.05) ir(a.año); else if (d < 0 && i <= 0) ir(AÑO0); else ir(EP[j].año);
}

// ---------- la cámara de la obra: isométrica, centrada en la iglesia ----------
const target = new V3(-3, 8, 0);   // la maqueta entera, con la plaza y la torre
controls.target.copy(target); camera.position.copy(target).add(new V3(1, 1, 1).normalize().multiplyScalar(200)); camera.lookAt(target); camera.zoom = 0.8; camera.updateProjectionMatrix();
controls.update();

// ---------- lo que se arma cuando hace falta ----------
let IGLESIA: THREE.Object3D | null = null, video: Video | null = null;
let comentarios: { colocar(): void } | null = null;   // (se arma al final, cuando ya se sabe qué se mira)
function iglesia(): THREE.Object3D {
  if (!IGLESIA) { IGLESIA = construirIglesia(); armarConversacion(); taller.agregarPartes(IGLESIA); }
  return IGLESIA;
}
function elVideo(): Video {
  if (!video) video = armarVideo(iglesia(), { cielo: CIELO, fondo: FONDO, resize: medir, alEntrar: () => { setPlay(false); if (C.activa) setConv(false); taller.activar(false); } });
  return video;
}
const piezas = armarPiezas();
// el taller: un objeto solo, con su propio reloj (los de cómo se construye, en «Piezas»; una parte de la iglesia, en «La obra»)
const taller = armarTaller(() => { setPlay(false); if (C.activa) setConv(false); video?.activar(false); });
const revisiones = armarRevisiones();

// ---------- el lugar de la escena ----------
// El lienzo cubre la ventana; la escena se centra en el lugar libre entre las barras y la lista (area.ts). En
// «Episodios», el lienzo es el cuadro de 9:16.
function medir() {
  const A = areaLibre(), W = window.innerWidth, H = window.innerHeight;
  document.body.style.setProperty('--nav', $('nav').offsetHeight + 'px');
  document.body.style.setProperty('--barra', $('barra').offsetHeight + 'px');
  document.body.style.setProperty('--lista', A.x + 'px');
  const cj = video?.activo ? video.caja() : null;
  canvas.style.cssText = cj ? `left:${cj.x}px;top:${cj.y}px;width:${cj.w}px;height:${cj.h}px;right:auto;bottom:auto` : '';
  $('cuadro').style.cssText = cj ? `left:${cj.x}px;top:${cj.y}px;width:${cj.w}px;height:${cj.h}px` : '';
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  // cuánto se corre la vista para que el centro de la escena caiga en el del lugar libre
  const ox = cj ? 0 : -(A.x + A.w / 2 - W / 2), oy = cj ? 0 : -(A.y + A.h / 2 - H / 2);
  const asp = w / h, half = Math.max(30, 36 / asp);
  Object.assign(camera, { left: -half * asp, right: half * asp, top: half, bottom: -half });
  camera.setViewOffset(w, h, ox, oy, w, h);
  camera.updateProjectionMatrix();
  const rw = Math.max(1, Math.round(w * DPR * SS)), rh = Math.max(1, Math.round(h * DPR * SS));
  rtN.setSize(rw, rh); rtC.setSize(Math.max(1, Math.round(w * DPR)), Math.max(1, Math.round(h * DPR)));
  edgeMat.uniforms.texel.value.set(1 / rw, 1 / rh);
  edgeMat.uniforms.wid.value = Math.max(1, Math.round(AJ.ancho * DPR * SS));
  tintaP.uniforms.wid.value = edgeMat.uniforms.wid.value;
  camP.aspect = asp; camP.setViewOffset(w, h, ox, oy, w, h); camP.updateProjectionMatrix();
  piezas.medir(ox, oy, w, h, cj ? w : A.w, cj ? h : A.h);
  comentarios?.colocar();
}

// ---------- la línea de tiempo de la obra ----------
const pista = $('pista');
{
  const parada = document.createElement('div'); parada.className = 'parada';
  parada.style.left = `${pos(PLAN.naveBaja[1]) * 100}%`; parada.style.width = `${(pos(PLAN.naveAlta[0]) - pos(PLAN.naveBaja[1])) * 100}%`;
  parada.title = 'La obra parada (1462–1474)'; pista.appendChild(parada);
  for (const e of EP) {
    const d = document.createElement('div'); d.className = 'tick'; d.dataset.n = String(e.n);
    d.style.left = `${pos(e.año) * 100}%`; d.style.background = COLORES[Math.max(0, e.iParte) % COLORES.length];
    d.title = `${e.n} · ${e.titulo} (${e.fecha || 'uso'})`; pista.appendChild(d);
  }
  const cab = document.createElement('div'); cab.className = 'cabeza'; cab.id = 'cabeza'; pista.appendChild(cab);
  for (const y of [1200, 1300, 1400, 1440, 1450, 1460, 1470, 1480, 1490, 1500]) { const s = document.createElement('span'); s.textContent = String(y); if (y === 1300 || y === 1400) s.className = 'siglo'; s.style.left = `${pos(y) * 100}%`; $('decadas').appendChild(s); }
  const corte = document.createElement('div'); corte.className = 'parada'; corte.style.left = `${FR * 100}%`; corte.style.width = '2px'; corte.style.background = 'var(--muted)';
  corte.title = 'Desde aquí, un año por año: la obra nueva'; pista.appendChild(corte);
}
// arrastrar en la pista mueve el año; un clic cerca de una marca salta a su episodio
let arrastrando = false;
const tDe = (ev: PointerEvent) => { const r = pista.getBoundingClientRect(); return tDePos(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width))); };
pista.addEventListener('pointerdown', (ev) => {
  arrastrando = true; pista.setPointerCapture(ev.pointerId);
  const ds = (ev.target as HTMLElement).dataset || {}, e = ds.n ? EP.find((x) => x.n === +ds.n!) : null;
  ir(e ? e.año : ds.t ? +ds.t : tDe(ev));
});
pista.addEventListener('pointermove', (ev) => { if (arrastrando && ev.buttons) ir(tDe(ev)); });
pista.addEventListener('pointerup', () => { arrastrando = false; });

// ---------- los controles de la obra ----------
function setPlay(v: boolean) { S.playing = v; $('play').textContent = v ? '⏸' : '▶'; if (v && S.t >= AÑO_FIN - 0.01) ir(AÑO0); }
$('play').onclick = () => setPlay(!S.playing);
$('ant').onclick = () => irEpisodio(-1);
$('sig').onclick = () => irEpisodio(1);
const vels = Array.from(document.querySelectorAll<HTMLButtonElement>('.vel'));
const setVel = (v: number) => { S.vel = v; for (const b of vels) b.setAttribute('aria-pressed', String(+b.dataset.v! === v)); };
for (const b of vels) b.onclick = () => setVel(+b.dataset.v!);
setVel(1);
const CORTES = ['Ver adentro', 'Planta', 'Sección'];
const setCorte = (v: number | boolean) => { S.corte = +v % 3; $('corte').setAttribute('aria-pressed', String(S.corte > 0)); $('corte').textContent = CORTES[S.corte]; };
$('corte').onclick = () => setCorte(S.corte + 1); setCorte(0);
// una parte de la iglesia o de la villa, sola
$('taller-b').onclick = () => {
  if (taller.activo) { taller.activar(false); fijar('obra'); return; }
  const id = taller.primeraParte(); if (!id) return;
  taller.activar(true); taller.elegir(id); fijar('obra'); medir();
};
// ---------- la conversación en primer plano ----------
function setConv(v: boolean) {
  if (v) { taller.activar(false); }
  C.activa = v; mostrarConversacion(v); $('conv').setAttribute('aria-pressed', String(v)); document.body.classList.toggle('conv', v);
  controls.enabled = !v; controlsP.enabled = v; C.libre = false;
  if (v) { setPlay(false); C.antes = S.t; C.t = 0; C.corre = true; ir(T_CONV); BG.copy(CIELO); }
  else { BG.copy(FONDO); $('subtitulo').innerHTML = ''; ir(C.antes); }
}
$('conv').onclick = () => setConv(!C.activa);
const T_CONV = (EP.find((e) => e.n === 18)?.año ?? AÑO_CONV) + 0.01;   // el episodio 18, «La marca»
const lineaActual = () => { let i = 0; for (let k = 0; k < INICIOS.length; k++) if (C.t >= INICIOS[k]) i = k; return i; };
canvas.addEventListener('pointerdown', () => { if (C.activa) { C.libre = true; C.lineaLibre = lineaActual(); controlsP.target.copy(centroConv()); } });

// ---------- las secciones ----------
type Sec = 'piezas' | 'episodios' | 'obra' | 'revisiones';
let sec: Sec | null = null, ruta = '';
// escribe en la dirección lo que se mira, sin volver a navegar
function fijar(r: string) { ruta = r; try { history.replaceState(null, '', '#' + r); } catch { /* sin dirección: no importa */ } marcar(); comentarios?.colocar(); }
function entrar(s: Sec) {
  if (s === sec) return;
  if (sec === 'piezas') { piezas.activar(false); taller.activar(false); }
  if (sec === 'episodios') video?.activar(false);
  if (sec === 'obra') { if (C.activa) setConv(false); taller.activar(false); setPlay(false); }
  sec = s;
  for (const k of ['piezas', 'episodios', 'obra', 'revisiones']) document.body.classList.toggle('sec-' + k, k === s);
  document.body.classList.remove('lista-abierta');
  for (const a of Array.from(document.querySelectorAll<HTMLAnchorElement>('#nav a[data-sec]'))) a.setAttribute('aria-current', a.dataset.sec === s ? 'page' : 'false');
  controls.enabled = s === 'obra' || s === 'piezas';
  if (s === 'obra') { iglesia(); BG.copy(FONDO); }
  if (s === 'episodios') elVideo().activar(true);
  armarLista();
  window.setTimeout(medir, 0); medir();
}
// ir a una dirección: la sección y, adentro, lo que nombra
function irA(r: string) {
  r = decodeURIComponent(r.replace(/^#/, ''));
  if (r.startsWith('pieza-')) { const p = piezaDe(r.slice(6)); if (p) { mostrarPieza(p.id); return; } }
  if (r.startsWith('plano-') || r.startsWith('episodio-')) {
    entrar('episodios'); const V = elVideo(), [, ep, ...resto] = r.split('-'), pl = resto.join('-');
    if (V.episodios.some((e) => e.id === ep) && V.ep !== ep) V.elegir(ep);
    const p = V.planos().find((x) => llano(x.nombre) === pl);
    V.ir(p ? p.t0 + 0.05 : 0); V.correr(false); fijar(r); return;
  }
  if (r.startsWith('revision') && PRIVADO) { entrar('revisiones'); void revisiones.mostrar(r.slice(9) || undefined).then((x) => fijar(x ? 'revision-' + x.id : 'revisiones')); return; }
  if (r === 'episodios') { entrar('episodios'); fijar('episodio-' + elVideo().ep); return; }
  if (r === 'obra') { entrar('obra'); fijar('obra'); return; }
  // por omisión, la primera pieza (o la última que se miró)
  mostrarPieza(piezas.pieza?.id ?? CATALOGO[0].id);
}
function mostrarPieza(id: string) {
  const p = piezaDe(id); if (!p) return;
  entrar('piezas');
  // (la cámara isométrica de la obra gira solo en el taller: el retrato tiene la suya)
  if (p.objeto) { piezas.activar(false); taller.activar(true); taller.elegir(p.id); BG.copy(FONDO); controls.enabled = true; }
  else { taller.activar(false); piezas.activar(true); piezas.mostrar(p); controls.enabled = false; }
  fijar('pieza-' + p.id); medir();
}
window.addEventListener('hashchange', () => { if (location.hash && location.hash.slice(1) !== ruta) irA(location.hash); });
$('lista-b').onclick = () => document.body.classList.toggle('lista-abierta');
if (!PRIVADO) $('nav').querySelector('a[data-sec="revisiones"]')?.remove();

// ---------- la lista de la izquierda ----------
function armarLista() {
  const L = $('lista'); L.replaceChildren();
  const h = (t: string) => { const e = document.createElement('h3'); e.textContent = t; L.appendChild(e); };
  const a = (r: string, txt: string, extra = '', titulo = '') => {
    const e = document.createElement('a'); e.href = '#' + r; e.dataset.ruta = r; e.innerHTML = esc(txt) + (extra ? ` <span class="mut">${esc(extra)}</span>` : ''); if (titulo) e.title = titulo;
    e.onclick = (ev) => { ev.preventDefault(); irA(r); document.body.classList.remove('lista-abierta'); }; L.appendChild(e);
  };
  if (sec === 'piezas') {
    for (const g of GRUPOS) { const ps = CATALOGO.filter((p) => p.grupo === g); if (!ps.length) continue; h(g); for (const p of ps) a('pieza-' + p.id, p.nombre, '', p.nota ?? ''); }
  } else if (sec === 'episodios') {
    const V = elVideo();
    for (const e of V.episodios) {
      h(e.nombre);
      if (e.id === V.ep) for (const p of V.planos()) a(`plano-${e.id}-${llano(p.nombre)}`, p.nombre, `${p.t0.toFixed(1).replace('.', ',')} s`);
      else a('episodio-' + e.id, 'Ver sus planos');
    }
  } else if (sec === 'revisiones') {
    void revisiones.cargar().then((rs) => {
      if (sec !== 'revisiones') return;
      if (!rs.length) { const p = document.createElement('p'); p.className = 'nota'; p.textContent = 'Todavía no hay.'; L.appendChild(p); }
      for (const x of rs) a('revision-' + x.id, x.titulo, x.fecha, x.resumen);
      marcar();
    });
  }
  marcar();
}
function marcar() {
  for (const e of Array.from(document.querySelectorAll<HTMLAnchorElement>('#lista a'))) e.setAttribute('aria-current', String(e.dataset.ruta === ruta));
}

// ---------- el teclado ----------
window.addEventListener('keydown', (ev) => {
  if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLSelectElement || ev.target instanceof HTMLTextAreaElement) return;
  if (sec === 'episodios') { if (video?.tecla(ev)) { if (video.activo) fijar(`plano-${video.ep}-${llano(video.plano())}`); } return; }
  if (taller.tecla(ev)) { if (!taller.activo && sec === 'obra') fijar('obra'); return; }
  if (sec !== 'obra') return;
  if (ev.key === 'v' || ev.key === 'V' || (ev.key === 'Escape' && C.activa)) { setConv(!C.activa); return; }
  if (C.activa) {
    if (ev.key === ' ') { C.corre = !C.corre; if (C.corre && C.t >= DURACION) C.t = 0; ev.preventDefault(); }
    else if (ev.key === 'ArrowRight') { C.t = inicioDeLinea(Math.min(nLineas - 1, lineaActual() + 1)); C.libre = false; }
    else if (ev.key === 'ArrowLeft') { C.t = inicioDeLinea(Math.max(0, lineaActual() - (C.t - inicioDeLinea(lineaActual()) > 0.6 ? 0 : 1))); C.libre = false; }
    return;
  }
  if (ev.key === ' ') { setPlay(!S.playing); ev.preventDefault(); }
  else if (ev.key === 'ArrowRight') ev.shiftKey ? ir(S.t + 1) : irEpisodio(1);
  else if (ev.key === 'ArrowLeft') ev.shiftKey ? ir(S.t - 1) : irEpisodio(-1);
  else if (ev.key === 'c' || ev.key === 'C') setCorte(S.corte + 1);
});

// ---------- la ficha del episodio de la biblia ----------
let mostrado = -1;
function ficha() {
  const e = actual();
  const año = Math.floor(S.t);
  $('anio').textContent = String(año);
  $('cabeza').style.left = `${pos(S.t) * 100}%`;
  const n = e ? e.n : -Math.floor(S.t);   // antes de la obra, la ficha cambia con el año
  if (n === mostrado) return;
  mostrado = n;
  for (const d of Array.from(pista.querySelectorAll<HTMLElement>('.tick'))) d.classList.toggle('sel', +d.dataset.n! === n);
  if (!e) {
    const V = VIEJA_PLAN, t = S.t;
    const [tit, txt] = t < V.zanjas[0] ? ['La aldea, antes de su iglesia.', 'La tierra quedó en el arzobispado de Toledo en 1085.']
      : t < V.espadana[1] + 0.5 ? ['La aldea levanta su iglesia.', 'Románica: muros de piedra hilada a hilada, con su andamio; el ábside redondo, la portada de medio punto sobre su cimbra, los pares del tejado y la teja, y la espadaña con dos campanas.']
      : t < 1390 ? ['La aldea y su iglesia.', 'Pasan los años: la aldea crece despacio alrededor.']
      : ['La villa y su iglesia vieja.', 'En 1390 la aldea se hizo villa (como Torrelaguna): casas de dos pisos, soportales, el rollo, la fuente, el mercado.'];
    $('ficha').innerHTML = `<span class="t">${tit}</span><p class="mut">${txt} Las fechas y la forma de la románica son de trabajo.</p>`; return;
  }
  $('ficha').innerHTML = `<span class="t">${e.n} · ${esc(e.titulo)}</span> <span class="mut">· ${esc(e.fecha || 'el uso')} · ${esc(e.parte)}${e.nivel ? ' · plano ' + esc(e.nivel) : ''}</span><p>${esc(e.texto)}</p>`;
}

// ---------- el bucle ----------
const reloj = new THREE.Clock();
const VIENTO_VISOR = { on: true, seg: 0 };
function cuadro() {
  const dt = Math.min(0.05, reloj.getDelta());
  requestAnimationFrame(cuadro);
  if (sec === 'revisiones') return;                                  // una página: no se dibuja la escena
  if (sec === 'episodios') { if (video?.activo) video.cuadro(dt); return; }
  if (sec === 'piezas' && !taller.activo) { piezas.cuadro(dt); return; }
  // la obra, o el taller (un objeto de «Piezas» o una parte de la iglesia)
  if (sec === 'obra' && S.playing) { ir(tDePos(pos(S.t) + dt * S.vel * (1 - FR) / (AÑO_FIN - AÑO_OBRA))); if (S.t >= AÑO_FIN) setPlay(false); }
  U.uTime.value = taller.activo ? taller.cuadro(dt) : S.t;
  // los cortes entran suave, y al llegar se quedan quietos: un corte que se sigue moviendo milímetros hace tiritar lo cortado
  const hacia = (v: number, meta: number, k: number) => Math.abs(meta - v) < 0.002 ? meta : v + (meta - v) * Math.min(1, dt * k);
  S.cutV = hacia(S.cutV, S.corte === 1 ? 1 : 0, 7); U.uCut.value = S.cutV;
  // la sección: un plano vertical que mira a la cámara y pasa un poco delante del centro de la iglesia; al prenderse,
  // entra desde lejos hasta su lugar
  S.secV = hacia(S.secV, S.corte === 2 ? 1 : 0, 6);
  // El plano va por un eje (los muros son paralelos a los ejes; cortarlos a lo largo los deja huecos): a lo largo de la
  // nave si la cámara mira desde el norte o el sur, y de través si mira desde el este o el oeste.
  { const d = camera.position.clone().sub(controls.target), lon = Math.abs(d.z) >= Math.abs(d.x);
    const sg = Math.sign(lon ? d.z : d.x) || 1, D = lon ? 3.3 : sg < 0 ? 1.5 : 5.5;
    if (taller.activo) { const c = taller.seccion(d); U.uSecN.value.set(c.nx, c.nz); U.uSecD.value = c.D + (1 - S.secV) * 40; }
    else { U.uSecN.value.set(lon ? 0 : sg, lon ? sg : 0); U.uSecD.value = D + (1 - S.secV) * 40; }
    U.uSec.value = S.secV > 0.01 ? 1 : 0; }
  if (!taller.activo && IGLESIA) verGente(S.t, C.activa ? ['pero', 'lope'] : []);
  if (C.activa) {
    if (C.corre) { C.t = Math.min(DURACION, C.t + dt); if (C.t >= DURACION) C.corre = false; }
    U.uTime.value = S.t = T_CONV;
    if (C.libre && lineaActual() !== C.lineaLibre) C.libre = false;     // al empezar otra línea, la cámara vuelve al guion
    const e = conversar(C.t, camP, C.libre);
    if (C.libre) controlsP.update();
    const sub = e ? `<div><span style="color:#${new THREE.Color(e.color).lerp(new THREE.Color(0xffffff), 0.25).getHexString()}">${e.quien}</span> ${e.texto}</div>` : '';
    if ($('subtitulo').innerHTML !== sub) $('subtitulo').innerHTML = sub;
    // el plano cercano sigue a la distancia de lo mirado: el búfer de profundidad gana precisión lejos
    const dCerca = camP.position.distanceTo(centroConv());
    camP.near = Math.min(1, Math.max(0.1, dCerca * 0.1)) * C.cercaK; camP.far = 1500; camP.updateProjectionMatrix();
    sesgo(); renderPersp(camP); ficha();
  } else {
    // el viento en los árboles también en la vista normal, con el reloj de verdad (las pruebas lo apagan: __visor.viento)
    if (!taller.activo) { if (VIENTO_VISOR.on) { VIENTO_VISOR.seg += dt; soplarArboles(VIENTO_VISOR.seg, 0.55); } else if (VIENTO_VISOR.seg >= 0) { quieto(); VIENTO_VISOR.seg = -1; } }
    controls.update(); sesgo(); render(); if (!taller.activo) ficha();
  }
}
window.addEventListener('resize', medir);
document.fonts?.ready.then(medir);   // las barras cambian de alto cuando llega la letra, y la escena se centra según ellas
// el panel «Render» (R): la luz, la sombra, el contorno y el color
const ajustes = armarAjustes({ fondo: FONDO, cielo: CIELO, enConv: () => C.activa, alAnchar: medir });

// ---------- el enlace a esta vista ----------
const vista: Vista = {
  conv: () => ({ activa: C.activa, t: C.t }), taller: () => ({ activo: taller.activo, sel: taller.sel, t: taller.t }),
  video: () => ({ activo: !!video?.activo, ep: video?.ep ?? '', t: video?.t ?? 0, guia: !!video?.guia }),
  ponerVideo: (ep, t, guia) => { irA('episodio-' + ep); const V = elVideo(); V.elegir(ep); V.ir(t); V.ponerGuia(guia); },
  año: () => S.t, corte: () => S.corte, camara: camera, objetivo: controls.target, aspecto: ajustes.aspecto,
  ponerConv: (t) => { irA('obra'); setConv(true); C.t = t; C.corre = false; },
  // un objeto del taller, o una parte de la iglesia; sin hora, desde el principio y andando (para iterarlo)
  ponerTaller: (id, t) => {
    if (piezaDe(id)) mostrarPieza(id); else { irA('obra'); taller.activar(true); taller.elegir(id); }
    if (t !== null) taller.ir(t); else { taller.ir(0); taller.jugar(true); }
  },
  ponerAño: (t) => { irA('obra'); setPlay(false); ir(t); }, ponerCorte: (n) => setCorte(n), ponerCamara: (o) => camara(o), ponerAspecto: ajustes.ponerAspecto,
};
{
  const b = $('enlace'), txt = $('enlace-txt') as HTMLInputElement;
  b.onclick = async () => {
    const url = enlaceDe(vista).split('#')[0] + (sec === 'piezas' || sec === 'revisiones' ? '#' + ruta : '');
    try { await navigator.clipboard.writeText(url); b.textContent = 'Copiado'; txt.hidden = true; }
    catch { txt.value = url; txt.hidden = false; txt.select(); b.textContent = 'Cópialo'; }
    window.setTimeout(() => { b.textContent = 'Enlace'; }, 2500);
  };
}

// ---------- comentar lo que se mira ----------
function lugar(): Lugar {
  const r = ruta || 'piezas';
  if (sec === 'piezas') {
    const p = piezaDe(piezas.pieza && !taller.activo ? piezas.pieza.id : taller.sel);
    const det = taller.activo ? `${$('t-hora').textContent} · reloj ${taller.t.toFixed(2)}` : piezas.describir();
    return { ancla: r, etiqueta: taller.activo ? `${p?.nombre ?? taller.sel} · ${$('t-hora').textContent}` : det, detalle: `Pieza ${p?.id}; se arma en ${p?.archivo}; ${det}` };
  }
  if (sec === 'episodios' && video) {
    const t = video.t.toFixed(1);
    return { ancla: r, etiqueta: `${video.ep} · ${video.plano()} · ${t.replace('.', ',')} s`, detalle: `Episodio ${video.ep}, plano «${video.plano()}», en el segundo ${t} del episodio${video.guia ? ', con la guía' : ''}.` };
  }
  if (sec === 'revisiones') return { ancla: r, etiqueta: `Revisión ${revisiones.actual}`, detalle: `La página de la revisión ${revisiones.actual} (serie/revisiones/${revisiones.actual}/).` };
  return { ancla: taller.activo ? 'obra-parte-' + llano(taller.sel) : 'obra', etiqueta: taller.activo ? `Una parte: ${taller.sel}` : C.activa ? 'La conversación de muestra' : `La obra · ${Math.floor(S.t)}`,
    detalle: `Vista: ${enlaceDe(vista)}` };
}
comentarios = armarComentarios({
  lugar, ir: (a) => irA(a.startsWith('obra-parte-') ? 'obra' : a),
  zona: () => { const A = areaLibre(), el = sec === 'revisiones' ? $('doc') : canvas; return { el, ...A }; },
});

// ---------- empezar ----------
// con ?solo=1, sin la barra de arriba ni la lista: la escena (o el cuadro del video) en toda la ventana, para las fotos
// de prueba (mirar.mjs) y para mostrar algo en una pantalla
if (new URLSearchParams(location.search).get('solo') === '1') document.body.classList.add('sin-lista', 'sin-nav');
// lo que diga la dirección: los enlaces de antes (?video=, ?taller=, ?t=), o un nombre después de «#»
// (sin nada: en el Artifact, las piezas, para iterar; en la página del sitio, la obra, que es lo que se muestra)
if (!abrirEnlace(vista)) irA(location.hash || (PRIVADO ? 'piezas' : 'obra'));
medir();
requestAnimationFrame(cuadro);
// para mirar desde afuera (capturas de prueba): az desde el este hacia el sur y el sobre el horizonte, en grados
// correr la cámara a lo largo de su eje: en la isométrica la imagen no cambia, salvo donde dos caras se pisan (z-fighting)
function empujar(d: number) { const v = controls.target.clone().sub(camera.position).normalize().multiplyScalar(d); camera.position.add(v); controls.target.add(v); controls.update(); }
function camara(o: { az?: number; el?: number; zoom?: number; mira?: [number, number, number] }) {
  if (o.mira) controls.target.set(...o.mira);
  const az = (o.az ?? 45) * Math.PI / 180, el = (o.el ?? 35.26) * Math.PI / 180;
  camera.position.copy(controls.target).add(new V3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).multiplyScalar(200));
  camera.zoom = o.zoom ?? 1; camera.updateProjectionMatrix(); controls.update();
}
(window as any).__malla = MALLA;   // para revisar la geometría desde afuera (caras que se pisan)
(window as any).__visor = { viento: (v: boolean) => { VIENTO_VISOR.on = v; if (v) VIENTO_VISOR.seg = 0; }, video: () => video, ir, estado: () => ({ ...S, episodio: actual()?.n, seccion: sec, ruta }), episodios: EP, camara, empujar, setCorte, setConv, conv: C, taller: () => taller, piezas: () => piezas, irA, enlace: () => enlaceDe(vista), info: () => ({ tri: renderer.info.render.triangles, llamadas: renderer.info.render.calls }) };
