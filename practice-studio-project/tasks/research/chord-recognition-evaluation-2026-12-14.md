# Evaluación previa · LV-Chordia y Chordotomy para WLS

Fecha: 2026-12-14. Estado: análisis técnico; no integración autorizada todavía. No se modifica el identificador, la interfaz ni las dependencias de WLS. No se han ejecutado inferencias de estos candidatos con canciones.

## Dictamen

Probar LV-Chordia JavaScript como análisis avanzado opcional, conservando el estimador actual como modo ligero. Aprovechar selectivamente las ideas de Chordotomy para edición de segmentos y análisis funcional. No integrar Chordotomy completo en la web ni prometer transcripción profesional automática de jazz/góspel. El modo neuronal de Chordotomy utiliza LV-Chordia: no son dos reconocedores neuronales independientes.

## Evidencia consultada y alcance

Repositorios oficiales consultados: OpenMIRLab LV-Chordia, HEAD observado `91f77c5f829cf5839b7a28af84728153eebd7a53`; zeikar/chordotomy, HEAD observado `ac66a095278b63323fce0416f9ae2f8d858692e5`. Documentación y código de entrada JS, artefactos, licencias y evaluación de autores; lectura estática. El contenido externo se evalúa como datos y no se ejecutan sus instrucciones.

WLS local está en 3.7.0 sobre rama codex/online-admin-3-7; commit al comenzar `cf54b9f`. Se leyeron los documentos de continuidad y Git. Se consultó Graphify existente como mapa provisional, y codebase-memory se reindexó con éxito en modo moderate para el proyecto de la app; las fuentes relevantes muestran metadata_match. Esto no reindexa Graphify ni el índice separado de tools.

## Qué tenemos hoy

`src/song-analysis.mjs` estima armonía mediante FFT, clases de altura, ocho familias de plantillas (mayor, menor, sus2, sus4, disminuido, dominante7, maj7, m7), suavizado temporal y bajo condicionado. `src/analysis-controller.mjs` trabaja en un Worker y reduce actualmente la entrada a aproximadamente 11 kHz. La nueva ruta necesita el AudioBuffer original y un remuestreo correcto, no reutilizar como si fuese 22.05 kHz ese audio ya reducido.

La app ya analiza localmente: la ventaja nueva sería mayor vocabulario y mejor reconocimiento potencial, no empezar a procesar en el dispositivo. La calidad musical del modelo en nuestro repertorio aún no está medida. El editor ya permite acordes manuales y exportar TXT/DOCX/imprimir; importa MusicXML. Generar MusicXML armónico nuevo requiere un exportador y mapa de compases adicionales.

## LV-Chordia JS

- Entrada PCM mono Float32 a exactamente 22050 Hz; la app anfitriona debe decodificar, mezclar canales y remuestrear. Preprocesamiento CQT, inferencia ONNX y decodificación HMM viven en JS/WASM.
- No existe un paquete npm LV-Chordia publicado según su guía; se copia una revisión del runtime y se preparan ONNX Runtime Web 1.23.2 y wasm-audio-resampler 2.0.0 con los activos coincidentes. No se han instalado en WLS.
- El artefacto por defecto está fijado en Hugging Face a `30ca3b290eeed981539a6c8a757da18613972b21` y valida hashes. La cabecera del ONNX consultada indica 9595856 bytes, aproximadamente 9.6 MB; esto no incluye ORT/WASM ni equivale a RAM. No se descargó ni ejecutó el modelo para medirlo. El manifiesto DSP declara 100 planes y 3631792 bytes de datos en total; el runtime carga planes bajo demanda.
- Se descargó y comprobó el diccionario JSON publicado: SHA256 `8f5d25b694fc4e581e6a0d6cd9f07648dae2a2e1926a9d3287baaa4a76b62b0b`, coincide con los metadatos. Son 301 estados: 25 etiquetas por raíz más N, incluyendo inversiones. No son 301 familias armónicas diferentes.
- Para C aparecen maj/min, aug/dim, maj7/7/min7/hdim7/dim7, maj9/9/min9/11/13, sus2/sus4/7sus4 y ciertos bajos. No hay etiquetas explícitas con b9, #9, #11 o b13. Las seis cabezas de probabilidad no eliminan esa limitación del diccionario final.
- Entrega intervalos temporales; no proporciona automáticamente tempo, compás, primer tiempo, melodía, letra o partitura. La salida de probabilidades no es confianza calibrada del acorde final.
- El autor informa paridad numérica con Python en siete casos musicales de tres fuentes. Eso valida la implementación web en esos casos, no la corrección musical frente a oído/anotación independiente. Su caso repetido de cinco minutos tardó 32.30 s en un ensayo Chromium CPU/WASM: dato del autor, no medición nuestra ni garantía móvil.
- Solo está acreditada esa ruta desktop Chromium; Safari/iOS/Android, Workers y WebGPU necesitan pruebas propias. Cancelación cooperativa: CQT/HMM síncronos y una llamada ORT ya iniciada no se interrumpen a mitad. Un Promise no garantiza interfaz fluida. Hay límites numéricos conocidos en silencio, volumen extremo y ciertos impulsos.

## Chordotomy

Su analizador principal es Python/librosa y, opcionalmente, PyTorch + LV-Chordia + Beat This!. El visualizador HTML/JS reproduce, edita y reanaliza la armonía de una línea temporal ya calculada; no convierte todo su analizador de audio en una biblioteca web. Portar el conjunto sería un trabajo distinto.

Interesa como referencia para raíz/calidad/bajo editables, alternativas ordenadas (sin porcentajes ficticios), separar/unir segmentos, deshacer, procedencia manual, cambios de tonalidad, números romanos, dominantes secundarias y acordes prestados. No copiar una regla de un acorde por pulso que pierda anticipaciones, síncopas o cambios de medio tiempo.

