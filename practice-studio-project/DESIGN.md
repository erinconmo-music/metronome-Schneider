---
name: worshipStudioLab
description: Biblioteca musical y estudio de práctica con Chart Profesional.
colors:
  bg: "#f7f7f2"
  panel: "#ffffff"
  text: "#202629"
  muted: "#59636a"
  accent: "#246d82"
  accent-bg: "#dceff3"
  line: "#d7dcdd"
  danger: "#a32f2c"
typography:
  headings:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontWeight: 750
    letterSpacing: "-0.035em"
  chart:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "14pt"
    fontWeight: 600
    lineHeight: 1.65
  controls:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
rounded:
  control: "8px"
  surface: "12px"
  hero: "16px"
  paper: "4px"
spacing:
  small: "8px"
  control: "12px"
  medium: "20px"
  large: "32px"
  section: "64px"
---

# worshipStudioLab · Sistema visual 3.5

## Dirección aprobada

El usuario eligió la primera propuesta clara de portada, biblioteca y ficha con Chart Profesional el 7 de diciembre de 2026. Se descarta la segunda propuesta de vista previa con herramientas cerradas. Las referencias originales permanecen en `.impeccable/mocks/worship-light-v1/`. La implementación adapta esa composición a contenido real, edición y dispositivos; las capturas de propuestas no se usan como imágenes de la interfaz.

Campo claro cálido, papel blanco, tinta grafito, azul petróleo y selección azul hielo. Montserrat local identifica marca, titulares y documentos; la tipografía del sistema facilita operar controles. El monograma W es un SVG propio; los iconos instalables son derivados del mismo dibujo. La hoja musical es el protagonista, con herramientas a su derecha en escritorio y debajo en móvil/tablet vertical.

## Portada · Persuade

Cabecera con Producto, Cómo funciona, Biblioteca, Servicios y Precios. Hero dividido: lema «Prepara cada nota. Lidera con confianza.», accesos y vista de un ejercicio original. La representación de onda es ilustrativa; su botón abre una guía instrumental sintetizada real. Debajo, tres entradas a la biblioteca y secciones sobre el flujo de práctica. No hay estadísticas, testimonios ni suscripciones inventadas.

Google/correo abren una explicación de disponibilidad y acceso a la evaluación sin cuenta. No hay registro, agenda, cobro ni sincronización remota configurados. Los estados pendientes se indican antes de pedir datos; no se recopilan credenciales.

## Biblioteca · Operate

Portadas cuadradas, título, artista, tonalidad/BPM, formato y botón de añadir a lista. Búsqueda combinable con tonalidad, artista, género, instrumentación y formato; cuadrícula/lista y orden por fecha/título. Tres fuentes separadas: ejercicios originales, canciones personales y publicaciones. El catálogo editorial permanece vacío hasta subir contenido autorizado. Las seis fotografías son recursos originales generados, optimizados en un JPEG de 3×2 escenas sin texto.

Desde 1251px hay seis columnas, hasta 1250px tres y hasta 650px dos. Los filtros se despliegan en móvil. Las listas locales permiten crear, añadir, abrir y quitar canciones; se informa que no se sincronizan entre dispositivos.

## Chart Profesional · Operate / Read

Ficha con portada, nombre que puede envolver líneas, datos reales de tempo/tonalidad, lista, enlace para compartir por WhatsApp y menú Descargar. Vistas Chart Profesional, Acordes y Letra. Se conserva el editor de páginas, negrita, subrayado, alineación, portapapeles, acordes manuales, cifrados, transposición de ±12 semitonos, MusicXML/MXL y exportación TXT/Word/PDF mediante impresión.

Los cambios de vista no convierten ni sobrescriben el documento. Acordes muestra los símbolos escritos; no inventa detecciones. Letra oculta visualmente los símbolos y conserva sus anclas. La guía de secciones se construye a partir de encabezados del documento. La tonalidad de la ficha sigue la transposición. El rail contiene referencia de YouTube, acceso al registro/afinador, metrónomo, piano, información e importación de letras/acordes detectados. No se incrusta ni descarga audio de YouTube.

El documento usa 14pt a 100%; el zoom modifica el tamaño tipográfico con una acción explícita. No se reduce todo el documento mediante transformaciones CSS para encajarlo. El modo lectura oculta herramientas. Impresión conserva la nueva jerarquía de contenedores y excluye navegación y botones.

## Adaptación y accesibilidad

Anchuras comprobadas en navegador: 320, 390, 768, 1024, 1440 y 1920px. La revisión de emulación no equivale a pruebas en hardware iOS/Android físico. Cabecera en dos filas hasta 1099px; herramientas del chart debajo hasta 850px; controles y letras se reorganizan sin perder funcionalidades. Los controles usan nombres accesibles, foco visible, targets táctiles y estados explícitos. No hay funciones esenciales dependientes del hover; la animación sutil de portadas respeta movimiento reducido.

## Fuentes de verdad

`src/site.css` se carga después de los estilos del estudio y define la identidad clara. `src/site.html` contiene portada/biblioteca y estados de acceso; `src/site.mjs` conecta navegación, listas y ficha con los elementos existentes. `src/library-model.mjs` contiene filtrado, referencias seguras, ejercicios y guía instrumental. Los datos de canciones se insertan como texto; las referencias externas admiten solo enlaces de YouTube HTTPS válidos, sin credenciales.
