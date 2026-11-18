# Iglesia en obra

Animación en three.js, en vista isométrica, de cómo se construía una iglesia gótica en el
siglo XV. Empieza cuando el maestro marca la planta con cordeles (1440) y termina con la
consagración (1497). Son siete etapas en unos 100 segundos. La iglesia y las fechas son
imaginadas; las técnicas y el orden de la obra son los de la época.

Hay tres miradas de cerca. Cada una entra sola la primera vez que la reproducción pasa por su
momento, y se vuelve a ver con el botón de la ficha de su etapa o con la tecla C:

- **Un sillar** (etapa 3, unos 48 segundos): la cámara sigue una piedra desde el suelo hasta lo
  alto del muro. La tenaza, la rueda de pisar, la cama de argamasa, la palanca y el mazo, el
  nivel y la plomada, y el relleno entre las dos caras del muro.
- **El tejado** (etapa 5, unos 48 segundos): el tercer tramo de la nave, de x = 3 a x = −3. Los tacos
  y la solera en la coronación, los tirantes de a dos y los estribos, la polea que sube los pares, los
  pares y la hilera, los nudillos (con la armadura cortada por la mitad para verlos), las tablas y la
  teja canal y cobija con su barro. La armadura es la castellana de par y nudillo, a 45°.
- **Una bóveda** (etapa 6, unos 46 segundos): el segundo tramo de la nave, mirado por un recorte
  del muro sur. El tablado y el puntal, la clave primero, las cimbras, los nervios dovela a dovela,
  la plementería, el relleno de los senos y el descimbrado, con la bóveda cortada por la mitad
  para ver debajo.

Es una pieza de Nico para su sitio, nicolasrivasabud.com, donde vive en `/articles/iglesia/` (con
una presentación corta) y a pantalla completa en `/piezas/iglesia/`. También está publicada como
Artifact, abierto a quien tenga el enlace: https://claude.ai/artifact/8QtHWwBCoALFJALJ25133L

Los hechos de las fichas, los rótulos y los pasos **se contrastaron con fuentes el 18 de noviembre de
2026**. Cada etapa y cada detalle muestra las suyas al pie de la ficha, y la lista completa está en
`src/textos.ts` (`FUENTES`), junto con lo que no se pudo respaldar. Los rótulos de los detalles están
junto a su escena. La exactitud histórica de lo que se agregue se revisará cuando haya más de una iglesia.

## Cómo se trabaja

```
npm install
npm run dev        # http://localhost:5290, se recarga sola al editar
npm run build      # revisa los tipos y deja dist/index.html (la página completa) y dist/iglesia.html (para el Artifact)
npm run preview    # sirve dist/ en http://localhost:5291
```

`npm run build` también deja `dist/prueba-artifact.html`: el fragmento envuelto como lo envuelve el
Artifact, para probarlo antes de publicar.

**Para republicar el Artifact**: `npm run build` y publicar `dist/iglesia.html` sobre la URL de arriba.

**Para publicar en el sitio**: `npm run sitio` construye y deja la página en Life, en
`nico/obra/piezas/iglesia/index.html`, junto a `iglesia.md` (la presentación, con la llave
`publico: true` y `pieza: "index.html"`). Después, `cd ../../obra/website && npm run deploy`, que es
la reja humana del sitio: lo que sube lo ve cualquiera. Cómo funciona el sitio, en
`nico/obra/README.md`.

**Para comprobar que un cambio no altera lo que no debía**: con la página servida, sacar las
capturas de antes y de después y compararlas píxel a píxel.

```
zsh scripts/capturar.sh http://localhost:5291/index.html /tmp/antes
zsh scripts/capturar.sh http://localhost:5291/index.html /tmp/despues
python3 scripts/comparar.py /tmp/antes /tmp/despues
```

Son 19 capturas fijas (la obra en nueve momentos, dos vistas cercanas y cuatro pasos de cada
detalle). Dos corridas de la misma versión salen iguales, salvo unos cientos de píxeles en el
paso de la bóveda donde el recorte del muro todavía se está abriendo. Usa agent-browser, que debe
abrirse con la GPU (el script ya lo hace). La página expone `window.__iglesia` para manejarla desde
afuera: `set(t)`, `play(bool)`, `a(t)`, `snap()`, `view(x, y, z, zoom)`, `auto()`, `cut(bool)`,
`edges(bool)`, `det(tau, play, 'sillar' | 'boveda')`, `ink(k, g)` y `state()`.

## Archivos

