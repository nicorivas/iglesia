// Los textos de los episodios, leídos de su archivo (Nico, 4-dic: «quiero poder editarlos fácilmente; lo vamos a
// necesitar frecuentemente en todos los videos»). Antes estaban escritos en el código de cada episodio (e0.ts) y
// copiados en el guion. Ahora viven en `serie/episodios/eNN-textos.md`, uno por episodio, y los de todos (el llamado
// del final) en `serie/episodios/textos-comunes.md`; el código solo los lee. Al guardar el archivo, el visor se pone al
// día solo (vite lo recarga), y el video sale con lo que diga.
//
// El formato, explicado para quien escribe, está en la cabeza de cada archivo. En corto:
//   Título: Prólogo · La villa          el título del episodio
//   ## fuente · arriba                  un plano (por su nombre en el código); «· arriba» sube la línea bajo el año
//   Una mujer llega a la fuente.        cada renglón, una línea; varias se reparten el plano a partes iguales
//   [0,9–6,6] Castilla, …               o con su tramo, en segundos desde que empieza el plano
import comunes from '../../serie/episodios/textos-comunes.md?raw';

export type Donde = 'arriba' | 'abajo';
export type Linea = [number, number, string, Donde?];
interface Plano { donde?: Donde; lineas: { de?: number; a?: number; txt: string }[] }
export interface Rotulos { titulo: string; planos: Map<string, Plano> }

const num = (s: string) => Number(s.trim().replace(',', '.'));
export function leerRotulos(md: string): Rotulos {
  const R: Rotulos = { titulo: '', planos: new Map() };
  let actual: Plano | null = null, comentario = false;
  for (const crudo of md.split('\n')) {
    const l = crudo.trim();
    if (comentario) { if (l.includes('-->')) comentario = false; continue; }
    if (l.startsWith('<!--')) { comentario = !l.includes('-->'); continue; }
    const t = /^título:\s*(.+)$/i.exec(l);
    if (t && !actual) { R.titulo = t[1].trim(); continue; }
    const h = /^##\s+(.+)$/.exec(l);
    if (h) {
      const [nombre, ...marcas] = h[1].split('·').map((x) => x.trim());
      actual = { donde: marcas.includes('arriba') ? 'arriba' : undefined, lineas: [] };
      R.planos.set(nombre.toLowerCase(), actual);
      continue;
    }
    if (!actual || !l || l.startsWith('#') || l.startsWith('>')) continue;
    const m = /^\[\s*([\d.,]+)\s*[–—-]\s*([\d.,]+)\s*\]\s*(.+)$/.exec(l);
    actual.lineas.push(m ? { de: num(m[1]), a: num(m[2]), txt: m[3].trim() } : { txt: l });
  }
  return R;
}

// las líneas de un plano de `dur` segundos: las que traen su tramo, con él; las demás, repartidas a partes iguales
// (desde 0,35 s hasta 0,25 s antes del final, con 0,2 s entre una y otra)
export function lineasDe(R: Rotulos, plano: string, dur: number): Linea[] {
  const P = R.planos.get(plano.toLowerCase());
  if (!P) return [];
  const n = P.lineas.length, ini = 0.35, fin = dur - 0.25, paso = (fin - ini) / Math.max(1, n);
  return P.lineas.map((x, i) => [x.de ?? ini + paso * i, x.a ?? (ini + paso * (i + 1) - (i < n - 1 ? 0.2 : 0)), x.txt, P.donde]);
}

// avisa (en la consola del visor) si el archivo nombra un plano que el episodio no tiene: un nombre mal escrito
export function revisar(R: Rotulos, episodio: string, nombres: string[]) {
  const hay = new Set(nombres.map((n) => n.toLowerCase()));
  for (const n of R.planos.keys()) if (!hay.has(n)) console.warn(`[textos] ${episodio}: el plano «${n}» no está en el episodio (los que hay: ${nombres.join(', ')})`);
}

// los de todos los episodios: el llamado del final
const C = (clave: string, def: string) => new RegExp(`^${clave}:\\s*(.+)$`, 'im').exec(comunes)?.[1].trim() ?? def;
export const COMUNES = { llamado: C('Llamado', 'Sigue la cuenta'), llamadoDebajo: C('Debajo', '') };
