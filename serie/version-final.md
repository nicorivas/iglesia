# Iglesia en obra: la versión final, para la serie

Diseño técnico, 20 de noviembre de 2026. Es un plan: todavía no hay código. Las rutas que empiezan con `src/` o
`scripts/` son de `nico/proyectos/iglesia/`.

Lo que cuenta la serie (la villa, los personajes, los episodios, los niveles de plano y sus reglas) está en
`nico/proyectos/iglesia/serie/biblia.md`. Este documento dice cómo se construye. Los ejemplos usan a los personajes y
los episodios de la biblia.

## En pocas palabras

Hoy la iglesia es un solo bloque de geometría. Cada piedra sabe en qué segundo aparece, pero no tiene nombre ni
historia. Para una serie con personajes eso no alcanza: si Pero labra su primera piedra en un episodio, otro episodio
tiene que poder mostrarla puesta en el muro.

Lo que propongo:

1. **Cada pieza de la iglesia es una ficha.** Sillares, dovelas, nervios, claves, vigas, tejas, vidrieras, peldaños,
   rejas: cada una con un nombre fijo, su forma, su lugar, quién la labró y cuándo se labró, se subió y se asentó.
   La iglesia de lejos, los planos de cerca y la historia de los episodios salen todos de esas fichas.
2. **Las fichas salen solas de la traza.** La traza es la iglesia descrita con números: planta, alturas, tramos, tipo
   de bóveda, portadas, torre. Un programa la despieza: parte cada muro en hiladas y sillares, cada nervio en dovelas,
   cada tejado en pares y tejas. Si cambia la iglesia modelo, cambia la traza, no el programa.
3. **Un plan de obra pone fechas y nombres.** Reparte el trabajo entre canteros, carpinteros y peones, con domingos y
   fiestas, inviernos sin asentar piedra y años sin dinero. Lo que un episodio fija («Pero labra esta piedra en mayo de
   1443») el plan lo respeta.
4. **Cuatro distancias de cámara**, las de la biblia: panorámico (la iglesia entera y la villa, la gente de 10 a 30
   píxeles de alto), cuadrilla (un frente de trabajo, de 10 a 30 m de cuadro), cercano (dos a cinco personas) y detalle
   (las manos y la pieza). Cada pieza tiene una forma para cada distancia y pasa de una a otra cuando la diferencia
   mide menos de medio píxel. Así el cambio no se ve, ni siquiera en el acercamiento continuo con que abre cada
   episodio, desde la iglesia entera hasta las manos.
5. **La piedra que se ve labrar se talla de verdad.** Cada golpe le saca un trozo, deja la marca de la herramienta y
   suelta esquirlas que caen y quedan en el suelo. La cara recién labrada es más clara que la piel de cantera: se ve
   avanzar el trabajo.
6. **La gente pasa a tamaño real**, entre 1,60 y 1,70 m como pide la biblia (las mujeres, algo menos), con dedos, una cara de dibujo (ojos, cejas y boca que cambian) y
   una animación por capas: caminar, cargar, hablar y gesticular, con las manos tomadas de verdad a la herramienta. De
   lejos cada personaje se reconoce por su color, su sombrero, su herramienta y su andar.
7. **El video se saca cuadro a cuadro en el Mac**, con Chrome sin pantalla y ffmpeg: 1080×1920, 30 cuadros por
   segundo, cada cuadro dibujado al doble de tamaño y reducido para que los bordes salgan limpios. La misma orden da
   siempre el mismo video. Un minuto de video tarda entre 5 y 30 minutos.
8. **El estilo no cambia:** colores planos, contorno del color de cada cosa, el detalle en la luz, la sombra y la
   geometría. El contorno de hoy hay que corregirlo en cuatro puntos para que sirva de muy cerca y con perspectiva.

**El primer paso** es un video de unos 25 segundos, el corazón del episodio 17 de la biblia: la iglesia de hoy en
vertical y a escala real, un solo movimiento de cámara hasta el taller y Pero labrando su primer sillar, con sonido.
Prueba lo más difícil: que el estilo aguante a pocos centímetros, que la gente nueva se vea bien, que el acercamiento
no salte y que el Mac saque el video sin ahogarse. Son unas 3 semanas. Un episodio entero hecho con todo el
sistema nuevo queda a unos 3 meses; la iglesia completa, con todo su catálogo, a 5 a 7 meses. Son estimaciones gruesas.

Al final están las decisiones que le tocan a Nico, cada una con mi recomendación.

---

## 1. Las decisiones, en una tabla

| Tema | Decisión |
|---|---|
| Modelo | Un catálogo de piezas con id estable. Todo lo que se ve sale de ahí. |
| Generación | Traza → despiece por familias de forma → plan de obra. Las tres son funciones puras en TypeScript que corren en Node, sin WebGL. |
| Tiempo | Dos relojes: el de la obra (calendario juliano, día y hora) y el de la gente (segundos de acción). Cada plano dice cómo se corresponden. |
| Dibujo de la obra | Un `BatchedMesh` de three por zona, con una instancia por pieza. El estado de cada pieza (dónde está, si se ve, en qué nivel) lo calcula TypeScript en la CPU. |
| Niveles de detalle | Cuatro por tipo de pieza (L0 a L3), elegidos por error en píxeles. Se pasa de uno a otro deformando la geometría (geomorfosis) y, donde cambia la topología, con un fundido por tramado. |
| Labra | Geometría sólida con resta de volúmenes (CSG) usando `manifold-3d`, golpe a golpe. Esquirlas con trayectoria calculada, sin motor de física. |
| Gente | Altura real; unos 50 huesos; manos con dedos; cara con formas que se combinan; animación por capas con cinemática inversa (IK) escrita a mano. |
| Cámara | Una sola cámara en perspectiva. Su lente depende del ancho de cuadro: casi ortográfica en el panorámico, normal en el detalle. Toda cámara es una función pura del tiempo. |
| Guion | Un episodio son fases, planos y acciones, en TypeScript, sobre el mismo `guion()` de hoy. |
| Video | Chrome sin pantalla con `playwright-core` y ffmpeg. Dibujo al doble con MSAA, un archivo sin pérdida por plano y H.264 para Instagram. Sonido aparte, armado desde los eventos del guion. |
| Estilo | El contorno nuevo mide en perspectiva, ve los bordes entre piezas y tiene una regla de línea por tipo. Sombras ajustadas a cada plano. |
| three | Subir de 0.160.0 a 0.186.1 al empezar, con las capturas comparadas. |

---

## 2. El punto de partida

Lo que hay hoy y dónde no alcanza para la serie:

- **La obra es una malla con los tiempos adentro** (`src/obra/escena.ts`, `S`). Cada vértice lleva 23 números
  (posición, normal, color, tipo, dos tiempos, pivote, corte, modo, posición local y tamaño), sin índices: 276 bytes
  por triángulo en la GPU y más del doble mientras se arma en arreglos de JavaScript. Sirve para 100 segundos de web.
  No sirve para 60 a 100 mil piezas con nombre y cuatro niveles de detalle.
- **Las horas son segundos de animación** (`src/obra/calendario.ts`, `tWall`), no fechas. Las piezas no tienen id.
  Su color depende del orden en que se arma todo (`src/motor/util.ts`, `rnd`): si una parte cambia, cambian los
  colores de otras.
- **Los detalles arman copias** con su propio reloj y esconden las piezas de la obra con códigos de corte
  (`Cut.Reemplazada`, `Cut.tejado(h)` en `src/motor/material.ts`). La idea sirve y se generaliza: un plano «toma» una
  pieza mientras la muestra. Pero se hará por id, no por código.
- **La gente** (`src/gente/persona.ts`) tiene 16 huesos, cada vértice pegado a uno solo, las manos son icosaedros y
  no tiene cara. Mide 1,54 m sin escalar, con una cabeza de 44 cm de diámetro, y se dibuja a 1,25: 1,93 m, unos 2 m
  con sombrero. Ese 1,25 está escrito a mano en nueve lugares (`src/cerca/sillar.ts`, `src/cerca/boveda.ts`,
  `src/cerca/tejado.ts`, `src/vida/trabajadores.ts`, `src/vida/grua.ts`).
- **La cámara** es ortográfica, con `OrbitControls`, y se acerca a su meta con un suavizado que depende del cuadro
  anterior (`camDrive` en `src/camara.ts`). Para un video eso no sirve: hay que poder pedir el cuadro 812 y obtener
  siempre lo mismo.
- **El contorno** (`src/motor/render.ts`) supone cámara ortográfica (`pxw`, el tamaño del píxel, es uno solo para
  toda la imagen), tiene una tolerancia fija de 6 cm en profundidad (`+ 0.06` en la prueba de silueta) y un solo
  umbral de pliegue, unos 53°. Además, el supermuestreo de hoy se aplica al contorno, no al color (`rtC` va a la
  densidad de la pantalla).
- **La sombra** es un solo mapa de 4096 para 128 m: 3 cm por texel. Bien de lejos; de cerca, una mancha.

Lo que sirve y se aprovecha: el guion por fases (`src/cerca/guion.ts`); las acciones sin estado, en función del tiempo
(`src/gente/acciones.ts`); la matemática de los generadores (`wall`, `vaultGen`, `armaduraTramo`, `tejasFaldon`,
`cimbra`, `scaffold`); los dibujos del sombreador (`pat()`); el color de la tinta (`INK`); el azar con semilla
(`rngOf`). El detalle de qué se queda y qué se reescribe está en la sección 10.

---

## 3. El modelo de datos: cada pieza con su identidad

### 3.1 La pieza

```ts
// src/catalogo/tipos.ts
export type IdPieza = string;                      // 'nave/muro-sur/h31/s07': legible, estable, jerárquico
export type Fecha = number;                         // días desde el 1-ene-1400 (juliano), con la hora en la fracción

export interface Pieza {
  id: IdPieza;
  tipo: TipoPieza;                                  // 'sillar' | 'dovela' | 'clave' | 'plemento' | 'par' | 'teja' | 'panel-vidriera' | 'peldaño' | 'barrote' | …
  elemento: IdElemento;                             // 'nave/muro-sur': la parte de la iglesia a la que pertenece
  forma: Forma;                                     // los números que necesita el generador de su tipo (largo, alto, tizón, perfil, curva…)
  lugar: Matriz;                                    // dónde queda puesta, en el mundo
  material: 'caliza' | 'arenisca' | 'pino' | 'roble' | 'teja' | 'vidrio' | 'plomo' | 'hierro' | 'cal';
  lote?: string;                                    // de qué cantera o partida viene (su color base sale de aquí)
  orden: number;                                    // orden de colocación dentro de su elemento
  apoyaEn: IdPieza[];                               // lo que tiene que estar puesto antes (la hilada de abajo, la cimbra)
  provisional?: boolean;                            // andamios, cimbras, máquinas: se ponen y se retiran
  origen?: IdPieza;                                 // si es una piedra reusada: la pieza de la iglesia vieja que fue antes
  vida: Vida;                                       // sus fechas (las llena el plan de obra)
  gente: { cantero?: IdPersona; asentador?: IdPersona; carpintero?: IdPersona };
  marca?: MarcaCantero;                             // el signo del cantero, con su forma: se ve de cerca
  labra?: Labra;                                    // solo las piezas que un episodio muestra labrándose (3.5 y 4.3)
  fuente?: string[];                                // de dónde sale lo que se afirma de este tipo (claves de FUENTES)
}

export interface Vida {
  cantera?: Fecha;                                  // sale de la cantera
  llega?: Fecha;                                    // llega a la obra en carreta
  labra?: [Fecha, Fecha];                           // empieza y termina su labra, en el taller
  acopio?: string;                                  // dónde espera labrada (pila junto al taller, al pie del cabrestante)
  sube?: [Fecha, Fecha];                            // la suben (tenaza y cabrestante, o a hombro)
  asienta?: Fecha;                                  // queda en su lugar
  retira?: Fecha;                                   // solo las provisionales
  pinta?: Fecha;                                    // policromía, enlucido
}
```

El estado de una pieza en un instante no se guarda: se calcula. `estado(p, t)` devuelve en qué fase está (en cantera,
desbastada en el taller, labrándose, en acopio, subiendo, puesta, retirada), dónde está y cuánto avanzó su labra. Es una
función pura: la misma pieza y la misma fecha dan siempre lo mismo, en la web, en el video o en una prueba en la
terminal.

### 3.2 El id y el azar

- El id sale de la estructura, no del orden en que se genera: `nave/muro-sur/h31/s07` es el séptimo sillar de la
  hilada 31 del muro sur de la nave. Otros ejemplos: `nave/boveda-2/nervio-ne/d04`, `nave/boveda-2/clave`,
  `nave/tejado-3/par-s-12`, `nave/tejado-3/teja-s-h07-c22-cobija`, `torre/caracol/p041`,
  `portada-sur/arquivolta-2/d09`, `capilla-2/reja/b17`.
- El azar de cada pieza sale de su id: `rngOf(hash(id))` da su variación de color, las irregularidades de su bloque en
  bruto y su lista de golpes. Cambiar otra parte de la iglesia no cambia esta pieza. Se termina la fragilidad de hoy,
  donde el orden de construcción fija cómo se ve todo.
- Si cambia la traza, cambian los ids de lo que se tocó. El revisor de episodios (7.5) avisa qué episodios apuntan a
  piezas que ya no existen.

### 3.3 De la traza a las piezas

```
traza            la iglesia con números (planta, alturas, tramos, tipo de bóveda, portadas, torre)
  → elementos    muros, pilares, arcos, bóvedas, armaduras, ventanas, portadas, torre, suelo, mobiliario, provisionales
  → despiece     piezas con su forma, su lugar, su orden y sus apoyos
  → plan de obra fechas, personas y lugares de espera
  = catálogo     60 a 100 mil fichas, en memoria, armadas en alrededor de un segundo
```

La traza es un objeto de TypeScript. La de hoy cabría así:

```ts
// src/traza/actual.ts — la iglesia que hay hoy, como traza
export default traza({
  naves: { central: { ancho: 9, alto: 18 }, laterales: { ancho: 5, alto: 9 } },
  tramos: { n: 5, largo: 6 },
  cabecera: { tipo: 'poligonal', lados: 5, de: 8, radio: 4.5 },
  bovedas: { nave: 'cruceria', laterales: 'cruceria', cabecera: 'radial' },   // o 'terceletes', 'estrellada', una red a mano
  torre: { lado: 5.9, alto: 33, cuerpos: [9, 17.6, 26.2], aguja: 'piedra', caracol: 'esquina-ne' },
  portadas: [{ muro: 'lateral-sur', tramo: 1, arquivoltas: 3, timpano: true }],
  ventanas: { altas: { ancho: 2.4, traceria: 'dos-luces-oculo' }, bajas: { ancho: 2.2 } },
  muros: { hilada: [0.30, 0.45], sillar: [0.5, 0.9], tizon: [0.3, 0.6], relleno: 'cal-y-canto' },
  armadura: { tipo: 'par-y-nudillo', pendiente: 45, paso: 1 / 3 },
});
```

Una nave única con capillas entre contrafuertes, bóvedas estrelladas u otra torre son otros valores de la misma traza
y, en la bóveda, otra red de nervios. El programa no cambia. La iglesia románica que sigue en uso dentro de la obra
(biblia, «La iglesia vieja») es una segunda traza en el mismo catálogo: sus piezas ya están puestas en 1440, se retiran
al derribarla y las que se reusan pasan a la nueva con su `origen`.

**El despiece, elemento por elemento:**

- **Muros.** Parte de `wall()` en `src/obra/muros.ts` (hiladas, cortes a tresbolillo, vanos restados con `cutIv`) y
  agrega lo que faltaba: hiladas de alto variable, dos hojas de sillería con relleno de cal y canto entre ellas,
  esquinas y jambas trabadas a soga y tizón, mechinales donde entran las almojayas del andamio, y dovelas en los arcos
  de cada vano.
- **Pilares y arcos.** Hiladas o tambores con su perfil (baquetones, columnillas). Arcos formeros y fajones en dovelas
  radiales con su clave.
- **Bóvedas.** Una red de nervios en planta: nodos (arranques y claves) y aristas (diagonales, terceletes, ligaduras,
  combados). Cada nervio es una curva en el espacio: un arco en su plano vertical o, si es combado, curvo también en
  planta. El enjarje son hiladas horizontales comunes a todos los nervios de un arranque, hasta donde se separan (hoy
  `ribLine` ya hace tres). Cada nervio se corta en dovelas de 40 a 60 cm con juntas perpendiculares a la curva. En cada
  nodo va una clave con los arranques de sus nervios. Así salen la crucería simple, la de terceletes y las estrelladas.
- **Plementería.** Cada celda entre nervios es una superficie tendida entre sus bordes (un parche de Coons sobre el
  trasdós de los nervios), partida en hiladas y cada hilada en plementos. El relleno de los senos sale de
  `haunchFill`.
- **Armadura y teja.** `armaduraTramo` y `tejasFaldon` (`src/obra/armadura.ts`) ya son generadores con los tiempos
  inyectados: pasan a producir fichas en vez de escribir en la malla.
- **Ventanas.** Jambas, alféizar, parteluz y tracería: curvas planas extruidas con el perfil de su moldura. Las
  vidrieras se parten en paneles; cada panel, en vidrios y plomos.
- **Torre.** Muros, cuerpos e impostas como cualquier muro. La escalera de caracol: un peldaño por pieza, con su tramo
  de husillo, girado en cada uno.
- **Suelo, puertas, rejas, mobiliario.** Losas y sepulturas; tablas, clavos y herrajes; barrotes, pletinas y
  crestería; retablo, altar, sillería, púlpito y pila.
- **Provisionales.** Andamio por paño y por altura (de `scaffold`), cimbras por arco (de `cimbra`),
  cabrestantes y poleas, plantillas de madera, el taller y su utillaje.

Cada etapa corre en Node, sin navegador. `npm run catalogo -- resumen` imprime cuántas piezas hay de cada tipo y en
cada elemento, y revisa que ninguna pieza se meta dentro de otra y que todas tengan dónde apoyarse.

### 3.4 El plan de obra

- **Calendario.** Juliano, como en la Castilla del XV (el gregoriano llega en 1582). Sin `Date` de JavaScript, que
  usa el gregoriano hacia atrás y daría mal los domingos y las fiestas. La jornada va de sol a sol: el amanecer y el
  ocaso salen de la fecha y la latitud (unos 41° N, la de Torrelaguna, modelo de la villa en la biblia).
