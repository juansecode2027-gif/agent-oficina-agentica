#!/usr/bin/env bash
# Verificar salud · kit de operación de la oficina DevMinus (A101).
#
# Abre cada recorrido crítico de ops/recorridos.txt y comprueba el código HTTP que responde.
# Solo anota la ruta, el código y el tiempo: NUNCA guarda lo que responde la página (así la alerta no lleva datos personales).
# Sale con 0 si todos responden lo esperado y con 1 si alguno falla.
#
#   bash ops/verificar-salud.sh --url https://mi-app.vercel.app [--intentos 3] [--espera 20] [--resumen salud.md] [--ensayo]
set -euo pipefail

URL=""
RECORRIDOS="ops/recorridos.txt"
INTENTOS=1
ESPERA=20
RESUMEN=""
ENSAYO=0

while [ $# -gt 0 ]; do
  case "$1" in
    --url) URL="${2:-}"; shift 2 ;;
    --recorridos) RECORRIDOS="${2:-}"; shift 2 ;;
    --intentos) INTENTOS="${2:-}"; shift 2 ;;
    --espera) ESPERA="${2:-}"; shift 2 ;;
    --resumen) RESUMEN="${2:-}"; shift 2 ;;
    --ensayo) ENSAYO=1; shift ;;
    *) echo "opción desconocida: $1" >&2; exit 2 ;;
  esac
done

[ -n "$URL" ] || { echo "falta --url" >&2; exit 2; }
[ -f "$RECORRIDOS" ] || { echo "no encuentro $RECORRIDOS" >&2; exit 2; }
URL="${URL%/}"

fallos=0
revisados=0
lineas=()
while read -r ruta esperado _; do
  case "$ruta" in ""|\#*) continue ;; esac
  revisados=$((revisados + 1))
  if [ "$ENSAYO" -eq 1 ]; then
    linea="- ENSAYO \`$ruta\`: se esperaría $esperado (no se abrió nada)"
  else
    codigo="000"
    tiempo="0"
    ok=0
    i=1
    while [ "$i" -le "$INTENTOS" ]; do
      resultado="$(curl -s -o /dev/null -w '%{http_code} %{time_total}' --max-time 15 "$URL$ruta" || echo '000 0')"
      codigo="${resultado%% *}"
      tiempo="${resultado##* }"
      if [ "$codigo" = "$esperado" ]; then ok=1; break; fi
      if [ "$i" -lt "$INTENTOS" ]; then sleep "$ESPERA"; fi
      i=$((i + 1))
    done
    if [ "$ok" -eq 1 ]; then
      linea="- OK \`$ruta\`: $codigo en ${tiempo}s"
    else
      fallos=$((fallos + 1))
      linea="- FALLA \`$ruta\`: respondió $codigo (se esperaba $esperado) después de $INTENTOS intento(s)"
    fi
  fi
  echo "$linea"
  lineas+=("$linea")
done < "$RECORRIDOS"

if [ -n "$RESUMEN" ]; then
  {
    echo "## Verificación de salud"
    echo
    echo "- Sitio: $URL"
    echo "- Hora (UTC): $(date -u '+%Y-%m-%d %H:%M')"
    echo "- Versión: ${GITHUB_SHA:-local}"
    echo "- Recorridos que fallan: $fallos de $revisados"
    echo
    printf '%s\n' "${lineas[@]}"
  } > "$RESUMEN"
fi

[ "$revisados" -gt 0 ] || { echo "ops/recorridos.txt no tiene recorridos" >&2; exit 2; }
[ "$fallos" -eq 0 ]
