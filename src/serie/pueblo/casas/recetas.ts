// Las recetas del motor de casas (Nico, 1-dic: «quizás deberías hacer un motor procedural, generativo, de casas, para que
// puedas generar variación más fácil»). Antes había una sola casa con unos interruptores, y salía la fachada de un pueblo
// blanco del XVIII: ventanas en cuadrícula, postigos pintados de colores y macetas, casi todo de cal. Ahora cada casa es
// de un tipo, y el tipo dice cómo se reparte todo lo que puede variar: el frente y el fondo, los pisos, de qué son los
// muros, qué puerta lleva, cuántos huecos y de qué clase, el tejado, la chimenea. planear.ts sortea una casa con su
// receta; armar.ts la levanta con las piezas. Lo que se cambie aquí se ve en toda la villa y en el muestrario del taller
// (?taller=casas).
//
// De dónde sale: las casas de piedra y ladrillo («mudéjar-toledano») y las cuevas-bodegas de Torrelaguna (folleto del
// ayuntamiento; las casas que quedan son de los siglos XVII y XVIII), las casas populares de entramado de madera
// (Comunidad de Madrid), el tapial reforzado con mampostería (Granada, XV-XVI). Lo demás es de oficio ⟨de trabajo⟩: en el
// XV, pocos huecos y chicos, puestos donde hacen falta; la madera sin pintar; el piso alto en saledizo sobre canes; casas
// de una pieza para los pobres; el pajar alto y ciego con su bocín; la portada de dovelas de las casas principales.

export type TipoCasa = 'pobre' | 'labrador' | 'artesano' | 'mercader' | 'principal' | 'pajar';
export type Muro = 'cal' | 'tapial' | 'adobe' | 'mamposteria' | 'toledano' | 'entramado';
export type ClasePuerta = 'sencilla' | 'portada' | 'carretera' | 'obrador';
type Rango = [number, number];
type Pesos<T extends string> = Partial<Record<T, number>>;

export interface Receta {
  nombre: string; texto: string;
  frente: Rango; fondo: Rango;
  pisos: { uno: number; sobrado: number; dos: number };   // pesos: una planta, una con sobrado (el desván con su ventano), dos
  alto1: Rango; alto2: Rango;                             // el alto del piso bajo (hasta el alero, si es de uno) y del alto
  bajo: Pesos<Muro>; alto: Pesos<Muro>;                    // de qué es el piso bajo y el alto
  zocalo: number;                                         // la probabilidad del zócalo de piedra (el tapial y el adobe siempre lo llevan)
  esquinas: Pesos<'silleria' | 'ladrillo' | 'nada'>;
  puerta: Pesos<ClasePuerta>;
  bajas: Rango; altas: Rango;                             // cuántas ventanas en el piso bajo y en el alto
  ventanuco: number;                                      // de las ventanas, cuántas son ventanucos (chicos, altos, sin postigos)
  reja: number; saledizo: number; solana: number; balcon: number; escudo: number; tienda: number;
  chimenea: number; humero: number;                       // la chimenea; si no tiene, el humo que sale entre las tejas
  pendiente: Rango;                                       // la del tejado (tangente)
  hastial: number;                                        // el tejado con la cumbrera perpendicular a la calle: el hastial al frente
  bodega: number;
}

