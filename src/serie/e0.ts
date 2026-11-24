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

const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const AÑO = 1437.55;                                   // un lunes de julio de 1437: siega, cigüeñas con pollos, vencejos
const FUNDE = 0.35;
const ver = (s: number, a: number, b: number) => suave(Math.min((s - a) / FUNDE, (b - s) / FUNDE, 1));

// la luz del día, de una viñeta a otra (apariencia.ts, LUZ); el rumbo del sol, desde el este hacia el sur
type Luz = Record<string, string | number>;
const ALBA: Luz = { solRumbo: -30, solAltura: 11, solFuerza: 1.9, solColor: '#ffc8a0', cieloArriba: '#c6d0ec', cieloSuelo: '#8a7c6a', expo: 1.0, calid: -0.03, fondo: '#c9d4ea' };
const MAÑANA: Luz = { solRumbo: 35, solAltura: 38 };
const MEDIODIA: Luz = {};
const OCASO: Luz = { solRumbo: 212, solAltura: 8, solFuerza: 1.7, solColor: '#ffb27a', cieloArriba: '#f0d2c2', cieloSuelo: '#7c6858', expo: 0.96, calid: 0.1, fondo: '#ecd8ca' };
const LLUVIA: Luz = { solFuerza: 0.45, cieloArriba: '#c8cdd6', cieloSuelo: '#7e786e', expo: 0.9, satu: 0.8, fondo: '#b8bfc8' };

// Una viñeta: dur segundos; la cámara va de `de` a `a` (parejo, sin detenerse en el medio); `seg` es dónde empieza en el
// reloj de la gente; las líneas, en segundos de la viñeta; el título del episodio solo en la primera.
interface Viñeta { nombre: string; dur: number; de: Toma; a: Toma; seg: number; lineas?: [number, number, string][]; animo?: Animo; año?: (s: number) => number; titulo?: boolean; luz?: Luz }
function viñeta(v: Viñeta): Plano {
  const año = v.año ?? (() => AÑO);
  return {
    nombre: v.nombre, escena: 'maqueta', dur: v.dur, animo: v.animo, luz: v.luz,
    obra: año, gente: (s) => v.seg + s,
    camara: (s) => mezcla(v.de, v.a, s / v.dur),
    textos: (s) => {
      const out: Texto[] = [{ tipo: 'año', txt: String(Math.floor(año(s))), a: 1 }];
      if (v.titulo) out.push({ tipo: 'titulo', txt: 'Prólogo · La villa', a: ver(s, 0.2, v.dur) });
      for (const [a, b, txt] of v.lineas ?? []) if (s > a && s < b) out.push({ tipo: 'linea', txt, a: ver(s, a, b) });
      return out;
    },
  };
}
// de una toma a otra a velocidad pareja (un poco de entrada y salida), el ancho sobre su logaritmo
function mezcla(a: Toma, b: Toma, u: number): Toma {
  const e = 0.15 * suave(u) + 0.85 * Math.min(1, Math.max(0, u));
  return { mira: a.mira.clone().lerp(b.mira, e), ancho: a.ancho * Math.pow(b.ancho / a.ancho, e), az: a.az + (b.az - a.az) * e, el: a.el + (b.el - a.el) * e };
}

// ---------- el lunes, del alba al anochecer ----------
const DIA: Plano[] = [
  // el alba: la villa entera en su tierra, con el humo de los hogares
  viñeta({ nombre: 'alba', dur: 5, seg: 0, titulo: true, luz: ALBA,
    de: { mira: P(-26, 8, -40), ancho: 105, az: 60, el: 24 }, a: { mira: P(-14, 3, -2), ancho: 72, az: 66, el: 33 },
    lineas: [[0.9, 5, 'Castilla, un lunes de julio de 1437.']] }),
  // el olmo con el viento, y dos niños que se persiguen alrededor (el olmo, de fondo: no se enseña como dato)
  viñeta({ nombre: 'olmo', dur: 4.5, seg: 3, luz: MAÑANA, animo: { viento: 0.07 },
    de: { mira: P(-11, 6.5, 18.6), ancho: 24, az: 192, el: 14 }, a: { mira: P(-11, 6.2, 18.6), ancho: 21, az: 184, el: 13 } }),
  // el mercado: una mujer llega al puesto, señala, paga y espera
  viñeta({ nombre: 'mercado', dur: 6, seg: 8, luz: MAÑANA,
    de: { mira: P(-30.6, 1.3, 12.4), ancho: 10, az: 2, el: 18 }, a: { mira: P(-31, 1.3, 12.6), ancho: 8.6, az: 9, el: 17 },
    lineas: [[0.5, 5.8, 'Los lunes hay mercado.']] }),
  // a la fuente, a buscar agua
  viñeta({ nombre: 'fuente', dur: 5, seg: 4.5, luz: MAÑANA,
    de: { mira: P(-24.5, 1.2, -12), ancho: 11, az: 120, el: 20 }, a: { mira: P(-24.5, 1.2, -12), ancho: 9.5, az: 112, el: 19 } }),
  // afuera, el pastor con sus ovejas por el camino, entre el trigo y las viñas
  viñeta({ nombre: 'campo', dur: 5, seg: 14, luz: MAÑANA,
    de: { mira: P(33.5, 0.8, 20.2), ancho: 13, az: 70, el: 28 }, a: { mira: P(30.5, 0.8, 20.2), ancho: 11.5, az: 78, el: 27 },
    lineas: [[0.4, 4.8, 'Alrededor, trigo y viñas.']] }),
  // el mediodía en la espadaña: tañen las campanas, y en el nido, con los pollos, llega la otra cigüeña y crotoran
  viñeta({ nombre: 'cigüeñas', dur: 5.5, seg: 1.2, luz: MEDIODIA, animo: { tañen: [[1.3, 7.2]] },
    de: { mira: P(-13, 13.8, 0), ancho: 8.5, az: 205, el: 9 }, a: { mira: P(-13, 14, 0), ancho: 7, az: 197, el: 10 },
    lineas: [[0.6, 5.3, 'En la espadaña anidan las cigüeñas.']] }),
  // el atrio: alrededor de la iglesia, el cementerio; junto a la puerta, las sepulturas (y una que se está cavando)
  viñeta({ nombre: 'atrio', dur: 5, seg: 6, luz: MEDIODIA,
    de: { mira: P(-6.6, 1.6, 5.4), ancho: 13, az: 62, el: 30 }, a: { mira: P(-6.4, 1.6, 5.2), ancho: 11.5, az: 70, el: 29 },
    lineas: [[0.4, 4.8, 'Alrededor de la iglesia, el cementerio.']] }),
  // el anochecer: la villa entera y la iglesia chica en medio
  viñeta({ nombre: 'anochecer', dur: 5, seg: 20, luz: OCASO,
    de: { mira: P(-8, 4, 2), ancho: 40, az: 142, el: 30 }, a: { mira: P(-7, 4, 2), ancho: 34, az: 134, el: 29 },
    lineas: [[0.3, 4.8, 'La villa creció. La iglesia, de hace dos siglos, se quedó chica.']] }),
];

