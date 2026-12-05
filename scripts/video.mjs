// Saca los videos de la serie (version-final.md §8). Corre en Node, en el laptop: el servidor no tiene GPU.
//
//   npm run video -- e0                       el episodio entero: un .mkv sin pérdida por plano, el .mp4 para subir y
//                                             el -guia.mp4, con la interfaz de Instagram encima, para revisar el encuadre
//   npm run video -- e0 siglos                solo ese plano (o varios: siglos,grieta); los .mp4 se vuelven a armar
//                                             con los planos que ya hay
//   npm run video -- foto e0 siglos 90,200    un PNG de cada cuadro, para mirarlo, y otro con la interfaz encima
//   npm run video -- prueba                   el mismo cuadro dos veces, en dos páginas: tienen que dar la misma huella
//
// Arma serie.html con vite (dist-serie/), lo sirve en local y abre Chromium sin pantalla con la GPU del M2. La página
// dibuja cada cuadro y le pasa sus bytes a Node por una función expuesta (`__mandarCuadro`, en base64); de ahí van a
// ffmpeg. Un POST con los mismos 8 MB tardaba 420 ms por cuadro; así, unos 140 (medido el 20-nov). Lo que sale queda en serie/salida/,
// fuera de git. Nunca más de un render a la vez.
//
// La memoria: el render ocupa cerca de 1 GB entre Chromium y la GPU, y en el laptop, con lo que suele estar abierto, eso
// basta para que macOS pase de presión normal (1) a aviso (2) mientras dura, y vuelva a normal a los segundos de
// terminar (medido el 20-nov). Por eso no se detiene en el aviso: se detiene si llega a crítica (4), o a lo que diga
// IGLESIA_PRESION_MAX, y cuenta la más alta que vio.
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(RAIZ, 'dist-serie'), SALIDA = join(RAIZ, 'serie', 'salida');
const ANCHO = 1080, ALTO = 1920, FPS = 30;
const args = process.argv.slice(2);
if (!args.length) { console.error('uso: npm run video -- <episodio> [plano] | foto <episodio> <plano> <cuadro> | prueba'); process.exit(2); }

// Chromium sin pantalla de playwright, con la GPU por Metal. No es el Chrome de Nico: es otra app, con un perfil
// temporal. Sin estos argumentos dibuja por software (SwiftShader).
function chromiumSinPantalla() {
  if (process.env.IGLESIA_CHROMIUM) return process.env.IGLESIA_CHROMIUM;
  const base = join(homedir(), 'Library', 'Caches', 'ms-playwright');
  const vers = existsSync(base) ? readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort((a, b) => +b.split('-')[1] - +a.split('-')[1]) : [];
  for (const v of vers) { const f = join(base, v, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell'); if (existsSync(f)) return f; }
  throw new Error('no encuentro chrome-headless-shell: npx playwright-core install chromium-headless-shell, o IGLESIA_CHROMIUM=<ruta>');
}
const PRESION_MAX = +(process.env.IGLESIA_PRESION_MAX || 2);
let presionVista = 1;
const presion = () => { try { return +execFileSync('sysctl', ['-n', 'kern.memorystatus_vm_pressure_level']).toString().trim(); } catch { return 1; } };
// memoria de todos los procesos del render (Chromium y sus hijos), en MB
function memoriaRender() {
  const out = execFileSync('ps', ['-axo', 'rss=,command=']).toString().split('\n');
  return Math.round(out.filter((l) => l.includes('chrome-headless-shell')).reduce((s, l) => s + (parseInt(l, 10) || 0), 0) / 1024);
}

// ---------- la página, servida en local ----------
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
let recibir = null;   // a dónde van los bytes del próximo cuadro
const servidor = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const ruta = join(DIST, url.pathname === '/' ? 'serie.html' : decodeURIComponent(url.pathname));
  if (!ruta.startsWith(DIST) || !existsSync(ruta) || statSync(ruta).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[extname(ruta)] || 'application/octet-stream' }).end(readFileSync(ruta));
});

