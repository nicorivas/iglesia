# La ventana

Investigación del 22 de noviembre de 2026 para la serie (`../biblia.md`), para modelar y animar, pieza a pieza, una
ventana apuntada con tracería y vidriera en un muro de piedra: el hueco, el arco sobre su cimbra, la tracería, los
hierros y los paneles de vidrio. Sirve sobre todo al objeto de detalle `src/objetos/ventana.ts` y al episodio 60 («Las
vidrieras»). Parte de lo que ya está en `el-muro.md` (§7, «Los huecos»: los huecos se dejan al subir, cada arco pide
una cimbra y una espera) y en `la-labra.md` (plantillas y moldes), y no lo repite.

**Cómo leer.** Cada afirmación lleva entre corchetes la clave de su fuente; la lista con las URL está al final.
**✓** quiere decir que la fuente lo dice; **⟨por verificar⟩**, que no encontré quién lo respalde y no se puede enseñar
como hecho. Cuando el dato es de otro siglo, de otro reino o de otro país, se dice al lado. **(criterio)** marca lo que
es deducción mía. Las conversiones usan la vara de Burgos, 83,59 cm; su pie, 27,86 cm; su palmo (cuarta), 20,9 cm.

## Resumen

1. **Lo castellano del XV es poco y casi todo de catedral.** Hay cuentas de Toledo, León y Sevilla sobre vidrieros,
   vidrio, plomo, barras y chavetas; no encontré un levantamiento medido de una ventana de parroquia castellana del XV.
   Las medidas salen de una parroquia burgalesa (Grijalba, segunda mitad del XV), de la catedral de Sevilla, de
   contratos castellanos del XVI y de la arqueología francesa.
2. **El hueco se abría hacia adentro.** «Por la parte de dentro está Talusada, o Embajada, como comúnmente se hazen. Y
   por la parte de fuera es derecha» (Toledo, 1552) [serlio1552]. En Córdoba, «estrechos huecos abocinados»
   [garcia2009]; en Galicia, en 1540, «ventanas rasgadas de dentro e de fuera» [rodriguez1961]. La pieza de la serie
   (`iglesia.ts`) y el objeto (`ventana.ts`) hacen el hueco recto, sin derrame: hay que corregirlo.
3. **El arco iba sobre cimbra, con la clave al final.** En Toledo, en 1463, se paga aparte «la clave del cerramiento»
   de un arco [azcarate]. La clave podía ser una pieza o dos con la junta en el eje; las dos cosas eran frecuentes
   [garciaortega2012]. Para una luz de 1,4 m salen siete dovelas de 40-45 cm: tres por lado y la clave (criterio).
4. **Las cimbras de ventana tienen documento**, en Tortosa (Aragón), en 1428-1429: «posar les cendries e fer los
   bastiments dels finestratges» [lluis2011]. Cómo se apoyaban y si se aflojaban con cuñas no lo encontré en Castilla
   ⟨por verificar⟩.
5. **La espera se mide en semanas o meses, no en días.** En Tortosa, una bóveda quedó 22 días en su cimbra después de
   cerrada (1433) [lluis2011]; en Barcelona, tres meses [james1989]. Después de descimbrar, otra espera de al menos
   cuatro semanas antes de cargar el arco [james1989].
6. **La tracería se ponía de dos maneras, y las dos están documentadas.** Se hacía con el muro y hasta servía de
   cimbra al arco de la ventana [vld_meneau, ungewitter1890]. O se metía después, dejando una junta abierta bajo el arco
   [ungewitter1890]. En Notre-Dame de París se metió en ventanas ya hechas, en trece piezas [vld_meneau].
7. **El parteluz era de una pieza**, del alféizar al arranque, en el siglo XV (Eu, Normandía) [vld_meneau]. Las juntas
   de la tracería se rellenaban de plomo, con espigas; desde el XV, a veces de hueso [vld_meneau].
8. **El vidrio entraba en un rebajo** («galce») labrado en la piedra y se sujetaba con mortero [alonsoabad2005,
   brown2019]. En Torrelaguna, en 1588, los canteros tienen que dejar las «cajas para las puertas de madera y
   vedrieras» [alonso2017]. Los paneles se apoyaban en barras de hierro: en Toledo, «barras dobles de hierro que la
   aprisionaba mediante chavetas» [yuste2022]. Por fuera iba una red de alambre [nieto1997].
9. **Un panel medía de 40 a 90 cm de alto y lo que medía de ancho la luz.** En Grijalba, cada luz de 31,5 cm lleva
   cuatro paneles de 46 a 88,5 cm de alto [alonsoabad2005]. En Miraflores (Burgos), cada luz lleva «cuatro paneles
   rectangulares y una punta de lanceta lobulada» [miraflores2007]. Para nuestra ventana salen unos catorce paneles
   (criterio).
10. **Los vidrieros eran viajeros, casi siempre extranjeros, y el vidrio venía de Flandes.** En Toledo trabajaron Dolfín
    (desde 1418), Pedro Francés, Enrique Alemán (1484-1492) y Pedro Bonifacio (1492-1493) [perezsedano1914,
    nieto1997, miraflores2007]. Se pagaba por palmo de vidriera puesta [perezsedano1914, nieto1997]. Una parroquia de
    villa podía tener vidrieras con figuras en la capilla mayor: Grijalba, 1460-1490 [alonsoabad2005].

## Lo que cambia respecto a lo ya escrito

| Lo escrito | Lo que dicen las fuentes | Qué cambiar |
|---|---|---|
| `src/serie/iglesia.ts`, `ventana()`: con grueso, repite la tracería y el vidrio en la cara de adentro, del mismo tamaño que afuera, con «un marco liso» | Un solo plano de vidrio, metido en un rebajo de la tracería y las jambas [vld_fenetre, brown2019]. El hueco se abre hacia adentro: «talusada» [serlio1552], «abocinados» [garcia2009]. | Una sola tracería y un solo vidrio. Por dentro, el derrame: la boca interior más ancha y más alta que la luz, con su arco interior (§1). |
| `ventana.ts`: el hueco es un prisma recto que cruza el muro | Lo mismo | Agregar el derrame interior; por fuera, uno o dos órdenes de moldura (§1). |
| `ventana.ts`: «las jambas cruzan el grueso del muro» | En un muro de tres hojas de 1,2 m no hay piedras que lo crucen ⟨por verificar⟩ (`el-muro.md` §1). En una puerta de casa de Segovia, en 1554, sí: «tranqueros que pasen toda la pared» [contreras2025]. | Jambas de cara, trabadas con las hiladas, y piezas de derrame hacia adentro (criterio). |
| `ventana.ts`: el alféizar es «una pieza que cruza el grueso, con 25 cm de entrega a cada lado» | El alféizar tiene un talud afuera para echar el agua y un rebajo adentro que la detiene [vld_appui, Francia]. Una pieza de 1,9 × 1,2 × 0,35 m pesaría unas dos toneladas (criterio). | Dos o tres piezas: el vierteaguas de afuera, la pieza del vidrio con su rebajo y el derrame de adentro (criterio). |
| `ventana.ts`: el parteluz, «en tres tambores» | En el XV, «les meneaux verticaux sont d'une seule pièce chacun, de l'appui à la naissance des courbes» (Eu) [vld_meneau]; en Alemania, «aus hohen auf dem Haupt stehenden Stücken» [ungewitter1890]. Los de piezas por hiladas son del XII y principios del XIII [vld_meneau]. | Parteluz de una pieza, puesto de pie (criterio, con [vld_meneau]). |
| `ventana.ts`: la tracería es «una piedra calada» | En Notre-Dame, trece piezas para dos luces y un óculo en 3,4 m de ancho [vld_meneau]. | De cinco a nueve piezas para 1,4 m (§3; el número, criterio). |
| `ventana.ts`: la espera dura dos días de reloj | Semanas o meses [lluis2011, james1989]. | Un salto de tiempo; si la escena cuenta días, decirlo en el texto. |
| `ventana.ts`: la tracería, después del descimbrado; los hierros, después | Documentado como una de dos maneras [ungewitter1890, vld_meneau]. Las barras que atraviesan el parteluz se ponían al construir la ventana [brown2019]. | Se puede mantener. Las barras se empotran al poner la tracería, no al final (§3, §4). |
| `ventana.ts`: «se aflojan las cuñas» (descimbrado) y «pies derechos y cuñas» (cimbra) | Las cuñas de la cimbra no las encontré en Castilla ⟨por verificar⟩ (ya en la nota de `FUENTES`). | Se pueden dibujar, sin narrarlas como documentadas. |
| `FUENTES` y biblia, ep. 60: «vidrio de color unido con plomo» | ✓ [nieto1997, yuste2022]. Además: el vidrio se importaba [yuste2022, nieto1997]; los paneles se apoyan en barras de hierro con chavetas [yuste2022]; las vidrieras «blancas» costaban la mitad [garciacuesta1959, 1533]. | Se mantiene. Se puede agregar que el vidrio venía de Flandes y que iba en barras de hierro. |
| «Vidrieros: cortan, pintan y cuecen el vidrio» (rótulo) | ✓ [theophilus, brown2019]. No lo fabricaban: lo compraban hecho [yuste2022, nieto1997]. | Se mantiene. No mostrar a los vidrieros soplando vidrio. |

---

## 1. El hueco en el muro

### Lo que se dejaba al subir

- **El hueco y sus cajas.** En Torrelaguna, en 1588, el muro sube «dejando elexidas puertas y ventanas y cajas para las
  puertas de madera y vedrieras y rrexas», para que después «no sea menester Ronper lo echo» ✓ [alonso2017] (ya en
  *muro* §7). Las «cajas» de las vidrieras son los rebajos donde entra el vidrio (criterio, sobre la palabra; ver §4).
- **Los rebajos los labraban los canteros.** «Masons provided glazing grooves around the jambs and heads of their window
  mullions into which the stained-glass panels, made slightly wider than the visible opening, could be slotted
  directly» ✓ [brown2019, Inglaterra y Francia].
- **La traza manda.** En las condiciones de Rodrigo Gil para Vegas de Matute (Segovia, hacia 1570): «arcos y ventanas
  todo perfectamente labrado, monteado y asentado […] para la capilla mayor haya sus tres ventanas conforme a la dicha
  traza» ✓ [redondo2005]. En Sevilla hay monteas grabadas en las azoteas de la catedral, entre ellas «una ventana
  ojival», que se pasaban «a plantillas o a dibujos in situ» ✓ [ruiz2000].

