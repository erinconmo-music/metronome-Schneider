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