function armar() {
  const r = spawnSync('npx', ['vite', 'build', '--config', 'vite.serie.config.ts', '--logLevel', 'warn'], { cwd: RAIZ, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('falló vite build de serie.html');
}

async function abrir(navegador, puerto) {
  const page = await navegador.newPage({ viewport: { width: 64, height: 64 } });
  const errores = [];
  page.on('pageerror', (e) => errores.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  await page.exposeBinding('__mandarCuadro', async (_, n, b64) => {
    const buf = Buffer.from(b64, 'base64');
    if (buf.length !== ANCHO * ALTO * 4) throw new Error(`esperaba ${ANCHO * ALTO * 4} bytes, llegaron ${buf.length}`);
    if (recibir) await recibir(buf, n);
  });
  await page.goto(`http://127.0.0.1:${puerto}/serie.html`);
  await page.waitForFunction(() => window.__serie && window.__serie.listo, null, { timeout: 120000 }).catch(() => { throw new Error('la página no quedó lista: ' + errores.join(' · ')); });
  const gpu = await page.evaluate(() => window.__serie.gpu);
  if (!/Metal|Apple/.test(gpu)) throw new Error(`la página dibuja sin la GPU (${gpu}); el video saldría lento y distinto`);
  return { page, gpu, errores };
}

// la interfaz de Instagram en un PNG transparente, dibujada por la página (cuadro.ts)
async function guiaPNG(page, dir) {
  const archivo = join(dir, 'guia.png');
  writeFileSync(archivo, Buffer.from(await page.evaluate(() => window.__serie.guia()), 'base64'));
  return archivo;
}

// un plano a un archivo sin pérdida (FFV1 en RGB)
function ffmpegPlano(archivo) {
  const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${ANCHO}x${ALTO}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'ffv1', '-level', '3', '-slices', '16', '-pix_fmt', 'bgr0', archivo], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fin = new Promise((ok, mal) => ff.on('close', (c) => (c === 0 ? ok() : mal(new Error(`ffmpeg salió con ${c}`)))));
  const escribir = (buf) => new Promise((ok) => (ff.stdin.write(buf) ? ok() : ff.stdin.once('drain', ok)));
  return { escribir, cerrar: () => { ff.stdin.end(); return fin; } };
}

async function sacarPlano(page, ep, p, i) {
  const dir = join(SALIDA, ep); mkdirSync(dir, { recursive: true });
  const archivo = join(dir, archivoDe(p, i));
  const ff = ffmpegPlano(archivo);
  let tFf = 0;   // lo que se espera a ffmpeg: si domina, el cuello está en la compresión y no en el dibujo
  recibir = async (buf) => { const a = Date.now(); await ff.escribir(buf); tFf += Date.now() - a; };
  const t0 = Date.now(); let memMax = 0;
  for (let n = 0; n < p.cuadros; n++) {
    await page.evaluate(([e, q, k]) => window.__serie.dibujar(e, q, k), [ep, p.nombre, n]);
    if (n % 15 === 0) {
      memMax = Math.max(memMax, memoriaRender());
      const pr = presion(); presionVista = Math.max(presionVista, pr);
      if (pr > PRESION_MAX) { await ff.cerrar().catch(() => {}); throw new Error(`presión de memoria ${pr} en el cuadro ${n} de «${p.nombre}»: me detengo`); }
      process.stdout.write(`\r  ${p.nombre}: ${n + 1}/${p.cuadros}`);
    }
  }
  await ff.cerrar(); recibir = null;
  const ms = (Date.now() - t0) / p.cuadros;
  console.log(`\r  ${p.nombre}: ${p.cuadros} cuadros, ${ms.toFixed(0)} ms por cuadro (${(tFf / p.cuadros).toFixed(0)} esperando a ffmpeg), Chromium hasta ${memMax} MB, ${(statSync(archivo).size / 1e6).toFixed(1)} MB`);
  return archivo;
}

// el final para Instagram: H.264 en BT.709; el sonido llega en la parte 5 del primer entregable. Con `guia` (un PNG del
// tamaño del cuadro), la interfaz de Instagram encima: ese no se sube, es para revisar.
// Junta los planos del episodio tal como es hoy, por su nombre (`archivoDe`): antes juntaba todos los .mkv de la
// carpeta, y los de una versión vieja del episodio, con otros nombres, se colaban en el video (4-dic)
const archivoDe = (p, i) => `${String(i + 1).padStart(2, '0')}-${p.nombre}.mkv`;
// un programa con prioridad baja (`nice`), detrás de lo que use Nico. Con `taskpolicy -b` (solo los núcleos de
// eficiencia) el armado con la guía tardó horas la noche del 4-dic: el mismo trabajo, con nice, tarda unos ocho minutos
const bajo = (cmd, args) => ['nice', ['-n', '15', cmd, ...args]];
function final(ep, delEpisodio, guia = null) {
  const dir = join(SALIDA, ep), planos = delEpisodio.map(archivoDe);
  const faltan = planos.filter((f) => !existsSync(join(dir, f)));
  if (faltan.length) throw new Error(`faltan planos por sacar: ${faltan.join(', ')}`);
  writeFileSync(join(dir, 'planos.txt'), planos.map((f) => `file '${f}'`).join('\n') + '\n');
  const mp4 = join(SALIDA, guia ? `${ep}-guia.mp4` : `${ep}.mp4`);
  const color = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';
  const filtro = guia ? ['-i', guia, '-filter_complex', `[0:v][1:v]overlay=0:0,${color}`] : ['-vf', color];
  // (con prioridad baja: x264 en «slow» toma todos los núcleos, y el 4-dic el laptop se ahogó, carga 95; Laptop)
  const r = spawnSync(...bajo('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(dir, 'planos.txt'),
    ...filtro, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-tune', 'animation',
    '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', mp4]), { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('falló ffmpeg al armar el final');
  return mp4;
}

async function main() {
  if (presion() > PRESION_MAX) throw new Error('la presión de memoria es crítica: cierra algo antes de sacar video');
  armar();
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  const puerto = servidor.address().port;
  const navegador = await chromium.launch({ headless: true, executablePath: chromiumSinPantalla(), args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  let cerrado = false;
  try {
    if (args[0] === 'prueba') {
      // dos páginas, el mismo plano en orden; y en la primera, un cuadro pedido fuera de orden
      const ep = 'e17', pl = 'acercamiento', N = [0, 30, 60, 90, 120, 149];
      const huellas = [];
      for (let vez = 0; vez < 2; vez++) {
        const { page, gpu } = await abrir(navegador, puerto);
        if (!vez) console.log('GPU:', gpu);
        const h = {};
        for (let n = 0; n <= N[N.length - 1]; n++) { const x = await page.evaluate(([e, q, k]) => window.__serie.huella(e, q, k), [ep, pl, n]); if (N.includes(n)) h[n] = x; }
        if (!vez) h.salto = await page.evaluate(([e, q]) => window.__serie.huella(e, q, 60), [ep, pl]);
        huellas.push(h); await page.close();
      }
      const iguales = N.every((n) => huellas[0][n] === huellas[1][n]), salto = huellas[0].salto === huellas[0][60];
      for (const n of N) console.log(`  cuadro ${n}: ${huellas[0][n].slice(0, 16)} ${huellas[0][n] === huellas[1][n] ? '=' : '≠'} ${huellas[1][n].slice(0, 16)}`);
      console.log(`  cuadro 60 pedido fuera de orden: ${salto ? 'igual' : 'distinto'}`);
      console.log(iguales && salto ? 'prueba: bien, los mismos bytes' : 'prueba: MAL, el render no es determinista');
      if (!(iguales && salto)) process.exitCode = 1;
      return;
    }
    if (args[0] === 'foto') {
      const [, ep, pl, ns] = args;
      const { page, errores } = await abrir(navegador, puerto);
      const dir = join(SALIDA, 'fotos'); mkdirSync(dir, { recursive: true });
      const guia = await guiaPNG(page, dir);
      for (const n of String(ns).split(',')) {                    // uno o varios cuadros: 0,90,200
        const png = join(dir, `${ep}-${pl}-${n}.png`);
        let bytes = null; recibir = async (buf) => { bytes = buf; };
        await page.evaluate(([e, q, k]) => window.__serie.dibujar(e, q, k), [ep, pl, +n]);
        spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${ANCHO}x${ALTO}`, '-i', '-', '-frames:v', '1', png], { input: bytes });
        const conGuia = png.replace(/\.png$/, '-guia.png');
        spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', png, '-i', guia, '-filter_complex', 'overlay=0:0', conGuia]);
        console.log(png + '\n' + conGuia);
      }
      if (errores.length) console.log('errores de la página:', errores.join(' · '));
      return;
    }
    const [ep, solo] = args;
    const { page, gpu, errores } = await abrir(navegador, puerto);
    const planos = await page.evaluate((e) => window.__serie.planos(e), ep);
    if (!planos.length) throw new Error(`no hay episodio «${ep}» en src/serie/episodios.ts`);
    console.log(`${ep}: ${planos.length} planos · ${gpu}`);
    const t0 = Date.now();
    const solos = solo ? solo.split(',') : null;   // uno o varios, con comas: `npm run video -- e0 vende,maestro`
    for (const [i, p] of planos.entries()) if (!solos || solos.includes(p.nombre)) await sacarPlano(page, ep, p, i);
    // (el navegador se cierra antes de armar: seguía abierto con casi 6 GB mientras ffmpeg comprimía; Laptop, 4-dic)
    const png = await guiaPNG(page, join(SALIDA, ep));
    await navegador.close(); cerrado = true;
    const mp4 = final(ep, planos), guia = final(ep, planos, png);
    console.log(`${mp4} · ${(statSync(mp4).size / 1e6).toFixed(1)} MB · ${((Date.now() - t0) / 1000).toFixed(0)} s en total · presión de memoria hasta ${presionVista}`);
    console.log(`${guia} · con la interfaz de Instagram encima, para revisar`);
    if (errores.length) console.log('errores de la página:', errores.join(' · '));
  } finally {
    if (!cerrado) await navegador.close();
    servidor.close();
  }
}
main().catch((e) => { console.error(String(e.message || e)); process.exitCode = 1; servidor.close(); });
