#!/usr/bin/env bash
# Busca valores en crudo en el código de una componente: solo se permiten tokens.
# La regla vive en scripts/check-tokens.mjs (la misma que usan los hooks, el pre-commit y la CI).
# Uso: bash comprobar-tokens.sh src/components/Button [más carpetas o archivos]
# Sale con código 1 si encuentra algo.
set -u
if [ $# -eq 0 ]; then
  echo "Uso: $0 <carpeta o archivo>..." >&2
  exit 2
fi
exec node "$(git rev-parse --show-toplevel)/scripts/check-tokens.mjs" "$@"
