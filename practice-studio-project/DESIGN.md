---
name: Schneider Practice Studio
description: Un espacio preciso para escuchar, repetir y preparar charts.
colors:
  bg: "#111923"
  panel: "#192530"
  line: "#344551"
  text: "#ecf2f5"
  muted: "#afbec8"
  accent: "#eec078"
  audio: "#6ec7c6"
  surface-raised: "#22323e"
  danger: "#f5a49e"
  button: "#22313d"
  button-hover: "#2d414f"
  action-ink: "#182027"
  field: "#121d26"
  pressed: "#3b362b"
  pressed-text: "#f8d69f"
  pressed-border: "#ab8b55"
  nav-selected: "#2b3b47"
  wave-surface: "#15232d"
  paper: "#fff"
  chart-annotation: "#09686c"
typography:
  brand:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    letterSpacing: "0"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "1.25rem"
    letterSpacing: "-0.02em"
  song-title:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: "-0.02em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.8125rem"
    lineHeight: 1.6
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.75rem"
  button:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.25
  chart:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "14pt"
    fontWeight: 600
    lineHeight: 1.65
    letterSpacing: "normal"
  vocal-pitch:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "2.75rem"
    fontWeight: 500
    lineHeight: 1.2
rounded:
  paper: "2px"
  overview: "4px"
  field: "6px"
  control: "8px"
  play: "10px"
  panel: "12px"
  dialog: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  control-gap: "12px"
  md: "16px"
  panel: "20px"
  lg: "24px"
  xl: "32px"
  xxl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.action-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.button}"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    height: "44px"
  button-toggle-selected:
    backgroundColor: "{colors.pressed}"
    textColor: "{colors.pressed-text}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    height: "44px"
  button-play:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.panel}"
    rounded: "{rounded.play}"
    padding: "8px"
    height: "44px"
    width: "56px"
  input-search:
    backgroundColor: "{colors.field}"
    textColor: "{colors.text}"
    rounded: "{rounded.field}"
    padding: "10px"
    height: "44px"
  workspace-tab:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "44px"
  workspace-tab-selected:
    backgroundColor: "{colors.nav-selected}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "44px"
  wave-container:
    backgroundColor: "{colors.wave-surface}"
    rounded: "{rounded.panel}"
    padding: "12px 16px 10px"
  chart-page:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.panel}"
    typography: "{typography.chart}"
    rounded: "{rounded.paper}"
    padding: "64px 56px"
    width: "100%"
---

# Design System: Schneider Practice Studio

## Overview

**Creative North Star: "La guía de práctica"**

Una superficie de trabajo musical compacta y alineada: la canción, el transporte y la doble onda ocupan el centro de la práctica. El azul tinta sostiene la lectura; el ámbar señala acciones y selección, y el teal identifica audio y mediciones.

La precisión se expresa con tiempos tabulares, separadores discretos y controles reconocibles. Montserrat aporta identidad al nombre y al documento musical; el sistema sans mantiene los controles legibles. La interfaz se construye con texto, CSS, SVG y canvas, sin imágenes raster de entrega.

**Key Characteristics:**
- Densidad de herramienta, con espacio alrededor de la onda y el documento.
- Ámbar para actuar y seleccionar; teal para audio y mediciones.
- Capas tonales en reposo; sombras en menús, paneles flotantes y papel.
- Controles y etiquetas en español, con estados explícitos.

## Colors

Una paleta oscura de estudio con dos señales funcionales cálida y fría. Las claves y valores normativos están en el frontmatter; los nombres describen su uso, no una escala externa.

### Primary
- **Ámbar de acción** (`accent`): importar, reproducir, guardar el rango y anillos de foco. La selección de texto también usa ámbar.
- **Ámbar seleccionado** (`pressed`, `pressed-text`, `pressed-border`): combinación de fondo, texto y borde para botones con estado activo.

### Secondary
- **Teal de audio** (`audio`): ondas, deslizadores de audio, posición de marcas y medidas vocales.
- **Teal de anotación** (`chart-annotation`): acordes manuales y cursor sobre el papel blanco; no sustituye al teal luminoso de la interfaz oscura.

### Neutral
- **Tinta azul** (`bg`): espacio de trabajo y transporte.
- **Panel de estudio** (`panel`): paneles flotantes y diálogos; también tinta del chart.
- **Superficie elevada** (`surface-raised`): respuesta de herramientas de chart.
- **Trazo divisorio** (`line`): bordes, separadores y estructura de controles.
- **Texto claro** (`text`) y **Texto secundario** (`muted`): contenido y ayudas.
- **Control** (`button`, `button-hover`): fondo de botón secundario en reposo y hover.
- **Campo profundo** (`field`): entradas y selectores generales.
- **Tinta de acción** (`action-ink`): texto oscuro en botones ámbar.
- **Navegación seleccionada** (`nav-selected`): pestaña de espacio de trabajo actual.
- **Lienzo de audio** (`wave-surface`): contenedor de ondas.
- **Papel** (`paper`): chart y partituras.
- **Aviso coral** (`danger`): texto de error; no se usa como acento decorativo.

