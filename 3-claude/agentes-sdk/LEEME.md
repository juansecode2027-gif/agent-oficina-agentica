# Agentes que llaman a Claude (corren en la máquina local)

Aquí vive todo lo que **llama a Claude**. Es la excepción a la plantilla del laboratorio (decisión del 2026-11-01): el código determinístico se queda en `3-claude/arnes/` y en `scripts/`; lo que le habla a un modelo se guarda aparte, aquí.

## Ejecutores

El motor del arnés (`3-claude/arnes/motor/`) no llama a Claude: recibe un **ejecutor** con un solo método, `ejecutar(perfil, paso, intento) -> Resultado`. Se cambia de ejecutor sin tocar el motor.

| Archivo | Quién hace el trabajo | Estado |
|---|---|---|
| `EjecutorSimulado` (en el motor) | Agentes de mentira, sin gastar tokens | Hecho, para las pruebas |
| `ejecutor_claude_code.py` | Claude Code (`claude -p`) con la sesión del plan de Juanse | **Hecho y verificado con Claude Code de verdad:** los 12 agentes de AI Engineering pasan la prueba de humo (decisión A41) |
| `correr_fabrica.py` | **El lanzador por terminal:** crea la copia de trabajo, corre el piso con Claude Code de verdad, muestra cada paso en vivo, pide tus aprobaciones y califica la corrida contra los criterios de éxito. Con `--orquestacion` corre otra orquestación del piso (por ejemplo `devops-cloud/incidentes`) y con `--documento` le adjunta archivos de solo lectura en `documentos/entrada/` (A101). Si el piso tiene `plantillas/` (DevOps: el kit de operación), las copia solo a `documentos/entrada/plantillas/` | Hecho y probado con un Claude Code de mentira. La primera corrida real está por hacer (decisión A43) |
| `redactor_rag.py` | El botón «Redactar respuesta» del buscador. Claude Code sin herramientas lee los fragmentos y contesta con citas; lo llama `3-claude/rag/servidor.py` solo al pulsar el botón | Probado con un Claude Code de mentira |
| `juez_rag.py` | Juez LLM del RAG (A117): califica cada respuesta del redactor contra sus fragmentos con Opus (distinto al redactor) y mide fidelidad, relevancia y alucinación (indicadores 67, 69, 75). Sin `--confirmar` solo dice cuánto gastaría. Lo que no gasta tokens está en `3-claude/rag/calibracion_juez.py` | Probado con un Claude Code de mentira; sin corrida real todavía |
| `ejecutor_sdk.py` | `claude_agent_sdk` con clave de API | Aplazado (P29) |

## Cómo corre un paso con Claude Code

1. **Copia de trabajo.** Antes de la corrida, `copia.py` crea un `git worktree` con rama propia. Los agentes trabajan ahí; el repositorio original no se toca.
2. **Una llamada por paso**, dentro de la copia: modelo de la ficha (opus o sonnet), la ficha y las reglas del piso como instrucciones, el encargo, lo que dejaron los pasos anteriores y las correcciones que pidieron los revisores.
3. **Solo sus herramientas** (`--tools`) en modo `dontAsk`: lo que no está permitido se niega.
4. **La guardia** (`guardia.py`) corre como hook antes de cada uso de herramienta: rutas por agente, comandos exactos del catálogo (sin `;`, `&&`, `|`, redirecciones), paquetes permitidos, nunca `.env` ni `.git`. Cada decisión queda en un registro por paso.
5. **Revisión con Git al terminar el paso:** lo que cambió fuera de las rutas de cualquier agente del piso se deshace y se anota en la traza. Se mira contra el commit de partida, así que también se ve lo que un agente guarde con `git commit`.
6. **El resultado** vuelve en un formato fijo (`resumen`, `documento`, `hallazgos`, `preguntas`, `activar`, `solicitudes`). Si algo se niega, el agente sigue y lo declara en `solicitudes` con la parte del trabajo que quedó sin hacer (decisión A42). Los hallazgos solo cuentan en pasos de revisión y `activar` solo acepta pasos opcionales que existen.
7. **Trazas:** cada paso deja sus permisos negados, las herramientas usadas, los turnos, la lectura de caché y el costo estimado. Cantidades y nombres, nunca contenido.

