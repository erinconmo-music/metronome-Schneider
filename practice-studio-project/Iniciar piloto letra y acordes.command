#!/bin/zsh
set -e
cd -- "${0:A:h}"
PILOT_ENV="$HOME/Library/Caches/WLS-lyrics-venv"
PILOT_PYTHON="/opt/homebrew/bin/python3.12"
if [[ ! -x "$PILOT_PYTHON" ]]; then PILOT_PYTHON="$(command -v python3)"; fi
if [[ ! -x "$PILOT_ENV/bin/python" ]]; then
  "$PILOT_PYTHON" -m venv "$PILOT_ENV"
fi
"$PILOT_ENV/bin/python" -m pip install --disable-pip-version-check -r tools/lyrics-requirements.txt
if [[ ! -d node_modules ]]; then npm ci --ignore-scripts; fi
npm run build
open 'http://127.0.0.1:4338/#practice'
exec "$PILOT_ENV/bin/python" tools/lyrics-server.py
