# worshipStudioLab 3.6 — 8 diciembre 2026, Bogotá

65/65 pruebas Node/DOM/servidor, build y auditoría npm de producción aprobados. Nuevos flujos y límites en tasks/release-3.6.md. Prueba real de admin local en copia aislada: TXT y portada, borrador/reapertura, derechos exigidos, publicar, ficha con 6/8 y descarga de preparación Gumroad. No se usaron obras del usuario ni se habilitaron ventas. Vistas de ficha 390/768/1280px y admin 390/768/1280px con mediciones explícitas de ancho. La inspección de Sheets por conector verificó archivo nativo, tablas, formato y opciones; el navegador pide login, por lo que su render nativo no se verificó visualmente.

La API local protege mutaciones con token de sesión/origen y host loopback, valida entradas, rechaza revisiones antiguas y no sirve .data. Los tests comprueban esas condiciones y ausencia de archivos originales de pago en la salida pública. No equivalen a una auditoría universal ni a control remoto de acceso comercial. Las pruebas de identidad/pagos/nube siguen pendientes; los resultados históricos inferiores no son ejecuciones nuevas.

# worshipStudioLab3.4 — 4 diciembre2026, Bogotá

Estado: implementación verificada localmente; la publicación se confirma por despliegue y comparación HTTP en evidencia local. Versión3.4.0. Nueva marca visible, SVG propio, iconos PNG derivados, manifest de instalación y paleta grafito/azul. IDs de almacenamiento/backup se conservan para no perder bibliotecas. Herramientas: metrónomo, piano sintetizado,12familias de acordes×12raíces, inversiones/arpegios y biblioteca diatónica. Metronome se extrajo a módulo independiente conservando reexportación pública desde audio.mjs.

Pruebas:55 Node/DOM aprobadas, build correcto, audit de dependencias de ejecución sin avisos y diff sin errores. Nuevas pruebas cubren todas las raíces/tipos/inversiones y clases de altura, C mayor/A menor natural, límites del catálogo/enlaces maliciosos/duplicados/filtros, restauración de análisis respetando decisiones manuales, montaje de herramientas sin canción y solicitud local sin envío. Sin nuevas dependencias de ejecución. Prettier se usó como herramienta efímera de formato.

Navegador real: vistas1440×900,1024×768,768×1024 y390×844. Capturas de práctica, metrónomo, piano, acordes, chart, voz, biblioteca y servicios. Metrónomo independiente iniciado/detenido, pianoC4 por teclado, Cmaj7/E mostró E3/G3/B3/C4 y botones de escucha sin errores de consola. Solicitud localUSD4.99 preparada. Importación de WAV sintético original16s inició análisis automáticamente y devolvió tonalidadC; tempo no concluyente (confianza0.5303 bajo umbral0.55). Se conserva el resultado desconocido en lugar de bajar el umbral. Ejercicio anterior detecta120BPM. Esto no demuestra precisión musical en canciones comerciales ni sincronía auditiva perfecta.

Revisión visual independiente: disposición ship tras corregir aviso de servicio local antes de precios, filtros ocultos cuando catálogo vacío y nombrePRODUCT. No certifica audio/voz. Detector ejecutado una vez en este lote:5 avisos Montserrat (preferencia explícita),23 avisos orientativos de escala/tokens/rawHTML; no fue auditoría WCAG del navegador. Se elevaron etiquetas de piano móviles de8a10px. La interfaz usa foco y estados claros; pendiente una auditoría de accesibilidad completa.

Biblioteca editorial inicialvacía y declarada en preparación; se filtra material real cuando se agrega a content/catalog.json. Muestra original identificada, sin obras ficticias vendidas. USD19.99/4.99 confirmados por usuario, pero el formulario solo prepara/copia/descarga una solicitud local: sin contratación, envío, backend ni cobro. LaCuerda integrado como búsqueda/enlaces externos oficiales, no biblioteca copiada o importación automática. Falta canal comercial, archivos autorizados y configuración de pagos/accesos.

Pendiente heredado: voz humana, iPad físico, impresiónPDF, presentación Word, MusicXML en el nuevo diseño, seguimiento de tempo variable y escucha completa de sincronía seek/bucle/velocidades. Full continúa evaluación abierta; restricciones Trial no son autorización de pago. No stems, motor externo ni transcripción voz-texto. No se tocaron audios personales.

Fuentes oficiales: Anytune help https://anytune.zendesk.com/hc/en-us/articles/360001988672-Getting-started-with-Anytune, catálogo de formatos PraiseCharts https://www.praisecharts.com/products, LaCuerda https://lacuerda.net/. No afiliación ni recursos propietarios copiados. Graphify y codebase-memory se actualizan después de los cambios; los resultados concretos se guardan localmente, sin publicarlos con el sitio.

