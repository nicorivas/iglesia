
// ---------- quién trabaja en cada etapa ----------
const PI = Math.PI, tDig = (x) => 10.4 + 5.2 * ew(x), tFill = (x) => 15.8 + 5.4 * ew(x);
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
// la traza
worker({ p: [21.4, 0, 14.6], ry: PI * 0.85, act: 'plan', t0: 0.3, t1: 10.2, c: 0x5b4a7a, hat: 1, tool: 'plan' });
worker({ p: [20.3, 0, 12.5], ry: -2.4, act: 'idle', t0: 2, t1: 10.2, c: TU[0] });
worker({ p: [23.9, 0, 12.4], ry: -1.6, act: 'idle', t0: 2, t1: 10.2, c: TU[3], hat: 3 });
worker({ p: [20.4, 0, 6.8], ry: -0.4, act: 'idle', t0: 2, t1: 10.2, c: TU[2] });
worker({ p: [16.1, 0, -10.9], ry: -PI / 2, act: 'hammer', tool: 'hammer', t0: 0.8, t1: 10.2, c: TU[1] });
worker({ p: [-15.9, 0, 10.6], ry: PI * 0.75, act: 'hammer', tool: 'hammer', t0: 4.6, t1: 10.2, c: TU[4] });
worker({ path: [[-13, 0, 11.3], [12, 0, 11.3]], act: 'walk', speed: 1.6, t0: 1, t1: 10.2, c: TU[5] });
// los cimientos
for (const [x, z, ry] of [[12, 11.4, PI], [4, 11.4, PI], [-4, 11.4, PI], [-12, 11.4, PI], [10, -11.4, 0], [-2, -11.4, 0], [8, 6.6, PI], [-6, 6.6, PI], [19.9, 1.6, -PI / 2], [-23.4, 1, PI / 2]])
  worker({ p: [x, 0, z], ry, act: 'dig', tool: 'spade', t0: tDig(x) + 0.2, t1: tFill(x) + 0.3, hat: x % 8 === 0 ? 3 : 0 });
worker({ path: [[9.5, 0, 12.6], [9.5, 0, 17.5]], act: 'walk', speed: 1.3, carry: true, t0: 11, t1: 21.5 });
worker({ path: [[-8.5, 0, 12.6], [-10.5, 0, 21.5]], act: 'walk', speed: 1.2, carry: true, t0: 13, t1: 21.8 });
worker({ p: [-2.6, 0, 25.7], ry: face(-2.6, 25.7, -4.4, 24), act: 'dig', tool: 'spade', t0: 11.4, t1: 99, c: TU[1] });
// primera piedra: el obispo bendice, un noble la paga y dos canteros la asientan
worker({ p: [21.9, 0, 7.4], ry: face(21.9, 7.4, 20.7, 6), act: 'bless', t0: 16.2, t1: 20, c: 0xf1ece0, hat: 2 });
worker({ p: [19.4, 0, 7.5], ry: face(19.4, 7.5, 20.7, 6), act: 'idle', t0: 16.3, t1: 20, c: 0x9c2f3d, hat: 1 });
worker({ p: [21.7, 0, 5.1], ry: face(21.7, 5.1, 20.7, 6), act: 'hammer', tool: 'hammer', t0: 16.4, t1: 20 });
for (const [x, z] of [[23.2, 8.9], [21.4, 9.4], [19.7, 9.2], [24, 7.4]]) worker({ p: [x, 0, z], ry: face(x, z, 20.7, 6), act: 'idle', t0: 16.5 + rnd() * 0.4, t1: 20, hat: rnd() < 0.4 ? 5 : 0 });
// muros y pilares
for (const x of [-30.2, -27.6, -25]) worker({ p: [x, 0, 19.45], ry: 0, act: 'hammer', tool: 'hammer', t0: 22.3, t1: 96, hat: x < -29 ? 1 : 0 });
worker({ p: [-36.6, 0.09, 22.75], ry: PI, act: 'plan', tool: 'plan', t0: 22.9, t1: 96, c: 0x5b4a7a, hat: 1 });
worker({ p: [8.5, 0, 21.2], ry: 0, act: 'hammer', tool: 'hammer', t0: 22.6, t1: 96.8, c: 0x6b6f7a, hat: 4 });
worker({ p: [-11, 0, 25.2], ry: PI, act: 'dig', tool: 'spade', t0: 22.3, t1: 80, c: TU[6] });
for (const ph of [0, 3.1]) worker({ path: [[-16.4, 0, 21.9], [-1.3, 0, 21.9]], act: 'walk', speed: 1.5, carry: true, t0: 23.5, t1: 69.4, ph });
worker({ path: [[-15.6, 0, 18.7], [-2.6, 0, 16.6]], act: 'walk', speed: 1.1, tool: 'barrow', t0: 23.2, t1: 69.2, c: TU[3] });
worker({ path: [[-6.6, 0, 21.0], [-2.4, 0, 18.6]], act: 'walk', speed: 0.9, tool: 'barrow', t0: 24, t1: 69.2, c: TU[0], ph: 2 });
worker({ p: [1.3, 0, 22.6], ry: -1.3, act: 'idle', t0: 23.5, t1: 69.4, c: TU[0], hat: 3 });
for (const xc of [6, -6]) for (const y of [2, 4, 6, 8])
  worker({ p: [xc + 0.6, y + 0.06, 11.2], ry: PI, act: 'hammer', tool: 'hammer', t0: tWall(xc, 9.5, y) + 0.2, t1: y < 8 ? tWall(xc, 9.5, y + 2) + 0.3 : 44.4 });
