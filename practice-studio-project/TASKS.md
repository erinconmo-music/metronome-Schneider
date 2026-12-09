# Tareas y siguiente relevo

Actualizado: 2026-12-09. Estados: Hecho, Parcial, Pendiente, Bloqueado por configuración. Ninguna tarea está asignada a un agente de manera exclusiva hasta que este lo declare al retomarla.

## Hecho en código local

- [x] Administración editorial local 3.6: borradores, adjuntos, revisión, publicación/retirada e historial.
- [x] Fuente 3.7: Auth por código de correo y Google PKCE opcional, permisos de administrador y acceso de miembros.
- [x] Migración SQL con RLS, catálogo público separado y Storage privado; originales de pago fuera del catálogo público.
- [x] Gestión manual de usuarios activos, Prueba/Full y vencimiento.
- [x] Preparación de build, configuración pública validada e instrucciones de publicación.
- [x] Protocolo de continuidad persistido en los cinco documentos de la raíz.

## Pendientes en orden

| ID | Prioridad | Estado | Responsable | Siguiente acción y criterio de cierre |
|---|---|---|---|---|
| C01 | P0 | Bloqueado por configuración | Propietario + agente autorizado | Crear proyecto Supabase propio y aplicar la migración de `supabase/migrations/`; verificar tablas/políticas en ese proyecto. |
| C02 | P0 | Bloqueado por configuración | Propietario + agente autorizado | Crear alojamiento HTTPS en raíz de dominio/subdominio; configurar URL del proyecto, clave publishable y URL final. No subir secretos. |
| C03 | P0 | Bloqueado por configuración | Propietario + agente autorizado | Configurar SMTP y plantilla de código; comprobar envío y verificación con correo real. Si se activa CAPTCHA, integrar antes su widget; no está implementado. |
| C04 | P0 | Bloqueado por configuración | Propietario | Registrar y verificar la primera cuenta; asignar admin por UUID en Supabase, nunca desde user_metadata. |
| C05 | P0 | Pendiente | Agente autorizado | Sincronizar fuente 3.6/3.7 en una rama remota tras comparar `practice-studio-project/` con la copia local. Preservar cambios concurrentes y comprobar el diff; no desplegar por accidente. |
| C06 | P0 | Pendiente | Agente autorizado | Probar contra Supabase real con administrador y miembro: altas/salida, denegaciones, permisos vencidos/desactivados, conflictos, publicar/retirar, originales privados y descargas. No cerrar con mocks. |
| C07 | P0 | Pendiente | Propietario + agente autorizado | Configurar Google OAuth si se habilitará; callback exacto, secreto solo en Supabase y prueba de entrada/cancelación/error. |
| C08 | P0 | Pendiente | Propietario | Definir privacidad/condiciones, soporte y primeros materiales autorizados. Validar titular, recepción, productos y entregas de Gumroad antes de cobrar. |
| C09 | P1 | Pendiente | Agente autorizado | Actualizar Graphify para los nuevos documentos de continuidad; reparar/refrescar codebase-memory y comprobar cobertura. Conservar el índice anterior hasta reemplazo validado. |
| C10 | P1 | Pendiente | Propietario + agente autorizado | Diseñar migración/respaldo de datos personales al cambiar origen. No borrar datos del navegador ni prometer sincronización que no existe. |
| C11 | P1 | Pendiente | Agente autorizado | Integrar verificación de compras/webhooks antes de automatizar Full; abrir checkout no otorga permisos. |
| C12 | P1 | Pendiente | Agente autorizado | Ampliar paginación antes de superar 500 publicaciones o 1000 usuarios listados; prever limpieza supervisada de objetos privados huérfanos y backups. |

## Cierre de esta tarea documental

Completado: 69/69 pruebas, build correcto, revisión del diff, commit local descriptivo y sincronización de los cinco documentos verificada por lectura remota. La rama documental remota no incluye el código funcional pendiente de C05. Los resultados de sincronización se registran en Git y se verifican leyendo los archivos remotos; si falla, conservar el commit local y registrar el error.
