# Motor local de Schneider Practice Studio 2

En este Mac el entorno y los modelos ya están instalados. Abre `Iniciar motor local.command` desde la carpeta del proyecto y visita http://127.0.0.1:8769/practice-studio/ . La raíz http://127.0.0.1:8769/ abre el metrónomo con el mismo estilo.

En Stems → Motor local y privacidad, carga `Conexion motor local.json`. Ese archivo contiene una credencial privada: no lo publiques ni lo compartas. La conexión queda en la sesión de esa ventana. La biblioteca está guardada por origen: localhost y GitHub Pages tienen bibliotecas distintas.

Para preparar otro Mac compatible con Python 3.14:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r companion/requirements.lock.txt
npm ci --ignore-scripts
npm run build
.venv/bin/python companion/server.py
```

El motor usa CPU. La primera separación o transcripción descarga modelos oficiales (aproximadamente 1 GB en total). La calidad depende del material y puede haber filtraciones entre instrumentos. HI-FI aquí significa Demucs `htdemucs_ft` con separación afinada y salida WAV float32; no activa ni reproduce el modelo propietario de Moises Pro.

El navegador de GitHub Pages puede conectarse a http://127.0.0.1:8769 con el archivo de conexión, si permite acceso a red local. Si el navegador bloquea esa conexión, utiliza la dirección local anterior: sirve exactamente la misma aplicación y conserva procesamiento privado sin túneles. No se expone un servidor público ni se modifican puertos del router. Desde otro dispositivo, localhost es ese dispositivo: este motor no es un servicio en la nube.

Funciones del motor: separación de cuatro stems; tempo y mapa de pulsos; estimación de tonalidad y acordes por cromagrama; transcripción con Whisper small y tiempos de palabra. El frontend divide palabras en sílabas y propone posiciones aproximadas de acordes. Se puede corregir cada acorde y seleccionar una sílaba para anclarlo con precisión manual. No hay garantía de transcripción exacta de canto, de identificación armónica perfecta ni de alineación fonética automática exacta.

El click usa los tiempos individuales detectados, admite ½/1×/2× y un desfase editable. Un cambio de porcentaje de tempo cambia proporcionalmente la reproducción y el click. El tempo global mostrado es una estimación; usa el mapa de pulsos para canciones con variaciones. El procesamiento de audio introduce latencia y la alineación perceptual debe revisarse en la canción real. El WAV del click se descarga por separado.

Almacenamiento: audio recibido, stems y resultados en `.data/<id-de-trabajo>/`; bibliotecas y stems guardados en IndexedDB. Se limita a una tarea activa, 80 MB de archivo, 30 minutos de audio y 8 GB de datos locales del motor. El botón Eliminar trabajo borra su copia del motor; las copias de la biblioteca y descargas se conservan. Los modelos en `.data/models` y en la caché oficial de Torch se conservan para reutilizarlos. No se incluyen en el repositorio.

Mantén el Mac y el motor encendidos mientras procesas. Cierra su terminal para detenerlo. El token se genera localmente con entropía criptográfica y el servicio escucha solo en loopback. CORS está limitado al origen de GitHub Pages y localhost. No acepta comandos, modelos, nombres de archivo ni rutas elegidos por el cliente; no descarga URLs desde el servidor.
