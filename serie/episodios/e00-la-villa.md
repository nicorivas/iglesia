# Episodio 0: La villa

El prólogo de la biblia y el primer video de la cuenta. Presenta el lugar antes de la obra: un lunes de julio de 1437,
del alba al anochecer, en viñetas de la vida de todos los días, con la iglesia románica ya vieja. Ese otoño, con las
lluvias, la iglesia se raja; un inserto del taller muestra por qué, y llaman a maestre Lope, de Toledo, a que la vea
(el que después trazará la iglesia nueva; Nico, 4-dic). Cierra con el
llamado a seguir la cuenta. Lo decidió Nico el 23-nov: «mejor que el primer capítulo sea una serie de viñetas de la vida
cotidiana de la aldea, con la iglesia antigua ya construida», y después «¿por qué se quiebra la iglesia?».

- **Para mirarlo:** en el visor, «Video» (E), o directo en `visor.html?video=e0`. Corre en tiempo real en el cuadro de
  Instagram, con sus textos; «Guía» (G) pone encima la interfaz de la app; «Enlace» copia la dirección del segundo que
  se está mirando.
- **Para sacarlo en video**, cuando esté listo: `npm run video -- e0` (unos 8 minutos). Para iterar no hace falta.
- **El código:** `src/serie/e0.ts` (las viñetas, la luz y la cámara; los textos, en `e00-textos.md`), `src/serie/vida.ts` (la gente que
  anda, el viento, el humo, los pájaros, la lluvia, las ovejas) y `src/objetos/grieta.ts` (el inserto, que también se
  mira solo en el taller, «Por qué se raja la iglesia vieja»).
- **Las fuentes:** `serie/investigacion/la-aldea.md` (las viñetas, su §5) y `serie/investigacion/la-grieta.md` (la
  causa y cómo se ve, su §4).
- **Dura 86 s**, veintiséis más que el tope de la biblia (el plano y contraplano del mercado y el maestro de cerca, del
  23-nov; el porqué en tres planos, del 24-nov; el alba, dos segundos más larga desde el 2-dic, para entrar desde afuera
  con el horizonte, y otros tres y medio desde el 4-dic, para que la cámara baje despacio). Si sobra, se puede quitar la fuente (5 s) o el campo (5 s).

## El guion

