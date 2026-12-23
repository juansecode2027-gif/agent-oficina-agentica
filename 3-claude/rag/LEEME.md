# RAG de la oficina

El sistema que busca en los documentos de la oficina y devuelve los fragmentos que responden una pregunta, **siempre con su cita** (`archivo#sección`). Así un agente no tiene que leer toda la documentación: pregunta y recibe solo lo que necesita. Se ve en el hangar **RAG** (lo dibuja Gemini) y lo construye y mantiene el piso AI Engineering.

- Por qué existe y cuándo se usa: `Documentación/RAG/decisiones-rag/decision-rag-biblioteca-oficina.md`.
- Cómo es, paso por paso frente a la teoría: `Documentación/RAG/arquitectura-rag-oficina.md`.

## Archivos

| Archivo | Paso de la teoría | Qué hace |
|---|---|---|
| `corpus/<id>.json` | 2 | Qué entra a cada corpus y qué no. Cada corpus tiene su índice y no se mezcla con otros |
| `indexador.py` | 2 a 5 | Carga solo `.md`, trocea por sección, guarda metadatos (tipo, oficina, fecha, vigencia), calcula embeddings locales y arma el índice |
| `servidor.py` y `buscador.html` | 6 a 12 | El buscador local en el navegador, de solo lectura (ver abajo) |
| `herramienta_buscar.py` | 6 | La herramienta `buscar` de los agentes en el arnés: le pregunta a `servidor.py` con la oficina que fija el arnés (ver abajo) |
| `actualizador.py` | 2 a 5 | Detecta documentos cambiados y actualiza el índice solo, sobre una copia |
| `buscador.py` | 6 a 12 | La herramienta `buscar-conocimiento`: búsqueda por texto y por significado, unidas, con cita, vigencia y «no sé» |
| `reordenador.py` | 9 | El segundo lector (reranker): relee los 30 mejores candidatos junto a la pregunta y los reordena |
| `consulta_indicadores.py` y `catalogo-indicadores.json` | 6 | Consulta directa de indicadores (A120): las preguntas de cifras se responden con el número del dashboard, sin buscar ni gastar tokens (ver abajo) |
| `examen_automatico.py` | 14 | Examen automático (A121, P61): vuelve a medir el Dashboard 21 si cambió una perilla o el examen, o cada 30 días; lo lanza el buscador |
| `evals/golden-indicadores.json` | 14 | El examen del enrutador de indicadores: qué pregunta va a qué cifra y cuáles deben seguir a los documentos |
| `observabilidad.py` | 14 | RAG Observability: uso, 👍 / 👎, revisión por muestreo, fallos y documentos vencidos |
| `tarjeta.py` | — | Pasa el buscador al entorno de Python que usa la tarjeta gráfica, si existe |
| `indicadores.py` | 14 | Mide con el golden set: recuperación, operación y la prueba de valor |
| `evals/golden-<corpus>.json` | 14 | Las preguntas de prueba con sus fuentes esperadas |
| `evals/resultados/` | 14 | Cada medición con su fecha, para comparar versiones (una perilla por ciclo) |
| `pruebas/` | — | Pruebas sin descargar modelos |
| `3-claude/db/rag.sqlite` | 5 | El índice. Se reconstruye en cualquier momento y no va a Git |

## Comandos (desde la raíz del repositorio)

```
python -I 3-claude/rag/indexador.py biblioteca-oficina                 # incremental, con embeddings locales
python -I 3-claude/rag/indexador.py biblioteca-oficina --sin-embeddings
python -I 3-claude/rag/buscador.py biblioteca-oficina "¿Qué pasa si Juanse rechaza la aprobación?"
python -I 3-claude/rag/indicadores.py biblioteca-oficina                # mide y guarda el resultado
python -I 3-claude/rag/indicadores.py biblioteca-oficina --texto        # solo texto, para comparar
python -I -m unittest discover -s 3-claude/rag/pruebas
```

## Buscador local en el navegador (`servidor.py`)

Para preguntarle a la documentación sin gastar tokens:

```
python -I 3-claude/rag/servidor.py          # imprime un enlace con la clave de esta sesión; Ctrl+C lo cierra
```