### Las jambas

- **De qué se hacían.** En las puertas de casas de Segovia: en 1506, «cada pie derecho de tres pieças en que la piedra
  de en medio ha de aver su tranquero»; en 1554, «sus jambas enteras […] cada una de una pieça» y «sus tranqueros que
  pasen toda la pared» ✓ [contreras2025]. Son puertas, no ventanas de iglesia: dicen que una jamba podía ir en piezas o
  entera, y que había piezas que entraban en el muro (criterio).
- **Trabadas con las hiladas.** Que las piezas de la jamba tengan la altura de la hilada y entren alternadas, una
  larga y una corta, sigue ⟨por verificar⟩ en una ventana castellana (ya en *muro* §7). Lo que sí está: el muro sube
  hilada a hilada «sólo alterado por las embocaduras de las capillas, la apertura de algún vano de paso y las ventanas»
  ✓ [pinto2006, Sevilla, XV].
- **El rebajo va en la jamba.** El vidrio entra en un rebajo de la jamba, del parteluz y de la tracería ✓
  [brown2019, vld_fenetre]. Ese rebajo se labra en las piezas antes de asentarlas (criterio, con [alonso2017]).

### El derrame

- **Hacia adentro, lo común.** Villalpando, en su Serlio castellano (Toledo, 1552), sobre una ventana antigua:
  «Aquella ventana es labrada de dentro y de fuera: y por la parte de dentro está Talusada, o Embajada, como
  comunmente se hazen. Y por la parte de fuera es derecha» ✓ [serlio1552]. Lo leí en la edición de 1573.
- **En las parroquias.** En Córdoba (fines del XIII), los muros de las naves están «perforados con estrechos huecos
  abocinados»; los de la cabecera son «estrechos y verticales, casi saeteras» ✓ [garcia2009]. En Valladolid, en el XVI,
  «las ventanas no son grandes y, aunque continúan utilizándose con el arco apuntado, van a dominar las de medio punto
  abocinadas» ✓ [gil2021, citando a Áurea de la Morena].
- **A los dos lados.** En Santa María de Jobre (Galicia, Corona de Castilla), en 1540: «en las laderas dos ventanas
  rasgadas de dentro e de fuera» ✓ [rodriguez1961]. En San Francisco de Noya, en 1539: «dos ventanas rasgadas de ambas
  partes sin molduras» ✓ [rodriguez1961].
- **Cuánto se abría.** La única regla que encontré es de 1639, de fray Lorenzo de San Nicolás (Madrid): «El deramos
  sirve para dar mayor luz: y para que la puerta, ò ventana, no ocupe, de ordinario se les dà de ramo una quarta, ò una
  terçia, segun el gruesso de la pared» ✓ [sannicolas1639]. Se puede leer de dos maneras (criterio): que cada lado se
  abre una cuarta (unos 21 cm) o una tercia (unos 28 cm); o que se abre un cuarto o un tercio del grueso del muro. Con
  un muro de 1,25 m, las dos lecturas dan de 21 a 42 cm por lado.
- **Por fuera, las molduras.** La ventana de la nave lateral de la catedral de Sevilla, junto a la azotea, mide de
  ancho «277-251-220-202 cms (según molduras)» ✓ [ruiz2000]: de la cara de afuera al vidrio se cierra 37 cm por lado, en
  órdenes de moldura (criterio, de los números). Es una catedral; en una parroquia de labra sencilla bastan uno o dos
  órdenes (criterio).
- **El arco de adentro.** Si el hueco se abre hacia adentro, el arco también: los tratados lo llaman arco abocinado o
  capialzado. «De forma generalizada los arcos abocinados aparecen en todos los tratados y manuscritos sobre cantería»,
  y en la catedral de Sigüenza hay uno en una ventana ✓ [aranda2019]. Vandelvira (hacia 1575-1591) tiene un arco que
  «sirve quando sea de açer alguna ventana que por la parte de dentro guarde alguna boveda» ✓ [azcarate]. Las fuentes
  son del XVI. En Jobre, en 1540, la portada lleva «su capialçado de dentro» ✓ [rodriguez1961].

### El alféizar

- **Cómo echa el agua.** Viollet-le-Duc describe el alféizar gótico francés con un talud por fuera y, por dentro,
  «une feuillure intérieure qui arrête les eaux pénétrant à travers les interstices des vitraux» ✓ [vld_appui]. En
  Reims, el rebajo del alféizar «se retourne pour rejeter sur le talus extérieur […] les eaux» ✓ [vld_fenetre].
- **La palabra.** Fray Lorenzo usa «alfeiçar» para el derrame de una puerta o ventana: «el de la X. es de ramo con
  alfeiçar» ✓ [sannicolas1639]. En Segovia, en 1506, «lalfeiça que va arrimada a los dichos pies derechos», en una
  puerta ✓ [contreras2025]. «Vierteaguas» no lo encontré en un documento del XV o del XVI ⟨por verificar⟩.
- **En Castilla**, cómo era el alféizar de una ventana de iglesia del XV: ⟨por verificar⟩.

### Cuánto mide

| Dónde | Qué | Medida | Fuente |
|---|---|---|---|
| Jobre (Galicia), 1540 | luz de cada ventana, en un muro de 3,5 pies (98 cm) | «cinco pies en alto y uno de luz»: 1,4 × 0,28 m | ✓ [rodriguez1961] |
| Córdoba, parroquias (XIII) | ventanas de las naves | «estrechos huecos abocinados», sin medida | ✓ [garcia2009] |
| Grijalba (Burgos), capilla mayor, 1460-1490 | ventana central, de una luz: el vidrio | 86,5 cm de ancho, 266,5 de alto | ✓ [alonsoabad2005] |
| Grijalba | ventanas laterales, de dos luces: cada luz de vidrio | 31,5 cm de ancho, 269-275,5 de alto | ✓ [alonsoabad2005] |
| Miraflores (Burgos), iglesia real, 1484-1488 | cada luz | «un metro en su anchura por cuatro metros de alto» | ✓ [miraflores2007] |
| Sevilla, catedral, nave lateral (XV) | ancho de la ventana, de la moldura de afuera a la de adentro | 277, 251, 220, 202 cm | ✓ [ruiz2000] |
| Francia, XIV | ancho de cada luz | «de deux pieds à deux pieds et demi (0m,65 à 0m,75)» | ✓ [vld_vitrail] |
| Francia | entre parteluces | no más de «un mètre environ de vide» | ✓ [vld_fenetre] |
| Salamanca, catedral nueva, 1522 | alto de las ventanas | «veinte e cinco pies» (unos 7 m) | ✓ [azcarate, según Chueca] |
| La pieza actual (`iglesia.ts`) | nave lateral; nave alta; ábside | 1,4 × 4,0; 1,7 × 3,6; 1,6 × 9,0 m | — |
| El objeto (`ventana.ts`) | luz; muro | 1,4 m; 1,2 m | — |

- **Para una parroquia** (criterio): la ventana de Grijalba, con 0,87 m de vidrio en una luz o 0,63 m en dos, está por
  debajo de la luz de 1,4 m de la pieza; la de Sevilla, catedral, está por encima. Una iglesia de tres naves como
  Torrelaguna puede tener 1,2-1,4 m. De Torrelaguna no encontré medidas de ventanas ⟨por verificar⟩.
- **Las reglas de los tratados.** Simón García recoge de Rodrigo Gil un capítulo sobre «luzes, torres y caracoles» (cap.
  IV), que no pude leer ⟨por verificar⟩ [azcarate]. La regla que sí encontré es para casas: «El ancho de las ventanas
  de salas, o aposentos, no seran mas anchas que la cuarta parte del ancho de la sala» (cap. X, de García) ✓
  [azcarate]. Hernán Ruiz, Vandelvira y Martínez de Aranda dan la geometría del corte de los arcos abocinados, no el
  tamaño de la ventana.
- **Arriba manda el tejado.** Rodrigo Gil pide subir los muros para que «el armadura de los tejados, no embarace las
  luces» ✓ [azcarate, Simón García cap. VI]. En San Vicente de San Sebastián, en 1525, las ventanas llegan «junto
  debaxo del formalete» (el arco de la bóveda contra el muro) ✓ [tarifa2018].

---

## 2. El arco

### La cimbra

- **Quién.** Los carpinteros, con los maderos de los andamios (ya en *muro* §5) ✓ [yuste2022]. En Vegas de Matute, el
  maestro pone «carpinteros para hacer andamios y cimbras y tiros» ✓ [redondo2005, hacia 1570].
- **Cimbras de ventana.** En la catedral de Tortosa (Aragón), en 1428-1429: «per posar les cendri[es] e fer los
  bastiments dels finestratges de la curolla» ✓ [lluis2011]. Es lo más cercano que encontré a una cimbra de ventana en
  una cuenta de la Península. En Beverley (Inglaterra), en 1409, dos carpinteros cobran por hacer «fenestras et
  syntyrs» ✓ [yhd].
- **Cómo eran.** No encontré la descripción de una cimbra de ventana ⟨por verificar⟩. Rabasa piensa que la mayoría de
  las cimbras góticas «se reducirían probablemente a los cuatro palos necesarios para mantener en su lugar los camones,
  o los forros», y que «no se trataría de complejos cuchillos o cerchas, sino de tablones recortados» ✓ [rabasa2024, es
  su lectura]. Para una ventana de 1,4 m (criterio): dos tablones recortados a la curva del intradós (los camones), uno
  en cada cara del arco, unidos por tablas cortas (el forro), sobre dos pies derechos.
- **La forma la da la montea.** «Haras su cimbra segun su montea» ✓ [sannicolas1639]. Vandelvira: «esta Çimbra será
  regla general para todas las çimbras […] de arcos» ✓ [azcarate].
