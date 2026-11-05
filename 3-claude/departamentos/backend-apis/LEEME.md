# Piso Backend

**Identificador:** `backend-apis` (no cambia) · **Nombre en la torre:** Backend · **Familia:** Backend y datos · **Estado:** borrador, por aprobar con Juanse.

Va después de Frontend y de Datos en el recorrido (decisión A13). Recibe lo que la interfaz necesita y entrega una API con su contrato, la base de datos de la aplicación, la autenticación y las integraciones.

## Equipo (11 agentes, dos orquestaciones)

| Agente | Modelo | Rol | Orquestación |
|---|---|---|---|
| [Líder Backend](agentes/lider-backend.md) | Opus | Líder general del piso | Núcleo |
| [Analista de backend](agentes/analista-backend.md) | Sonnet | Solo lectura | Núcleo |
| [Arquitecto de API](agentes/arquitecto-api.md) | Opus | Diseño | Núcleo |
| [Ingeniero de servicios](agentes/ingeniero-servicios.md) | Sonnet | Escritura de código | Núcleo |
| [Ingeniero de persistencia](agentes/ingeniero-persistencia.md) | Sonnet | Escritura de código y migraciones | Núcleo |
| [Ingeniero de integraciones](agentes/ingeniero-integraciones.md) | Sonnet | Escritura de código | Núcleo |
| [Tester Backend](agentes/tester-backend.md) | Sonnet | Pruebas | Núcleo y Autenticación |
| [Revisor de seguridad y rendimiento](agentes/revisor-seguridad-rendimiento.md) | Opus | Solo lectura | Núcleo |
| [Líder de autenticación](agentes/lider-autenticacion.md) | Opus | Líder de célula | Autenticación |
| [Ingeniero de autenticación](agentes/ingeniero-autenticacion.md) | Sonnet | Escritura de código | Autenticación |
| [Revisor de acceso](agentes/revisor-acceso.md) | Opus | Solo lectura | Autenticación |

## Orquestaciones

1. **[Núcleo de Backend](orquestaciones/nucleo-backend.md)** (`backend-apis`, 8 agentes): la API y la base de datos de la aplicación en un solo loop, porque comparten el contrato y el esquema todo el tiempo.
2. **[Autenticación y permisos](orquestaciones/autenticacion-permisos.md)** (`backend-apis/autenticacion`, 3 agentes + el Tester compartido): credenciales, sesiones y permisos, datos que no se mezclan con el resto. Se activa solo si el proyecto tiene cuentas de usuario.

**Una sola aprobación por piso:** la presenta el Líder Backend e incluye el resultado de Autenticación. El Líder de autenticación nunca manda una aprobación suelta.

## De dónde recibe y a quién entrega

- **Recibe** por el arnés del proyecto: la copia de trabajo, la ficha de ruta y `necesidades-backend.md` del piso Frontend. Si hubo cambios grandes de datos, también lo que entregó el piso Datos.
- **Entrega** al arnés del proyecto: el resumen para la aprobación de Juanse, el contrato de API versionado (con aviso a Frontend si cambió) y, una vez aprobado, el paso a Producción.

## Herramientas

Solo las del catálogo del **hangar 03 · Backend** y del **hangar 04 · Bases de datos** (`3-claude/catalogo-herramientas/`, todavía por llenar). Propuesta de catálogo inicial en `Documentación/Pendiente para sincronizar con Gemini/`.

## Archivos

- [proceso.md](proceso.md): los 18 pasos de un backend frente a lo que cubre el equipo.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.
- [compartidos/frontera-con-datos.md](compartidos/frontera-con-datos.md): qué hace Backend y qué hace Datos.

Fuente: planeación v1.9, secciones 7.5 y 7.9; arnés v1.1, secciones 3, 4 y 8; decisiones A11 (reemplazada), A13 y P8.
