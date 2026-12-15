> Documento histórico del piloto 3.8.0-pilot.1. Estado vigente: [3.8.0-pilot.2](release-3.8-pilot2.md). El bloqueo histórico de libsoxr descrito abajo fue resuelto por sustitución/rebuild, no por recuperación del gitlink.

# Piloto LV-Chordia · WLS 3.8.0-pilot.1

Fecha: 2026-12-14 (America/Bogota). Autorización: versión separada, reemplazar el identificador anterior, aviso de posibles errores y visualización de muchos cambios. No se publica ni fusiona producción.

## Ubicación y arranque

Worktree: `/Volumes/Acordivo T7/Codex/Worktrees/lv-chordia-pilot/wls`, rama `codex/lv-chordia-pilot`, base local `484f7a5`.

Abrir `Iniciar WorshipStudioLab.command`, o `npm ci --ignore-scripts` y `npm run pilot`. Requiere Node 22+, Python 3, conexión en la primera compilación para descargar artefactos públicos verificados. Después se reutiliza `.data/lv-assets`. URL local: http://127.0.0.1:4328/#practice. El servidor solo escucha en loopback. No es una publicación en Internet. El original 3.7 permanece en su rama y ruta original.

Se usa otra base IndexedDB (`wls-lv-pilot-*`) y puerto; los audios del estudio anterior no se migran ni borran. La edición online sigue dependiendo de Supabase propio; este piloto se prueba en evaluación local.

## Implementación

- LV-Chordia es el único reconocedor armónico. Se retiraron FFT, plantillas, clasificador y analyzeHarmony anteriores. El estimador de tempo por ataques se conserva como subsistema independiente; LV no entrega BPM ni tonalidad. La tonalidad se estima a partir de duración y notas de los acordes reconocidos.
- Fuente JS MIT copiado sin modificar de `openmirlab/lv-chordia@91f77c5f829cf5839b7a28af84728153eebd7a53`. ONNX/DSP/diccionario fijados en revisión HF `30ca3b290eeed981539a6c8a757da18613972b21`; SHA-256 para modelo, diccionario, manifiesto y los 100 pares DSP. Build comprueba que los 301 estados tienen conversión de etiqueta válida.
- ORT Web 1.23.2, WebAssembly SIMD, un hilo en Worker de módulo. Sin WebGPU, proxy blob ni aislamiento COOP/COEP requerido. Audio mono preparado a 22050 Hz con OfflineAudioContext; mezcla real de canales, límites 0,5 s–30 min y muestras finitas. El audio y PCM no se envían al exterior.
- Modelo 9.595.856 bytes; ORT WASM 11.905.541 bytes; Soxr WASM 99.386 bytes; DSP unos 4 MB. El build sirve los archivos desde el mismo origen. El cliente los necesita para inferencia, pero no paga cómputo de servidor; alojamiento/banda siguen teniendo costo/cuota.
- Sin fallback armónico: fallar muestra error y reintento, no selecciona el motor retirado. Se puede detener la tarea; cambiar de canción descarta respuestas antiguas. HTTPS o localhost para Web Crypto, AudioWorklet y WASM. CSP específica permite `wasm-unsafe-eval`, conserva script y worker propios.
- No se fuerzan los cambios a pulsos. Se conserva precisión de las etiquetas originales, inversiones y extensiones disponibles. N significa sin acorde reconocido. No se inventa un porcentaje de confianza a partir de las seis cabezas probabilísticas.
- Visualización: mapa completo, detalle de 6/12/24/48 s, acorde actual y próximo, seguir reproducción, búsqueda y lista de 25 cambios por página. Canvas evita miles de etiquetas DOM. La lista y el rango ofrecen navegación por teclado. Reloj visible minuto/segundo; precisión interna intacta.
- Corregir, deshacer (50 operaciones) y restaurar detección; los resultados corregidos persisten. Al reanalizar el mismo audio se conserva completa la línea temporal si contiene correcciones, y se informa. El chart manual no se sobrescribe.
- Acceso visible bajo la onda y desde Chart Studio. Aviso permanente: «Acordes estimados por IA. Puede confundir acordes, bajos y tiempos de cambio. Escucha y corrige antes de usar o compartir el chart.»
- Corrección incidental necesaria: `#empty-wave .empty-actions` vuelve a recibir eventos de puntero; la capa anterior interceptaba Importar/Probar ejercicio.

## Investigación de visualización

Se toman patrones de navegación, sin copiar diseños o activos:

- [Sonic Visualiser](https://www.sonicvisualiser.org/doc/reference/3.0/en/): regiones alineadas temporalmente, overview y zoom sincronizado.
- [Chordify Desktop](https://support.chordify.net/hc/en-us/articles/360002148497-How-to-use-Chordify-on-Desktop): acorde actual destacado y separación entre seguimiento y resumen.

Decisión: una cuadrícula por compases exigiría BPM y compás fiables; un audio en vivo puede variar tempo. Esta primera versión usa segundos reales y no fabrica barras ni cuantiza inversiones. Los segmentos cortos siguen accesibles aunque su nombre no quepa sobre el canvas.

## Pruebas y evidencia

- Suite completa: 75/75 Node/DOM/SQL embebido, incluyendo cancelación, aislamiento de resultados, fuente antigua invalidada, correcciones, downmix/resampling y 10.000 cambios con solo 25 filas DOM. Nueva pasada dirigida posterior a normalización: 15/15.
- Build real correcto; verifica los 301 estados y todos los artefactos. Auditoría npm producción: 0 vulnerabilidades conocidas. Copia combinada del remoto + piloto: npm ci --ignore-scripts, 75/75 pruebas, build y audit de producción correctos (75 tests en 1,37 s sobre disco interno).
- Navegador real IAB: se importó un WAV original sintético generado por `node tools/generate-pilot-fixture.mjs` (48 kHz, 48 s, 90 BPM, 8 armonías). Web Audio decodificó a 44,1 kHz y el preparador entregó 22,05 kHz. Se ejecutaron los modelos ONNX y el decoder reales, sin mocks ni audio subido a una API.
- Resultado observado: 90,01 BPM, C, 9 segmentos incluyendo N inicial; C, Fmaj7, G7, Am7, Dm7, G7, C/E, Cmaj7. Fmaj7 en lugar del F del fixture es un error real. Esta prueba acredita ejecución, no precisión sobre canciones comerciales.
- UI: se corrigió Fmaj7→F, se deshizo y se repitió la corrección. La cifra grande se actualiza; reanálisis real terminó con «correcciones conservadas». Reproducir/Pausar avanzó el reloj de 0:06 a 0:10. Recuperar biblioteca tras recarga funciona.
- Anchos 390, 768 y 1280: scrollWidth == clientWidth del revisor. Capturas locales en `.data/lv-browser-*.jpg`, excluidas de Git. Contraste del disclaimer se corrigió al detectar estilos heredados de diálogos oscuros.
- Pendiente: Safari/iPad y Android físicos, audio de 5–30 minutos, equipos de memoria limitada, corpus de 10 canciones anotadas por Edwin. Plantilla `tasks/lv-chordia-benchmark.csv`. No se han ejecutado esas diez canciones ni se anuncia precisión profesional.

## Licencias y publicación

Las licencias MIT/ISC/LGPL y fuentes se distinguen en `src/vendor/lv-chordia/`. El modelo, WASM y DSP descargados no se incluyen en Git.

**Pendiente real antes de redistribuir públicamente los binarios:** la revisión histórica de libsoxr a la que apunta el wrapper no pudo recuperarse del remoto original ni del mirror. No se ha verificado el código fuente correspondiente completo ni una recompilación del WASM. Véase `src/vendor/lv-chordia/source/README.md`. Resolverlo con fuente verificable/rebuild y pruebas de paridad antes de publicar los binarios; los avisos por sí solos no se presentan como cierre de esa obligación. Esto no impide la prueba local autorizada, pero no se declara listo el despliegue comercial.

La exportación de armonía detectada a MusicXML, la transcripción de letra y una evaluación comparativa profesional no forman parte de esta entrega. La importación XML y las exportaciones del documento manual existentes se conservan. Los pendientes de Supabase, Google, pagos, dominio y cuentas reales de la versión 3.7 siguen abiertos.

## Cierre de diseño

Revisión independiente de la extensión con contexto nuevo: disposición **ship**, sin correcciones materiales pendientes. Se usó un revisor general alternativo porque este entorno no ofrece el rol específico de la skill. Alcance: identidad heredada, brief funcional, fuentes y capturas; no aprobación de toda la app ni de publicación comercial. Se corrigieron primero las capturas móviles/tablet con padding negro del navegador y se repitió la revisión completa. No se generó ni se inventó un comp o tarjeta de referencia para esta extensión del sistema existente.

## GitHub e índice de cierre

Commit funcional local `29d6892b3c8f32f22ee0d29858455912172e44b6`, remoto `6328bce5b8e307070e8cbf82532052b68712e521`, rama `codex/lv-chordia-pilot`. Se conserva toda la raíz remota sobre fe179ac; solo cambia `practice-studio-project/`. Comparación base/local/remoto sin conflictos; 55/55 archivos leídos del commit remoto e idénticos, modo 100755 del iniciador conservado. Main comprobado intacto en 026e1ccf. Cierre documental posterior por fast-forward con SHA esperada, sin forzar referencias.

codebase-memory: reindexación real del nuevo worktree, 797 nodos / 2301 relaciones, generación 2026-12-15T01:20:43Z (UTC; fecha de trabajo local 2026-12-14). Cobertura actual de harmony-review, analysis-controller, song-analysis-worker, validation y lv-chord-adapter: metadata_match. Los archivos excluidos se leen directamente; un índice no sustituye pruebas. Graphify se mantiene como pendiente específico de esta rama (LV09), no se afirma reindexado.

`git diff --check`: limpio para código propio; fuentes vendorizadas se preservan byte a byte con excepción de whitespace acotada en .gitattributes. Dos líneas vacías upstream se conservan intencionalmente.
