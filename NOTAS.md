# Notas del proyecto

Bitácora: qué se repitió, qué falló, qué se aprendió. Arriba va el **estado actual**, que se reescribe al cerrar cada sesión; abajo, las entradas fechadas, que no se reescriben.

## Estado actual y siguiente paso

*Actualizado el 2026-11-21 por la noche, antes de que el proyecto pase por completo a la cuenta «Juanse». Lo verificado ese día dice «verificado»; lo que viene de la memoria de trabajo lleva su fecha. Si algo no coincide con el código o con `git`, manda el código.*

**Qué es:** una oficina virtual 3D con departamentos de agentes en una torre de Dubái; un repositorio entra, un equipo de agentes lo mejora en loops y nada se aplica sin la aprobación de Juanse. Objetivo, zonas y convenciones: `CLAUDE.md`. Decisiones y su porqué: `DECISIONES.md`.

**Cuentas de Claude (decisión de Juanse, 2026-11-21):** **este proyecto se trabaja solo con la cuenta «Juanse»** (la original). La cuenta «Juansecode» queda para construir archivos HTML, capacitaciones y repositorios independientes, y no trabaja en este proyecto. Motivo: al alternar entre las dos se perdía contexto y aparecían alucinaciones.
- Comparten el repositorio y la memoria de trabajo (una carpeta del computador de Juanse, enlazada). No comparten la conversación, los conectores de claude.ai ni los artefactos publicados.
- Lo que se haga con Juansecode y valga para el proyecto (un diseño, un prompt, un HTML) se baja al repositorio por pull request; un artefacto que solo vive en esa cuenta se pierde de vista.
- Para cambiar de cuenta hay dos accesos directos en el escritorio de Juanse, «Ir a Juanse» e «Ir a Juansecode» (usan `C:\Users\juans\.claude-guardia\cambiar_de_cuenta.ps1`, fuera del repositorio). Claude Code usa el plan; la clave de API quedó desconectada del entorno.
- **La revisión silenciosa de los tres artefactos de Pipelines CI/CD se hace desde Juanse**, que es la dueña: desde Juansecode no se puede leer el almacén de datos del Dashboard. Es una tarea programada de la sesión y no sobrevive al cambio de cuenta ni al cierre; hay que volver a pedirla.

**Qué está en `main` (verificado):** hasta el pull request #81 y, con este traspaso, el siguiente. Decisiones hasta **A85**; aplazados hasta **P54**.

**Lo que construyó Gemini (verificado en `git`; es la única rama sin unir a `main`):** la rama local `gemini/concept4-laboratorios-ia`, sin push, con seis commits del 20 y 21 de noviembre:
- `1be15d5`, `cebc0ab`, `ce96b4b`: la línea «05 · CI/CD» como escena propia, a escala de campus, y dentro del campus.
- `f4c5471`: el campus reordenado (cinco laboratorios en una columna al oeste; el distrito de Frameworks al este) y la navegación rápida.
- `27227a6` y `e17207a`: la barra superior con **dos modelos** (`?nav=1` y `?nav=2`) y un selector «Modelo 1 / Modelo 2». El Modelo 1 abre menús grandes y un clic viaja; el Modelo 2 abre una lista con buscador y una vista previa, y se confirma con Enter. Misma barra, mismas pestañas (Campus, Departamentos, Dashboards) y menú «Ver».
- *Revisado leyendo su código el 2026-11-21:* laboratorios, línea, Frameworks, los 188 m de aire entre la línea y Frameworks y los árboles en x = 740 **cumplen** lo decidido. **02 Bases de datos y 03 Backend siguen sin intercambiarse** (A83): Backend sigue en z = 270 con el letrero 02.
- *Sin revisar:* que Juanse elija Modelo 1 o 2; que la barra nueva no tape el riel de sectores, el selector de pisos, el minimapa ni el helicóptero; los 60 fps; el vuelo de la cámara; la prueba de acciones para llegar.
- Mapa de referencia con lo construido: artefacto `https://claude.ai/artifact/BLx99fNqEq8uNgQ1U2sSgA` (cuenta Juansecode, privado). El mapa anterior (`HC8EaAJXJUv8vwi5FGnKy6`) ya no se puede editar y A83, A84 y los prompts todavía lo citan.
- Concepto A, B y C del panel de navegación (diseños sobre una captura del campus, en la cuenta Juansecode): `https://claude.ai/artifact/4FZyoqPfka9bvrXLKXXAYn`, `https://claude.ai/artifact/HhT1L9EfFCGNEC3NNbiYXs` y `https://claude.ai/artifact/1W6ftrX6zchxatt3DZ5SPB`. El A todavía muestra familias de dashboards; la decisión final es numerarlos sin familias (A85).

**Dashboards (verificado en el código, no abiertos en pantalla):** el dashboard principal (`1-gemini/visual/dashboard/`) es el lugar único y cada sección dentro cuenta como dashboard independiente. Hay 14 con pantalla, numerados del 0 al 13 sin familias (A85). Las 13 páginas de demostración de la plantilla del menú no cuentan. Falta que Juanse conteste dos cosas: si los bloques de Inicio cuentan aparte y si se sacan del menú las 13 páginas de demostración.
- **Fallo que Juanse reportó:** en el menú lateral del dashboard, los grupos «Forms» y «Account» siempre arrancan desplegados. Causa: `AppSidebar.tsx` (líneas 42 y 43) usa `useState(true)` y `useDashboardStore.ts` (línea 134) arranca con `sidebarOpen: true`; nada se recuerda. El prompt para Gemini está en `2-contrato/prompts-gemini/gemini-dashboard-menu-lateral-cerrado.md`. **No sé si Juanse ya lo pegó en Gemini.**

