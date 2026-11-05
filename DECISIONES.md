# Decisiones del proyecto

Registro de qué se aceptó, qué se rechazó y qué quedó aplazado, cada una con su motivo y su condición de activación. Una carpeta vacía no es un error: casi siempre está aquí.

## Aceptadas

| # | Decisión | Fecha | Motivo |
|---|---|---|---|
| A1 | Tres zonas por herramienta: `1-gemini/`, `2-contrato/`, `3-claude/` | 2026-11-01 | El dueño quiere saber a simple vista qué hizo cada herramienta. La numeración las ordena siempre igual en el explorador |
| A2 | `agentes-sdk/` va dentro de `3-claude/`; `scripts/` se queda en la raíz | 2026-11-01 | `agentes-sdk/` usa el SDK de Claude, así que es de Claude. `scripts/` es neutral y lo usan las dos herramientas y los candados. Rompe la plantilla del laboratorio solo para `agentes-sdk/` |
| A3 | Un solo repositorio, con separación visible y candados automáticos | 2026-11-01 | Gemini y Claude trabajan en el mismo proyecto. Un chequeo rechaza los cambios fuera de zona, porque las instrucciones solas no son un candado |
| A4 | Las dependencias van en una sola dirección: lo visual y la lógica solo conocen al contrato | 2026-11-01 | Un cambio de un lado no rompe al otro mientras el contrato no cambie |
| A5 | Una sola fuente de datos (Minus) y un solo endpoint con muchas rutas; las oficinas no guardan datos propios | 2026-10-31 | Evita la desincronización entre la oficina de cada socio. Cada repo es una fila del registro, no un endpoint aparte |
| A6 | Los repos de DevMinus pertenecen a la empresa (50/50) y los de clientes solo se acceden | 2026-10-31 | Ver `Documentación/Legal devMinus/`. El texto legal lo redacta un abogado |
| A7 | Toda la documentación va dentro de una sola carpeta, `Documentación/` | 2026-11-01 | Las cinco carpetas de documentación se mezclaban con las tres zonas en la raíz. Agrupadas, la raíz queda con lo esencial |
| A8 | El arnés tiene tres niveles: proyecto (el del robot), orquestación (uno por departamento o célula) y agente (uno por agente). Se comparte solo lo que se puede compartir, cada pieza en el nivel más bajo donde tenga sentido | 2026-11-03 | Una regla se escribe una vez donde corresponde y una falla en un piso no arrastra a los demás. Ver `Documentación/Planeación del proyecto/v1.1_2026-11-03_arnes-compartido-oficina-devminus.md` |
| A9 | Un departamento puede dividirse en células, con cuatro condiciones: loop propio, datos propios, avance en paralelo y al menos dos especialistas. Siempre hay un líder general y una sola aprobación. Una célula lleva el prefijo de su departamento y puede tener un piso contiguo | 2026-11-03 | El dueño pidió que un solo líder no lo haga todo y que se vea qué célula es de qué departamento. Los identificadores van por función y no cambian |
| A10 | AI Engineering va completo, con células de LLM y prompts, RAG, y agentes y MCP: pasa de 11 a 17 agentes | 2026-11-03 | Sus procesos son de verdad distintos. Los 6 agentes nuevos son propuesta de Claude y falta confirmar sus focos |
| A11 | ~~Backend pasa de 8 a 11 agentes, con células de API y servicios y de persistencia~~ **Reemplazada el 2026-11-03 por la regla «loops en paralelo solo cuando los datos no se pueden mezclar»:** Backend es un solo piso con una orquestación inicial de 8 agentes y se suman orquestaciones por requerimiento (ver `3-claude/departamentos/backend-apis/proceso.md`). Confirmado el 2026-11-04 (ver A16) | 2026-11-03 | Las células solo se justifican si los datos no se pueden mezclar |
| A12 | El helipuerto sube a la azotea (unos 592 m), encima de AI Engineering, en vez de quedar en voladizo a 547 m | 2026-11-03 | Para que ningún piso de oficinas quede partido y las oficinas tengan más importancia. La planeación v1.9 ya lo ubicaba en la corona. Pendiente: moverlo en la escena 3D de Gemini |
| A13 | La torre se organiza por familias, con **un solo piso por departamento** (nombre comercial) y sus procesos adentro. Orden de abajo hacia arriba, en la cronología de un proyecto full stack: recepción, frontend, backend (con datos), marketing, ciberseguridad (con las pruebas), reserva, optimización de costos de agentes AI y producción, justo debajo de AI Engineering (orden actualizado el 2026-11-04); arriba, sala de resultados y dirección. **Blockchain sale de la torre** (queda solo el edificio MINUS BLOCKCHAIN del campus) y sus pisos pasan a Reserva; Marketing es una familia propia con Marketing digital adentro. Se quitan los cuartos de máquinas y de herramientas (los reemplazan los hangares) y las oficinas de Documentación y producto y de Arquitectura y calidad. Seguridad se muestra como Ciberseguridad | 2026-11-03 | Estructura más clara y con nombres comerciales. Los identificadores no cambian. Artefacto: https://claude.ai/artifact/EsfUA9o5Yn9MrNQWxQBkZh. Pendiente: la forma de la torre y pasarlo a la planeación y a la escena de Gemini |
| A14 | El piso de Producción tiene dos orquestaciones juntas, cada una por su lado y con su propio líder: **DevOps** (6 agentes de la planeación) y **LLMOps** (3 agentes: el Ingeniero de observabilidad de IA, que sale de AI Engineering, más un líder y un evaluador de producción propuestos por Claude). Dentro hay dos monitores gigantes, uno por orquestación, que explican su proceso. AI Engineering pasa de 17 a 16 agentes | 2026-11-03 | Sus datos no se pueden mezclar (infraestructura frente a llamadas al modelo), pero los dos operan lo ya publicado y se unen en el despliegue. LLMOps solo se activa con repositorios que usan IA. Falta confirmar los 2 agentes nuevos y los pasos del loop de LLMOps |
| A15 | Cada departamento se arma con la misma plantilla (`3-claude/departamentos/_plantilla/`): `LEEME.md`, `proceso.md`, `orquestaciones/` (nueva), `agentes/` (un perfil por agente, nombrado por función) y `compartidos/`. El modelo es un parámetro del perfil: **Opus** para líderes, arquitectos y revisores de seguridad; **Sonnet** para quienes escriben y revisan; **Haiku** para tareas mecánicas. Tope de 40.000 tokens por llamada y de (agentes del piso + 6) × 40.000 por trabajo. La creación de perfiles y orquestaciones se hace con Opus | 2026-11-04 | El dueño pidió un andamio prolijo y que todos los agentes se lean igual. Frontend: el Líder con Opus y el resto con Sonnet, aprobado por Juanse. Por ahora son documentos; el código que los ejecute irá en `arnes/` y `agentes-sdk/` |
| A16 | Backend queda con **una sola orquestación, el Núcleo de Backend, de 8 agentes** (los de la planeación). La célula de **Autenticación y permisos** (3 agentes: líder, ingeniero y revisor de acceso) se había aprobado el 2026-11-04 y **se quitó el 2026-11-05**: Juanse trabaja en su máquina y el Revisor de seguridad y rendimiento revisa el acceso de todo el backend | 2026-11-04 (ajustada 2026-11-05) | Reemplaza a A11. Autenticación vuelve a ser candidato aplazado (P8). Los perfiles que se escribieron están en el historial de Git, commit `5b29631` |
| A17 | **Recepción y triaje con el planteamiento 2:** 4 agentes (Líder de recepción con Opus; Analista de repositorio, Redactor de encargo y Revisor de ruta con Sonnet). Se recibe por un **chat visual** con adjuntos; el Analista (solo el repositorio, no confiable) y el Redactor (solo lo de Juanse, de confianza) trabajan en paralelo con datos separados. La salida es una **ficha de ruta programada**: Recepción programa las etapas y el arnés las ejecuta; cada etapa arranca solo cuando Juanse aprueba la anterior | 2026-11-04 | Juanse eligió el planteamiento 2 y pidió programar desde Recepción procesos encadenados (por ejemplo Frontend, Backend y despliegue) con revisión previa, sincronizado con Gemini. Ver `3-claude/departamentos/recepcion-triaje/` y la sección de Recepción en `Documentación/Pendiente para sincronizar con Gemini/` |

