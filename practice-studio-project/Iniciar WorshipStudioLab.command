#!/bin/zsh
set -e
cd -- "$(dirname -- "$0")"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  print 'Instala Node.js 22 o posterior desde https://nodejs.org/ y vuelve a abrir este archivo.'
  read '?Pulsa Intro para cerrar…'
  exit 1
fi
if [[ ! -d node_modules ]]; then npm ci --ignore-scripts; fi
npm run build
open 'http://127.0.0.1:4328/#practice'
exec python3 -m http.server 4328 --bind 127.0.0.1 --directory dist