- **Campañas.** Se asienta piedra de marzo a noviembre (la helada arruina la argamasa: episodio 14). En invierno los
  peones se van y los canteros siguen labrando en el taller (`investigacion/la-obra-y-su-gente.md`, §9). Hay años sin obra
  por falta de dinero (la parada de 1462 a 1473): los fija la biblia. Lo que la biblia marca ⟨por verificar⟩ queda marcado igual en el
  plan.
- **Recursos.** Canteros (cuántos metros de cara labran al día, según el acabado), asentadores, peones, carpinteros
  y cabrestantes (una pieza cada tantos minutos).
- **Orden.** Las dependencias (`apoyaEn`), una prioridad por frente de obra (de la cabecera a los pies, hilada a
  hilada, como hoy) y las fechas que fijan los episodios.
- **Lo que produce.** Las fechas de cada pieza, quién la hizo y dónde esperó. Y, para cada persona, qué hizo cada día:
  un diario de obra que sirve para la continuidad y para poner a la gente en el panorámico.
- **Cómo.** Una planificación por lista de prioridades, determinista, escrita a mano: unas 300 líneas. No hace falta
  un optimizador (OR-Tools u otro): las reglas son pocas y propias, y un optimizador puede dar otra respuesta al cambiar
  de versión.

### 3.5 De dónde sale la obra, el detalle y la historia

```ts
const p = obra.pieza('cabecera/lado-2/h12/s04');
p.vida.labra                    // [12-may-1443 08:30, 15-may-1443 17:00]
p.gente.cantero                 // 'pero'
obra.estado(p, fecha('1455-09-21 10:00'))           // { fase: 'puesta', lugar, … }
obra.piezas({ cantero: 'pero', fase: 'puesta', en: fecha('1461-03-01') })  // todo lo de Pero que ya está en los muros
obra.frente(fecha('1447-06-03'))                    // dónde se trabaja ese día: ahí van las cuadrillas del panorámico
```

- **La obra** que se dibuja en cada cuadro son las piezas cuyo estado en ese instante es «puesta» o «en camino», cada
  una en su nivel de detalle.
- **Un detalle** es un plano que «toma» unas piezas por id: mientras dura, su lugar y su forma los manda la acción
  (el cabrestante que la sube, las manos que la labran). Ya no hacen falta copias ni códigos de corte: es la misma instancia,
  movida.
- **La historia** es que «la primera piedra que labra Pero, en el episodio 17» es `cabecera/lado-2/h12/s04`. El
  episodio 17 fija su labra en el plan; el plan le da su fecha de asiento; el episodio 25, la primera misa en la
  cabecera, pregunta dónde está y apunta un rótulo a esa piedra, puesta en la hilada 12. Desde 1446 sus piedras llevan
  su marca: `obra.piezas({ cantero: 'pero' })` dice dónde están todas, para quien quiera buscarlas (biblia).

**Solo las piezas protagonistas se labran golpe a golpe.** Su lista de golpes sale de su id y de su acabado. El
episodio dice qué tramos de golpes se ven en tiempo real; entre uno y otro, la labra avanza a saltos. Las demás piezas
aparecen labradas.

### 3.6 Una iglesia tardogótica castellana: ¿alcanza el catálogo?

Lo que puede tener una iglesia castellana de la segunda mitad del XV, ordenado por la familia de forma que la arma.
Las familias son siete; lo que cambia de una iglesia a otra son parámetros y la red de nervios.

| Familia de forma | Qué es | Piezas que arma |
|---|---|---|
| F1 Prisma con biseles | caja con aristas y caras propias | sillar, losa, peldaño recto, sillarejo, tabla, viga, par, tirante, nudillo, tablón, barrote, cuña |
| F2 Perfil a lo largo de una curva | una sección barrida por un camino recto o curvo y cortada en tramos | dovela de nervio y de arco, imposta, cornisa (también la de bolas), baquetón, jamba moldurada, arquivolta, tracería, plomo de vidriera, pletina de reja |
| F3 Sólido de torno | perfil girado | tambor de pilar, columnilla, bola, pináculo, campana, pila bautismal |
| F4 Celda de superficie | superficie entre bordes curvos, partida en hiladas | plementos, tablazón curva, aguja de piedra |
| F5 Lámina recortada | figura plana con grosor | vidrio, tabla de retablo, hoja de puerta, escudo plano |
| F6 Figura | malla compuesta a mano | gárgola, clave con escudo en relieve, imagen de la portada, yacente, capitel de hojas |
| F7 Conjunto | piezas que van juntas | clave con los arranques de sus nervios, enjarje, peldaño con su husillo, ventana entera |

| Parte | Lo que lleva | Familias |
|---|---|---|
| Cimientos | zanja, mampostería, zarpa | F1 |
| Muros | zócalo, dos hojas de sillería, relleno, mechinales, impostas, cornisa (de bolas, tan castellana), crestería | F1, F2 |
| Contrafuertes | retranqueos y taludes, pináculos, gárgolas; arbotantes donde los haya | F1, F2, F3, F6 |
| Capillas entre contrafuertes | su bóveda, su reja, su arcosolio o sepulcro | todas |
| Pilares | basas, fustes con baquetones o cilíndricos, capiteles o nervios que mueren en el fuste | F1, F2, F3 |
| Arcos | formeros, fajones, perpiaños, triunfal | F2 |
| Bóvedas | crucería simple, sexpartita, terceletes, estrellada con ligaduras y combados; enjarjes, claves principales y secundarias, plementería, relleno de senos | F2, F4, F6, F7 |
| Ventanas | jambas, alféizar, parteluz, tracería flamígera, óculo o rosetón | F1, F2, F7 |
| Vidrieras | paneles, vidrios, plomos, barras de hierro | F2, F5 |
| Portada | jambas abocinadas, columnillas, arquivoltas, tímpano, parteluz, doseletes, peanas, imágenes, arco conopial, alfiz, escudos | F1, F2, F3, F5, F6 |
| Torre | cuerpos, campanario, troneras, campanas y yugos, aguja, escalera de caracol | F1, F2, F3, F4, F7 |
| Coro alto | bóveda rebajada, antepecho con tracería | F2, F4 |
| Cubiertas | armadura de par y nudillo o de limas, tablazón, teja canal y cobija | F1, F2 |
| Suelo y uso | losas, sepulturas, gradas, puertas y herrajes, rejas, retablo, altar, sillería, púlpito, pila | F1, F2, F3, F5, F6 |
| Obra provisional | andamios, cimbras, cabrestante con polea, tenaza, plantillas, taller, horno de cal, fragua, el foso de la campana | F1, F2, F3 |
| La iglesia vieja | muros, ábside, espadaña; se derriba en 1496 y sus piedras se reusan ⟨por verificar⟩ | F1, F2, F3 |

Las figuras (F6) son pocas y protagonistas. No hace falta un modelador externo: las imágenes de piedra pueden ser
personas del mismo sistema de la gente, posadas y pintadas del color de la piedra o policromadas; las gárgolas y los
escudos se componen con primitivas. Si alguna pide más, se carga como glTF con el `GLTFLoader` de three.

---

## 4. El detalle por nivel de zoom

### 4.1 Los cuatro niveles de cámara

Son los cuatro niveles de la biblia (P, Q, C y D), con sus anchos. El cuadro sale a 1080 píxeles de ancho. «Ancho» es
lo que mide el cuadro, en metros, a la distancia de lo que se mira.

| Nivel | Ancho de cuadro | Píxeles por metro | Una persona de 1,65 m | Una cara (25 cm) | Lente (campo vertical) | Distancia de la cámara |
|---|---|---|---|---|---|---|
| P, panorámico | 60 a 200 m | 5 a 18 | 9 a 30 px | 1 a 4 px | 2 a 2,5°, casi ortográfica | 2,4 a 10 km |
| Q, cuadrilla | 10 a 30 m | 36 a 108 | 60 a 180 px | 9 a 27 px | 8 a 25°, teleobjetivo | 40 a 380 m |
| C, cercano | 2 a 5 m | 216 a 540 | 360 a 890 px | 54 a 135 px | 36 a 40° | 5 a 14 m |
| D, detalle | 0,3 a 1 m | 1.080 a 3.600 | — | — | unos 40° | 0,7 a 2,4 m |

En el detalle, una mano mide de 200 a 680 px, una huella de escoda de 3 mm mide de 3 a 11 px y una esquirla de 1 cm,
de 11 a 36 px.

El plano de **cuadrilla** hace falta, y la biblia ya lo usa. Es donde se ve trabajar a un grupo: el cabrestante con la
piedra colgada, un andamio con tres canteros, el tramo de bóveda con los carpinteros abajo, el taller con sus bancos.
Ahí cada persona tiene ojos de punto, pero lo que se lee es la postura, como dice la biblia.

Los niveles de cámara son cuatro. Los niveles de cada pieza se eligen solos, por el tamaño en pantalla (4.4): en un
plano de cuadrilla en perspectiva, lo de adelante puede ir en L2 y la torre del fondo en L0.

### 4.2 La geometría de cada tipo en cada nivel

Los triángulos son por pieza, con índices. «Pintado» quiere decir dibujado por el sombreador, como las juntas de hoy.

| Tipo | L0 lejos | L1 cuadrilla | L2 cercano | L3 detalle |
|---|---|---|---|---|
| Sillar | caja, 12 tri; juntas pintadas, que se apagan de lejos | caja; juntas pintadas a su ancho real | biseles de 1 cm, tendel de argamasa hundido 1 cm, marca de cantero hundida, cara en 3 a 6 facetas grandes: unos 80 tri | la malla de la labra (4.3): de 30 mil a 300 mil tri |
| Dovela de nervio | perfil de 6 lados recto (el `RIBG` de hoy): 24 | perfil de 10 lados, curva en 2 tramos: 80 | perfil real con baquetón y filetes, curva en 4 tramos: 400 | más juntas y marcas de labra: unos 5 mil |
| Clave | cilindro de 8 lados con los arranques: 60 | más el escudo pintado | escudo en relieve: unos 1.000 | tallada: unos 10 mil |
| Plemento | parte de la superficie de la celda: 2 tri, juntas pintadas | igual | pieza con grosor y junta hundida: 12 | cara tosca: unos 200 |
| Madera (par, tirante, tabla) | caja: 12 | caja con los ensambles a la vista | biseles, cajas y espigas, cabezas de clavo: 60 a 150 | facetas de azuela a lo largo: unos 1.000 |
| Teja | dibujo del sombreador sobre el faldón, como hoy | media caña de 4 segmentos: 20 | 8 segmentos con grosor y su cama de barro: 60 | borde irregular: 200 |
| Panel de vidriera | dibujo de rombos del sombreador, como hoy | panel plano pintado | vidrios separados por plomos en relieve: 300 | con barras de hierro y masilla: 1.000 |
| Peldaño, losa | caja | caja | biseles, desgaste del uso donde toque | labra |
| Barrote de reja | no se dibuja (mediría menos de un píxel); la reja es un paño pintado | barras con un ancho mínimo en pantalla | cuadradillo con collarines y pletinas | torsos y remaches |
| Persona | 200 tri, partes rígidas, sin cara | 1.500: manos de manopla, ojos de punto | 6.000 a 8.000: dedos (pulgar, índice y tres juntos), cara con cejas y boca | manos de 15 falanges: 3.000 cada una |
| Herramienta | escondida o una caja | 50 | 200 | 1.000 a 2.000: virola, cuña del mango, filo |
| Andamio | cajas | cajas y ataduras de soga | rollizos de 6 a 8 lados con nudos | — |

### 4.3 La piedra que se labra

Es lo más nuevo y lo más arriesgado. El modelo:

Lo que se enseña de la labra está contrastado en `investigacion/la-labra.md` (*labra*), del 20-nov.

- **El bloque llega desbastado.** En Toledo la piedra se desbastaba en la cantera, «aprovechando la humedad natural»,
  y se acababa en el taller ✓ (*labra* §5). El bloque es la forma final más unas creces por cara ⟨por verificar cuánto;
  aquí, de 3 a 8 cm⟩, con caras planas irregulares. Su forma sale del id de la pieza.
- **Las herramientas son las de las cuentas castellanas del XV:** picos, camartillos, escodas, cinceles, «puntas»,
  almádenas, cuños, palancas, reglas y moldes ✓ (*labra* §1). El trinchante, la maceta, la gradina y la bujarda no
  aparecen. La bujarda llega a la Península en el XVIII, así que no entra. La escoda (y el trinchante, que es una escoda
  con dientes) se toma por el mango y golpea la piedra directo. El mazo golpea el cincel y la punta. Son dos gestos.
- **La labra son pasadas.**
  - Lo grueso, con el pico y el camartillo, y las lajas grandes de los bordes con la almádena.
  - Una franja de borde a cincel y mazo, con los golpes de cincel perpendiculares a la arista, que fija el plano de la cara.
  - El centro de la cara con la escoda, en hileras de golpes paralelos.
  - Los cantos.
  - Las comprobaciones con regla y escuadra. Para un sillar llano no hace falta plantilla ni baivel; los moldes son para las piezas con perfil. Son poses, no geometría.

  Las herramientas están documentadas. **El orden de las pasadas no:** lo describen canteros y arqueólogos de la
  piedra, pero no un texto castellano del XV, así que se muestra sin enseñarlo como documentado ⟨por verificar⟩. La
  dirección de los golpes de escoda también queda ⟨por verificar⟩: de la Torre la da perpendicular a los lechos en lo
  gótico, y el contrato de Torrelaguna de 1588 pide «a picón y boca de escoda cruzada».
- **Cada golpe** tiene herramienta, punto y dirección sobre la cara, profundidad e instante de impacto. Ese instante
  es el que manda en la coreografía: el mazo da en el cincel, o la escoda en la piedra, justo en el cuadro en que la
  piedra pierde su trozo.
- **La geometría** es la piedra menos el volumen de la herramienta en ese golpe: una cuña para el cincel, una punta
  para el pico, una boca ancha y recta para la escoda (con dientes, si se decide mostrar un trinchante ⟨por
  verificar⟩) y un plano irregular para las lajas del desbaste. La resta la hace `manifold-3d` (3.5.4, la biblioteca de geometría sólida que usan OpenSCAD y Blender).
  Hacer a mano restas de sólidos que no fallen en los casos raros es un proyecto en sí mismo: esta biblioteca existe
  justo para eso. Da aristas exactas, sin la escalera que dejaría un campo de alturas sobre una grilla.
- **El color sale de la geometría.** `manifold-3d` recuerda de qué sólido viene cada cara. Las caras que deja la
  herramienta se pintan con el color de la piedra fresca, más claro que la piel de cantera. Se ve avanzar la labra sin
  textura ni ruido.
- **Las esquirlas.** Cada golpe suelta de 2 a 6 trozos: poliedros convexos chicos (`ConvexGeometry` de three) del
  tamaño que pide la herramienta, grandes con el pico y chicos con el cincel. Salen del punto del golpe, vuelan en
  parábola, rebotan una o dos veces en el banco o el suelo y se quedan. Todo con fórmulas cerradas y la semilla del
  golpe: no hace falta motor de física, y cualquier cuadro se puede calcular sin los anteriores.
- **El costo.** Una resta sobre una piedra de decenas de miles de triángulos toma milisegundos. Hacia adelante, cuadro
  a cuadro, se aplica cada golpe una vez. Para saltar a un instante, se parte de la foto más cercana (una cada 50
  golpes). En un tramo acelerado entran decenas de golpes por cuadro y el cuadro tarda más; en un video no importa.
- **El estilo.** Las marcas son regulares, hileras de golpes con su ritmo, no ruido. Las facetas son pocas y nítidas.
  En la piedra labrada solo se dibujan los pliegues muy marcados (9.2): el resto lo hacen la luz rasante y la sombra.

### 4.4 Cambiar de nivel sin que se note

1. **Error en píxeles.** Cada nivel de cada tipo declara cuánto se aparta, en metros, del nivel más fino que le
   sigue: 1 cm el sillar L1 frente al L2 (bisel y tendel), 3 mm el L2 frente al L3 (marcas). Cada pieza se dibuja en
   el nivel más tosco cuyo error mida menos de medio píxel en pantalla. Con la cámara casi ortográfica todo el cuadro
   está en el mismo nivel; en perspectiva depende de la distancia.
2. **Geomorfosis.** Donde la topología lo permite (biseles, tendeles hundidos, facetas de la cara, perfiles de nervio,
   segmentos de la teja), cada vértice del nivel fino lleva también su posición en el nivel tosco. El sombreador
   mezcla las dos según el tamaño en pantalla, y en el umbral las dos formas son la misma: el cambio de malla es exacto.
   El factor se calcula en el vértice con la misma fórmula que usa la CPU para elegir el nivel, así que no hace falta
   un dato por pieza.
3. **Fundido por tramado.** Donde cambia la topología (la piedra labrada, los dedos, los vidrios) se dibujan las dos
   versiones durante unos 0,3 s, cada una en la mitad complementaria de un tramado ordenado de 4×4. El supermuestreo
   promedia el tramado en el cuadro final, así que se ve un fundido limpio y no una trama. Pasa en pocas piezas a la
   vez.
4. **Lo pintado se apaga cuando llega lo geométrico.** La junta pintada de hoy ya se apaga cuando se vuelve más fina
   que unos pocos píxeles (`near()` en `src/motor/material.ts`). En L1 y L2 se pinta del ancho real y se aclara a medida
   que el tendel hundido crece.

Todo depende solo de la cámara de ese cuadro, que es una función del tiempo. El mismo cuadro da el mismo nivel.

### 4.5 Cuántas piezas y cuántos triángulos

Para la iglesia de hoy, con un despiece a tamaño real (hiladas de 30 a 45 cm). Una nave única con capillas da cifras
del mismo orden; una bóveda estrellada duplica las dovelas.