for (const xc of [0, -12]) for (const y of [10, 12, 14, 16])
  worker({ p: [xc - 0.5, y + 0.06, 6.3], ry: PI, act: 'hammer', tool: 'hammer', t0: tWall(xc, 4.5, y) + 0.2, t1: y < 16 ? tWall(xc, 4.5, y + 2) + 0.3 : 43.4 });
// arbotantes
for (const k of [1, 3]) { const x = BX[k], sF = 46.5 + k * 1.3; worker({ p: [x + 0.15, 15.0, 11.3], ry: PI, act: 'hammer', tool: 'hammer', t0: sF + 1.0, t1: sF + 2.9 }); }
// tejado
for (const [x, t0] of [[9, 57.6], [1, 59.2], [-7, 61]]) worker({ p: [x + 0.6, 18.45, 2.3], ry: -PI / 2, act: 'hammer', tool: 'hammer', t0, t1: t0 + 3.6, hat: 1 });
for (const [x, t0] of [[8, 61.6], [2, 63.4], [-5, 65.6]]) worker({ p: [x, 20.3, 4.1], ry: PI, act: 'hammer', tool: 'hammer', t0, t1: t0 + 3 });
for (const x of [19.4, 22.6]) worker({ p: [x, 0, 25.4], ry: PI, act: 'hammer', tool: 'hammer', t0: 56.4, t1: 69.6, hat: 1 });
// bóvedas
[12, 6, 0, -6, -12].forEach((xc, j) => worker({ p: [xc + 0.9, 17.55, 1.1], ry: -2.2, act: 'hammer', tool: 'hammer', t0: NAVE_T(j) + 0.5, t1: NAVE_T(j) + 3.6 }));
for (const j of [1, 3]) worker({ p: [15 - 6 * j - 3, 8.45, 7.2], ry: PI, act: 'hammer', tool: 'hammer', t0: AISLE_T(j) + 0.5, t1: AISLE_T(j) + 3.6 });
// torre, campana y vidrieras
for (const y of [12, 18, 24, 30]) worker({ p: [TC.x + 0.8, y + 0.06, 4.7], ry: PI, act: 'hammer', tool: 'hammer', t0: tTower(0, 0, y) + 0.2, t1: tTower(0, 0, y + 6) + 0.2 });
worker({ p: [-24.5, 0, 8.9], ry: face(-24.5, 8.9, -26.4, 7.6), act: 'dig', tool: 'spade', t0: 87.6, t1: 95, c: TU[1] });
worker({ p: [-28.6, 0, 9.6], ry: face(-28.6, 9.6, -28.6, 7.6), act: 'idle', t0: 87.7, t1: 95, c: TU[5], hat: 4 });
worker({ p: [13.4, 0, 18.5], ry: PI, act: 'plan', t0: 86.8, t1: 96.6, c: TU[4] });
worker({ p: [14.3, 0, 16.3], ry: 0, act: 'plan', t0: 86.9, t1: 96.6, c: TU[6], hat: 5 });
// consagración, frente a la portada del sur
worker({ p: [-6, 0, 12.1], ry: 0, act: 'bless', t0: 99.4, t1: 1e9, c: 0xf1ece0, hat: 2 });
for (const x of [-7.1, -4.9]) worker({ p: [x, 0, 12.0], ry: 0, act: 'idle', t0: 99.45, t1: 1e9, c: 0xf1ece0 });
for (let i = 0; i < 18; i++) {
  const row = Math.floor(i / 6), x = -12 + (i % 6) * 2.1 + row * 0.9, z = 14.6 + row * 1.8;
  worker({ p: [x, 0, z], ry: face(x, z, -6, 12) + (rnd() - 0.5) * 0.3, act: 'idle', t0: 99.5 + i * 0.06, t1: 1e9, hat: [0, 1, 5, 0, 4][i % 5] });
}

