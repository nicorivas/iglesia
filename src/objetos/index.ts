// Los objetos de detalle que el taller del visor sabe mostrar (ver tipos.ts).
import { MURO } from './muro';
import { VENTANA } from './ventana';
import { DOVELA } from './dovela';
import { GRIETA_OBJ } from './grieta';
import { ARBOLES } from './arboles';
import { PERSONAJES } from './personajes';
import { ROSTROS } from './rostros';
import { ASIENTO } from './asiento';
import { CASAS } from './casas';
import type { Objeto } from './tipos';

export const OBJETOS: Objeto[] = [MURO, VENTANA, DOVELA, GRIETA_OBJ, ASIENTO, ARBOLES, CASAS, PERSONAJES, ROSTROS];
