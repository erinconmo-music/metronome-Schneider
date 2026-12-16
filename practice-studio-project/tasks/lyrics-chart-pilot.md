# Piloto aislado · letra + acordes → Chart Studio

Versión 3.9.0-lyrics-pilot.1 · 2026-12-15. Rama `codex/lyrics-chart-pilot`. Base local `7b75d7e` del piloto armónico 3.8; ese worktree, sus datos y 3.7 permanecen intactos. URL local: http://127.0.0.1:4338/#practice. No es un despliegue online.

## Abrir y probar

1. Abrir `Iniciar piloto letra y acordes.command`. Instala un entorno separado en `~/Library/Caches/WLS-lyrics-venv`, dependencias fijadas, compila y abre el puerto 4338. Requisitos comprobados: macOS, Node/npm, Python 3.12 (`/opt/homebrew/bin/python3.12`). Requiere conexión para instalar dependencias, descargar modelo la primera vez y buscar referencias; ninguna cuenta/API privada.
2. Importar un audio propio/autorizado. Su análisis armónico del navegador funciona como antes. El almacenamiento IndexedDB del piloto tiene un nombre propio: no migra ni borra datos de otras versiones.
3. Abrir Chart Studio → **Letra + acordes · piloto**. Elegir idioma y **Transcribir canción**. El motor analiza el archivo completo hasta 30 minutos / 80 MB, con tiempos de palabras. El audio se envía únicamente al servidor de este Mac, no a LRCLIB/Hugging Face. Detener cancela el proceso. Si falla una descarga/modelo, el error se muestra, sin inventar texto ni activar un sustituto.
4. Abrir **Comparar con una letra online**, escribir título/artista y elegir una referencia LRCLIB. Solo esta consulta sale a internet. No se consulta Genius, LaCuerda ni páginas arbitrarias; no se incorporó el código del repositorio TXCJulian. La selección de versión es explícita.
5. Revisar original/propuesta. Los cambios se resaltan. **Usar transcripción original** descarta la referencia. Cada fragmento tiene un botón para escucharlo.
6. **Enviar a Chart Studio** añade páginas al final, conserva el documento previo y permite Deshacer. Espera al análisis armónico si sigue ejecutándose; si no hay acordes el botón indica que envía solo la letra. Importa los acordes actuales de la onda, incluidas correcciones y tiempos manuales, sin modificar la onda.
7. Editar texto/formato normalmente. Seleccionar una palabra con acorde y pulsar **Editar acorde**, o hacer doble clic. Un valor vacío quita el acorde; Deshacer restaura. PDF, TXT y Word siguen disponibles. Los acordes del documento se transportan con sus controles habituales; importar usa los acordes originales, sin aplicar dos veces el transporte de visualización.

Tras instalar, `npm run lyrics:pilot` arranca el servidor. `npm run lyrics:test` comprueba sus controles. `npm test` comprueba la aplicación. Cerrar Terminal detiene el motor. Para cambiar de puerto usar WLS_LYRICS_PORT y su URL correspondiente; el iniciador abre 4338.

## Política de comparación y límites

La grabación decide cantidad, orden, tiempos y repeticiones. El comparador busca ventanas de palabras en la referencia y propone solo sustituciones 1:1 con suficiente contexto y similitud ortográfica. No añade palabras, no elimina las reconocidas, no deduplica coros ni reemplaza improvisaciones por versos de estudio. Es deliberadamente conservador: errores grandes y palabras omitidas deben corregirse en el editor. No garantiza recuperar repeticiones que el ASR haya omitido.

Los acordes se asignan a la palabra reconocida más cercana dentro del fragmento; varios cambios en una misma palabra y pasajes instrumentales se conservan como anclajes adicionales. Es alineación temporal aproximada, no análisis de sílabas ni partitura rítmica. No se cuantiza por BPM ni se sobrescribe el chart automáticamente. Resultados que superan límites del documento se rechazan sin truncar ni sustituir páginas.

Un porcentaje de coincidencia con una referencia no equivale a precisión del ASR ni acredita la versión. La referencia y el modelo se registran en el respaldo del chart; la vista de comparación y transcripción cruda se mantienen solo en la sesión. El original de audio pertenece a la biblioteca local del navegador; la copia temporal de procesamiento se elimina al terminar, fallar o cancelar. El último resultado del servidor queda en memoria hasta otra tarea, reinicio o expiración de una hora al consultar.

## Motor y dependencias

