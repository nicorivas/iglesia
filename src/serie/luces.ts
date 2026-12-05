// Las luces de la serie, por hora del día (apariencia.ts, LUZ; el rumbo del sol, desde el este hacia el sur): las usan
// los planos de los episodios (e0.ts) y el visor, para mirar una pieza sola con la luz que tendrá (src/catalogo/).
export type Luz = Record<string, string | number>;
// El alba (Nico, 4-dic, entre tres versiones: «la C»): el sol a 7°, cálido, con las sombras largas que dejan las calles
// en sombra y encienden los tejados y las fachadas al este; poco cielo de relleno, que la sombra no se aclare; el cielo
// en degradé, azul arriba y rosado en el horizonte, con la franja rosa y la sombra de la tierra del lado contrario al
// sol; la neblina baja en el llano, de la que salen las lomas y la sierra; y la sombra que abarca toda la villa
// (apariencia.ts, atmosfera y sombraPara)
export const ALBA: Luz = { solRumbo: -30, solAltura: 7, solFuerza: 3.4, solColor: '#ffb98c', cieloFuerza: 0.85, cieloArriba: '#a9b8e4', cieloSuelo: '#86746a', relleno: 0.4,
  expo: 1.08, calid: 0.04, satu: 1.05, fondo: '#dccfd8', sombraAbarca: 3.2,
  cieloZenit: '#8aa2d6', cieloHorizonte: '#e6d4da', cieloSol: '#ffdcb0', franja: '#f2bcc0', franjaFuerza: 0.85, sombraTierra: '#9ea8c8', sombraFuerza: 0.55,
  neblina: 0.75, neblinaAlto: 32, neblinaLejos: 1300 };
export const MAÑANA: Luz = { solRumbo: 35, solAltura: 38 };
export const MEDIODIA: Luz = {};
export const OCASO: Luz = { solRumbo: 212, solAltura: 8, solFuerza: 1.7, solColor: '#ffb27a', cieloArriba: '#f0d2c2', cieloSuelo: '#7c6858', expo: 0.96, calid: 0.1, fondo: '#ecd8ca' };
export const LLUVIA: Luz = { solFuerza: 0.45, cieloArriba: '#c8cdd6', cieloSuelo: '#7e786e', expo: 0.9, satu: 0.8, fondo: '#b8bfc8' };
// los insertos, sobre el gris de la lluvia y no sobre el negro (Nico, 23-nov: «no me gusta que exista tanto espacio en negro»)
export const INSERTO: Luz = { fondo: '#b8bfc8' };
// las de una pieza sola en el visor, con su nombre
export const LUCES: Record<string, Luz> = { mañana: MAÑANA, mediodía: MEDIODIA, alba: ALBA, ocaso: OCASO, lluvia: LLUVIA };