---

# Revisión Studio3.3 — 3 diciembre2026, Bogotá

Rediseño orientado al flujo importar → practicar → preparar chart, con biblioteca plegable, transporte sobre doble onda, cinco paneles de ajustes, estados de foco, controles de cierre táctiles y espacios de trabajo no modales. Paleta marina/ámbar/teal, iconos SVG propios, Montserrat local para documento. Guía vocal de tres pasos con avance condicionado por notas válidas, sin clasificación inventada. Click efectivo incluye selección½/1×/2× y velocidad del transporte; desfase visible a dos decimales.

Verificación: npm test49/49, build correcto, auditoría de dependencias de ejecución sin avisos conocidos, diff sin errores de espacios. Pruebas nuevas preservan todos los IDs y contratos del shell, agrupan ajustes sin duplicación y verifican compuertas del recorrido vocal. Detector visual ejecutado una vez sobre cuatro archivos: tres avisos por Montserrat, conservada por preferencia explícita; no equivale a auditoría WCAG.

Navegador real de escritorio: ejercicio sintético propio16s, análisis120BPM, reproducción/pausa/parada, velocidad75%, afinación+3, click90/45BPM, marca Entrada, edición de texto con acorde manual y C→C#. DOCX descargado: ZIP legible y XML válido, acorde transpuesto conservado. Sin errores de consola en la recarga final comprobada. Capturas1440×900,1024×768,768×1024 y390×844 sin desbordamiento horizontal. Revisión independiente: corregido doble scroll en chart/voz, recapturas aprobadas; disposición ship limitada a los defectos evaluados. Datos privados originales no modificados.

Pendiente: voz humana y permiso positivo de micrófono, iPad físico, PDF impreso, aspecto del DOCX en Word, MusicXML en el nuevo diseño y escucha de sincronía en toda la matriz de seek/bucle/velocidades. El tempo es global estimado: no sigue rubato, no garantiza click perfecto ni latencia cero. Sin transcripción de voz ni stems. Full sigue evaluación pública: suscripciones, pagos y derechos de acceso de servidor no implementados.

Graphify se utilizó como mapa inicial de relaciones; no se confunde esa consulta con una reindexación posterior. El estado final de los índices se registra en tasks/release-3.3.md.

