// La entrada del video (serie.html). Arma la misma escena que la web, sin interfaz ni reloj propio, y dibuja cuadros
// fijos cuando se los pide scripts/video.mjs: `__serie.dibujar(episodio, plano, n)` dibuja el cuadro n, con sus textos
// encima (cuadro.ts), y le pasa sus bytes a Node con `__mandarCuadro`, que expone video.mjs y los manda a ffmpeg.
// `__serie.guia()` da la interfaz de Instagram en un PNG transparente, para revisar el encuadre.
import * as THREE from 'three';
import { E } from '../estado';
import { U, sesgo } from '../motor/material';
import { BG, renderer } from '../motor/render';
import { construirObra } from '../obra';
import { construirGrua, updCrane } from '../vida/grua';
import { construirAmbiente, updCarts, updHens, updSmoke } from '../vida/ambiente';
import { crearTrabajadores, updWorker, workers } from '../vida/trabajadores';
import { construirSillar } from '../cerca/sillar';
import { construirBoveda } from '../cerca/boveda';
import { construirTejadoDetalle } from '../cerca/tejado';
import { poner } from './camara';
import { ASPECTO, dibujarCuadro, tinta } from './tinta';
import { ELEGIDO, LUZ, aplicarAspecto, atmosfera, leerLuz, sombraPara } from './apariencia';
import { EPISODIOS, Escena, FPS, Plano, cuadros } from './episodios';
import { construirIglesia } from './iglesia';
import { verGente } from './gente';
import { vida, vivir } from './vida';
import { Builder } from '../motor/geometria';
import { dynamic, scene } from '../motor/render';
import { OBJETOS } from '../objetos';
import type { Objeto } from '../objetos/tipos';
import { fuentesListas, guiaPNG, rotular } from './cuadro';

// Dos escenas posibles, una por página: la obra de la web o la maqueta de la iglesia de la serie terminada. Se arma la
// que pide el primer plano que se dibuja.
// Un objeto del taller (un inserto) va en la página de la maqueta: se arma la maqueta y, aparte, el objeto.
let armada: Escena | null = null, maqueta: THREE.Object3D | null = null;
const insertos = new Map<string, { o: Objeto; m: THREE.Object3D }>();
function armar(escena: Escena) {
  if (escena === 'objeto') escena = 'maqueta';
  if (armada === escena) return;
  if (armada) throw new Error(`esta página ya armó «${armada}»; «${escena}» va en otra`);
  armada = escena;
  if (escena === 'maqueta') {
    // la maqueta en un episodio: con la tierra de alrededor, la gente que anda y el cielo de fondo
    maqueta = construirIglesia(); if (maqueta.userData.tierra) maqueta.userData.tierra.visible = true;
    vida.visible = true; BG.set('#d6e2ec');
    return;
  }
  // El mismo orden que src/main.ts: el azar de la escena es una sola secuencia, así que este orden fija cómo se ve.
  // Los detalles de la web se arman aunque no se miren, para que la gente salga con los mismos colores.
  construirObra();
  construirGrua();
  construirAmbiente();
  const detalles = [construirSillar(), construirBoveda()];
  crearTrabajadores();
  detalles.push(construirTejadoDetalle());
  for (const D of detalles) D.group.visible = false;
}

BG.set('#1e1e2e');                      // Catppuccin Mocha, el fondo de la pieza en modo oscuro
// el aspecto que Nico eligió en el visor (src/serie/apariencia.ts): la luz, la sombra y el contorno. El ancho del
// contorno va en píxeles del cuadro al doble: el de la web (1,25 en el visor) son 5.
for (const [id, v] of Object.entries(ELEGIDO)) aplicarAspecto(id, v);
tinta.uniforms.wid.value = Math.max(1, Math.round(4 * (typeof ELEGIDO.ancho === 'number' ? ELEGIDO.ancho : 1.25)));
const BASE_LUZ = leerLuz();             // la luz elegida: cada plano pone la suya encima
E.playing = false; E.det = null; E.detLinger = null;
const cam = new THREE.PerspectiveCamera(30, ASPECTO, 1, 1000);

