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
- El código 3.6/3.7 no se sube por esta tarea documental. La sincronización del fuente completo sigue pendiente y exige comparar con los cambios del remoto; no sobrescribir otras aportaciones.
- No se modifica main ni se despliega la web por añadir este protocolo.

## Trabajo preexistente que debe conservarse

`graphify-out/`, `.impeccable/mocks/` y `.impeccable/review/` estaban sin seguimiento antes de esta tarea. Son artefactos de trabajos anteriores; no borrarlos ni incorporarlos en bloque. `.data/`, `dist/`, `node_modules/` y `.env.local` no deben subirse.

## Índices y errores conocidos

- Graphify 3.7 del código: 1213 nodos, 2268 relaciones, 115 fuentes verificadas, sin diferencias ni pendientes al cerrar esa versión. Evidencia local: `graphify-out/reindex-3.7-status.json`. SQL cubierto semánticamente, no por parser SQL.
- Los nuevos documentos de continuidad son posteriores a ese índice: su extracción queda pendiente. Leerlos directamente hasta actualizarlo.
- codebase-memory: falló la reindexación de app/tools por coordinación de su proceso local (worker 0.12.1). El índice anterior está desactualizado; usar lectura directa y reparar/refrescar antes de depender de él.

## Próximo paso

Activar proyecto Supabase y alojamiento HTTPS siguiendo `tasks/admin-online.md`; registrar cada configuración y resultado en estos documentos. No solicitar contraseñas, service_role u OAuth secret por chat ni guardarlos en el repositorio.
