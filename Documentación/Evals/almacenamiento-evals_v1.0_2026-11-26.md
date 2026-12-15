# Almacenamiento Evals

*Qué guardar, dónde y cómo, para usar un framework hoy, dejarlo cuando quieras y volver con la información completa*

Versión 1.0 · 2026-11-26

## Índice

- [1. Decisión: framework o trazas propias](#s1)
   - [1.1 Por qué no construir todo desde cero](#s1-1)
   - [1.2 Cuándo sí tiene sentido autoalojar](#s1-2)
   - [1.3 Recomendación práctica](#s1-3)
- [2. Planes gratuitos y capacidad](#s2)
   - [2.1 Comparativa](#s2-1)
   - [2.2 Qué tan lejos llega lo gratis](#s2-2)
- [3. Escala: 12 agentes frente a 50 agentes](#s3)
   - [3.1 12 agentes](#s3-1)
   - [3.2 50 agentes](#s3-2)
   - [3.3 El costo real está en los jueces](#s3-3)
- [4. Qué guardar: lista completa](#s4)
   - [4.1 Trazas](#s4-1)
   - [4.2 Contexto externo](#s4-2)
   - [4.3 Datasets](#s4-3)
   - [4.4 Humanos y usuarios](#s4-4)
   - [4.5 Evaluadores](#s4-5)
   - [4.6 Versiones y experimentos](#s4-6)
   - [4.7 Resultados y operación](#s4-7)
- [5. Complejidad y si vale la pena](#s5)
   - [5.1 Prioridad según valor y esfuerzo](#s5-1)
- [6. Formato para poder volver al framework](#s6)
   - [6.1 Reglas de formato](#s6-1)
   - [6.2 Decorador mínimo de captura (esquema)](#s6-2)
   - [6.3 Orden de importación al volver](#s6-3)
- [7. Dónde se guarda la información](#s7)
   - [7.1 Combinación recomendada](#s7-1)
- [8. Arquitectura con repositorio central (evals-core)](#s8)
   - [8.1 Cómo se conectan](#s8-1)
   - [8.2 Separación por cliente](#s8-2)
   - [8.3 Guardar no es suficiente](#s8-3)
- [9. Almacenamiento local: estructura de carpetas](#s9)
   - [9.1 Decisiones de organización](#s9-1)
- [10. Flujo local paso a paso](#s10)
   - [10.1 Fase 0 · Preparación (una vez)](#s10-1)
   - [10.2 Fase 1 · Captura (continua)](#s10-2)
   - [10.3 Fase 2 · Consolidación (diaria)](#s10-3)
   - [10.4 Fase 3 · Evaluación (semanal)](#s10-4)
   - [10.5 Fase 4 · Revisión humana](#s10-5)
   - [10.6 Fase 5 · Mejora y despliegue](#s10-6)
   - [10.7 Fase 6 · Reporte](#s10-7)
   - [10.8 Fase 7 · Respaldo y vuelta al framework](#s10-8)
   - [10.9 Límites de hacerlo todo local](#s10-9)
- [11. Garantía de que la información queda guardada](#s11)
   - [11.1 Rutina](#s11-1)
   - [11.2 Plazos de retención a vigilar](#s11-2)
   - [11.3 Checklist final](#s11-3)

<a id="s1"></a>

## 1. Decisión: framework o trazas propias

**Conclusión:** usa un framework (LangSmith, Langfuse o Phoenix) para trazas, datasets y experimentos, escribe tú los evaluadores y mantén **tu propia copia de respaldo** desde el primer día. Así puedes dejar el framework y volver sin perder nada.

<a id="s1-1"></a>

### 1.1 Por qué no construir todo desde cero

Guardar JSON parece simple, pero terminarías construyendo:

- Una interfaz para ver cada traza paso a paso.
- Datasets versionados y comparación de experimentos.
- Ejecución de evaluadores en paralelo y gráficas de tendencia.
- Colas de anotación humana y alertas.

Es un proyecto aparte. Tu valor está en los **evaluadores y el dataset**, no en la infraestructura.

<a id="s1-2"></a>

### 1.2 Cuándo sí tiene sentido autoalojar

- Tus clientes exigen que los datos no salgan de su infraestructura.
- El volumen es tan alto que el costo por traza pesa más que mantener un servidor.

Aun así, no empieces de cero: usa una opción autoalojada (Langfuse o Phoenix).

<a id="s1-3"></a>

### 1.3 Recomendación práctica

1. Instrumenta los agentes con un estándar abierto (OpenTelemetry donde puedas).
2. Usa un framework para trazas, datasets y experimentos.
3. Escribe tú los evaluadores y los prompts de los jueces: son portables.
4. Haz **doble escritura**: cada traza va al framework y a tu copia.
5. Exporta cada semana datasets, anotaciones y feedback.

<a id="s2"></a>

## 2. Planes gratuitos y capacidad

> Precios consultados el 26 de noviembre de 2026. Cambian con frecuencia: confírmalos en la página de cada herramienta antes de decidir.

<a id="s2-1"></a>

### 2.1 Comparativa

| Herramienta | Plan gratis | Capacidad incluida | Retención | Siguiente paso |
|---|---|---|---|---|
| **LangSmith** | Developer | 1 asiento, 5k trazas base/mes; trazas, evals, datasets, anotación, Prompt Hub | 14 días (trazas base) | Plus: $39/asiento/mes, 10k trazas; excedente ~$2,50 por 1k trazas base |
| **Langfuse** | Hobby | 50k unidades/mes, 2 usuarios, todas las funciones con límites | 30 días | Core: $29/mes, 100k unidades; excedente $8 por 100k. Autoalojado gratis |
| **Arize Phoenix** | Autoalojado (ELv2) | Sin límites de funciones; pagas tu infraestructura | La que tú definas | Nube AX Free: 25k spans/mes, 15 días |

<a id="s2-2"></a>

### 2.2 Qué tan lejos llega lo gratis

- En LangSmith, una cuenta personal queda limitada a 5k trazas hasta que agregas tarjeta: no hay cobros sorpresa.
- Un sistema multiagente genera **varias trazas por conversación**, así que el cupo rinde menos de lo que parece.
- Langfuse cuenta «unidades» (trazas, pasos y puntajes): 50k rinden menos que 50k conversaciones.

**Para aprender y prototipar:** cualquiera alcanza. **Para producción:** calcula conversaciones/día × trazas por conversación × 30 y compáralo con el límite.

<a id="s3"></a>

## 3. Escala: 12 agentes frente a 50 agentes

El costo depende menos del número de agentes y más de **cuántos registros genera cada petición** en la orquestación. Haz un piloto de un día y mira la página de uso antes de decidir.

<a id="s3-1"></a>

### 3.1 12 agentes

- **Herramienta:** nube gestionada (LangSmith Plus o Langfuse Core).
- **Evaluación:** dataset de 10–20 casos por agente más pruebas de extremo a extremo.
- **Humano:** muestra mensual de todos los agentes.

<a id="s3-2"></a>

### 3.2 50 agentes

- **Herramienta:** considerar autoalojar (Langfuse o Phoenix) o negociar plan empresarial.
- **Evaluación en capas:** código y trajectory sobre todo (0 tokens), Jev sobre todo o una muestra, LLM juez solo en la zona dudosa.
- **Prioridad:** el Router y los traspasos entre agentes, donde ocurre la mayoría de fallos.
- **Organización:** una etiqueta o proyecto por agente.

<a id="s3-3"></a>

### 3.3 El costo real está en los jueces

50 agentes × 20 casos ≈ 1.000 casos por corrida. Con un LLM juez de 3 criterios (~6.500 tokens por caso, estimación) son ~6,5 millones de tokens por corrida. Por eso la capa de código y el juez barato hacen viable evaluar a esa escala.

<a id="s4"></a>

## 4. Qué guardar: lista completa

Leyenda: 🔴 **irrecuperable** si no lo guardas · 🟠 **difícil de reconstruir** · 🟢 **recalculable**.

<a id="s4-1"></a>

### 4.1 Trazas

- 🔴 Cada paso con `trace_id`, `span_id`, `parent_id`, agente, tipo (modelo, herramienta, agente), inicio y fin.
- 🔴 Entradas y salidas en **JSON estructurado**, con argumentos y resultados de herramientas.
- 🟠 Modelo, parámetros, tokens, costo, latencia, errores.
- 🟠 `session_id` e identificador de usuario anonimizado.

<a id="s4-2"></a>

### 4.2 Contexto externo

- 🔴 Documentos recuperados por el RAG en cada consulta, con versión o fecha.
- 🔴 Respuestas de las herramientas (CRM, catálogo, APIs) tal como llegaron.
- 🟠 Definiciones de herramientas: nombre, descripción, esquema de argumentos.

Sin esto, repetir una traza meses después da otro resultado, porque el mundo externo cambió.

<a id="s4-3"></a>

### 4.3 Datasets

- 🔴 Casos: input, resultado esperado, etiquetas (agente, tipo de caso) y traza de origen.
- 🟠 Versión del dataset y fecha de cada cambio.

<a id="s4-4"></a>

### 4.4 Humanos y usuarios

- 🔴 Etiquetas de revisores: veredicto, quién, cuándo, nota.
- 🔴 Feedback de usuarios (pulgar, reintentos, escalamientos) enlazado a su `trace_id`.

<a id="s4-5"></a>

### 4.5 Evaluadores

- 🟠 Código de evaluadores (en Git).
- 🟠 Prompts de jueces LLM, versionados.
- 🟠 Configuración de Jev: preguntas, tipos (Noul, Choice, Score) y umbrales.
- 🟠 Modelo juez usado en cada momento.

<a id="s4-6"></a>

### 4.6 Versiones y experimentos

- 🟠 Versión de prompt, código (commit) y modelo de cada agente, con fecha y motivo.
- 🟠 Registro de experimentos: dataset, configuración, fecha.
- 🟠 Línea base: resultados del último experimento bueno.

<a id="s4-7"></a>

### 4.7 Resultados y operación

- 🟢 Puntajes, razonamientos y tokens por evaluación (se recalculan).
- 🟠 README del esquema: qué significa cada campo y cómo se enlazan.
- 🟠 Mapa de identificadores entre tu copia y el framework.
- 🔴 Anonimizar datos personales antes de guardar. Nunca guardar claves de API.

<a id="s5"></a>

## 5. Complejidad y si vale la pena

**Guardarlo: 3 de 10. Volver a cargarlo en un framework: 5 de 10** (suele requerir un script de conversión de uno o dos días).

| Bloque | Dificultad (0–10) | Comentario |
|---|---|---|
| Trazas | 2–3 | Casi automático con OpenTelemetry o doble escritura |
| Contexto externo | 4 | Hay que capturarlo en cada herramienta; ocupa espacio |
| Datasets | 1 | Export semanal |
| Anotaciones y feedback | 2 | Export semanal; el riesgo es olvidarlo |
| Evaluadores y prompts | 1 | Basta con Git |
| Versiones y experimentos | 2 | Un campo de versión en metadatos |
| Resultados | 1 | Opcional, se recalculan |

<a id="s5-1"></a>

### 5.1 Prioridad según valor y esfuerzo

1. **Siempre:** datasets, anotaciones humanas, feedback de usuarios, prompts y evaluadores en Git. Poco esfuerzo, irrecuperables.
2. **Con tráfico real:** trazas con doble escritura. Una tarde de configuración.
3. **Si lo exige un cliente o necesitas auditar:** respuestas de herramientas y documentos del RAG completos.
4. **No hace falta:** resultados de evaluaciones.

> Con los puntos 1 y 2 obtienes cerca del 80% del valor con el 20% del esfuerzo.

<a id="s6"></a>

## 6. Formato para poder volver al framework

Con trazas bien estructuradas puedes cargarlas después en LangSmith, Langfuse o Phoenix (API u OpenTelemetry), crear datasets y volver a correr evaluadores. Lo que **no** sale de las trazas: la respuesta esperada, las etiquetas humanas y el historial de experimentos.

<a id="s6-1"></a>

### 6.1 Reglas de formato

- JSON estructurado (mensajes con rol y contenido; argumentos como JSON), no texto plano.
- Cada paso con su tipo, `parent_id`, inicio y fin, modelo y tokens.
- Cada traza con versión de prompt, commit del agente y versión de `evals-core`.
- Preferir OpenTelemetry: es el formato que más herramientas aceptan.
- Confirma en la documentación del framework si permite importar trazas con fechas pasadas.

<a id="s6-2"></a>

### 6.2 Decorador mínimo de captura (esquema)

```
import json, time, uuid, functools, contextvars, os
from pathlib import Path

_trace = contextvars.ContextVar("trace_id", default=None)
_parent = contextvars.ContextVar("parent_id", default=None)
DATA = Path(os.environ["EVALS_DATA_DIR"]) / os.environ["EVALS_CLIENTE"] / "01_trazas"

def traza(agente, version="v1"):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            trace_id = _trace.get() or uuid.uuid4().hex
            parent_id, span_id = _parent.get(), uuid.uuid4().hex
            t0, error, salida = time.time(), None, None
            tk1, tk2 = _trace.set(trace_id), _parent.set(span_id)
            try:
                salida = fn(*args, **kwargs)
                return salida
            except Exception as e:
                error = repr(e); raise
            finally:
                _parent.reset(tk2); _trace.reset(tk1)
                mes = time.strftime("%Y-%m"); dia = time.strftime("%Y-%m-%d")
                carpeta = DATA / mes; carpeta.mkdir(parents=True, exist_ok=True)
                with (carpeta / f"{agente}_{dia}.jsonl").open("a", encoding="utf-8") as f:
                    f.write(json.dumps({
                        "trace_id": trace_id, "span_id": span_id, "parent_id": parent_id,
                        "agente": agente, "version": version, "inicio": t0,
                        "latencia_s": round(time.time() - t0, 3),
                        "entrada": {"args": args, "kwargs": kwargs},
                        "salida": salida, "error": error,
                    }, ensure_ascii=False, default=str) + "\n")
        return wrapper
    return deco
```

Es un punto de partida: hay que añadir tokens, tool calls y anonimización según tu orquestador.

<a id="s6-3"></a>

### 6.3 Orden de importación al volver

1. Prompts y definiciones de herramientas.
2. Datasets.
3. Trazas del período sin framework.
4. Anotaciones humanas y feedback.
5. Evaluadores, y volver a correrlos sobre las trazas.

<a id="s7"></a>

## 7. Dónde se guarda la información

Nada queda guardado automáticamente fuera del framework: tú decides dónde vive la copia.

| Lugar | Para qué | Cuidado |
|---|---|---|
| Carpeta local | Empezar simple, JSONL por día | Si falla el disco, se pierde todo |
| Base de datos (Postgres, Supabase, DuckDB/SQLite local) | Consultar con SQL | Administrar acceso |
| Almacenamiento en la nube (S3, GCS, Drive) | Archivo comprimido y respaldo | No se consulta fácil |
| Git | Código de evaluadores, prompts, configuración | Nunca datos de clientes ni claves |

<a id="s7-1"></a>

### 7.1 Combinación recomendada

- **Git:** evaluadores, prompts, configuración de Jev, esquema.
- **Carpeta local o base de datos:** trazas, datasets, anotaciones, feedback.
- **Copia cifrada fuera del computador:** sincronización nocturna. Regla de oro: al menos una copia externa.
- **Clientes:** anonimizar y separar por cliente con acceso restringido.

<a id="s8"></a>

## 8. Arquitectura con repositorio central (evals-core)

El repositorio central guarda **solo código y configuración**. Los datos viven en una carpeta o almacenamiento **fuera de Git**. Los repos de los agentes solo «reportan» usando `evals-core`.

| Qué | Dónde |
|---|---|
| Evaluadores, prompts de jueces, config de Jev, esquema, scripts | Repo `evals-core` |
| Decorador de captura (una línea por agente) | Repo de cada agente, importando `evals-core` |
| Trazas, anotaciones, feedback, contexto externo | Carpeta `datos/` o base de datos, sin Git |
| Datasets | Carpeta de datos (o repo privado si están anonimizados y son pequeños) |

<a id="s8-1"></a>

### 8.1 Cómo se conectan

1. Instalas `evals-core` en cada repo de agente (`pip install -e` en local o versión fijada desde repo privado).
2. Cada agente usa el decorador o la configuración OpenTelemetry de `evals-core`.
3. Variables de entorno deciden el destino: framework, copia propia o ambos.
4. Cada traza guarda el commit del agente y la versión de `evals-core`.

<a id="s8-2"></a>

### 8.2 Separación por cliente

Una carpeta o almacenamiento distinto por cliente, con acceso restringido. `evals-core` no contiene nada de ningún cliente, así se reutiliza con todos.

> Si tienes un solo agente y un solo cliente, basta una carpeta
>
> evals/
>
> dentro del mismo repo. Sepáralo cuando llegue el segundo cliente.

<a id="s8-3"></a>

### 8.3 Guardar no es suficiente

El repo central es donde se **usa** la información. El valor está en el ciclo: **trazas → evaluación → fallos → dataset → mejora**. Sin ese ciclo, solo tienes un archivo enorme que nadie mira.

<a id="s9"></a>

## 9. Almacenamiento local: estructura de carpetas

```
~/evals-hub/
├── evals-core/                       ← repo Git (solo código)
│   ├── trazas/                       # decorador de captura
│   ├── evaluadores/                  # código, jueces LLM, Jev
│   ├── esquema/                      # formato de los datos
│   └── scripts/                      # consolidar, evaluar, fallos, reporte...
└── datos/                            ← SIN Git, con respaldo cifrado
    └── <cliente>/
        ├── README.md                 # significado de carpetas y campos
        ├── 01_trazas/
        │   └── 2026-11/
        │       └── router_2026-11-26.jsonl
        ├── 02_contexto_externo/
        │   ├── documentos_recuperados/
        │   ├── respuestas_herramientas/
        │   └── definiciones_herramientas/
        ├── 03_datasets/<agente>/v1.json
        ├── 04_humanos_y_usuarios/
        │   ├── anotaciones/
        │   └── feedback_usuarios/
        ├── 05_evaluadores_config/
        ├── 06_versiones_y_experimentos/
        │   ├── prompts/  experimentos/  lineas_base/
        ├── 07_resultados/
        ├── 08_exports_framework/     # exports semanales crudos
        └── 99_import_pendiente/      # scripts de conversión al volver

~/proyectos/agente-clienteA/          ← repos de agentes
~/proyectos/agente-clienteB/
```

<a id="s9-1"></a>

### 9.1 Decisiones de organización

- **Trazas por fecha**, no por agente; el agente es un campo y parte del nombre del archivo (evita choques al escribir en paralelo).
- **Prompts, datasets y evaluadores:** subcarpeta por agente.
- **Comprimir** (`.jsonl.gz`) lo de más de 30 días.
- **.gitignore:** excluir `datos/` completo y cualquier `.env`.

<a id="s10"></a>

## 10. Flujo local paso a paso

Todo en tu computador, con un repositorio central y varios repos de agentes que escriben en un único punto.

<a id="s10-1"></a>

### 10.1 Fase 0 · Preparación (una vez)

1. Crear `evals-core` (con Git) y `datos/` (sin Git).
2. Definir en cada proyecto `EVALS_DATA_DIR=~/evals-hub/datos` y `EVALS_CLIENTE=clienteA`.
3. Instalar `pip install -e ~/evals-hub/evals-core` en cada repo de agente.
4. Instrumentar cada agente con `@traza("nombre_agente")`.

<a id="s10-2"></a>

### 10.2 Fase 1 · Captura (continua)

5. Cada paso se escribe en `01_trazas/<aaaa-mm>/<agente>_<fecha>.jsonl`.
6. Cada registro incluye commit del agente y versión de `evals-core`.
7. Documentos del RAG y respuestas de herramientas van a `02_contexto_externo/`.
8. Feedback de usuarios va a `04_humanos_y_usuarios/feedback_usuarios/`.
9. Al arrancar, el agente guarda su prompt y sus herramientas si cambiaron.

<a id="s10-3"></a>

### 10.3 Fase 2 · Consolidación (diaria)

10. `consolidar.py`: valida formato, anonimiza, comprime lo viejo y actualiza un índice (SQLite o DuckDB).
11. `export_framework.py` (semanal): baja datasets, anotaciones y feedback del framework a `08_exports_framework/`.

<a id="s10-4"></a>

### 10.4 Fase 3 · Evaluación (semanal)

12. `evaluar.py`: código y trajectory primero, luego Jev y LLM juez. Resultados en `07_resultados/`.
13. `fallos.py`: lista fallos por agente, versión y tipo.
14. `crear_casos.py`: convierte fallos en candidatos a dataset; tú defines la respuesta esperada y apruebas.

<a id="s10-5"></a>

### 10.5 Fase 4 · Revisión humana

15. Revisar una muestra de 30–50 casos; guardar en `04_humanos_y_usuarios/anotaciones/`.
16. `calibrar.py`: acuerdo entre jueces y humanos (accuracy, kappa).

<a id="s10-6"></a>

### 10.6 Fase 5 · Mejora y despliegue

17. Cambiar prompt o modelo en el repo del agente y hacer commit.
18. `comparar.py`: correr el dataset con la versión nueva contra la línea base.
19. Si no empeora, desplegar; si empeora, volver atrás.

<a id="s10-7"></a>

### 10.7 Fase 6 · Reporte

20. `reporte.py`: resumen semanal con aprobación por agente, tokens y fallos principales.

<a id="s10-8"></a>

### 10.8 Fase 7 · Respaldo y vuelta al framework

21. Respaldo nocturno cifrado de `datos/` a disco externo o nube.
22. `importar_a_framework.py`: prompts y herramientas → datasets → trazas → anotaciones → evaluadores.

<a id="s10-9"></a>

### 10.9 Límites de hacerlo todo local

- Si el computador se apaga, los agentes pierden dónde escribir.
- Si los agentes pasan a servidores, se necesita un almacenamiento compartido; el flujo se mantiene igual.
- Un solo disco es un riesgo: el paso 21 es obligatorio.

<a id="s11"></a>

## 11. Garantía de que la información queda guardada

Checklist para asegurar que, si dejas el framework varios meses, podrás volver con todo.

<a id="s11-1"></a>

### 11.1 Rutina

| Frecuencia | Acción |
|---|---|
| Continuo | Doble escritura de trazas (framework + copia propia) |
| Diario | Consolidar, anonimizar y respaldo nocturno cifrado |
| Semanal | Exportar datasets, anotaciones y feedback; correr evaluadores; revisar fallos |
| Antes de cada cambio | Correr dataset completo y comparar con línea base |
| Mensual | Revisión humana de una muestra y recalibración de jueces |
| Trimestral | Prueba de restauración: importar un lote a un proyecto de prueba |

<a id="s11-2"></a>

### 11.2 Plazos de retención a vigilar

- LangSmith (trazas base): 14 días.
- Langfuse Hobby: 30 días de acceso a datos.
- Arize AX Free: 15 días.

> Exporta antes de esos plazos. Lo que el framework borra y no copiaste, se pierde.

<a id="s11-3"></a>

### 11.3 Checklist final

- ☐ Trazas en JSON estructurado con `parent_id` y versiones.
- ☐ Datasets, anotaciones y feedback exportados esta semana.
- ☐ Evaluadores, prompts y config de Jev en Git.
- ☐ Datos anonimizados y separados por cliente.
- ☐ Copia cifrada fuera del computador.
- ☐ README del esquema actualizado.
- ☐ Última prueba de restauración exitosa.

---

*Almacenamiento Evals · Versión 1.0 · 2026-11-26*
