// La tierra que cede, en corte (Nico, 24-nov: «todavía creo que la parte de cómo se quiebra no se entiende. No entiendo
// cómo estás mostrando la caída del piso. ¿Más resolución? ¿Otra cámara? ¿Un corte?»). El mismo muro sur de la iglesia
// vieja (objetos/grieta.ts), cortado de través por el tramo que baja, y mirado de lado: el muro de un metro, con sus dos
// hojas de sillería y el relleno; el cimiento corrido, de 1,3 m; adentro, el suelo de la iglesia; afuera, pegada al
// cimiento, la fosa de una sepultura, más honda que él, y otra más vieja; arriba, el alero. El agua del alero cae justo
// sobre la fosa, se mete por la tierra suelta y empapa la de debajo del cimiento; la tierra empapada se aprieta y el
// cimiento con el muro bajan, y se ladean hacia la fosa. Lo de antes queda dibujado con una línea de puntos.
//
// El asiento está exagerado diez veces (35 cm; lo real, de 1 a 3 cm), para que se lea en un teléfono. Lo que se enseña
// sale de la-grieta.md §4 (el agua, las sepulturas junto al muro); que la fosa sea más honda que el cimiento es criterio
// (las sepulturas, de 1,5 a 2 m; los cimientos de una iglesia de aldea, poco más de un metro ⟨por verificar⟩).
import * as THREE from 'three';
import { Builder, box, cached, meshOf } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3, rngOf } from '../motor/util';
import { MORTAR, TILE } from '../obra/paleta';
import { Lluvia } from '../serie/lluvia';
import type { Objeto, Paso } from './tipos';

// ---------- medidas: z de través (afuera, +z), y hacia arriba; el corte es la cara x = -S ----------
const S = 0.45, T = 1.0, H = 6.8, HIL = 0.4;
// las fosas, las de la maqueta (cementerio.ts) cortadas aquí: la de 1437, pegada al cimiento, y la de 1432, más afuera
const CIM = 1.3, CIM_SALE = 0.25, FOSA = [0.75, 1.5, -1.95] as const, VIEJA = [1.8, 2.5, -1.75] as const;
const BAJA = 0.35, LADEO = 0.035;                       // exagerado diez veces
const PIVOTE = new V3(0, -CIM, -T / 2 - CIM_SALE);        // el borde de adentro del cimiento: gira sobre él
const SUELO = { z0: -2.6, z1: 3.4, y0: -3.4 };
// Lo que está en el corte va un poco por delante de lo que tiene detrás, nunca en el mismo plano (Nico, 2-dic: «hay
// efectos de superficies en el mismo lugar… que parpadean»): el muro y el cimiento, 12 mm delante de la tierra cortada;
// la tierra pisada de arriba, 4 mm; el relleno del muro, 6 mm delante de la cal de las juntas
const ADELANTE = 0.012;

// ---------- el reloj: segundos ----------
const D = { corte: [0, 2.5], agua: [2.5, 6], cede: [6, 9], queda: [9, 10.5] } as const;
const DURACION = 10.5;
const suave = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const cede = (t: number) => suave((t - D.cede[0]) / (D.cede[1] - D.cede[0] - 0.5));
const empapa = (t: number) => suave((t - D.agua[0] - 0.8) / (D.agua[1] - D.agua[0] - 0.8));

const PASOS: Paso[] = [
  { nombre: 'En corte', desde: D.corte[0], hasta: D.corte[1],
    texto: 'El muro sur, cortado de través: un metro de grueso, dos hojas de sillería con relleno de cal y piedra, sobre un cimiento corrido de 1,3 m. Afuera, pegada al cimiento, la fosa de la última sepultura, más honda que él; más allá, otra más vieja.',
    fuente: 'el muro, la-grieta.md; la fosa más honda que el cimiento, criterio ⟨por verificar⟩' },
  { nombre: 'El agua', desde: D.agua[0], hasta: D.agua[1],
    texto: 'Llueve. El agua del alero cae justo sobre la fosa, se mete por la tierra suelta, que no la frena, y llega a la de debajo del cimiento, que se empapa.',
    fuente: 'el agua del tejado al pie del muro, la causa que más se repite (la-grieta.md §4)' },
  { nombre: 'Cede', desde: D.cede[0], hasta: D.cede[1],
    texto: 'La tierra empapada se aprieta bajo el peso del muro, más del lado de la fosa: el cimiento y el muro bajan y se ladean hacia afuera. La línea de puntos es donde estaban. Aquí, diez veces más que lo real (de 1 a 3 cm).',
    fuente: 'cómo asienta un cimiento sobre tierra blanda (Cazzani 2017; Burland), en la-grieta.md §4' },
  { nombre: 'Así queda', desde: D.queda[0], hasta: D.queda[1],
    texto: 'Solo baja este tramo, el que tiene la fosa al lado; el resto del muro sigue donde estaba. Por eso el muro se parte (en «Por qué se raja la iglesia vieja», de frente).',
    fuente: 'la-grieta.md §4' },
];

