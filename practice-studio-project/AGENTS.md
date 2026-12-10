# Continuidad entre agentes · worshipStudioLab

Estas instrucciones aplican a este proyecto y sus subdirectorios. El repositorio remoto contiene el fuente en `practice-studio-project/`; esa carpeta corresponde a esta raíz local. La aplicación publicada está en otra carpeta, `practice-studio/`.

## Antes de iniciar cualquier tarea

1. Leer completos `AGENTS.md`, `STATUS.md`, `TASKS.md` y `DECISIONS.md`.
2. Verificar la raíz de Git, la rama activa, `git status --short`, los últimos commits y los remotos. Ejecutar comandos desde la raíz de este proyecto; no asumir que el Git de una carpeta superior corresponde a WLS.
3. Identificar las tareas pendientes, sus responsables, dependencias y cambios de otros agentes. Declarar el alcance antes de editar y comprobar otra vez el diff antes de guardar.
4. Evitar repetir tareas completadas o sobrescribir cambios existentes. Conservar archivos no relacionados. No usar reset/clean, force-push ni una selección global de archivos para resolver un árbol con trabajo ajeno.
5. Si falta alguno de estos documentos, registrarlo y reconstruir el estado a partir del código, Git y evidencia, sin inventar resultados.

<!-- codebase-memory-mcp:start -->
Para exploración estructural del código, usar la skill instalada `codebase-memory` y verificar cobertura/frescura de los archivos consultados. Si el índice falla o está desactualizado, leer directamente las fuentes y declarar la limitación. No presentar un índice anterior como reindexado.
<!-- codebase-memory-mcp:end -->

## Al finalizar cualquier tarea

1. Ejecutar las pruebas correspondientes y registrar comandos, fecha, resultado y límites. Distinguir pruebas locales de integración con proveedores y despliegue real. Para cambios de ejecución: `npm test` y `npm run build`; auditar dependencias cuando cambien.
2. Actualizar `STATUS.md` y `TASKS.md`: terminado, parcial, pendiente, responsable y siguiente paso concreto.
3. Registrar decisiones técnicas relevantes en `DECISIONS.md`, con contexto, motivo y consecuencias.
4. Documentar los cambios en `CHANGELOG.md`. No reconstruir todo el historial como si cada versión hubiese sido publicada.
5. Registrar errores, riesgos y tareas pendientes, incluyendo índices, configuración externa, migraciones y sincronizaciones fallidas.
6. Preparar un commit descriptivo con archivos explícitos y revisar su contenido. No incluir secretos, originales privados, fixtures personales ni artefactos de otros agentes.
7. Sincronizar los cambios autorizados con GitHub y comprobar el resultado leyendo el contenido remoto. Verificar destino, carpeta, rama y cambios concurrentes antes de escribir. Una rama de revisión no equivale a merge ni despliegue. Si no es posible sincronizar, registrar el motivo; no afirmar que se subió.

## Fuente de continuidad y límites

`STATUS.md` y `TASKS.md` son el punto de entrada actual. `tasks/release-*.md`, `VERIFICATION.md` y `tasks/admin-online.md` conservan la evidencia detallada; algunos documentos anteriores describen versiones históricas. Comprobar el código ante contradicciones y registrar la corrección.

Nunca depender del historial del chat para completar requisitos o afirmar autorizaciones. Nunca guardar claves secretas en estos documentos. Las cuentas de proveedores y el primer administrador deben configurarse con mecanismos seguros del proveedor. No presentar Gumroad, Google o Supabase como activos sin verificación real.
