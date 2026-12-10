# WLS 3.6: administración editorial local

Solicitud: implementar prioridad 0 empezando por subir canciones y conectar biblioteca, preparar Gumroad y continuar mejoras internas sin cuentas privadas. Fecha: 8 diciembre 2026.

## Implementado

- Admin local en http://127.0.0.1:4313/admin/: canción/versión, compás, portada, PDF/TXT/XML, descripción, muestra, formato, precio y acceso. Estados borrador, revisión, publicado y retirado; revisión e historial persistidos en disco, con rechazo de conflictos entre ventanas.
- Publicador conectado a src/content/catalog.json y dist/content. Portadas/muestras y documentos gratuitos se copian explícitamente. Los originales de pago permanecen en .data/editorial, fuera del build. Materiales ya publicados gratis no se convierten en originales privados de pago.
- Biblioteca y ficha editorial con portadas individuales, precio/gratuito, datos musicales, texto, enlace de documento, YouTube, listas y WhatsApp. Mostrar una publicación no necesita crear audio ficticio. Se quitó el compás 4/4 inventado de pistas sin dato; las muestras originales sí lo declaran.
- Enlaces Gumroad validados, preparación descargable de ficha de producto y configuración de servicios/correo público. Sin enlace configurado no aparece una contratación activa. No hay validación de compra ni cobro real.
- Lanzador ejecutable y npm run admin. API y herramientas de administración quedan fuera de dist y solo escuchan en loopback.

## Verificación

65/65 pruebas Node/DOM/servidor aprobadas, build correcto, npm audit de producción sin avisos conocidos. Nuevas verificaciones: datos musicales/archivos, proyección pública, enlaces Gumroad, token/origen/host, conflictos, retirada y URL privada de pago ausente. La prueba de interfaz cubre fichas gratuitas y de pago. Fixtures temporales, sin obras del usuario.

Navegador: crear ejercicio original en proyecto aislado, adjuntar TXT y portada, guardar y recuperar tras recargar; rechazar publicación sin derechos; publicar y abrir ficha con D,72 BPM,6/8. Ficha de preparación Gumroad descargada realmente. Catálogo real del usuario conservado vacío. Capturas en .impeccable/review/editorial-3.6.

Revisión visual independiente: ship limitado al alcance de proyecto local. Las capturas completas mostraban una superposición aparente del pie sticky; cuatro capturas de viewport con foco descartaron el defecto: en390px los campos terminaron a445px y el pie empezó a714px; en768px terminaron a535px y el pie empezó a894px. Nombre/compás y etiquetas permanecen visibles. Sin corrección adicional requerida. Esto no certifica pagos, cuentas remotas ni publicación.

Detector estático: advertencias de Montserrat (preferencia expresa), colores derivados de la paleta y jerarquía aparente al no resolver CSS servido por rutas locales. No equivale a auditoría WCAG ni invalida por sí solo el render. Se conserva la identidad clara aprobada.

## Límites

Administración LOCAL del proyecto, no panel remoto con cuentas/roles. Publicar alimenta la biblioteca local; falta desplegar para actualizar la web pública. Google/correo, almacenamiento remoto, compras sincronizadas, permisos y suscripción siguen pendientes. Full continúa evaluación abierta.

El titular debe configurar país, recepción, verificación y productos en Gumroad; Commission requiere elegibilidad. Sin producto real no hay compra verificada. No se creó un producto, compró dominio, aceptó contrato ni hizo checkout. Identidad, números bancarios y secretos se introducen en el proveedor, nunca en el Sheet.

Validación de PDF por cabecera y acciones comunes, no desinfección universal. Publicador admite PDF/TXT/XML, no MXL; la importación MXL existente en Chart Studio se conserva. Un PDF no promete transposición. Respaldo de índice no incluye archivos: un respaldo completo requiere también src/content y .data/editorial. Restauración remota no probada.

Pendientes heredados: dispositivos físicos/voz humana, escucha completa de sincronía, PDF/Word visuales y MusicXML complejo. No stems, motor externo ni seguimiento de rubato nuevo.

## Seguimiento y grafos

Sheet de la cuenta confirmada del propietario: https://docs.google.com/spreadsheets/d/1TZoCZ3wCTIyibMycvNHIzUZHQ1Jyyg78LWQ3YSdNZbg/edit

R10–R14 parciales por alcance remoto; R39–R42 registran el trabajo local terminado. R43 seguimiento nativo y R44 regresión. Los resultados finales de Graphify se guardan en graphify-out/reindex-3.6-status.json; la intención no sustituye ese resultado. Codebase-memory se actualiza después de cerrar fuentes.