// ---------- etapas ----------
const STAGES = [
  { t0: 0, t1: 10, y0: 1440, y1: 1440, n: 'La traza', sh: 'Traza',
    txt: 'El maestro de obras clava estacas y tiende cordeles para marcar en el terreno cada muro y cada pilar. La cabecera, donde irá el altar, mira al este, por donde sale el sol.',
    cur: ['Para sacar un ángulo recto basta una cuerda con doce nudos: tendida en un triángulo de lados 3, 4 y 5, deja 90°.',
      'La vara y el pie cambiaban de una ciudad a otra. En la catedral de Viena siguen grabadas junto a la puerta las medidas oficiales de la ciudad.'] },
  { t0: 10, t1: 22, y0: 1441, y1: 1444, n: 'Los cimientos', sh: 'Cimientos',
    txt: 'Los peones cavan zanjas bajo cada muro hasta dar con suelo firme y las rellenan con piedra y mortero de cal. La piedra llega en carretas de bueyes desde la cantera.',
    cur: ['La primera piedra la bendecía el obispo y la asentaba alguien importante. A veces se dejaban monedas o reliquias debajo.',
      'La cal sale de cocer caliza días enteros en un horno. Al echarle agua hierve sola; mezclada con arena da el mortero, que tarda meses en endurecer del todo.'] },
  { t0: 22, t1: 46, y0: 1445, y1: 1462, n: 'Muros y pilares', sh: 'Muros',
    txt: 'En la logia, los canteros labran cada sillar copiando plantillas de madera que el maestro sacó de sus trazas. La grúa de rueda los sube al andamio y los albañiles los asientan con mortero. Se empieza por la cabecera, para poder usar el altar mientras sigue la obra.',
    cur: ['Cada cantero grababa su marca en los sillares que labraba: así se contaba cuánto había hecho y se le pagaba. Muchas marcas siguen a la vista.',
      'En invierno la obra se detenía, porque la helada arruina el mortero fresco. Los muros a medio hacer se tapaban con paja y estiércol hasta la primavera.',
      'El herrero no paraba: la piedra gasta tan rápido los cinceles que había que afilarlos y templarlos todos los días.'] },
  { t0: 46, t1: 56, y0: 1462, y1: 1466, n: 'Los arbotantes', sh: 'Arbotantes',
    txt: 'La bóveda de la nave central empujará los muros hacia afuera. Los arbotantes, arcos que pasan por encima de las naves laterales, llevan ese empuje hasta los contrafuertes. El pináculo no es adorno: su peso endereza el empuje hacia el suelo.',
    cur: ['Sin cálculo de estructuras, los maestros usaban reglas de proporción aprendidas en el oficio, como que el contrafuerte midiera una fracción fija del ancho de la nave.',
      'Las gárgolas son caños: sacan la lluvia lejos de los cimientos. Su nombre viene del gorgoteo del agua en la garganta.'] },
  { t0: 56, t1: 70, y0: 1466, y1: 1471, n: 'El tejado', sh: 'Tejado',
    txt: 'La armadura de madera se levanta antes que las bóvedas. Así la obra de piedra queda a cubierto de la lluvia, y la propia armadura sirve para colgar poleas. Encima se clavan las tejas.',
    cur: ['Los carpinteros arman cada cercha en el suelo, marcan sus piezas con números romanos y las vuelven a montar arriba. Esas marcas todavía se leen en muchas armaduras.',
      'Una armadura así se llevaba cientos de árboles. Se cortaban en invierno y la madera se labraba con hacha cuando aún estaba verde, que es más blanda.'] },
  { t0: 70, t1: 86, y0: 1471, y1: 1482, n: 'Las bóvedas', sh: 'Bóvedas',
    txt: 'Bajo el tejado y sobre cimbras, los canteros montan primero los nervios, dovela a dovela, hasta cerrarlos con la clave. Después rellenan los paños con piedra más liviana: la plementería. En el dibujo el tejado se oculta para ver la bóveda desde arriba.',
    cur: ['Cuando la cal fragua se retiran las cimbras, y se vuelven a armar en el tramo siguiente.',
      'La clave solía llevar tallado el escudo de quien pagó ese tramo: el obispo, el rey o una familia rica.',
      'Encima de la bóveda se echaba un relleno de cascote y mortero que nadie ve desde abajo y que ayuda a que no se abra.'] },
  { t0: 86, t1: 104, y0: 1482, y1: 1497, n: 'Torre, vidrieras y consagración', sh: 'Torre',
    txt: 'La torre sube por cuerpos y se corona con un chapitel. Los vidrieros cierran los ventanales con vidrio de color unido con plomo. Se desmontan los andamios, se pavimenta el suelo, se pinta la portada y el obispo consagra la iglesia.',
    cur: ['Las campanas se fundían al pie de la torre, en un foso, porque pesaban demasiado para traerlas de lejos.',
      'Las portadas y las esculturas iban pintadas de colores vivos. La piedra desnuda que vemos hoy es lo que quedó cuando se perdió la pintura.',
      'Al consagrarla, el obispo unge doce cruces pintadas en los muros y escribe con el báculo los alfabetos griego y latino sobre ceniza esparcida en el suelo.'] },
];
const TOTAL = 104;
const stageAt = (t) => { for (let i = STAGES.length - 1; i >= 0; i--) if (t >= STAGES[i].t0) return i; return 0; };
const yearAt = (t) => { const s = STAGES[stageAt(t)]; return Math.round(s.y0 + (s.y1 - s.y0) * clamp((t - s.t0) / (Math.min(s.t1, 100) - s.t0))); };