| Segundo | Viñeta | Qué se ve | Respaldo |
|---|---|---|---|---|
| 0–10,5 | El alba | Desde afuera y bajo, la villa entera en su tierra: los campos, la cerca, los tejados, la iglesia chica en medio, las lomas con encinas, la sierra de lejos y el cielo; con luz de amanecer, que deja las sombras largas, y el humo de los hogares. La cámara entra por encima de la cerca y baja hasta la plaza; por la calle del Hospital salen los labradores con sus mulas, y el pastor con el rebaño. | |
| 10,5–15 | El olmo | El olmo con el viento y dos niños que se persiguen alrededor. | el olmo, sin fuente: va de fondo, no se enseña (*aldea*) |
| 15–18,4 | El mercado | Una mujer cruza la plaza y llega al puesto del toldo rojo; el hortelano levanta la vista. | mercado franco los lunes, 1407 [jarama2001] |
| 18,4–21 | La compra | De cerca, de tres cuartos: ella señala, pregunta y sonríe. | |
| 21–23,4 | El hortelano | Contraplano: él le contesta, cobra, le da lo suyo y se ríe. | |
| 23,4–28,4 | La fuente | Una mujer llega a la fuente a buscar agua; otros pasan. | no se lava en la fuente [delval2008] |
| 28,4–33,4 | El campo | Un pastor y sus ovejas por el camino, entre el trigo y las viñas. | cereal y viña [cantera1982]; el ganado pesaba poco: las ovejas, pocas |
| 33,4–38,9 | Las cigüeñas | El mediodía: tañen las campanas, balanceándose; en el nido, con dos pollos, llega la otra cigüeña y crotoran. | [cordoba961], [covarrubias1611] |
| 38,9–43,9 | El atrio | Las sepulturas junto a la puerta sur, con sus cruces; una recién cavada. | treinta pasadas alrededor, por las Partidas [cayetano1994] |
| 43,9–48,9 | El anochecer | La villa con luz de ocaso, y la iglesia chica en medio. | «la estrechura de la eglesia», Segovia 1446-1447 [bartolome1995] |
| 48,9–54,9 | La grieta | Llueve. La cámara baja al muro sur; la grieta nace en el arranque de la portada y sube en escalera. | cómo se ve un asiento [cazzani2017]; la grieta es inventada |
| 54,9–61,1 | Por qué | El inserto, desde arriba en diagonal (isométrica), sobre el gris de la lluvia: un bloque de tierra con las sepulturas junto a la puerta y, en un otoño de lluvias, el agua del alero que les cae encima. | el agua [bartolome1995]; la unión con las sepulturas, criterio |
| 61,1–69,3 | Cede | En corte, de lado (objetos/asiento.ts): el muro y su cimiento, la fosa pegada y más honda; el agua se mete por la tierra suelta y empapa la de debajo del cimiento; la tierra cede, el muro baja y se ladea (diez veces más), y lo de antes queda en puntos. | cómo asienta [cazzani2017]; la fosa más honda, criterio |
| 69,3–74,7 | Se parte | Desde arriba en diagonal, más cerca, con la esquina de tierra de delante de la puerta quitada: se ve la fosa de 1437 cortada de través, más honda que el cimiento, y la tierra empapada de debajo. Primero quieto, con el tramo que va a bajar marcado en tono cálido (como en el corte) y tres flechas (dos en el muro, una en el cimiento); después baja entero (diez veces más): la tierra de debajo se aprieta y sus vetas se doblan, el suelo de delante y la sepultura bajan con el muro, y el muro se parte en arco por las juntas. Líneas de puntos: dónde estaban el suelo y el fondo del cimiento. | [cazzani2017] |
| 74,7–77,3 | El maestro | Llueve. De cerca y desde arriba (desde la grieta): maestre Lope, con su aspecto de la biblia, la mira, preocupado. | «que traxiessen maestros que la veyessen» [bartolome1995] |
| 77,3–80,7 | La señala | De espaldas, frente al muro: la señala, dice algo y se queda dudando, con las manos atrás. | |
| 80,7–85,2 | El llamado | Lo mismo, con la tarjeta. | |

## Quién es quién

Los textos no los nombran, pero la gente del prólogo es la de la biblia, con su aspecto (`src/serie/vida.ts`), para que
vuelva más adelante: los dos niños del olmo son Pero, de 11 años, y Catalina, de 5, que se casan en 1452; la que compra
en el puesto es la madre de Pero, viuda; al mediodía, ella y Pero están junto a la sepultura del padre, la de 1432,
delante del tramo que se raja; con la lluvia, don Fernando, el cura, le muestra la grieta a maestre Lope, y Pero mira
de lejos. Fuera de los años del prólogo, en el visor, son vecinos cualquiera.

## Los textos

**Se editan en `e00-textos.md`**, plano por plano (y el llamado, igual para todos los episodios, en
`textos-comunes.md`): el video los lee de ahí, y al guardar el visor se recarga con lo nuevo (Nico, 4-dic: «quiero
poder editarlos fácilmente»). Por eso no están en la tabla de arriba.

Dicen lo que se ve en cada plano, en presente y con su sujeto, sin comentarlo (Nico, 4-dic: «tienen que tener algo así
como un aspecto naturalista, o realista: describir lo que pasa»). Los planos de diálogo (la compra y el hortelano) y el
del maestro que señala van sin texto. Y no tapan lo que se muestra (Nico, 4-dic: «unos tapan la iglesia completamente en
un caso»): el año, más chico (de 150 px a 92), y la línea abajo, como un subtítulo, sobre lo que tapa Instagram; en la
fuente, las cigüeñas y el atrio, arriba bajo el año, porque lo que importa está abajo. En los insertos, sin año, arriba.
El corte y el desde arriba del final del porqué miran más abajo, para que el cimiento y la fosa no caigan bajo lo que
tapa la app. La tarjeta del llamado va arriba, en el lugar del año, y el plano del maestro baja lo mirado para que no
tape la grieta.

## El llamado