**The Functional Signal Rule.** Conserva el ámbar para acciones y selección, y el teal para audio y mediciones; no intercambies sus papeles.

## Typography

**Display Font:** Montserrat, con system-ui y sans-serif como respaldo, limitado a identidad y material musical. No hay escala hero de marketing.
**Body Font:** sistema sans de la plataforma: -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif.

Montserrat se carga localmente desde `src/fonts/Montserrat.ttf` mediante `@font-face`, con pesos variables de 100 a 900 y `font-display: swap`. Su licencia OFL se conserva con la fuente.

### Hierarchy
- **Marca:** rol `brand`, compacto y en negrita; subtítulo pequeño de peso medio, oculto en móvil.
- **Encabezado de herramienta:** rol `headline`; título de Chart Studio y Registro vocal.
- **Título de canción:** rol `song-title`, con ancho máximo de 65ch y salto de palabras largas; baja a 1rem en móvil.
- **Cuerpo:** rol `body`; texto de guía con interlineado entre 1.6 y 1.7 según contexto. Las explicaciones de chart y voz limitan la lectura aproximadamente a 70–75ch.
- **Etiqueta:** rol `label`; metadatos y reglas temporales también usan 0.6875rem y 0.625rem. No se convierten en titulares en mayúsculas.
- **Botón:** rol `button`, seminegrita. Acciones secundarias suelen reducirse a 0.75rem.
- **Chart:** rol `chart`, Montserrat Semibold de 14pt por defecto. Negritas y acordes usan peso 800; los acordes se colocan sobre las sílabas. El tamaño del documento es editable mediante `--document-size`; impresión mantiene 14pt.
- **Medición vocal:** rol `vocal-pitch`; baja a 2.25rem en móvil. El resultado de rango usa 2rem y baja a 1.75rem.
- **Tiempo:** cifras tabulares en transporte, posición y medidas; no se introduce una fuente monoespaciada.

**The Document Voice Rule.** Usa Montserrat en marca, título de canción y chart; conserva el sistema sans en los controles.

## Layout

La estructura es una cabecera fija al desplazarse y una rejilla de biblioteca más espacio de trabajo. La biblioteca ocupa 244px y puede plegarse; el contenedor completo llega a 1920px. La cabecera mide 64px. El transporte permanece visible bajo la cabecera. El área principal usa 24px 32px 40px de padding; las separaciones reutilizan los pasos del frontmatter, con ajustes compactos de 5, 6 y 10px en controles.

- **Hasta 1099px:** biblioteca como panel superpuesto de `min(300px, 85vw)`, con fondo de bloqueo; el espacio de trabajo recupera todo el ancho. Padding principal de 20px 24px.
- **Hasta 767px:** cabecera de dos filas y 112px de alto, tres pestañas iguales, padding principal de 16px y herramientas en tres columnas. Los paneles de ajustes pasan a una hoja inferior a 16px de los bordes, con altura máxima de 65dvh. No se ocultan las funciones del transporte: descargar se representa con SVG y nombre accesible.
- **Desde 1200px:** contenido vocal limitado a 900px y centrado.
- **Desde 1500px:** padding principal de 28px 48px y onda detallada de 290px de alto.

La onda detallada mide 224px de alto en el tamaño habitual y 180px en móvil; el visor general mide 48px y 42px respectivamente. El chart se centra como hoja de hasta 794px de ancho; su padding pasa de 64px 56px a 32px 24px en móvil. La impresión usa A4 con margen de 18mm y retira las herramientas.

La evidencia de revisión está en `.impeccable/review/`: práctica a 390×844, 768×1024, 1024×768 y 1440×900; chart y voz a 390×844 y 1440×900. Son puntos de revisión del diseño, no una garantía de compatibilidad universal.

## Elevation & Depth

Las superficies de trabajo se distinguen por tono y divisores finos, sin sombras. Los menús, ajustes superpuestos, biblioteca móvil y confirmaciones usan sombras negras suaves. El papel blanco del chart se eleva dentro del editor; al imprimir pierde la sombra. Los valores completos y contextos viven en `extensions.shadows` del sidecar.

**The Layered Depth Rule.** Los paneles de trabajo son planos; reserva las sombras para superficies superpuestas y el papel del chart.