- faster-whisper 1.2.1 (MIT), API oficial de tiempos por palabra. Modelo multilingüe `Systran/faster-whisper-small`, revisión `536b0662742c02347bc0e980a01041f333bce120`, descargado desde Hugging Face y guardado en `~/Library/Caches/WLS-lyrics-models`.
- CPU/int8; no requiere CUDA, claves o separación de stems. VAD desactivado para no aplicar un filtro de habla que pueda recortar voz cantada; no usa la referencia como prompt. No se aplica deduplicación de transcripciones.
- Python y transitivas fijadas en `tools/lyrics-requirements.txt`; no se incluyen entornos/modelos/audio en Git. Fuentes/licencias: https://github.com/SYSTRAN/faster-whisper · https://huggingface.co/Systran/faster-whisper-small · https://lrclib.net/docs . La licencia MIT del código no otorga derechos de redistribución de letras externas.

## Fronteras y riesgos

Servicio ligado exclusivamente a 127.0.0.1; Host exacto, Origin y token efímero en mutaciones, sin CORS. Una tarea simultánea, límite de carga/duración/ejecución, sin URLs arbitrarias ni rutas de audio proporcionadas por el navegador. Los originales temporales y títulos no se registran. El servidor sirve solo dist y rechaza escapes de rutas. El HTML externo nunca entra al editor: datos normalizados/textContent y URLs de referencia generadas desde identificadores numéricos.

No exponer este servidor con un túnel ni usarlo como backend comercial: no tiene autenticación/colas/cuotas multiusuario. Para online necesita una API autenticada, aislamiento de trabajos/usuarios, límites de recursos, recepción/borrado seguro y configuración de alojamiento. Letras para catálogo/venta requieren fuentes y permisos apropiados; este piloto no publica ni vende letras automáticamente.

## Verificación y pendientes

La inferencia real con voz hablada sintetizada en español procesó 12,72 s, 5 fragmentos, 34 palabras y seis apariciones de «Grande». Se conservaron repeticiones y tiempos en la comparación y cuatro acordes al generar el documento. Es una prueba de ejecución, no una medición de precisión en canto.

En navegador real: carga WAV, transcripción local, búsqueda LRCLIB real, selección de referencia distinta y envío al editor sin cambiar las frases/repeticiones. AIFF del fixture no fue aceptado por el navegador; WAV PCM sí. No se cambió la compatibilidad de importación del navegador para ocultar ese límite.

Pendiente medir con canciones cantadas de worship en español, coros/voz con instrumentos, versiones en vivo, improvisaciones, finales y repeticiones; corpus anotado por Edwin. Validación móvil/Safari/micrófono permanece pendiente; esta versión no transcribe desde un teléfono sin acceso a un motor online propio. Los pendientes Supabase/Gumroad/HTTPS anteriores siguen abiertos.

Comprobaciones ejecutadas: `npm test`97/97; pruebas focalizadas posteriores14/14 (importación, edición, deshacer, regresión del editor); `python3 -m unittest discover -s tests -p 'lyrics_*.py'`4/4; `pip check`sin conflictos; `pip-audit`23dependencias fijadas,0vulnerabilidades conocidas; `git diff --check`sin errores. El build final y la verificación de grafo/sincronización se registran en su evidencia de cierre.

Graphify3.9: reconstrucción AST/semántica y manifiesto/hashes; evidencia verificable en `graphify-out/reindex-3.9-lyrics-pilot-status.json`, que determina conteos, fronteras y resultado de este cierre. El grafo3.8 se conserva como histórico.

Prueba adicional2026-12-16: mezcla cantada completa de345,678s,51fragmentos y270palabras, última palabra reconocida hasta345,64s. El motor asignó algunas palabras fuera del fragmento grueso (máximo observado600ms por delante): se expanden12contenedores sin alterar tiempos de palabras. Referencia LRCLIB del mismo intérprete (id12104208, duración349s) dio coincidencia textual69,3% y5sustituciones propuestas; mantiene número, orden y tiempos de todas las palabras reconocidas. Esa coincidencia no mide precisión. Test añadido reproduce el desfase y valida rechazo de tiempos negativos. Edición, eliminación y deshacer de un acorde importado verificados en navegador mediante diálogo HTML; contraste de textos corregido.

Cierre de navegador con la mezcla cantada: búsqueda y selección del mismo intérprete en LRCLIB,270palabras originales/270propuestas,5correcciones resaltadas; importación al chart en4páginas con149anclajes de acordes de la onda. Documento editable, fuente de referencia visible y sin sustituir páginas previas.