| Tipo | Piezas |
|---|---|
| Sillares de muros, torre y contrafuertes | 20 a 30 mil |
| Pilares, basas y arranques | 0,8 a 1,5 mil |
| Dovelas de arcos y nervios | 3 a 6 mil |
| Claves | 60 a 200 |
| Plementos | 12 a 20 mil |
| Tracería, jambas y molduras | 1 a 2 mil |
| Paneles de vidriera | 500 a 900 (con 30 a 60 mil vidrios adentro, solo en L2 y L3) |
| Portada | 250 a 500 |
| Armadura y tablazón | 1,5 a 2,5 mil |
| Tejas | 12 a 16 mil |
| Losas y peldaños | 2,5 a 3,5 mil |
| Rejas, puertas y mobiliario | 1 a 3 mil |
| Provisionales, a lo largo de la obra | 5 a 8 mil |
| **Total** | **60 a 100 mil** |

Triángulos en un cuadro, con todo lo visible en su nivel:

| Plano | Lo que pesa | Triángulos |
|---|---|---|
| Panorámico | la iglesia entera en L0 (sillares 300 mil, dovelas 110 mil, plementos 100 mil, tracería 60 mil), la iglesia vieja, 150 personas en L0 (40 mil), la villa, árboles y pasto (300 a 600 mil) | 1,0 a 1,4 millones |
| Cuadrilla | una parte en L1 o L2, el resto en L0 o fuera de cuadro; 30 personas en L1 | 0,8 a 1,5 millones |
| Cercano | unas 300 piezas en L2, 5 personas en L2, el fondo en L0 y L1 | 0,6 a 1,2 millones |
| Detalle | la piedra en L3 (hasta 300 mil), dos manos en L3, herramientas, esquirlas, el fondo | 0,5 a 1,5 millones |

Con cuatro pasadas por cuadro (dos de sombra, la de normales y la de color) son unos 6 millones de triángulos por
cuadro: poco para el M2. Toda la iglesia en L2 a la vez serían unos 5,5 millones de triángulos; con el formato compacto
de vértice (4.6), unos 120 MB. No hace falta nunca entera, pero cabe.

### 4.6 Cómo se dibuja

- **Un `BatchedMesh` por zona** (un muro, un tramo de bóveda, un tramo de tejado): una instancia por pieza, con su
  geometría de cada nivel cargada una vez y compartida por las piezas iguales. Por instancia, three guarda la matriz,
  el color, si se ve y qué geometría usa: eso cubre el lugar, la variación de color, el estado y el nivel. Es una
  llamada de dibujo por zona.
- **El estado se calcula en TypeScript**, no en el sombreador. En cada cuadro, `estado(p, t)` da el lugar (o la
  posición de la animación de llegada en un plano acelerado: crece o baja colgada, como hoy), si se ve y el nivel. Solo
  se sube a la GPU lo que cambió. Lo que hoy hace `BEGIN_V` con `aT`, `aMode` y `uSettle` pasa a funciones de
  TypeScript que se pueden probar en la terminal.
- **Una pieza en movimiento** (colgada de la tenaza, en los brazos de un peón) es la misma instancia con otra matriz. No hay
  copias.
- **La piedra protagonista**, cuya malla cambia con cada golpe, va como malla propia mientras se labra.
- **Vértice compacto**, con índices: posición local, posición en el nivel tosco (para la geomorfosis), tipo de
  superficie y error del nivel. Unos 32 bytes por vértice. La normal no hace falta: el sombreado plano la saca de las
  derivadas, como hoy. La posición local sirve para pintar las juntas, como hoy `aLocal` y `aSize`.
- **Los cortes** (el muro recortado para ver la bóveda, la sección por el eje) pasan a planos de recorte de three
  (`clippingPlanes`) por plano del guion, con una marca por pieza para lo que no se corta. Se acaban los códigos de
  `aCut`.
- **La pieza web** sigue con su malla única mientras tanto (8.6).

---

## 5. La gente

### 5.1 Altura y proporciones

- **Altura real:** los hombres de 1,60 a 1,72 m, las mujeres de 1,50 a 1,62 m, y niños (por contrastar con estudios
  de restos de la época).
- **La edad manda en el cuerpo.** La ficha trae el año de nacimiento, y el cuerpo sale de la edad en la fecha de la
  obra: Pero llega con 14 años (más bajo, la cabeza más grande en proporción) y termina la obra con 71 (encorvado, el
  pelo blanco, el andar más lento). Lo mismo con Catalina, los hijos y los nietos.
- **Proporción de dibujo animado moderado:** la altura es la real; la cabeza mide un 1/5,5 de la altura (unos 30 cm en
  1,65 m) en vez del 1/7,5 real; las manos son un 15% más grandes. Hoy la cabeza es 1/3,5: se ve como un muñeco cabezón.
  Es una decisión de Nico (sección 11, la segunda).
- Los sombreros pueden ir un 10 a 15% más grandes de lo real: son lo que más se lee de lejos.

### 5.2 Cuerpo, manos y cara por nivel

| Nivel | Cuerpo | Manos | Cara |
|---|---|---|---|
| L0 (menos de 60 px) | partes rígidas, como hoy: túnica, calzas, sombrero, herramienta. 200 tri | un bloque | ninguna |
| L1 (60 a 250 px) | piel con dos huesos en las articulaciones, ropa con pliegues facetados. 1.500 tri | manopla con pulgar | dos ojos de punto |
| L2 (más de 250 px) | delantal, cinto, bolsa, capucha. 6 a 8 mil tri | pulgar, índice y tres dedos juntos | ojos, párpados, cejas, nariz, boca con formas, barba y pelo facetados |
| L3 (mano de más de 120 px) | — | cinco dedos de tres falanges, nudillos | la misma cara de L2, si el plano es de una cara |

**La cara** es plana y sin textura. Los ojos son óvalos oscuros apenas delante de la cabeza y parpadean achicándose. Las
cejas son prismas que suben, bajan y giran. La boca es una forma plana con formas combinables (cerrada, abierta, ancha,
«o», sonrisa, apretada, triste). Las expresiones son combinaciones con nombre: neutra, atenta, esfuerzo, contenta, duda,
enojo, cansancio, sorpresa. Los rasgos van sin contorno, salvo la silueta de la cabeza (9.2).

### 5.3 Esqueleto y animación

- **Unos 50 huesos:** pelvis, tres de columna, cuello, cabeza, mandíbula; clavículas, hombros, codos y muñecas; 15
  falanges por mano (en L2 se agrupan); caderas, rodillas, tobillos y punta del pie; y algunos para la falda, el
  delantal y el sombrero.
- **La pose** se guarda como el giro de cada hueso. `pose()` de hoy sigue como capa base para la gente lejana.
- **Capas**, de abajo arriba, cada una con los huesos que toca y su peso en el tiempo: base (de pie, sentado,
  arrodillado), locomoción, tarea (brazos y torso), mirada (cabeza y ojos), cara y agarres.
- **Acciones**, como las de `src/gente/acciones.ts`: funciones del tiempo local que devuelven una pose parcial, metas
  de IK, el estado de los objetos que tocan y eventos (un golpe, un paso). Sin estado: se puede pedir cualquier
  instante. La biblioteca: caminar por una ruta, subir una escalera, llevar (al hombro, en la cabeza, en brazos, en
  parihuela, en carretilla), tomar, dar, dejar, labrar, golpear con el mazo, palear, amasar, tirar de la soga, girar
  el cabrestante, aserrar, desbastar con azuela, medir (regla, escuadra, compás, plomada, nivel), señalar, hablar, escuchar,
  asentir, negar, reír, esperar, sentarse, rezar, bendecir.
- **IK de dos huesos, analítica**, para brazos y piernas, con el codo o la rodilla hacia un polo; mirada con
  `lookAt` repartida en cuello y ojos. Cada herramienta y cada objeto traen sus puntos de agarre, y la muñeca va donde
  la mano calza con el mango. Son unas 150 líneas. El `CCDIKSolver` de three es iterativo y cuesta hacerlo calzar
  exacto, que es justo lo que pide el detalle.
- **Caminar sin patinar.** Los pasos se calculan de antemano desde la ruta y el andar del personaje (largo, cadencia).
  Cada pie queda fijo en el suelo mientras apoya; la cadera sube y baja con las piernas; cadera y hombros giran opuestos.
  El suelo es una lista de superficies transitables (terreno, tablados, peldaños).
- **Lo que cuelga** (falda, delantal, sombrero, la bolsa) sigue al cuerpo con resortes amortiguados, integrados desde el
  inicio del plano: deterministas y baratos de recalcular.
- **Hablar.** La boca sigue la envolvente de volumen de la pista de voz, si hay voz grabada, o una regla de sílabas
  del texto. Los gestos que acompañan van marcados en el guion.

### 5.4 Reconocer a cada personaje

De lejos (9 a 30 px) se lee, en este orden: el color, la silueta del sombrero, la herramienta, el andar y el lugar
donde suele estar. A 9 px queda solo el color. La regla: **los colores saturados son de los personajes de la biblia**;
los coros (la cuadrilla, los peones, los niños) visten tonos apagados de tierra.

Los colores de la biblia tienen los nombres de los acentos de Catppuccin (verde azulado, malva, durazno, zafiro…).
Propongo tomarlos de la variante Latte, más saturada y más oscura que Mocha, porque se lee mejor sobre la piedra clara;
se prueba en el primer entregable. Dos pares se confunden de lejos: el verde azulado de Pero con el verde de Gonzalo, y
el celeste de Samuel con el zafiro de Diego. Si salen juntos en un panorámico, los separa la silueta.

La ropa, los sombreros y las herramientas de esta tabla son una propuesta para leerse de lejos. Quedan por contrastar
con la investigación (`investigacion/la-obra-y-su-gente.md`).

| Personaje | Color | Silueta | Lleva | Andar |
|---|---|---|---|---|
| Pero | verde azulado (`#179299`) | caperuza; de mayor, bonete de maestro | escoda; para el borde, cincel y mazo; de maestro, escuadra | de niño corre; de oficial, rápido y con rebote; de viejo, lento |
| Maestre Lope | malva (`#8839ef`) | ropa larga hasta el tobillo, bonete alto | vara de medir, compás | lento, las manos atrás |
| Maestre Guillén | durazno (`#fe640b`) | ropa corta a la moda, sombrero de ala | compás, pliegos de traza | rápido, gesticula |
| Diego Ruiz | zafiro (`#209fb5`) | ropa larga de mercader, gorro | el libro de fábrica | pausado |
| Doña Inés | granate (`#e64553`) | toca, ropa hasta el suelo | — | erguido |
| Maestre Açan | amarillo (`#df8e1d`) | capirote ⟨por verificar su ropa⟩ | azuela al hombro | ancho, pesado |
| Gonzalo, el calero | verde (`#40a02b`) | sombrero de paja, la ropa con manchas planas de cal | pala | cargado |
| El cura | lavanda (`#7287fd`) | sotana, bonete | — | solemne |
| Don Samuel | celeste (`#04a5e5`) | ropa larga ⟨por verificar las señales que se exigían⟩ | bolsa de físico | tranquilo |
| Maestre Farax, el herrero | rosado (`#dd7878`) | delantal de cuero, gorro | tenazas | firme |
| Sancho, el carretero | café | sombrero de paja | aguijada; sus bueyes | despacio, al paso de los bueyes |

### 5.5 La ficha de un personaje

```ts
// src/gente/personajes.ts
export const pero: Personaje = {
  id: 'pero', nombre: 'Pero', nace: 1426, muere: null,   // la biblia todavía no fija el año
  color: 0x179299,                                     // su color, el mismo toda la vida
  cuerpo: { altura: 1.66, complexion: 'delgado', cabeza: 'redonda', nariz: 'recta', pelo: { color: 0x5a3b26, forma: 'corto' } },
  ropa: { tunica: 'color', calzas: 0x2c3a5c, sombrero: 'caperuza', delantal: 'cuero' },   // el delantal de cuero de un cantero está ⟨por verificar⟩ (*labra* §4)
  herramienta: 'escoda',
  andar: { paso: 0.68, cadencia: 1.9, rebote: 0.05, brazos: 0.5, inclina: 0.04 },
  // lo que cambia con los años; el cuerpo, además, sale de la edad en cada fecha
  etapas: [
    { desde: 1440, oficio: 'aprendiz', herramienta: null },
    { desde: 1446, oficio: 'oficial', marca: 'marca-de-pero' },    // la elige en el episodio 18
    { desde: 1452, barba: 'corta' },
    { desde: 1480, pelo: { color: 0xb8b2aa } },
    { desde: 1485, oficio: 'maestro', sombrero: 'bonete', herramienta: 'escuadra' },
  ],
};
```

El revisor (7.5) usa `nace` y `muere` para que nadie aparezca antes de nacer ni después de morir.

---

## 6. Escala real: qué cambia en lo que hay

1. **Una sola constante.** El 1,25 de los nueve lugares pasa a `ESCALA_GENTE` en `src/gente/persona.ts`, con valor 1, y
   el cuerpo nuevo trae las medidas reales. La gente baja de 1,93 m a unos 1,65 m.
2. **Los sillares se ven enormes.** Hoy miden 1,2 × 0,6 m de cara y medio metro de tizón: unos 800 kg. Junto a una
   persona de 1,65 m parecen bloques de cantera. Un despiece con hiladas de 30 a 45 cm y sillares de 0,5 a 0,9 m da
   piezas de 100 a 400 kg y casi triplica la cantidad de sillares. Las medidas exactas, de la iglesia modelo.
3. **Los encuadres de los detalles** (`FA`, `FB` en `src/cerca/sillar.ts` y los de la bóveda y el tejado) están
   medidos para gente de 1,93 m, igual que la altura de los rótulos sobre las personas (`+ 2.3`).
4. **El alcance.** La piedra espera colgada «al alcance de las manos» a 2,19 m sobre el tablado (`HANG`): con 1,65 m
   tiene que bajar a unos 1,9 m. Los tablados y los peldaños de la escalera se revisan contra la persona nueva.
5. **Las herramientas** se revisan contra la mano nueva: una escoda, un mazo y un cincel de 20 a 25 cm, y un nivel de 1,1 m
   ⟨por verificar los pesos y medidas de las herramientas⟩.
6. **La grúa de rueda** (`src/vida/grua.ts`) no entra a la serie mientras no esté documentada en Castilla (regla 7 de
   la biblia). Subir la piedra (episodio 19) es con tenaza y cabrestante con polea: la tenaza, la soga y la polea de hoy
   se aprovechan; el cabrestante se arma a la medida de la gente nueva.
7. **En el panorámico** la gente pasa de unos 35 a unos 30 px de alto en un cuadro de 60 m, y a 9 px en uno de 200 m.
   Se reconoce por color y sombrero; a 9 px, solo por el color (5.4).
8. **Puertas, peldaños y antepechos** pasan a leerse contra la persona: puerta de 2,2 a 2,6 m, peldaño de 17 a 19 cm,
   antepecho de 1 m. Ahí se nota la escala real, más que en la altura de la gente.

---

## 7. Cámaras y planos

### 7.1 Una cámara, con una lente que sigue al ancho de cuadro

Una sola cámara en perspectiva. Se describe con: qué mira (un punto o algo del catálogo: una pieza, la cabeza de
alguien), el ancho de cuadro en ese punto, el azimut, la elevación y el campo vertical. Si el plano no pide otro, el
campo sale de la **lente de la serie**, una curva que depende del ancho:

| Ancho | 200 m | 60 m | 30 m | 10 m | 4 m | 1 m o menos |
|---|---|---|---|---|---|---|
| Campo vertical | 2° | 2,5° | 8° | 25° | 40° | 40° |

Entre los puntos se interpola sobre el logaritmo del ancho. Así cada plano de un mismo tamaño se ve con la misma lente
y la serie tiene una gramática. El panorámico, a 2° o 2,5°, no se distingue de la vista isométrica de hoy (elevación de
35,26°, desde el sureste) y se puede salir de él sin cortar. La cuadrilla queda en teleobjetivo, como una maqueta; el
cercano y el detalle, con una perspectiva normal. Esto responde la pregunta que la biblia deja aquí: **isométrica solo
en el panorámico; en los planos cercanos, perspectiva.** Los límites de profundidad de la cámara (`near` y `far`) se
ajustan en cada cuadro a lo que se ve, para no perder precisión a 10 km.

### 7.2 El cuadro vertical

1080×1920. Instagram tapa arriba el título «Reels» y la cámara, abajo la cuenta, el texto y el audio, y a la derecha los
botones. **Hecho el 23-nov en `src/serie/cuadro.ts`:** los textos van dentro de la zona segura de Meta para Reels, que
repiten las guías de 2026 (14% arriba, 35% abajo, 6% a cada lado, y los botones en el 40% de abajo a la derecha: 269 px,
672 px y 65 px); lo que la cámara mira cae en (0,48; 0,47) del cuadro, bajo el bloque de texto y corrido a la izquierda
por los botones. Las cifras de Meta son las de los anuncios, que llevan además un botón: para un reel común sobran.
`npm run video` saca también el video con una imitación de la interfaz encima (`-guia.mp4`) para revisarlo. Falta
comprobarlas con una captura del teléfono. En la grilla del perfil, la portada se recorta a 3:4.

### 7.3 Los movimientos

Toda cámara es una función pura del tiempo del plano: se puede pedir cualquier cuadro y sale siempre igual.

- **Fija**, con una respiración opcional de 1 a 2%.
- **Seguir** a alguien o a una pieza. El retraso de un camarógrafo no se hace con un filtro que recuerda (como
  `camDrive`): se promedia la posición de lo seguido en el último segundo. Como esa posición es función del tiempo, el
  promedio se calcula para cualquier instante.
- **Acercar o alejar** de un solo plano, del panorámico al detalle. Es la apertura de cada episodio en la biblia: el
  panorámico del año y un solo movimiento hasta el nivel del episodio. El ancho cambia de forma pareja en escala
  logarítmica, `W(t) = W0 · (W1 / W0)^e(t)`, con `e` una curva suave de 0 a 1. Para que lo mirado no se escape del
  cuadro, el centro se mueve con el ancho: `C(t) = F + W(t) · mezcla(o0, o1, e(t))`, donde `F` es el punto al que se
  llega y `o` es dónde está `F` en el cuadro, en anchos de cuadro. Así la piedra se mueve en pantalla de forma pareja
  aunque el zoom sea de 200 veces. La elevación y el azimut giran sobre todo al final, cuando ya se está cerca, para no
  barrer la iglesia entera. La lente sigue a la curva de 7.1 y las piezas cambian de nivel solas (4.4).
