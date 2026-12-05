// «Piezas» del visor: una pieza del catálogo sola (src/catalogo/), sin la villa ni la iglesia, con la cámara en
// perspectiva que gira alrededor de ella, la luz de una hora del día y sus ajustes (la edad, la pose, la estación…). Se
// arma en un momento, así que sirve para iterar: con `npm run dev`, cada cambio en el código recarga el visor en la
// misma pieza (#pieza-lope), y `npm run mirar -- "#pieza-lope"` saca su foto. Los objetos del taller (los de cómo se
// construye y los muestrarios) no pasan por aquí: los muestra el taller (taller.ts), con su reloj.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { U, Kind, sesgo } from '../motor/material';
import { BG, canvas, scene } from '../motor/render';
import { Builder, Mx } from '../motor/geometria';
import { V3 } from '../motor/util';
import { LUZ, aplicarAspecto, atmosfera, leerLuz, sombraFija, sombraPara } from '../serie/apariencia';
import { LUCES } from '../serie/luces';
import { renderPersp } from './perspectiva';
import type { Pieza, Valores, Ajuste } from '../catalogo';

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const CIELO = '#cfd9e3';

export interface Piezas {
  activo: boolean; pieza: Pieza | null; valores: Valores; luz: string;
  activar(v: boolean): void;
  mostrar(p: Pieza, valores?: Valores): void;
  cuadro(dt: number): void;
  camara: THREE.PerspectiveCamera;
  medir(ox: number, oy: number, w: number, h: number, aw: number, ah: number): void;
  describir(): string;            // lo que se mira, en una línea, para un comentario
}

