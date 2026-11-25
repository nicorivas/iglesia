// Los rostros de cerca, para iterarlos (Nico, 23-nov: «ahora itera los rostros, para que sean más expresivos: quizás
// ojos más anchos, bocas más definidas, narices distintas»). Once caras en dos filas, como para una foto: adelante, en el
// suelo (los niños, en un taburete); atrás, sobre una tarima. El reloj pasa por las caras con nombre de
// src/gente/personaje.ts (CARAS), las mismas que usan los episodios: cambiar una aquí la cambia allá. Entre una cara y la
// siguiente, el gesto pasa en medio segundo; mientras tanto parpadean y mueven apenas la cabeza.
import * as THREE from 'three';
import { Builder, box } from '../motor/geometria';
import { Kind } from '../motor/material';
import { V3 } from '../motor/util';
import { Aspecto, CARAS, Gesto, PoseP, crearPersonaje, gesto, mezclaGesto, posar, rasgos } from '../gente/personaje';
import { CORO, aspecto } from '../gente/personajes';
import type { Objeto, Paso } from './tipos';

const TABURETE = 0.5, TARIMA = 0.3, MADERA = 0x9a7450;
const niña: Aspecto = { altura: 1.1, mujer: true, larga: true, tunica: 0xa07a8a, pelo: { color: 0x7a5232, forma: 'trenza' } };
const niño: Aspecto = { altura: 1.12, tunica: CORO[2], calzas: 0x6a5a40, pelo: { color: 0x9a7040, forma: 'corto' } };
const vieja: Aspecto = { altura: 1.52, mujer: true, larga: true, tunica: 0x5a5048, sombrero: 'toca', colorSombrero: 0xd8cdb8, manto: 0x3e3a36, pelo: { color: 0xd8d2c8, forma: 'recogido' } };
const ADELANTE: [string, Aspecto][] = [['Catalina', aspecto('catalina', 1460)], ['Pero', aspecto('pero', 1460)], ['una niña', niña], ['doña Inés', aspecto('ines', 1460)], ['Guillén', aspecto('guillen', 1460)], ['un niño', niño]];
const ATRAS: [string, Aspecto][] = [['maestre Lope', aspecto('lope', 1460)], ['una vieja', vieja], ['Diego', aspecto('diego', 1460)], ['el cura', aspecto('cura', 1460)], ['maestre Farax', aspecto('farax', 1460)]];

interface Uno { g: THREE.Object3D; fase: number }
const GENTE: Uno[] = [];
const PASO = 0.62, Z_ATRAS = -0.8;
const banco = (a: Aspecto) => (a.altura < 1.4 ? TABURETE : 0);
ADELANTE.forEach(([, a], k) => { const g = crearPersonaje(a); g.position.set((k - 2.5) * PASO, banco(a), 0); GENTE.push({ g, fase: k * 1.9 }); });
ATRAS.forEach(([, a], k) => { const g = crearPersonaje(a); g.position.set((k - 2) * PASO, TARIMA + banco(a), Z_ATRAS); GENTE.push({ g, fase: 7 + k * 2.3 }); });

const lista = (xs: string[]) => xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1];
const NARIZ = { boton: 'de botón', recta: 'recta', larga: 'larga', aguileña: 'aguileña', chata: 'chata', gorda: 'gorda' };
const narices = (xs: [string, Aspecto][]) => lista(xs.map(([n, a]) => `${n} (${NARIZ[rasgos(a).nariz]})`));
const QUIENES = `Adelante, de izquierda a derecha: ${narices(ADELANTE)}. Atrás: ${narices(ATRAS)}.`;

