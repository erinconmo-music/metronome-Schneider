# WLS 3.9.0-lyrics-pilot.2 · análisis y navegación

## Problemas y cambios

- Reproducción real sobre la mezcla de5:45 ya cargada: reanálisis terminó con151intervalos, aunque el mensaje final solo anunciaba tempo no concluyente. El conteo incluye tramos N; el nuevo resumen cuenta únicamente acordes identificados. No se atribuye a esta reparación una caída del motor no reproducida.
- Análisis, progreso, cancelar y reintentar pasan a una franja visible antes de la onda. El resultado de acordes y tonalidad no depende de obtener BPM. Se conservan controles únicos y correcciones manuales.
- Corregida carrera de inicialización: si un audio termina de importar antes de conectar el controlador, ahora se inicia al conectarlo. Una caché marcada lista sin array de acordes ya no evita el análisis. Respuestas/rechazos tardíos de otra pista no alteran la actual.
- Watchdog de10minutos ofrece reintentar o usar un fragmento más corto si el motor se atasca; no sustituye el resultado por datos inventados. Error/reanálisis conserva armonía corregida y documento.
- Entrada común «Abrir estudio» en portada/cabecera/precios, siempre al mismo espacio. «Mi cuenta» agrupa registro e ingreso en su página propia. Retirados agenda sin conectar y diálogos duplicados de demo/registro; Google sigue disponible en la página de cuenta cuando se configure. El indicador de edición ya no cambia silenciosamente de biblioteca Full a Prueba.
- Servicios enlaza directamente al formulario, con cabecera pública y sin pestañas de biblioteca. Formulario agrupado en tipo de entrega, canción y equipo; tarjetas de radio separadas, etiquetas, leyendas, foco visible, columnas adaptativas y ayuda breve. Resumen/copiar/descargar se conservan; no se anuncia un envío ni un cobro inexistente.

## Dirección visual

Conservar Montserrat y la identidad aprobada: fondo#f7f7f2, superficie#fff, texto#202629, secundario#59636a, acción#246d82. Espaciado24–28px entre grupos; líneas divisorias indican grupos del formulario, tarjetas seleccionables para las dos entregas. Un título principal y ayudas concretas; alineación izquierda y una columna en móvil. No añadir otra ruta comercial ni otro sistema de cuenta.

Referencias consultadas2026-12-16: [agrupación visual y programática de formularios WAI](https://www.w3.org/WAI/tutorials/forms/grouping/) y [identificación consistente WCAG2.2](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html). Aplicar estas pautas no equivale a certificar cumplimiento integral WCAG.

## Verificación

`npm test`:100/100aprobadas. Incluye inicio tras importación temprana, caché incompleta, tiempo límite sin perder correcciones, navegación canónica y formulario con3grupos. Build y revisión de navegador se registran en la evidencia de cierre de esta versión.

Pendientes previos: servicios privados, publicación HTTPS/Supabase, contratación/Gumroad y validación musical anotada/dispositivos físicos. El fallo conocido de coordinación de codebase-memory persiste; se intentó refrescar y se leyó fuente directa. Graphify se actualiza con evidencia separada; no atribuir al índice anterior estos cambios.

Verificación final en navegador: nueva importación sintética de48s inicia análisis sin pulsar Analizar y devuelve90,01BPM/C/8acordes noN (9intervalos totales). Onda muestra etiquetas y nodos; no es benchmark de precisión. La mezcla real conserva149acordes/G y chart previo aunque BPM sea no concluyente. Servicios genera resumen correcto con precio, canción, artista y detalles; no envía ni cobra. Formulario verificado en1280px y viewport real390px: scrollWidth390, una columna339px; no equivale a prueba física de teléfono. Se corrigieron clases heredadas para ocultar pestañas de biblioteca en Servicios y retirar aspecto de ventana/modal.
