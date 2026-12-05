# Iglesia en obra

Pieza propia de Nico para su sitio (y quizás LinkedIn): una animación de cómo se construía una
iglesia en el siglo XV. Repositorio propio, ignorado por Life (privado: github.com/nicorivas/iglesia).
Lee el `README.md` antes de tocar nada: ahí están la estructura, cómo correrla, cómo publicarla y
cómo comprobar cambios.

- **La serie (20-nov):** Nico quiere hacer con la iglesia una serie de videos para Instagram, del proceso completo y
  con personajes, a escala real. **Es una serie, no un documental** (Nico, 4-dic: «hay personajes, historias, drama,
  comedia… la primera serie de reels educativos y novelados, una mezcla rara, también históricos»): los personajes de
  la biblia, con su nombre y su aspecto, vuelven de un episodio a otro y les pasan cosas; lo que se enseña va dentro de
  esas historias. Cuando un episodio pide gente, primero se busca quién de la biblia puede ser, y sale con su aspecto
  aunque el texto no lo nombre (nombrar a todos «sería falso y tonto»): así puede volver después, en un recuerdo. El
  tema es el paso del tiempo, lento: las vidas que suceden mientras algo constante se construye, la iglesia. Está en diseño en `serie/` (empieza por `serie/README.md`). Lo que se enseña como dato
  (en pantalla o en el post) lleva fuente; lo que solo se ve basta con que sea verosímil. **Es ficción antes que nada**
  (Nico, 23-nov: «No seas tan estricto en pedir documentación de todo. Las campanas pueden balancearse… Queremos
  transportar a la gente a un pequeño mundo pasado y sus tiempos»): no quitar ni frenar algo porque falta un documento.
  **Todo a escala real** (Nico, 23-nov): la gente, los árboles, los animales, los campos y los caminos (biblia, regla 4).
  **Lo simple y medio rígido es parte de la idea** (Nico, 23-nov): los personajes no van a Blender; siguen de piezas
  rígidas, hechos por código. **Y rápido** («necesitamos hacer muchos capítulos»): todo lo que se construya para un
  episodio tiene que poder reusarse en el siguiente (personajes por nombre y año, acciones, viñetas, insertos).
  **Blender** está instalado (23-nov, `/Applications/Blender.app`) para modelos que el código hace mal (árboles):
  `npm run modelos`, guiones en `scripts/blender/`; cómo entran al motor, en el README.
  **El pueblo es el escenario de toda la serie** (Nico, 24-nov: «recuerda utilizar modularidad… que todo tenga un nivel
  de detalle similar, y así lo usemos como escenario constante»): lo de la villa se arma con las piezas de
  `src/serie/pueblo/`, igual en la plaza que en la última calle, y lo nuevo entra ahí como pieza; los lugares de los
  episodios, en `src/serie/lugares.ts`. **El plano es el de Torrelaguna** (Nico, 1-dic): `src/serie/trazado.ts` es
  generado por `scripts/plano/trazado.py` (calles de OpenStreetMap, cerca de Herrera Casado); se cambia ahí, no a mano.
  **Las casas salen del motor de casas** (Nico, 1-dic): `src/serie/pueblo/casas/` (los tipos y sus repartos en
  `recetas.ts`; se itera en `?taller=casas`), también las de la plaza de la maqueta desde el 2-dic (con su soportal y
  las armas del concejo, que piden con `Pide`). Solo los edificios de `oficios.ts` siguen con `pueblo/casa.ts`.
  **Los caminos son líneas** (Nico, 4-dic: «un camino se pueda especificar como una línea»): `camino`, `mancha` y
  `rodadas` de `src/serie/pueblo/caminos.ts`, que el sombreador pinta con borde irregular; no se hacen con cajas ni vigas.
  Lo mismo un suelo de tierra sobre el pasto (`tierra`, ahí mismo): una caja tiene costados que el contorno repasa.
  **Lo de lejos va a la distancia de verdad** (Nico, 4-dic: la sierra de antes era «falsa»): el país, de los 920 m al
  horizonte, es `src/serie/pais.ts` (la Cabrera a 10 km, el Guadarrama a 40), y el monte va en manchas (`monte.ts`), no
  parejo. En una malla de triángulos chicos el sombreador no usa `fwidth`: en el borde de cada triángulo las derivadas
  de este GPU saltan y dibujan la malla (material.ts, `vPie`).
  **Un plano de presentación es un cuadro en planos** (Nico, 4-dic, el alba del prólogo): cielo arriba para el título,
  el aire que separa lo lejano, la villa en medio y lo de adelante más oscuro; la hora la dan el cielo, la neblina y la
  luz que pide el plano (`apariencia.ts`, atmosfera: cieloZenit, franja, neblina, sombraAbarca…), no un color de fondo.
  **Los textos de cada episodio se editan en `serie/episodios/eNN-textos.md`** (Nico, 4-dic: «quiero poder editarlos
  fácilmente»), y el llamado del final en `textos-comunes.md`: el código los lee (`src/serie/rotulos.ts`), no se
  escriben en él ni se copian en el guion. Dicen lo que pasa en el mundo, en presente, sin comentarlo y sin hablar de
  la cámara ni del dibujo; una cosa por línea, sin adelantar ni explicar lo que la imagen muestra; la gente, con su
  nombre y su oficio (el estilo, con los ejemplos de las correcciones de Nico, en la cabeza de `e00-textos.md`). Y no
  tapan lo que se muestra.
  **La fuente de la plaza es un lugar al que se vuelve** (Nico, 4-dic: «en distintas micro historias»): `pueblo/fuente.ts`
  y su toma en `LUGARES.fuente`.
  **En modo explicativo** (los insertos del taller en un episodio), la cámara mira desde arriba en diagonal, isométrica
  (unos 35° de alto, a 45° del muro), con el lente casi paralelo (Nico, 24-nov: «de frente no deja ver cómo se mueve la
  tierra realmente»; el 23-nov había pedido de frente a 24°). Un corte de lado (asiento.ts) sigue siendo de lado.
