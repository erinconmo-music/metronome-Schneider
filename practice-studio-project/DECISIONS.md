# Decisiones técnicas · worshipStudioLab

Actualizado: 2026-12-09. Las decisiones históricas aquí resumidas se apoyan en el código 3.7 y sus notas de release; no acreditan despliegue ni integración real.

## D01 · Continuidad persistente (2026-12-09)

Se adopta el protocolo del usuario en AGENTS.md. STATUS y TASKS son el punto de entrada; DECISIONS conserva motivos y CHANGELOG el historial de cambios. Se registran pruebas, incertidumbres y dependencias externas. Un agente no debe depender del chat ni repetir tareas cerradas. Las notas antiguas en `tasks/` siguen como evidencia histórica.

## D02 · Supabase para la preparación online (3.7)

Se mantiene la web estática y se usa Auth, PostgreSQL/RLS y Storage privado para cuentas y catálogo remoto. Motivo: persistencia sin depender del Mac, con autorización en el servidor. Consecuencia: hacen falta proyecto, configuración y pruebas del proveedor; el SQL local no acredita integración activa. Referencia: `tasks/admin-online.md`.

## D03 · Identidad y permisos separados (3.7)

Correo OTP y Google PKCE opcional mediante SDK oficial Supabase JS 2.120.0; SDK servido por el propio build y cargado como script clásico. Se comprueba el rol en la base de datos. El primer administrador se asigna por UUID de Auth desde el propietario. Los miembros no cambian roles/planes propios. La sesión por pestaña usa sessionStorage; los JWT ya emitidos mantienen su caducidad, por lo que la revocación de operaciones depende de RLS.

## D04 · Catálogo público y archivos de pago (3.6/3.7)

Se separan datos privados y proyección pública. Los originales de pago no se publican; solo muestras y enlaces Gumroad. Storage es privado, con URLs firmadas de 60 segundos renovadas al abrir documentos. Una retirada no borra copias descargadas ni revoca instantáneamente una URL vigente. Un material antes publicado gratis no se convierte en privado de pago.

## D05 · Datos personales y cobros (3.7)

Audio, charts personales y listas permanecen en el dispositivo. La identidad separa el almacenamiento local por usuario; no sincroniza archivos. Prueba/Full de interfaz se comprueban al cargar, sin presentarlos como DRM. Gumroad sigue siendo checkout y entrega externos; no activa Full automáticamente. La migración entre dominios y los webhooks son tareas explícitas.

## D06 · Sincronización documental acotada (2026-12-09)

El remoto verificado contiene `practice-studio-project/` para fuente y `practice-studio/` para publicación. Esta tarea añade únicamente los cinco documentos de continuidad a una rama nueva basada en el main remoto, conservando el árbol existente. No conecta el repositorio local a una raíz incompatible ni publica todo su historial. El fuente 3.6/3.7 se sincronizará en otra tarea, con comparación y revisión explícitas. No se mezclan instrucciones/documentación con un despliegue de producción.

## D07 · Evidencia de índices (2026-12-09)

Graphify conserva un índice comprobado del código 3.7; los nuevos documentos requieren actualización posterior. codebase-memory falló por coordinación de su proceso local. Hasta reparar y verificar frescura/cobertura, se leen fuentes directamente y se declara el límite. No se sustituyen resultados de pruebas por afirmaciones del grafo.


## D08 · Sincronización funcional en rama protegida por comparación (2026-12-09)

Se usa la rama de continuidad como base del fuente 3.7 y se publica en una rama nueva `codex/sync-functional-3-7`. Antes de escribir se compara cada archivo local modificado desde `20127e2` con la versión base y el archivo remoto: remoto igual a base permite aplicar el cambio; remoto igual a local no se toca; divergencias se deben resolver antes de subir. Resultado: 44 cambios funcionales sin conflictos y documentos de continuidad ya idénticos.

La escritura crea un árbol sobre el árbol remoto existente, un commit y una rama nueva mediante el conector GitHub; conserva rutas externas al fuente y el modo ejecutable del iniciador. Se verifica cada archivo descargando el commit remoto. No se fuerza ninguna referencia ni se cambia main. Motivo: las raíces local/remota tienen estructuras distintas y un push directo del repositorio local sería incorrecto.

La copia combinada del remoto más los cambios aprobados es la que se prueba: 69 tests, build y auditoría de producción correctos. Se abre PR #1 como borrador porque Supabase/SMTP/Google y las pruebas contra servicios reales permanecen pendientes. Sincronización, merge y despliegue son estados separados.

## D09 · Evaluar antes de integrar LV-Chordia (2026-12-14)