- **Dónde se apoyaba.** Tres cosas, ninguna de una ventana castellana del XV:
  - En el ladrillo mudéjar de Castilla, los arcos que llevan cimbra tienen en el arranque una pieza saliente, la
    «nacela»; los ciegos no, porque se levantan sobre el relleno del hueco, «como cimbra perdida» ✓ [sanchez2011]. La
    puerta de Fuentelsol, de hacia 1500, es tan baja que se podía «cimbrar con andamios apoyados directamente en el
    suelo» ✓ [sanchez2011, como interpretación].
  - Fray Lorenzo (1639), para los arcos torales: «Acostumbran algunos Maestros […] echar unos çoquetes sobre que
    assientan las cimbras […] no lo tengo por seguro», y prefiere «en las cimbras hazer sus çancas, de suerte que se
    entregue en el gruesso de la pared, y despues de quitadas maçiçando su vaciò con yeso, ò cal» ✓ [sannicolas1639].
  - Para una ventana alta, lo más simple es apoyar los pies derechos en el alféizar, que ya está puesto (criterio).
- **Las cuñas.** No encontré cuñas para bajar la cimbra en una fuente castellana ⟨por verificar⟩ (ya en la nota de
  `FUENTES`). En Albacete, en 1538, «las dichas cymbrias sean muy llenas de sus cuvetes para que los volsores de los
  dichos arcos no puedan mover» ✓ [azcarate]; qué eran los «cuvetes» no lo sé ⟨por verificar⟩.

### Los arranques

- **El enjarje, sin cimbra.** En Sevilla, el enjarje es la «porción inferior de un arco o bóveda que se erige sin
  cimbra y a hiladas horizontales, rematado en corte oblicuo para salmer de la primera dovela» ✓ [pinto2006, según
  García Salinero]. En los pilares, «la curvatura del arco no surge de momento por acumulación de dovelas sobre la
  cimbra, al formar parte de la fábrica horizontal, debiéndose cortar su borde en oblicuo. A partir del salmer los
  sillares si se asientan sobre la cimbra» ✓ [pinto2006].
- **En una ventana** (criterio, con [pinto2006]): la última hilada de cada jamba es el salmer, con la cara de arriba
  cortada en oblicuo, y la cimbra empieza ahí. En un arco de 1,4 m el salmer puede ser la primera de las siete piezas.

### Las dovelas

- **Los nombres.** En Toledo, en 1463, se paga «dela fechura de un bolsor dela chanbrana dela portada nueva […]
  esquadrado et bovado», y aparte «la clave del cerramiento dela dicha chanbrana» ✓ [azcarate]. Vandelvira: «Está
  este Arco repartido en siete partes que cada una de ellas llaman Volsor o dovela» ✓ [azcarate].
- **Con plantilla y baivel.** En Sevilla las dovelas se labran «según una plantilla para su sección, y un baivel que
  define los ángulos de los lechos» ✓ [pinto2006]. Sagredo (Toledo, 1526): «sacar una cercha o molde con el qual
  señales los dichos arcos» ✓ [azcarate]. Los moldes de Toledo ya están en *labra* §1 [yuste2022].
- **La forma del arco.** En Sevilla, el arco de la ventana medida es de «dos arcos de circunferencia de radio 276.5
  cms» para un ancho de 277 cm ✓ [ruiz2000]: cada mitad tiene el centro en el arranque contrario (el arco equilátero,
  criterio, de los números). En Córdoba se usaba un mismo radio para luces distintas, para repetir cimbras y dovelas ✓
  [garciaortega2012].
- **La clave.** En Córdoba, «las dos ramas del arco apuntado cierran en la clave», que a menudo es «de tamaño desigual
  o asimétrico» por errores de obra; la clave puede ser «una única pieza» o «dos simétricas con lecho de contacto en el
  eje de simetría del arco», y «ambas soluciones son frecuentes» ✓ [garciaortega2012, según Branner]. Fray Lorenzo
  (1639): los arcos apuntados se labran «con dos cintreles […] porque la clave, que es la piedra que và en medio, haze
  venir las juntas bien» ✓ [sannicolas1639].
- **Número impar.** «Han de ser las hiladas con que se cerraren los arcos nones» ✓ [sannicolas1639, 1639]. Vandelvira
  reparte un arco en siete dovelas ✓ [azcarate]. Las dos fuentes son del XVI y del XVII.
- **Cuántas para nuestra ventana** (criterio). En un arco equilátero, el intradós de cada mitad mide 1,047 veces la luz.
  Con dovelas de 40-45 cm de intradós, del orden de las hiladas de Córdoba, de 32-43 cm [garciaortega2012]. En Sevilla
  se midió «Largo de dovelas 52 cms», sin decir de qué arco [ruiz2000]; con esa medida, el arco de 1,4 m tendría cinco.

| Luz | Intradós total | Dovelas, contando la clave |
|---|---|---|
| 1,4 m | 2,93 m | 7 (tres por lado y la clave) |
| 1,6 m | 3,35 m | 7 u 9 |
| 1,8 m | 3,77 m | 9 |
| 2,0 m | 4,19 m | 9 u 11 |

- **El orden.** Que se asentaran desde los dos arranques a la vez no lo encontré dicho ⟨por verificar⟩; es lo lógico
  para cargar la cimbra parejo (criterio).
- **Apretar la clave.** En el manuscrito del Pseudo-Turriano (Castilla, hacia 1570): «devese labrar la clave del arco
  algo mas ancha […] hazerla entrar a fuerça […] con un maço de madera […] haze que se aprieten todas las demas del
  arco» ✓ [huerta2004]. Es del XVI. Es la única fuente que encontré para un golpe de mazo en el arco.
- **Lo que pesa** (criterio, con la dolomía de 2.527 kg/m³ de *labra* §3): una dovela de 42 cm de intradós, 35 de rosca
  y 35 de fondo, unos 140 kg.

### Las hiladas de encima

- **Llegan al arco.** En las arquerías de Córdoba, «en estos arcos van entregando las sucesivas hiladas del gran muro
  de la arcada» ✓ [garciaortega2012]: las hiladas horizontales terminan contra el trasdós del arco. Que las piezas se
  corten a la curva es lo que se ve en esos despieces (criterio).

### Descimbrar y esperar

- **Dos esperas.** James: «there were two periods of delay, one when the arches were being supported by the centring,
  and another while the voussoirs were settling after the centring had been removed and before the arches were loaded»
  ✓ [james1989]. Pasaba «over all types of openings, including windows and doors» ✓ [james1989].
- **Cuánto con la cimbra.**
  - Tortosa (Aragón), 1433, una bóveda del deambulatorio: andamio el 24 de julio, cimbra el 31, bóveda del 1 al 5 de
    agosto y «se descimbra el 27 de agosto»: 22 días después de cerrada ✓ [lluis2011].
  - Barcelona, XV: la clave de una bóveda alta se paga el 15 de marzo y el primer pago para los plementos, que esperan
    el descimbrado, es del 20 de junio: tres meses ✓ [james1989].
  - Los prácticos que consultó James: al menos tres meses con buen tiempo, hasta doce ✓ [james1989]. Fray Lorenzo:
    «no apresures tu edificio»; cada tramo nuevo «cesse hasta que esté muy bien enjuto» ✓ [sannicolas1639].
  - Para una ventana de 1,4 m (criterio): de tres semanas a tres meses. La cifra de Tortosa es de una bóveda, con
    mortero de cal y en verano.
- **Cuánto después.** «Some weeks were needed, a minimum of four and perhaps more» ✓ [james1989]. En Westminster, en
  1989, arcos rehechos con cal se dejaron seis semanas en la cimbra ✓ [james1989].
- **Cuánto baja.** En el claustro de Canterbury, los arcos se asentaron unos 15 mm en 4 m de luz ✓ [james1989]. En 1,4
  m serían unos milímetros (criterio).
- **Qué se carga y cuándo.** «Only after the mortar had been given time to compress and the arch had settled into its
  final position could the cells or the walling which rested on them, be installed» ✓ [james1989]. El muro que apoya
  en el arco espera. Las hiladas de los lados, que apoyan en las jambas, pueden subir antes (criterio).

---

## 3. La tracería

### Con la ventana o después: las dos cosas

- **Con la obra.** En Reims (mediados del XIII), aunque parece un bastidor añadido, «le tout étant cependant fait avec
  la bâtisse» ✓ [vld_meneau]. En Saint-Urbain de Troyes y en Carcassonne, los arcos de la tracería sirvieron de cimbra a
  los formeros: «circonscrivent exactement les grands arcs brisés qui ont servi de cintre pour les bander» ✓
  [vld_meneau].
- **La tracería como cimbra del arco.** Ungewitter (manual alemán de 1890-1892, sobre «die alten Werke»): si el
  parteluz se pone a la vez que el muro, «kann sogar das Masswerk als Lehrbogen für den Fensterbogen benutzt werden»,
  con cuñas de plomo («Bleikeile») entre los dos, para que el arco no cargue de más ✓ [ungewitter1890].
- **Después.** Para tracerías pesadas, «die beste Ausführung vollzieht sich dann in der Weise, dass die Pfosten und das
  Masswerk erst nachträglich nach dem Setzen des übrigen Mauerwerks eingesetzt werden, so dass oben zwischen Masswerk
  und Fensterbogen eine offene Fuge bleibt», y la tracería no se cae porque encaja en ranuras ✓ [ungewitter1890]. Es
  decir, después de que el muro se asiente.
- **Un caso real de «después».** En el claristorio de Notre-Dame de París, hacia 1225, se metió una tracería en ventanas
  de hacia 1170: se cortaron las jambas, se sacó un rango de dovelas y se armó «le châssis de pierre supérieur composé
  de deux arcs et d'un œil» ✓ [vld_meneau].
- **Lo que delata la primera manera.** «The window bars sometimes run through all the mullions […] and so must have
  been introduced during the initial construction of the window» ✓ [brown2019].
- **El arco de encima descarga.** En Reims, el arco de la ventana es un arco de descarga: se asienta, y la rosa,
  «laissée libre», queda sujeta solo por el roce, sin romperse ✓ [vld_fenetre].
- **En Castilla:** cuál de las dos se usaba ⟨por verificar⟩. Lo de Torrelaguna, que el muro deje las «cajas» para no
  «Ronper lo echo» [alonso2017], dice que la piedra quedaba lista para recibir el vidrio, no cuándo se ponía la
  tracería.

### Las piezas

