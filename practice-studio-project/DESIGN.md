---
name: worshipStudioLab
description: Un espacio musical de práctica, herramientas y charts con controles legibles.
colors:
  bg: "#151719"
  panel: "#202326"
  line: "#40464d"
  text: "#f2f4f7"
  muted: "#b6bec8"
  accent: "#82bfff"
  accent-bg: "#1c344d"
  audio: "#9dc5e8"
  surface-raised: "#292e34"
  danger: "#f5a49e"
  button: "#22313d"
  button-hover: "#2d414f"
  action-ink: "#182027"
  field: "#121d26"
  nav-selected: "#2b3b47"
  wave-surface: "#15232d"
  paper: "#fff"
  setting: "#262b31"
  key-white: "#f3f5f6"
  key-black: "#20262d"
  paper-blue: "#225d99"
  accent-hover: "#b4d7ff"
  pressed: "#223c56"
typography:
  brand:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 650
    letterSpacing: "-0.03em"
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
  workspace-heading:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "28px"
    lineHeight: 1.3
    letterSpacing: "-0.03em"
  setting-value:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "19px"
    fontWeight: 650
    lineHeight: 1.2
  tempo-readout:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "76px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.04em"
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
    padding: "0 12px"
    height: "44px"
  workspace-tab-selected:
    backgroundColor: "{colors.nav-selected}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0 12px"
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
  button-toggle-selected:
    backgroundColor: "{colors.pressed}"
    textColor: "{colors.accent-hover}"
    rounded: "{rounded.control}"
    height: "44px"
  lab-tab-selected:
    backgroundColor: "{colors.accent-bg}"
    textColor: "{colors.accent}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
    height: "44px"
  setting-summary:
    backgroundColor: "{colors.setting}"
    textColor: "{colors.text}"
    rounded: "{rounded.play}"
    padding: "12px 14px"
    height: "78px"
  piano-key:
    backgroundColor: "{colors.key-white}"
    textColor: "#20252b"
    padding: "0 0 14px"
  resource-row:
    padding: "24px 0"
---

# Design System: worshipStudioLab

## Overview

**Creative North Star: "La hoja de ensayo"**

Un espacio musical de lectura y operación sobre grafito: señales azules, valores visibles y documentos blancos. La precisión viene de la alineación, el contraste y los controles con icono, nombre y valor, sin imitar un rack de audio.

Montserrat identifica la marca, la canción, los documentos y la selección editorial; el sistema sans sostiene los controles. La misma gramática conecta práctica, herramientas musicales, biblioteca de charts y registro vocal. El diseño está construido con CSS, SVG y canvas; la marca es un SVG geométrico propio.

**Key Characteristics:**
- Grafito como campo de trabajo y azul como señal de acción y estado.
- Controles con icono, nombre y valor numérico legible.
- Cinco destinos principales y navegación horizontal desplazable en pantallas estrechas.
- Papel blanco para música y filas editoriales para recursos.

## Colors

Grafito y azules claros sobre una interfaz oscura; blanco reservado al documento musical. Los valores del frontmatter son normativos. Los matices fríos de controles existentes se registran por su función y no constituyen otra paleta de marca.

### Primary
- **Azul de acción** (`accent`): reproducción, importación, foco, estado del metrónomo y notas activas del piano.
- **Azul de selección profundo** (`accent-bg`): pestañas internas seleccionadas y ajuste abierto.
- **Azul de respuesta** (`accent-hover`) y **Azul de estado** (`pressed`): hover primario, texto seleccionado y fondo de botones con estado.

### Secondary
- **Azul de audio** (`audio`): ondas, deslizadores y mediciones vocales.
- **Azul de papel** (`paper-blue`): notación en la muestra de formato sobre blanco.

### Neutral
- **Grafito** (`bg`): fondo de trabajo.
- **Panel carbón** (`panel`) y **Superficie elevada** (`surface-raised`): capas discretas de herramientas.
- **Trazo** (`line`): divisores y bordes; **Texto claro** (`text`) y **Texto secundario** (`muted`): lectura y ayudas.
- **Control** (`button`, `button-hover`), **Campo profundo** (`field`) y **Tinta de acción** (`action-ink`): botones y formularios.
- **Navegación seleccionada** (`nav-selected`): destino principal actual.
- **Ajuste** (`setting`): resumen de icono, nombre y valor.
- **Lienzo de audio** (`wave-surface`): doble onda.
- **Papel** (`paper`), **Tecla blanca** (`key-white`) y **Tecla negra** (`key-black`): documentos e instrumento.
- **Coral de aviso** (`danger`): texto de error.

**The Blue Signal Rule.** Usa el azul de acción para controles, foco y selección, y el azul de audio para ondas y mediciones.

## Typography

**Display Font:** Montserrat, con system-ui y sans-serif de respaldo.
**Body Font:** -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif.

Montserrat se carga localmente desde `src/fonts/Montserrat.ttf`, con pesos variables de 100 a 900, `font-display: swap` y licencia OFL conservada junto a la fuente. El contraste es entre identidad/documento y operación, no entre muchas familias.

