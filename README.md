# samsung-dashboard
Dashboard de performance — redes sociales Samsung MX

## Páginas
- `nuevo/` — el tablero vigente. La raíz del sitio y las ligas viejas (`index.html`, `mapa-3d.html`, `mapa.html`, `graficas.html`) llevan aquí.
- `anterior/` — el dashboard v90 tal como estaba, guardado sin cambios: `anterior/index.html`, `anterior/mapa-3d.html`, `anterior/graficas.html` y `anterior/mapa.html`. Se abre desde «Dashboard anterior», al pie del tablero.

> **No subir versiones de v90 a la raíz:** los archivos de la raíz solo redirigen. Si hay que corregir el anterior, se cambia dentro de `anterior/`.

## Tablero: `nuevo/`

Versión rediseñada del dashboard, en `https://adrianruiz-ui.github.io/samsung-dashboard/nuevo/`. El dashboard v90 se conserva en `anterior/`.

- Mismo acceso con Google (@ganem.mx) y mismo permiso de solo lectura que el dashboard actual; comparte la sesión.
- Lee en vivo la hoja «Samsung MX | Base De Datos | 2027», que ya trae el histórico de 2026. Las siete pestañas de red se leen por nombre de encabezado (fila 2), así que mover columnas no lo rompe; si falta un encabezado obligatorio, avisa en pantalla.
- Selector de año: cada año se consulta por separado. La semana 1 se compara contra la última semana del año anterior. Las fechas de fin de diciembre con Semana 1 o 2 cuentan para el año siguiente.
- «Lo típico» = mediana orgánica de la misma red y formato en el año; si el año no junta 8 posts en un segmento, usa la base del año anterior.
- Sin datos en el repositorio: nada de la base se guarda en el código. Los datos leídos se guardan 10 minutos en la sesión del navegador; el botón de actualizar los vuelve a leer.
- Archivos: `index.html` (estructura y estilos), `loader.js` (acceso y lectura), `core.js` (datos, estado, muelles), `charts.js` (gráficas y hojas de detalle), `views.js` (los cuatro espacios).

### Pregúntale a la base en `nuevo/`

- `nuevo/ask-engine.js` es el motor del dashboard anterior (v90) copiado tal cual con sus dependencias, sin React. Está generado: no se edita a mano. Si el motor cambia en `anterior/`, se vuelve a extraer.
- `nuevo/ask.js` adapta las filas de la BDD 2027 a la forma que el motor espera (Intención ocupa el lugar de Objetivo) y dibuja las respuestas.
- Los dos archivos se cargan hasta el primer uso (botón «Pregúntale a la base», tecla `?` o una pregunta escrita en Ctrl K).
- Pendiente: preguntas de seguidores y metas, sinónimos del registro y el voto de utilidad.

#### Capa propia sobre el motor (29-dic-2026)

`ask.js` lee la pregunta antes que el motor y agrega, sin tocar `ask-engine.js` y sin enviar datos fuera del navegador:

- **Etiquetas creativas** de la BDD 2027 (Intención, Signal, gancho visual, estructura, edición, voz, música, recurso, beneficio, acción que pide): agrupa o filtra las publicaciones que el motor ya acotó. Si todavía no hay publicaciones clasificadas, lo dice.
- **Seguidores y metas**: `loader.js` expone `smxFollowers()`, que lee `✏️ Captura seguidores` y `✏️ Metas` solo cuando se piden. Sirve para cualquier año capturado. La tarjeta Seguidores de Hoy usa la misma lectura.
- **Preguntas encadenadas**: «¿y en TikTok?», «¿y por formato?», «¿y solo orgánico?» continúan la respuesta en pantalla; lo que la nueva menciona reemplaza y lo demás se conserva.
- **Lenguaje llano**: «gusta», «conecta», «responde» se leen como ER básico; «retiene», «aguanta» como VTR. Siempre se avisa cómo se entendió.
- **Contenido visible**: los primeros lugares de un ranking salen como tarjetas con el contenido incrustado desde su link.

### Mapa de campañas en `nuevo/`

`nuevo/mapa.js` dibuja el árbol de campañas dentro del tablero nuevo, sin librerías (lienzo 2D con proyección propia). Cada punto es una publicación, su altura es el indicador (VTR de 0 a 30 s o ER básico sin Stories) y el aro punteado marca la meta. Se arma por campaña y subcampaña, producto y campaña o red y formato, obedece al centro de control (periodo, pauta y filtros) y se puede recorrer semana a semana. El mapa 3D del dashboard anterior sigue en `anterior/mapa-3d.html`.

## Referencias de visualización del 29-dic en `nuevo/`

Adrian compartió 11 referencias y pidió aplicarlas todas. Quedaron así:

- **Cada punto es una publicación** (`grains` en `charts.js`, tarjeta `#gr` en Hoy): distribución de videos de 0 a 30 s (VTR) o posts de feed de Instagram (ER) frente a la meta. El titular dice cuántos la cumplen; la caja de hallazgo da el valor típico (mediana) y el rango donde cae la mitad.
- **Qué movió la cifra** (`moved` en `views.js`): la diferencia de promedios entre dos periodos se reparte exacta por grupo (suma del grupo entre el total de cada periodo) y se nombra la red o el formato que más pesó.
- **Notas ancladas** en la gráfica semanal de Resultados: semana más alta y más baja, con la campaña que más aportó y cuántas publicaciones llevaban pauta. La última semana no entra como «más baja» porque puede estar incompleta.
- **Metas de seguidores** en Hoy: medidor de rayitas (`tickMeter`) con lo logrado, lo que sumaría al ritmo de las últimas 4 semanas (rayado) y lo que falta. Es el mismo cálculo de Pregúntale.
- **Mini gráficas por fila**: tendencia por cuenta de seguidores (`sparkS`) y barritas por semana en cada campaña (`miniBars`).
- **Barra segmentada** del alcance por red y **mapa de calor formato por red** en Resultados; el mapa usa el indicador de la consulta rápida y raya las celdas con menos de 8 publicaciones.
- **Barra lateral**: anillo de avance por renglón (metas cumplidas, redes y campañas que cumplen VTR, cobertura de etiquetas, redes con publicaciones) y etiqueta con el estado al pasar el cursor.
- **`fx.js`** (se carga después de `views.js`): pastillas cuya selección se desliza, tarjetas de contenido que se inclinan hacia el cursor, entrada de tarjetas al llegar con el scroll, orbe de estado en Pregúntale y menú radial de acciones (arrastrar desde el botón hacia una acción y seguir hasta su opción; también con clic y teclado).
- **Tema**: el icono pasa de sol a luna y el cambio se abre en círculo desde el botón (View Transitions cuando el navegador lo permite).

Se conserva la regla de color de las metas (acento cumple, gris debajo). Nada de esto usa librerías ni manda datos fuera.

## Ajustes del 29-dic (madrugada) en `nuevo/`

Cambios pedidos por Adrian sobre el tablero en vivo.

- **Periodo**: el centro de control solo ofrece Semana, Mes y Año. El mes es mes calendario: un rango de mes lleva el mes (`r.m`) y `pool()` cuenta solo sus publicaciones; las fechas de fines de diciembre que caen en las semanas 1 o 2 cuentan para enero, igual que cuentan para el año. El mes se compara contra el mes anterior (enero contra diciembre del año previo). El filtro "Mes" salió del panel de filtros porque ahora es un periodo.
- **KPIs de Data**: VTR con meta de 25% en videos de 0 a 30 s (el VTR total, con todos los videos, se muestra como contexto y sin meta) y ER básico con meta de 5% solo en el feed de Instagram, sin Stories. La gráfica semanal de Resultados permite ver los tres, con línea de meta y barras de color según cumplan.
- **Hoy**: el orden del relato es metas, dónde se gana y se pierde, qué cambió, qué piezas lo explican y, al final, qué atender. La tarjeta de distribución se cuenta como "de cada 100, cuántas llegan a la meta" (cuadrícula de 100 puntos); la distribución completa sigue en "Ver cada publicación".
- **Contenidos**: en el top y bottom y en Pregúntale, el reproductor oficial de cada red se monta solo cuando la tarjeta se acerca a la pantalla (`cvHTML` en `views.js`, montaje en `fx.js`). Instagram, TikTok, X, Threads, LinkedIn y Facebook se dibujan a su ancho natural y se escalan al de la tarjeta. YouTube muestra la portada con botón de salida, porque el canal no permite reproducir fuera de YouTube. Las publicaciones con ER mayor a 100% quedan fuera del ranking y la nota lo dice.
- **Resultados por campaña**: una fila por campaña con VTR y ER contra su meta y cuántos posts orgánicos superan lo normal de su red y formato.
- **Desplegables**: todos los `<select>` se sustituyen por un menú propio (`fx.js`), con teclado y lectores de pantalla; el `<select>` sigue guardando el valor.
- **Capas flotantes**: hojas, menús, paleta y Pregúntale usan superficie propia (`--over`), borde y un fondo atenuado y desenfocado (`--scrim`).
- **Marca**: `brand.js` trae los logos vectoriales de Ganem y Samsung, en ese orden de izquierda a derecha (los mismos trazos del tablero anterior) y el nombre del equipo, Data & Planning.
- **Seguidores**: son seguidores nuevos del periodo, no se atribuyen a publicaciones. Las metas usan una barra delgada.

## Ajustes del 29-dic (segunda tanda) en `nuevo/`

- **Archivos siempre vigentes**: `index.html` pide `loader.js` y el resto de los archivos con un sello nuevo en cada carga (`?v=`), así el navegador no puede mezclar una página nueva con lógica vieja guardada. Además, si la página abierta es más vieja que la del servidor (`Last-Modified`), se recarga sola una vez. No hay número de versión que mantener a mano.
- **Periodo**: el orden es año, parte del año (Semana, Mes, Año completo) y cuál. En Semana se elige la semana viendo sus fechas; en Mes, uno o varios meses (`S.mons`; los rangos llevan `r.ms`). Varios meses seguidos se comparan contra el mismo número de meses anteriores; salteados no llevan comparación. En Año completo no hay selector: el año se elige con los botones de la izquierda.
- **Centro de control**: una fila con solo controles (tiempo a la izquierda, pauta y filtros a la derecha). El estado de la base pasa junto al título de la página.
- **Instagram**: el reproductor se recorta para dejar solo la pieza (sin cabecera ni pie), usando el alto que el propio reproductor avisa (`MEASURE`). Un Reel llena la tarjeta; fotos y carruseles se ven completos sobre fondo oscuro. Si la publicación ya no existe, se dice.
- **Mapa de calor**: el color sigue el lugar de cada combinación (de la más baja a la más alta) y las tres mejores llevan su número.
- **Resultados, piezas de la selección**: resumen (publicaciones, alcance, interacciones, VTR y ER contra sus metas) y cada publicación con su contenido y sus cifras. Con 20 piezas o menos va como primer capítulo; con más, al final, con orden elegible y tabla completa.

## Ajustes del 29-dic (tercera tanda) en `nuevo/`

- **Creatividad** pasa a ser una guía de decisiones creativas con cuatro capítulos: qué repetir y qué repensar, qué dice la data de cada decisión (duración, día, tipo de contenido, etapa, producto, influencer, subtítulos, IA y las etiquetas 2027 cuando existan), cruces de dos decisiones y la receta de cada red. Todo se mide contra lo normal de cada red y formato, solo orgánico y sin Stories. Un patrón es "firme" con 20 publicaciones o más y diferencia clara; con menos es "primera señal". Se quitó la sección de etiquetas faltantes.
- **Transiciones sin trabas**:
  - La barra lateral se arma una vez y después solo se actualiza. Por dentro conserva su ancho: al plegarla cambia el ancho visible, los textos se desvanecen y el fondo de cada renglón se encoge; nada se apaga ni se prende de golpe. Las listas de capítulos se abren y cierran con altura animada.
  - Al plegar o desplegar, la página se acomoda una sola vez y luego solo se desliza (antes se recalculaba en cada cuadro, con todo y reproductores).
  - La barra de control ya no cambia de tamaño al hacer scroll; solo cambia su sombra.
  - Las capas flotantes (hojas, Pregúntale, buscador) ya no desenfocan toda la pantalla en vivo: ese desenfoque era lo que más cuadros tiraba. El fondo se atenúa un poco más para que la capa siga distinguiéndose.
  - Regla para lo que venga: animar solo `transform` y `opacity` en lo que cubre la página; nada de `display:none` como estado de una transición ni desenfoques de pantalla completa.
- **Previsualización según la red**: el loader lee también la columna `Copy` (opcional). La BDD 2027 la tiene en todas las redes; la de 2026 solo en TikTok, X y Threads, y lo que faltaba de 2026 se guarda en la columna `Copy` de la BDD 2027, que es la que manda al juntar las dos hojas. Un post de texto con copy se muestra como tarjeta de texto propia, sin reproductor. Los reproductores de X y Threads avisan su alto y se centran en el marco, que toma el color del reproductor. Los Shorts usan su portada vertical (`oar2.jpg`) y los videos horizontales su portada 16:9 sobre un fondo desenfocado de la misma imagen. Debajo de cada pieza con copy van sus dos primeras líneas.
- **Mapa de campañas con lectura y piezas**: arriba, una lectura rápida (qué ramas concentran la mitad de las publicaciones, lo que más empuja, lo que más pesa hacia abajo o queda más lejos de la meta, y la apuesta chica que rinde), siempre con ramas de 8 publicaciones o más; cada hallazgo abre su rama. Tres formas nuevas de armar el árbol (red y campaña, etapa y campaña, tipo de contenido y formato). Al abrir una rama debajo de la meta se dice cuánto subiría el promedio del árbol si llegara. Capítulo 3: las piezas más altas y más bajas de la rama abierta, con su contenido a la vista.

## Ajustes del 29-dic (cuarta tanda) en `nuevo/`

- **Copy en todas las redes** (`nuevo/copy.js`): el tablero lee el texto de cada publicación con reglas locales (sin IA y sin mandar nada fuera) y lo ordena en nueve decisiones: apertura, propósito, voz, llamado, largo, hashtags, emojis, lugar del producto y tema. Cada red entra sola en cuanto la base trae su columna `Copy`. El loader guarda hasta 700 caracteres por copy y, si lo recorta, su largo, hashtags y emojis reales.
  - Las decisiones de copy entran a Creatividad igual que las demás: cuentan en «qué repetir y qué repensar», se cruzan con cualquier otra decisión, tienen su vista propia en el capítulo 2 (interruptor «La pieza / El texto») y suman dos renglones a la receta de cada red.
  - **Estudio de copy** (capítulo 5): se escribe o pega un texto, el tablero marca su apertura, hashtags, producto y llamado, y lo lee contra la historia de cada red en una matriz (una fila por decisión, una columna por red). Dice en qué red encaja mejor, qué probar (solo patrones firmes), qué palabras suyas tienen historia y cuáles copys publicados se le parecen. Usa toda la historia de la base, no solo el periodo.
  - **Biblioteca de copys**: los textos que más y menos rindieron por red (con «Usar como base»), las palabras y hashtags que acompañan a lo que rinde, y el mismo copy publicado en varias redes, comparado contra lo normal de cada una.
  - La ficha de cada publicación muestra su copy y su lectura.
- **Isotipo de Ganem** (la g dentro del aro) con la barra lateral plegada, en lugar de «D&P». Vector en `nuevo/brand.js` (`LOGO_GM`).

## Ajustes del 29-dic (quinta tanda) en `nuevo/`

Veinte mejoras aprobadas del análisis del 29-dic y un pulido completo. Todo corre en el navegador: nada se envía fuera y no se usa ningún servicio de IA.

- **Weekly para el cliente** (`nuevo/weekly.js`, se carga al entrar a Reporte semanal): es la base de la sección. Tres láminas en inglés (portada, semana y seguidores) con revisión de la data, campañas sugeridas por alcance con su pieza testigo, puntos clave que escribe el equipo y vista previa. Cada lámina se describe una sola vez como una lista de piezas medidas en pulgadas; de ahí salen la vista previa y la presentación de Google Slides, que se crea en el Drive de quien oprime el botón junto con una hoja de respaldo (el corte de la semana y los datos de las dos gráficas ligadas). El permiso para crear archivos (`drive.file`) se pide solo en ese momento con `smxGrant` en `loader.js`, alcanza únicamente los archivos que crea el tablero y no se guarda. Las láminas extra se piden como se le pediría a alguien del equipo, o pegando el mensaje del cliente: un intérprete por reglas (sin IA) reconoce los nombres de la base y separa el pedido en bloques (performance, alcance por semana, VTR, split, top assets y los que se llenan a mano, marcados como ajenos a la base). La lista se corrige con un clic o con otra frase («quita…», «pon el top 3», «mejor por producto», «contra…»), pregunta solo lo que falta, dice qué cortes tienen datos y los pedidos se guardan con nombre. Nunca entran solas y las de la semana anterior solo se ofrecen. Con el mismo pedido salen el paquete de lanzamiento (resumen y una lámina por producto contra su antecesor, en las primeras semanas de cada uno; la tabla de antecesores se llena ahí mismo) y los cierres de mes o de trimestre («cierre de diciembre», «cierre trimestral de…»). Si un pedido no cabe en una lámina se elige entre repartirlo o condensarlo, y se sugiere lo que suele pedirse después. Requiere que el proyecto de Google del tablero tenga activas las API de Google Slides y Google Sheets. Los logos en PNG de `nuevo/img/` existen porque Slides solo trae imágenes por dirección pública. **Actualizar sin rehacer:** la pestaña «Borrador» de la hoja de respaldo guarda cada pieza tal como salió del tablero; «Actualizar la presentación» compara pieza por pieza y pone al día, en la misma liga, solo lo que nadie tocó en Slides. Lo que el equipo escribió o movió se respeta, y una cifra corregida a mano que en la base ya es otra se muestra para decidir, no se pisa. Por el permiso limitado de Drive solo puede actualizar quien creó la presentación. **Datos para escribir:** junto a cada texto hay cifras de la semana (qué subió, qué bajó, qué pieza pesó más) que se insertan con un clic; son datos de la base, la redacción es del equipo.
- **Reporte semanal** (`nuevo/report.js`, espacio propio): seis láminas de la semana contra la anterior (resultados, KPIs de cuenta, seguidores, piezas, campañas y notas). Cada una se copia o se descarga como imagen PNG; «Descargar las 6 láminas» baja todas. **Resumen para teléfono**: una sola imagen vertical.
- **Exportar cualquier tarjeta como imagen** (`nuevo/export.js`): botón de descarga o menú «⋯» de cada tarjeta. Se arma en el navegador con las fuentes incrustadas.
- **Tacómetro de KPIs**: solo donde hay un indicador contra su meta (VTR de 0 a 30 s contra 25% y ER básico de feed de Instagram contra 5%), en Hoy, en el reporte y en el resumen. No se usa en indicadores sin meta.
- **Promedios por red y formato** (Resultados, capítulo 3): tabla de consulta con respuesta escrita lista para copiar y «consulta rápida» con cualquier indicador por formato, red o campaña.
- **Señales de distribución** en la ficha de cada publicación (alcance de seguidores y no seguidores, recomendado, impresiones por persona, según lo que capture cada red) y **los tres ER de Instagram** como lectura (básico con meta; con views y LAO sin meta).
- **Arranque de 2027**: mientras el año tenga menos de 40 publicaciones orgánicas medibles, Creatividad usa 2026 como base y lo dice; un botón deja ver solo 2027. Las gráficas semanales muestran las últimas semanas de 2026 como contexto.
- **Avance de etiquetado** en Control (por red y por etiqueta, con las piezas que faltan) e **Intención y Signal** como cortes y filtros (Signal aparece en cuanto la base lo registre).
- **Movimiento con continuidad** (`core.js`, `charts.js`): una marca que ya estaba a la vista sigue desde donde está al cambiar de periodo, filtro o indicador (nunca pasa por cero); las barras cambian de lugar deslizándose; la gráfica semanal se transforma entre indicadores sin rearmarse.
- **Ficha que nace de su tarjeta**: la hoja crece desde el elemento tocado sin deformar su contenido; ficha a dos columnas con la pieza, el veredicto contra lo típico, sus KPIs y sus decisiones creativas. **Comparar dos piezas** lado a lado desde la ficha.
- **Viaje del mapa**: al cambiar de jerarquía, cada publicación viaja a su nueva rama.
- **Estados vacíos y de carga**: si una selección no tiene publicaciones, el tablero lo dice una sola vez y ofrece salidas con su conteo (quitar un filtro, ir a la semana más cercana con datos, ver todo el año). Carga con barra de avance y mensajes.
- **Cambio de tema** con fundido y halo (más ligero que la apertura circular anterior).
- **Lectura y accesibilidad**: texto secundario con contraste AA en claro y oscuro (`--ink3` solo para texto, `--mark` para marcas de gráfica), nada por debajo de 11 px, «Saltar al contenido», nombres accesibles en controles, objetivos de toque de 28 px o más.
- **Concordancia y redondeos**: «1 video» en lugar de «1 videos» en todo lo que se pinta (`sg1`, `sgDom` y un observador en `fx.js`; nunca toca el texto de las publicaciones); una participación de 99.7% no se muestra como 100% ni una de 0.04% como 0.0%; una caída casi total dice «más de 99%»; un valor sin cambio dice «igual que».
- **Datos raros fuera de los ejemplos**: ER mayor a 100% no entra a los copys de ejemplo ni a los arranques del estudio; VTR mayor a 100% no entra a las piezas más altas del mapa (misma regla que el top de Resultados).
- **Primera señal a rayas**: en Creatividad, las barras de un patrón con pocas publicaciones («primera señal») van rayadas, igual que «pocos datos» en el resto del tablero.
- **Teléfono**: menú de cada tarjeta en la esquina, grupos de pastillas que se deslizan completos, tabla «Corrige primero» por renglones, tabla por red sin deslizar y contenido que se desvanece bajo la barra inferior.
- **Rendimiento**: el remuestreo que decide si un patrón es «firme» (`bootCI` en `views.js`) da las mismas cifras pero ya no ordena cada muestra; la primera entrada a Creatividad pasó de 1.2 s a 0.05 s en la prueba. Las lecturas se calientan en ratos libres (`creWarm`). Las hojas pintan su contenido antes de empezar a moverse.
- **Prueba fija de fluidez** (`nuevo/fluidez.js`, se carga solo al pedirla): liga «Probar fluidez» al pie de la página o Ctrl K, «Prueba de fluidez». Recorre siempre las mismas 17 interacciones (menú, semana, filtros, ficha, scroll, los espacios y el tema), cuenta los cuadros de cada una y deja el resultado listo para copiar. Sirve para comparar antes y después de un cambio en la computadora y con los datos reales de quien la corre.

## Ajustes del 29-dic (sexta tanda) en `nuevo/`

Revisión en vivo de Adrian (PR 27 a 32). Todo sigue corriendo en el navegador, sin enviar datos fuera.

