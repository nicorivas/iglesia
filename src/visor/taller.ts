// El taller del visor: un objeto solo, sin la iglesia alrededor, con su propio reloj, para ver y repasar cómo se
// construye. Muestra los objetos de detalle (src/objetos/, cada uno con sus pasos: en «Piezas», donde se eligen de la
// lista) y cada parte de la iglesia y de la villa (los elementos de S, con sus años: en «La obra», con «Una parte», que
// se suman cuando la iglesia ya está armada). «Ver adentro» sigue sirviendo: la sección pasa por el objeto, y lo
// cortado toma el color de cada pieza, para leer las caras, el relleno y el cimiento. Cuál mirar lo dice la dirección
// (main.ts): #pieza-muro.
import * as THREE from 'three';
import { Builder } from '../motor/geometria';
import { U } from '../motor/material';
import { camera, controls, dynamic, scene } from '../motor/render';
import { V3 } from '../motor/util';
import { OBJETOS } from '../objetos';
import type { Objeto, Paso } from '../objetos/tipos';

interface Entrada {
  id: string; nombre: string; grupo: 'Cómo se construye' | 'La iglesia' | 'La villa';
  objeto?: Objeto; parte?: THREE.Object3D;
  desde: number; hasta: number; unidad: string; porUnidad: number; pasos: Paso[];
  centro: THREE.Vector3; radio: number; corte?: number;
}
const $ = (id: string) => document.getElementById(id) as HTMLElement;
const COLORES = ['#f5e0dc', '#f38ba8', '#fab387', '#f9e2af', '#a6e3a1', '#94e2d5', '#89b4fa', '#cba6f7'];
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));

