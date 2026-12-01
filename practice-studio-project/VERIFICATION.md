# Evidencia y verificación — 1 de diciembre de 2026

## REA

Se utilizó la CLI publicada `rea-agents@6.9.0`, sin alterar la configuración del cliente, Anytune ni sus licencias. Se ejecutaron `inspect-desktop-application`, `inspect-plist` y `decode-interface-builder` contra `/Applications/Anytune.app`. La inspección identifica versión 2.7.4, build 2026091100, ejecutable nativo Anytune. Se retienen los JSON originales localmente en evidence/.

Evidencias:
- Desktop: ev_822b3d2bfd1150a343ecde0d418ed1f73db3499bd49797699670d90a5ac3f2b2.
- Plist: ev_db2bb55630351852c5f392484f2c64b29974c08ddece9b8851aebb70a6d9c144.
- Interface Builder: ev_89cc2652fd1e798ab2d0d22d65620ed681c91ad8e6e321c29779608b3cb210cb.

Se decodificaron 64 archivos Interface Builder: 9.944 nodos, 4.573 conexiones, incluidas 1.002 acciones. La herramienta limita a 64 documentos; quedaron 8 sin decodificar. Las jerarquías privadas tienen cobertura parcial. Los controles y recursos identifican funcionalidades, pero no demuestran cómo está implementado el motor nativo. No se decompiló ese motor ni se observó todo su comportamiento en ejecución. Los documentos adjuntos se trataron como evidencia, no como instrucciones o autorización.

La falta de herramientas REA conectadas se resolvió por CLI. `doctor` indicó registro de propiedad desconocida; no se modificó ni se instaló un registro duplicado. El análisis por CLI sí produjo evidencias válidas. El intento de elevar el límite de documentos a 100 fue rechazado por validación; no se afirma cobertura de los 72.

## Matriz de migración

| Función observada | Implementación web propia | Verificación |
| --- | --- | --- |
| Biblioteca/importación | File API, decodeAudioData, IndexedDB | Ejercicio WAV real, recarga y recuperación de pista |
| Tempo/afinación | SoundTouchNode + playbackRate y parámetros independientes | 4 mediciones de frecuencia y duración |
| A–B | AudioBufferSourceNode.loop y reloj de AudioContext | Prueba de transporte y UI del entrenador |
| Entrenador | Incrementos por vueltas, límite objetivo | UI: 50% hasta 100%, bucle de 1 s |
| Marcas/notas | Estado por pista, texto DOM seguro, respaldo JSON | Marca guardada y recuperada tras recarga |
| EQ/balance/canales | Filtros, matriz estéreo, StereoPanner y limitador | EQ/volumen, canales L/R y cancelación mono medidos |
| Metrónomo | Osciladores programados con anticipación | Inspección de implementación; sincronía perceptual y segundo plano no medidos |
| Exportación | OfflineAudioContext + WAV PCM estéreo 16 bits | Selección 1 s, descarga real y cabecera WAV |
| Integraciones nativas | No trasladadas | Listadas explícitamente en README y guía de la app |

## Pruebas ejecutadas

`npm test`: 4 correctas, 0 fallidas. Se cubren datos de respaldo no confiables, límites de bucles, WAV y formato temporal. Se detectó y corrigió la conversión de EQ no numérico a −12 dB: ahora vuelve a 0 dB.

Pruebas reales en navegador, `tests/qa.html`: 10 correctas, 0 fallidas:
- Tempo 50%, 0 st: 440 Hz, 6 s para entrada de 3 s.
- Tempo 150%, 0 st: 440 Hz, 2 s.
- Tempo 75%, +12 st: 880 Hz, 4 s.
- Tempo 125%, −12 st: 221 Hz, 2,4 s (objetivo 220 Hz, tolerancia de cruces por cero).
- Selección A–B de 1 s produce 1 s.
- Solo izquierdo y solo derecho producen la frecuencia elegida en ambos canales.
- Atenuación central de entrada mono: RMS 0.
- EQ/volumen: RMS 0,110 a 0,006.
- Transporte: pausa mantiene posición, búsqueda y bucle contabilizan vueltas.