### Hierarchy
- **Marca:** `brand`, 15px y peso 650, con tracking compacto; se reduce a 13px entre 851px y 1100px y recupera 15px en la cabecera de dos filas.
- **Título de espacio musical/editorial:** `workspace-heading`, 28px y línea 1.3; baja a 23px hasta 550px.
- **Título de canción:** `song-title`, Montserrat seminegrita, 1.125rem; baja a 1rem hasta 767px. Máximo de 65ch y palabras largas ajustables.
- **Encabezado de chart/voz:** `headline`, 1.25rem.
- **Cuerpo y etiquetas:** `body` y `label`; ayudas en torno a 65–70ch, interlineado 1.6 y metadatos de 11–13px según contexto.
- **Valor de ajuste:** `setting-value`, 19px/650 y línea 1.2; baja a 17px hasta 850px, conservando el nombre encima.
- **Tempo:** `tempo-readout`, 76px, peso 600 y cifras tabulares. El nombre del acorde usa 42px/650.
- **Chart:** `chart`, Montserrat Semibold 14pt y línea 1.65; negrita y acordes a peso 800. El tamaño del documento puede editarse; impresión usa 14pt.
- **Medición vocal:** `vocal-pitch`, 2.75rem; baja a 2.25rem hasta 767px. Tiempo, tempo, frecuencia y resultados usan cifras tabulares.

**The Document Voice Rule.** Conserva Montserrat en identidad, títulos musicales y documentos; el sistema sans da continuidad a los controles.

## Layout

Cabecera persistente, biblioteca de audios plegable y área de trabajo. La rejilla de práctica mantiene una biblioteca de 244px y un contenedor de hasta 1920px. Cabecera habitual de 64px; transporte persistente inmediatamente debajo. Padding principal de 24px 32px 40px, con una escala recurrente de 4, 8, 12, 16, 20, 24 y 32px y pequeños ajustes locales.

- **Hasta 1100px:** navegación principal más compacta, pestañas de 11px y marca de 13px.
- **Hasta 1099px:** biblioteca superpuesta de `min(300px, 85vw)` y padding principal de 20px 24px.
- **Hasta 850px:** cabecera de 122px en dos filas; marca y accesos arriba, cinco pestañas en un carril horizontal desplazable abajo. Los nombres permanecen sin salto de línea. Ajustes con iconos y valores reducidos; biblioteca de acordes pasa de cuatro a tres columnas.
- **Hasta 767px:** padding principal de 16px y ajustes de práctica en tres columnas; paneles de ajuste en hoja inferior a 16px de los bordes con máximo de 65dvh. La onda detallada pasa de 224px a 180px y el visor general de 48px a 42px.
- **Hasta 550px:** los ajustes pierden el chevron pero conservan icono, nombre y valor; resumen de 80px de alto mínimo. Herramientas y recursos usan padding de 24px 16px. Filas editoriales y resultado de acorde se apilan; acordes de tonalidad pasan de siete a cuatro columnas; piano de 160px de alto en lugar de 210px.
- **Desde 1200px:** contenido vocal centrado y limitado a 900px.
- **Desde 1500px:** padding principal de 28px 48px y onda de 290px.

Los espacios de herramientas y recursos definen una columna central de referencia de 1080px mediante padding lateral calculado. La hoja de chart se centra hasta 794px, con padding de 64px 56px, reducido a 32px 24px hasta 767px. La muestra editorial llega a 720px. Impresión del chart usa A4 con márgenes de 18mm y retira los controles.

Las capturas históricas en `.impeccable/review/` no certifican por sí solas la sustitución de identidad; la revisión de esta versión debe corresponder al código actual.

## Elevation & Depth

Las superficies de trabajo se diferencian por tono, bordes finos y separación. Los menús, ajustes flotantes y confirmaciones usan sombras suaves; el chart blanco también tiene una sombra de papel, retirada al imprimir. `extensions.shadows` conserva los valores y contextos exactos.

**The Layered Depth Rule.** Distingue las áreas de trabajo con tono y divisores; las sombras pertenecen a superposiciones y al papel.

Los botones cambian fondo y borde con transiciones de 150ms y `ease`. La preferencia de movimiento reducido desactiva animaciones y transiciones y restablece el desplazamiento automático. El indicador de pulso cambia de estado; no es decoración ambiental.

## Shapes

Radios pequeños y medios: `field` para campos, `control` para botones, `play` para transporte y resúmenes de ajuste, `panel` para ondas y paneles flotantes, `dialog` para confirmaciones. El papel conserva un radio casi recto (`paper`). Teclas del piano rectas y contiguas; notas negras superpuestas al 62% de altura. Los pasos vocales e indicadores de pulso son círculos de 24px.

La marca usa `src/brand.svg`, un monograma geométrico azul en un cuadrado redondeado, mostrado a 34px. Iconos funcionales de SVG con trazo de 1.8, extremos y uniones redondeados; tamaño habitual de 20px. No se requiere una escena raster.

