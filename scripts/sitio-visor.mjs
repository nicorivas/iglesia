// Deja el visor de la serie como pieza del sitio, en Life: nico/obra/piezas/iglesia-en-obra/index.html, la página
// entera (no el fragmento del Artifact), con noindex: se comparte por enlace, no se busca. Su .md, al lado, dice si se
// publica (`publico`) y que va sin artículo (`solo_pieza`). La publica el sitio (nico/obra/website) con su
// `npm run deploy`, que es la reja humana. Antes: `npm run visor-web`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
const destino = resolve('../../obra/piezas/iglesia-en-obra/index.html');
if (!existsSync(resolve('../../obra'))) { console.error('No encuentro nico/obra junto a este repositorio.'); process.exit(1); }
let html = readFileSync('dist-visor/visor.html', 'utf8');
if (!html.includes('name="robots"')) html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">');
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, html);
const md = resolve(dirname(destino), 'iglesia-en-obra.md');
if (!existsSync(md)) writeFileSync(md, `---
schema: 1
titulo: "Iglesia en obra: el visor de la serie"
fecha: ${new Date().toISOString().slice(0, 10)}
estado: borrador
publico: false
solo_pieza: true
slug: "iglesia-en-obra"
pieza: "index.html"
---

El visor de la serie «Iglesia en obra», en construcción: la iglesia de 1190 a 1500, el taller con los objetos de detalle
y la conversación de muestra. Se publica como pieza sola, sin artículo, en /piezas/iglesia-en-obra/, para compartir una
vista exacta con su enlace (el botón «Enlace» del visor).
`);
console.log('pieza del sitio:', destino, (html.length / 1024 | 0) + ' KB');
