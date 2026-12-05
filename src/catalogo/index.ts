// El catálogo de piezas del visor: todo lo que se puede mirar solo, por grupos (tipos.ts). Para sumar una pieza, se
// agrega aquí o en el archivo de su grupo.
import { OBJETOS } from '../objetos';
import { PERSONAS } from './personas';
import { ARBOLES_P } from './arboles';
import { CASAS_P } from './casas';
import { ANIMALES_P } from './animales';
import type { Pieza } from './tipos';

// los objetos del taller: los de cómo se construye, por pasos, y los muestrarios (todo un grupo junto, en filas)
const MUESTRARIOS = new Set(['personajes', 'rostros', 'arboles', 'casas']);
const ARCHIVO: Record<string, string> = { muro: 'src/objetos/muro.ts', ventana: 'src/objetos/ventana.ts', dovela: 'src/objetos/dovela.ts', grieta: 'src/objetos/grieta.ts',
  asiento: 'src/objetos/asiento.ts', personajes: 'src/objetos/personajes.ts', rostros: 'src/objetos/rostros.ts', arboles: 'src/objetos/arboles.ts', casas: 'src/objetos/casas.ts' };
const DEL_TALLER: Pieza[] = OBJETOS.map((o) => ({
  id: o.id, nombre: o.nombre, grupo: MUESTRARIOS.has(o.id) ? 'Muestrarios' : 'Cómo se construye', archivo: ARCHIVO[o.id] ?? 'src/objetos/', ajustes: [], objeto: o,
  nota: MUESTRARIOS.has(o.id) ? 'Todos juntos, en filas, con su reloj: para comparar.' : 'Paso a paso, con su reloj: lo que enseñan los insertos de los episodios.',
}));

export const CATALOGO: Pieza[] = [...PERSONAS, ...ANIMALES_P, ...ARBOLES_P, ...CASAS_P, ...DEL_TALLER];
export const piezaDe = (id: string) => CATALOGO.find((p) => p.id === id);
export { GRUPOS, valoresDe, type Pieza, type Valores, type Ajuste } from './tipos';