Referencias oficiales de diseño consultadas para jerarquía/flujo, sin copiar recursos: Logic Pro (https://www.apple.com/logic-pro/), Pro Tools (https://www.avid.com/pro-tools), Ableton Live (https://www.ableton.com/en/live/) y UAD LUNA (https://www.uaudio.com/products/luna). La evaluación no afirma un ranking top10. PRODUCT.md y DESIGN.md documentan las decisiones y tokens.

---

# Revisión local Studio3.2 — 2 diciembre2026

**Estado: implementación local guardada; no publicada.** La rama remota main se consultó durante esta ejecución y continúa en f965d7f8ebaae5610874c1bed5329958da902d4b (Studio3.1). No se cambió el sitio público.

Cambios: editor único con páginas manuales, texto libre, formato básico, acordes manuales, transposición/cifrados, deshacer/rehacer, TXT y DOCX ZIP/OOXML, impresión/PDF, Montserrat local/OFL. Se conserva MusicXML y la migración de charts anteriores. No se insertan acordes tras análisis/importación. Referencia armónica agrupada con tiempos mm:ss, búsqueda LRCLIB colapsable y eliminación del eslogan solicitado. Click conectado al mismo SoundTouch/cadena de audio para compartir procesamiento, con adaptación de polaridad para cancelación central; reloj, fase, velocidad y bucles conservados.

Verificación actual: npm test **47/47** (37 previas conservadas,10 nuevas), npm run build correcto, npm audit (incluyendo desarrollo)0 avisos conocidos y git diff --check correcto. Las nuevas pruebas cubren migración sin perder sílabas/acordes, validación/bounds, TXT transpuesto, XML escapado, reloj/loops/ruta del click, inicialización de Chart Studio, agrupación de tiempos/búsqueda, preservación del documento al analizar, selección e inserción de acorde, páginas, formato, ZIP DOCX legible y XML bien formado, deshacer/rehacer, solo lectura y acordes terminales. jsdom emula DOM; no es una prueba de renderizado ni de comandos de edición nativos del navegador. No se falsearon estas APIs para hacer pasar esas comprobaciones.

Bloqueo de revisión de navegador: Safari CUA devolvió **cgWindowNotFound**. Inventario de CUA: navegador local no disponible para este chat y ninguna ventana accesible. No hay evidencia de interfaz nativa disponible; no se ha intentado sortear bloqueos del equipo. Por ello no se publica una actualización cuyo editor y nuevo click aún necesitan revisión real. La autorización de publicación del usuario sigue vigente; no hace falta solicitarla otra vez cuando el navegador esté disponible.

Pendiente: prueba visual/edición/selección/portapapeles real, impresión PDF y apertura visual en Word, MusicXML en esta nueva interfaz, iPad físico, sincronía auditiva en reproducción/pausa/seek/bucles/cambio de velocidad. Paginación automática en pantalla aún no implementada: páginas manuales con flujo de impresión del navegador. DOCX usa acordes en superíndice, no garantiza la misma geometría sobre sílabas que HTML/PDF. La afinación/EQ/volumen generales afectan ahora también al click. Se mantienen límites previos de tempo global estimado, análisis no profesional y Full abierto sin derechos de pago.

Controles: documento persistido como datos normalizados (texto, formato, acorde validado), nunca HTML del usuario. Pegado solo texto y drag/drop bloqueado en el editor; serialización DOCX escapa XML. Las partituras siguen su validación existente. Sin nuevas dependencias de ejecución: jsdom es solo herramienta de pruebas. No se modifican biblioteca personal, archivos originales ni modelos archivados.

Fuentes consultadas2diciembre2026: documentación de edición nativa https://developer.mozilla.org/en-US/docs/Web/API/Document/execCommand (API obsoleta, con límites de compatibilidad; exige prueba real y ofrece menú/atajos como alternativa); fuente/licencia Montserrat https://github.com/google/fonts/tree/main/ofl/montserrat; API de jsdom https://github.com/jsdom/jsdom. El ZIP usa fflate0.8.2 ya incluido, sin modificar.

La reindexación posterior a cambios y su cobertura se registran en tasks/release-3.2.md y evidencia local. Las pruebas históricas que siguen corresponden a versiones anteriores; no representan pruebas nuevas de3.2.

---

# Verificación Studio 3 — 1 diciembre 2026, Bogotá

## Alcance y amenazas

Frontend estático sin companion ni separación de stems. Archivos de audio/voz permanecen locales; entradas no confiables: nombres, letras, respaldos, XML/MXL, enlaces HTTPS. Se utiliza textContent para texto; innerHTML solo para plantillas propias. Límites: 80 MB audio, 30 minutos/256 MB decodificados, 12 MB backup, 8 MB XML, 64 MB MXL expandido, 20 fragmentos, 95k caracteres de letra y 200 secciones añadidas. Parser MusicXML heredado rechaza contenido activo. CSP elimina conexiones HTTP al motor; importación directa HTTPS requiere CORS. Persistencia privada limitada en tamaño y sin credenciales frontend.

Prueba es una página pública con limitaciones de interfaz y biblioteca aislada, no autorización de pago. Full sigue abierto como evaluación. Comercialización necesita servidor de identidad/derechos, confirmación de pagos e idempotencia; no está implementada ni anunciada como lista. Modelos y datos legacy conservados fuera del build. La restauración JSON conserva metadatos antiguos; no vuelve a llamar motores.

## REA y reconstrucción independiente

Inspecciones CLI rea-agents@6.9.0 realizadas sobre los wrappers reales. Vocal Range Finder 1.0.27 build27, com.moon.vocalrange: ev_b5fa42ba93d75a014584084dd371d96562cfe968193e04c52841bc3e552652bd (plist), ev_e940f64804e11a819d2a4dc4d3ed78838b901b7bc04b96c002ec218e6ae5207f (desktop). Código React Native/Hermes no decompilado; alcance funcional parcial.

App.app corresponde a SingRange 1.0.12 build30, com.juangracia.singrange: ev_48f879ff169fd2b6df6464391d497fad6277da5dad0a46969892d6f924b8d443. Grafo JavaScript ev_9161c4b35a79bd2c89c8c0ca881649374899498b81ba12b74242041c366c9191 es parcial: el bundle principal agotó heap estático 1024 MiB. Lectura acotada de recursos textuales confirma pantallas de prueba de rango, afinador, historial, extremos sostenidos y aviso de procesamiento local. Texto y estructura no prueban ejecución ni algoritmos internos. Implementación propia de detector YIN, estabilidad y comparación de intervalos; sin copiar recursos ni sortear licencias. No se afirma paridad 100% con ninguna app.

Referencia Anytune aportada por usuario preservada localmente; doble onda y paneles compactos reconstruidos en código propio. Evidencias privadas no publicadas.

## Verificación ejecutada

- npm test: 21 pruebas aprobadas, incluidos 50–2100 Hz con tonos 55–2093 Hz, armónicos, ruido/silencio/DC, estabilidad350ms, intervalos de transposición; transporte matemático/validación de backup/WAV; roundtrip de chart y anclajes; zoom/límites de coordenadas y política de una canción.
- Safari local: carga y persistencia de ejercicio16s; onda general busca a8s; chart visual escribe texto con espacios, acorde C sobre “Mi”, añade sección y transporta aC#; orden de positivos encima de0 confirmado. Micrófono pide permiso; denegarlo muestra error y vuelve a controles de inicio.
- Safari qa.html: 10 pruebas reales de WebAudio aprobadas,0 fallidas. Tono440Hz a50%=6s y150%=2s; +12st/75%=880Hz4s; -12st/125%=221Hz2.4s; selección1s; canales440/660Hz; cancelación monoRMS0; EQ/volumen0.110→0.006; reproducción/pausa/búsqueda/bucle3vueltas.
- Prueba: biblioteca separada recuperada tras recarga; segundo ejercicio rechazado manteniendo1pista; tempo y reproducción bloqueados visibles. Se corrigió reactivación de data-loaded al finalizar importación. El bloqueo no es seguridad de servidor.

- Medidas Safari de layout en iframes: viewport768→scrollWidth751;1024→1007;390→373. Ningún desborde horizontal del documento (scrollbar17px). Chart Studio se revisó abierto a768px; MusicXML FDS de4compases importado y renderizado con transporte+1. Son simulaciones de ancho, no dispositivos físicos.
- npm audit --omit=dev:0 vulnerabilidades conocidas en dependencias actuales.

## Límites pendientes

No se ha probado aún voz humana real, desconexión física de micrófono ni captura física en iPad. Detector validado con señales sintéticas; no demuestra precisión universal de canto. MusicXML sencillo se verificó nuevamente en Safari; partituras complejas y otros exportadores requieren revisión adicional. No nuevas pruebas de pagos, cuentas o nube porque no existen esas integraciones. Sin garantía universal de calidad, disponibilidad ni ausencia de vulnerabilidades.

Revisión final: se corrigieron doble salto de flechas en canvas, búsqueda de onda fuera del bucle y cierre del diálogo Descargar en Prueba. La mutación count<1→count>1 en la política de importación fue rechazada por la prueba; archivo restaurado y suite21 nuevamente aprobada. Build estático y sintaxis de todos los módulos de primer nivel correctos. Las últimas correcciones de interacción tienen revisión de código, no una nueva pasada visual completa.

Build3 versiona URLs de módulos, estilos y plantilla Chart Studio para evitar mezcla de caché con Studio2; bibliotecas vendor permanecen sin modificar. Sintaxis de todos los módulos generados verificada.


## Corrección 3.1 — 1 diciembre 2026, Bogotá

Problemas confirmados: el nombre largo forzaba el ancho mínimo del botón flex en la biblioteca; el BPM100 era solo valor inicial y Studio3 no incluía análisis automático. Se añadió min-width0/flex-basis0 a la fila/botón y tooltip con nombre completo. Ahora un worker independiente del motor retirado analiza al abrir/importar; los campos distinguen sin medir/estimado/manual. Un resultado desconocido no activa un click de100BPM. Las respuestas atrasadas se descartan al cambiar pista; los cambios manuales de BPM realizados durante el cálculo prevalecen.

37 pruebas Node aprobadas: 8 nuevas de tempo/armonía, 4 de búsqueda/importación de letra, 3 del ciclo de worker (cambio de pista, resultado tardío, prioridad manual) y validación de metadatos/ausencia de valores inventados. Calibración sintética587s a75BPM:75 detectado, desfase0.1665s frente0.17,74 segmentos, tonalidadC,605ms en Node/Mac. Prueba de9minutos47segundos creada localmente, no grabación del usuario ni canción comercial. No se distribuye la fixture.

Safari: la pista de ejercicio16s se analizó automáticamente en worker a120BPM con4 cambios de acorde. El flujo del nuevo análisis en navegador se observó; la reproducción y el renderizador base conservan las10 pruebas del release3. La nueva importación online completa no pudo verificarse visualmente porque el selector de archivos de la herramienta no confirmó la ruta. No se afirma una prueba completa de Safari/iPad para esa ruta ni validación sobre el MP3 original del usuario.

LRCLIB oficial https://lrclib.net/docs y API search consultados el1diciembre2026. Petición real por el nombre de la captura: coincidenciaID38320676, título/artista coincidentes y duración587s, letra1768 caracteres,81 líneas temporizadas. Se comprobó selección automática por título/artista/duración mediante el cliente real de la app en Node. La preflight real permite origen* y x-user-agent. No se copiaron letras a reportes ni al repositorio. Disponibilidad no implica autorización universal para redistribuir el catálogo. Los nombres de letras y metadatos se insertan como texto, noHTML; resultados máximo2MB; timeout15s; cancelación al cambiar canción.

Tempo: estima un pulso global (puede existir ambigüedad mitad/doble); no sigue rubato o tempo variable. Armonía por cromas/bajo y ventanas estables: aproximación sin modelo entrenado. Sílabas se aproximan dentro de tiempos LRC; sin LRC la colocación es aún menos precisa. Posiciones y acordes requieren revisión, y los cambios manuales no se sobrescriben automáticamente.

Pruebas de voz real/iPad físico y acceso comercial continúan pendientes del release anterior. La versión sigue siendo Full de evaluación abierta.

## 3.5 · Portada, biblioteca y Chart Profesional · 2026-12-07

Implementación de la primera propuesta clara aprobada por el usuario, dentro del producto existente. Pruebas: 60/60; build estático correcto; auditoría npm de dependencias de producción sin vulnerabilidades conocidas. Prueba de integración adicional conserva todos los IDs del editor, comprueba filtros, listas persistidas, transposición C→C# y navegación chart→herramientas→portada sin carreras de cierre.

Revisión mediante navegador real con vistas emuladas a 320,390,768,1024,1440,1920px: portada, biblioteca, chart y herramientas sin desborde horizontal del documento/contenedor activo. Las navegaciones de pestañas/secciones son carriles internos intencionales. Chart muestra el rail debajo hasta 850px, biblioteca usa 2/3/6 columnas y en móvil pliega filtros. No se afirma validación en todos los dispositivos físicos ni en todos los navegadores.

Descargas reales del navegador: TXT del ejercicio contiene Verso/Puente y texto completo del ejercicio; DOCX es un ZIP íntegro con word/document.xml válido y el texto correspondiente. MusicXML del ejercicio En quietud se dibujó con notas y acordes en OSMD. PDF usa la ruta existente de impresión, con corrección de CSS para la nueva jerarquía; no se ejecutó un guardado PDF nativo en esta revisión. Transposición/vistas y accesos al metrónomo comprobados. La nueva guía melódica de muestra es de cuatro compases, identificada como tal.

Capturas locales: .impeccable/review/light-3.5/ (portada/biblioteca/chart1440, chart768 y chart390); no se publican. Detector visual estático ejecutado: se revisan las advertencias de fuente/paleta contra el brief; Montserrat está expresamente elegida por el usuario y los tonos de interacción pertenecen al sistema claro. Los avisos no sustituyen inspección visual. La revisión encontró y corrigió el ancho del input de archivo, la cabecera móvil, la selección de navegación y un acceso al editor retirado temporalmente del DOM durante recomposición.

Limitaciones explícitas: Google/correo y agenda no conectados, sin pagos ni sincronización remota; registro de acceso informativo y evaluación sin cuenta. Colección editorial vacía; seis ejercicios de muestra propios separados de canciones personales. No se exportaron audios de usuario, tokens ni cachés. Falta validar acceso en dispositivos físicos iOS/Android antes de una campaña comercial.

## 3.7 · administración online preparada (2026-12-09)

69/69 pruebas aprobadas; build y auditoría npm sin avisos conocidos. PostgreSQL embebido ejecuta la migración real con roles y esquemas Auth/Storage de prueba: denegación a anónimos/miembros, autoascenso, usuarios sin verificar, originales de pago privados, retirada, conflictos, vencimiento y revocación. No certifica el servicio Supabase remoto. Navegador real a 1280/390: cuenta sin configurar y administrador bloqueado sin desbordamiento observado. No hay proyecto/SMTP/OAuth configurados; quedan pendientes las pruebas de alta, correo, Google, subida y descarga contra el proveedor real. Ver tasks/admin-online.md y tasks/release-3.7.md.

codebase-memory: el refresco de los índices app/tools falló al verificar la coordinación de su proceso local (worker 0.12.1). Se consultó el registro y se intentó ejecución síncrona con el mismo resultado. No se presenta el índice anterior como actualizado; las fuentes afectadas se leyeron directamente. Graphify se actualiza por separado y no depende de ese servicio.
