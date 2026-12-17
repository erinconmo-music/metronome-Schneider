# Estado del proyecto · WorshipStudioLab

Actualizado: 2026-12-16. Leer junto a AGENTS.md, TASKS.md y DECISIONS.md.

## 3.9.0-lyrics-pilot.4 · edición de acordes y páginas · vigente en4338

- Etiquetas pulsables con edición musical compartida, también desde Chart Profesional. Cambiar durante transposición descuenta el desplazamiento antes de guardar; texto y acorde permanecen separados. Lectura protege cambios.
- Eliminar página vacía y limpiar todas con Deshacer/Rehacer, conservando una página mínima y páginas de solo acordes. Serializador excluye controles/etiquetas; Letra/TXT/Word no los incorporan.
- Investigación de Tiptap/ProseMirror, Tabitha y Chordcharts: corrección directa sin dependencia nueva; futura renovación estructurada requiere adaptador y pruebas. No se incorporó código de esos proyectos.
- Pruebas109/build y cierre de navegador/índices/GitHub en artefactos pilot4 de graphify-out. Detalle en tasks/release-3.9-pilot4.md; sin merge/despliegue. Safari físico y paginación automática no acreditados.

## 3.9.0-lyrics-pilot.3 · contexto y charts · vigente en4338

- Gm muestra Bb/Eb en acordes, bajos y exportaciones; tonalidades con bemoles y ortografía modal en herramientas. Nombres habituales para nuevas estimaciones; correcciones manuales preservadas.
- Acordes es editor de letra/anclajes por sílaba; Letra oculta armonía y tiempos; Chart Profesional personal muestra solo secuencia armónica horizontal. PDF editorial comercial se mantiene independiente. Edición/quitar/deshacer y transposición sin acumulación.
- Importaciones sin etiquetas temporales visibles; filas instrumentales agrupadas. Mi biblioteca reúne creadas/favoritas, separada del catálogo; datos personales siguen locales, favoritos online aislados por cuenta/origen.
- Tiempo1 persistente ancla fase y acento del click, no mide BPM/métrica por sí solo. Ayuda y ajuste fino disponibles; WAV comparte anclaje. UI del editor y estados vacíos corregidos.
- Verificación105tests, build y navegador escritorio/390px sin overflow; caso Eb sobre na→F al +2. Detalle y límites en tasks/release-3.9-pilot3.md. Cierre de Graphify, codebase-memory y sincronización se acredita en sus registros de graphify-out; sin merge/deploy.

## Reparación 3.9.0-lyrics-pilot.2 · vigente en puerto4338

- Franja visible de análisis/acordes antes de la onda; progreso/cancelar/reintentar, resultado armónico independiente del BPM. Corregidos importación anterior al controlador, caché sin acordes y respuestas tardías; tiempo límite seguro con correcciones conservadas.
- Portada/cabecera/precios usan Abrir estudio y Mi cuenta; sin agenda/demo duplicadas ni cambio accidental de biblioteca desde el indicador de edición. Servicios es una ruta directa con formulario agrupado/adaptativo y texto más breve.
- Prueba web: importación nueva48s→90,01BPM/C/8acordes; mezcla real149acordes/G y chart conservado. Formulario genera resumen; viewport390 sin desbordamiento. Pruebas100/100; evidencia, límites y cierre en tasks/release-3.9-pilot2.md. No se modifica el motor ONNX ni se publica producción. Worktree/rama piloto existente, versiones anteriores conservadas.

## Piloto separado 3.9.0-lyrics-pilot.1 · letra + acordes

