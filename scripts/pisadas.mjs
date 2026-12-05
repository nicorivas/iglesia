// Busca caras que se pisan (z-fighting) en el visor de la serie: dos caras en el mismo plano que, al mover la cámara,
// se alternan y tiritan. La prueba no depende de mirar: dibuja el mismo cuadro dos veces cambiando solo cómo se reparte
// la profundidad (en la isométrica, la cámara corrida a lo largo de su eje; en la conversación, el plano cercano un
// poco más lejos). La imagen tiene que salir igual; lo que cambia, tirita. Cuenta los píxeles y deja en
// serie/salida/pisadas/ la imagen de cada toma con lo que tirita en rojo.
//
//   npm run dev                      (en otra terminal; el visor en http://localhost:5290/visor.html)
//   npm run pisadas                  todas las tomas
//   npm run pisadas -- plaza conv    solo esas
//
// Unos pocos píxeles por toma son ruido de los bordes; cientos en un mismo lugar son una pisada que arreglar.
// Usa el Chromium sin pantalla de playwright con la GPU del Mac, como scripts/video.mjs. Una sola página a la vez.
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), SALIDA = join(RAIZ, 'serie', 'salida', 'pisadas');
const URL_VISOR = process.env.IGLESIA_VISOR || 'http://localhost:5290/visor.html';
// tomas: isométricas (az, el, zoom, mira, año, corte) y de la conversación (t, en segundos)
const TOMAS = {
  se: { az: 45, mira: [-3, 8, 0], zoom: 0.8 },
  so: { az: 135, mira: [-6, 6, 0], zoom: 0.85 },
  cabecera: { az: 20, el: 25, mira: [16, 9, 0], zoom: 2.2 },
  plaza: { az: 120, el: 30, mira: [-30, 3, 0], zoom: 2.6 },
  tejados: { az: 60, el: 40, mira: [-30, 6, -26], zoom: 4 },
  corrales: { az: -60, el: 40, mira: [-30, 1, -34], zoom: 2.4 },
  planta: { az: 60, el: 50, mira: [2, 3, 0], zoom: 1.5, corte: 1 },
  seccion: { az: 95, el: 28, mira: [3, 7, -2], zoom: 1.6, corte: 2 },
  traves: { az: 200, el: 25, mira: [6, 8, 0], zoom: 1.8, corte: 2 },
  obra: { az: 45, mira: [-4, 5, 0], zoom: 1.1, t: 1480.8 },
  conv: { conv: [1.5, 5.6, 9.4, 21] },
};
function chromiumSinPantalla() {
  const base = join(homedir(), 'Library', 'Caches', 'ms-playwright');
  const v = existsSync(base) ? readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort().pop() : null;
  const f = v && join(base, v, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell');
  if (!f || !existsSync(f)) throw new Error('no encuentro chrome-headless-shell: npx playwright-core install chromium-headless-shell');
  return f;
}
// cuántos píxeles cambian entre dos capturas (más de 18 en algún canal) y la máscara para marcarlos
async function comparar(p, a, b) {
  return p.evaluate(async ([a, b]) => {
    const img = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
    const [A, B] = await Promise.all([img(a), img(b)]), c = document.createElement('canvas'); c.width = A.width; c.height = A.height;
    const x = c.getContext('2d'); x.drawImage(A, 0, 0); const da = x.getImageData(0, 0, c.width, c.height); x.drawImage(B, 0, 0); const db = x.getImageData(0, 0, c.width, c.height);
    let n = 0; for (let i = 0; i < da.data.length; i += 4) {
      const d = Math.max(Math.abs(da.data[i] - db.data[i]), Math.abs(da.data[i + 1] - db.data[i + 1]), Math.abs(da.data[i + 2] - db.data[i + 2]));
      if (d > 18) { n++; da.data[i] = 255; da.data[i + 1] = 0; da.data[i + 2] = 60; } else { da.data[i] *= 0.55; da.data[i + 1] *= 0.55; da.data[i + 2] *= 0.55; }
    }
    x.putImageData(da, 0, 0); return { n, png: c.toDataURL('image/png').split(',')[1] };
  }, [a.toString('base64'), b.toString('base64')]);
}
const pedidas = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TOMAS);
mkdirSync(SALIDA, { recursive: true });
const navegador = await chromium.launch({ headless: true, executablePath: chromiumSinPantalla(), args: ['--use-angle=metal'] });
let total = 0;
try {
  const p = await navegador.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto(URL_VISOR + '#obra'); await p.waitForTimeout(2000); await p.waitForFunction(() => window.__visor, null, { timeout: 120000 });
  await p.evaluate(() => window.__visor.viento?.(false)); await p.waitForTimeout(200);   // los árboles quietos: el viento no es una pisada
  await p.addStyleTag({ content: '#barra,#ayuda{display:none!important}' }); await p.evaluate(() => window.dispatchEvent(new Event('resize')));
  const { writeFileSync } = await import('node:fs');
  for (const nombre of pedidas) {
    const k = TOMAS[nombre]; if (!k) { console.log(`no hay toma «${nombre}»`); continue; }
    const casos = k.conv ? k.conv.map((t) => ({ nombre: `${nombre}-${t}`, t })) : [{ nombre }];
    for (const c of casos) {
      if (k.conv) await p.evaluate((t) => { const V = window.__visor; if (!V.conv.activa) V.setConv(true); V.conv.t = t; V.conv.corre = false; V.conv.cercaK = 1; }, c.t);
      else await p.evaluate((k) => { const V = window.__visor; if (V.conv.activa) V.setConv(false); V.ir(k.t ?? 1500); V.setCorte(k.corte || 0); V.camara(k); }, k);
      await p.waitForTimeout(1300);
      const a = await p.screenshot();
      if (k.conv) await p.evaluate(() => { window.__visor.conv.cercaK = 1.031; }); else await p.evaluate(() => window.__visor.empujar(1.13));
      await p.waitForTimeout(400);
      const b = await p.screenshot(), r = await comparar(p, a, b);
      writeFileSync(join(SALIDA, `${c.nombre}.png`), Buffer.from(r.png, 'base64'));
      console.log(`${c.nombre.padEnd(14)} ${String(r.n).padStart(7)} píxeles que tiritan`);
      total += r.n;
    }
  }
} finally { await navegador.close(); }
console.log(`total: ${total}. Las imágenes, en ${SALIDA}`);