// ---------- rótulos ----------
// Cada rótulo se abre cuando su pieza empieza y a los pocos segundos se recoge en un punto,
// para no tapar la obra; al pasar el puntero (o tocar) por el punto se vuelve a abrir.
const LABELS = [
  ['Maestro de obras con la traza', [21.4, 3, 14.6], 1, 9.9],
  ['Cuerda de 12 nudos: un triángulo de 3, 4 y 5 da el ángulo recto', [21.8, 0.3, 9.4], 2.6, 9.9],
  ['Este: la cabecera mira a la salida del sol', [31.6, 0.3, 0], 1, 9.9],
  ['Estacas y cordeles marcan cada muro', [-4, 0.2, 9.5], 4.5, 9.9],
  ['Zanja hasta el suelo firme', [4, 0.1, 9.5], 10.9, 15.7],
  ['Horno de cal: la caliza se cuece días enteros', [-4.4, 3.0, 24], 11.6, 18],
  ['Carreta de bueyes con piedra de la cantera', [24, 2.2, 27.5], 12.2, 21.9],
  ['Alberca: la cal viva se apaga con agua', [-11, 0.4, 23.5], 14.2, 21.9],
  ['Cimiento de piedra y cal', [12, 0.5, 4.5], 15.9, 21.9],
  ['Primera piedra, bendecida por el obispo', [20.7, 1.0, 6], 16.5, 21.8],
  ['Logia: los canteros labran con plantillas de madera', [-28, 5.6, 19.5], 22.6, 30],
  ['Sala de trazas: dibujos a tamaño real sobre yeso', [-36, 0.3, 19.2], 24, 32],
  ['Fragua: cada día se afilan los cinceles', [8, 3.4, 21], 25.5, 33],
  ['Grúa de rueda: dos hombres caminan dentro y la piedra sube', [0, 6.6, 16.8], 25, 39.5],
  ['Cimbra: molde de madera que sostiene el arco', [6, 6.6, 9.5], 28.2, 32.4],
  ['Portada: arquivoltas y tímpano', [-6, 7.6, 10.8], 31.5, 37],
  ['Andamio apoyado en los mechinales del muro', [6, 6.2, 11.7], 33, 42.5],
  ['Reloj de sol: la jornada iba de sol a sol', [3, 6.6, 12.3], 37.5, 43.5],
  ['La cabecera sube primero: el altar se usa antes de terminar', [18.5, 18.4, 0], 36.5, 45.8],
  ['Contrafuerte', [9, 9.6, 12.2], 47, 55.9],
  ['Gárgola: escupe la lluvia lejos del muro', [-3, 8.6, 13.4], 47.6, 55.9],
  ['Pináculo: su peso endereza el empuje', [15, 19.4, 11.4], 49.6, 55.9],
  ['Arbotante: lleva el empuje de la bóveda al contrafuerte', [3, 15.6, 8], 51, 55.9],
  ['Armadura de madera, antes que las bóvedas', [3, 25.4, 0], 58, 65.5],
  ['Las cerchas se arman primero en el suelo', [21, 0.6, 23.8], 57, 63],
  ['Tejas', [9, 21.8, 3.1], 63, 69.9],
  ['Cimbras bajo cada nervio', [12, 15.2, 2.8], 71.7, 74.2],
  ['Nervios: se montan dovela a dovela', [6, 15.9, 2.2], 74.2, 76.4],
  ['Descimbrado: al fraguar la cal se retira la madera', [12, 14, -1], 76.2, 79.4],
  ['Clave', [6, 17.9, 0], 76.4, 79.6],
  ['Plementería: piedra liviana entre los nervios', [0, 16.7, -2.4], 78.4, 82.6],
  ['Bóvedas de las naves laterales, más bajas', [-3, 8.5, 7], 82.6, 85.9],
  ['La torre sube por cuerpos', [-18.6, 22, 3.6], 87.4, 94.6],
  ['Vidrieros: cortan, pintan y cuecen el vidrio', [13.5, 1.6, 17.4], 87, 92],
  ['Fundición de la campana, al pie de la torre', [-26.4, 2.4, 7.6], 88.2, 94.2],
  ['Vidrieras: vidrio de color unido con plomo', [6, 5, 9.5], 91.5, 96.5],
  ['La campana, ya en la torre', [-18.6, 28.4, 2.2], 94.8, 97.6],
  ['Chapitel de pizarra', [-18.6, 42, 0], 95.8, 99.2],
  ['La portada se pinta de colores', [-6, 7.2, 11], 98.5, 101.5],
  ['Consagración', [-6, 3.6, 12.1], 99.6, 1e9],
  ['Doce cruces de consagración', [7.75, 2.4, 10.2], 100.8, 1e9],
];
const labWrap = document.getElementById('labels');
function makeLab(txt, p, t0, t1) {
  const el = document.createElement('div'); el.className = 'lab';
  el.innerHTML = '<span class="chip"></span><i class="stem"></i><b class="dot" tabindex="-1"></b>';
  el.firstChild.textContent = txt; labWrap.appendChild(el);
  const L = { el, p: typeof p === 'function' ? null : new V3(...p), get: typeof p === 'function' ? p : null, t0, t1, on: false, min: false, peek: false, extra: 0 };
  L.chip = el.querySelector('.chip'); L.stem = el.querySelector('.stem');
  const dot = el.querySelector('.dot');
  dot.addEventListener('pointerenter', () => { L.peek = true; });
  dot.addEventListener('pointerleave', () => { L.peek = false; });
  dot.addEventListener('click', () => { L.peek = !L.peek; });
  return L;
}
const DETAILS = [DS, DV];
const LAB = LABELS.map((l) => makeLab(...l)), DLAB = DETAILS.flatMap((d) => d.labels.map((l) => { const L = makeLab(...l); L.d = d; return L; }));
const _pv = new V3();
let labelsOn = true;
// en el detalle los rótulos van con su tiempo (tau) y siguen a las piezas que se mueven; no se recogen
function updLabels(t) {
  const w = canvas.clientWidth, h = canvas.clientHeight, vis = [], narrow = w < 560;
  for (const L of [...LAB, ...DLAB]) {
    const isD = !!L.d, tt = isD ? (det && det.d === L.d ? det.tau : -1) : (det ? -1e9 : t);
    const on = labelsOn && tt >= L.t0 && tt < L.t1;
    if (on !== L.on) { L.el.classList.toggle('on', on); L.on = on; if (!on) L.peek = false; }
    if (!on) continue;
    _pv.copy(isD ? L.get() : L.p).project(camera); L.x = (_pv.x + 1) / 2 * w; L.y = (1 - _pv.y) / 2 * h;
    const min = !L.peek && (narrow || (!isD && t - L.t0 > Math.min(4.5, 0.6 * (L.t1 - L.t0))));
    if (min !== L.min) { L.el.classList.toggle('min', min); L.min = min; }
    L.el.style.left = L.x.toFixed(1) + 'px'; L.el.style.top = L.y.toFixed(1) + 'px';
    if (!min) vis.push(L);
  }
  // si dos rótulos abiertos se tapan, el de más arriba alarga su palito
  vis.sort((p, q) => q.y - p.y);
  const placed = [];
  for (const L of vis) {
    const cw = L.chip.offsetWidth, chh = L.chip.offsetHeight;
    let extra = 0;
    for (let k = 0; k < 8; k++) {
      const r = { l: L.x - cw / 2, r: L.x + cw / 2, b: L.y - 29 - extra, t: L.y - 29 - extra - chh };
      const hit = placed.find(P => r.l < P.r + 4 && r.r > P.l - 4 && r.t < P.b + 4 && r.b > P.t - 4);
      if (!hit) { placed.push(r); break; }
      extra += r.b - hit.t + 6;
    }
    if (extra !== L.extra) { L.extra = extra; L.stem.style.height = (22 + extra) + 'px'; }
  }
}