## Aceptadas por recomendación (confirmar con el dueño)

Se tomaron por defecto para poder arrancar, sin una respuesta explícita:

| # | Decisión | Si cambia |
|---|---|---|
| R1 | Se prepara el esqueleto de seis pisos (frontend-ux, backend-apis, datos-sql, devops-cloud, ai-engineering, costos-eficiencia); el resto va en `_pendientes/` | Agregar o quitar carpetas en `estructura.yaml` y correr `python scripts/estructura.py crear` |
| R2 | Marcadores `_VACIA.md` en las carpetas vacías | Quitar los marcadores y usar otra forma de mantenerlas en Git |
| R3 | `3-claude/db/` queda vacía hasta decidir dónde se guarda el estado | Definir motor y alojamiento (Supabase es solo un ejemplo del plan) |
| R4 | La parte visual no lleva `package.json` todavía. **Reemplazada el 2026-11-02:** la app visual (Vite + Three.js) vive en `1-gemini/visual/app/` y lleva su propio `package.json`; `node_modules/` y `dist/` no se suben | Ya decidido: stack Vite + Three.js, entregado por Gemini |
| R6 | Los prompts para Gemini viven en `2-contrato/prompts-gemini/`, no dentro de `1-gemini/` | Si se prefiere dentro de `1-gemini/`, Claude pierde la posibilidad de escribirlos |
| R7 | En Recepción no se ejecuta código del repositorio ni de los adjuntos (solo se lee); en general, solo se ejecuta código en el repositorio de ejemplo de confianza. Si un repositorio no encaja en ningún piso, el Líder pregunta (máximo 2 preguntas) y, si sigue sin encajar, lo devuelve con una explicación | Cambiar `3-claude/departamentos/recepcion-triaje/compartidos/reglas.md`, reglas 4 y 8 |

