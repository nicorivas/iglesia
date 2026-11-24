// El cuadro de Instagram (un reel de 1080×1920) y lo que se escribe encima: el año, el título del episodio y una línea
// de texto. El render los dibuja en el cuadro (version-final.md §11, punto 7), con los colores Catppuccin de la pieza y
// Alegreya, dentro de la zona que Instagram no tapa.
//
// Lo que tapa Instagram: arriba, el título «Reels» y la cámara; a la derecha, la columna de botones (me gusta,
// comentarios, compartir, el audio); abajo, la cuenta, el texto del post y el audio. Meta no publica las cifras en una
// página que se pueda citar; las guías de 2026 repiten las de su diagrama de zonas seguras para Reels: 14% arriba,
// 35% abajo y 6% a cada lado, y la columna de botones a la derecha, en el 40% de abajo (Hopper HQ, «Instagram Reel Size
// in 2026»; adkit.so, «Instagram Ad Safe Zones»). Son las de los anuncios, que llevan además un botón: para un reel
// común sobran, y por eso los textos van dentro de ellas y lo que se muestra puede bajar un poco más. Hay que
// comprobarlas con el teléfono antes de publicar. En la grilla del perfil la portada se recorta a 3:4: se pierden 240
// filas arriba y 240 abajo.
import * as THREE from 'three';
import alegreya from './fuentes/alegreya-500.woff2';
import sans500 from './fuentes/alegreya-sans-500.woff2';
import sans700 from './fuentes/alegreya-sans-700.woff2';

export const W = 1080, H = 1920, ASPECTO = W / H;
export const SEGURA = { arriba: Math.round(0.14 * H), abajo: Math.round(0.35 * H), lados: Math.round(0.06 * W) };   // 269, 672, 65
export const BOTONES = { x: W - 150, y: Math.round(0.6 * H) };                                                      // desde ahí, a la derecha y abajo
export const GRILLA = 240;
// Dónde va lo que se quiere mostrar (lo que la cámara mira): bajo el bloque de texto de arriba, un poco sobre la mitad, y
// corrido a la izquierda por los botones. En fracciones del cuadro, desde arriba a la izquierda.
export const CENTRO = { x: 0.48, y: 0.47 };

// los colores de la pieza (Catppuccin Mocha) y las letras
const BASE = '#1e1e2e', TEXTO = '#cdd6f4', SUAVE = '#a6adc8', ACENTO = '#f9e2af';
const SERIF = '"Alegreya", serif', SANS = '"Alegreya Sans", sans-serif';
export const fuentesListas = Promise.all([
  new FontFace('Alegreya', `url(${alegreya})`, { weight: '500' }),
  new FontFace('Alegreya Sans', `url(${sans500})`, { weight: '500' }),
  new FontFace('Alegreya Sans', `url(${sans700})`, { weight: '700' }),
].map(async (f) => { await f.load(); document.fonts.add(f); }));

// Lo que se escribe en un instante: el título del episodio (arriba, chico), el año (grande) y una línea (debajo). Cada
// cosa tiene su lugar fijo, para que nada salte cuando otra aparece o se va; `a` es cuánto se ve, de 0 a 1. El llamado
// es la tarjeta del final, la misma en todos los episodios (LLAMADO).
export interface Texto { tipo: 'titulo' | 'año' | 'linea' | 'llamado'; txt: string; a: number }

// El llamado a seguir la cuenta, al final de cada episodio (Nico, 23-nov: «siempre al final el mismo call to action»).
export const LLAMADO = { arriba: 'Sigue la cuenta', abajo: 'Vas a ver construirse una catedral entera, piedra a piedra.' };

export const lienzo = document.createElement('canvas');
lienzo.width = W; lienzo.height = H;
const ctx = lienzo.getContext('2d')!;
export const textura = new THREE.CanvasTexture(lienzo);
textura.minFilter = textura.magFilter = THREE.NearestFilter; textura.generateMipmaps = false;

