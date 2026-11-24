// El enlace a una vista: todo lo que hace falta para abrir el visor exactamente como se está mirando, en la dirección.
// El botón «Enlace» lo copia; al abrir, el visor lo lee y se pone ahí, quieto.
//
//   ?t=1462.5                         el año (o, en el taller, la hora del objeto; en la conversación, el segundo)
//   &taller=dovela                    el objeto o la parte del taller
//   &conv=1                           la conversación
//   &video=e0&t=12.5&guia=1           un episodio en el cuadro de Instagram, en ese segundo, con la interfaz encima
//   &corte=2                          ver adentro: 1 planta, 2 sección
//   &cam=50,52,6.2,-0.5,0.4,0.9       la cámara: rumbo y altura en grados, acercamiento, y el punto que mira
//   &aspecto={...}                    lo movido en el panel «Render», si se movió algo
//
// Dentro del Artifact la dirección no se puede compartir: el enlace apunta a la página pública.
import type * as THREE from 'three';

const PUBLICA = 'https://nicolasrivasabud.com/piezas/iglesia-en-obra/';
const r = (x: number, d = 2) => +x.toFixed(d);

export interface Vista {
  conv: () => { activa: boolean; t: number };
  taller: () => { activo: boolean; sel: string; t: number };
  video: () => { activo: boolean; ep: string; t: number; guia: boolean };
  año: () => number;
  corte: () => number;
  camara: { position: THREE.Vector3; zoom: number };
  objetivo: THREE.Vector3;
  aspecto: () => Record<string, unknown>;
  // para ponerse en una vista
  ponerConv: (t: number) => void;
  ponerTaller: (id: string, t: number | null) => void;
  ponerVideo: (ep: string, t: number, guia: boolean) => void;
  ponerAño: (t: number) => void;
  ponerCorte: (n: number) => void;
  ponerCamara: (o: { az: number; el: number; zoom: number; mira: [number, number, number] }) => void;
  ponerAspecto: (c: Record<string, unknown>) => void;
}

export function enlaceDe(v: Vista): string {
  const p = new URLSearchParams(), c = v.conv(), tl = v.taller(), vd = v.video();
  if (vd.activo) {
    p.set('video', vd.ep); p.set('t', String(r(vd.t))); if (vd.guia) p.set('guia', '1');
    const a = v.aspecto(); if (Object.keys(a).length) p.set('aspecto', JSON.stringify(a));
    return base() + '?' + p.toString();
  }
  if (c.activa) { p.set('conv', '1'); p.set('t', String(r(c.t))); }
  else if (tl.activo) { p.set('taller', tl.sel); p.set('t', String(r(tl.t))); }
  else p.set('t', String(r(v.año(), 3)));
  if (v.corte()) p.set('corte', String(v.corte()));
  if (!c.activa) {
    const d = v.camara.position.clone().sub(v.objetivo), n = d.length();
    const az = Math.atan2(d.z, d.x) * 180 / Math.PI, el = Math.asin(d.y / n) * 180 / Math.PI;
    p.set('cam', [r(az, 1), r(el, 1), r(v.camara.zoom), r(v.objetivo.x), r(v.objetivo.y), r(v.objetivo.z)].join(','));
  }
  const a = v.aspecto();
  if (Object.keys(a).length) p.set('aspecto', JSON.stringify(a));
  return base() + '?' + p.toString();
}
function base() {
  const aca = /^https?:$/.test(location.protocol) && (location.hostname === 'localhost' || location.hostname.endsWith('nicolasrivasabud.com'));
  return aca ? location.origin + location.pathname : PUBLICA;
}

// lee la dirección al abrir y se pone en esa vista; devuelve true si había algo que leer
export function abrirEnlace(v: Vista): boolean {
  const p = new URLSearchParams(location.search);
  const num = (k: string) => { const x = p.get(k); return x !== null && x !== '' && isFinite(+x) ? +x : null; };
  let algo = false;
  try { const a = p.get('aspecto'); if (a) { v.ponerAspecto(JSON.parse(a)); algo = true; } } catch { /* aspecto ilegible: se ignora */ }
  if (p.get('conv') === '1') { v.ponerConv(num('t') ?? 0); return true; }
  if (p.get('video')) { v.ponerVideo(p.get('video')!, num('t') ?? 0, p.get('guia') === '1'); return true; }
  const id = p.get('taller');
  if (id) { v.ponerTaller(id, num('t')); algo = true; }
  else if (num('t') !== null) { v.ponerAño(num('t')!); algo = true; }
  const corte = num('corte'); if (corte) { v.ponerCorte(corte); algo = true; }
  const cam = (p.get('cam') || '').split(',').map(Number);
  if (cam.length === 6 && cam.every(isFinite)) { v.ponerCamara({ az: cam[0], el: cam[1], zoom: cam[2], mira: [cam[3], cam[4], cam[5]] }); algo = true; }
  return algo;
}
