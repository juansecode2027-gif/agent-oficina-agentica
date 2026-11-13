# Memoria del proyecto (hangar 11)

Tres tipos de memoria, con los nombres oficiales que lleva el letrero del hangar:

| Carpeta | Tipo | Qué guarda | ¿Va a Git? |
|---|---|---|---|
| `semantica/` | Semantic Memory | Lo que se sabe: enlaza a CLAUDE.md, DECISIONES, NOTAS y la planeación (no los copia) | Sí |
| `episodica/` | Episodic Memory | Lo que pasó: trazas de los loops en tres capas | **No** (puede traer datos de repositorios) |
| `procedimental/` | Procedural Memory | Cómo se hace: versiones aprobadas de perfiles, reglas, pasos de loop y casos de prueba | Sí |

> `procedimental/` ya tiene su registro de versiones aprobadas (`registro.py`, `vigente.json`): ver su `LEEME.md`.

## Los tres monitores del hangar

Dentro del hangar 11 hay tres monitores, uno por memoria. Gemini los dibuja; la lógica que los alimenta es `publicar.py` (Claude), que genera un JSON por monitor en `feed/` (Git lo ignora):

| Monitor | Muestra | Organizado por |
|---|---|---|
| Semantic | Los `.md` **de este proyecto** (no los de repositorios de clientes) | Zona y carpeta |
| Episodic | Las trazas | **Oficina → orquestación → corrida** |
| Procedural | Agentes, orquestaciones, reglas y grafos de cada oficina, más casos de prueba | Oficina |

```
python -I 3-claude/memoria/publicar.py                        # los tres, todas las oficinas
python -I 3-claude/memoria/publicar.py --piso frontend-ux     # lo que vería esa oficina: solo su Episodic
python -I 3-claude/memoria/publicar.py --ejemplo <carpeta>    # con trazas inventadas
python -I -m unittest discover -s 3-claude/memoria/pruebas    # 16 pruebas
```

También publica `loop.json`, los datos del monitor del loop de cada oficina: el grafo del loop (nodos y aristas, con el paralelo y la vuelta de corrección), sus partes según la teoría, la corrida más reciente paso a paso, indicadores de la teoría de evals y sugerencias de optimización y costo. El costo se mide en tokens.

## Dashboard (`dashboard.py`, decisión A52)

Genera los datos reales del dashboard del contrato A51 (`2-contrato/dashboard.md`) en `feed/dashboard/` (Git lo ignora):

```
python -I 3-claude/memoria/dashboard.py            # alcances.json, oficina-ai/agentes.json y oficina-ai/loops.json
```

| Sección | Estado | De dónde sale |
|---|---|---|
| Alcances | ✅ | Reglas fijas del contrato |
| Agentes | ✅ | Los **49 agentes de los 8 departamentos**, numerados dentro de cada uno, con su departamento y su enlace (A59). Fichas, grafos, registro de versiones aprobadas (A49), reglas del router y la última corrida del historial de cada piso |
| Loops | ✅ | Grafo, rúbricas y el historial de corridas (`evals/historial/`) |
| Inicio, Arnés, LLM/LLMOps, Evals, Costos y Proyectos | ❌ | Se suman cuando existan sus datos (script de indicadores y corridas reales); mientras tanto el dashboard usa los ejemplos del contrato |

Sin corridas, los números salen `null` («sin datos todavía»), nunca cero. Un costo al que le falta el dato de algún paso queda `null`: un total incompleto parecería completo.
No publica texto de los agentes ni nombres de repositorios. Una prueba compara las claves con los ejemplos del contrato.

## Panel de agentes (`panel-agentes.json`)

Cuarto monitor, para la pantalla «PANEL PARA AGENTES DEL PROYECTO» de la oficina de AI Engineering. Lo genera `panel_agentes.py` y sale de los archivos de Claude, sin inventar nada: fichas de los agentes, grafos, permisos por rol, catálogo de herramientas y `panel/agentes-ai-engineering.json` (función y una mejora por agente).

- **Departamentos → agentes:** cada departamento con su botón; uno sin fichas sale con `agentes: []`.
- **Cuatro loops por agente** con estado `construido`, `diseñado`, `pendiente` o `no-aplica`, y el motivo. El Loop 1 sale `construido` solo si existe el ejecutor real (`agentes-sdk/ejecutor_claude_code.py`); los demás loops no se fingen. Cada paso trae cinco textos: simple, técnico, qué se hizo, por qué y cómo mejorar.
- **Arnés, modelo, prompt y proceso:** herramientas y rutas desde los permisos, topes, trazas, memoria, revisores (según el grafo) y las secciones de la ficha.
- **Repositorios:** vacío hasta que entre uno. Los datos de ejemplo para construir la pantalla viven en `2-contrato/datos-ejemplo/` y llevan `"ejemplo": true`.
- **Evals y métricas:** vacíos hasta que haya corridas reales.

El alcance por piso se aplica al generar los datos. Una oficina no puede abrir las trazas de otro piso (`traza()` lo rechaza). La memoria privada de Claude, que vive fuera del repositorio, nunca se publica.

## Tablero del proyecto (`paneles-proyecto.json`)

Quinto monitor, para el Tablero «Dos puertas» (decisión A46): la fábrica (objetivo 1) y los repositorios (objetivo 2). Lo genera `paneles_proyecto.py` con la forma de `2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json`. Se publica tanto para el Centro como para cada oficina.