const X0 = SEGURA.lados, PAD = 30, BARRA = 8, ANCHO_MAX = W - 2 * SEGURA.lados;
const LUGAR = { titulo: SEGURA.arriba + 20, año: SEGURA.arriba + 96, linea: SEGURA.arriba + 290 };
const LETRA = { titulo: `700 44px ${SANS}`, año: `500 150px ${SERIF}`, linea: `500 64px ${SANS}`, llamado: `500 104px ${SERIF}` };
const ALTO_LINEA = 76;

// una placa: el fondo de la pieza casi opaco, sin esquinas redondeadas, con la barra de acento a la izquierda
function placa(x: number, y: number, w: number, h: number) {
  ctx.fillStyle = BASE; ctx.globalAlpha *= 0.88; ctx.fillRect(x, y, w, h); ctx.globalAlpha /= 0.88;
  ctx.fillStyle = ACENTO; ctx.fillRect(x, y, BARRA, h);
}
function partir(txt: string, ancho: number) {
  const out: string[] = []; let l = '';
  for (const p of txt.split(' ')) { const q = l ? l + ' ' + p : p; if (l && ctx.measureText(q).width > ancho) { out.push(l); l = p; } else l = q; }
  if (l) out.push(l);
  return out;
}

// Dibuja los textos del instante en el lienzo; devuelve la textura si hay algo que poner encima del cuadro.
export function rotular(textos: Texto[]): THREE.CanvasTexture | null {
  ctx.clearRect(0, 0, W, H);
  const vivos = textos.filter((t) => t.a > 0.002);
  if (!vivos.length) return null;
  for (const t of vivos) {
    ctx.save();
    ctx.globalAlpha = t.a; ctx.font = LETRA[t.tipo]; ctx.textBaseline = 'alphabetic';
    // sin año (los insertos), la línea sube a su lugar: deja más cuadro libre para lo que se explica
    const lugar = t.tipo === 'linea' && !vivos.some((x) => x.tipo === 'año') ? LUGAR.año : t.tipo === 'llamado' ? 0 : LUGAR[t.tipo];
    const y = lugar + (1 - t.a) * 16;                              // entra subiendo un poco
    if (t.tipo === 'llamado') {
      // una tarjeta al medio de la zona segura: «Sigue la cuenta», grande, y debajo qué se va a ver
      ctx.font = `500 62px ${SANS}`;
      const lineas = partir(LLAMADO.abajo, ANCHO_MAX - 2 * 44 - BARRA), alto = 150 + ALTO_LINEA * lineas.length + 50;
      const y0 = Math.round((SEGURA.arriba + H - SEGURA.abajo) / 2 - alto / 2) + (1 - t.a) * 16;
      placa(X0, y0, ANCHO_MAX, alto);
      ctx.font = LETRA.llamado; ctx.fillStyle = ACENTO; ctx.fillText(LLAMADO.arriba, X0 + BARRA + 44, y0 + 128);
      ctx.font = `500 62px ${SANS}`; ctx.fillStyle = TEXTO;
      lineas.forEach((l, i) => ctx.fillText(l, X0 + BARRA + 44, y0 + 150 + 62 + ALTO_LINEA * i));
    } else if (t.tipo === 'titulo') {
      const txt = t.txt.toUpperCase(); ctx.letterSpacing = '3px';
      const w = ctx.measureText(txt).width + 2 * PAD + BARRA;
      placa(X0, y, w, 66); ctx.fillStyle = SUAVE; ctx.fillText(txt, X0 + BARRA + PAD, y + 48);
    } else if (t.tipo === 'año') {
      // las cifras en celdas del mismo ancho, para que el año no baile mientras corre
      const celda = Math.max(...'0123456789'.split('').map((d) => ctx.measureText(d).width));
      const w = celda * t.txt.length + 2 * PAD + BARRA;
      placa(X0, y, w, 178); ctx.fillStyle = ACENTO; ctx.textAlign = 'center';
      [...t.txt].forEach((d, i) => ctx.fillText(d, X0 + BARRA + PAD + celda * (i + 0.5), y + 132));
    } else {
      const lineas = partir(t.txt, ANCHO_MAX - 2 * PAD - BARRA);
      const w = Math.max(...lineas.map((l) => ctx.measureText(l).width)) + 2 * PAD + BARRA;
      placa(X0, y, w, ALTO_LINEA * lineas.length + 40); ctx.fillStyle = TEXTO;
      lineas.forEach((l, i) => ctx.fillText(l, X0 + BARRA + PAD, y + 20 + 56 + ALTO_LINEA * i));
    }
    ctx.restore();
  }
  textura.needsUpdate = true;
  return textura;
}