**Estado de construcción de los agentes (verificado en el repositorio el 2026-11-21; «construido» quiere decir que existe, no que se probó):** 49 agentes en 6 departamentos (Recepción 4, Frontend 7, Datos 5, Backend 8, AI Engineering 12 y Marketing digital 13), todos en «borrador». Los cinco primeros tienen ficha, modelo, herramientas del arnés, permisos por rol, grafo, rúbricas, tabla de modelos y router en sombra; Marketing solo tiene fichas y dos grafos, sin permisos, herramientas, rúbricas, tabla de modelos ni router. El detalle, agente por agente, y el arnés medido contra la documentación de harness están en `Documentación/Estado de construcción/checklists-agentes-y-arnes_2026-11-21.md`.
- *Hallazgo:* 37 fichas (todas menos las de AI Engineering) no declaran qué loops lleva cada agente, y el panel de agentes del proyecto los marca «pendiente» aunque el Loop 1 y el 2 existen en sus grafos.
- Sin construir, de todos: el arnés común P37 a P44 (reintento, puerta de calidad, diagnóstico, alertas, datos personales, entorno mínimo, filtro de salida, parada con guía de incidentes), el puente local del widget (P31), la política de versiones del arnés, y los Loops 3 y 4.
- Sin agentes todavía: Costos y eficiencia, DevOps y LLMOps de producción (carpetas vacías); QA y pruebas y Ciberseguridad (solo existe la oficina 3D).

**Siguiente paso, en orden:**
1. Juanse prueba y elige Modelo 1 o 2. Claude revisa lo que Gemini entregó (con Opus: hay que comparar el comportamiento con el prompt) y le pide el intercambio de 02 y 03.
2. Juanse pega en Gemini el prompt del menú lateral y contesta lo de las 13 páginas de demostración y los bloques de Inicio.
3. Cambiar en el repositorio el enlace viejo del mapa por el nuevo. Como el mapa nuevo es de Juansecode, conviene rehacerlo desde la cuenta Juanse si se necesita editarlo.
4. Declarar los loops en las 37 fichas que no lo hacen: Opus decide qué loops lleva cada agente (Loop 1 todos; Loop 2 si se puede verificar con una rúbrica) y Sonnet lo escribe.
5. Arnés del piso Marketing digital (Opus; necesita los ejemplos de video de Juanse y su enfoque de venta).
6. Arnés común P37 a P44 y política de versiones (Opus).
7. Respaldar al repositorio los artefactos que solo existen en una cuenta: 17 de 19 se bajaron a una carpeta temporal que puede perderse; faltan los dos acuerdos de dominios (tipo «Docs»). Hacerlo desde la cuenta Juanse, dueña de la mayoría.
8. Cuatro prompts viejos de Gemini, ya guardados en `2-contrato/prompts-gemini/` el 2026-11-21 (verificado en `git`, rama de Gemini):
   - **Ciberseguridad (dos prompts): ya aplicados.** Gemini implementó la oficina en dos canvas (`7473c5b`), quitó las referencias a «Galería» y «Bóveda» (`f12cb7d`) y dejó Travertino como diseño definitivo (`531cf21`). Son historia.
   - **Interior del Archivador (`gemini-archivador-interior-amplio.md`): probablemente sin aplicar.** El interior es del commit `6113ff9` y no ha vuelto a cambiar; el prompt pide monitores de frente e interior más amplio. Falta que Juanse decida si se lo pega a Gemini.
   - **Cámara de los pisos de la torre (`gemini-camara-pisos-torre.md`): probablemente superado** por el selector de pisos y la navegación nueva; sin verificar en pantalla.
9. Diseñar los equipos que faltan (QA, Ciberseguridad, Costos) y, al final, aprobar las fichas y hacer las pruebas con repositorios reales.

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

## 2026-11-21 (noche)

- **El proyecto queda con una sola cuenta de Claude.** Juanse decidió trabajar este proyecto solo con la cuenta «Juanse» y usar «Juansecode» para HTML, capacitaciones y repositorios independientes. Lo que más contexto perdía era alternar: la conversación no pasa de una cuenta a otra y los artefactos pertenecen a una sola. El estado vive ahora en este archivo y en la memoria de trabajo.
- **Dibujar el panel como pantalla plana engañaba.** Los tres conceptos de navegación se rehicieron sobre una captura real del campus, con el panel de vidrio flotando encima y respetando el riel de sectores, el selector de pisos, el minimapa y el botón del helicóptero. Lo que parecía caber en una pantalla plana tapaba cosas en la escena 3D.
- **Medir con los generadores del propio proyecto encontró lo que las notas no decían.** El panel de agentes mostró que 37 fichas no declaran sus loops, aunque los grafos sí los tienen. Antes de contar el estado de los agentes conviene ejecutar `panel_agentes.py` sobre `main`, en una copia de lectura.
- **Con la cuenta que no es dueña, el Dashboard de Pipelines no se puede verificar.** Compartir el artefacto con permiso de edición deja leer la Guía y el 3D, pero no su almacén de datos: el sistema lo trata como artefacto de fuera de la organización.
- **Al crear un lienzo del tipo Design, la página agrega un artboard en blanco** («Artboard 1») además del que se publica; el índice del lienzo (`canvas.json`) hay que leerlo antes de cada publicación para no pisarlo.
- **Gemini entregó la barra de navegación con dos modelos** (`27227a6` y `e17207a`). Falta que Juanse elija. La diferencia: el Modelo 1 abre menús grandes y viaja con un clic; el Modelo 2 abre lista y vista previa y confirma con Enter.
