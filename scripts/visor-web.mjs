// El visor de la serie en un solo HTML, para mirarlo en la web (Artifact privado de Nico, enlace en el README).
// Deja dist-visor/visor-serie.html (el fragmento que se publica: el Artifact pone el documento alrededor) y
// dist-visor/prueba.html (el mismo fragmento envuelto, para abrirlo en el navegador antes de publicar).
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync, writeFileSync } from 'node:fs';
const OUT = 'dist-visor';
await build({ configFile: false, logLevel: 'warn', plugins: [viteSingleFile()],
  build: { target: 'es2022', outDir: OUT, emptyOutDir: true, chunkSizeWarningLimit: 8000, rollupOptions: { input: 'visor.html' } } });
const html = readFileSync(`${OUT}/visor.html`, 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<meta charset="utf-8">\s*/i, '').replace(/<meta name="viewport"[^>]*>\s*/i, '');
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
const frag = head.trim() + '\n' + body.trim() + '\n';
writeFileSync(`${OUT}/visor-serie.html`, frag);
writeFileSync(`${OUT}/prueba.html`, '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>\n' + frag + '</body></html>');
console.log(`${OUT}/visor-serie.html`, frag.length / 1024 | 0, 'KB');
