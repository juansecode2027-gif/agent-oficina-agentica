#!/usr/bin/env bash
# Desplegar · kit de operación de la oficina DevMinus (A101). Plataforma: Vercel.
#
# Publica la versión actual en pruebas o en producción, publica en pruebas la versión que hoy está en producción
# (ensayo de la vuelta atrás) o vuelve producción a la versión anterior. Lo corren los flujos de GitHub Actions del
# proyecto, nunca un agente. La aprobación de producción la da el entorno «produccion» de GitHub, no este script.
#
#   bash ops/desplegar.sh --entorno pruebas|produccion [--version-anterior] [--volver-atras] [--ensayo]
#
# Necesita VERCEL_CLI_VERSION y los secretos VERCEL_TOKEN, VERCEL_ORG_ID y VERCEL_PROJECT_ID.
# Deja la dirección publicada en la salida `url` del paso (GITHUB_OUTPUT).
set -euo pipefail

ENTORNO=""
ANTERIOR=0
VOLVER=0
ENSAYO=0

while [ $# -gt 0 ]; do
  case "$1" in
    --entorno) ENTORNO="${2:-}"; shift 2 ;;
    --version-anterior) ANTERIOR=1; shift ;;
    --volver-atras) VOLVER=1; shift ;;
    --ensayo) ENSAYO=1; shift ;;
    *) echo "opción desconocida: $1" >&2; exit 2 ;;
  esac
done

case "$ENTORNO" in
  pruebas) DESTINO="preview"; PROD=() ;;
  produccion) DESTINO="production"; PROD=(--prod) ;;
  *) echo "--entorno tiene que ser pruebas o produccion" >&2; exit 2 ;;
esac

if [ "$VOLVER" -eq 1 ] && [ "$ENTORNO" != "produccion" ]; then
  echo "la vuelta atrás es de producción; en pruebas se ensaya con --version-anterior" >&2
  exit 2
fi
if [ "$ANTERIOR" -eq 1 ] && [ "$ENTORNO" != "pruebas" ]; then
  echo "--version-anterior solo se publica en pruebas: es el ensayo de la vuelta atrás" >&2
  exit 2
fi

: "${VERCEL_CLI_VERSION:?falta VERCEL_CLI_VERSION (versión fija de la CLI de Vercel)}"
VERCEL=(npx --yes "vercel@${VERCEL_CLI_VERSION}")

# Corre la CLI; en ensayo solo muestra el comando, con la llave tapada.
correr() {
  if [ "$ENSAYO" -eq 1 ]; then
    echo "ENSAYO: vercel $* --token ***" >&2
    echo "https://ensayo.invalid"
    return 0
  fi
  : "${VERCEL_TOKEN:?falta el secreto VERCEL_TOKEN}"
  "${VERCEL[@]}" "$@" --token "$VERCEL_TOKEN"
}

salida_url() {
  echo "Dirección: $1"
  if [ -n "${GITHUB_OUTPUT:-}" ]; then echo "url=$1" >> "$GITHUB_OUTPUT"; fi
}

if [ "$VOLVER" -eq 1 ]; then
  echo "Volviendo producción a la versión anterior…"
  correr rollback   # VERIFICAR en el repositorio de prueba (parte 5): opciones de `vercel rollback` en la versión fijada
  salida_url "${URL_PRODUCCION:-}"
  exit 0
fi

DIRECTORIO="."
if [ "$ANTERIOR" -eq 1 ]; then
  if ! git rev-parse -q --verify "refs/tags/produccion" > /dev/null; then
    echo "Primera publicación: no hay una versión anterior en producción que ensayar."
    salida_url ""
    exit 0
  fi
  DIRECTORIO="$(mktemp -d)/anterior"
  git worktree add --detach "$DIRECTORIO" produccion > /dev/null
  echo "Ensayo de la vuelta atrás: se publica en pruebas la versión $(git rev-parse --short produccion), con la base de datos ya migrada."
fi

cd "$DIRECTORIO"
correr pull --yes --environment="$DESTINO" > /dev/null
correr build "${PROD[@]}" > /dev/null
URL="$(correr deploy --prebuilt "${PROD[@]}" | tail -n 1)"
salida_url "$URL"
