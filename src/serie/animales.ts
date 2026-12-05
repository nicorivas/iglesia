// Los animales de la villa, cada uno en su propia malla (en caché: se arma una vez y se repite): la oveja, la mula de
// carga, la cigüeña (en vuelo y de pie, con su cabeza aparte para crotorar, y el pollo) y el vencejo. Los mueve
// vida.ts en los episodios, y el visor los muestra solos en «Piezas» (src/catalogo/animales.ts): lo que se cambie aquí
// se ve en los dos lados. A escala real, mirando a +z.
import * as THREE from 'three';
import { BOXN, Mx, MxE, cached } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3 } from '../motor/util';

// un ala de pájaro, del hombro (x = 0) hacia +x
export const ALA = (color: number, envergadura: number, cuerda: number) => cached(`ala-${color}-${envergadura}`, (b) => b.add(BOXN, Mx(envergadura / 4, 0, 0, envergadura / 2, 0.02, cuerda), { color }));

// a escala: 1,2 m de largo y unos 70 cm a la cruz. El vellón, de unos bultos redondos que se iluminan como una sola
// masa, en bandas, como las copas (Kind.Copa); antes, un icosaedro de veinte caras y una caja por cabeza, y se veían de
// polígonos (Nico, 4-dic). La cabeza, redonda y oscura, con las orejas; las patas, finas
export const OVEJA = () => cached('oveja', (b) => {
  const lana = new THREE.Color(0xeee6d4), bulto = { c: new V3(0, 0.64, 0), r: new V3(0.36, 0.32, 0.62), k: 0.65 }, bola = new THREE.IcosahedronGeometry(1, 2);
  for (const [x, y, z, sx, sy, sz] of [[0, 0.64, 0, 0.32, 0.28, 0.46], [0, 0.67, 0.3, 0.26, 0.25, 0.26], [0, 0.65, -0.3, 0.28, 0.26, 0.28], [0, 0.79, 0.02, 0.22, 0.14, 0.34],
    [0.16, 0.62, 0.08, 0.18, 0.2, 0.3], [-0.16, 0.62, -0.06, 0.18, 0.2, 0.3]] as const)
    b.add(bola, Mx(x, y, z, sx, sy, sz), { _c: lana, kind: Kind.Copa, bulto });
  const cara = new THREE.Color(0x4a4038), cabeza = { c: new V3(0, 0.78, 0.7), r: new V3(0.11, 0.13, 0.17), k: 0.4 };
  b.add(new THREE.IcosahedronGeometry(1, 1), Mx(0, 0.78, 0.7, 0.1, 0.12, 0.17), { _c: cara, kind: Kind.Copa, bulto: cabeza });
  for (const sx of [-1, 1]) b.add(BOXN, MxE(sx * 0.11, 0.84, 0.64, 0, 0, sx * 0.5, 0.1, 0.03, 0.05), { color: 0x4a4038 });   // las orejas
  const pata = new THREE.CylinderGeometry(0.034, 0.028, 0.44, 6);
  for (const [x, z] of [[-0.13, 0.32], [0.13, 0.32], [-0.13, -0.32], [0.13, -0.32]]) b.add(pata, Mx(x, 0.22, z), { color: 0x4a4038 });
});

