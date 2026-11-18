// Deja la versión de dist/ como pieza publicable del sitio, en Life: nico/obra/piezas/iglesia/index.html.
// La publica después el sitio (nico/obra/website) con su `npm run deploy`, que es la reja humana.
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
const destino = resolve('../../obra/piezas/iglesia/index.html');
if (!existsSync(resolve('../../obra'))) { console.error('No encuentro nico/obra junto a este repositorio.'); process.exit(1); }
mkdirSync(dirname(destino), { recursive: true });
copyFileSync('dist/index.html', destino);
console.log('pieza del sitio:', destino, (statSync(destino).size / 1024 | 0) + ' KB');
