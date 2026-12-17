# 3.9.0-lyrics-pilot.3 · contexto armónico y Chart Studio

Fecha local: 2026-12-16. Rama codex/lyrics-chart-pilot; worktree lyrics-chart-pilot/wls; puerto4338. Sin merge ni despliegue.

## Alcance implementado

- Nombres de raíz/bajo según escala mayor o menor elegida: Gm usa Bb/Eb, con F# como sensible elevada. Se mantienen extensiones y alteraciones del sufijo; no se reescribe la inferencia original. Tonalidades enarmónicas con bemoles seleccionables en Chart y herramientas; escalas modales admiten raíz escrita Bb/Eb/etc. Las nuevas estimaciones prefieren nombres habituales en vez de doce sostenidos.
- Investigación: https://github.com/tonaljs/tonal, biblioteca TypeScript de notas/escalas/tonalidades/transposición. Se conserva el frontend ESM sin bundler ni nueva dependencia: el alcance requerido se resuelve en chart-format.mjs y la ortografía modal existente. No se atribuye a Tonal ningún código copiado ni ejecución del detector. La ortografía contextual no identifica funciones armónicas, modulaciones ni mejora el modelo neuronal.
- Editor Acordes: seleccionar sílaba, pulsar Acorde, escribir Eb; aparece sobre la sílaba en negrita y color distinto. Doble clic para editar; Quitar acorde conserva el texto. Guarda altura original e invierte la transposición al editar en otra tonalidad para evitar transposición acumulada. Deshacer/rehacer, colores y Word/PDF/TXT continúan. No requiere introducir sintaxis de código.
- Letra es proyección de texto; Chart Profesional personal es secuencia de acordes, con repeticiones, seis columnas de escritorio/A4 y cuatro en móvil. Ninguna proyección destruye el documento original. TXT y DOCX siguen la vista elegida; PDF usa impresión. El catálogo editorial conserva documentos/PDF adjuntos; no los sustituye por la secuencia personal.
- Importaciones nuevas no introducen marcas de tiempo en el documento. Normalización retira solo runs con el patrón antiguo minuto:segundo seguido de separador; conserva tiempos de análisis y palabras. Agrupa filas instrumentales contiguas sin inventar compases ni duraciones.
- Biblioteca y Mi biblioteca separadas; estrellas incluyen publicaciones favoritas junto a canciones creadas. Favoritos locales limitados y aislados por libraryScope en online, sin mover ni publicar originales. El catálogo mantiene fuente editorial y muestras diferenciadas. No hay sincronización personal entre dispositivos.
- Tiempo 1: marcador persistente, editable con controles existentes, que ancla fase/acento del click y su WAV. Marcar/restablecer no modifica BPM ni metrónomo elegido. Doble/mitad conservan duración de compás. Texto de ayuda explica que un punto no determina tempo ni métrica. El click conserva reloj y procesamiento del audio.
- Afinados estilos del papel/editor y especificidad de proyecciones; corregido arranque vacío por contexto de tonalidad nulo. Refresco de tonalidad de práctica después de edición del chart, paneles de audio con apertura explícita y altura acotada.

## Verificación

- npm test: 105/105, incluidos Gm, inversiones/extensiones, modos Bb/Eb, sílaba exacta, edición transpuesta, quitar/deshacer, proyecciones, favoritos, inicio vacío y fase/acento del click.
- npm run build: build estático y activos de modelo/resampler/piano verificados; configuración privada sigue pendiente. git diff --check.
- Navegador Chromium real en4338: favorito→Mi biblioteca; muestra propia→Gm, seleccionar na de Comisionados→Eb, +2→F, vistas Letra y Chart Profesional. Cuadrícula final display:grid con seis columnas y18px. Tiempo1 creado a5s y retirado. El caso musical privado del usuario no se reescribió.
- Viewport390x844: ancho página390, papel351, cuatro columnas; sin desbordamiento horizontal. Inspección escritorio1280. Es emulación, no prueba de Safari ni de dispositivo físico.
- El primer vistazo descubrió arranque vacío nulo y reglas CSS heredadas que ocultaban la vista incorrecta. Corregidos antes del cierre. Una recarga durante build incompleto causó un error de vendor truncado; no constituye fallo del activo final verificado. Evitar probar dist mientras se reconstruye.
- Evidencia de índices/GitHub se guarda en graphify-out/reindex-3.9-lyrics-pilot3-status.json y github-verification-lyrics-pilot3.json; solo su existencia y estado verified acreditan cierre, no esta nota.

## Pendiente y mejoras siguientes

1. Selección de dos inicios de compás para medir BPM con métrica elegida, y reajuste por secciones si cambia el tempo. Un solo anclaje no elimina deriva en grabaciones de tempo variable.
2. Contextos de tonalidad por sección/modulación y revisión de ortografías cromáticas ambiguas; el heurístico global no sustituye análisis funcional profesional.
3. Sincronización personal y favoritos en nube, respaldos/migración de origen; servicios privados Supabase/Auth/Storage/SMTP/Google y cobros reales según C01–C12.
4. Benchmark anotado de armonía y canto, MusicXML armónico exportado y QA Safari/táctil física. Transcripción aún depende del motor local del piloto.

No se amplió el vocabulario ni se prometió precisión perfecta para jazz/góspel. PDF profesional comercial requiere que el administrador suba el documento autorizado.
