// Los episodios de la serie, leídos de la biblia (serie/biblia.md) al abrir el visor: así la línea de tiempo sigue a la
// biblia sin copiarla. De cada línea numerada salen el número, el título, la fecha, el nivel del plano y el texto.
import biblia from '../../serie/biblia.md?raw';

export interface Episodio {
  n: number; titulo: string; fecha: string; año: number; parte: string; iParte: number; nivel: string; texto: string;
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// «1443» → 1443.5; «mayo de 1492» → 1492.37; «24 de diciembre de 1470» → 1470.98; «1475–1479» → 1475.5
function año(fecha: string): number | null {
  const m = fecha.match(/(1[1-5]\d\d)/); if (!m) return null;
  const y = +m[1], mes = MESES.findIndex((x) => fecha.toLowerCase().includes(x));
  if (mes < 0) return y + 0.5;
  const dia = fecha.match(/(\d{1,2}) de /);
  return y + mes / 12 + (dia ? (+dia[1] - 1) / 365 : 1 / 24);
}
// el texto sin las marcas de fuente: ✓, claves entre corchetes y referencias a las investigaciones
const limpio = (s: string) => s
  .replace(/\s*✓\s*(pieza)?/g, ' ').replace(/\s*\[[^\]]*\]/g, '').replace(/,?\s*\*(modelo|gente|toledo|labra|aldea|grieta)\*\s*(§\s*[\d.]+)?/g, '')
  .replace(/,\s*\(/g, ' (')
  .replace(/\*\*/g, '').replace(/\s+/g, ' ').replace(/\s+([.,;:)])/g, '$1').replace(/\(\s*\)/g, '').trim();

export function leerEpisodios(): Episodio[] {
  const lineas = biblia.split('\n'), out: Episodio[] = [];
  let parte = '', iParte = -1, enLista = false, actual: string[] | null = null;
  const cerrar = () => {
    if (!actual) return;
    const bloque = actual.join(' ').replace(/\s+/g, ' ').trim(); actual = null;
    const m = bloque.match(/^(\d+)\. \*\*(.+?)\*\*\s*(?:\(([^)]*)\))?\.?\s*(.*)$/); if (!m) return;
    const [, n, titulo, fecha = '', resto] = m;
    const niv = resto.match(/\*([PQCD](?:[^*]*))\*\s*$/), texto = niv ? resto.slice(0, niv.index) : resto;
    out.push({ n: +n, titulo: titulo.replace(/\.$/, ''), fecha, año: año(fecha) ?? NaN, parte, iParte, nivel: niv ? niv[1].trim() : '', texto: limpio(texto) });
  };
  for (const l of lineas) {
    if (l.startsWith('## ')) { cerrar(); enLista = l.startsWith('## Las temporadas'); continue; }
    if (!enLista) continue;
    if (l.startsWith('### ')) { cerrar(); if (/^### (Prólogo|\d+\.)/.test(l)) { parte = l.slice(4).trim(); iParte++; } else enLista = !/El piloto|que se pueden sumar/.test(l) && enLista; continue; }
    if (/^\d+\. \*\*/.test(l)) { cerrar(); actual = [l]; continue; }
    if (actual && /^\s+\S/.test(l)) actual.push(l.trim());
    else if (actual && !l.trim()) cerrar();
  }
  cerrar();
  // los que caen en el mismo año sin mes se reparten a lo largo de ese año, en su orden
  const sinMes = new Map<number, Episodio[]>();
  for (const e of out) if (!Number.isNaN(e.año) && Math.abs(e.año % 1 - 0.5) < 1e-6) { const y = Math.floor(e.año); sinMes.set(y, [...(sinMes.get(y) || []), e]); }
  for (const [y, es] of sinMes) es.forEach((e, i) => { e.año = y + (i + 0.5) / es.length * 0.9 + 0.05; });
  // los del uso no traen año: van después de la consagración, uno tras otro
  let sig = 1497.6;
  for (const e of out) { if (Number.isNaN(e.año)) { e.año = sig; sig += 0.6; } else sig = Math.max(sig, e.año + 0.3); }
  return out.sort((a, b) => a.n - b.n);
}
