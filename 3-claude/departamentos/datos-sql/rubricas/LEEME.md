# Rúbricas del Loop 2 de Datos

Una rúbrica es la lista exacta de criterios con la que un revisor califica el trabajo del Ingeniero en un paso de revisión del grafo. **La rúbrica se llama como el paso** (`<paso>.md`), así el ejecutor la encuentra sola. Tienen el mismo formato que las de AI Engineering, Frontend y Backend: columna **Comprueba** (`código` o `juez`, decisión A54) y gravedad `bloquea`, `importante` o `sugerencia`.

| Archivo | Paso | Quién califica | Qué mira |
|---|---|---|---|
| [revision-copia.md](revision-copia.md) | `revision-copia` | Revisor de rendimiento y seguridad de datos | El paquete de migración (scripts, reversión, verificación y guion) antes de que Juanse lo aplique en la copia |
| [revision-final.md](revision-final.md) | `revision-final` | Revisor de rendimiento y seguridad de datos | Que lo que se va a aplicar en lo real sea lo mismo que salió bien en la copia y lo que Juanse aprobó |

## Para qué caso son

Para **cambios grandes sobre los datos de un proyecto que ya existe** (objetivo 1 u objetivo 2) con el stack estándar: **Supabase con PostgreSQL**, migraciones en `supabase/migrations/` y consultas de verificación en `supabase/verificacion/`. Se respetan su esquema, sus convenciones y el orden de sus migraciones.

## Decisiones de Juanse

- **Los agentes escriben, nunca aplican** (2026-11-19, A80, igual que Backend): ninguna herramienta del catálogo se conecta a una base. Juanse aplica el guion en la copia, compara los conteos con los esperados en la puerta del medio y, con su aprobación aparte, lo aplica en lo real.
- **Row Level Security obligatorio** en cada tabla nueva de Supabase (de Backend, 2026-11-18).
- Cada migración dice cómo revertirse: un archivo `.down.sql` al lado o un bloque `-- Revertir:` comentado.

## Cuenta

- `revision-copia`: 22 criterios, 13 de código y 9 de juez; 15 bloquean.
- `revision-final`: 14 criterios, 11 de código y 3 de juez; 14 bloquean.
- Ids propios del piso, sin repetir los de otros pisos (decisión A79): **Y** (modelo y plan), **I** (integridad y reversión), **J** (seguridad de los datos), **X** (rendimiento) y **Z** (general). Las comprobaciones de código están en `3-claude/arnes/motor/comprobaciones.py`.

## Lo que todavía no se comprueba

- **Probar las migraciones en una base inventada:** necesita Docker con Supabase local o PGlite, en evaluación (ver Backend). Mientras tanto, I1 a I6 y J2 y J3 revisan el SQL sin ejecutarlo.
- **Que los conteos de la copia coincidan con lo esperado:** ningún agente los ve, porque una aprobación solo devuelve sí o no (y el motivo si rechaza). Los compara Juanse en la puerta del medio, con lo que el guion anuncia; si no coinciden, rechaza y vuelve al diseño. Un canal para adjuntar resultados quedó aplazado (P53).
- **Una sentencia con `WHERE` solo dentro de una subconsulta** (`UPDATE t SET a = (SELECT … WHERE …)`) pasa I6 aunque toque todas las filas: lo mira el juez al leer el SQL.

## Revisión con Opus (2026-11-19)

Antes de unirlas, se revisaron con Opus. Cambió: el Analista corrige su propio diagnóstico (antes un hallazgo de Y1 volvía al Ingeniero); los conteos de la copia los compara Juanse en la puerta, porque el Revisor no puede verlos (se quitó el criterio que los pedía); I1 no acepta «no se puede» sin decir cómo volver con el respaldo; I3 exige el conteo de cada tabla que ya existía y se toca, no uno cualquiera; se sumó J6 (políticas en cada tabla con RLS) y se precisaron I7, J4 y X2.

## Versiones

Cada rúbrica lleva su `version` en el encabezado y su historial al final. Cambiar una rúbrica es cambiar la memoria procedimental: con aprobación de Juanse.