// ---------- interfaz ----------
const $ = (id) => document.getElementById(id);
const track = $('track');
const SEG = STAGES.map((s, i) => {
  const el = document.createElement('div'); el.className = 'seg'; el.style.flex = `${s.t1 - s.t0} 1 0`; el.title = s.n;
  el.innerHTML = `<div class="fill"></div><span>${i + 1}<span class="nm">${s.sh}</span></span>`;
  track.appendChild(el); return el;
});
const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } } };
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let t = reduced ? TOTAL : 0, a = 0, playing = !reduced, speed = 1, cutUser = false, cutV = 0, shown = -1;
const ICON_PLAY = '<polygon points="6 3 20 12 6 21 6 3"/>', ICON_PAUSE = '<rect x="14" y="4" width="4" height="16"/><rect x="6" y="4" width="4" height="16"/>';
function syncPlay() { const p = det ? det.playing : playing; $('playicon').innerHTML = p ? ICON_PAUSE : ICON_PLAY; $('play').setAttribute('aria-label', p ? 'Pausar' : 'Reproducir'); }
function jump(v) { if (det) exitDetail(false); t = clamp(v, 0, TOTAL); }
$('play').onclick = () => { if (det) { det.playing = !det.playing; syncPlay(); return; } if (!playing && t >= TOTAL) t = 0; playing = !playing; syncPlay(); };
$('prev').onclick = () => {
  if (det) { const st = det.d.steps, i = stepOf(st, det.tau); detJump(det.tau - st[i].t0 > 1.5 ? st[i].t0 : st[Math.max(0, i - 1)].t0); return; }
  const i = stageAt(t); jump(t - STAGES[i].t0 > 1.5 ? STAGES[i].t0 : STAGES[Math.max(0, i - 1)].t0);
};
$('next').onclick = () => {
  if (det) { const st = det.d.steps, i = stepOf(st, det.tau); if (i < st.length - 1) detJump(st[i + 1].t0); else exitDetail(true); return; }
  const i = stageAt(t); jump(i < STAGES.length - 1 ? STAGES[i + 1].t0 : TOTAL);
};
$('speed').onclick = () => { speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1; $('speed').textContent = (speed === 0.5 ? '½' : speed) + '×'; };
$('cut').onclick = () => { cutUser = !cutUser; $('cut').setAttribute('aria-pressed', String(cutUser)); };
function setLabels(v) { labelsOn = v; $('labs').setAttribute('aria-pressed', String(v)); labWrap.hidden = !v; store.set('iglesia-rotulos', v ? '1' : '0'); }
$('labs').onclick = () => setLabels(!labelsOn);
setLabels(store.get('iglesia-rotulos') !== '0');
function setFold(v) { $('card').classList.toggle('min', v); $('fold').setAttribute('aria-expanded', String(!v)); store.set('iglesia-ficha', v ? '0' : '1'); if (typeof resize === 'function') resize(); }
$('fold').onclick = () => setFold(!$('card').classList.contains('min'));
setFold(store.get('iglesia-ficha') === '0');
let dragging = false;
const scrub = (e) => { const r = track.getBoundingClientRect(); jump(clamp((e.clientX - r.left) / r.width) * TOTAL); };
track.addEventListener('pointerdown', (e) => { dragging = true; track.setPointerCapture(e.pointerId); scrub(e); });
track.addEventListener('pointermove', (e) => { if (dragging) scrub(e); });
track.addEventListener('pointerup', () => { dragging = false; });
track.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { jump(t - 2); e.preventDefault(); } if (e.key === 'ArrowRight') { jump(t + 2); e.preventDefault(); } });
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest && (e.target.closest('button') || e.target === track)) return;
  if (e.code === 'Space') { $('play').click(); e.preventDefault(); }
  if (e.key === 'ArrowRight') $('next').click();
  if (e.key === 'ArrowLeft') $('prev').click();
  if (e.key === 'r' || e.key === 'R') $('labs').click();
  if (e.key === 'c' || e.key === 'C') { if (det) exitDetail(false); else enterDetail(detailNear(t), false); }
  if (e.key === 'Escape' && det) exitDetail(false);
});
function updUI(t) {
  const si = stageAt(t);
  SEG.forEach((el, k) => { el.classList.toggle('cur', k === si); el.firstChild.style.width = (clamp((t - STAGES[k].t0) / (STAGES[k].t1 - STAGES[k].t0)) * 100).toFixed(1) + '%'; });
  const y = yearAt(t); $('year').textContent = y; track.setAttribute('aria-valuenow', y);
  if (det) {                                     // la ficha cuenta el paso del detalle
    const st = det.d.steps, i = stepOf(st, det.tau), key = 100 + i;
    if (key !== shown) {
      shown = key; const s = st[i];
      $('snum').textContent = 'De cerca'; $('stitle').textContent = s.n; $('syears').textContent = `paso ${i + 1} de ${st.length}`;
      $('stext').textContent = s.txt;
      DCELLS.forEach((c, k) => { c.classList.toggle('cur', k === i); c.classList.toggle('done', k < i); });
      $('card').classList.add('det'); $('app').classList.add('det'); $('detx').hidden = false; $('detgo').hidden = true; $('dsteps').hidden = false;
      $('hint').textContent = 'arrastra para girar · ← → pasos · Esc vuelve a la obra';
      if (canvas.clientWidth < 900) offsetView();
    }
    return;
  }
  const i = stageAt(t), s = STAGES[i], dg = DETAILS.find((d) => d.stage === i);
  $('detgo').hidden = !dg; if (dg && $('detgo').dataset.k !== dg.key) { $('detgo').dataset.k = dg.key; $('detgo').lastChild.textContent = dg.title; }
  if (i !== shown) {
    shown = i;
    $('card').classList.remove('det'); $('app').classList.remove('det'); $('detx').hidden = true; $('dsteps').hidden = true;
    $('hint').textContent = 'arrastra para girar · rueda para acercar · R oculta los rótulos · C de cerca';
    $('snum').textContent = `${i + 1} / ${STAGES.length}`; $('stitle').textContent = s.n;
    $('syears').textContent = s.y0 === s.y1 ? `${s.y0}` : `${s.y0}–${s.y1}`;
    $('stext').textContent = s.txt;
    const ul = $('scur'); ul.textContent = '';
    for (const c of s.cur) { const li = document.createElement('li'); li.textContent = c; ul.appendChild(li); }
    if (canvas.clientWidth < 900) offsetView();
  }
}

