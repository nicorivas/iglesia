// Pone al día la página pública del visor (nicolasrivasabud.com/piezas/iglesia-en-obra/) y nada más.
// Nico lo dejó autorizado el 23-nov-2026 para el cierre de cada bloque («Sí, actualízala al cerrar cada bloque»).
//
//   1. npm run sitio-visor: arma el visor y lo deja como pieza del sitio, en Life.
//   2. npm run build del sitio (sync → eleventy → scan, que aborta si ve una fuga).
//   3. Si el sitio cambió SOLO en piezas/iglesia-en-obra/, commitea esa carpeta y la sube. Si cambió cualquier otra
//      cosa (otro artículo con publico: true, un cambio del sitio), se detiene sin subir nada: eso lo publica Nico
//      con su `npm run deploy`, que sube todo.
//   4. Espera a que la página publicada sea la que se subió (GitHub Pages tarda uno o dos minutos).
//
// No reemplaza al `npm run deploy` del sitio, que sigue siendo la reja humana para todo lo demás.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SITIO = resolve('../../obra/website');
const PIEZA = 'piezas/iglesia-en-obra/';
const URL = 'https://nicolasrivasabud.com/piezas/iglesia-en-obra/';
const sh = (cmd, cwd = '.') => execSync(cmd, { cwd, stdio: 'pipe' }).toString().trimEnd();   // sin trim(): git status empieza con espacio
// las líneas de git status que tocan algo fuera de la pieza del visor
const ajenas = (status) => status.split('\n').filter(Boolean).filter((l) => !l.slice(3).replace(/^"|"$/g, '').startsWith(PIEZA));
const fuerte = (cmd, cwd = '.') => execSync(cmd, { cwd, stdio: 'inherit' });
const alto = (msg) => { console.error('\n[publicar-visor] ' + msg); process.exit(1); };

const md = readFileSync(resolve('../../obra/piezas/iglesia-en-obra/iglesia-en-obra.md'), 'utf8');
if (!/^publico:\s*true\s*$/m.test(md)) alto('el .md de la pieza no tiene publico: true; no se publica.');

const antes = ajenas(sh('git status --porcelain --untracked-files=all', SITIO));   // lo de la pieza puede ser de una vuelta anterior
if (antes.length) alto('el sitio ya tenía cambios sin subir antes de empezar:\n' + antes.join('\n') + '\nNo subo nada: que lo vea Nico.');

console.log('[publicar-visor] 1/4 armar el visor…');
fuerte('npm run sitio-visor');
console.log('[publicar-visor] 2/4 armar el sitio…');
try { fuerte('npm run build', SITIO); } catch { alto('el build del sitio falló (¿el scan vio algo?). No subo nada.'); }

const status = sh('git status --porcelain --untracked-files=all', SITIO), cambios = status.split('\n').filter(Boolean);
if (!cambios.length) { console.log('[publicar-visor] la página ya estaba al día.'); process.exit(0); }
const ajenos = ajenas(status);
if (ajenos.length) alto('el sitio cambió fuera de la pieza del visor:\n' + ajenos.join('\n') +
  '\nNo subo nada. Esos cambios los publica Nico con `npm run deploy` del sitio (que también sube el visor).\n' +
  'Para dejar el sitio como estaba: git -C ' + SITIO + ' checkout -- . && git -C ' + SITIO + ' clean -fd');

console.log('[publicar-visor] 3/4 subir solo ' + PIEZA + ':\n' + cambios.map((l) => '  ' + l).join('\n'));
const sello = new Date().toISOString().slice(0, 16).replace('T', ' ');
fuerte('git add -- ' + PIEZA, SITIO);
execSync('git commit -q -F -', { cwd: SITIO, input: `Publicar sitio: el visor de Iglesia en obra (${sello})\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n` });
try { fuerte('git push -q', SITIO); } catch { alto('el push falló; el commit quedó local en el sitio. Revisar con git -C ' + SITIO + ' status.'); }

console.log('[publicar-visor] 4/4 esperar a que la página publicada sea esta…');
const huella = (b) => createHash('sha256').update(b).digest('hex');
const local = huella(readFileSync(resolve(SITIO, PIEZA, 'index.html')));
for (let i = 0; i < 24; i++) {
  await new Promise((r) => setTimeout(r, 10000));
  try {
    const r = await fetch(URL + '?v=' + Date.now(), { cache: 'no-store' });
    if (r.ok && huella(Buffer.from(await r.arrayBuffer())) === local) { console.log('[publicar-visor] listo: ' + URL); process.exit(0); }
  } catch { /* la red o Pages todavía no: se reintenta */ }
}
alto('subido, pero a los 4 minutos la página publicada todavía no es la nueva. Revisar las Actions de nicorivas/website.');
