# Notas del proyecto

Bitácora: qué se repitió, qué falló, qué se aprendió. Arriba va el **estado actual**, que se reescribe al cerrar cada sesión; abajo, las entradas fechadas, que no se reescriben.

## Estado actual y siguiente paso

*Actualizado el 2026-11-21. Lo verificado ese día dice «verificado»; lo que viene de la memoria de trabajo lleva su fecha. Si algo no coincide con el código o con `git`, manda el código.*

**Qué es:** una oficina virtual 3D con departamentos de agentes en una torre de Dubái; un repositorio entra, un equipo de agentes lo mejora en loops y nada se aplica sin la aprobación de Juanse. Objetivo, zonas y convenciones: `CLAUDE.md`. Decisiones y su porqué: `DECISIONES.md`.

**Qué está en `main` (verificado):** hasta el pull request #80. Decisiones hasta **A84** y aplazados hasta **P54**. No hay pull requests abiertos.

**Lo que construyó Gemini (verificado en `git`; es la única rama sin unir a `main`):** la rama local `gemini/concept4-laboratorios-ia`, sin push, con cuatro commits del 20 de noviembre (`1be15d5`, `cebc0ab`, `ce96b4b` y `f4c5471`): la línea «05 · CI/CD» como escena propia y dentro del campus, el campus reordenado (cinco laboratorios en una columna al oeste y el distrito de Frameworks al este) y un sistema de navegación rápida.
- *Revisado leyendo su código el 2026-11-21:* laboratorios, línea, Frameworks, los 188 m de aire entre la línea y Frameworks y los árboles en x = 740 **cumplen** lo decidido.
- **02 Bases de datos y 03 Backend siguen sin intercambiarse** (decisión A83): el código conserva Backend en z = 270 con el letrero 02.
- *Sin medir:* 60 fps, que el vuelo de la cámara no atraviese la torre y la prueba de acciones de la navegación.
- Mapa de referencia con lo construido: artefacto `https://claude.ai/artifact/BLx99fNqEq8uNgQ1U2sSgA` (cuenta Juansecode). El mapa anterior (`HC8EaAJXJUv8vwi5FGnKy6`) ya no se puede editar y A83, A84 y los prompts todavía lo citan.

**Dashboards (regla de Juanse, 2026-11-21):** el dashboard principal (`1-gemini/visual/dashboard/`) es el lugar único, y cada sección dentro cuenta como un dashboard independiente. Hay **14 con pantalla construida** (leídos del código, no abiertos en pantalla): las 8 secciones del principal (Inicio, Agentes, Loops, Arnés, LLM/LLMOps, Evals, Costos, Claude Enterprise) y, fuera de él, el panel de agentes de AI Engineering, el Archivador, la bandeja de decisiones, el tablero de proyectos, la pantalla final del Pipeline CI/CD y los monitores de Memoria y Evals. Las 13 páginas de demostración de la plantilla del menú no cuentan. **Propuesto y sin aprobar:** un catálogo con código por familia, y un lanzador «Dashboards» en la barra de la app 3D. Esperan tres respuestas de Juanse: si los bloques de Inicio cuentan aparte, si se sacan del menú las páginas de demostración y si sirven las siete familias propuestas.

**Cuentas de Claude:** Juanse trabaja con dos cuentas, «Juanse» y «Juansecode», que alterna por semanas. Comparten el repositorio y la memoria de trabajo, que vive en su computador. No comparten la conversación, los conectores de claude.ai ni los artefactos publicados. Claude Code usa el plan; no hay claves de API en juego.

**Siguiente paso, en orden:**
1. Revisar lo que construyó Gemini y pedirle el intercambio de 02 y 03.
2. Responder las tres preguntas de los dashboards y escribir el catálogo (decisión nueva) y el prompt del lanzador.
3. Cambiar en el repositorio el enlace viejo del mapa por el nuevo.
4. Respaldar al repositorio los artefactos importantes que solo existen en la cuenta: 17 de 19 están bajados a una carpeta temporal que puede perderse; faltan dos documentos de tipo «Docs».
5. Cuatro prompts de Gemini viejos siguen sin guardar, en carpetas temporales del computador de Juanse (dos de Ciberseguridad, el interior del Archivador y la cámara de la torre, este último probablemente obsoleto): decidir cuáles se llevan al repositorio.
6. *Según la memoria del 2026-11-19:* arnés del piso Marketing digital (necesita los ejemplos de video de Juanse); diseñar los equipos que faltan (QA, Ciberseguridad y Costos); arnés común de seguridad y calidad; aprobar los perfiles de agentes; y recién al final, las pruebas con repositorios reales.
7. Lanzadores de cuenta para Claude Code en VS Code: esperan el sí de Juanse.

**Reglas de trabajo vigentes:** proponer antes de construir y esperar el visto bueno; commit, PR y merge solo con la aprobación de Juanse; decir en cada propuesta si conviene Sonnet u Opus y por qué; nunca hacer push de la rama de Gemini ni editar `1-gemini/`; el contrato y las zonas protegidas solo en ramas `humano/`; primero se construye todo y las pruebas van al final; ninguna clave ni contraseña en documentos.

**Al cerrar cada sesión:** reescribir esta sección y agregar una entrada fechada abajo. La guía está en `Documentación/Contexto entre cuentas/`.

