# Publicación mensual de colecciones

La biblioteca pública lee src/content/catalog.json. Desde3.6 puedes gestionarla con el administrador LOCAL: abre «Iniciar administración WLS.command» y entra en http://127.0.0.1:4313/admin/. Permite borradores, archivos, revisión y publicación en el catálogo del proyecto. Consulta tasks/admin-local.md. Después hay que desplegar dist para actualizar internet. El catálogo inicial continúa vacío hasta añadir materiales reales. No hay todavía administrador remoto, permisos de compra o venta sincronizada. Las instrucciones manuales siguientes permanecen como alternativa avanzada para recursos gratuitos; los originales de pago nunca deben guardarse en src/content.

Para publicar material propio o autorizado, añadir el PDF/TXT/XML a src/content/, y registrar cada publicación en el array JSON. Campos: id único, title, artist, format (chord-chart/full-chart/lead-sheet), url relativa ./content/archivo.pdf, key, instrumentation, difficulty y published en YYYY-MM-DD. Las publicaciones se ordenan por fecha descendente y se filtran por formato, mes y texto (canción/artista/instrumentación). No incluir audios personales, credenciales ni documentos no autorizados. Ejecutar build/pruebas y publicar dist/ mediante el flujo existente; no basta editar dist/ porque el build lo regenera.

Ejemplo de estructura, no agregar al catálogo sin archivo real:

```json
{"id":"ejercicio-original-2026-12","title":"Ejercicio original","artist":"worshipStudioLab","format":"lead-sheet","url":"./content/ejercicio-original.pdf","key":"C","instrumentation":"Piano y voz","difficulty":"Básica","published":"2026-12-04"}
```

Biblioteca atractiva: agrupar recursos de una canción bajo el mismo título/artista, mostrar tipo y tonalidad antes de abrir, permitir mes/formato/búsqueda y vista previa del documento real. La muestra de formato de la app es un ejercicio original identificado, no un producto a la venta. Añadir portada/preview de cada obra cuando se disponga de archivos reales.

La oferta de servicios incluye USD4.99 por letra con acordes/guía básica y USD19.99 por transcripción completa. Actualmente solo prepara/copia/descarga una solicitud local. Pendiente: canal público de atención, alcance final, tiempos de entrega, revisiones, política comercial y pago verificado. No se envían formularios ni se cobran tarjetas. Un catálogo privado y accesos de suscripción requieren autorización de servidor; GitHub Pages no protege archivos públicos.

Referencias consultadas4diciembre2026: Anytune quick start https://anytune.zendesk.com/hc/en-us/articles/360001988672-Getting-started-with-Anytune (controles de práctica); PraiseCharts https://www.praisecharts.com/products (formatos separados: chord chart/lead sheet/piano-vocal). LaCuerda https://lacuerda.net/ ofrece catálogo y recursos; formulario público action https://acordes.lacuerda.net/busca.php con exp/lang. No se verificó una API o licencia para replicar su biblioteca: se abre una búsqueda externa identificada. No hay afiliación con esos servicios.
