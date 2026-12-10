#!/bin/zsh
cd -- "$(dirname -- "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  print 'No se encontró Node.js. Instala la versión LTS antes de abrir el administrador.'
  read '?Pulsa Enter para cerrar.'
  exit 1
fi
print 'Abre http://127.0.0.1:4313/admin/ cuando aparezca Administración WLS.'
npm run admin