- **Órbita**, sobre todo en el panorámico acelerado: la obra crece mientras la cámara gira despacio.
- **Grúa** (el movimiento de cámara): subir con la piedra hasta el muro, como el detalle del sillar de hoy.
- **Corte**: un plano nuevo.

### 7.4 El guion de un episodio en código

El formato parte de lo que ya hay. De `src/cerca/guion.ts` toma las fases con su hora y `T('fase', dt)`: toda hora se
escribe contra una fase, y mover una fase mueve todo lo que pasa dentro. De `src/cerca/detalle.ts` toma el encuadre
(que pasa a ser una cámara) y el rótulo (texto, a qué apunta, desde y hasta). Lo nuevo: los planos, el reloj de la obra,
el reparto, las acciones por persona, el texto en pantalla y lo que va al post. El ejemplo es el episodio 17 de la
biblia, con sus cuatro tiempos: apertura, quién, cómo y cierre.

```ts
// src/serie/episodios/e17.ts — «Labrar un sillar» (1443)
import { episodio } from '../guion';
import { pieza, persona, lugar } from '../../catalogo';
import * as C from '../camara';
import * as A from '../../gente/acciones';

const pero = persona('pero'), maestro = persona('cantero-que-le-ensena');
const piedra = pieza('cabecera/lado-2/h12/s04');

export default episodio({
  n: 17, titulo: 'Labrar un sillar', dur: 56,
  // las fases: cada una con el segundo del video en que empieza, como en cerca/guion.ts
  fases: { apertura: 0, acercar: 2.5, quien: 8, desbaste: 13, borde: 24, cara: 33, revisa: 43, cierre: 50 },
  // qué fecha de la obra es cada segundo: tiempo real desde las 8:30, saltos entre las pasadas, y en el cierre,
  // acelerado hasta el día en que el plan de obra asienta la piedra
  obra: ({ T }) => [
    { desde: T('apertura'), fecha: '1443-05-12 08:30', ritmo: 1 },
    { desde: T('borde'), fecha: '1443-05-12 11:00', ritmo: 1 },
    { desde: T('cara'), fecha: '1443-05-14 09:00', ritmo: 1 },
    { desde: T('cierre'), fecha: '1443-05-15 17:00', hasta: piedra.vida.asienta },
  ],
  planos: ({ T }) => [
    { desde: T('apertura'), cam: C.iso({ ancho: 120 }) },                         // la iglesia y la villa en 1443
    { desde: T('acercar'), cam: C.acercar({ hasta: C.cercano({ mira: [pero.cabeza, maestro.cabeza], ancho: 2.6 }) }) },
    { desde: T('desbaste'), corte: true, cam: C.detalle(piedra.cara('frente'), { ancho: 0.8, elev: 30 }), luz: { rasante: 20 } },
    { desde: T('revisa'), corte: true, cam: C.cercano({ mira: [pero.cabeza, maestro.manos], ancho: 2.0 }) },
    { desde: T('cierre'), corte: true, cam: C.alejar({ desde: C.detalle(piedra.puesta, { ancho: 1.2 }), hasta: C.iso({ ancho: 120 }) }) },
  ],
  // quién hace qué; cada acción en su capa, y nadie puede tener dos en la misma capa a la vez
  acciones: ({ T }) => [
    A.dar(maestro, pero, 'escoda', { desde: T('quien', 1) }),
    A.expresion(pero, 'atento', { desde: T('quien', 1.5), hasta: T('desbaste') }),
    A.labrar(pero, piedra, { desde: T('desbaste'), hasta: T('revisa'), pasadas: ['desbaste', 'borde', 'cara'] }),
    A.expresion(pero, 'esfuerzo', { desde: T('desbaste', 1), hasta: T('revisa') }),
    A.medir(maestro, piedra, 'regla', { desde: T('revisa', 0.5), a: piedra.arista('frente-arriba') }),
    A.asentir(maestro, { desde: T('revisa', 4) }),
    A.mirar(pero, maestro.cabeza, { desde: T('revisa', 4.2), hasta: T('cierre') }),
    A.expresion(pero, 'contento', { desde: T('revisa', 4.4), hasta: T('cierre') }),
  ],
  // el texto en pantalla, que se lee sin sonido (biblia): la línea del libro de fábrica y lo que se enseña
  textos: ({ T }) => [
    ['Año de 1443', T('apertura'), T('quien')],
    [LIBRO_DE_FABRICA_1443, T('quien'), T('desbaste')],                           // se escribe con su fuente
    ['Primero, quitar lo que sobra', T('desbaste', 1), T('borde')],
  ],
  rotulos: ({ T }) => [
    ['Escoda', pero.herramienta, T('desbaste', 2), T('desbaste', 6)],
    ['Regla', maestro.herramienta, T('revisa', 1), T('revisa', 4)],
    ['La primera piedra de Pero, puesta', piedra.puesta, T('cierre', 3), 56],
  ],
  // lo que va en el texto del post: qué es cierto, de dónde sale y qué es inventado
  post: { fuentes: ['…'], inventado: ['Pero y el cantero que le enseña', 'la villa', 'la fecha de esta piedra'] },
});
```

Lo que dice cada parte:

- **`fases`** son los pasos del episodio, igual que hoy en los detalles.
- **`obra`** dice qué fecha de la obra corresponde a cada segundo: tiempo real (`ritmo: 1`), acelerado (`hasta`) o
  quieto. La gente siempre se mueve con su propio reloj, aunque la obra vaya acelerada, como hoy `E.a` frente a `E.t`.
  Una fecha puede venir del plan (`piedra.vida.asienta`): el episodio no tiene que saber cuándo se asentó la piedra.
- **`planos`** dice qué se ve: la cámara, si entra con corte o sigue de corrido, la luz si no es la del sol de esa fecha
  y hora, qué piezas o personas saca de cuadro y qué cortes de sección usa. El primero y el segundo son la apertura de
  la biblia: el panorámico del año y un solo movimiento. Aquí el movimiento llega al cercano de Pero y el cantero que le enseña, y el
  detalle entra con corte; también podría seguir de corrido hasta la piedra.
- **`acciones`** dice quién hace qué. `A.labrar` fija en el plan de obra que Pero labra esa piedra esos días: el plan
  lee las fechas fijadas de todos los episodios antes de repartir lo demás. Los golpes que se ven salen de la lista de
  golpes de la piedra (4.3).
- **`textos`** y **`rotulos`** se dibujan en el cuadro, con los colores Catppuccin y Alegreya, dentro de la zona segura.
- **`post`** junta las fuentes y lo inventado para el texto del post, como pide la biblia.
- **Los eventos** que producen las acciones (cada golpe, cada paso, cada frase) van a una lista con su segundo, su
  posición y su fuerza. De ahí salen el sonido (8.5), las esquirlas y el reparto de los golpes en la coreografía.

### 7.5 Revisar y mirar antes de sacar el video

- **`npm run serie -- revisar e17`**, en Node: que existan todas las piezas y lugares; que cada persona esté viva, en
  la obra y en edad en esa fecha (Pero tiene 17 años en 1443); que nadie tenga dos acciones en la misma capa; que la
  posición de cada persona calce entre un corte y el siguiente; que la labra de la piedra caiga dentro de su intervalo
  en el plan; que todo lo que el episodio enseña tenga fuente o vaya en `inventado`; que los textos y rótulos queden en
  la zona segura; que la duración cuadre.
- **Un visor**, `serie.html?ep=17&t=14.5` con `npm run dev`: el episodio con una barra de tiempo, a calidad baja y en
  tiempo real (sin supermuestreo, sin L3, la labra desde las fotos guardadas). Sirve para escribir; el video final sale
  del render (8). **Hecho el 23-nov dentro del visor** (Nico: «No hagas el video, porque te demoras mucho… crea en la
  web la capacidad de ver la animación del video, así podemos iterar más rápido»): «Video» (E) en `visor.html`,
  `?video=e0&t=31.5`, con los textos, la guía de Instagram (G), la vida en segundos (`src/serie/vida.ts`) y los insertos
  del taller (un plano con `escena: 'objeto'`). Solo los episodios de la maqueta; los de la obra de la web siguen en el
  render.

---

## 8. La salida de video

### 8.1 Cómo corre

```
npm run video -- e17                   (scripts/video.mjs, en Node)
  ├ arma la página del render (vite build: dist-serie/) y la sirve en local, con una ruta POST /cuadro
  ├ abre Chrome sin pantalla con playwright-core (channel: 'chrome'), que en el M2 da WebGL 2 sobre Metal
  ├ por cada plano y cada cuadro: page.evaluate(() => dibujar(plano, n)); la página dibuja y manda los bytes por POST
  ├ Node los pasa a ffmpeg                     → serie/salida/e17/plano-03.mkv  (FFV1, sin pérdida)
  ├ eventos.json → sonido-auto.wav             (mezcla en Node, con las muestras de serie/sonidos/)
  └ ffmpeg une los planos y el sonido          → serie/salida/e17.mp4  (H.264 y AAC)
```

`playwright-core` (1.64.1) maneja Chrome desde Node. En la casa ya se probó con `channel: 'chrome'` y sin argumentos:
da la GPU real del M2 (memoria `agent-browser-webgl-con-gpu`). Escribir a mano el protocolo de Chrome para lo mismo no
tiene sentido. Usa un perfil temporal, no el Chrome de Nico. `agent-browser` queda para las capturas de la web: tal
como lanza Chrome, no da WebGL sin argumentos.

Cada plano es un archivo aparte. Si un plano sale mal se vuelve a sacar solo ese, y una caída del render no pierde lo
anterior.

La misma página saca **fotos fijas**: la iglesia de un año para la foto de perfil de cada temporada, o la ficha de un
personaje para un carrusel (1080×1350). `npm run video -- foto 1446` y `npm run video -- ficha pero 1452`.

### 8.2 Determinismo

- El cuadro `n` es el instante `n / 30`. No se usa `requestAnimationFrame`, ni `performance.now`, ni `Math.random`.
- Todo lo que se mueve es función del tiempo: piezas, gente, cámara y esquirlas. Los resortes de la ropa y la labra se
  calculan hacia adelante desde el inicio del plano, siempre igual.
- Las fuentes de los rótulos van dentro del proyecto, no se piden a Google Fonts durante el render.
- **La prueba:** sacar el mismo cuadro dos veces y comparar su huella (sha256): tienen que ser idénticas. Entra en
  `npm run video -- prueba`. En la misma máquina, la GPU da los mismos bytes. El servidor no tiene GPU (memoria
  `servidor-webgl-headless-ahoga-memoria`): el video se saca en el laptop.

### 8.3 Calidad

- **Supermuestreo al doble:** cada cuadro se dibuja a 2160×3840, con MSAA de 4 muestras en el color, y se reduce a
  1080×1920 promediando de a cuatro píxeles. El contorno se calcula al doble y se promedia igual: sale suave sin
  ponerse borroso.
- **Si hace falta más** (las estrías finas del detalle): se acumulan 4 dibujos con un desplazamiento de medio píxel.
  La memoria no crece; el tiempo, por cuatro.
- **Nada de desenfoque de movimiento ni de profundidad de campo.** A 30 cuadros por segundo y sin desenfoque, los
  movimientos muy rápidos de cámara saltan: el guion los evita y los acercamientos van con curva suave.
- **Sombras:** ver 9.4.

### 8.4 Memoria y tiempo en el M2

| Qué | Memoria |
|---|---|
| Color al doble con MSAA ×4 | 133 MB, más 33 MB resuelto |
| Normales, profundidad e ids (tres destinos al doble) | unos 130 MB |
| Mapas de sombra (tres de 4096) | unos 200 MB |
| Geometría (L0 de toda la iglesia y lo que pida el plano) | 100 a 250 MB |
| La piedra labrada y sus fotos | hasta 200 MB |
| Catálogo y plan en JavaScript | 50 a 100 MB |
| Node y ffmpeg | unos 200 MB |
| **Total** | **unos 1 a 1,5 GB, más lo que Chrome ocupa de base** |

Cabe en 16 GB si no hay al mismo tiempo Docker, decenas de pestañas y veinte sesiones de agentes abiertas (memoria
`laptop-sin-memoria-docker-telar-lento`). `scripts/video.mjs` mira la presión de memoria del sistema
(`sysctl kern.memorystatus_vm_pressure_level`) y se detiene si pasa de 1, como la prueba de rendimiento de cubitos.
Nunca más de un render a la vez.

Tiempo por cuadro, estimado: dibujar de 30 a 80 ms; leer los píxeles y pasarlos a Node, unos 20 ms; FFV1, de 20 a 30
ms; la labra, de 5 a 50 ms por golpe. Del orden de 0,15 a 0,3 s por cuadro: **un minuto de video (1.800 cuadros) tarda
de 5 a 10 minutos**, y de 15 a 30 con la acumulación ×4. Son estimaciones; el primer entregable las mide.

Disco: al 20 de noviembre quedan 45 GB libres (90% ocupado). Las imágenes planas se comprimen muy bien sin pérdida,
pero los archivos de plano se borran al armar el final.

### 8.5 ffmpeg y el sonido

Cada plano, sin pérdida y en RGB:

```
ffmpeg -f rawvideo -pix_fmt rgba -s 1080x1920 -r 30 -i - -c:v ffv1 -level 3 -slices 16 -pix_fmt bgr0 plano-03.mkv
```

El final, para Instagram:

```
ffmpeg -f concat -safe 0 -i planos.txt -i sonido.wav \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf 16 -tune animation -profile:v high \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest e17.mp4
```

El ffmpeg de la casa (8.0.1) tiene FFV1 con `bgr0` y `libx264`. Ojo con el color: H.264 guarda el color a la mitad de
resolución, y una línea de contorno de un píxel en un color saturado se mancha. Por eso el contorno va de 2 px o más en
el cuadro final (9.2). Instagram recomprime lo que recibe: conviene subirle un archivo de buena calidad y mirar el
resultado en el teléfono.

**Sonido, aparte.** Las acciones dejan sus eventos (golpe de escoda, de mazo en el cincel, paso sobre tabla o sobre tierra,
soga, crujido del cabrestante, voz) con su segundo, su posición y su fuerza. `scripts/sonido.mjs` arma una pista base: elige
una muestra de cada tipo con la semilla del evento, ajusta el volumen por la distancia a la cámara y el lado por la
posición en el cuadro, y suma el ambiente de cada lugar. La mezcla se hace en Node sumando muestras de un WAV, que es
más simple que un filtro de ffmpeg con cientos de entradas; ffmpeg solo pasa las muestras a 48 kHz antes. Voz y música se
agregan después. Las muestras tienen que tener licencia libre (CC0).

### 8.6 Qué se comparte con la pieza web y qué no

| Parte | Web | Video |
|---|---|---|
| Catálogo, traza, despiece y plan de obra | más adelante, si se migra | sí |
| Formas L0 y L1 | sí, cuando se migre | sí |
| Formas L2 y L3, labra con `manifold-3d` | no | sí |
| Material: dibujos del sombreador y color de la tinta | sí | sí |
| Prueba de contorno en perspectiva, pasada de ids, regla de línea | puede usarla | sí |
| Sombras ajustadas al plano, en cascada | no: una sola, como hoy | sí |
| Persona L0 y L1, acciones | sí | sí |
| Persona L2 y L3 (dedos, cara), capas, IK | no | sí |
| Cámara | ortográfica con `OrbitControls` | la del guion |
| Ficha, barra, rótulos en HTML | sí | no: los rótulos se dibujan en el cuadro, con los colores Catppuccin |
| Guion por fases | los detalles | los episodios, con el mismo `guion()` |
| Supermuestreo, lectura de cuadros, ffmpeg, sonido | no | sí |

La web sigue como está y se publica como hoy. El video es otra entrada del mismo repositorio (`serie.html` y
`src/serie/`), con su propia construcción. `src/motor/`, `src/gente/` y, más adelante, `src/catalogo/` son comunes.

---

## 9. El estilo

### 9.1 Las reglas

Colores planos; nada borroso ni sucio; el detalle sale de la luz, la sombra y la geometría; el contorno es del color de
cada cosa, no negro; algo de dibujo animado. Paleta Catppuccin en la interfaz. En el video, eso se traduce en:

- Sin texturas, ruido, oclusión ambiental en pantalla, brillos ni desenfoques. La variación de color es por pieza (sale
  de su id y de su lote), como hoy. La excepción es el suelo (Nico, 3-dic, con un mapa ilustrado de referencia: «aunque
  no sea realista, este estilo me gusta… lo que más tendríamos que mejorar es la textura de los pastos y las calles»):
  el pasto y la tierra pisada llevan manchas, pero de tonos planos y borde nítido, no grano (`Kind.PastoSerie` y
  `Kind.SueloSerie`, `motor/material.ts`).
- La piedra recién labrada, más clara que la piel de cantera (4.3).
- Para separar lo de adelante del fondo sin desenfocar: aclarar el fondo hacia el color del cielo con la distancia. Es
  un tinte plano, no un desenfoque. Hecho el 4-dic para los episodios (`atmosfera`, `apariencia.ts`): exponencial desde
  un poco detrás de lo que mira la toma, en dos partes (la bruma de los cientos de metros y el aire de los kilómetros,
  hacia un azul más oscuro que el cielo), y el contorno se apaga con él.
- Lo de dibujo animado: anticipación y rebote al llegar (el `easeOB` de hoy), un leve aplastamiento del cuerpo en los
  impactos, arcos exagerados en las esquirlas, parpadeos, la ropa que sigue con retraso. Se puede probar animar a la
  gente de a dos cuadros, como en el dibujo animado, y comparar.
- Catppuccin, en lo que no es escena: textos, rótulos, títulos y tarjetas, con los colores de `index.html` (fondo
  `#1e1e2e`, texto `#cdd6f4`, acento `#f9e2af`) y Alegreya. La escena conserva su paleta (`src/obra/paleta.ts`); dentro
  de ella, los acentos de Catppuccin son solo de los personajes (5.4).

### 9.2 ¿Sirve el contorno de hoy en todos los niveles?

Sirve la idea y sirve el color de la tinta (`INK`: el color de debajo, más oscuro y más saturado). No sirve tal cual:

