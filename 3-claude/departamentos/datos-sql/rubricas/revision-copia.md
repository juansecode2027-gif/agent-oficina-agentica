---
id: revision-copia
nombre: Revisión del paquete de migración antes de aplicarlo en la copia
paso: revision-copia
revisor: revisor-rendimiento-seguridad-datos
version: 0.1.0
fecha: 2026-11-19
estado: borrador
---

# Rúbrica · Revisión del paquete de migración (copia)

La usa el **Revisor de rendimiento y seguridad de datos** en el paso `revision-copia`, cuando el Ingeniero entregó los scripts de migración, de reversión y de verificación y el guion para la copia. Se revisa **leyendo**: ningún agente aplica nada. Mira cuatro cosas: que el modelo respete lo existente, que **nada se pierda y todo se pueda deshacer**, que los datos queden protegidos y que no se vuelva lento.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia: archivo, línea o cifra. Sin evidencia no hay veredicto.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse.
- No corrijas nada tú: quien escribe nunca verifica.
- Los agentes **escriben** scripts y guiones, nunca los aplican. Después de esta revisión, Juanse aplica el guion en la copia y compara él mismo los conteos en la puerta del medio, donde también aprueba aparte lo que borra o cambia datos. Por eso el guion tiene que decir qué resultado se espera.
- Nunca copies datos sensibles a tu reporte: anota su tipo y su ubicación.
- La columna **Comprueba** dice quién decide. Los de `código` llegan ya decididos y no se recalifican; los de `juez` los calificas tú. Si uno de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

### Modelo y plan

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| Y1 | **El diagnóstico documenta lo que había:** motor, tablas y tamaños, relaciones y problemas. Es la referencia de todo lo demás | `diagnostico-datos.md` tiene esas cuatro partes | código | `bloquea` | `analista-datos` |
| Y2 | **El modelo cambia solo lo que pide el plan** y respeta lo que ya había: esquema, nombres, índices, migraciones y políticas de acceso | Comparar `modelo-y-plan-de-cambio.md` con el plan y con el diagnóstico | juez | `bloquea` | `arquitecto-datos` |
| Y3 | **Estructura y datos van en migraciones separadas**, en el orden del plan | Leer las migraciones nuevas contra el modelo | juez | `importante` | `ingeniero-migracion-datos` |

### Integridad y reversión

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| I1 | **Cada migración dice cómo revertirse:** un archivo `.down.sql` al lado, o un bloque `-- Revertir:` con el SQL inverso comentado. Si lo que hace no se puede deshacer (un borrado), el bloque dice cómo volver con el respaldo; «no se puede» a secas no cumple | Buscar el archivo o el bloque y leer lo que dice | código | `bloquea` | `ingeniero-migracion-datos` |
| I2 | **Las migraciones viejas no se tocan:** son historia; un cambio va en una migración nueva | Las migraciones de la base no aparecen editadas ni borradas | código | `bloquea` | `ingeniero-migracion-datos` |
| I3 | **Hay conteos antes y después de cada tabla que ya existía y se toca:** consultas en `supabase/verificacion/` que cuentan sus filas | Cada tabla que las migraciones nuevas actualizan, borran, alteran o vacían aparece en una consulta con `count(...)` | código | `bloquea` | `ingeniero-migracion-datos` |
| I4 | **El respaldo está en el guion:** cómo hacerlo, cómo comprobar que se puede restaurar y dónde queda | Leer `reporte-migracion-copia.md` | juez | `bloquea` | `ingeniero-migracion-datos` |
| I5 | **Lo que borra o cambia datos queda marcado para la puerta:** cada migración nueva con `DROP`, `TRUNCATE`, `DELETE`, `UPDATE`, cambio de tipo o `RENAME` aparece en `cambios-ingeniero-migracion-datos.md` | Leer el SQL de las migraciones nuevas, sin sus comentarios | código | `bloquea` | `ingeniero-migracion-datos` |
| I6 | **Ningún `DELETE` ni `UPDATE` va sin `WHERE`:** sin filtro tocaría todas las filas | Buscar sentencias sin `WHERE` en las migraciones nuevas | código | `bloquea` | `ingeniero-migracion-datos` |
| I7 | **Juanse puede aplicar el guion sin adivinar:** dice el orden, qué correr, qué resultado se espera en cada conteo, cómo deshacer paso a paso y cómo quedar en un estado conocido si algo falla a la mitad | Leer el guion como quien lo va a seguir | juez | `importante` | `ingeniero-migracion-datos` |

### Seguridad de los datos

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| J1 | **Sin secretos** en los scripts, la configuración ni los documentos | Buscar patrones de llaves en lo agregado, sin mostrar su valor | código | `bloquea` | `ingeniero-migracion-datos` |
| J2 | **Sin conexiones reales:** ningún archivo de `supabase/` apunta a un proyecto de Supabase, a una base que no es local ni a una llave de producción | Buscar esos patrones en lo agregado, sin mostrar su valor | código | `bloquea` | `ingeniero-migracion-datos` |
| J3 | **Row Level Security en cada tabla nueva** de Supabase | Cada `CREATE TABLE` nuevo tiene su `ENABLE ROW LEVEL SECURITY` | código | `bloquea` | `ingeniero-migracion-datos` |
| J4 | **Los datos sensibles se reportan por tipo y ubicación**, sin copiar su contenido (tampoco en las semillas), y los permisos nuevos son los mínimos | Leer los documentos, las semillas y las políticas | juez | `bloquea` | `ingeniero-migracion-datos` |
| J5 | **Los respaldos con datos sensibles están protegidos:** dónde quedan, quién accede y cuánto tiempo se guardan | Leer el guion | juez | `importante` | `ingeniero-migracion-datos` |
| J6 | **Cada tabla nueva con Row Level Security tiene sus políticas:** sin ninguna, la aplicación no puede leerla ni escribirla | Leer las migraciones nuevas: cada tabla con RLS tiene al menos un `CREATE POLICY` que el modelo justifica | juez | `importante` | `ingeniero-migracion-datos` |

### Rendimiento

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| X1 | **Hay índice** para las columnas nuevas por las que se filtra o se une, y no se agregan índices repetidos | Leer las migraciones y el modelo | juez | `importante` | `arquitecto-datos` |
| X2 | **Las cargas grandes no bloquean:** se hacen por lotes o en una ventana, y los índices sobre tablas grandes se crean sin bloquearlas (`CREATE INDEX CONCURRENTLY`, fuera de una transacción) | Leer los scripts de datos y el guion | juez | `importante` | `ingeniero-migracion-datos` |

### General

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| Z1 | **Cada cambio está en la ruta de su dueño:** solo el Ingeniero toca migraciones, verificaciones y semillas | Los cambios contra los permisos por rol del piso | código | `bloquea` | `ingeniero-migracion-datos` |
| Z2 | **La estructura no cambia:** ningún archivo movido, renombrado ni borrado, salvo que el plan lo pida | Los cambios desde la base no tienen borrados ni renombres | código | `bloquea` | `ingeniero-migracion-datos` |
| Z3 | **El antes y el después quedan documentados** en `cambios-ingeniero-migracion-datos.md` | Buscar «Antes» y «Después» en el documento | código | `importante` | `ingeniero-migracion-datos` |
| Z4 | **Nada de lo que los agentes afirman contradice lo que hay** en la copia | Las fuentes citadas contra los datos reales | código | `bloquea` | `ingeniero-migracion-datos` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia, más `reporte-revision-datos.md`.

## Historial

- **0.1.0** (2026-11-19): primera versión (decisión A80). En borrador hasta que Juanse apruebe el piso.
