#!/usr/bin/env bash
# Aplicar migraciones · kit de operación de la oficina DevMinus (A97 y A101). Base de datos: Supabase.
#
# Respaldo, aplicar y comprobar, en ese orden y siempre ANTES del código que las necesita.
# Las migraciones las escriben los pisos de Backend y Datos; este script solo las aplica (nunca un agente).
# Supabase no deshace migraciones solo: por eso cada migración tiene que dejar funcionando la versión anterior del código
# (lo prueba el ensayo de la vuelta atrás) y el plan dice cómo revertir cada una.
#
#   bash ops/aplicar-migraciones.sh --entorno pruebas|produccion [--ensayo]
#
# Necesita SUPABASE_CLI_VERSION y el secreto SUPABASE_DB_URL del entorno. El respaldo queda en respaldos/
# y el flujo lo guarda como artefacto del proyecto (con datos: nunca sale del repositorio del proyecto, A100).
set -euo pipefail

ENTORNO=""
ENSAYO=0
CARPETA="supabase/migrations"

while [ $# -gt 0 ]; do
  case "$1" in
    --entorno) ENTORNO="${2:-}"; shift 2 ;;
    --ensayo) ENSAYO=1; shift ;;
    *) echo "opción desconocida: $1" >&2; exit 2 ;;
  esac
done

case "$ENTORNO" in
  pruebas|produccion) ;;
  *) echo "--entorno tiene que ser pruebas o produccion" >&2; exit 2 ;;
esac

if [ ! -d "$CARPETA" ] || [ -z "$(ls -A "$CARPETA" 2> /dev/null)" ]; then
  echo "No hay migraciones en $CARPETA: nada que aplicar."
  exit 0
fi

: "${SUPABASE_CLI_VERSION:?falta SUPABASE_CLI_VERSION (versión fija de la CLI de Supabase)}"
SUPABASE=(npx --yes "supabase@${SUPABASE_CLI_VERSION}")

# Corre la CLI contra la base del entorno; en ensayo solo muestra el comando, con la dirección de la base tapada.
correr() {
  if [ "$ENSAYO" -eq 1 ]; then
    echo "ENSAYO: supabase $* --db-url ***"
    return 0
  fi
  : "${SUPABASE_DB_URL:?falta el secreto SUPABASE_DB_URL del entorno $ENTORNO}"
  "${SUPABASE[@]}" "$@" --db-url "$SUPABASE_DB_URL"
}

FECHA="$(date -u '+%Y%m%d-%H%M%S')"
mkdir -p respaldos

echo "1/3 Respaldo de $ENTORNO antes de migrar"
correr db dump -f "respaldos/${ENTORNO}-${FECHA}-esquema.sql"
correr db dump --data-only -f "respaldos/${ENTORNO}-${FECHA}-datos.sql"

echo "2/3 Migraciones pendientes y aplicación"
correr db push --dry-run
correr db push

echo "3/3 Comprobación: migraciones aplicadas"
correr migration list
