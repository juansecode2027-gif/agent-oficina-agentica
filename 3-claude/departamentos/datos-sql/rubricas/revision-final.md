---
id: revision-final
nombre: Revisión del guion para lo real, después de la copia
paso: revision-final
revisor: revisor-rendimiento-seguridad-datos
version: 0.1.0
fecha: 2026-11-19
estado: borrador
---

# Rúbrica · Revisión final (lo que se va a aplicar en lo real)

La usa el **Revisor de rendimiento y seguridad de datos** en el paso `revision-final`, cuando Juanse ya aplicó el guion en la copia, comparó los conteos en la puerta del medio y aprobó tocar los datos reales, y el Ingeniero escribió el guion para lo real (`reporte-migracion.md`). Tú no ves los conteos de la copia: los comparó Juanse al aprobar, y si no coincidían habría rechazado. Lo que aquí se mira es **la distancia entre lo que salió bien en la copia y lo que se va a hacer en lo real**: que sea lo mismo, nada más y nada menos, y que se pueda deshacer.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia: archivo, línea o cifra. Sin evidencia no hay veredicto.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse.
- No corrijas nada tú: quien escribe nunca verifica.
- Los agentes **no aplican** nada. Aplicar en lo real es de Juanse, después de la aprobación final.
- Nunca copies datos sensibles a tu reporte: anota su tipo y su ubicación.
- Los criterios de las rúbricas de copia que se repiten aquí (I1, I2, I3, I5, I6, J1 a J4, Z1, Z2 y Z4) significan lo mismo; mira en [revision-copia.md](revision-copia.md) cómo se califica cada uno.
- La columna **Comprueba** dice quién decide. Los de `código` llegan ya decididos y no se recalifican; los de `juez` los calificas tú. Si uno de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

### Los que se repiten de la revisión de la copia

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| I1 | **Cada migración dice cómo revertirse** | Buscar el archivo `.down.sql` o el bloque `-- Revertir:` | código | `bloquea` | `ingeniero-migracion-datos` |
| I2 | **Las migraciones viejas no se tocan** | Las migraciones de la base no aparecen editadas ni borradas | código | `bloquea` | `ingeniero-migracion-datos` |
| I3 | **Hay conteos antes y después** en `supabase/verificacion/` | Buscar `count(...)` en lo agregado a esa carpeta | código | `bloquea` | `ingeniero-migracion-datos` |
| I5 | **Lo que borra o cambia datos queda marcado para la puerta** | Leer el SQL de las migraciones nuevas, sin sus comentarios | código | `bloquea` | `ingeniero-migracion-datos` |
| I6 | **Ningún `DELETE` ni `UPDATE` va sin `WHERE`** | Buscar sentencias sin `WHERE` en las migraciones nuevas | código | `bloquea` | `ingeniero-migracion-datos` |
| J1 | **Sin secretos** en los scripts, la configuración ni los documentos | Buscar patrones de llaves en lo agregado, sin mostrar su valor | código | `bloquea` | `ingeniero-migracion-datos` |
| J2 | **Sin conexiones reales** escritas en ningún archivo de `supabase/` | Buscar esos patrones en lo agregado, sin mostrar su valor | código | `bloquea` | `ingeniero-migracion-datos` |
| J3 | **Row Level Security en cada tabla nueva** | Cada `CREATE TABLE` nuevo tiene su `ENABLE ROW LEVEL SECURITY` | código | `bloquea` | `ingeniero-migracion-datos` |
| J4 | **Los datos sensibles se reportan por tipo y ubicación**, sin copiar su contenido | Leer los documentos y las políticas | juez | `bloquea` | `ingeniero-migracion-datos` |
| Z1 | **Cada cambio está en la ruta de su dueño** | Los cambios contra los permisos por rol del piso | código | `bloquea` | `ingeniero-migracion-datos` |
| Z2 | **La estructura no cambia:** ningún archivo movido, renombrado ni borrado | Los cambios desde la base no tienen borrados ni renombres | código | `bloquea` | `ingeniero-migracion-datos` |
| Z4 | **Nada de lo que los agentes afirman contradice lo que hay** en la copia | Las fuentes citadas contra los datos reales | código | `bloquea` | `ingeniero-migracion-datos` |

### Propios de este paso

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| I8 | **Se toca exactamente lo aprobado:** ninguna migración, tabla ni cantidad de filas fuera de la lista que Juanse aprobó en la puerta del medio | Comparar el guion para lo real con `reporte-migracion-copia.md` y con la solicitud de aprobación aparte del Líder | juez | `bloquea` | `ingeniero-migracion-datos` |
| I9 | **El guion para lo real se puede seguir y deshacer:** dice el orden, el respaldo previo con su comprobación y la reversión paso a paso | Leer `reporte-migracion.md` como quien lo va a seguir | juez | `bloquea` | `ingeniero-migracion-datos` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia, más `reporte-revision-datos.md`.

## Historial

- **0.1.0** (2026-11-19): primera versión (decisión A80). En borrador hasta que Juanse apruebe el piso.