const BG = new THREE.Color();
function syncBg() { BG.set(getComputedStyle(document.body).backgroundColor); }
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncBg);
new MutationObserver(syncBg).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
syncBg();

// La ficha no debe tapar la obra: en pantallas anchas la escena se corre a la derecha (y se achica si no
// cabe); en las angostas sube por encima de la ficha.
function cardShift() {
  const w = canvas.clientWidth, h = canvas.clientHeight, card = $('card'), open = !card.classList.contains('min');
  return [w >= 900 && open ? Math.round((card.offsetWidth + 16) / 2) : 0, w < 900 && open ? Math.round(Math.min(card.offsetHeight, h * 0.45) / 2) : 0];
}
function offsetView() { const w = canvas.clientWidth, h = canvas.clientHeight, [dx, dy] = cardShift(); camera.setViewOffset(w, h, -dx, dy, w, h); }
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false);
  const [dx] = cardShift(), asp = w / h, half = Math.max(42, 32 / asp, 50 * h / Math.max(1, w - 2 * dx));
  Object.assign(camera, { left: -half * asp, right: half * asp, top: half, bottom: -half });
  offsetView();
  const rw = Math.max(1, Math.round(w * DPR * SS)), rh = Math.max(1, Math.round(h * DPR * SS));
  rtN.setSize(rw, rh); rtC.setSize(Math.max(1, Math.round(w * DPR)), Math.max(1, Math.round(h * DPR)));
  edgeMat.uniforms.texel.value.set(1 / rw, 1 / rh);
  edgeMat.uniforms.wid.value = Math.max(1, Math.round(1.25 * DPR * SS));
}
window.addEventListener('resize', resize); resize();

