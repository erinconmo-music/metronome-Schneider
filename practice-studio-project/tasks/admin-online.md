# WLS · Administración online (3.7)

## Contrato de esta entrega

Web estática HTTPS + Supabase Auth, Postgres con RLS y Storage privado. Sin claves de servidor en el navegador. Acceso con código de correo y Google con PKCE. Usuarios nuevos tienen rol miembro y plan prueba; solo el propietario inicial configurado por SQL puede administrar canciones y accesos. Los permisos se comprueban en la base de datos en cada operación; cerrar sesión no es la barrera de autorización.

Criterios: publicar/retirar canciones actualiza el catálogo remoto sin recompilar; documentos de pago no accesibles al público; ningún usuario puede darse rol o plan; revocar acceso bloquea operaciones protegidas incluso con JWT anterior; conflictos de revisión no pisan cambios. No se migra automáticamente el catálogo local ni el audio personal. Al entrar a la web configurada, sin sesión se ofrece Prueba; un administrador o miembro Full vigente recibe Full. Se separa el almacenamiento personal por usuario en ese navegador. Los controles de audio que se ejecutan en el navegador no constituyen DRM ni un cobro por suscripción.

## Amenazas y controles

Un visitante puede modificar JS y llamar directamente a APIs: RLS/RPC deniegan escrituras. El registro no asigna permisos desde user_metadata. Tokens en sessionStorage por pestaña (SPA), PKCE para Google; un XSS puede comprometer la sesión, por lo que no hay HTML de usuario ni scripts externos. Storage privado con lectura solo de archivos asociados a publicaciones vigentes; URLs firmadas expiran en 60 s y podrían seguir válidas ese tiempo tras retirada. Los originales de pago solo son accesibles para administradores activos. Un administrador puede publicar material sensible por error: confirmación editorial y muestras separadas. Las comprobaciones del navegador no sustituyen validación de contenido del servidor; el bucket limita tipos/tamaño, y los documentos se descargan en otro origen. No hay cargadores de HTML/SVG ni vista inline de archivos arbitrarios.

## Configuración para publicar (en orden)

1. Crear un proyecto Supabase propio. Guardar contraseña de base de datos allí. Aplicar `supabase/migrations/202612090001_online_editorial.sql` en SQL Editor.
2. En Auth: habilitar correo, configurar SMTP propio para usuarios reales y plantilla Magic Link con `{{ .Token }}` visible como código. Configurar límites de envío y CAPTCHA según el lanzamiento. El cliente usa verifyOtp de tipo email, no necesita enlaces de correo.
3. Copiar `.env.example` a `.env.local` y completar URL del proyecto y clave **publishable**. Nunca service_role, sb_secret ni contraseña. Añadir URL final HTTPS de la web y habilitar Google solo cuando esté configurado.
4. Ejecutar `npm run build`. Publicar `dist/` en alojamiento estático HTTPS (por ejemplo Cloudflare Pages: build `npm ci && npm run build`, carpeta `dist`, Node >=22). Subir las mismas variables al entorno de compilación. No publicar `.data`, `.env.local`, pruebas ni SQL como archivos descargables.
5. Elegir dominio o usar inicialmente el subdominio del alojamiento. Configurar DNS y HTTPS. Esta versión requiere publicar en la raíz de un dominio/subdominio; no en una subcarpeta de GitHub Pages. La URL final debe coincidir con WLS_SITE_URL, Supabase Site URL y redirección permitida exacta `https://tu-dominio/account.html` (sin comodines).
6. Registrarte desde `/account.html`. Una vez verificado el correo, asignarte administrador desde SQL Editor usando el UUID real de Auth > Users:

```sql
update public.wls_members set role = 'admin', active = true where user_id = 'UUID-REAL-DE-AUTH';
```

Nunca promocionar por correo introducido en el formulario ni user_metadata. No dar acceso SQL al alumnado. Los administradores se asignan por el propietario desde Supabase; la interfaz permite activar/desactivar miembros, conceder Prueba/Full y vencimiento, sin promocionar roles.

7. Para Google: crear cliente OAuth web en Google Cloud y pantalla de consentimiento; configurar el callback que indica Supabase (`https://PROYECTO.supabase.co/auth/v1/callback`), introducir Client ID/secret **solo en Supabase**, habilitar proveedor y WLS_GOOGLE_ENABLED=true. OAuth usa el SDK oficial y PKCE.
8. Entrar en `/admin/`. Probar dos cuentas: administrador y miembro; subir un documento propio, publicarlo, comprobar desde navegador sin sesión, retirarlo y verificar denegación directa. Desactivar miembro y comprobar que ya no puede leer recursos de cuenta aunque conserve sesión. Repetir conflictos y vencimiento. Esta integración real depende de proyecto y proveedores configurados.
9. Crear productos Gumroad y completar cuenta receptora. Los enlaces de compra siguen externos; no se conceden planes por abrir un checkout ni hay webhook de compra en esta entrega.

## Respaldo y costes

Activar respaldo de Postgres y de los objetos Storage; el botón Respaldar índice exporta solo metadatos. Una subida fallida puede dejar un objeto huérfano privado: revisar y limpiar objetos no referenciados con una copia previa. No eliminar automáticamente originales. Vigilar cuotas y pausar altas si hace falta; no asumir capacidad o disponibilidad ilimitadas del plan gratuito.

## Verificación y límites

Pruebas SQL en PostgreSQL embebido con roles y esquemas de prueba Auth/Storage. Verifican reglas de base de datos, no el servicio remoto Auth/Storage ni SMTP ni Google. Aún se requiere la prueba real del paso 8 antes de declarar acceso online activo. El plan de la interfaz se vuelve a comprobar al cargar la página; las operaciones protegidas se comprueban siempre en la base de datos. Un usuario desactivado conserva lectura del catálogo público y uso de herramientas públicas; no es una prohibición de abrir la web. Los audios, charts personales y listas existentes siguen en el dispositivo; no se ha implementado sincronización personal entre equipos.


## Fuentes verificadas · 9 de diciembre de 2026

- SDK Supabase JS 2.120.0, paquete oficial npm, requiere Node >=22; UMD servido localmente y licencia incluida. Sin CDN.
- https://supabase.com/docs/guides/auth/sessions/pkce-flow
- https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- https://supabase.com/docs/reference/javascript/auth-signinwithotp
- https://supabase.com/docs/reference/javascript/auth-verifyotp
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/storage/security/access-control
- PostgreSQL embebido PGlite 0.6.3 usado solo para pruebas (https://pglite.dev/docs/).
