// El panel «Render» del visor (tecla R): la luz, la sombra, el contorno y el color, con deslizadores que cambian la
// imagen al tiro, para elegir cómo se ve la serie. Parte del aspecto elegido (src/serie/apariencia.ts); «Original» vuelve
// a los valores de la web. Lo que se mueve queda en este navegador; «Copiar» lo da como texto, y en la web (el Artifact)
// «Guardar» lo deja donde Claude lo puede leer, para fijarlo después en el código. Lo copiado y lo guardado se mide
// contra la web, así se lee igual aunque el aspecto elegido cambie.
import * as THREE from 'three';
import { BG, GR, fill, scene, sun } from '../motor/render';
import { E } from '../estado';
import { tintaP } from './perspectiva';
import { ELEGIDO, Valor, aplicarAspecto } from '../serie/apariencia';

interface Param { id: string; grupo: string; nombre: string; ori: Valor; def: Valor; min?: number; max?: number; paso?: number; dec?: number; aplicar: (v: any) => void }
export interface Contexto { fondo: THREE.Color; cielo: THREE.Color; enConv: () => boolean; alAnchar: () => void }
// el ancho del contorno, en píxeles de pantalla (el visor lo usa al medir la ventana)
export const AJ = { ancho: 1.25 };

const CLAVE = 'iglesia.visor.render', FIRMA = JSON.stringify(ELEGIDO);
const $ = (id: string) => document.getElementById(id) as HTMLElement;
const hex = (c: THREE.Color) => '#' + c.getHexString();
const grados = (r: number) => r * 180 / Math.PI;   // exacto: «Original» vuelve justo a lo de la web

