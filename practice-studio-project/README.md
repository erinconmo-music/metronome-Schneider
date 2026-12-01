# Schneider Practice Studio

Aplicación web independiente de práctica musical, diseñada a partir de una inspección estática autorizada de Anytune 2.7.4. No distribuye código, gráficos ni audio de Anytune. No está afiliada a Anytune.

## Uso

Importa audio local sin DRM o crea el ejercicio musical incorporado. La biblioteca, las notas, los ajustes y las marcas se almacenan en IndexedDB del navegador. Descarga los respaldos de ajustes y conserva tus originales; el navegador puede liberar almacenamiento. No existe sincronización entre equipos.

Funciones implementadas: reproducción/pausa/búsqueda, onda calculada del audio, biblioteca y búsqueda, tempo 25–200% con tono conservado, afinación ±12 semitonos y ±50 cents con tempo conservado, bucle A–B, incremento progresivo de tempo por vueltas, marcas y notas por pista, volumen, balance, selección de canales, mezcla mono, atenuación central por diferencia de canales, EQ de cinco bandas, metrónomo con Tap Tempo, exportación WAV procesada de pista o selección y respaldo/restauración JSON.

Atajos fuera de campos: Espacio, flechas izquierda/derecha, A, B, L y M. Con un bucle activo, buscar fuera del bucle vuelve a A. El metrónomo se inicia al reproducir, sigue el tempo y no detecta automáticamente el primer pulso del archivo. La atenuación central no es separación de instrumentos.

Límites: 80 MB de archivo; 30 minutos / 256 MB de audio decodificado; exportación con límite de memoria de 256 MB; 200 marcas por pista. El entrenamiento cuenta vueltas mientras la página está activa; suspender el dispositivo o el navegador puede interrumpir audio y temporizadores. La calidad de estiramiento varía según material y ajustes extremos. No se garantiza edición a precisión de muestra ni ausencia de latencia de procesamiento.

## Desarrollo

Requiere Node.js con npm y Python 3 para el servidor local.

```sh
npm ci --ignore-scripts
npm test
npm run build
npm start
```

Abre http://127.0.0.1:4173 . Para volver a ejecutar pruebas de audio reales, después de compilar copia `tests/qa.html` y `tests/qa.mjs` a `dist/`, abre `/qa.html` y pulsa Ejecutar. Estos archivos de QA se excluyen de publicación.

La aplicación es estática: publica el contenido de `dist/` en una subcarpeta de GitHub Pages. Las rutas del motor son relativas. `integration/index.html` conserva el metrónomo original y añade un enlace a `practice-studio/`. El código fuente editable se conserva también en GitHub, en `practice-studio-project/`.

## Compatibilidad y alcance

HTTPS o localhost; Web Audio, AudioWorklet, IndexedDB y módulos ES. La exportación procesada necesita AudioWorklet en OfflineAudioContext. Se verificó en el navegador integrado de Codex; no se ejecutó una matriz de Safari/Firefox/Chrome ni dispositivos físicos iOS/Android. Los formatos disponibles dependen del decodificador del navegador. Errores de códec y almacenamiento se comunican en la interfaz.

No se implementan Apple Music/iTunes, DRM, iCloud, LiveMix, plugins de audio, MIDI remoto, letras sincronizadas, ReTune por región, importación .atcfg ni paridad completa de pantallas y funciones con la aplicación nativa. No hay cuentas ni servidor de archivos; no se muestra un acceso simulado.

## Motor y licencia

SoundTouchJS `@soundtouchjs/audio-worklet` 2.1.1, con sus dependencias exactas 2.1.1, bajo MPL-2.0. Archivos de terceros sin modificar y licencia incluidos en `dist/vendor`. Fuentes oficiales: https://github.com/cutterbl/SoundTouchJS . No se cargan CDN, fuentes remotas, analítica ni servicios externos desde la app.

Ver `VERIFICATION.md` para evidencia, controles, resultados y límites de la migración.

## Versión 2: Audio Lab y Chart Studio

La separación y transcripción reales requieren el motor local gratuito: [instrucciones del motor](companion/README.md). El reproductor, el editor manual, MusicXML, las marcas y las exportaciones del navegador siguen funcionando sin el motor.

Novedades: ventana Stem Lab con perfiles estándar/HI-FI (Demucs FT), descarga individual y ZIP, solo/silencio/nivel por stem y mezcla; navegación anterior/siguiente entre marcas; nombres sobre la onda, zoom y dos canales con pico/RMS; tempo/tonalidad y mapa de acordes editable; click sobre pulsos detectados con mitad/doble y desfase; Chart Studio con transcripción, acordes sobre sílabas en negrita, edición y formato básico, MusicXML/MXL por rangos de compases, transposición de 12 semitonos, americano, Nashville, romano, solfeo, francés y alemán. Impresión/PDF y descarga ChordPro. Metrónomo rediseñado con compás, subdivisiones originales, péndulo, Tap y mitad/doble.

Los enlaces HTTPS directos a archivos de audio se importan si el servidor permite CORS y el navegador admite el códec. YouTube y Spotify se reconocen como referencias, con enlace a la fuente; no se presentan como audio descargado ni se extraen streams protegidos. Para analizarlos importa tu archivo autorizado. Se pueden descargar los originales importados, los WAV modificados, los stems y el click.

La transcripción y la sílaba sugerida son estimaciones revisables. Seleccionar una sílaba y usar “Sobre sílaba seleccionada” permite fijar manualmente la posición exacta del acorde. Las opciones de cifrado cambian los acordes del texto; el pentagrama mantiene su notación convencional, siguiendo la transposición.
