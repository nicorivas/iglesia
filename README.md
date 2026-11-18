# Iglesia en obra

Animación en three.js, en vista isométrica, de cómo se construía una iglesia gótica en el
siglo XV, desde que el maestro marca la planta con cordeles (1440) hasta la consagración (1497).
Son siete etapas en unos 100 segundos. La iglesia y las fechas son imaginadas. Las técnicas y el
orden de la obra son los de la época.

Hay dos miradas de cerca, que entran solas la primera vez que la reproducción pasa por su momento y se
vuelven a ver con el botón de la ficha de su etapa o con la tecla C:

- **Un sillar** (etapa 3, unos 48 segundos): la cámara sigue una piedra desde el suelo hasta lo alto del
  muro. La tenaza, la rueda de pisar, la cama de argamasa, la palanca y el mazo, el nivel y la plomada, y el
  relleno entre las dos caras del muro.
- **Una bóveda** (etapa 6, unos 46 segundos): el segundo tramo de la nave, mirado por un recorte del muro
  sur. El tablado y la cimbra sobre cuñas, el enjarje y las dovelas, la clave, la plementería, el relleno de
  los riñones y el descimbrado, con la bóveda cortada por la mitad para ver debajo.

Publicada como Artifact privado: https://claude.ai/artifact/8QtHWwBCoALFJALJ25133L

## Archivos

- `a.html` — la página: estilos (Catppuccin, oscuro primero), la ficha de la etapa, la barra de controles.
- `b.js` — render, luces, el material (colores planos con juntas, tejas y plomos nítidos), el contorno de tinta y las ayudas de geometría.
- `c1.js` — calendario de la obra, paleta, terreno, árboles, casas del pueblo, obrador y muros (sillar a sillar).
- `c2.js` — contrafuertes, arbotantes, tejado, bóvedas, torre, andamios, cimientos y lo de la última etapa (campana, vidrieros, cruces).
- `d1.js` — lo que se mueve: personas, grúa de rueda con su tenaza, carretas, humo y gallinas.
- `cerca.js` — el detalle de un sillar: sus pasos y textos, la gente y las herramientas, y los encuadres de la cámara.
- `boveda.js` — el detalle de una bóveda: la copia del tramo con el reloj del detalle, la cimbra, el tablado, las cuñas, la gente y los encuadres.
- `d2.js` — quién trabaja en cada etapa, los textos, los rótulos, la interfaz, la entrada y salida del detalle y el bucle de dibujo.
- `build.sh` — une todo en `iglesia.html` (el archivo que se publica) y en `test.html` (para probarlo en un navegador; no va a git).

## Cómo funciona

Toda la obra quieta es una sola malla. Cada vértice sabe cuándo aparece, cuándo se retira, desde
qué punto crece y cómo llega (crece, baja colgado como un sillar, o aparece de golpe); el sombreador
hace el resto, así que mover la línea de tiempo no recalcula nada. Los muros son sillares sueltos de
60 cm de alto, a tresbolillo; cerca del sillar del detalle se arman como eran, dos caras y un relleno.
El contorno sale de una pasada con normales y profundidad: donde hay un salto o un pliegue, el píxel
toma el color de lo que hay debajo, más oscuro y más saturado (`INK` en `b.js`).

Cada detalle es una función de su propio tiempo (`tau`): todo se calcula desde ese número, así que se
puede pausar y saltar de paso. Un detalle es un objeto (`DS` en `cerca.js`, `DV` en `boveda.js`) con su
momento de entrada y de salida en la obra, sus pasos, rótulos y encuadres; `d2.js` los maneja igual.

- En el del sillar la obra queda quieta justo antes de que aparezca ese sillar en la malla; al volver, la
  pieza animada se queda hasta que la malla la reemplaza en el mismo lugar.
- En el de la bóveda la obra avanza despacio, del comienzo de ese tramo hasta que ya está descimbrado. Las
  piezas del tramo en la malla llevan un código que las esconde mientras dura el detalle (`aCut` 200), y la
  copia del detalle, armada con el mismo generador (`vaultGen` en `c2.js`) y el mismo azar de color, corre
  con un segundo reloj (`uTime2`, modos 3 a 5). Al volver, la copia y la malla calzan pieza a pieza.
- El muro sur sobre ese tramo lleva otro código (`aCut` 112) que lo recorta sobre los arranques, y la
  copia se puede cortar por el eje de la nave (`aCut` 300 y `uZCut`) para mostrar el descimbrado.

Para probarlo: `zsh build.sh`, servir la carpeta (`python3 -m http.server 8765`) y abrir
`http://localhost:8765/test.html`. Con agent-browser hace falta abrir la sesión con
`--args "--use-gl=angle,--use-angle=metal,--enable-gpu,--ignore-gpu-blocklist"`. La página
expone `window.__iglesia` (`set`, `play`, `snap`, `view`, `auto`, `cut`, `edges`, `det`, `ink`, `state`)
para las capturas: `__iglesia.det(22.5)` abre el detalle del sillar en ese segundo, `__iglesia.det(19, false, 'boveda')`
el de la bóveda, y `__iglesia.snap()` acomoda la cámara.

Para republicar: `zsh build.sh` y publicar `iglesia.html` sobre la URL de arriba.
