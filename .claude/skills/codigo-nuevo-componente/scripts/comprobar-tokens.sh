#!/usr/bin/env bash
# Busca valores en crudo en el código de una componente: solo se permiten tokens.
# Uso: bash comprobar-tokens.sh src/components/Button [más carpetas o archivos]
# Sale con código 1 si encuentra algo.
set -u
if [ $# -eq 0 ]; then
  echo "Uso: $0 <carpeta o archivo>..." >&2
  exit 2
fi

fallos=0
revisa() {
  local titulo="$1" patron="$2"
  shift 2
  local res
  res=$(grep -rnE --include='*.css' --include='*.tsx' --exclude='*.stories.tsx' "$patron" "$@" 2>/dev/null \
    | grep -vE '^\S+:[0-9]+:\s*(//|/\*|\*)')
  if [ -n "$res" ]; then
    echo "✗ $titulo"
    echo "$res" | sed 's/^/    /'
    fallos=1
  fi
}

revisa "Colores hexadecimales" '#[0-9a-fA-F]{3,8}\b' "$@"
revisa "Colores rgb()/hsl()" '\b(rgba?|hsla?)\(' "$@"
revisa "Medidas en px, rem o em" '[0-9.]+(px|rem|em)\b' "$@"
revisa "Nombres de fuente" '\b(Lato|Literata|Arial|Helvetica|sans-serif|serif)\b' "$@"
revisa "Sombras escritas a mano" 'box-shadow:\s*[^v;]*[0-9]' "$@"
# Se acepta si la misma línea explica el sustituto: outline: none; /* sustituido por … */
revisa "Foco quitado sin sustituto" 'outline:\s*(none|0)\b[^/]*$' "$@"
revisa "Texto truncado" 'text-overflow:\s*ellipsis' "$@"

if [ $fallos -eq 0 ]; then
  echo "✓ Solo tokens"
fi
exit $fallos
