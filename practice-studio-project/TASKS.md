# Tareas y siguiente relevo

Actualizado: 2026-12-09. Estados: Hecho, Parcial, Pendiente, Bloqueado por configuración. Ninguna tarea está asignada a un agente de manera exclusiva hasta que este lo declare al retomarla.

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
| C09 | P1 | Pendiente | Agente autorizado | Actualizar Graphify para los nuevos documentos de continuidad; reparar/refrescar codebase-memory y comprobar cobertura. Conservar el índice anterior hasta reemplazo validado. |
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
