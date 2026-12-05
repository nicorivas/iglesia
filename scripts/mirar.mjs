// Saca fotos del visor (con `npm run dev` corriendo), para mirar un cambio sin abrir el navegador: una por dirección,
// todas en la misma página, una después de otra. Usa el Chromium sin pantalla de playwright con la GPU del Mac, como
// scripts/video.mjs. Una sola página a la vez.
//
//   npm run mirar -- "video=e0&t=12&guia=1" "video=e0&t=30"      deja serie/salida/mirar/1.png, 2.png…
//   npm run mirar -- "#pieza-lope" "#pieza-arbol-encina"            una pieza sola (Piezas), o cualquier dirección del visor
//   IGLESIA_VENTANA=390x844 npm run mirar -- "video=e0&t=3"        con el tamaño de un teléfono
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), SALIDA = join(RAIZ, 'serie', 'salida', 'mirar');
const URL_VISOR = process.env.IGLESIA_VISOR || 'http://localhost:5290/visor.html';
const [VW, VH] = (process.env.IGLESIA_VENTANA || '1280x900').split('x').map(Number);
const dirs = process.argv.slice(2);
if (!dirs.length) { console.error('uso: npm run mirar -- "video=e0&t=12" […]'); process.exit(2); }
function chromiumSinPantalla() {
  const base = join(homedir(), 'Library', 'Caches', 'ms-playwright');
  const v = existsSync(base) ? readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort().pop() : null;
  const f = v && join(base, v, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell');
  if (!f || !existsSync(f)) throw new Error('no encuentro chrome-headless-shell: npx playwright-core install chromium-headless-shell');
  return f;
}
mkdirSync(SALIDA, { recursive: true });
const nav = await chromium.launch({ headless: true, executablePath: chromiumSinPantalla(), args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const page = await nav.newPage({ viewport: { width: VW, height: VH } });
  const errores = [];
  page.on('pageerror', (e) => errores.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  for (const [i, d] of dirs.entries()) {
    // (justo después de un cambio, vite puede estar recargando: un segundo intento)
    for (let vez = 0; ; vez++) {
      try { await page.goto(d.startsWith('#') ? `${URL_VISOR}?n=${i}${d}` : `${URL_VISOR}?${d}`); await page.waitForFunction(() => window.__visor, null, { timeout: 120000 }); break; }
      catch (e) { if (vez) throw e; await page.waitForTimeout(2500); }
    }
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);
    const png = join(SALIDA, `${i + 1}.png`);
    await page.screenshot({ path: png });
    console.log(png, '·', d);
  }
  if (errores.length) console.log('errores de la página:', errores.join(' · '));
} finally { await nav.close(); }