export function armarTaller(alEntrar: () => void) {
  // ---------- qué se puede mirar ----------
  const E: Entrada[] = OBJETOS.map((o) => ({ id: o.id, nombre: o.nombre, grupo: 'Cómo se construye', objeto: o, desde: 0, hasta: o.duracion, unidad: o.unidad, porUnidad: o.porUnidad,
    pasos: o.pasos, centro: o.centro, radio: o.radio, corte: o.corte }));
  const partes: THREE.Object3D[] = [];
  // las partes de la iglesia y de la villa, cuando la iglesia ya está armada (la primera vez que se entra a «La obra»)
  function agregarPartes(iglesia: THREE.Object3D) {
    if (partes.length) return;
    partes.push(...iglesia.children.filter((m) => m.userData.elemento));
    partes.sort((a, b) => (a.userData.desde ?? -1e4) - (b.userData.desde ?? -1e4));
    for (const m of partes) {
      const u = m.userData, caja = u.caja as THREE.Box3, centro = caja.getCenter(new V3()), radio = Math.max(2, caja.getSize(new V3()).length() / 2);
      const desde = u.desde ?? 1500, hasta = u.hasta ?? 1500;
      E.push({ id: u.elemento, nombre: u.nombre, grupo: String(u.elemento).startsWith('villa') || u.elemento === 'terreno' ? 'La villa' : 'La iglesia', parte: m,
        desde: Math.max(1190, desde - 0.3), hasta: Math.min(1500, hasta + 0.3), unidad: 'año', porUnidad: 1, pasos: [], centro, radio });
    }
    llenar();
  }
  const mallas = new Map<string, THREE.Mesh>();      // las de los objetos de detalle, armadas la primera vez que se miran
  const mallaDe = (o: Objeto) => {
    let m = mallas.get(o.id);
    if (!m) { const b = new Builder(); o.construir(b); m = b.mesh(); m.visible = false; scene.add(m); mallas.set(o.id, m); if (o.partes) m.add(...o.partes()); }
    return m;
  };

  let segundos = 0;                                  // el tiempo de verdad, para lo que se mueve siempre (la lluvia)
  // ---------- el estado ----------
  const T = { activo: false, sel: E[0], t: E[0].hasta, corre: false, antes: null as null | { target: THREE.Vector3; pos: THREE.Vector3; zoom: number } };
  const vel = () => T.sel.objeto ? T.sel.objeto.velocidad : Math.max(0.5, (T.sel.hasta - T.sel.desde) / 14);   // una parte de la iglesia, en unos 14 s

  function mostrar() {
    for (const m of partes) m.visible = !T.activo || m === T.sel.parte;
    for (const [id, m] of mallas) m.visible = T.activo && T.sel.objeto?.id === id;
    if (T.activo && T.sel.objeto) mallaDe(T.sel.objeto).visible = true;
    dynamic.visible = !T.activo;
    U.uPocheTinte.value = T.activo ? 1 : 0;
    U.uSecPieza.value = T.activo && T.sel.objeto ? 1 : 0;    // los objetos se cortan por piezas enteras
  }
  function encuadrar() {
    const v = T.sel.objeto?.vista, rad = Math.PI / 180;
    const dir = v ? new V3(Math.cos(v.el * rad) * Math.cos(v.az * rad), Math.sin(v.el * rad), Math.cos(v.el * rad) * Math.sin(v.az * rad)) : camera.position.clone().sub(controls.target).normalize();
    controls.target.copy(T.sel.centro); camera.position.copy(T.sel.centro).addScaledVector(dir, 200);
    camera.zoom = Math.min(controls.maxZoom, Math.max(controls.minZoom, Math.min(camera.top, camera.right) / (T.sel.radio * 1.45)));
    camera.updateProjectionMatrix(); controls.update();
  }
  function elegir(id: string, encuadre = true) {
    T.sel = E.find((e) => e.id === id) ?? E[0];
    T.t = T.sel.hasta; T.corre = false;
    sel.value = T.sel.id; document.body.classList.toggle('taller-objeto', !!T.sel.objeto);
    pista(); mostrar(); if (encuadre) encuadrar(); ficha();
  }
  function activar(v: boolean) {
    if (v === T.activo) return;
    if (v) { alEntrar(); T.antes = { target: controls.target.clone(), pos: camera.position.clone(), zoom: camera.zoom }; }
    T.activo = v; document.body.classList.toggle('taller', v); $('taller-b').setAttribute('aria-pressed', String(v && !T.sel.objeto));
    // en el taller se puede acercar hasta una cara (los personajes); afuera, el tope de siempre
    controls.maxZoom = v ? 160 : 12;
    window.dispatchEvent(new Event('resize'));        // la barra cambia de alto, y la escena se centra según ella
    mostrar();
    if (v) { encuadrar(); pista(); ficha(); }
    else {
      if (T.antes) { controls.target.copy(T.antes.target); camera.position.copy(T.antes.pos); camera.zoom = T.antes.zoom; camera.updateProjectionMatrix(); controls.update(); }
    }
  }

  // ---------- la barra del taller: qué mirar, reproducir, la pista con los pasos y la ficha ----------
  // el selector de la barra: solo las partes de la iglesia y de la villa (los objetos se eligen en la lista de «Piezas»)
  const sel = $('t-sel') as HTMLSelectElement;
  function llenar() {
    sel.replaceChildren();
    for (const g of ['La iglesia', 'La villa'] as const) {
      const og = document.createElement('optgroup'); og.label = g;
      for (const e of E.filter((x) => x.grupo === g)) {
        const o = document.createElement('option'); o.value = e.id;
        o.textContent = `${e.nombre}${e.parte?.userData.desde != null ? ` · ${Math.floor(e.parte.userData.desde)}–${Math.floor(e.parte.userData.hasta)}` : ''}`;
        og.appendChild(o);
      }
      if (og.children.length) sel.appendChild(og);
    }
    sel.value = T.sel.id;
  }
  sel.onchange = () => elegir(sel.value);
  const boton = $('t-play');
  const jugar = (v: boolean) => { T.corre = v; if (v && T.t >= T.sel.hasta - 1e-3) T.t = T.sel.desde; boton.textContent = v ? '⏸' : '▶'; };
  boton.onclick = () => jugar(!T.corre);
  const tp = $('t-pista');
  const pos = (t: number) => (t - T.sel.desde) / Math.max(1e-6, T.sel.hasta - T.sel.desde);
  // los pasos de la secuencia (sin «detalle») son tramos de la pista; los detalles, marcas encima
  function pista() {
    tp.innerHTML = '<div class="base"></div>';
    const seq = T.sel.pasos.filter((p) => !p.detalle), det = T.sel.pasos.filter((p) => p.detalle);
    seq.forEach((p, k) => {
      const d = document.createElement('div'); d.className = 'tramo'; d.dataset.t = String(p.desde); d.title = p.nombre;
      d.style.left = `${pos(p.desde) * 100}%`; d.style.width = `${(pos(p.hasta) - pos(p.desde)) * 100}%`; d.style.background = COLORES[k % COLORES.length];
      tp.appendChild(d);
    });
    for (const p of det) {
      const d = document.createElement('div'); d.className = 'marca'; d.dataset.t = String(p.desde); d.title = p.nombre;
      d.style.left = `${pos(p.desde) * 100}%`; tp.appendChild(d);
    }
    const cab = document.createElement('div'); cab.className = 'cabeza'; cab.id = 't-cabeza'; tp.appendChild(cab);
  }
  let arrastra = false;
  const tDe = (ev: PointerEvent) => { const r = tp.getBoundingClientRect(); return T.sel.desde + (T.sel.hasta - T.sel.desde) * Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)); };
  tp.addEventListener('pointerdown', (ev) => {
    arrastra = true; tp.setPointerCapture(ev.pointerId); jugar(false);
    const t = (ev.target as HTMLElement).dataset?.t; T.t = t ? +t : tDe(ev);
  });
  tp.addEventListener('pointermove', (ev) => { if (arrastra && ev.buttons) T.t = tDe(ev); });
  tp.addEventListener('pointerup', () => { arrastra = false; });
  let mostrado = '';
  const fuente = (p: Paso) => p.fuente ? ` <span class="mut">Fuente: ${esc(p.fuente)}.</span>` : '';
  function ficha() {
    const s = T.sel, t = T.t;
    // las esperas abreviadas cuentan sus días de verdad
    const dia = (x: number) => x / s.porUnidad + (s.objeto?.saltos ?? []).reduce((a, z) => a + (z.dias - (z.hasta - z.desde) / s.porUnidad) * Math.min(1, Math.max(0, (x - z.desde) / (z.hasta - z.desde))), 0);
    const n = Math.ceil(dia(s.hasta));
    $('t-hora').textContent = s.objeto ? `${s.unidad} ${Math.min(n, Math.floor(dia(t)) + 1)} de ${n}` : String(Math.floor(t));
    const cab = document.getElementById('t-cabeza'); if (cab) cab.style.left = `${pos(t) * 100}%`;
    const seq = s.pasos.filter((p) => !p.detalle && t >= p.desde - 1e-6).pop(), det = s.pasos.filter((p) => p.detalle && t >= p.desde && t < p.hasta);
    const clave = s.id + '|' + (seq?.nombre ?? '') + '|' + det.map((p) => p.nombre).join(',');
    if (clave === mostrado) return;
    mostrado = clave;
    let h = '';
    if (!s.objeto) h = `<span class="t">${esc(s.nombre)}</span> <span class="mut">· ${s.parte?.userData.desde != null ? `${Math.floor(s.parte.userData.desde)}–${Math.floor(s.parte.userData.hasta)}` : 'siempre'}</span><p class="mut">Una parte de la iglesia, sola, con los años en que se hace.</p>`;
    else if (seq) h = `<span class="t">${esc(seq.nombre)}</span> <span class="mut">· ${esc(s.nombre)}</span><p>${esc(seq.texto)}${fuente(seq)}</p>`;
    for (const p of det) h += `<p><span class="t">${esc(p.nombre)}.</span> ${esc(p.texto)}${fuente(p)}</p>`;
    $('t-ficha').innerHTML = h;
  }
  const irPaso = (d: number) => {
    const ts = [...new Set(T.sel.pasos.map((p) => p.desde))].sort((a, b) => a - b);
    if (!ts.length) { T.t = d > 0 ? T.sel.hasta : T.sel.desde; return; }
    T.t = d > 0 ? ts.find((x) => x > T.t + 1e-3) ?? T.sel.hasta : [...ts].reverse().find((x) => x < T.t - 0.05) ?? T.sel.desde;
  };

  return {
    get activo() { return T.activo; },
    get sel() { return T.sel.id; },
    get t() { return T.t; },
    activar, elegir, agregarPartes, jugar,
    // la primera parte de la iglesia (para «Una parte» de la obra)
    primeraParte: () => E.find((e) => e.parte)?.id ?? null,
    ir(t: number) { jugar(false); T.t = Math.min(T.sel.hasta, Math.max(T.sel.desde, t)); },    // para las capturas de prueba
    // las teclas del taller; devuelve true si la usó
    tecla(ev: KeyboardEvent) {
      if (!T.activo) return false;
      if (ev.key === ' ') { jugar(!T.corre); ev.preventDefault(); return true; }
      if (ev.key === 'ArrowRight') { jugar(false); irPaso(1); return true; }
      if (ev.key === 'ArrowLeft') { jugar(false); irPaso(-1); return true; }
      if (ev.key === 'Escape') { activar(false); return true; }
      return false;
    },
    // avanza el reloj y devuelve el tiempo que va al sombreador
    cuadro(dt: number) {
      if (T.corre) { T.t = Math.min(T.sel.hasta, T.t + dt * vel()); if (T.t >= T.sel.hasta) jugar(false); }
      segundos += dt; T.sel.objeto?.animar?.(T.t, segundos);
      ficha();
      return T.t;
    },
    // la sección: de través por el objeto si dice dónde (x = corte), si no por su centro, del lado de la cámara
    seccion(d: THREE.Vector3): { nx: number; nz: number; D: number } {
      const s = T.sel;
      if (s.corte != null) { const g = Math.sign(d.x) || 1; return { nx: g, nz: 0, D: s.corte * g }; }
      const lon = Math.abs(d.z) >= Math.abs(d.x), g = Math.sign(lon ? d.z : d.x) || 1;
      return { nx: lon ? 0 : g, nz: lon ? g : 0, D: (lon ? s.centro.z : s.centro.x) * g };
    },
  };
}