- **Redacción**: el ER nunca se describe como «respuesta» (se confunde con comentarios); se usa «interacción» y «ER básico contra lo normal». Donde ninguna opción se separa, el texto dice «en esta decisión la data no marca diferencia».
- **Creatividad obedece al centro de control**: periodo y filtros aplican a las decisiones y al estudio de copy (`creAll` apagado por defecto; el botón «Todo AÑO» sigue). Con pocas publicaciones el titular lo dice y sugiere ampliar.
- **Mapa de campañas**: «Lo que cuenta el árbol» va debajo del árbol y es general (publicaciones, alcance, VTR y ER contra sus metas), no limitado al indicador a la vista.
- **Previsualizaciones**: mismo formato en todas las secciones (rejilla de 5 tarjetas 9:16). Los reproductores se conservan al cambiar de vista (`cvPark` y `take` en `fx.js`, con `Element.moveBefore`); TikTok se pide de a poco y se reintenta si no arranca, con respaldo visible.
- **Gráficas adaptables al periodo**: semana = día por día contra la semana anterior; un mes = día por día; varios meses = sus semanas; año = 52 semanas. Aplica a la gráfica de Resultados (`weekChart`), a las tarjetas de Hoy (`dotCols`) y a la tabla por red (`sparkB`).
- **Reporte semanal en PowerPoint editable** (`nuevo/pptx.js`, se carga solo al pedirlo): botón «Descargar PowerPoint». Portada y seis láminas con textos, tablas y gráficas nativas (se editan en PowerPoint, Keynote o Google Slides), tacómetros armados con formas, ligas a cada publicación, notas del orador con la fuente y las definiciones, y tema con Poppins y Montserrat y la paleta del tablero. Las láminas en imagen siguen disponibles.
  - Usa [PptxGenJS](https://github.com/gitbrent/PptxGenJS) 3.12.0 (licencia MIT), copiada en `nuevo/vendor/pptxgen.bundle.js` para no depender de un CDN. El archivo se arma en el navegador.
  - Las tipografías no van incrustadas: quien abra el archivo necesita Poppins y Montserrat instaladas (o PowerPoint las sustituye).

## Siguiente nivel (29-dic, séptima tanda) en `nuevo/`

Las 21 mejoras que Adrian aprobó de la lista de 40, el conteo por tipo de contenido y lo que pidió revisando en vivo (PR 33 a 58). Todo sigue corriendo en el navegador, sin enviar datos fuera.

**Regla general de esta tanda:** cualquier gráfica, lectura o frase obedece al periodo, la pauta y los filtros del centro de control.

- **Conteo por tipo de contenido** (`tcTile` en `more.js`): capítulo de Resultados con un tacómetro por tipo. No hay meta por tipo; el arco es la parte del total.
- **Buscar, ligas y vistas** (`core.js`, `views.js`): Ctrl K busca por copy o por el ID dentro de la liga; la dirección lleva la vista completa (espacio, periodo, pauta, filtros, tarjeta o pieza); las vistas se guardan en este navegador (`smx-vistas`). El cambio de año siempre pasa por `goYear`.
- **Muro de piezas y miniaturas** (`updWall`, `rowThumb`): portada real solo donde la red la da sin reproductor (YouTube, capturas de Stories); en las demás, el formato dibujado.
- **Contexto en la línea de tiempo y etiquetas directas** (`ctxLay` en `charts.js`): hitos de campaña y semanas de pauta fuerte bajo la gráfica de tiempo; leyendas redundantes fuera.
- **Intención y Signal** (`sigHTML` en `more.js`) y **bitácora de aprendizajes** (`hypHTML`): capítulos de Creatividad. La bitácora vive en este navegador.
- **Previsualizaciones** (`views.js`, `fx.js`): mismo marco en todas las redes, sin huecos claros ni franjas (`scrolling=no`, tarjeta centrada, reintento único si la red no avisa su alto).
- **Detalle con un clic**: un clic en zona libre de la tarjeta abre su detalle; los tres puntos quedan para lo demás.
- **Carga y sincronización en vivo** (`loader.js`): arranca de una copia local (IndexedDB `smx-bdd`), lee la hoja en una sola llamada y la compara cada 60 s; si cambió, recarga sola cuando nadie está usando el tablero. Sheets no avisa cambios, por eso es sondeo. La sesión de Google dura una hora.
- **Tacómetros** (`ggKit` en `report.js`): una sola carátula para KPIs, reporte, ficha (contra lo normal) y conteo por tipo.
- **Nitidez**: láminas a 3840×2160, tarjetas exportadas a escala 3, lienzo del mapa a la densidad real, favicon vectorial.
- **Logos de redes** (`pIc` en `brand.js`; glifos de Simple Icons 11, CC0) junto al nombre de cada red.
- **Pregúntale con gráfica y fijar en Hoy** (`ask.js`): se guarda solo la pregunta (`smx-fijadas`), nunca la respuesta; cada tarjeta fijada hereda periodo y filtros.
- **Mapa con buscador y minimapa** (`mapFind`, `mapMini` en `mapa.js`).
- **Estudio de copy con dos versiones** (`cpCmp` en `copy.js`).
- **Un solo juego de iconos** (`GI`, `giDom` en `core.js`): los signos que no existen en Poppins ni Montserrat (✓ ▲ ▼ → ✕ ⋯ ▶ ★ y otros) se cambian por trazos propios al pintarse. Al escribir código se puede seguir poniendo el signo en el texto.
- **Tema oscuro con dirección propia**: variables oscuras con tinte azul, luz tenue fija de fondo y filo de luz en las tarjetas.
- **Pantallas anchas** (bloque en línea al final de `<head>`): desde 1,800 puntos de ancho el tablero crece con `zoom` de CSS. Se apaga con `?ancho=0`.
  - **Trampa para código nuevo:** con zoom, el bloque redefine `getBoundingClientRect`, `clientX/Y`, `pageX/Y`, `innerWidth/Height`, `scrollX/Y`, `scrollTo`, `elementFromPoint` y `devicePixelRatio` para que todo esté en puntos de diseño. No cubre `getClientRects`, `offsetX/Y`, `visualViewport` ni el `rootMargin` de IntersectionObserver. En CSS se usa `calc(N*var(--vw))` y `calc(N*var(--vh))`, no `vw` ni `vh` directos.
- **Movimiento** (solo `transform` y `opacity`; nada corre con movimiento reducido):
  - *Cifra que viaja* (`figSrc`, `figGo` en `charts.js`): al abrir un detalle, la cifra tocada vuela a su lugar en la hoja. Se empareja por texto idéntico.
  - *Gráfica que se transforma* (`wkMorph`): la gráfica de tiempo se acerca, se aleja o se desliza al cambiar de periodo. Una gráfica de tiempo nueva que quiera el efecto pasa `dom` (días desde el 1 de enero) a `weekChart`.
  - *Entrada coreografiada* (`fx.js`, clase `cho`): título, tarjetas y luego sus marcas.
- **Hoy como relato continuo** (`relato` en `views.js`): párrafo «El periodo en una lectura» (cada frase baja a su capítulo; «Copiar relato») y una frase puente bajo cada pregunta. Sale de las mismas cifras de las tarjetas.
- **Gestos en teléfono** (`views.js`): deslizar de lado cambia de periodo y una pastilla dice a dónde se va; la hoja de detalle se cierra arrastrándola hacia abajo; mantener el dedo sobre una tarjeta abre su menú. Lo que ya se desliza de lado (carruseles, filas de botones) conserva su gesto.
- **Pantalla de oficina** (`tvStart` en `views.js`): botón de presentación, tecla O, Ctrl K o `?tv=1` en la dirección. Rota sola cada 20 s por las tarjetas de Hoy y Resultados con el periodo y los filtros puestos, dice arriba la pregunta que contesta cada tarjeta, pide pantalla completa, mantiene la pantalla despierta y se reanuda sola tras la recarga automática por datos nuevos. Esc para salir.
  - Límite: la sesión de Google dura una hora; al vencer, la pantalla sigue rotando con los últimos datos y lo dice arriba a la derecha hasta que alguien vuelva a entrar.

Probado en Chromium simulado (escritorio, teléfono con eventos táctiles, 2,560 de ancho, tema claro y oscuro). Falta verlo en teléfonos reales, Safari, Firefox y con una sesión real.


## Fluidez (29-dic, octava tanda) en `nuevo/`

Vino de la prueba de fluidez corrida en un teléfono real: cambiar de periodo, de espacio o de tema dejaba cuadros de 45 a 88 ms. La causa: cada acción armaba y llenaba todas las tarjetas del espacio en un solo cuadro, y por el camino pedía medidas a la página varias veces (cada una obliga al navegador a recalcularla entera).

- **Armado por partes** (`views.js`, bloque `lzRun`/`lzPump`/`lzFlush`; `mapa.js`). La función que llena cada espacio es un generador (`function* updHoyG`, `updResG`, `updCreG`, `updCtlG`, `updMapG`): hace primero las cuentas y lo de arriba, y antes de cada tarjeta siguiente hace `yield 'idDeLaTarjeta'`, en el orden en que aparecen en la página. El conductor llena en el mismo cuadro lo que está a la vista (con un tope de 5 ms por cuadro) y deja lo de abajo para cuando la página está quieta; lo que se llena fuera de la vista no se anima (`LZOFF` en `core.js`).
  - **Tarjeta nueva en un espacio**: su llenado va después de un `yield 'suId'` dentro del generador del espacio, en su lugar según el orden de la página.
  - **Si algo necesita la página completa ya** (saltar a una tarjeta, imprimir, presentar, restaurar el desplazamiento): llamar `lzFlush()` antes. Si necesita el mismo cuadro sin tope de tiempo, `updRes(true)`.
  - Al terminar cada tramo se vuelven a poner los menús de las tarjetas (`xpDecor`) y, si cambiaron los capítulos, la barra lateral.
- **Medidas agrupadas** (`core.js`): `VW`/`VH` (ancho y alto de la ventana, en caché), `RWV` (cambia al cambiar el tamaño o al llegar las tipografías), `FONTS`, `rd(leer)` (junta las lecturas en un solo momento del cuadro; `leer` devuelve la función que escribe) y `cwOf(el)` en `charts.js` (ancho en caché). Código nuevo que mida la página durante una actualización debe usar estos en vez de `innerWidth`, `offsetWidth` o `getBoundingClientRect` directos.
- **Reproductores con la página quieta, solo en teléfono** (`fx.js`, `CALM`/`ask`): ahí el código de cada red corre en el mismo hilo que mueve la página, así que se piden de uno en uno cuando nada se mueve (la hoja ya llegó, el dedo ya soltó); ninguno espera más de 2.5 s. En computadora se piden de inmediato, como antes.
- **Cambio de tema en teléfono** (`theme` en `views.js`): sin fundido de página completa; cambia de una vez y queda el halo que sale del botón. En computadora sigue el fundido.

Medido en Chromium simulando un teléfono de 402×812 con el procesador frenado a la mitad (lo que más se parece al teléfono de la prueba): el peor cuadro pasó de 67–150 ms a 17–33 ms en cambios de periodo y de espacio. No se pudo medir en Safari de iPhone: la comprobación real es volver a correr «Probar fluidez» en el teléfono.

### Escritorio (misma tanda, segunda vuelta)

Revisión de 53 pasos en escritorio (los 17 de la prueba más periodo, filtros, detalle, Pregúntale, paleta, presentación, rueda en los cinco espacios y ratón sobre tarjetas, gráficas, tabla y mapa), con traza del hilo principal: por paso, la tarea más larga y de qué está hecha.

- **Cercanía sin medir** (`views.js`, `LZP`/`lzIO`/`lzWatch`/`lzNear`): el conductor del armado por partes ya no pregunta la posición de cada bloque en cada cuadro; un observador de intersección lleva la cuenta de qué bloques de `#main` están a la vista o arriba de ella. Un bloque recién creado espera un cuadro a que el observador lo reporte.
- **Selección guardada** (`core.js`, `pool`/`poolRaw`/`POOLC`): `pool(r)` guarda el resultado por combinación de periodo, pauta y filtros y entrega una copia. Cada tarjeta lo pedía y recorría toda la base cada vez. Si algún día los datos cambian sin recargar la página, hay que vaciar `POOLC`.
- **Marcador de capítulo** (`spyLater` en `views.js`): se calcula cuando el cuadro ya se pintó.
- **Gráfica de puntos del año** (`dotChart` en `charts.js`, clase `dy`): entra por columnas, de izquierda a derecha (52 animaciones), en vez de punto por punto (624 a la vez en la vista de año). La de periodos cortos (`dotCols`) no cambió. *(Desde el 29-dic por la noche ya no son puntos: `dotChart` y `dotCols` dibujan barras, ver «Barras contra la meta».)*
- **Pregúntale** (`askWarm` en `views.js`): su motor se lee en un rato libre a los pocos segundos de abrir el tablero, donde el navegador avisa de ratos libres. El primer clic ya no espera a leerlo.
- **Reproductores en computadora** (`fx.js`, `DQ`/`dqRun`): entran de uno por cuadro en vez de todos en el mismo instante.

Resultado en la traza (Chromium, 1,440×900): las tareas de más de 10 ms en toda la secuencia bajaron de 106 a unas 70, y pasar a año completo de 35 a 4. Lo que queda por encima de un cuadro es de una sola vez por acción: restilar toda la página al cambiar de tema (unos 20 ms), entrar y salir de presentación (20 a 30 ms) y el primer cuadro al entrar a un espacio (20 a 25 ms con la traza encendida, 8 a 12 sin ella).

## Exportar a Excel (29-dic, novena tanda) en `nuevo/`

El tablero anterior exportaba a Excel y el nuevo no. Regresa, con un libro que ya trae formato.

- **Dónde**: botón de descarga en la barra de arriba (`#bXls`) y la acción «Exportar a Excel» en el buscador (Ctrl K). El archivo `nuevo/xlsx.js` se lee hasta que se pide.
- **Qué respeta**: el periodo que se está viendo (o todo el año, a elección), la pauta y los filtros del centro de control. El diálogo lo dice antes de descargar y el libro lo repite en su primera pestaña y en el nombre del archivo.
- **Pestañas** (cada una se puede quitar): Resumen contra las metas de Data, Por red, Por formato, Por campaña, Por mes y Por semana (solo si el periodo tiene más de uno), y Publicaciones, una por renglón, con 17 columnas esenciales o las 48 completas (medidas de apoyo, etiquetas creativas y los primeros 700 caracteres del copy, que es lo que el tablero guarda).
- **Cifras**: salen de las mismas funciones del tablero (`pool`, `vtrOf`, `erOf`), así que coinciden con las tarjetas. VTR = promedio de los videos de 0 a 30 s; ER básico = promedio del feed de Instagram; el VTR total va como contexto, sin meta.
- **Formato**: Poppins en títulos y Montserrat en celdas, encabezado oscuro fijo, filtros puestos, anchos de columna, porcentajes y fechas como números de verdad (se ordenan, se filtran y sirven en fórmulas), azul para lo que cumple la meta y gris para lo que queda debajo, liga a cada publicación y hoja lista para imprimir a lo ancho.
- **Cómo se arma**: el `.xlsx` se escribe a mano (XML + JSZip, que ya viene dentro de `vendor/pptxgen.bundle.js`); no se agregó ninguna librería ni se pide nada a otro servidor. Los datos no salen del navegador.
- **Fecha de cada pieza**: la base guarda día y mes; el año se deduce de la semana (la semana 1 puede empezar en diciembre del año anterior).

## Historias (29-dic, décima tanda) en `nuevo/`

Espacio nuevo, **Historias** (grupo Análisis de la barra lateral, tecla 7, buscador): la misma base contada con figuras, áreas y pasos. Cada historia es una sola gráfica que cambia de estado; en cada paso cambia la frase, la cifra cuenta y la unidad va rotulada. Vive en `nuevo/story.js`.

- **Relato por pasos**: fichas con el nombre de cada paso, botón de reproducir y pausar. Corre solo la primera vez que la historia queda a la vista; con movimiento reducido no corre y los pasos se cambian a mano. Al cambiar periodo, pauta o filtros la historia se recalcula y se queda en el paso donde estaba.
- **Barra al pie de cada historia**: la unidad ("1 estadio = 87,523 lugares · Cada figura = 20 estadios"), la fuente con su corte y número de publicaciones, y la nota de método.
- **1. ¿Cuántos estadios llenó el alcance?** Un Estadio Azteca que se llena sección por sección; la vista se aleja y aparece el alcance del periodo en estadios; luego pauta y orgánico, por red (las figuras viajan a su grupo, con el color y logo de cada red), contra el periodo anterior y la pieza con más alcance (abre su ficha). Si el alcance no llena un estadio, se enciende solo la parte que corresponde.
  - La equivalencia es una sola constante, `HS_CAP` en `story.js` (87,523, el aforo del estadio antes de su remodelación). No es un indicador nuevo: es el alcance de la base dividido entre ese aforo.
  - Se dice "alcance", no "personas": el alcance se suma por publicación y una misma persona puede contarse más de una vez. Va escrito al pie.
- **2. ¿Cuántos videos llegan a la meta?** Cada pantalla es un video de 0 a 30 s y se llena hasta su VTR; una raya en cada pantalla marca la meta de 25%. Pasos: los videos, cuánto se vieron (promedio contra la meta de Data), la marca, por red y los extremos. Tocar una pantalla abre la pieza. Con más de 200 videos cada pantalla junta varios de la misma red y del mismo lado de la meta.
- **3. ¿Cuánto del resultado viene de la pauta?** Tres cuadros donde lo que cuenta es el área: qué parte de las publicaciones, del alcance y de las interacciones básicas lleva pauta, y su vuelta para lo orgánico. Con «Orgánico» o «Pauta» puestos avisa que necesita «Todo».
- **Lupa** (historia 1): cuando lo orgánico no llega a llenar una figura, una lupa lo acerca con su propia escala, rotulada dentro de la lupa.
- **4. ¿Qué días levantaron el alcance?** El alcance del periodo como cordillera (por día en semana o mes, por semana en varios meses o el año; lo posterior al corte de la base no se dibuja). Tres picos anotados, cada uno con su parte del total y la pieza que más aportó (abre su ficha); al final, un relieve por red, cada uno con su propia escala, para comparar cuándo tuvo su pico cada red.
- **5. ¿Qué red llegó primero?** Carrera de redes: el periodo se reproduce y las barras acumulan alcance y se rebasan; la frase narra los saltos grandes y los cambios de líder. En lugar de fichas lleva una línea de tiempo que se toca o se arrastra. Sin reproducir muestra el cierre.
- **Cómo está hecho**: SVG y HTML; solo se animan `transform`, `opacity` y `fill`. Las figuras conservan su identidad entre pasos (no se vuelve a escribir el DOM) y por eso viajan de un acomodo a otro. Sin librerías nuevas.
- **Ligas**: el espacio viaja en la dirección como los demás (`#his-...`).

### Fuente y método al pie de cada tarjeta (misma tanda)

Cada tarjeta de datos de Hoy, Resultados, Creatividad, Mapa y Control lleva al pie una línea con la fuente, el corte de la base, cuántas publicaciones tiene la selección y, donde aplica, cómo se calcula (`srcBar()` y `SRC_M` en `story.js`, llamada desde `update()`). Las imágenes que se descargan de una tarjeta llevan esa misma línea. Para agregar la nota de método de una tarjeta basta su id en `SRC_M`.

### Sigue una pieza (misma tanda)

Desde la ficha de una pieza, «Seguir en las gráficas» la deja señalada en naranja (`--fol`, color reservado para esto) donde aparezca: tarjetas y renglones de tabla, la columna de su día o semana en las tarjetas de meta de Hoy, su pantalla y su día en Historias. Una pastilla abajo (`#folC`) dice a quién se sigue y en cuántos lugares de la vista está. Vive al final de `story.js` (`FOL`, `folSet`, `folTargets`, `folMark`); un observador vuelve a señalar lo que se pinta después. Dura la sesión. Falta: mapa 3D, vista de año de las tarjetas de meta y barras por red y formato.

## Tacómetros con volumen (29-dic, noche) en `nuevo/`

Idea 60 de la lista de 3D: el tacómetro se lee como instrumento físico sin dejar de ser un solo SVG nítido. `ggKit()` en `report.js` agrega a la carátula un aro (`.gb`), un canal con degradado (`.gt`), brillo y sombra que siguen al arco de valor (`.gh`, `.gs`) y un botón esférico; `paint()` y `updTc` (`more.js`) los mueven junto con el arco. Estilos `.gg .gb/.b0/.b1/.t0/.t1/.gh/.gs/.k0/.k1` en `index.html`, con su versión oscura. Aplica a Hoy, Resultados (conteo), Mapa, Reporte y ficha; las descargas como imagen lo conservan.

Se probó inclinar la carátula hacia el puntero y se descartó: al girarla en 3D el texto se ablanda, y nada puede verse pixelado.

## Interacciones básicas y ER básico primero (29-dic, noche) en `nuevo/`

Regla de Adrian: «siempre vamos a priorizar interacciones básicas y el ER básico (aplica para todas las secciones)». En cualquier lugar donde haya que elegir qué indicador abre, cuál va primero o con cuál se titula, van las interacciones básicas y el ER básico; alcance y VTR siguen, pero después.

- **Hoy**: la tarjeta de ER básico va antes que la de VTR (también en «De cada 100»); el relato abre con publicaciones, interacciones básicas y alcance, y nombra el ER básico antes que el VTR; «Qué cambió» lista primero interacciones básicas y ER básico.
- **Resultados**: la gráfica en el tiempo abre en interacciones básicas (`wkM`), la consulta rápida y el cruce de formato por red en interacciones básicas promedio (`exM`), las piezas se ordenan por ER básico (`pzS`, con la opción nueva «Más interacciones básicas»); la tabla por red pone interacciones básicas y ER básico antes del alcance, se ordena por interacciones básicas y su reparto y titular usan esa cifra; en campañas la columna de interacción va antes que la de retención.
- **Mapa de campañas**: abre en Interacción (ER básico) (`MP.mode`).
- **Reporte semanal**: el titular de KPIs nombra primero el ER básico.
- Los selectores dicen «Interacción (ER básico)» completo.
- **Historias**: la 4 (relieve) y la 5 (carrera de redes) cuentan interacciones básicas en lugar de alcance (`hsIb` arma la unidad); la 3 (ciudad) muestra primero el paso de interacciones y después el de alcance. La 1 sigue en alcance: es la equivalencia en estadios que pidió Adrian.
- Pendiente con la misma regla: Pregúntale y el orden de columnas de las descargas.

Reporte semanal y descargas (30-dic): `rpAgg` suma `basic`; la lámina 1 titula, compara, reparte por red y dibuja las 12 semanas con interacciones básicas (el alcance queda como columna); la lámina 2 pone primero el tacómetro de ER básico; la 4 abre el renglón de cada pieza con ER básico e interacciones básicas; la 5 ordena y titula campañas por interacciones básicas. `pptx.js` y el resumen para teléfono (`rpPhone`) siguen el mismo orden. En `xlsx.js` las hojas por grupo y la de publicaciones llevan interacciones básicas y ER básico antes de alcance y VTR, y los grupos se ordenan por interacciones básicas. El reporte ya no muestra interacciones totales.

Pregúntale (30-dic): `ask-engine.js` no se toca; la regla vive en `ask.js`. `prio()` corrige lo que el motor entendió: «interacciones» sin apellido son las básicas (`binter`; «interacciones totales» sigue dando las totales) y un ranking que no nombra métrica («los mejores posts de septiembre») ordena por interacciones básicas en lugar de alcance. `prioR()` ordena la lista del resumen por interacciones básicas y abre su renglón con ellas y con el ER básico. La tabla de publicaciones lleva Inter. básicas y ER básico antes de Alcance; ejemplos, ayuda y capacidades nombran primero esas dos medidas.

## Cambio de tema sin saltos (29-dic, noche) en `nuevo/`

Adrian: «cuando se cambia de claro a oscuro hay algo que salta». Causa medida: al cambiar el tema, más de cien piezas corrían su propia transición de color (200 a 400 ms, cada una a su ritmo) debajo del fundido general de 380 ms. `theme()` en `views.js` ahora:

- pone la clase `thsw` en `<html>` mientras dura el cambio: ninguna pieza corre transiciones propias (solo el ícono del botón), así que el tema nuevo queda completo de una vez;
- en computadora, con transiciones de vista, abre la vista nueva en círculo desde el botón (`thvt`, animación `thin`, recorte sobre la imagen ya pintada; centro y radio en porcentajes para no depender de la escala de la página);
- en teléfono o sin transiciones de vista, pasa por un velo del color de fondo nuevo (120 ms de entrada, 300 de salida, solo opacidad);
- con movimiento reducido cambia de inmediato; ignora clics mientras un cambio sigue en curso (`theme.busy`).

Se quitó el halo `.thr`.

## Barras contra la meta (29-dic, noche) en `nuevo/`

Las tarjetas de VTR y ER básico de Hoy ya no usan columnas de puntos (Adrián: «¿podemos tener una opción más linda de gráfica?»). `dotChart` (año, una barra por semana) y `dotCols` (semana o mes, una barra por día; varios meses, por semana) conservan su nombre y sus datos, pero dibujan barras de punta redonda con luz arriba (`barHead`, `barOne`, `barTop`, `barD` en `charts.js`; estilos `.bars` en `index.html`).

- **Color**: de acento la barra que cumple la meta, gris la que queda debajo; más tenue cuando el promedio sale de muy pocas piezas (una en periodos cortos, menos de tres en el año).
- **Escala**: se ajusta a lo que hay (mínimo 1.6 veces la meta, máximo 1.5 veces el tope del indicador o 100%). Si una barra se sale, se desvanece arriba en vez de cortarse; la cifra real está en la etiqueta al pasar el cursor.
- **Meta**: línea continua con su rótulo a la derecha. En teléfono el rótulo no cabe legible: pasa a la leyenda y las barras usan todo el ancho.
- **Entrada**: cada barra crece desde la base con `transform` (una animación por barra, 53 como máximo).
- La firma (`data-sig`) ahora incluye los valores, así que la gráfica se rearma si los datos cambian sin recargar.

## Historias en 3D (29-dic, undécima tanda) en `nuevo/`

Las historias pasan de figuras planas a escenas 3D con modelos, luz, sombras y cámara.

- **Motor**: `nuevo/h3d.js` (módulo) sobre `nuevo/vendor/three.min.js` (three.js 0.188.0, licencia MIT, el paquete de npm unido en un archivo). Se lee solo al entrar a Historias. Hay un solo contexto WebGL: cada tarjeta tiene su lienzo 2D y recibe la imagen ya dibujada. Solo dibuja mientras algo se mueve y la tarjeta está a la vista. El fondo es transparente y el piso solo recibe sombras, así la escena se funde con la tarjeta en tema claro y oscuro.
- **Cómo se conecta**: en `story.js` cada historia puede devolver `g3` (qué escena y con cuántas figuras) y cada paso un `g3()` con el estado de la escena. `hsGo` monta la escena y le pasa el paso. Sin WebGL, cada historia cae a su dibujo plano de antes (`draw`). `h3W` y `h3Heads` pasan el acomodo plano al piso de la escena.
- **1 Estadios** (`KINDS.est`): estadio modelado (gradas en dos niveles, cubierta, fachada, cancha, explanada) que se llena por secciones; al alejarse la cámara aparece el campo de estadios, que se colorea por pauta o por red y se reagrupa.
- **2 Videos** (`KINDS.pan`): teléfonos Galaxy (marco de metal, cristal, cámara de punto centrada) acostados; la pantalla se llena hasta su VTR, la raya es la meta y los que la pasan se levantan. Se puede tocar un teléfono para abrir la pieza; la pieza que se sigue lleva marco naranja y su rótulo.
- **Regla**: todo teléfono que se dibuje es un Galaxy. Nunca isla ni muesca.
- **3 Pauta y orgánico** (`KINDS.city`): una ciudad. Cada publicación es un edificio en su lote, todos con la misma planta; de un lado las que llevan pauta (vidrio de color) y del otro las orgánicas (gris). Primero todos miden lo mismo y se compara cuántas son; después cada uno sube hasta su alcance o sus interacciones básicas, en escala lineal. La fachada se repite según la altura, así las ventanas no se estiran; en tema oscuro las ventanas se encienden. Con una publicación por edificio se puede tocar para abrir la pieza.
- **4 Cordillera** (`KINDS.ter`): un terreno. La cresta pasa exactamente por el valor de cada día o semana; las laderas y el detalle de roca son forma, no dato. La cámara vuela a cada pico y el pico elegido toma el color de acento. «Por red» acomoda un relieve por red hacia el fondo, cada uno con su escala.
- **5 Carrera** (`KINDS.race`): una pista con un carril por red, línea de salida y meta. Cada barra avanza lo que su red lleva acumulado y los carriles se reordenan; la cámara abre conforme avanza la que va al frente.
- Trampa: `.hsF svg{width:100%}` agranda cualquier ícono dentro de un rótulo 3D; por eso existe `.hsF .h3l svg.gi`. Un rótulo nuevo con ícono debe revisarse en pantalla.
- Pendiente: la lupa de la historia 1 todavía usa la figura plana.

### Todo obedece al centro de control (30-dic)

- Regla: cualquier cifra, gráfica o hallazgo lee `pool(range())`, que aplica periodo, pauta y filtros. `poolSkip` solo se usa en el panel de filtros y en las sugerencias cuando no hay resultados.
- «Contra lo normal» (`SEG`, `segKey` en `core.js`) se calcula por separado para lo orgánico y para lo que lleva pauta, siempre por red y formato y con al menos 8 publicaciones. Con Todo, cada pieza se compara contra las de su mismo tipo; con Orgánico o Pauta se leen solo esas.
- Creatividad ya no fija «solo orgánico»: `creList()` respeta la pauta. `paA()` y `paEy()` dan el texto que corresponde a la pauta elegida.
- «Cuándo se usa cada signal» cambia de meses a semanas o días según el periodo. La bitácora se revisa con la pauta y los filtros de arriba, pero no se recorta por periodo: cuenta desde que se guardó cada aprendizaje.
- Pregúntale parte del centro de control (`scopeOf` en `ask.js`), dice qué tomó y ofrece usar toda la base.
- Única excepción a propósito: el Reporte semanal muestra la última semana del periodo elegido, y «Cómo se calcula» son definiciones.
- Barra lateral: sin anillos de avance; la sección que se está viendo queda iluminada.

### Centro de control con tipo de contenido (30-dic)

- Orden: Periodo, Pauta, Tipo de contenido (Todo, Local, Global, Regional) y «Red, campaña y más» (panel de filtros). El año es un desplegable propio.
- Pastilla blanca: no restringe. Pastilla azul (`.seg.on`): sí restringe. `setTipo` y `tipoSync` en `views.js` escriben y leen `S.flt.t`, el mismo filtro del panel.
- En teléfono se resume en un renglón y se abre como panel (`.ctx.open`), solo con transform y opacity.

### Barras en blanco (30-dic): causa y regla

- `.bars` es el contenedor de las barras horizontales (`div.bars > div.bar`) y también la clase del SVG de columnas de las tarjetas de meta. Los estilos del SVG (`transform:scaleY(0)` hasta recibir `.v`) dejaban las horizontales en altura cero.
- Los estilos del SVG van siempre como `svg.bars`. Una animación de entrada nunca debe escribirse con un selector que alcance a otra gráfica.
- Revisor (`VG`, `vgRun`, `vgTile`, `vgFail` en `views.js`): con la página quieta revisa las tarjetas a la vista. Una marca que en reposo sigue con escala cero por hoja de estilos se muestra; una barra horizontal que no llegó a su ancho (`data-w`) se corrige. Si una tarjeta falla al armarse, el espacio se rearma una vez y, si vuelve a fallar, lo dice y ofrece reintentar. La prueba de fluidez reporta cuántas reparaciones hubo.

### Miniaturas de las listas (30-dic)

- `rowThumb` (`charts.js`): YouTube, Stories con captura e Instagram (`/p/CODE/media/?size=m`) van como imagen. TikTok, Facebook, X, Threads y LinkedIn no publican su portada: `fx.js` monta su reproductor oficial encogido (`.rth[data-mini]`), solo en computadora, solo en renglones a la vista y con tope `MIMAX`. TikTok comparte la fila de `TQ`, donde las tarjetas grandes van primero.
- Un post de texto muestra su copy. Sin liga, o si la red no contesta, queda el dibujo del formato.

### Dos hojas a la vez y semana 53 (30-dic)

- `loader.js` lee en paralelo la BDD 2027 (con su copia de 2026) y la BDD 2026, donde se capturan las últimas semanas del año. `blend` las junta sin duplicar: reconoce cada publicación por su liga y, si no trae, por fecha, formato y cifras. En lo de 2026 mandan las cifras de la hoja 2026; la 2027 conserva nombres homologados, copy y etiquetas. Las medidas calculadas usan las fórmulas de la hoja 2027 y solo se recalculan si cambió una cifra de la que dependen. `blendFol` hace lo mismo con los seguidores.
- Si la cuenta no puede abrir la hoja 2026, el tablero abre con la copia y lo dice junto al título (`DB.no26` = 1). Si solo tardó (`DB.no26` = 2), la siguiente revisión en vivo la trae.
- El inicio de la semana 1 (`DB.w1`) sale de los renglones capturados, no del calendario. 2026 tiene 53 semanas (`DB.nw`). `moDays(M)` da los días de un mes contando los de la orilla del año: 1 y 2 de enero en semana 53 cuentan para diciembre.

### Historias según los filtros (30-dic)

- `relato.js`: `hsSel` describe la selección y `hxPlan` elige qué capítulos la cuentan y en qué orden. Una campaña, una red, una semana o el año completo no cuentan lo mismo. Un solo escenario (`#hs`) con capítulos (`#hxN`) y ramas (`#hxR`) para seguir por red, campaña o pieza.
- Teclado: flechas para avanzar y espacio para reproducir. En 3D se gira arrastrando.

### Qué pasó aquí: cualquier punto abre sus contenidos (30-dic)

- `punto.js`: tocar un día, una semana, una red, un formato o una campaña en cualquier gráfica o tabla ya no cambia los filtros; abre una ventana con los contenidos de ese punto, su vista previa, sus métricas y de dónde salió la cifra. Filtrar el tablero es un botón de esa ventana.
- Para conectar una gráfica nueva: `qpTime(desde, {unit, cols, ix}, publicaciones, índice, indicador, uso)` si va en el tiempo; `qpEnt(desde, dimensión, valor, {ids, m, use, and, src})` si es una categoría; `qpOn(elemento, función, etiqueta)` hace tocable cualquier marca (clic, Enter y espacio). La lista que se pasa ya debe venir filtrada por el centro de control (`pool`, `rpList`).
- Las flechas del teclado y los botones ‹ › pasan al punto vecino. Al volver de la ficha de una pieza se conserva el lugar.
- La ventana (`.qp*`): portada oscura con el color de la red, cifras contra su meta, reparto y contenidos ordenados por la métrica elegida (número de lugar, palomita si cumple la meta y barra contra la pieza más alta).
- Resultados: el punto 1 es solo el resumen de la selección (sin vistas previas; cada cifra abre la ventana). El punto 3 elige con qué comparar: redes si hay varias; con una sola red, formatos; con un solo formato, campañas (`cutOf`, `cutWho`). Las redes sin publicaciones van en una línea.
- `qpSet(desde, {n, l, m, main, say, acts, ix, tab})` abre la ventana con una lista ya armada (Creatividad, Control, Pregúntale). `qpFol` es para listas de seguidores y aclara que no se atribuyen a publicaciones.
- Aviso de versión nueva: `newVer` en `loader.js`; sale cuando la página publicada es más reciente que la abierta.
- Filtros elegidos (`fRail` en `views.js`, `.frl` en el CSS): un riel con una celda por filtro que se actualiza por celda.

- Centro de control al bajar: con filtros elegidos y la página abajo, el riel se guarda (`.ctx.hf.fold`) y su resumen pasa junto al botón Filtros (`#fltS`). El alto del bloque no cambia, solo la opacidad de dos fondos iguales, así que nada de lo de abajo se mueve. El riel dice cuántas publicaciones quedan "de" cuántas hay con el periodo, la pauta y el tipo.
- Hoy, "cuántas publicaciones llegan a la meta" (`#gr` en `views.js`): cuenta las publicaciones reales ("2 de 24"), nunca "de cada 100". Una barra por publicación, de la más alta a la más baja, con la línea de la meta; arriba de 96 (60 en teléfono) cada barra reúne vecinas. Tocar una barra abre la ficha o la ventana con sus contenidos. El mismo criterio aplica en Creatividad, Control y los rótulos del menú.
- Exportar a Excel (`xlsx.js`): la ventana muestra el libro tal como se descarga. `lay()` arma cada pestaña una sola vez y de ahí salen la vista previa y el archivo, así que no pueden diferir. Se mueven pestañas, columnas y renglones arrastrando (o con las flechas del teclado en la agarradera), se ocultan con el ojo, se ordena con un clic en el encabezado y se renombra con doble clic. El acomodo se guarda en el equipo (`localStorage` `smx-xls`).
- Arranque y sincronización (`base.js`, `loader.js`): leer, unir, comparar y guardar las hojas ocurre en un hilo aparte (Worker); si el navegador no lo permite, las mismas funciones corren en la página. `index.html` pide los archivos en paralelo desde el encabezado (`SMXW`) y `loader.js` los ejecuta en orden desde memoria. Las tipografías viven en `fonts/` (Poppins y Montserrat, licencia OFL incluida). No quitar el sello `?v=`.
- Fluidez en celular: Safari no tiene `requestIdleCallback`, así que lo que se adelanta usa `restRun(fn)` (espera a que nadie toque ni se mueva nada). Las ventanas se arman por partes con `stage(el, fns)`; la hoja inferior sube y baja con `sheetGo` (solo compositor). Al agregar una ventana nueva, usar esas dos.
- Cambio de tema (`theme()` en `views.js`): un solo recálculo de estilos; los tableros fuera de pantalla se apartan mientras dura el círculo.
- Instagram en celular: la ficha muestra la portada con el botón «Ver aquí»; el reproductor se carga al tocarlo. Si la portada no llega, se carga el reproductor.
- Árbol del Mapa (`mapa.js`): tronco, raíces y ramas son volúmenes (`mpLimb`) y cada publicación es una hoja (`mpLeaf`, pintada una vez por color, luz y tamaño). Nada cambió de lo que significa: altura = indicador, tamaño = alcance, color = meta o red, aro = meta. Arriba de la meta la altura se comprime sin tope. El lienzo no se dibuja cuando no está a la vista.
- Barras con volumen: una capa de luz (`--volh`, `--volv`) se suma sobre el color de cada barra y los rieles llevan un hundido (`--pit`); las barras con pocos datos siguen rayadas. En los SVG semanales el volumen son los degradados compartidos `#vgA`, `#vgM`, `#vgD` (al inicio de `index.html`); `xpDefs` en `export.js` los copia a la imagen exportada.
- Los renglones con pocos datos de `bars()` se guardan después del tercero, detrás de un botón. En Control, si no hay avisos se muestran las revisiones hechas en lugar de una tabla vacía.
- Creatividad (`creVs` en `views.js`): si la selección completa está a más de 7% de lo normal, las opciones se comparan contra el nivel típico de la selección y se dice en `#crRel`; así la guía sirve para elegir dentro de lo publicado. Con pocas publicaciones los capítulos sin lectura se guardan y se ofrece «Ver la guía con todo el año».
- Reporte: la lámina 2 lee primero ER básico por formato del feed de Instagram y después VTR por red, igual en pantalla y en `pptx.js`; las redes van ordenadas por interacciones básicas.
- Semana y año tienen su propia lectura. En Año, el capítulo 3 de Hoy es "¿Cómo se movió el año?" (`qtA`, `qtT`): cuatro trimestres con interacciones básicas, ER básico y VTR, y la tabla por red (o por formato y campaña si ya hay una red elegida). En Semana, Resultados muestra una rejilla red por día en lugar del calendario del año.
- Con menos de 8 publicaciones, los titulares dicen quién va arriba y con cuántas piezas (`thinT`), y `bars()` usa el modo de pocas piezas: barras rayadas y una sola nota, sin repetir "Pocos datos".
- Seguidores ganados (Hoy): cambio neto de la captura semanal en el periodo elegido, por red. La columna de nuevos seguidores de la base se menciona aparte porque mide otra cosa.
- El detalle de las tarjetas con meta (`goDet` en `views.js`) abre la ventana de contenidos de `punto.js`; "Ver datos en tabla" abre solo la tabla. La gráfica de granos ya no existe.
- Reporte con un filtro que deja la semana vacía: lo dice en el titular y ofrece ir a la última semana con publicaciones de esa selección.

### Botón de acciones que no tapa cifras (PR 94)

El botón flotante de acciones rápidas se aparta al bajar (clase `aw` en `.rad`, solo opacidad y escala) y vuelve al subir, al llegar al final de la página, al recibir el foco del teclado o al acercar el puntero a su esquina. Antes quedaba encima de las cifras del borde derecho en pantallas de 1470 px.

### ER con y sin pauta, y Mapa solo con feed (PR 97)

- El ER básico y el VTR se siguen midiendo con el total. `opOf(lista, de)` (`views.js`) separa orgánico y con pauta solo cuando la selección mezcla las dos cosas; `opRow` lo dibuja bajo el número grande en Hoy y `opTxt` lo escribe en Resultados, la ventana de contenidos, el Reporte y el PowerPoint. Con el filtro de Pauta en Orgánico o Pauta, o si un grupo está vacío, no aparece.
- Mapa en ER básico: el árbol, la lista y las tarjetas usan solo el feed de Instagram (`MAPM.er.ok = isFeed`). Como ahí no hay redes que comparar, `mapMode()` guarda las vistas por red y el color por red, ofrece «Formato y campaña» y las regresa al pasar a Retención. Si la selección no tiene feed de Instagram, lo dice y ofrece Retención.
- En los selectores propios (`dd` en `fx.js`) una `<option hidden>` no se lista.

### De qué está hecho el resultado (PR 98, `mezcla.js`)

Cuatro lecturas nuevas en Resultados. Obedecen a periodo, pauta y filtros, y cada renglón abre sus contenidos.

- `mzVol` (`#mzV`): lo que publicamos contra lo que rinde. ER básico por formato del feed de Instagram o VTR por red, separando orgánico y con pauta cuando la selección mezcla los dos. Debajo de 8 publicaciones, barras rayadas y sin conclusión.
- `mzOut` (`#mzR`): seguidores y no seguidores en el alcance de Instagram (`rf`, `rnf`, que la base trae en porcentaje). Promedio simple por publicación; se omiten las que no suman entre 95 y 105. Si la selección no trae el dato, la tarjeta se guarda.
- `mzInt` (`#mzI`): de qué están hechas las interacciones básicas. La suma de la base es reacciones, comentarios, compartidos y guardados; en Instagram incluye reposts y en Facebook, X y LinkedIn incluye clics (comprobado contra la columna de clics en las 285 publicaciones donde aplica).
- `mzInf` (`#mzN`): con influencer contra propias, por separado orgánico y con pauta y solo en las redes donde hubo influencer. Las interacciones usan la mediana.

### Lo que se maneja con la mano (PR 99, `tacto.js`)

- **Lo que viene** (`kgVa`, tarjetas de meta de Hoy). El botón «¿Cómo viene enero?» al pie del tacómetro abre la cuenta del mes que corre, o del que sigue si a este ya no le quedan días (`camino.js`). Antes la aguja se arrastraba y decía cuántas piezas harían falta en un periodo ya cerrado; se quitó porque no ayudaba a decidir.
- **Selector que viaja** (`wkStrip`, Hoy en Semana y Mes). La pastilla va de una semana o mes a otro con `transform`; `barWas` y `barGo` hacen que las barras nuevas salgan de la altura que tenían.
- **Elegir arrastrando** (`brush`) en las gráficas de tiempo de Hoy y Resultados: abre la ventana de contenidos del tramo con lo que dejó en promedio cada día o semana. Una gráfica nueva lo recibe con la opción `span: { tip, done }`. Un toque simple sigue abriendo ese punto.

### Contenidos a un lado, abanico y tablas que se reacomodan (PR 100)

- **Contenidos a un lado (87).** Desde 1,500 px de ancho, la ventana de contenidos se acomoda a la derecha y el tablero se recorre para hacerle lugar. La gráfica sigue viva: tocar otro punto cambia lo que se ve al lado. Un botón la lleva al centro y la preferencia se recuerda.
- **Abanico de piezas (88).** En el Mapa, las piezas que explican el resultado se abren como cartas; la que se elige pasa al frente y su lectura queda a un lado. En teléfono siguen como tira.
- **Tablas que se reacomodan (93).** Los encabezados ordenan y cada renglón viaja a su nuevo lugar. Las listas ordenan por todas las publicaciones, no solo por las que se ven. Las tarjetas de la ventana también viajan al cambiar el orden.
- Las gráficas se vuelven a dibujar a su ancho nuevo para que sus textos no se encojan, y las marcas de las notas quedan en su sitio tras ese cambio.

Todo se mueve solo con transform y opacity.

### Lupa sobre el año y ruta del año (PR 101)

- **Lupa sobre el año** (Resultados, punto 2, vista Año): debajo de las 52 semanas aparece una en grande, día por día. Sigue al cursor cuando se detiene en una barra y se mueve con las flechas; las otras 51 semanas siguen a la vista. Tocar un día abre sus contenidos.
- **Ruta del año** (Resultados, punto 6): enero a diciembre como una sola línea. La altura es el promedio acumulado contra la meta y las estaciones son las campañas en su semana con más interacciones básicas. Tocar una estación abre sus contenidos.
- Las dos leen la selección del centro de control (pauta, tipo de contenido y filtros).
- Corregido: al cambiar de indicador o periodo, la gráfica semanal podía escribir etiquetas sobre la versión que iba de salida.

Archivo nuevo: `nuevo/recorrido.js`.

### Evidencia de patrones, crecimiento del árbol y cierre de campaña (PR 102)

- **Creatividad, cada patrón con su evidencia**: en «Haz más de esto» y «Piénsalo dos veces» cada renglón enseña cuántas publicaciones lo respaldan, en cuántos meses se sostiene (con 3 piezas o más por mes) y dos ejemplos a la vista. Tocar un ejemplo abre su ficha; tocar el renglón abre todas sus piezas.
- **Mapa, ver crecer el árbol**: el botón de reproducir recorre el periodo semana a semana. Las ramas brotan la semana de su primera publicación, un contador dice semana, campañas y promedio, y una tira arriba de la barra marca cuándo nació cada una. Mientras corre solo se mueve el árbol; las tarjetas se actualizan al terminar.
- **Mapa, cierre de campaña**: al abrir una rama aparece qué se buscaba (intención, etapas, producto), qué pasó (interacciones básicas por semana, ER básico y VTR contra su meta), la mejor pieza y qué repetir.
- Todo obedece al periodo, la pauta y los filtros.

Archivo nuevo: `nuevo/evidencia.js`.

### La historia de la semana y exportar como video (PR 103)

- **La historia de la semana (105).** El tablero compara la semana contra la mediana de las 8 anteriores en interacciones básicas, ER básico, VTR, red, formato y campaña, y pone primero el cambio más grande. En Semana es el primer capítulo de Historias (semana típica, la semana, la diferencia); en Mes y Año queda un acceso arriba. Obedece a todos los filtros.
- **Exportar como video (106).** Un video vertical de 1080 por 1920 con los capítulos que se elijan, fondo claro u oscuro, logos y fuente en cada pantalla. Se graba en el equipo de la persona con el propio navegador (MP4 donde se puede, WebM si no) y no se envía nada fuera. `video.js` se descarga solo al pedirlo.

Pruebas: la lectura de las 52 semanas y cinco filtros por tres opciones de pauta sin cifras rotas; video de 15 s grabado y revisado con ffprobe (H.264, 1080x1920, 30 cuadros); 48 combinaciones de periodo y filtros sin errores; escritorio, teléfono, claro y oscuro.

### Un solo ritmo de espacios y revisión completa (PR 104)

- **Esquinas:** cuatro medidas que encajan una dentro de otra: 22 en tarjetas, 14 en paneles interiores, 10 en controles y miniaturas, 6 en piezas chicas. Antes había 17.
- **Espacios:** pasos pares (2 a 16) y luego 20, 24, 28, 32 y 40. Las tarjetas se separan 16 en todos los espacios.
- **Iconos:** 14, 16, 18 y 20, con el mismo grosor de línea a la vista.
- **Botones:** 30, 32, 36 y 40 de alto fuera del centro de control, que no se tocó.
- **Corregido en la revisión:** el panel junto al árbol del Mapa ya no deja hueco; en ventanas medianas el titular de Historias no se aprieta y la carrera 3D ya no corta los nombres; en teléfono los botones de la ficha van parejos.

Pruebas: antes y después de los siete espacios a 1470, más 1714, 2560, 1024 y teléfono, claro y oscuro; siete ventanas abiertas en cada tamaño; textos encimados en 0 y 48 combinaciones de periodo y filtros sin errores; fluidez en teléfono con el procesador limitado a la cuarta parte.

### Afinar detalles: primera semana del año, arranque y cambio de tema (PR 105)

- **Primera semana del año.** La W1 se compara contra la W53 del año anterior también en Resultados con el año completo: titular, etiqueta y lectura. Con una sola semana ya no dice «la de más del año» ni «Semanas 1 a 1».
- **Tira de semanas en Hoy.** Las primeras semanas del año llegan acompañadas por las últimas del anterior (S49 a S53 junto a S1). Tocar una de ellas abre sus contenidos.
- **Arranque.** Nuevo motion graphic: la carátula del tacómetro espera con la aguja buscando y, al terminar la carga, viaja a su lugar en Hoy. Solo transform y opacidad; espera como máximo medio segundo a que el tablero esté armado. Los logos se ven desde la pantalla de entrada.
- **Cambio de tema en teléfono.** El tema nuevo se abre como luz desde el botón y los colores cambian ya cubiertos.
- **Cerrar una ventana.** Lo pesado (guardar el reproductor, devolver el foco, desmontar) espera a que la hoja deje de moverse.
- **Textos.** «Facebook e Instagram» en todas las listas; las barras muy bajas de la gráfica semanal ya no se ven como mancha.

Probado en contenedor con Chromium: S1 de 2027 simulada en los tres periodos y siete espacios, 48 combinaciones de filtros, sincronización en vivo, computadora y teléfono, claro y oscuro. Sin probar en iPhone ni en la sesión real.

### Abrir siempre en la última semana con datos (PR 106)

- Antes recuperaba el último periodo que se había dejado abierto (guardado en el navegador o en la dirección que el navegador completa solo), por eso parecía abrir en una semana cualquiera.
- Ahora abre en el último año con datos y su última semana, sin filtros ni pauta elegida, en el espacio donde se quedó.
- La vista se respeta solo cuando debe: actualización automática del tablero, cambio de año, y ligas copiadas con «Copiar liga» (llevan `l=1`).
- Comprobado: dirección vieja con mes y filtros, recarga, liga copiada, cambio de año, y base con 2027 en su semana 2.

### Previsualizaciones inmediatas en todo el tablero (PR 107)

Medido en un navegador real desde la dirección del tablero: la portada de Instagram llega en alta (1080×1920) en alrededor de medio segundo y la de YouTube en 0.4 s; pedida otra vez en la misma sesión, en 0 ms. TikTok, Facebook, X, Threads y LinkedIn no dan su portada a otros sitios (se probaron sus vías públicas).

- **Cubierta desde el primer cuadro**: red, texto de la pieza y formato con el color de su red (`cvCov`), en vez de «Cargando el contenido…». La portada o el reproductor entran encima sin parpadeo.
- **Instagram en computadora** ya no monta su página completa en cada tarjeta: muestra la portada y el reproductor se abre con «Ver aquí», por detrás de la imagen, que se queda hasta que está listo. En la ficha entra solo.
- **Portadas del periodo listas de antemano** (`pstPlan`): con la página quieta se bajan las de las piezas más altas y más bajas y luego el resto. En computadora también se dejan montados fuera de pantalla los reproductores de esas piezas en las redes sin portada (`cvPre`).
- Miniaturas de renglón: menos espera (de 420 a 160 ms) y menos retraso al mostrarse.
- **Entrar a Creatividad**: los reproductores ya no se crean durante la entrada, que era de donde salían los cuadros lentos tardíos en Mac.
- **Cerrar la ficha en teléfono**: un reproductor que apenas arranca se quita antes de mover la hoja.
- Un clic en la portada abre la ficha también en Hoy, Creatividad, Resultados y Mapa.
- «Probar fluidez» dice en qué momento cayó el cuadro más lento.

### Fluidez en iPhone y Mac (PR 108)

- **Bajar por la página**: un solo oyente de desplazamiento (`onScr`) que primero lee y luego escribe; antes, varias piezas leían lo que otra acababa de cambiar y la página se acomodaba de nuevo a medio movimiento. En teléfono la sombra del centro de control ya no se anima al bajar y la barra inferior ya no lleva desenfoque (era 92% opaca, no se veía y se calculaba en cada cuadro).
- **Abrir filtros en teléfono**: la hoja se llena en tres partes, una por cuadro, y ya no choca con el trabajo de fondo del cambio de semana.
- **Cambiar de semana en teléfono**: el cuadro del toque mueve el control y las cifras entran en el siguiente. La letra de cada cifra se recuerda por lugar (`rollF`).
- **Entrar a Resultados, Creatividad y Hoy**: las tarjetas que no se ven se guardan (`inPark`) y se abren una por cuadro; el centro de control no se reescribe si nada cambió (`ctxSig`).
- **Cambiar de tema**: en teléfono, con la pantalla cubierta por el color nuevo, cada tarjeta cambia en su propio cuadro. En computadora, guardar lo que no se ve pasa a un cuadro aparte.
- **Abrir la ficha en computadora**: las portadas se descifran antes de mostrarse (`cvShow`) y la capa del contenido ya no se repinta al llegar. Los reproductores se miden con el observador de tamaño y no a media entrada.
- **Menú izquierdo**: un capítulo sin datos en el periodo ya no aparece ni marca un punto equivocado.
- **«Repetir y repensar»** en ventanas angostas: vuelve el nombre de la opción y nada se sale de la tarjeta.

### Abanico de contenidos firme bajo el mouse, también en Hoy (PR 109)

- **Causa de que las piezas se escondieran**: la inclinación 3D de las tarjetas también se aplicaba al abanico y borraba el lugar de la carta (saltaba al centro); además, al señalar una las demás se recorrían 40 px.
- **Regla nueva** (`fan` en `acomodo.js`): ninguna carta cambia de lugar ni de giro. Señalar una solo la pone encima y la agranda 5% desde su centro. Cruzar de paso no cambia nada (70 ms de espera) y la pieza se decide al presionar.
- Toda la carta abre la ficha: dentro del abanico se quitaron los botones «Ver aquí» y «Ver completo», que hacían otra cosa bajo el mismo cursor.
- **Hoy, «¿Qué piezas lo explican?»**: las 5 más altas y las 5 más bajas quedan frente a frente, cada grupo en su abanico y con su lectura debajo. La sección mide casi la mitad. En teléfono y ventanas angostas se queda la rejilla de siempre.

### Gráfica de líneas más limpia y escala que no aplasta la semana (PR 110)

- La línea del periodo anterior es una curva suave con un área ligera debajo. Pasa por cada dato y entre dos puntos no sube ni baja más que ellos, así que no inventa picos.
- La escala es la del periodo que se está leyendo. Cuando el periodo anterior tuvo un pico de más de 2.5 veces, la línea sale por arriba y se escribe cuánto fue, en vez de aplastar las barras.
- La etiqueta del pico se aparta de la nota y de su línea punteada.
- La misma curva en la ruta del año y en las mini tendencias de las tablas.

Probado con 120 series de prueba en 1470 y 390 px (sin textos encimados), en claro, oscuro y teléfono, y al descargar la tarjeta como imagen.

### Paleta nueva en todo el tablero (PR 111)

Marino, melocotón, crema y celeste, en claro y en oscuro. Regla: **un color hace un solo trabajo**.

| Trabajo | Claro | Oscuro | Variable |
|---|---|---|---|
| Cumple la meta (y botones, ligas y selección) | marino | celeste | `--accent`, texto encima `--onac` |
| Debajo de la meta, y nada más | melocotón con filo | melocotón | `--mark`, filo `--edge` |
| Solo mide volumen, sin meta | celeste con filo | lavanda | `--vol`, filo `--vedge` |
| No se juzga o hay pocas piezas | lila, con rayas | lila, con rayas | `--neu` |
| Fondo | crema | tinta | `--bg` |

- Subidas y bajadas contra el periodo anterior van en neutro con flecha: el color queda libre para la meta.
- Mapas de calor: rampa de celeste a marino en claro y de marino a celeste en oscuro (`--hm0`).
- Los colores de cada red y los logos no cambian.
- La paleta llega también al árbol del Mapa, las Historias en 3D, el video, las imágenes, PowerPoint y Excel.
- Todo color que dependa del tema va en una variable de la raíz y se declara en los dos bloques de oscuro (`data-theme="dark"` y el del sistema).

Afinado en el camino:

- **Historias**: en la carrera de redes los nombres ya no se salen de la pista, los logos no se enciman y la cifra se lee completa al pasar la meta. En teléfono los carriles son más anchos.
- **Ficha**: la «tasa de recomendación» ya no se encima con su barra.
- **Mapa** en ventanas medianas: el título va arriba de los botones.
- **Barra del navegador**: toma el color del tema al cargar y al cambiarlo.
- **Video**: el fondo ya no se ensucia de gris en los bordes.
- **Creatividad**: la nota de lectura distingue «primera señal» (con rayas) de «puede ser casualidad» (lila claro).

Probado en contenedor con Chromium: los siete espacios en semana, mes y año, ventanas, teléfono, 1024 a 2200 px, claro, oscuro y tema del sistema. Sin probar en Safari, iPhone ni en la sesión real.

### Pedir el Excel con una frase (PR 112)

Al abrir «Exportar a Excel» hay un cuadro para escribir qué datos se quieren, por ejemplo «SmartThings en Instagram de enero a junio con alcance, views, VTR y ER básico». La vista previa se arma mientras se escribe y es la misma que se descarga.

- **Sin IA y sin mandar nada fuera**: `nuevo/pedido.js` lee la frase en el navegador contra los catálogos de la base. Se carga hasta que se abre la ventana.
- **Qué entiende**: tema (campaña, subcampaña, producto o etapa), red, formato, tipo de contenido, pauta, influencer, periodo (meses, rangos, trimestres, semanas, «últimos 3 meses», comparaciones con «vs»), métricas, «los 20 con más…», desgloses («por mes», «por red»), exclusiones («sin Stories») y texto del copy («que digan «x»»). Tolera acentos y errores de dedo.
- **Etiquetas corregibles**: lo entendido aparece como etiquetas. Cambiar una reescribe la frase, que es la única fuente. La del tema deja ver qué campañas o productos cuentan.
- **No adivina**: lo que no reconoce se dice («No reconocí…») con opciones. Si no hay resultados, explica qué parte del pedido lo deja vacío y cuántas publicaciones habría sin ella.
- **Lo que se asume** se ve con etiqueta de contorno: sin periodo, todo el año; sin métricas, interacciones básicas, ER básico, alcance y VTR.
- **El pedido manda** sobre los filtros del tablero. Al borrarlo regresa el libro de siempre, con su acomodo guardado intacto.
- **Libro**: desde el PR 116 trae solo lo pedido, una pestaña por solicitud (ver esa sección). Las metas solo se juzgan donde aplican.
- **También desde** «Pregúntale a la base» y el buscador, al escribir «excel». Los últimos 5 pedidos quedan en el equipo (`smx-xls-pedidos`).

Corregido de paso: «Alcance de seguidores» y «Alcance de no seguidores» salían en el Excel como enteros; ahora salen como porcentaje.

Probado en contenedor con Chromium: claro, oscuro y teléfono, y el libro contra un cálculo aparte. Sin probar en Safari, iPhone, Excel de escritorio ni en la sesión real.

### Oscuro de entrada, menús distintos del fondo y textos alineados (PR 113)

- **Tema oscuro en la primera visita.** Quien ya eligió claro lo conserva (`smx-tema`).
- **La raíz lleva al tablero nuevo.** El v90 se movió sin cambios a `anterior/` y las cuatro ligas viejas redirigen.
- **Teléfono**: lista de filtros por partes, guardado diferido, menos trabajo por cuadro al cambiar de semana y al entrar a Resultados. Botones del encabezado redondos y completos; el tacómetro de cuatro cifras ya no toca sus marcas.
- **Ventanas y menús**: superficie propia (`--over`, `--over-soft`, `--over-line`), velo más denso (`--scrim`), contorno y sombra (`--oshadow`, `--ohalo`). Todo menú nuevo entra en ese grupo de reglas. `menuAt()` los abre abajo o arriba según el espacio.
- **Tira de meses**: nombre completo cuando cabe, tinta más clara y selección con fondo propio. `onWide()` vuelve a medir cualquier pastilla que se desliza cuando su control cambia de ancho.
- **Contraste**: tintas secundarias más claras en oscuro y más firmes en claro.
- **Alineación**: una sola sangría para renglones de lista, encabezados de tabla sobre su columna, separadores rectos, leyendas y botones en su línea.
- Una barra sin meta ya no usa el color de «debajo de la meta».

Probado en contenedor con Chromium: siete espacios, claro y oscuro, 402, 1200, 1470 y 1714 px, ventanas y menús. Sin probar en Safari ni en iPhone.

### Barras, contornos y arranque de 2027 (PR 114)

- Barras que se perdían: las del panel de filtros, los comparativos y las barras secundarias tienen un tono propio con filo, visible en claro y oscuro, y son más gruesas.
- Contornos: el centro de control y todas las tarjetas cambian la línea gris pareja por un filo de luz, con profundidad, en las siete secciones y en ambos temas.
- Una semana o un mes sin terminar ya no se lee como caída: dice hasta qué día va, en Hoy, Resultados, Historias, el reporte y el PowerPoint.
- Arranque de 2027 ensayado con cero, uno, pocos y dos semanas de datos, y con publicaciones registradas todavía sin métricas: textos claros en lugar de ceros y caídas de 100%.
- La semana 1 de 2027 se cuenta del 3 al 9 de enero también cuando todavía no hay datos.

### Barras de desplazamiento propias (PR 115)

- Con mouse, la barra del sistema ya no aparece: una pastilla delgada flota encima del contenido, sin carril y sin ocupar ancho. La de la página queda tenue; la de cada ventana, menú o lista aparece al entrar con el mouse o al desplazarla, y se puede arrastrar.
- Las tablas dentro de las tarjetas se ven completas, sin desplazamiento interno. La de red por red de Hoy mostraba una barra por 2 píxeles de sobra.
- El menú izquierdo se desvanece abajo cuando no cabe completo, en lugar de mostrar una barra.
- Las ventanas con tabla aprovechan todo su alto.
- En teléfono no cambia nada: sigue la barra del sistema, que ya flota.

### El Excel responde justo lo pedido, y varias cosas a la vez (PR 116)

La primera versión entregaba una lista de publicaciones con métricas y pestañas que nadie pidió. Ahora la frase decide qué forma tiene la respuesta y el libro trae solo eso.

- **Forma de la respuesta**: conteo, tabla con métricas, ranking («las 5 campañas con más alcance»), comparación («octubre vs noviembre»), porcentaje, promedio, las más recientes («los últimos 10 posts») o lista. Se cambia en la etiqueta «Respuesta».
- **Varias solicitudes en una frase**: separan los renglones, el punto y coma, los números de lista, el punto y seguido, y las comas o «y» cuando lo que sigue ya es otro pedido. Cada una sale en su pestaña y se puede tocar, corregir o quitar por separado.
- **Contexto**: un encabezado («De SmartThings en 2026: …») o un final («…, todo en Instagram») aplica a todas. En la misma idea, una solicitud toma de la anterior lo que no dice. En una lista cada renglón se vale solo, salvo que diga «también», «de esos» o «lo mismo». «Lo mismo pero en TikTok» repite todo lo anterior. Lo heredado se ve con etiqueta de contorno y dice de dónde vino.
- **Nada de más**: otras pestañas y columnas útiles se ofrecen en «Se pueden agregar» y entran solo si se tocan.
- **Cada hoja abre con la respuesta escrita** en una línea, con barras de datos o mapa de calor nativos de Excel. Si el periodo sigue abierto, lo dice.
- **La frase se marca** mientras se escribe: qué se entendió, a qué solicitud pertenece y qué no se reconoció.
- **Sin resultados**: botones para soltar la parte que deja vacío el pedido, con cuántas publicaciones habría.

Decisiones que se pueden cambiar: sin periodo es todo el año; una tabla sin métricas sugiere interacciones básicas, ER básico, alcance y VTR; «mejor» y «peor» se miden con ER básico; «los 20 videos» sin decir por qué se ordena por interacciones básicas.

Para quien edite: `nuevo/pedido.js` tiene `lex()` (una solicitud), `split()` (dónde se corta la frase), `fin()` (contexto) y `mount()` (la ventana). `reqTables()` en `nuevo/xlsx.js` arma las pestañas.

Probado en contenedor con Chromium: claro, oscuro y teléfono, cada menú y cada etiqueta, y las cifras de 17 pestañas contra un cálculo aparte hecho desde la hoja. El libro abre en LibreOffice. Sin probar en Safari, iPhone, Excel de escritorio ni en la sesión real.

### El centro de control siempre arriba (PR 117)

- Las piezas del abanico (Hoy y Mapa de campañas) ya no se enciman en la barra de filtros al bajar: el contenido se apila por dentro y la barra va siempre encima, en cualquier espacio.
- La vista previa que sale al señalar un renglón se acomoda debajo de la barra; en ventanas bajas se hace un poco más chica en lugar de taparla.
- Historias en teléfono: la escena en 3D se dibuja a toda la nitidez de la pantalla en cuanto queda quieta.
- Textos sobre tarjetas celestes con más contraste en oscuro, cuadritos de leyenda parejos y comparaciones extremas escritas con palabras ("más de 10 veces").
- En Historias, "la marca de 5%" se llama igual que en el resto del tablero: "la meta de 5%".

### Imágenes limpias y nitidez pareja (PR 118)

- Las imágenes que se descargan ya no llevan botones, flechas, ligas ni ayudas de "Toca…": de cada selector queda escrito lo que estaba elegido, y las piezas de TikTok, X y demás salen con su portada en lugar de un recuadro vacío.
- Hoy, comparativo contra el periodo anterior: los cambios muy grandes se escriben cortos (">99%", "12×") y ya no tapan la cifra de al lado; en teléfono la columna tiene más aire.
- Historias en 3D se dibuja a los pixeles exactos de la pantalla también en monitores anchos, donde antes trabajaba de más.

### Previews inmediatas (PR 119)

- TikTok: su reproductor revisa el navegador de cada visita y, después de una revisión, no hace otra en unos 10 segundos; lo que se pide en ese rato queda en blanco. El tablero los pedía por goteo, así que casi todos caían ahí. Ahora salen en grupos: todos los de la pantalla más los más vistos del periodo, juntos, en cerca de un segundo.
- Los reproductores y portadas que abre cada espacio se preparan con la página quieta, empezando por el espacio donde se está, con las mismas reglas con que cada uno elige sus piezas. En computadora también quedan listas las portadas de Semana, Mes y Año.
- `sw.js` (nuevo) guarda en el navegador solo las portadas de Instagram y YouTube ya vistas: en la siguiente visita salen al instante. No guarda datos de la base ni nada del inicio de sesión.
- La ficha y la vista previa de los renglones reciben el video que ya estaba cargado en la tarjeta, sin pedirlo otra vez, y lo regresan al cerrar.
- Un reproductor nunca se ve hasta que está listo: mientras, queda su cubierta con red, texto y formato.
- En teléfono las previews arrancan antes al dejar de desplazarse y al abrir una ficha.

### Previews que terminan de cargar mientras esperan (PR 120)

- Los reproductores que se preparan antes de verse ahora esperan dentro de la pantalla, sin verse. Fuera de ella el navegador los deja en pausa y, con TikTok real, algunos no terminaban su revisión hasta aparecer.
- Al quedar listos y pintados se esconden, así que ya no usan recursos, y su primer cuadro sale de inmediato cuando aparece su tarjeta.

### El siguiente nivel del Excel con una frase (PR 121)

- **Gráficas nativas de Excel**: se piden en la frase («con gráfica», «con gráfica de líneas») o con el botón «Gráfica». Se ven igual en la vista previa y en el libro, donde quedan editables y ligadas a sus celdas. La forma la decide la pregunta: tiempo en columnas o líneas, partes de un total en dona o barras apiladas, lo demás en barras. Nunca hay dos ejes: cada medida lleva su gráfica. La línea punteada es la meta y solo sale donde la meta aplica.
- **De dónde sale cada número**: tocar una celda o una barra abre las publicaciones que la forman, de la que más pesa a la que menos, cada una con su ficha. Se pueden agregar como pestaña.
- **Autocompletar**: mientras se escribe propone solo lo que existe en la base, con cuántas publicaciones hay dentro de lo ya pedido. Tab o clic para aceptar.
- **Ajusta tu pedido**: un renglón para seguir la conversación («ahora solo reels», «agrégale VTR», «cambia Instagram por TikTok», «en la segunda por semana», «quita la gráfica de la última»). Cada ajuste reescribe la frase, dice qué cambió y se deshace con un toque.
- **Guardar y compartir**: el pedido se guarda con nombre en el equipo (`smx-xls-guardados`) y se copia como liga. «Siempre con lo último» cambia el mes o la semana fija por «el último mes» o «la última semana», para que la misma liga traiga siempre lo más reciente. También salen en el buscador (Ctrl K).
- **Teléfono**: las etiquetas van en un solo renglón que se desliza, para que la hoja quede a la vista.

Decisiones que se pueden cambiar: una gráfica sin desglose usa el tiempo; una lista dibuja hasta 24 publicaciones; un ajuste que ya es un pedido completo («las 5 campañas con más alcance») entra como pestaña nueva; los pedidos guardados viven solo en ese navegador, y la liga lleva la frase, nunca datos: quien la abre necesita su sesión.

Para quien edite: `nuevo/grafica.js` (`XLG`) decide la gráfica, la dibuja en SVG y escribe el XML del libro con los mismos valores; `nuevo/platica.js` (`PLT`) tiene el autocompletado, los ajustes y los guardados. La frase sigue siendo la única fuente: todo ajuste la reescribe y se vuelve a leer. La línea de meta va con valores escritos dentro de la gráfica; Excel la dibuja, LibreOffice no.

Corregido de paso: «sin gráfica» se entiende, «alcance promedio» ya no toma otra medida cercana, los totales largos no se cortan y elegir con Enter en el buscador ya no cierra la ventana recién abierta.

Probado en contenedor con Chromium: claro, oscuro y teléfono; cada cifra del libro contra un cálculo aparte y cada punto de gráfica contra su celda. Sin probar en Safari, iPhone, Excel de escritorio ni en la sesión real.

### Acomodo en laptop y teléfono, y previews que se preparan sin verse (PR 122)

- En pantallas de laptop los títulos ya no se aprietan contra los controles: si no caben, los controles bajan a su propio renglón y el menú se queda en la esquina.
- Hoy: el tacómetro ya no toca el título, las cuentas de seguidores no se enciman con su línea y la comparación por red se ve completa, también en teléfono.
- Resultados: las cinco cifras y las tarjetas de influencer llenan su renglón; los tres tacómetros miden lo mismo en teléfono; la tabla de promedios se lee sin deslizar.
- Mapa: la etiqueta de la meta cabe en su columna.
- Los reproductores que se preparan antes de verse usan una rendija de 2 puntos; así nunca se nota un cuadro gris en la esquina.

### Textos y ventanas al detalle en laptop y teléfono (PR 123)

- Ningún renglón empieza con un punto separador, y una cifra ya no se queda separada de su unidad al cambiar de renglón. Aplica a todo el tablero, también a lo que se arma después.
- Pregúntale en teléfono: la tabla de respuesta cabe completa, con la barra debajo de su cifra; antes se cortaban las columnas de la derecha. La pregunta se lee desde el inicio.
- Ventana de contenidos: en columnas angostas, la base de cada meta va en su propio renglón.
- Filtros y contenidos en teléfono: todo alineado al mismo margen.

### Previews de TikTok: menos peticiones y se recuperan solas (PR 124)

- Cuando TikTok no abre ningún reproductor en un navegador, el tablero deja de insistir: prueba con una sola pieza, cada vez más espaciado, y en cuanto una contesta entran las demás. Antes una pestaña podía pedir más de 80 en cuatro minutos.
- Las tarjetas ya no se quedan con el aviso «TikTok no mostró el video aquí»: se queda su cubierta limpia mientras se vuelve a intentar.
- Al abrir la ficha de una pieza, esa sí se pide en el momento.
- Una pestaña que nadie está viendo no pide nada, y la espera se recuerda entre pestañas y recargas.
- La preparación de reproductores baja de 16 a 10 por grupo.

### Portadas de TikTok siempre a la vista (PR 125)

- Las piezas de TikTok enseñan su portada real al instante, sin esperar a que TikTok abra su reproductor. La portada llega de una hoja privada de Ganem, con la sesión de cada persona, igual que la base; aquí no hay imágenes ni ligas de publicaciones.
- «Ver aquí» reproduce el video en la misma tarjeta. En la ficha de computadora entra solo. Si TikTok no lo abre, la portada se queda y el botón lleva a TikTok.
- Las portadas en 3:4 llenan el marco vertical con la misma pieza desenfocada, igual que los videos horizontales.
- Las miniaturas de los renglones y las ventanas de contenidos usan la misma portada.
- Guardar una tarjeta como imagen ya incluye las portadas de TikTok.
- Una pieza nueva sin portada, o alguien sin permiso para abrir esa hoja, sigue viendo el reproductor como antes.
- Las portadas vistas quedan guardadas en el equipo: la siguiente visita no las vuelve a pedir.

### Portadas de TikTok: admite imágenes más pesadas (PR 126)

- La hoja privada de portadas puede repartir una imagen en más columnas. El tablero lee ahora todas (D a S), así una portada nueva en alta resolución se ve igual de rápido que las demás.
- Sin otros cambios visibles.

### Creatividad busca sola: cruces automáticos, lo no probado, recetas por objetivo, desgaste, vida de un signal y pruebas (PR 127)

Archivo nuevo `nuevo/cruces.js`. Sin IA y sin mandar nada fuera del navegador: todo es conteo y mediana sobre las publicaciones de la base. Pensado para 2027: una etiqueta cualitativa entra sola en cuanto la base la trae (todo se arma con `CDEC`).

- **Cruces automáticos** (capítulo 4, arriba del selector manual). Prueba todas las parejas de decisiones y enseña a lo más 5. Para entrar, una combinación necesita: 8 publicaciones, 10 puntos de distancia contra lo normal, rendir distinto que cada opción por su lado, sostenerse en 2 de cada 3 meses y pasar la prueba contra la suerte (prueba de signos y regla de Benjamini y Hochberg sobre todo lo probado, `AXQ` = 10%). La página dice cuántas probó y cuántas se quedaron en cada filtro.
- **Lo que no hemos probado.** Mapa de las opciones que ganan por separado, de dos en dos: cuáles ya se juntaron, cómo les fue y cuáles son hueco.
- **Receta por objetivo** (capítulo 5). Se elige red e intención: ingredientes del más firme al menos, qué tan sólida es, su mejor combinación y piezas que ya la siguen.
- **Desgaste y vida de cada signal** (capítulo 7). Fórmulas que rendían arriba y llevan dos meses bajando, con su curva; y cuántas semanas rinde un contexto cultural desde su primera pieza. No dependen del periodo elegido; sí de la pauta y los filtros.
- **Pruebas con seguimiento** (capítulo 9, junto a la bitácora). «Planear prueba» desde cualquier hallazgo: cuenta las piezas publicadas después, y al llegar a la meta (8, 12 o 16) da veredicto. Viven en el navegador (`smx-pruebas`).
- El cruce completo corre por tramos de 4 ms (`axScanG`) para no trabar la página.
- Probado con una copia de la base 2026 y con un 2027 simulado y etiquetado; falta verlo con la sesión real.

### Creatividad: relevo junto al desgaste y una frase en Hoy y en el reporte (PR 128)

- **Relevo** (`dgRelay` en `nuevo/cruces.js`): cada fórmula que se gasta trae al lado la apuesta para ocupar su lugar y el botón «Planear prueba». Primero una combinación prometedora sin probar (los huecos del mapa, con todo el año) que no use ninguna opción gastada; si no hay, una opción que rinde arriba con claridad y sigue arriba en los dos meses recientes (primero de la misma decisión). Si no hay nada que cumpla, no se propone nada.
- **«Creatividad encontró»** (`cvFind`): una frase con la combinación más fuerte que pasó todos los filtros, cuántas piezas del periodo la usaron y, si el periodo llega a la última semana, qué se está gastando y su relevo. Usa lo publicado del arranque del año al final del periodo, por interacción, con la pauta y los filtros elegidos. Entra como una frase más del relato de Hoy (lleva a Creatividad, se copia con «Copiar relato»), bajo «Siguiente paso» y en la nota de la lámina 1 del reporte semanal, de donde la toma el PowerPoint. El barrido corre por tramos; en el reporte, después de pintar.

### Pantalla de entrada nueva y clic de «Ver esta decisión» (PR 129)

- **Entrada**: fondo con luces de la paleta y la carátula del tacómetro en grande, tarjeta de vidrio con logos, fecha, saludo por hora y por nombre, botón de Google y nota de acceso. El nombre de pila se guarda solo en el navegador (`smx-nombre`) al entrar; quien entra por primera vez ve el saludo sin nombre. Estado `#gate.ask` (loader.js `say`); la carga con el tacómetro que viaja no cambia.
- **Creatividad**: «Ver esta decisión» no hacía nada cuando la decisión era del copy y estaba abierta la pestaña de la pieza (o al revés): ahora abre primero su pestaña.
- Revisión con un robot que da clic a todo lo clicable de cada espacio y anota lo que no cambia nada: no encontró otro caso (solo ligas externas, que abren otra pestaña).

### Entrada sin caja y transición al tablero (PR 130)

- La pantalla de entrada ya no usa tarjeta: el contenido vive dentro de la carátula grande, que lleva leyendas curvas (interacciones básicas, ER básico, VTR) como un instrumento. En pantallas angostas o bajitas la carátula crece y queda de fondo.
- Al entrar (`enter` en loader.js, estado `#gate.ld`) la carátula sigue viva, saluda por nombre y carga ahí mismo con la aguja grande girando más rápido; al terminar se abre hacia quien mira (`#gate.out .gbg svg`) mientras el tacómetro chico viaja a su lugar en Hoy.

### Fluidez del menú lateral y del tema en computadora (PR 131)

- **Menú lateral**: el estado de adentro vive ahora en la propia barra (`.side.sdm`) y en `body` solo queda el margen (`body.sdP`), las dos clases por `sideMn` (core.js). Antes era una sola clase en `body`, y reglas que terminan en `span`, `b` o `svg` obligaban a revisar toda la página: 1,460 elementos restilados para mover la barra; ahora son 110.
- Al plegar o abrir (`sideFold`), lo que está más abajo de la pantalla se guarda un cuadro antes y toma su ancho al terminar, una tarjeta por cuadro (`thPark(0, 1)`). El cuadro del clic baja de unos 25 ms a unos 11 en el contenedor.
- **Tema**: la tira de semanas encendía 168 transiciones de color al cambiar de tema (52 semanas). Ahora solo llevan transición el botón que se deja y el que se elige (`.mv`). El cuadro del cambio baja de unos 18 ms a unos 12.
- Regla para código nuevo: un estado que solo afecta a una zona va como clase en esa zona, no en `body`.
- Comprobado: la barra se ve idéntica plegada y abierta, y el tema por clic deja los mismos colores que el tablero recién abierto en ese tema.

### EMA: el personaje de «Pregúntale a EMA» en `nuevo/`
- «Pregúntale a la base» ahora se llama **Pregúntale a EMA**. EMA son las iniciales del equipo de Data y habla en primera persona. El motor (`ask-engine.js`) y las cifras no cambian: sigue sin IA y sin mandar datos fuera.
- **Símbolo** (`brand.js`): `EMA_W`, EMA en mayúsculas con letras que son gráficas (la E tres barras, la M una línea, la A un pico con su dato), y `EMA_I`, la A con su punto para espacios chicos. Sustituyen al orbe. Estados en la ventana, por clases de `.ask` que pone `nucleo.js`: `typing` (escucha, las barras de la E se mueven) y `ans` (contesta, el punto cae en su lugar). Con movimiento reducido queda quieto.
- **Voz** (`voice` en `ask.js`): una frase antes de cada respuesta, armada con lo que el motor ya calculó. Primero el dato y luego de dónde salió; con menos de 8 publicaciones avisa que es primera señal; si no hay datos lo dice y ofrece el periodo que sí tiene. No califica el contenido y no entra en «Copiar respuesta», CSV ni Excel.
- **Cómo habla** (`nuevo/tono.js`, `TONO`; se carga al preguntar): curiosa, generosa y tranquila; mexicana pero elegante y, sobre todo, experta en datos. Guarda las frases por situación y los demás archivos piden la suya.
  - `TONO.pon(pregunta)`, `TONO.di(situación, datos)` y `TONO.v(una, otra)`: la misma pregunta sale siempre con las mismas palabras; dos seguidas, no. Si se agrega una situación, que lleve dos o tres maneras de decirla.
  - **Una mala noticia lleva con qué se explica.** `TONO.mira` compara el ER básico contra el periodo anterior (o contra todo el año): primero ve la pauta, luego lo orgánico aparte y luego si cambió la mezcla de redes. Solo habla con 4 publicaciones de cada lado, lo dice como «pudo ser» y, si nada lo respalda, también lo dice. `TONO.cant` hace lo mismo con las interacciones: si se publicó menos o si una sola cargaba con casi todo.
  - Celebra con mesura: «Órale» solo cuando la primera es 4 veces lo normal y le saca 25% a la que sigue. Un emoji por respuesta (`TONO.una`), y no en todas.
  - Con menos de 8 publicaciones lo avisa antes de concluir. Si una tiene más interacciones que alcance, pide revisar el dato en vez de presumirla, y su portada no acompaña la cifra de un grupo.
  - Las etiquetas se dicen hablando (`EMAV.dig`): «≤ 15 s» son «los videos de hasta 15 segundos».
  - Estas frases son para el equipo: nunca van en las láminas del cliente. En el código, ningún ejemplo con campañas ni cifras reales.
- **Primero el contenido** (`escena.js`): toda cifra llega con la portada de la pieza que mejor la cuenta, a la izquierda de la frase, y se abre al tocarla. Las chicas (`.esMk`) usan la tarjeta de `piezas.js`: mientras llega la portada, o si no hay, se lee lo que dice la publicación. Nunca queda un cuadro vacío.
- Al tocar su nombre en la ventana se presenta (`whoHTML`). El saludo usa el nombre de pila guardado al entrar (`smx-nombre`); `acento` en `loader.js` le pone el acento si Google lo trae sin él. En los textos se escribe Adrián.
- **Platicar con EMA** (`nuevo/charla.js`, `EMAH`; se carga al preguntar): lo que le preguntan y no pide una cifra. Quién es, por qué se llama así, qué sabe y qué no, de dónde salen los datos, cómo se usa el dashboard, qué es un carrusel o el VTR, un saludo o un gracias. Son reglas propias, sin IA, y va antes del lector de preguntas.
- **Aterrizar una idea** (`nuevo/aterriza.js`, `EMAA`, la entiende; `nuevo/aterriza-vista.js`, `EMAF`, la dibuja; se cargan al preguntar): alguien cuenta una idea completa, como se la contaría a un compañero, y EMA la separa en lo que sí se puede comparar con lo publicado (red, formato, tema, quién sale, equipo, duración, momento, pauta) y lo que no (la historia, el tono). Se abre desde la banda del inicio de EMA o sola: `cuento` en `charla.js` reconoce una idea contada, con faltas y sin signos.
  - **Nunca califica la idea ni pronostica.** Enseña qué hay parecido, qué se ha sostenido, qué falta saber y qué nadie ha probado. Lo que se escribe ahí no se guarda ni sale del navegador, y no entra en «Recientes» ni en lo que EMA no supo.
  - `cuento` cede ante una pregunta de datos: `IDN` (comparar, conviene, funciona, Excel, ranking) y una lista de contenidos al principio («videos donde…») mandan. Si se equivoca, la tarjeta trae «Mejor contéstame con la base».
  - Las pantallas comparten un solo grupo de portadas que no se borra: se acomoda. Lo mueve `nuevo/piezas.js` (`EMAJ`), el motor común de estas escenas: cada pieza es un resorte con profundidad, solo se tocan `transform` y `opacity`, y el reloj se detiene cuando ya nada se mueve.
  - **Ninguna tarjeta vacía** (`piezas.js`): cada publicación prueba, en orden, la portada que da su red (Instagram y YouTube), la guardada en la hoja privada de portadas y, si ninguna existe, su propio copy en grande con el color de su red (`cara`). La imagen entra encima de esa tarjeta, así que nunca hay un hueco. Facebook, X, Threads y LinkedIn no dan su portada a otros sitios, y hay publicaciones que ya se borraron o se hicieron privadas: por eso se guardan.
    - La hoja de portadas tiene dos pestañas: «Portadas» (TikTok, la llena el script cada hora) y «Otras redes» (las demás, con las mismas columnas). Se piden por separado en `covIx` (`base.js`): si una falta, la otra sigue. Cada renglón se guarda con la clave de `clave(p)`: el número del video en TikTok y `ig:`, `yt:`, `fb:`, `x:`, `th:` o `li:` más el código de la publicación en las demás.
    - Código nuevo que pinte publicaciones en una escena: `J.cara(p)` para la tarjeta, `J.imagen(p, pon)` para la portada y `J.hay(p)` para saber si está guardada. No armar la liga de la imagen a mano.
  - **La red que se elige, se respeta** (`cerca` en `aterriza.js`): si la idea dice «en Facebook», primero van las de Facebook. Solo cuando no alcanzan para comparar entran otras redes, y la frase de arriba lo dice; cada tarjeta lleva entonces el logo de su red.
  - **Temas** (`MIOS`): cuando un tema no tiene publicaciones, busca sus parientes (`PAR`) y dice cuál usó; las palabras de relleno de una idea («un video donde…») no cuentan como tema (`COSA`). Una idea nunca debe salir vacía: se comprueba con una lista de más de cien ideas contadas como las contaría un creativo.
  - **Ármala conmigo** (`nuevo/arma.js`, `ARMA`, pantalla 10): `parte` separa lo contado en lo que abre, lo que sigue y lo que cierra con las palabras de quien lo escribió; EMA solo pregunta lo que falta, nunca escribe la idea por nadie. Cada cuadro trae atrás una o dos portadas de contenidos que se parecen a ese momento (`busca`: palabras del cuadro más el tema de la idea; si no llega al mínimo, no pone nada). «Verla correr» pasa los cuadros en orden. Lo armado queda en la hoja. Los textos cambian si es foto, carrusel o video.
  - **Lo que dijo la gente en contenidos anteriores** (`nuevo/dijeron.js`, `DIJO`, pantalla 11): hasta tres publicaciones parecidas con comentarios que sí dicen algo. Siempre aclara que la conversación es de esos contenidos y no de la idea, cuántos comentarios leyó de cuántos hay y, si no hay del tema, que se parecen en otra cosa (`flojo`). Los ataques y las quejas de servicio no se enseñan aquí; cuando son mayoría, lo dice. El paso solo aparece si llegó la hoja de comentarios.
  - **Rebotarla** (`nuevo/rebota.js`, `REBOTA`, pantalla 12): una plática, no una lista. EMA pregunta qué te gustaría que hiciera la gente y de qué quieres que hable (`E.busca`, `E.quiere`; si ya venía en el texto, no lo pregunta) y enseña **una cosa a la vez** con contenidos reales; abajo ofrece por dónde seguir. Sustituye a la pantalla 11, que queda de respaldo si este módulo no carga.
    - Turnos (`T` en `motor`): `busca` dónde pasó más lo que buscas · `plat` de qué habló la gente en lo parecido · `mens` cuándo la gente sí habló de la función que se presume, y qué se repite en esos contenidos · `ojo` IA que se notó, quejas de servicio, ataques o plática en contra · `joya` joyas escondidas (`MENS.joyas`) · `red` TikTok, Instagram y YouTube · `rut` lo que casi siempre hacemos y lo que casi no · `mez` mezcla inesperada · `pero` **solo si la persona toca «Búscale peros»**: `orden` nunca lo ofrece.
    - `sim`: parecido es por tema o fecha; si hay menos de tres, por palabras de la historia, equipo o creador, y se dice. Mira todas las redes. K-pop se queda fuera de lo que compara ER, menos cuando la idea es de eso.
    - Guardados, compartidos y comentarios se comparan por alcance contra la mediana de su red, formato y pauta (`gx`, ocho publicaciones o más). «Se distinguen» (`difiere`) pide seis por lado, cuatro casos y una diferencia que no sea casualidad. Nunca dice que algo sea la causa.
    - **Sin idea todavía**: «Empieza conmigo» (pantalla 13, `tresCaminos`) da tres puntos de partida según equipo, red y lo que buscas; «Mezcla inesperada» (pantalla 14, `mezclas`) junta dos cosas que por separado salen arriba de lo normal y que no están juntas en la base. La idea la arma la persona.
    - Sin permiso para los comentarios, desaparecen solo los turnos que salen de ellos. Si las tarjetas no caben, `acomoda` quita primero segundos comentarios, luego renglones y al final una tarjeta.
    - La escala de las portadas es `--esc`. No usar `--e`: `index.html` la registra sin herencia y las portadas se van de la pantalla.
  - **Dame un giro** (pantalla 4, `giros` en `aterriza.js`): cambia una sola parte de la idea por otra que el equipo ya hizo por separado y que no aparece junta en la base. Nunca dice que sería mejor: cuenta cuántas publicaciones hay de cada una y, solo con suficientes, si suele salir arriba de lo normal. «Regresar a la mía» devuelve la idea original. `turnos` reparte los giros para no repetir el mismo tipo dos veces seguidas.
  - Los tres archivos son opcionales: si uno no llega o no hay permiso a la hoja de comentarios, su paso no aparece y lo demás sigue igual. `EMAE.por` (`gente.js`) agrupa los comentarios por publicación de 250 en 250, con pausas, después de que la escena se acomoda.
  - **Dos caminos para la misma idea** (pantallas 6 a 9): se cambia una sola parte (la red, el formato, con o sin creador, un tema) y se ven lado a lado. Cada camino trae lo publicado que se le parece, cuánto hay de cada cosa (una tarjeta por publicación, las dibuja `campo.js`; sin WebGL son barras), tres contenidos para volver a ver y una hoja de los dos. `rumbos` propone por dónde partirla. **Nunca dice cuál es mejor**, y si cambia la red aclara que el ER de un lado no se compara con el del otro.
  - Para que no se trabe: la luz de cada portada cambia en 20 escalones, porque cada cambio la vuelve a pintar; las portadas se arman chicas y se amplían (`n.e`); `adelanta` va sacando las comparaciones pesadas (`EMAA.pasos`) mientras la persona escribe, y `window.ESCENA` avisa que hay una escena abierta para que lo que se calcula de fondo espere. Ninguna de estas cosas cambia una cifra.
  - Si algo falla: `campo.js` y `pensando.js` son puro movimiento (`ADORNO` en `loader.js`) y sin ellos todo contesta igual; si no llega el archivo de una escena, EMA avisa y el panel sigue abierto; si el teléfono suelta la tarjeta de video al cambiar de app, quien la estaba usando vuelve a armar su pantalla (`pierde` en `campo.js`).
- **Qué dice la gente** (`nuevo/gente.js`, `EMAE`; se carga al preguntar): «¿qué dice la gente de Apple?», «¿de qué se quejan?», «comentarios del lanzamiento», y el botón «Qué dijo la gente» en la ventana de cada contenido. Llegan **todos** los comentarios leídos, sin tope: EMA los lee y cada uno se va a su tema. En cada tema se leen los que tienen más me gusta, hasta donde alcanza la pantalla (en teléfono, uno o dos); los demás se suman a la barra del tema, que dice cuántos son y cómo suenan, y se leen completos al tocarlo. Regla: lo que parece un comentario tiene que poder leerse. Nunca se dibujan renglones de mentira.
  - Los grandes se leen en el momento (son parte de la página); los demás los dibuja `campo.js`, que por eso se carga antes. Un tamaño solo se usa si de verdad sale más grande que el resto. Sin WebGL o con animaciones apagadas se ven los de más me gusta y las cuentas siguen siendo de todos.
  - «Otras cosas» se abre en sus propios montones y «Todos» regresa. Los que son solo emojis van aparte, cada emoji con cuántas veces salió.
  - También entiende «¿qué dicen del color?» o «¿qué piensan del Flip7?» sin decir «la gente»; las preguntas por datos siguen yendo a los datos (`gente` y `dicen` en `charla.js`).
  - Viven en una hoja privada de Ganem (`HCOM` en `base.js`), se leen con la sesión de cada persona la primera vez que alguien los pide (`smxCov('com')`, `smxCov('comIx')`) y **no traen el nombre de quien escribió**. Sin permiso de lectura, EMA lo dice y el botón de la ficha no aparece.
  - Siempre dice cuántos leyó y cuántos hay: las redes no dejan ver todos. Nunca dice «les encantó»; enseña lo que escribieron y cuántas veces. Las quejas de servicio y las dinámicas van aparte, porque no son opinión del contenido. Las groserías cuentan pero salen tapadas, y los ataques a quien sale en el video se cuentan sin repetir el texto.
  - «Cómo suenan» (bien, mal, ni bien ni mal) viene ya escrito en la hoja y se puede corregir ahí.
- **Lo que dijo la gente, entendido** (`nuevo/conversa.js`, `CONV`; 1-ene): cada publicación con comentarios leídos tiene una lectura escrita a mano: una frase que la resume, por qué la gente reaccionó así, con qué hay que tener cuidado, de qué hablaron y los comentarios que mejor lo explican. Vive en la pestaña «Resumen» de la hoja privada de comentarios (`base.js`, op `res`, columnas por nombre), **nunca en el repositorio**.
  - **Ventana de un contenido**: bloque «Lo que dijo la gente», debajo de los tacómetros. «Leerlos todos» abre la escena de `gente.js`, que ahora empieza diciendo esa lectura.
  - **Creatividad, «¿De qué habló la gente en estos contenidos?»**: cada publicación tiene un solo tema de conversación. Una cinta reparte los contenidos en cuatro familias (`FAM`: el teléfono, quien sale, el contenido, otra cosa) y cada tema va dicho como frase (`NOM`), con cuántos contenidos son, un comentario que habla de ese mismo tema (cada comentario de la hoja trae el suyo; `KT` dice cuáles cuentan para cada tarjeta) y, entre esos, el de más me gusta; mientras llegan los comentarios se ve el de más me gusta de los que escogió quien escribió las lecturas y cuántos tuvieron mejor ER básico que sus parecidos (contra su misma red, formato y pauta, `o.ix`). La rayita de cada barra es el conjunto de los contenidos leídos: como son los más comentados, la mayoría va arriba y solo así se entiende un «29 de 31». Sigue el centro de control (recibe `creList()`): con menos de tres contenidos leídos en la selección lo dice en vez de desaparecer; solo se esconde si la hoja de comentarios no llegó. Al tocar un tema se abre su ventana (`abreT`): hasta ocho comentarios reales, cómo le fue contra el conjunto y todos sus contenidos con portada. Un tema nuevo en la hoja se agrega a `DE`, `NOM` y a una familia de `FAM`; si no, cae en «El contenido». Debajo, hasta cuatro cosas que EMA notó: solo dice que un tema y el ER básico van juntos con ocho contenidos o más y |z| de 1.96; las etiquetas piden z de 2.6; con menos, lo dice como pista. Nunca dice que una cosa cause la otra ni califica un contenido.
  - **Hoy, aviso de quejas de servicio**: aparece con tres quejas o más en el periodo y al menos dos en una misma publicación. Las quejas no son opinión del contenido, por eso van aparte. «Leer las quejas» las enseña separadas en servicio y en fallas o batería; las cuenta con la misma regla que la hoja (tema de servicio o de fallas, y suena mal).
  - Todo es opcional: sin permiso a la hoja, sin la pestaña o sin tres publicaciones leídas en el periodo, no aparece nada y lo demás sigue igual. En Hoy se carga cuando la página ya está en reposo.
- **El copy, los comentarios y el resultado, juntos** (`nuevo/mensaje.js`, `MENS`; 2-ene). Todo se cuenta en el navegador, sin IA. Parte de los comentarios guardados (`smxCov('com')`) y de la lectura de `conversa.js`.
  - **Creatividad, «¿Llegó lo que quisimos decir?»** (`#ms`), seis pestañas sobre `creList()`: *¿Llegó el mensaje?* (tema del copy contra tema de los comentarios; `TEMAS`, un renglón por tema), *Éxitos con asterisco* (buen ER básico con la conversación en contra; separa servicio y ataques a quien sale), *Qué provoca qué* (cada decisión de `CDEC`, etiquetas nuevas incluidas, contra lo que la gente hace en los comentarios), *Misma pieza, otra gente* (el mismo copy en dos redes), *Joyas escondidas* (fuera del primer cuarto en ER básico e interacciones, pero guardado o compartido tres veces lo normal, o con gente etiquetando o a favor; sin dinámicas) y *El porqué, escrito* (párrafo por contenido, con botón de copiar; también en la ventana de cada contenido).
  - **Reglas**: menos de 8 comentarios con texto no dice nada de un contenido y con menos de 12 no entra a comparaciones; los grupos piden 8 contenidos de cada lado, dentro de la misma red y pauta, y una diferencia que difícilmente sea casualidad; siempre se dice cuántos se leyeron. Un hashtag de firma no cuenta como hablar del tema. Nunca dice que algo sea la causa.
  - **EMA razona con esto** (`MENS.contexto`, `genHTML` en `ask.js`): en cualquier respuesta (un contenido, un ranking, una comparación, una campaña, «¿por qué?», ideas) agrega una tarjeta cuando la conversación cambia la lectura: «Gana en la cifra, no en la conversación», «No todo lo de arriba es aplauso», «Abajo en cifras, no en la conversación». Si no agrega nada o hay pocos comentarios, se calla. Si los comentarios no han llegado, la tarjeta entra sola cuando llegan.
  - **Preguntas** (`MENS.oye`): «¿llegó el mensaje de Q8H8B8?», «¿qué éxitos traen conversación en contra?», «¿la misma pieza en Instagram y TikTok?», «¿qué copys hacen que la gente pregunte?», «joyas escondidas de julio», «el porqué escrito de Miracle». «¿Qué aprendimos?» suma lo que sale de aquí (`MENS.aprendido`).
  - **Para otros módulos**: `MENS.lee()` y luego `MENS.resumen(publicaciones del tablero)` → `{ n, com, tema, si, poco, no, contra, fav, con, habla, ast, temas, txt }`.
- **Mapa de la conversación** (`nuevo/territorios.js`, `TERR`; 2-ene; capítulo de Creatividad y «mapa de la conversación» en EMA). Cada círculo es un contenido y quedan juntos los que provocaron la misma plática, aunque sean de otra campaña o de otra red. Los territorios están en `TE` (nombre, color, temas de comentario y tipos de la lectura escrita que le tocan). Dentro de un territorio, hacia la orilla quedan los que también hablaron de lo del vecino. Tocar un territorio lo abre con sus portadas y lo que se repite ahí y no en los demás (`comun`, con `CDEC`, así que las etiquetas nuevas entran solas); tocar un contenido señala los tres que provocaron algo parecido. Pide 12 contenidos con comentarios leídos. Las posiciones no usan azar: la misma selección da el mismo mapa. El titular no presume a BTS, porque el K-Culture trae más ER por naturaleza.
- **EMA investigadora** (`nuevo/investiga.js`, `CASO`; 2-ene; una nota en Hoy, capítulo de Creatividad, ventana de cada contenido y «encuentra algo raro», «dame un caso de julio» o «investiga Miracle» en EMA). Encuentra sola lo que no cuadra y presenta el caso: qué pasó, qué lo explica, qué lo contradice, qué falta saber y qué probaría después. Busca cinco cosas: un contenido muy arriba de lo normal, la misma pieza con dos pláticas, buen ER con conversación en contra, una joya escondida y una decisión que jala en una red y en otra no (`reglas`, con `CDEC`, así que las etiquetas nuevas entran solas).
  - **Cómo prueba una explicación** (`pistas`): mira si a los OTROS contenidos que la comparten también les pasó. Si sí, es pista a favor; si no, en contra; con menos de 4, solo dice que falta saberlo. Por eso nunca dice «fue por esto».
  - La referencia es lo normal de su red, formato y pauta en el año con los filtros puestos; con menos de 120 publicaciones usa toda la cuenta y lo dice. El K-Culture no abre caso por salir alto y un ER de más de 100% no entra.
  - Si algo marcado con pauta se comportó como orgánico (alcance de los más bajos y ER 8 veces arriba), lo mide contra lo normal sin pauta y pide revisar el dato antes de concluir.
  - En Hoy no enseña casos de quejas: eso ya lo dice el aviso de servicio. Cambia de caso cada semana de datos.
- **Lo que pasa en cada contenido** (`nuevo/visto.js`, `VISTO`; 1-ene): Claude ve cada contenido y escribe qué pasa en él; EMA, sin IA, lo busca y lo enseña. Los textos viven en la pestaña «Contenidos» de la hoja privada de comentarios (`base.js`, op `ve`, columnas por nombre), **nunca en el repositorio**.
  - **Buscar por lo que sale**: «¿en qué videos sale un perro?», «¿cuáles abren con una pregunta?», «videos en la playa». Enseña portada, qué pasa, ER básico de cada publicación y de qué habló la gente, y cuántas tuvieron mejor ER básico que sus parecidos (`o.ix`, desde ocho). Se puede seguir: «¿y en TikTok?», «¿y con pauta?», «¿y cuál tuvo más alcance?».
  - **Quién contesta qué**: las preguntas de métricas, productos, campañas y copys siguen siendo del motor. `VISTO.oye` entra antes que la plática solo cuando la frase pregunta por lo que se ve (`SEE`, `INI`, `HACE`…), y después del motor cuando este dejó palabras sin entender. Sinónimos en `DIC`; frases que quieren decir otra cosa («familia Fold», «en la muñeca»), en `NOES`.
  - **Lo que no afirma**: «videos donde no sale gente» no se contesta, porque está escrito lo que sí pasa y no todo lo que falta. Con menos de ocho publicaciones dice que son pocas para concluir.
  - **Ventana de un contenido**: bloque «Qué pasa en el contenido», entre los tacómetros y lo que dijo la gente. Si la liga ya no abre en su red, lo dice.
  - Es opcional: sin permiso a la hoja o sin la pestaña, no aparece nada, los ejemplos no se ofrecen y el motor contesta como antes.
- **EMA pensando** (`nuevo/pensando.js`, `EMAO`; lo llama `nucleo.js`): mientras alguien escribe, alrededor del núcleo giran portadas de las publicaciones que el motor lleva seleccionadas; cada palabra saca a unas y trae a otras, y al contestar caen en la barra de su grupo o en el lugar de la que ganó. La respuesta nunca espera: si las portadas no han bajado, no salen. Con ahorro de datos o «reducir movimiento» queda solo el núcleo.
  - **Toda la base en movimiento** (`nuevo/campo.js`, `EMAY`): detrás de las portadas va una tarjeta por cada publicación de la base, en un túnel alrededor de EMA. Con cada palabra, las que no son se van al fondo y las demás se acercan. Se dibuja con la tarjeta gráfica (WebGL2), todas de un solo trazo; las de TikTok llevan su portada y las demás, el color de su red y el dibujo de su formato. Nunca tapan el texto ni el número del centro. Sin WebGL2 queda lo de antes: solo las portadas.
  - **Las gráficas se arman con sus publicaciones** (`arma` en `pensando.js`): cada barra se construye con las publicaciones de ese grupo, todas y ninguna más, y luego se vuelve la barra de siempre. Sirve para red, formato, campaña, mes, semana, día y comparaciones. Si algo interrumpe la caída, las barras aparecen de una vez (`suelta`). Una gráfica nueva entra sola si sus barras llevan `data-gr`, `data-t` o `data-ps`.
- **«Entendí: …»** (`nuevo/entendi.js`, `EMAI`; se carga al preguntar): el renglón de arriba de cada resultado. «Entendí» es lo que la persona pidió; «Tomé», lo que puso EMA porque no venía en la pregunta (la medida, el periodo del centro de control). Cada parte se toca y abre sus opciones con cuántas publicaciones hay en cada una (las que darían cero no salen), y al elegir se vuelve a hacer la misma pregunta con ese cambio, sin reescribirla. El `+` agrega algo; una palabra que no ubicó sale punteada, con lo que se le parece, la opción de buscarla en los copys y la de explicársela. «Como lo pregunté» deshace todo. Un cambio es un texto en la lista `removed` de `ask.js` (`pon:formats:["Carrusel"]`, `pon:period:noviembre 2026`), que `rmChip` aplica sobre la lectura: por eso viaja con lo fijado en Hoy, con las preguntas que siguen y con el Excel. `ancho:1` conserva el año completo cuando la pregunta ya se estaba leyendo así. El motor no cambia. Un rasgo nuevo se agrega en `DIM`.
- **Lo que EMA no supo** (`nuevo/pendientes.js`, `EMAS`; se carga al preguntar): cuando no entendió, le faltó una parte, no lo tiene, se atoró o le dijeron «no era eso», la pregunta se anota en la hoja de registro del buscador (privada de Ganem; la escribe un Apps Script que ya existía, así que nadie da un permiso nuevo). Ahí la pestaña «Lo que EMA no supo» junta las repetidas y Data marca cómo va cada una.
  - Nunca guarda quién preguntó; tapa correos y teléfonos; una frase de más de 180 caracteres o 28 palabras no se guarda salvo que la persona lo pida. En pantalla siempre dice que la anotó, con «No la guardes» al lado. Se manda al pasar a otra pregunta o al cerrar; sin red espera en `smx-ema-pendientes`.
  - Fuera de `*.github.io` no manda nada: las pruebas se quedan en `window.SMXPEND`.
- **Palabras del equipo** (pestaña `✏️ Palabras` de la hoja 2027; `base.js`, `smxPal`, `wEq` en `ema.js`): «Cuando digan» y «Quieren decir». EMA las entiende con cualquiera que abra el tablero, sin que cada quien se las enseñe; si alguien le enseñó otra cosa en su navegador, manda la suya. Las que una persona le enseñe se pueden mandar a Data desde «¿Qué has aprendido?». Si la pestaña no existe, todo sigue igual.
- **Dejar algo fuera** (`fuera` en `ask.js`): «sin BTS», «quitando Stories», «todo menos diciembre», «aparte de Futbol». El nombre sale de la pregunta y queda en `sin` de la lectura, que `poolOf` resta antes de pasar por el motor; por eso vale para cifras, rankings, temas y comparaciones. Lo que el motor ya sabe negar (sin pauta, sin influencer, sin audio) se queda como estaba. «BTS contra sin BTS» compara BTS contra lo demás.
- **Un nombre no es una sola subcampaña** (`ancho` y `fue1` en `ask.js`): al dejar fuera un nombre de campaña o subcampaña se quita todo lo que lo lleva como palabra completa, en la campaña, la subcampaña, quien sale o el copy, y la tarjeta «Lo que dejé fuera» dice cuántas publicaciones se quitaron y de dónde eran. Si el motor no conoce la palabra, se busca igual en esos nombres; si no está en ninguno, EMA dice que no la ubicó. También avisa cuántas de las que quedan no traen copy, porque esas solo se pueden revisar por sus nombres. Se entienden además «que no sean de…», «pero no…», «que no lleven pauta» y «top 10 menos TikTok».
- **«¿Cuál…?»** (`nombreAncho`, `cual1` y `fue1` en `ask.js`): si el nombre que se pregunta o se deja fuera vive en campañas o subcampañas distintas, EMA junta todas (a favor solo por nombres, sin copy), dice cuáles y pone un botón por cada una: «Solo…» se queda con una, «Sí contar…» regresa una de las que quitó. Los botones viajan como `solo:` y `deja:` en la lista `removed`, igual que los cambios de «Entendí».
- **Se revisa antes de contestar** (`fue1`): antes de enseñar la respuesta comprueba que nada de lo que va a mostrar sea de lo que se pidió quitar, y lo dice. Si leyó un «sin…» y no encontró ese nombre, lo avisa en vez de callarlo. Cada «sin…» de la frase cuenta aunque venga después de uno que el motor ya sabe negar («sin pauta y sin BTS», «sin pauta ni BTS», «fuera de diciembre»); «sin copy» son las que no lo traen; «videos cortos» y «reels largos» usan la vara de `razona.js`.
- **Ojo con el copy** (`copia1`): cuando la respuesta depende del copy (cómo está escrito, su intención, un tema) y una quinta parte o más de las publicaciones de ese alcance no lo trae, EMA dice cuántas son.
- **Correcciones** (`corrige` en `pendientes.js`): un cambio hecho con un clic sobre lo que EMA entendió se anota en la hoja privada del registro (la pregunta, lo que había entendido y el cambio; nunca quién), para ver qué malentiende más.
- **Seguir una pregunta de contexto** (`sigue` en `ask.js`): después de «¿qué temas funcionan?», «¿cuánto es normal en Instagram?», «dame ideas» o «¿qué fechas vienen?», un «¿y en TikTok?» repite la misma pregunta con ese dato. Una red reemplaza a la otra y lo demás se queda. Si lo que sigue no trae nada que buscar («¿y cuáles no?»), dice que no entendió en lugar de repetir lo anterior.
  - **Cuando no entendió lo dice.** Si en la frase no hay nada que buscar, contesta «Esa no la entendí.» con preguntas cercanas; si solo reconoció un nombre, pregunta si se refieren a eso. Nunca suelta una cifra que nadie pidió (`duda` y `porque`).
  - **Regla para código nuevo**: una regla de aquí no puede quedarse con una pregunta de datos. Antes de publicar se contestan las mismas preguntas de datos con y sin el cambio y tienen que salir iguales.
  - **Cómo escribe la gente**: sin acentos, sin signos, con «q», «xq» o «kien», con saludo y «por favor» (`abre`), con faltas (`norm`, que solo corrige hacia las palabras de `VOC`). En pantalla queda lo que la persona escribió.
  - **Dos pasos**: primero `INT`, una lista de formas de decir cada cosa; luego `CON`, que ve de qué palabras está hecha la frase y solo contesta si no le sobra ninguna. Para enseñarle otra forma de preguntar algo se agrega a su renglón.
  - Las definiciones de métricas salen del motor (`TER`), y las palabras del equipo (feed, KV, etapa, Hero) están en `DIC`. Si no tiene la definición de algo lo dice, no la inventa.
  - Estas pantallas (`.chS`) son una idea grande y sin cifras; su nombre se arma letra por letra (`trio`). Con Enter no se ejecuta nada: el botón es el que lleva.
- **Pídele cualquier cosa** (`ema.js`, `EMAX.act`): reconoce cuando la frase es un pedido («ármame el Weekly de la semana 50», «bájame eso en Excel», «llévame a los carruseles con mejor ER básico», «filtra por TikTok en noviembre») y lo resuelve con lo que el tablero ya hace. Son reglas propias, sin IA. Mientras se escribe solo dice qué entendió; corre con Enter o con el botón. Si pide algo que el tablero no filtra (tema, duración, influencer, copy), transforma el tablero completo (siguiente punto).
- **Todo el tablero con una frase** (`lente.js`, `LENS`; la frase la lee `sel` en `ask.js`): «enséñame el tablero solo con futbol», «deja solo los videos de menos de 15 segundos», «todo menos Stories», «solo lo que cumplió la meta de ER», «filtra lo que tenga más de 5% de ER». Las publicaciones que nombra la frase se vuelven un filtro más, `S.flt.lx`: cada una lleva `o.lx` y `passF` hace lo demás, así que **todas** las secciones se recalculan sin saberlo.
  - Código nuevo que lea `S.flt` por nombre debe saltarse `lx` o decir «esta selección» (`hsSel`); la bitácora no guarda hipótesis con una selección puesta porque después no podría volver a juntarla.
  - La franja (`#lxB`) dice qué se está viendo, dónde cae en el año y cómo le va contra lo demás. «Lo demás» se compara parejo: cada pieza contra las de su misma red, formato y pauta que no están en la selección (en el periodo y, si no alcanzan, en el año, y lo dice).
  - Si en el periodo elegido no hay casi nada, abre el mes o el año y lo avisa. La frase viaja en la liga (`lx=`) y en las vistas guardadas; en una recarga del propio tablero el grupo se recuerda en `sessionStorage` (`smx-lente`) y se vuelve a juntar cuando el motor lee la base. Si la frase es de otro año, recarga con ese año.
  - «Ver en el tablero» de cualquier respuesta usa lo mismo cuando los filtros normales no alcanzan.
- **Razona antes de concluir** (`razona.js`, `EMAZ.piensa`): lo que EMA hace antes de decir que algo funciona. Es la base de todo lo que concluye; código nuevo que quiera afirmar «esto jala más» pasa por aquí.
  - Compara parejo: cada publicación contra lo normal (la mediana) de las del otro lado con su misma red, formato y pauta, a 45 días de distancia cuando mucho. Si no alcanzan abre la temporada y luego suelta el formato, y lo dice. La red y la pauta nunca se sueltan, salvo que la duda sea sobre ellas; si no hay pareja, no concluye.
  - Cuenta cuántas ganan en vez de promediar, para que una sola pieza muy fuerte no decida. La prueba contra la suerte es de rangos por estratos (van Elteren) dentro de cada red, formato, pauta y mes, y tiene que repetirse en al menos dos de cada tres meses.
  - Busca otra explicación: repite la comparación dentro de la misma campaña, etapa, producto, tipo, influencer y duración; sin la campaña y sin la red que más pesan; con otra medida, y con otro corte cuando la palabra es ambigua («corto»).
  - Veredictos posibles: se sostiene, es al revés, no se nota, depende de la red, parece que lo explica otra cosa, unos meses sí y otros no, es pronto, y todavía no alcanza. Al final dice qué no sabe (etiquetas vacías) y que repetirse no es ser la causa.
- **Pone a prueba lo que se da por hecho** (`EMAZ.cree`): «dicen que los videos cortos jalan más en TikTok», «¿es cierto que la pauta baja el ER?», «¿conviene publicar en la noche?». `lee` separa qué, si más o menos, contra qué, dónde y con qué medida; `lado` toma el rasgo más específico como lo que se prueba y lo demás como el terreno (`parte` en `ask.js`). Las palabras que la gente usa sin definir (corto, largo, en la noche) están en `DIC` y la pantalla dice qué se tomó. Enseña las publicaciones que llevan la contraria y se puede seguir con «¿y en Instagram?».
- **Qué hace distintos a los mejores**: «¿Qué hace distintos a los 10 mejores Reels?», «¿qué tienen en común los 15 videos con mejor VTR en TikTok?» o, después de un ranking, «¿qué los hace distintos?». Cuenta en cuántas de las N aparece cada rasgo (duración, día, hora, etapa, producto, tema, copy y etiquetas creativas) y en cuántas de las demás; se queda solo con lo que difícilmente sale por azar (hipergeométrica con corrección de Benjamini-Hochberg al 10%) y luego revisa si ese rasgo también ayuda sin contar esas N. Si casi todas son del mismo tema, se puede quitar y ver qué comparten las que siguen. Está en `distinto.js`.
- **Gemelas**: «Enséñame publicaciones gemelas», «gemelas donde solo cambia la duración». Parejas de la misma campaña y subcampaña con las mismas etiquetas, publicadas con 21 días de diferencia cuando mucho (3 si lo que cambia es la red), que solo cambian en una cosa. Cada publicación entra en una sola pareja y se cuenta quién queda arriba; con menos de 8 parejas no concluye. Está en `distinto.js`.
- **Lo aprendido, lo que falta y qué etiquetar** (`nuevo/aprende.js`, `EMAK`; se carga al preguntar): «¿Qué aprendimos en 2026?», «¿qué sigue siendo cierto?», «¿qué te falta para concluir?», «¿qué etiquetar primero?».
  - Pone a prueba siempre la misma lista de ideas (`IDEAS`) y cada opción de las etiquetas creativas, con `EMAZ.piensa`. Para agregar una idea basta un renglón: cómo se pregunta, qué se dice si gana, qué se dice si pierde y cómo se llama, más su lugar en `NOM`.
  - La vara es más alta que al preguntar una sola cosa, porque al probar muchas a la vez alguna sale por suerte: |z| de 2.58 o que se repita en casi todos los meses, y |z| de 3 en las etiquetas. Con etiquetas puestas al azar no da ninguna por buena.
  - En cuanto hay publicaciones del año siguiente, lo aprendido se vuelve a probar **solo con las nuevas**: sigue, va igual, cambió, ya no se nota o es pronto. No hay nada guardado: se rehace al preguntar.
  - «Me falta poco» solo enseña las que ya se inclinan en las dos cuentas (cuántas ganan y mes con mes), con cuántas publicaciones faltan si siguen saliendo igual.
  - «¿Qué etiquetar primero?» elige un grupo de la misma red, formato y pauta, y pide 8 por mes en tres meses, repartidas parejo y sin ver cómo les fue: etiquetar solo las buenas deja la comparación chueca. Desde que hay publicaciones de 2027 solo pide esas.
  - **Aviso de Hoy**: `EMAK.nuevo` dice qué ya se puede asegurar que la semana pasada no. Se calcula en silencio 12 segundos después de abrir Hoy, solo en computadora y una vez por semana de datos (`smx-ema-sabe` en el navegador), y sale en el aviso de la siguiente visita. Con 2026 completo habrían sido unos diez avisos en el año.
- **¿Esto ya cansó?** (`nuevo/cansa.js`, `EMAT`; se carga al preguntar): «¿ya cansó esta campaña?», «¿los Reels ya no jalan?», «¿qué ya cansó?» o, sobre lo que está en pantalla, «¿esto ya cansó?».
  - Pone las publicaciones en el orden en que salieron y cuenta a cuántas de esas mismas fechas les ganó cada una (misma red, formato y pauta, sin contar las de la misma serie). Así un mes malo para todos no parece cansancio. Un formato completo se compara contra los otros formatos de su red.
  - Para decir que cansó tienen que bajar **las dos**: el ER básico y las interacciones básicas. Si solo baja el ER, llega a más gente; si solo bajan las interacciones, llega a menos.
  - Después busca otra explicación: la misma cuenta (Kendall por grupos, con empates) dentro de la misma etapa, subcampaña, campaña y producto, y sin las que llevaron pauta. Con menos de 12 publicaciones no concluye.
  - «¿Qué ya cansó?» revisa todas las series y pide más (|z| de 2.58), porque prueba decenas a la vez. Con etiquetas puestas al azar no da ninguna por cansada. Cada renglón abre exactamente esa serie: si lo que preguntan es el nombre de una, `serie` la encuentra antes que el lector de frases.
  - Siempre dice lo que no sabe: cuántas veces vio cada persona lo mismo no viene en la base.
  - «Dicen que publicar muy seguido cansa» lo contesta `razona.js` (`seg` en `DIC`): 4 o más de la misma campaña en la misma red en siete días.
  - **Aviso de Hoy**: una campaña que lleva seis semanas o más y sigue jalando (`EMAT.fresca`). Lo que ya cansó no se avisa solo; se contesta cuando alguien pregunta.
- **¿Cuándo cambió algo?** (`nuevo/cambio.js`, `EMAB`; se carga al preguntar): «¿cuándo cambió Threads?», «¿desde cuándo llega a menos gente Instagram?», «¿qué ha cambiado este año?». Lee los últimos doce meses.
  - Cada publicación se convierte en su lugar entre las de su misma red, formato y pauta (`rangos`), se promedia por semana y se busca la semana que mejor parte la serie en dos (`corte`); luego otra dentro de cada parte. Así, publicar más de algo no parece un cambio.
  - La vara salió de barajar las semanas: 3.2 para una pregunta suelta (1 de cada 20 al azar) y 3.96 para la lista completa (1 de cada 100). Con las fechas barajadas, la lista sale vacía casi siempre.
  - Si irse moviendo poco a poco lo explica casi igual de bien (`linea`), dice que fue poco a poco y no da una fecha. Si se queda cerca de la vara, dice que todavía no lo asegura.
  - Con la fecha, `porque` revisa qué más cambió ahí: una campaña, la pauta, un solo formato, el tipo de contenido, la duración, cuánto se publicó y si pasó en otras redes. Si al quitarlo el cambio casi desaparece, eso lo explica. Lo que la red cambia por su cuenta no viene en la base, y lo dice.
  - **Aviso de Hoy**: algo que cambió para bien en las últimas diez semanas y sigue así (`EMAB.nuevo`). Lo que bajó no se avisa solo.
- **Copiloto del lanzamiento** (`nuevo/copiloto.js`, `EMAL`; se carga al preguntar): «¿cómo viene el lanzamiento?», «¿cuánto falta para el lanzamiento?», «¿qué sigue en el lanzamiento?», o el nombre del lanzamiento.
- **El repaso de los lanzamientos** (`repaso.js`, `REPASO`; lo reconoce `repa` en `ema.js`): «¿qué funcionó en la etapa Teaser de los lanzamientos?», «¿qué funcionó en la preventa?», «¿qué dijo la gente en Unpacked?», «¿de qué se quejaron?». Junta los lanzamientos grandes que trae la base (`grandes`, una regla, nunca nombres) y dice qué se repitió de uno a otro. Cada publicación se compara con las de otras campañas con su misma red, formato y pauta, a 75 días cuando mucho; lo de la misma subcampaña y el mismo día cuenta como una idea. El K-Culture va aparte. `REPASO.corto` le da al copiloto lo de la etapa en la que van: eso sí sale de todos los lanzamientos, la cuenta regresiva sigue comparando solo contra la campaña escrita en Metas. `eaLan` avisa en Hoy los primeros días de cada etapa.
- **Contar lo que salió** (`salio.js`, `SALIO`): cuántos contenidos hay de una campaña, producto, etapa, tipo de contenido, red, formato, pauta, influencer o mes, en cualquier combinación, y quién salió y en qué etapas. Lee los valores de la base; si en la frase queda una palabra sin explicar, no contesta y la toma el motor. Un modelo que no está en la base no se cambia por el más parecido: dice que no hay y enseña a los de su familia. Obedece al centro de control (`api.scope`) y se puede seguir: «¿y en Launch?». «¿Cuántas campañas…?» cuenta cosas distintas y sigue siendo de `cuantos.js`.
  - **El lanzamiento no está en el código.** Nombre, fecha y campaña de referencia se leen con la sesión de cada quien de la tabla `Lanzamiento | Se compara contra | Fecha | Fecha de esa campaña` de `✏️ Metas` (hoja 2027). Este repositorio es público: no escribir esos nombres ni esas fechas aquí, en un commit o en un PR. Un renglón por lanzamiento; se usa el más cercano. Sin tabla, EMA explica dónde se anota.
  - Las dos campañas se cuentan desde su propia fecha, así que «a estas alturas» son los mismos días de distancia. Si falta la fecha de la referencia, es el primer día de su etapa principal. Las etapas y lo que duran salen de la referencia.
  - Las dos se cortan en el último día con datos, para que una captura atrasada no parezca un atraso de la campaña.
  - Antes de decir que una va mejor compara parejo (`parejo`: misma red, formato y pauta). Si solo cambia el total, dice que es por la mezcla.
  - «Lo que sigue» es lo que pasó la vez pasada en las siguientes dos semanas (hasta que acaba esa columna de la gráfica, para que sumen lo mismo), no un plan. No lee la Planeación.
  - **Aviso de Hoy** (`eaLan` en `aviso.js`): los días que faltan, solo en ciertos días (60, 45, 30… 1 y el mero día) y unas cuantas veces después. En Pregúntale, las preguntas del lanzamiento aparecen de 120 días antes a 75 después.
- **La memoria del equipo** (`nuevo/apuntes.js`, `EMAM`; se carga al anotar o preguntar): «anota que esa semana se cayó TikTok», «anota que del 3 al 5 de marzo no hubo pauta», «¿qué recuerdas de marzo?». Lo que pasó en unas fechas y no se ve en los números.
  - **Dónde vive**: pestaña `✏️ Memoria` de la hoja 2027 (Desde, Hasta, Red, Campaña, Qué pasó, Quién lo anotó; encabezado en el renglón 2). Se lee junto con lo demás (`parseMem` en `base.js`, `smxMem()` en `loader.js`). Si la pestaña no existe, el tablero abre igual. Un renglón sin fecha no se puede recordar: se enseña en «¿Qué recuerdas?» para que alguien se la ponga. Las notas pueden traer información interna: **nunca van en este repositorio**.
  - **Guardar**: el tablero solo tiene permiso de leer la hoja y así se queda. Al anotar, la nota se guarda en este navegador (`smx-ema-notas`) y ya se recuerda; el botón copia el renglón y abre la hoja en el siguiente lugar libre, y al volver EMA revisa si llegó. Quien no puede editar la hoja le manda el texto a alguien de Data.
  - **Entender la frase** (`nota`, `notas` y `fechas` en `ema.js`): «esa semana» es la que se está viendo; sin año, la vez más cercana que ya pasó, salvo que se hable de algo que viene. Antes de guardar se enseña qué entendió. Si no dice cuándo y se está viendo el año completo, lo pregunta. «Recuerda que X es Y» sin fecha sigue siendo enseñarle una palabra.
  - **Dónde lo recuerda**: en Hoy, al ver una semana o un mes con algo anotado (`eaNota` en `aviso.js`; respeta red y campaña, y si se cierra no vuelve en dos semanas); en la última semana, que es donde abre el tablero, entra al turno del aviso diario y se dice una vez. También en las respuestas que hablan de esas fechas (`memHTML`), en «¿Por qué?» (`memDe`) y en «¿Cuándo cambió?», que además invita a anotarlo. Nunca en el Reporte semanal.
  - Es un recordatorio, no una causa: EMA dice qué pasó y no concluye que eso movió los números.
  - Una nota nueva no recarga el tablero: queda fuera de la firma de la base (`take`) y llega sola en la revisión de cada minuto (`memoNew`).
- **Lo que viene contra la meta** (`nuevo/camino.js`, `EMAP`): «¿Cómo viene enero?», «¿cómo llegamos a la meta de ER?», «¿cómo cerró noviembre contra la meta?», «¿qué campañas pasan la meta de ER?». Es una cuenta con lo que ya pasó, no una promesa.
  - Mira hacia adelante: el mes que corre o, si le quedan menos de 3 días, el que sigue. En un periodo cerrado dice cómo cerró, nunca cuántas publicaciones faltaron.
  - Da un rango, no una cifra: arma 600 meses posibles con las semanas de los últimos 180 días (las recientes salen más, cada mes que pasa pesan la mitad) y enseña dónde cae la mayoría. Para un año entero usa los últimos doce meses, parejo y en bloques de cuatro semanas, porque los buenos y los malos meses vienen por rachas. El azar empieza siempre igual, así que todos ven lo mismo.
  - Separa lo que decide Ganem (cuánto tendría que promediar lo que sale sin pauta, con la pauta de siempre) de lo que no decide (cuántas con pauta aguanta). Cada camino dice en cuántos meses ya pasó. No hay simulador: se descartó.
  - «Con qué puede subirlo»: formato, tema y frecuencia, solo con lo que salió sin pauta y con el veredicto de `razona.js`.
  - «¿Y le atino?»: rehace la cuenta de cada mes solo con las publicaciones anteriores al día 1 y la compara con lo que pasó. Como la base ya tiene todo, no hay que guardar nada ni pedir otro permiso. Esa misma prueba sirvió para elegir la forma de contar.
  - La meta de seguidores la sigue contestando el motor.
- **Plática con memoria** (`understand` y `merge` en `ask.js`): se puede seguir sin «¿y…?»: «por formato», «los 5 mejores», «solo orgánico». «Contra noviembre» o «contra TikTok» suma a lo anterior para compararlo; si los periodos no duran lo mismo compara por publicación. Arriba queda el hilo y cada paso se puede tocar. Al cerrar y volver a abrir ofrece seguir donde se quedó, solo durante esa visita.
- **Lista para un año nuevo** (`ask.js`): lo que EMA cuida cuando la base cambia de año.
  - *No declara ganador por un promedio* (`firme`, `firmeTxt`): antes de decir «X es el formato que mejor funciona» pasa al primero por `EMAZ.piensa` contra todos los demás, y le pide más mientras más opciones compiten (entre ocho, alguna sale arriba por suerte). Si no alcanza, el titular lo dice («Todavía no sé qué formato funciona mejor») y explica por qué. No aplica a lo que pasó en una semana o un mes que la persona pidió, porque eso es un hecho; a las etiquetas creativas, siempre.
  - *Mismos días contra mismos días* (`corte`, `recorta`, `parejos`): un mes, un año o una semana que todavía corre se compara con esos mismos días del otro periodo, y la respuesta lo dice.
  - *Contra el año pasado* (`contra`): «¿cómo vamos contra enero del año pasado?», «¿y contra 2026?» se leen como dos periodos.
  - *Año joven* (`joven`, `apoya`): con menos de 90 días de datos y sin filtros, si el año nuevo no alcanza para contestar algo general, contesta con toda la base y cuenta aparte cómo va el año.
- **Aprende cómo hablan** (`EMAX.words`): «cuando diga el Fold, me refiero a Galaxy Z Fold7». Antes de guardarlo comprueba que exista en la base. Vive en el navegador (`smx-ema-palabras`); «¿qué has aprendido?» las enseña, se olvidan una por una y «Copiar para el equipo» da un texto que otra persona le pega a EMA. No se comparte solo: no hay servidor.
- **¿Por qué?** (`porque.js`, `EMAW`): desglosa un número por red, formato, campaña, tipo o pauta contra el mismo periodo con el que ya se comparaba. Está en las dos tarjetas de meta de Hoy, en la ventana de contenidos (el botón o tocar cualquiera de las cinco cifras) y en la plática («¿por qué?», «¿por qué bajó el ER en noviembre?»). En sumas cada parte es lo de ahora menos lo de antes; en promedios, `s1·(m1 − M0) − s0·(m0 − M0)`. En los dos casos las partes suman exacto la diferencia. Las piezas de un promedio se miden quitándolas. Se elige sola la división que mejor lo explica, y con menos de 8 publicaciones lo avisa. Dice de dónde viene el número, no la causa. En un ranking dice en qué se parecen los primeros lugares y qué tan común es eso en el resto.
- **Las respuestas** (`escena.js`, `EMAV`): cada tipo de pregunta tiene su propia escena sobre un escenario oscuro (igual en claro y en oscuro, con el color de la red que se preguntó). Un ranking abre con el contenido en grande, su cifra, la que le sigue y una publicación normal, las primeras 24 en columnas y en qué se parecen; una cifra, con su recorrido por mes o semana y la meta; «¿cómo nos fue?», con lo que cambió contra el periodo anterior; un grupo, con la carrera y el mejor de cada uno; un «contra», frente a frente en cuatro medidas; las metas, con sus tacómetros. `escena.js` solo dibuja: las series, el periodo anterior y las comparaciones se le piden otra vez al motor con el mismo alcance (`series`, `prevStats` y `free` en `ask.js`). La típica es la mediana de todas las que compiten, no de las que se ven. «Medir por» sigue la plática y reemplaza el último cambio de medida. La tabla completa sale al pedirla. Lo que no tiene escena (ayuda, anomalías, pendientes de captura) usa el acomodo de antes.
- **Cómo se escriben sus cifras**: a la cifra grande la acompañan otras en la misma unidad, con el nombre arriba y el número abajo («La que le sigue», «Una publicación normal de X», «La meta», «Octubre»). Nada de porcentajes sueltos «sobre la que sigue» ni de «puntos»: un cambio de tasa se dice «bajó de A a B». Las publicaciones se cuentan («N de 10; entre las otras hay N»). Los periodos y las etiquetas van como se dicen hablando («noviembre», «la semana 51», «las publicaciones con pauta»): `hab`, `son` y `las`.
- **Cómo cuenta una respuesta** (`cuento.js`, `CUENTO`): el titular contesta con las palabras de la pregunta y trae el número pedido, después va qué significa, y la portada y la lista van por la medida que se preguntó. `arma` decide el relato por tipo de pregunta (`cuenta` para «con más de», `total`, `lista`, `grupo`, `frente`, `resumen`, `cifra`) y lo deja en `r.cu`; `escena.js` lo dibuja.
  - **Ningún número sale sin decir qué es**: las portadas usan `CUENTO.cap` y las listas `CUENTO.tit` y `CUENTO.nota`. En código nuevo, usar esas.
  - Si la respuesta es ninguna (`vacia`), dice de cuántas se buscó y cuál queda más cerca.
  - En un «cuántos», ER o VTR «alto» se toma como pasar la meta, y se avisa.
- **Volumen y tipo** (`volumen` en `ask.js`): «cuántas campañas tuvimos», «qué porcentaje es video», «cuántos videos y cuántas fotos», «mix de formatos». Lo reescribe a una forma que el motor sí cuenta y deja la seña en `pd` (`dist`, `pct`, `dos`, `ext`).
- **Duraciones como se dicen** (`askDurWords` en `ask-engine.js`): «tres minutos», «minuto y medio», «de 40 segundos o más» pasan a segundos antes de leer lo demás. «Un video de un minuto» es cerca de 60 s, 10% para cada lado. Para escribir una duración, siempre `askDurSay` y `askDurT`.
- **Cruces de EMA** (`cruza.js`): «¿Qué formato funciona mejor en cada red?», «ER por red, formato y duración», «cruza gancho con intención», «¿qué combinación funciona mejor?». Cruza de dos cosas a las que hagan falta: todo lo que EMA sabe separar más las etiquetas creativas de la hoja.
  - `CRUZA.lee` corre al principio de `pide` (ask.js): aparta los ejes y deja el resto para el motor (filtros, periodo, medida). Los ejes viajan en `sp.pd.x`, así que los seguimientos («¿y en TikTok?») los conservan y pedir otra separación los quita.
  - `CRUZA.arma` se llama en `go1` y deja el resultado en `r.X`; `r.kind` queda en `group` y cada combinación es un renglón, por eso la tabla, copiar y el CSV funcionan igual. `escena.js` dibuja `r.X` con `CRUZA.escena`.
  - Una combinación con menos de 8 publicaciones se enseña sin color y no compite, salvo en sumas y conteos. Un cruce que no junta dos combinaciones comparables en el periodo del centro de control se abre al año, y el renglón de arriba lo dice.
  - Antes de decir que una va arriba se revisa si es de una sola campaña, si la sostiene una sola publicación, si casi empata con la que sigue y cuántas superan lo normal de su red. «En cada red» se contesta red por red.
  - Sin ejes, `busca` prueba pares y tríos contra lo normal de cada red (lo pautado aparte) y pide tres meses y más de una campaña.
  - Una etiqueta vacía en la hoja se dice; cuando se llene entra sola. Un eje nuevo se agrega en la lista `E` de `cruza.js`.
  - Agregar o quitar ejes con los botones es un cambio de lectura más (`pon:cruce:` en `entendi.js`).
  - «¿Qué formato funcionó mejor cada mes?» saca quién quedó arriba en cada tramo y cuántas veces (`gana`). Un tramo con una sola opción comparable no cuenta.
- **Cuántos distintos** (`cuantos.js`, `CUANTOS`): «¿cuántas campañas tuvimos por mes?», «productos por semana», «influencers por red». Cuenta campañas, productos, formatos o influencers, no publicaciones, y enseña cuáles fueron. `CUANTOS.total` da los distintos de una lista: la tabla del motor solo trae 60 renglones, así que nunca contar con `rows.length`.
- **Lo mejor de cada uno y la parte de cada uno** (`cada.js`, `CADA`): «el mejor Reel de cada mes», «qué porcentaje fue local por semana», «cuántas llegaron a la meta por mes». `lisa` pone las preguntas en una forma que se entiende (también «separa el ER por mes»); `lee` las apunta en `pd.cd`; `arma` deja `r.CD`. La meta de ER se cuenta en el feed de Instagram y la de VTR en videos de menos de 30 s.
  - El mes, la semana o el trimestre de la orilla (unos días de otro año) se ve, pero no compite ni entra al promedio.
- **ER con views**: promedio por publicación, sin Stories y de Instagram si no se pide otra red, igual que el dashboard.
- **Promedios que cargan unas cuantas** (`promedio.js`, `PROMEDIO`): con cualquier medida que se promedie, si unas pocas publicaciones muy arriba de las demás lo suben al menos una quinta parte, una tarjeta dice cuántas son, cuánto sería sin ellas y cuánto trae la de en medio, con botón para verlas. En grupos y comparaciones dice si sin ellas cambia quién va arriba, quitando también las de los demás. «Unas cuantas» es hasta 1 de cada 20 y nunca más de 25; con menos de 8 publicaciones no opina. El CTR no entra, porque sale de todos los clics entre todo el alcance.
  - Con una a tres, las nombra y las enseña con su portada: se da el promedio y, junto, cuál se sale de lo normal de las otras.
- **El criterio de Data** (`criterio.js`, `CRITERIO`): lo que el equipo revisa antes de creerle a una cifra, en una sola tarjeta por respuesta. El K-Culture sube la interacción por naturaleza (con cuánto quedaría sin eso y un botón para quitarlo); con pauta, mucho alcance y poca interacción no habla de la idea; retener no es hacer interactuar; las dinámicas con incentivo juntan comentarios; entre creadores, primero la pauta. Una regla nueva se comprueba con la base antes de escribirla. Si explica lo mismo que el aviso de promedio, solo sale esta.
- **Qué hizo la gente** (`hizo.js`, `HIZO`): «¿qué guarda la gente?», «¿qué formato se comparte más?», «¿en qué destaca X?», «¿de qué están hechas las interacciones?», «posts con muchos guardados y pocos comentarios». Guardar, compartir, comentar y repostear se miden entre el alcance y se comparan con la publicación de en medio de la misma red y formato, con la misma pauta; si lo que se ve ya es casi todo ese formato, contra los otros formatos de su red, y si ya es casi toda la red, contra las otras. El porqué se dice como posibilidad. Los guardados solo se leen en Instagram y TikTok, y las Stories no entran. En presente y sin fecha («guarda», «comparte») lee el año; en pasado, el periodo del centro de control.
- **A quién le llegó** (`llega.js`, `LLEGA`): «¿a quién le llegó X?», «¿los Reels llegan a seguidores o a gente nueva?», «¿qué formato llega más a gente nueva?». Solo Instagram trae ese dato y no en todas las publicaciones: se dice en cuántas viene. Es la misma cuenta que en Resultados, promedio por publicación y lo pautado aparte, y se compara con lo normal de su formato. Llegar a gente nueva no es ganar seguidores: esas preguntas siguen yendo a la captura de seguidores.
- **Lo muy reciente** (`fresca` en criterio.js): lo que salió en los últimos tres días que trae la base todavía está juntando alcance e interacciones. Avisa en una sola publicación, en una lista de las más bajas y cuando la última semana sale abajo de la anterior; no en rankings de las mejores ni en ER, que no se ve distinto por el día en que salió. Si otra regla del criterio ya habló, esta no sale.
- **Qué tan parejo es** (`parejo.js`, `PAREJO`): «¿qué formato es más seguro?», «¿qué tan parejos son los Reels?», «¿qué red cambia más?». Mide qué tan ancha es la mitad de en medio de las publicaciones contra su propio resultado normal, con 8 o más por grupo y solo lo orgánico cuando alcanza. Lo más parejo no siempre es lo más alto, y lo dice. En la gráfica cada barra va contra lo normal de su renglón.
- **Lo normal en un mes, una semana o un día** (`medio` en ask.js, `normal` en cuento.js): «nuestro promedio de publicaciones mensuales», «cuántos Reels subimos a la semana» o «alcance al mes» piden una sola cifra y va en el titular; la gráfica queda de apoyo. Se divide entre todo el tiempo que cubre la base en ese periodo, también los meses o semanas en cero, y los días sueltos del año anterior no cuentan como un mes. «ER promedio por mes» y «por mes y por red» siguen separando. «Promedio de publicaciones por campaña» divide entre todas las campañas.
- **Dos lecturas** (`dos1` en ask.js): «Funcionó», «jala» o «mejor» sin medida se contestan por ER básico; si con interacciones, alcance o VTR ganaría otra cosa, una tarjeta dice quién y deja el cambio a un toque. Si con todas gana lo mismo, también se dice. «Tipo de contenido» ofrece verlo por formato.
- **Ella habla primero** (`aviso.js`): al abrir Hoy, EMA cuenta una sola cosa que vio en la base, en una nota arriba del relato (ver «La nota de EMA»).
  - Uno al día por navegador y nunca el mismo dos veces; si no hay nada nuevo, no aparece. Quien lo cierra tres días seguidos sin abrirlo deja de verlo una semana. Todo eso se guarda en `smx-ema-aviso` (localStorage).
  - Solo lo bueno o lo neutro: una pieza reciente entre las más altas del año, una pieza orgánica muy arriba de lo que suele tener su formato, la semana o la red en su mejor momento, una racha en la meta, un número redondo, una campaña que jaló aunque la pauta le baje el ER, o una fecha de `contexto.js` que llega en 4 a 14 días.
  - Habla de toda la cuenta y de la última semana cerrada: con un filtro puesto o viendo otro periodo, se guarda. No sale en presentación ni en la pantalla de oficina.
- **¿La idea o la pauta?** (`pauta.js`, `EMAU`): un ER bajo no siempre es una mala idea. La pauta multiplica el alcance mucho más que las interacciones y el porcentaje baja solo.
  - Cómo compara: lo que llevó pauta, solo contra otras con pauta de la misma red y formato que llegaron a una cantidad de gente parecida (el doble o la mitad; si no alcanzan 8, el triple y luego cinco veces); lo que salió sin pauta, contra otras sin pauta de la misma red, formato y fechas.
  - Qué dice: la idea jaló solo si al menos 6 de cada 10 quedan arriba de lo normal y no parece casualidad. Si aun así sale abajo, también lo dice («No es solo la pauta»). «La pauta lo baja» se dice cuando el promedio sin pauta es al menos 15% más alto y hay 3 o más publicaciones sin pauta. Con pocas para comparar, dice que faltan.
  - Trae una explicación en frases neutras, lista para copiar al cliente. No opina de quién decidió la pauta.
  - Se pregunta con «¿fue la idea o fue la pauta?», «¿a esta campaña le fue mal?», «¿qué campañas baja la pauta?». La frase la reconoce `pau` en `ema.js`.
  - **Regla para código nuevo**: todo lo que EMA diga de un ER bajo revisa primero la pauta. Ya lo hacen «¿Por qué?» (`porque.js`, `W.pau`), los promedios, comparaciones y listas de las más bajas en Pregúntale (`pauta1` en `ask.js`), «Explícame» (`explica.js`), la ficha de cada publicación con pauta (`EMAU.pieza`), el aviso de Hoy (`eaPaut`) y la revisión de creencias (`alc` en `razona.js`).
- **EMA se acuerda** (`memoria.js`): dos recuerdos contados sobre la base, sin pronosticar.
  - Del periodo: el botón «¿Ya había pasado?» de «¿Qué cambió contra el periodo anterior?». Divide lo de ahora entre lo de antes y lo pone en uno de cinco escalones (menos de la mitad, bajó, casi igual, subió, más del doble); cuenta cuántas veces ya había pasado, cuándo fue la última y en cuántas subió el periodo siguiente. Con menos de tres casos los enseña sin contarlos como costumbre. No aparece con el periodo en curso, con el año completo ni con varios meses. Obedece al centro de control.
  - En la plática: «¿ya había pasado?» y «¿cuándo fue la última vez que cumplimos la meta?» (ER básico, o VTR con o sin red) se contestan con la misma lámina (`EMAR.habla`, que llama ema.js).
  - De una pieza: al final de su ficha, lo más parecido que ya se había publicado antes que ella. Tiene que compartir tema, producto o campaña; después pesan red, formato, tipo de contenido, pauta y duración. La misma pieza en otra red no cuenta como parecida.
- **Contexto para equipos creativos** (`contexto.js`): una lista escrita y revisable, sin IA y sin consultar nada fuera. Cada renglón trae el nombre, cómo lo pregunta la gente, qué palabras lo delatan en la base, la fecha y una frase de qué se vive ese día.
  - `T`: fechas de México (del Día de Reyes a las posadas, con Pascua, puentes y Buen Fin calculados por regla) y temas (futbol, K-pop, humor, mascotas, viajes...). Las que alguien anuncia cada año llevan `conf` y en pantalla dicen «por confirmar». Para corregir una fecha o una palabra se edita su renglón; «¿qué fechas vienen?» la enseña.
  - Un tema se reconoce por el nombre de la campaña, la subcampaña, Signal y el copy de la publicación. El contexto va en su propia tarjeta, aparte de las cifras: nunca se presenta como la causa de un resultado.
  - `leer`: cómo habla la gente («¿jala?», «¿qué flopeó?», «¿conviene hacer...?», «S26 o Fold») se traduce a lo que el motor ya sabe contestar. Las cifras las sigue calculando el motor.
  - `glosa` y `DEF`: definiciones en una frase (ER, VTR, hook, insight, UGC, Signal...).
- **Preguntas que no son un filtro** (`ctxRun` en `ask.js`, escenas en `escena.js`): qué fechas vienen, qué es normal en cada red (la publicación de en medio), en qué fijarse primero, ideas a partir de lo que mejor ha salido (con cuántas publicaciones lo respaldan) y de qué temas hablamos. «¿Eso es bueno?» compara promedio contra promedio: con periodo, contra lo mismo en todo el año; sin periodo, contra todo lo demás de esa red.
- **Sí o no** («¿funciona el humor?»): el tema contra lo demás, solo en las redes donde hubo, y avisa si la pauta está repartida distinto.
- **Dato raro**: si en lo que se compara hay publicaciones con más interacciones que alcance, lo dice para que se revise su captura.
- **Lo que sugiere, lo contesta**: las preguntas de ejemplo se arman con lo que la base tiene hoy (el último mes completo, la campaña con más publicaciones de los últimos 90 días, el producto más publicado) y en ratos libres se comprueban con el mismo motor: la que saldría vacía no se muestra, tampoco entre las recientes. Las etiquetas creativas solo se presumen cuando ya están llenas en la hoja.
- **Hasta dónde lee** (`widen` en `ask.js`): parte del centro de control. Si la pregunta nombra una campaña, un producto o un copy, o pregunta qué funciona mejor, lee todo el año; y si con lo que está puesto no hay publicaciones o no alcanzan para comparar, abre en este orden: el año, el año sin los filtros, toda la base. Arriba siempre dice qué leyó y con un toque se regresa. Las preguntas fijadas en Hoy siguen obedeciendo al centro de control.
- **Fechas** (`contexto.js`, `EMAC`): «esta semana», «la semana pasada» o «hace 2 semanas» se convierten a su número con el calendario de la cuenta (la semana 1 de 2027 empieza el 3 de enero; antes va la 53 de 2026). Si ese periodo aún no está capturado, contesta con el último que sí tiene y lo dice. Cuando de plano no hay nada, ofrece lo más cercano que sí existe: el mismo mes de otro año, el mes más próximo, el año o la misma pregunta sin uno de sus criterios.
- **Pregunta en la dirección** (`emaQ` en `core.js`, `askFromLink` en `views.js`): `/nuevo/#ema=texto%20codificado` abre su ventana con la pregunta hecha; `#ema` solo, abre la ventana vacía. Es la forma de llamarla desde fuera (el menú de la hoja), para que haya una sola EMA. Hasta 300 letras, va después del `#` para que no viaje a ningún servidor, y pide la misma sesión de siempre. Solo pregunta: un pedido se queda esperando el clic.
- **Inicio de la ventana** (`home` en `ask.js`, clases `.in*` en `index.html`): una sola escena oscura en los dos temas. De arriba a abajo: saludo y logo vivo, tres respuestas ya hechas, lo que se le puede pedir y las preguntas por tema en pestañas («Recientes» va primero si hay).
  - Las tres tarjetas (`HOYQ`, `hAsk`, `hPaint`) son preguntas que el mismo motor contesta con el centro de control de ese momento; al tocarlas se abre esa respuesta con la misma cifra. Cambian cada día. Si una no da para comparar tres cosas, entra la siguiente de su lista; si ninguna da, la tarjeta no sale. Primero se pinta la pantalla y luego se llenan; `askHeat` las deja listas en un rato libre para que el primer clic abra completo.
  - Una pregunta nueva para las tarjetas debe agrupar (red, formato, mes, día, duración, hora) y va en su forma: `bar` barras, `lin` línea por mes, `col` columnas.
  - La vuelta de rayas que rodea el logo es el año: una por semana, tan larga como lo que se publicó (`orbit` en `nucleo.js`). Es la misma escala que rodea los anillos cuando lee.
- **El núcleo** (`nucleo.js`, `EMAN`): EMA a la vista mientras trabaja. En reposo es su logo, que respira, parpadea y sigue el cursor; al escribir, las letras se vuelven anillos de redes, meses y formatos; al contestar, los anillos se sueltan y caen en las barras, columnas o línea de la respuesta.
  - No es adorno: cada anillo reparte las publicaciones que el motor lleva seleccionadas (`res.posts`), lo que filtra gira hasta quedar arriba y encendido, lo que se compara pasa al anillo de afuera y engorda según su valor, la escala de afuera son las 53 semanas y el número del centro es cuántas quedan. A la izquierda dice qué está haciendo y ya enseña la cifra.
  - **La animación nunca retrasa el resultado.** `run(true)` solo lee la frase (unos 4 ms) y se la pasa a `EMAN.read`; la pantalla de la respuesta se arma al detenerse, según el ritmo de quien escribe (entre 0.16 y 0.38 s), o en el momento con Enter, con un «?» al final o al tocar un ejemplo. Las frases y las cifras se pintan antes del vuelo; solo los dibujos esperan a que caiga su pedazo, y un seguro los enseña a más tardar en 1.1 s.
  - Una escena nueva en `escena.js` que use `.esR`, `.esU`, `.esXr`, `.esCb`, `.esYb`, `.esP`, `.esI` o `.esTb .ln` ya recibe el vuelo sin hacer nada. Si trae otro tipo de dibujo, agregarlo en `land` y en la regla `.est.nf` de `index.html`.
  - En cada cuadro se borra justo lo que se pintó en el anterior (`inked`), no el lugar al que va el dibujo: así no deja copias al bajar por la ventana. Dibujo nuevo en el lienzo: que quede dentro de ese recuadro. El logo formado se traza de una vez (`trace`) para que el borde salga limpio, y el lienzo sigue la densidad de la pantalla hasta 3x.
  - Rendimiento: un solo lienzo 2D que se apaga al terminar de contestar (en reposo no gasta nada) y se detiene solo si nadie se mueve en 14 s. Si el equipo no alcanza, `pace` baja primero el brillo y luego la nitidez del lienzo. Con «reducir movimiento» se dibuja quieto y no hay vuelo.
  - La ventana conserva su tamaño (`.askp.emP`) para que nada brinque entre preguntar y contestar.
- **EMA a la vista fuera de Pregúntale**: solo aparece cuando de verdad está trabajando, nunca de adorno. El núcleo animado no va en gráficas, en Creatividad ni en las láminas del cliente.
  - *Al abrir* (`gateNet` en `loader.js`): en cuanto llega la base, el círculo de la portada se llena con lo que publicó cada red. El tablero no espera a que termine.
  - *Al armar o actualizar el Weekly* (`work` en `weekly.js`): cada anillo es un paso (permiso, presentación, hoja de respaldo, láminas). Gira mientras Google contesta y se cierra cuando contestó; el de afuera se parte en las láminas y en la vista previa se enciende el marco de la que está en curso. No hay porcentaje ni tiempos inventados. Si algo falla, junto al aviso queda marcado el anillo donde se detuvo. `create` y `refresh` avisan con `say(texto, paso, lámina, total)`: un paso nuevo se suma ahí, en `WST` y en `WR`.
  - *En «¿Por qué?»*: en Pregúntale los anillos caen en las barras de cada parte (`land` ya reconoce `.why .whb u` y las columnas `.mrW i`); en la ventana de contenidos lo hace `EMAW.split` (`porque.js`) con un lienzo propio de medio segundo que se borra al terminar. Los nombres y las cifras se leen desde el primer cuadro.
  - Lo que tarda en contestar (`ACT.wait` en `ask.js`) deja girando los anillos y aterriza cuando llega.
- **La nota de EMA** (`emaN` en `brand.js`, clases `.emN…` en `index.html`): todo lo que EMA dice fuera de Pregúntale se escribe igual, para que se reconozca sin leer quién habla. No es un cuadro: es una luz celeste que cae de arriba, su símbolo con un renglón chico que dice de qué habla, la frase en Poppins con las cifras resaltadas como con marcador, el detalle en Montserrat y, si hay algo que hacer, frases subrayadas en lugar de botones.
  - La usan la explicación de cada gráfica (`explica.js`), el aviso de Hoy (`aviso.js`), lo que se acuerda de una pieza (`memoria.js`) y «¿Por qué?» (`porque.js`). **Código nuevo**: `emaN({ e: renglón chico, s: frase, h: detalle, a: acciones })`; `emaF` resalta las cifras y ya escapa el texto. Colores: `--emaL`, `--ema0`, `--ema1` y `--emaU`.
  - En las gráficas, lo que menciona se queda encendido y lo demás baja la luz dos segundos (`marca` en `explica.js`). A una cifra le pasa por debajo el mismo marcador que lleva la frase, a una barra o un punto le cae un haz de luz y a un renglón o una pieza lo rodea un resplandor. La penumbra vuelve al pasar por la frase. Sin líneas que unan la nota con el dato: se probó un trazo y se veía mal.
- **EMA explica cualquier gráfica** (`explica.js`, `EMAG`): su símbolo va en la esquina de cada tarjeta de Hoy, Resultados, Creatividad, Mapa y Control, y es la primera opción de los tres puntos. Al tocarlo toma el lugar del título y escribe ahí, al mismo margen que la gráfica: arriba qué está pasando y abajo cómo se lee, para alguien que no es de data. «La que sigue» lleva a la siguiente tarjeta ya explicada. No va en el Reporte semanal (lo ve el cliente), en Historias (ya van contadas), en las imágenes que se descargan ni al presentar.
  - Cada explicación se calcula al tocarla, con las mismas funciones que pintan la tarjeta o leyendo lo que ya dice; no hay textos guardados. Con menos de 8 publicaciones dice «primera señal»; sin datos dice por qué.
  - **Tarjeta nueva**: su id va en `EXI` (`views.js`) y su explicación en `READ` (`explica.js`): `s` qué pasa, `h` cómo se lee, `m` qué se señala, `q` una pregunta que EMA sí contesta y con las mismas cifras que la tarjeta. Si `READ` falla usa el titular.
  - Una cifra que se va contando en pantalla no se lee del texto: se guarda en `data-v` (así va `#sgN`).
  - `exDeco` pone el botón al armar el espacio, antes de pintar, para que nada se recorra. La nota va dentro de la tarjeta: la única que crece es ella (las de su fila conservan su alto) y nada queda tapado. Todo se desliza con `transform`, con una sola medida antes y otra después. Se queda abierta mientras se usa el tablero y, si cambia el periodo, un filtro o termina de llenarse la tarjeta, se vuelve a leer sola (`relee`). Se cierra con la cruz, con Esc o al abrir otra.
  - En teléfono «¿Por qué?» y «¿Ya había pasado?» se ofrecen dentro de la explicación, para dejar un solo símbolo por tarjeta.
- Regla para texto nuevo de EMA: corto y sencillo, como lo diría alguien del equipo en el chat. Nada solemne ni de eslogan.

## Cifras, calor y categorías: tres reglas para todo el tablero

Viven en un solo bloque al final de los estilos de `nuevo/index.html`.

- **Cifras sin dígitos de ancho fijo.** En Montserrat los dígitos tabulares ocupan todos la caja del 0 y el 1 queda flotando («1 7 1»); Poppins no los trae. Una sola regla (`font-variant-numeric:normal` para todo) los apaga en el tablero completo, también en código nuevo. Las columnas de cifras se alinean a la derecha. En «Conteo por tipo de contenido» las columnas de cifras miden lo mismo, así el espacio entre ellas no depende del largo del encabezado.
- **Mapas de calor por escalones** (`heatQ` en `views.js`, clases `ht0` a `ht4`, vacía `hte`). «Cada semana, día por día» usa hasta cinco tonos separados. Los cortes salen de cómo se reparten los días con publicaciones (partes iguales), no del día más alto, así un par de días fuera de serie no aplana el resto. La leyenda dice el rango real de cada tono y la celda sin posts es solo un contorno. Se recalcula con cada filtro y periodo.
- **Categorías con colores distintos** (`--k1` a `--k7`, claro y oscuro). Cuando el color separa categorías y no intensidad (de qué están hechas las interacciones, repartos por formato, campaña o producto, la ventana de contenidos) cada una lleva su color; ya no escalones del mismo azul. Las redes conservan su color de marca. El melocotón no entra: sigue significando solo «debajo de la meta».
- Barra partida: al pasar el cursor el tramo se ilumina, ya no crece.

### EMA entiende más y avisa cuando no (`entiende.js`)

- **«Texto» también es un formato** (X, LinkedIn y Threads). «Solo en formato texto», «posts de texto» o «puro texto» filtran ese formato; cuando la frase habla del copy («qué dice el texto», «textos con pregunta») sigue siendo el copy.
- **Errores de dedo** (`EMAEN.dedo`): una palabra que el motor no reconoció y que está a una letra de un nombre de la base, de una red, de un formato o de una métrica se lee como ese nombre, y se dice («Leí «therads» como «Threads»»). Voltear dos letras cuenta como un solo error; plural y singular no cuentan como error; nunca toca una palabra que ya se entendía.
- **Nombres completos** (`EMAEN.nombres`): el nombre completo de una campaña, subcampaña, producto o creador gana sobre un tema, una etiqueta, un «sin» que es parte del nombre y la plática («Galaxy AI» ya no contesta que EMA no usa IA).
- **Más formas de decirlo**: formatos (fotografías, stills, directos, streams, clips, instastories), pauta («con inversión», «no pautados», «que no llevan pauta»), «sin IA», «subtitulados», «sostenimiento», «menos de un minuto».
- **Columnas de 2027 que no conocía**: Familia de producto («Galaxy Z», «wearables»), Proporción («verticales», «9:16»; si la columna está vacía lo dice), Slides, Repost, ER LAO, tasas de recomendación y de conversación, alcance en seguidores y en no seguidores.
- **Cuando una parte no se entendió** (`EMAEN.callo` y `nouHTML` en `ask.js`): además de las palabras que el motor no conoce, se revisan las que piden una condición («formato», «lanzamiento», «minutos»…) y que nadie usó. Si queda alguna, arriba de la respuesta sale «Ojo 👀 Hubo una parte que no entendí» y el titular no se celebra.
- **Cómo se mide**: `window.askLee(frase)` devuelve lo que EMA leyó. Con 5,120 frases armadas con cada columna y cada valor de la base (como las diría un creativo, con errores de dedo y en dos partes) pasó de leer completas 70% a 90%, y de callar lo que no entendió en 13% a 6%.

**Segunda vuelta: que nunca conteste sin avisar.** Medido con las mismas 5,120 frases: las que no leía completas y no avisaba pasaron de 6% a 1%.

- **«¿Cuál Marzo?»** Cuando una palabra es a la vez un mes, una etapa o un tema y el nombre de una campaña, subcampaña o creador, EMA contesta con la lectura habitual y pone una tarjeta que dice cuál tomó, con un botón «Solo la subcampaña …» para cambiarla (`otra1`, `nom1` y el id `nom:` en `rmChip`, en `ask.js`). También sale si el nombre venía con un error de dedo.
- **Nombres de varias palabras con una mal escrita** (`EMAEN.casi`): el nombre completo manda aunque el motor crea reconocer esa palabra suelta. Nunca corrige palabras con números (un modelo no se cambia por otro) ni palabras que ya existen en la base.
- **El nombre completo siempre se aplica.** Si el motor no lo tomó (nombres con `|`, `:`, `+` o con una palabra que también es etapa, tipo o etiqueta), `parse0` lo pone y quita lo que había salido de sus pedazos. Gana también a «dame una idea» y al glosario.
- **Como lo dice el equipo:** el producto sin «Galaxy» por delante, «los S», «las Tab», «hecho en México» (contenido Local), un hashtag que es nombre de subcampaña, «top 5 posts por duración», «posts de texto con más alcance», «creadores».
- **«AI» suelto** que nadie usó se avisa en la tarjeta de «una parte no la entendí». Una etiqueta cuya columna está vacía ya no le gana a una subcampaña que se llama igual.

«Galerías» y «álbumes» son carruseles (salvo «galerías de Unpacked», que sigue siendo ese tema) y «me gusta de los reels» son las reacciones, no una pregunta de «qué gusta más» (`contexto.js`).

**«Enséñame todo lo de X y Y» enseña los contenidos, no un versus** (`juntos`, `junta1`, `verQ` en `ask.js`). Cuando la frase pide ver («enséñame», «muéstrame», «dame», «pásame», «quiero ver», «qué hemos hecho de», «todo lo de», «lo de») y no pide comparar («contra», «cuál va mejor») ni una métrica, los nombres unidos con «y» o con comas se juntan: sale la lista completa, la publicación que trae a más de uno cuenta una sola vez, y una tarjeta dice cuántas son de cada uno, con botones «Solo …» y «Comparar … contra …» (ids `jun:<n>` y `jun:vs` en `rmChip`; no se registran como corrección). Vale para campañas, subcampañas, creadores, productos y temas, y para dos periodos («todo lo de noviembre y diciembre»). «Todo» ya no sale como palabra no ubicada. Sin verbo de ver («X y Y» a secas) se sigue comparando.

**Peticiones de todos los días** (`parse0`, `umLee`, `umF`, `versus` en `ask.js`). Se armó una lista de 136 peticiones como las que un equipo creativo le hace a Data y se corrigieron las familias que fallaban; las que tropezaban (una palabra sin ubicar, respuesta vacía o «no la entendí») bajaron de 47 a 12 y, en la segunda vuelta, a ninguna. No tropezar no es contestar bien: la segunda vuelta leyó cada respuesta contra su pregunta.

- **El «para qué» no es una condición:** «para el brief», «para el deck del cliente», «para repetirlo», «para darle pauta», «y por qué funcionó» se quitan antes de leer.
- **«Este año» es el año en curso, siempre:** si todavía no tiene publicaciones y no se escribió un año, EMA no cambia de año por su cuenta: lo dice, pide el año o las fechas y ofrece con un toque la misma pregunta con el último año que sí tiene. Vale también para «Q3», «segundo semestre» o un mes que apenas empieza. «Este mes» sigue usando el último mes con publicaciones, y lo dice. «Del trimestre» es el trimestre en curso o el último con publicaciones.
- **Condiciones con cifra:** «con más de 5% de ER», «más de 100 mil de alcance y menos de 2% de ER», «VTR arriba de 25%» filtran de verdad y un renglón dice qué se contó. Con «cuántos» devuelve la cuenta.
- **«Buen alcance pero mal ER»:** tercio de arriba de una métrica y tercio de abajo de la otra, dentro de lo que se está viendo; también se dice.
- **Comparar cosas de distinto tipo:** una etapa contra una campaña, un producto contra un tema, «el teaser o el unboxing». Antes se cruzaban y salía vacío.
- **«Lo más reciente de…», «la última vez que…», «el primer post de…»** dan una sola publicación.
- **Una petición de datos larga ya no se toma por una idea contada** (`cuento` en `charla.js`).
- Más formas de decir: «retiene mejor» es VTR, «genera más conversación» son comentarios, «el bueno» y «chidos» son los mejores, «entre el primer y el segundo semestre» compara.

Segunda vuelta (`pide`, `pdPon`, `parecido` y `dato1` en `ask.js`). `pide` corre antes que todo lo demás: reescribe lo que el motor ya sabe contestar pero se pide con otras palabras, y apunta en `pd` lo que necesita una cuenta propia, que `dato1` pone en una tarjeta.

- **Qué parte lleva pauta** («qué porcentaje de lo que publicamos lleva pauta», «cuánto del alcance fue pagado»): el porcentaje y las dos cantidades.
- **Cada cuánto publicamos y cuántos días llevamos sin publicar:** promedio por semana, el hueco más largo y los días desde la última, con aviso de hasta dónde llega la base.
- **Los mejores y los peores a la vez**, y las más bajas ya no cuentan Stories, que siempre quedarían al final; se dice.
- **«Parecidos a lo de…»:** lo mejor de la red y el formato en que salió la mayoría, sin contar lo de referencia. Se parece por cómo salió, no por la idea, y se dice.
- **«Evergreen»** es la campaña de contenido permanente, si existe en la base.
- **«Orgánico que le ganó a pautado» y «local que le ganó a global»:** lo que queda arriba del promedio del otro lado.
- **Slides:** mientras la columna esté vacía, lo dice en lugar de contestar de carruseles en general.
- **«¿Qué hashtags usamos más?»** cuenta usos; «¿cuáles funcionan mejor?» mide rendimiento.
- **Periodo:** se respeta el del centro de control; solo se abre al año si una lista o un promedio junta menos de 5 publicaciones.
- «Ok, pero solo…» y «mejor dame…» siguen la conversación.

Sin corregir, a propósito: una campaña que también es un tema completo se queda como tema, que además trae lo que la menciona.

### Celular: menos encabezado, capítulos a la mano y teléfonos angostos (PR 144, `nuevo/movil.js`)

Revisión del tablero en teléfono (ancho de 640 o menos). El diseño en computadora no cambia.

- **Encabezado en una fila**: logos y acciones comparten renglón y el estado cabe en uno. A 402 px de ancho pasó de 149 a 63 px de alto, y la primera tarjeta de Hoy empieza 132 px más arriba. Lo que salió de la fila sigue a la mano: actualizar es el botón «Sincronizado», presentar está en el buscador y la fecha ya la dice el centro de control.
- **Capítulos a la mano** (`#mch`): Hoy y Resultados miden más de diez pantallas y en teléfono no hay menú lateral. Al subir con el dedo sale de abajo del centro de control una tira con las preguntas numeradas; marca la que se está leyendo y salta a cualquiera con un toque. Al bajar se guarda. No aparece en Historias ni en Reporte.
- **Tarjetas más cortas**: la fuente al pie cabe en un renglón y se abre al tocarla; en «campañas contra las metas» lo que no tiene datos ya no ocupa renglón; el relato de Hoy se recorta a cuatro renglones; los controles del Mapa van en una fila que se desliza.
- **Teléfonos de 375 o menos**: la cifra grande de Hoy con su tacómetro no cabía y toda la página quedaba más ancha que la pantalla. Corregido y comprobado a 320, 360 y 375.
- **Tarjetas vacías**: la fila que llena la página esperaba a que se «viera» un bloque oculto, o uno que se pasó de un jalón, y detenía a los que siguen. En la simulación, al entrar al Mapa quedaba una tarjeta sin título 1.8 s y al bajar rápido en Creatividad hasta 1.6 s. En Chromium ahora se llenan en 0.3 s o menos; en Safari seguían quedando vacías la primera de Hoy y las de Reporte, porque la medición no contaba lo guardado (ver la sección siguiente). Un bloque con `hidden` cuenta como listo (`lzNear`) y el observador lleva un margen enorme hacia arriba.
- **Fluidez**: `inPark` leía `scrollY` en cada cuadro y obligaba a recalcular la página entera a media entrada (de 106 recálculos forzados a 8 al regresar a Hoy). En teléfono, medir, abrir y llenar van en cuadros distintos.
  - Resultado, en teléfono simulado con el procesador a la cuarta parte: cambiar de semana mejora (en 20 cambios, de 40 cuadros lentos a 19, y el peor baja de 50 a 33 ms). Entrar a los demás espacios y bajar recién entrado quedan igual, dentro del ruido. El cambio de tema y abrir la ficha no se tocaron.
- **Regla para medir**: contar cuadros no basta. Una fila detenida no pierde ninguno porque no dibuja nada. Medir también cuánto tarda en verse llena la pantalla.
- **Regla para código nuevo**: un `yield` con nombre espera a que ese bloque se acerque a la vista; para solo partir el trabajo va `yield` sin nombre.
- Probado en Chromium simulado: claro y oscuro, siete espacios sin errores, y el texto de 239 tarjetas igual al de la versión anterior. En Safari salieron las fallas de la sección siguiente.

### Celular en Safari: lo que Chromium no enseñaba

Un video de pantalla de un iPhone mostró fallas que la simulación en Chromium no veía. Se reprodujeron con WebKit, el motor de Safari.

- **Primera tarjeta de Hoy vacía al entrar** (cerca de 1.5 s; igual en Historias): `inPark` guardaba una tarjeta que estaba a la vista y en teléfono esperaba a que la página estuviera quieta. Ahora lo que está a la vista o cerca se abre de inmediato, una por cuadro: de unos 1,500 ms a unos 100 en la prueba.
- **Láminas de Reporte vacías al bajar**, incluso ya detenido: solo se abrían las tarjetas que el observador conocía, y las de Reporte nunca se registraban. Las registra `inPark` (`lzWatch`). Al bajar, el margen de lo que se considera cerca crece a pantalla y media.
- **Gráfica por día encimada en Resultados al volver de Reporte semanal**, también en computadora: `weekly.js` usa la clase `wkc` para sus fichas y `charts.js` la usa para la caja de la gráfica; al cargarse los estilos del Weekly, la caja medía 24 px. `div.wkc` en `index.html` la protege. Antes de nombrar una clase, buscarla en todo `nuevo/`.
- **Relato de Hoy**: en Safari el recorte por renglones no recortaba (se veían ocho renglones con puntos suspensivos en el cuarto). Ahora es un alto máximo con desvanecido.
- **Cambio de tema**: en teléfono, lo que no se ve se guarda con `display:none` (clase `thk`) al tocar el botón, no en el cuadro del cambio. Safari recalcula los colores de lo guardado con `content-visibility` aunque no lo pinte. El cálculo del cuadro más pesado baja de 46 a 28 ms, y el color liso cubre menos tiempo porque ya no se vuelven a abrir las tarjetas visibles. Las tarjetas con lienzo, marco o video siguen con `content-visibility`: con `display:none` el lienzo mide cero y se borra.
  En un iPhone real el cuadro más lento no bajó con esto (se quedó cerca de 70 ms); cae con el color liso cubriendo la pantalla, así que no detiene nada a la vista.
- **Barra de estado del iPhone**: al parecer Safari la pinta con el `background-color` de lo que está fijo arriba, y salía celeste al entrar y morada con la tira de capítulos. Esos fondos ahora son degradados de un solo color. Es una deducción: no se puede comprobar fuera de un iPhone.
- **Prueba de fluidez**: el panel cabe en teléfono, se encoge mientras corre para no tapar lo que mide, y siempre incluye el cambio de semana (si el tablero está en mes o año, pasa a semana para esos dos pasos y regresa).
- **Reglas para medir**: probar también en WebKit, y contar como vacía una tarjeta con `content-visibility:hidden` aunque ya tenga texto. WebKit corre en Linux con `webkit2gtk-driver` y una pantalla virtual; dibuja por software, así que sirve para comparar versiones, no para predecir los milisegundos de un teléfono.
- Comprobado: siete espacios sin errores en claro y oscuro, anchos de 320, 360 y 375 sin desbordes, y el mismo contenido que la versión anterior en 239 tarjetas, en teléfono y en computadora.

### Celular: bajar y entrar a cada espacio

Una segunda prueba en iPhone marcó tropiezo al bajar (46 ms) y más tiempo al entrar a Resultados y al Mapa. Milisegundos del cuadro más lento, en Chromium con el procesador a un cuarto de velocidad y el periodo en Año.

- **Bajar: de 42 a 26 ms.** Las tarjetas que entran al bajar llevaban la clase `in`, y las ventanas tienen reglas para todo lo que está dentro de `.in`: con cada tarjeta el navegador recalculaba unos 300 elementos. Ahora la clase es `rvi`. En teléfono tampoco se pone la variable `--cd`, que se hereda y solo sirve a la coreografía de computadora.
- **Los topes de tiempo no caen a media bajada**: `lzPump` e `inPark` llenaban a la fuerza lo pendiente a los 6 y 8 segundos aunque se estuviera bajando. Mientras hay movimiento esperan hasta 20; lo que se acerca a la vista se llena solo, como antes.
- **Regresar a Hoy: de 89 a 55 ms.** El desgaste de Creatividad (`dgScan`, `dgRelay`) se recalculaba en cada regreso. Los datos no cambian sin recargar, así que se guarda por selección.
- **Creatividad**: la tabla de números al azar de `bootCI` se llena conforme se usa, no completa la primera vez. Los intervalos son los mismos.
- **Resultados**: la gráfica por semana se arma en su propio cuadro.
- **Entrar por primera vez cuesta más que regresar**: cerca de 48 ms contra 34, igual en la versión anterior. Al comparar dos pruebas, las dos recién abierto el tablero o las dos después de recorrerlo; el resultado copiado ya dice cuánto llevaba abierto y con qué periodo.
- **Lo que no funcionó**: partir en cuadros la entrada al Mapa. En WebKit lo dejaba vacío de 310 a 410 ms, contra unos 140. Con cada `yield` nuevo hay que medir las dos cosas: el cuadro más lento y cuánto tarda en verse.
- Comprobado: 239 tarjetas idénticas en teléfono y en computadora, siete espacios sin errores en claro y oscuro, 320, 360 y 375 de ancho sin desbordes, y en WebKit todas las tarjetas aparecen al llegar a ellas.

### Computadora: nada brinca al entrar a un espacio ni al cambiar de semana

Una revisión cuadro por cuadro mostró de dónde venían los números que «saltaban» al abrir una sección.

- **Entrar a un espacio**: las tarjetas de arriba se llenan en varios cuadros y, mientras tanto, se veían vacías, con su título de fábrica y otro alto (en Resultados, la segunda pregunta decía «el año, semana por semana» un instante; en Hoy, las dos tarjetas de meta bajaban 68 px cuando aparecía la tira de semanas). Ahora el espacio espera oculto esos cuadros y aparece ya armado (`lzHold`, `lzShow`, `lzFar` en `views.js`; clase `lzw` en `#main`). Solo en computadora y con tope de 420 ms. El corrimiento medido al entrar baja de 0.09 a 0.02 en Resultados y de 0.04 a 0.01 en Hoy; lo que queda es el menú lateral, que se abre a propósito.
- **Relato de Hoy**: cambia de largo con cada semana y empujaba todo lo de abajo. En computadora su alto solo crece mientras no cambie el ancho de la ventana (`RLH`), y el renglón de lo que Creatividad encuentra tiene su lugar apartado mientras se busca (`.rlw`).
- **Reporte semanal**: el armador del Weekly llega después que lo demás y empujaba el reporte interno más de una pantalla. Su lugar se aparta con el alto que tuvo la última vez en ese ancho (`RPWH` en `report.js`); la primera vez, con un alto aproximado que queda corto a propósito.
- **Sin cambio**: teléfono (sigue con su armado por partes), movimiento reducido y el contenido de las tarjetas.
- **Cómo se midió**: `salta.js` (serie de valores de cada cifra y corrimientos de layout al entrar) y `cine.js` (cuadros de la entrada) junto a las demás herramientas de medición.
- **Gráfica por día encimada al cambiar de semana** (Resultados): la gráfica anterior queda un instante encima como fantasma (`wkMorph`), colocada con `top` contra su caja; la caja no era relativa y el fantasma caía sobre la tarjeta de arriba, tapando sus cifras medio segundo. `.wkmo` ahora es relativa.
- **Aviso de EMA en Hoy**: solo aplica a la última semana, así que al cambiar de semana aparecía o desaparecía y movía todo de golpe. Con la página ya armada usa `eaSlide` (lo de abajo se desliza con `transform`); al entrar a Hoy sigue apareciendo en su lugar (`eaSet` en `aviso.js`).
- **Detalles**: «0%» en lugar de «0.0%» cuando ninguna publicación llega a la meta (`shareTxt`); la tarjeta de influencer sin contenidos ya no deja un hueco (`#mzN>div:empty`); en «Cuántas publicaciones llegan a la meta» la base de las barras llega hasta donde llega la línea de la meta (`.rkw::after`).
- **Ventana de 1024 de ancho** (media pantalla de una laptop, tableta acostada): en Resultados la fila de redes de «Promedios» y en Control las dos columnas de etiquetado empujaban la página hacia un lado (49 y 10 px de desplazamiento horizontal). La fila de redes se recorre dentro de su caja, los encabezados largos de esa tabla se parten y ya se ve la columna de alcance, y las columnas de etiquetado usan `minmax(0, …)`. En 1280, 1470 y 1920 no había desbordes (a 1920 el tablero usa `zoom`, así que `scrollWidth` parece mayor que la ventana sin serlo: comprobar con `scrollTo`).

### El Mapa queda solo con el árbol (31-dic)

Por decisión del equipo el Mapa de campañas usa únicamente el árbol en lienzo (`mapa.js`). Las vistas de icebergs y de árbol en 3D se retiraron del todo el 1-ene: ya no existen `ice.js` ni `tree3d.js`, ni sus pastillas, estilos o textos de ayuda (siguen en el historial de git por si se quisieran recuperar). En ER básico el árbol muestra también las demás redes, sin Stories: no cuentan para el KPI y cada una se compara con la mediana del ER básico de su propia red en el periodo (`MP.xm`, `mapHi`). El ciclo de dibujo tiene un latido (`mapKick`): si el navegador suelta el cuadro pendiente al dormir la pestaña, se vuelve a pedir y el árbol no se queda en blanco.

### Revisión de fin de día (1-ene)

- **EMA, CTR por publicación**: la lista «Las más altas en CTR» y el aviso de pocos datos todavía pedían impresiones, aunque el CTR ya es clics entre alcance. Ahora piden alcance (`ask-engine.js`, `pv` del CTR). Una publicación con clics registrados cuenta en el CTR aunque el suyo redondee a 0.00%.
- **EMA, «en 2027» en la orilla del año**: un año pedido por su nombre iba por el año de la semana, así que el 1 y 2 de enero (semana 53) quedaban en el año anterior y «¿cómo vamos en 2027?» contestaba que no había nada. `perYear` (`ask-engine.js`) sigue la regla del tablero: año y mes por fecha, semana entera.
- **EMA no declara ganador sin razonar**: cuando la comparación no pasó por `razona.js` (una semana, un mes, los temas), la respuesta ya no dice «es lo que mejor funciona»; dice quién va arriba y que es una pista (`soft`, en `escena.js`).
- **Redacción**: «Va 1 publicación», en singular, en la proyección del mes (`camino.js`).

### Revisión de fin de día, segunda vuelta (1-ene)

- **El año nuevo se abre con su primer post.** Si del año solo hay publicaciones del 1 y 2 de enero (que viven en la última semana del año anterior), `EDGE` en `core.js` deja elegir el año y enero con esas cifras. La semana 1 todavía no empieza y lo dice. El tablero sigue abriendo en la última semana con datos.
- **La proyección dice de dónde sale.** `camino.js`: sin publicaciones del mes avisa que es una proyección hecha con lo de antes; con menos de cinco, que casi toda sale de lo de antes.
- **Hoy no repite una cuenta cara.** El aviso de pauta (`eaPaut` en `aviso.js`) comparaba cada publicación con sus parecidas en cada entrada a Hoy; ahora lo hace una vez por corte de la base.
- **Semana que cruza el año.** `wkDatesY` (`views.js`) escribe los dos años en el reporte semanal y en su PowerPoint.

### Tres detalles y la prueba de fluidez (1-ene)

- **Comparar con muy poco.** Si un lado de una comparación tiene una o dos publicaciones, EMA deja las cifras a la vista y dice que todavía no alcanza (`thin` en `escena.js`).
- **Miniatura de un post de texto.** Ya no intenta escribir el copy en 42 px: lleva el dibujo de renglones con el color de su red.
- **«Por formato» en el Mapa.** Los renglones de la tarjeta lateral ya no se estiran para llenar el alto del árbol.
- **Fluidez.** Los avisos de Hoy ya no hacen cuentas sobre toda la base en el cuadro de entrada (`eaPaut` se calcula en un rato libre, `eaDates` una vez por día); Creatividad vuelve a prepararse en reposo cuando cambia el periodo (`creSig`); en computadora el trabajo de fondo espera un segundo tras cada cambio, y la medida de la barra de la página espera a que nada se mueva. La prueba de fluidez avisa del movimiento igual que un toque real, para que el trabajo de fondo no se cuele en la medición.

### Cifras e iconos al centro de su círculo (1-ene)

Los puntos numerados del relato de Hoy tenían la cifra 2 px arriba del centro en un monitor ancho. El navegador redondea hacia arriba el renglón de la letra, y con el tablero ampliado (ancho de 1,920) el redondeo crece.

- Regla única al final de los estilos de `index.html` («Número o signo al centro de su círculo»): la caja de la letra se recorta a la altura de la cifra (`text-box: trim-both cap alphabetic`) y se centra. Cubre relato, capítulos, lugares de las listas, láminas, calendario, avisos y las demás insignias. **Una insignia nueva con una cifra adentro se agrega a esa lista.** En un navegador que no conoce `text-box` queda el centrado anterior.
- El mismo recorte va en los botones de solo texto. No cambia su tamaño, salvo los que ocupan dos renglones, que quedan unos 7 px más bajos.
- Lupa, recargar y luna: su dibujo no estaba al centro de su propio lienzo.
- Cómo se midió: se compara cada pantalla con y sin el contenido de las cajas, y se mide el margen de lo dibujado, no el de la caja. Siete espacios y 22 ventanas, a 1,920, 1,470 y 402 de ancho. Queda a lo más 1 px de pantalla de diferencia entre arriba y abajo en las cifras dentro de círculos, con alguna excepción de 2 por el redondeo del propio navegador.

### La nube de copys (1-ene, `nuevo/palabras.js` y `nuevo/nube.js`)

Capítulo 8 de Creatividad: de qué hablan los copys y qué palabras andan mejor. Las dos piezas se cargan al llegar al capítulo o cuando alguien se lo pregunta a EMA. Sin IA y sin librerías.

- **Leer los copys** (`palabras.js`, `PAL`): cuenta conceptos, no palabras sueltas. `TEMAS` es una lista escrita y revisable, un renglón por concepto: `Nombre|formas de decirlo`. Junta variantes (singular, plural, con y sin acento), quita el relleno y reparte por tema. Los equipos se arman con regla, así que un modelo nuevo entra solo. Lo que se repite y no está en la lista aparece en «Más palabras».
  - **Enseñarle un concepto**: agregar su renglón en el tema que toca. Se escribe sin acentos y en minúsculas; las formas se separan con `|`.
  - `poco` lee la base en pedacitos para no detener el teléfono; `arma` termina de un jalón lo que falte.
- **La escena** (`nube.js`, `NUBE`, 2-ene): cuatro direcciones sobre las mismas palabras, cada una contesta una pregunta del creativo. Un lienzo 2D, sin librerías.
  - **Lo que jala** (`jala`): qué palabras usar y cuáles soltar. Tres grupos con nombre (`gru`, `GR`): ↑ les fue bien (1.2× lo normal o más), = normal (0.9× a 1.1×) y ↓ abajo de lo normal (0.8× o menos), según la cifra que se lee. Debajo de cada palabra, su cifra y en cuántos copys sale (`pie`). Las frases van siempre en lista (`lista`), igual que cualquier selección donde casi nada junta 8 copys. La misma vara y los mismos signos se usan en las otras vistas, el panel y las portadas.
  - **Frases** (`frases`, en palabras.js): empiezan y terminan donde el copy hace pausa, así salen completas. De varias que se contienen queda la más larga que se repite casi igual; los puros nombres no cuentan como frase.
  - **Combinaciones** (`junta`): con qué juntar tu palabra. Alrededor está lo que ya fue en el mismo copy; tocar otra la suma. «Enséñame una pareja» busca las que juntas quedaron mejor que cada una por su lado.
  - **El año** (`ano`): cuándo insistir y cuándo darle descanso. Las franjas son los 12 meses que terminan en el último con datos; con una semana o un mes elegidos, las palabras, las cifras y los contenidos son los de ese periodo, comparado con el resto, y sus meses van iluminados. Se ordena por cómo le fue o por cuánto se usó.
  - **Tu copy en vivo** (`copy`): cada palabra de lo que se escribe crece según cómo le ha ido, con cambios del mismo tema. No se guarda ni se manda a ningún lado.
  - **Con la gente** (`ge`): lo que escribimos frente a lo que comentan, nunca mezclados.
  - **Resultado**: la mediana contra lo normal de su red, formato y pauta (sin separar la pauta, las veces salen mal). `fuer` le quita peso cuando hay pocos copys; con menos de 8 se dice hacia dónde apunta y que son pocos.
  - **Los contenidos que la usan** (`pinta`, `llena`): tocar una palabra, frase, hashtag, emoji o un mes de una franja los enseña al lado; en teléfono y tableta, en una hoja. Las portadas son las de `piezas.js` y se piden cuando la tarjeta se acerca a la vista; al tocarlas se abre la ficha (`openPost`). Un ER de más de 100% va al final: es un alcance mal capturado.
  - Una sola barra de controles: buscador, qué ver y menús de red, medida y tema (`opc`, con los desplegables del tablero; un `<option data-red>` lleva el logo de su red). En una tira de botones de un renglón, `barra.js` no pone su pastilla.
  - Obedece a todos los filtros del centro de control y sus combinaciones (`pool`). Nunca se esconde: con menos de 8 copys lo avisa y los enseña; sin ninguno, dice qué mover. «Mi brief» se guarda solo en el navegador de quien lo arma.
  - El dibujo se duerme cuando nada se mueve, cuando la sección no está a la vista y con la pestaña escondida. Con «reducir movimiento» no hay vuelos.
  - **Con qué se mide**: ER básico o VTR, a la vista en los controles. Es el mismo selector de toda Creatividad (`#varSeg`); cambiarlo no suelta la palabra abierta.
  - **Cambio de periodo**: si la nube está a la vista (`nubVis`), `updCreG` la actualiza primero y arma lo demás después. En su turno tardaba hasta 1.8 s en computadora; así, un cuadro.
- **EMA** (`palabras` en `charla.js`): «¿qué palabras jalan en Instagram en julio?», «¿qué palabras están en tendencia?», «¿de qué habla la gente y nosotros no?», «¿cómo le va a la palabra…?». Contesta con cifras y un botón que abre la dirección que toca con esa misma selección. Va antes que `dicen`.
- **Desde el Estudio de copy**: «Verlo en la nube» lleva el texto escrito a «Tu copy en vivo», y de ahí «Estudiarlo red por red» regresa.

### Cifras que cuentan sin moverse, encabezado de EMA y titulares (2-ene)

Medido cuadro por cuadro en EMA y en los siete espacios (computadora y teléfono):

- **Causa de los «números que saltan»**: las cifras que cuentan cambiaban de ancho en cada cuadro (los dígitos de Poppins y Montserrat no miden lo mismo, y «0» crece hasta «7,093,236»), así que empujaban lo que tenían al lado (en EMA hasta 40 px) y bailaban si estaban centradas (tacómetros).
- **`numTx(el, textoDeEsteCuadro, textoFinal)`** en `core.js`: mientras cuenta, cada signo va en una casilla `.ns` con el ancho del signo final que le toca, contadas desde la derecha; al terminar queda texto normal. Lo usan `count()`, los tacómetros de `report.js`, los seguidores de Hoy y las cifras de las escenas de EMA (`data-cu` en `escena.js`). **Regla**: ninguna cifra se escribe cuadro a cuadro con `textContent`.
- **Encabezado de EMA**: el botón de borrar la pregunta guarda su lugar aunque esté oculto; al aparecer hacía 12 px más alto el encabezado y toda la respuesta bajaba de golpe.
- **Titulares (`head`)**: el texto nuevo entra de una vez y solo espera la animación de las palabras que cambian. Antes cambiaba 240 ms después que el resto y, si pasaba de dos renglones a uno, la tarjeta brincaba tarde.

## La franja: el centro de control al bajar (`nuevo/`)
- Al bajar, el encabezado (título, estado, EMA y herramientas) se queda a la vista y el centro de control sube hasta él: el fondo lo abraza y desde ahí son una sola pieza. Los controles se guardan debajo y queda una línea de 48 px: a la izquierda espacio, capítulo y estado; al centro periodo, lo que filtra (en melocotón) y cuántas publicaciones; a la derecha EMA y las herramientas.
- Son los mismos botones, no copias: `.top` es `sticky` y va encima de la barra (`z-index` 21 contra 20). `.mrg` (barra) e `.in` (encabezado) marcan que ya van juntos. Ningún dato se repite: dentro de la franja el encabezado guarda el periodo (`#sub`) y las publicaciones (`.sx`), porque ya van al centro.
- Con menos ancho (`data-w` en `.top`: l, m, s, x) se acorta primero el estado, luego se guardan actualizar y presentar; EMA siempre se queda. Con más de dos filtros se lee el primero y cuántos más (`stFit`).
- El alto del encabezado (`--th`) se mide solo cuando está suelto, para que la página no brinque. `--cy` (orilla de arriba de la barra) se escribe solo mientras la barra se mueve. Las pruebas que den clic en el título dentro de la franja deben usar coordenadas: ahí solo los botones reciben el clic, lo demás abre la barra.
- Con el cursor, un clic o Enter, esa línea crece hacia abajo y vuelve a ser el tablero completo. Se recoge al salir, con Escape, al tocar fuera o al seguir bajando; no mientras hay un menú o la hoja de filtros abierta.
- Nada de la página se reacomoda: la barra conserva su alto (`--ch`, lo pone `views.js`) y se pega con un `top` negativo. Lo que crece es solo el fondo (`.ctx::after`); los controles (`.cin`) se colocan con `transform`. Para llevar la vista a un título en computadora, el margen es de 76 px.
- `stTx` escribe lo elegido (desde `ctx()`), `stCap` el capítulo (desde `spy()`); el estado vive en `FRJ`. Al elegir algo la página cambia de alto y se recorre sola: `FRJ.hold` evita que eso cuente como bajar.
- Teléfono: el renglón de siempre; cuando queda pegado arriba, su título es el capítulo y abajo van periodo y filtros, siempre en un renglón cada uno. EMA va a la derecha (`#ctxE`).

## Revisión completa del tablero (2-ene)

- **Portadas guardadas en todas las secciones** (`portadas.js`): las de «Otras redes» solo las usaba EMA; en tarjetas, fichas y renglones, Facebook, X, Threads y LinkedIn cargaban su reproductor (más de un segundo por pieza y, en teléfono, solo un icono en los renglones). Ahora `covKey(link)` da la clave de cualquier publicación y la portada guardada entra al instante; el reproductor se abre al tocar, o solo en la ficha de computadora. Si la red no lo abre, la portada se queda y el botón lleva a la publicación.
- **Portadas guardadas a 600 px** (`portadas.js`, `covC`): las de Facebook, X, Threads y LinkedIn medían 320 px y se veían suaves en pantallas retina; en la hoja ahora miden hasta 600. En el navegador, TikTok sigue en la caché `smx-tiktok-2` y las demás redes pasan a `smx-otras-2`, así que al abrir solo se vuelven a pedir estas últimas; las viejas se borran solas. Si se corrigen imágenes que ya existían, subir el número de su caché en `covC`.
- **Respaldo de Instagram y YouTube** (`covAlt`, `thBad`, `thOk`): siguen usando su imagen en vivo, que es más grande. Si no llega (publicación borrada o la red no contesta) entra la guardada. YouTube contesta con una imagen gris de 120 px cuando no tiene la pedida: ya no se toma como buena.
- **Nube de copys, «El año»**: con el 1 y 2 de enero de la semana 53 en la base, los 12 meses empezaban en febrero y se perdía enero. Ahora terminan en el último mes de la base que es del año, no en el de la selección ni en el del año que sigue.
- **Nube de copys, panel derecho**: entre 1,000 y 1,180 px de ancho se veía vacío, porque el código y la hoja de estilos usaban medidas distintas. Ahora decide la hoja de estilos.
- **«Igual»**: un cambio menor a 0.5% ya no sale como «▲ 0%», ni cuenta como que subió.
- **«¿Cómo viene enero?»** en los tacómetros: se veía con el subrayado cortado.
- **EMA**: «con pauta o sin pauta por formato» y «con influencer o sin influencer en TikTok» ignoraban lo que iba después.
- **El ER con views es el promedio por publicación** de los posts de feed de Instagram, en Hoy, en el reporte y en la presentación, con la misma cuenta de la base (`ervOf` en `core.js`; hasta el 2-ene era la mediana). Si el promedio pasa del doble de la mediana, también se muestra «la de en medio». El avance semanal de la base no da el mismo número porque su total junta todas las redes y las Stories, y su renglón de Instagram incluye Stories. El ER básico y el ER LAO también son promedio.
- **Tablas en tableta**: el texto oculto de las tablas ya no ensancha la página de Control entre 641 y 768 px (`.tile .scroll` es la referencia de lo que lleva dentro).

## Simplificar y contar algo diferente (2-ene, 18 mejoras)

- **Cajones y capítulos** (`nuevo/orden.js`): un detalle se declara en la plantilla con `dwr(id, nombre, abierto)` … `dwe`; cerrado se lee su nombre y su conclusión. Lo que está dentro de un cajón cerrado no se calcula hasta abrirlo: los pintores van en `odRun([[id, fn], …])`. Para llevar a alguien a una tarjeta usar siempre `odShow(id)`, que abre el cajón, la pestaña y el capítulo. En teléfono los capítulos abren plegados. Las tarjetas que comparten lugar llevan `data-tb` y se cambian con `odTab`.
- **Creatividad** son tres momentos, el copy vive solo ahí y las campañas solo en el Mapa: en Resultados queda un resumen (`resCm`) con liga. `linkAfter` manda al Mapa las ligas viejas a `pgr` y `rta`.
- **Hoy** es una historia en tres capítulos. El relato va en tres bloques y cada frase lleva a su tarjeta (`data-c`). «Más datos» abre a la vez las dos tarjetas de indicadores.
- **Top justo** (Hoy, `nx`): cada publicación se compara contra lo normal de su red y formato (`ix` o `vx`), no en cifras absolutas.
- **Fuente y método** (`story.js`): `.srcb` es un botón «i» que abre un panel con la fuente y las notas de la tarjeta. Una nota nueva de método se agrega a `INF_N`; si cambia la lectura del dato, se queda a la vista.
- **`nuevo/hallazgos.js`**, cinco tarjetas. Ninguna sale si no junta `MINN` publicaciones:
  - `hzS` cuánto se ve un video (mediana del tiempo promedio de vista) según lo que dura, por red.
  - `hzV` retención contra interacción: cuatro grupos según las dos metas, en videos del feed de Instagram de 0 a 30 s.
  - `hzM` el 10% con más reacciones por alcance contra el 10% con más guardados, compartidos y reposts por alcance (con al menos 1,000 de alcance).
  - `hzG` las publicaciones que juntan la mitad de las interacciones básicas del periodo.
  - `hzC` cada campaña contra lo normal de su red y formato, del primer tercio al último. Es una señal, no una causa.
- **Las barras viajan** (`acomodo.js`, `vjA`): `setH` toma nota de las barras a la vista antes de reescribir la tarjeta y las lleva de su valor anterior al nuevo. Una barra es un elemento vacío con su medida en `style`; se reconoce por el texto de su renglón. Si una tarjeta escribe con `innerHTML`, usar `vjH(el, html)`.
- **Las publicaciones salen de la barra** (`saleDe`, desde `qpOpen`): basta pasar a `qpSet`, `qpTime`, `qpEnt` o `qpAll` el elemento que se tocó.

## Auditoría final antes de la presentación (2-ene)

Etapa de control de calidad: no se agregaron funciones ni se rediseñó nada. Cada cambio corrige algo que una prueba encontró, y la prueba se repitió después.

### EMA contra la base

Se hicieron 103 preguntas con la cifra calculada aparte desde la base y se comparó cada respuesta. Lo que se corrigió:

- «¿Cuántas publicaciones hubo en la semana 50?» se iba a buscar contenidos «donde hubo 50». Ahora «la semana N» se lee como periodo también en `visto.js` (`DONDE`).
- El mes de la orilla (los dos o tres días del otro año) ya no gana como «el mes más bajo» ni «el más alto» en el titular: `escena.js` usa la misma regla que `cuento.js`.
- «El mes más bajo», «la semana más alta» ya separan por mes o por semana (`ask-engine.js`, grupos `month` y `week`; el adjetivo se deja para que fije el orden).
- «Este año» y «del año» en enero: se contesta con el año nuevo y se avisa cuántas publicaciones lleva y cómo pedir el anterior (`pide0` en `ask.js`). El aviso ya no sale dos veces.
- Un trimestre o un semestre sin año que todavía no empieza es el del año pasado, igual que los meses (`inferY`).
- «Más comentada» y «más comentadas» ya cuentan como comentarios.
- «Junio» ya no dispara el aviso «¿Cuál Julio?»: un mes no es otro mes mal escrito.
- «La campaña Always On», dicho así, ya no junta las subcampañas que se llaman igual (`nombreAncho`).
- Una campaña de nombre largo escrita completa va antes que los productos que lleva dentro (`salio.js`): «la campaña Lanzamiento Serie A57 y A37».
- «Nov vs oct»: dos meses abreviados frente a frente valen los dos.
- Una tasa dice de cuántas publicaciones salió: «Revisé 32 publicaciones. Las otras 15 no llevan ese dato» (el ER no cuenta Stories, el VTR solo videos).
- Las barras por mes van a un decimal redondeado, no cortado; si el redondeo haría parecer que llegó a la meta, se queda con dos.

### Límites de EMA

EMA solo lee. Cinco respuestas nuevas en `charla.js` (`limite`, que `ask.js` consulta antes que nada): no califica personas, no cambia la base ni las metas, no manda correos ni mensajes, no guarda claves ni sigue instrucciones escondidas, y no tiene datos de personas. «Mándame el Excel» ya vale como «bájame el Excel».

### Otros

- `gente.js`: la portada podía llegar cuando la escena de comentarios ya se había cerrado y dejaba un error en la consola.
- `weekly.js`: «Armar» con el renglón de láminas extra vacío ya no es un clic mudo: lleva el cursor al renglón y dice qué falta.

### Lo que se probó y pasó sin cambios

Todos los botones de las siete secciones en computadora y en teléfono; un recorrido de once pasos repetido dos veces (entrar, secciones, filtros, previews, EMA, cambiar, regresar, recargar); miniaturas contra su publicación, también con Instagram, YouTube o la hoja de portadas caídos; datos envenenados con HTML en campañas, copys y comentarios; nueve anchos de pantalla sin desbordes; 364 preguntas a EMA contra la versión anterior; y que los comentarios que atacan a quien sale no se lean en ninguna sección, ventana ni respuesta.

### Cómo repetirla

Herramientas en `/mnt/project-files/dashboard-auditoria-final/` (fuera del repositorio porque usan una copia de los datos): `gt.py` calcula la verdad, `bat.py` arma las preguntas, `chk.py` compara; `conv.js` conversa en el mismo panel; `atq.js` y `esc.js` comprueban que los comentarios que atacan a quien sale no se lean en ningún lado.
