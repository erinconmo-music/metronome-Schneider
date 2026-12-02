# Schneider Practice Studio 3

Estudio de práctica musical y charts que funciona en el navegador. Audio, biblioteca, letras, partituras y resultados vocales permanecen en el dispositivo. No requiere companion, Python de audio, modelos ni servicio IA. Sin afiliación con Anytune, SingRange, Vocal Range Finder o Moises; no distribuye sus recursos ni algoritmos propietarios.

## Ediciones

- `index.html`: Full de evaluación abierta, con biblioteca existente conservada (`schneider-practice-v1`). No es una cuenta de pago.
- `trial.html`: vista de prueba con una canción, biblioteca independiente y controles de procesamiento de audio visibles/bloqueados. Permite explorar las ondas y crear el chart. No elimina las canciones de Full.

Estas dos páginas son ediciones estáticas públicas. Las restricciones de prueba son experiencia de producto, no seguridad comercial: no hay pagos, identidad, licencias seguras ni control de acceso de servidor. Para vender acceso temporal falta conectar autenticación, derechos de acceso y confirmaciones de pago verificadas en servidor. No introducir claves Stripe ni de servicios en el frontend.

## Funciones

Importación local (80 MB máximo, 30 minutos / 256 MB decodificados), reproducción, tempo 25–200%, afinación ±12 semitonos y ±50 cents, mezcla/canales/EQ, bucle A–B, entrenador, marcas con nombre y navegación. Onda detallada con zoom 1–32× y vista inferior de toda la canción conectadas. Ajustes en paneles compactos con controles táctiles.

Chart Studio: editor visual por secciones numeradas, letras normales, selección de sílabas y acordes en negrita, cambio de orden de secciones, tonalidad, transposición y seis cifrados; importación TXT/ChordPro, exportación ChordPro e impresión/PDF. MusicXML/MXL y fragmentos de compases con transposición. No transcribe letras ni detecta acordes automáticamente. Los acordes antiguos guardados se conservan como datos, sin generar nuevos análisis.

Registro vocal: permiso de micrófono, selección de dispositivo, detección local 50–2100 Hz, nota/cents/traza, registro de notas sostenidas 350 ms, extremos manuales, teclado de referencia, historial de hasta 20 mediciones y exportación JSON. Comparación manual de extremos de una melodía para sugerir transposiciones. No graba voz, no la sube y no determina clasificación vocal ni comodidad. La señal de referencia se excluye temporalmente de la captura para evitar autoidentificación.

Metrónomo manual, Tap, click ½/1×/2×, desfase y descarga WAV. No detecta automáticamente el tempo ni el primer pulso; ajustar BPM y desfase. No se garantiza precisión de muestra o latencia cero.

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

La biblioteca no se sincroniza entre dispositivos. El navegador puede liberar almacenamiento: conserva originales y respaldos JSON/ChordPro. La retirada del companion no borra modelos, claves o archivos personales; el código histórico local se archivó en evidence/legacy-engine y está excluido de publicación.

SoundTouchJS 2.1.1 MPL-2.0 sin modificar; OSMD 2.3.1 BSD y fflate 0.8.2 MIT en score-vendor. Ver avisos/licencias incluidos. VERIFICATION.md documenta cobertura y límites reales.