export const RECETAS: Record<TipoCasa, Receta> = {
  pobre: {
    nombre: 'La casa pobre',
    texto: 'Una sola pieza, baja, de tapial o de adobe sin revocar: la puerta y, si acaso, un ventanuco. Casi nunca chimenea: el humo sale por entre las tejas.',
    frente: [4.2, 5.8], fondo: [4.4, 6], pisos: { uno: 1, sobrado: 0, dos: 0 }, alto1: [2.4, 2.85], alto2: [0, 0],
    bajo: { tapial: 0.45, adobe: 0.35, cal: 0.2 }, alto: {}, zocalo: 0.5, esquinas: { nada: 1 },
    puerta: { sencilla: 1 }, bajas: [0, 1], altas: [0, 0], ventanuco: 0.8,
    reja: 0.05, saledizo: 0, solana: 0, balcon: 0, escudo: 0, tienda: 0, chimenea: 0.12, humero: 0.6,
    pendiente: [0.4, 0.52], hastial: 0.05, bodega: 0.25,
  },
  labrador: {
    nombre: 'La casa de labor',
    texto: 'Ancha, con la puerta carretera por donde el carro pasa al corral, y el sobrado arriba para el grano y la paja, con su ventano. De mampostería, de tapial o encalada; pocas ventanas.',
    frente: [7, 10.5], fondo: [6.5, 8.5], pisos: { uno: 0.25, sobrado: 0.5, dos: 0.25 }, alto1: [2.8, 3.3], alto2: [2.2, 2.6],
    bajo: { mamposteria: 0.35, tapial: 0.35, cal: 0.3 }, alto: { tapial: 0.4, cal: 0.35, entramado: 0.25 }, zocalo: 0.6, esquinas: { nada: 0.6, silleria: 0.2, ladrillo: 0.2 },
    puerta: { carretera: 0.8, sencilla: 0.2 }, bajas: [0, 2], altas: [1, 2], ventanuco: 0.45,
    reja: 0.25, saledizo: 0.1, solana: 0.15, balcon: 0, escudo: 0, tienda: 0, chimenea: 0.55, humero: 0.4,
    pendiente: [0.4, 0.55], hastial: 0.08, bodega: 0.7,
  },
  artesano: {
    nombre: 'La casa del oficio',
    texto: 'Angosta y de dos pisos: abajo el obrador abierto a la calle o la puerta y una ventana; arriba la vivienda, muchas veces de entramado y volada sobre canes.',
    frente: [4.6, 6.8], fondo: [6, 8.5], pisos: { uno: 0.15, sobrado: 0.15, dos: 0.7 }, alto1: [2.8, 3.2], alto2: [2.3, 2.7],
    bajo: { cal: 0.45, mamposteria: 0.3, tapial: 0.25 }, alto: { entramado: 0.5, cal: 0.35, tapial: 0.15 }, zocalo: 0.6, esquinas: { nada: 0.7, ladrillo: 0.3 },
    puerta: { obrador: 0.4, sencilla: 0.6 }, bajas: [0, 1], altas: [1, 2], ventanuco: 0.3,
    reja: 0.3, saledizo: 0.45, solana: 0.08, balcon: 0.05, escudo: 0, tienda: 0, chimenea: 0.5, humero: 0.3,
    pendiente: [0.42, 0.55], hastial: 0.05, bodega: 0.5,
  },
  mercader: {
    nombre: 'La casa con tienda',
    texto: 'En las calles que llevan a las puertas: la tienda abierta, con su tablero y su tejadillo, la puerta de la casa al lado y el piso alto volado.',
    frente: [5.8, 8.5], fondo: [7, 9], pisos: { uno: 0.1, sobrado: 0.1, dos: 0.8 }, alto1: [2.9, 3.3], alto2: [2.4, 2.8],
    bajo: { cal: 0.55, mamposteria: 0.3, toledano: 0.15 }, alto: { cal: 0.45, entramado: 0.4, toledano: 0.15 }, zocalo: 0.7, esquinas: { nada: 0.5, ladrillo: 0.3, silleria: 0.2 },
    puerta: { sencilla: 0.85, portada: 0.15 }, bajas: [0, 1], altas: [1, 3], ventanuco: 0.15,
    reja: 0.5, saledizo: 0.5, solana: 0, balcon: 0.15, escudo: 0, tienda: 1, chimenea: 0.7, humero: 0.2,
    pendiente: [0.42, 0.55], hastial: 0, bodega: 0.6,
  },
  principal: {
    nombre: 'La casa principal',
    texto: 'De hidalgo, de clérigo o de mercader rico: la portada de dovelas, las esquinas de sillería, piedra o piedra con ladrillo, rejas en las ventanas bajas y a veces las armas sobre la puerta.',
    frente: [8.5, 12.5], fondo: [8, 10], pisos: { uno: 0, sobrado: 0.15, dos: 0.85 }, alto1: [3.2, 3.6], alto2: [2.6, 3.0],
    bajo: { toledano: 0.4, mamposteria: 0.35, cal: 0.25 }, alto: { toledano: 0.35, mamposteria: 0.25, cal: 0.3, entramado: 0.1 }, zocalo: 0.8, esquinas: { silleria: 0.75, ladrillo: 0.25 },
    puerta: { portada: 0.85, carretera: 0.15 }, bajas: [1, 3], altas: [2, 3], ventanuco: 0.1,
    reja: 0.85, saledizo: 0.1, solana: 0.1, balcon: 0.25, escudo: 0.45, tienda: 0, chimenea: 1, humero: 0,
    pendiente: [0.42, 0.52], hastial: 0, bodega: 0.9,
  },
  pajar: {
    nombre: 'El pajar',
    texto: 'Alto y ciego: el portón abajo y el bocín arriba, por donde se mete la paja. De tapial o de mampostería sin revocar; a veces con el hastial a la calle.',
    frente: [5, 8], fondo: [5.5, 8], pisos: { uno: 1, sobrado: 0, dos: 0 }, alto1: [3.8, 4.8], alto2: [0, 0],
    bajo: { tapial: 0.5, mamposteria: 0.35, adobe: 0.15 }, alto: {}, zocalo: 0.6, esquinas: { nada: 0.8, ladrillo: 0.2 },
    puerta: { carretera: 0.6, sencilla: 0.4 }, bajas: [0, 0], altas: [0, 0], ventanuco: 1,
    reja: 0, saledizo: 0, solana: 0, balcon: 0, escudo: 0, tienda: 0, chimenea: 0, humero: 0,
    pendiente: [0.38, 0.5], hastial: 0.4, bodega: 0,
  },
};