- **El parteluz.** En Eu (Normandía, mediados del XV), «les meneaux verticaux sont d'une seule pièce chacun, de l'appui
  à la naissance des courbes» ✓ [vld_meneau]. En Troyes (hacia 1260), «les meneaux verticaux sont d'une pièce», de
  9,5 cm de grueso por 23 de fondo, en ventanas de 4,40 × 9,20 m ✓ [vld_meneau]. En Alemania, «aus hohen auf dem Haupt
  stehenden Stücken» (piezas altas puestas de pie, contra el lecho de cantera) ✓ [ungewitter1890]. Antes, hacia 1215, en
  Reims, iban todavía «composés d'assises» ✓ [vld_meneau].
- **Las palabras castellanas.** En Sevilla, en 1534, los vidrieros trazan «claravoias y maineles asy de piedra como de
  yesos» ✓ [nieto1997]. En Toledo, en 1493, se hacen vidrieras «para las claraboyas de las dichas ventanas» ✓
  [perezsedano1914]. En San Sebastián, en 1507, «las ventanas como están en la muestra señaladas con sus claraboyas bien
  labradas» ✓ [tarifa2018]. La claraboya parece ser la parte calada de arriba (criterio). «Parteluz» no lo encontré en
  un documento del XV ⟨por verificar⟩.
- **Cuántas piezas.** En Notre-Dame, para dos luces y un óculo: «1º de la colonnette centrale […] 2º du sommier central
  en fourche ; 3º des deux sommiers latéraux ; 4º des deux closoirs des arcs inférieurs ; 5º des quatre claveaux
  latéraux ; 6º de la clef de l'œil et de deux closoirs supérieurs, en tout treize morceaux de pierre pour une fenêtre
  de 10m,00 de haut sur 3m,40 de largeur» ✓ [vld_meneau]. En las capillas de Notre-Dame (hacia 1320), los parteluces
  «sont d'un seul morceau chacun» y la parte calada de arriba, «quinze morceaux», en 4 × 4,5 m ✓ [vld_meneau].
  Ungewitter: el conjunto entra en el arco «wie eine Holzfüllung dem Rahmen», con una unión de ranura y lengüeta «nur
  kurz, 3 — 5 cm lang, aber breit» ✓ [ungewitter1890].
- **Para 1,4 m** (criterio, con el esquema de Notre-Dame): el parteluz; un salmer central en horquilla sobre él; dos
  salmeres laterales contra las jambas; la cabeza de cada arquillo, que cierra contra el óculo; y el óculo en dos
  mitades. Son siete piezas. Si el cuadrifolio va aparte, encajado en un rebajo del óculo («rapportés en feuillure»,
  Reims [vld_meneau]), ocho.
- **Con plantillas.** Para la tracería, con un dibujo chico y «une section des meneaux, grandeur d'exécution, l'épure
  peut être faite pour couper les panneaux» (los *panneaux* son las plantillas) ✓ [vld_meneau]. En Sevilla hay monteas
  de ventanales en las azoteas ✓ [ruiz2000, ruiz2023].

### Cómo se unen

- **Juntas de plomo y espigas.** En Notre-Dame, «les joints de ce châssis de pierre […] furent coulés en plomb avec
  goujons de fer»; en Carcassonne, «ces scellements de goujons et tous les joints d'appareils sont coulés en plomb» ✓
  [vld_meneau].
- **Espigas de hueso desde el XV.** «À dater du XVe siècle, les constructeurs […] remplacèrent ces goujons de métal par
  des goujons en os de mouton ou en corne de cerf», porque el hierro se hinchaba al oxidarse y partía la piedra ✓
  [vld_meneau]. En Eu, una barra «traverse la tête de ces meneaux et maintient les sommiers de la claire-voie au moyen
  de goujons en os» ✓ [vld_meneau].
- **Las grapas.** En el XIII francés, «crampons de fer scellés au plomb», de hierro cuadrado de 2-3 cm y de 30 a 40 cm
  de largo ✓ [vld_crampon].
- **En Castilla:** espigas, grapas y plomo en la tracería de una ventana del XV ⟨por verificar⟩. En León sí hay barras
  con «fragmentos de plomo en uno de sus extremos […] para recibir las barras a la fábrica del muro» ✓ [pena2010].

---

## 4. La vidriera

### Quiénes

- **Viajeros.** «El vidriero, incluso en el caso de que tuviese taller establecido en una ciudad, era un homo viator que
  se trasladaba de catedral en catedral, de iglesia en iglesia, para buscar y realizar los encargos» ✓ [nieto1997].
  Hacia el final del XV hubo talleres en las ciudades: en Burgos, los de Arnao de Flandes el Viejo, Diego de Santillana
  y Juan de Valdivieso ✓ [nieto1997]. No encontré un vidriero con taller en una villa ⟨por verificar⟩.
- **En Toledo**, el arzobispado de la villa ✓ [perezsedano1914, miraflores2007, nieto1997]:

| Años | Quién | Qué |
|---|---|---|
| 1418-1429 | maestre Dolfín, «pintor de vidrieras», y Luis (Coutin), «probablemente también franceses» | Las del crucero. En 1429, «cada palmo se apreció en 59 maravedís, 2 dineros y medio» |
| 1459 | Pablo y Cristóbal, alemanes, con Pedro Francés | «se pusieron muchas vidrieras en la Iglesia» |
| 1458-1483 | Pedro Francés | — |
| 1484-1492 | Enrique Alemán | En 1484 se le encarga ir a Flandes a comprar el vidrio. Antes, en Sevilla (1478-1479); trabajó para el cardenal Mendoza |
| 1492-1493 | Pedro Bonifacio | En 1493, vidrieras por 193.450 maravedís, entre ellas «ocho vidrieras para las claraboyas de las dichas ventanas, con imágenes de reyes» |
| 1503 | «Troya» (Vasco de Troya) | La de la capilla de don Luis de Silva, 6.088 maravedís y medio |

- **Cuánto tardaban.** En Toledo, en la segunda mitad del XV, fray Pablo de Burgos y Pedro Alemán «repararon durante tres
  meses las vidrieras alrededor del crucero» ✓ [yuste2022].
- **Vivían en la obra.** En León, en 1441, al maestro Valdovín se le da «casa y siete cargas de trigo al año», 13
  maravedís por día de trabajo (16 en verano), «suministrándosele la leña para labrar» ✓ [nieto1997]. En Palencia, en
  1503: «Que den hierro, y hilo, y andamios y casa» ✓ [garciacuesta1959].
- **En la serie.** Para una villa del arzobispado en 1494, un vidriero de Toledo o de Burgos que viene a la obra es lo
  que respaldan las fuentes (criterio, con [nieto1997]). Que Bonifacio o Alemán trabajaran para una parroquia:
  ⟨por verificar⟩.

### El vidrio y el panel

- **El vidrio se compraba hecho.** «Casi siempre vidrio importado» ✓ [nieto1997]. En Toledo se compra en 1427 al
  mercader Gusquin de Utrech, y en la segunda mitad del XV «se mandaron traer de Flandes los vidrios de colores» ✓
  [yuste2022]. A Enrique Alemán, en 1484, se le encarga comprar en Flandes «buen vidrio, asy blanco, como azul, verde
  colorado, amarillo o prieto de la groseza que llevare la muestra» ✓ [nieto1997].
- **El grueso.** En Glastonbury (Inglaterra), los vidrios de fines del XIV y del XV miden de 1,2 a 3,8 mm, y varían
  dentro de una misma pieza ✓ [graves].
- **El taller.** Lo que sigue lo describe Teófilo, en el siglo XII, antes de la tracería y del amarillo de plata
  [theophilus]:
  1. El dibujo, sobre una mesa de madera blanqueada con tiza mojada, del tamaño de dos paneles ✓ [theophilus]. En
     Girona se conserva una mesa así, usada para el claristorio hacia 1340 ✓ [brown2019]. Desde el segundo cuarto del
     XV el dibujo va en papel, en cartones ✓ [brown2019]. Enrique Alemán usó en Toledo (1487-1488) los cartones que
     había hecho para Sevilla en 1478-1479 ✓ [nieto1997].
  2. El corte, con un hierro caliente que se pasa por la línea, y el ajuste del borde con el grujidor, un hierro «a palm
     in length, curved at each extremity» ✓ [theophilus]. El hierro, al rojo, unos 750 °C ✓ [brown2019].
  3. La pintura: grisalla, negra y marrón rojiza en el vidrio de Miraflores del XV ✓ [miraflores2007]. El amarillo de
     plata, desde principios del XIV, casi siempre por la cara de afuera ✓ [brown2019]. Está en Grijalba y en
     Miraflores ✓ [alonsoabad2005, miraflores2007].
  4. El horno, a unos 600-650 °C ✓ [brown2019].
  5. El plomo: varillas coladas en molde («more than forty rods with one heating») ✓ [theophilus], de sección en H,
     con un ala de 4 a 6 mm ✓ [brown2019]; en Miraflores, de 4 mm ✓ [miraflores2007]. El contrato de Enrique Alemán
     (1484) pide «las canales de plomo bien fornidas, e sean altas de manera que abracen e se encaxe bien el dicho
     vidrio, para que sea durable, por causa de los ayres e vientos» ✓ [nieto1997].
  6. La soldadura de los cruces, con estaño y «a fifth part of lead», por una cara y por la otra ✓ [theophilus]. En
     León, hacia 1419-1424, «numerosas compras de vidrio, plomo y estaño» ✓ [munozcosme1997].
- **Sin masilla.** Las vidrieras medievales «were watertight without the need for any waterproofing putty», que se
  generaliza desde fines del XVI ✓ [brown2019].

### Cuánto mide un panel

- **El límite.** Un panel emplomado no puede pasar de «soixante à quatre-vingts centimètres carrés sans risquer de se
  rompre» ✓ [vld_armature]; lo leo como 60-80 cm de lado (criterio). «En general los paneles tienen hasta 1 metro de
  alto y 60 cm. de ancho» ✓ [munozcosme1997]. Ungewitter: de ancho, «bis 100 cm», pero «gewöhnlich […] nur 50—75 cm» ✓
  [ungewitter1890].
- **Un panel por luz.** En el XIV francés, el panel ocupa el ancho entero de la luz, con su borde ✓ [vld_vitrail].
- **Lo medido en Castilla:**

