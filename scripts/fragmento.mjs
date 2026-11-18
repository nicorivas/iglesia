// El Artifact envuelve la página en su propio documento: le pasamos solo lo de adentro (título, estilos, cuerpo y
// script), sin <!doctype>, <html>, <head> ni <body>. Sale de dist/index.html y queda en dist/iglesia.html.
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<meta charset="utf-8">\s*/i, '').replace(/<meta name="viewport"[^>]*>\s*/i, '').replace(/<style data-local>.*?<\/style>\s*/, '');
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
const frag = head.trim() + '\n' + body.trim() + '\n';
writeFileSync('dist/iglesia.html', frag);
// la misma página envuelta como la envuelve el Artifact, para probar el fragmento en el navegador
writeFileSync('dist/prueba-artifact.html', '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>\n' + frag + '</body></html>');
console.log('dist/iglesia.html', (head.length + body.length) / 1024 | 0, 'KB');