```
index.html            la página: estilos (Catppuccin, oscuro primero), la ficha, la barra de controles
src/
  main.ts             arma todo en orden y corre el bucle de dibujo
  estado.ts           lo que cambia mientras corre y leen varias partes (segundo de la obra, detalle activo…)
  textos.ts           todo lo que se lee: etapas, curiosidades, rótulos de la obra, pasos de los detalles y fuentes
  interfaz.ts         rótulos, ficha, barra, teclas y tamaño de la página
  camara.ts           la cámara de cada etapa y la de los detalles
  motor/
    render.ts         renderer, luces y sombras, y el contorno de tinta (pasada de normales y composición)
    material.ts       el sombreador común: tiempos por vértice, tipos de superficie, cortes; Kind, Mode y Cut
    geometria.ts      Builder (la malla con sus atributos), cajas, vigas, arcos y mallas sueltas
    util.ts           vectores, interpolación y el azar con semilla
  obra/               la iglesia y su entorno, una parte por archivo; index.ts las arma en orden
    calendario.ts     las horas de la obra: muros, torre, bóvedas, etapas y vista en corte
    paleta.ts         los colores
    escena.ts         lo que comparten las partes mientras se construye (la malla, el humo, los cimientos)
    armadura.ts       la armadura de par y nudillo de un tramo de la nave y la teja canal y cobija (la usan la obra y el detalle)
    terreno, pueblo, obrador, muros, contrafuertes, tejado, bovedas, torre, andamios, cimientos, final, pasto
  gente/persona.ts    la gente: malla con esqueleto, herramientas y pose()
  gente/acciones.ts   lo que la gente de los detalles repite: aparecer, martillar, recibir, esperar, caminar
  vida/               lo que se mueve en la obra: trabajadores de cada etapa, grúa, carretas, humo y gallinas
  cerca/
    detalle.ts        la forma de un detalle (Detalle) y sus pasos
    guion.ts          las fases de un detalle: de ahí salen los pasos, y la coreografía se cuenta desde ellas
    control.ts        entrar, salir y saltar de paso
    sillar.ts         el detalle del sillar
    boveda.ts         el detalle de la bóveda
    tejado.ts         el detalle del tejado
    utileria.ts       lo que comparten (espuerta, cascote)
scripts/              fragmento del Artifact, copia al sitio (sitio.mjs), capturas y comparación
```

## Cómo funciona

**Una sola malla con los tiempos adentro.** Toda la obra quieta es una sola malla. Cada vértice
sabe cuándo aparece, cuándo se retira, desde qué punto crece y cómo llega: crece, baja colgado
como un sillar, o aparece de golpe. El sombreador hace el resto, así que mover la línea de tiempo
no recalcula nada. Los muros son sillares sueltos de 60 cm de alto, a tresbolillo. Cerca del
sillar del detalle se arman como eran, con dos caras y un relleno.

**El contorno.** Sale de una pasada con normales y profundidad: donde hay un salto o un pliegue,
el píxel toma el color de lo que hay debajo, más oscuro y más saturado (`INK` en `render.ts`).

**El orden de construcción fija cómo se ve.** El azar de la escena es una sola secuencia con
semilla (`util.ts`). Si una parte se construye en otro orden, cambian los colores y la posición de
las flores, aunque nada se rompa. `main.ts` y `obra/index.ts` llaman a cada parte en un orden fijo.
Las partes nuevas que usen azar deben ir al final o traer su propia semilla (`rngOf`), como los muros
y las bóvedas.

**Los detalles.** Cada uno es un objeto con la forma `Detalle` (`cerca/detalle.ts`): su momento de
entrada y de salida en la obra, sus pasos, sus rótulos y sus encuadres. Todo se calcula desde su
propio tiempo (`tau`), así que se puede pausar y saltar de paso.

**El guion de cada detalle** (`cerca/guion.ts`). Un detalle declara sus fases una vez, con la hora en
que empieza cada una: `guion({ tablado: 0, clave: 4.5, cimbras: 9, … }, 46)`. Cada fase es un paso de
la ficha, y su texto está en `textos.ts` bajo el mismo nombre. Toda hora de la coreografía y de los
rótulos se escribe contra una fase: `T('clave', 0.5)` es medio segundo después de que empieza la
clave, contado desde la fase en que ocurre. Para cambiar el orden o la duración de una fase basta
cambiar su hora en el guion. Antes, para poner la clave primero en la bóveda hubo que mover a mano
unos quince números en dos archivos.
- En el del sillar la obra queda quieta, justo antes de que aparezca ese sillar en la malla. Al
  volver, la pieza animada se queda hasta que la malla la reemplaza en el mismo lugar.
- En el de la bóveda la obra avanza despacio, desde el comienzo de ese tramo hasta que ya está
  descimbrado. Las piezas del tramo en la malla llevan un código de corte que las esconde mientras
  dura el detalle (`Cut.Reemplazada`). La copia del detalle está armada con el mismo generador
  (`vaultGen`) y el mismo azar de color, y corre con un segundo reloj (`uTime2`, modos 3 a 5). Al
  volver, la copia y la malla calzan pieza a pieza.
- El muro sur sobre ese tramo lleva otro código (`Cut.recorte`) que lo recorta sobre los arranques.
  La copia se puede cortar por el eje de la nave (`Cut.Eje` y `uZCut`) para mostrar el descimbrado.
- En el del tejado la obra también avanza despacio. Las piezas de ese tramo en la obra llevan el código
  `Cut.tejado(h)` (400 + h): las esconde el detalle (`uHide = 2`) y, fuera de él, la vista interior las
  corta a la altura h como al resto del tejado. La copia sale del mismo generador (`armaduraTramo`, con
  la misma semilla), con una diferencia: en la obra la teja es un dibujo del sombreador y en la copia
  son piezas de verdad, alineadas con ese dibujo para que al volver no se note el cambio.

**Un detalle nuevo** (las vidrieras, la campana) es un archivo en `cerca/` con una función
`construir…(): Detalle` y su guion, más su registro en `main.ts` y los textos de sus pasos en
`textos.ts`. La gente usa las acciones de `gente/acciones.ts`. Si una acción se repite en dos
detalles, va ahí.

**La gente.** Cada persona es una `SkinnedMesh` de un solo dibujo, con 16 huesos. `pose()` recibe
la postura: inclinación, brazos, codos, paso y agachada. Al inclinarse dobla sola las rodillas.

**Lo pendiente del orden.** En la obra (no en los detalles), la mayoría de las horas de cada pieza
siguen junto a la pieza, no en el calendario. Allá están las funciones y los límites de cada fase. El chequeo de tipos es parcial: los
contratos están tipados (piezas, muros, casas, bóvedas, detalles, posturas) y el resto se infiere,
sin `strict`.