- Worktree `/Volumes/Acordivo T7/Codex/Worktrees/lyrics-chart-pilot/wls`, rama `codex/lyrics-chart-pilot`, puerto4338 y almacenamiento propios. Base3.8 y3.7 intactas; sin merge/deploy.
- Transcripción local real con faster-whisper-small multilingüe fijado, archivo completo hasta30min/80MB, tiempos de palabras, progreso/cancelación. Solo título/artista se envían a LRCLIB al buscar referencias; audio no sale del motor local.
- Comparación conservadora1:1, propuesta visible y restauración del original. Conserva orden/repeticiones reconocidas y no inventa palabras faltantes de una referencia. Puede haber omisiones del ASR.
- Importación de letra+acordes actuales de onda al editor: añade páginas, conserva trabajo y deshacer, anclajes editables/eliminables. Tiempos aproximados por palabra, no sílaba. Respaldo conserva procedencia normalizada.
- Inferencia real: fixture hablado es12,72s/5fragmentos/34palabras/6repeticiones; no benchmark cantado. Navegador verificó WAV→ASR→LRCLIB real→editor, sin reemplazar texto por referencia distinta. Pruebas de regresión/cierre y grafo se registran en tasks/lyrics-chart-pilot.md al terminar.
- Prueba adicional con mezcla cantada de5:45:51fragmentos/270palabras, hasta345,64s. Corregida validación de palabras fuera del fragmento; tiempos originales conservados. Referencia del mismo intérprete propone5cambios1:1; importación web real en4páginas/149acordes. No acredita precisión sin anotación.
- codebase-memory: refresco final rechazado por coordinación segura del daemon (worker0.12.1); índice previo no se presenta como actual. Graphify verifica las fuentes finales y herramientas excluidas se revisaron directamente.
- Pendientes: corpus anotado de canto real en español, Safari/móvil; API autenticada y cuotas para motor online. El servidor loopback no es publicable como servicio multiusuario; requisitos previos de Supabase/cobros continúan.

## Piloto 3.8.0-pilot.4 · modos y sincronía (vigente)

- 21 modos de mayor, menor melódica y menor armónica, armonización por tríadas/séptimas y 26 tipos de acordes; extensiones/alteraciones, ortografía modal con bemoles. Alterada usa I7alt y voicing de ejemplo sin quinta. Estas herramientas no amplían el vocabulario del detector.
- Eliminar acorde retira el intervalo sin prolongar una armonía vecina; deshacer inmediato disponible. manualTimeline conserva incluso un timeline completamente vacío en respaldo/reanálisis.
- Sincronizar acordes: vista previa no destructiva; retraso250ms configurable, o siguiente ataque de energía dentro de ventana500ms configurable. Nunca retrocede ni cruza vecinos. Aplicar/deshacer conservan otras correcciones; no es cuantización ni identificación automática de cambios armónicos por picos.
- Retirado control y decoder alternativo de estabilidad; inferencia usa decoder upstream original. Terminología de interfaz: marcadores. Créditos del piano se conservan en Ayuda/licencias, fuera de su panel.
- Biblioteca local enlaza Administrar biblioteca: http://127.0.0.1:4313/admin/. En producción /admin/ depende de Supabase y rol autorizado desde cuenta. Admin local escribe catálogo/ficheros del proyecto; servidor del piloto debe servir dist de este worktree, no copia temporal, para reflejar publicaciones.
- Verificación: 92 tests, build y revisión real de vista previa/aplicar/deshacer, eliminación/deshacer y modos. Ver tasks/release-3.8-pilot4.md. Graphify se reconstruye y audita para esta versión; su informe/estado final en graphify-out es la evidencia, no el histórico inferior.
- Graphify: reconstrucción verificada con AST actual y37/37 fuentes semánticas completas,137 rutas/hashes/manifiesto; caché preservada, SQL sin fallos, dependencias/vendor excluidos y fronteras documentadas. Conteos finales/avisos en graphify-out/reindex-3.8-pilot4-status.json. G03 de pilot.3 queda sustituida por este cierre.
- La prueba de viewport390 no se aplicó en este navegador (retuvo1280); no se presenta como prueba móvil actual. Dispositivos físicos y micrófono continúan pendientes.
- Pendientes de publicación: Supabase+SQL/RLS/Storage, HTTPS y URLfinal, SMTP, primeradmin, Google opcional, Gumroad/cuenta receptora/productos, pruebas con usuarios reales y derechos/condiciones. No se realizó merge ni despliegue.

