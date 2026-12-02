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