| Bloque | De dónde sale |
|---|---|
| Agentes, modelos y topes | Las fichas de `departamentos/ai-engineering/agentes/` y la fórmula de topes del arnés |
| Loops y pasos del proceso | El panel de agentes (`panel_agentes.py`), que lee fichas y grafos |
| Rúbricas (versión, estado, criterios) | `departamentos/ai-engineering/rubricas/*.md` |
| RAG (recuperación, ahorro, preguntas que fallan) | El último resultado de `3-claude/rag/evals/resultados/` |
| Conceptos listos del checklist | La tabla de totales de `Documentación/AI Engineer/agente-listado-*.md` |
| Mediciones de las pruebas (tokens, tiempo, caché, costo) | `memoria/panel/mediciones-fabrica.json`, con su fuente y su fecha |
| Tokens de corridas reales | El índice de trazas, solo del piso `ai-engineering`; si hay, reemplazan a los de las pruebas y `tokens_origen` lo dice |
| Repositorios | La cola (SQLite) con su estado. Sus indicadores, agentes y arnés salen `null` hasta que una corrida real los mida **en el propio repositorio** (regla 11): el panel muestra el estado vacío |

Nada se inventa: lo que no existe sale `null` o vacío. Agrega un campo al ejemplo del contrato: `objetivo_repositorios` (el texto del objetivo 2). Los estados de los loops usan el mismo vocabulario del panel de agentes (`construido`, `diseñado`, `pendiente`, `no-aplica`).

## Episódica: las tres capas

```
episodica/
├── crudas/    una línea JSON por evento, solo se agrega; al cerrar la corrida queda de solo lectura
├── trabajo/   copia de una corrida con las anotaciones de Juanse («bien» o «mal» y por qué)
└── casos/     las fallas convertidas en casos de prueba (por construir)
```

**Nada queda suelto:** dentro de cada capa, cada traza vive en su oficina y su orquestación.

```
<capa>/<oficina>/<orquestación>/<corrida>.jsonl

crudas/ai-engineering/principal/ai-engineering-20261105-101500.jsonl
crudas/backend-apis/principal/backend-apis-20261105-113000.jsonl
crudas/datos-sql/etl-calidad/datos-sql-20261106-090000.jsonl
```

La orquestación principal de una oficina (la que se llama igual que ella) va en `principal`; las demás usan su nombre sin el prefijo de la oficina. No se puede crear una traza sin decir de qué oficina y orquestación es, y una corrida no puede existir en dos lugares. El motor rechaza una traza que no sea de la oficina de su grafo.

Para ver las trazas **de un agente** (por ejemplo, cada agente de AI Engineering por separado) no se reparten archivos: el índice en SQLite las junta por agente (`publicar.trazas_de_agente`) y el monitor las muestra dentro de cada orquestación, por corridas y por agentes.

Las escribe `3-claude/arnes/motor/trazas.py`. El formato (JSON Lines con corrida, paso, agente, modelo, tokens y estado) es neutro para poder exportarlo a LangSmith o Langfuse cuando se haga LLMOps (candidato P14). Hasta entonces las trazas **no salen de la máquina**.

## Configuración de las trazas (regla A37: encendidas desde el primer día)

Se enciende el registro de trazas **al crear el primer agente de una oficina**, no después. Es lo único que casi no cuesta y deja todo listo para los demás loops: sin trazas no hay revisión de la corrida, ni anotaciones de Juanse, ni casos de prueba, ni evals, ni indicadores.

| Qué | Cómo está configurado |
|---|---|
| **Encendido** | Siempre. El motor exige una traza para existir; no hay modo «sin trazas» ni interruptor para apagarla |
| **Dónde** | `3-claude/memoria/episodica/<capa>/<oficina>/<orquestación>/<corrida>.jsonl` (no va a Git) |
| **Formato** | JSON Lines, una línea por evento, con nombres neutros (corrida, paso, agente, modelo, tokens, estado) para exportar a LangSmith o Langfuse |
| **Qué guarda** | Cantidades y nombres. El único texto libre es `resumen`, de 280 caracteres como máximo y con los secretos tapados |
| **Qué no guarda** | Contenido de documentos ni de repositorios: eso va al Archivador, y la traza solo apunta a su ruta |
| **Quién la ve** | Cada oficina solo la suya; el Centro de operaciones, todas |
| **Cuándo se cierra** | Al terminar la corrida: queda de solo lectura |
| **Para un agente nuevo** | Basta con declarar su oficina y su orquestación; sus eventos ya salen con su `agente` y su `modelo` |

**Qué cubre cada loop gracias a ellas:** L1 (el loop del agente) y L2 (revisión) se auditan desde la traza; L3 (aprobación) deja quién respondió y desde dónde; L4 (mejora) se alimenta de las trazas anotadas.

## Cómo se mejora (el «entrenamiento»)

No se reentrena el modelo. Se mejoran las instrucciones, los ejemplos, las reglas y los pasos del loop:

1. La corrida deja su traza cruda.
2. Juanse anota las buenas y las malas en la capa de trabajo.
3. Las fallas pasan a casos de prueba.
4. Se propone un cambio a la memoria procedimental; **solo se aplica con aprobación de Juanse**.
5. Se vuelve a correr y se compara con la línea base.

La memoria procedimental es la única que cambia el comportamiento de los agentes, por eso el repositorio y las trazas (datos no confiables) nunca la modifican solos.
