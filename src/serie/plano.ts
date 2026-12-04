// El plano: la unidad de un episodio. Dice, para cada segundo s desde su comienzo, qué año (o segundo de la obra de la
// web) es, qué hora tiene la gente, dónde está la cámara y qué se escribe encima. Aparte de episodios.ts para que cada
// episodio (e0.ts…) lo use sin importar la lista entera.
import { suave, type Toma } from './camara';
import type { Texto } from './cuadro';
import type { Animo } from './vida';

export const FPS = 30;
// la obra de la web, la iglesia de la serie (iglesia.ts), o un objeto del taller solo (objetos/), como un inserto que explica
export type Escena = 'obra' | 'maqueta' | 'objeto';

export interface Plano {
  nombre: string;
  escena?: Escena;                // por omisión, la obra
  objeto?: string;                // si la escena es un objeto del taller: cuál (su id); `obra` da entonces la hora de su reloj
  dur: number;                    // segundos
  obra: (s: number) => number;    // segundo de la obra de la web
  gente: (s: number) => number;   // reloj de la gente
  camara: (s: number) => Toma;
  textos?: (s: number) => Texto[]; // lo que se escribe encima (cuadro.ts)
  animo?: Animo;                   // en la maqueta: el viento, la lluvia y cuándo tañen las campanas (vida.ts), en el reloj de la gente
  lluvia?: (s: number) => number;  // en un inserto: cuánto llueve (0 a 1), si no se deja al reloj del objeto (que, corriendo años en
                                   // segundos, hacía llover un cuadro o dos por otoño: parpadeaba)
  luz?: Record<string, string | number>;   // la luz de este plano (apariencia.ts, LUZ), y `fondo`, el color del cielo
}
export const cuadros = (p: Plano) => Math.round(p.dur * FPS);

// El final de todos los episodios: el último instante del último plano sigue unos segundos (la gente y el viento
// siguen; la cámara se acerca apenas) y encima, la tarjeta del llamado a seguir la cuenta (cuadro.ts, LLAMADO).
export function conLlamado(planos: Plano[], dur = 4.5): Plano[] {
  const u = planos[planos.length - 1], fin = u.dur;
  const ver = (s: number) => suave(Math.min(s / 0.5, (dur - s) / 0.3, 1));
  return [...planos, {
    nombre: 'llamado', escena: u.escena, objeto: u.objeto, dur, animo: u.animo, luz: u.luz,
    obra: () => u.obra(fin), gente: (s) => u.gente(fin + s),
    camara: (s) => { const k = u.camara(fin); return { ...k, ancho: k.ancho * (1 - 0.04 * suave(s / dur)) }; },
    // (la tarjeta va arriba, donde estaba el año, que se apaga mientras ella entra: abajo tapaba lo último que se ve)
    textos: (s) => [
      ...(u.textos?.(fin) ?? []).filter((t) => t.tipo === 'año').map((t) => ({ ...t, a: 1 - ver(s) })),
      { tipo: 'llamado', txt: '', a: ver(s) },
    ],
  }];
}

