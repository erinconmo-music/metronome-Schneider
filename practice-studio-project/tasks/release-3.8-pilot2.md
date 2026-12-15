# WorshipStudioLab · piloto 3.8.0-pilot.2

Fecha de trabajo: 2026-12-14 (Bogotá). Rama separada codex/lv-chordia-pilot. Fuente remoto únicamente practice-studio-project/. Sin merge ni despliegue.

## Fuente y rebuild de libsoxr

El gitlink antiguo sigue sin recuperarse: fue reemplazado, no declarado resuelto por un aviso. Nueva fuente oficial https://github.com/chirlu/soxr, commit 945b592b70470e29f917f4de89b4281fbbd540c0. Archivo 144522 bytes SHA256 ae970b44833c7dd2b088d5928b27c7f1796198ff5bc5386b90393aaf33e53d51. Fuente/modificaciones/licencias y build recipe en src/vendor/wls-soxr, tools/rebuild-soxr.mjs; build publica fuente íntegra y parche junto al binario y página licenses.html.

Emscripten 3.1.74 + CMake 3.31.6, backend escalar float32. Dos rebuilds en temporales nuevos producen 129511 bytes SHA256 6fb3db142de8212a86388508a44b7c2bf68a0df3bff4a37ddc1f5043881c8300. 20 pruebas impulso/seno/chirp/ruido, longitudes 31,512,8193,44100,220500: maxabs=0 y RMSE=0 frente al runtime anterior. Diez referencias deterministas en tests/fixtures/soxr-reference.json. El paquete antiguo no forma parte del runtime/dependencias.

## Verificación

Resultado: npm test 80/80 aprobadas; npm run build correcto; npm audit --omit=dev: 0 vulnerabilidades. Verificación en copia APFS del árbol combinado con dependencias limpias. Comparación base local 9eb206e / remoto 881bdba / cambios actuales: 0 conflictos. git diff --check limpio. Las 80 pruebas de la extensión incluyen formato Word, estabilidad del decoder idéntica al upstream por defecto, reproducción de referencia soxr, rango vocal real y volumen del click.

Navegador IAB: análisis real del WAV original sintético 48s iniciado al importar sin botón manual, 90,01 BPM / C / 9 segmentos. Contiene F→Fmaj7 incorrecto: sirve para verificar ejecución, no precisión profesional. Corrección inline C→C6 y regreso C refleja onda y lectura actual. Revisor con waveform real, navegación voz/herramientas/chart; grabación sintética de voz 6s C3–G4 devuelve extremos correctos con detector real. Constructor C4/E4/G4 y selección de octava. Editor real: negrita, 18pt, centrado, resaltado cian; corregido peso base para que el primer clic aplique negrita. Capturas de audio/chart a 390 y 768 y ventana normal, sin desbordamiento horizontal del documento; el diálogo usa desplazamiento interno. No se afirma evaluación auditiva del piano: el entorno no admite captura de audio; se verifican carga/decodificación de muestras y activación sin errores.

Revisiones responsive/capturas se guardan en .data/qa-pilot2 (no Git). Índice Graphify piloto propio excluye audio/modelos/vendor/dependencias/secretos, con AST + semántica de documentos, HTML/JSON/informe y manifiesto portable. Su archivo de auditoría registra cobertura/frescura real; no confundir con grafo histórico 3.7. Tokens de agentes no expuestos por host se declaran no medidos, no como consumo gratuito.

## Límites y publicación

- Falta corpus musical anotado por Edwin, micrófono físico, Safari/iPad/Android reales, audio largo y memoria limitada. Viewports no certifican dispositivos.
- Estabilidad no añade b9/#9/#11/b13 al vocabulario; para jazz/funk puede reducir fragmentación o conservar cambios rápidos, sin mejorar por sí sola el modelo. El reconocedor integrado sí es neuronal; este control de posprocesamiento no añade IA nueva.
- Corregir a mano es la referencia; reanalizar conserva la línea temporal corregida completa y no sustituye el chart manual.
- Configurar Supabase, migración/RLS/Storage, HTTPS/dominio, SMTP/redirects y primer administrador; probar dos cuentas reales. Google opcional requiere proveedor configurado.
- Gumroad requiere cuenta receptora/productos y revisión del titular. Checkout preparado no activa Full automáticamente; webhooks pendientes. Revisar derechos sobre letras/charts/audio y términos/privacidad.
- Fuente sincronizado en rama piloto no equivale a web pública. Portátil local: npm run pilot o Iniciar WorshipStudioLab.command, http://127.0.0.1:4328/#practice.