export function armarPiezas(): Piezas {
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 3000);
  const ctl = new OrbitControls(cam, canvas); ctl.enabled = false; ctl.enableDamping = true; ctl.dampingFactor = 0.1;
  const raiz = new THREE.Group(); raiz.visible = false; scene.add(raiz);
  let suelo: THREE.Mesh | null = null, obj: THREE.Object3D | null = null, seg = 0, gira = false;
  let base: Record<string, string | number | boolean> = {};
  const lienzo = { w: 1, h: 1, aw: 1, ah: 1 };          // el lienzo y el lugar libre donde se ve (area.ts), en píxeles
  let ocultos: [THREE.Object3D, boolean][] = [];
  const P: Piezas = {
    activo: false, pieza: null, valores: {}, luz: 'mañana', camara: cam,
    activar(v) {
      if (v === P.activo) return;
      P.activo = v; ctl.enabled = v;
      if (v) {
        // solo la pieza: lo demás de la escena se esconde (y vuelve como estaba al salir), salvo las luces
        ocultos = scene.children.filter((c) => c !== raiz && !(c as THREE.Light).isLight).map((c) => [c, c.visible]);
        for (const [c] of ocultos) c.visible = false;
        base = leerLuz(); ponerLuz(P.luz);
        U.uTime.value = 1500; U.uCut.value = 0; U.uSec.value = 0; U.uPocheTinte.value = 0; U.uSecPieza.value = 0;
      } else {
        for (const [c, vis] of ocultos) c.visible = vis;
        ocultos = [];
        for (const k of LUZ) aplicarAspecto(k, base[k]);
        sombraFija(); atmosfera(cam, cam.position, 0, null);
      }
      raiz.visible = v;
    },
    mostrar(p, valores) {
      P.pieza = p; P.valores = { ...Object.fromEntries(p.ajustes.map((a) => [a.id, a.def])), ...(valores ?? {}) };
      if (p.luz) P.luz = p.luz;
      armar(true); barra(); ponerLuz(P.luz);
    },
    cuadro(dt) {
      seg += dt;
      if (obj && P.pieza?.animar) P.pieza.animar(obj, seg, P.valores);
      if (gira) { const d = cam.position.clone().sub(ctl.target); d.applyAxisAngle(new V3(0, 1, 0), dt * 0.35); cam.position.copy(ctl.target).add(d); }
      ctl.update();
      sesgo(); renderPersp(cam);
    },
    medir(ox, oy, w, h, aw, ah) { Object.assign(lienzo, { w, h, aw, ah }); cam.aspect = w / h; cam.setViewOffset(w, h, ox, oy, w, h); cam.updateProjectionMatrix(); },
    describir() {
      const p = P.pieza; if (!p) return '';
      const aj = p.ajustes.map((a) => `${a.nombre.toLowerCase()} ${P.valores[a.id]}`).join(', ');
      return `${p.nombre}${aj ? ' · ' + aj : ''} · luz ${P.luz}`;
    },
  };

  // ---------- armar ----------
  function armar(encuadre: boolean) {
    const p = P.pieza; if (!p?.armar) return;
    if (obj) { raiz.remove(obj); obj = null; }
    obj = p.armar(P.valores); raiz.add(obj);
    p.animar?.(obj, seg, P.valores);
    obj.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(obj), c = caja.getCenter(new V3()), t = caja.getSize(new V3());
    // el suelo: un disco del color que pide la pieza, un poco más ancho que ella
    const r = Math.max(2.5, Math.hypot(t.x, t.z) * 0.9);
    if (suelo) raiz.remove(suelo);
    const b = new Builder(); b.add(new THREE.CylinderGeometry(1, 1, 0.06, 64), Mx(0, -0.03, 0, r, 1, r), { color: p.suelo ?? 0xd9c39a, kind: p.suelo ? Kind.Pasto : Kind.Tierra });
    suelo = b.mesh(); suelo.receiveShadow = true; raiz.add(suelo);
    sombraPara(c, Math.max(4, r * 2.2));
    if (encuadre) {
      // de frente y un poco de lado, a la altura de los ojos de quien mira algo de su tamaño
      // (que entre entera en el lugar libre, que es más chico que el lienzo: a lo alto y a lo ancho)
      const R = Math.max(0.6, t.length() / 2), tv = Math.tan(cam.fov * Math.PI / 360), th = tv * lienzo.w / lienzo.h;
      const d = Math.max(R / tv * lienzo.h / lienzo.ah, R / th * lienzo.w / lienzo.aw) * 1.05;
      const el = (t.y < 3 ? 6 : 14) * Math.PI / 180, az = 28 * Math.PI / 180;
      ctl.target.copy(c); cam.position.copy(c).add(new V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d));
      cam.near = Math.max(0.02, d / 200); cam.far = d * 40; cam.updateProjectionMatrix(); ctl.update();
    }
  }
  function ponerLuz(nombre: string) {
    if (!P.activo) return;
    P.luz = nombre; const L = LUCES[nombre] ?? {};
    for (const k of LUZ) aplicarAspecto(k, (L as Record<string, string | number>)[k] ?? base[k]);
    BG.set(String(L.fondo ?? CIELO));
    atmosfera(cam, ctl.target, 0, null);
  }

  // ---------- la barra: los ajustes de la pieza, la luz y la cámara ----------
  function control(a: Ajuste): HTMLElement {
    const f = document.createElement('label'); f.className = 'aj';
    const n = document.createElement('span'); n.className = 'mut'; n.textContent = a.nombre;
    const cambio = (v: string | number) => { P.valores[a.id] = v; if (a.rearma) armar(false); };
    if (a.tipo === 'lista') {
      const s = document.createElement('select');
      for (const o of a.opciones) { const op = document.createElement('option'); op.value = op.textContent = o; s.appendChild(op); }
      s.value = String(P.valores[a.id]); s.onchange = () => cambio(s.value);
      f.append(n, s);
    } else {
      const i = document.createElement('input'); Object.assign(i, { type: 'range', min: String(a.min), max: String(a.max), step: String(a.paso), value: String(P.valores[a.id]) });
      const v = document.createElement('span'); v.className = 'v'; v.textContent = `${P.valores[a.id]}${a.unidad ? ' ' + a.unidad : ''}`;
      i.oninput = () => { v.textContent = `${i.value}${a.unidad ? ' ' + a.unidad : ''}`; P.valores[a.id] = +i.value; };
      i.onchange = () => cambio(+i.value);
      f.append(n, i, v);
    }
    return f;
  }
  function barra() {
    const p = P.pieza; if (!p) return;
    $('p-cab').innerHTML = `<span class="t">${esc(p.nombre)}</span> <span class="mut">· ${esc(p.grupo)} · se arma en <code>${esc(p.archivo)}</code></span>${p.nota ? `<p>${esc(p.nota)}</p>` : ''}`;
    const fila = $('p-aj'); fila.replaceChildren(...p.ajustes.map(control));
    const luz = document.createElement('label'); luz.className = 'aj';
    const sl = document.createElement('select');
    for (const k of Object.keys(LUCES)) { const op = document.createElement('option'); op.value = op.textContent = k; sl.appendChild(op); }
    sl.value = P.luz; sl.onchange = () => ponerLuz(sl.value);
    luz.append(Object.assign(document.createElement('span'), { className: 'mut', textContent: 'Luz' }), sl);
    const g = document.createElement('button'); g.textContent = 'Girar'; g.title = 'Que la cámara gire despacio alrededor';
    g.setAttribute('aria-pressed', String(gira)); g.onclick = () => { gira = !gira; g.setAttribute('aria-pressed', String(gira)); };
    const e = document.createElement('button'); e.textContent = 'Encuadrar'; e.title = 'Volver a la vista de partida'; e.onclick = () => armar(true);
    fila.append(luz, g, e);
  }
  return P;
}
