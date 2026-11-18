---
id: pruebas
nombre: Pruebas que protegen lo que ya funcionaba y cierran el acceso indebido
paso: pruebas
revisor: tester-backend
version: 1.0.0
fecha: 2026-11-18
estado: borrador
---

# Rúbrica · Pruebas del backend

La usa el **Tester Backend** en el paso `pruebas`, en paralelo con la revisión de seguridad y rendimiento. Lo primero es **no romper lo que ya funcionaba**; lo segundo, que lo nuevo quede probado, incluido quién **no** debe poder entrar.

## Cómo calificar

- Cada criterio termina en **cumple** o **no cumple**, con su evidencia (comando, archivo o cifra). Sin evidencia no hay veredicto.
- `bloquea` devuelve el trabajo al responsable; `importante` queda en el resumen para Juanse.
- No corrijas el código de la aplicación para que una prueba pase.
- Las pruebas usan Vitest con Supertest por defecto; si el repositorio ya tiene otra librería, se usa la suya. La base de datos y los servicios externos se simulan.
- La columna **Comprueba** dice quién decide. Los de `código` llegan ya decididos y no se recalifican; los de `juez` los calificas tú. Si uno de código llega «sin comprobar», califícalo tú con evidencia.

## Criterios

| Id | Qué se mira | Cómo se comprueba | Comprueba | Si falla | Responsable habitual |
|---|---|---|---|---|---|
| U1 | **Las pruebas que ya existían siguen pasando** | Correr las pruebas del proyecto en la copia de trabajo | código | `bloquea` | `ingeniero-servicios` |
| U2 | **Lo tocado tiene pruebas:** si cambió código del backend, hay pruebas nuevas o actualizadas | Comparar los archivos del backend cambiados con los archivos de pruebas cambiados | código | `bloquea` | `tester-backend` |
| U3 | **Se prueba el acceso indebido** en cada endpoint tocado que no es público: sin sesión responde 401, y la sesión de otro usuario (u otra organización) responde 403 o 404 | Leer las pruebas nuevas | juez | `bloquea` | `tester-backend` |
| U4 | **Las entradas inválidas se rechazan** con 400 y un mensaje de error coherente (regla 14) | Leer las pruebas nuevas | juez | `importante` | `tester-backend` |
| U5 | **Sin datos ni servicios reales:** las pruebas no apuntan a una base que no es local, a un proyecto de Supabase ni a una llave de producción | Buscar en lo agregado a las pruebas | código | `bloquea` | `tester-backend` |
| U6 | **Cada falla dice cómo reproducirla y quién la arregla** | Leer `reporte-pruebas.md` | juez | `importante` | `tester-backend` |

## Qué entrega el revisor

`hallazgos`: uno por criterio que no cumple, con su gravedad, el `responsable` y la evidencia, más `reporte-pruebas.md`.

## Historial

- **1.0.0** (2026-11-18): primera versión (decisión A76). Que el Tester solo toque pruebas lo vigila G1 (rutas por dueño), en la rúbrica de revisión.
