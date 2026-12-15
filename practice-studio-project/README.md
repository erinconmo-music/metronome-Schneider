> **WorshipStudioLab 3.8.0-pilot.2**: este checkout pertenece a `codex/lv-chordia-pilot`. Abrir `Iniciar WorshipStudioLab.command` o ejecutar `npm run pilot` para probar en http://127.0.0.1:4328/#practice. El reconocimiento anterior fue retirado en este piloto. Leer [estado actual, rebuild y publicación](tasks/release-3.8-pilot2.md); el documento piloto anterior conserva evidencia histórica. La versión 3.7 original no se fusionó ni publicó.

## Administración online · 3.7

Preparada para alojamiento estático HTTPS con Supabase. [Configuración en orden](tasks/admin-online.md), [variables públicas](.env.example) y [migración SQL](supabase/migrations/202612090001_online_editorial.sql). Rutas nuevas `/account.html` y `/admin/` en `dist/`. Sin configurar el proyecto, no se habilitan cuentas ni escrituras. Se conserva el admin local de 3.6.

# worshipStudioLab 3.6

Administración editorial local: abre «Iniciar administración WLS.command» o ejecuta `npm run admin`, y entra en http://127.0.0.1:4313/admin/. Permite crear canciones, subir archivos y publicar en la biblioteca del proyecto. Los originales de pago quedan fuera de la web y Gumroad se prepara con enlaces de producto reales, sin activar cobros. [Guía de uso](tasks/admin-local.md) y [estado verificado/límites](tasks/release-3.6.md). El administrador remoto con cuentas y la publicación comercial siguen pendientes.

Estudio de práctica musical y charts que funciona en el navegador. Audio, biblioteca, letras, partituras y resultados vocales permanecen en el dispositivo. El piloto actual ejecuta modelos ONNX/WASM en el navegador; no requiere servidor de audio ni envío del PCM. Los apartados 3.6/3.7 posteriores son históricos. Sin afiliación con Anytune, SingRange, Vocal Range Finder o Moises; no distribuye sus recursos ni algoritmos propietarios.

## Ediciones

- `index.html`: Full de evaluación abierta, con biblioteca existente conservada (`schneider-practice-v1`). No es una cuenta de pago.
- `trial.html`: vista de prueba con una canción, biblioteca independiente y controles de procesamiento de audio visibles/bloqueados. Permite explorar las ondas y crear el chart. No elimina las canciones de Full.

Estas dos páginas son ediciones estáticas públicas. Las restricciones de prueba son experiencia de producto, no seguridad comercial: no hay pagos, identidad, licencias seguras ni control de acceso de servidor. Para vender acceso temporal falta conectar autenticación, derechos de acceso y confirmaciones de pago verificadas en servidor. No introducir claves Stripe ni de servicios en el frontend.

## Funciones

Importación local (80 MB máximo, 30 minutos / 256 MB decodificados), reproducción, tempo 25–200%, afinación ±12 semitonos y ±50 cents, mezcla/canales/EQ, bucle A–B, entrenador, marcas con nombre y navegación. Onda detallada con zoom 1–32× y vista inferior de toda la canción conectadas. Ajustes en paneles compactos con controles táctiles.

Chart Studio: documento editable único, Montserrat Semibold14pt local (OFL), formato básico, alineación, negrita/subrayado, portapapeles con alternativa de menú del dispositivo, deshacer/rehacer y acordes manuales sobre la selección. Páginas añadidas manualmente, zoom de texto, tonalidad, transposición y seis cifrados; importación TXT, exportación TXT legible y DOCX real (ZIP/OOXML), e impresión/PDF. Los acordes detectados se agrupan por nombre con desplegable de tiempos sin decimales. Los charts anteriores migran internamente conservando acordes y formato; ChordPro ya no aparece en la interfaz. MusicXML/MXL y fragmentos de compases con transposición. Busca letras por nombre/artista mediante LRCLIB y las importa localmente cuando título, artista y duración coinciden. Si hay dudas permite elegir una versión; no sobrescribe un chart editado sin confirmación. La disponibilidad y exactitud dependen del catálogo. Conserva fuente y tiempos LRC cuando existen. No transcribe voz a texto.

Registro vocal: permiso de micrófono, selección de dispositivo, detección local 50–2100 Hz, nota/cents/traza, registro de notas sostenidas 350 ms, extremos manuales, teclado de referencia, historial de hasta 20 mediciones y exportación JSON. Comparación manual de extremos de una melodía para sugerir transposiciones. No graba voz, no la sube y no determina clasificación vocal ni comodidad. La señal de referencia se excluye temporalmente de la captura para evitar autoidentificación.

Al importar o abrir audio, un worker local estima tempo global, desfase, tonalidad y acordes con peso del bajo y estabilidad temporal. Ajusta BPM y desfase del metrónomo automáticamente; conserva cambios manuales realizados durante el análisis. Ofrece alternativas de pulso mitad/doble y Tap. Silencio/ruido no se etiquetan como 100 BPM o C. No sigue tempo variable ni garantiza primer pulso exacto, precisión de muestra o latencia cero. Click ½/1×/2× y descarga WAV conservados. Los acordes son aproximaciones revisables; no sustituyen una transcripción profesional.

DESCARGAR ofrece el original en su formato real y WAV procesado completo o A–B. No hay codificador MP3/M4A: solo se descarga en esos formatos si el original ya los tiene. Nunca cambia una extensión para simular conversión.