Se propone LV-Chordia JS como candidato de análisis avanzado opcional, y Chordotomy como referencia de edición/armonía y comparador con posprocesamiento. Su motor neuronal usa LV-Chordia; no son dos modelos independientes. El diccionario JS tiene 301 estados (25 por raíz más N), sin alteraciones b9/#9/#11/b13 explícitas. La precisión en góspel/jazz y soporte móvil no están acreditados por nuestra evaluación. Se conservan motor ligero, datos manuales y click separados; aprobación y prueba musical preceden a cualquier integración. MusicXML será un exportador adicional, no una capacidad automática del modelo. Ver informe técnico para versiones, licencias y prueba propuesta.

## D10 · Sustitución aprobada en piloto aislado (2026-12-14)

La nueva instrucción de Edwin sustituye D09 respecto al motor: en 3.8 LV-Chordia es el único reconocedor y se elimina el clasificador armónico anterior, sin fallback/selector. Se conservan cálculo de BPM, click y chart manual porque no son ese reconocedor. Se desarrolla en otro worktree/rama, puerto y base local para no alterar 3.7 ni datos originales. La autorización no equivale a merge ni publicación comercial.

## D11 · Tiempo real, edición conservada y densidad (2026-12-14)

Se conservan tiempos subpulso del decoder y etiquetas N, sin cuantizarlos al BPM estimado. La conversión Harte calcula bajos reales y no inventa alteraciones ausentes del vocabulario. La tonalidad se infiere de acordes ponderados, no se atribuye a una salida del modelo. No se publican porcentajes de confianza no calibrados. Overview+detalle en canvas y lista paginada evitan un DOM por cada acorde de una canción larga. Una corrección conserva la línea temporal completa en futuros reanálisis del mismo audio y lo informa; el documento manual no se reemplaza. La detección original de cada acorde queda disponible para restaurar.

## D12 · Artefactos verificados y límite de redistribución (2026-12-14)

Se fija revisión de fuente, modelo, 301 estados, 100 tablas DSP, ORT y Soxr. Build descarga/cachea y verifica hashes; sirve modelo y WASM desde el mismo origen, sin enviar PCM a APIs. Los binarios quedan fuera de Git. La fuente histórica de libsoxr que identifica el wrapper no está disponible en los remotos probados; por tanto no se declara verificada su fuente correspondiente/rebuild ni despejada la redistribución pública. La entrega es un piloto local; ese punto es un bloqueo de publicación de binarios, además de los pendientes comerciales existentes.

## D13 · Rama de piloto y fuentes vendorizadas (2026-12-14)

Se sincroniza únicamente `practice-studio-project/` en `codex/lv-chordia-pilot`, con base remota fe179ac y sin modificar main ni la revisión 3.7. Comparación de tres versiones: 55 archivos funcionales/documentales, 0 conflictos; lectura de vuelta 55/55 idénticos. Artefactos, audio y secretos permanecen excluidos. `.gitattributes` desactiva chequeos de whitespace solo en el directorio vendorizado: conserva exactamente el parche y el script upstream, que contienen dos líneas vacías al final. No se cambia su contenido para hacer pasar el checker del código propio.

## D14 · Reemplazo verificable de libsoxr (2026-12-14)

Sustituye el bloqueo D12: no se recupera el gitlink histórico, se retira el runtime de registro y se recompila la fuente oficial 945b592b70470e29f917f4de89b4281fbbd540c0 con Emscripten 3.1.74. Archivo fuente verificado por SHA256, parche y glue MIT preservados, dependencias de compilación fijadas. Dos ejecuciones frescas de tools/rebuild-soxr.mjs producen el mismo SHA256; 20 casos PCM coinciden bit a bit con el runtime anterior. La aplicación distribuye fuente íntegra y modificaciones junto al WASM sustituible y sus licencias, sin atribuir la autoría de terceros a WLS. No constituye certificación legal general del producto.

## D15 · Armonía sobre la onda y sensibilidad (2026-12-14)

La onda principal es la superficie primaria de acordes: canvas usa tiempos reales y comparte zoom/cursor; lectura actual/siguiente y formulario inline evitan una ventana obligatoria. Se conserva lista completa para detalle, navegación accesible y correcciones avanzadas. No se crea un nodo DOM por acorde. La estabilidad modifica la penalización del decoder con default 30 idéntico upstream; cambiarla reanaliza. Las correcciones manuales conservan toda la línea temporal (D11), por lo que pueden prevalecer al reanalizar. No se amplía el diccionario de 301 estados ni se promete precisión en alteraciones jazz/funk.

## D16 · Documento manual y audio de herramientas (2026-12-14)