| Dónde | Luz de vidrio | Paneles | Fuente |
|---|---|---|---|
| Grijalba, capilla mayor, ventana central (una luz) | 86,5 × 266,5 cm | cinco: 37,5; 53; 53; 55,5; 67,5 cm de alto | ✓ [alonsoabad2005] |
| Grijalba, ventanas laterales (dos luces) | 31,5 × 269-275,5 cm cada luz | cuatro por luz, de 46 a 88,5 cm de alto; cada santo ocupa dos paneles | ✓ [alonsoabad2005] |
| Miraflores, iglesia | unos 100 × 400 cm cada luz | «cuatro paneles rectangulares y una punta de lanceta lobulada» | ✓ [miraflores2007] |

  En Grijalba el texto escaneado perdió las comas de los decimales; las leo así porque la suma da el alto total
  (criterio, la lectura es del agente que lo leyó y la comprobé contra el texto).

### Los hierros

- **Barras con chavetas, en Toledo.** «Una vez emplomada la vidriera, había que ensamblarla en una estructura de barras
  de hierro», «barras dobles de hierro que la aprisionaba mediante chavetas»; «los herreros fundían las armaduras,
  marcos y redes necesarios para asentarlas en los vanos» ✓ [yuste2022, leído a través de un resumidor]. En las cuentas,
  «varas e vergas para el asiento de las ventanas e finiestras […] de la ventana de las vedrieras» ✓ [yuste2022, sin
  año]. En Toledo, en 1590, la iglesia pone «el herraxe de barras, chavetas, lianos y marcos de rredes» ✓ [zarco1916];
  qué eran los «lianos» no lo sé.
- **Cómo es una barra con chavetas** (Europa). La barra horizontal va entre panel y panel y lleva su peso; los paneles
  se sujetan con orejas y cuñas («lugs (wedges)») ✓ [cvma_gloss]. En Francia, «maintenus au moyen de pitons et de
  clavettes» ✓ [vld_armature]. Ungewitter: cada 20-30 cm la barra lleva «vorspringende Lappen oder Krampen» donde entran
  «kleine Keile oder gekrümmte Splinte», y encima una pletina de tapa de 3-5 mm ✓ [ungewitter1890]. Las «barras dobles»
  de Toledo serían la barra y su pletina (criterio).
- **Las varillas.** Entre barra y barra, varillas redondas atadas al panel con tiras de plomo soldadas: «saddle-bar […]
  to which panels may be attached by lead ties» ✓ [cvma_gloss, brown2019]. Ungewitter: de 6 a 10 mm, cada 20-30 cm ✓
  [ungewitter1890]. Hasta el XIX, los nudos eran de plomo ✓ [cortes2015].
- **Las medidas de la barra.** Ungewitter: de 25 a 40 mm de ancho y de 8 a 15 de grueso ✓ [ungewitter1890]. En Dijon
  (XIII), 30 × 22 mm ✓ [vld_armature]. En León, una barra de sección rectangular, «posiblemente, de época medieval» ✓
  [pena2010].
- **Cómo entran en la piedra.** Ungewitter: las barras «greifen mit den Enden 4 bis 8 cm tief in die Gewände oder
  Pfosten ein und werden am besten gleich beim Mauern eingelegt und mit Blei fest eingegossen» ✓ [ungewitter1890]. En
  Eu, en cambio, las barras están «simplement engagées d'un centimètre ou deux dans les montants» ✓ [vld_meneau]. O en
  cajas abiertas en la piedra después: «the ferramenta could be set into sockets cut into the masonry» ✓ [brown2019]. En
  Notre-Dame, la barra del arranque «fut posée en construisant le châssis» ✓ [vld_meneau].
- **Desde el XIV, solo barras rectas.** «Au XIVe on cessa de poser des armatures contournées […] on en revint aux
  traverses et montants» ✓ [vld_armature].

### Cómo se pone

- **En el rebajo, con mortero.** En Grijalba, la instalación fue «efectuada sobre barras estructurales y el galce de la
  fábrica»; «el mortero […] para la sujeción de cada uno de los paneles», y «el recibido de mortero para la instalación
  de las vidrieras es una práctica habitual entre los vidrieros de todas las épocas» ✓ [alonsoabad2005]. Brown: los
  paneles, un poco más anchos que la luz, se metían en el rebajo y «then mortared in place» ✓ [brown2019]. Ungewitter:
  «Der Falz bez. die Nut wird mit Haarkalk […] verstrichen» (cal con pelo) ✓ [ungewitter1890].
- **Rebajo o ranura.** El vidrio va «entweder in eine Nut geschoben… oder es wird die Glastafel vor einen Falz gelegt…,
  der nur einer Breite von 1—1½ cm bedarf» ✓ [ungewitter1890]. Hoy se pide que el panel apoye al menos 15 mm en el
  rebajo ✓ [culture2006]. El fondo medido de un rebajo medieval: ⟨por verificar⟩.
- **Por dentro o por fuera.** «Généralement les fenêtres hautes sont vitrées du dehors, tandis que celles des
  collatéraux plus près du sol sont vitrées de l'intérieur», para que no se puedan robar sacando las chavetas ✓
  [vld_fenetre]. En la Sainte-Chapelle, el rebajo está «au milieu de l'épaisseur des meneaux» ✓ [vld_fenetre].
- **Subirlos.** En Toledo, los paneles «se protegían con lienzos y cáñamos» y «se fabricaba un soporte de madera para
  subirlas»; los andamios los hacían carpinteros y pedreros ✓ [yuste2022]. En Toledo, en 1590, la iglesia da «alvañir y
  peones para ayudar a sentarlas» ✓ [zarco1916].
- **De abajo arriba** (criterio): cada panel se apoya en la barra de abajo y la siguiente barra lo cierra por arriba.
  No lo encontré dicho.
- **La red.** «La red de alambre que […] era el único sistema utilizado para su protección exterior» ✓ [nieto1997]. En
  Palencia, en 1503, la fábrica da «todo el hierro y hilo labrado que fuere menester para las redes» ✓
  [garciacuesta1959]. En Toledo, en 1542, se paga «de la rred que hizo para la vidriera de cada palmo un quartillo» ✓
  [zarco1916]. En Grijalba, «redes protectoras de hilo de hierro» con «marcos perimetrales» ✓ [alonsoabad2005].
- **Las palabras de la época** (Castilla, XV y XVI): paneles, piezas, luzes, claravoyas, marcos, redes, barras,
  chavetas ✓ [nieto1997, zarco1916, perezsedano1914]. «Casetones», «cuarteles» o «paños» para los paneles no los
  encontré.

### Lo que costaba y quién ponía qué

- **Por palmo.** Toledo, 1429: 59 maravedís el palmo ✓ [perezsedano1914]. Se pagaba «por pie o palmo de vidrio puesto
  y cuyo precio variaba según fuera blanco o pintado» ✓ [nieto1997]. En Palencia, en 1533: «ystoriadas o de ymaginería,
  cien maravedís; e por el palmo de las vidrieras blancas, cinquenta» ✓ [garciacuesta1959]. En Toledo, en 1544, «cada
  palmo de vidrio en quadrado» ✓ [zarco1916]. Si el palmo de 1429 era cuadrado: ⟨por verificar⟩.
- **Lo que daba la fábrica.** En Palencia, en 1503, el hierro, el hilo, los andamios y la casa ✓ [garciacuesta1959]; en
  1533, «los marcos de hierro para las redes y las otras barras de hierro que an de travesar, e más todo el hilo de
  hierro […] e más le den hechos los andamios e los asyentos» y el vidriero trae «su vidrio a su costa» ✓
  [garciacuesta1959]. En el XV no encontré la cláusula ⟨por verificar⟩.
- **Una cuenta para la serie** (criterio). La vidriera de nuestra ventana (§«Para el modelo») tiene unos 4 m², unos 92
  palmos cuadrados. Al precio de Toledo de 1429 serían unos 5.400 maravedís; al de Palencia de 1533, 4.600 si es blanca
  y 9.200 si lleva figuras. En 1448 un maestro pedrero de Toledo ganaba 18 maravedís al día (*labra* §3): una ventana
  costaría de 250 a 500 jornales de cantero, sin el hierro.

### Qué vidrio en una parroquia

- **Con figuras, en la capilla mayor.** En la iglesia de Santa María de Grijalba (Burgos), una parroquia de villa, «la
  fábrica de este conjunto vitral corresponde a la segunda mitad del S. XV […] De aquella son las vidrieras de los tres
  ventanales de la Capilla Mayor», con santos «en dobles registros superpuestos» ✓ [alonsoabad2005]. El inventario de
  Cortés Pizano da Grijalba, 1460-1490; la colegiata de Valpuesta, fines del XV; la Trinidad de Segovia, 1495-1500 ✓
  [miraflores2007].
- **Blancas.** En Toledo, en 1504, «las vidrieras blancas para la Custodia» ✓ [perezsedano1914]. En Burgos, en 1542,
  «se quitaron de la capilla del cabildo algunas vidrieras de color, y se pusieron blancas para dar á la pieza mayor
  claridad» ✓ [alonsoabad2006]. Costaban la mitad ✓ [garciacuesta1959, 1533].
- **Para la serie** (criterio): figuras en la capilla mayor, y quizá en la capilla de doña Inés, que la paga; vidrio
  blanco emplomado en las naves. Que una parroquia del arzobispado de Toledo tuviera vidrieras de color en el XV:
  ⟨por verificar⟩.

### La espera del vidrio

- **El vidrio esperó a la obra.** En Miraflores, las vidrieras «se trajeron en 1484, si bien parece que su montaje final
  se pospuso hasta 1488 […] probablemente en espera de que Simón de Colonia terminara la construcción de las bóvedas» ✓
  [miraflores2007]. En Sevilla, «a partir de 1478 se documentan trabajos de acabados como vidrieras en las naves
  centrales», con el templo ya en uso ✓ [pinto2006].
- **Huecos que esperan el vidrio.** En Palencia, entre 1512 y 1514, Santillana tiene que cerrar «los seis ojos redondos
  que estaban abiertos en las ventanas» de una capilla ✓ [garciacuesta1959]; que estuvieran sin vidrio es mi lectura.
  En Segovia, hacia 1689: «no se podían derribar los paredones sin tener la iglesia todas las vidrieras» ✓ [peris1990];
  lo leo como huecos tapiados mientras llegaba el vidrio (criterio), en el XVII.
