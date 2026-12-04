# La serie

Una serie de videos para Instagram hecha con esta iglesia. Muestra el proceso completo, desde que una villa decide hacer la
iglesia hasta que la usa, con personajes que la trabajan y a escala real. Es una idea de Nico del 20 de noviembre de 2026.
Todavía está en diseño: no hay episodios hechos ni cuenta abierta. El 20-nov quedaron la biblia (borrador 2), las dos
investigaciones y el diseño técnico. La iglesia toma la forma de Santa María Magdalena de Torrelaguna, el proceso de
la colegiata de Covarrubias y el ornamento de Aranda de Duero. El 20-nov Nico decidió: la villa queda en el
arzobispado de Toledo (se conservan los arbotantes), se pidió el levantamiento BIM de Torrelaguna a la Comunidad de
Madrid y se empezó el primer entregable, «El sillar de Pero» (`version-final.md`, §10.2), con las recomendaciones de su
§11. Las decisiones están al final de `biblia.md` y de `version-final.md`.

- `biblia.md` — la serie: la premisa, la villa, los personajes, las temporadas, la lista de episodios, los niveles de plano
  y las reglas. **Se lee primero.**
- `investigacion/` — las fuentes. `iglesias-modelo.md` cubre las iglesias reales en que se basa la de la serie. `la-obra-y-su-gente.md`
  cubre cómo se pagaba, contrataba, organizaba y usaba la obra, quiénes la hacían, y verifica lo que la biblia marca
  ⟨por verificar⟩. `la-tierra-de-toledo.md` cubre los arzobispos, la villa de señorío, la peste, el hambre, judíos y
  moros, la moneda y la catedral de Toledo entre 1438 y 1497. `la-labra.md` cubre las herramientas, las
  pasadas, las medidas, el taller, la cantera y las marcas de la labra de un sillar. `el-muro.md` cubre cómo se levantaba
  un muro: la sección de tres hojas, el cimiento, el asiento, la grúa, los andamios y el orden. `la-ventana.md` cubre
  cómo se abría una ventana con vidriera: jambas, cimbra, arco, tracería, hierros y vidrio. `la-aldea.md` cubre la
  vida de todos los días en la villa (el campo, las campanas, el mercado, el agua, las cigüeñas) y propone las viñetas
  del episodio 0. `la-grieta.md` cubre por qué se rajaba una iglesia vieja, cómo se ve la grieta y qué hacían los
  vecinos, con la visita de Segovia de 1446-1447 como fuente principal.
- `version-final.md` — el diseño técnico de la iglesia final, pieza a pieza. Cubre el detalle por nivel de zoom, la gente, las
  cámaras y la salida a video. Su §10.2 dice en qué va el primer entregable.
- **El visor** de la serie está en `../visor.html` (con `npm run dev`, en http://localhost:5290/visor.html): la iglesia de 1190 (la
  románica que se levanta) a 1500 con los episodios de la biblia en la línea de tiempo, la villa y su gente, la planta y la
  sección para ver adentro, y una conversación de muestra en primer plano (tecla V). Qué tiene, en `version-final.md`
  §10.2, «La iglesia terminada y los personajes de cerca».
- `episodios/` — el guion de cada episodio que ya se puede sacar en video: los segundos, el año, la cámara y el borrador
  del texto del post (qué es cierto, de dónde sale y qué es inventado). El primero es `e00-la-villa.md`, el prólogo:
  viñetas de la villa en 1437 y la grieta. **Los textos en pantalla se editan en su archivo**, `e00-textos.md`, plano por
  plano, y el llamado del final, igual en todos, en `textos-comunes.md`: el video los lee de ahí. Los episodios se miran
  en el visor, «Video» (E), en el cuadro de Instagram y en tiempo real; al guardar un archivo de textos, se recarga.
- `salida/` — lo que saca `npm run video` (planos sin pérdida, el `.mp4`, fotos). Está fuera de git.  El código del video
  está en `../src/serie/` y `../scripts/video.mjs` (el README del repositorio).
