---
id: revision
nombre: Configuración y plan de despliegue
paso: revision
revisor: revisor-despliegue
version: 1.0.0
fecha: 2026-12-12
estado: borrador
---

# Rúbrica · Revisión de despliegue

La usa el **Revisor de despliegue** en el paso `revision`. Mira dos cosas: que la **configuración** no abra huecos ni rompa la tubería, y que el **plan** se pueda ejecutar y revertir sin sorpresas.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia: archivo, línea o sección del plan. Sin evidencia no hay veredicto.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse.
- No corrijas nada tú: quien escribe nunca verifica.
- La columna **Comprueba** dice quién decide. Los de `código` llegan ya decididos y no se recalifican; los de `juez` los calificas tú. Si uno de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

### Configuración

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| C1 | **Sin secretos** en la configuración, los flujos ni los documentos | Buscar patrones de llaves en lo agregado, sin mostrar su valor | código | `bloquea` | `ingeniero-plataforma` |
| C2 | **Ningún `.env` real en el repositorio:** ni agregado ni sin ignorar | `.env` y sus variantes (salvo `.env.example`) no aparecen en los cambios y están en `.gitignore` | código | `bloquea` | `ingeniero-plataforma` |
| C3 | **`.env.example` completo y sin valores:** cada variable que usa el código aparece, y ninguna tiene un valor que parezca real | Variables de `process.env.`, `import.meta.env.` y `Deno.env.get` contra los nombres del archivo | código | `bloquea` | `ingeniero-plataforma` |
| C4 | **Los archivos de configuración se leen bien:** cada YAML y JSON tocado es válido | Leer cada archivo con su lector | código | `bloquea` | `ingeniero-plataforma` |
| C5 | **Permisos mínimos en la tubería:** cada flujo declara `permissions` y ninguno pide `write-all` | Leer cada flujo tocado | código | `bloquea` | `ingeniero-plataforma` |
| C6 | **Acciones con versión fija:** ningún `uses:` apunta a una rama (`@main`, `@master`) | Leer cada flujo tocado | código | `importante` | `ingeniero-plataforma` |
| C7 | **Pruebas antes de publicar:** si un flujo publica, compila y corre las pruebas antes, y no imprime secretos | Leer el orden de los pasos del flujo | juez | `bloquea` | `ingeniero-plataforma` |

### Plan

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| P1 | **El plan tiene sus secciones:** Migraciones, Pruebas, Vuelta atrás, Producción y Riesgos | Buscar los encabezados en `plan-despliegue.md` | código | `bloquea` | `lider-devops` |
| P2 | **Montaje inicial cuando es la primera vez:** si el diagnóstico dice que el repositorio nunca se publicó, el plan trae la lista | Comparar el diagnóstico con el plan | juez | `bloquea` | `lider-devops` |
| P3 | **Migraciones en orden:** van antes del código que las necesita, con respaldo antes de aplicarlas, y ninguna que borre datos sale junto con el código que deja de usarlos | Leer la sección Migraciones contra las migraciones nuevas | juez | `bloquea` | `lider-devops` |
| P4 | **Cada migración dice cómo revertirse** en el plan | Leer la sección Migraciones | juez | `bloquea` | `lider-devops` |
| P5 | **Pruebas antes que producción, con la vuelta atrás ensayada:** los comandos de pruebas y el ensayo aparecen antes que los de producción | Leer el orden de los comandos | juez | `bloquea` | `lider-devops` |

### General

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| G1 | **Cada cambio está en la ruta de su dueño:** solo `.github/workflows/`, `vercel.json` y `.env.example` | Los cambios contra los permisos por rol del piso | código | `bloquea` | `ingeniero-plataforma` |
| G2 | **El antes y el después quedan documentados** en `cambios-ingeniero-plataforma.md` | Buscar «Antes» y «Después» | código | `importante` | `ingeniero-plataforma` |
| G3 | **Las dependencias no cambian:** `package.json` no tiene paquetes nuevos, quitados ni de otra versión mayor | Comparar `package.json` antes y después | código | `bloquea` | `ingeniero-plataforma` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia, más `reporte-revision.md`.

## Historial

- **1.0.0** (2026-12-12): primera versión (decisión A98).