## Piloto 3.8.0-pilot.3 · histórico inmediato


- Nodos en cada inicio de acorde y marca de la onda principal; arrastre normal y Ctrl/Meta+arrastre a 1/10 de desplazamiento. Campo en segundos, ±10ms y flechas (Ctrl: ±10ms, normal: ±100ms) como alternativa táctil/teclado.
- Insertar acorde en el cursor divide el tramo sin solapar vecinos; mover un inicio ajusta el final contiguo anterior, con mínimo 20ms. Cancelar arrastre revierte; correcciones temporales/manuales sobreviven guardado, respaldo y reanálisis. No se modifica la inferencia original automáticamente.
- Texto blanco y fondo oscuro en Nueva marca; excluido ese modal de reglas genéricas que forzaban fondo blanco. Aviso sustituido exactamente por el texto solicitado.
- Piano vocal siempre visible, teclas blancas/negras y muestras acústicas compartidas con Herramientas. Se sigue pausando captura durante la nota de referencia; micrófono físico pendiente.
- Pruebas y evidencia de esta extensión en tasks/release-3.8-pilot3.md. Se conserva el código funcional anterior ya sincronizado. Cierre de esta versión en rama piloto; sin merge ni despliegue.
- Graphify: se conserva el grafo validado anterior. Los cambios de esta versión dejan sus hashes desactualizados; cierre semántico adicional pendiente porque el agente agotó créditos. No presentar el grafo anterior como reindexación de pilot.3. codebase-memory se refresca para las fuentes actuales antes del cierre.

## Piloto 3.8.0-pilot.2 · histórico inmediato


- Rama/worktree aislados `codex/lv-chordia-pilot`, puerto 4328; 3.7 y main conservados. Sin merge ni publicación pública.
- Acordes integrados sobre la onda principal con zoom, cursor, actual/siguiente y corrección inline; lista detallada opcional con mini onda real. Aviso de errores conservado.
- Fuente correspondiente de **libsoxr reconstruida**: revisión oficial 945b592b70470e29f917f4de89b4281fbbd540c0, SDK Emscripten 3.1.74, receta reproducida dos veces; 129511 bytes SHA256 6fb3db142de8212a86388508a44b7c2bf68a0df3bff4a37ddc1f5043881c8300. 20 comparaciones PCM bit a bit idénticas al runtime anterior. El binario histórico sin fuente recuperable se retiró; build incluye fuente íntegra, modificaciones y licencias. D12 queda sustituida por D14 para esta versión.
- Chart manual con tamaños, negrita/cursiva/subrayado, alineación, color y resaltados cromáticos; interlineado simple. Quitados inserción +Acorde e importación de letras online. MusicXML y exportación PDF/TXT/DOCX conservados.
- Piano acústico muestreado con atribución Alexander Holm CC BY 3.0; acordes con octava elegible, C4 por defecto. Volumen del click independiente; autoanálisis tras decodificar la importación.
- Registro vocal: corregida apertura en router; micrófono con medidor y alternativa de grabación local de voz sola. Prueba real de archivo sintético en navegador devuelve C3–G4; micrófono físico pendiente.
- Control de estabilidad ajusta decoder (10–60, 30 upstream por defecto); conserva cambios rápidos o reduce fragmentación. No añade vocabulario ni garantiza jazz/funk. No se publican porcentajes de precisión sin corpus anotado.
- Verificación técnica y tareas externas detalladas en `tasks/release-3.8-pilot2.md`. Índices actualizados se entregan con manifiesto/hash e informe en `graphify-out/`; el estado verificable de ese artefacto manda sobre los índices históricos descritos abajo.
- Revisión visual independiente alternativa: ship sobre onda, revisor y editor en ventana normal/390/768; captura móvil suplementaria tras scroll interno. No certifica audio físico ni navegadores reales adicionales.
- Graphify piloto reindexado: 130 fuentes con hashes/manifiesto; 35/35 archivos semánticos completos y SQL parser reparado. Ver graphify-out/reindex-3.8-pilot2-status.json para conteos finales y avisos: referencias hacia vendor excluido, recursión y relaciones combinadas en grafo no dirigido. No equivale a cobertura de dependencias. codebase-memory generación 2026-12-15T04:30:06Z, 10 fuentes consultadas metadata_match; tests/tools excluidos se verifican directamente.
- Fuente funcional piloto2 sincronizado y leído de vuelta: local 6e28b2c / remoto fe55ad428b900f3aac91a889b781b00843e0b3b7, 75/75 entradas idénticas, 0 rutas externas; cierre documental/índices posterior en la misma rama.
- Fuente se sincroniza exclusivamente bajo `practice-studio-project/`, comprobando cambios concurrentes, en la rama piloto. Git conserva los commits finales; sincronizar no equivale a desplegar.
- Arranque: `npm run pilot` o `Iniciar WorshipStudioLab.command`; http://127.0.0.1:4328/#practice.