// ---------- los colores: planos, de la tierra de Torrelaguna ----------
export const COLORES: Record<Muro, number[]> = {
  cal: [0xf4ead6, 0xefe0c4, 0xf2e6d0, 0xf6efe0, 0xece2cc],             // cal nueva y cal vieja
  tapial: [0xd4b48a, 0xcfae80, 0xc8a578, 0xd9bc93, 0xc2a07a],           // tierra apisonada
  adobe: [0xc9a477, 0xbf9c70, 0xcfa97c, 0xc4a174],
  mamposteria: [0xcfc3a6, 0xc4b89c, 0xd6caae, 0xbfb196],               // caliza
  toledano: [0xd2c4a4, 0xc9bb9b, 0xd8cbac],                           // los cajones de mampostería, entre el ladrillo
  entramado: [0xefe2c8, 0xe6d3b0, 0xd9bc93],                          // el relleno entre los maderos
};
export const LADRILLOS = [0xb8754e, 0xb06c48, 0xbe7c56];
// la teja nueva es naranja; la vieja se apaga hacia el pardo y el gris, con el liquen (Nico, 2-dic: todos los tejados
// se veían del mismo naranjo)
export const TEJAS = [0xc4603e, 0xbb5a3a, 0xc96d48, 0xb56446, 0xcd7650, 0xd26b47, 0xa95a42, 0xb36a52, 0x9e5844, 0x9a6a58, 0x8f6b5c, 0xa47a62, 0x94705e];
export const MADERAS = [0x6e4630, 0x7a5a3c, 0x5f4632, 0x82674a, 0x6b5a48];   // sin pintar: nueva, vieja, gris

// ---------- qué tipo de casa toca en cada calle ----------
export type Calle = 'plaza' | 'real' | 'comun' | 'arrabal';
export const REPARTO: Record<Calle, Pesos<TipoCasa>> = {
  plaza: { mercader: 0.42, artesano: 0.28, principal: 0.2, labrador: 0.1 },      // la plaza mayor, con sus soportales (villa.ts)
  real: { mercader: 0.36, artesano: 0.22, principal: 0.12, labrador: 0.18, pobre: 0.05, pajar: 0.07 },
  comun: { labrador: 0.36, artesano: 0.16, pobre: 0.24, pajar: 0.14, principal: 0.05, mercader: 0.05 },
  arrabal: { pobre: 0.45, labrador: 0.3, pajar: 0.2, artesano: 0.05 },
};

// ---------- el azar ----------
export function sortear<T extends string>(p: Pesos<T>, R: () => number): T {
  const ks = Object.keys(p) as T[], total = ks.reduce((s, k) => s + (p[k] ?? 0), 0);
  let r = R() * total;
  for (const k of ks) { r -= p[k] ?? 0; if (r <= 0) return k; }
  return ks[ks.length - 1];
}
export const entre = ([a, b]: Rango, R: () => number) => a + (b - a) * R();
export const uno = <T>(a: T[], R: () => number) => a[Math.floor(R() * a.length)];
