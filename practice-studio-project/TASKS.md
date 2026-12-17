# Tareas y siguiente relevo

Actualizado: 2026-12-16. Estados: Hecho, Parcial, Pendiente, Bloqueado por configuración. Ninguna tarea está asignada a un agente de manera exclusiva hasta que este lo declare al retomarla.

## Editor fiable · pilot.4

| ID | Estado | Responsable | Resultado / siguiente paso |
|---|---|---|---|
| ED01 | Hecho | Desarrollo | Acordes visibles pulsables y edición del anclaje desde Chart Profesional; transposición, lectura y validación conservadas. |
| ED02 | Hecho | Desarrollo | Eliminar páginas vacías, lote, Deshacer/Rehacer y protección de instrumentales/última página. |
| ED03 | Hecho local | Desarrollo | 109pruebas/build. QA/índices/GitHub acreditados en JSON pilot4 al cerrar. |
| ED04 | Evaluado, pendiente futuro | Desarrollo | Tiptap/ProseMirror para una renovación mayor: adaptador reversible, corpus guardado, composición/selección táctil y paginación antes de migrar. |

## Contexto armónico y edición · pilot.3

| ID | Estado | Responsable | Resultado / siguiente paso |
|---|---|---|---|
| HC01 | Hecho | Desarrollo | Ortografía Gm/Bb/Eb y teclas con bemoles en Chart/herramientas; Tonal evaluado, sin dependencia nueva. |
| HC02 | Hecho | Desarrollo | Anclaje manual por sílaba, editar/quitar/transponer/deshacer; vistas y exportaciones independientes; timestamps retirados y armonía horizontal. |
| HC03 | Hecho | Desarrollo | Mi biblioteca de creadas/favoritas local, separada del catálogo y PDF editorial. |
| HC04 | Hecho | Desarrollo | Tiempo1 persistente, fase/acento en click/WAV y ayuda honesta; no calcula tempo con un único punto. |
| HC05 | Hecho local | Desarrollo | 105tests/build y QA Chromium1280/390; índices y GitHub se acreditan con JSON de cierre pilot3 en graphify-out. |
| HC06 | Pendiente | Desarrollo + Edwin | Dos anclas para medir BPM, cambios de tonalidad/tempo por sección, benchmark y Safari/táctil física. |
| HC07 | Bloqueado por configuración | Propietario + desarrollo | Sincronización personal online y puesta en producción: C01–C12, no confundir favoritos locales con nube. |

## Piloto WorshipStudioLab · orden de continuidad

| ID | Estado | Responsable | Criterio / siguiente paso |
|---|---|---|---|
| LV01 | Hecho | Desarrollo | Rama/worktree separados, reconocedor único LV, análisis local y disclaimer. |
| LV02 | Hecho | Desarrollo | Navegar muchos cambios, paginación, zoom, seguimiento, edición y persistencia; chart manual conservado. |
| LV03 | Hecho | Desarrollo | 80 tests/build/audit0, inferencia real y revisión responsive independiente ship; micrófono físico/corpus anotado pendientes. |
| LV04 | Hecho | Desarrollo | Piloto2 local6e28b2c / remoto fe55ad428b900f3aac91a889b781b00843e0b3b7, rama codex/lv-chordia-pilot. 75/75 entradas verificadas por lectura remota, 0 diferencias ni rutas externas; cierre de índices en commit posterior. Sin merge/deploy. |
| LV05 | Hecho | Desarrollo | Sustituido binario histórico por rebuild desde fuente oficial verificada; receta reproducida dos veces, paridad 20/20 bit a bit, fuentes y licencias en build. Véase release-3.8-pilot2. |
| LV06 | Pendiente | Edwin + desarrollo | Proporcionar 10 canciones/versiones y acordes revisados. Medir raíz, calidad, bajo y cambios; plantilla CSV preparada. |
| LV07 | Pendiente | Desarrollo + dispositivos reales | Safari/iPad, Android, canciones largas y memoria limitada. No atribuir cobertura real a emulación de viewport. |
| LV08 | Pendiente futuro | Desarrollo | Exportación de armonía detectada a MusicXML y asistencia para charts. No confundir con importación XML o exportación del documento manual, ya existentes. |
| LV09 | Hecho pilot.4 | Desarrollo | Graphify actual: AST+37 fuentes semánticas completas,137 hashes y manifiesto verificados. Véase graphify-out/reindex-3.8-pilot4-status.json; vendor excluido y fronteras/recursión/coalescencia documentadas. codebase-memory refrescado por separado. |

Los pendientes C01–C12 de lanzamiento 3.7 continúan abiertos donde corresponde. El piloto local no configura proveedores ni derechos comerciales por sí solo.

## Implementado en el fuente

