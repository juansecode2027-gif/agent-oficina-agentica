# Piso Frontend

**Identificador:** `frontend-ux` (no cambia) · **Nombre en la torre:** Frontend · **Familia:** Frontend · **Estado:** borrador, por aprobar con Juanse.

Segundo departamento desde abajo, justo después de Recepción y triaje (decisión A13). Empieza por la interfaz porque la maqueta define qué datos y qué API necesita el backend.

## Qué hace

Recibe repositorios con interfaz web o móvil y los mejora: diagnóstico, maqueta, construcción, pruebas y revisión de calidad, accesibilidad y rendimiento. Entrega cambios listos para la aprobación de Juanse.

## Equipo (7 agentes, una orquestación)

| Agente | Modelo | Rol |
|---|---|---|
| [Líder Frontend](agentes/lider-frontend.md) | Opus | Líder orquestador |
| [Analista de interfaz](agentes/analista-interfaz.md) | Sonnet | Solo lectura |
| [Diseñador UX/UI](agentes/disenador-ux-ui.md) | Sonnet | Diseño |
| [Ingeniero de componentes](agentes/ingeniero-componentes.md) | Sonnet | Escritura de código |
| [Ingeniero de estado y datos](agentes/ingeniero-estado-datos.md) | Sonnet | Escritura de código |
| [Tester Frontend](agentes/tester-frontend.md) | Sonnet | Pruebas |
| [Revisor de calidad](agentes/revisor-calidad.md) | Sonnet | Solo lectura |

Una sola orquestación: [orquestaciones/frontend.md](orquestaciones/frontend.md). No hay células: se separaría en web y móvil solo cuando lleguen seguido aplicaciones móviles y haya que construir las dos en paralelo (arnés v1.1, sección 7).

## De dónde recibe y a quién entrega

- **Recibe** de Recepción y triaje, por el arnés del proyecto: la copia de trabajo del repositorio y su ficha de ruta.
- **Entrega** al arnés del proyecto: el resumen para la aprobación de Juanse y, si el trabajo sigue, la lista de datos y endpoints que la interfaz necesita, para Datos y Backend.

## Herramientas

Solo las del catálogo del **hangar 02 · Frontend** (`3-claude/catalogo-herramientas/`, todavía por llenar). Por defecto: React + Vite, TypeScript, CSS Modules y Zustand. Lo demás está «por evaluar» y no se usa sin aprobación.

## Archivos

- [proceso.md](proceso.md): los pasos de un frontend frente a lo que cubre el equipo.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.

Fuente: planeación v1.9, secciones 7.3 y 7.9; arnés v1.1, secciones 3, 7 y 8.
