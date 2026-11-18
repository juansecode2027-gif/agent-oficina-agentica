# Rúbricas del Loop 2 de Backend

Una rúbrica es la lista exacta de criterios con la que un revisor califica el trabajo de los ingenieros en un paso de revisión del grafo. **La rúbrica se llama como el paso** (`<paso>.md`), así el ejecutor la encuentra sola. Tienen el mismo formato que las de AI Engineering y Frontend: columna **Comprueba** (`código` o `juez`, decisión A54) y gravedad `bloquea`, `importante` o `sugerencia`.

| Archivo | Paso | Quién califica | Qué mira |
|---|---|---|---|
| [pruebas.md](pruebas.md) | `pruebas` | Tester Backend | Que lo que ya funcionaba siga funcionando, que lo nuevo quede probado y que el acceso indebido se cierre |
| [revision.md](revision.md) | `revision` | Revisor de seguridad y rendimiento | Contrato y compatibilidad, migraciones seguras, seguridad y rendimiento |

## Para qué caso son

Para **mejorar un backend que ya existe** (objetivo 1 u objetivo 2) con el stack estándar: **Node + Express sobre Supabase con PostgreSQL**, el backend en `backend/` (o `server/`) y las migraciones en `supabase/migrations/`. Se respetan su stack, sus endpoints y su estructura.

## Decisiones de Juanse (2026-11-18)

- **Pruebas:** Vitest con Supertest por defecto; si el repositorio ya tiene otra librería, se usa la suya.
- **Migraciones:** los agentes las escriben y **nunca las aplican**; ninguna herramienta del catálogo se conecta a una base. Cada una dice cómo revertirse con un bloque `-- Revertir:` comentado o un archivo `.down.sql`.
- **Row Level Security obligatorio** en cada tabla nueva de Supabase.

## Cuenta

26 criterios: 16 de código y 10 de juez; 19 bloquean. Las comprobaciones de código están en `3-claude/arnes/motor/comprobaciones.py`.

Las letras son de Backend y no se repiten en otros pisos: **U** (pruebas), **K** (contrato), **D** (migraciones), **V** (seguridad), **L** (rendimiento) y **G** (general).

## Lo que todavía no se comprueba

- **Probar las migraciones en una base de datos inventada:** necesita Docker con Supabase local o PGlite, y está en evaluación en el catálogo. Mientras tanto, D1 a D4 revisan el SQL sin ejecutarlo.
- **Las pruebas de un repositorio externo** (U1) corren solo si Juanse autorizó ejecutar código de ese repositorio; si no, U1 pasa al juez con la evidencia del Tester.

## Versiones

Cada rúbrica lleva su `version` en el encabezado y su historial al final. Cambiar una rúbrica es cambiar la memoria procedimental: con aprobación de Juanse.