- [x] Administración editorial local 3.6: borradores, adjuntos, revisión, publicación/retirada e historial.
- [x] Fuente 3.7: Auth por código de correo y Google PKCE opcional, permisos de administrador y acceso de miembros.
- [x] Migración SQL con RLS, catálogo público separado y Storage privado; originales de pago fuera del catálogo público.
- [x] Gestión manual de usuarios activos, Prueba/Full y vencimiento.
- [x] Preparación de build, configuración pública validada e instrucciones de publicación.
- [x] Protocolo de continuidad persistido en los cinco documentos de la raíz.
- [x] Código funcional 3.7 sincronizado y comprobado en GitHub; PR #1 en borrador.

## Pendientes en orden

| ID | Prioridad | Estado | Responsable | Siguiente acción y criterio de cierre |
|---|---|---|---|---|
| C01 | P0 | Bloqueado por configuración | Propietario + agente autorizado | Crear proyecto Supabase propio y aplicar la migración de `supabase/migrations/`; verificar tablas/políticas en ese proyecto. |
| C02 | P0 | Bloqueado por configuración | Propietario + agente autorizado | Crear alojamiento HTTPS en raíz de dominio/subdominio; configurar URL del proyecto, clave publishable y URL final. No subir secretos. |
| C03 | P0 | Bloqueado por configuración | Propietario + agente autorizado | Configurar SMTP y plantilla de código; comprobar envío y verificación con correo real. Si se activa CAPTCHA, integrar antes su widget; no está implementado. |
| C04 | P0 | Bloqueado por configuración | Propietario | Registrar y verificar la primera cuenta; asignar admin por UUID en Supabase, nunca desde user_metadata. |
| C05 | P0 | Hecho | Desarrollo | Fuente 3.6/3.7 en `codex/sync-functional-3-7`, commit funcional `deafa20d`, PR #1. 44 archivos verificados, 0 conflictos, 69 pruebas/build/audit sobre copia combinada. Merge y despliegue pendientes de configuración y validación real. |
| C06 | P0 | Pendiente | Agente autorizado | Probar contra Supabase real con administrador y miembro: altas/salida, denegaciones, permisos vencidos/desactivados, conflictos, publicar/retirar, originales privados y descargas. No cerrar con mocks. |
| C07 | P0 | Pendiente | Propietario + agente autorizado | Configurar Google OAuth si se habilitará; callback exacto, secreto solo en Supabase y prueba de entrada/cancelación/error. |
| C08 | P0 | Pendiente | Propietario | Definir privacidad/condiciones, soporte y primeros materiales autorizados. Validar titular, recepción, productos y entregas de Gumroad antes de cobrar. |
| C09 | P1 | Hecho pilot.4 | Desarrollo | Grafo piloto con manifiesto portable/hash/avisos y semántica completa tras cambios. Original3.7 conservado. Reindexar en próximos cambios. |
| C10 | P1 | Pendiente | Propietario + agente autorizado | Diseñar migración/respaldo de datos personales al cambiar origen. No borrar datos del navegador ni prometer sincronización que no existe. |
| C11 | P1 | Pendiente | Agente autorizado | Integrar verificación de compras/webhooks antes de automatizar Full; abrir checkout no otorga permisos. |
| C12 | P1 | Pendiente | Agente autorizado | Ampliar paginación antes de superar 500 publicaciones o 1000 usuarios listados; prever limpieza supervisada de objetos privados huérfanos y backups. |

## Cierre de esta tarea documental

Completado: 69/69 pruebas, build correcto, revisión del diff, commit local descriptivo y sincronización de los cinco documentos verificada por lectura remota. La rama documental anterior se conserva; la nueva rama funcional incluye el código de C05 y estos documentos. Los resultados de sincronización se registran en Git y se verifican leyendo los archivos remotos; si falla, conservar el commit local y registrar el error.

## Cierre de la sincronización funcional

C05 completo en rama de revisión, sin merge ni despliegue. PR: https://github.com/erinconmo-music/metronome-Schneider/pull/1. Próximo paso: C01–C04 y prueba real C06; C07 si se habilita Google. Los pendientes de índices C09 se mantienen abiertos: esta tarea de sincronización no reindexa los nuevos documentos.

## Evaluación de acordes · 2026-12-14

- [x] Evaluar LV-Chordia/Chordotomy, el motor WLS actual y sus límites/licencias. Informe en tasks/research/chord-recognition-evaluation-2026-12-14.md.
- [ ] H01: tras aprobación, prueba aislada LV-Chordia JS en navegadores/dispositivos, sin sustituir el motor actual.
- [ ] H02: diez grabaciones de referencia anotadas por Edwin; comparar raíz, calidad completa, bajo, tiempos y corrección humana.
- [ ] H03: decidir integración según resultado y obligaciones de redistribución; no prometer alteraciones que el diccionario no emite.
- [ ] H04: diseñar exportador MusicXML armónico independiente y verificar Sibelius/MuseScore.

