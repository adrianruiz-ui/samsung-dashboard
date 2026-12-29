# samsung-dashboard
Dashboard de performance — redes sociales Samsung MX

## Páginas
- `index.html` — dashboard maestro (raíz del sitio).
- `mapa-3d.html` — mapa de campañas: árbol 3D de los posts contra los KPIs (VTR ≥ 25% en videos de 0–30 s; ER básico de todas las plataformas, con meta de 5% solo en IG), con filtros, línea de tiempo y viaje de producto. Lee el Sheet ÚLTIMA en vivo con el mismo acceso @ganem.mx del dashboard.
- `graficas.html` — gráficas de desempeño: flujo del alcance (pauta → plataforma → formato → campaña), ola semanal, el año en espiral y duración contra retención. Mismo acceso y filtros que el mapa.
- `mapa.html` — redirige a `mapa-3d.html` (la versión plana se retiró).

> **Al subir una versión nueva de `index.html`:** parte de la versión que está en `main`. El encabezado y la barra lateral tienen los accesos a `mapa-3d.html` y `graficas.html` (marcados con «NO QUITAR»); si se sube una copia anterior, desaparecen.

## Tablero nuevo (en construcción): `nuevo/`

Versión rediseñada del dashboard, en `https://adrianruiz-ui.github.io/samsung-dashboard/nuevo/`. El dashboard de la raíz no cambia.

- Mismo acceso con Google (@ganem.mx) y mismo permiso de solo lectura que el dashboard actual; comparte la sesión.
- Lee en vivo la hoja «Samsung MX | Base De Datos | 2027», que ya trae el histórico de 2026. Las siete pestañas de red se leen por nombre de encabezado (fila 2), así que mover columnas no lo rompe; si falta un encabezado obligatorio, avisa en pantalla.
- Selector de año: cada año se consulta por separado. La semana 1 se compara contra la última semana del año anterior. Las fechas de fin de diciembre con Semana 1 o 2 cuentan para el año siguiente.
- «Lo típico» = mediana orgánica de la misma red y formato en el año; si el año no junta 8 posts en un segmento, usa la base del año anterior.
- Sin datos en el repositorio: nada de la base se guarda en el código. Los datos leídos se guardan 10 minutos en la sesión del navegador; el botón de actualizar los vuelve a leer.
- Archivos: `index.html` (estructura y estilos), `loader.js` (acceso y lectura), `core.js` (datos, estado, muelles), `charts.js` (gráficas y hojas de detalle), `views.js` (los cuatro espacios).

### Pregúntale a la base en `nuevo/`

- `nuevo/ask-engine.js` es el motor del dashboard de la raíz (v90) copiado tal cual con sus dependencias, sin React. Está generado: no se edita a mano. Si el motor cambia en la raíz, se vuelve a extraer.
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

`nuevo/mapa.js` dibuja el árbol de campañas dentro del tablero nuevo, sin librerías (lienzo 2D con proyección propia). Cada punto es una publicación, su altura es el indicador (VTR de 0 a 30 s o ER básico sin Stories) y el aro punteado marca la meta. Se arma por campaña y subcampaña, producto y campaña o red y formato, obedece al centro de control (periodo, pauta y filtros) y se puede recorrer semana a semana. El `mapa-3d.html` de la raíz sigue igual.