## 2026-11-01

- Se armó la estructura en tres zonas por herramienta. El árbol sale de `estructura.yaml` y `scripts/estructura.py` (copiados del skill de andamio y adaptados: `LEEME.md` no cuenta como contenido, para que un `LEEME` no marque una carpeta como terminada).
- `.claude/agents`, `skills`, `commands` y `workflows` llevan `.gitkeep` y no `_VACIA.md`: un `.md` suelto ahí podría leerse como definición de agente.
- Los permisos de Claude Code (`.claude/settings.json`) restringen edición en `1-gemini/` y piden confirmación en las zonas protegidas. Solo cubren las herramientas de edición de Claude: un comando de terminal no pasa por esa regla. Por eso el candado principal es el chequeo del repositorio.
- Pendiente de confirmar en la documentación de Antigravity: dónde y con qué nombre se definen las reglas por carpeta. Mientras tanto las reglas para Gemini están en `reglas/gemini.md`.
- El chequeo de zonas se basa en el nombre de la rama. Una rama `humano/` o `main` no queda restringida.
- En un repositorio privado del plan gratuito de GitHub, la protección de ramas y la revisión obligatoria no se aplican. El archivo `CODEOWNERS` queda escrito pero no obliga hasta que el plan lo permita.
- Las cinco carpetas de documentación se movieron a `Documentación/`. Se actualizaron las referencias en `LEEME.md`, `CLAUDE.md`, `DECISIONES.md` y los `LEEME` de cada zona. El chequeo de zonas ahora permite a Claude escribir en `Documentación/` y no en las cinco carpetas sueltas.
- Hangar «ARNÉS» y agente gigante: se probaron dos versiones. Gemini hizo una dentro de `1-gemini/visual/torre/torre-devminus-definitiva.html` («ARNESS», interior con racks genéricos). Claude hizo otra en `Documentación/Artefactos Candidatos/v1.1_2026-11-01_posible-definitivo-hangar-arnes-boceto.html`, con nueve estaciones que corresponden a las piezas del arnés de la planeación y el arnés puesto en el agente. **Decisión del dueño (2026-11-01): se mantiene la versión de Claude.** El letrero va «ARNÉS», con tilde. La versión de Gemini queda como referencia, sin borrarla.
- Ese boceto es de cajas y cilindros. El realismo «tipo cine» del hangar y el agente se buscará con renders, igual que con la torre. Sigue sin lógica real: solo muestra las piezas del arnés.
- 2026-11-03: se definió el arnés en tres niveles (proyecto, orquestación y agente) y las células dentro de un departamento. AI Engineering pasa a 17 agentes y Backend a 11. Los demás departamentos quedan con su condición de separación en `DECISIONES.md` (P3 a P7). Documento nuevo: arnés v1.1 en `Documentación/Planeación del proyecto/`. El HTML de esa versión no se generó; la v1.0 sigue en HTML y Markdown.

## 2026-11-21

- **Contexto entre cuentas.** Juanse trabaja con dos cuentas de Claude. Se guardó la guía en `Documentación/Contexto entre cuentas/`, se agregó a `CLAUDE.md` cómo arrancar una sesión y las reglas contra las alucinaciones, y esta bitácora ganó una sección de estado actual que hace de traspaso. Un `HANDOFF.md` aparte en la raíz lo habría bloqueado el chequeo de zonas para una rama `claude/`.
- **La memoria de trabajo vive en el computador, no en el repositorio.** Las dos cuentas la comparten con un enlace de carpeta; no viaja a otro equipo ni con la transferencia del repositorio. Por eso lo esencial para continuar se repite arriba, en el estado actual.
- **No fiarse de las notas de la memoria sin comprobar.** Varias decían que había ramas «sin commit» (historial y respaldo, router, kit de medición…). Con `git` no queda ninguna rama de Claude sin unir a `main`: ya estaban integradas.
- **Las carpetas de trabajo en `Temp` se vacían.** De 74 registradas, 13 conservan el registro pero sin archivos (la limpieza de `Temp` los borró). Ninguna tenía commits sin unir, así que no se perdió nada guardado. Lo que solo está en `Temp` se puede perder: por eso los prompts y los documentos entran por pull request. Quedan sin guardar los cuatro prompts viejos de arriba. Pendiente, con aprobación: dar de baja las carpetas vacías.
- **Claude Code toma `ANTHROPIC_API_KEY` del entorno si no hay sesión iniciada.** Con la variable definida a nivel de usuario, una cuenta sin sesión habría gastado de la API y no del plan. No se deja definida: Claude Code se usa con el plan.
- **El comando `claude` no está en el PATH.** Claude Code solo existe dentro de la extensión de VS Code (`resources/native-binary/claude.exe`, cuya carpeta cambia con la versión).
- **Una guardia de memoria** (script fuera del repositorio) impide escribir la memoria a la cuenta que está en pausa, borrarla o guardar algo que parezca una clave. Es una red de seguridad, no un candado: revisa el texto de los comandos.
- **Gemini entregó el campus reordenado y la navegación** el 20 de noviembre. Falta revisarlo con el campus abierto; leyendo el código, solo falta intercambiar 02 y 03.
