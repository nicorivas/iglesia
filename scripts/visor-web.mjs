// El visor de la serie en un solo HTML, en dos versiones:
// - la del Artifact privado de Nico (enlace en el README), con las revisiones (serie/revisiones/, que se copian al lado,
//   en dist-visor/revisiones/) y los comentarios: dist-visor/visor-serie.html (el fragmento que se publica: el Artifact
//   pone el documento alrededor) y dist-visor/prueba.html (el mismo fragmento envuelto, para abrirlo antes de publicar);
// - la del sitio, sin las revisiones (son conversaciones de trabajo): dist-visor/visor.html (sitio-visor.mjs la lleva).
// Al final dice qué archivos publicar con el Artifact.
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const OUT = 'dist-visor';
const armar = (privado, outDir) => build({ configFile: false, logLevel: 'warn', plugins: [viteSingleFile()],
  define: { 'import.meta.env.VITE_PRIVADO': JSON.stringify(privado ? '1' : '0') },
  build: { target: 'es2022', outDir, emptyOutDir: true, chunkSizeWarningLimit: 8000, rollupOptions: { input: 'visor.html' } } });
// el del sitio
await armar(false, OUT);
// el del Artifact, aparte, y su fragmento
await armar(true, OUT + '/privado');
const html = readFileSync(`${OUT}/privado/visor.html`, 'utf8');
rmSync(`${OUT}/privado`, { recursive: true, force: true });
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<meta charset="utf-8">\s*/i, '').replace(/<meta name="viewport"[^>]*>\s*/i, '');
const body = html.match(/<body([^>]*)>([\s\S]*?)<\/body>/);
// (el Artifact pone su propio <body>: un script le copia la clase de partida del visor)
const frag = head.trim() + '\n' + `<script>document.body.className=${JSON.stringify((body[1].match(/class="([^"]*)"/) || [])[1] || '')};</script>` + '\n' + body[2].trim() + '\n';
writeFileSync(`${OUT}/visor-serie.html`, frag);
writeFileSync(`${OUT}/prueba.html`, '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>\n' + frag + '</body></html>');
// las revisiones, al lado
if (existsSync('serie/revisiones')) cpSync('serie/revisiones', `${OUT}/revisiones`, { recursive: true, filter: (f) => !f.endsWith('.md') });
const archivos = [];
const recorrer = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? recorrer(p) : archivos.push(p.slice(OUT.length + 1)); } };
if (existsSync(`${OUT}/revisiones`)) recorrer(`${OUT}/revisiones`);
console.log(`${OUT}/visor-serie.html`, frag.length / 1024 | 0, 'KB');
console.log(`${OUT}/visor.html (el del sitio)`, readFileSync(`${OUT}/visor.html`).length / 1024 | 0, 'KB');
console.log('Para el Artifact: file_path dist-visor/visor-serie.html, root dist-visor, files:', JSON.stringify(archivos));
