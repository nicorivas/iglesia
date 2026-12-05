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

**El visor en el sitio** (pieza sola, sin artículo): `npm run sitio-visor` lo deja en
`nico/obra/piezas/iglesia-en-obra/index.html`, con noindex, junto a su `.md`. Se publica en
`nicolasrivasabud.com/piezas/iglesia-en-obra/` cuando el `.md` tiene `publico: true` y se corre el `npm run deploy`
del sitio. Su botón «Enlace» copia la dirección de la vista exacta (`?taller=dovela&t=19.6&cam=…`; las claves, en
`src/visor/enlace.ts`); desde el Artifact, el enlace apunta a esa página.

**Ponerla al día: `npm run publicar-visor`**, al cerrar cada bloque de trabajo (Nico lo dejó autorizado el 23-nov-2026).
Arma el visor, arma el sitio y sube solo `piezas/iglesia-en-obra/`; si el sitio tenía o trae cualquier otro cambio
(otro artículo con `publico: true`, un cambio del sitio), se detiene sin subir nada, porque eso lo publica Nico con su
`npm run deploy`. Al final espera a que la página publicada sea la nueva (`scripts/publicar-visor.mjs`).

**Para publicar en el sitio**: `npm run sitio` construye y deja la página en Life, en
`nico/obra/piezas/iglesia/index.html`, junto a `iglesia.md` (la presentación, con la llave
`publico: true` y `pieza: "index.html"`). Después, `cd ../../obra/website && npm run deploy`, que es
la reja humana del sitio: lo que sube lo ve cualquiera. Cómo funciona el sitio, en
`nico/obra/README.md`.

**Para mirar un episodio**: en el visor, «Episodios» lo muestra en el cuadro de Instagram (9:16), en tiempo real, con
sus textos, la gente que anda, el viento y los pájaros; «Guía» (G) pone encima la interfaz de la app. La lista de la
izquierda tiene sus planos (#plano-e0-mercado lleva al comienzo de uno) y la pista, un tramo por plano. Es para
escribir y ajustar un episodio sin sacar el video. `npm run mirar -- "video=e0&t=12" "#pieza-lope" "#obra"` saca fotos
del visor (con `npm run dev` corriendo) en `serie/salida/mirar/`, para revisarlo sin abrir el navegador.

**Modelos hechos en Blender** (la prueba del 23-nov, con el olmo): `npm run modelos` corre Blender sin pantalla
(`brew install --cask blender`) con los guiones de `scripts/blender/` y deja cada modelo en `src/modelos/<nombre>.json`:
triángulos en metros, Y arriba, con el pie en el origen; la copa trae por cara un tono y una luz. `src/serie/modelos.ts`
los mete en un Builder cara por cara, así tienen lo de cualquier pieza (año, contorno, sombra, corte), y
`armarModelo` (en `src/serie/arboles.ts`) los pinta con la paleta de la especie y la estación. El olmo
(`scripts/blender/olmo.py`): tronco y ramas de un esqueleto con el modificador Skin; la copa, metabolas fundidas en una
masa con lóbulos, movidas con ruido y rebajadas a caras planas. Hay tres (`olmo-1`, `olmo-2`, `olmo-joven`), y `olmo-2` es
el olmo del atrio de la maqueta. Las otras seis especies (24-nov) siguen el mismo estilo con un guion cada una
(`encina.py`, `chopo.py`, `almendro.py`, `olivo.py`, `pino.py`, `sauce.py`) sobre `scripts/blender/comun.py`: el esqueleto
crece con `ramificar` dentro de la forma de la copa de cada especie, las metabolas van en las puntas, el tono de cada cara
sale de manchas de ruido (racimos de un mismo verde) y el árbol se escala al final para que mida su alto de verdad. De
encina, chopo, olivo y pino hay dos hechas y una joven (`encina-1`, `encina-2`, `encina-joven`…), y de almendro y sauce,
una hecha y una joven; cada hecha pesa unos 70 a 85 KB (las seis especies, unos 1.000 KB). `npm run modelos -- encina`
arma las de una especie. `modelos.ts` lee todo lo que hay en `src/modelos/`, y el nombre empieza por la especie. En el
taller, «Los árboles», cada especie muestra primero las de Blender y al lado las del motor, con las cuatro estaciones y
el viento.

**Para sacar video de la serie** (`serie/`): `npm run video -- e0` arma `serie.html`, lo dibuja cuadro a cuadro
en un Chromium sin pantalla con la GPU del Mac y deja en `serie/salida/` (fuera de git) un `.mkv` sin pérdida por plano,
el `.mp4` final para Instagram (`e0.mp4`, con los textos ya en el cuadro) y el mismo con la interfaz de Instagram encima
(`e0-guia.mp4`), para revisar que los textos y lo que se muestra queden donde la app no tapa (`src/serie/cuadro.ts`).
`npm run video -- e0 grieta` vuelve a sacar un solo plano; tarda unos minutos por episodio. El primer episodio, «La
villa», está en `src/serie/e0.ts` y su guion en `serie/episodios/e00-la-villa.md`. `npm run video -- foto e0 mercado 60,200`
deja un PNG de cada cuadro (y otro con la interfaz encima), y
`npm run video -- prueba` comprueba que el mismo cuadro sale con los mismos bytes. La iglesia de la serie terminada se mira con `npm run video -- foto maqueta plaza 0` (planos en `src/serie/episodios.ts`) y `npm run video -- vuelta`. Se detiene si la presión de memoria del sistema llega a crítica. Cómo funciona, en `serie/version-final.md` §8.

**El pueblo, escenario de toda la serie** (Nico, 24-nov): todo lo de la villa se arma con las piezas de
`src/serie/pueblo/` (la casa, los enseres, las calles, los corrales), al mismo nivel de detalle en la plaza y en la última
calle; lo nuevo que se agregue al pueblo va ahí como pieza, para que lo usen todos. Los edificios que los episodios
necesitan (la herrería, el horno, la alhóndiga, la sinagoga, el mesón) están en `oficios.ts`, y dónde mirar cada lugar,
en `lugares.ts`. En el visor, Video y «La villa, lugar por lugar» (`?video=villa`) los recorre uno por uno.

**El plano es el de Torrelaguna** (Nico, 1-dic: «busca la vista de 1629 y rehaz el plano»): las calles de dentro del
recinto salen de OpenStreetMap y la cerca, con sus seis puertas y el postigo, del plano de Herrera Casado; las fuentes y
la vista de 1629, en `serie/investigacion/plano/`. `scripts/plano/trazado.py` los junta y escribe `src/serie/trazado.ts`
(generado: no se edita a mano); para correrlo, la `.venv` del proyecto con shapely y matplotlib
(`python3 -m venv .venv && .venv/bin/pip install shapely matplotlib`), y `.venv/bin/python scripts/plano/trazado.py
--dibujo plano.png` deja además un dibujo del plano. Las calles son de OSM (© OpenStreetMap contributors, ODbL): si una
imagen de la villa se publica como mapa, va con esa atribución.

**El visor de la serie, el taller de Valdeara** (`visor.html`): con `npm run dev`, en http://localhost:5290/visor.html. Es
el lugar donde se mira, se itera y se comenta todo lo de la serie (Nico, 5-dic: «que sea fácil entregar feedback, y que
sea rápido de generar los distintos elementos»). Arriba, cuatro secciones; a la izquierda, la lista de la que se mira;
al medio, la escena; abajo, sus controles. La dirección dice qué se mira con un nombre después de «#» (lo único que
pasa por el enlace de un Artifact), y los enlaces de antes (`?video=`, `?taller=`, `?t=`) siguen abriendo donde decían:

- **Piezas** (#pieza-lope, #pieza-oveja, #pieza-arbol-encina, #pieza-casa-labrador, #pieza-grieta): una cosa sola del
  catálogo (`src/catalogo/`), sin la villa ni la iglesia, así que se arma en un momento. Las personas, los animales, los
  árboles y las casas se miran en perspectiva, girando alrededor, con la luz de una hora (`serie/luces.ts`) y sus
  ajustes (el año, la pose y la cara; la estación, el modelo y el viento; la semilla). Los objetos de cómo se construye y
  los muestrarios van en el taller (abajo). Cada pieza dice en qué archivo se arma. **Para iterar una pieza**: abrir
  http://localhost:5290/visor.html#pieza-<id> y cambiar su archivo: el visor se recarga ahí mismo; `npm run mirar --
  "#pieza-<id>"` saca su foto. Para sumar una, `src/catalogo/` (tipos.ts dice cómo).
- **Episodios** (#episodio-e0, #plano-e0-mercado): cada episodio en el cuadro de Instagram, plano por plano (arriba).
- **La obra** (#obra): lo de siempre, abajo. «Una parte» muestra una parte de la iglesia o de la villa sola, en el taller.
  La iglesia se arma la primera vez que se entra aquí o a Episodios: unos segundos.
- **Revisiones** (#revision-2026-12-04-ronda): las rondas de comentarios de Nico, con lo que se hizo y su antes y
  después (`serie/revisiones/`). Solo en el Artifact privado.

**Comentar** (solo en el Artifact): el botón de arriba abre el cuadro de comentario de claude.ai anclado a lo que se mira,
por su nombre (pieza-lope, plano-e0-mercado, obra, revision-…), con el detalle (el año, la pose, la luz, el segundo
del plano, la cámara) para Claude; con «Enviar a Claude» llega a la conversación que trabaja la serie. En la lista de
comentarios de claude.ai, abrir uno lleva el visor a lo comentado (`src/visor/comentarios.ts`).

**La obra** muestra la iglesia
de la serie de 1190 (la románica que se levanta) a 1500 (abre en 1500, terminada), con la línea de tiempo en años y los episodios de la biblia marcados (los lee de
`serie/biblia.md` al abrir). Se reproduce y se salta de episodio en episodio. «Ver adentro» (C) pasa por la planta (un
corte a 9 m) y la sección (un plano vertical del lado de la cámara: a lo largo de la nave si se mira desde el norte o el
sur, de través si se mira desde el este o el oeste); lo cortado se rellena de un color plano. «Conversación» (V) abre una
conversación de muestra en primer plano, Maestre Lope y Pero en 1446, con la cámara en perspectiva y subtítulos.
«Render» (R) abre un panel para elegir cómo se ve: el sol (fuerza, color, rumbo y altura), el cielo y el relleno, las
sombras, el contorno (ancho, tinta, siluetas y pliegues) y el color (exposición, contraste, saturación, calidez, fondo),
con estilos de partida. Parte del aspecto que Nico eligió (`src/serie/apariencia.ts`, que también usa el video);
«Original» vuelve a los valores de la web, que no cambia (la gradación de color solo corre si se prende). Lo movido queda
en ese navegador, «Copiar» lo da como texto, y en el Artifact «Guardar» lo deja en su base de datos, colección `aspectos`
(cada documento: `nombre`, `valores` con lo que difiere de la web, y `cuando`), que Claude lee con ArtifactData para
fijarlo en `apariencia.ts`.

**El taller** (en «Piezas», los objetos; en «La obra», «Una parte»): un objeto solo, sin la iglesia alrededor, con su
propio reloj y su pista de pasos, para ver y repasar cómo se construye. Muestra dos clases de cosas:

- **Las partes de la maqueta.** Todo lo que arma `src/serie/iglesia.ts` y `villa.ts` está partido en elementos con
  nombre (`S.elemento('nave/muro-sur', 'El muro sur de la nave')`): la cabecera, cada muro, la torre, cada capilla,
  cada casa. Cada elemento es su propia malla (`S.malla()` devuelve un grupo) y el taller muestra uno solo, con sus
  años. Para partir algo más fino, se abre otro elemento antes de construirlo y se vuelve al anterior después
  (`const antes = S.elemento(id, nombre); …; S.elemento(antes)`). La vista normal queda igual (comparada píxel a píxel).
- **Los objetos de detalle** (`src/objetos/`): una parte hecha de verdad, pieza por pieza, con su propio reloj en horas
  de trabajo y sus pasos, cada uno con lo que enseña y su fuente o ⟨por verificar⟩. `muro.ts`: un muro de sillería con
  su esquina, desde el replanteo y la zanja hasta el desmonte del andamio (fuentes en `serie/investigacion/el-muro.md`).
  `ventana.ts`: un muro con su ventana, desde el alféizar: jambas con el derrame hacia adentro, dos cimbras, el arco de
  siete dovelas con la clave al final y el abocinado de adentro, las esperas (abreviadas: el contador suma sus días),
  la tracería en siete piezas, los hierros, el vidrio blanco y la red (fuentes en `serie/investigacion/la-ventana.md`). `dovela.ts`:
  labrar una dovela de ese arco, de la montea a la pieza terminada (fuentes en `la-labra.md`). `grieta.ts`: por qué se
  raja la iglesia vieja, de 1390 a 1438, en estaciones (fuentes en `la-grieta.md`); es el primero con partes que se
  mueven enteras (`partes` y `animar`), y el episodio 0 lo mete como inserto, de frente con la tierra cortada.
  `asiento.ts`: la misma tierra que cede, en corte y de lado (`?taller=asiento`); el episodio 0 la mete entre los dos
  planos de frente.
  `arboles.ts`: los árboles de `src/serie/arboles.ts` en fila, hechos y jóvenes, con dos personas para medirlos, en las
  cuatro estaciones (el reloj) y con viento en rachas que va de la calma a fuerte en un minuto (`viento.ts`); es para
  iterarlos (`?taller=arboles`). `personajes.ts`: los personajes de cerca, para iterarlos (`?taller=personajes`): adelante
  los de la biblia en 1460, al medio cómo envejecen, atrás los vecinos con sus variaciones; el reloj pasa por las poses
  (de pie, caminando, hablando, señalando, trabajando), con la respiración, los parpadeos y la boca. Al caminar se
  ponen de perfil, en el lugar. En el taller se puede acercar hasta una cara (`controls.maxZoom` 160; afuera, 12).
  `casas.ts`: el muestrario del motor de casas (`src/serie/pueblo/casas/`), una fila por tipo y una calle de casas
  pegadas, para iterarlo (`?taller=casas`).
  `rostros.ts`: once caras de cerca, en dos filas (`?taller=rostros`); el reloj pasa por las caras con nombre (neutra,
  miran, sonríe, ríe, habla, sorpresa, enojo, pena, duda, miedo, sueño), las mismas que usan los episodios. Para agregar uno: un archivo que
  exporte un `Objeto` (`tipos.ts`) y sumarlo a `OBJETOS` en `src/objetos/index.ts` (sale solo en «Piezas»). Para
  iterarlo, abrir http://localhost:5290/visor.html#pieza-<id> (o `?taller=<id>`, que además lo reproduce desde el
  comienzo): cada cambio recarga ahí mismo.

En el taller, «Ver adentro» corta los objetos de detalle por piezas enteras (quita las que quedan del otro lado del
plano, como una maqueta desarmada) y las partes de la maqueta como en la vista normal, con lo cortado del color de cada
pieza.

**El visor en la web**, para mirarlo fuera del laptop: un Artifact privado de Nico (solo lo abre él o a quien él se lo
comparta), «Taller de Valdeara», https://claude.ai/artifact/ERedgwNDqAoR4kmvhdq3vZ. Es el único Artifact de la serie
desde el 5-dic: lo que antes eran páginas sueltas de revisión está en «Revisiones». Para ponerlo al día: `npm run
visor-web` y publicar `dist-visor/visor-serie.html` sobre esa URL con `root: dist-visor` y los archivos que el script
lista al final (las revisiones, que van al lado), con las capacidades `db` (lo guardado en «Render») y `comments`
(`customAnchors`). `dist-visor/prueba.html` es el mismo visor para abrirlo antes (con un servidor, por las revisiones:
`npx vite preview --outDir dist-visor --port 5299`). La página del sitio es otra versión del mismo visor, sin
revisiones, que abre en la obra.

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

**Para buscar caras que se pisan en el visor de la serie** (z-fighting: dos caras en el mismo plano que se alternan y
tiritan al mover la cámara): `npm run pisadas`, con el visor servido. Dibuja cada toma dos veces cambiando solo cómo se
reparte la profundidad; lo que cambia, tirita. Cuenta los píxeles por toma y deja las imágenes con lo que tirita en rojo
en `serie/salida/pisadas/`. Unos pocos píxeles son ruido; cientos en un lugar, una pisada. Cómo se evitan:

- **El orden por pieza.** Cada pieza trae su número (`aPieza`, del `Builder`), y en la serie dos caras de piezas
  distintas que caen en el mismo plano quedan siempre en el mismo orden (`uSesgo` y `sesgo()` en
  `src/motor/material.ts`): gana siempre la misma y no tirita. La web no lo usa.
- **Al construir:** lo que va sobre una superficie, al menos un centímetro afuera; piezas apiladas o seguidas, un
  milímetro montadas, nunca con una rendija (una rendija de milímetros deja ver el fondo a destellos al mover la cámara;
  `muro`, `bloque`); una figura con agujeros, solo si los agujeros no tocan el borde (si no, un solo
  contorno: con el agujero tocando el borde la triangulación sale con triángulos que se pisan, como pasaba en los
  formeros); nada recto metido en la ondulación de la teja (5 cm), que asoma a trozos entre las canales; el alero, por encima de la coronación del
  muro (si no, el muro atraviesa la teja); los tejados de casas vecinas no se montan; nada de triángulos enormes casi pegados a otra superficie (pierden precisión de profundidad).
- **En perspectiva** (la conversación), el plano cercano sigue a la distancia de lo mirado, y los cortes del visor, al
  llegar a su lugar, se quedan quietos.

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
    render.ts         renderer, luces y sombras, y el contorno de tinta (pasada de normales y composición); SIN_TINTA,
                      lo que se dibuja sin contorno (la lluvia)
    material.ts       el sombreador común: tiempos por vértice, tipos de superficie, cortes; Kind, Mode y Cut. Las
                      manchas del pasto y la tierra pisada de la serie (PastoSerie, SueloSerie), la luz suave y en
                      bandas de las copas de los árboles (Copa), las rayas de las hazas (Campo), las lomas (Ladera),
                      el país de lejos (Lejos: el monte, las hazas y el granito, pintados), los caminos que se pintan
                      sobre el suelo y la atmósfera (uNiebla, la de cerca; uNieblaL, la de los kilómetros). Ojo: en
                      el borde de cada triángulo, las derivadas (fwidth) de este GPU saltan; en las mallas de
                      triángulos chicos (el país, las lomas, las hazas) el dibujo mide el píxel sin derivadas (vPie)
    geometria.ts      Builder (la malla con sus atributos, partida en elementos si se pide), cajas, vigas, arcos y mallas sueltas
    util.ts           vectores, interpolación y el azar con semilla
  obra/               la iglesia y su entorno, una parte por archivo; index.ts las arma en orden
    calendario.ts     las horas de la obra: muros, torre, bóvedas, etapas y vista en corte
    paleta.ts         los colores
    escena.ts         lo que comparten las partes mientras se construye (la malla, el humo, los cimientos)
    armadura.ts       la armadura de par y nudillo de un tramo de la nave y la teja canal y cobija (la usan la obra y el detalle)
    terreno, pueblo, obrador, muros, contrafuertes, tejado, bovedas, torre, andamios, cimientos, final, pasto
  gente/persona.ts    la gente de la web: malla con esqueleto, herramientas y pose()
  gente/personaje.ts  los personajes de la serie: altura real, cabeza de 1/5,5 (los niños, más grande para su alto); ellas
                      con falda acampanada, pelo partido al medio, trenza, moño, toca o pañuelo; posar() (con el caminar:
                      el pie apoyado no patina, largoPaso()). La cara es una malla por persona que gesto() rehace: ojos
                      con blanco, niña que mira y párpados, cejas curvas, boca con labios, dientes y lengua; seis narices
                      (rasgos(): lo que no se dice sale de la persona); las caras con nombre, CARAS, y mezclaGesto()
  gente/personajes.ts el aspecto de cada personaje de la biblia (color, sombrero, ropa, edad)
  gente/vecinos.ts    los vecinos del coro, uno por uno (los muestran el muestrario y «Piezas»)
  gente/poses.ts      las poses de muestra (de pie, caminando, hablando, señalando, trabajando) y una cara encima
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
  serie/              el video de la serie (entra por serie.html; no se publica)
    main.ts           arma la misma escena que la web y dibuja el cuadro que se le pide
    tinta.ts          las pasadas al doble, el contorno medido en perspectiva y la reducción a 1080×1920
    luces.ts          las luces de la serie por hora del día (alba, mañana, mediodía, ocaso, lluvia, inserto): las
                      usan los planos de los episodios y «Piezas»
    animales.ts       la oveja, la mula, la cigüeña (en vuelo, de pie, el pollo) y el vencejo, cada uno su malla
    apariencia.ts     el aspecto que Nico eligió en el visor (luz, sombra, contorno), para el visor y el video; y la
                      sombra que sigue a cada toma en los episodios (sombraPara; sombraFija, la de la maqueta); y la
                      atmósfera de las vistas lejanas (atmosfera: lo de más allá se aclara hacia el cielo, y a los
                      kilómetros, hacia un azul más oscuro que el cielo); y si la luz del plano lo pide, el cielo en
                      degradé (una cúpula: cieloZenit, cieloHorizonte, cieloSol, la franja rosa y la sombra de la
                      tierra del alba), con la atmósfera del color de su horizonte, la neblina baja (neblina,
                      neblinaAlto, neblinaLejos) y la sombra que abarca más (sombraAbarca)
    camara.ts         la cámara en perspectiva, la lente que sigue al ancho de cuadro, el acercamiento y los recorridos;
                      lo mirado cae en el centro de lo que Instagram deja libre; con el horizonte en el cuadro, el
                      fondo llega hasta 60 km (pais.ts)
    cuadro.ts         el cuadro de Instagram: sus zonas, los textos encima (Alegreya, en fuentes/) y la guía con la app;
                      el año chico, la línea abajo como subtítulo o arriba bajo el año, el llamado arriba
    rotulos.ts        lee los textos de cada episodio de su archivo (serie/episodios/eNN-textos.md, y el llamado de
                      textos-comunes.md): ahí se editan, plano por plano; el visor se recarga al guardar
    episodios.ts      cada episodio como lista de planos, en función del segundo del plano; también las fotos de la maqueta
    plano.ts          el plano (la unidad de un episodio) y el final común con el llamado a seguir la cuenta
    e0.ts             el episodio 0, «La villa»: las viñetas de la villa en 1437 y la grieta (sus textos, en
                      serie/episodios/e00-textos.md)
    vida.ts           la vida en segundos: el viento en los árboles (viento.ts), el humo, las campanas, la gente que
                      anda, los labradores que salen al campo con sus mulas y el rebaño, los pájaros, la lluvia y las
                      ovejas (solo en los episodios)
    iglesia.ts        la iglesia de la serie con su plan de obra en años: la vieja (con su andamio, los pares del tejado,
                      la portada de tres arquivoltas sobre su cimbra, el zócalo, las esquinas, la cornisa, el ábside
                      con semicolumnas y canecillos, las ventanas con su arco, la espadaña con sus vanos, las
                      sepulturas junto a la puerta y la grieta de 1437, en arco por las juntas), la traza, los
                      cimientos, la cabecera,
                      la nave y la parada, los arbotantes, el tejado, las bóvedas, la torre, las portadas y lo de adentro
                      (presbiterio, retablo mayor, rejas, sepulcro de doña Inés, sepulturas, pila y púlpito)
    adorno.ts         las piezas de detalle: tracería, rosetón, pináculos con ganchos, gárgolas, bolas, canecillos,
                      el tejado de teja curva con canal y cobija en la geometría, y el nido de cigüeñas
    pueblo/           las piezas del pueblo, las mismas en toda la villa (Nico, 24-nov: «que todo tenga un nivel de
                      detalle similar»); villa.ts, barrios.ts y oficios.ts dicen dónde va cada una:
      marco.ts        un marco local en planta (u a lo largo, v hacia adelante): cajas, piezas y vigas sin pensar en el giro
      casa.ts         la casa de antes, solo para los edificios de oficios.ts: zócalo, muros (de cal o de
                      piedra), puerta sencilla, partida, de dovelas o carretera, ventanas con alféizar, reja o
                      postigos, la tienda abierta a la calle, soportal, entramado, balcón, esquinas de sillería,
                      zarceras, tejado de teja, chimenea y humo; devuelve su Frente
      casas/          el motor de casas, para toda la villa y la plaza (Nico, 1-dic: «un motor procedural, generativo, de
                      casas»): recetas.ts, los tipos (la casa pobre, la de labor, la del oficio, la de la tienda, la
                      principal y el pajar) con cómo se reparte en cada uno lo que varía, los colores y qué tipo toca
                      en cada calle; planear.ts sortea una casa como datos (PlanCasa: pisos, muros, huecos sin
                      cuadrícula, tejado, chimenea); armar.ts la levanta (tapial, adobe, mampostería, aparejo
                      toledano, entramado, cal; saledizo sobre canes, solana; tejado con limatesa o con el hastial a
                      la calle; en la plaza, el soportal y las armas del concejo, que se piden con Pide). Se itera en
                      el muestrario: ?taller=casas
      enseres.ts      lo que hay a la puerta y en los corrales: poyo, leña, tinaja, cántaro, banco, haces, macetas,
                      carro, pozo de cigüeñal o de polea, horno, gallinas y gallinero, tejavana, almiar, huerto, parra,
                      estercolero, arado, trillo, ropa tendida, colmenas, cubas, adobes, pilón, sacos, zarceras y la
                      choza del viñadero; y las piezas sueltas que comparten (cestas, cántaros, sacos)
      calle.ts        el suelo de las calles: el medio y las rodadas (como caminos), cantos, hierba seca al pie de las
                      paredes y guardacantones; y el puente de piedra donde un camino cruza el arroyo
      caminos.ts      los caminos como líneas (camino, mancha, rodadas): no tienen geometría; al armar la villa se
                      hornean en un campo de distancias (fino en la maqueta, grueso en todo) y el sombreador del suelo
                      los pinta con el borde irregular, en chico y en grande; clases senda, gastado y mojado; las
                      rodadas, huellas anchas y desparejas. Y los suelos de tierra sobre el pasto (tierra: un polígono
                      con huecos y su color), pintados igual, con el borde de afuera torcido en grande al hornearlo
                      (torcer): el atrio y el cementerio
      fuente.ts       la fuente de caños de la plaza: pilón ochavado con brocal, grada y enlosado, el pilar con sus
                      mascarones, caños y remate, los chorros y sus ondas (fluir, cada cuadro), el rebosadero, el
                      abrevadero, la reguera al sumidero, la tierra mojada y los cántaros
      corral.ts       el corral de una casa, con lo de su oficio (labrador, hortelano, vino, casa, pobre), acomodado
                      donde quepa, sobre su suelo pardo con paja, estiércol y hierba; las tapias, juntadas por línea
                      para que dos vecinos no levanten dos en el mismo sitio (en cualquier dirección) y levantadas en
                      trozos de cada dueño, casi todas con lomo de barro; y el portón de un corral a la calle
      poligono.ts     lo de repartir una manzana torcida: adentro, distancia al borde, rayos, rectángulos que se
                      pisan y el suelo de un polígono
      aparejo.ts      el ladrillo del aparejo toledano, con volumen: la verdugada (hiladas que salen 6 cm, con la junta
                      metida) y el machón dentellado; lo usan las casas y la cerca (esta, con dos hiladas que salen 3)
      muralla.ts      la cerca, con la fábrica de la de Torrelaguna: el lienzo de mampostería (Kind.Mamposteria, en
                      hiladas toscas, con la humedad al pie) entre verdugadas de dos hiladas cada 110 cm, sin machones,
                      con los mechinales, su alambor, el adarve, las almenas con remate y saeteras y el pretil; el cubo
                      con su corona; la puerta, una torre con el paso abovedado, las hojas abiertas, el matacán con el
                      escudo y la hornacina con su imagen; el postigo y la escalera al adarve; lo verde: la hiedra en
                      manchas (más en lo que mira al norte), las matas al pie y el jaramago, la valeriana, la alcaparra
                      y la higuera en las juntas; y el pie de la cerca por fuera (pieDeLaCerca): una franja de tierra
                      de ancho desparejo, pintada como un camino, húmeda junto a la piedra, con piedras caídas
    villa.ts          la maqueta de la villa: la plaza con soportales, sus casas (elementos con nombre), el rollo, la
                      fuente, el mercado, el atrio con su cementerio, el olmo, el crucero, el campo y los corrales de
                      detrás de tres filas; las casas bajas de la aldea, que se derriban cuando en su lugar se levanta
                      una de la villa; los enseres de las puertas y los carros; y la tierra de alrededor, que solo se
                      ve en los episodios: las hazas hasta 1,5 km (un mosaico de parcelas torcidas con sus lindes, en
                      los colores de julio, con las rayas del material Campo, hileras de viña, paredes de piedra y
                      chozas de viñadero), las lomas de la sierra al norte y al oeste (material Ladera, de pasto
                      agostado) con su monte (monte.ts), manchas de monte en el llano, el arroyo Matachivos con sus
                      chopos y sus puentes, los caminos que salen de las puertas, las eras con almiares y dos
                      palomares
    pais.ts           el país de lejos, de los 920 m al horizonte, para los planos con horizonte: una malla polar de
                      alturas a la distancia de verdad (la campiña, el piedemonte, la Cabrera a 10 km, Somosierra, el
                      Guadarrama a 40, el cerro de San Pedro y los páramos del este), con la curva de la tierra; el
                      monte, las hazas y el granito los pinta el sombreador (material Lejos). Su propia malla con
                      índices, colgada de la tierra de alrededor
    monte.ts          el monte: encinas en manchas (cerradas en el medio, la dehesa en la orilla) y matas de jara,
                      retama y cantueso, según una densidad; en las lomas y en las manchas del llano
    barrios.ts        la villa entera, solo en los episodios, sobre el trazado de Torrelaguna (trazado.ts): la cerca
                      (dónde va cada lienzo, cubo, puerta, postigo y escalera; las piezas, en muralla.ts) con sus seis
                      puertas, las calles con lo suyo, y en cada manzana, por los lados que dan a la calle, casas
                      pegadas (con tiendas en las calles reales), tapias de corral con su portón y solares, con un
                      corral detrás de cada una y huertas en el medio; el arrabal de la Ontanilla con la Fuente Gorda;
                      unas 370 casas
    trazado.ts        GENERADO por scripts/plano/trazado.py: la cerca, las puertas, las calles, las manzanas, el
                      arrabal, el arroyo, los caminos y los puentes, en metros de la escena
    oficios.ts        los edificios que los episodios van a usar, cada uno en su lugar reservado del trazado: la
                      herrería con su fragua y el potro de herrar, el horno de poya, la alhóndiga, la sinagoga y el
                      mesón del camino real con sus cuadras
    lugares.ts        dónde está cada lugar de la villa y una toma para mirarlo (LUGARES.herreria.toma…); el
                      recorrido por todos es el «episodio» `villa` (episodios.ts)
    mercado.ts        la plaza, el mercado y el atrio de cerca: el atrio viejo de tierra pisada (no pasto) con hierba
                      agostada, cardos y malvas; los caminos gastados, las rodadas, cantos, paja y el abrevadero; los
                      seis puestos con lo suyo (verdura, fruta, telas, cacharros, pan, quesos), las gallinas en jaulas
                      y el grano en sacos; lo que se vende (`mercancia`) lo usan también las tiendas de las calles
    cementerio.ts     una sepultura (montículo, losa con cruz, cruz de palo o estela discoidal) y una fosa abierta; y el
                      cementerio de la iglesia vieja: el recinto con su pretil y tres entradas, las sepulturas en filas al
                      sur (de este a oeste, las viejas lejos y con hierba, algunas con cerco de cantos), la cruz sobre dos
                      gradas y el poyo contra el muro
    lluvia.ts         la lluvia: miles de hilos inclinados en una sola malla, con salpicaduras (vida.ts y el taller)
    viento.ts         el viento en los árboles: cada árbol vivo es su malla y se le mueven los vértices (se recuesta,
                      va y viene, las ramas cabecean, las hojas tiemblan), en rachas que cruzan de oeste a este; en el
                      taller, en los episodios y en la vista normal del visor (`__visor.viento(false)` lo apaga)
    modelos.ts        los modelos hechos en Blender (src/modelos/*.json): leerlos y meterlos en un Builder
    arboles.ts        los árboles a escala real, por especie (olmo, encina, chopo, almendro, olivo, pino piñonero,
                      sauce) y estación: tronco, ramas y copa en racimos (los de lejos, con menos racimos y de menos
                      caras); y los de Blender (armarModelo, a la escala que se pida; modeloDe elige uno de la especie).
                      En la villa, desde el 24-nov, todos los de cerca son de Blender (los de la maqueta, los de los
                      corrales y las encinas a menos de 40 m de la cerca); los del motor quedan para la tierra de lejos,
                      con la encina de monte (copa ancha y baja, sin tronco a la vista) y la mata (monte.ts)
    gente.ts          los personajes de la biblia en sus años y los vecinos, en la maqueta
  catalogo/           las piezas que el visor muestra solas, por grupo: tipos.ts (qué es una pieza: cómo se arma,
                      sus ajustes, su archivo), personas.ts, animales.ts, arboles.ts, casas.ts, index.ts (la lista,
                      con los objetos del taller)
  visor/              el visor de la serie (entra por visor.html): main.ts (las secciones, la dirección, el bucle y la
                      obra con su línea de tiempo), area.ts (el lugar libre entre las barras), episodios.ts (los
                      episodios leídos de la biblia)
    piezas.ts         «Piezas»: una pieza del catálogo sola, en perspectiva, con su luz y sus ajustes
    comentarios.ts    «Comentar»: el cuadro de comentario de claude.ai anclado a lo que se mira
    revisiones.ts     «Revisiones»: las páginas de serie/revisiones/, en un marco
    conversacion.ts   la conversación de muestra: la boca por letras, parpadeos, ademanes, los planos y el paisaje de lejos
    perspectiva.ts    dibujar con cámara en perspectiva en el visor, con el contorno medido como el del video
    ajustes.ts        el panel «Render»: la luz, la sombra, el contorno y el color, con estilos y lo guardado
    taller.ts         el taller: un objeto o una parte de la maqueta, solo, con su propio reloj, sus pasos y su sección
    video.ts          el modo video: un episodio en el cuadro de Instagram, en tiempo real, con sus textos y la guía
    enlace.ts         el enlace a una vista: qué se mira, en qué momento, con qué cámara y corte; y abrirlo
  objetos/            los objetos de detalle del taller: tipos.ts (Objeto y Paso), index.ts (la lista) y uno por archivo
    muro.ts           un muro de sillería de cerca: replanteo, zanja, cimiento con relejes, zócalo, hiladas de tres hojas
                      con tizones, esquina trabada, andamio en mechinales y desmonte
    ventana.ts        un muro con su ventana: alféizar en tres piezas, jambas con derrame, cimbras, arco de siete dovelas y
                      arco abocinado, esperas, tracería en siete piezas, hierros, vidrio blanco y red
    dovela.ts         labrar una dovela: la montea, la plantilla, el cajeado, el marcado y el corte, con regla, cercha y baivel
    casas.ts          el muestrario del motor de casas: una fila por tipo, siete casas sueltas de cada uno, y una calle
                      de casas pegadas como salen en la villa (?taller=casas)
    grieta.ts         por qué se raja la iglesia vieja (serie/investigacion/la-grieta.md): las sepulturas junto a la
                      puerta, el agua del alero, la humedad que sube, el tramo que asienta y la grieta en arco por las
                      juntas, y el maestro que la ve. Lo que se mueve va en `partes` y `animar` (tipos.ts), y un
                      episodio lo mete como inserto. El asiento, exagerado diez veces, con una junta en puntos de
                      referencia, el hueco oscuro donde la grieta se abre, y el tramo que baja marcado en tono cálido
                      con dos flechas. Sus sepulturas son las de la maqueta (cementerio.ts, tumbasViejas). Se mira
                      desde arriba en diagonal: el suelo de delante es un bloque de tierra hecho de celdas que se
                      deforman (se hunde con el tramo y sus vetas se doblan), y en el corte se le quita la esquina de
                      delante de la puerta, desde la mitad de la fosa de 1437
    asiento.ts        la tierra que cede, en corte (de lado): el muro y su cimiento, la fosa más honda que él, el agua
                      del alero que se mete por la tierra suelta, el barro bajo el cimiento, y el muro que baja y se
                      ladea, con lo de antes en puntos (exagerado diez veces)
    flecha.ts         la flecha de los insertos, como en un papel de la época: plana, de almagre, con la punta de
                      lengüeta y dos plumas (grieta.ts y asiento.ts)
serie.html            la página del video
visor.html            el visor de la serie
scripts/              fragmento del Artifact, copia al sitio (sitio.mjs), capturas y comparación, video.mjs (el video),
                      pisadas.mjs (las caras que se pisan en el visor), mirar.mjs (fotos del visor en una dirección),
                      modelos.mjs (los modelos de Blender, con los guiones de blender/), plano/trazado.py (el plano de
                      la villa, de OSM y de la cerca de Herrera Casado),
                      visor-web.mjs (el visor en un solo HTML) y
                      sitio-visor.mjs (el visor como pieza del sitio) y publicar-visor.mjs (sube solo esa pieza)
serie/                la serie de videos para Instagram (en diseño): biblia, investigación y la versión final; su README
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
