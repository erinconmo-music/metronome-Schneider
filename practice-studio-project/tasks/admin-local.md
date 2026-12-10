# Subir canciones y preparar Gumroad

Abre «Iniciar administración WLS.command», deja su ventana abierta y entra en http://127.0.0.1:4313/admin/. Alternativa: npm run admin desde esta carpeta.

1. Nueva canción: título, artista y datos de versión. Deja vacíos los valores musicales desconocidos.
2. Selecciona formato y adjunta portada PNG/JPG/WebP y PDF/TXT/XML. Guarda como borrador.
3. Revisa la muestra: su texto y archivo serán públicos al publicar.
4. Gratuito: el original se copia a la biblioteca. De pago: configura precio y producto Gumroad, sube allí el archivo de entrega. WLS publica solo muestra y enlace; el original local queda fuera del build.
5. Confirma derechos y publica en catálogo local. «Ver ficha publicada» abre la biblioteca de este equipo. Para actualizar internet hay que desplegar la web.
6. Edita o retira sin borrar archivos. Un conflicto de revisión requiere recargar para conservar la edición más reciente.

«Preparar ficha para Gumroad» descarga datos para crear el producto real. Crea el producto en tu cuenta, adjunta el original autorizado y prueba su entrega; copia el enlace /l/ en WLS. El botón no crea productos ni cobra.

En «Preparar ventas» configura productos de servicio y soporte. Para encargos usa Commission si tu cuenta es elegible; define duración, instrumentos, plazo y revisiones. No pongas claves, identidad o datos bancarios en WLS ni en el Sheet. El login y los permisos remotos siguen pendientes.

«Respaldar índice» descarga metadatos. Conserva además src/content y .data/editorial para un respaldo completo de documentos y portadas. Despliega solo dist; no publiques .data, evidence, node_modules, herramientas administrativas ni capturas privadas.

Para recibir pagos: titular y país correctos, verificación requerida y banco o PayPal admitidos en los ajustes Gumroad. Para dominio: nombre registrado a tu nombre y acceso DNS; no necesitas contratar correo o alojamiento al mismo vendedor. Antes de vender hay que migrar el alojamiento comercial fuera de GitHub Pages.