## Base 3.7 preservada (histórico)


- Versión del código local: 3.7.0; rama `codex/online-admin-3-7`.
- Último commit funcional de esta versión: `51a4d0d` (carga clásica del SDK Supabase). Los commits posteriores de continuidad son documentales.
- Admin local 3.6 implementado y conservado. Admin online 3.7, cuenta por correo OTP/Google PKCE opcional, catálogo remoto, archivos privados y gestión de accesos implementados, pero sin proyecto Supabase configurado ni despliegue de esta versión.
- Prueba/Full se obtienen de la cuenta al cargar la web configurada. Los controles locales no son DRM. Gumroad es checkout/entrega externa; no hay activación automática de Full tras pagar.
- Audio, charts personales y listas siguen en cada dispositivo; no hay sincronización personal en la nube ni migración automática al cambiar de dominio.

## Verificación

Base de 3.7: 69 pruebas Node/DOM/PostgreSQL embebido aprobadas; build correcto y auditoría npm sin vulnerabilidades conocidas. Cierre documental del 2026-12-09: `npm test` ejecutado, 69/69 aprobadas; `npm run build` correcto; `git diff --check` sin errores. La compilación sigue indicando que falta configurar Supabase para activar online.

Las pruebas SQL usan la migración real con esquemas Auth/Storage de prueba, no un proyecto Supabase remoto. Falta validar altas, códigos por correo, Google, subida/descarga y permisos con dos cuentas reales. Revisión de pantallas sin servicio configurado: anchos 1280 y 390, edición bloqueada y sin desbordamiento observado.

## GitHub y alcance de sincronización

Repositorio verificado: `erinconmo-music/metronome-Schneider`.

- Fuente remoto: `practice-studio-project/`; web publicada: `practice-studio/`.
- Esta copia local no tiene remoto Git configurado. No añadir `origin` y subir HEAD a la raíz del remoto: son estructuras distintas.
- Los cinco documentos de continuidad se sincronizaron en la rama de revisión `codex/continuity-protocol-2026-12-09`, mediante el conector GitHub. Se leyeron los cinco archivos remotos y se comprobó igualdad exacta con la copia local. La base documental inicial remota es `b6004bbf9dcf47e1004b5c9e94da684ab56d467e`; los registros de cierre posteriores permanecen en esa misma rama.
- El fuente funcional 3.6/3.7 quedó sincronizado en `codex/sync-functional-3-7`, commit funcional remoto `deafa20ddc4d7c6deb82c16b513c5616b00e848a`. Se parte del cierre documental `d45b79a00b4e8f36dae2c741509aef77ad17a9bf` y se actualizan 44 archivos; comparación de tres versiones contra el local `20127e2`, sin conflictos y sin borrar archivos remotos. Lectura Git posterior: 44/44 idénticos a la copia local; ningún cambio fuera de `practice-studio-project/`.
- Revisión pendiente: https://github.com/erinconmo-music/metronome-Schneider/pull/1 (borrador). La rama contiene el código y los documentos de continuidad. Esta sincronización no fusiona main ni publica la web.
- Main permanece en `026e1ccf4ba679d34989cf0988f1fa9a0efc280d` al verificar el cierre. La rama documental anterior se conserva intacta. No subir esta raíz local directamente a la raíz remota.

