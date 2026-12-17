## 3.9.0-lyrics-pilot.2 · 2026-12-16 · reparación local

- Análisis visible, acordes independientes del BPM, arranque tras importación temprana y recuperación de caché/atascos conservando ediciones.
- Entrada unificada al estudio/cuenta; servicios con formulario separado por grupos y mejor adaptación. Sin agenda/demo duplicadas ni cambio accidental de biblioteca.
-100pruebas; evidencia de navegador, grafo y GitHub en artefactos de pilot.2. Sin despliegue de producción.

## 3.9.0-lyrics-pilot.1 · 2026-12-15 · piloto local separado

- Transcripción local con tiempos por palabra y comparación conservadora con referencias LRCLIB. Conserva repeticiones reconocidas, muestra original/propuesta y permite descartar la referencia.
- Envío de letra y acordes de la onda a páginas editables de Chart Studio; conserva trabajo previo, deshacer, edición/eliminación de anclajes y exportaciones existentes.
- Corregida validación de tiempos de palabras fuera de los bordes del fragmento, observada con una mezcla cantada completa; tiempos originales preservados.
- Servidor loopback con límites/cancelación/limpieza, iniciador, dependencias/modelo fijados, datos propios. No sustituye3.8 ni acredita precisión en canto o despliegue comercial.

# 3.8.0-pilot.1 · 2026-12-14 · piloto local, sin publicar

## 3.8.0-pilot.4 · 2026-12-15 · rama de revisión

- 21 modos, tríadas/séptimas jazz, 26 tipos con extensiones/alteraciones y nombres modales.
- Eliminar/deshacer acorde; sincronía global+250ms o ataques posteriores con vista previa y deshacer seguro.
- Marcadores; control de estabilidad retirado; créditos de piano trasladados a Ayuda/licencias.
- Adminlocal visible desde Biblioteca, catálogo compartido con piloto y ruta de activación online documentada.
- Reindexación Graphify y sincronización verificadas mediante sus artefactos/commits finales; producción sigue sin activar.


## 3.8.0-pilot.3 · 2026-12-15 · rama de revisión

- Nodos de inicio para acordes/marcas: arrastre, Ctrl fino, ±10ms y tiempo editable.
- Inserción manual en cursor con división del tramo, límites seguros y persistencia tras reanálisis.
- Contraste de Nueva marca y aviso de aproximación corregidos.
- Piano vocal visible con muestras acústicas; conserva guía/medición.
- Graphify anterior conservado; refresco semántico pilot.3 pendiente por créditos de agentes, registrado en TASKS.


## 3.8.0-pilot.2 · 2026-12-14 · rama de revisión

- Acordes en la onda, corrección inline y mini onda en revisión; estabilidad configurable.
- Rebuild libsoxr verificado y reproducible con fuente correspondiente distribuida; retiro de dependencia binaria histórica.
- Chart manual con tamaños, formatos, alineación y colores; sin +Acorde ni letras online.
- Piano acústico y selector de octava; volumen del click independiente y análisis al importar.
- Registro vocal abre correctamente y acepta prueba local de voz; marca visible WorshipStudioLab y créditos de terceros conservados.
- Ver pruebas, índices y pendientes de publicación en tasks/release-3.8-pilot2.md. No es despliegue de producción.


- LV-Chordia sustituye el reconocedor armónico previo en una versión separada. Análisis íntegro en navegador con Worker, ORT y artefactos verificados; tempo independiente conservado.
- Revisión de acordes con mapa, zoom, actual/siguiente, seguimiento, filtro/paginación y corrección reversible conservada al reanalizar. Aviso explícito de posibles errores; integración con Chart Studio.
- Reparado el acceso a las acciones del estado vacío de audio y el contraste heredado de diálogos oscuros.
- Fuente del piloto sincronizado en rama GitHub separada (funcional 6328bce5), 55/55 archivos verificados; sin merge ni publicación.
- 75 pruebas, build/audit y prueba real de inferencia. Pendientes: corpus profesional, dispositivos/canciones largas, fuente/rebuild de libsoxr antes de redistribuir públicamente binarios. Evidencia en `tasks/lv-chordia-pilot.md`.

# Changelog · worshipStudioLab

## Análisis previo · 2026-12-14 · candidatos de acordes