1. **Supone cámara ortográfica.** `pxw` es un solo tamaño de píxel para toda la imagen, y la predicción de profundidad
   por la normal usa ese tamaño. En perspectiva, el píxel mide distinto a cada distancia. **Cambio:** reconstruir la
   posición de cada muestra desde su profundidad y medir la distancia del vecino al plano de la cara del centro, con una
   tolerancia proporcional al tamaño del píxel a esa distancia. Sirve igual en ortográfica.
2. **Tiene una tolerancia fija de 6 cm.** En el detalle, el cincel sobre la piedra, los dedos sobre el mango y una
   esquirla sobre el banco están a menos de 6 cm de lo que tienen detrás: se quedarían sin contorno. **Cambio:** que toda
   la tolerancia escale con el píxel.
3. **No ve el borde entre dos piezas que se tocan en el mismo plano.** Dos sillares de una misma cara tienen la misma
   normal y la profundidad continua. De lejos está bien, y la junta pintada lo resuelve. De cerca hace falta saber dónde
   termina cada pieza. **Cambio:** una pasada que guarda, además de normal y profundidad, el id de la pieza y su regla de
   línea (render en varios destinos a la vez, MRT). Hay borde donde cambia el id, si las dos piezas lo piden.
4. **Un solo umbral de pliegue (unos 53°) para todo.** En la piedra labrada saldría una raya en cada estría: sucio.
   **Cambio:** una regla de línea por tipo y nivel. Siluetas siempre; pliegues desde 70° en la piedra labrada, 50° en la
   madera, 45° en la gente; sin línea en los rasgos de la cara ni dentro de un panel de vidriera; línea más fina (de 1 a 1,5 px)
   para la gente del panorámico, a probar contra la compresión de Instagram (8.5).

Además:

- **El ancho va en píxeles del cuadro final:** 2 px en el panorámico, de 2,5 a 3 px en el cercano y el detalle,
  calculado al doble por el supermuestreo, y animado en los acercamientos.
- **Lo filiforme** (sogas, el hilo de la plomada, los barrotes de lejos) se engrosa hasta un píxel en pantalla en el
  vértice, o se esconde. Si no, parpadea.
- **El color también se supermuestrea** (8.3), no solo el contorno.

### 9.3 La luz

- El sol sale de la fecha y la hora de la obra, para la latitud de la iglesia: una fórmula astronómica corta, sin
  biblioteca. La luz del cielo y del suelo (`HemisphereLight`) y el relleno frío de hoy se quedan.
- Cada plano puede pedir otra luz. En la labra, **luz rasante**: el sol a 15 a 25° de la cara, para que las estrías
  den sombra.
- **El aspecto de partida lo eligió Nico** en el panel «Render» del visor (22-nov): `src/serie/apariencia.ts`, que usan
  el visor y el video (§10.2, «El aspecto, elegido por Nico»).

### 9.4 Las sombras

- Bordes nítidos, como hoy (`PCFShadowMap`).
- **Ajustadas a cada plano.** En el detalle, un mapa de 4096 para 1 m da 0,25 mm por texel y la huella de 3 mm da su
  sombra. En perspectiva, tres cascadas: cerca, medio y lejos (`CSM` de los complementos de three).
- **Que no tiemblen al moverse la cámara:** el encuadre de cada mapa avanza de a un texel entero (la técnica de las
  cascadas estables). El sesgo de la sombra se ajusta en cada cascada.

---

## 10. El camino

### 10.1 Etapas

| Etapa | Qué | Esfuerzo grueso |
|---|---|---|
| 0 | Nico decide lo de la sección 11; la investigación trae la iglesia modelo. Subir three a 0.186.1 y comparar las capturas de la web. | 1 a 2 días |
| **1. El sillar de Pero** | **El primer entregable (10.2).** Lo más arriesgado: la salida de video, la gente nueva, la labra y el acercamiento de la apertura. | **unas 3 semanas** |
| 2. Catálogo y traza | Tipos, ids, traza de la iglesia modelo y de la iglesia vieja, despiece de muros, pilares, arcos, bóveda por red de nervios, plementería, armadura, teja, torre y ventanas simples. Niveles L0 y L1 de todo. La iglesia entera dibujada desde el catálogo. El acercamiento sobre un muro de sillares con geomorfosis. | 4 a 6 semanas |
| 3. Plan de obra y personajes | Calendario juliano, campañas, cuadrillas, fechas fijadas; las fichas de la biblia con la edad en cada fecha; la gente del panorámico ubicada por el frente de obra. | 2 a 3 semanas |
| 4. Formato de episodio | `episodio()`, revisor, visor con barra de tiempo, textos y rótulos en el cuadro, `post`, eventos y sonido. | 2 a 3 semanas |
| 5. La gente completa | Caminar sin patinar, cargar, hablar y gesticular, expresiones, las capas. | 3 a 4 semanas |
| 6. El resto del catálogo | Según lo pidan los episodios: estrelladas con combados, tracería flamígera, vidrieras en L2, portada con imágenes, escalera de caracol, rejas, retablo, la iglesia en uso. | 6 a 10 semanas |
| Después | Cada episodio. | 2 a 5 días cada uno |

Hasta el primer episodio con el sistema nuevo, unos 3 meses; hasta la iglesia completa, de 5 a 7.

**El piloto de la biblia** (episodios 7, 17 y 5) cae así en las etapas. El 17, «Labrar un sillar», es la etapa 1 más el
formato de episodio (la 4, que se puede adelantar con la escena de hoy). El 7, «Marcar la planta», sale con la etapa 1 y
la escena de hoy, que ya casi lo tiene. El 5, «El contrato», necesita caras y gestos: la parte de hablar y gesticular de
la etapa 5. El piloto completo queda a unos 2 meses. Hecho con la escena de hoy, no cumple todavía la regla 1 de la
biblia (un solo catálogo): si se publica, se vuelve a sacar desde el catálogo cuando exista. Es una orden, no trabajo
nuevo.

### 10.2 El primer entregable: «El sillar de Pero»

El corazón del episodio 17. Un MP4 de unos 25 segundos, 1080×1920 a 30 cuadros por segundo, con sonido:

- **3 s de panorámico** de la iglesia de hoy (sin catálogo todavía), en vertical, con la cámara casi ortográfica y la
  gente a escala real. Prueba la salida de video de punta a punta, la escala y el contorno nuevo con la cámara del
  guion.
- **5 s de acercamiento, sin corte,** hasta el banco de Pero en el taller. La iglesia queda en su malla de siempre;
  lo que cambia de nivel es la gente, el banco y la piedra. Prueba la apertura de la biblia, la lente que sigue al
  ancho y el fundido de nivel de la gente.
- **Corte a 17 s de detalle:** Pero con la escoda, y con cincel y mazo para la franja de borde, sobre un bloque que
  llega desbastado de la cantera, con creces. Se ve lo último del desbaste, la franja de borde a regla y el comienzo de la cara, con esquirlas, luz rasante y sombra
  ajustada. Prueba la labra con `manifold-3d`, las manos con dedos y el agarre por IK, la cara de Pero en un momento
  de esfuerzo, el contorno en perspectiva a pocos centímetros y la cara fresca más clara.
- **Sonido** desde los eventos de golpe.

Las herramientas ya están contrastadas (*labra*, 20-nov): escoda, cincel y mazo, pico, regla y escuadra, sin
trinchante, gradina ni bujarda. La piedra de 1443 no lleva marca, porque Pero elige la suya en 1446. En pantalla el
lugar se llama **taller**, como en las cuentas de Toledo, y no logia. Siguen ⟨por verificar⟩ el orden de las pasadas,
las creces, la dirección de los golpes, la postura, el banco (se puede dibujar, no enseñar) y el delantal. Antes de
publicarlo, eso se contrasta o se muestra sin decirlo.

Lo que tiene que medir: el tiempo por cuadro, la memoria máxima, el tamaño de los archivos y que dos corridas den los
mismos bytes. **Cuándo está bien:** Nico lo mira en el teléfono y dice si el estilo aguanta de cerca; los 25 s salen
en menos de 30 minutos y sin pasar de presión de memoria 1.

Las partes, con su esfuerzo:

1. La salida de video: `serie.html`, `scripts/video.mjs`, cuadro fijo, supermuestreo, ffmpeg, la prueba del mismo
   cuadro dos veces. Con la escena de hoy. De 2 a 3 días.
2. El contorno nuevo (los cuatro cambios de 9.2) y la cámara del guion, con el acercamiento. De 3 a 4 días.
3. La persona nueva: proporciones, `ESCALA_GENTE`, manos con dedos, cara, agarres e IK, y sus niveles. El panorámico
   con la gente nueva en L0. De 4 a 6 días.
4. La labra: bloque desbastado con creces, pasadas, golpes, `manifold-3d`, esquirlas, color de la cara fresca, fotos para saltar.
   De 4 a 6 días.
5. Luz rasante y sombra ajustada; la coreografía del detalle; sonido. De 2 a 3 días.

La prueba más exigente del cambio de nivel (un muro de sillares que pasa de L0 a L2 mientras la cámara baja) necesita
el catálogo: es lo primero de la etapa 2.

**El visor de la serie (20-nov).** Antes de seguir con el entregable, Nico pidió ver cómo se va a ver la iglesia («es
lo más importante») y después tener toda la serie en el tiempo para recorrerla rápido; los videos, más adelante. Quedó:

- **`src/serie/iglesia.ts`, la iglesia con su plan de obra en años.** Tiene la forma de Torrelaguna: tres naves de cinco
  tramos, tres ábsides ochavados, arbotantes, capillas de familia, la torre de tres cuerpos con chapitel bajo, la
  portada de los pies con alfiz y óculo, y la portada sur como retablo pintado. La obra sigue a la biblia:
  - la románica vieja, que se construye hacia 1200 (fecha de trabajo) y se usa hasta 1496, con la aldea que crece alrededor;
  - la traza en 1440 y los cimientos;
  - la cabecera de 1442 a 1455, con un techo provisional;
  - la nave hasta 6 m y la parada de 1462 a 1474;
  - la nave alta, los arbotantes en 1477 y la armadura de par y nudillo con su teja de 1478 a 1482;
  - las bóvedas de 1481 a 1490, las de la nave con tablado y cimbras sobre la iglesia vieja;
  - la portada sur en 1486, la torre de 1486 a 1494, las vidrieras en 1494 y el derribo de la vieja en 1496.
- **Lo que reusa de la web:** las bóvedas con cimbras, la armadura y los andamios. Por eso la nave central tiene la
  sección de la web: coronación a 18 m y clave a 17,5.
- **Sillería y gente:** sillería de 40 cm (`Kind.SilleriaSerie`, que la web no usa) y gente de 1,65 m en la plaza.
- **`visor.html`.** La cámara isométrica de la web y una línea de tiempo de 1190 a 1500 con los 68 episodios (el 0 es la iglesia de antes), que lee de
  la biblia. Los siglos de la románica ocupan el primer 16% de la pista y pasan rápido. Reproduce a ¼, 1 o 4 años por segundo, salta de episodio y corta a 9 m para ver adentro.
- **Lo que falta:**
  - la gente trabajando;
  - las bóvedas octopartitas de la nave (hoy son de cuatro plementos, las de la web);
  - el catálogo pieza a pieza (los muros van por hiladas partidas en trozos de 3 m);
  - las alturas reales.

Las fotos de la iglesia terminada siguen saliendo con `npm run video -- foto maqueta <plano> 0`, y la vuelta con
`npm run video -- vuelta`.

**La iglesia terminada y los personajes de cerca (22-nov).** Nico pidió concentrarse en los gráficos: que el estado
final sea extraordinario sin perder la isométrica limpia, antes de hacer toda la construcción, y ver cómo se ve el
primer plano cuando los personajes conversan. Quedó en el visor:

- **La iglesia** (`src/serie/adorno.ts` y `iglesia.ts`): ventanas con derrame de dos órdenes y tracería (dos luces y un
  cuatrilóbulo; en las angostas, una luz y un óculo), también por dentro; el rosetón con su flor; pináculos con
  gabletes, ganchos y remate; gárgolas en los contrafuertes y en los pilares de los arbotantes; canecillos bajo las
  cornisas; una imposta con bolas en el ochavo y en la cornisa de la torre ⟨por verificar en Torrelaguna: el adorno de
  bolas es de fines del XV en Castilla⟩; ganchos en las aristas del chapitel; campanas con yugo en los vanos de la torre;
  portadas abocinadas que salen del muro, con baquetones, alfiz y tímpano con relieve; y un nido de cigüeñas en el
  hastial (antes, en la espadaña de la vieja). El tejado es de teja curva con la canal y la cobija en la geometría
  (`Kind.TejaSerie` pone las hiladas y el tono de cada teja), con limatesas en los ochavos.
- **Adentro:** pilares de núcleo redondo con cuatro baquetones; las capillas abren a las naves con un arco y tienen
  reja; el presbiterio alzado con gradas, el altar con su frontal y el retablo mayor hispanoflamenco (banco, tres
  cuerpos de cinco calles con tablas bajo doseletes, la Magdalena en el medio y el Calvario arriba; las escenas son
  manchas de color); el sepulcro de doña Inés con su bulto; sepulturas en el suelo, la pila y el púlpito. El visor suma
  la sección a la planta, y lo cortado se rellena de un color plano.
- **La villa** (`src/serie/villa.ts`): la plaza con soportales de pies derechos y zapatas, casas de uno y dos pisos con
  entramado, balcones, chimeneas y su fachada de atrás; la casa del concejo con las armas, el rollo, la fuente, el
  mercado de los lunes, el atrio enlosado con el cementerio y su tapia, el olmo con su poyo, el crucero, y afuera viñas,
  trigo, barbecho y huerta. Lo de la villa es lo común en Castilla ⟨por verificar en Torrelaguna⟩.
- **Los personajes** (`src/gente/personaje.ts`, `personajes.ts`, `src/serie/gente.ts`): las decisiones de §11 (altura
  real, cabeza de 1/5,5, manos un 15% más grandes, la cara de la opción 1: ojos de óvalo con brillo que parpadean, cejas,
  nariz chica y la boca con formas), con la ropa y los sombreros de §5.4. En la maqueta, cada personaje de la biblia
  está en sus años y hay vecinos que conversan, compran o pasan.
- **El primer plano** (`src/visor/conversacion.ts`): una conversación de muestra entre Maestre Lope y Pero en 1446, con
  la boca que sigue las letras, parpadeos, ademanes, quien escucha asiente, y la cámara que corta entre el plano de los
  dos, los planos por encima del hombro y los primeros planos; el contorno se mide en perspectiva como en el video, y
  alrededor de la maqueta hay campo y lomas para que no se vea el borde. El diálogo no es guion: solo dice lo
  documentado de las marcas (*labra* §6).
- **Lo que falta, de esto:** los dedos (hoy manoplas con pulgar), las expresiones con nombre, la gente trabajando, las
  bóvedas octopartitas, los vanos de verdad (las ventanas son piezas sobre el muro, no huecos) y las alturas reales.

**Las caras que se pisan y los personajes más limpios (22-nov, después).** Nico vio formas que se cruzaban y superficies
que tiritaban al mover la cámara, y pidió arreglarlo de forma general; y los personajes, no más complejos, sino más
limpios y con mejor estilo. Quedó:

- **El orden por pieza:** cada pieza del `Builder` trae su número y, en la serie, dos caras de piezas distintas en el mismo
  plano quedan siempre en el mismo orden de profundidad (un corrimiento fijo en el búfer, como el `polygonOffset` de
  WebGL pero por pieza). Ya no se alternan al mover la cámara. La web no cambia (comparada píxel a píxel).
- **Las causas que había,** encontradas midiendo: los formeros eran una figura con el arco como agujero que tocaba el
  borde, y la triangulación salía con triángulos encimados (tiritaban en la planta); en la conversación, el suelo de
  afuera era un solo triángulo de casi dos kilómetros casi pegado al pasto, y el plano cercano estaba a 5 cm; los cortes
  del visor nunca terminaban de llegar y se seguían moviendo milímetros. También se limpiaron cruces que asomaban a
  trozos entre las canales de la teja (la tabla del alero de la nave, el entramado de las casas), los ábsides laterales,
  cuyo muro atravesaba el tejado, las limatesas que salían como vigas, y los tejados de casas vecinas, que se montaban.
- **La prueba:** `npm run pisadas` dibuja cada toma dos veces cambiando solo la profundidad y cuenta lo que cambia
  (README, «Para buscar caras que se pisan»). Antes, la planta tenía unos 2.200 píxeles que tiritaban y la conversación
  hasta varios miles; ahora, menos de 60 por toma en la isométrica, que es ruido de bordes.
- **Los personajes:** el cuerpo es un solo perfil que gira, partido por hueso, con el ruedo más oscuro y el cinto; el
  delantal y el manto siguen ese perfil; el pelo y las capuchas son cáscaras de la misma elipse de la cabeza, con el
  borde bien dibujado; la barba es un bulto que tapa la quijada, con la boca encima. Menos piezas que se cruzan, y las
  canas de gris tibio, para que no se lean como metal.

**El aspecto, elegido por Nico (22-nov, noche).** El visor sumó un panel «Render» (R) con la luz, la sombra, el
contorno y el color, y Nico guardó en el Artifact el aspecto que le gusta. Quedó en `src/serie/apariencia.ts`, que el
visor usa como punto de partida y el video aplica al dibujar:

- **La luz:** el sol casi desde el sur y más alto (rumbo 101°, altura 58°, fuerza 2,6), un cielo tibio (`#faebeb`) en vez
  de azulado, el rebote del suelo más claro y el relleno al doble (1,0): sombras más abiertas.
- **La sombra:** el borde más blando (radio 3). Contradice «bordes nítidos» de §9.4; manda lo elegido.
- **El contorno:** fino (0,5 en el visor; en el video, 1 píxel del cuadro final), del color de cada cosa sin oscurecerlo,
  apenas más saturado (1,4), y con menos pliegues (desde 60°) y más suaves (0,75).
- **Lo que queda por ver:** se eligió mirando la maqueta desde el sureste. En los planos que miran la fachada oeste
  (la plaza), esa cara queda casi sin sol con el sol al sur; §9.3 ya prevé que cada plano pida su luz.

**Los objetos independientes y el taller (22-nov, noche).** Nico pidió poder trabajar con los objetos por separado:
«a veces queramos mostrar el detalle de cómo se hace algo y será más fácil iterarlo así. Por ejemplo, cómo se construye
realmente un muro». Es el primer paso de la etapa 2 (el catálogo, §3), sin rehacer todavía la iglesia entera. Quedó:

- **Las partes de la maqueta son elementos:** cada parte de `iglesia.ts` y `villa.ts` (la cabecera, cada muro, la torre,
  cada capilla, cada casa) es su propia malla con nombre y años. La vista normal no cambia.
- **El taller del visor** (T): un objeto solo, con su reloj, su pista de pasos y su ficha; la sección corta los objetos
  por piezas enteras, como una maqueta desarmada. Con `?taller=<id>` el visor abre ahí, para iterar.
- **El primer objeto de detalle, el muro** (`src/objetos/muro.ts`): replanteo con estacas y cordeles, la zanja, el
  cimiento por tongadas, doce hiladas con las dos caras de sillería, el relleno de cal y canto y llaves cada tres
  hiladas, la esquina trabada, el andamio metido en mechinales y su desmonte. Las medidas y el orden salen de
  `investigacion/el-muro.md`; lo que no tiene fuente va ⟨por verificar⟩ en el paso.
- **El segundo objeto, la ventana** (`src/objetos/ventana.ts`; Nico: «ahora los arcos se construyen de forma irreal»):
  un muro hecho hasta el alféizar; desde ahí, las jambas trabadas con las hiladas, la cimbra de los carpinteros (cerchas,
  tirante, pies derechos con cuñas y tablas), el arco apuntado dovela a dovela desde los dos arranques y la clave al
  final, las enjutas cortadas a la curva del arco, la espera, el descimbrado, la tracería, las barras de hierro y los
  paneles de vidrio de abajo arriba. Con `investigacion/la-ventana.md` cambió: el hueco se abre 30 cm por lado hacia
  adentro, con su arco abocinado y su propia cimbra; ninguna piedra cruza el muro (jamba de afuera, pieza del derrame y
  cara de adentro); el alféizar en tres piezas; siete dovelas; dos esperas de semanas (22 y 28 días, abreviadas en el
  reloj); el parteluz de una pieza y la tracería en siete; vidrio blanco, como en una parroquia; y la red por fuera.
  Queda por hacer lo mismo en la maqueta: `ventana()` de `iglesia.ts` repite la tracería y el vidrio en las dos caras.
- **El tercero, labrar una dovela** (`src/objetos/dovela.ts`; Nico: «Cómo se cortaban la clave y las dovelas?»): la
  montea del arco de la ventana en un suelo de yeso, la plantilla, el bloque en bruto, el cajeado, el marcado, y la piedra
  que sobra quitada en orden (las juntas, el trasdós, el intradós con la cercha), el baivel, las marcas, y la pieza
  presentada sobre su dibujo. El orden fino es el de los tratados del XVI, ⟨por verificar⟩ para el XV.
- **Lo que sigue:** que los muros y las ventanas de la iglesia salgan de los mismos generadores (hoy los muros son hiladas
  en trozos de 3 m, sin caras ni relleno, y los arcos crecen de una pieza), y más objetos: el pilar, la bóveda, la
  armadura.

**Estado al 20-nov.** Está hecha la parte 1 y la mitad de la 2:

- **La salida de video funciona de punta a punta** (`npm run video -- e17`, `scripts/video.mjs`, `serie.html`,
  `src/serie/`). Saca los 8 segundos de prueba con la escena de hoy: 3 s de panorámico de 1443 y 5 s de acercamiento sin
  corte, de 70 m a 3,5 m de ancho, hasta el taller a la altura de los ojos. Quedan un `.mkv` sin pérdida por plano y el
  `.mp4` en `serie/salida/`, fuera de git.
- **Medidas:**
  - 300 ms por cuadro: unos 30 de dibujo y el resto de pasar los 8 MB del cuadro a Node. Con un POST eran 530 ms, y con
    una función expuesta, en base64, bajó a 300. ffmpeg no es el cuello: se lo espera 2 ms por cuadro.
  - Los 25 s del entregable saldrían en unos 4 minutos.
  - Chromium llega a 0,7–1 GB.
  - Cada plano sin pérdida pesa 35 a 50 MB, y el `.mp4` de 8 s, 5 MB.
- **Determinismo:** `npm run video -- prueba` da los mismos bytes en dos páginas y en un cuadro pedido fuera de orden. El
  primer cuadro del `.mkv` es idéntico a la foto del mismo cuadro.
- **La presión de memoria sube a aviso (2) mientras corre** y vuelve a normal a los segundos de terminar, porque el
  laptop ya anda cerca del borde con lo que tiene abierto. Por eso el criterio «sin pasar de presión 1» no se cumple, y
  el script se detiene solo en crítica (4).
- **No es el Chrome de Nico.** Es el Chromium sin pantalla que trae playwright, con `--use-angle=metal`, y así no toca la
  app de Chrome (memoria `chrome-secuestrado-por-user-data-dir`). Usa la versión más nueva que haya en
  `~/Library/Caches/ms-playwright`: hoy es la 1255, y playwright-core 1.64.1 pide la 1248.
- **Del contorno nuevo (§9.2) están los cambios 1 y 2:** la predicción por el rayo de cada píxel en perspectiva, y toda
  la tolerancia en píxeles. Faltan los ids y la regla de línea por tipo.
- **Lo que falta:**
  - three sigue en 0.160, sin subir: es lo de la etapa 0.
  - Falta la persona nueva (parte 3), la labra (4) y la luz, la coreografía y el sonido (5).
  - Al final del acercamiento el taller está vacío: el banco de Pero llega con la labra.

**El episodio 0 en el visor (23-nov).** Nico pidió no sacar más video mientras se itera, sino verlo en la web; que el
primer capítulo sean viñetas de la vida de la villa con la iglesia vieja hecha; escenas chicas de naturaleza y de gente a
lo largo de la serie; el mismo llamado a seguir la cuenta al final de cada episodio; mejorar cómo se construye la
románica; menos negro alrededor; y por qué se quiebra la iglesia, también en el taller. Quedó:

- «Video» (E) en el visor: el episodio en el cuadro de Instagram, en tiempo real, con textos, guía, luz por plano y los
  insertos del taller (§7.5). `npm run mirar` saca fotos del visor para revisarlo.
- `src/serie/vida.ts`: el viento en las copas (cada copa es su malla), el humo, las cigüeñas (una llega y se posa; dos
  pollos), los vencejos, la gente que anda con su guion, las ovejas, la lluvia y la cortina del alero.
- La tierra de alrededor, hasta 330 m, solo en los episodios.
- La románica: andamio mientras suben los muros, pares del tejado antes de las tablas, portada de tres arquivoltas sobre
  su cimbra, canecillos y los vanos de la espadaña con sus campanas.
- La grieta, según `investigacion/la-grieta.md`: un asiento junto a la puerta, en arco por las juntas, en el otoño de
  1437; las sepulturas junto a la puerta; y `src/objetos/grieta.ts` en el taller.
- El episodio, según `investigacion/la-aldea.md`: un lunes de julio de 1437 (`serie/episodios/e00-la-villa.md`).
- Después (Nico: «Mejora la vista general. El cementerio. También la vieja iglesia… se ve un poco plano»): la sierra,
  el arroyo, las eras, los palomares y las paredes de piedra en la tierra de alrededor; sepulturas con montículo, losa,
  cruz o estela (`src/serie/cementerio.ts`) y la cruz del cementerio; en la románica, zócalo, esquinas, cornisa,
  semicolumnas y canecillos del ábside, arcos de las ventanas y la cruz del hastial; enseres y carros en la villa.
- Y la regla de la serie: ficción antes que nada; fuente solo para lo que se enseña como dato (biblia, reglas 3 y 8).
- Todo a escala real (biblia, regla 4). Los árboles, de nuevo (`src/serie/arboles.ts`): siete especies, con tronco,
  ramas y copa en racimos, y las cuatro estaciones; se iteran en el taller, «Los árboles».
- El modo explicativo: los insertos, de frente y un poco desde arriba; el de la grieta, con la tierra cortada (las
  fosas, el agua que se mete, la tierra blanda y el tramo que baja). La lluvia, de nuevo (`src/serie/lluvia.ts`: miles
  de hilos inclinados en una sola malla, salpicaduras y charcos), y las piedras de las puertas: dovelas de verdad en
  las arquivoltas de la portada; en el inserto, sillares recortados al trasdós, once dovelas, chambrana e impostas.
- La prueba de Blender: el olmo hecho allá (esqueleto con Skin y copa de metabolas fundidas, en caras planas), por
  `npm run modelos` a JSON y al motor por `src/serie/modelos.ts`; tres en el taller y uno en el atrio.
- El viento (Nico: «agrega al taller viento, es importante que se muevan los árboles, agrega realidad»): cada árbol es
  su malla y se le mueven los vértices en cada cuadro (`src/serie/viento.ts`): se dobla el tronco, cabecean las ramas,
  tiemblan las hojas, en rachas que cruzan de oeste a este. En el taller y en los árboles de la villa en los episodios.
- Los personajes en el taller (`?taller=personajes`), para que Nico los mire y los iteremos: los de la biblia, cómo
  envejecen, los vecinos, y cinco poses. Siguen simples y medio rígidos, hechos por código; y rápidos de hacer.
- Primera vuelta con lo que pidió Nico («mejora las mujeres, los pelos, los niños, el caminar»):
  - **Las mujeres**: la falda acampanada hasta el suelo, la cintura fina, brazos y manos más finos, cejas más finas,
    mejillas rosadas; la saya puede ser de otro tono que el cuerpo; el pañuelo atado a la nuca, además de la toca.
  - **El pelo**: con volumen arriba; ellos con flequillo en mechones redondos; ellas partido al medio, tapando las
    orejas, con moño, trenza o melena por la espalda. Las mozas y las niñas sin tocado llevan trenza.
  - **Los niños**: la cabeza más grande para su alto (de 1/4,2 de la altura a 1 m a 1/5 cerca de 1,4 m), el cuerpo un
    poco más ancho, mejillas rosadas; las niñas con trenza y falda larga.
  - **El caminar**: cada pierna pasa algo más de la mitad del ciclo apoyada y se va hacia atrás parejo (el pie no
    patina), pisa con el talón y despega con la punta; la otra pasa por el aire con la rodilla doblada. La cadera sube
    y baja lo justo para que el pie toque el suelo, se corre hacia el pie de apoyo y gira con la pierna que avanza; los
    hombros van al revés y los brazos contra las piernas. El largo del paso sale de la altura, la ropa (con falda,
    pasos cortos) y la prisa; desde 2 m/s, corren. Lo usan el taller y los que caminan en los episodios.
- Los rostros (Nico, 23-nov: «itera los rostros, para que sean más expresivos: quizás ojos más anchos, bocas más
  definidas, narices distintas»), en el taller «Los rostros» (`?taller=rostros`):
  - **Los ojos**, más anchos, con el blanco y la niña que mira a donde se le diga, con su brillo; el párpado de arriba
    es un trazo oscuro que baja al entrecerrar y se ladea con el enojo o la pena; el de abajo sube al sonreír de verdad
    y, al reír, el ojo queda en arco. Los viejos, con el párpado algo caído; los niños, ojos más grandes.
  - **Las cejas**, un trazo curvo más grueso adentro (finas, normales o gruesas), que sube, baja, se junta o se alza
    por dentro.
  - **La boca**, con labios (los de ellas, más rojos y llenos), el hueco, los dientes de arriba y la lengua; las
    comisuras suben o bajan, se ensancha, se redondea en «o» o se tuerce a un lado.
  - **Seis narices**: de botón, recta, larga, aguileña, chata y gorda. Los de la biblia tienen la suya fija; a los
    demás les sale de su aspecto, siempre la misma. (Las narices no siguen ningún origen de los personajes.)
  - **Las caras con nombre** (`CARAS` en `src/gente/personaje.ts`): neutra, sonríe, ríe, sorpresa, enojo, pena, duda,
    miedo y sueño, y `mezclaGesto()` para pasar de una a otra; un episodio las pide por nombre.
  - Toda la cara es una sola malla por persona que se rehace en cada gesto; los que no cambian de cara en un episodio
    no cuestan nada.
- El episodio 0 con las caras nuevas («volvamos ahora al primer capítulo»): en el mercado, plano y contraplano de cerca
  (cabeza y hombros, lente de 30°): la compradora pregunta y sonríe, el hortelano del puesto le contesta, cobra y se ríe
  (vida.ts: los dos al mismo reloj); el maestro, de cerca y desde la grieta, la mira preocupado, y de espaldas la señala
  y se queda dudando. Las esperas de los guiones de `vida.ts` aceptan una cara (`cara`), con parpadeo; las caras con
  nombre suman `preocupa`, y `hablar()` mueve la boca sobre cualquiera. El episodio queda en 70 s.
- La villa entera (Nico, 24-nov: «la estructura de la villa, ¿sería realista? ¿tan pocas casas?»): no lo era; Torrelaguna
  tenía a fines del XV unas 500 casas y estaba amurallada (la-aldea.md, «Cuántas casas»). `src/serie/barrios.ts` pone,
  solo en los episodios, la cerca con cubos y cuatro puertas y unas 330 casas en manzanas alrededor de la maqueta.
- Más detalle en la plaza, el atrio y el mercado (`src/serie/mercado.ts`): el atrio de la iglesia vieja es tierra pisada,
  no pasto (un cementerio en uso, y en julio la hierba está agostada); seis puestos con lo suyo, gallinas, grano, los
  vendedores detrás (gente.ts), caminos gastados, rodadas y un abrevadero.
- Por qué se raja, otra vez (Nico, 24-nov: «no entiendo cómo estás mostrando la caída del piso. ¿Más resolución? ¿Otra
  cámara? ¿Un corte?»): el inserto se parte en tres planos. De frente, las sepulturas y el agua del alero; en corte, de
  lado (`src/objetos/asiento.ts`), la fosa más honda que el cimiento, el agua que se mete por la tierra suelta, el barro
  bajo el cimiento y el muro que baja y se ladea, con lo de antes en puntos; y de frente, más cerca, el muro que se
  parte en arco, con una junta en puntos de referencia y el hueco oscuro de la grieta. El asiento se exagera diez veces
  (antes, cuatro) y el texto lo dice. Los insertos van sobre el gris de la lluvia, no sobre negro. El episodio queda en
  79 s.
- El cementerio de la iglesia vieja (Nico, 24-nov: «está demasiado pegado a la iglesia, se ve raro; agrega detalle»):
  antes, nueve sepulturas apretadas junto a la puerta y de través; ahora, un recinto con pretil y tres entradas, las
  sepulturas en filas al sur, de este a oeste, dejando libres los pasos y unos metros junto al muro (las de los años
  1430, más cerca; la fosa de 1437, al pie del zócalo), la cruz del cementerio, cercos de cantos y un poyo contra el muro
  (`cementerioViejo`, src/serie/cementerio.ts). Los que van a misa entran por las puertas del recinto.
- Los cementerios iguales y la vista de frente (Nico, 24-nov: «la vista de frente al muro no se entiende cuando se raja.
  También hay que hacer iguales los cementerios en ambos casos»): las sepulturas son una sola lista (`tumbasViejas`, en
  cementerio.ts) que arma la maqueta y de la que los insertos toman las de su trozo, con el mismo azar; la de 1432 es la
  «más vieja» del corte y la de 1437 la fosa pegada al cimiento, abierta en el verano y enterrada antes del otoño. El
  suelo de los insertos es de tierra pisada, como el atrio. De frente, el tramo que baja va marcado en tono cálido, con
  dos flechas (en el corte, lo que baja, del mismo tono); el plano empieza quieto, para ver qué va a bajar, y después
  baja despacio. El episodio queda en 80 s.
- La cámara de la grieta, isométrica (Nico, 24-nov: «el problema es más bien la cámara, que de frente no deja ver cómo se
  mueve la tierra realmente; quizás lo mejor sería volver a una vista de 45, top-down, isométrica»): los dos planos de la
  grieta (por qué, se parte) se miran desde arriba en diagonal (35° de alto, a 45° y a 38° del muro), con el sol de lado.
  El suelo de delante es ahora un bloque de tierra de 2,5 m de hondo, con sus estratos y unas vetas oscuras, hecho de
  celdas que se deforman (grieta.ts, hunde): cuando el tramo baja, la tierra baja con él junto al muro y menos al
  alejarse, y la de debajo del cimiento se aprieta, así que las vetas se doblan. En el corte se le quita la esquina de
  delante de la puerta desde la mitad de la fosa de 1437: se ve la fosa de través, más honda que el cimiento, el agua que
  baja por ella, la tierra empapada, el cimiento que asoma (el del tramo baja; el de la puerta, no) y dos líneas de
  puntos donde estaban el suelo y el fondo del cimiento; una flecha más, en el cimiento. La sepultura de 1437 (que antes
  no se dibujaba en el inserto, solo su fosa) se ve cortada por la mitad y baja ladeada hacia el muro. Las capas que se
  pisan (la fosa, lo empapado, las vetas) llevan su escalón de profundidad fijo (aPieza), porque con el lente casi
  paralelo la cámara está a 250 m y salir unos centímetros no alcanza.
