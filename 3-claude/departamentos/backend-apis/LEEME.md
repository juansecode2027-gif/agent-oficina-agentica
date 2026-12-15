# Piso Backend

**Identificador:** `backend-apis` (no cambia) · **Nombre en la torre:** Backend · **Familia:** Backend y datos · **Estado:** borrador, por aprobar con Juanse.

Va después de Frontend y de Datos en el recorrido (decisión A13). Recibe lo que la interfaz necesita y entrega una API con su contrato, la base de datos de la aplicación y las integraciones.

## Equipo (8 agentes, una orquestación)

| Agente | Modelo | Rol | Orquestación |
|---|---|---|---|
| [Líder Backend](agentes/lider-backend.md) | Opus | Líder general del piso | Núcleo |
| [Analista de backend](agentes/analista-backend.md) | Sonnet | Solo lectura | Núcleo |
| [Arquitecto de API](agentes/arquitecto-api.md) | Opus | Diseño | Núcleo |
| [Ingeniero de servicios](agentes/ingeniero-servicios.md) | Sonnet | Escritura de código | Núcleo |
| [Ingeniero de persistencia](agentes/ingeniero-persistencia.md) | Sonnet | Escritura de código y migraciones | Núcleo |
| [Ingeniero de integraciones](agentes/ingeniero-integraciones.md) | Sonnet | Escritura de código | Núcleo |
| [Tester Backend](agentes/tester-backend.md) | Sonnet | Pruebas | Núcleo |
| [Revisor de seguridad y rendimiento](agentes/revisor-seguridad-rendimiento.md) | Opus | Solo lectura | Núcleo |

## Orquestación

Una sola: **[Núcleo de Backend](orquestaciones/nucleo-backend.md)** (`backend-apis`, 8 agentes). La API y la base de datos de la aplicación comparten el contrato y el esquema todo el tiempo, así que van en un solo loop.

**Autenticación y permisos no es una orquestación aparte** (decisión del 2026-11-05: Juanse trabaja en su máquina y no la necesita por ahora). El acceso lo revisa el Revisor de seguridad y rendimiento, que cubre todo el backend, y el stack de autenticación se pregunta como cualquier otro. Queda como candidato aplazado P8 para cuando haga falta.

**Una sola aprobación por piso:** la presenta el Líder Backend.

## De dónde recibe y a quién entrega

- **Recibe** por el arnés del proyecto: la copia de trabajo, la ficha de ruta y `necesidades-backend.md` del piso Frontend. Si hubo cambios grandes de datos, también lo que entregó el piso Datos.
- **Entrega** al arnés del proyecto: el resumen para la aprobación de Juanse, el contrato de API versionado (con aviso a Frontend si cambió) y, una vez aprobado, el paso a Producción.

## Herramientas

Solo las del catálogo (`3-claude/catalogo-herramientas/`): lectura y búsqueda, escribir documentos y editar código por rutas, comprobar sintaxis y tipos, correr las pruebas del backend (solo el Tester) e instalar los paquetes del stack. **Los agentes escriben migraciones y nunca las aplican:** ninguna herramienta se conecta a una base de datos (decisión A76). Qué lleva cada agente y qué rutas edita: `3-claude/arnes/permisos-por-rol/backend-apis.json`.

El stack estándar es **Node + Express sobre Supabase con PostgreSQL** (`backend/` o `server/`, migraciones en `supabase/migrations/`), como en hellominus.com; si el repositorio ya usa otra cosa, se respeta la suya.

## Archivos

- [proceso.md](proceso.md): los 18 pasos de un backend frente a lo que cubre el equipo.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.
- [rubricas/](rubricas/LEEME.md): los criterios con los que el Tester y el Revisor califican (27, de los cuales 17 los decide el código).
- [plantillas/](plantillas/LEEME.md): el formulario de parámetros del proyecto (A106), con perfil de stack y datos compartidos con DevOps.
- [compartidos/frontera-con-datos.md](compartidos/frontera-con-datos.md): qué hace Backend y qué hace Datos.

Fuente: planeación v1.9, secciones 7.5 y 7.9; arnés v1.1, secciones 3, 4 y 8; decisiones A11 (reemplazada), A13 y A16.
