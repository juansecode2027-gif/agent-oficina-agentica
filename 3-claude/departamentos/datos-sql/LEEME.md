# Piso Datos

**Identificador:** `datos-sql` (no cambia) · **Nombre en la torre:** Datos · **Familia:** Backend y datos · **Estado:** borrador, por aprobar con Juanse.

Se ocupa de los **cambios grandes sobre los datos**: reorganizar el modelo, mover y transformar datos, cuidar su rendimiento y seguridad. Los cambios pequeños atados a una función los hace Backend (ver [la frontera](../backend-apis/compartidos/frontera-con-datos.md)). Entra en el recorrido solo si hay cambios grandes de datos.

## Equipo (5 agentes, una orquestación)

| Agente | Modelo | Rol |
|---|---|---|
| [Líder de datos](agentes/lider-datos.md) | Opus | Líder orquestador |
| [Analista de datos](agentes/analista-datos.md) | Sonnet | Solo lectura |
| [Arquitecto de datos](agentes/arquitecto-datos.md) | Opus | Diseño |
| [Ingeniero de migración de datos](agentes/ingeniero-migracion-datos.md) | Sonnet | Scripts de migración; ejecuta solo con aprobación |
| [Revisor de rendimiento y seguridad de datos](agentes/revisor-rendimiento-seguridad-datos.md) | Opus | Solo lectura |

Una sola orquestación: [orquestaciones/nucleo-datos.md](orquestaciones/nucleo-datos.md). Todo el trabajo de datos comparte el mismo modelo y la misma copia de seguridad, así que va en un solo loop.

**No construido todavía (candidato aplazado P3):** Ingeniero de ETL y Analista de calidad de datos. Al sumarlos, el piso se divide en dos células (`datos-sql/modelo-migracion` y `datos-sql/etl-calidad`). Se activan cuando lleguen seguido repositorios que los necesiten.

## De dónde recibe y a quién entrega

- **Recibe** por el arnés del proyecto: la copia de trabajo y la ficha de ruta, o un caso grande que le pasa el Líder Backend.
- **Entrega** al arnés del proyecto: el resumen para la aprobación de Juanse y, ya aprobado, el modelo de datos nuevo para que Backend siga.

## Reglas propias del piso

- Antes de tocar datos hay un respaldo, y todo cambio debe poder deshacerse.
- **Borrar o cambiar datos pide una aprobación aparte de Juanse,** además de la del cambio general.
- Las pruebas se hacen sobre copias, nunca sobre los datos originales.

## Herramientas

Solo las del catálogo del **hangar 04 · Bases de datos** (`3-claude/catalogo-herramientas/`, todavía por llenar). Propuesta inicial: Supabase (PostgreSQL), Supabase CLI y pgvector como principales; Redis y MongoDB como alternativas; dbt y Metabase por evaluar.

## Archivos

- [proceso.md](proceso.md): los 12 pasos de un trabajo de datos frente a lo que cubre el equipo.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.

Fuente: planeación v1.9, secciones 7.6 y 7.9; arnés v1.1, secciones 3, 7 y 8.