- El pueblo, al mismo detalle en todas partes (Nico, 24-nov: «mejora el detalle del pueblo; recuerda utilizar
  modularidad; la serie entera sucede en el pueblo, por lo que tiene sentido que todo tenga un nivel de detalle similar,
  y así lo usemos como escenario constante para distintos capítulos»). Había dos casas: la de la maqueta, con teja,
  postigos y soportal, y una «para de lejos» en las 330 del resto de la villa, con el tejado plano y las ventanas pintadas;
  las calles eran tierra lisa y el medio de cada manzana, un patio con algún árbol. Ahora todo sale de unas piezas
  comunes, en `src/serie/pueblo/`: la casa (una sola, con puerta sencilla, partida, de dovelas o carretera; ventanas
  bajas con alféizar, reja o postigos; la tienda abierta a la calle con su tablero, su tejadillo y lo que vende; esquinas
  de sillería, zarceras de la bodega), lo de la puerta y los corrales (pozo de cigüeñal o de polea, horno, gallinero,
  tejavana, parra, huerto, almiar, arado, trillo, colmenas, cubas, ropa tendida), las calles (huella, rodadas en las
  reales, reguera en las demás, cantos, hierba seca al pie de las paredes, guardacantones) y el corral de cada casa, entre
  tapias, con lo de su oficio (labrador, hortelano, vino, casa, pobre). Las casas de la maqueta ganaron el umbral (la
  puerta llegaba a 60 cm del suelo, sin escalón), rejas y alféizares, y las de tres filas, su corral detrás. Las puertas
  de la cerca, sus dovelas; los cubos, sus almenas; las viñas de afuera, la choza del viñadero. Y cinco edificios para
  los episodios que vienen (`oficios.ts`): la herrería de maestre Farax (la casa y, al lado, la fragua en un portal
  abierto a la calle, alto adelante para que se vea el hogar desde arriba, con el potro de herrar afuera), el horno de
  poya, la alhóndiga del grano, la sinagoga y el mesón del camino real (una manzana entera, con cuadras). Dónde está cada
  lugar y una toma para mirarlo, en `lugares.ts`; el recorrido por todos, en el visor, Video, «La villa, lugar por lugar».
  Para pagar el detalle, los árboles de lejos (las encinas de la sierra y del campo) ya no llevan los racimos de cerca, que
  se les ponían por error: la escena bajó de 3,9 a 2,9 millones de vértices con la villa entera más detallada.
- Los árboles de Blender en la villa y la cerca nueva (Nico, 24-nov: «haz commit y junta los árboles. Mejora el muro»).
  Las seis especies que faltaban (encina, chopo, almendro, olivo, pino piñonero y sauce) llegaron de la rama del hilo
  «Árboles de Blender», y los árboles de cerca de la villa ahora son esos: los de la maqueta (escalados a su alto de
  antes), los de los corrales y las encinas a menos de 40 m de la cerca; la tierra de lejos y los chopos del arroyo
  siguen siendo los del motor, que pesan la sexta parte (con todos de Blender, la villa tardaba el doble en armarse).
  La cerca, pieza a pieza (`pueblo/muralla.ts`): el lienzo en aparejo toledano, cajones de mampostería entre
  verdugadas y machones de ladrillo ⟨de trabajo: lo común en la tierra de Toledo y Madrid⟩, con el alambor al pie, el
  adarve, el antepecho y las almenas con su remate en pirámide y saeteras, y el pretil de adentro; los cubos con su
  alambor, cordón, saeteras y corona de almenas; las puertas, torres con el paso abovedado de verdad (antes, una caja
  con el hueco pintado), los arcos de dovelas, las hojas abiertas contra los costados, el matacán con el escudo afuera y
  la hornacina con la Virgen adentro; dos postigos y una escalera al adarve junto a cada puerta. En el recorrido de la
  villa, dos lugares más: la cerca por fuera y la puerta del sur desde el camino real.
- El plano de Torrelaguna (Nico, 1-dic: «¿es realista la villa?», y después «busca la vista de 1629 y rehaz el plano»).
  La cuadrícula de antes no lo era: una villa que creció sola tiene calles torcidas, de anchos distintos, y manzanas de
  todas las formas. La vista de hacia 1629 muestra el recinto entero pero de lejos, sin calles; el trazado sale de las
  calles de hoy dentro del recinto (OpenStreetMap) y de la cerca del plano de Herrera Casado (2024), calzada sobre
  ellas: 7,8 ha y 1,1 km (antes, 3,6 ha), con seis puertas con su nombre (Malacuera, Uceda, Montera, Berrueco,
  Buitrago, Santa Fe) y el postigo. `scripts/plano/trazado.py` escribe `src/serie/trazado.ts`; `barrios.ts` reparte cada
  manzana torcida en casas, tapias de corral con portón y solares por los lados que dan a la calle, con un corral detrás
  y huertas en el medio. Afuera, el arrabal de la Ontanilla al otro lado del arroyo, con la Fuente Gorda, los puentes y
  los caminos de cada puerta. Las casas, más variadas: más de un piso de tapial o adobe sin revocar, menos chimeneas.
  Salen unas 370 casas (en 1437, unas 355). La villa pesa más: 5,7 millones de vértices (antes 3,15) y tarda unos 4 s en
  armarse. Detalle en la-aldea.md, «El plano de la villa».
- El motor de casas (Nico, 1-dic: «¿las casas tienen la variabilidad y estilo correcto?»; no: una sola casa con
  interruptores, ventanas en cuadrícula, postigos pintados de colores y macetas, casi todo de cal; y después «quizás
  deberías hacer un motor procedural, generativo, de casas»). `src/serie/pueblo/casas/`: seis tipos (la casa pobre,
  la de labor, la del oficio, la de la tienda, la principal, el pajar) con sus recetas; cada casa se sortea como datos
  y se levanta con las piezas. Los huecos van donde caen, pocos y chicos; la madera, sin pintar; los muros, de tapial,
  adobe, mampostería, aparejo toledano o cal, y el piso alto a veces de entramado, en saledizo sobre canes o con
  solana; los tejados, de pendientes y tejas distintas, con limatesa en un costado libre o el hastial a la calle. El
  tipo depende de la calle (en las reales, tiendas y casas principales; en el arrabal, casas pobres y pajares). Se
  itera en el muestrario del taller (`?taller=casas`). La plaza de la maqueta sigue con la casa de antes (cambiarla
  cambia el episodio 0).
- El relieve del ladrillo (Nico, 2-dic: «las rayas horizontales se ven un poco planas… ¿un ridge?»): las verdugadas
  del aparejo toledano son hiladas que salen 6 cm del muro, con la junta metida, y los machones van dentellados; las
  mismas piezas (`pueblo/aparejo.ts`) en las casas y en la cerca.
- La vista panorámica del alba (Nico, 2-dic: «¿qué crees que le falta?»; «dale, en ese orden»):
  - la plaza pasa al motor de casas: el soportal (el bajo metido 2,3 m, el alto sobre pies derechos, o sobre columnas
    de piedra en la casa principal) y las armas del concejo pintadas son peticiones de la plaza (`Pide`, en
    `planear.ts`); las casas que no piden nada salen igual que antes;
  - el alba entra desde afuera y bajo, con su propia lente de 40°: los campos, la cerca, la villa, las lomas, la sierra
    de lejos (`sierraDeLejos`, en `villa.ts`: tres filas de cerros en arco, más pálidas cuanto más lejos, con el material
    `Lejos`, casi sin luz propia) y el cielo, y baja hasta la plaza; el episodio dura 82 s;
  - la sombra sigue a la toma (`sombraPara`, en `apariencia.ts`): antes la caja de sombras era fija, 128 m alrededor de
    la iglesia y 250 m de fondo, y con el sol bajo del alba y del ocaso se perdían casi todas las sombras largas;
  - el suelo: la calle con el medio pisado más oscuro y las rodadas, la plaza más clara, el corral más pardo con paja,
    estiércol y hierba seca; las tapias en trozos de cada dueño, de su alto y su tierra, con lomo de barro y solo una de
    cada cuatro con teja; más árboles en los corrales; tejas viejas, pardas y grises;
  - la vida del alba: tres labradores con sus mulas cargadas y el pastor con el rebaño salen por la calle del Hospital
    hacia la puerta de Uceda; el humo, una columna delgada que se tuerce con el viento.
  La villa pesa 6,35 millones de vértices (antes 5,92) y tarda unos 3,6 s en armarse.
- La grieta del muro sur (Nico, 2-dic: «mejora la rajadura… me molesta que se vea negra»): era una raya casi negra de
  3,5 cm que sobresalía 3 cm del muro, con un borde blanco detrás; lo que sobresalía se dibujaba con contorno de tinta, y
  con la luz gris de la lluvia todo se veía negro. Ahora va a ras del muro, del pardo de la piedra en sombra (dos
  tercios de su luz), con un labio más claro, más ancha arriba y fina en las puntas, desconches, ramitas y la cal caída al
  pie. En el inserto (`objetos/grieta.ts`), la raya y el hueco que se abre, pardos en vez de negros.
- Los insertos de la grieta (Nico, 2-dic: «la lluvia a veces parpadea y se ve rara»; «hay efectos de superficies en el
  mismo lugar en la muralla mirada de lado, que parpadean»):
  - la lluvia parpadeaba porque el inserto la prendía cada otoño de su reloj, y en «Por qué» ese reloj corre once años
    en tres segundos: llovía un cuadro o dos por otoño. Ahora el plano dice cuánto llueve (`lluvia`, en `plano.ts`, que
    el objeto recibe en `animar`): en «Por qué», solo desde «Y el agua del alero…»; en «Se parte», de principio a fin
    (antes paraba de golpe a media toma). Solo, el reloj del objeto sube y baja la lluvia, no la prende de golpe;
  - la lluvia ya no lleva contorno de tinta (`SIN_TINTA`, en `motor/render.ts`): los hilos de uno o dos píxeles salían
    oscuros enteros y, al caer, aparecían y desaparecían. Y casi no tiene cara a la sombra (`Kind.Agua`): se ve clara
    sobre el muro mojado; en los insertos, algo azul sobre el gris;
  - en el corte de lado (`objetos/asiento.ts`), el muro y el cimiento estaban en el mismo plano que la tierra cortada,
    y la tierra pisada de arriba también: la placa gráfica dibujaba a ratos una y a ratos la otra. Ahora lo de delante va
    unos milímetros delante (el muro y el cimiento, 12 mm; la tierra de arriba, 4; el relleno, 6 delante de la cal).
- El pasto y las calles (Nico, 3-dic, con un mapa ilustrado de referencia: «lo que más tendríamos que mejorar es la
  textura de los pastos y las calles»): eran de un color liso. Ahora el sombreador les pinta manchas en el plano, un
  ruido suave cortado en tres tonos planos de borde nítido (`Kind.PastoSerie` y `Kind.SueloSerie`, `motor/material.ts`):
  - el pasto, en tres escalas: manchas de unos 30 m de lo más verde y lo agostado, otras de 5 o 6 m encima, y las matas,
    de medio metro, más oscuras;
  - la tierra pisada (las calles, la plaza, el atrio viejo, los corrales, los caminos de afuera, las eras y el
    barbecho): manchas de 6 m de tierra más apretada y más suelta, y piedrecitas claras u oscuras de 3 a 7 cm;
  - cada escala se apaga cuando, de lejos, ya no cabe en unos cuantos píxeles, para que no hierva. La web sigue con
    `Pasto` y `Tierra`, lisos.
- Las copas de los árboles (Nico, 3-dic: «no funcionan tan bien con polígonos tan marcados… que se vean algo como la
  ilustración, con sombras y luces y un borde marcado»): se iluminaban cara por cara y cada cara de las de Blender traía
  su tono y su luz, así que se veían de triángulos. Ahora (`Kind.Copa`, `motor/material.ts`):
  - cada vértice lleva una normal suave: en los racimos del motor, la de la esfera; en las copas de Blender, el promedio
    de las de sus caras. Y se mezcla con la de la copa entera, como un elipsoide (`Bulto`, `motor/geometria.ts`), para
    que la luz caiga en la copa como en una sola masa con bultos;
  - la luz del sol va en tres bandas planas de borde nítido: lo que le da de frente, un medio tono y la sombra;
  - las copas de Blender, de un solo verde por árbol (el tono, por su giro); lo claro y lo oscuro lo pone la luz;
  - el contorno usa la misma normal suave: ya no repasa los pliegues entre caras, solo el borde de cada bulto;
  - la copa busca su sombra medio metro afuera, a lo largo de esa normal: si no, las caras del lado del sol se tapaban
    con las vecinas en el mapa de sombras y salían triángulos oscuros.
  El borde de la copa sigue siendo de polígonos (la malla de Blender tiene unas 1.700 caras); se nota menos.
- El viento en los árboles (Nico, 3-dic: «debería ser un poco más tenue y lento»): un tercio menos de vaivén, de
  cabeceo y de temblor de las hojas, y todo más lento (el vaivén, de 0,45 a 0,3 vueltas por segundo en un árbol de 10 m;
  las rachas, un tercio más lentas). La punta del olmo, con viento fuerte: va y viene unos 30 cm (antes 50) y llega a
  1,2 m en una racha (antes 1,7), a 1,1 m/s como mucho (antes 2,6) (`serie/viento.ts`).
- La tierra de lejos, la atmósfera, la fuente, las campanas y los caminos (Nico, 4-dic: «mejora el terreno a lo lejos,
  de la primera vista. Más realista y hermoso. Mejora la fuente… Las campanas, que hoy están volando. Agrega atmósfera
  para las vistas lejanas. Los caminos todavía son polígonos muy rectos»):
  - las hazas: antes, rectángulos iguales en cuadrícula hasta 330 m, de colores de primavera. Ahora un mosaico de
    parcelas torcidas que comparten sus esquinas, muchas partidas en hazas largas, con la linde de hierba entre una y otra,
    hasta 1,5 km; en los colores de julio (rastrojo, trigo sin segar, barbecho, arado, legumbre, viña), con las rayas
    del rastrojo y los surcos pintadas por el sombreador (`Kind.Campo`) y las hileras de las viñas cercanas de verdad.
    Alrededor de la cerca queda el ejido, de pasto;
  - las lomas de la sierra, con la normal de su ladera en cada vértice (`Kind.Ladera`) y las manchas del pasto: antes se
    veían de triángulos de dos verdes. La sierra de lejos, también con la luz suave y de un solo tono cada fila;
  - la atmósfera (`atmosfera`, `apariencia.ts`): lo que queda más allá de lo que mira la toma se aclara hacia el color del
    cielo, de forma exponencial (a un kilómetro, algo más de un tercio; hasta el 80 %), y el contorno se apaga con ella;
    la sierra de lejos toma la mitad. Los insertos, sin;
  - la fuente de la plaza (`pueblo/fuente.ts`): un pilón ochavado de losas con brocal, sobre grada y enlosado; el pilar
    con cuatro mascarones y caños de bronce, cornisa, remate con bola y cruz de hierro; los chorros en arco y las ondas
    donde caen (se mueven: `fluir`); el rebosadero al abrevadero, la reguera empedrada al sumidero y la tierra mojada
    alrededor. El abrevadero de antes (una caja maciza, con el agua adentro, que no se veía) es ahora el suyo. La mujer
    que va por agua llega al caño del sur rodeándolo;
  - las campanas de la espadaña colgaban del aire: ahora cuelgan de su yugo de madera con abrazaderas, que voltea con
    ellas sobre dos gorrones metidos en las jambas;
  - los caminos son líneas (`pueblo/caminos.ts`): sin geometría, se hornean en un campo de distancias (8 cm en la
    maqueta, 50 cm en todo) y el sombreador los pinta sobre el pasto, las hazas y la tierra pisada, con el borde torcido
    por ruido en dos escalas; donde se juntan se funden. Sobre el pasto llevan una orilla de hierba pisada y seca. Así
    están las calles (su medio y las rodadas), los pasos de la plaza, el camino gastado del atrio (que ahora sigue por el
    pasto hasta la calle del sur), la calle del sur, el camino de la cantera y los que salen de las puertas. La reguera
    de las calles comunes, que no cabe en la textura gruesa, ya no se dibuja. Es la técnica de los caminos de los juegos
    de mundo abierto: la distancia a la línea horneada en una textura de mezcla, con ruido en el borde.
- El borde entre el pasto y el suelo de la iglesia (Nico, 4-dic: «se nota demasiado… me imagino son polígonos distintos
  que tienen bordes marcados»): lo era. El atrio de tierra y el cementerio eran cajas sobre el pasto, de borde recto, y
  sus costados de 2 a 4 cm el contorno los repasaba como un pliegue. Ahora son suelos de tierra pintados sobre el pasto
  (`tierra`, `pueblo/caminos.ts`): un polígono con huecos y su color, que el sombreador pinta con el borde torcido y una
  orilla de hierba pisada, como los caminos; donde dos se tocan, el borde entre sus colores también se tuerce. El atrio
  deja un hueco con la iglesia y una franja de hierba al pie de sus muros (antes, cuatro tiras de pasto) y ya no
  depende del año: se ve siempre. La plaza es una cara plana a 4 cm, sin costados. Y el agujero del suelo de la villa
  donde va la maqueta tiene el borde torcido: la tierra de la villa entra en el pasto entre 30 cm y casi 2 m.
- La sierra, el país de lejos y el monte (Nico, 4-dic, con una foto aérea de lomas y cielo de fondo: «la composición de
  las montañas es un poco falsa (serían demasiado altas?), y el borde de esos polígonos es falso. Por alguna razón se
  ven blancos los triángulos. La vegetación no parece tan realista»):
  - los triángulos blancos: la sierra (`Kind.Lejos`) y el agua caían en el dibujo de la dovela, que es de las piezas con
    tamaño; sin tamaño, su junta salía en todas partes (de ahí su 0,8) menos en el borde de cada triángulo, donde las
    derivadas (`fwidth`) de este GPU saltan. El agua tiene ahora su 0,8 propio. Y la lección: en las mallas de triángulos
    chicos (el país, las lomas, las hazas), el dibujo mide el píxel sin derivadas, por la distancia (`vPie`);
  - la sierra eran tres filas de cerros a 2-5 km, como bambalinas sobre un llano vacío, de un color cada una, con un
    perfil de tramos de un grado. Las alturas no estaban tan lejos de las de verdad (desde Torrelaguna, la Cabrera
    sube unos 4°); lo falso era todo lo demás. Ahora es el país de lejos (`serie/pais.ts`): una malla polar de alturas,
    del borde de la tierra de alrededor hasta 60 km, a la distancia de verdad: la campiña ondulada, el piedemonte que
    sube al noroeste, la sierra de la Cabrera a 10 km (unos 500 m sobre la villa, algo menos que la real, con su
    cresta en canchos), Somosierra detrás, el Guadarrama al oeste a 40 km, el cerro de San Pedro y la cuesta de los
    páramos al este; con la curva de la tierra. Encima, el sombreador pinta el monte de encinas (manchas, más en las
    laderas, de copas que de cerca se ven una a una), las hazas (parcelas partidas en hazas, en los colores de julio,
    con su linde) y el granito arriba en la sierra;
  - la atmósfera, en dos partes: la de cerca (en cientos de metros, hasta el 15 %) y la de los kilómetros, hacia un azul
    más oscuro que el cielo (los montes lejanos se ven azules contra el cielo, no se borran en él): la Cabrera queda a
    algo más de la mitad, el Guadarrama casi del color del cielo;
  - el monte (`serie/monte.ts`): antes, una encina por cuadro de 15 m en las lomas, todas iguales y parejas, como un
    vivero. Ahora en manchas: cerradas en el medio, de encinas de monte (copa ancha y baja, oscura, sin tronco a la
    vista), y abiertas en la orilla, la dehesa de encinas sueltas con su tronco; entre una mancha y otra, el pasto
    agostado de julio (las lomas eran verdes de primavera), más oscuro debajo del monte, y matas de jara, retama y
    cantueso, más en la orilla. Las cinco manchas del llano, también así.
