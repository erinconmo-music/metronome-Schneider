# 3.9.0-lyrics-pilot.4 · editar acordes y eliminar páginas

Fecha local: 2026-12-16. Rama codex/lyrics-chart-pilot, puerto4338, worktree existente. No merge/deploy ni dependencias nuevas.

## Implementado

- Etiquetas reales de acorde, pulsables y accesibles por Enter/Espacio; letra editable separada. Formulario musical compartido conserva datos de transposición, permite quitar sin borrar la sílaba y valida el cifrado.
- Chart Profesional personal permite pulsar cada acorde y modificar el anclaje fuente. Secuencias repetidas conservan posición; lectura bloquea modificaciones. PDF editorial comercial permanece independiente.
- Guardar acorde espera confirmación de IndexedDB antes de cerrar; errores se muestran sin afirmar guardado. Operaciones de página solicitan persistencia inmediata. El menú Editar se cierra al elegir una acción. Cromatismos manuales como Eb7 en C mantienen su escritura a desplazamiento0.
- Páginas: controles inferiores indican número/total y permiten eliminar solo páginas vacías. Limpiar páginas vacías agrupa la acción en un paso de historial; Deshacer/Rehacer recupera páginas. Siempre queda una página editable. Una página de solo acordes nunca se considera vacía.
- Serialización excluye etiquetas y controles internos; exportaciones y Letra no los incorporan. Plantillas existentes se cargan sin migración destructiva. Impresión oculta controles y no fuerza altura mínima de papel.
- Investigación y decisión en tasks/research/chart-editor-evaluation-2026-12-16.md. Tiptap/ProseMirror recomendado para renovación completa futura, sin incorporar código ni paquetes en esta entrega.

## Verificación y límites

- npm test:109pruebas. Nuevos casos: pulsación real del token, editar en+2/volver0/−1, cifrado inválido/cancelación, letra sin contaminación, edición desde proyección, páginas vacías/instrumentales, eliminación individual/lote, Deshacer/Rehacer, Solo lectura y última página protegida.
- npm run build: aplicación estática y activos verificados; configuración de servicios privados pendiente.
- QA Chromium en4338 y evidencias de cierre en graphify-out/release-verification-lyrics-pilot4.json. Ver ese archivo para resultados observados, no inferir pruebas físicas o de Safari a partir de DOM.
- Graphify/codebase-memory y GitHub se acreditan por sus registros pilot4; el grafo histórico pilot3 no se presenta como actual. Sincronizar no equivale a producción.
- Se conserva el editor contenteditable y el esquema WLS; esta corrección no sustituye su motor por ProseMirror, no implementa paginación automática ni colaboración. La transposición depende de anclajes: un acorde escrito como texto normal no se convierte automáticamente en dato musical.
- Pendientes previos C01–C12, sincronización personal cloud, pruebas Safari/táctil físicas y corpus musical continúan abiertos.
