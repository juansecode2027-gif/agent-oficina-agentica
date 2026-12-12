# Rúbricas del Loop 2 de DevOps

Una rúbrica es la lista exacta de criterios con la que un revisor califica el trabajo en un paso de revisión del grafo. **La rúbrica se llama como el paso** (`<paso>.md`), así el ejecutor la encuentra sola. Mismo formato que las de los demás pisos: columna **Comprueba** (`código` o `juez`, decisión A54) y gravedad `bloquea`, `importante` o `sugerencia`.

| Archivo | Paso | Quién califica | Qué mira |
|---|---|---|---|
| [revision.md](revision.md) | `revision` | Revisor de despliegue | Configuración (secretos, variables, permisos de la tubería) y plan (migraciones, pruebas antes de producción, vuelta atrás) |

La orquestación de incidentes no tiene rúbrica: su único revisor es el Líder y su aprobación es de Juanse.

## Para qué caso son

Para repositorios que publican en **Vercel con Supabase** (A98), con la tubería en GitHub Actions y las migraciones en `supabase/migrations/`.

## Cuenta

15 criterios: 10 de código y 5 de juez; 13 bloquean. Las comprobaciones de código se agregan a `3-claude/arnes/motor/comprobaciones.py` en la parte 2 de la construcción; hasta entonces llegan «sin comprobar» y las califica el Revisor.

Las letras son de DevOps: **C** (configuración), **P** (plan) y **G** (general).

## Lo que todavía no se comprueba

- **Que el despliegue funcione de verdad:** eso lo dicen los scripts en pruebas, no la rúbrica.
- **La seguridad del código de la aplicación y sus dependencias:** es de Ciberseguridad.

## Versiones

Cada rúbrica lleva su `version` en el encabezado y su historial al final. Cambiarla es cambiar la memoria procedimental: con aprobación de Juanse.