- **El encerado.** «El encerado es un lienzo recocido en cera para impedir que cale el aire o el agua»; en la Alhambra,
  en 1625, había «encerados en las ventanas en lugar de vidrieras o a la espera de la realización de vidrieras» ✓
  [cambil2010, Granada, XVII]. En Toledo, en 1545, «hieso y lienço para los enzerados», para un taller ✓ [zarco1916]. En
  un documento castellano del XV no encontré encerado, pergamino, alabastro ni celosía en una ventana de iglesia
  ⟨por verificar⟩.
- **La vidriera fingida.** En Toledo, en 1533, se paga «pintar la vidriera contrahecha de la capilla rreal» ✓
  [zarco1916]: una ventana pintada que imita una vidriera.

---

## 5. El orden y los tiempos

- **Lo que sí está en orden.** El hueco se deja al subir el muro [alonso2017]. El arco se hace sobre cimbra y se espera
  dos veces [james1989]. La tracería va con el arco o después [ungewitter1890, vld_meneau]. Las barras se ponen al
  armar la tracería o en cajas abiertas después [ungewitter1890, brown2019]. El vidrio llega al final, a veces años
  después [miraflores2007]. Todo ✓.
- **Dentro de la obra.** Las vidrieras se ponían cuando el edificio estaba cerrado: en Miraflores, después de las
  bóvedas ✓ [miraflores2007]; en Sevilla, con el templo en uso ✓ [pinto2006]. En la biblia van en 1494, después de las
  bóvedas (1482-1490), y eso cuadra.
- **Los números que hay.**

| Qué | Cuánto | Dónde | Fuente |
|---|---|---|---|
| Bóveda en su cimbra después de cerrada | 22 días | Tortosa, 1433 | ✓ [lluis2011] |
| Bóveda en su cimbra | unos tres meses | Barcelona, XV | ✓ [james1989] |
| Antes de descimbrar, según los prácticos | 3-12 meses | — | ✓ [james1989] |
| Después de descimbrar, antes de cargar | al menos cuatro semanas | — | ✓ [james1989] |
| Asiento del arco | 15 mm en 4 m de luz | Canterbury | ✓ [james1989] |
| Reparar las vidrieras del crucero | tres meses, dos maestros | Toledo, segunda mitad del XV | ✓ [yuste2022] |
| Vidrio llegado, esperando las bóvedas | cuatro años (1484-1488) | Miraflores | ✓ [miraflores2007] |
| Un vidriero, por día | 13 maravedís (16 en verano) | León, 1441 | ✓ [nieto1997] |

- **Cuánto tardaba en hacerse una vidriera** no lo encontré ⟨por verificar⟩.

---

## Para el modelo

### Los números

Una ventana de la nave lateral, de dos luces con óculo, en un muro de tres hojas.

| Qué | Valor para el modelo | Rango en las fuentes | Respaldo |
|---|---|---|---|
| Grueso del muro | 1,25 m (el objeto usa 1,2) | 0,98-1,50 m | ✓ [garcia2009, rodriguez1961] |
| Luz, en el plano del vidrio | 1,4 m | 0,28 (Jobre); 0,87 (Grijalba, una luz); 2,02 (Sevilla, catedral) | ✓ los rangos; el valor, (criterio) |
| Alto de la luz, del alféizar a la clave | 4,0 m | 1,4 (Jobre); 2,7 (Grijalba); 4 (Miraflores) | ✓ los rangos; el valor, (criterio) |
| Arranque del arco | 2,80 m sobre el alféizar: ocho hiladas de 35 cm | — | (criterio, con *muro*) |
| Forma del arco | apuntado equilátero: cada mitad con centro en el arranque contrario | Sevilla: radio 276,5 para 277 de ancho | ✓ [ruiz2000] |
| Flecha | 1,21 m (0,866 × 1,4) | — | (cálculo) |
| Rosca del arco | 35 cm | — | ⟨por verificar⟩ |
| Dovelas | 7: tres por lado y la clave; la primera de cada lado es el salmer | 7 en Vandelvira; impares en fray Lorenzo; 7-11 para 1,5-2 m | ✓ [azcarate, sannicolas1639], las dos del XVI-XVII; el número, (criterio) |
| Clave | una pieza, la última | una pieza o dos con junta en el eje | ✓ [garciaortega2012, azcarate] |
| Peso de una dovela | unos 140 kg | — | (criterio) |
| Derrame interior | 30 cm por lado: la boca de adentro, 2,0 m de ancho | 21-42 cm por lado | ✓ [sannicolas1639, 1639]; el valor, (criterio) |
| Derrame exterior | dos órdenes de moldura, 15 cm cada uno | Sevilla: 37 cm por lado en cuatro molduras | ✓ [ruiz2000]; el valor, (criterio) |
| Plano del vidrio | a 30-35 cm de la cara de afuera (el objeto, 32) | al medio del parteluz | ✓ [vld_fenetre]; el valor, (criterio) |
| Arco interior | arco abocinado sobre el derrame, con su propia cimbra | — | ✓ el tipo [aranda2019, azcarate]; la cimbra, (criterio) |
| Alféizar | vierteaguas en talud afuera; pieza del vidrio con rebajo; derrame hacia abajo adentro | — | ✓ Francia [vld_appui]; Castilla ⟨por verificar⟩ |
| Rebajo para el vidrio | 1,5 cm de ancho, 2 cm de fondo, en jambas, parteluz y tracería | 1-1,5 cm de ancho; hoy, 15 mm de apoyo mínimo | ✓ [ungewitter1890, culture2006]; el fondo, ⟨por verificar⟩ |
| Parteluz | una pieza de 2,8 m (del alféizar al arranque), 15-18 × 25 cm; 250-300 kg | 9,5 × 23 cm (Troyes) | ✓ una pieza [vld_meneau]; la sección, (criterio) |
| Luz de cada vano | 0,6 m | 0,315 (Grijalba); 0,65-0,75 (Francia, XIV) | ✓ [alonsoabad2005, vld_vitrail] |
| Piezas de tracería | 7: parteluz, salmer en horquilla, dos salmeres laterales, dos cabezas de arquillo, óculo en dos mitades (8 con el cuadrifolio aparte) | 13 en 3,4 m (Notre-Dame) | ✓ el esquema [vld_meneau]; el número, (criterio) |
| Juntas de la tracería | plomo colado, con espigas de hueso o de hierro | — | ✓ Francia [vld_meneau]; Castilla ⟨por verificar⟩ |
| Paneles por vano | 4 rectangulares de 0,6 × 0,7 m (de los 2,8 m hasta el arranque) y una punta | Miraflores: 4 + punta; Grijalba: 4-5 | ✓ [miraflores2007, alonsoabad2005] |
| Paneles del óculo | 4, uno por lóbulo | — | (criterio) |
| Paneles en total | 14 | — | (criterio) |
| Alto de panel | 0,7 m | 37,5-88,5 cm (Grijalba); hasta 1 m | ✓ [alonsoabad2005, munozcosme1997] |
| Barras horizontales | una en cada junta de paneles, cada 0,7 m: 4 por vano (3 entre paneles y 1 al arranque); pueden cruzar el parteluz | — | ✓ [brown2019, cvma_gloss, yuste2022]; la distancia sale de los paneles |
| Sección de la barra | 30 × 10 mm, con su pletina de tapa y orejas para chavetas cada 25 cm | 25-40 × 8-15 mm; orejas cada 20-30 cm | ✓ [ungewitter1890, vld_armature, yuste2022] |
| Empotramiento de la barra | 5 cm, con plomo | 1-2 cm (Eu); 4-8 cm (Ungewitter) | ✓ [vld_meneau, ungewitter1890] |
| Varillas | dos por panel, cada 23 cm, de 8 mm, atadas con plomo | 6-10 mm, cada 20-30 cm | ✓ [ungewitter1890, cvma_gloss] |
| Vidrio | 2-3 mm | 1,2-3,8 mm | ✓ [graves] |
| Plomo | en H, ala de 5 mm | 4-6 mm | ✓ [brown2019, miraflores2007] |
| Red de alambre | por fuera, en un marco de hierro | — | ✓ [nieto1997, garciacuesta1959, alonsoabad2005] |
| Cimbra | dos camones de tablón recortado, 35 cm entre sí, tablas encima, sobre dos pies derechos en el alféizar | — | ✓ los carpinteros [yuste2022] y las cimbras de ventana [lluis2011]; la forma, (criterio, con [rabasa2024]) |
| Espera con la cimbra | de tres semanas a tres meses | 22 días (Tortosa); 3 meses (Barcelona); 3-12 meses | ✓ [lluis2011, james1989] |
| Espera antes de cargar el arco | cuatro semanas | al menos cuatro | ✓ [james1989] |
| Asiento al descimbrar | unos 5 mm | 15 mm en 4 m | ✓ [james1989]; el valor, (criterio) |

### La secuencia

1. **El alféizar.** El muro llega a la hilada de la ventana. Se asientan el vierteaguas de afuera, en talud, la pieza
   del vidrio con su rebajo y el derrame de adentro ✓ Francia [vld_appui]; las piezas, (criterio).
2. **Las jambas**, ocho hiladas con el muro. Cada hilada lleva la jamba de afuera, con su moldura y el rebajo del vidrio
   ya labrado ✓ [alonso2017, brown2019], y las piezas del derrame hacia adentro (criterio). Se traban con el muro, una
   larga y una corta ⟨por verificar⟩. El hueco queda abierto ✓ [alonso2017].
3. **Los salmeres.** La última hilada de cada jamba termina en oblicuo: es el arranque del arco ✓ en Sevilla, para
   bóvedas [pinto2006]; en la ventana, (criterio).
4. **La cimbra.** Los carpinteros ponen dos pies derechos sobre el alféizar, los dos camones encima y las tablas de
   camón a camón ✓ quiénes [yuste2022, lluis2011]; la forma, (criterio, con [rabasa2024]). Las cuñas, si se dibujan,
   sin narrarlas ⟨por verificar⟩.
5. **Las dovelas**, labradas con plantilla y baivel ✓ [pinto2006, azcarate], de los dos lados hacia arriba
   ⟨por verificar⟩. **La clave al final** ✓ [garciaortega2012, azcarate], metida a golpes de mazo de madera para que
   apriete las demás ✓ [huerta2004, del XVI].