## Comprobación de la sincronización funcional (2026-12-09)

Se construyó una copia aislada del árbol remoto y se aplicaron únicamente los cambios locales aprobados. Sobre ese proyecto combinado se ejecutó `npm ci --ignore-scripts`, `npm test` (69/69), `npm run build`, `npm audit --omit=dev` (0 vulnerabilidades conocidas) y `git diff --check`. Se preservó el modo ejecutable del iniciador local. No se subieron .data, dist, node_modules, secretos ni artefactos de diseño/grafo.

## Trabajo preexistente que debe conservarse

`graphify-out/`, `.impeccable/mocks/` y `.impeccable/review/` estaban sin seguimiento antes de esta tarea. Son artefactos de trabajos anteriores; no borrarlos ni incorporarlos en bloque. `.data/`, `dist/`, `node_modules/` y `.env.local` no deben subirse.

## Índices y errores conocidos

- Graphify 3.7 del código: 1213 nodos, 2268 relaciones, 115 fuentes verificadas, sin diferencias ni pendientes al cerrar esa versión. Evidencia local: `graphify-out/reindex-3.7-status.json`. SQL cubierto semánticamente, no por parser SQL.
- Los nuevos documentos de continuidad son posteriores a ese índice: su extracción queda pendiente. Leerlos directamente hasta actualizarlo.
- codebase-memory: falló la reindexación de app/tools por coordinación de su proceso local (worker 0.12.1). El índice anterior está desactualizado; usar lectura directa y reparar/refrescar antes de depender de él.

## Próximo paso

Activar proyecto Supabase y alojamiento HTTPS siguiendo `tasks/admin-online.md`; registrar cada configuración y resultado en estos documentos. No solicitar contraseñas, service_role u OAuth secret por chat ni guardarlos en el repositorio.

## Evaluación previa de reconocimiento armónico · 2026-12-14

Revisión terminada: `tasks/research/chord-recognition-evaluation-2026-12-14.md`. Se recomienda una prueba aislada LV-Chordia JS y aprovechar ideas de Chordotomy; no se han implementado, instalado ni ejecutado inferencias. Se comprobó el diccionario web (301 estados, sin alteraciones b9/#9/#11/b13 explícitas), licencias y límites desktop/móvil. WLS conserva runtime/dependencias y 69/69 pruebas pasan. Pendientes: aprobación de la prueba, diez grabaciones con referencia independiente y verificación de navegador/licencias finales.

codebase-memory del proyecto app se refrescó con éxito en esta evaluación y las fuentes consultadas muestran frescura coincidente. El índice separado de tools no se refrescó. Graphify se consultó como mapa y no se reindexó para estos nuevos documentos; C09 sigue parcial.

La evaluación y cuatro registros de continuidad se sincronizaron y verificaron en GitHub, rama `codex/chord-evaluation-2026-12-14` (base documental `5d1e4127648696eaec113d3087381bd75943dd7a`). No se cambia main ni la rama funcional/PR #1; implementación pendiente de aprobación.

Graphify3.9: reconstrucción AST/semántica y manifiesto/hashes; evidencia verificable en `graphify-out/reindex-3.9-lyrics-pilot-status.json`, que determina conteos, fronteras y resultado de este cierre. El grafo3.8 se conserva como histórico.