// cada cara: su gesto, cómo se pone la cabeza y qué se ve
interface Cara { nombre: string; g: Gesto | ((s: number) => Gesto); cabeza?: (s: number) => [number, number, number]; texto: string }
const CARAS_T: Cara[] = [
  { nombre: 'Neutra', g: CARAS.neutra, texto: `En reposo: miran al frente, respiran y parpadean. Cada uno con su nariz (de botón, recta, larga, aguileña, chata o gorda), sus cejas (finas, normales o gruesas) y el tamaño de sus ojos; los viejos con el párpado algo caído. ${QUIENES}` },
  { nombre: 'Miran', g: (s) => { const k = Math.floor(s / 1.2) % 4; return { mira: ([[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][])[k] }; }, cabeza: (s) => [0, 0.08 * Math.sin(s * 1.3), 0], texto: 'La niña de los ojos va a un lado, al otro, arriba y abajo; al mirar abajo, el párpado baja un poco.' },
  { nombre: 'Sonríe', g: CARAS.sonrie, cabeza: () => [-0.04, 0, 0.06], texto: 'Las comisuras suben, las cejas apenas, y el párpado de abajo sube un poco: la sonrisa llega a los ojos.' },
  { nombre: 'Ríe', g: (s) => ({ ...CARAS.rie, abre: 0.45 + 0.2 * Math.abs(Math.sin(s * 7)) }), cabeza: (s) => [-0.12 + 0.05 * Math.sin(s * 7), 0, 0.05], texto: 'La boca ancha y abierta, con los dientes y la lengua; los ojos cerrados en arco por las mejillas que suben.' },
  { nombre: 'Habla', g: (s) => ({ abre: Math.max(0, Math.sin(s * 9)) * (0.25 + 0.35 * Math.abs(Math.sin(s * 1.3))), ancho: 0.3 * Math.sin(s * 2.1), cejas: 0.35 * Math.max(0, Math.sin(s * 0.9)), sonrisa: 0.2 * Math.sin(s * 0.5) }),
    cabeza: (s) => [0.05 * Math.sin(s * 1.1), 0.12 * Math.sin(s * 0.6), 0.04 * Math.sin(s * 0.9)], texto: 'La boca se abre y se cierra con las sílabas, más o menos ancha; las cejas suben para subrayar.' },
  { nombre: 'Sorpresa', g: CARAS.sorpresa, cabeza: () => [-0.1, 0, 0], texto: 'Los ojos muy abiertos (se ve el blanco alrededor de la niña), las cejas arriba y la boca en «o».' },
  { nombre: 'Enojo', g: CARAS.enojo, cabeza: () => [0.1, 0, 0], texto: 'Las cejas se juntan y bajan por dentro, el párpado de arriba baja y se ladea, las comisuras abajo.' },
  { nombre: 'Pena', g: CARAS.pena, cabeza: () => [0.22, 0, 0.08], texto: 'Las cejas suben por dentro, el párpado cae por fuera, la mirada al suelo y las comisuras abajo.' },
  { nombre: 'Duda', g: CARAS.duda, cabeza: () => [-0.05, 0.12, 0.14], texto: 'Una ceja más alta que la otra, la boca torcida a un lado, la mirada arriba.' },
  { nombre: 'Miedo', g: CARAS.miedo, cabeza: () => [0.04, 0, 0], texto: 'Los ojos muy abiertos, las cejas arriba y juntas por dentro, la boca entreabierta y tirante.' },
  { nombre: 'Sueño', g: CARAS.sueno, cabeza: (s) => [0.18 + 0.04 * Math.sin(s * 0.7), 0, 0.12], texto: 'Los párpados a media asta, la mirada que cae, la cabeza ladeada.' },
];
const PASOS: Paso[] = CARAS_T.map((c, k) => ({ nombre: c.nombre, desde: k, hasta: k + 1, texto: c.texto,
  fuente: 'las caras con nombre (CARAS) y cómo se dibuja cada rasgo: src/gente/personaje.ts, «la cara» y «el gesto»' }));

const parpadeo = (s: number) => ((s % 3.7) + 3.7) % 3.7 < 0.12 ? 0.08 : 1;
const suave = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const caraEn = (c: Cara, s: number): Gesto => (typeof c.g === 'function' ? c.g(s) : c.g);
// el cambio de una cara a otra dura medio segundo de verdad, aunque el reloj salte (con las flechas)
let antes = -1, ahora = -1, desde = 0;

export const ROSTROS: Objeto = {
  id: 'rostros', nombre: 'Los rostros', unidad: 'cara', porUnidad: 1, duracion: CARAS_T.length, velocidad: 0.3, pasos: PASOS,
  centro: new V3(0, 1.66, -0.4), radio: 0.72, vista: { az: 90, el: 4 },
  construir(b: Builder) {
    box(b, -2.4, -0.2, -1.6, 2.4, 0, 0.9, { color: 0xd9c39a, kind: Kind.Tierra });                       // el suelo
    box(b, -1.75, 0, -1.2, 1.75, TARIMA, -0.42, { color: MADERA, kind: Kind.Madera });                       // la tarima
    for (const [, a, x, y, z] of [...ADELANTE.map(([n, a], k) => [n, a, (k - 2.5) * PASO, 0, 0] as const), ...ATRAS.map(([n, a], k) => [n, a, (k - 2) * PASO, TARIMA, Z_ATRAS] as const)])
      if (banco(a)) box(b, x - 0.16, y, z - 0.14, x + 0.16, y + TABURETE, z + 0.14, { color: 0x7a5a3c, kind: Kind.Madera });   // el taburete
  },
  partes: () => GENTE.map((u) => u.g),
  animar(t: number, seg = 0) {
    const k = Math.min(CARAS_T.length - 1, Math.max(0, Math.floor(t)));
    if (k !== ahora) { antes = ahora; ahora = k; desde = seg; }
    const u = antes < 0 ? 1 : suave((seg - desde) / 0.5);
    for (const p of GENTE) {
      const s = seg + p.fase, c = CARAS_T[k], c0 = antes < 0 ? c : CARAS_T[antes];
      const g = mezclaGesto(caraEn(c0, s), caraEn(c, s), u);
      g.parpado = (g.parpado ?? 1) * parpadeo(s);
      const h0 = c0.cabeza?.(s) ?? [0, 0, 0], h1 = c.cabeza?.(s) ?? [0, 0, 0];
      const cabeza = h0.map((v, i) => v + (h1[i] - v) * u) as [number, number, number];
      cabeza[1] += 0.06 * Math.sin(s * 0.31); cabeza[0] += 0.02 * Math.sin(s * 0.47);
      const pose: PoseP = { respira: s * 1.3, peso: 0.3 * Math.sin(s * 0.23), cabeza };
      posar(p.g, pose);
      gesto(p.g, g);
    }
  },
};