- La cerca (Nico, 4-dic: «la muralla no se ve tan bien. ¿Realmente se veían con los listones cruzados tan marcados?
  ¿Está bien su escala? ¿Habría vegetación a su alrededor? ¿Enredaderas?»): no. Iba de aparejo toledano de trabajo,
  cajones de mampostería entre verdugadas de tres hiladas que salían 6 cm y machones cada 2,6 m, de un ladrillo
  anaranjado: un enrejado de listones. La de Torrelaguna (el torreón de la Montera, fines del XIV: Gil Crespo 2013) es
  de mampuestos grandes con verdugadas de dos hiladas, sin machones, y en el XV las verdugadas van cada unos 110 cm.
  Ahora: la mampostería pintada en hiladas toscas, cada piedra de su tono (`Kind.Mamposteria`), con la humedad al pie;
  cinco verdugadas de dos hiladas que salen 3 cm, de ladrillo gastado; los mechinales del andamio sobre algunas; las
  almenas más anchas y altas, con su vano más angosto (eran dientes chicos). Y lo verde, de trabajo: la hiedra en
  manchas, más en los tramos que miran al norte; zarzas, jaras y retamas al pie, por fuera, a trechos; el jaramago, la
  valeriana, la alcaparra y alguna higuera chica en las juntas, y el jaramago entre las almenas. El alto (6,2 m al
  adarve, unos 8,5 hasta las almenas) queda: no hay dato del de Torrelaguna.
- El pie de la cerca (Nico, 4-dic: «¿se vería realmente así el borde entre el piso y la muralla?»): no. El pasto verde
  llegaba parejo hasta el alambor y lo cortaba en una raya recta. Al pie de un muro así no crece el pasto (el agua que
  cae del muro, lo que se desmorona, la gente y el ganado que pasan por la ronda): ahora, por fuera, una franja de
  tierra de 2 a 5 m, de ancho desparejo y borde torcido, con su orilla de hierba pisada, más oscura y húmeda pegada a
  la piedra y alrededor de cada cubo (`pieDeLaCerca`, `pueblo/muralla.ts`, con los caminos de `pueblo/caminos.ts`), y
  piedras caídas entre las matas.
- Los rieles y los bordes rectos (Nico, 4-dic, con el plano del campo: «¿por qué se ven esos rieles en el camino? El
  límite entre la tierra y el pasto es demasiado recto»):
  - las rodadas eran dos rayas oscuras de 18 cm, parejas, a 75 cm del eje: rieles. Ahora son huellas de 20 a 40 cm que
    ondean, más marcadas en unos tramos que en otros y apenas más oscuras que el camino (`caminos`, `material.ts`);
  - el borde de los caminos y de los suelos se torcía solo en chico (ondas de 2,6 m), y seguía la recta de la línea o
    del polígono. Ahora también en grande: los caminos, unos 35 cm en ondas de unos 9 m (en el sombreador); los suelos
    pintados (el atrio, el cementerio), hasta unos 2 m en ondas de 15 a 40 m, horneado en su campo de distancias (el
    mismo torcido para todos, para que los que se tocan sigan juntos; los huecos, como la iglesia, sin torcer:
    `torcer`, `pueblo/caminos.ts`); y el borde del suelo de la villa contra el pasto de la maqueta entra hasta casi 5 m,
    en ondas de 35, 12 y 4 m (`orillaDe`, `barrios.ts`; antes, hasta 2 m en ondas de 2);
  - las manchas de hierba agostada del atrio eran cilindros de siete lados, y se veían heptágonos: ahora son caras
    planas de borde torcido, sin costados (`manchaChata`, `mercado.ts`).
- El alba del prólogo (Nico, 4-dic: «¿cómo crees que se podría manejar en general esta vista?»; entre tres versiones,
  «la C»). Todo pesaba lo mismo, la luz era de media mañana y el cielo, una franja de un color con los rótulos sobre las
  lomas. Ahora el plano se arma en cuatro planos de claridad, con una receta de cielo, aire y luz que cualquier plano
  puede pedir en su luz (`apariencia.ts`, `atmosfera`):
  - el cielo en degradé (una cúpula detrás de todo): azul arriba, el horizonte cálido del lado del sol y, del lado
    contrario, la franja rosa del alba y la sombra de la tierra; lo de lejos se aclara hacia el color de ese horizonte;
  - la neblina baja, a ras del suelo en el llano, de la que salen las lomas y la sierra;
  - el sol a 7°, cálido, con poco cielo de relleno, y la sombra que abarca toda la villa: las calles en sombra larga, los
    tejados y las fachadas al este encendidos (y la sombra se separa del suelo lo que mide un píxel de su mapa, para
    que con el sol bajo el suelo no se sombree en rayas: en todos los planos);
  - el encuadre: la cámara arranca baja y casi de frente, con el horizonte a un tercio desde arriba; el título cae sobre
    el cielo y la sierra, y la villa entera abajo; después baja a la plaza como antes.

- Las observaciones de Nico al mirar el prólogo entero (4-dic):
  - los árboles de las lomas, a medio kilómetro, se veían oscuros y de polígonos por su contorno: en los episodios el
    contorno de lo lejano se apaga del todo (de 150 a 450 m detrás de donde empieza la atmósfera; la web no cambia), y
    las copas de lejos se iluminan casi como una sola masa (k 0,8; con 0,5 cada racimo de veinte caras se veía de
    polígonos); las encinas de monte, algo más claras;
  - los chopos del arroyo, en el plano de las cigüeñas, parecían todos ladeados para el mismo lado y de polígonos: era
    el borde entre la luz y la sombra de las bandas, una diagonal lisa que cruzaba todas las copas igual, y los racimos
    de veinte caras, todos derechos. Ahora, de los 50 a los 160 m ese borde se quiebra en matas de un metro
    (`copaLejos`, material.ts), los racimos de lejos van algo volcados cada uno a su lado, y los chopos, también de
    lejos, con los de ochenta caras; de cerca, las copas como siempre;
  - el alba dura la mitad más (10,5 s): la cámara baja despacio. El episodio dura ahora 86 s;
  - la gente que espera pasa de una pose a la otra en 0,45 s, también la cara y hacia dónde mira (`mover`, vida.ts):
    el brazo del hortelano saltaba al empezar cada espera; la que compra señala y después compra en dos esperas. Dentro
    de una misma espera, lo que cambiaba de golpe ahora pasa en 0,3 a 0,4 s: el brazo de Lope al señalar (en el plano
    de cerca aparecía de un cuadro al otro), el del cura, y las caras del hortelano y de Lope. El plano del hortelano va
    de los 12,3 a los 14,7 s de su guion: contesta, cobra y termina sonriendo, quieto, y corta antes de que le dé lo
    suyo (al darle cambiaba de pose justo antes del corte); y su cámara solo se acerca, sin girar: girando, metía por
    arriba del cuadro la cabeza de ella, que está entre la cámara y él;
  - las ovejas: el vellón de bultos redondos con la luz de las copas (antes, un icosaedro de veinte caras), la cabeza
    redonda con orejas y patas finas; bajan a pastar y suben la cabeza de a poco (antes, de un cuadro al otro, y
    saltaban) y al andar apenas se mecen (antes rebotaban);
  - la cigüeña que llega al nido se queda un momento en el aire, medio metro sobre el nido y ya girada hacia donde va a
    mirar, y ahí se cambia por la de pie, que trae las alas abiertas, baja aleteando y las pliega; al salir, al revés
    (antes se cambiaba en el nido, de un cuadro al otro, por otra más chica y mirando a otro lado). El crotoreo ya no
    salta al empezar ni al terminar. En el video exportado, cuadro a cuadro, no queda otro salto en ese plano (las
    campanas voltean parejo): lo que se ve a saltos en el visor es el navegador, que con la máquina cargada no alcanza
    a dibujar treinta cuadros por segundo;
  - maestre Lope, el cura y Pero aparecían de la nada en medio del plano de la grieta (el año de ese plano pasaba por
    el de su llegada): ahora están desde el plano siguiente. La sepultura de 1437 estaba casi en la jamba de la puerta:
    ahora a un metro de ella, pegada al zócalo bajo el tramo que se asienta;
  - la grieta sigue las juntas de la sillería: sube a 45° por una junta vertical y media pieza por la de lecho, del
    arranque del arco de la puerta hasta 2 m más arriba, y baja al zócalo en escalera y después en zigzag (antes, un
    arco alto y angosto de escalones de 13 cm que cortaban las piedras); el inserto, con el mismo arco;
  - en el corte, el relleno del muro y el cimiento con el dibujo de la mampostería (antes, de tierra con estratos y
    piedritas sueltas); las flechas, planas, de almagre, con la punta de lengüeta y dos plumas (`objetos/flecha.ts`);
  - el llamado: arriba el nombre de la cuenta, Valdeara (Nico, 5-dic), y debajo «Sigue la cuenta para ver cómo se
    construyó una catedral del siglo XV» (`textos-comunes.md`); el título se achica si no cabe.
- El visor reordenado (Nico, 5-dic: «ordena todo lo que tenemos en los Artifacts en uno solo… que sea fácil entregar
  feedback, y que sea rápido de generar los distintos elementos»): un solo Artifact, «Taller de Valdeara», con cuatro
  secciones —Piezas (una cosa sola, del catálogo de `src/catalogo/`, que se arma en un momento), Episodios (plano por
  plano), La obra y Revisiones (las páginas de revisión de antes, ahora en `serie/revisiones/`)— y «Comentar», anclado a
  lo que se mira. La iglesia se arma solo al entrar a la obra o a los episodios. Los animales salieron de `vida.ts` a
  `serie/animales.ts`, las luces de `e0.ts` a `serie/luces.ts`, las poses de muestra a `gente/poses.ts` y los vecinos
  a `gente/vecinos.ts`, para que «Piezas» los muestre sin armar la villa; los episodios salen igual.

### 10.3 Qué se aprovecha y qué se reescribe

| Archivo | Qué pasa |
|---|---|
| `nico/proyectos/iglesia/src/motor/material.ts` | Se queda `pat()` (juntas, teja, vidriera, pizarra) y la idea de apagar el dibujo cuando se vuelve más fino que unos píxeles. Se reescribe la parte de vértice: los tiempos pasan a la CPU y entra la geomorfosis. |
| `nico/proyectos/iglesia/src/motor/render.ts` | Se quedan la tinta y la luz. Se reescribe la prueba de borde; entran la pasada de ids, el supermuestreo del color y las sombras por plano. |
| `nico/proyectos/iglesia/src/motor/geometria.ts` | Se quedan `beam`, `archPts`, `P`, `placeShape`, `RIBG` y `Mx`. `Builder` se reescribe con arreglos tipados e índices. |
| `nico/proyectos/iglesia/src/motor/util.ts` | Se queda. Lo nuevo no usa el azar global `rnd`. |
| `nico/proyectos/iglesia/src/obra/muros.ts` | `wall()` y `cutIv` son la base del despiece de muros. |
| `nico/proyectos/iglesia/src/obra/bovedas.ts` | `vaultGen` se reemplaza por la red de nervios; se aprovechan `ribLine` (el enjarje) y `haunchFill`. |
| `nico/proyectos/iglesia/src/obra/armadura.ts` | Casi entero: pasa a producir fichas en vez de escribir en la malla. |
| `nico/proyectos/iglesia/src/obra/cimbra.ts`, `andamios.ts` | Pasan a provisionales del catálogo. |
| `nico/proyectos/iglesia/src/obra/calendario.ts` | Lo reemplaza el plan de obra; su orden queda como prioridad. |
| `nico/proyectos/iglesia/src/gente/persona.ts` | Se reescribe. `pose()` queda como capa base de la gente lejana. |
| `nico/proyectos/iglesia/src/gente/acciones.ts` | Su forma (acciones sin estado) es la de la biblioteca nueva. |
| `nico/proyectos/iglesia/src/cerca/guion.ts` | Pasa casi igual al guion de episodio. |
| `nico/proyectos/iglesia/src/cerca/detalle.ts` | `Encuadre` y `Rotulo` pasan a cámara y rótulo de plano. |
| `nico/proyectos/iglesia/src/cerca/sillar.ts`, `boveda.ts`, `tejado.ts` | La coreografía se reescribe en el formato nuevo. Su orden, sus pasos y sus fuentes son contenido para episodios. |
| `nico/proyectos/iglesia/src/vida/grua.ts` | La tenaza, la soga y la polea pasan al cabrestante, una máquina con su esqueleto. La rueda de pisar no entra a la serie hasta verificarla (regla 7 de la biblia). |
| `nico/proyectos/iglesia/src/textos.ts` | `FUENTES` y los pasos sirven para los guiones y los textos de cada episodio. |
| `nico/proyectos/iglesia/src/camara.ts` | Queda para la web. El video tiene su cámara. |
| `nico/proyectos/iglesia/scripts/capturar.sh`, `comparar.py` | Quedan para la web. El video tiene su propia prueba. |

### 10.4 Riesgos

| Riesgo | Qué hacer |
|---|---|
| La labra se ve sucia: demasiadas facetas chicas | Marcas regulares y pocas facetas grandes; regla de línea; luz rasante. Se decide en la etapa 1, antes de construir el resto. |
| El Mac se queda sin memoria al sacar el video | Supermuestreo al doble y no al triple; acumulación en vez de más resolución; un plano a la vez; corte por presión de memoria; nada más pesado abierto. |
| Las manos y la IK se ven tiesas | Poses clave con nombre por acción, más simples que realistas; si no alcanza, un editor chico de poses en el visor. |
| Se nota el cambio de nivel en un acercamiento | Error en píxeles, geomorfosis y fundido. La gente se prueba en la etapa 1; un muro, al empezar la etapa 2. |
| Lo que se enseña tiene que tener fuente (regla 3 de la biblia) | Cada tipo de pieza y cada acción lleva su fuente o la marca ⟨por verificar⟩, y el revisor no deja pasar un episodio que enseñe algo sin fuente. Se contrasta antes de publicar cada episodio, no antes de construir. |
| El catálogo crece sin fin | Se construye lo que pide el próximo episodio; el modelo es general, el contenido va por partes. |
| Instagram ensucia el color de las líneas | Contorno de 2 px o más; prueba con un video subido en la etapa 1. |
| Subir de versión de three rompe algo de la web | Se hace al principio, sola, con las 23 capturas comparadas. |
| La producción cuesta más de lo que da gusto | Un episodio tiene que salir en días, no en semanas: el guion en código, el revisor y el visor son para eso. A un episodio por semana (biblia), cada uno tiene de 2 a 5 días. |

---

## 11. Decisiones que le tocan a Nico

Las de la serie (nombre de la villa y de la cuenta, texto o voz, idioma, ritmo) están en la biblia. Estas son las de la
construcción.

**El 20-nov Nico dijo «dale» a «El sillar de Pero».** Las diez recomendaciones de abajo quedan como decisión de
trabajo. Las que se ven (la proporción de la cabeza, la cara, los colores) se le muestran en los primeros cuadros antes
de fijarlas.

1. **Cuadros por segundo.** 30 o 60. **Recomiendo 30:** la mitad del tiempo de render, y en un teléfono, con
   movimientos suaves, no se nota. Instagram acepta 60 pero no está claro que lo muestre así; si importa, se prueba con
   un video.
2. **Proporciones de la gente.** Las tres tienen la altura real: cabeza de 1/7,5 (como una persona), de 1/5,5 (dibujo
   animado moderado) o de 1/3,5 (como hoy). **Recomiendo 1/5,5:** se sigue leyendo de lejos y las manos y la cara se
   pueden mostrar de cerca sin que parezca un muñeco.
3. **La cara.** Ojos de punto, cejas y boca con formas, sin contorno, o una cara más dibujada (nariz y boca con línea).
   **Recomiendo la primera**, y probar las dos en el primer entregable. Si la serie va con texto en pantalla y sin
   diálogo, como recomienda la biblia para el piloto, la boca sincronizada con una voz no hace falta al principio.
4. **Isométrica o perspectiva** (la biblia lo deja aquí). **Recomiendo** el panorámico casi ortográfico, que se ve como
   la isométrica de hoy y deja entrar sin cortar; la cuadrilla en teleobjetivo; el cercano y el detalle en perspectiva
   normal (7.1).
5. **El tamaño de los sillares.** Despiece a tamaño real (hiladas de 30 a 45 cm, piezas de 100 a 400 kg) o como hoy
   (60 cm, unos 800 kg). **Recomiendo el real**, con las medidas de la iglesia modelo. Al lado de la gente a escala real,
   los de hoy se ven gigantes.
6. **Los colores de los personajes.** **Recomiendo** tomarlos de la variante Latte de Catppuccin (5.4), más saturada,
   y separar por silueta los pares que se confunden de lejos (Pero y Gonzalo, Samuel y Diego).
7. **Textos y rótulos.** Dibujados en el cuadro por el render, con los colores Catppuccin y Alegreya, o puestos
   después en un editor. **Recomiendo en el cuadro:** cada episodio sale entero de una orden, y si cambia una pieza el
   rótulo la sigue.
8. **Sonido.** Pista automática de golpes y ambiente, más la música en un editor, o todo en un editor. **Recomiendo la
   pista automática como base**, con la música aparte.
9. **La pieza web.** Migrarla al catálogo o dejarla como está. **Recomiendo dejarla** hasta que el catálogo cubra la
   iglesia modelo; entonces se decide.
10. **El primer entregable.** **Recomiendo «El sillar de Pero»** como está en 10.2: panorámico a escala real, el
    acercamiento hasta el taller y el detalle de la labra, con sonido, en unas 3 semanas. Lo que salga de ahí (si la
    labra se ve limpia, si el acercamiento no salta, si el Mac aguanta) decide si sigue la etapa 2 tal como está.