## Aplazadas

| # | Candidato | Condición de activación | De dónde salió |
|---|---|---|---|
| P1 | Agentes de Gemini (`1-gemini/agentes-gemini/`) | Cuando haya una tarea que Gemini resuelva mejor que Claude. Al activarla, evaluar sacar el arnés a una zona neutral (`nucleo/`) | Conversación del 2026-11-01 |
| P2 | Pisos pendientes de agentizar: QA y pruebas, ciberseguridad y marketing digital. Blockchain salió de la torre el 2026-11-03 (A13) y se atiende desde el edificio MINUS BLOCKCHAIN. Documentación y producto, y Arquitectura y calidad se quitaron de la torre el 2026-11-03 (A13) | Cuando lleguen repos con frecuencia suficiente que los necesiten | Planeación v1.9, secciones 6.11 y 7.10 |
| P3 | Agentes extra de Datos y SQL: ETL y calidad de datos. Al sumarlos, Datos se divide en dos células (modelo y migración, y ETL y calidad) | Cuando lleguen seguido repos que lo necesiten | Planeación v1.9, sección 7.6, y arnés v1.1, sección 7 |
| P4 | Décimo agente de Costos para el gasto de infraestructura. Con él, Costos puede dividirse en medición y presupuesto, y optimización | Si se decide que Costos cubra nube y servidores, o si se atacan dos frentes de gasto a la vez | Planeación v1.9, sección 7.11, y arnés v1.1, sección 7 |
| P5 | Células de Frontend: construcción web y construcción móvil | Cuando lleguen seguido aplicaciones móviles además de web y haya que construirlas en paralelo | Conversación del 2026-11-03, arnés v1.1 sección 7 |
| P6 | Célula de monitoreo en DevOps | Cuando Monitoreo necesite más de un agente | Conversación del 2026-11-03, arnés v1.1 sección 7 |
| P7 | Célula de integraciones en Backend | Cuando haga falta un segundo especialista de integraciones | Conversación del 2026-11-03, arnés v1.1 sección 6 |
| P8 | Backend: orquestación de autenticación y permisos (líder, ingeniero y revisor de acceso; perfiles recuperables del commit `5b29631`) | Cuando un proyecto tenga cuentas de usuario que el Revisor de seguridad no pueda cubrir, o cuando el sistema se abra a otros usuarios | `3-claude/departamentos/backend-apis/proceso.md`, sección 5 |
| P9 | Backend: especialista de tareas en segundo plano y colas | Cuando lleguen proyectos con trabajos largos o programados | `proceso.md` de Backend, sección 5 |
| P10 | Backend: especialista de caché y rendimiento | Cuando un proyecto tenga problemas de velocidad o mucho tráfico | `proceso.md` de Backend, sección 5 |
| P11 | Backend: registros y trazas con dueño propio | Cuando un proyecto pase a producción con monitoreo | `proceso.md` de Backend, sección 5 |
| P12 | Backend: documentación de la API mantenida por el Arquitecto, y configuración de entornos compartida con Producción | Al primer proyecto que otros consuman, o al primer despliegue con varios entornos | `proceso.md` de Backend, sección 5 |
| P13 | Recepción, puerta B: proyectos que nacen de una idea o un artefacto sin repositorio, con un equipo que convierte el artefacto en especificación y arma el repositorio inicial | Cuando lleguen seguido proyectos que empiezan de una idea (hoy el Redactor de encargo ya convierte artefactos, pero hace falta un repositorio, aunque sea vacío) | Conversación del 2026-11-04, planteamiento 3 |

## Rechazadas

Ninguna todavía.

## Pendientes por decidir

- ¿Quién aprueba los cambios con dos socios: cualquiera, los dos para lo crítico, o solo uno?
- ¿Hay algo privado de cada oficina?
- Nombre de la oficina del socio y dominio.
- ¿Un solo repositorio o repos separados por rol (cuando exista la organización de GitHub)?
- ¿Gemini construye también la oficina del socio, o él usa otras herramientas?
- Cómo se definen las reglas por carpeta en Antigravity (confirmar en su documentación antes de escribir el archivo de reglas para Gemini).
- Preguntas legales de `Documentación/Legal devMinus/`, sección 9.
- Células: confirmar los 6 agentes nuevos de AI Engineering, con sus focos. (Los de Backend quedaron en A16.)
- Células: cuántos pisos ocupa cada una y cómo se calculan en el contrato.
- Arnés: una ejecución del motor por departamento o célula, topes por defecto con ajuste por piso, y entregas entre pisos siempre por el nivel 3 (propuestas de Claude por confirmar).
- Estructura de carpetas `celulas/` dentro de cada departamento: por aprobar antes de crearla.
