# WorshipStudioLab 3.8.0-pilot.4 · 2026-12-15

Rama codex/lv-chordia-pilot; fuente remoto practice-studio-project/, sin merge ni despliegue. Base funcional anterior local2d78eb5/remoto4a61d2c5f69d8840183b29eed4b263efc8e55925.

## Entrega y pruebas

21modos (mayor/menor melódica/menor armónica y rotaciones), tríadas/séptimas,26tipos incluyendo9/11/13, semidisminuido, menores con7mayor y dominantes alterados. Alterada tónica I7alt usa ejemplo con b9/#9 sinquinta; no representa todos los voicings posibles. Biblioteca de acordes plegada evita desplazar los modos bajo26tarjetas.

Eliminar retira acorde/intervalo y deja hueco; deshacer disponible hasta otra edición. manualTimeline evita que reanálisis restaure acordes eliminados, incluso vacío. Sincronía: vista previa muestra ejemplos antes/después; +250ms editable0–2000ms, ataques energéticos posteriores en ventana10–2000ms (default500). Mínimos temporales preservados, sin mover hacia atrás/cruzar. Picos de batería no prueban cambio armónico: siempre escuchar. El ajuste no se aplica automáticamente a otras canciones.

UI: marcadores, sin estabilidad de cambios; decoder original fijo. Crédito del panel Piano retirado, atribución y fuente/licencia accesibles desde Ayuda y licenses.html. No se quitan obligaciones de autoría.

npm test:92/92, npm run build:correcto. Pruebas cubren todos los modos en12raíces, ortografía/voicing alterado, límites de250ms, ataques reales sintéticos/silencio, eliminación, timeline vacío, vista previa sin mutación, aplicar/deshacer y protección de ediciones posteriores. IABreal:10de10 inicios retrasados250ms, deshacer exacto, búsqueda de ataques posteriores; eliminar/deshacer; C dórico Cm7/F7 y C7alt seleccionables. No es benchmark de precisión musical ni escucha física certificada.

## Admin y publicación

- Local: iniciar Iniciar administración WLS.command (o npm run admin), http://127.0.0.1:4313/admin/. Biblioteca del mismo proyecto http://127.0.0.1:4313/#library; piloto4328 sirve el mismo dist para reflejar publicaciones. Datos locales privados .data/editorial; no subirlos a GitHub. No migración automática al admin remoto.
- Online: /account.html y /admin/ ya implementados pero no configurados. Requisitos enorden: proyecto Supabase y migración SQL/RLS/Storage; URL/clave publishable envariables (nunca service_role); hostingHTTPS y WLS_SITE_URL/redirects; SMTP/código; registrar cuenta y asignar admin por UUID desdeSQL. Google opcional enproveedor. Probar dos cuentas reales, vencidos/desactivados, subida/publicación/retirada y descargas privadas.
- Cobros: definir titular/país/cuenta receptora Gumroad, productos/entregas/enlaces reales y condiciones/derechos/soporte. Checkout no activa Full automáticamente; webhooks y verificación de compras pendientes si se vende suscripción. Dominio propio opcional para primera prueba alojada; URLHTTPS estable obligatoria.
- Graphify: nueva extracción semántica completa sobre documentos cambiados +AST de código actual, conserva caché inmutable y excluye datos/modelos/vendor. Conteos, hashes, avisos y resultado final están en graphify-out/reindex-3.8-pilot4-status.json. No deducir precisión funcional de nodos del grafo ni inventar tokens medidos.

Límites: Safari/iPad/Android reales, micrófono físico, audios largos y diez canciones anotadas; Supabase/SMTP/OAuth/pagos externos siguen pendientes de configuración y validación. El libsoxr de esta rama ya fue reemplazado por rebuild verificable y no bloquea por su antiguo gitlink.
