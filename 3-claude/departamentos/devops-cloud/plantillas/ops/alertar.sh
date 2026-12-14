#!/usr/bin/env bash
# Alertar · kit de operación de la oficina DevMinus (A101).
#
# Una alerta = un issue en este repositorio, UNO por problema: si ya hay un issue abierto con la etiqueta,
# se le agrega un comentario en vez de abrir otro. Si el sitio se recuperó, se avisa en el issue abierto (lo cierra una persona).
# El texto sale de verificar-salud.sh: rutas, códigos y horas, sin datos personales.
#
#   bash ops/alertar.sh --resumen salud.md --etiqueta incidente [--recuperado] [--ensayo]
#
# Necesita la CLI `gh` (viene en los ejecutores de GitHub) y GH_TOKEN con permiso `issues: write`.
set -euo pipefail

RESUMEN=""
ETIQUETA=""
RECUPERADO=0
ENSAYO=0

while [ $# -gt 0 ]; do
  case "$1" in
    --resumen) RESUMEN="${2:-}"; shift 2 ;;
    --etiqueta) ETIQUETA="${2:-}"; shift 2 ;;
    --recuperado) RECUPERADO=1; shift ;;
    --ensayo) ENSAYO=1; shift ;;
    *) echo "opción desconocida: $1" >&2; exit 2 ;;
  esac
done

[ -n "$ETIQUETA" ] || { echo "falta --etiqueta" >&2; exit 2; }
[ -f "$RESUMEN" ] || { echo "no encuentro el resumen $RESUMEN" >&2; exit 2; }

if [ "$ENSAYO" -eq 1 ]; then
  echo "ENSAYO: buscaría un issue abierto con la etiqueta «$ETIQUETA» y comentaría en él o abriría uno nuevo"
  exit 0
fi

ABIERTO="$(gh issue list --label "$ETIQUETA" --state open --limit 1 --json number --jq '.[0].number // empty')"

if [ "$RECUPERADO" -eq 1 ]; then
  if [ -n "$ABIERTO" ]; then
    gh issue comment "$ABIERTO" --body "El sitio volvió a responder bien a las $(date -u '+%H:%M') UTC. Ciérralo cuando sepas la causa."
  fi
  exit 0
fi

if [ -n "$ABIERTO" ]; then
  gh issue comment "$ABIERTO" --body-file "$RESUMEN"
  echo "La falla sigue: comentario en el issue #$ABIERTO"
else
  gh label create "$ETIQUETA" --color B60205 --description "Alerta de la vigilancia de producción" --force > /dev/null
  gh issue create --title "Incidente en producción: un recorrido crítico falla" --label "$ETIQUETA" --body-file "$RESUMEN"
fi