Si Claude Code falla, se pasa del tiempo o no entrega el formato pedido, la corrida termina como `fallida`. No se inventa un resultado.

## Reglas de seguridad

- Sin `ANTHROPIC_API_KEY` en el entorno del hijo: usa el plan, no la API. Nunca hay claves en archivos.
- Sin configuración personal ni `CLAUDE.md` ajeno (`--setting-sources` vacío, sin comandos ni MCP).
- Sin permisos escritos para el piso, el ejecutor no arranca (hoy: solo AI Engineering y Frontend).
- Sin internet para los agentes (sin `WebFetch` ni `WebSearch`; `git push` negado).

## Pruebas

```
python -I -m unittest discover -s 3-claude/agentes-sdk/pruebas -v
```

Usan un Claude Code de mentira: no gastan tokens ni usan el plan. Incluyen la fábrica completa (15 pasos) corriendo de punta a punta con el motor.

## Correr la fábrica

```
python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo-de-prueba          # muestra el plan, no gasta
python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo-de-prueba --real   # corre de verdad, con tu plan
python -I 3-claude/agentes-sdk/correr_fabrica.py ai-engineering --encargo "Mejora ..." --real
```

- Topes por defecto: 120.000 tokens nuevos y 30 turnos por paso, 20 minutos por paso y 720.000 tokens por trabajo.
- Las aprobaciones (las preguntas del piso, si las hay, y la aprobación final) se responden en la terminal. `--por-estado` las deja pendientes en SQLite para responderlas desde otro canal.
- Al terminar muestra el tablero de éxito (`departamentos/ai-engineering/criterios-de-exito.md`), las solicitudes y preguntas pendientes, y la rama donde quedó el trabajo (`corrida/<id>`). Integrar esa rama todavía es manual.
- El agente que se pasa de turnos no entrega: la corrida termina como `fallida` y lo dice.

### Obra sobre un repositorio externo (A103 y A104)

```
python -I 3-claude/agentes-sdk/correr_fabrica.py devops-cloud --repo ../crm-ventas --parametros ../crm-ventas/ops/parametros.yaml --encargo "..."          # revisa los parámetros y muestra el plan
python -I 3-claude/agentes-sdk/correr_fabrica.py devops-cloud --repo ../crm-ventas --parametros ../crm-ventas/ops/parametros.yaml --encargo "..." --real
```

- `--parametros` revisa el archivo de parámetros del piso (hoy tienen formato DevOps y Backend; los demás departamentos lo tendrán cuando se construyan de punta a punta) **antes de gastar**: si falta algo obligatorio o quedan marcadores `<<…>>`, no arranca (sale con código 2) y dice qué falta. Si sirve, llega a los agentes en `documentos/entrada/`; la traza anota solo los nombres de los campos, nunca los valores. No se combina con `--reanudar`.
- Un piso puede traer datos que ya vive otro formulario (Backend: la base de datos y la versión de Node, que son de DevOps). Se pasa la ficha dueña con `--parametros-fuente ARCHIVO`: el bloque `desde_devops` es una copia de solo lectura que la oficina rellena sola, y si no coincide con DevOps la obra no arranca (A106). Hoy tienen formulario DevOps y Backend.
- La copia de trabajo de un repositorio externo va dentro del propio proyecto (`<proyecto>/.obra/<corrida>/`), o donde diga `--raiz-copias`; nunca dentro de la oficina. El lanzador anota `/.obra/` en el `.git/info/exclude` del clon (local, no se sube), para que Git del proyecto no la vea. Los documentos de los agentes sí se quedan en la oficina, en la carpeta de la corrida, y la corrida lleva el nombre del proyecto al final.
- Al cerrar cualquier corrida, de cualquier piso, se revisan los documentos de los agentes: se tapan llaves y correos, y en un proyecto externo se avisa de los bloques de código largos (citar archivo y línea, no copiar). El informe queda en `documentos/revision-documentos.json`.

