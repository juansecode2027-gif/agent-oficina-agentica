# Notas del proyecto

Bitácora: qué se repitió, qué falló, qué se aprendió. Arriba va el **estado actual**, que se reescribe al cerrar cada sesión; abajo, las entradas fechadas, que no se reescriben.

## Estado actual y siguiente paso

*Actualizado el 2026-12-05. Lo que dice «verificado» se comprobó ese día en `git` y en el código. Si algo no coincide con el código o con `git`, manda el código.*

**Qué es:** una oficina virtual 3D con departamentos de agentes en una torre de Dubái; un repositorio entra, un equipo de agentes lo mejora en loops y nada se aplica sin la aprobación de Juanse. Objetivo, zonas y convenciones: `CLAUDE.md`. Decisiones y su porqué: `DECISIONES.md`.

**Dos objetivos:** (1) los agentes mejoran este mismo proyecto; (2) repositorios externos: mejorar, empezar de cero o convertir un artefacto. Cada departamento trabaja solo en su función (A90).

**Cuenta de Claude:** este proyecto se trabaja solo con la cuenta «Juanse». Lo esencial para continuar vive aquí y en la memoria de trabajo del computador. Claude Code usa el plan, sin clave de API en el entorno.

**Repositorio:** `juansecode2027-gif/agent-oficina-agentica`, **público** desde la transferencia a la cuenta 2027. `gh` queda activo en esa cuenta y `CODEOWNERS` apunta a ella. Se revisó el historial público con Gitleaks (281 commits en ese momento): un solo hallazgo, una clave inventada de una prueba. La dirección de correo de la cuenta anterior queda visible como autora de los commits viejos.

**Qué está en `main` (verificado):** hasta el pull request #122 y, con estas notas, el siguiente. Decisiones hasta **A93**; aplazados hasta **P58**. Único pull request abierto aparte: **#90** (contrato de los dashboards accionables), que espera el generador. No hay ramas locales de Gemini sin unir.

**Hecho entre el 21 de noviembre y el 4 de diciembre:**
- Política de versiones de los agentes (A91) en `main`. Se había perdido sin commit en una carpeta temporal y se reconstruyó. **Nada está aprobado:** 86 piezas sin aprobar.
- Las instrucciones fijas de los agentes se pueden leer de la caché (P57). Medido solo con llamadas mínimas.
- RAG con índice que se actualiza solo mientras el buscador está encendido, y **Chat RAG** en el dashboard general y en el de AI Engineering: muestra fragmentos con su cita, sin redactar. Lo construyó Claude como excepción de zona (A93); Gemini lo rediseña.
- Gemini: dashboards solo de AI Engineering, buenas prácticas (19) y AgentOps (20). Sin revisión de código de Claude.
- Documentos: arnés (`3-claude/arnes/LEEME.md`, con «¿Se necesita cada pieza?»), guía y dashboard de RAG (`Documentación/RAG/Documentación RAG/`) y la cola de prompts de Gemini (`Documentación/Pendiente para sincronizar con Gemini/`).