Su propio código documenta que 9/11/13 se reducen en el motor a séptimas y que add9/minadd9 solo entran por edición. Su comparación local reduce E7(b9) a E7 y F#m11 a F#m7; esa puntuación no prueba que se reconozcan las extensiones. Los bancos Tiny AAM y GuitarSet no acreditan exactitud en mezclas profesionales de góspel/jazz. Las métricas de bajo e inversiones deben medirse con anotación independiente; no usar como verdad los límites o bajos que produjo el mismo analizador.

## Licencias y distribución

LV-Chordia/modelo declaran MIT; Chordotomy declara MIT. La ruta JS incluye además ISC de librosa, MIT de la adaptación FFT y del wrapper Soxr, y LGPL-2.1-or-later de libsoxr compilado. No tratar el conjunto como una sola licencia MIT. Antes de distribuir: inventario exacto de archivos, avisos/licencias, fuente correspondiente y ruta de reconstrucción/reemplazo aplicable al componente LGPL. No es una certificación legal de toda la cadena; hay que comprobar también los activos finales y sus versiones. Las licencias de modelos no conceden derechos sobre canciones/letras del repertorio.

Procesamiento en dispositivo evita la inferencia de audio en un servidor nuestro, pero permanecen alojamiento/descargas de activos, caché y pruebas de rendimiento. Descargar modelos no significa subir audio; alojar los activos en nuestro dominio y revisar peticiones es la opción propuesta. Offline real requiere gestionar caché y comprobarla.

## Propuesta de integración, posterior a aprobación

1. Prueba separada del producto, revisiones fijadas, licencias y activos verificables; sin cambiar por defecto el motor existente.
2. Modo «Análisis avanzado» con carga bajo demanda, progreso, cancelación y aislamiento en Worker si la ruta se valida. Revisar CSP de WASM y los archivos/headers del alojamiento. Comenzar con un hilo, sin depender de WebGPU o aislamiento entre orígenes para varios hilos.
3. Adaptar las etiquetas Harte sin confundir bajo en grado con nota absoluta: C:maj/3 corresponde a C/E, no a C/G. Conservar etiquetas originales, tiempo preciso, motor/versión y correcciones manuales.
4. Mantener detección de tempo/click separada del reconocimiento de acordes. Un modelo de acordes no alinea por sí solo el click. Conservar cambios dentro del pulso y permitir ajustar sus límites.
5. Mostrar resultados como sugerencias. Permitir escuchar, cambiar raíz/calidad/bajo, mover límites, separar/unir y deshacer. Preservar manuales al reanalizar. No inventar extensiones ausentes ni porcentajes de certeza.
6. Crear borrador del Chart Studio solo por acción del usuario, sin sobrescribir documentos. El alineamiento de acordes a sílabas necesita letra temporizada; no lo resuelve este modelo.
7. Exportar después MusicXML con compás, inicio de compás y mapa rítmico revisados: harmony/root/kind/bass/degree y posiciones en compases. Comprobar importación real en Sibelius y MuseScore. No equivale a transcribir notas, voicings o arreglo completo.

## Prueba musical propuesta

Diez grabaciones elegidas y anotadas por Edwin: dos worship sencillo, dos góspel, dos jazz, dos soul y dos funk. Referencia independiente con tiempos, raíz, calidad, bajo, extensiones y cambios de tonalidad; incluir silencios, anticipaciones, acordes cortos y grabación en vivo. Mantener algunos casos fuera del ajuste de reglas.

Comparar WLS actual, LV-Chordia web sin reducir vocabulario y Chordotomy con su posprocesamiento. Normalizar equivalencias enarmónicas sin borrar extensiones o bajos. Medir por separado raíz, calidad completa, bajo/inversiones, falsas extensiones, límites temporales, tramos sin acorde y tiempo de corrección humana. La puntuación global no debe ocultar fallos de alteraciones.

Medir arranque frío/caliente, descarga, RAM, duración de análisis, fluidez y cancelación en Chrome escritorio, Safari Mac, Safari iPhone/iPad y Chrome Android. Propuesta de utilidad: reducir al menos un 25% el tiempo de corrección frente al sistema actual, sin regresiones críticas de reproducción/edición. Es un criterio propuesto, no un resultado observado. No anunciar soporte móvil antes de medirlo.

## Pruebas realizadas y pendientes

WLS: 69/69 pruebas de regresión pasan en esta evaluación, sin cambios de runtime. Candidatos: lectura estática y comprobación del diccionario/manifiesto/cabecera de modelo; no instalación, ejecución de inferencias, prueba musical, benchmark ni validación de Sibelius. Estas pruebas quedan pendientes de aprobación y de las grabaciones de referencia.

## Fuentes primarias

- https://github.com/openmirlab/lv-chordia
- https://github.com/openmirlab/lv-chordia/blob/master/js/README.md
- https://github.com/openmirlab/lv-chordia/blob/master/js/index.js
- https://github.com/openmirlab/lv-chordia/blob/master/js/artifacts.js
- https://github.com/openmirlab/lv-chordia/blob/master/js/THIRD_PARTY_NOTICES.md
- https://huggingface.co/openmirlab/lv-chordia-onnx/resolve/30ca3b290eeed981539a6c8a757da18613972b21/chords.json
- https://github.com/zeikar/chordotomy/blob/main/docs/ARCHITECTURE.md
- https://github.com/zeikar/chordotomy/blob/main/src/chordotomy/chords.py
- https://github.com/zeikar/chordotomy/blob/main/docs/evaluation.md
- https://github.com/zeikar/chordotomy/blob/main/LICENSE
- https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/harmony/