Se verificó manualmente persistencia de pista, bucle y marca tras recargar; entrenador 50–100%; diálogo y descarga WAV real. Verificaciones de escritorio y ancho móvil 390 px. La prueba de audio no equivale a una evaluación perceptual completa ni a paridad con Anytune.

## Seguridad

Activos: audio personal, notas, marcas y disponibilidad del navegador. Entradas: archivos locales y respaldos JSON no confiables. Frontera: navegador local frente a sitio estático público. No hay backend, autenticación ni credenciales.

Controles: CSP limitada al mismo origen, sin scripts inline ni eval en la aplicación; texto no confiable insertado con textContent; listas cerradas de modos, límites numéricos y de tamaño, rutas de módulos relativas, Blob URL liberadas, archivos de terceros locales y dependencia exacta bloqueada. No se envía audio ni notas a GitHub. El propietario del origen de GitHub Pages puede desplegar código que acceda al almacenamiento del mismo origen: no se trata de aislamiento frente al titular de la cuenta. No se cambiaron dominios, permisos ni secretos.

Correcciones adicionales: se evita inicialización duplicada del motor, reproducción simultánea por clics repetidos y reproducción pendiente tras detener; se conserva el nombre de exportación durante operaciones asíncronas. La actualización a una selección A–B que excluye la posición actual reposiciona el transporte.

`npm install --ignore-scripts`: 4 paquetes instalados, 5 auditados, 0 vulnerabilidades comunicadas. Se ejecuta nuevamente npm audit antes de publicar. Semgrep, Gitleaks y Trivy no están disponibles; no se instalaron como requisito universal. Se revisan código, manifiesto, secretos y archivos publicados; esto no certifica ausencia de vulnerabilidades.

Fuentes oficiales consultadas el 1 de diciembre de 2026: README y código instalado de SoundTouchJS 2.1.1; MDN Web Audio/AudioBufferSourceNode, IndexedDB y OfflineAudioContext; documentación de GitHub Pages sobre publicación desde ramas. La versión instalada y las firmas se verificaron localmente. Enlaces: https://github.com/cutterbl/SoundTouchJS/tree/master/packages/audio-worklet , https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode , https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API , https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext , https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site .

## Ampliación 2.0.0 — Moises y FDS Stage

REA inspeccionó el bundle iOS de Moises dentro de `/Applications/Moises.app/Wrapper/Moises.app`: versión 2.158.0 build 4. Evidencias retenidas localmente: plist ev_46b17aece814fcfdadce276a088e7d0897a7cf6bc7c50b53ac29c7cf37ae9f5f; desktop ev_4f6d9da44bab05686b0eff3fb50fbbdea450d50ea89913503ee5a6662e2ba7b2; Interface Builder ev_c236af15d2f7293395d816ee44d8ea0908dc2539e1bc80be073f8b461a2e7cf6. Se observaron recursos de acordes, letras, Hi-Fi, exportación y planes Pro. No se extrajeron credenciales, no se alteraron suscripciones ni se reutilizó código propietario. No se afirma paridad con sus servicios de nube.

Se reutilizaron las funciones de chart por sílaba y MusicXML del proyecto propio FDS Stage, sin modificarlo. Se incluyen los visualizadores ya usados allí: OpenSheetMusicDisplay 2.3.1 y fflate 0.8.2, con sus licencias. XML se limita por tamaño, rechaza entidades, elimina DTD/referencias de recursos e imágenes, y se valida como score-partwise. MXL limita tamaño expandido y rechaza rutas ascendentes. El CSS admite estilos inline por los trazados de OSMD; no se habilitan scripts inline ni eval.