// ---------- la guía: la interfaz de Instagram encima, para revisar el encuadre (no va en el video que se sube) ----------
// Es aproximada: la forma y el lugar de los botones de la app, en blanco con sombra, y las líneas de las zonas.
export function guiaPNG(): string {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const sombra = () => { g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 6; g.shadowOffsetY = 2; };
  sombra(); g.fillStyle = g.strokeStyle = '#ffffff'; g.lineWidth = 5;
  g.font = `700 56px ${SANS}`; g.fillText('Reels', 44, 150);
  g.strokeRect(966, 106, 64, 52); g.beginPath(); g.arc(998, 132, 15, 0, 7); g.stroke();                       // la cámara
  const iconos = [1175, 1320, 1465, 1610];                                                                      // me gusta, comentar, compartir, más
  iconos.forEach((y, i) => {
    g.beginPath(); g.arc(1000, y, 32, 0, 7); g.stroke();
    if (i < 3) { g.font = `500 32px ${SANS}`; g.textAlign = 'center'; g.fillText(['1.204', '87', '312'][i], 1000, y + 72); }
  });
  g.strokeRect(970, 1735, 60, 60);                                                                              // el audio
  g.textAlign = 'left';
  g.beginPath(); g.arc(88, 1640, 40, 0, 7); g.stroke();                                                         // la cuenta
  g.font = `700 42px ${SANS}`; g.fillText('iglesia.en.obra', 146, 1655);
  g.strokeRect(470, 1615, 150, 58); g.font = `700 34px ${SANS}`; g.fillText('Seguir', 495, 1655);
  g.font = `500 40px ${SANS}`; g.fillText('Prólogo: la villa. Castilla, un lunes de julio… más', 48, 1745);
  g.font = `500 34px ${SANS}`; g.fillText('♫  Audio original', 48, 1815);
  // las zonas: la segura de Meta (los textos van adentro) y el recorte 3:4 de la grilla del perfil
  g.shadowColor = 'transparent'; g.setLineDash([18, 12]); g.lineWidth = 3;
  g.strokeStyle = 'rgba(243,139,168,0.9)';
  g.beginPath(); g.moveTo(SEGURA.lados, SEGURA.arriba); g.lineTo(W - SEGURA.lados, SEGURA.arriba); g.lineTo(W - SEGURA.lados, BOTONES.y);
  g.lineTo(BOTONES.x, BOTONES.y); g.lineTo(BOTONES.x, H - SEGURA.abajo); g.lineTo(SEGURA.lados, H - SEGURA.abajo); g.closePath(); g.stroke();
  g.strokeStyle = 'rgba(137,220,235,0.8)';
  for (const y of [GRILLA, H - GRILLA]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.setLineDash([]); g.strokeStyle = 'rgba(243,139,168,0.9)'; g.lineWidth = 3;                                  // dónde va lo que se muestra
  const cx = CENTRO.x * W, cy = CENTRO.y * H;
  g.beginPath(); g.moveTo(cx - 22, cy); g.lineTo(cx + 22, cy); g.moveTo(cx, cy - 22); g.lineTo(cx, cy + 22); g.stroke();
  return c.toDataURL('image/png').split(',')[1];
}