- **Estilo de Nico para esta pieza:** colores planos, nada borroso ni sucio; el detalle sale de la
  luz, la sombra y la geometría; un contorno del color de cada cosa, no negro; algo de dibujo
  animado. Le gusta ver el proceso de la obra, no solo el resultado (por eso los detalles).
- **Antes de dar por bueno un cambio que no debía alterar lo visible**, compara capturas de antes y
  después (`scripts/capturar.sh` y `scripts/comparar.py`). Para cambios visibles, mira las capturas.
- **Publicar** tiene dos destinos: el Artifact del README (`npm run build` y subir `dist/iglesia.html`;
  abierto a quien tenga el enlace) y el sitio (`npm run sitio` y el `npm run deploy` del sitio). Los
  dos los ve otra gente al tiro; el sitio, solo con el OK de Nico.
- **El visor público se pone al día al cerrar cada bloque, sin preguntar** (Nico, 23-nov-2026: «Sí, actualízala al
  cerrar cada bloque»): `npm run publicar-visor`, que sube solo `nicolasrivasabud.com/piezas/iglesia-en-obra/` y se
  detiene si el sitio trae cualquier otro cambio. Lo demás del sitio sigue necesitando su OK. En el mismo cierre, el
  Artifact privado del visor (`npm run visor-web` y publicar `dist-visor/visor-serie.html` sobre su URL del README, con
  `root: dist-visor` y los archivos que el script lista).
- **Un solo Artifact para la serie, el visor, y se itera por piezas** (Nico, 5-dic: «que sea fácil entregar feedback, y
  que sea rápido de generar los distintos elementos… si estamos trabajando en una persona, que yo la vea en un
  previsualizador a solo esa persona, en vez de tener que regenerar toda una escena»). Cuando el trabajo es sobre una
  cosa (una persona, un animal, un árbol, una casa, un objeto), se mira sola en «Piezas» (#pieza-<id>; si no está en el
  catálogo, se suma en `src/catalogo/`) y se le muestra así, no regenerando la escena. Las comparaciones y las rondas
  de revisión no van en Artifacts sueltos: van a `serie/revisiones/` y se ven en «Revisiones». Lo que Nico comenta en el
  visor llega anclado a lo que miraba (la pieza, el plano y su segundo, la vista de la obra).
- **Commits:** solo cuando Nico lo pida, con mensajes en español que digan qué cambió.
- **Los textos se contrastaron con fuentes el 18-nov-2026** (`FUENTES` en `src/textos.ts`, con lo que quedó sin respaldo).
  **Por ahora la exactitud histórica no manda** (Nico, 18-nov): se revisará cuando haya más de una iglesia. Lo nuevo no
  espera una investigación; lo ya contrastado se mantiene, y lo que se agregue sin fuente no se presenta como verificado.