## Components

### Buttons

Base seminegrita de 0.8125rem, altura mínima de 44px, radio `control`, borde `line` y fondo `button`. Los primarios usan `accent` con tinta oscura y aclaran a `accent-hover` en hover. Botones de estado usan fondo `pressed`, texto `accent-hover` y borde `accent`. El transporte de reproducción mide 56×44px y baja a 48px de ancho hasta 767px. Acciones de chart, marcas y herramientas compactas conservan excepciones de 32, 36 y 40px; no convertir 44px en una afirmación universal.

Foco visible con contorno de 2px en azul de acción y separación de 3px. Deshabilitado con opacidad 0.5 y cursor de no disponibilidad. Las pestañas internas del laboratorio y recursos seleccionadas usan fondo azul profundo, texto azul y borde azul.

### Inputs / Fields

Fondo profundo, texto claro, borde de 1px y radio `field`. Altura habitual mínima de 44px; búsqueda con padding de 10px. Los formularios musicales usan etiquetas de 12px y campos de 15px, en filas flexibles con separación de 16px. Rangos de audio usan el azul de audio. Los formularios de recursos conservan etiquetas visibles y estados de ayuda.

### Navigation

Cinco destinos, en este orden: Practicar, Chart Studio, Herramientas, Biblioteca y Registro vocal. Pestañas transparentes en reposo y selección tonal con texto blanco. La navegación estrecha es un carril horizontal desplazable; no cinco columnas comprimidas. La biblioteca de audios se llama Mis audios y tiene su propio acceso; Biblioteca es el espacio editorial y de charts.

Dentro de Herramientas, Metrónomo, Piano y Acordes usan botones de navegación con padding de 10px 20px. Biblioteca usa la misma familia para Mis charts, Colecciones y Transcripciones. Las pestañas mantienen `aria-pressed` explícito.

### Ajustes de práctica

Resumen identificable por tres piezas: icono, nombre y valor. Rejilla de 24px, texto flexible y chevron de 14px; nombre de 12px sobre valor de 19px. Fondo `setting`, borde `line`, radio `play` y padding de 12px 14px. Abierto cambia a `accent-bg`, borde azul y chevron rotado. En móvil se oculta solamente el chevron y se mantienen las tres piezas esenciales. Los paneles desplegados reservan espacio superior para cerrar.

### Cards / Containers

La doble onda es un lienzo tonal, sin tarjeta elevada; las marcas se organizan mediante divisores. Los botones de la biblioteca de acordes son celdas de al menos 76px con nombre de 20px y descripción de 12px. La guía vocal conserva un panel suave y tres pasos. Las filas de recursos separan formato, título, metadatos y acción con una línea inferior; se apilan en móvil.

### Piano y metrónomo

El piano es un instrumento contiguo de teclas claras y oscuras. Pulsación o estado sonoro cambia la tecla a azul; foco interno azul más oscuro de 3px y separación de -4px, por encima de otras teclas. Las etiquetas siguen visibles en teclas blancas pequeñas; en teclas negras se omiten visualmente hasta 550px. El metrónomo combina un valor tabular grande con indicadores circulares que se iluminan en azul.

### Chart y recursos editoriales

Chart blanco con tipografía Montserrat y herramientas compactas independientes del contenido. Los acordes manuales y el cursor de edición usan el azul oscuro de papel. Las muestras editoriales de formato usan papel blanco, título de 30px y compases azules. La colección vacía tiene título de 24px y divisores: no simula publicaciones. La solicitud de transcripción prepara un resumen local para copiar o descargar; su presentación no implica envío ni cobro. Esta versión no tiene contratación ni pagos activos y el catálogo editorial no contiene publicaciones activas; las muestras de formato se identifican como ejemplos.

## Do's and Don'ts

### Do:
- **Do** mantener icono, nombre y valor juntos en los ajustes.
- **Do** conservar cifras tabulares para tiempos, tempo y mediciones.
- **Do** mantener las cinco pestañas accesibles en el carril desplazable.
- **Do** mostrar foco visible y estados explícitos en controles musicales.
- **Do** separar el papel y las muestras editoriales de los controles de la aplicación.

### Don't:
- **Don't** restaurar el ámbar o el teal como identidad de la nueva interfaz.
- **Don't** sustituir nombres de acción por iconos sin nombre accesible.
- **Don't** convertir cada fila editorial en una tarjeta con sombra.
- **Don't** presentar una muestra de formato o una solicitud preparada localmente como publicación, envío o compra completados.

Fuentes: orden real de estilos en `src/index.html` (`style.css`, `studio.css`, `chart.css`, `vocal.css`, `lab.css`), componentes de `src/studio-shell.mjs`, `src/lab.html`, `src/music-lab.mjs` y `src/brand.svg`. La sustitución sigue el contrato de superficie seed `0c72644d046e528a`; no conserva procedencia de un mundo anterior.
