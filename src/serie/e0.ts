// Episodio 0, «La villa» (el prólogo de la biblia). El primer video de la cuenta presenta el lugar antes de la obra: un
// lunes de julio de 1437, del alba al anochecer, en viñetas (serie/investigacion/la-aldea.md §5), con la iglesia románica
// ya vieja; después, ese otoño, la grieta y por qué (la-grieta.md §4); al final, el llamado a seguir la cuenta, el mismo
// de todos los episodios (Nico, 23-nov). El guion y el post, en serie/episodios/e00-la-villa.md.
//
// Cada viñeta es un plano con su cámara, que se mueve apenas. El año casi no cambia (la primavera de 1437); la gente, el
// viento y los pájaros corren en su propio reloj (vida.ts), y cada viñeta toma el tramo de ese reloj donde pasa lo suyo
// (la mujer llega al puesto, la aguadora a la fuente).
import * as THREE from 'three';
import { conLlamado, type Plano } from './plano';
import type { Texto } from './cuadro';
import type { Animo } from './vida';
import { Toma, acercar, suave } from './camara';
import { VIEJA_PLAN } from './iglesia';
import { MAESTRO } from './vida';
import { leerRotulos, lineasDe, revisar, type Linea } from './rotulos';
import TEXTOS from '../../serie/episodios/e00-textos.md?raw';

const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const AÑO = 1437.55;                                   // un lunes de julio de 1437: siega, cigüeñas con pollos, vencejos
const FUNDE = 0.35;
const ver = (s: number, a: number, b: number) => suave(Math.min((s - a) / FUNDE, (b - s) / FUNDE, 1));

// la luz del día, de una viñeta a otra (apariencia.ts, LUZ); el rumbo del sol, desde el este hacia el sur
type Luz = Record<string, string | number>;
// El alba (Nico, 4-dic, entre tres versiones: «la C»): el sol a 7°, cálido, con las sombras largas que dejan las calles
// en sombra y encienden los tejados y las fachadas al este; poco cielo de relleno, que la sombra no se aclare; el cielo
// en degradé, azul arriba y rosado en el horizonte, con la franja rosa y la sombra de la tierra del lado contrario al
// sol; la neblina baja en el llano, de la que salen las lomas y la sierra; y la sombra que abarca toda la villa
// (apariencia.ts, atmosfera y sombraPara)
const ALBA: Luz = { solRumbo: -30, solAltura: 7, solFuerza: 3.4, solColor: '#ffb98c', cieloFuerza: 0.85, cieloArriba: '#a9b8e4', cieloSuelo: '#86746a', relleno: 0.4,
  expo: 1.08, calid: 0.04, satu: 1.05, fondo: '#dccfd8', sombraAbarca: 3.2,
  cieloZenit: '#8aa2d6', cieloHorizonte: '#e6d4da', cieloSol: '#ffdcb0', franja: '#f2bcc0', franjaFuerza: 0.85, sombraTierra: '#9ea8c8', sombraFuerza: 0.55,
  neblina: 0.75, neblinaAlto: 32, neblinaLejos: 1300 };
const MAÑANA: Luz = { solRumbo: 35, solAltura: 38 };
const MEDIODIA: Luz = {};
const OCASO: Luz = { solRumbo: 212, solAltura: 8, solFuerza: 1.7, solColor: '#ffb27a', cieloArriba: '#f0d2c2', cieloSuelo: '#7c6858', expo: 0.96, calid: 0.1, fondo: '#ecd8ca' };
const LLUVIA: Luz = { solFuerza: 0.45, cieloArriba: '#c8cdd6', cieloSuelo: '#7e786e', expo: 0.9, satu: 0.8, fondo: '#b8bfc8' };