### Retomar una corrida cortada (decisión A68)

```
python -I 3-claude/agentes-sdk/correr_fabrica.py --reanudar fab-ai-engineering-20261116-100000          # muestra qué se recupera, no toca nada
python -I 3-claude/agentes-sdk/correr_fabrica.py --reanudar fab-ai-engineering-20261116-100000 --real   # sigue desde el corte
python -I 3-claude/agentes-sdk/correr_fabrica.py --reanudar <corrida> --completar diseno --real          # P30: completa un paso tras aprobar sus solicitudes
```

- Si el proceso se corta, el lanzador deja el historial parcial («sin cerrar») y escribe el comando para retomarla. Si termina pausada o fallida, el tablero también lo dice.
- `--reanudar` vuelve a armar la corrida igual que se lanzó (piso, encargo, topes, router y enfoque quedan en `puntos-de-control/meta.json`, junto a la copia, nunca en Git). Los pasos ya hechos aparecen con ↺ y 0 tokens nuevos; solo se paga lo que falta.
- **`--completar <paso>` (P30)**: cuando un agente dejó solicitudes y tú las aprobaste (estado `aprobada` en `catalogo-herramientas/solicitudes/` y el permiso ya añadido), se recupera todo lo anterior a ese paso, el agente rehace su paso con la indicación de completar lo que quedó pendiente, y lo que venía después se vuelve a correr (la corrección pudo cambiar lo que los revisores ya habían aprobado). Los puntos de después quedan guardados aparte en `reemplazados-<fecha>/`, no se borran. No corre si alguna solicitud de ese paso no está aprobada.

## Prueba de humo real de cada agente

`prueba_de_humo.py` llama a Claude Code de verdad, una vez por agente, en una copia desechable. Comprueba que arranca con el modelo de su ficha, que lee, que escribe su documento en su carpeta, que lo que está fuera de sus rutas se niega y que entrega el resultado en el formato pedido. Gasta del plan, por eso exige `--real`.

```
python -I 3-claude/agentes-sdk/prueba_de_humo.py ai-engineering analista-ia --real
python -I 3-claude/agentes-sdk/prueba_de_humo.py ai-engineering todos --real
```

**Resultado del 2026-11-11 (AI Engineering): 12 de 12 agentes con el arnés funcionando.**

- Cada paso tardó entre 9 y 18 segundos (Opus ~15 s, Sonnet ~9 s) y usó 5 turnos.
- Tokens nuevos por paso mínimo: de 10.720 (Analista) a 17.755; los 12 juntos, 172.178. Además se leyeron de caché entre 14.000 y 42.000 por paso. Costo estimado de Claude Code por paso: de US$ 0,05 (Sonnet) a US$ 0,15 (Opus); es una estimación, con el plan no se cobra aparte.
- Claude Code usó también `claude-haiku-5-5` por dentro, para sus tareas auxiliares. No lo elige el arnés.
- La guardia negó en todos los agentes la escritura fuera de rutas, y la revisión con Git no tuvo nada que deshacer.

Lo que la prueba descubrió: con `--json-schema`, Claude Code entrega el resultado por una herramienta interna (`StructuredOutput`). La guardia la negaba por no estar en el catálogo y el agente no podía terminar. Ahora se permite siempre, y hay prueba.

## Todavía sin verificar

- Que `--setting-sources ""` apague por completo la configuración personal (los agentes funcionan, pero no se midió qué más se cargó).
- Cuánto del límite del plan consume una corrida completa de la fábrica.
- El tope por paso: un paso mínimo ya gasta de 10.000 a 18.000 tokens nuevos solo de arranque, contra los 40.000 de las fichas (ver «Pendientes por decidir» en `DECISIONES.md`).
- Una corrida de la fábrica completa sobre un encargo real.