// ---------- el muro y el cimiento, que bajan juntos ----------
const R = rngOf(1437);
const PIEDRA = 0xc9b48e, RELLENO = 0xa89878, CIMIENTO = 0xa8957a;
const tono = (c: number, j = 0.05) => { const k = new THREE.Color(c); k.offsetHSL((R() - 0.5) * j * 0.15, 0, (R() - 0.5) * j); return k; };
const ICO = new THREE.IcosahedronGeometry(1, 0);
const MARCA = new THREE.Color(0xe8956a);
function muro(b: Builder, marcado = false) {
  const J = 0.018, c = (k: THREE.Color) => marcado ? k.lerp(MARCA, 0.38) : k;
  for (let i = 0; i < Math.round(H / HIL); i++) {
    const y0 = i * HIL, y1 = y0 + HIL;
    // las dos hojas: un sillar por hilada en el corte, de 30 a 34 cm de tizón
    for (const [z0, z1] of [[T / 2 - 0.3 - R() * 0.04, T / 2], [-T / 2, -T / 2 + 0.3 + R() * 0.04]]) box(b, -S, y0 + J / 2, z0 + J / 2, S, y1 - J / 2, z1 - J / 2, { _c: c(tono(PIEDRA)), kind: Kind.Sillar });
  }
  box(b, -S + 0.012, 0, -T / 2 + 0.01, S - 0.012, H, T / 2 - 0.01, { color: MORTAR });
  box(b, -S + 0.006, 0.02, -T / 2 + 0.33, S - 0.006, H - 0.02, T / 2 - 0.33, { color: RELLENO, kind: Kind.Tierra });
  for (let k = 0; k < 40; k++) {                                // las piedras del relleno, que asoman en el corte
    const y = 0.15 + R() * (H - 0.3), z = -T / 2 + 0.38 + R() * (T - 0.76);
    b.add(ICO, new THREE.Matrix4().compose(new V3(-S - 0.005, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), new V3(0.03, 0.07 + R() * 0.05, 0.06 + R() * 0.05)), { _c: tono(0xb8a888) });
  }
  // el cimiento: mampostería más tosca, un poco más ancho que el muro
  box(b, -S, -CIM, -T / 2 - CIM_SALE, S, 0, T / 2 + CIM_SALE, { color: CIMIENTO, kind: Kind.Tierra, jitter: 0.04 });
  for (let k = 0; k < 26; k++) {
    const y = -CIM + 0.1 + R() * (CIM - 0.2), z = -T / 2 - CIM_SALE + 0.1 + R() * (T + 2 * CIM_SALE - 0.2);
    b.add(ICO, new THREE.Matrix4().compose(new V3(-S - 0.006, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), new V3(0.03, 0.09 + R() * 0.06, 0.1 + R() * 0.07)), { _c: tono(0x9a8668) });
  }
  // el alero: la última hilada de tejas y el canecillo, que salen sobre la fosa
  box(b, -S, H, -T / 2 - 0.1, S, H + 0.14, T / 2 + 0.3, { color: 0xb8a37c });
  for (let k = 0; k < 3; k++) box(b, -S, H + 0.14 + k * 0.1, -T / 2 - 0.4 + k * 0.05, S, H + 0.26 + k * 0.1, T / 2 + 0.5 - k * 0.25, { color: TILE, kind: Kind.Teja });
}
const tramo = new THREE.Group(), pared = meshOf(cached('asiento-muro', (b) => muro(b))), marcada = meshOf(cached('asiento-muro-marcado', (b) => muro(b, true)));
for (const m of [pared, marcada]) { m.position.copy(PIVOTE).negate(); tramo.add(m); }
tramo.position.copy(PIVOTE); tramo.position.x -= ADELANTE;