// Una viñeta: dur segundos; la cámara va de `de` a `a` (parejo, sin detenerse en el medio); `seg` es dónde empieza en el
// reloj de la gente; las líneas, en segundos de la viñeta; el título del episodio solo en la primera.
// Los textos, de su archivo (serie/episodios/e00-textos.md; rotulos.ts): ahí se editan, plano por plano por su nombre
// (Nico, 4-dic: «quiero poder editarlos fácilmente»). Cada línea dice lo que se ve en ese plano, en presente y con su
// sujeto, sin comentarlo, y va donde no tapa lo que se muestra (abajo, como un subtítulo, o arriba bajo el año: cuadro.ts)
const R = leerRotulos(TEXTOS);
interface Viñeta { nombre: string; dur: number; de: Toma; a: Toma; seg: number; lineas?: Linea[]; animo?: Animo; año?: (s: number) => number; titulo?: boolean; luz?: Luz; entrada?: number }
function viñeta(v: Viñeta): Plano {
  const año = v.año ?? (() => AÑO), lineas = v.lineas ?? lineasDe(R, v.nombre, v.dur);
  return {
    nombre: v.nombre, escena: 'maqueta', dur: v.dur, animo: v.animo, luz: v.luz,
    obra: año, gente: (s) => v.seg + s,
    camara: (s) => mezcla(v.de, v.a, s / v.dur, v.entrada),
    textos: (s) => {
      const out: Texto[] = [{ tipo: 'año', txt: String(Math.floor(año(s))), a: 1 }];
      if (v.titulo && R.titulo) out.push({ tipo: 'titulo', txt: R.titulo, a: ver(s, 0.2, v.dur) });
      for (const [a, b, txt, donde] of lineas) if (s > a && s < b) out.push({ tipo: 'linea', txt, a: ver(s, a, b), donde });
      return out;
    },
  };
}
// de una toma a otra a velocidad pareja (un poco de entrada y salida), el ancho sobre su logaritmo; si las dos piden su
// lente, también la lente
function mezcla(a: Toma, b: Toma, u: number, entrada = 0.15): Toma {
  const e = entrada * suave(u) + (1 - entrada) * Math.min(1, Math.max(0, u));
  const fov = a.fov !== undefined && b.fov !== undefined ? a.fov * Math.pow(b.fov / a.fov, e) : undefined;
  return { mira: a.mira.clone().lerp(b.mira, e), ancho: a.ancho * Math.pow(b.ancho / a.ancho, e), az: a.az + (b.az - a.az) * e, el: a.el + (b.el - a.el) * e, fov, centro: b.centro ?? a.centro };
}

// ---------- el lunes, del alba al anochecer ----------
const DIA: Plano[] = [
  // el alba: la villa entera en su tierra, desde afuera y bajo, con la sierra y el cielo arriba (Nico, 2-dic: le faltaba
  // dónde estamos); la cámara entra por encima de la cerca y baja hasta la plaza. Con su propia lente, la de un plano
  // con horizonte (40°), y no la casi ortográfica de los panorámicos: sin perspectiva no hay horizonte. Arranca mirando
  // casi al frente, con el horizonte a un tercio desde arriba (Nico, 4-dic: «la C»), para que el título caiga sobre el
  // cielo y la sierra y la villa quede entera abajo
  viñeta({ nombre: 'alba', dur: 7, seg: 0, titulo: true, luz: ALBA, entrada: 0.6,
    de: { mira: P(-20, 40, -15), ancho: 150, az: 52, el: 3, fov: 40 }, a: { mira: P(-14, 3, -2), ancho: 72, az: 66, el: 33, fov: 40 } }),
  // el olmo con el viento, y dos niños que se persiguen alrededor (el olmo, de fondo: no se enseña como dato)
  viñeta({ nombre: 'olmo', dur: 4.5, seg: 3, luz: MAÑANA, animo: { viento: 0.07 },
    de: { mira: P(-11, 6.5, 18.6), ancho: 24, az: 192, el: 14 }, a: { mira: P(-11, 6.2, 18.6), ancho: 21, az: 184, el: 13 } }),
  // el mercado: una mujer llega al puesto del toldo rojo; de cerca, pregunta y sonríe (plano), y el hortelano le
  // contesta, cobra y le da (contraplano). Los dos, de tres cuartos, cabeza y hombros, con un lente más largo (30°) que
  // aplana la cara (vida.ts: la compradora y el hortelano, al mismo reloj; ella llega al puesto en el segundo 10)
  viñeta({ nombre: 'mercado', dur: 3.4, seg: 7.6, luz: MAÑANA,
    de: { mira: P(-30.6, 1.3, 12.4), ancho: 10, az: 2, el: 18 }, a: { mira: P(-31, 1.3, 12.8), ancho: 8.6, az: 9, el: 17 } }),
  viñeta({ nombre: 'compra', dur: 2.6, seg: 11, luz: MAÑANA,
    de: { mira: P(-31.33, 1.52, 12.67), ancho: 0.72, az: 72, el: 8, fov: 30 }, a: { mira: P(-31.33, 1.52, 12.67), ancho: 0.64, az: 67, el: 8, fov: 30 } }),
  viñeta({ nombre: 'vende', dur: 2.4, seg: 13.6, luz: MAÑANA,
    de: { mira: P(-31.69, 1.6, 14.43), ancho: 0.72, az: -50, el: 2, fov: 30 }, a: { mira: P(-31.69, 1.6, 14.43), ancho: 0.64, az: -55, el: 2, fov: 30 } }),
  // a la fuente, a buscar agua
  viñeta({ nombre: 'fuente', dur: 5, seg: 4.5, luz: MAÑANA,
    de: { mira: P(-24.5, 1.2, -12), ancho: 11, az: 120, el: 20 }, a: { mira: P(-24.5, 1.2, -12), ancho: 9.5, az: 112, el: 19 } }),
  // afuera, el pastor con sus ovejas por el camino, entre el trigo y las viñas
  viñeta({ nombre: 'campo', dur: 5, seg: 14, luz: MAÑANA,
    de: { mira: P(33.5, 0.8, 20.2), ancho: 13, az: 70, el: 28 }, a: { mira: P(30.5, 0.8, 20.2), ancho: 11.5, az: 78, el: 27 } }),
  // el mediodía en la espadaña: tañen las campanas, y en el nido, con los pollos, llega la otra cigüeña y crotoran
  viñeta({ nombre: 'cigüeñas', dur: 5.5, seg: 1.2, luz: MEDIODIA, animo: { tañen: [[1.3, 7.2]] },
    de: { mira: P(-13, 13.8, 0), ancho: 8.5, az: 205, el: 9 }, a: { mira: P(-13, 14, 0), ancho: 7, az: 197, el: 10 } }),
  // el atrio: alrededor de la iglesia, el cementerio; junto a la puerta, las sepulturas (y una que se está cavando)
  viñeta({ nombre: 'atrio', dur: 5, seg: 6, luz: MEDIODIA,
    de: { mira: P(-6.6, 1.6, 5.4), ancho: 13, az: 62, el: 30 }, a: { mira: P(-6.4, 1.6, 5.2), ancho: 11.5, az: 70, el: 29 } }),
  // el anochecer: la villa entera y la iglesia chica en medio
  viñeta({ nombre: 'anochecer', dur: 5, seg: 20, luz: OCASO,
    de: { mira: P(-8, 4, 2), ancho: 40, az: 142, el: 30 }, a: { mira: P(-7, 4, 2), ancho: 34, az: 134, el: 29 } }),
];