// pone la obra, la gente y la cámara en el instante s del plano
function estado(p: Plano, s: number) {
  const t = p.obra(s), a = p.gente(s);
  E.t = t; E.a = a;
  U.uTime.value = t; U.uSettle.value = -1e9; U.uTime2.value = 0; U.uHide.value = 0; U.uDet.value = 0; U.uCut.value = 0;
  if ((p.escena ?? 'obra') === 'obra') {
    for (const w of workers) updWorker(w, t, a);
    updCrane(t, a, 1 / FPS); updCarts(t, a); updSmoke(t, a); updHens(t, a);
  } else {
    // el inserto, solo y sobre el fondo de la pieza; o la maqueta, con cada uno en sus años y la vida en segundos
    const id = p.escena === 'objeto' ? p.objeto ?? '' : '';
    for (const [k, r] of insertos) r.m.visible = k === id;
    if (id && !insertos.has(id)) { const o = OBJETOS.find((x) => x.id === id)!; const b = new Builder(); o.construir(b); const m = b.mesh(); if (o.partes) m.add(...o.partes()); scene.add(m); insertos.set(id, { o, m }); }
    if (maqueta) maqueta.visible = !id;
    dynamic.visible = !id; BG.set((p.luz?.fondo as string) ?? (id ? '#1e1e2e' : '#d6e2ec')); U.uPocheTinte.value = id ? 1 : 0; U.uSecPieza.value = id ? 1 : 0;
    if (id) insertos.get(id)!.o.animar?.(t, a, p.lluvia?.(s));
    else { verGente(t, ['niños']); vivir(a, t, p.animo); }
  }
  for (const k of LUZ) aplicarAspecto(k, (p.luz as any)?.[k] ?? BASE_LUZ[k]);   // la luz del plano, sobre la elegida
  const k = p.camara(s); poner(cam, k); sombraPara(k.mira, k.ancho, Number(p.luz?.sombraAbarca ?? 1.3));
  atmosfera(cam, k.mira, k.ancho, (p.escena ?? 'obra') === 'maqueta' ? BG : null, p.luz);
}

// La grúa de la web suaviza el paso de sus hombres con el cuadro anterior. Para que el cuadro n salga siempre igual,
// un plano se dibuja en orden desde su comienzo; si se pide otro cuadro, se repasa el plano hasta ahí sin dibujar.
let ultimo = { clave: '', n: -1 };
function plano(ep: string, nombre: string) {
  const p = (EPISODIOS[ep] || []).find((q) => q.nombre === nombre);
  if (!p) throw new Error(`no hay plano «${nombre}» en «${ep}»`);
  return p;
}
async function dibujar(ep: string, nombre: string, n: number, mandar = true) {
  const p = plano(ep, nombre), clave = ep + '/' + nombre;
  armar(p.escena ?? 'obra');
  if (ultimo.clave !== clave || n !== ultimo.n + 1) for (let k = 0; k < n; k++) estado(p, k / FPS);
  estado(p, n / FPS); ultimo = { clave, n };
  const textos = rotular(p.textos?.(n / FPS) ?? []);
  sesgo(); const px = dibujarCuadro(cam, textos);
  if (mandar) await (window as any).__mandarCuadro(n, await base64(px));
  return px;
}
// el cuadro en base64, para pasarlo por la función expuesta; con FileReader sale más rápido que armarlo a mano
const base64 = (px: Uint8Array<ArrayBuffer>) => new Promise<string>((ok) => {
  const r = new FileReader(); r.onload = () => { const s = r.result as string; ok(s.slice(s.indexOf(',') + 1)); };
  r.readAsDataURL(new Blob([px]));
});
async function huella(ep: string, nombre: string, n: number) {
  const px = await dibujar(ep, nombre, n, false);
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', px));
  return Array.from(h, (b) => b.toString(16).padStart(2, '0')).join('');
}
const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
(window as any).__serie = {
  listo: false,                           // hasta que estén las letras
  guia: guiaPNG,
  gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
  planos: (ep: string) => (EPISODIOS[ep] || []).map((p) => ({ nombre: p.nombre, cuadros: cuadros(p) })),
  dibujar, huella,
};
fuentesListas.then(() => { (window as any).__serie.listo = true; });