6. **El arco de adentro.** Sobre el derrame, un arco abocinado, con su propia cimbra ✓ el tipo [aranda2019, azcarate];
   la cimbra y el orden, (criterio).
7. **Los lados del arco.** Las hiladas de los costados, que apoyan en las jambas, siguen subiendo y se entregan contra
   el arco ✓ [garciaortega2012]; sus piezas, cortadas a la curva (criterio). Lo que apoya en el arco espera ✓
   [james1989].
8. **La espera** con la cimbra puesta: de tres semanas a tres meses ✓ [lluis2011, james1989]. En pantalla, un salto de
   tiempo.
9. **Descimbrar.** Se bajan los camones, el arco se asienta unos milímetros y se desarma la madera ✓ [james1989]; cómo
   se aflojaba ⟨por verificar⟩.
10. **La segunda espera**, unas cuatro semanas ✓ [james1989]. Después, el muro sigue por encima del arco.
11. **La tracería** (la manera de «después» [ungewitter1890, vld_meneau]):
    1. el parteluz, de una pieza, puesto de pie en su caja del alféizar ✓ [vld_meneau];
    2. la barra del arranque, que cruza la cabeza del parteluz y entra en las jambas ✓ [vld_meneau];
    3. el salmer en horquilla sobre el parteluz y los dos salmeres laterales contra las jambas, con espigas ✓
       [vld_meneau];
    4. las dos cabezas de los arquillos y el óculo, en dos mitades; si va aparte, el cuadrifolio, en su rebajo ✓
       [vld_meneau]; el número de piezas, (criterio);
    5. el plomo colado en las juntas ✓ [vld_meneau]; y arriba, entre la tracería y el arco, una junta abierta ✓
       [ungewitter1890].

    Si se prefiere la otra manera, los pasos 4 a 10 cambian. La tracería sube con las jambas y el arco de la ventana se
    cierra sobre ella, sin cimbra de madera y con cuñas de plomo entre los dos ✓ [ungewitter1890]. Quedaría solo la
    cimbra del arco de adentro (criterio).
12. **Los hierros.** Las barras horizontales, una en cada junta de paneles, se empotran 5 cm en las jambas y el
    parteluz y se sellan con plomo ✓ [ungewitter1890, brown2019]; cada una lleva sus orejas para las chavetas ✓
    [yuste2022, vld_armature].
13. **El taller del vidriero.** Puede ir antes, en otro lugar, o años después:
    1. el cartón sobre la mesa blanqueada ✓ [theophilus, brown2019];
    2. el vidrio de Flandes ✓ [yuste2022, nieto1997], cortado con el hierro caliente y ajustado con el grujidor ✓
       [theophilus];
    3. la grisalla y el amarillo de plata ✓ [brown2019, alonsoabad2005], y el horno ✓ [theophilus];
    4. el emplomado y la soldadura de estaño ✓ [theophilus, nieto1997].
14. **Subir los paneles**, envueltos en lienzo, en un soporte de madera ✓ [yuste2022].
15. **Poner los paneles**, de abajo arriba (criterio). Cada uno entra en el rebajo, apoyado en la barra de abajo; encima
    va la pletina con sus chavetas ✓ [yuste2022, ungewitter1890]; se atan las varillas con plomo ✓ [cvma_gloss,
    brown2019]; se llena el rebajo con mortero de cal ✓ [alonsoabad2005, ungewitter1890]. El albañil y los peones ayudan
    ✓ [zarco1916, 1590].
16. **La red**, por fuera, en su marco ✓ [nieto1997, garciacuesta1959].

---

## Lo que no se encontró

- Un levantamiento medido de una ventana de parroquia castellana del XV, y medidas de las ventanas de Torrelaguna.
- La regla de Rodrigo Gil para las ventanas: el capítulo IV del *Compendio* de Simón García no está transcrito en línea
  y el facsímil no se puede leer por OCR.
- Cómo era y cómo se apoyaba la cimbra de una ventana, y si se aflojaba con cuñas, en cualquier fuente.
- Cuál de las dos maneras de poner la tracería se usaba en Castilla; espigas y grapas en una tracería castellana.
- Una cláusula del XV sobre quién ponía el hierro de las vidrieras: las que hay son de 1503 en adelante.
- «Encerado», pergamino, alabastro o celosía en una ventana de iglesia castellana del XV.
- El fondo medido de un rebajo medieval para el vidrio, y el peso del hierro de una vidriera.
- Un vidriero con taller en una villa, y cuánto tardaba en hacerse una vidriera.
- Fuentes que no pude abrir: Nieto Alcaide, *Archivo Español de Arte* 1967 (Enrique Alemán), el *Corpus Vitrearum*
  de Sevilla (1969) y *La vidriera española* (1998); Fitchen, *The Construction of Gothic Cathedrals*, y Salzman (solo
  préstamo en archive.org); Strobl, Raguin y Blondel (sin copia en línea); Antonio da Pisa; Lautier y Sandron (2008);
  los repositorios de la Universidad de Valladolid (uvadoc) y de core.ac.uk, que bloquean la descarga. Tampoco el
  contrato de Ávila de 1497, del que solo hay una nota de prensa.
- **Cómo se leyó.** La búsqueda la hicieron tres agentes. Cada uno leyó entero el texto que cita, salvo donde se dice
  otra cosa. Yo comprobé en ese texto las citas de Ungewitter, de
  Viollet-le-Duc («Meneau»), de Grijalba, del contrato de Enrique Alemán, de Jobre, de la ventana de Sevilla, de fray
  Lorenzo, de Fuentelsol y de Tortosa. Yuste (OpenEdition) lo leí a través de un resumidor, que dio las citas cortas
  textuales. Las fichas del Archivo Azcárate ([azcarate]) son citas de segunda mano: no vi los originales. Pérez Sedano
  y Zarco del Valle son resúmenes del XVIII y transcripciones de 1916, leídos por OCR. La glosa de York Minster
  (paneles «nearly one metre square») se leyó a través de un resumidor y no la uso.

---

## Fuentes