// ---------- el agua: la lluvia, el chorro del alero y lo que se mete por la fosa ----------
const agua = new THREE.Group();
// sobre el gris del inserto, la lluvia algo más azul que la de la maqueta: blanca, casi no se veía
const AZUL = 0x8aaad0;
const LLUVIA = new Lluvia({ n: 140, x0: -S - 0.3, x1: S, z0: -2.4, z1: 3.3, alto: 8.5, vel: 8.5, viento: 0.1, largo: 0.6, color: AZUL, semilla: 21 });
const CHORRO = new Lluvia({ n: 90, x0: -S, x1: S, z0: T / 2 + 0.42, z1: T / 2 + 0.5, alto: H + 0.1, vel: 6.5, viento: 0, largo: 0.45, ancho: 0.014, color: 0xd4e0ee, semilla: 22 });
agua.add(LLUVIA.grupo, CHORRO.grupo);
// las gotas que bajan por la tierra suelta de la fosa y se corren bajo el cimiento
const GOTA = cached('asiento-gota', (b) => box(b, -0.005, -0.05, -0.03, 0.005, 0.05, 0.03, { color: 0x5a9ad8 }));
const GOTAS = Array.from({ length: 40 }, (_, k) => { const m = meshOf(GOTA); m.castShadow = false; agua.add(m); return { m, z: FOSA[0] + 0.1 + ((k * 0.37) % 0.6), f: (k * 0.618) % 1, k }; });
function gota(g: (typeof GOTAS)[number], seg: number, fuerza: number) {
  const v = ((seg * 0.35 + g.f) % 1 + 1) % 1;
  g.m.visible = fuerza > 0.05 && g.k / GOTAS.length < fuerza;
  // baja por la fosa hasta el fondo; las de la mitad, al llegar al nivel del cimiento, se corren por debajo de él
  const bajo = g.k % 2 === 0, yFondo = bajo ? -CIM - 0.25 : FOSA[2] + 0.1;
  if (v < 0.6 || !bajo) g.m.position.set(-S - 0.02, -0.05 + (yFondo + 0.05) * Math.min(1, v / 0.6), g.z);
  else g.m.position.set(-S - 0.02, yFondo - 0.1 * (v - 0.6) / 0.4, g.z - (g.z + 0.3) * (v - 0.6) / 0.4);
}
// la tierra empapada bajo el cimiento: crece con el agua y se aprieta al ceder
const BARRO = cached('asiento-barro', (b) => {
  const sh = new THREE.Shape(), n = 24;                       // una mancha ovalada, más ancha hacia la fosa
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = 1 + 0.12 * Math.sin(a * 3 + 1); const z = 0.25 + 1.0 * r * Math.cos(a) + (Math.cos(a) > 0 ? 0.25 * Math.cos(a) : 0), y = 0.48 * r * Math.sin(a); i ? sh.lineTo(z, y) : sh.moveTo(z, y); }
  b.add(new THREE.ShapeGeometry(sh), new THREE.Matrix4().makeRotationY(-Math.PI / 2), { color: 0x4e3a2c });
});
const barro = meshOf(BARRO); barro.castShadow = false;
// la flecha: el muro baja
const FLECHA = cached('asiento-flecha', (b) => {
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), new THREE.Matrix4().makeTranslation(0, 0.35, 0), { color: 0xd20f39 });
  b.add(new THREE.ConeGeometry(0.16, 0.3, 8), new THREE.Matrix4().makeTranslation(0, -0.12, 0).multiply(new THREE.Matrix4().makeRotationX(Math.PI)), { color: 0xd20f39 });
});
const flechas = [-0.2, 0.55].map((z) => { const m = meshOf(FLECHA); m.castShadow = false; m.position.set(-S - 0.25, -CIM - 0.55, z); return m; });
// lo de antes: el contorno del muro y del cimiento, en puntos blancos, que no se mueve
const PUNTOS = cached('asiento-antes', (b) => {
  const linea = (z0: number, y0: number, z1: number, y1: number) => {
    const L = Math.hypot(z1 - z0, y1 - y0), n = Math.floor(L / 0.18);
    for (let i = 0; i < n; i++) { const u = (i + 0.25) / n, w = 0.45 / n; const z = z0 + (z1 - z0) * u, y = y0 + (y1 - y0) * u; box(b, -S - 0.03, y - 0.02 - Math.abs(y1 - y0) * w / 2, z - 0.02 - Math.abs(z1 - z0) * w / 2, -S - 0.02, y + 0.02 + Math.abs(y1 - y0) * w / 2, z + 0.02 + Math.abs(z1 - z0) * w / 2, { color: 0xfbf6ea }); }
  };
  const zc0 = -T / 2 - CIM_SALE, zc1 = T / 2 + CIM_SALE;
  linea(zc0, -CIM, zc1, -CIM); linea(zc1, -CIM, zc1, 0); linea(T / 2, 0, T / 2, H); linea(-T / 2, H, T / 2, H); linea(-T / 2, 0, -T / 2, H); linea(zc0, -CIM, zc0, 0);
});
const antes = meshOf(PUNTOS); antes.castShadow = false;