Chart Studio usa runs de texto con tamaños 8–48pt y colores hex normalizados; editor y Word conservan estilos, con interlineado simple. Se eliminan anclajes nuevos +Acorde y letras online; anclajes históricos se leen sin pérdida. El piano usa muestras acústicas CC BY 3.0 verificadas por hash, servidas del mismo origen y con atribución, sin sintetizador disfrazado como piano. Click tiene nivel PCM propio y la canción gain propio antes de la cadena temporal compartida, conservando sincronía sin atenuar click al bajar canción. Registro vocal deja un único propietario de apertura (router) para evitar la carrera que devolvía a Practicar.

## D17 · Nodos temporales de audio y persistencia (2026-12-15)

Los nodos se pintan en canvas y usan hit-test, sin generar un DOM por acorde. Arrastre usa desplazamiento en segundos originales y Ctrl/Meta reduce escala a 1/10, independiente de la velocidad de reproducción. Inicio y final vecino contiguo se ajustan juntos con mínimo 20ms para impedir cruces/solapamientos. Inserción divide el tramo actual. timingEdited/manual y tiempos originales se normalizan en respaldos y activan la conservación del timeline completo tras reanálisis (D11). Cancelar/lost capture revierte; selección se invalida al reemplazar el array externamente, evitando editar índices desplazados por inserción. Controles numéricos/botones y teclado cubren táctil/accesibilidad.

## D18 · Piano de referencia y contraste (2026-12-15)