Espacio reproduce/pausa fuera de campos de escritura, incluso con foco en botones. En letras/notas permite escribir espacios. Flechas/A/B/L/M actúan fuera de campos y diálogos. Las ondas admiten navegación táctil y flechas/Home/End.

## Desarrollo y compatibilidad

```sh
npm ci --ignore-scripts
npm test
npm run build
npm start
```

Abrir http://127.0.0.1:4173 . Python se utiliza solo como servidor de archivos opcional de desarrollo; la web publicada no depende de él. Publicar `dist/` en HTTPS. `integration/` contiene el metrónomo de la raíz con estilo compartido.

Requiere Web Audio/AudioWorklet, IndexedDB, módulos ES y permiso para el micrófono. Los formatos dependen del navegador. Exportar audio procesado requiere AudioWorklet en OfflineAudioContext. Se verificó Safari de escritorio; medidas de tablet son simulación, no prueba de iPad físico. La prueba con voz humana real y la matriz iPad/Safari/Chrome siguen pendientes.

La biblioteca no se sincroniza entre dispositivos. El navegador puede liberar almacenamiento: conserva originales y respaldos JSON/TXT/DOCX. La retirada del companion no borra modelos, claves o archivos personales; el código histórico local se archivó en evidence/legacy-engine y está excluido de publicación.

SoundTouchJS 2.1.1 MPL-2.0 sin modificar; OSMD 2.3.1 BSD y fflate 0.8.2 MIT en score-vendor. Ver avisos/licencias incluidos. VERIFICATION.md documenta cobertura y límites reales.

La búsqueda online se inicia por acción del usuario. Importar letras y completar el análisis no insertan acordes automáticamente. El apartado de búsqueda se minimiza al importar una coincidencia. Solo se envía nombre/artista a LRCLIB; nunca audio. API pública con identificación de cliente, timeout15s y respuesta máxima2MB. No implica licencia general de redistribución de letras o catálogo compartido. Consulta https://lrclib.net/docs .

El click entra al mismo procesador y cadena de salida que el audio para compartir su latencia; comparte volumen, EQ y afinación. Conserva reloj, fase, velocidad y bucle del transporte. La ruta de cancelación central recibe click de polaridad opuesta para no anularlo. Es una corrección de implementación con pruebas de conexiones/reloj; su sincronía auditiva sigue pendiente de verificación real.

Registro de revisión histórica3.3: 49 pruebas Node/DOM aprobadas y compilación correcta. Verificación en navegador de escritorio con vistas de1440,1024,768 y390px: doble onda, biblioteca plegable, velocidad75%, afinación+3, click½/1×, marcadores, edición manual de chart y transposiciónC→C#. DOCX descargado y comprobado como ZIP/OOXML. Revisión visual independiente aprobada tras corregir doble desplazamiento. Registro vocal organizado en tres pasos: grave cómodo, agudo cómodo y rango; no asigna una clasificación vocal. El flujo con voz humana real, iPad físico, impresión PDF y presentación visual en Word siguen pendientes. Las páginas en pantalla se añaden manualmente; el navegador pagina al imprimir. Ver VERIFICATION.md para límites y evidencia.

Pruebas de desarrollo usan jsdom31.0.1 exclusivamente como devDependency (Node22.22.2/24.15 o26 compatibles según su engines). No entra en dist ni en el navegador del usuario.

## Laboratorio y biblioteca3.4

Herramientas incluye metrónomo independiente (30–300BPM, compás, divisiones y Tap), piano sintetizado táctil/teclado,12tipos de acordes en12raíces, inversiones/arpegios y grados de escalas mayor/menor natural. Se detiene audio auxiliar al salir de herramientas. Biblioteca reúne charts locales y futuras publicaciones por mes/formato/artista. El catálogo inicia vacío; ver tasks/publishing-collections.md para subir documentos propios/autorizados. Servicios USD19.99 y4.99 preparan solicitudes locales, sin cobro ni envío. LaCuerda abre su catálogo externo: no se replica ni importa automáticamente.

Marca visible e iconos nuevos worshipStudioLab; se conservan claves de almacenamiento y formato de respaldos anteriores por compatibilidad. El tempo/tonalidad se analizan al cargar audio; al recuperar un análisis se aplica el BPM detectado sin pisar decisiones manuales. No concluyente no se sustituye por100BPM ni porC.

Estado3.4:55 pruebas Node/DOM aprobadas, build/audit correctos y revisión visual independiente aprobada. Nueva importación original comprobó análisis automático, con tonalidadC y tempo no concluyente comunicado honestamente. Validación visual escritorio/tablet/móvil; no equivale a prueba de iPad físico ni voz humana. Ver VERIFICATION.md para detalles.

## Versión 3.5 · portada y biblioteca claras

La entrada principal abre la portada. Rutas: `#home`, `#library`, `#practice`, `#chart`, `#tools`, `#voice` y `#song/<id>`. Biblioteca permite combinar búsqueda y filtros, alternar cuadrícula/lista y organizar listas guardadas en este navegador. La colección de muestra incluye seis ejercicios originales y guías instrumentales sintetizadas bajo demanda; no son grabaciones comerciales. La ficha de canción reutiliza el editor y sus exportaciones, sin migrar ni borrar documentos existentes. Las referencias de YouTube se abren fuera de la app y no importan su audio.

Los accesos de Google/correo y Agendar demo informan que esos servicios todavía no están conectados. Se puede probar la evaluación sin cuenta. No hay autenticación, suscripción, agenda o sincronización remota activa. No incluir secretos en esta web estática.
