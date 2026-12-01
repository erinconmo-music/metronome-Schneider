#!/bin/zsh
cd "${0:A:h}"
if [[ ! -x .venv/bin/python ]]; then
  echo 'Prepara el entorno siguiendo companion/README.md.'
  exit 1
fi
.venv/bin/python companion/start.py