Registro vocal reutiliza PianoSampler y fuentes acústicas verificadas/atribuidas de D16; no usa seno. Piano siempre visible con geometría blanca/negra, octava seleccionable y pausa temporal de captura al escucharlo. Nueva marca conserva fondo oscuro con texto blanco; se excluye de selectores genéricos :not(#dialog) cuyo peso de especificidad anulaba colores locales.

## D19 · Modos y herramientas jazz separadas de inferencia (2026-12-15)

Se generan21modos desde tres escalas madres; armonización por terceras con tríadas/séptimas y tipos reproducibles del constructor. Se conservan booleanos major/minor para compatibilidad. En alterada la tónica se trata como dominante I7alt (voicing ilustrativo sinquinta), no como tríada disminuida en la opción séptimas. La ortografía de sus notas evita Fb para la tercera mayor E en C. Herramientas manuales no atribuyen extensiones nuevas al modelo ONNX de301estados.

## D20 · Ajuste global hacia adelante y eliminación real (2026-12-15)

El ajuste250ms es explícito sobre la canción seleccionada, no automático sobre librerías ni sobre correcciones futuras. Vista previa muestra tiempos sin modificar datos; aplicar cambia inicios/finales contiguos; deshacer requiere identidad exacta del timeline aplicado para no borrar ediciones posteriores. Ataques se estiman en envolvente RMS de10ms y crecimiento de energía; se busca solo después del inicio y dentro de ventana, sin prometer que un transitorio sea acorde. No se retrocede ni cruzan vecinos. Eliminación deja hueco temporal en lugar de extender una etiqueta vecina; manualTimeline protege el caso vacío tras reanálisis. Se retira estabilidad porque el usuario no la considera útil, fijando decoder original sin backend alternativo.

## D21 · Admin visible y catálogo local coherente (2026-12-15)

Desde loopback Biblioteca enlaza adminlocal4313. Este servidor utiliza fuente y dist del worktree real. El preview4328 debe servir el mismo dist para que una publicación local aparezca inmediatamente, conservando API y protección CSRF en4313. En producción el acceso sigue /account.html → /admin/, condicionado a rol/RLS y configuración. No se muestra autenticación como activa ni se publica material sin acción editorial del propietario.

## D22 · Piloto letra+acordes separado (2026-12-15)

Autorizado un piloto independiente de3.8: rama codex/lyrics-chart-pilot, puerto4338 y nombres IndexedDB propios. faster-whisper1.2.1/Whisper-small multilingüe fijados, CPU/int8 y tiempos de palabras. Sin stems ni API privada; audio solo en loopback, modelo descargado al caché. Motor separado de la inferencia armónica ONNX del navegador. No se despliega ni sustituye la versión vigente.

## D23 · Grabación como fuente de orden (2026-12-15)

Referencia LRCLIB elegida explícitamente por título/artista; correcciones1:1 con anclas/contexto y similitud ortográfica. No insertar ni borrar palabras reconocidas, no deduplicar versos ni imponer estructura de estudio a una interpretación en vivo. Puede dejar errores/omisiones; el porcentaje mostrado mide coincidencia textual, no precisión. La referencia no condiciona el ASR. Se evita el reemplazo agresivo del repositorio investigado y no se incorpora su código.

## D24 · Importación reversible y frontera de servicio (2026-12-15)

Texto+acordes actuales se añaden al documento con historial real y procedencia, sin tocar páginas previas ni onda. Acordes se aproximan a palabras temporizadas, conservando cambios adicionales/instrumentales; no se afirma alineación silábica. Límite combinado se comprueba antes de añadir, sin truncar. Solo datos normalizados, no HTML online. Servicio local exige Host/Origin/token efímero, una tarea, límites, cancelación/subproceso y borrado temporal. No se expone online sin autenticación/aislamiento/cuotas.

## D25 · Tiempos de palabras y fragmentos ASR (2026-12-16)

Una mezcla cantada real produjo palabras hasta600ms antes del inicio grueso de su fragmento. Rechazarlas hacía fallar el resultado completo aunque sus tiempos eran válidos. Se validan dominio0–1800s, fin no anterior al inicio y orden de palabras; el contenedor se amplía al primer inicio/último fin de palabra, preservando exactamente sus tiempos y repeticiones. No se cuantizan ni se inventan posiciones. Prueba de regresión reproduce el desfase observado y rechaza tiempos negativos. El fallo fue corregido antes de sincronizar el piloto.

## D26 · Reconocimiento visible e inicialización (2026-12-16)

No se cambia el modelo: reanálisis real sí produjo151intervalos y el mensaje ocultaba acordes si no había BPM. Se cuentan acordes noN por separado y se mueve el estado a la onda. autoStart recupera audio importado antes de conectar el controlador; caché sin array se invalida. Watchdog10min y guardia de serial/pista evitan atasco indefinido o cancelar otra canción por un rechazo tardío. Se preservan decisiones musicales manuales.

## D27 · Un acceso al estudio y formulario semántico (2026-12-16)

Abrir estudio conserva el origen/edición actuales; Mi cuenta lleva a la cuenta con registro/ingreso y Google opcional. Se retiran los diálogos comerciales inactivos, no Auth ni las ediciones internas. El servicio usa ruta services con navegación pública y fieldsets para entrega/canción/equipo. Solicitud sigue siendo resumen local hasta habilitar canales/cobro; no se simula un envío.

## D28 · Altura, escritura y contexto son datos distintos (2026-12-16)

La inferencia conserva sus etiquetas originales; chart-format centraliza presentación de raíz/bajo según escala mayor/menor y sensible elevada. Tonal se investigó como referencia pública; no hace falta añadir un bundle para este alcance. Nombres comunes con bemoles sustituyen la preferencia absoluta por sostenidos; la tonalidad manual siempre manda. Sufijos jazz no se reinterpretan. No es un sistema de modulación ni análisis funcional; un contexto global puede ser ambiguo.

## D29 · Documento editable y proyecciones sin pérdida (2026-12-16)

Una sílaba seleccionada se envuelve como anclaje con acorde fuente; al editar durante transposición se invierte el desplazamiento antes de guardar. Letra y secuencia profesional se derivan del mismo documento y nunca sustituyen su contenido. Tiempos permanecen en el análisis, no como texto del chart. Instrumentales se agrupan horizontalmente sin fabricar barras de compás. Catálogo/PDF editorial es un flujo aparte. Favoritos locales se separan por biblioteca/cuenta online y no conceden permisos ni sincronización remota.

## D30 · Tiempo1 como ancla de fase, no estimador de BPM (2026-12-16)

Marcador de tipo downbeat conserva posición e identidad en normalización/respaldo/arrastre; el render del click referencia su acento y fase antes de filtrar eventos fuera de pista. Subdividir no acorta el compás. Marca única no identifica BPM/métrica: estos siguen medidos o elegidos, con explicación visible. Análisis armónico y fuente de audio no se modifican por esta marca.

## D31 · Acorde interactivo y proyección vinculada (2026-12-16)

Un pseudo-elemento visual no es un control fiable de edición. La etiqueta pasa a nodo real de presentación no editable, con interacción propia, sin cambiar el esquema de texto/acorde fuente. readPage ignora ese nodo y los controles de página. La proyección profesional abre edición del anclaje original por posición; las repeticiones no se deduplican. Se mantiene altura fuente y conversión inversa de la transposición al editar. Tiptap/ProseMirror queda recomendado como base futura; esta corrección no migra el motor ni añade dependencias. Guardar un acorde espera a la transacción local antes de cerrar; la escritura captura la pista antes de esperar para no guardar datos de otra pista. Un cromatismo escrito explícitamente conserva su enarmonía a desplazamiento0, mientras las notas diatónicas siguen el contexto elegido.

## D32 · Eliminar páginas sin eliminar música (2026-12-16)

Vacía significa sin texto significativo, ignorando espacios/saltos/ZWSP/BOM, y sin ningún acorde. La eliminación individual o en lote conserva al menos una página y registra un único snapshot de historial para deshacer. No se elimina automáticamente al importar o escribir. Controles visibles son solo UI, no texto guardado/exportado. PDFs comerciales y fragmentos MusicXML no se eliminan mediante esta función.