Las transiciones de fondo y borde duran 150ms con `ease`. No se usa movimiento ornamental; `prefers-reduced-motion: reduce` elimina transiciones y animaciones y restablece el desplazamiento automático.

## Shapes

Controles de esquinas suaves, no cápsulas: radio `control` para botones y filas; `field` para entradas; `play` para el botón principal de transporte. Ondas y popovers usan `panel`, y los diálogos de confirmación `dialog`. El papel usa un radio casi recto (`paper`). Los números de los pasos vocales son círculos de 24px. Los divisores son líneas de 1px. Los iconos funcionales son SVG de trazo redondeado, normalmente de 20px y grosor 1.8; el icono de reproducir mide 22px.

## Components

### Buttons

Compactos, explícitos y táctiles. La base tiene altura mínima de 44px, radio `control`, tipografía `button`, fondo `button` y borde `line`. El botón primario cambia a `accent` y tinta oscura. Hover secundario aclara el fondo y borde; hover primario aclara el ámbar. El botón de reproducir tiene 56px de ancho, radio `play` y baja a 48px en móvil. Los botones de herramientas pueden medir 32, 36 o 40px de alto según contexto; no presentar 44px como una regla sin excepciones.

El foco visible usa contorno ámbar de 2px y separación de 3px en botones, enlaces, resúmenes, campos y canvas. Deshabilitado reduce opacidad a 0.5 y muestra cursor de no disponibilidad. Los botones de estado combinan fondo, texto y borde cálidos con `aria-pressed`; no dependen de hover.

### Cards / Containers

La onda es un lienzo tonal con radio `panel` y padding `12px 16px 10px`, reducido en móvil. Las marcas se separan con líneas, sin tarjetas individuales elevadas. El panel de guía vocal tiene radio `panel` y padding `20px 24px`, reducido a 16px en móvil. Los popovers de ajustes reservan 52px arriba para su botón de cierre; su contenido se desplaza cuando supera el alto disponible.

### Inputs / Fields

Fondo `field`, texto `text`, borde `line` y radio `field`. Entradas comunes miden al menos 44px de alto y usan 0.875rem; la búsqueda tiene padding de 10px. Los selectores de chart usan una variante azul cercana y 0.8125rem. El foco comparte el contorno ámbar. Los rangos usan teal, con altura mínima de 32px. Los placeholders usan `muted`; el cursor de edición es ámbar sobre oscuro y teal oscuro sobre papel.

### Navigation

Tres pestañas: Practicar, Chart Studio y Registro vocal. Fondo transparente y texto secundario en reposo; pestaña seleccionada con `nav-selected` y blanco. Padding de `10px 16px`, reducido a `10px 8px` en móvil. No se introduce una navegación de tarjetas. Biblioteca y Ayuda son accesos separados, con contenido desplegable.

### Línea temporal de práctica

Onda detallada y visor general comparten posición y marcas; teal expresa audio y ámbar señala selección/acción. Los canvas se dimensionan al contenedor y reservan el gesto táctil para la navegación de audio. Los tiempos se alinean con cifras tabulares. La onda no es una imagen decorativa ni un raster exportado.

### Chart y guía vocal

El chart es un documento blanco editable dentro de la herramienta oscura, con controles de formato separados del contenido. Las anotaciones de acorde usan teal oscuro sobre papel; los controles de formato son compactos y mayoritariamente transparentes.

La guía vocal muestra tres pasos numerados. El paso actual combina número ámbar y etiqueta cálida mediante `aria-current="step"`; las medidas usan teal y las etiquetas secundarias gris azulado. La respuesta visual es un rango medido, sin adornos que impliquen una clasificación de voz.

## Do's and Don'ts

### Do:
- **Do** mantener los papeles cromáticos de acción, audio, texto y fondo.
- **Do** conservar tiempos y mediciones con cifras tabulares.
- **Do** incluir foco visible y estados seleccionados en controles nuevos.
- **Do** tratar el chart blanco como documento dentro del espacio oscuro.
- **Do** adaptar las herramientas a los anchos existentes y respetar la reducción de movimiento.

### Don't:
- **Don't** convertir cada grupo de controles en una tarjeta elevada.
- **Don't** usar Montserrat para sustituir la tipografía de todos los controles.
- **Don't** sustituir etiquetas de acción por iconos sin nombre accesible.
- **Don't** añadir imágenes decorativas a la superficie de operación.

Fuentes de extracción: `src/studio.css`, `src/chart.css`, `src/vocal.css`, `src/studio-shell.mjs` y orden de estilos de `src/index.html`. Los valores heredados de botones provienen de `src/style.css`; prevalecen los estilos de estudio cargados después.