// una mula de carga: 2 m de largo y 1,4 a la cruz, con la albarda y los serones de esparto
export const MULA = (pelo: number) => cached('mula-' + pelo, (b) => {
  for (const [x, z] of [[-0.17, 0.48], [0.17, 0.48], [-0.17, -0.48], [0.17, -0.48]]) b.add(BOXN, Mx(x, 0.4, z, 0.13, 0.8, 0.13), { color: pelo });
  b.add(BOXN, Mx(0, 1.05, 0, 0.5, 0.55, 1.25), { color: pelo, jitter: 0.03 });
  b.add(BOXN, MxE(0, 1.38, 0.72, -0.65, 0, 0, 0.24, 0.6, 0.3), { color: pelo });
  b.add(BOXN, MxE(0, 1.55, 1.02, 0.55, 0, 0, 0.21, 0.24, 0.52), { color: pelo });
  for (const x of [-0.07, 0.07]) b.add(BOXN, MxE(x, 1.82, 0.86, -0.25, 0, x * 3, 0.05, 0.28, 0.07), { color: pelo });
  b.add(BOXN, MxE(0, 0.9, -0.68, 0.25, 0, 0, 0.07, 0.55, 0.07), { color: 0x3a2e26 });
  b.add(BOXN, Mx(0, 1.4, 0, 0.62, 0.17, 0.82), { color: 0x5a4632 });                       // la albarda
  for (const x of [-0.42, 0.42]) b.add(BOXN, Mx(x, 1.08, 0, 0.26, 0.48, 0.62), { color: 0xc8a96a, jitter: 0.04 });   // los serones
});

// la cigüeña blanca
export const CIGÜEÑA = {
  // en vuelo: el cuello estirado adelante y las patas atrás
  vuelo: () => cached('cigüeña', (b) => {
    b.add(BOXN, Mx(0, 0, 0, 0.32, 0.3, 0.75), { color: 0xf4f1ea });                 // el cuerpo
    b.add(BOXN, Mx(0, 0.25, 0.42, 0.12, 0.12, 0.3), { color: 0xf4f1ea });           // el cuello
    b.add(BOXN, Mx(0, 0.25, 0.72, 0.05, 0.05, 0.32), { color: 0xd8513a });          // el pico
    b.add(BOXN, Mx(0, -0.05, -0.55, 0.04, 0.04, 0.5), { color: 0xd8513a });         // las patas, atrás en vuelo
  }),
  // un ala; a escala, de 1,9 a 2,1 m de punta a punta
  ala: () => cached('ala-cigüeña', (b) => {
    b.add(BOXN, Mx(0.33, 0, 0, 0.66, 0.03, 0.38), { color: 0xf4f1ea });
    b.add(BOXN, Mx(0.82, 0, -0.02, 0.32, 0.03, 0.36), { color: 0x2c2c34 });         // las puntas negras
  }),
  // de pie, a escala: algo más de un metro hasta la cabeza (la cabeza va aparte, en (0; 0,8; 0,27))
  dePie: () => cached('cigüeña-de-pie', (b) => {
    b.add(BOXN, Mx(0, 0.7, 0, 0.28, 0.3, 0.58), { color: 0xf4f1ea });
    b.add(BOXN, Mx(0, 0.7, -0.12, 0.29, 0.12, 0.38), { color: 0x2c2c34 });
    for (const x of [-0.07, 0.07]) b.add(BOXN, Mx(x, 0.28, 0, 0.04, 0.56, 0.04), { color: 0xd8513a });
  }),
  cabeza: () => cached('cigüeña-cabeza', (b) => {
    b.add(BOXN, Mx(0, 0.18, 0, 0.09, 0.36, 0.09), { color: 0xf4f1ea });
    b.add(BOXN, Mx(0, 0.36, 0.17, 0.045, 0.045, 0.26), { color: 0xd8513a });
  }),
  // el pollo, en julio casi del tamaño de los padres
  pollo: () => cached('pollo', (b) => { b.add(BOXN, Mx(0, 0.24, 0, 0.26, 0.28, 0.42), { color: 0xe9e6de }); b.add(BOXN, Mx(0, 0.48, 0.12, 0.09, 0.24, 0.09), { color: 0xe9e6de }); b.add(BOXN, Mx(0, 0.58, 0.26, 0.04, 0.04, 0.2), { color: 0x3a3a40 }); }),
};

// el vencejo: 18 cm, alas de 42
export const VENCEJO = {
  cuerpo: () => cached('vencejo', (b) => b.add(BOXN, Mx(0, 0, 0, 0.07, 0.06, 0.18), { color: 0x34343e })),
  ala: () => ALA(0x34343e, 0.42, 0.08),
};
