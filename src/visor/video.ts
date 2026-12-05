// El modo «Video» del visor (E): un episodio de la serie (src/serie/episodios.ts) en el cuadro de Instagram, en tiempo
// real, con sus textos encima y, si se pide, la interfaz de la app (G). Es para escribir y ajustar un episodio sin
// sacar el video, que tarda minutos: lo que se ve es lo mismo que dibuja `npm run video`, con menos resolución y sin
// supermuestreo. La maqueta del visor corre en años; aquí el año, la cámara, la gente y los textos salen del episodio.
import * as THREE from 'three';
import { U, sesgo } from '../motor/material';
import { BG } from '../motor/render';
import { EPISODIOS, Plano } from '../serie/episodios';
import { poner } from '../serie/camara';
import { guiaPNG, lienzo, rotular } from '../serie/cuadro';
import { verGente } from '../serie/gente';
import { quieto, vida, vivir } from '../serie/vida';
import { LUZ, aplicarAspecto, atmosfera, leerLuz, sombraFija, sombraPara } from '../serie/apariencia';
import { renderPersp } from './perspectiva';
import { areaLibre } from './area';
import { Builder } from '../motor/geometria';
import { dynamic, scene } from '../motor/render';
import { OBJETOS } from '../objetos';
import type { Objeto } from '../objetos/tipos';

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const COLORES = ['#89b4fa', '#a6e3a1', '#f9e2af', '#fab387', '#cba6f7', '#94e2d5'];

export interface Video { activo: boolean; ep: string; t: number; guia: boolean;
  activar: (v: boolean) => void; elegir: (ep: string) => void; ir: (t: number) => void; ponerGuia: (v: boolean) => void;
  tecla: (ev: KeyboardEvent) => boolean; cuadro: (dt: number) => void; caja: () => { x: number; y: number; w: number; h: number };
  // para la lista de «Episodios»: los episodios que se pueden mirar, con su nombre, y los planos del elegido
  episodios: { id: string; nombre: string }[]; planos: () => { nombre: string; t0: number; dur: number }[]; plano: () => string; correr: (v: boolean) => void }