// ---------- de cerca ----------
// La primera vez que la reproducción pasa por ese momento de la obra, entra sola; después, con el botón de la ficha o la C.
// Mientras dura, el año queda quieto, la cámara sigue la piedra y la ficha cuenta cada paso.
// Hay dos: el sillar (etapa de los muros) y la bóveda (etapa de las bóvedas). Durante el del sillar la obra se detiene;
// durante el de la bóveda avanza despacio, lo justo para que al volver ese tramo ya esté cerrado en la obra.
let det = null, detLinger = null, camBack = null, camFree = false, DCELLS = [];
const detailNear = (t) => { const i = stageAt(t); return DETAILS.find((d) => d.stage === i) || DETAILS.reduce((p, d) => Math.abs(d.stage - i) < Math.abs(p.stage - i) ? d : p); };
const detTime = (D, tau) => D.tDet + (D.tEnd - D.tDet) * clamp(tau / D.dur);
function detJump(v) { if (!det) return; det.tau = clamp(v, 0, det.d.dur - 0.01); camFree = false; }
function enterDetail(D, auto) {
  if (det) return;
  det = { d: D, tau: 0, playing: true, auto, wasPlaying: playing, t0: t, cam: { t: controls.target.clone(), p: camera.position.clone(), z: camera.zoom, auto: autoCam } };
  playing = false; t = D.tDet; U.uSettle.value = t; D.seen = true; detLinger = null; camBack = null; camFree = false; autoCam = false;
  $('dsteps').textContent = '';
  DCELLS = D.steps.map((st, k) => {
    const b = document.createElement('button'); b.title = st.n; b.setAttribute('aria-label', `Paso ${k + 1}: ${st.n}`);
    b.onclick = () => detJump(st.t0); $('dsteps').appendChild(b); return b;
  });
  shown = -1; syncPlay();
}
function exitDetail(done) {
  if (!det) return;
  const d = det, D = d.d; det = null;
  detLinger = done && D.linger ? D : null; craneA0 = a; shown = -1;
  U.uHide.value = 0; U.uZCut.value = 1e5; D.group.visible = false;
  if (!d.auto) t = d.t0;                         // si se entró con el botón, se vuelve al año en que se estaba
  else if (done) t = D.tEnd;
  if (d.cam.auto) autoCam = true; else camBack = { c: d.cam.t, dir: d.cam.p.clone().sub(d.cam.t).normalize(), zoom: d.cam.z, until: 2.5 };
  playing = d.wasPlaying || d.auto; if (t >= TOTAL) playing = false; syncPlay();
}
$('detgo').onclick = () => enterDetail(DETAILS.find((d) => d.key === $('detgo').dataset.k) || DETAILS[0], false);
$('detx').onclick = () => exitDetail(false);
const ISO = new V3(1, 1, 1).normalize();
function camDrive(goal, dt, k) {
  const f = 1 - Math.exp(-dt * k);
  const off = camera.position.clone().sub(controls.target), dist = off.length();
  const dir = off.normalize().lerp(goal.dir, f).normalize();
  controls.target.lerp(goal.c, f); camera.position.copy(controls.target).addScaledVector(dir, dist);
  camera.zoom += (goal.zoom - camera.zoom) * f; camera.updateProjectionMatrix();
}
function frameZoom(fr) {
  const w = canvas.clientWidth, h = canvas.clientHeight, [dx, dy] = cardShift();
  const fw = Math.max(0.3, (w - 2 * dx) / w), fh = Math.max(0.3, (h - 2 * dy) / h);
  return Math.min(2 * camera.top * fh / fr.h, 2 * camera.right * fw / fr.w);
}
controls.addEventListener('start', () => { if (det) camFree = true; camBack = null; });