- Muestra los fragmentos con su cita (`archivo#sección`) o «no sé». Buscar no llama a ningún modelo de lenguaje.
- **Botón «Redactar respuesta» (decisión A94).** Solo al pulsarlo, `/api/redactar` rehace la búsqueda en el servidor y le pasa los fragmentos a `3-claude/agentes-sdk/redactor_rag.py` (Claude Code sin herramientas, con el plan): entrega siempre la misma forma (un resumen, puntos con los números de sus fragmentos y un aviso). Cada fragmento va con su fecha y, si dos chocan, vale el más reciente. El código descarta citas que no existen y marca «revisar» si no queda ninguna. Si el buscador dice «no sé», no se llama a Claude. Cada clic deja un evento `redaccion` en la traza con tokens y costo, sin el texto. Falta medir la calidad de las respuestas redactadas.
- **El índice se mantiene al día solo** (`actualizador.py`): al arrancar y cada 10 minutos compara los documentos, sin cargar modelos; si algo cambió, lo rehace sobre una copia y la cambia al terminar. `--sin-actualizar` lo apaga. A mano: `python -I 3-claude/rag/actualizador.py biblioteca-oficina --ahora`. Solo funciona mientras el buscador está encendido.
- **La búsqueda solo lee** el índice. Escucha solo en `127.0.0.1`, exige la clave de la sesión, rechaza otro `Host` u `Origin` y no manda cabeceras CORS.
- Deja traza de cada búsqueda con citas y puntajes, sin el texto de la pregunta.
- `buscador.html` es la página de prueba. La pantalla definitiva la dibuja Gemini en el dashboard; el puente y el formato de respuesta se conservan.

## RAG Observability (2026-12-05)

La pestaña **RAG Observability** del buscador local muestra la evidencia de que el RAG se usa y se corrige:

| Sección | En simple | De dónde sale |
|---|---|---|
| Retrieval Quality | Aciertos del examen | Último resultado de `evals/resultados/` (principal y chat) |
| Usage | Búsquedas de los últimos 7 días, «no sé» y tiempo | `uso.jsonl`, una línea por búsqueda |
| User Feedback | 👍 / 👎 debajo de cada búsqueda | `opiniones.jsonl` |
| Human Review | Hasta 3 búsquedas recientes al azar para marcar Correcta o Incorrecta | `revisiones.jsonl` |
| Improvement Loop | Fallos: abierto → arreglado → comprobado | `fallos.json` |
| Versioning | Documentos con «Reemplazado por:» | El índice |

- Todo vive en `3-claude/arnes/estado-local/rag-observabilidad/`, que Git ignora.
- **Privacidad:** el texto de una pregunta solo se guarda en `fallos.json` (un 👎 o una revisión incorrecta). Las demás preguntas viven en la memoria del buscador (las últimas 50) y se pierden al cerrarlo. Nada pasa al examen sin aprobación de Juanse.
- **Comprobado** solo se acepta si hay una medición del examen posterior al arreglo.
- En el dashboard (panel Chat RAG) lo dibuja Gemini: es su zona.

## Consulta directa de indicadores (A120, 2026-12-23)

Es el enrutador por reglas fijas del RAG. Antes de buscar, mira si la pregunta pide una cifra que ya calcula el código y, si la pide, responde con el número, su fecha y el dashboard donde verla.

```
python -I 3-claude/rag/consulta_indicadores.py "cuanto llevo gastado este mes"
python -I 3-claude/rag/consulta_indicadores.py --medir       # precisión del enrutador
```

- **Orden:** secretos («no sé») → cifra del catálogo → dato en vivo fuera del catálogo («no sé») → búsqueda en documentos.
- **Una definición nunca entra** («¿qué es la fidelidad?» va a los documentos). Otro periodo u otro piso que el indicador no cubre tampoco: sigue a la guardia.
- **Nunca inventa:** lee solo `3-claude/memoria/feed/dashboard/` (y `fallos.json` de Observability). Sin valor, dice por qué. Con más de 7 días, avisa.
- **Agregar una pregunta:** una entrada en `catalogo-indicadores.json` (reglas sin tildes) y sus casos en el examen; `--medir` debe seguir en 100 %.
- Para que las cifras estén al día: `python -I 3-claude/memoria/dashboard.py` (no gasta tokens). Las del RAG salen de `dashboard_rag.py`, que corre el examen con el buscador.

## Examen automático (A121, 2026-12-23)

El buscador (`servidor.py`) revisa, 5 minutos después de arrancar y luego una vez al día, si toca volver a medir el Dashboard 21. Toca si **cambió una perilla** del corpus o **el examen** (golden set), o si la última medición tiene **30 días o más**. Mide en segundo plano, sin tokens, y avisa en la consola. `--sin-examen` lo apaga.

```
python -I 3-claude/rag/examen_automatico.py           # dice si toca y por qué
python -I 3-claude/rag/examen_automatico.py --medir   # mide si toca
```

El juez LLM no corre solo: gasta del plan y se pide permiso cada vez.

## Reordenador (2026-12-04)

Modelo local `BAAI/bge-reranker-v2-m3` con versión fija en el corpus (`reorden.revision`). No gasta tokens. Medido con 30 candidatos y los dos exámenes (43 preguntas), sobre 186 documentos:

| Configuración | 32 preguntas | Chat (11) | Tiempo por búsqueda (mediana) |
|---|---|---|---|
| Sin reordenar | 0,812 | 0,818 | unos 0,3 s |
| Reordenando en el procesador | 0,906 | 0,909 | 13,9 s |
| **Reordenando en la tarjeta (RTX 3050, 4 GB)** | **0,906** | **0,909** | **2,6 s** (máximo 9,1) |

- La velocidad en la tarjeta varió entre corridas del mismo día: en la medición guardada (`2026-12-04-2126`) la mediana fue 0,5 s. La causa de la diferencia no se investigó; contar con entre 0,5 y 3 s.
- Rescata 5 respuestas que no salían entre las 8 primeras y pierde 1 que sí salía. Con 15 candidatos no gana ninguna en total.
- `solo_gpu`: sin tarjeta no se reordena. Los comandos corridos con un Python sin tarjeta (incluido `buscar-conocimiento` de los agentes) siguen como antes.
- Ocupa unos 2,2 GB de memoria de video junto con el modelo de búsqueda, ambos en 16 bits.

**Montar el entorno de la tarjeta** (una vez por computador, unos 2,4 GB de descarga; no cambia el Python de siempre):

```
python -m venv --system-site-packages %USERPROFILE%\rag-gpu-venv
%USERPROFILE%\rag-gpu-venv\Scripts\python.exe -m pip install "torch==2.13.0+cu126" --index-url https://download.pytorch.org/whl/cu126
```

`servidor.py` lo encuentra solo. Para medir con reordenador, correr `indicadores.py` con ese Python. En Windows, el Control inteligente de aplicaciones puede bloquear un archivo recién instalado: en ese caso el buscador arranca sin reordenar; no se desactiva la protección.

## Calidad del índice (2026-12-04)

- **Limpieza.** Un texto repetido en varios archivos ocupa un solo puesto; las otras citas van en `tambien_en`. Quedan fuera las dos plantillas de relleno de `departamentos/_plantilla/`. Se corrigió el filtro de claves, que tapaba los topes de tokens (50 fragmentos).
- **Documentos vencidos.** Una línea entre las 12 primeras del archivo, `> Reemplazado por: <documento>`, deja todo el documento fuera de la búsqueda (sale con `--incluir-reemplazadas`). No detecta contradicciones: respeta las que se marquen.
- **Solapamiento de 100 caracteres** (`trozo.solape`): cada trozo repite el final del anterior de su misma sección. Cambiar `trozo` en el corpus exige reindexar con `--completo`.

| Solapamiento | Sin reordenar (de 43) | Reordenando (de 43) |
|---|---|---|
| Sin solapamiento | 35 | 39 |
| **100** | **35** | **40** |
| 150 | 34 | 39 |
| 250 | 33 | 38 |

La ventaja de 100 es de una sola pregunta sobre 43: hay que volver a medirla cuando crezca el examen. Reconstruir el índice completo tarda unos 65 segundos en la tarjeta.

## Permisos por fragmento (2026-12-07)

Cada fragmento guarda la oficina de su documento (`3-claude/departamentos/<piso>/…` → ese piso; el resto, ninguna). Con `"acceso": {"por_oficina": true}` en el corpus, una búsqueda con `--oficina <piso>` solo ve:

- los documentos **generales** (Documentación, DECISIONES, CLAUDE, arnés, LEEME…), y
- los de **su piso**.

Ven todo las oficinas de `ven_todo` (`ai-engineering`, que construye los agentes de todos los pisos por A39, y `centro`, el Centro de operaciones por P15) y las búsquedas **sin oficina** (Juanse, la página del buscador, la línea de comandos). El filtro va en la consulta SQL, antes de buscar: lo prohibido nunca llega a ser candidato, ni por texto ni por significado.

Prueba con el índice real (46 preguntas del examen, 368 fragmentos por oficina): Frontend, Backend, Datos, Recepción y Marketing reciben **0** fragmentos de otro piso.

Hoy todos los documentos son de Juanse y de confianza (A32): el filtro sirve para que cada piso reciba solo su contexto. Cuando entre un repositorio de cliente, este mismo mecanismo es el que lo aísla.

## Los agentes buscan desde el arnés (2026-12-08)

Cada agente que tiene `buscar-conocimiento` en su permiso recibe la herramienta `buscar` (servidor MCP `herramienta_buscar.py`, que el ejecutor lanza con `--mcp-config`).