**Hecho el 5 de diciembre:**
- **Reordenador local (reranker) con la tarjeta gráfica** (#118): `BAAI/bge-reranker-v2-m3` en un entorno aparte (`~/rag-gpu-venv`). Sin GPU el buscador sigue funcionando sin reordenar.
- **Calidad del índice** (#120): búsqueda sin repetidos, marca `> Reemplazado por:` para documentos vencidos y solapamiento de 100 caracteres. El examen pasó de **35 a 40 de 43 (81,4 % → 93,0 %)** con estos dos cambios; índice de 184 documentos y 3.788 fragmentos.
- **RAG Observability** (#121): pestañas «Query» y «RAG Observability» en la página local del buscador, con 👍/👎, revisión humana por muestreo y fallos que pasan de abierto a arreglado y a comprobado (comprobado exige un examen posterior). El texto de una pregunta solo se guarda si abre un fallo.
- **Prompt 3 para Gemini** (#122): la misma pestaña dentro del Chat RAG del dashboard.

**Estado de los agentes (comprobado el 4 de diciembre):** 49 agentes en 6 departamentos (Recepción 4, Frontend 7, Datos 5, Backend 8, AI Engineering 12 y Marketing digital 13). Cinco departamentos tienen permisos por rol; Marketing no. 37 fichas no declaran sus loops. Sin agentes: Costos y eficiencia y DevOps (carpetas vacías), QA y Ciberseguridad. **No hay ninguna corrida real:** el historial está vacío.

**Siguiente paso, en orden:**
1. **Catálogo de indicadores** para las preguntas de «cuánto hay hoy», con consulta fija. Falta que Juanse dé unas 10 preguntas reales; se propone antes de construir.
2. Cuando vuelva Gemini: prompt 2 (rediseño del Chat RAG) y después el 3 (RAG Observability).
3. Juanse aprueba el piso AI Engineering (`registro.py resumen --piso ai-engineering` y después `aprobar`; lo ejecuta Juanse).
4. Guardar en el historial los tokens **escritos** en caché, antes de la primera corrida.
5. Primera corrida real de AI Engineering: línea base, costo, caché y calidad.
6. Calibrar las rúbricas con anotaciones de Juanse; reintento de un paso (P37).
7. Antes del primer repositorio de cliente: sandbox (P57), defensa contra instrucciones escondidas y permisos.

**Pendiente de que Juanse decida:** el pull request #90; DevOps como 4 agentes y 2 scripts en vez de 6 agentes; indicadores de repositorios externos con base de datos. **Sin verificar desde el 21 de noviembre:** la elección entre los dos modelos de navegación del campus y el intercambio de 02 Bases de datos y 03 Backend (A83).

**Sin commit en la carpeta de Juanse:** `Documentación/Evals/` (documento nuevo y cambios), `Documentación/Temporal/`, `scratch/` y dos resultados del RAG del 13 de noviembre.

**Reglas de trabajo vigentes:** proponer antes de construir y esperar el visto bueno; commit, PR y merge solo con la aprobación de Juanse; decir en cada propuesta si conviene Sonnet u Opus y por qué; nunca hacer push de una rama de Gemini; `1-gemini/` no se edita salvo excepción expresa (A93 es solo para el Chat RAG); contrato y zonas protegidas solo en ramas `humano/`; **nada sin commit en carpetas de `Temp`**; ninguna clave ni contraseña en documentos.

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

## 2026-12-04

- **Lo que no tiene commit se pierde.** La política de versiones (A91) estaba construida en una carpeta de trabajo dentro de `Temp` y la limpieza la vació. Se recuperó repitiendo los scripts guardados en la conversación. Las carpetas de trabajo van fuera de `Temp` y con commit desde el principio.
- **Indexar desde la carpeta de trabajo mete lo que Git ignora.** 26 archivos temporales del arnés entraron al índice del RAG y el acierto bajó de 0,812 a 0,75. Se excluyeron y se agregó una prueba.
- **Los casos de examen no pueden estar en el índice:** un agente evaluado podría buscarlos.
- **Un dato de «cuánto hay hoy» no se responde con RAG.** El buscador trae texto parecido, no el valor vigente; para eso hará falta leer el dato por código.
- **El servidor de desarrollo del dashboard, abierto a la red local, servía cualquier archivo del repositorio por `/@fs`.** Se bloquearon la clave del buscador, el índice, las trazas y `.git`. Sigue con `host: true`, sin decidir.

## 2026-12-05

- **Mirar el equipo antes de descartar una opción.** Claude recomendó trabajar sin tarjeta gráfica sin revisar si había una; sí la había (RTX 3050) y con ella el reordenador es utilizable.
- **El control de aplicaciones de Windows (Smart App Control) bloqueó una librería de la GPU en la primera carga** y la dejó pasar al reintentar. No se desactivó nada; puede repetirse.
- **Antes de un pull request con código, correr las 8 carpetas de pruebas de `verificacion.yml`**, no solo la que se tocó: un cambio del RAG rompió el panel de memoria y se vio en GitHub.
- **Marcar un documento como vencido puede bajar el examen** si es la fuente esperada de una pregunta. `claude-replanteo-piso-ai-engineering.md` no se marca: de 40 baja a 39 de 43.
- **Con dos cuentas en el administrador de credenciales de Git, hay que fijar el usuario por repositorio**; si no, aceptar el cambio en una reemplaza la credencial de la otra.
- **Un nombre de traza con fecha y hora no basta como único:** dos indexaciones en el mismo microsegundo chocaban. Ahora lleva un sufijo aleatorio.
