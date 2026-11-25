// Arma los modelos hechos en Blender (scripts/blender/) y los deja en src/modelos/, como JSON que el visor lleva adentro.
// Blender corre sin pantalla; cada modelo, con su semilla y su alto.
//   npm run modelos                 todos
//   npm run modelos -- olmo-2       uno
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), SALIDA = join(RAIZ, 'src', 'modelos');
const BLENDER = process.env.BLENDER || '/Applications/Blender.app/Contents/MacOS/Blender';
if (!existsSync(BLENDER)) { console.error('no encuentro Blender: brew install --cask blender, o BLENDER=<ruta>'); process.exit(1); }
// nombre: [guion, semilla, alto en metros]. El olmo fue la prueba (olmo.py); las otras seis especies, con comun.py.
// Por especie, una o dos hechas (dos donde se repiten mucho en la tierra: encina, chopo, olivo, pino) y una joven.
const MODELOS = {
  'olmo-1': ['olmo', 1, 15], 'olmo-2': ['olmo', 2, 16], 'olmo-joven': ['olmo', 3, 8.5],
  'encina-1': ['encina', 1, 9], 'encina-2': ['encina', 2, 8.5], 'encina-joven': ['encina', 3, 5],
  'chopo-1': ['chopo', 1, 21], 'chopo-2': ['chopo', 2, 22], 'chopo-joven': ['chopo', 3, 11],
  'almendro-1': ['almendro', 1, 5.5], 'almendro-joven': ['almendro', 3, 3],
  'olivo-1': ['olivo', 1, 5], 'olivo-2': ['olivo', 2, 5.5], 'olivo-joven': ['olivo', 3, 3],
  'pino-1': ['pino', 1, 14], 'pino-2': ['pino', 2, 15], 'pino-joven': ['pino', 3, 7.5],
  'sauce-1': ['sauce', 1, 9], 'sauce-joven': ['sauce', 3, 5],
};
mkdirSync(SALIDA, { recursive: true });
// `npm run modelos -- encina` arma las de una especie; `-- encina-2`, una sola
const pedidos = process.argv.slice(2);
for (const [nombre, [guion, semilla, alto]] of Object.entries(MODELOS)) {
  if (pedidos.length && !pedidos.includes(nombre) && !pedidos.includes(guion)) continue;
  const out = join(SALIDA, `${nombre}.json`), t0 = Date.now();
  const r = spawnSync(BLENDER, ['-b', '--factory-startup', '-P', join(RAIZ, 'scripts', 'blender', `${guion}.py`), '--', String(semilla), String(alto), out], { encoding: 'utf8' });
  const linea = (r.stdout || '').split('\n').find((l) => l.startsWith(guion));
  if (r.status !== 0 || !existsSync(out)) { console.error(`${nombre}: falló\n${(r.stderr || '').slice(-1500)}\n${(r.stdout || '').slice(-1500)}`); process.exitCode = 1; continue; }
  console.log(`${nombre}: ${linea.replace(/ ->.*/, '')} · ${(statSync(out).size / 1024).toFixed(0)} KB · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