No se implementa reconocimiento nuevo hasta revisar esta evaluación con el usuario. C09: índice app codebase-memory actualizado; tools y Graphify/documentos quedan pendientes.

## Extensión 3.8.0-pilot.2

- [x] Acordes en onda principal + corrección inline; mini onda real en revisor.
- [x] Editor manual con tamaño/color/resaltado/alineación e interlineado simple; retirar +Acorde y búsqueda online.
- [x] Piano acústico y octavas C4; volumen click independiente y autoanálisis.
- [x] Corregir navegación a Registro vocal y analizar archivo de voz local; conservar micrófono como flujo principal.
- [x] Estabilidad de decoder configurable, sin inventar alteraciones ausentes.
- [ ] V01: validar micrófono físico, permiso, selección de entrada y auriculares en dispositivos reales.
- [ ] V02: medir diez canciones anotadas de worship/jazz/funk/góspel y largos de 30+ minutos; no equiparar fixture sintético con precisión profesional.
- [ ] V03: configurar servicios y probar C01–C08 antes de activar cobros/publicar producción.

El historial H01/H03 describe la evaluación previa: fue sustituido por autorización D10; el piloto ya integra el reconocedor. Los límites del vocabulario y MusicXML armónico siguen vigentes.

## Extensión 3.8.0-pilot.3

- [x] Nodos arrastrables de acordes/marcas, Ctrl fino, teclado y edición numérica.
- [x] Insertar acorde en cursor, respetar orden y conservar edición manual/temporal.
- [x] Contraste Nueva marca, aviso exacto y piano vocal acústico visible.
- [x] G03 (resuelta por G04 pilot.4): actualizar semántica Graphify y comprobar manifiesto de todos los cambios pilot.3; mantener grafo histórico anterior y auditar desfases, sin sellar fuentes sin leer. Agente anterior detenido por créditos; no depende de configuración del producto.

## Extensión 3.8.0-pilot.4

- [x] 21 modos +armonización jazz; 26 tipos e inversiones/octavas.
- [x] Eliminación real de acorde/deshacer y manualTimeline persistente.
- [x] +250ms y ataques posteriores con vista previa, límites y deshacer conservador.
- [x] Marcadores en interfaz; retirar estabilidad y crédito de panel Piano, conservar licencias accesibles.
- [x] Hacer visible admin local y documentar /admin/ remoto; servidor de biblioteca comparte dist real con admin.
- [x] G04: reindexación Graphify AST+semántica y hashes/manifiesto verificados; cierre/sync mediante commits en rama piloto, sin merge/deploy. Conteos/avisos exactos en su auditoría.

Publicar online sigue condicionado a C01–C04 y C06; Google C07 opcional, cobros C08/C11. El admin local no es el admin online ni concede roles de usuarios.

## Piloto separado letra + acordes · 3.9

- [x] LP01: worktree/rama/puerto/IndexedDB separados; iniciador ejecutable y dependencias fijadas.
- [x] LP02: ASR local completo, tiempos, progreso/cancelación, límites y limpieza temporal.
- [x] LP03: búsqueda LRCLIB real y comparación de sustituciones1:1; revisión, sin deduplicar ni completar frases.
- [x] LP04: añadir texto+acordes actuales a Chart Studio, edición de anclajes, conservar páginas y deshacer.
- [x] LP05: inferencia hablada y mezcla cantada real5:45 completas; corrección de bordes temporales y referencia del mismo intérprete. Precisión musical sin anotación pendiente.
- [ ] LP06: Edwin+desarrollo: corpus cantado anotado en español, repeticiones/improvisaciones/mezclas. Medir omisiones, sustituciones y tiempos; no prometer corrección completa.
- [ ] LP07: desarrollo: backend online autenticado con aislamiento/cuotas/limpieza, antes de exponerlo a suscriptores.
- [x] LP08: desarrollo: pruebas97/97, focalizadas14/14, servidor4/4 y auditoría Python23dependencias/0avisos.
- [x] LP09: desarrollo: Graphify actualizado y manifiesto/hashes verificados para3.9; cerrar con evidencia de grafo.
- LP10: sincronización se verifica después del commit, en rama GitHub codex/lyrics-chart-pilot, sin merge/deploy; consultar evidencia de sincronización de esta versión.

## Reparación de análisis y navegación · pilot.2

- [x] N01: reproducir reanálisis real, separar resultado de acordes del BPM no concluyente y mostrar progreso fuera del menú.
- [x] N02: resolver arranque tardío, caché inválida y fallo tardío de otra pista; recuperar atasco conservando correcciones.
- [x] N03: ruta Abrir estudio/Mi cuenta, retirar demo/agenda duplicadas y cambio de biblioteca desde indicador.
- [x] N04: formulario de servicios agrupado, adaptativo, separado de navegación de biblioteca; resumen local conservado.
- N05: pruebas100/100; cierre de build/navegador/Graphify y sincronización en evidencia específica de pilot.2.
