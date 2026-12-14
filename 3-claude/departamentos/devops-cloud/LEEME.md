# Piso DevOps

**Identificador:** `devops-cloud` (no cambia) · **Nombre en la torre:** DevOps y LLMOps de producción · **Familia:** Full Stack · **Estado:** borrador, por aprobar con Juanse.

Lleva a producción lo que otro piso ya terminó y Juanse aprobó, y lo cuida después de publicado. Recibe un repositorio con su cambio aprobado; entrega un plan de despliegue revisado, la configuración de la plataforma y, cuando algo falla en producción, un diagnóstico con su propuesta.

## La idea del piso (A96 y A97)

**Los agentes preparan; lo que toca producción lo hacen scripts que corre Juanse.** Publicar, migrar la base de datos y vigilar son tareas fijas: un script las hace sin gastar tokens y sin equivocarse, y así **ningún agente tiene credenciales de producción**.

| Parte | Qué hace | Quién lo corre |
|---|---|---|
| Orquestación **Despliegue** (`devops-cloud`) | Diagnóstico, preguntas, plan, tubería y configuración, revisión y aprobación del plan | El lanzador, como los demás pisos |
| Scripts `aplicar-migraciones`, `desplegar` y `verificar-salud` | Migrar, publicar en pruebas y en producción, comprobar y volver atrás | **Juanse**, con el plan aprobado |
| Orquestación **Incidentes** (`devops-cloud/incidentes`) | Leer los registros de una alerta y proponer qué hacer | Una alerta de `verificar-salud`; por ahora la arranca Juanse al verla |

## Equipo (4 agentes, dos orquestaciones)

| Agente | Modelo | Rol | Orquestación | Loops que lleva |
|---|---|---|---|---|
| [Líder DevOps](agentes/lider-devops.md) | Opus | Líder general del piso | Despliegue e Incidentes | 1 |
| [Ingeniero de plataforma](agentes/ingeniero-plataforma.md) | Sonnet | Configuración (tubería, plataforma, lista de variables) | Despliegue | 1 y 2 |
| [Revisor de despliegue](agentes/revisor-despliegue.md) | Opus | Solo lectura | Despliegue | 1 y 2 (califica el Loop 2) |
| [Diagnosticador de incidentes](agentes/diagnosticador-incidentes.md) | Sonnet | Solo lectura | Incidentes | 1 |

Loop 1: el trabajo de cada agente con sus herramientas. Loop 2: la corrección que pide el Revisor con su rúbrica. El Loop 3 (mejora periódica) está aplazado para toda la torre (P35).

**Dos aprobaciones, como pide la planeación:** la del plan de despliegue, que presenta el Líder al final de la orquestación, y la de producción, que es Juanse corriendo `desplegar --entorno produccion` (el script pide confirmación y se niega sin el ensayo en pruebas).

## De dónde recibe y a quién entrega

- **Recibe** por el arnés del proyecto: la copia de trabajo con el cambio ya aprobado por el piso de origen (Frontend, Backend o Datos) y su resumen de aprobación. Si hay migraciones nuevas, vienen escritas por Backend o Datos; este piso **no las escribe**, solo planea cuándo y cómo se aplican.
- **Entrega** al arnés del proyecto: `resumen-aprobacion.md` con el plan de despliegue, los cambios de configuración y los comandos exactos que Juanse corre. Ante un incidente, `diagnostico-incidente.md` con la propuesta (volver atrás o corregir, y en qué piso).

## Plataforma

Estándar del proyecto (A98): **Vercel** para publicar y **Supabase** para la base de datos, como hellominus.com. Si el repositorio ya publica en otra parte, se respeta la suya y el Líder lo pregunta. El montaje inicial (crear el proyecto en Vercel, el dominio y el certificado) lo hace Juanse con la lista paso a paso del Líder ([compartidos/montaje-inicial.md](compartidos/montaje-inicial.md)).

## Herramientas

Solo las del catálogo (`3-claude/catalogo-herramientas/`). Ninguna abre internet, sube a un remoto ni lee `.env`. Qué lleva cada agente y qué rutas edita: `3-claude/arnes/permisos-por-rol/devops-cloud.json`.

## Archivos

- [proceso.md](proceso.md): los pasos de un despliegue frente a lo que cubre el piso.
- [compartidos/reglas.md](compartidos/reglas.md): lo que leen todos los agentes del piso.
- [compartidos/montaje-inicial.md](compartidos/montaje-inicial.md): la lista que el Líder completa la primera vez de cada repositorio.
- [orquestaciones/despliegue.md](orquestaciones/despliegue.md) y [orquestaciones/incidentes.md](orquestaciones/incidentes.md).
- [rubricas/](rubricas/LEEME.md): con qué criterios califica el Revisor.
- `scripts/`: `desplegar`, `verificar-salud` y `aplicar-migraciones` (A98). No llaman a Claude.

Fuente: planeación v1.9, sección 7.4; decisiones A14, A77, A96, A97 y A98; aplazado P63.