// cámara: al principio se acerca al suelo; si la persona mueve la vista, se queda donde la dejó
const CAM = [[1.2, 5, 3, -3], [1.16, 4, 3, -2], [1.12, -1, 8, 1], [1.1, -1, 10, 1], [1.07, -1, 11, 1], [1.1, -1, 10, 1], [1.05, -1, 14, 1]];
let autoCam = true; controls.addEventListener('start', () => { if (!det) autoCam = false; });
const _d = new V3();
function updCam(dt) {
  if (det) { if (!camFree) { const fr = det.d.frame(det.tau); camDrive({ c: fr.c, dir: fr.dir || ISO, zoom: frameZoom(fr) }, dt, det.tau < 1.5 ? 2.2 : 3.2); } return; }
  if (camBack) { camDrive(camBack, dt, 2.4); camBack.until -= dt; if (camBack.until <= 0) camBack = null; return; }
  if (!autoCam) return;
  const [z, x, y, zz] = CAM[stageAt(t)], k = Math.min(1, dt * 1.6);
  camera.zoom += (z - camera.zoom) * k; camera.updateProjectionMatrix();
  _d.set(x, y, zz).sub(controls.target).multiplyScalar(k); controls.target.add(_d); camera.position.add(_d);
}
// tres pasadas: normales y profundidad para el contorno, la escena con sus sombras, y la composición con el trazo
let edgesOn = true;
function render() {
  renderer.shadowMap.autoUpdate = false;
  scene.overrideMaterial = nmat;
  renderer.setRenderTarget(rtN); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
  scene.overrideMaterial = null; renderer.shadowMap.autoUpdate = true;
  renderer.setRenderTarget(rtC); renderer.setClearColor(BG, 1); renderer.clear(); renderer.render(scene, camera);
  edgeMat.uniforms.pxw.value = (camera.top - camera.bottom) / camera.zoom / rtN.height; edgeMat.uniforms.on.value = edgesOn ? 1 : 0;
  renderer.setRenderTarget(null); renderer.render(post, postCam);
}
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(0.05, clock.getDelta());
  if (det) {
    if (det.playing) { det.tau += dt * speed; a += dt * speed; }
    if (det.tau >= det.d.dur) exitDetail(true);
    else { t = detTime(det.d, det.tau); U.uSettle.value = t; }
  } else if (playing) {
    const t0 = t; t += dt * speed; a += dt * speed;
    const D = reduced ? null : DETAILS.find((d) => !d.seen && t0 < d.tDet && t >= d.tDet);
    if (D) { t = D.tDet; enterDetail(D, true); }
    if (t >= TOTAL) { t = TOTAL; playing = false; syncPlay(); }
  }
  else if (t >= TOTAL) a += dt;            // al final la gente sigue viva
  if (!det && t < U.uSettle.value - 0.001) U.uSettle.value = -1e9;
  U.uTime.value = t; U.uTime2.value = det ? det.tau : 0; U.uHide.value = det && det.d.hide ? 1 : 0;
  U.uDet.value += ((det && det.d.notch ? 1 : 0) - U.uDet.value) * Math.min(1, dt * 2.5);
  const cutOn = cutUser || (t > 69.6 && t < 86.4);
  cutV += ((cutOn ? 1 : 0) - cutV) * Math.min(1, dt * 7); U.uCut.value = cutV;
  $('cutnote').hidden = !cutOn;
  for (const w of workers) updWorker(w, t, a);
  updCrane(t, a, dt); updCarts(t, a); updSmoke(t, a); updHens(t, a);
  // la escena del detalle; al volver, la piedra asentada se queda hasta que la obra la alcanza
  for (const D of DETAILS) if (!det || det.d !== D) D.group.visible = false;
  if (det) { det.d.group.visible = true; det.d.update(det.tau, a); }
  else if (detLinger && t >= detLinger.tDet - 0.05 && t < detLinger.lingerTo) { detLinger.group.visible = true; detLinger.update(detLinger.dur, a); detLinger.linger(t); }
  else if (detLinger) detLinger = null;
  updLabels(t); updUI(t);
  updCam(dt); controls.update(); render();
  requestAnimationFrame(frame);
}
syncPlay();
window.__iglesia = { U, church, snap: () => { for (let i = 0; i < 200; i++) updCam(0.05); }, set: (v) => { t = v; }, play: (v) => { playing = v; syncPlay(); }, cut: (v) => { cutUser = v; }, edges: (v) => { edgesOn = v; }, a: (v) => { a = v; },
  det: (v, play = false, key = 'sillar') => { if (v === null) { exitDetail(false); return; } if (!det) enterDetail(DETAILS.find((d) => d.key === key), false); det.tau = v; det.playing = play; syncPlay(); }, detDone: () => exitDetail(true), ink: (k, g) => { edgeMat.uniforms.inkK.value = k; edgeMat.uniforms.inkG.value = g; },
  state: () => ({ t, tau: det && det.tau, det: det && det.d.key, tDet: DETAILS.map((d) => d.tDet), verts: church.geometry.attributes.position.count }),
  view: (x, y, z, zm) => { autoCam = false; camFree = true; _d.set(x, y, z).sub(controls.target); controls.target.add(_d); camera.position.add(_d); camera.zoom = zm; camera.updateProjectionMatrix(); },
  auto: () => { autoCam = true; } };
for (let i = 0; i < 200; i++) updCam(0.05);
requestAnimationFrame(frame);