export function armarVideo(iglesia: THREE.Object3D, o: { cielo: THREE.Color; fondo: THREE.Color; alEntrar: () => void; resize: () => void }): Video {
  // los episodios que se pueden mirar aquí: los de la maqueta, de más de un segundo
  const LISTA = Object.keys(EPISODIOS).filter((k) => EPISODIOS[k].every((p) => p.escena === 'maqueta' || p.escena === 'objeto') && EPISODIOS[k].reduce((s, p) => s + p.dur, 0) > 1);
  // los objetos del taller que un episodio mete como inserto: armados la primera vez, solos, sin la maqueta
  const insertos = new Map<string, { o: Objeto; m: THREE.Object3D }>();
  const inserto = (id: string) => {
    let r = insertos.get(id);
    if (!r) { const o = OBJETOS.find((x) => x.id === id)!; const b = new Builder(); o.construir(b); const m = b.mesh(); if (o.partes) m.add(...o.partes()); m.visible = false; scene.add(m); r = { o, m }; insertos.set(id, r); }
    return r;
  };
  // la luz: la que estaba al entrar es la base; cada plano pone encima la suya, y al salir se vuelve a la base
  let base: Record<string, string | number | boolean> = {}, luzDe: Plano | null = null;
  function luz(p: Plano | null) {
    if (p === luzDe) return; luzDe = p;
    for (const k of LUZ) aplicarAspecto(k, (p?.luz as any)?.[k] ?? base[k]);
  }
  let enInserto = '';
  function escena(p: Plano) {
    const id = p.escena === 'objeto' ? p.objeto ?? '' : '';
    if (id === enInserto) return;
    if (enInserto) inserto(enInserto).m.visible = false;
    enInserto = id;
    iglesia.visible = dynamic.visible = !id;
    if (id) inserto(id).m.visible = true;
    U.uPocheTinte.value = id ? 1 : 0; U.uSecPieza.value = id ? 1 : 0;
  }
  const cam = new THREE.PerspectiveCamera(30, 9 / 16, 1, 1000);
  let corre = false;
  const tramos = () => { let t0 = 0; return EPISODIOS[V.ep].map((p) => { const r = { p, t0, t1: t0 + p.dur }; t0 += p.dur; return r; }); };
  const dur = () => EPISODIOS[V.ep].reduce((s, p) => s + p.dur, 0);
  const aqui = (t: number): { p: Plano; s: number } => {
    const ts = tramos(); for (const r of ts) if (t < r.t1) return { p: r.p, s: t - r.t0 };
    const u = ts[ts.length - 1]; return { p: u.p, s: u.p.dur - 1e-3 };
  };

  // ---------- la barra ----------
  const sel = $('v-sel') as HTMLSelectElement;
  const NOMBRES: Record<string, string> = { e0: 'Episodio 0 · La villa', villa: 'La villa, lugar por lugar', vuelta: 'Una vuelta a la iglesia' };
  for (const k of LISTA) { const op = document.createElement('option'); op.value = k; op.textContent = NOMBRES[k] ?? k; sel.appendChild(op); }
  sel.onchange = () => V.elegir(sel.value);
  const play = $('v-play');
  const setCorre = (v: boolean) => { corre = v; play.textContent = v ? '⏸' : '▶'; if (v && V.t >= dur() - 0.01) V.t = 0; };
  play.onclick = () => setCorre(!corre);
  $('v-guia').onclick = () => V.ponerGuia(!V.guia);
  const pista = $('v-pista');
  function armarPista() {
    pista.innerHTML = '<div class="base"></div>';
    const D = dur();
    tramos().forEach((r, i) => {
      const d = document.createElement('div'); d.className = 'tramo'; d.title = r.p.nombre;
      d.style.left = `${r.t0 / D * 100}%`; d.style.width = `${r.p.dur / D * 100}%`; d.style.background = COLORES[i % COLORES.length];
      pista.appendChild(d);
    });
    const c = document.createElement('div'); c.className = 'cabeza'; c.id = 'v-cabeza'; pista.appendChild(c);
  }
  let arrastra = false;
  const tDe = (ev: PointerEvent) => { const r = pista.getBoundingClientRect(); return Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)) * dur(); };
  pista.addEventListener('pointerdown', (ev) => { arrastra = true; pista.setPointerCapture(ev.pointerId); setCorre(false); V.ir(tDe(ev)); });
  pista.addEventListener('pointermove', (ev) => { if (arrastra && ev.buttons) V.ir(tDe(ev)); });
  pista.addEventListener('pointerup', () => { arrastra = false; });

  // ---------- el cuadro: los textos y la guía, encima del lienzo de la escena ----------
  const sobre = $('cuadro'), guia = document.createElement('img');
  lienzo.className = 'textos'; guia.className = 'guia'; guia.alt = ''; guia.hidden = true;
  sobre.append(lienzo, guia);

  const V: Video = {
    activo: false, ep: LISTA[0] ?? '', t: 0, guia: false,
    episodios: LISTA.map((id) => ({ id, nombre: NOMBRES[id] ?? id })),
    planos: () => tramos().map((r) => ({ nombre: r.p.nombre, t0: r.t0, dur: r.p.dur })),
    plano: () => aqui(V.t).p.nombre,
    correr: (v) => setCorre(v),
    activar(v) {
      if (v === V.activo) return;
      V.activo = v; document.body.classList.toggle('video', v);
      vida.visible = v;
      const tierra = iglesia.userData.tierra as THREE.Object3D | undefined; if (tierra) tierra.visible = v;
      if (v) { o.alEntrar(); BG.copy(o.cielo); base = leerLuz(); luzDe = null; armarPista(); }
      else { setCorre(false); quieto(); luz(null); sombraFija(); atmosfera(cam, cam.position, 0, null); if (enInserto) { inserto(enInserto).m.visible = false; enInserto = ''; } iglesia.visible = dynamic.visible = true; U.uPocheTinte.value = 0; U.uSecPieza.value = 0; BG.copy(o.fondo); }
      o.resize();
    },
    elegir(ep) { if (!EPISODIOS[ep]) return; V.ep = ep; sel.value = ep; V.t = 0; armarPista(); },
    ir(t) { V.t = Math.min(dur(), Math.max(0, t)); },
    ponerGuia(v) {
      V.guia = v; $('v-guia').setAttribute('aria-pressed', String(v));
      if (v && !guia.src) guia.src = 'data:image/png;base64,' + guiaPNG();
      guia.hidden = !v;
    },
    tecla(ev) {
      if (!V.activo) return false;
      if (ev.key === ' ') { setCorre(!corre); ev.preventDefault(); }
      else if (ev.key === 'ArrowRight') V.ir(V.t + (ev.shiftKey ? 1 / 30 : 1));
      else if (ev.key === 'ArrowLeft') V.ir(V.t - (ev.shiftKey ? 1 / 30 : 1));
      else if (ev.key === 'g' || ev.key === 'G') V.ponerGuia(!V.guia);
      else return false;
      return true;
    },
    // el cuadro de 9:16 más grande que cabe en el lugar libre (area.ts)
    caja() {
      const A = areaLibre(), m = 12, aw = A.w - 2 * m, ah = A.h - 2 * m;
      const h = Math.max(160, Math.min(ah, aw * 16 / 9)), w = h * 9 / 16;
      return { x: Math.round(A.x + (A.w - w) / 2), y: Math.round(A.y + m + (ah - h) / 2), w: Math.round(w), h: Math.round(h) };
    },
    cuadro(dt) {
      if (corre) { V.t += dt; if (V.t >= dur()) { V.t = dur(); setCorre(false); } }
      const { p, s } = aqui(V.t), año = p.obra(s), seg = p.gente(s);
      escena(p); luz(p);
      if (p.luz?.fondo) BG.set(p.luz.fondo as string); else if (enInserto) BG.copy(o.fondo); else BG.copy(o.cielo);   // un inserto puede pedir su fondo
      U.uTime.value = año; U.uCut.value = 0; U.uSec.value = 0;
      if (enInserto) inserto(enInserto).o.animar?.(año, seg, p.lluvia?.(s));
      else { verGente(año, ['niños']); vivir(seg, año, p.animo); }
      const k = p.camara(s); poner(cam, k); sombraPara(k.mira, k.ancho, Number(p.luz?.sombraAbarca ?? 1.3));
      atmosfera(cam, k.mira, k.ancho, !enInserto && (p.escena ?? 'obra') === 'maqueta' ? BG : null, p.luz);
      rotular(p.textos?.(s) ?? []);
      sesgo(); renderPersp(cam);
      $('v-hora').textContent = `${V.t.toFixed(1)} s de ${dur().toFixed(0)} · ${p.nombre}${enInserto ? '' : ' · ' + Math.floor(año)}`;
      const c = document.getElementById('v-cabeza'); if (c) c.style.left = `${V.t / dur() * 100}%`;
    },
  };
  if (V.ep) sel.value = V.ep;
  return V;
}
