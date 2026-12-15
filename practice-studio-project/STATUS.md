# Estado del proyecto · worshipStudioLab

Actualizado: 2026-12-09. Leer junto a AGENTS.md, TASKS.md y DECISIONS.md.

## Base comprobada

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