// ---------- ese otoño: la grieta, y por qué ----------
const G0 = VIEJA_PLAN.grieta;
const LEJOS: Toma = { mira: P(-6.5, 3.6, 3), ancho: 22, az: 95, el: 26 };
const GRIETA: Toma = { mira: P(-6.4, 3.0, 3.3), ancho: 7.5, az: 70, el: 24 };
const raja = viñeta({ nombre: 'grieta', dur: 6, seg: 25, de: GRIETA, a: GRIETA, luz: LLUVIA, animo: { lluvia: 1, viento: 0.09 },
  año: (s) => G0 - 0.05 + 0.6 * suave((s - 1.2) / 4.6) });
raja.camara = (s) => s < 1.8 ? acercar(LEJOS, GRIETA, suave(s / 1.8)) : { ...GRIETA, ancho: GRIETA.ancho * (1 - 0.05 * suave((s - 1.8) / 4.2)) };
// el inserto del taller (objetos/grieta.ts): el mismo muro, con las sepulturas, el agua y el asiento; su reloj va en
// estaciones (cuatro por año) desde 1390, abreviado hasta 1420. En modo explicativo, la cámara mira desde arriba en
// diagonal, isométrica (el 35°), con el lente casi paralelo (Nico, 24-nov: «de frente no deja ver cómo se mueve la tierra
// realmente»); para mirar el corte, al bloque de tierra de delante se le quita la esquina de delante de la puerta.
const est = (a: number) => a < 1420 ? (a - 1390) * 8 / 30 : 8 + (a - 1420) * 4;
// tres planos (Nico, 24-nov: «todavía creo que la parte de cómo se quiebra no se entiende… ¿otra cámara? ¿un corte?»):
// desde arriba, las sepulturas junto a la puerta y el agua del alero que les cae encima; en corte, de lado, la tierra
// que se empapa y cede bajo el cimiento (objetos/asiento.ts); y de nuevo desde arriba, más cerca y con la tierra cortada
// por la fosa, la tierra que se aprieta y el muro que se parte en arco. En los dos últimos, el asiento está exagerado diez
// veces.
// los insertos, sobre el gris de la lluvia y no sobre el negro (Nico, 23-nov: «no me gusta que exista tanto espacio en negro»)
const INSERTO: Luz = { fondo: '#b8bfc8' };
// desde arriba en diagonal, el sol de lado, entre el muro y el corte, para que se vean las dos caras de la tierra cortada
const INSERTO_ISO: Luz = { ...INSERTO, solRumbo: 52, solAltura: 50 };
const FRENTE: Toma = { mira: P(-0.6, 3.0, 2.2), ancho: 11, az: 45, el: 35, fov: 3 };
const linea = (PQ: Linea[]) => (s: number) => PQ.filter(([a, b]) => s > a && s < b).map(([a, b, txt]) => ({ tipo: 'linea' as const, txt, a: ver(s, a, b) }));
const porque: Plano = {
  nombre: 'por qué', escena: 'objeto', objeto: 'grieta', dur: 6.2, luz: INSERTO_ISO,
  // las sepulturas, de 1424 a 1435; después, un otoño de lluvias (el de 1435), con el suelo de delante puesto
  obra: (s) => s < 3.1 ? est(1424 + 11.5 * s / 3.1) : est(1435.76 + 0.2 * (s - 3.1) / 3.1), gente: (s) => s,
  camara: (s) => ({ ...FRENTE, ancho: FRENTE.ancho * (1 - 0.05 * suave(s / 6.2)) }),
  lluvia: (s) => suave((s - 2.9) / 0.6),     // mientras pasan los años, sin lluvia; empieza con «Y el agua del alero…»
  textos: linea(lineasDe(R, 'por qué', 6.2)),
};
// (más abajo que antes, para que el cimiento y la fosa queden sobre lo que tapa Instagram, y no debajo: lo que se
// explica pasa ahí; lo de arriba del muro puede salir del cuadro)
const CORTE: Toma = { mira: P(0, 1.0, 0.45), ancho: 7.0, az: 180, el: 16, fov: 3 };
const cede: Plano = {
  nombre: 'cede', escena: 'objeto', objeto: 'asiento', dur: 8.2, luz: INSERTO,
  obra: (s) => 1.2 + 9.2 * s / 8.2, gente: (s) => s,
  camara: (s) => ({ ...CORTE, ancho: CORTE.ancho * (1 - 0.06 * suave(s / 8.2)) }),
  textos: linea(lineasDe(R, 'cede', 8.2)),
};
const CERCA_ARCO: Toma = { mira: P(0.6, 1.2, 1.6), ancho: 7.5, az: 38, el: 35, fov: 3 };
// desde arriba, girada hacia el corte de la tierra (Nico, 24-nov: «el problema es más bien la cámara, que de frente no
// deja ver cómo se mueve la tierra»): primero quieto, con el tramo que va a bajar marcado (en tono cálido, como en el
// corte) y las flechas; después baja despacio, la tierra de debajo se aprieta (sus vetas se doblan) y se abre la grieta
const parte: Plano = {
  nombre: 'se parte', escena: 'objeto', objeto: 'grieta', dur: 5.4, luz: INSERTO_ISO,
  obra: (s) => est(1437.7 + 0.58 * suave((s - 1.0) / 3.2)), gente: (s) => s,     // (sin llegar a 1438,3: ahí entra el maestro)
  camara: (s) => ({ ...CERCA_ARCO, ancho: CERCA_ARCO.ancho * (1 - 0.05 * suave(s / 5.4)) }),
  lluvia: () => 1,                           // el otoño de 1437 llueve de principio a fin (y el maestro llega con lluvia)
  textos: linea(lineasDe(R, 'se parte', 5.4)),
};
// el maestro que vino a verla (vida.ts): de cerca y desde la grieta (desde arriba, como lo vería ella), la mira
// preocupado; después, de espaldas, la señala, dice algo y se queda dudando, con las manos atrás
const [mx, mz] = MAESTRO;
const maestro = viñeta({ nombre: 'maestro', dur: 2.6, seg: 4.6, año: () => G0 + 0.65, luz: LLUVIA, animo: { lluvia: 1, viento: 0.09 },
  // (la cara un poco más abajo en el cuadro: la línea va arriba, sobre el bonete, y no le tapa la boca)
  de: { mira: P(mx, 1.6, mz), ancho: 0.75, az: -121, el: 18, fov: 30, centro: [0.48, 0.53] }, a: { mira: P(mx, 1.6, mz), ancho: 0.66, az: -116, el: 20, fov: 30, centro: [0.48, 0.53] } });
const señala = viñeta({ nombre: 'señala', dur: 3.4, seg: 7.2, año: () => G0 + 0.65, luz: LLUVIA, animo: { lluvia: 1, viento: 0.09 },
  // (lo mirado, más abajo en el cuadro: arriba entra la tarjeta del llamado, y no tiene que tapar la grieta)
  de: { mira: P(-6.0, 2.4, 5.2), ancho: 6.2, az: 64, el: 18, centro: [0.48, 0.56] }, a: { mira: P(-6.0, 2.5, 5.1), ancho: 5.6, az: 68, el: 18, centro: [0.48, 0.56] } });

export const E0: Plano[] = conLlamado([...DIA, raja, porque, cede, parte, maestro, señala]);
revisar(R, 'e0', E0.map((p) => p.nombre));