export const ASIENTO: Objeto = {
  id: 'asiento', nombre: 'La tierra que cede, en corte', unidad: 'segundo', porUnidad: 1, duracion: DURACION, velocidad: 1, pasos: PASOS,
  centro: new V3(0, 1.7, 0.4), radio: 5.2, vista: { az: 180, el: 18 },   // de lado, desde el corte, mirando un poco hacia abajo
  construir(b: Builder) {
    // la tierra cortada: la capa de arriba, más oscura, y la de abajo; adentro, el suelo de la iglesia
    box(b, -S, SUELO.y0, SUELO.z0, S, -0.45, SUELO.z1, { color: 0xb08a5e, kind: Kind.Tierra });
    box(b, -S, -0.45, SUELO.z0, S, 0, SUELO.z1, { color: 0x8a6a48, kind: Kind.Tierra });
    box(b, -S, 0, SUELO.z0, S, 0.12, -T / 2 - 0.02, { color: 0xc9b896, kind: Kind.Losas });
    // las fosas: la tierra removida, más oscura y suelta, hasta más hondo que el cimiento; encima, el montículo (el de
    // 1437, de tierra fresca; el de 1432, ya con hierba) y la cruz de palo de cada una, atrás
    for (const [[z0, z1, y0], col, lomo] of [[FOSA, 0x6a4e38, 0x7e5f44], [VIEJA, 0x7a5c42, 0x8fae5c]] as const) {
      box(b, -S - 0.008, y0, z0, S, 0, z1, { color: col, kind: Kind.Tierra });
      for (let k = 0; k < 10; k++) b.add(ICO, new THREE.Matrix4().compose(new V3(-S - 0.012, y0 + 0.15 + R() * (-y0 - 0.3), z0 + 0.1 + R() * (z1 - z0 - 0.2)), new THREE.Quaternion(), new V3(0.02, 0.05, 0.06)), { _c: tono(col, 0.1) });
      b.add(new THREE.CylinderGeometry(1, 1, 1, 12, 1, false, 0, Math.PI), new THREE.Matrix4().compose(new V3(0, 0, (z0 + z1) / 2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), new V3(lomo === 0x7e5f44 ? 0.28 : 0.2, S * 2, (z1 - z0) / 2)), { color: lomo });
      const zc = (z0 + z1) / 2;
      box(b, S - 0.12, 0, zc - 0.04, S - 0.04, 1.0, zc + 0.04, { color: 0x6a4a30, kind: Kind.Madera });
      box(b, S - 0.12, 0.7, zc - 0.27, S - 0.04, 0.78, zc + 0.27, { color: 0x6a4a30, kind: Kind.Madera });
    }
    // el suelo de arriba, de tierra pisada como el atrio de la maqueta (mercado.ts)
    for (const [z0, z1] of [[-T / 2 - 0.02, FOSA[0]], [FOSA[1], VIEJA[0]], [VIEJA[1], SUELO.z1]]) box(b, -S - 0.004, -0.02, z0, S, 0.004, z1, { color: 0xcbb48a });
  },
  partes: () => [tramo, agua, barro, ...flechas, antes],
  animar(t: number, seg = t, lluvia?: number) {
    const c = cede(t), e = empapa(t);
    tramo.rotation.x = LADEO * c;                                  // se ladea hacia afuera (la fosa)
    marcada.visible = t >= D.cede[0]; pared.visible = !marcada.visible;   // lo que baja, marcado
    tramo.position.set(PIVOTE.x - ADELANTE, PIVOTE.y - BAJA * c, PIVOTE.z);
    // la lluvia empieza y termina en medio segundo, no de golpe
    const ll = Math.max(0, Math.min(1, lluvia ?? Math.min((t - D.agua[0]) / 0.5, (D.cede[1] - t) / 0.5)));
    agua.visible = ll > 0.01;
    LLUVIA.cuadro(seg, ll); CHORRO.cuadro(seg, ll);
    for (const g of GOTAS) gota(g, seg, ll > 0.01 ? Math.min(ll, (t - D.agua[0]) / 1.2) : 0);
    barro.visible = e > 0.01;
    barro.position.set(-S - 0.02, -CIM - 0.45 - 0.1 * c, 0);
    barro.scale.set(1, Math.max(0.01, e * (1 - 0.35 * c)), Math.max(0.01, 0.4 + 0.6 * e + 0.12 * c));
    const f = t >= D.cede[0] && t < D.queda[1];
    for (const m of flechas) { m.visible = f; m.position.y = -CIM - 0.55 - BAJA * c; }
    antes.visible = t >= D.cede[0];
  },
};