- Informe y registros sincronizados y verificados en la rama GitHub `codex/chord-evaluation-2026-12-14`; sin modificar main ni PR #1.
- Añadida evaluación técnica LV-Chordia JS/ONNX/WASM y Chordotomy: vocabulario real, licencias, dispositivos, integración y prueba musical propuesta.
- Contrastados los 301 estados del diccionario publicado y su hash; no incluye alteraciones b9/#9/#11/b13 como etiquetas explícitas.
- Actualizados continuidad y pendientes; codebase-memory app se refrescó. Sin cambios del motor, interfaz o dependencias y sin inferencias de candidatos. Regresión WLS: 69/69 aprobadas.

## Sin publicar · 2026-12-09 · sincronización funcional 3.7

- Fuente 3.6/3.7 sincronizado bajo `practice-studio-project/` en la rama GitHub `codex/sync-functional-3-7`; PR #1 en borrador.
- Comparación de base/local/remoto sin conflictos: 44 archivos funcionales aplicados y verificados byte a byte tras descargar el commit remoto. Conservados el resto del repositorio, la rama documental y main.
- Comprobada una copia combinada del remoto con los cambios locales: 69/69 pruebas, build correcto, auditoría de producción sin vulnerabilidades conocidas y diff sin errores.
- Actualizados STATUS, TASKS y DECISIONS con evidencia, alcance y pendientes. Activación de proveedores, pruebas reales, merge y despliegue siguen pendientes.

## Sin publicar · 2026-12-09 · continuidad

- Añadidos AGENTS.md, STATUS.md, TASKS.md, DECISIONS.md y CHANGELOG.md en la raíz del proyecto.
- Adoptado el protocolo de apertura/cierre entre agentes y documentadas la base funcional 3.7, dependencias, verificación y tareas ordenadas.
- Registrados el fallo de refresco de codebase-memory, la actualización pendiente de Graphify para estos documentos y el trabajo preexistente que debe conservarse.
- Sincronizados y verificados los cinco documentos en la rama GitHub `codex/continuity-protocol-2026-12-09`, bajo `practice-studio-project/`; sin merge, despliegue ni actualización del fuente funcional remoto.

- Verificación de cierre: 69/69 pruebas aprobadas, build correcto y diff sin errores de espacios.

## 3.7.0 · implementada localmente, activación online pendiente

Cuentas por correo OTP/Google PKCE opcional, admin remoto, catálogo dinámico, Storage privado y gestión de accesos. Base funcional `51a4d0d`. Ver `tasks/release-3.7.md` para pruebas y límites.

## 3.6.0 · implementada localmente

Administrador editorial local y ficha pública de materiales, estados/revisiones, archivos y preparación Gumroad sin activar cobros. Ver `tasks/release-3.6.md`.

Las versiones anteriores conservan sus notas en `tasks/` y VERIFICATION.md. Esta reconstrucción no afirma que todas hayan sido desplegadas.

## 3.9.0-lyrics-pilot.3 · 2026-12-16 · piloto sin desplegar

- Ortografía armónica contextual con bemoles, bajo y transposición; tonalidades y herramientas modales ampliadas.
- Anclajes manuales sobre sílabas, edición/eliminación con deshacer; Letra y Chart Profesional personal separados, exportación por vista y filas instrumentales horizontales sin timestamps.
- Mi biblioteca y favoritos locales separados del catálogo editorial/PDF.
- Tiempo1 ajustable para fase/acento del click y WAV, con explicación de límites; pulso doble/mitad conserva compás.
- Correcciones de inicio vacío, alineación/especificidad del editor, actualización de tono y apertura/espacio de paneles de audio.
- 105pruebas/build; QA Chromium escritorio y390px. Reindexación y GitHub se verifican mediante artefactos pilot3 en graphify-out; proveedores privados y producción siguen pendientes.

## 3.9.0-lyrics-pilot.4 · 2026-12-16 · corrección del editor

- Acordes pulsables/editables con transposición conservada, también en Chart Profesional personal; lectura protegida.
- Eliminar páginas vacías individuales o todas, con Deshacer/Rehacer; última página y contenido instrumental conservados.
- Etiquetas/controles excluidos del texto persistido y exportado; ajustes de impresión y ayuda de edición.
- 109pruebas y build; investigación de editores GitHub documentada, sin instalar dependencias. Cierre verificable de navegador/índices/sincronización en artefactos pilot4.
