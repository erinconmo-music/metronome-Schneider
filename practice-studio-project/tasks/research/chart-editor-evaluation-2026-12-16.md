# Editor de acordes y páginas · evaluación de GitHub

Fecha: 2026-12-16. Alcance: corregir edición/transposición y páginas vacías del piloto WLS, sin reemplazar documentos guardados ni motor de audio.

## Causas verificadas en WLS

1. El acorde estaba en data-chord, mientras su etiqueta visible era un pseudo-elemento CSS con pointer-events:none. Doble clic en la sílaba o el botón Acorde abría el formulario, pero pulsar el acorde visible no era una interacción fiable. El dato musical no estaba perdido: fallaba su acceso en pantalla.
2. Chart Profesional generaba spans de etiquetas desde documentChords; carecía de un camino de edición al documento fuente. Escribir otro acorde como texto normal tampoco lo convierte en un anclaje transponible.
3. Había Añadir página, pero no eliminar páginas. Espacios, saltos y caracteres invisibles pueden dejar una página aparente vacía; una página con solo acordes tiene contenido y debe conservarse.

## Repositorios y fuentes consultadas

- Tiptap: https://github.com/ueberdosis/tiptap. Editor modular sin interfaz impuesta, basado en ProseMirror; el núcleo está bajo MIT y admite JavaScript sin React. Sus extensiones Pro son un producto distinto con suscripción. Documentación: https://tiptap.dev/docs/editor/extensions/custom-extensions/create-new/node y https://tiptap.dev/docs/editor/extensions/custom-extensions/node-views. Es la base recomendada para una futura renovación completa de edición estructurada, no un detector de acordes ni una solución de paginación gratuita acreditada por esta revisión.
- Tabitha: https://github.com/jhash/tabitha y https://raw.githubusercontent.com/jhash/tabitha/main/editor/src/editor/schema.ts. La fuente consultada define chordMarker como átomo inline con atributo chord, separado del texto editable. Su README todavía describe chordWord, por lo que se tomó como evidencia la fuente del schema, no esa descripción histórica. No se ejecutó ni incorporó código; licencia de ese repositorio no verificada. Aporta una referencia concreta del patrón musical.
- Chordcharts: https://github.com/pepperhorn/chordcharts. README declara MIT y un editor estructurado por secciones, compases y pulsos con estándar/Nashville. Interesa para un constructor de charts por compases; no cubre por sí solo el editor Word por sílaba solicitado. No se ejecutó ni copió su código.

## Decisión para esta entrega

Corregir el editor existente en el nivel del modelo y de la interacción. El formato WLS ya conserva texto/estilos/acorde fuente por run; migrarlo de inmediato a otro esquema no es necesario para estos dos fallos y requeriría probar toda la edición, backups y exportaciones. No se añadieron dependencias, CDN ni servicios.

- Etiqueta de acorde como nodo real no editable dentro del texto, con función de botón y soporte de teclado. Un toque abre el formulario; cambiar el acorde guarda su altura fuente descontando la transposición actual. El texto y su estilo siguen independientes.
- Proyección profesional con botones que editan el anclaje original, incluidos acordes repetidos. Nunca edita una copia de la etiqueta. La vista Letra sigue excluyendo armonía y controles internos.
- El serializador omite etiquetas y controles de página; TXT/Word/Letra no reciben nombres de botones ni etiquetas duplicadas. Se conserva el formato guardado existente.
- Eliminar página vacía individual, limpiar todas, guardar una página mínima y Deshacer/Rehacer. Solo se retiran páginas sin texto significativo ni acordes; un run armónico vacío de letra conserva la página.

## Criterio para una migración posterior

Probar un nodo/mark de acorde en Tiptap/ProseMirror en una rama separada, con adaptador reversible al formato WLS y corpus de documentos existentes. Debe conservar sílabas, alteraciones, texto enriquecido, transposición, pegado, selección táctil, composición de teclado, historial y exportación. Paginación A4 automática/Word completo y colaboración no están implementados por esta corrección y no se prometen como funciones gratuitas del núcleo.
