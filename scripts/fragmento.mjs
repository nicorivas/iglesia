// El Artifact envuelve la página en su propio documento: le pasamos solo lo de adentro (título, estilos, cuerpo y
// script), sin <!doctype>, <html>, <head> ni <body>. Sale de dist/index.html y queda en dist/iglesia.html.
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<meta charset="utf-8">\s*/i, '').replace(/<meta name="viewport"[^>]*>\s*/i, '').replace(/<style data-local>.*?<\/style>\s*/, '');
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
writeFileSync('dist/iglesia.html', head.trim() + '\n' + body.trim() + '\n');
console.log('dist/iglesia.html', (head.length + body.length) / 1024 | 0, 'KB');