Al final de todos los episodios va la misma tarjeta (`LLAMADO` en `src/serie/cuadro.ts`, y `conLlamado` en
`src/serie/plano.ts`): el último instante sigue cuatro segundos y medio, con la gente y la lluvia, y encima la tarjeta.
Arriba, grande, el nombre de la cuenta, Valdeara (Nico, 5-dic: el de la villa, que es el escenario de toda la serie), y
debajo «Sigue la cuenta para ver cómo se construyó una catedral del siglo XV». Los dos se escriben en
`textos-comunes.md`; si el nombre no cabe en una línea, la letra se achica.

## La luz

Cada viñeta trae su luz (`luz` del plano, con los nombres del panel «Render»): el alba, baja y fría desde el
estenordeste; la mañana; el mediodía, la elegida; el ocaso, baja y tibia desde el oesnoroeste; la lluvia, gris y sin
sol. Desde el 2-dic la sombra del sol sigue a cada toma (`sombraPara`, en `src/serie/apariencia.ts`): antes cubría
128 m alrededor de la iglesia con un fondo fijo, y con el sol bajo del alba y del ocaso se perdían casi todas las
sombras largas.

El alba es el único plano panorámico con su propia lente (40°, no la casi ortográfica de los panorámicos,
version-final.md §7.1): sin perspectiva no hay horizonte, y el alba es para decir dónde estamos.

## El texto del post (borrador)

> Prólogo: la villa.
>
> Castilla, un lunes de julio de 1437. Mercado en la plaza, trigo y viñas alrededor, cigüeñas en la espadaña y una
> iglesia de hace dos siglos que se le quedó chica a la villa. Ese otoño, con las lluvias, el muro del sur se raja.
>
> Esta cuenta va a levantar, video a video, la iglesia nueva, con la gente que la hizo.
>
> Lo cierto: la villa sigue a Torrelaguna (Madrid), que se hizo villa en 1390 y tuvo mercado franco los lunes desde
> 1407. En 1446, el visitador del obispo de Segovia recorrió las iglesias de las aldeas: muchas «se llovían», tenían
> paredes «abiertas» o «se iban a caer», y mandaba traer maestros que las vieran; algunas se derribaron para hacerlas
> «más largas» (Bonifacio Bartolomé Herrero, «Una visita pastoral a la diócesis de Segovia durante los años 1446 y
> 1447», *En la España Medieval*, 1995).
>
> Lo inventado: la villa y su gente, maestre Lope, la iglesia vieja (su forma y sus fechas son de trabajo) y la grieta.
> En la explicación de por qué se raja, la tierra se ve cortada para mirar adentro, y lo que baja el muro está
> exagerado diez veces para que se vea.

## Lo que falta

- **Comprobarlo en el teléfono:** que los textos se lean y que la interfaz no tape lo que importa.
- **El sonido:** el mercado, las cigüeñas, la lluvia. Mientras tanto, música desde la app.
- **El usuario de la cuenta en Instagram:** la cuenta se llama Valdeara (5-dic); falta ver qué usuario está libre. En
  la guía dice «valdeara», de relleno.
- **La aprobación de Nico** antes de publicar.
- **Ficción antes que nada** (Nico, 23-nov): lo que solo se ve (las campanas que se balancean, el olmo, la casa del
  concejo con su escudo, el rollo, la fuente, el puntal después de la visita del maestro) basta con que sea verosímil.
  La fuente es para lo que se enseña como dato.
- **De reserva** (*aldea* §5): la siega, la era con el trillo y los bueyes, las mujeres lavando en el arroyo, hilar a la
  puerta, el alquerque en el atrio. Piden gente con herramientas y animales que todavía no están.

## El modo explicativo

Cuando el episodio explica (un inserto del taller), la cámara mira desde arriba en diagonal, isométrica (35° de alto, a
unos 45° del muro), con el lente casi paralelo (Nico, 24-nov: «de frente no deja ver cómo se mueve la tierra
realmente»; antes, el 23-nov, de frente a 24°). Para mirar bajo el suelo, al bloque de tierra de delante se le quita una
esquina. Un corte de lado (la tierra que cede) se mira de lado. Sin año en pantalla, la línea sube a su lugar y deja libre el cuadro.