export function armarAjustes(ctx: Contexto) {
  const hemi = scene.children.find((o) => (o as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight;
  const R = sun.position.length();
  // cada parámetro: su valor en la web (ori), con qué parte el visor (def: el elegido, o el de la web) y cómo se aplica
  type Fila = Omit<Param, 'def' | 'aplicar'> & { aplicar?: (v: any) => void };
  const escena = (id: string) => (v: any) => { aplicarAspecto(id, v); };
  const F: Fila[] = [
    { id: 'solFuerza', grupo: 'Luz', nombre: 'Sol · fuerza', ori: sun.intensity, min: 0, max: 6, paso: 0.05, dec: 2 },
    { id: 'solColor', grupo: 'Luz', nombre: 'Sol · color', ori: hex(sun.color) },
    { id: 'solRumbo', grupo: 'Luz', nombre: 'Sol · rumbo', ori: grados(Math.atan2(sun.position.z, sun.position.x)), min: 0, max: 360, paso: 1, dec: 0 },
    { id: 'solAltura', grupo: 'Luz', nombre: 'Sol · altura', ori: grados(Math.asin(sun.position.y / R)), min: 5, max: 89, paso: 1, dec: 0 },
    { id: 'cieloFuerza', grupo: 'Luz', nombre: 'Cielo · fuerza', ori: hemi.intensity, min: 0, max: 4, paso: 0.05, dec: 2 },
    { id: 'cieloArriba', grupo: 'Luz', nombre: 'Cielo · color', ori: hex(hemi.color) },
    { id: 'cieloSuelo', grupo: 'Luz', nombre: 'Rebote del suelo', ori: hex(hemi.groundColor) },
    { id: 'relleno', grupo: 'Luz', nombre: 'Relleno · fuerza', ori: fill.intensity, min: 0, max: 2, paso: 0.05, dec: 2 },
    { id: 'rellenoColor', grupo: 'Luz', nombre: 'Relleno · color', ori: hex(fill.color) },
    { id: 'sombras', grupo: 'Sombra', nombre: 'Sombras', ori: sun.castShadow },
    { id: 'sombraBorde', grupo: 'Sombra', nombre: 'Borde de la sombra', ori: sun.shadow.radius, min: 0, max: 8, paso: 0.5, dec: 1 },
    { id: 'contorno', grupo: 'Contorno', nombre: 'Contorno', ori: true, aplicar: (v) => { E.edgesOn = v; tintaP.uniforms.on.value = v ? 1 : 0; } },
    { id: 'ancho', grupo: 'Contorno', nombre: 'Ancho', ori: AJ.ancho, min: 0.5, max: 3, paso: 0.25, dec: 2, aplicar: (v) => { AJ.ancho = v; ctx.alAnchar(); } },
    { id: 'tintaOscura', grupo: 'Contorno', nombre: 'Tinta · oscuridad', ori: +(1 - GR.inkK.value).toFixed(2), min: 0, max: 0.8, paso: 0.01, dec: 2 },
    { id: 'tintaSat', grupo: 'Contorno', nombre: 'Tinta · saturación', ori: GR.inkG.value, min: 1, max: 3, paso: 0.02, dec: 2 },
    { id: 'silueta', grupo: 'Contorno', nombre: 'Siluetas · fuerza', ori: GR.fSil.value, min: 0, max: 1, paso: 0.05, dec: 2 },
    { id: 'pliegue', grupo: 'Contorno', nombre: 'Pliegues · fuerza', ori: GR.fPlieg.value, min: 0, max: 1, paso: 0.05, dec: 2 },
    // un pliegue se dibuja donde dos caras vecinas se doblan más que este ángulo
    { id: 'pliegueAng', grupo: 'Contorno', nombre: 'Pliegues · ángulo', ori: grados(Math.acos(GR.plieg.value)), min: 10, max: 85, paso: 1, dec: 0 },
    { id: 'expo', grupo: 'Color', nombre: 'Exposición', ori: 1, min: 0.6, max: 1.6, paso: 0.01, dec: 2 },
    { id: 'contr', grupo: 'Color', nombre: 'Contraste', ori: 1, min: 0.6, max: 1.6, paso: 0.01, dec: 2 },
    { id: 'satu', grupo: 'Color', nombre: 'Saturación', ori: 1, min: 0, max: 2, paso: 0.01, dec: 2 },
    { id: 'calid', grupo: 'Color', nombre: 'Calidez', ori: 0, min: -1, max: 1, paso: 0.01, dec: 2 },
    { id: 'fondo', grupo: 'Color', nombre: 'Fondo', ori: hex(ctx.fondo), aplicar: (v) => { ctx.fondo.set(v); if (!ctx.enConv()) BG.copy(ctx.fondo); } },
    { id: 'cielo', grupo: 'Color', nombre: 'Cielo de la conversación', ori: hex(ctx.cielo), aplicar: (v) => { ctx.cielo.set(v); if (ctx.enConv()) BG.copy(ctx.cielo); } },
  ];
  const P: Param[] = F.map((f) => ({ ...f, def: f.id in ELEGIDO ? ELEGIDO[f.id] : f.ori, aplicar: f.aplicar ?? escena(f.id) }));
  const porId = new Map(P.map((p) => [p.id, p]));
  // Estilos de partida: cada uno es el aspecto elegido con unos pocos cambios. Rumbo: 0 es el este, 90 el sur, 180 el oeste.
  const ESTILOS: Record<string, Record<string, Valor>> = {
    'Elegido': {},
    'Mañana': { solRumbo: 55, solAltura: 24, solColor: '#ffe2bd', solFuerza: 2.6, cieloFuerza: 1.35, cieloArriba: '#dce6ff', calid: 0.15 },
    'Mediodía': { solRumbo: 110, solAltura: 72, solColor: '#fff8ee', solFuerza: 2.7, cieloFuerza: 1.3, relleno: 0.3, contr: 1.05 },
    'Tarde dorada': { solRumbo: 118, solAltura: 20, solColor: '#ffc987', solFuerza: 3.6, cieloFuerza: 1.05, cieloArriba: '#c8d2ff', cieloSuelo: '#8a6c55', calid: 0.3, satu: 1.08 },
    'Nublado': { solFuerza: 0.7, sombraBorde: 4, cieloFuerza: 2.6, relleno: 0.25, satu: 0.85, contr: 0.92 },
    'Grabado': { tintaOscura: 0.6, tintaSat: 1.2, ancho: 1.75, pliegueAng: 35, pliegue: 1, satu: 0.65, contr: 1.12, expo: 1.04 },
  };

  // los objetos de la escena están todavía como en la web
  const vals: Record<string, Valor> = Object.fromEntries(P.map((p) => [p.id, p.ori]));
  const filas = new Map<string, { input: HTMLInputElement | HTMLButtonElement; valor: HTMLElement; fila: HTMLElement }>();
  const fmt = (p: Param, v: Valor) => typeof v === 'number' ? v.toFixed(p.dec ?? 2) + (p.id === 'solRumbo' || p.id === 'solAltura' || p.id === 'pliegueAng' ? '°' : '') : typeof v === 'boolean' ? (v ? 'sí' : 'no') : String(v);
  // lo que difiere de la web (para copiar y guardar) o del aspecto de partida (para recordar en este navegador)
  const cambios = (base: 'ori' | 'def') => Object.fromEntries(P.filter((p) => vals[p.id] !== p[base]).map((p) => [p.id, vals[p.id]]));
  let tGuardar = 0, recordar = false;
  const guardarLocal = () => { if (!recordar) return; clearTimeout(tGuardar); tGuardar = window.setTimeout(() => { try { localStorage.setItem(CLAVE, JSON.stringify({ firma: FIRMA, cambios: cambios('def') })); } catch { /* sin almacenamiento: no se recuerda */ } }, 300); };
  function mostrar(p: Param) {
    const f = filas.get(p.id); if (!f) return;
    const v = vals[p.id];
    if (f.input instanceof HTMLButtonElement) { f.input.setAttribute('aria-pressed', String(v)); f.input.textContent = v ? 'sí' : 'no'; }
    else if (f.input.value !== String(v)) f.input.value = String(v);
    f.valor.textContent = typeof v === 'boolean' ? '' : fmt(p, v);
    f.fila.classList.toggle('cambiado', v !== p.def);
  }
  function poner(id: string, v: Valor) { const p = porId.get(id); if (!p) return; vals[id] = v; p.aplicar(v); mostrar(p); guardarLocal(); }
  // lo que llega de afuera (lo guardado) se revisa: solo ids conocidos, del tipo que corresponde y dentro del rango
  function limpio(p: Param, v: unknown): Valor | undefined {
    if (typeof p.ori === 'number') return typeof v === 'number' && isFinite(v) ? Math.min(p.max!, Math.max(p.min!, v)) : undefined;
    if (typeof p.ori === 'boolean') return typeof v === 'boolean' ? v : undefined;
    return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined;
  }
  // c: los cambios sobre una base, la web (ori) o el aspecto de partida (def)
  function aplicarTodo(c: Record<string, unknown>, base: 'ori' | 'def' = 'def') {
    for (const p of P) { const l = p.id in c ? limpio(p, c[p.id]) : p[base], v = l === undefined ? p[base] : l; if (v !== vals[p.id]) poner(p.id, v); }
  }
  aplicarTodo({});   // el aspecto elegido

  // ---------- el panel ----------
  const panel = $('render');
  const boton = (texto: string, titulo = '') => { const b = document.createElement('button'); b.textContent = texto; if (titulo) b.title = titulo; return b; };
  const cab = document.createElement('div'); cab.className = 'cab';
  const titulo = document.createElement('span'); titulo.className = 't'; titulo.textContent = 'Render';
  const cerrar = boton('✕', 'Cerrar (R)'); cerrar.onclick = () => abrir(false);
  cab.append(titulo, cerrar); panel.appendChild(cab);
  const est = document.createElement('div'); est.className = 'botones';
  for (const [nombre, c] of Object.entries(ESTILOS)) { const b = boton(nombre); b.onclick = () => aplicarTodo(c); est.appendChild(b); }
  { const b = boton('Original', 'Los valores de la web'); b.onclick = () => aplicarTodo({}, 'ori'); est.appendChild(b); }
  panel.appendChild(est);
  const acc = document.createElement('div'); acc.className = 'botones';
  const restablecer = boton('Restablecer', 'Volver al aspecto elegido'); restablecer.onclick = () => aplicarTodo({});
  const copiar = boton('Copiar', 'Copiar lo cambiado como texto');
  const nombreG = document.createElement('input'); nombreG.type = 'text'; nombreG.placeholder = 'nombre'; nombreG.hidden = true;
  const guardar = boton('Guardar', 'Guardar este aspecto donde Claude lo puede leer'); guardar.hidden = true;
  acc.append(restablecer, copiar, nombreG, guardar); panel.appendChild(acc);
  const aviso = document.createElement('div'); aviso.className = 'aviso'; panel.appendChild(aviso);
  const guardados = document.createElement('div'); guardados.className = 'botones'; panel.appendChild(guardados);
  const texto = document.createElement('textarea'); texto.readOnly = true; texto.hidden = true; panel.appendChild(texto);
  let grupo = '';
  for (const p of P) {
    if (p.grupo !== grupo) { grupo = p.grupo; const g = document.createElement('div'); g.className = 'grupo'; g.textContent = grupo; panel.appendChild(g); }
    const fila = document.createElement('div'); fila.className = 'p';
    const n = document.createElement('span'); n.className = 'n'; n.textContent = p.nombre; n.title = 'Clic: volver al valor del aspecto elegido';
    n.onclick = () => poner(p.id, p.def);
    const valor = document.createElement('span'); valor.className = 'v';
    let input: HTMLInputElement | HTMLButtonElement;
    if (typeof p.def === 'boolean') { input = boton(''); input.onclick = () => poner(p.id, !vals[p.id]); }
    else {
      const i = document.createElement('input'); input = i;
      if (typeof p.def === 'number') { Object.assign(i, { type: 'range', min: String(p.min), max: String(p.max), step: String(p.paso) }); i.oninput = () => poner(p.id, +i.value); }
      else { i.type = 'color'; i.oninput = () => poner(p.id, i.value); }
    }
    fila.append(n, input, valor); panel.appendChild(fila);
    filas.set(p.id, { input, valor, fila });
    mostrar(p);
  }
  const decir = (s: string) => { aviso.textContent = s; window.setTimeout(() => { if (aviso.textContent === s) aviso.textContent = ''; }, 4000); };
  copiar.onclick = async () => {
    const s = JSON.stringify({ render: cambios('ori') }, null, 1);
    try { await navigator.clipboard.writeText(s); decir('Copiado: pégaselo a Claude.'); texto.hidden = true; }
    catch { texto.value = s; texto.hidden = false; texto.select(); decir('No pude copiar solo: selecciona el texto de abajo.'); }
  };

  // ---------- abrir y cerrar ----------
  const botonBarra = $('render-b');
  let abierto = false;
  function abrir(v: boolean) { abierto = v; panel.hidden = !v; botonBarra.setAttribute('aria-pressed', String(v)); }
  botonBarra.onclick = () => abrir(!abierto);
  window.addEventListener('keydown', (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
    if (ev.key === 'r' || ev.key === 'R') abrir(!abierto);
  });
  abrir(false);

  // lo movido la última vez en este navegador, si el aspecto de partida no cambió desde entonces
  try { const s = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (s && s.firma === FIRMA && s.cambios) aplicarTodo(s.cambios); } catch { /* nada guardado o ilegible */ }
  recordar = true;

  // ---------- en la web: guardar donde Claude lo lee ----------
  // Solo existe dentro del Artifact (claude.use('db')); en local el panel sigue igual, sin «Guardar».
  void (async () => {
    const cl = (window as any).claude;
    const db = cl && typeof cl.use === 'function' ? await cl.use('db').catch(() => null) : null;
    if (!db) return;
    nombreG.hidden = guardar.hidden = false;
    guardar.onclick = async () => {
      guardar.disabled = true;
      try {
        await db.collection('aspectos').doc('a' + Date.now()).set({ nombre: nombreG.value.trim().slice(0, 60), valores: cambios('ori'), cuando: new Date().toISOString() });
        nombreG.value = ''; decir('Guardado: Claude lo puede leer.');
      } catch (e: any) { decir(e?.code === 'not_granted' || e?.code === 'permission_denied' ? 'No tienes permiso para guardar aquí.' : 'No se pudo guardar.'); }
      guardar.disabled = false;
    };
    const fecha = (s: string) => { const d = new Date(s); return isNaN(+d) ? '' : d.toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
    db.collection('aspectos').orderBy('cuando', 'desc').limit(6).onSnapshot((snap: any) => {
      guardados.replaceChildren();
      for (const d of snap.docs) {
        const x = d.data() || {}, val = x.valores && typeof x.valores === 'object' ? x.valores : {};
        const b = boton(`${typeof x.nombre === 'string' && x.nombre ? x.nombre : 'Guardado'} · ${fecha(String(x.cuando ?? ''))}`, 'Aplicar este aspecto guardado');
        b.onclick = () => aplicarTodo(val, 'ori'); guardados.appendChild(b);
      }
    }, () => { /* sin lista: el panel sigue */ });
  })();
  // para el enlace a una vista: lo movido respecto del aspecto de partida, y cómo ponerlo
  return { aspecto: () => cambios('def'), ponerAspecto: (c: Record<string, unknown>) => aplicarTodo(c) };
}