// ---------- ese otoño: la grieta, y por qué ----------
const G0 = VIEJA_PLAN.grieta;
const LEJOS: Toma = { mira: P(-6.5, 3.6, 3), ancho: 22, az: 95, el: 26 };
const GRIETA: Toma = { mira: P(-6.4, 3.0, 3.3), ancho: 7.5, az: 70, el: 24 };
const raja = viñeta({ nombre: 'grieta', dur: 6, seg: 25, de: GRIETA, a: GRIETA, luz: LLUVIA, animo: { lluvia: 1, viento: 0.09 },
  año: (s) => G0 - 0.05 + 0.6 * suave((s - 1.2) / 4.6),
  lineas: [[0.3, 5.8, 'Ese otoño, con las lluvias, el muro del sur se raja.']] });
raja.camara = (s) => s < 1.8 ? acercar(LEJOS, GRIETA, suave(s / 1.8)) : { ...GRIETA, ancho: GRIETA.ancho * (1 - 0.05 * suave((s - 1.8) / 4.2)) };
// el inserto del taller (objetos/grieta.ts): el mismo muro, con las sepulturas, el agua y el asiento; su reloj va en
// estaciones (cuatro por año) desde 1390, abreviado hasta 1420. En modo explicativo, la cámara mira de frente y un poco
// desde arriba, con el lente casi paralelo (Nico, 23-nov); para mirar el corte, el suelo de delante se quita.
const est = (a: number) => a < 1420 ? (a - 1390) * 8 / 30 : 8 + (a - 1420) * 4;
const FRENTE: Toma = { mira: P(0.1, 1.2, 1.0), ancho: 11.5, az: 90, el: 24, fov: 3 };
const PQ: [number, number, string][] = [
  [0.3, 3.1, 'Junto a la puerta se entierra a los muertos: la tierra queda removida.'],
  [3.4, 6.5, 'El agua del alero cae ahí y se mete en la tierra.'],
  [6.8, 10.3, 'La tierra blanda cede bajo el cimiento, y el muro se parte en arco, por las juntas.'],
];
const porque: Plano = {
  nombre: 'por qué', escena: 'objeto', objeto: 'grieta', dur: 10.5,
  obra: (s) => s < 3.3 ? est(1424 + 12.5 * s / 3.3) : s < 6.6 ? est(1436.73 + 0.22 * (s - 3.3) / 3.3) : est(1437.7 + 0.58 * suave((s - 6.6) / 3.2)), gente: (s) => s,
  camara: (s) => ({ ...FRENTE, ancho: FRENTE.ancho * (1 - 0.06 * suave(s / 10.5)) }),
  textos: (s) => PQ.filter(([a, b]) => s > a && s < b).map(([a, b, txt]) => ({ tipo: 'linea' as const, txt, a: ver(s, a, b) })),
};
// el maestro que vino a verla
const maestro = viñeta({ nombre: 'maestro', dur: 4, seg: 4.6, año: () => G0 + 0.65, luz: LLUVIA,
  de: { mira: P(-6.2, 2.6, 4.2), ancho: 10, az: 70, el: 22 }, a: { mira: P(-6.2, 2.8, 4.0), ancho: 9, az: 76, el: 21 },
  lineas: [[0.3, 3.9, 'Llaman a un maestro para que la vea.']] });

export const E0: Plano[] = conLlamado([...DIA, raja, porque, maestro]);