| Clave | Referencia | URL |
|---|---|---|
| alonso2017 | Alonso Ruiz, «La Capilla de la Anunciación en la iglesia de Santa María Magdalena de Torrelaguna (Madrid)…», *Espacio, Tiempo y Forma* VII, 5, 2017 (contrato de 1588, p. 206; ya en *muro*) | https://revistas.uned.es/index.php/ETFVII/article/download/18296/16549/39184 |
| alonsoabad2005 | Alonso Abad, «Intervención en las vidrieras de la iglesia de Santa María de los Reyes de Grijalba (Burgos)», *Boletín de la Institución Fernán González* 231, 2005, pp. 395-417 (pp. 399-403) | https://riubu.ubu.es/bitstream/handle/10259.4/2385/0211_8998_n231_p395-418.pdf |
| alonsoabad2006 | Alonso Abad, *Boletín de la Institución Fernán González* 233, 2006, p. 348 (cita a Martínez y Sanz, 1866) | https://riubu.ubu.es/bitstream/handle/10259.4/2399/0211_8998_n233_p341-372.pdf |
| aranda2019 | Aranda Alonso, sobre arcos abocinados, *Actas del XI Congreso Nacional de Historia de la Construcción*, 2019, vol. I, desde p. 71 (OCR de archive.org) | https://archive.org/details/huerta-et-al.-2019.-actas-del-xi-congreso-nacional-de-historia-de-la-construccion-vol.-i |
| azcarate | Archivo Azcárate, fichas de vocabulario artístico: «bolsor» (Toledo 1463; Albacete 1538; Salamanca 1522, según Chueca), «cercha» (Sagredo 1526), «chambrana», Vandelvira, *Libro de traças de cortes de piedras*, Simón García, *Compendio* (1681). Citas de segunda mano | https://archivo.vocabularioartistico.com/terminos/b/bolsor · https://archivo.vocabularioartistico.com/terminos/c/cercha · https://archivo.vocabularioartistico.com/terminos/c/chambrana · https://archivo.vocabularioartistico.com/fuentes/vand-libr-cant?id=vand-libr-cant |
| brown2019 | Brown, «The Medieval Glazier at Work», en Pastan y Kurmann-Schwarz (eds.), *Investigations in Medieval Stained Glass*, Brill, 2019, pp. 9-22 (acceso abierto) | https://eprints.whiterose.ac.uk/153784/1/_9789004395725_Investigations_in_Medieval_Stained_Glass_The_Medieval_Glazier_at_Work_1_.pdf |
| cambil2010 | Cambil y Galera, «Vidrieras clasicistas en la Alhambra», *Locus Amoenus* 10, 2009-2010, pp. 113-129 | https://revistes.uab.cat/locus/article/download/v10-cambil/205-pdf-ca/758 |
| contreras2025 | Contreras Jiménez, «Los contratos de obra de canteros…», *Oppidum* 21, 2025, pp. 203-222 (documentos de 1506 y 1554, pp. 215-220) | https://www.oppidum.es/oppidum-21/opp21.07_contreras_los.contratos.de.obra.de.canteros.pdf |
| cortes2015 | Cortés Pizano, *Ge-conservación* 8, 2015, pp. 122-133 | https://dialnet.unirioja.es/descarga/articulo/5278320.pdf |
| culture2006 | Ministère de la Culture, *Manuel de conservation, restauration et création de vitraux*, 2006 (pp. 57 y 108; norma actual) | https://www.culture.gouv.fr/mc/content/download/313645/pdf_file/Manuel_conservation_restauration_vitrail_2006_09.pdf |
| cvma_gloss | Corpus Vitrearum Medii Aevi (Gran Bretaña), glosario («T-bar», «saddle-bar», «armature»; copia de Wayback) | http://web.archive.org/web/20240305011019/https://www.cvma.ac.uk/resources/glossary.html |
| garcia2009 | García Ortega, «Diseño y construcción de muros en el primer gótico cordobés», *Informes de la Construcción* 61, 516, 2009 (ya en *muro*) | https://informesdelaconstruccion.revistas.csic.es/index.php/informesdelaconstruccion/article/download/793/879/1334 |
| garciacuesta1959 | García Cuesta, «Las vidrieras pintadas de la catedral de Palencia (siglo XVI)», *BSAA* XXV, 1959 (pp. 74-78 y apéndice) | https://dialnet.unirioja.es/descarga/articulo/2713707.pdf |
| garciaortega2012 | García-Ortega, «Trazado y construcción de arquerías en los inicios del gótico andaluz. Estudio del caso cordobés», *Informes de la Construcción* 64, 527, 2012, pp. 275-286 (ya en *labra*) | https://informesdelaconstruccion.revistas.csic.es/index.php/informesdelaconstruccion/article/download/2183/2491/2931 |
| gil2021 | Gil Farlete, *BSAA arte* 87, 2021, pp. 67-86 (parroquias de Valladolid, XVI) | https://dialnet.unirioja.es/descarga/articulo/8217276.pdf |
| graves | Graves, «Stained and Painted Medieval Window Glass from Glastonbury Abbey», Archaeology Data Service | https://archaeologydataservice.ac.uk/catalogue/adsdata/arch-1447-1/dissemination/pdf/specialist_reports/window_glass/Stained_and_painted_medieval_window_glass_report.pdf |
| huerta2004 | Huerta, *Arcos, bóvedas y cúpulas*, Instituto Juan de Herrera, 2004, p. 205 (cita al Pseudo-Turriano, fol. 375v; OCR de archive.org) | https://archive.org/details/huerta-2004.-arcos-bovedas-y-cupulas |
| james1989 | James, «Medieval mortar and the constraints of formwork», de *The Template-makers of the Paris Basin*, 1989 (ya en `FUENTES`) | https://www.creationofgothic.org/COGA/files/articles/Medieval-mortar.pdf |
| lluis2011 | Lluis i Ginovart y Almuni, sobre la catedral de Tortosa, *Actas del VII Congreso Nacional de Historia de la Construcción*, 2011, pp. 733-742 (pp. 736-737; OCR de archive.org) | https://archive.org/details/huerta-et-al.-2009.-actas-del-vii-congreso-nacional-de-historia-de-la-construcci |
| miraflores2007 | *La Cartuja de Miraflores III. Las vidrieras*, Cuadernos de Restauración de Iberdrola XIII, 2007: Cortés Pizano (p. 23 e inventario, pp. 80-81), van Damme (p. 41), Vázquez y Gallo (pp. 63-78) | https://www.cartuja.org/wp-content/uploads/2017/07/cartuja_vidrieras.pdf |
| munozcosme1997 | Muñoz Cosme, «Arquitectura y vidrieras…», en Corzo y Valentín (coords.), *Conservación de vidrieras históricas*, Getty, 1997 (pp. 29 y 36) | https://media.getty.edu/Text/95ecb545-c200-5ab8-b06d-e10d076c5bae.pdf |
| nieto1997 | Nieto Alcaide, «La profesión y oficio de vidriero en los siglos XV y XVI: talleres, encargos y clientes», *Espacio, Tiempo y Forma* VII, 10, 1997, pp. 35-58 (OCR) | https://revistas.uned.es/index.php/ETFVII/article/download/2293/2166/5547 |
| pena2010 | Peña-Poza, Palomar, García-Heras y Villegas, «Estudio y estado de conservación de elementos metálicos de vidrieras de la Catedral de León», *Revista de Metalurgia* 46 (3), 2010, pp. 260-273 | https://revistademetalurgia.revistas.csic.es/index.php/revistademetalurgia/article/download/829/841/846 |
| perezsedano1914 | *Notas del Archivo de la Catedral de Toledo, redactadas sistemáticamente, en el siglo XVIII, por el canónigo-obrero D. Francisco Pérez Sedano*, Centro de Estudios Históricos, 1914 (pp. 10, 16, 18, 31-32, 124-125; resúmenes del XVIII, OCR) | https://resources.warburg.sas.ac.uk/pdf/clh1000b2211993.pdf |
| peris1990 | Peris Barrio, *Revista de Dialectología y Tradiciones Populares* XLV, 1990, pp. 294-295 (Segovia, XVII) | https://dra.revistas.csic.es/index.php/dra/article/download/811/900/1119 |
| pinto2006 | Pinto Puerto, «Fábrica y forma del templo gótico», en *La catedral gótica de Sevilla*, 2006, cap. 4, §2.6 «Los enjarjes», pp. 258-261 (ya en `FUENTES`) | https://alojaservicios.us.es/difuseditorial/free/Catedral_Sevilla.pdf |
| rabasa2024 | Rabasa, *Actas del XIII Congreso Nacional de Historia de la Construcción*, 2024, pp. 1-3 (OCR de archive.org; interpretación del autor) | https://archive.org/details/prieto-flores-huerta-2024.-actas-del-decimo-tercer-congreso-nacional-y-quinto-co |
| redondo2005 | Redondo Martínez, sobre Vegas de Matute (Segovia) y las condiciones de Rodrigo Gil, *Actas del IV Congreso Nacional de Historia de la Construcción*, 2005, vol. II, pp. 943-952 (OCR de archive.org) | https://archive.org/details/huerta-2005.-actas-del-iv-congreso-nacional-de-historia-de-la-construccion-cadiz-vol.-ii |
| rodriguez1961 | Rodríguez González, «Documentos de arte gallego (I)», *BSAA* 27, 1961, pp. 297-315 (pp. 299 y 305; escaneo con OCR pobre) | https://dialnet.unirioja.es/descarga/articulo/2713458.pdf |
| ruiz2000 | Ruiz de la Rosa y Rodríguez Estévez, sobre las monteas de las azoteas de la catedral de Sevilla, *Actas del III Congreso Nacional de Historia de la Construcción*, 2000, vol. II, pp. 965-978 (pp. 967, 973-976) | https://idus.us.es/bitstreams/4ed4db92-118b-4d77-b7f4-5052b1a13820/download |
| ruiz2023 | Ruiz de la Rosa, «Monteas en la Catedral de Sevilla», *Archivo Hispalense* CVI, 2023 (ya en `FUENTES`) | https://archivoypublicaciones.dipusevilla.es/.galleries/doc-archivo-hispalense/2023_CVI_9.pdf |
| sanchez2011 | Sánchez Rivera, Barba, Sáiz, Fiorillo y La Rocca, sobre Fuentelsol (Valladolid), *Actas del VII Congreso Nacional de Historia de la Construcción*, 2011, pp. 1291-1299 (OCR de archive.org) | https://archive.org/details/huerta-et-al.-2009.-actas-del-vii-congreso-nacional-de-historia-de-la-construcci_202405 |
| sannicolas1639 | Fray Lorenzo de San Nicolás, *Arte y uso de architectura* I, Madrid, 1639, caps. XLII, XLIV y XLV (fols. 64v-75v; OCR y página) | https://archive.org/details/1639-fr.-l.-san-nicolas.-arte-y-uso-de-arquitectura.-p.-i |
| serlio1552 | Serlio, *Tercero y quarto libro de architectura*, trad. de Villalpando, Toledo, 1552, libro III (leído en la ed. de Toledo de 1573; fol. 16v según García Salinero) | https://archive.org/details/ldpd_12467418_000 |
| tarifa2018 | Tarifa Castilla, sobre San Vicente de San Sebastián, *Locus Amoenus* 16, 2018, pp. 71-92 (pp. 85 y 88) | https://zaguan.unizar.es/record/76079/files/texto_completo.pdf |
| theophilus | Teófilo, *De diversis artibus* II, siglo XII, trad. Hendrie, 1847, caps. XVII-XXIX, pp. 137-155 | https://archive.org/details/theophiliquietru00theouoft |
| ungewitter1890 | Ungewitter y Mohrmann, *Lehrbuch der gotischen Konstruktionen*, 3.ª ed., Leipzig, 1890-1892, vol. 2, pp. 487-500 (manual neogótico) | https://digital.ub.uni-paderborn.de/download/pdf/7403064.pdf · https://archive.org/details/lehrbuchdergotis02unge |
| vld_appui | Viollet-le-Duc, *Dictionnaire raisonné de l'architecture française*, «Appui», t. 1, p. 42 (XIX) | https://fr.wikisource.org/wiki/Dictionnaire_raisonné_de_l’architecture_française_du_XIe_au_XVIe_siècle/Appui |
| vld_armature | Viollet-le-Duc, «Armature», t. 1, pp. 462-465 | https://fr.wikisource.org/wiki/Dictionnaire_raisonné_de_l’architecture_française_du_XIe_au_XVIe_siècle/Armature |
| vld_crampon | Viollet-le-Duc, «Crampon», t. 4, p. 370 | https://fr.wikisource.org/wiki/Dictionnaire_raisonné_de_l’architecture_française_du_XIe_au_XVIe_siècle/Crampon |
| vld_fenetre | Viollet-le-Duc, «Fenêtre», t. 5, pp. 379-400 | https://fr.wikisource.org/wiki/Dictionnaire_raisonné_de_l’architecture_française_du_XIe_au_XVIe_siècle/Fenêtre |
| vld_meneau | Viollet-le-Duc, «Meneau», t. 6, pp. 320-341 (Notre-Dame, Reims, Troyes, Carcassonne, Eu) | https://fr.wikisource.org/wiki/Dictionnaire_raisonné_de_l’architecture_française_du_XIe_au_XVIe_siècle/Meneau |
| vld_vitrail | Viollet-le-Duc, «Vitrail», t. 9, pp. 405-438 | https://fr.wikisource.org/wiki/Dictionnaire_raisonné_de_l’architecture_française_du_XIe_au_XVIe_siècle/Vitrail |
| yhd | Yorkshire Historical Dictionary, «centre» (Beverley, 1409) | https://yorkshiredictionary.york.ac.uk/words/centre |
| yuste2022 | Yuste Galán, *La «señal» del pedrero*, Casa de Velázquez, 2022, cap. I, «La praxis constructiva», §§ 41-45, 69-77 (ya en `FUENTES`; leído a través de un resumidor) | https://books.openedition.org/cvz/32482 |
| zarco1916 | Zarco del Valle, *Datos documentales para la historia del arte español. II. Documentos de la catedral de Toledo*, 1916, t. I (pp. 188, 342) y t. II (docs. 371-373, pp. 32-34; doc. 650, p. 267) | https://resources.warburg.sas.ac.uk/pdf/clh1000b2211994A.pdf · https://resources.warburg.sas.ac.uk/pdf/clh1000b2211994B.pdf |
