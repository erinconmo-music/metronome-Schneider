# WorshipStudioLab 3.8.0-pilot.3 · 2026-12-15

Rama codex/lv-chordia-pilot; original3.7 intacto, sin merge ni publicación.

## Comportamiento

Nodos circulares en inicios de acordes y marcas de la onda principal. Arrastrar ajusta tiempo original; Ctrl/Meta reduce desplazamiento a 1/10. Seleccionar un punto habilita segundos (tres decimales), ±10ms, flechas ±100ms/Ctrl±10ms. Dos botones navegan puntos ordenados sin 10.000 nodos DOM. Clic fuera de un nodo vuelve a navegar la onda. Escape/cancelación revierte arrastre. Vecinos no se cruzan; mínimo20ms. No cuantiza al BPM.

Añadir acorde aquí usa cursor original, divide el intervalo o completa un hueco; añade un nodo. Edición de chart manual permanece aparte. Inserciones y cambios temporales conservan timeline completo al reanalizar. Durante inferencia o en Prueba los nodos no se editan.

Aviso: «Los acordes son aproximados y el análisis puede cometer errores. Escucha y corrige antes de usar o compartir el chart.» Nueva marca: texto e input blancos/fondo oscuro. Piano vocal siempre visible, teclas cromáticas y muestras acústicas Alexander Holm, atribución conservada. La medición se pausa durante la nota para evitar contaminación.

## Verificación y límites

Suite Node/DOM/PostgreSQL 86 pruebas aprobadas antes de cierre; incluye límites/contigüidad, inserción, guardado/recuperación, reanálisis, Ctrl-drag, cancelación, marcas independientes y arranque vacío. Build correcto. Prueba real IAB: Ctrl+flecha10ms, arrastre normal, entrada numérica, inserción y nueva marca; piano C4 carga/decodifica y actualiza referencia261,6Hz. No se certifica escucha física ni micrófono real en este entorno. Correcciones de selección externa y contraste se vuelven a comprobar después del primer pase.

Se preservan todos los cambios anteriores del worktree. Registros finales/commit y sincronización en Git; lectura remota verifica solo practice-studio-project/. No se confunde con despliegue.

Graphify anterior (piloto2) preservado; no afirmar que cubre estos cambios. Agente de cierre semántico agotó créditos. Auditoría de desfases y tareaG03 permiten retomarlo; no se actualizan hashes de documentos sin extracción completa. codebase-memory se refresca por separado.
