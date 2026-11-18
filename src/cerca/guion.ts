// El guion de un detalle: sus fases en orden, cada una con la hora en que empieza. Los pasos de la ficha, los
// rótulos y la coreografía se escriben contra las fases, no contra segundos sueltos: T('clave', 0.5) es medio
// segundo después de que empieza la fase de la clave. Para mover, alargar o acortar una fase basta cambiar su hora
// aquí, y todo lo que ocurre dentro la sigue.
//
// La regla para escribir una hora: se cuenta desde la fase en que ocurre (la última que ya empezó). Una acción
// que cruza a la fase siguiente termina contada desde esa otra.
import type { Paso } from './detalle';

export interface TextoPaso { id: string; n: string; txt: string }

export function guion<F extends string>(fases: Record<F, number>, dur: number) {
  const ids = Object.keys(fases) as F[];
  for (let i = 1; i < ids.length; i++) if (fases[ids[i]] <= fases[ids[i - 1]]) throw new Error(`guion: la fase ${ids[i]} empieza antes que ${ids[i - 1]}`);
  const fin = (id: F) => { const i = ids.indexOf(id); return i < ids.length - 1 ? fases[ids[i + 1]] : dur; };
  return {
    dur, fin,
    T: (id: F, dt = 0) => fases[id] + dt,
    // los pasos de la ficha, uno por fase, con sus textos (en textos.ts, por el nombre de la fase)
    pasos(textos: TextoPaso[]): Paso[] {
      const faltan = ids.filter((id) => !textos.some((p) => p.id === id)), sobran = textos.filter((p) => !(p.id in fases));
      if (faltan.length || sobran.length) throw new Error(`guion: pasos sin fase (${sobran.map((p) => p.id)}) o fases sin paso (${faltan})`);
      return ids.map((id) => { const p = textos.find((q) => q.id === id); return { n: p.n, txt: p.txt, t0: fases[id], t1: fin(id) }; });
    },
  };
}
