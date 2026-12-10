# WLS 3.7 · preparación online

## Implementado

- SDK oficial Supabase JS 2.120.0 servido por la propia web; configuración pública validada al compilar y en navegador, sin service_role ni secretos.
- Cuenta con correo/código OTP y Google PKCE opcional. Sesión por pestaña. Cierre de sesión global del proveedor; los JWT ya emitidos mantienen su caducidad propia.
- Admin remoto reutiliza los campos del admin local, con subida a Storage privado, revisiones, publicación y retirada de catálogo remoto sin rebuild.
- Roles/planes/vencimiento y revocación por base de datos, sin permisos derivados de correo introducido o user_metadata. Administradores se asignan desde el propietario del proyecto.
- Originales de pago no incluidos en catálogo público; RLS solo permite muestras/documentos gratuitos asociados a publicaciones vigentes. URLs firmadas duran 60 segundos y se renuevan al abrir documentos.
- Plan de interfaz obtenido al cargar la web: Prueba sin miembro Full/admin vigente; datos personales separados por usuario en el navegador. No DRM ni derechos comerciales automáticos.
- Archivo `_headers` para Cloudflare Pages, CSP, instrucciones de despliegue, backups y límites.

## Verificación ejecutada

69 pruebas: 65 existentes y 4 nuevas (3 de configuración/catálogo/SDK y 1 de PostgreSQL con múltiples escenarios). Prueba SQL con roles anon/authenticated y contratos locales de Auth/Storage: intentos de autoascenso, usuario sin verificar, conflictos, publicación/retirada, originales privados, permisos vencidos/desactivados y administrador revocado. No es una conexión real a Supabase.

Navegador real: cuenta y admin sin servicio configurado muestran su estado correcto; escrituras desactivadas. Anchos 1280 y 390; sin desbordamiento horizontal observado. No se ha probado UI con sesión remota real por falta de proyecto configurado.

## Pendiente para activar

Proyecto Supabase, aplicar migración, clave publishable/URL, alojamiento HTTPS y URL final, SMTP/plantilla de código, Google OAuth si se desea, primer administrador verificado y pruebas reales con dos cuentas. Condiciones/privacidad y materiales autorizados antes de altas comerciales. Gumroad sigue externo, sin webhook para activar Full.

Capacidad inicial de interfaz: hasta 500 publicaciones y 1000 usuarios listados; ampliar paginación antes de superar estas cantidades. Objetos huérfanos tras errores de subida se conservan privados y requieren limpieza supervisada; no se borran automáticamente originales. Los archivos personales de audio/charts y listas no se sincronizan entre dispositivos. Una retirada no revoca copias ya descargadas ni una URL firmada vigente hasta su expiración.
