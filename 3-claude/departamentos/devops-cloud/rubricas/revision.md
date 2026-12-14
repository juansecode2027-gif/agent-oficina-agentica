---
id: revision
nombre: Configuración y plan de despliegue
paso: revision
revisor: revisor-despliegue
version: 1.1.0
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
| CF1 | **Sin secretos** en la configuración, los flujos ni los documentos | Buscar patrones de llaves en lo agregado, sin mostrar su valor | código | `bloquea` | `ingeniero-plataforma` |
| CF2 | **Ningún `.env` real en el repositorio:** no aparece en los cambios ninguna variante salvo `.env.example`, y `.gitignore` ignora `.env` | Los cambios y las líneas de `.gitignore` | código | `bloquea` | `ingeniero-plataforma` |
| CF3 | **`.env.example` completo y sin valores:** cada variable que usa el código aparece, y ninguna tiene un valor que parezca real | Variables de `process.env.`, `import.meta.env.` y `Deno.env.get` contra los nombres del archivo; un valor cuenta como real si no está vacío, no es de ejemplo y no apunta a `localhost` | código | `bloquea` | `ingeniero-plataforma` |
| CF4 | **Los archivos de configuración se leen bien:** cada JSON tocado se lee como JSON, y cada flujo tocado no usa tabulaciones y tiene `on:` y `jobs:` en el primer nivel | Leer cada archivo | código | `bloquea` | `ingeniero-plataforma` |
| CF5 | **Permisos mínimos en la tubería:** cada flujo tocado declara `permissions` y ninguno pide `write-all` | Leer cada flujo tocado | código | `bloquea` | `ingeniero-plataforma` |
| CF6 | **Acciones con versión fija:** ningún `uses:` apunta a una rama (`@main`, `@master`, `@HEAD`) ni va sin versión | Leer cada flujo tocado | código | `importante` | `ingeniero-plataforma` |
| CF7 | **Pruebas antes de publicar:** si un flujo publica, compila y corre las pruebas antes, y no imprime secretos | Leer el orden de los pasos del flujo | juez | `bloquea` | `ingeniero-plataforma` |

### Plan

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| PD1 | **El plan tiene sus secciones:** Migraciones, Pruebas, Vuelta atrás, Producción y Riesgos | Buscar los encabezados en `plan-despliegue.md` | código | `bloquea` | `lider-devops` |
| PD2 | **Montaje inicial cuando es la primera vez:** si el diagnóstico dice que el repositorio nunca se publicó, el plan trae la lista | Comparar el diagnóstico con el plan | juez | `bloquea` | `lider-devops` |
| PD3 | **Migraciones en orden:** van antes del código que las necesita, con respaldo antes de aplicarlas, y ninguna que borre datos sale junto con el código que deja de usarlos | Leer la sección Migraciones contra las migraciones nuevas | juez | `bloquea` | `lider-devops` |
| PD4 | **Cada migración dice cómo revertirse** en el plan | Leer la sección Migraciones | juez | `bloquea` | `lider-devops` |
| PD5 | **Pruebas antes que producción, con la vuelta atrás ensayada:** los comandos de pruebas y el ensayo aparecen antes que los de producción | Leer el orden de los comandos | juez | `bloquea` | `lider-devops` |

### General

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| GD1 | **Cada cambio está en la ruta de su dueño:** solo `.github/workflows/`, `vercel.json`, `.env.example` y `.gitignore`. Por eso tampoco cambian `package.json` ni las dependencias | Los cambios contra los permisos por rol del piso | código | `bloquea` | `ingeniero-plataforma` |
| GD2 | **El antes y el después quedan documentados** en `cambios-ingeniero-plataforma.md` | Buscar «Antes» y «Después» | código | `importante` | `ingeniero-plataforma` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia, más `reporte-revision.md`.

## Historial

- **1.1.0** (2026-12-12): los ids pasan a dos letras (`CF`, `PD`, `GD`) porque las 26 letras ya las usan otros pisos y las comprobaciones se buscan por id en toda la torre; sale G3 (dependencias), que ya cubre GD1; CF2 pide además que `.gitignore` ignore `.env`.
- **1.0.0** (2026-12-12): primera versión (decisión A98).