- **El agente solo manda la pregunta.** El arnés lanza la herramienta con `--oficina <piso>`, y la guardia niega cualquier otro campo: un agente no puede pedir la biblioteca de otro piso.
- **Hay un solo buscador encendido** (`servidor.py`) y todos le preguntan a él, en lugar de cargar los modelos en cada agente. Si está apagado, la herramienta devuelve un error que el agente declara en `solicitudes`. Antes de una corrida real hay que encenderlo.
- La guardia anota cada pregunta en el registro de la corrida, y el verificador de fuentes acepta las citas de la biblioteca aunque el agente trabaje en otro repositorio.
- Medido con el servidor real: alrededor de 1 s por pregunta; Frontend no ve las fichas de Backend y AI Engineering sí.
- Pendiente: la primera corrida real con un agente (gasta tokens). Las búsquedas de los agentes también cuentan en «RAG Observability» junto con las de Juanse.

## Tamaño de los fragmentos (2026-12-07)

Paso 4 del checklist del RAG. Mismo corpus (troceador v3), mismo examen (46 preguntas con respuesta y 36 sin respuesta), reordenador encendido:

| Tamaño (solape) | Fragmentos | Acierto en 5 | Acierto en 8 | MRR | Rechazo | Tokens en los 5 primeros |
|---|---|---|---|---|---|---|
| **900 (100), el actual** | 3.592 | **38/46 (82,6 %)** | **42/46 (91,3 %)** | 0,604 | 31/36 | **861** |
| 1.300 (150) | 2.979 | 37/46 (80,4 %) | 40/46 (87,0 %) | 0,585 | 31/36 | 1.046 |
| 1.800 (200) | 2.720 | 38/46 (82,6 %) | 40/46 (87,0 %) | 0,610 | 31/36 | 1.163 |

**Se queda en 900.** Los fragmentos grandes no suben el acierto en 5 (empatan) y bajan el acierto en 8, con un 35 % más de tokens por consulta. La regla era cambiar solo si subía el acierto en los 5 primeros.

## Afinación del 2026-11-13 (decisión A56)

El acierto había caído a **0,75** (de 0,781) porque el corpus creció: más documentos compiten por los mismos cinco lugares. Se movió **una perilla por ciclo** y se midió cada una con el mismo golden set de 32 preguntas:

| Configuración | Acierto | Ahorro de tokens | Tokens por consulta |
|---|---|---|---|
| Antes (trozos de 1.800 caracteres, k=5) | 0,750 | 91,1 % | 856 |
| Perilla 1: k=8 | 0,812 | 85,8 % | 1.355 |
| Perilla 2: trozos de 900, k=5 | 0,812 | 93,0 % | 673 |
| Trozos de 900, k=6 | 0,812 | 91,9 % | 782 |
| **Hoy: trozos de 900, k=8** | **0,844** | **89,3 %** | **1.026** |

- **Trozos más chicos** fue la mejor perilla: sube el acierto y además baja los tokens (cada resultado pesa la mitad). Subir solo `k` también sube el acierto, pero cuesta un 58 % más de tokens.
- Se eligió k=8 sobre k=5 con trozos de 900 por **margen**: con k=5 el acierto es 26 de 32 (0,812) y basta fallar una pregunta más para quedar bajo la meta de 0,8. k=8 da 27 de 32. Cuesta unos 350 tokens más por consulta.
- Siguen sin acierto 5 preguntas (q01, q11, q18, q27, q29). Necesitan otra perilla (reordenar resultados) o mejorar el texto de los documentos; no se tocaron.
- **Consecuencia práctica:** el corpus seguirá creciendo y el acierto volverá a bajar. Conviene volver a medir cada vez que entren muchos documentos nuevos.
- **Después de este cambio hay que reindexar todo** (los trozos cambiaron de tamaño): `python -I 3-claude/rag/indexador.py biblioteca-oficina --completo` (unos 22 minutos).

## Reglas

1. **Solo `.md`.** Nunca HTML, `.env`, trazas, `1-gemini/` ni carpetas archivadas.
2. **Los datos no salen de la máquina:** el modelo de embeddings es local (`BAAI/bge-m3`), con la versión fija en cada corpus (`embeddings.revision`). Cambiar esa versión obliga a reindexar todo (`--completo`) y volver a medir.
3. **Cita o «no sé».** Cada resultado dice de qué archivo y sección sale; si nada supera el umbral, la respuesta es «no sé».
4. **Lo vigente primero.** Una decisión tachada en `DECISIONES.md` queda fuera, salvo que se pida explícitamente.
5. **Cada oficina, sus corpus.** El corpus dice qué oficinas pueden consultarlo.
6. **Trazas siempre** (A37): cada indexación, búsqueda y evaluación deja su evento en `memoria/episodica/crudas/ai-engineering/rag/`.
7. **La prueba de valor:** el RAG se queda solo si acierta 8 de cada 10 preguntas y gasta al menos 80 % menos que leer los archivos completos. Si no, se quita.
8. **Los repositorios externos** tienen su índice en su propio repositorio, nunca aquí.