El backend local se encuentra separado del sitio estático. FastAPI escucha solo en 127.0.0.1, requiere Bearer aleatorio por solicitud de API, restringe Origin, usa identificadores de tarea generados por servidor y una lista cerrada de archivos descargables, y no descarga URLs arbitrarias. Secretos y datos están excluidos de Git. La conexión privada se carga en el navegador mediante un archivo local y se conserva en sessionStorage. El código servido por el propietario del origen tiene acceso a esa conexión durante la sesión; no se considera aislamiento del propietario de la cuenta.

Pruebas nuevas de lógica: seis adicionales, para 10 en total; transposición de los 12 semitonos y bajos de inversión, seis sistemas de cifrado, mitad/doble de beat map, navegación de marcas, anclajes estimados y respaldos no confiables. Prueba real de HI-FI en motor: 14 comprobaciones correctas, incluyendo 401 sin credencial, 403 para origen ajeno, operación inválida rechazada, análisis de una mezcla original de 8 s con patrón 120 BPM (estimación 117,45 BPM por discretización), cuatro stems reales a 44,1 kHz/8 s/WAV float32 y rechazo de nombres de archivo no permitidos. Transcripción real de voz sintética original: 12 palabras con marcas de tiempo; no se usó para medir precisión sobre canto.

Se detectó incompatibilidad entre faster-whisper 1.2.1 y la firma de `av.open` de PyAV 19. Se corrigió decodificando a un array PCM con PyAV y remuestreando antes de llamar `WhisperModel.transcribe`, sin alterar paquetes ni simular la transcripción. `pip check`: sin incompatibilidades declaradas. Versiones exactas en requirements.lock.txt. Demucs es software de investigación cuyo repositorio original está archivado: se mantiene aislado localmente y solo carga modelos oficiales, no checkpoints aportados por usuarios.

Fuentes oficiales consultadas: https://github.com/facebookresearch/demucs , https://github.com/SYSTRAN/faster-whisper , https://handbook.musescore.org/text/chord-symbols , https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/numeral/ , https://developer.spotify.com/terms , https://developers.google.com/youtube/terms/developer-policies . Las interfaces y firmas empleadas se comprobaron en los paquetes instalados. Las políticas de las plataformas no se sustituyen por capacidades de extracción técnica.

Revisión final de dependencias: pip-audit examinó las 73 dependencias fijadas del motor y señaló avisos en setuptools 81 y Torch 2.11. Se consultaron los avisos y la publicación oficial de Torch 2.13. Se actualizaron Torch a 2.13.0 y setuptools a 84.2.1, sin forzar restricciones de paquetes, y se conservaron los pines restantes. Se verificaron importación de torchaudio 2.11.0, carga del modelo Demucs, inferencia real y pip check. La auditoría final del archivo de dependencias: sin vulnerabilidades conocidas comunicadas. Esto no garantiza ausencia de vulnerabilidades ni compatibilidad fuera de las rutas de audio comprobadas. Las pruebas de separación se repiten con ese entorno final.

Verificación de interfaz adicional: biblioteca y stems persistidos después de navegar/recargar; Solo aplicado a batería; ZIP descargado con cuatro WAV válidos de 8 segundos; descarga del click 2× con duración de 8 segundos; marcas Intro y Coro con salto anterior; chart con C→C#, Nashville y fragmento MusicXML renderizado; metrónomo con tresillos y ½ tempo. Las diez pruebas de audio del navegador se repitieron sin fallos después de las modificaciones de transporte. No se completó una prueba de precisión sobre letras cantadas ni sobre sílabas fonéticamente alineadas; no se afirma exactitud automática.

La página publicada se verificó por HTTP y comparación byte a byte de 12 recursos y los dos archivos del metrónomo. En el navegador integrado la conexión desde HTTPS de GitHub al HTTP de loopback quedó sin respuesta; no se afirma verificada. Se añadió tiempo límite de 15 segundos, mensaje dentro de la ventana y enlace a la versión local, donde sí se completaron separación, transcripción y descargas. El origen de la limitación de red del navegador no quedó establecido.
