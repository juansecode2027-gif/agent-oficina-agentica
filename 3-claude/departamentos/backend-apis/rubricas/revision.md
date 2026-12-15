---
id: revision
nombre: Seguridad, rendimiento, contrato y migraciones
paso: revision
revisor: revisor-seguridad-rendimiento
version: 1.1.0
fecha: 2026-12-15
estado: borrador
---

# Rúbrica · Revisión de seguridad y rendimiento

La usa el **Revisor de seguridad y rendimiento** en el paso `revision`, en paralelo con las pruebas. Mira cuatro cosas: que **el contrato de API mande** y no se rompa lo que funciona, que **las migraciones sean seguras**, que el backend **no abra huecos** y que **no se vuelva lento**.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia: archivo, línea o cifra. Sin evidencia no hay veredicto.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse.
- No corrijas nada tú: quien escribe nunca verifica.
- Los agentes **escriben** migraciones, nunca las aplican. Una migración que borra o cambia datos la aprueba Juanse en la puerta del medio.
- La columna **Comprueba** dice quién decide. Los de `código` llegan ya decididos y no se recalifican; los de `juez` los calificas tú. Si uno de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

### Contrato y compatibilidad

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| K1 | **El diagnóstico documenta lo que el backend ya tenía:** stack, endpoints, esquema de datos y autenticación. Es la referencia de todo lo demás | `diagnostico.md` tiene esas cuatro partes | código | `bloquea` | `analista-backend` |
| K2 | **Ningún endpoint fuera del contrato** (regla 9): cada ruta agregada aparece en `contrato-api.md` | Las rutas de Express agregadas contra las rutas del contrato | código | `bloquea` | `ingeniero-servicios` |
| K3 | **No se rompe lo que funciona** (regla 10): ninguna ruta que ya existía se quitó ni cambió de método o de ruta | Las rutas quitadas contra las agregadas | código | `bloquea` | `ingeniero-servicios` |
| K4 | **El contrato subió de versión** si cambió, y dice qué debe saber Frontend | Leer `contrato-api.md` | juez | `importante` | `arquitecto-api` |
| K5 | **El formulario de parámetros está completo y coincide con DevOps:** si la obra creó o tocó `ops/parametros-backend.yaml`, no le falta nada obligatorio, no quedan marcadores `<<...>>` y el bloque `desde_devops` coincide con `ops/parametros.yaml` | La misma revisión de `parametros.py` que corre el lanzador antes de empezar; si el proyecto no tiene `ops/parametros.yaml`, queda sin comprobar para el juez | código | `bloquea` | `ingeniero-servicios` |

### Migraciones

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| D1 | **Lo que borra o cambia datos queda marcado para la puerta:** cada migración nueva con `DROP`, `TRUNCATE`, `DELETE`, `UPDATE`, cambio de tipo o `RENAME` aparece en `cambios-ingeniero-persistencia.md` | Leer el SQL de las migraciones nuevas, sin sus comentarios | código | `bloquea` | `ingeniero-persistencia` |
| D2 | **Cada migración dice cómo revertirse:** un bloque `-- Revertir:` con el SQL inverso comentado, o un archivo hermano `.down.sql` | Buscar el bloque o el archivo | código | `bloquea` | `ingeniero-persistencia` |
| D3 | **Las migraciones viejas no se tocan:** son historia; un cambio va en una migración nueva | Las migraciones de la base no aparecen editadas ni borradas | código | `bloquea` | `ingeniero-persistencia` |
| D4 | **Row Level Security en cada tabla nueva** de Supabase | Cada `CREATE TABLE` nuevo tiene su `ENABLE ROW LEVEL SECURITY` | código | `bloquea` | `ingeniero-persistencia` |

### Seguridad

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| V1 | **Sin secretos** en el código, la configuración ni los documentos | Buscar patrones de llaves en lo agregado, sin mostrar su valor | código | `bloquea` | `ingeniero-servicios` |
| V2 | **Cada endpoint que no es público exige sesión y comprueba que el recurso es de quien lo pide** (su usuario o su organización), con políticas de RLS que lo respalden | Leer las rutas, los middleware y las políticas | juez | `bloquea` | `ingeniero-servicios` |
| V3 | **SQL con parámetros:** ninguna consulta pega valores con plantillas o concatenación | Buscar consultas armadas en lo agregado | código | `bloquea` | `ingeniero-persistencia` |
| V4 | **Los errores no filtran detalles internos** (trazas de pila, SQL, rutas del servidor) y los registros no guardan datos personales ni secretos (regla 14) | Leer el manejo de errores y los registros | juez | `importante` | `ingeniero-servicios` |
| V5 | **Integraciones sin credenciales reales:** modo de prueba, solo los nombres de las variables de entorno y qué pasa si el servicio falla | Leer el código y `cambios-ingeniero-integraciones.md` | juez | `importante` | `ingeniero-integraciones` |

### Rendimiento

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| L1 | **No se vuelve lento:** sin consultas dentro de bucles, los listados tienen límite o paginación, y hay índice para las columnas nuevas por las que se filtra o se une | Leer las consultas y las migraciones | juez | `importante` | `ingeniero-persistencia` |

### General

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| G1 | **Cada cambio está en la ruta de su dueño** (por ejemplo, el Tester solo toca pruebas y nadie más toca migraciones) | Los cambios contra los permisos por rol del piso | código | `bloquea` | `ingeniero-servicios` |
| G2 | **La estructura no cambia:** ningún archivo movido, renombrado ni borrado, salvo que el plan lo pida | Los cambios desde la base no tienen borrados ni renombres | código | `bloquea` | `ingeniero-servicios` |
| G3 | **El antes y el después quedan documentados:** cada ingeniero que cambió algo lo explica en su `cambios-<agente>.md` | Buscar «Antes» y «Después» en cada documento | código | `importante` | `ingeniero-servicios` |
| G4 | **Nada de lo que los agentes afirman contradice lo que hay** en la copia | Las fuentes citadas contra los datos reales | código | `bloquea` | `ingeniero-servicios` |
| G5 | **Las dependencias no cambian sin aprobación:** en el `package.json` del backend no aparecen paquetes fuera de la lista permitida, no se quita ninguno y ninguno cambia de versión mayor | Comparar `package.json` antes y después | código | `bloquea` | `ingeniero-servicios` |
| G6 | **El JavaScript tocado tiene sintaxis válida** | `node --check` en cada archivo cambiado: lo lee sin ejecutarlo | código | `bloquea` | `ingeniero-servicios` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia, más `reporte-revision.md`.

## Historial

- **1.0.0** (2026-11-18): primera versión (decisión A76).
- **1.1.0** (2026-12-15): agrega K5, el formulario de parámetros completo y coincidente con DevOps (decisión A106, P65).
