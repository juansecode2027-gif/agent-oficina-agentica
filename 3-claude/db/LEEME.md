# Base de datos del sistema

Una base **SQLite** local, `sistema.sqlite` (decisión del 2026-11-05: el sistema lo usa solo Juanse y corre en su máquina). Es un solo archivo, sin servidor, y Git lo ignora.

Guarda lo que cambia seguido y lo escriben varios procesos a la vez. Lo crea y mantiene `3-claude/arnes/motor/estado.py`.

| Tabla | Qué guarda |
|---|---|
| `cola` | Los repositorios en espera, activos (máximo 3) y terminados |
| `aprobaciones` | Aprobaciones pendientes y respondidas, con desde dónde se respondieron (terminal, oficina o centro) |
| `eventos` | Índice de las trazas, para consultar rápido. Se puede borrar y reconstruir |

**Lo que NO está aquí:** las trazas. Siguen siendo archivos JSONL de solo lectura en `3-claude/memoria/episodica/crudas/`, que son la fuente de verdad. El índice se rehace desde ellos con `estado_cli.py indexar`.

**Alcance por piso:** una oficina solo ve y responde las aprobaciones de su piso; el Centro de operaciones ve y responde todas. Lo aplica `estado.py` en el origen (decisión P15).

**Copia de seguridad:** Git ignora este archivo. Copia la carpeta `db/` y `memoria/episodica/` a otro disco de vez en cuando; no a la nube, porque pueden traer datos de repositorios.

**Esquema:** se versiona con `PRAGMA user_version` (hoy 1). Si algún día pasa a Postgres o Supabase (solo si otra máquina necesita verlo), la carpeta `migrations/` queda para eso.
