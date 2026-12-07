> Versión en Markdown de `Documentación/Loop y trazas/guia-agent-loop-v1.17-2026-11-07.html`, para que los agentes la lean con menos tokens. El HTML sigue siendo el original: si cambia, se regenera este archivo.

# Guía de Loop Engineering con LangChain

Construir agentes, verificarlos y medir si mejoran, con LangSmith y sin LangSmith
 Versión 1.17 7 de noviembre de 2026 Basado en: “The Art of Loop Engineering” (LangChain)

## Índice

Toca cualquier título para ir a esa sección. El botón “↑ Índice” te trae de vuelta.

#### Parte 0 · Lo esencial

1. Por qué estamos haciendo esto

#### Parte I · Loop 1: el agente

1. El concepto: qué es el Loop 1
2. Glosario: lenguaje natural y términos técnicos
3. Herramientas para construir el agente
4. Paso a paso para crear el Loop 1
5. Variables que definen el loop
6. Qué tener en cuenta

#### Parte II · Loop 2: la verificación

1. El concepto: qué es el Loop 2
2. Cómo se construye el Loop 2

#### Parte III · Loop 3: los eventos

1. El concepto: qué es el Loop 3
2. Los componentes del Loop 3, uno por uno
3. Paso a paso: cómo viaja un evento por los tres loops
4. Qué información nos da el Loop 3

#### Parte IV · Loop 4: la mejora automática

1. El concepto: qué es el Loop 4
2. Los componentes del Loop 4, uno por uno
3. Paso a paso: cómo viaja una mejora por los cuatro loops
4. Qué dispara el Loop 4: cuándo corre, aclaraciones y ajustes
5. Quién es quién: el agente (o rol) de cada loop
6. Qué debe mirar el agente analista: 28 parámetros y patrones
7. Cuándo compartir loops entre agentes
8. Qué información nos da el Loop 4

#### Parte V · Medir para mejorar

1. Los indicadores y cómo leerlos
2. Automáticos vs. parametrizados
3. Comparativo: con LangSmith vs. sin LangSmith
4. Ruta A: medir con LangSmith (paso a paso)
5. Ruta B: medir sin LangSmith (paso a paso)

#### Parte VI · Costos y optimización

1. Valor agregado: medir vs. no medir
2. Método para bajar el costo, paso a paso
3. Orden recomendado para optimizar el costo

#### Parte VII · Poner todo junto y cierre

1. La supervisión humana cabe en cada loop
2. Poner todo junto: la ventaja está en los loops que construyes
3. LangChain, LangGraph y LangSmith
4. Registro de versiones

Parte 0 · Lo esencial

## 0Por qué estamos haciendo esto

Lee esta sección primero. Todo lo demás se apoya en ella.

**El problema:** un agente de IA a veces acierta y a veces se equivoca, y desde afuera no se nota la diferencia. Si no lo medimos, no sabemos si está mejorando, si está empeorando ni qué arreglar.

### La idea en capas

| Capa | Lenguaje natural | Término técnico | Pregunta que responde |
|---|---|---|---|
| **Loop 1** | El agente hace el trabajo | Agent loop | ¿Cómo resuelvo esta tarea? |
| **Loop 2** | Un revisor califica el trabajo antes de entregarlo | Verification loop | ¿Está bien hecho? |
| **Loop 3** | Los eventos despiertan al agente y el resultado se aplica en el sistema real | Event-driven loop | ¿Cuándo y dónde trabaja? |
| **Loop 4** | Un analista lee las trazas y mejora las piezas del agente | Hill climbing loop (improvement loop) | ¿Qué cambio hace mejores a los otros loops? |
| **Medición** | Llevamos la cuenta de cómo le va al agente con el tiempo | Observability + metrics | ¿Está mejorando y qué debo arreglar? |

### Para qué sirve el resultado

- **Decidir qué mejorar:** los números señalan el criterio que más falla. Ese es el próximo arreglo, y el de mayor impacto.
- **Saber si un cambio funcionó:** cambias el prompt o el modelo y comparas los indicadores antes y después, sin adivinar.
- **Controlar el costo:** sabes cuánto cuesta cada tarea bien resuelta.
- **Demostrar valor al cliente:** “el agente resuelve el 92 % de las consultas sin intervención humana” vende mucho más que “funciona bien”.
- **Detectar problemas a tiempo:** si un indicador cae de repente (por ejemplo, porque cambió el ERP), te enteras antes que el cliente.

### Las dos formas de medirlo

La Parte V compara dos rutas para llegar al mismo resultado:

- **Ruta A, con LangSmith:** una plataforma lista que guarda y muestra todo. Es más rápida para empezar.
- **Ruta B, sin LangSmith:** guardas los datos en tu propia base (Supabase) y los graficas con Metabase. Te da control total, y sirve para entender qué pasa por debajo.

 **La lógica completa en una línea:** el agente trabaja (Loop 1) → el revisor califica (Loop 2) → guardamos cada calificación → los indicadores nos dicen qué mejorar en el Loop 1 → repetimos. Así es como un agente *mejora con el tiempo*.
 **La conclusión de la charla:** la ventaja no está solo en el agente que construyes, sino en los loops que construyes a su alrededor. Mira la sección 30 para ver por qué importa y cómo construirlos por etapas, y la sección 29 para saber dónde poner a las personas.

Parte I · Loop 1: el agente

## 1El concepto: qué es el Loop 1

La idea central del slide “The core agent loop”
 **En una frase:** un agente es un modelo que llama herramientas en un ciclo hasta que la tarea está completa. En palabras simples: piensa, actúa, mira qué pasó y repite hasta lograrlo.
request**→**model**⇄**tools**→**repetir hasta terminar**→**result

### Los 4 pasos

| Paso | Lenguaje natural | Término técnico |
|---|---|---|
| 01 | El modelo recibe la petición y lo que ya sabe | **Context** |
| 02 | El modelo decide qué herramienta usar | **Tool call** |
| 03 | La herramienta ejecuta y devuelve el resultado | **Observation** |
| 04 | El agente revisa si terminó; si no, vuelve al paso 01 | **Loop** hasta la condición de parada |

### Qué significa “Loop 1”

Es el nombre del primer ciclo de la charla: el básico, el que resuelve *una tarea*. Los siguientes ciclos se construyen encima de él.

## 2Glosario: lenguaje natural y términos técnicos

Para hablar igual con el equipo técnico y con los clientes

| Lenguaje natural | Término técnico | Qué es |
|---|---|---|
| El cerebro | **Model / LLM** | El modelo de lenguaje que decide qué hacer. |
| Las manos | **Tools** | Funciones que el agente puede ejecutar: consultar el ERP, enviar un correo, buscar en una base de datos. |
| Lo que sabe en este momento | **Context / Messages / State** | Mensajes, instrucciones y resultados acumulados que el modelo ve en cada vuelta. |
| Las reglas de comportamiento | **System prompt** | Instrucciones fijas: quién es el agente, qué puede y qué no puede hacer. |
| “Quiero usar esta herramienta” | **Tool call / Action** | El modelo devuelve el nombre de la tool y sus argumentos. |
| Lo que devolvió la herramienta | **Observation / Tool result** | El resultado vuelve al contexto para que el modelo lo lea. |
| Una vuelta del ciclo | **Iteration / Step** | Un llamado al modelo más la ejecución de sus tools. |
| Cuándo parar | **Stop condition** | El modelo responde sin pedir más tools, o se alcanza un límite. |
| Freno de emergencia | **Recursion limit / Max iterations** | Número máximo de vueltas para evitar ciclos infinitos. |
| La lista de chequeo | **Rubric** | Criterios verificables de lo que significa “bien hecho”. |
| El revisor | **Grader / Evaluator** | Código u otro modelo que califica la respuesta contra la rúbrica. |
| Un modelo que califica a otro | **LLM-as-judge** | Grader basado en un LLM, útil para criterios subjetivos. |
| Lo que le dice el revisor | **Feedback** | Qué falló y cómo corregirlo; entra al contexto del reintento. |
| Volver a intentarlo | **Retry** | Nueva ejecución del Loop 1 con el feedback incluido. |
| Pasarle el caso a una persona | **Escalation / Human-in-the-loop** | Cuando se agotan los reintentos o la acción es delicada. |
| Registro de lo que hizo | **Trace** | Historial paso a paso de cada ejecución. |
| Ver qué está pasando por dentro | **Observability** | Trazas + métricas + registros del sistema. |
| La calificación guardada | **Feedback score** | Número asociado a una ejecución (por ejemplo, 1 = aprobado). |
| Etiquetas para filtrar | **Metadata / Tags** | Datos extra en cada ejecución: cliente, intento, tarea. |
| Un examen fijo de práctica | **Dataset / Experiment** | Casos con respuesta esperada que se corren tras cada cambio. |

## 3Herramientas para construir el agente

Software, cuentas y datos mínimos (comunes a las dos rutas de medición)

**Python 3.10+**Lenguaje base (también existe LangChain para JS/TS).
python.org/downloads (https://www.python.org/downloads/)
**LangChain**Construir el agente con `create_agent`.
docs.langchain.com (https://docs.langchain.com)
**LangGraph**Motor del ciclo; necesario para el Loop 2.
docs.langchain.com (https://docs.langchain.com) (sección LangGraph)
**API key del modelo**Por ejemplo, la consola de Anthropic.
console.anthropic.com (https://console.anthropic.com)

### Instalación

```
python -m venv .venv
source .venv/bin/activate
pip install -U langchain langchain-anthropic langgraph
```

```
# Variables de entorno (archivo .env o terminal)
export ANTHROPIC_API_KEY="tu_clave"
```

## 4Paso a paso para crear el Loop 1

Del objetivo a un agente funcionando

1.

### Define el objetivo y los límites

Escribe en una frase qué debe lograr el agente y qué *no* debe hacer. Ejemplo: “Responder consultas de inventario; nunca modificar precios”.
2.

### Lista las tools que necesita

Cada acción posible es una función. Empieza con pocas (2 a 5) y de solo lectura.
3.

### Escribe cada tool con nombre y descripción claros

El modelo elige la tool leyendo su **nombre**, su **descripción** y sus **argumentos**.

```
from langchain.tools import tool

@tool
def buscar_inventario(categoria: str, cantidad: int) -> str:
    """Busca productos disponibles en el inventario.
    Úsala cuando el cliente pregunte por disponibilidad.
    categoria: nombre de la categoría. cantidad: unidades que necesita."""
    return consulta_inventario(categoria, cantidad)  # tu conexión real

@tool
def consultar_precio(id_producto: str) -> str:
    """Devuelve el precio vigente de un producto."""
    return consulta_precio(id_producto)
```

4.

### Escribe el system prompt

Define rol, tono, orden de trabajo y reglas. Incluye qué hacer si una tool falla.
5.

### Elige el modelo

Uno potente para razonamiento con varias tools; uno pequeño y barato para tareas simples.
6.

### Crea el agente

```
from langchain.agents import create_agent

agent = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[buscar_inventario, consultar_precio],
    system_prompt=(
        "Eres asistente de una tienda. "
        "Usa las herramientas para responder con datos reales. "
        "Si no encuentras información, dilo; no inventes."
    ),
)
```

7.

### Ejecútalo con un límite de vueltas

```
respuesta = agent.invoke(
    {"messages": [{"role": "user",
      "content": "Productos de la categoría X disponibles y su precio"}]},
    config={"recursion_limit": 15},   # freno de emergencia
)
print(respuesta["messages"][-1].content)
```

### Para entender la lógica: el mismo loop escrito a mano

```
mensajes = [{"role": "user", "content": pregunta}]

for vuelta in range(MAX_VUELTAS):
    respuesta = modelo.invoke(mensajes)        # 01-02: el modelo decide
    mensajes.append(respuesta)

    if not respuesta.tool_calls:               # 04: sin tools = terminó
        break

    for llamada in respuesta.tool_calls:       # 03: ejecutar y observar
        resultado = ejecutar_tool(llamada)
        mensajes.append(resultado)             # vuelve al contexto
```

## 5Variables que definen el loop

Los “botones” que cambian el comportamiento del ciclo

| Variable | Qué controla | Efecto práctico |
|---|---|---|
| `model` | Qué modelo decide en cada vuelta | Calidad, costo y velocidad. |
| `tools` | Qué acciones puede ejecutar | El alcance real del agente. |
| Nombre y descripción de cada tool | Cómo el modelo elige la tool | Mala descripción = tool equivocada o ignorada. |
| Argumentos de cada tool | Qué datos debe enviar el modelo | Tipos claros reducen errores. |
| `system_prompt` | Rol, reglas y estilo | La palanca de mejora más barata. |
| `messages` (estado) | Lo que el modelo ve en cada vuelta | Crece con cada observación; afecta costo y precisión. |
| `recursion_limit` | Máximo de vueltas | Evita ciclos infinitos y gastos descontrolados. |
| `temperature` | Variabilidad de las respuestas | Baja (cerca de 0) para tareas operativas. |
| `max_tokens` | Longitud máxima por respuesta | Respuestas cortadas si es muy bajo. |
| Timeouts y reintentos de tools | Qué pasa si un sistema externo falla | Evita que una caída del ERP rompa todo. |
| `checkpointer` | Memoria entre ejecuciones | Conversaciones largas y retomar tareas. |
| `middleware` | Reglas alrededor de cada vuelta | Límites, resumen de contexto, aprobación humana. |
| `response_format` | Forma de la respuesta final | JSON estructurado para otros sistemas. |

 **Regla práctica:** si el agente falla, revisa en este orden: (1) descripciones de las tools, (2) system prompt, (3) contexto que recibe, (4) modelo.

## 6Qué tener en cuenta

Buenas prácticas antes de llevarlo a un cliente

### Diseño

- **Pocas tools, bien definidas.** Muchas tools confunden al modelo.
- **Empieza solo con lectura.** Agrega escritura cuando confíes en el comportamiento.
- **Resultados de tools breves.** Devuelve solo lo necesario.
- **Errores claros.** Si una tool falla, devuelve un texto que el modelo entienda y pueda corregir.

### Seguridad

- **Permisos mínimos** para cada tool.
- **Aprobación humana** para acciones irreversibles o con impacto económico.
- **Datos de clientes:** define qué ve el modelo y dónde se guardan las trazas.
- **Texto externo no confiable:** correos o documentos pueden traer instrucciones maliciosas.

### Costo

- Cada vuelta reenvía el contexto: más vueltas = más costo.
- Define siempre un límite de vueltas y resume el historial en conversaciones largas.

Parte II · Loop 2: la verificación

## 7El concepto: qué es el Loop 2

El slide “The verification loop”
 **En una frase:** la verificación da confiabilidad al agente con un ciclo de calificación por rúbrica. En palabras simples: el Loop 1 *hace* el trabajo y el Loop 2 *revisa* que esté bien hecho antes de entregarlo.
request**→**Loop 1 (agente)**→**grader**→**¿pasa?**sí →**result**· no →**reintentar con feedback

### Los 4 pasos

| Paso | Lenguaje natural | Término técnico |
|---|---|---|
| 01 | El agente hace la tarea | **Attempt**: se ejecuta el Loop 1 completo |
| 02 | Un revisor la califica con una lista de criterios | **Grader** que evalúa contra una **rubric** |
| 03 | Si falla, el agente corrige usando lo que dijo el revisor | **Retry with feedback** |
| 04 | Se repite hasta pasar todos los criterios | **Stop condition**: `pass` o `max_retries` |

### Las tres piezas clave

- **Rúbrica (rubric):** la lista de chequeo. Cada criterio debe ser verificable: “el precio coincide con el ERP”, no “responde bien”.
- **Grader (el revisor), de dos tipos:**

  - **Determinístico (código):** valida un JSON, revisa cálculos, compara contra la base de datos. Es barato y exacto. Úsalo siempre que puedas.
  - **LLM-as-judge:** otro modelo califica criterios subjetivos (tono, claridad). Es flexible, pero también se equivoca.

- **Feedback:** el grader dice *qué* falló y *cómo* corregirlo. Sin feedback útil, el reintento repite el error.

## 8Cómo se construye el Loop 2

Con LangGraph: un grafo con una decisión condicional

El Loop 2 es un grafo con dos nodos (**agente** y **grader**) y una bifurcación: aprobar, reintentar o escalar.

```
from typing import TypedDict
from pydantic import BaseModel
from langgraph.graph import StateGraph, END

class Veredicto(BaseModel):
    aprobado: bool
    puntaje: float              # 0 a 1
    criterios_fallidos: list[str]
    feedback: str

class Estado(TypedDict):
    tarea_id: str
    tarea: str
    respuesta: str
    veredicto: Veredicto | None
    intentos: int

def agente(state):              # Loop 1 (create_agent)
    prompt = state["tarea"]
    if state["veredicto"]:
        prompt += f"\nCorrige esto: {state['veredicto'].feedback}"
    r = agent.invoke({"messages": [{"role": "user", "content": prompt}]})
    return {"respuesta": r["messages"][-1].content,
            "intentos": state["intentos"] + 1}

def grader(state):              # chequeos en código + LLM judge
    juez = modelo.with_structured_output(Veredicto)
    v = juez.invoke(f"Rúbrica: {RUBRICA}\nRespuesta: {state['respuesta']}")
    return {"veredicto": v}

def decidir(state):
    if state["veredicto"].aprobado: return "fin"
    if state["intentos"] >= 3:      return "escalar"   # a un humano
    return "reintentar"

g = StateGraph(Estado)
g.add_node("agente", agente)
g.add_node("grader", grader)
g.set_entry_point("agente")
g.add_edge("agente", "grader")
g.add_conditional_edges("grader", decidir,
    {"fin": END, "reintentar": "agente", "escalar": END})
app = g.compile()
```

### Variables nuevas que agrega el Loop 2

| Variable | Qué controla |
|---|---|
| Rúbrica | Qué se considera “bien hecho”. |
| Modelo del grader | Quién califica; puede ser distinto y más estricto que el del agente. |
| Umbral de aprobación | Por ejemplo `puntaje >= 0.8`. |
| `max_retries` | Cuántos reintentos se permiten. |
| Acción al agotar reintentos | Escalar a un humano, entregar con advertencia o rechazar. |

 **Importante:** el grader también puede equivocarse. Antes de confiar en él, compáralo con calificaciones humanas (ver el indicador “acuerdo grader vs. humano”).
Parte III · Loop 3: los eventos

## 9El concepto: qué es el Loop 3

El loop que despierta al agente solo cuando ocurre algo y aplica el resultado en el sistema real

**En una frase:** el Loop 3 hace que el agente **arranque solo cuando ocurre algo** en los sistemas donde se hace el trabajo (una hora, un aviso, un mensaje), y que el resultado verificado **quede aplicado en el sistema real** (el CRM, el ticket, el canal), con registro de lo que pasó. Mejorar al propio agente con esos registros es trabajo del Loop 4 (sección 13).

### Ficha del Loop 3

| Pregunta | En palabras simples | Término técnico |
|---|---|---|
| **¿Cómo se llama?** | El loop de los eventos | **Event-driven loop** (loop dirigido por eventos). En el diagrama de la charla: “Loop 3 — Event loop” |
| **¿Cuál es su objetivo?** | Que el agente trabaje donde y cuando ocurre el trabajo, sin que nadie lo abra, y que el resultado quede aplicado y registrado | Conectar el agente a sistemas externos mediante *event triggers* y aplicar el resultado con un *system update*, dejando trazas |
| **¿Qué lo despierta?** | Una hora, un aviso de otro sistema, un mensaje o trabajo pendiente | Schedule triggers, webhooks, channel messages, background workflows (*always-on assistants*) |
| **¿Qué contiene?** | Adentro corren el agente (Loop 1) y su revisor (Loop 2) | Loop 3 ⊃ Loop 2 (verification loop) ⊃ Loop 1 (agent loop) |
| **¿Cuándo se detiene?** | Nunca del todo: se frena con límites de costo, duplicados y ciclos | No tiene condición de parada natural: se acota con *guardrails* (tope de presupuesto, concurrencia, anti-bucle) |
| **¿Qué pregunta responde?** | ¿Cuándo trabaja el agente y cuánto tarda en resolver cada evento? | ¿Cuál es el event-to-response time? ¿Cuánto resuelve sin persona? ¿Cuánto cuesta cada evento? |

### Objetivo del Loop 3: tres cosas a la vez

- **Conectar** (*integrate*): el agente vive en los sistemas donde ya pasa el trabajo (CRM, ERP, Slack, GitHub), no en una pantalla aparte.
- **Automatizar** (*trigger automatically*): nadie tiene que acordarse de abrirlo ni de pedirle la tarea.
- **Aplicar y registrar** (*apply and trace*): el resultado verificado se aplica en el sistema real y cada ejecución deja trazas. Esas trazas son la materia prima del Loop 4, que es el que mejora al agente con el tiempo.

### Los cuatro tipos de disparador de la diapositiva

| Tipo | En palabras simples | Término técnico |
|---|---|---|
| **[01]** Alarma o aviso automático | Una hora programada, o un sistema que avisa cuando algo pasa | Schedule triggers (cron) y webhooks |
| **[02]** Mensajes de Slack o canales | Alguien le escribe al agente donde el equipo ya conversa | Slack and channel messages (la oradora también menciona GitHub) |
| **[03]** Trabajo en segundo plano | El agente hace tareas largas sin que nadie esté esperando | Background workflows (ejecuciones asíncronas) |
| **[04]** Asistentes siempre activos | Un asistente encendido todo el tiempo que reacciona a lo que llegue | Always-on assistants (servicio o worker con cola de eventos) |

### Los tres loops, uno dentro del otro

▼ Entra un evento: reloj · webhook · mensaje · trabajo en segundo plano

Loop 3 · Event-driven loop despierta al agente y aplica el resultado en el sistema real

Loop 2 · Verification loop un revisor califica y devuelve notas

Loop 1 · Agent loop modelo ⇄ tools hasta responder
▲ Sale: respuesta entregada y aplicada en el sistema real (system update) + trazas → nuevos eventos → otra vez al disparador

| Loop | Pregunta que responde | Se frena cuando | Lo que mide |
|---|---|---|---|
| **1** Agent loop | ¿Ya terminé de responder? | El modelo responde sin pedir tools (`recursion_limit`) | Costo, vueltas, latencia |
| **2** Verification loop | ¿Aprobó la rúbrica? | Aprueba o se acaban los intentos (`max_retries`) | First-pass, aprobación final, escalación |
| **3** Event-driven loop | ¿Hay un nuevo evento? | No se frena solo: se acota con guardrails | Tiempo evento a respuesta, % sin persona, costo por evento |

### Qué pasaría si no existiera el Loop 3

Los Loops 1 y 2 seguirían funcionando: el agente trabajaría y se verificaría. Lo que cambia es *quién lo pone en marcha* y *dónde queda aplicado el resultado*.

| Sin Loop 3 | Lo que pasa en palabras simples | Término técnico |
|---|---|---|
| Nadie lo inicia | El agente es una herramienta que alguien tiene que abrir. Si nadie se acuerda, el trabajo espera | Invocación manual (*on-demand*) en vez de ejecución automática (*event-triggered*) |
| Vive en otra pantalla | El equipo tiene que salir de Slack o del CRM para usarlo y casi no lo usa | Baja adopción por falta de integración con los canales de trabajo |
| Se enteran tarde | Un lead llega a las 9 p.m. y se atiende al día siguiente | Latencia alta entre el evento y la primera respuesta (*event-to-response time*) |
| Hay que pasar el resultado a mano | Alguien copia la respuesta al CRM o al canal: es lento y se presta a errores | Sin *system update* automático: el resultado no se aplica en el sistema real |
| No hay trazas por evento | No se sabe qué aviso originó cada respuesta, y el Loop 4 no tendría con qué trabajar | Falta de trazabilidad por `evento_id` |

 **Cuándo no hace falta:** para un análisis puntual o una tarea que haces una vez, el Loop 1 (y a veces el 2) alcanza. El Loop 3 vale la pena cuando el trabajo se repite, llega por sistemas externos o necesita atención sin demora.
 **Qué viene de las diapositivas y qué agrego yo:** la diapositiva del Loop 3 muestra el disparador, el verification loop con el agent loop adentro, el grader, el “system update / service improves” y la flecha “new events”. La del Loop 4 agrega las trazas, el análisis y las mejoras al arnés. Por eso, desde la versión 1.9 leo el “system update” como *el resultado aplicado en el sistema real* y dejo la mejora del propio agente al Loop 4. En la versión 1.8 lo había leído como la mejora del agente: lo corregí. Es una interpretación del dibujo, que no lo detalla. Dos piezas las agrego yo por ingeniería, porque cualquier Loop 3 real las necesita: el *receptor con validación* y los *frenos*. Las marco así en la sección 10.

## 10Los componentes del Loop 3, uno por uno

Qué es, para qué sirve, qué pasaría sin él y qué información deja cada pieza

Son doce piezas. Cada una dice lo mismo en el mismo orden: palabras simples, término técnico, para qué sirve, qué pasaría si no estuviera y qué información nos da. Toca un título para abrirla. Puedes verlas en 3D en “El loop del agente en 3D” (https://claude.ai/artifact/XfBKpxE5HpEhqTUAxTN6FT).

**1 · Evento y disparador (event trigger) lo que arranca todo**

**En palabras simples:** Un evento es algo que pasó: llegó un mensaje, se cumplió una hora, se creó un lead. El disparador es el timbre que suena y despierta al agente sin que nadie se lo pida.

**Término técnico:** Evento = registro de un hecho con tipo, fuente, hora e id. Event trigger = regla que une un tipo de evento con una ejecución (*run*) del agente. En LangGraph cada evento crea una ejecución con su propio estado.

**Para qué sirve:** Que el agente trabaje donde y cuando ocurre el trabajo, no cuando alguien se acuerde de abrirlo.

**Qué pasaría si no estuviera:** El agente solo existe si alguien lo abre: es una herramienta y no un empleado automático. El trabajo espera.

**Qué información nos da:** Cuántos eventos llegan, de qué fuente, a qué horas hay picos y cuánto tardan en arrancar el agente.

**Ejemplo:** Entra un lead nuevo al CRM: ese hecho es el evento y el aviso que lo comunica es el disparador.

**2 · Reloj programado (schedule trigger / cron) disparador [01]**

**En palabras simples:** Una alarma: “todos los lunes a las 7 a.m. prepara el resumen”.

**Término técnico:** Schedule trigger (*cron job*): expresión cron como `0 7 * * 1` (lunes 7:00). Ojo con la zona horaria: muchos programadores trabajan en UTC y Medellín es UTC-5.

**Para qué sirve:** Trabajo periódico: resumen semanal, revisión de cotizaciones pendientes, reportes.

**Qué pasaría si no estuviera:** Alguien tendría que acordarse de pedir el resumen cada lunes. Si se olvida, no hay resumen.

**Qué información nos da:** Si corre a tiempo, cuánto dura, si una ejecución se solapa con la anterior y cuánto cuesta cada corrida programada.

**Ejemplo:** Cada lunes a las 7:00 el agente lista las cotizaciones sin respuesta y le avisa al equipo.

**3 · Webhook disparador [01]**

**En palabras simples:** Un aviso automático que manda otro sistema cuando algo pasa: “llegó un lead”, “se aprobó un pago”.

**Término técnico:** Webhook: petición HTTP (normalmente *POST*) que otro sistema envía a una URL tuya. Se protege con firma (por ejemplo *HMAC*) y un secreto compartido. Buena práctica: responder 200 enseguida y procesar en una cola.

**Para qué sirve:** Conectar el agente con el CRM, el ERP (vía integración), pagos o GitHub sin tener que preguntar cada rato.

**Qué pasaría si no estuviera:** Habría que hacer *polling* (preguntar cada minuto “¿hay algo nuevo?”): más lento, más caro y se pierden avisos entre consulta y consulta.

**Qué información nos da:** Cuántos webhooks llegan, cuántos se rechazan por firma inválida, cuántos vienen repetidos y cuánto pasa entre el aviso y la respuesta.

**Ejemplo:** El CRM avisa “lead nuevo” y el agente prepara la primera respuesta en segundos.

**4 · Mensaje de canal (Slack / GitHub) disparador [02]**

**En palabras simples:** Alguien le escribe al agente en el canal donde el equipo ya conversa. La oradora lo resume como usar los agentes en Slack y en GitHub.

**Término técnico:** Channel message trigger: un evento de mensajería (por ejemplo la *Slack Events API* o webhooks de GitHub) dispara una ejecución y la respuesta vuelve al mismo hilo (*thread*).

**Para qué sirve:** Que el equipo no cambie de herramienta: el agente aparece donde ya trabajan.

**Qué pasaría si no estuviera:** Es otra pantalla a la que nadie entra, y el agente casi no se usa.

**Qué información nos da:** Tiempo hasta la primera respuesta, porcentaje que se resuelve sin persona y qué canales y pedidos son más frecuentes.

**5 · Asistente siempre activo / trabajo en segundo plano disparadores [03] y [04]**

**En palabras simples:** Un asistente encendido todo el tiempo que atiende lo que llegue, y trabajo largo que se hace sin que nadie espere.

**Término técnico:** Always-on assistant y *background workflow*: servicio de larga duración o *worker* que consume una cola de eventos con ejecuciones asíncronas y concurrencia limitada.

**Para qué sirve:** Tareas largas o continuas: revisar la bandeja, vigilar el inventario, procesar lotes.

**Qué pasaría si no estuviera:** Una tarea larga dejaría a alguien esperando frente a la pantalla, o simplemente no se haría.

**Qué información nos da:** Tamaño de la cola, tiempo que esperan los eventos, costo por hora encendido y ejecuciones fallidas.

**Ejemplo:** Cada noche el agente recorre el inventario y avisa qué precio o disponibilidad cambió.

**6 · Receptor con validación (event handler) pieza de ingeniería · no está en la diapositiva**

**En palabras simples:** El portero que revisa cada aviso antes de dejarlo pasar: ¿es auténtico?, ¿ya lo atendí?, ¿es para mí?

**Término técnico:** Event handler o capa de ingesta: verificación de firma, *idempotencia* (usar el id del evento como llave para no repetir trabajo), deduplicación, filtrado, *rate limiting* y envío a una cola (*queue*).

**Para qué sirve:** Evitar trabajo repetido, avisos falsos y avalanchas de eventos.

**Qué pasaría si no estuviera:** Un aviso que llega dos veces cotiza dos veces. Cualquiera que conozca la URL puede disparar el agente y gastar tu presupuesto.

**Qué información nos da:** Cuántos eventos se descartan por duplicados, cuántas firmas inválidas hay y qué tan grandes son los picos.

**Ejemplo:** El mismo aviso del CRM llega dos veces: el receptor reconoce el id y descarta el segundo.

**7 · Tarea y estado (task, state) la libreta del caso**

**En palabras simples:** El aviso se convierte en un pedido claro, con su libreta donde se anota todo lo que pasa en ese caso.

Término técnico`HumanMessage` + *State* con un `thread_id` por caso o conversación, `intentos = 0` y metadatos (fuente, `event_id`, `tipo_tarea`). Con un *checkpointer* el estado se guarda y se puede retomar.

**Para qué sirve:** Que los Loops 1 y 2 tengan todo lo necesario y que el hilo no se pierda entre mensajes.

**Qué pasaría si no estuviera:** El agente no recordaría la conversación: cada mensaje del cliente empezaría de cero.

**Qué información nos da:** El tipo de tarea, la fuente y la duración. Con eso se segmenta.

**8 · Los Loops 1 y 2 por dentro el trabajo y la revisión de siempre**

**En palabras simples:** Lo que ya conoces: el agente trabaja (Loop 1) y un revisor califica y devuelve notas (Loop 2). Ahora arrancan solos con el evento.

**Término técnico:** Agent loop (modelo ⇄ tools) y verification loop (grader, rúbrica, reintento, escalación) como nodos del mismo grafo.

**Para qué sirve:** Hacer y controlar la calidad del trabajo, igual que antes.

**Qué pasaría si no estuviera:** Un agente automático que entrega sin revisión comete los mismos errores, pero solos, de noche y a escala. Automatizar sin Loop 2 amplifica los errores.

**Qué información nos da:** First-pass, aprobación final y escalación, ahora segmentados por fuente de evento: puede que Slack apruebe a la primera más que el CRM.

**9 · Registro (tracing, feedback scores, metadata) la caja negra**

**En palabras simples:** Un cuaderno donde queda todo: qué evento llegó, qué hizo el agente, cuánto costó y si aprobó.

**Término técnico:** Tracing y *feedback scores* en LangSmith (Ruta A) o la tabla `intentos_agente` en Supabase (Ruta B), ahora con `evento_id`, `fuente` y `version_agente`.

**Para qué sirve:** Ser la materia prima del Loop 4: sin trazas no hay nada que analizar.

**Qué pasaría si no estuviera:** El sistema trabajaría solo pero a ciegas: nadie sabría por qué falla, y el Loop 4 no tendría datos.

**Qué información nos da:** Todos los indicadores de la sección 12: tiempo evento a respuesta, porcentaje sin persona, costo por evento y duplicados. La mejora entre versiones se mide en el Loop 4.

**Ejemplo:** Cada ejecución queda con su `evento_id`: se puede seguir un caso desde el aviso hasta la respuesta.

**10 · System update (“service improves”) el resultado se aplica**

**En palabras simples:** El resultado verificado se aplica en el sistema real: se actualiza el CRM, se cierra el ticket, se envía el mensaje. Es lo que el cliente nota: el servicio funciona.

**Término técnico:** System update: escritura del resultado en el sistema de registro (CRM, ERP, ticket, canal) mediante una tool de acción. En el diagrama del Loop 4, de aquí sale la flecha “traces” hacia el análisis. Lectura corregida en la versión 1.9 (ver la nota de la sección 9).

**Para qué sirve:** Que el evento termine con algo hecho en el lugar donde vive el trabajo, no con un texto suelto.

**Qué pasaría si no estuviera:** El agente respondería, pero nadie actualizaría el CRM ni el ticket: alguien tendría que pasar el resultado a mano.

**Qué información nos da:** Qué acciones se ejecutaron, cuáles fallaron y cuánto tardaron. Una acción que cambia datos reales pide permisos mínimos y, si es irreversible, aprobación humana.

**Ejemplo:** El lead queda actualizado en el CRM con la cotización enviada y el estado “cotizado”.

**11 · Nuevos eventos (new events) cierra el círculo**

**En palabras simples:** Lo que sigue llegando: nuevos mensajes y avisos. También pueden ser avisos que genera el propio sistema, como una alarma.

**Término técnico:** New events: la flecha de retroalimentación hacia el event trigger. El ciclo continúa, y cada ejecución nueva vuelve a dejar trazas.

**Para qué sirve:** Mantener el ciclo vivo: cada evento pasa por los loops internos y suma datos que el Loop 4 puede usar para mejorarlos.

**Qué pasaría si no estuviera:** El ciclo se corta: cada evento sería un trabajo aislado. El riesgo contrario también existe: si los nuevos eventos los genera el propio agente, puede dispararse a sí mismo en círculo.

**Qué información nos da:** El volumen de eventos en el tiempo y cuántos vienen de personas, de otros sistemas o del propio agente.

**Ejemplo:** El siguiente cliente escribe y lo atiende la versión vigente. Si el agente publicara un mensaje que lo vuelve a disparar, sería un bucle.

**12 · Frenos del Loop 3 (guardrails) pieza de ingeniería · no está en la diapositiva**

**En palabras simples:** Los frenos de emergencia del sistema completo, para que un fallo no se convierta en una factura enorme ni en spam a clientes.

**Término técnico:** Guardrails: tope de presupuesto diario (*budget cap*), concurrencia máxima, profundidad máxima de eventos encadenados (*anti-loop*), ignorar eventos propios, *circuit breaker*, interruptor de apagado (*kill switch*) y alarma.

**Para qué sirve:** Proteger todo el sistema, no solo una tarea. Los límites del Loop 1 y 2 (`recursion_limit`, `max_retries`) protegen una ejecución; estos protegen el conjunto.

**Qué pasaría si no estuviera:** Un webhook mal configurado dispara miles de ejecuciones. Un agente que responde en un canal puede contestarse a sí mismo. El gasto no tiene techo.

**Qué información nos da:** Cuántas veces se activó cada freno. Si se activan seguido, es una señal de que algo está mal diseñado.

Ejemplo`if evento.origen == "agente": ignorar` y `if costo_del_dia > TOPE: pausar y avisar`.

## 11Paso a paso: cómo viaja un evento por los tres loops

Así se ve el flujo completo, con la información que queda guardada en cada paso. Puedes recorrerlo en 3D, con las bolitas moviéndose, en “El loop del agente en 3D” (https://claude.ai/artifact/XfBKpxE5HpEhqTUAxTN6FT).

| # | Qué pasa (palabras simples) | Término técnico | Loop | Información que queda |
|---|---|---|---|---|
| 1 | Un cliente escribe “cotízame un 2 habitaciones en Laureles” | Evento de canal (*event trigger*) | 3 | `evento_id`, fuente, hora |
| 2 | El portero revisa que sea auténtico y que no sea repetido | Validación de firma e idempotencia | 3 | Descartados y firmas inválidas |
| 3 | El aviso se vuelve una tarea con su libreta | `HumanMessage` + *State*, `thread_id` | 3 | `tipo_tarea`, fuente |
| 4 | El agente consulta el ERP con sus herramientas | Agent loop: *tool calls* y observaciones | 1 | Tools usadas, tokens, costo |
| 5 | El agente redacta un borrador | `AIMessage` final (condición de parada) | 1 | Respuesta borrador |
| 6 | El revisor la compara con la lista de chequeo | Grader con rúbrica | 2 | Puntaje por criterio |
| 7 | Si falta un dato requerido, devuelve una nota y el agente reintenta; si aprueba, se entrega; si se acaban los intentos, pasa a una persona | Arista condicional: reintentar, fin o escalar (`max_retries`) | 2 | Intentos, feedback, escalación |
| 8 | La respuesta aprobada llega al cliente en el mismo canal | Salida al canal, cierre del *run* | 3 | `respondido_en` (tiempo evento a respuesta) |
| 9 | Todo queda anotado | Tracing, feedback scores, metadata | Todos | Costo por evento, `version_agente` |
| 10 | El resultado se aplica en el sistema real: se actualiza el CRM o el ticket | *System update* mediante una tool de acción | 3 | Acción ejecutada, éxito o error |
| 11 | Llega el siguiente evento y se repite; las trazas se acumulan para que el Loop 4 las analice | New events; trazas de producción | 3 y 4 | Trazas listas para el análisis |
| 12 | Mientras tanto, los frenos vigilan costo, duplicados y bucles | Guardrails | 3 | Frenos activados |

 **Cómo leerlo:** los pasos 1 a 3 y 8 son del Loop 3 (entrada y salida), los pasos 4 y 5 son del Loop 1 y los pasos 6 y 7 son del Loop 2. El paso 9 atraviesa a los tres. Los pasos 10 y 11 aplican el resultado y dejan trazas para el Loop 4, y el paso 12 evita que el sistema se desboque.

## 12Qué información nos da el Loop 3

Indicadores nuevos, cómo medirlos, cómo conectar cada disparador y qué riesgos vigilar

### Indicadores nuevos del Loop 3

Los indicadores de los Loops 1 y 2 siguen valiendo. El Loop 3 agrega estos, que miran el sistema completo:

| Indicador | En palabras simples | Cómo se calcula | Qué decisión informa |
|---|---|---|---|
| Tiempo del evento a la respuesta (*event-to-response time*) | Cuánto tarda el agente desde el aviso hasta responder | `respondido_en − recibido_en`, mediana y percentil 95 | Si la integración es lo bastante rápida para el negocio |
| Porcentaje resuelto sin persona (*automation rate*) | De los eventos que llegan, cuántos se resuelven solos | `resueltos / (resueltos + escalados)` | Cuánto trabajo humano se evita de verdad |
| Costo por evento (*cost per event*) | Cuánto cuesta atender cada aviso, incluyendo reintentos y personas | Suma de `costo_usd` + costo humano de escaladas, dividido entre eventos | Si automatizar sale más barato que hacerlo a mano |
| Eventos duplicados y descartados | Cuántos avisos se repiten o se rechazan | Conteo por estado en la tabla de eventos | Si el receptor funciona o hay una integración mal hecha |
| Volumen y picos por fuente | Cuántos eventos llegan y cuándo, por canal | Conteo por fuente y por hora | Cuánta capacidad y cuánto tope de costo necesitas |
| Tiempo en cola (*queue time*) | Cuánto esperan los eventos antes de que el agente los tome | Hora de inicio menos hora de recepción | Si falta concurrencia en horas pico |
| Frenos activados (*guardrail trips*) | Cuántas veces saltó un límite | Conteo de eventos pausados o cortados | Si el diseño tiene un problema de fondo |

### Cómo medirlo

#### Ruta A, con LangSmith

- Agrega *metadata* al trace de cada ejecución: `evento_id`, `fuente_evento` y `version_agente`.
- Filtra y agrupa los traces por esos campos.
- El tiempo evento a respuesta sale de la latencia del trace más el tiempo en cola, que registras tú.

#### Ruta B, sin LangSmith (Supabase + Metabase)

Se agrega una tabla de eventos. Su llave primaria sirve de idempotencia: si el mismo evento llega dos veces, el segundo insert no hace nada.

```
create table eventos (
  evento_id text primary key,       -- id del evento: evita duplicados
  fuente text,                      -- 'cron' | 'webhook' | 'slack' | 'cola'
  tarea_id text,                    -- une con intentos_agente
  recibido_en timestamptz default now(),
  respondido_en timestamptz,
  estado text                       -- 'recibido' | 'resuelto' | 'escalado' | 'descartado'
);

-- el receptor intenta guardar el evento; si ya existe, no hace nada
insert into eventos (evento_id, fuente, tarea_id)
values ('evt_8841', 'slack', 'T-1042')
on conflict (evento_id) do nothing;
```

Con esa tabla, los indicadores principales salen de una consulta:

```
select e.fuente,
       count(*)                                                   as eventos,
       percentile_cont(0.5) within group
         (order by e.respondido_en - e.recibido_en)               as mediana_respuesta,
       avg((e.estado = 'resuelto')::int)                          as resuelto_sin_persona,
       count(*) filter (where e.estado = 'descartado')            as descartados
from eventos e
where e.recibido_en >= now() - interval '7 days'
group by e.fuente;
```

El costo por evento une con `intentos_agente` por `tarea_id` y suma `costo_usd`; las escaladas se cuentan aparte con su costo humano, como en la Parte VI.

### Cómo se conecta cada disparador (opciones)

Son opciones comunes, no una receta única. Elige según tu stack y revisa la documentación vigente de cada herramienta.

| Disparador | Opciones habituales | Qué cuidar |
|---|---|---|
| Reloj | Programador de la plataforma donde despliegas el agente (por ejemplo, ejecuciones programadas de LangGraph Platform), `pg_cron` en Supabase, GitHub Actions con `schedule` | Zona horaria (Medellín es UTC-5) y que una corrida no se solape con la anterior |
| Webhook | Una función servidor (por ejemplo, una Edge Function de Supabase) que valida la firma y encola el evento; webhooks de base de datos de Supabase | Verificar la firma, responder rápido y guardar el `evento_id` |
| Slack o GitHub | La API de eventos de Slack o un bot; webhooks de GitHub para issues y comentarios | Ignorar los mensajes del propio bot, y responder en el mismo hilo |
| Segundo plano o siempre activo | Un *worker* que consume una cola; ejecuciones asíncronas de la plataforma | Concurrencia máxima y tope de costo |

### Riesgos y frenos

| Riesgo | Qué pasa | Freno |
|---|---|---|
| Evento duplicado | Se cotiza o se responde dos veces | Idempotencia: `evento_id` como llave primaria |
| Bucle de eventos | El agente genera un evento que lo vuelve a disparar y no para | Ignorar eventos propios y límite de profundidad |
| Gasto sin tope | Un agente encendido gasta aunque nadie lo mire, o una avalancha de eventos dispara el costo | Tope de presupuesto diario, concurrencia máxima y alarma |
| Aviso falso | Alguien que conoce la URL dispara el agente | Verificar la firma del webhook y exigir un secreto |
| Resultado aplicado en el lugar equivocado | El agente actualiza el cliente o el ticket equivocado | Validar los ids antes de escribir, registrar cada acción y poder deshacerla |
| Permisos excesivos | Un agente automático con tools que escriben puede hacer daño solo | Permisos mínimos y aprobación humana para acciones irreversibles |

 **Qué mirar primero:** si empiezas con un Loop 3, mide tres cosas antes que nada: el tiempo del evento a la respuesta, el porcentaje resuelto sin persona y el costo por evento. Con eso sabes si automatizar vale la pena, y los frenos te cuidan mientras tanto.
Parte IV · Loop 4: la mejora automática

## 13El concepto: qué es el Loop 4

El loop que mejora a los otros tres usando lo que pasó de verdad en producción

**En una frase:** el Loop 4 **automatiza la mejora**. Lee las trazas de producción, detecta qué falla una y otra vez y propone cambios al *arnés* del agente (instrucciones, herramientas y revisor) para que cada loop interno funcione mejor.

### Ficha del Loop 4

| Pregunta | En palabras simples | Término técnico |
|---|---|---|
| **¿Cómo se llama?** | El loop de la mejora automática | **Hill climbing loop** (en la diapositiva: “Loop 4 — Hill climbing loop”). Nombre descriptivo que propongo: *trace-driven improvement loop* o *harness optimization loop* |
| **¿Cuál es su objetivo?** | Que el sistema mejore a partir de lo que pasa de verdad, sin depender de que alguien se acuerde de revisar | Automatizar la mejora: convertir *production traces* en cambios al *agent harness* |
| **¿Qué lo alimenta?** | Los cuadernos de todo lo que pasó, más una nota de si salió bien | Trazas de producción + señal de calidad (grader, feedback de usuarios, calificaciones humanas) |
| **¿Qué cambia?** | Lo que rodea al modelo: instrucciones, herramientas y revisor | Prompts, tools y graders (lo que dice la diapositiva). También modelo y ruteo, límites y contexto (mi lectura) |
| **¿Cuándo corre?** | Cada cierto tiempo, sobre muchos casos juntos | Por lotes (*batch*): diario o semanal, no por evento |
| **¿Cuándo se detiene?** | Cada vuelta termina cuando un cambio se aprueba o se descarta; el ciclo no tiene final | Ciclo continuo, acotado por pruebas de regresión, aprobación humana y *rollback* |
| **¿Qué pregunta responde?** | ¿Qué cambio concreto hace mejores a los otros loops? | ¿Qué patrón repetido en las trazas explica los fallos y qué ajuste al arnés lo corrige? |

### Hill climbing: escalar la colina con niebla

**En palabras simples:** Imagina que subes una colina con niebla y no ves la cima. Das un paso y miras si quedaste más alto. Si sí, te quedas ahí; si no, vuelves al punto anterior. Paso a paso, llegas arriba.

Término técnico*Hill climbing* es una técnica de optimización iterativa: aplicar un cambio pequeño, medir con una métrica, conservarlo solo si mejora y repetir. Es exactamente el “un cambio por versión” de esta guía.
 **Sus dos trampas:** (1) *óptimo local*: puedes llegar a la cima de una colina pequeña y creer que es la montaña, porque ningún paso pequeño sube más. (2) *optimizar la métrica equivocada*: si la métrica es el grader y el grader está mal, el sistema “sube” en la dirección incorrecta. Por eso hacen falta calificaciones humanas de vez en cuando.

### Lo que hiciste a mano en esta guía, y lo que automatiza el Loop 4

| A mano (Parte VI, costos) | Con el Loop 4 | Término técnico |
|---|---|---|
| Mirar el registro y armar el Pareto | El agente analista lee las trazas y agrupa los fallos | Trace analysis y clustering de fallos |
| Escoger el criterio que más falla | Identifica el problema recurrente | Recurring issue detection |
| Cambiar una sola pieza | Propone un ajuste al arnés | Harness improvement (prompt, tool o grader) |
| Probar con dataset y canary | Evalúa el cambio antes de activarlo | Regression evaluation y canary |
| Comparar antes y después | Conserva el cambio si mejora y lo descarta si no | Paso de hill climbing: aceptar o descartar |

### Qué es el “arnés” del agente

**En palabras simples:** Todo lo que rodea al modelo y lo hace útil: sus reglas, sus herramientas, su revisor y sus frenos. Término técnico*Agent harness*. El Loop 4 no reentrena el modelo: mejora lo que está a su alrededor.

| Pieza del arnés | En simple |
|---|---|
| Prompt | Las reglas del juego |
| Tools | Las manos del agente |
| Grader y rúbrica | El revisor |
| Modelo y ruteo | Quién hace el trabajo |
| Límites y contexto | Los frenos y la cantidad de datos |

#### El arnés puede tener piezas compartidas y piezas propias

**En palabras simples:** Si tienes varios agentes, no todas las piezas del arnés tienen que ser distintas. Algunas se comparten (una herramienta que usan varios, el revisor, la política de modelos) y otras son propias de cada agente (su prompt, sus límites). El Loop 4 mejora las dos, pero una mejora a una pieza compartida beneficia a todos los agentes que la usan.

**Término técnico:** Arnés compartido (*shared harness*): la configuración común que varios agentes heredan, más una capa de excepciones por agente. Se explica en la sección 19.

### Los cuatro puntos de la diapositiva

| Punto | En palabras simples | Término técnico |
|---|---|---|
| **[01]** Analizar trazas de producción | Leer los cuadernos de los casos reales | Analyze production traces |
| **[02]** Identificar problemas recurrentes | Encontrar lo que se repite, no el caso raro | Identify recurring issues |
| **[03]** Actualizar prompts, tools o graders | Corregir la pieza que causa el problema | Update prompts, tools, or graders |
| **[04]** Hacer más efectivo cada loop interno | Que el agente, el revisor y los disparadores rindan más | Make each inner loop more effective |

### Los cuatro loops, uno dentro del otro

▼ Entran eventos (Loop 3)

Loop 4 · Hill climbing loop lee las trazas y mejora el arnés de los loops internos

Loop 3 · Event-driven loop despierta al agente y aplica el resultado

Loop 2 · Verification loop un revisor califica y devuelve notas

Loop 1 · Agent loop modelo ⇄ tools hasta responder
▲ Trazas → agente analista (engine analysis) → mejoras al arnés (harness improvements) → vuelven a los loops internos

### Cómo se sincroniza con los otros loops

| Loop | Qué hace | Cada cuánto corre | Qué cambia | Qué le da al Loop 4 |
|---|---|---|---|---|
| **1** Agent loop | Trabaja | Por tarea (segundos) | La respuesta | Trazas de tools, tokens y costo |
| **2** Verification loop | Revisa | Por intento | Si se reintenta o se escala | La señal de calidad: qué pasó y qué falló |
| **3** Event-driven loop | Dispara y aplica | Por evento | El sistema real | Volumen, fuente y tiempo de cada evento |
| **4** Hill climbing loop | Mejora | Por lote (días o semanas) | El arnés de los otros tres | — |

La clave: los Loops 1, 2 y 3 *trabajan*; el Loop 4 *cambia la forma en que trabajan*. Uno opera; el otro rediseña.

### Qué pasaría si no existiera el Loop 4

| Sin Loop 4 | Lo que pasa en palabras simples | Término técnico |
|---|---|---|
| La mejora depende de alguien | Se corrige cuando una persona tiene tiempo de revisar, y casi nunca lo tiene | Mejora manual y esporádica (*ad hoc*) |
| Los mismos errores se repiten | El agente falla igual mes tras mes | Sin cierre del ciclo trazas → cambio |
| Las trazas se acumulan sin usar | Se paga por guardar datos que nadie lee | Observabilidad sin acción |
| El sistema envejece | Cambia el ERP, cambian los clientes y el agente no se adapta | Deriva (*drift*) sin corrección |
| El costo no baja solo | Nadie busca la siguiente palanca de ahorro | Sin optimización continua |

 **No es obligatorio:** todo lo que hace el Loop 4 se puede hacer a mano. Automatizarlo tiene sentido cuando el volumen hace imposible revisar a mano.

### Cuándo usarlo y cuándo no

| Úsalo cuando… | No hace falta (o espera) cuando… |
|---|---|
| Hay volumen: muchos casos con fallos parecidos | Hay poco volumen: puedes leer las trazas tú mismo |
| Ya tienes trazas guardadas y una señal de calidad (grader o calificaciones humanas) | No puedes medir calidad todavía: el Loop 4 no sabría qué es “mejor” |
| El negocio cambia seguido (precios, reglas, catálogo) | El sistema casi no falla o casi no cambia |
| Ya hiciste al menos un ciclo de mejora a mano y funcionó | Nunca has mejorado a mano: primero aprende el ciclo manualmente |
| Hay una persona que aprueba los cambios | Nadie revisaría los cambios antes de activarlos |

### ¿Hay que usar siempre los cuatro loops a la vez?

No. Se combinan según el problema, y se agregan en orden. Lo único que no conviene es saltarse las dependencias: el Loop 4 necesita trazas y una señal de calidad.

| Combinación | Cuándo tiene sentido | Riesgo |
|---|---|---|
| **Solo 1** | Prototipos, análisis puntuales, tareas de bajo riesgo | Nadie revisa lo que sale |
| **1 + 2** | La calidad importa y alguien abre el agente. Es la base de esta guía | Se mejora solo a mano |
| **1 + 3** (sin 2) | Automatizaciones de muy bajo riesgo | Errores automáticos a escala, sin revisión |
| **1 + 2 + 3** | Producción automática con control de calidad | Se mejora solo a mano |
| **1 + 2 + 4** (sin 3) | Agente que se abre a mano, pero con volumen suficiente para mejorar con trazas | Necesita trazas y calificaciones suficientes |
| **1 + 2 + 3 + 4** | Sistema maduro, alto volumen, negocio que cambia | Más piezas que mantener; exige aprobación humana |
| **4 sin 2** | Solo si hay calificaciones humanas que reemplacen al grader | Señal débil: puede mejorar en la dirección equivocada |

 **Orden recomendado de adopción:** Loop 1 → Loop 2 → guardar trazas y medir → Loop 3 → un ciclo de mejora a mano → Loop 4. Cada loop se agrega cuando el anterior funciona y aparece el problema que el siguiente resuelve.
 **Qué viene de la diapositiva y qué agrego yo:** la diapositiva muestra las trazas que bajan desde el system update, el “engine analysis” (un agente que lee las trazas) fuera de la caja de eventos, la flecha “harness improvements” de regreso y los cuatro puntos. La evaluación antes de activar, la aprobación humana, los frenos, la privacidad y las piezas del arnés más allá de prompts, tools y graders son mis agregados de ingeniería, y los marco así en la sección 14.

## 14Los componentes del Loop 4, uno por uno

Qué es, para qué sirve, qué pasaría sin él y qué información deja cada pieza

Son once piezas, con el mismo orden de siempre: palabras simples, término técnico, para qué sirve, qué pasaría si no estuviera, qué información nos da y un ejemplo. Toca un título para abrirla.

**1 · Trazas de producción (production traces) la materia prima · [01]**

**En palabras simples:** El cuaderno de cada caso real: qué llegó, qué pensó el agente, qué herramientas usó, qué dijo el revisor y cuánto costó.

**Término técnico:** Production traces: registro completo de cada ejecución (mensajes, *tool calls*, observaciones, tokens, costo, veredictos del grader y metadata como `evento_id` y `version_agente`), en LangSmith o en tu base. En el dibujo es la flecha “traces”.

**Para qué sirve:** Ser la señal de qué funciona, qué falla y qué debería cambiar, como dice la diapositiva.

**Qué pasaría si no estuviera:** Se mejoraría con anécdotas y no con datos: “un cliente se quejó” en vez de “el 60 % de las fallas es esta”.

**Qué información nos da:** Qué casos fallaron, en qué paso, con qué herramienta y a qué costo. También los que salieron bien, para saber qué no tocar.

**2 · Señal de calidad (quality signal) qué es bueno y qué es malo**

**En palabras simples:** La nota que dice si cada caso salió bien o mal. Sin nota, las trazas son un diario sin calificar.

**Término técnico:** Quality signal: veredictos del grader (*feedback scores*), reacciones de usuarios, escaladas a personas y calificaciones humanas. Mejor varias señales que una sola.

**Para qué sirve:** Distinguir éxitos de fallas y medir si un cambio mejoró.

**Qué pasaría si no estuviera:** El analista no sabría qué es “mejor” y podría mejorar en una dirección que el negocio no quiere.

**Qué información nos da:** Tasa de éxito por tipo de caso, por criterio y por fuente; y si el grader coincide con las personas.

**3 · Agente analista (engine analysis) “agent over traces”**

**En palabras simples:** Un agente que no atiende clientes: lee muchos cuadernos y te cuenta qué se repite.

**Término técnico:** Engine analysis: meta-agente que recibe trazas, las agrupa y resume, y produce hallazgos y cambios propuestos. Corre fuera del loop de eventos, por lotes. LangSmith puede ofrecer herramientas para analizar trazas en bloque; revisa qué incluye tu versión.

**Para qué sirve:** Hacer a escala lo que una persona haría leyendo trazas a mano.

**Qué pasaría si no estuviera:** Alguien tendría que leer cientos de trazas. Con volumen eso no se hace y los problemas quedan escondidos.

**Qué información nos da:** Un informe: patrones, frecuencia, un ejemplo de cada uno y una hipótesis de causa.

**4 · Problemas recurrentes (recurring issues) qué arreglar primero · [02]**

**En palabras simples:** Separar los accidentes de los patrones: un error aislado casi no importa; el que se repite, sí.

**Término técnico:** Recurring issue detection: agrupar fallos (*clustering*) por criterio, tool, tipo de tarea o fuente, y ordenarlos por frecuencia e impacto en costo (un Pareto).

**Para qué sirve:** Elegir el arreglo de mayor impacto: lo que más se repite y más cuesta.

**Qué pasaría si no estuviera:** Se arreglaría lo más llamativo y no lo más frecuente.

**Qué información nos da:** Cuántas fallas explica cada patrón y cuánto dinero o calidad se pierde por él.

**5 · Cambios al prompt (update prompts) mejora al arnés · [03]**

**En palabras simples:** Agregar, quitar o aclarar una regla en las instrucciones del agente.

**Término técnico:** Prompt update: reglas de negocio, formato de salida y ejemplos (*few-shot*) en el system prompt. Cada cambio lleva una nueva `version_agente`.

**Para qué sirve:** Corregir lo que el agente hace mal porque no conocía una regla.

**Qué pasaría si no estuviera:** El agente seguiría ignorando reglas que el negocio da por obvias.

**Qué información nos da:** Si baja la falla del criterio relacionado, y si sube algún otro.

**6 · Cambios a las tools (update tools) mejora al arnés · [03]**

**En palabras simples:** Aclarar qué hace cada herramienta y qué trae, o recortar lo que devuelve.

**Término técnico:** Tool update: reescribir la descripción (*docstring*), ajustar argumentos o recortar la salida (campos, paginación). El modelo conoce una tool solo por su descripción.

**Para qué sirve:** Que el agente use bien sus herramientas y reciba solo lo necesario.

**Qué pasaría si no estuviera:** Descripciones vagas llevan a tools mal usadas; salidas gigantes cuestan tokens por nada.

**Qué información nos da:** Qué tools fallan más, con qué argumentos y cuántos tokens consume cada una.

**7 · Cambios al grader (update graders) mejora al arnés · [03]**

**En palabras simples:** Mejorar al revisor: criterios más claros, comprobaciones exactas, notas más útiles.

**Término técnico:** Grader update: reescribir la rúbrica, pasar un criterio de LLM-as-judge a código determinista, mejorar el feedback y recalibrar contra calificaciones humanas.

**Para qué sirve:** Que el revisor deje de aprobar lo malo o rechazar lo bueno, y que sus notas sirvan para reintentar.

**Qué pasaría si no estuviera:** Si el revisor se equivoca, todos los números mienten, incluida la señal que usa el propio Loop 4.

**Qué información nos da:** Acuerdo grader–humano, falsos aprobados y falsos rechazados, antes y después.

**8 · Evaluación antes de activar (regression evaluation) pieza de ingeniería · no está en la diapositiva**

**En palabras simples:** El examen del cambio: se prueba con casos ya calificados antes de ponerlo en producción.

**Término técnico:** Dataset de regresión + *experiment*: se corre la versión nueva y la anterior sobre los mismos casos. Regla de aceptación: conservar solo si mejora la métrica objetivo sin bajar las demás más allá de una tolerancia.

**Para qué sirve:** Evitar que un arreglo rompa otra cosa. Es lo que hace seguro el hill climbing.

**Qué pasaría si no estuviera:** Cada cambio sería una apuesta: un arreglo puede empeorar otro criterio sin que nadie lo note.

**Qué información nos da:** Para cada variante, qué métrica mejora o empeora, y la decisión de aceptar o descartar.

**9 · Aprobación y despliegue gradual pieza de ingeniería**

**En palabras simples:** Antes de cambiar el sistema real, una persona revisa el cambio y se activa poco a poco.

**Término técnico:** Aprobación humana (*human approval*) + versionado (`version_agente`) + *canary* (un porcentaje del tráfico) + *rollback* (volver atrás sin redesplegar).

**Para qué sirve:** Mantener el control: la mejora automática propone y una persona decide.

**Qué pasaría si no estuviera:** Un cambio automático equivocado llegaría a todos los clientes a la vez.

**Qué información nos da:** Cuántos cambios se aprueban o rechazan, cuánto tardan y si algún canary se revirtió.

**Ejemplo:** El cambio se activa para el 10 % de los eventos durante una semana, con alarma si el first-pass cae.

**10 · El regreso a los loops internos (harness improvements) más efectividad · [04]**

**En palabras simples:** Las mejoras aprobadas vuelven a los loops que trabajan y los dejan más efectivos.

**Término técnico:** La flecha “harness improvements” del dibujo: el Loop 1 usa mejores tools y prompt; el Loop 2, un grader más preciso; el Loop 3, mejores disparadores o frenos (esto último es mi lectura). El modelo no cambia: cambia su arnés.

**Para qué sirve:** Cerrar el círculo: sin este regreso, el análisis sería un informe que nadie aplica.

**Qué pasaría si no estuviera:** Habría hallazgos sin acción: el análisis se archiva y el sistema sigue igual.

**Qué información nos da:** El *lift* entre versiones: cambio en first-pass, intentos, escalación y costo por evento.

**11 · Frenos y privacidad del Loop 4 pieza de ingeniería**

**En palabras simples:** Reglas para que la mejora automática no se descontrole ni exponga datos de clientes.

**Término técnico:** Guardrails: un cambio por versión, tope de cambios por ciclo, mínimo de casos antes de actuar sobre un patrón, protección contra optimizar solo la métrica (*reward hacking*), anonimización de datos personales (*PII redaction*), acceso de solo lectura para el analista y registro de cada decisión.

**Para qué sirve:** Proteger la calidad, el presupuesto y la información de tus clientes.

**Qué pasaría si no estuviera:** El analista podría aprender a complacer al grader sin servir al cliente, actuar sobre un patrón de tres casos o ver datos personales que no debería.

**Qué información nos da:** Cambios frenados por las pruebas, trazas anonimizadas y costo del propio análisis.

**Ejemplo:** El analista recibe las trazas con nombres, teléfonos y correos reemplazados por marcas.

## 15Paso a paso: cómo viaja una mejora por los cuatro loops

De la traza de un caso real al arnés mejorado que atiende el siguiente evento

| # | Qué pasa (palabras simples) | Término técnico | Loop | Información que queda |
|---|---|---|---|---|
| 1 | Llega un evento; el agente trabaja y el revisor lo califica | Event trigger → agent loop → grader | 1 a 3 | La traza de la ejecución |
| 2 | El resultado se aplica en el sistema real | *System update* | 3 | Acción ejecutada |
| 3 | La traza se guarda con su nota | Production trace + feedback scores | 3 | `evento_id`, `version_agente`, puntajes |
| 4 | Pasa una semana y se juntan miles de trazas | Acumulación por lote (*batch*) | 4 | Trazas del periodo |
| 5 | El agente analista las lee | Engine analysis (*agent over traces*) | 4 | Resumen por caso |
| 6 | Agrupa las fallas por causa | Clustering de fallos y Pareto | 4 | Patrones con su frecuencia |
| 7 | Elige el problema que más se repite y más cuesta | Recurring issue detection | 4 | Problema priorizado |
| 8 | Propone un cambio a una sola pieza | Harness improvement: prompt, tool o grader | 4 | Cambio propuesto y su hipótesis |
| 9 | Lo prueba con casos ya calificados | Regression evaluation (dataset + experiment) | 4 | Métricas antes y después |
| 10 | Si mejora lo conserva; si empeora lo descarta | Paso de hill climbing: aceptar o descartar | 4 | Decisión |
| 11 | Una persona lo aprueba y se activa poco a poco | Aprobación humana + canary + nueva versión | 4 | Nueva `version_agente` |
| 12 | Los loops internos atienden los eventos nuevos con el arnés mejorado, y el ciclo se repite | Harness improvements → loops internos | 1 a 4 | Lift entre versiones |

### Una vuelta del ciclo, en cuatro verbos

**Medir** (trazas y señal) → **Proponer** (un cambio) → **Probar** (dataset) → **Decidir** (conservar o descartar) → otra vez medir
 **Cómo leerlo:** los pasos 1 a 3 son los loops que ya conoces trabajando. Del 4 al 11 corre el Loop 4, por lotes y sin tocar a los clientes. En el paso 12 el Loop 4 devuelve su resultado a los demás: ese regreso es lo que la diapositiva llama “make each inner loop more effective”. Qué hace arrancar el paso 4 se explica en la sección 16.

## 16Qué dispara el Loop 4: cuándo corre, aclaraciones y ajustes

El Loop 4 no corre en cada evento: corre por lotes, con un disparador propio y una muestra suficiente
 **Qué viene de las diapositivas y qué agrego yo:** la diapositiva del Loop 4 muestra las trazas, el análisis y las mejoras al arnés, pero no dice cuándo arranca el análisis. Los tres disparadores de esta sección, el mínimo de trazas y la regla de aceptación son criterios de ingeniería que agrego yo. Las cifras son hipotéticas y sirven para entender la lógica; tú defines las tuyas con tu volumen real.

### La idea central

**En palabras simples:** El Loop 3 es la máquina que produce el historial: cada evento deja una traza. El Loop 4 es la persona que, de vez en cuando, se sienta a revisar ese historial para encontrar qué arreglar. No revisa caso por caso mientras ocurren: espera a tener suficiente historial para ver patrones y no casos sueltos.

**Término técnico:** El Loop 3 alimenta al Loop 4 con trazas de producción (*production traces*), pero el Loop 4 se activa por un disparador propio (*trigger*) que corre por lotes (*batch*). Con pocas trazas el analista solo ve casos aislados y “mejora” por ruido; con un historial suficiente ve causas que se repiten.

### Los tres disparadores

| Disparador | En palabras simples | Término técnico | Cuándo conviene |
|---|---|---|---|
| Por tiempo | “Todos los lunes reviso la semana” | Disparador programado (*scheduled trigger*, *cron*) | Punto de partida casi siempre: es simple, predecible y fácil de presupuestar |
| Por volumen | “Reviso cuando tenga 500 casos nuevos” | Umbral de volumen (*volume threshold*) sobre trazas nuevas | Cuando el tráfico varía mucho: la semana floja no gasta análisis y la semana intensa se revisa antes |
| Por alerta | “Si algo se rompe, reviso ya, sin esperar al lunes” | Alerta sobre una métrica (*metric alert*, detección de anomalías) | Para detectar degradaciones: un cambio en el ERP, un nuevo tipo de mensaje, una versión mala |

### Cada disparador, en detalle

**17.1 · Disparador por tiempo Base**

**En palabras simples:** Un reloj marca el día y la hora, y ese día el analista revisa las trazas acumuladas desde la última vez.

**Término técnico:** Disparador programado (*scheduled trigger*, *cron*) que procesa un lote (*batch*) con una ventana de tiempo, por ejemplo los últimos 7 días.

**Para qué sirve:** Dar un ritmo constante de mejora sin que nadie tenga que acordarse, y hacer comparables las semanas entre sí.

**Qué pasaría si no estuviera:** El Loop 4 depende de la memoria de alguien: se revisa cuando hay tiempo, o nunca.

**Qué información nos da:** Fecha del último ciclo, trazas revisadas en la ventana y tiempo entre ciclos.

**Ejemplo:** Cada lunes a las 6:00 se toman las trazas de los 7 días anteriores (por ejemplo, 2.000 eventos) y se genera el informe de problemas recurrentes.

**17.2 · Disparador por volumen Muestra**

**En palabras simples:** Se cuentan los casos nuevos desde la última revisión; cuando se llega a la cifra acordada, se revisa.

**Término técnico:** Umbral de volumen (*volume threshold*): el análisis arranca al acumular N trazas nuevas, con N definido por ti (por ejemplo 500).

**Para qué sirve:** Asegurar que el análisis siempre tenga suficiente material para ver patrones, y no gastar análisis en periodos casi vacíos.

**Qué pasaría si no estuviera:** En una semana de poco tráfico se analizan 30 casos y se “arregla” algo por azar; en una semana muy intensa se espera de más.

**Qué información nos da:** Trazas nuevas acumuladas desde el último ciclo y tiempo que tardó en llegar al umbral.

**Ejemplo:** Mientras no haya 500 trazas nuevas no se analiza; al llegar a 500 el lote se cierra y arranca el análisis, aunque sea miércoles.

**17.3 · Disparador por alerta Urgencia**

**En palabras simples:** Una luz de alarma: si un indicador cae de golpe, no se espera al lunes; se revisa en seguida.

**Término técnico:** Alerta sobre una métrica (*metric alert*) con un umbral, por ejemplo cuando el porcentaje de aprobación al primer intento (*first-pass rate*) baja de un valor durante varios días seguidos, o suben las escalaciones o el costo por tarea.

**Para qué sirve:** Detectar rápido las degradaciones y dar prioridad al análisis de esos casos, que suelen tener una causa nueva y concreta.

**Qué pasaría si no estuviera:** Una degradación puede pasar una semana entera dañando casos antes de que llegue el siguiente lunes.

**Qué información nos da:** La métrica que se movió, desde cuándo y qué trazas cayeron en ese periodo.

**Ejemplo:** Si el porcentaje de aprobación al primer intento baja de 80 % dos días seguidos (cuando lo normal es 85 %), se lanza un análisis solo de esos días.
 **Un disparador no despliega nada:** solo despierta al analista. Lo que viene después (proponer, probar contra el dataset de regresión, decidir, aprobar una persona, *canary*) es igual en los tres casos, también cuando el disparo fue una alerta urgente.

### Cómo combinarlos

- **Empieza con el de tiempo.** Una revisión semanal ya es mucho más que no revisar.
- **Agrégale un mínimo de volumen:** si en la ventana hay menos de N trazas (por ejemplo 100), se pospone el análisis y se espera otra semana.
- **Agrega la alerta al final,** cuando ya conozcas tus números normales y sepas dónde poner el umbral. Una alerta con umbral inventado dispara falsas alarmas.

### Dos aclaraciones

**1. El Loop 4 no necesita el Loop 3 para existir.** En palabras simplesSi tu agente trabaja cuando alguien lo llama (Loops 1 y 2), también deja trazas y también se puede mejorar. Término técnicoLa fuente del Loop 4 son las trazas de producción, vengan de donde vengan; el Loop 3 solo las produce más rápido y en mayor volumen, así que el historial se acumula antes.

**2. Loop 4 sobre un Loop 3 sin Loop 2 es una combinación débil.** En palabras simplesTendrías muchísimas trazas, pero ninguna nota que diga cuáles salieron bien: no hay qué optimizar. Término técnicoSin grader ni verificaciones no hay señal de calidad (*quality signal*); el Loop 4 quedaría sin función objetivo o dependería solo de feedback de usuarios, que llega tarde y es escaso. Por eso el orden recomendado es 1, luego 2, luego medir trazas, luego 3 y, al final, 4.

### Ajustes para que el Loop 4 funcione bien

Una estrategia razonable es tomar un lote de unas 100 trazas, buscar qué patrón se repite, decidir qué cambiar y así optimizar el proceso y reducir costos. Funciona con tres ajustes.

#### Ajuste 1 · Cuántas trazas necesitas depende de lo que quieras decidir

| Para qué | Alcanzan 100 trazas? | Por qué |
|---|---|---|
| Encontrar un error muy repetido (un campo que siempre falla, una tool mal descrita) | Sí, normalmente | Si pasa en 1 de cada 5 casos, verás unos 20 ejemplos |
| Confirmar que un cambio mejoró de verdad | Pocas veces | Una mejora de 2 puntos puede ser ruido (*varianza*); usa más casos o repite la prueba |
| Estudiar un error raro (1 de cada 50) | No | Verías unos 2 ejemplos: no es todavía un patrón, solo una anécdota |

#### Ajuste 2 · Mira calidad y costo, no solo errores

- **Calidad:** agrupa los fallos por causa (*clustering*), por ejemplo “campo requerido vacío” o “la tool devuelve un texto larguísimo”, y ordénalos por impacto (*Pareto*).
- **Costo:** revisa cuántos reintentos hay por tipo de caso, qué tareas simples usan el modelo potente (*routing*), qué tools devuelven texto enorme que infla los tokens y qué casos terminan en escalación humana.

#### Ajuste 3 · El ciclo se repite y se cambia una cosa a la vez

**Lote** (últimas trazas) → **Agrupar** (por causa e impacto) → **Cambiar una sola pieza** → **Probar** (dataset de regresión) → **Decidir** (conservar o descartar) → siguiente lote

**En palabras simples:** Si cambias cinco cosas a la vez y mejora, no sabes cuál ayudó. Una por una te dice qué funcionó.

**Término técnico:** Es el paso del hill climbing: una modificación por iteración, medida contra una línea base (*baseline*).
 **Cuidado al optimizar costo contra calidad:** si solo buscas bajar el costo, puedes reducir el modelo o los reintentos y perder calidad sin notarlo. La regla de aceptación debe tener las dos condiciones a la vez: “el costo baja *y* la calidad no cae más de 1 punto”. Ese 1 punto es un ejemplo: defínelo tú.

## 17Quién es quién: el agente (o rol) de cada loop, su tarea y su objetivo

Cuatro loops no son cuatro agentes: son tres roles con agente, algo de código y una persona
 **Qué viene de las diapositivas y qué agrego yo:** las diapositivas muestran las cajas de cada loop (agente, revisor, análisis), pero no dicen cuántos agentes distintos hay ni cómo separarlos. La asignación de roles y las cuatro separaciones del analista son recomendaciones de ingeniería que agrego yo.

### La regla

**En palabras simples:** Cada loop tiene un trabajo, pero no hace falta un agente nuevo por cada loop. Lo que sí conviene es que **quien hace, quien califica y quien analiza sean tres roles separados**. El Loop 1 y el Loop 3 comparten al mismo trabajador.

**Término técnico:** Separación de roles (*separation of concerns*): agente ejecutor (*worker*), revisor (*grader* o *evaluator*) y agente analista (*analysis agent* o *agent over traces*). Los tres con prompt, contexto y, si es posible, modelo distintos.

### Tabla: qué agente le corresponde a cada loop

| Loop | Rol y agente | Tarea | Objetivo | ¿Agente propio? |
|---|---|---|---|---|
| **1 · Agent loop** | Agente ejecutor (*worker*): modelo + prompt + herramientas | Resolver el caso: pensar, usar herramientas y producir el resultado | Completar la tarea con el menor número de pasos y costo | Sí: es el agente base. Los demás loops lo reutilizan |
| **2 · Verification loop** | Revisor (*grader*): otro modelo con una rúbrica, o verificaciones en código | Calificar cada resultado, devolver el motivo y decidir si se acepta, se reintenta o se escala | Que lo que sale sea correcto y que lo malo no llegue al cliente | Sí: un revisor aparte. No debe ser el mismo agente calificándose a sí mismo |
| **3 · Event-driven loop** | Sin agente nuevo: reutiliza al ejecutor y al revisor, con un receptor de eventos hecho en código | Escuchar el disparador, validar el evento, lanzar la tarea y aplicar el resultado en el sistema real | Que el trabajo ocurra solo, sin que nadie escriba el mensaje | No. El receptor es código (opcionalmente, un agente clasificador de eventos) |
| **4 · Hill climbing loop** | Agente analista (*analysis agent*, “agent over traces”) | Leer las trazas por lote, agrupar fallos por causa y costo, y proponer un cambio a una sola pieza del arnés | Encontrar los problemas que se repiten y mejorar el sistema, sin sesgo | Sí, y debe ser independiente del ejecutor y del revisor |

### Los otros roles que rodean al analista

- **Evaluación de regresión:** es un dataset con casos ya calificados y un experimento que corre en código. No es un agente: es la prueba que decide si el cambio propuesto mejora o empeora.
- **Persona aprobadora:** revisa lo que el analista propone antes de activarlo (*human-in-the-loop*). Puede ser el dueño del proyecto u otra persona designada.

### Por qué el analista debe ser independiente

**En palabras simples:** Si el mismo agente que trabajó revisa su propio trabajo, tiende a justificarse y comparte sus mismos puntos ciegos. Para que vea algo diferente a lo que ya se ve dentro del proceso, debe mirar desde afuera.

**Término técnico:** Sesgo de autopreferencia (*self-preference bias*): los modelos tienden a calificar mejor las salidas que se parecen a las suyas. La defensa es la independencia entre ejecutor, revisor y analista.

#### Cuatro separaciones (más una condición)

| Separación | En palabras simples | Término técnico |
|---|---|---|
| Contexto distinto | Lee las trazas como evidencia, no como verdad | No hereda el razonamiento interno del ejecutor como dato confiable |
| Prompt y objetivo distintos | Su tarea no es resolver el caso, es encontrar qué falla y se repite | Prompt propio orientado a detección de patrones (*trace analysis*) |
| Modelo distinto, si se puede | Otro “cerebro” ve cosas que el primero no ve | Otro modelo o proveedor reduce los puntos ciegos compartidos |
| Datos externos a la corrida | No se queda con lo que dijo el agente: mira lo que quedó en el sistema real | Resultado real en el ERP o CRM, feedback de usuarios, escalaciones y revisiones humanas |
| *Condición:* solo lectura | Puede mirar y proponer, pero no tocar producción | Permisos de solo lectura; los cambios pasan por regresión, aprobación y canary |

 **Independiente no significa infalible.** “Externo” aquí quiere decir independiente del ejecutor y del revisor, no ajeno a tu empresa. El analista sigue necesitando una señal de calidad real (verificaciones en código y muestras revisadas por personas) y la prueba de regresión antes de aceptar cualquier cambio.

### ¿Cada agente interno necesita sus propios cuatro loops? Vigilancia mínima

**En palabras simples:** No hace falta darle los cuatro loops al revisor y al analista: sería demasiado y redundante. Tampoco conviene confiar en ellos al 100 %. El punto medio es **vigilarlos con poco**: una muestra revisada por personas y una prueba con datos.

**Término técnico:** Los agentes internos (*grader* y *analysis agent*) también son componentes que pueden fallar. Se los monitorea con una muestra calificada por humanos (*human-labeled sample*), con la evaluación de regresión (*regression eval*) y con aprobación humana (*human-in-the-loop*), sin construirles un verification loop, un event-driven loop y un hill climbing loop completos.

#### Qué loops tiene cada agente interno

| Agente interno | ¿Tiene Loop 1? | ¿Y los demás? |
|---|---|---|
| Analista del Loop 4 | Sí: lee trazas con herramientas, agrupa y vuelve a buscar | Ya tiene una verificación parcial (la prueba de regresión y la persona que aprueba) y su disparador (sección 16). No necesita más al inicio |
| Revisor del Loop 2 | Depende: muchas veces es una sola llamada al modelo o código; si tiene herramientas (por ejemplo, consultar el ERP), sí | El Loop 4 lo mejora con las trazas y la revisión humana. No necesita más al inicio |

#### Por qué confiar al 100 % tampoco sirve

Un revisor o un analista pueden fallar sin que nadie lo note: el revisor aprueba errores, o el analista propone cambios que empeoran. Y como los demás loops dependen de ellos, un fallo se contagia.

#### Lo que sí conviene: vigilancia mínima

| Agente | Qué vigilar | Con qué |
|---|---|---|
| Revisor (Loop 2) | Falsos aprobados y rechazados, y acuerdo con personas | Una muestra de casos revisada por una persona cada cierto tiempo |
| Analista (Loop 4) | Cuántas de sus propuestas pasan la prueba y mejoran de verdad | La prueba de regresión y la aprobación humana |

Es vigilancia con datos y personas, no otro agente: es barata y cubre el riesgo principal.

#### Cuándo sí agregar más capas

- **Al revisor:** si los falsos aprobados son altos o los errores cuestan mucho (dinero, clientes). Puedes darle verificaciones en código o una segunda opinión de otro modelo.
- **Al analista:** si sus propuestas casi nunca pasan la prueba, o si el volumen de trazas ya es demasiado grande para revisarlo a mano.

 **Regla práctica:** el ancla siempre son las verificaciones en código y las personas calificando una muestra. Mientras esas dos existan, no necesitas loops completos en cada agente interno. Sin ancla, un agente evalúa a otro y todos terminan confirmándose entre sí. Cada capa extra cuesta y agrega complejidad: agrégala solo cuando los indicadores del revisor o del analista lo pidan.

### Cómo empezar sin complicarte

1. **Al inicio, una persona hace de analista:** lee las trazas a mano, agrupa los fallos y propone un cambio. Eso ya es el Loop 4.
2. **Cuando ese ciclo manual funcione,** automatizas la lectura con un agente analista aparte, con su propio prompt, en solo lectura y por lotes.
3. **Después,** si puedes, le pones otro modelo distinto al del ejecutor y calibras con una muestra humana.

## 18Qué debe mirar el agente analista: 28 parámetros y patrones que llevan a decisiones

Qué significa cada resultado, para qué se usa, qué hacer con él y cómo mejorarlo
 **Cómo leer esta sección:** los 28 parámetros son una lista de trabajo que armo yo con criterio de ingeniería, no una lista de las diapositivas. Los ejemplos y las cifras son hipotéticos y sirven para entender la lógica; los umbrales los defines tú con tus datos reales. Cada parámetro tiene el mismo orden: palabras simples, término técnico, qué significa el resultado, para qué se usa, qué hacer, un ejemplo y cómo mejorarlo.

### Los seis grupos

| Grupo | Pregunta que responde | Parámetros |
|---|---|---|
| A · Calidad | ¿El agente acierta? | 1 a 8 |
| B · Costo | ¿Estamos gastando de más? | 9 a 13 |
| C · Proceso | ¿Cómo trabaja el agente por dentro? | 14 a 18 |
| D · Patrones en los datos | ¿Qué tienen en común los casos que fallan? | 19 a 22 |
| E · Señales de usuarios | ¿Qué vio la gente que el revisor no vio? | 23 y 24 |
| F · Salud del ciclo | ¿El propio Loop 4 funciona y es confiable? | 25 a 28 |

### A · Calidad: ¿el agente acierta?

**1 · Tasa de aprobación al primer intento first-pass rate**

**En palabras simples:** De cada 100 casos, cuántos salen bien a la primera, sin que el revisor tenga que mandarlos a rehacer.

Término técnico*First-pass rate*: casos aprobados por el grader en el primer intento / casos totales.

**Qué significa el resultado:** Alta: el prompt, las herramientas y la rúbrica funcionan. Baja: el agente se equivoca seguido y el sistema se salva con reintentos. Si baja de golpe, apareció algo nuevo (un tipo de mensaje, un cambio en un sistema, una versión mala).

**Para qué se usa:** Es el termómetro principal de calidad y de ahorro: cada primer intento fallido cuesta otro intento completo.

**Qué podemos hacer con él:** Compárala con las semanas anteriores. Si cayó, revisa qué cambió. Si siempre fue baja, agrupa las causas de fallo (parámetro 4).

Ejemplo68 de cada 100 salen bien a la primera; los otros 32 pasan por un reintento y cuestan más.

**Cómo mejorar el resultado:** Aclarar el prompt, mejorar la descripción y la salida de las herramientas, agregar ejemplos de casos bien resueltos (*few-shot*) y darle al agente el dato que le falta. Mide de nuevo después de cada cambio.

**2 · Tasa final de aprobación final pass rate**

**En palabras simples:** Después de todos los reintentos, cuántos casos terminan bien.

Término técnico*Final pass rate*: casos aprobados al final del verification loop / casos totales.

**Qué significa el resultado:** Alta con primer intento bajo: hay un defecto que se está tapando con reintentos, y eso es caro. Baja: ni con reintentos se resuelve; hay que escalar o rediseñar.

**Para qué se usa:** Mide la calidad que realmente ve el cliente.

**Qué podemos hacer con él:** Mírala junto al parámetro 1. Una brecha grande entre las dos es una oportunidad de ahorro.

**Cómo mejorar el resultado:** Arreglar la causa del primer intento. Subir el tope de reintentos solo si los datos muestran que el tercer intento sí ayuda, y mejorar el motivo que el grader le devuelve al agente.

**3 · Tasa de escalación escalation rate**

**En palabras simples:** Cuántos casos terminan en manos de una persona porque el agente no pudo.

Término técnico*Escalation rate*: casos enviados a revisión humana (*human-in-the-loop*) / casos totales.

**Qué significa el resultado:** Sube: el agente perdió capacidad o están llegando más casos raros. Baja demasiado: cuidado, puede que el revisor esté dejando pasar errores.

**Para qué se usa:** Mide el costo humano y la calidad al mismo tiempo.

**Qué podemos hacer con él:** Mira qué tipos de caso escalan. Si son siempre los mismos, ataca ese tipo.

**Ejemplo:** Escalan 30 de 2.000 casos (1,5 %); 20 de ellos son contratos con anexos.

**Cómo mejorar el resultado:** Darle al agente la herramienta o el dato que falta para ese tipo de caso, escribir instrucciones específicas y definir reglas claras de cuándo escalar.

**4 · Causa de fallo agrupada failure clustering y Pareto**

**En palabras simples:** Juntar los fallos por motivo y ordenarlos del que más se repite al que menos.

Término técnico*Failure clustering* + análisis de Pareto: agrupar fallos por causa raíz y ordenar por frecuencia e impacto.

**Qué significa el resultado:** Casi siempre 2 o 3 causas explican la mayoría de los fallos. Esas son tus primeras palancas.

**Para qué se usa:** Decidir qué arreglar primero, en lugar de arreglar lo que parezca más llamativo.

**Qué podemos hacer con él:** Ataca la causa de mayor impacto, una sola pieza a la vez (prompt, herramienta o rúbrica).

**Cómo mejorar el resultado:** Que el grader devuelva el motivo del fallo con etiquetas claras, que el analista agrupe y que una persona revise una muestra de los grupos para confirmar que están bien formados.

**5 · Fallos por tipo de caso segmentación**

**En palabras simples:** Separar los resultados por tipo de caso, porque el promedio puede esconder que un solo tipo falla casi siempre.

Término técnico*Segmentación*: calcular las métricas por cliente, canal, tipo de documento o tamaño de caso.

**Qué significa el resultado:** Un 85 % general puede esconder un segmento con 50 %. El promedio engaña.

**Para qué se usa:** Encontrar el rincón donde el agente realmente tiene problemas.

**Qué podemos hacer con él:** Corrige ese segmento sin tocar lo que ya funciona.

**Cómo mejorar el resultado:** Instrucciones y ejemplos propios para ese segmento, una herramienta específica, mandarlo a un modelo más potente o dirigirlo a una persona.

**6 · Falsos aprobados y falsos rechazados del grader false approved / false rejected**

**En palabras simples:** Falso aprobado: el revisor dijo “está bien” y estaba mal. Falso rechazado: dijo “está mal” y estaba bien.

Término técnico*False approved* y *false rejected*: errores del grader contra una muestra calificada por personas.

**Qué significa el resultado:** Los falsos aprobados son errores que llegan al cliente. Los falsos rechazados son reintentos y costo que no hacían falta.

**Para qué se usa:** Medir si el revisor es confiable.

**Qué podemos hacer con él:** Si son altos, repara el grader antes que el agente: sin un buen revisor, todas las demás métricas mienten.

**Ejemplo:** En 120 casos revisados por personas: 10 falsos aprobados y 5 falsos rechazados.

**Cómo mejorar el resultado:** Cambiar juicios vagos por comparaciones exactas (por ejemplo, contra el ERP), escribir una rúbrica con criterios concretos y ejemplos, usar un modelo revisor más fuerte y recalibrar con casos etiquetados.

**7 · Acuerdo grader–humano grader–human agreement**

**En palabras simples:** Qué tan seguido el revisor automático opina lo mismo que una persona.

Término técnico*Agreement rate*: casos en que grader y humano coinciden / casos revisados por ambos.

**Qué significa el resultado:** Si baja, no puedes confiar en las demás métricas ni en las decisiones que se tomen con ellas.

**Para qué se usa:** Calibrar la señal de calidad que usa todo el Loop 4.

**Qué podemos hacer con él:** Revisa una muestra cada cierto tiempo y mira los casos donde discrepan: ahí está lo que el revisor no entiende.

Ejemplo105 de 120 casos coinciden: 87,5 %.

**Cómo mejorar el resultado:** Ampliar el número de casos etiquetados por personas, estudiar los desacuerdos, ajustar la rúbrica y agregar los casos difíciles como ejemplos.

**8 · Resultado real vs. lo que dijo el agente ground truth check**

**En palabras simples:** Comparar lo que el agente dijo que hizo con lo que realmente quedó escrito en el sistema.

Término técnico*Ground truth check*: verificación determinista contra el sistema de registro (ERP, CRM).

**Qué significa el resultado:** Si no coinciden, el agente afirmó algo falso o ejecutó mal una acción.

**Para qué se usa:** Es la señal de calidad más confiable, porque no depende de opiniones.

**Qué podemos hacer con él:** Automatiza la comparación para cada caso y manda los desacuerdos a una cola de revisión.

**Cómo mejorar el resultado:** Que una herramienta lea el dato del ERP en vez de inferirlo, verificar en código y no permitir que el agente “recuerde” valores por su cuenta.

### B · Costo: ¿estamos gastando de más?

**9 · Intentos por caso retries per task**

**En palabras simples:** Cuántas vueltas da, en promedio, cada tipo de caso hasta quedar bien.

Término técnico*Retries per task* (promedio de intentos por tarea, por tipo de caso).

**Qué significa el resultado:** Más intentos significa más retrabajo y más costo; un tipo de caso con muchos reintentos suele tener una instrucción ambigua.

**Para qué se usa:** Ver dónde se está pagando por repetir trabajo.

**Qué podemos hacer con él:** Mide por tipo de caso y revisa los que más reintentan.

**Cómo mejorar el resultado:** Que el feedback del grader sea específico (“falta el campo X”), arreglar la causa raíz del fallo y bajar el tope de reintentos cuando el tercer intento casi nunca ayuda (con datos).

**10 · Tokens y costo por tarea cost per task**

**En palabras simples:** Cuánto cuesta resolver un caso, sumando todo: agente, revisor, herramientas y reintentos.

Término técnico*Cost per task*: tokens de entrada y salida por modelo × precio, más herramientas y revisión humana.

**Qué significa el resultado:** Muestra dónde se va el dinero y qué tipo de caso es el más caro.

**Para qué se usa:** Decidir qué optimizar y comprobar que un cambio realmente ahorró.

**Qué podemos hacer con él:** Ordena por tipo de caso y compara antes y después de cada cambio.

**Ejemplo:** Unos $0,07 por caso: $140 por 2.000 eventos a la semana (cifras hipotéticas).

**Cómo mejorar el resultado:** Usar un modelo pequeño para casos simples, recortar el contexto que se envía, usar caché y reducir reintentos.

**11 · Modelo usado según la dificultad routing**

**En palabras simples:** Si las tareas fáciles las está haciendo el modelo caro, estás pagando de más; si las difíciles las hace el barato, vas a tener fallos.

Término técnico*Routing* o enrutamiento entre modelos según la complejidad del caso.

**Qué significa el resultado:** Tareas simples con modelo potente: desperdicio. Tareas complejas con modelo débil: calidad baja.

**Para qué se usa:** Decidir qué modelo le toca a cada tipo de caso.

**Qué podemos hacer con él:** Prueba el modelo barato en los casos simples con el dataset de regresión y cámbialo si la calidad no cae más de lo que aceptaste (por ejemplo, 1 punto).

**Ejemplo:** Un intento cuesta $0,065 con el modelo potente y $0,011 con el pequeño (cifras hipotéticas): en tareas simples, la diferencia se multiplica por miles de casos.

**Cómo mejorar el resultado:** Crear un clasificador de dificultad (reglas simples o un modelo pequeño) y definir cuándo se sube al modelo potente.

**12 · Tamaño de las salidas de las herramientas tool output size**

**En palabras simples:** Algunas herramientas devuelven textos larguísimos que el modelo tiene que leer completos, y cada palabra se cobra.

Término técnico*Tool output size*: tokens que devuelve cada herramienta y que entran al contexto.

**Qué significa el resultado:** Salidas enormes inflan los tokens, el costo y la latencia, y además distraen al modelo.

**Para qué se usa:** Encontrar un ahorro que casi nunca toca la calidad.

**Qué podemos hacer con él:** Revisa las herramientas con mayor promedio de tokens devueltos.

**Ejemplo:** Una herramienta que devuelve la ficha completa de un cliente (4.000 tokens) cuando el agente solo necesita tres campos.

**Cómo mejorar el resultado:** Filtrar los campos que devuelve, paginar y resumir antes de entregar al agente.

**13 · Costo de las escalaciones human cost**

**En palabras simples:** Cuando interviene una persona, su tiempo también es un costo, y suele ser más caro que el del modelo.

Término técnico*Human cost per escalation*: minutos de revisión × costo de la hora de la persona.

**Qué significa el resultado:** Una escalación puede costar mucho más que decenas de casos resueltos por el agente.

**Para qué se usa:** Ver el costo total real, no solo la factura del modelo.

**Qué podemos hacer con él:** Súmalo al costo por tarea para comparar opciones honestamente.

**Ejemplo:** Si una persona gasta 10 minutos y su hora cuesta $12, cada escalación cuesta $2,00; el modelo cuesta $0,07 por caso (cifras hipotéticas).

**Cómo mejorar el resultado:** Bajar las escalaciones atacando su causa, y hacer que el agente le entregue a la persona un resumen del caso para que revise en menos tiempo.

### C · Proceso: ¿cómo trabaja el agente por dentro?

**14 · Pasos y llamadas a herramientas por caso steps per task**

**En palabras simples:** Cuántas vueltas y cuántas herramientas usa el agente para resolver un caso.

Término técnico*Steps per task* y *tool calls per task*: iteraciones del agent loop por ejecución.

**Qué significa el resultado:** Un caso que da 15 vueltas cuando lo normal son 4 indica un bucle, una herramienta confusa o un agente perdido.

**Para qué se usa:** Detectar ineficiencia y atascos.

**Qué podemos hacer con él:** Lee las trazas de los casos más largos para ver dónde se enredan.

**Ejemplo:** Promedio de 4 pasos; un caso llegó a 15 porque repetía la misma consulta.

**Cómo mejorar el resultado:** Describir mejor las herramientas, poner un límite de pasos, pedir un plan en el prompt y quitar las herramientas que no se usan.

**15 · Herramienta equivocada o mal usada tool selection errors**

**En palabras simples:** El agente elige la herramienta que no era, o la llama con datos incorrectos.

Término técnico*Tool selection errors* y errores de argumentos (esquema de entrada inválido).

**Qué significa el resultado:** La descripción de la herramienta no es clara, o hay demasiadas herramientas parecidas.

**Para qué se usa:** Saber si el problema está en las herramientas y no en el modelo.

**Qué podemos hacer con él:** Revisa qué herramienta se eligió en cada fallo y compárala con la correcta.

**Ejemplo:** El agente consulta “buscar_cliente” cuando debía usar “buscar_contrato”.

**Cómo mejorar el resultado:** Mejorar los nombres y las descripciones, tener pocas herramientas (de 2 a 5), poner ejemplos de uso y exigir un esquema estricto de argumentos.

**16 · Errores de herramientas tool errors**

**En palabras simples:** La herramienta falló por sí sola: se demoró, el sistema externo no respondió o no hubo permiso.

Término técnico*Tool errors*: *timeouts*, errores 5xx, permisos y respuestas inválidas.

**Qué significa el resultado:** El defecto no es del modelo sino del sistema externo; arreglarlo es distinto.

**Para qué se usa:** No gastar tiempo cambiando el prompt cuando la causa está en otro lado.

**Qué podemos hacer con él:** Sepáralos en la clasificación de fallos y avisa al dueño del sistema.

**Ejemplo:** El ERP respondió con error 503 en 25 casos entre las 2 y 3 de la tarde.

**Cómo mejorar el resultado:** Reintentos con espera creciente (*backoff*), tiempos máximos claros, mensajes de error entendibles para el agente y alertas al responsable del sistema.

**17 · Casos que chocan con el límite recursion limit hits**

**En palabras simples:** Cuántos casos se cortan porque el agente llegó al tope de vueltas permitido.

Término técnico*Recursion limit* o tope de iteraciones alcanzado.

**Qué significa el resultado:** Si son muchos, el diseño tiene un bucle; subir el tope solo esconde el problema.

**Para qué se usa:** Detectar bucles y casos imposibles.

**Qué podemos hacer con él:** Revisa esas trazas antes de tocar el límite.

Ejemplo12 casos de 2.000 se cortaron por límite; en todos el agente repetía la misma búsqueda.

**Cómo mejorar el resultado:** Corregir la herramienta o la instrucción que causa el bucle, agregar una condición de parada y escalar a una persona al llegar al límite.

**18 · Tiempo de respuesta latency**

**En palabras simples:** Cuánto tarda cada caso desde que llega hasta que termina.

Término técnico*Latency*, normalmente medida en percentiles (p50 y p95).

**Qué significa el resultado:** Un p95 alto significa que algunos casos tardan mucho más que el promedio; importa cuando el cliente espera.

**Para qué se usa:** Cuidar la experiencia de quien espera la respuesta.

**Qué podemos hacer con él:** Mira el p95, no solo el promedio.

Ejemplop50 de 8 segundos y p95 de 45 segundos: uno de cada 20 clientes espera casi un minuto.

**Cómo mejorar el resultado:** Usar un modelo más rápido, reducir pasos, ejecutar llamadas en paralelo, mostrar avances al usuario o mover el trabajo a segundo plano.

### D · Patrones en los datos: ¿qué tienen en común los casos que fallan?

**19 · Campo o paso que siempre falla fallo sistemático**

**En palabras simples:** Cuando el mismo campo o el mismo paso aparece mal una y otra vez.

**Término técnico:** Fallo sistemático (*systematic failure*) localizado en un campo o paso.

**Qué significa el resultado:** Casi siempre es un defecto de prompt o de herramienta, no mala suerte.

**Para qué se usa:** Es el hallazgo más fácil de corregir y suele dar la mayor mejora.

**Qué podemos hacer con él:** Corrige esa pieza y mide.

**Cómo mejorar el resultado:** Una instrucción explícita sobre ese campo, un ejemplo, una validación en código y, si hace falta, una herramienta que lo entregue.

**20 · Entradas fuera de lo normal distribution shift o drift**

**En palabras simples:** Llegan mensajes, formatos o idiomas que antes no llegaban.

Término técnico*Distribution shift* o *drift*: cambio en la distribución de las entradas.

**Qué significa el resultado:** El mundo cambió y el agente fue ajustado para otro mundo.

**Para qué se usa:** Anticiparse antes de que las fallas se acumulen.

**Qué podemos hacer con él:** Compara los tipos de entrada del lote actual con los de periodos anteriores.

**Ejemplo:** De repente 15 % de los mensajes llegan con audios transcritos; antes eran casi cero.

**Cómo mejorar el resultado:** Agregar esos casos al dataset de regresión, ajustar las instrucciones y crear una ruta propia para ese tipo de entrada.

**21 · Horas o días con más fallos patrón temporal**

**En palabras simples:** Los errores se concentran en ciertas horas o días.

Término técnico*Temporal pattern*: correlación de fallos con hora, día o periodo.

**Qué significa el resultado:** Suele apuntar a una dependencia externa que se cae a esas horas, o a picos de carga.

**Para qué se usa:** Encontrar causas que el agente no controla.

**Qué podemos hacer con él:** Cruza los fallos con la hora y con los errores de herramientas (parámetro 16).

**Ejemplo:** Los fallos suben los lunes entre 8 y 9 de la mañana, cuando el ERP hace respaldos.

**Cómo mejorar el resultado:** Reintentos con espera, mover tareas programadas a otra hora o coordinar con el equipo del sistema externo.

**22 · Cambios tras una versión regresión**

**En palabras simples:** Aparecen fallos justo después de cambiar el prompt, una herramienta o el modelo.

Término técnico*Regression*: empeoramiento de una métrica asociado a una nueva versión (`version_agente`).

**Qué significa el resultado:** El último cambio probablemente rompió algo.

**Para qué se usa:** Decidir si hay que volver atrás.

**Qué podemos hacer con él:** Compara las versiones sobre las mismas métricas.

**Ejemplo:** El primer intento pasó de 85 % a 79 % el día después de cambiar el prompt.

**Cómo mejorar el resultado:** Guardar la versión en cada traza, tener rollback listo, activar cambios poco a poco (*canary*) y mantener un dataset de regresión.

### E · Señales de usuarios: lo que el revisor no vio

**23 · Feedback de usuarios y correcciones manuales user feedback y edits**

**En palabras simples:** Cuando una persona corrige lo que hizo el agente, o dice que estuvo mal.

Término técnico*User feedback* (pulgar arriba o abajo, comentarios) y *manual edits*.

**Qué significa el resultado:** Es una señal real de error, a veces de uno que el grader dio por bueno.

**Para qué se usa:** Descubrir lo que el revisor automático no ve.

**Qué podemos hacer con él:** Compara estas correcciones con las notas del grader: los casos donde discrepan son oro.

**Ejemplo:** El grader aprobó una respuesta, pero el usuario cambió el valor del anticipo.

**Cómo mejorar el resultado:** Facilitar el botón de feedback, guardar qué corrigió la persona y convertir esas correcciones en casos del dataset.

**24 · Reclamos y casos reabiertos customer complaints y reopens**

**En palabras simples:** Casos que el cliente reclamó o que se volvieron a abrir después de darlos por cerrados.

Término técnico*Complaints* y *reopened cases*: fallos que pasaron todos los filtros.

**Qué significa el resultado:** Son los errores más costosos: pasaron al agente, al revisor y llegaron al cliente.

**Para qué se usa:** Entender qué se le escapa a todo el sistema.

**Qué podemos hacer con él:** Revisa la traza de cada reclamo y pregunta por qué el grader no lo detectó.

**Ejemplo:** Un cliente reclama una cotización con un valor equivocado que el grader había aprobado.

**Cómo mejorar el resultado:** Agregar cada reclamo como caso al dataset, mejorar la rúbrica y añadir una verificación en código para ese tipo de error.

### F · Salud del propio ciclo de mejora

**25 · Mejora entre versiones version-over-version lift**

**En palabras simples:** Cuánto mejoró la versión nueva respecto a la anterior.

Término técnico*Version-over-version lift*: diferencia de una métrica entre versiones, en el mismo dataset y en producción.

**Qué significa el resultado:** Si es positiva y estable, el ciclo funciona; si es cero o negativa, los cambios no ayudan.

**Para qué se usa:** Comprobar que el Loop 4 realmente mejora el sistema.

**Qué podemos hacer con él:** Registra cada cambio con su antes y su después.

**Cómo mejorar el resultado:** Cambiar una sola pieza por versión, usar el mismo dataset de comparación y aumentar el tamaño de la muestra.

**26 · Cobertura del análisis coverage**

**En palabras simples:** Qué parte de las trazas realmente se analizó.

Término técnico*Coverage*: trazas analizadas / trazas totales.

**Qué significa el resultado:** Si es muy baja, puedes estar ignorando problemas que están en lo que no miraste.

**Para qué se usa:** Saber qué tan confiable es el hallazgo.

**Qué podemos hacer con él:** Prioriza analizar todos los fallos y una muestra de los aciertos.

**Ejemplo:** Se analizaron 400 de 2.000 trazas (20 %), pero las 400 se eligieron al azar.

**Cómo mejorar el resultado:** Muestreo que priorice fallos, casos caros y escalaciones; presupuesto de análisis suficiente.

**27 · Tamaño de muestra por patrón sample size**

**En palabras simples:** Cuántos casos respaldan cada hallazgo.

Término técnico*Sample size* por patrón; umbral mínimo antes de actuar (*minimum support*).

**Qué significa el resultado:** Con 2 o 3 casos es una anécdota, no un patrón; actuar con tan poco es cambiar el sistema por ruido.

**Para qué se usa:** Evitar sobreajustar a casos sueltos.

**Qué podemos hacer con él:** Define un mínimo (por ejemplo, 20 casos o el 1 % del lote) y respétalo.

**Ejemplo:** Un patrón aparece en 3 casos de 100: se anota y se espera al siguiente lote.

**Cómo mejorar el resultado:** Esperar más trazas, juntar varios lotes o buscar casos parecidos en lotes anteriores.

**28 · Datos personales en las trazas PII**

**En palabras simples:** Las trazas pueden traer nombres, teléfonos y correos de clientes que el analista no necesita.

Término técnico*PII* (*personally identifiable information*) en trazas.

**Qué significa el resultado:** Si el analista ve datos personales hay riesgo de privacidad y de incumplir normas de protección de datos.

**Para qué se usa:** Cuidar a los clientes y a tu empresa.

**Qué podemos hacer con él:** Revisa qué campos de la traza contienen datos personales antes de analizarla.

**Ejemplo:** Una traza guarda el teléfono completo del cliente.

**Cómo mejorar el resultado:** Reemplazar los datos por marcas antes del análisis, dar al analista acceso de solo lectura y limitar el tiempo que se guardan las trazas.

### Cómo se convierten en decisiones

| Si el analista ve… | Decisión probable |
|---|---|
| Una causa de fallo domina el Pareto (4, 19) | Cambiar esa pieza: prompt, herramienta o rúbrica |
| Primer intento bajo y tasa final alta (1, 2) | Mejorar el prompt o la herramienta para ahorrar reintentos |
| Falsos aprobados altos o poco acuerdo con humanos (6, 7) | Reparar el grader antes que el agente |
| Tareas simples con modelo caro (11) | Cambiar el enrutamiento a un modelo más barato, si la calidad no cae |
| Una herramienta con salidas gigantes (12) | Recortar lo que devuelve |
| Fallos justo después de una versión (22) | Volver atrás (*rollback*) y revisar el cambio |
| Entradas nuevas que fallan (20) | Ampliar el dataset de regresión y ajustar las instrucciones |
| Fallos concentrados en una hora o en errores de herramientas (16, 21) | Resolver con el equipo del sistema externo, no con el prompt |
| Muy pocos casos por patrón (27) | Esperar más trazas; no actuar todavía |

 **Para empezar no necesitas los 28.** Con los parámetros **1, 3, 4, 7, 9, 10 y 14** ya tienes calidad, costo, proceso y confianza en el revisor. Agrega el resto cuando el ciclo manual funcione y sepas cuáles te hacen falta.

## 19Cuándo compartir loops entre agentes: beneficios, límites, costos y tips

Un grupo de agentes puede compartir el revisor, el disparador y el analista, sin mezclar quién hace con quién juzga
 **Qué viene de las diapositivas y qué agrego yo:** las diapositivas muestran los loops de un agente, no cómo se reparten entre varios. Todo lo de esta sección es criterio de ingeniería que agrego yo. Las cifras son hipotéticas y sirven para entender el cálculo; usa las tuyas.

### La regla en una frase

**En palabras simples:** Se puede compartir casi todo lo que está alrededor del trabajo (el revisor, el disparador, el analista). Lo que no se comparte es el trabajo en sí, y el que hace no debe ser el que se califica.

**Término técnico:** Componentes compartidos (*shared components*) con separación de roles: el agente ejecutor es propio de cada agente, y el revisor, el receptor de eventos y el analista pueden ser multiagente si las trazas están etiquetadas por agente y versión.

### Qué se comparte y qué no, loop por loop

| Loop | ¿Se puede compartir? | Cómo | Cuidado |
|---|---|---|---|
| Loop 1 · ciclo de trabajo | No | Cada agente tiene su prompt, sus herramientas y su contexto | Si dos agentes comparten el mismo, en la práctica son uno solo |
| Loop 2 · revisor | Sí, si producen resultados parecidos | Un revisor con una rúbrica por tipo de resultado | Un contrato y una cotización no se califican con la misma rúbrica |
| Loop 3 · eventos | Sí, con facilidad | Un receptor que valida y reparte cada evento al agente que corresponde (*routing*) | Un fallo del receptor deja a todos sin eventos; necesita monitoreo |
| Loop 4 · mejora | Sí | Un analista que lee las trazas de todo el grupo | Cada traza debe decir a qué agente y a qué versión pertenece |

### Cuándo es muy beneficioso compartir, y por qué

- **Los agentes hacen tareas parecidas.** Comparten el mismo criterio de calidad, así que un revisor y una rúbrica sirven para todos.
- **Quieres ver patrones entre agentes.** Un analista que ve todo detecta un problema que se repite en varios (por ejemplo, una herramienta mal descrita que usan tres agentes) y se arregla una sola vez.
- **Hay poco volumen por agente.** Con pocas trazas por agente, un patrón no alcanza el mínimo de casos (sección 16). Juntando las trazas de varios, sí.
- **Quieres ahorrar costo y mantenimiento.** Se paga una sola vez lo fijo de cada ciclo y se mantiene una sola rúbrica, un solo disparador y un solo dataset de regresión.
- **Quieres consistencia.** Los agentes se califican con la misma vara y se pueden comparar entre sí.

### Cuándo no conviene compartir

- **Los criterios de calidad son muy distintos.** Una rúbrica que sirve a medias para todos, califica mal a todos.
- **Hay datos sensibles que otros agentes no deben ver.** Un analista compartido leería trazas de todos; si hay datos de un cliente que no puede mezclarse, sepáralos o anonimízalos.
- **El riesgo de un error compartido es alto.** Un revisor o un analista que falla contagia a todo el grupo.
- **El agente es muy crítico** (mucho dinero, mucho riesgo) y merece su propia vigilancia.
- **Los agentes están en etapas distintas.** Un agente maduro y uno nuevo se benefician de ciclos de mejora a ritmos diferentes.

| Compartir si… | Separar si… |
|---|---|
| Las tareas son parecidas | Las tareas o los criterios son muy distintos |
| Quieres ver patrones entre agentes | Un agente tiene datos que los otros no deben ver |
| Quieres ahorrar costo y mantenimiento | Un error compartido afectaría a todos y el riesgo es alto |
| Hay poco volumen por agente | El agente es crítico y merece su propia vigilancia |

### Cómo se comparte, paso a paso

1. **Etiqueta cada traza:** `agente_id`, `version_agente`, `tipo_caso` y, si aplica, el cliente. Sin etiquetas, un analista compartido mezcla todo y no sabe a quién corregir.
2. **Un receptor, varias rutas:** el receptor valida el evento y lo manda al agente correcto según su tipo.
3. **Un revisor, una rúbrica por tipo de resultado:** guarda cada rúbrica versionada, para saber con cuál se calificó cada caso.
4. **Un analista que segmenta:** analiza todo el grupo, pero reporta los hallazgos por agente y marca los que se repiten entre varios.
5. **Un solo dataset de regresión con secciones por agente:** un cambio compartido se prueba contra los casos de cada agente que afecta.
6. **Permisos de solo lectura y datos anonimizados** para el analista.
7. **Vigilancia mínima** (sección 17): muestra humana y prueba de regresión, con más cuidado cuando algo es compartido.

### Cómo compartir ayuda a optimizar costos: calcularlo con las trazas

**En palabras simples:** Cada vez que corre el analista paga un costo fijo (preparar el análisis, escribir el informe, el tiempo de una persona que lo revisa) y un costo variable que crece con la cantidad de trazas. Compartir un analista entre varios agentes paga el costo fijo una sola vez en vez de varias. El variable no cambia, porque las trazas son las mismas.

**Término técnico:** Costo por ciclo = costo fijo por corrida + costo variable por traza × número de trazas. El ahorro de compartir es (n − 1) × costo fijo, menos lo que cueste la revisión humana más larga de un informe más grande.

#### Ejemplo hipotético: tres agentes, 700 trazas por semana cada uno

| Concepto | Un analista por agente (3) | Un analista compartido |
|---|---|---|
| Costo fijo del modelo por corrida | $2,00 × 3 = $6,00 | $2,00 |
| Revisión humana del informe | 20 min × 3 = 60 min = $12,00 (a $12 por hora) | 30 min = $6,00 |
| Costo variable | 2.100 trazas × $0,004 = $8,40 | 2.100 trazas × $0,004 = $8,40 |
| **Total por semana** | **$26,40** | **$16,40** |

El ahorro es $10,00 por semana, cerca de 38 %. Sale de tres cosas: dos corridas fijas menos ($4,00), menos tiempo de revisión humana ($6,00) y las mismas trazas leídas una sola vez ($0,00 de diferencia en lo variable). Esas cifras son inventadas: calcula las tuyas con el costo real de cada corrida, el tiempo real de revisión y tus trazas por semana.
 **Dos límites del ahorro:** si cada agente ya genera muchas trazas, el costo variable domina y compartir ahorra poco. Y si compartes un revisor con un modelo potente entre agentes que hacen tareas simples, puedes pagar más de lo que ahorras: en ese caso usa un revisor barato por tipo de tarea y el potente solo para los casos difíciles (*routing*).

### La traza cuando varios agentes comparten componentes

**En palabras simples:** Si varios agentes comparten el mismo Loop 4, todos mandan sus trazas a un mismo sistema. Es una vista global de la arquitectura, que sirve para analizar, comparar y mejorar el conjunto. Pero la traza global no reemplaza a la de cada agente: va por encima de ellas.

**Término técnico:** Trazas jerárquicas (*parent–child traces*): una traza raíz por caso, de punta a punta, con trazas hijas por agente, unidas por un identificador común (`caso_id` o `thread_id`), y con etiquetas de agente y de versión.

#### Cómo se ve un caso que pasa por varios agentes

**Caso** (`caso_id`) → **Receptor** (compartido) → **Agente A** (propio) → **Revisor** (compartido) → **Agente B** (propio) → **Revisor** → resultado

La traza raíz resume todo el caso (costo total, tiempo total, si terminó bien). Cada paso es una traza hija con su agente, su versión y el componente que corrió. Así puedes mirar el caso completo o un solo agente.

#### Qué campos debe llevar cada traza

| Campo | En palabras simples | Para qué sirve |
|---|---|---|
| `caso_id` | El número del caso, igual para todos los pasos | Unir las trazas de varios agentes en un solo caso |
| `traza_padre_id` | A qué paso pertenece este paso | Armar la jerarquía padre–hijo |
| `agente_id` y `version_agente` | Quién trabajó y con qué versión propia | Saber a quién corregir y comparar versiones |
| `version_config_comun` | Con qué versión de lo compartido corrió | Saber qué reglas compartidas estaban vigentes |
| `componente` | Qué pieza actuó: ejecutor, revisor, receptor o una herramienta | Repartir costos y fallos por pieza |
| `rubrica_id` | Con cuál rúbrica se calificó | Comparar calificaciones solo entre casos medidos igual |
| `tipo_caso` | Qué tipo de caso era | Segmentar y no esconder a ningún tipo |
| Resultado, intentos, tokens, costo y latencia | Lo medible de ese paso | Calcular las métricas de la sección 18 |

### Cómo se guarda la traza

#### Ruta A, con LangSmith

- Activa el registro de trazas en cada agente y agrega etiquetas (*tags*) y metadatos (*metadata*) con `agente_id`, `version_agente`, `version_config_comun` y `tipo_caso`.
- Para unir los pasos de un mismo caso, usa el mecanismo de hilos o sesiones de la plataforma con un identificador común. Revisa en la documentación vigente los nombres exactos, porque cambian.

#### Ruta B, sin LangSmith (Supabase)

Sobre la tabla `intentos_agente` de la Parte V se agregan las columnas que unen los agentes, y se crea una tabla que guarda las configuraciones por capas:

```
alter table intentos_agente
  add column caso_id text,
  add column traza_padre_id uuid,
  add column agente_id text,
  add column componente text,           -- 'ejecutor' | 'revisor' | 'receptor' | 'herramienta:buscar_cliente'
  add column version_config_comun text,
  add column rubrica_id text;

create table config_capas (
  id uuid primary key default gen_random_uuid(),
  ambito text check (ambito in ('comun', 'agente')),
  agente_id text,                       -- null cuando el ambito es 'comun'
  pieza text not null,                  -- 'rubrica', 'tope_reintentos', 'modelo_revisor'...
  valor jsonb,
  version text,
  vigente_desde timestamptz default now()
);
```

### Dos niveles de análisis

| Nivel | Qué mira | Para qué sirve |
|---|---|---|
| Por agente | Las trazas de un solo `agente_id` | Arreglar el prompt, los ejemplos o las herramientas propias de ese agente |
| Global | Las trazas de todos, unidas por `caso_id` | Ver fallos entre agentes (traspasos), herramientas compartidas mal descritas y el costo total por caso |

Si solo tienes la vista global, no sabes a quién corregir. Si solo tienes la individual, no ves los problemas que ocurren entre agentes. El analista debe mirar las dos y decir en cada hallazgo a cuántos agentes afecta y con qué frecuencia en cada uno.
 **Las trazas se leen y se analizan, no se alteran.** “Manipularlas” debe significar filtrar, agrupar y medir. Una traza es un registro de lo que pasó: si la modificas, pierdes la evidencia. El analista tiene acceso de solo lectura y los datos personales se anonimizan antes de analizar.

### Riesgo: que los agentes se parezcan demasiado

**En palabras simples:** Compartir el Loop 4 no hace que los agentes den el mismo resultado: cada uno conserva su prompt, su tarea y su respuesta. Lo que se vuelve común es la vara con que se mide. El riesgo está en cómo se aplican los cambios.

| Riesgo | Qué pasa | Cómo evitarlo |
|---|---|---|
| Un cambio global aplicado a todos | Algo que mejoró al agente más activo daña a los que necesitaban otra cosa | Marcar cada cambio propuesto como “compartido” o “propio”; los propios se prueban solo con los casos de ese agente |
| El agente con más volumen manda | Sus problemas parecen “los de todos” y los de los agentes pequeños quedan tapados | Reportar por agente, no solo el promedio |
| Una sola rúbrica para tareas distintas | Empuja a todos hacia lo que esa rúbrica premia | Una rúbrica por tipo de tarea |
| Un promedio que mejora y esconde un empeoramiento | Un agente baja y el conjunto sube | Regla de aceptación por agente: ninguno puede empeorar más del tope aceptado (por ejemplo, 1 punto) |

Los cambios compartidos se prueban contra los casos de cada agente que afectan y se activan poco a poco (*canary*), empezando por un agente.

### Piezas compartidas y piezas propias

**En palabras simples:** Un loop es un conjunto de piezas, y cada pieza puede ser compartida o propia. Dos agentes pueden compartir el mismo Loop 2 y tener, aun así, distinto tope de reintentos o distinta rúbrica.

| Pieza del Loop 2 | Agente A (contratos) | Agente B (cotizaciones) | Agente C (correos) |
|---|---|---|---|
| Formato de la traza | Compartida | Compartida | Compartida |
| Cómo se calcula “aprobado” | Compartida | Compartida | Compartida |
| Tope de reintentos | Propia (3) | Propia (2) | Propia (1) |
| Rúbrica | Propia | Propia | Propia |
| Modelo revisor | Compartido | Compartido | Propio y más barato |

#### Qué se parametriza igual y qué queda propio

- **Igual para todos:** el formato de la traza, la fórmula de cada métrica, la rúbrica o el revisor compartidos y los umbrales del disparador y de la regla de aceptación.
- **Propio de cada agente:** su prompt, sus herramientas, sus ejemplos y sus metas.
- **Un solo punto de medición:** las métricas se calculan desde una sola fuente (una vista en Supabase o el sistema de trazas), no en cada agente por separado. El reporte sale por agente y con un resumen del conjunto.

### Dónde dejar clara la definición de qué es compartido y qué es propio

| Dónde | Para qué |
|---|---|
| Configuración versionada (la tabla `config_capas` o un archivo en Git) | Definir qué es compartido y qué es propio, con su versión. Es la única fuente de verdad |
| La traza | Registrar con qué versión corrió cada caso. No define nada: solo cita la configuración |
| Registro de dependencias | Saber qué agentes usan cada pieza compartida, para ver a quién afecta un cambio |

La configuración tiene dos capas: una común y una por agente que solo guarda las excepciones. Lo que el agente no sobrescribe, lo hereda de la común. El registro de dependencias se genera desde esa configuración, para que no se desactualice:

```
-- qué agentes heredan cada pieza común (y por eso se ven afectados si cambia)
select p.pieza, a.agente_id
from (select distinct pieza from config_capas where ambito = 'comun') p
cross join (select distinct agente_id from intentos_agente) a
where not exists (
  select 1 from config_capas c
  where c.ambito = 'agente' and c.agente_id = a.agente_id and c.pieza = p.pieza
);
```

**Una aclaración:** las trazas no son la memoria del agente. Son un registro de lo que ocurrió, de solo lectura. La memoria del agente (lo que recuerda entre conversaciones) es otra cosa, y las reglas de qué se comparte no se guardan ahí.

### Para qué sirve la traza global: manipularla para optimizar costos y procesos

El objetivo de marcar cada traza con su agente, su componente y su versión es poder agrupar y medir por pieza, y así decidir qué optimizar.

```
-- costo total de cada caso, de punta a punta, y cuántos agentes intervinieron
select caso_id, sum(costo_usd) as costo, count(distinct agente_id) as agentes
from intentos_agente group by caso_id order by costo desc;

-- dónde se va el dinero: por agente y por componente
select agente_id, componente, count(*) as pasos,
       sum(costo_usd) as costo, avg(tokens_entrada) as tokens_entrada_prom
from intentos_agente
group by agente_id, componente order by costo desc;
```

| Lo que ves en la traza global | Decisión para optimizar |
|---|---|
| Una herramienta compartida con salidas enormes en varios agentes | Recortarla una sola vez y mejora a todos los que la usan |
| Un revisor potente usado en tareas simples | Cambiar a un revisor barato por tipo de tarea y dejar el potente para los casos difíciles |
| Un traspaso entre agentes donde se pierden o repiten datos | Corregir el formato del traspaso, un problema que ningún agente ve por separado |
| El mismo fallo en agentes distintos | Arreglar la pieza común en lugar de parchar cada agente |
| Un agente con más reintentos que los demás en el mismo tipo de caso | Revisar su prompt o su rúbrica, no la parte compartida |

#### Ejemplo hipotético: una herramienta compartida

Tres agentes usan la herramienta compartida `buscar_cliente`, que devuelve la ficha completa del cliente (4.000 tokens) cuando cada agente solo necesita tres campos (600 tokens). Entre los tres hacen 2.100 llamadas por semana. Recortar la salida ahorra 3.400 tokens por llamada, es decir, 7.140.000 tokens de entrada por semana. A un precio supuesto de $3 por millón de tokens de entrada, son unos $21,42 por semana con un solo cambio. La cifra y el precio son inventados: calcula los tuyos con el precio real de tu modelo. Como el texto sigue en el contexto de los pasos siguientes, el ahorro real puede ser mayor.

### El arnés compartido: qué es, qué beneficios da y cómo optimiza los procesos

**En palabras simples:** Es la parte común de la configuración que varios agentes usan juntos: las mismas herramientas, el mismo revisor, la misma política de modelos. Cada agente le suma encima lo suyo. Los loops son los procesos que mantienen y mejoran ese arnés; el Loop 4 mejora una pieza común y todos los agentes que la usan se benefician.

**Término técnico:** Arnés compartido (*shared harness*) con herencia de configuración (*configuration inheritance*): una capa común versionada más una capa de excepciones por agente.

#### Qué piezas del arnés se pueden compartir

| Pieza del arnés | ¿Se comparte? | Ejemplo |
|---|---|---|
| Herramientas (*tools*) | Sí, entre varios agentes | `buscar_cliente` la usan los tres agentes |
| Revisor y rúbrica | Sí, si las tareas son parecidas | Un revisor para cotizaciones y otro para contratos |
| Modelo y enrutamiento | Sí, como política común | Lo simple al modelo pequeño, lo difícil al potente |
| Límites y topes | Casi siempre propios | Cada agente con su tope de reintentos |
| Prompt | Casi siempre propio | Cada agente con sus propias instrucciones |

#### Beneficios de compartir el arnés

- **Mejoras que se multiplican:** corregir una herramienta o una rúbrica una sola vez mejora a todos los agentes que la usan.
- **Menos mantenimiento:** una herramienta, una rúbrica y una política de modelos para mantener, no una por agente.
- **Consistencia:** los agentes se miden con la misma vara y se pueden comparar.
- **Más datos para decidir:** las trazas de varios agentes sobre una misma pieza compartida suman muestra y ayudan a alcanzar el mínimo de casos para actuar (sección 16).
- **Agentes nuevos más rápidos:** un agente nuevo hereda el arnés base y solo define lo suyo.
- **Un solo lugar para controlar:** permisos, protección de datos personales y auditoría se aplican a la pieza común y valen para todos.
- **Ahorro de costos:** menos corridas fijas del analista (cálculo más arriba) y optimizaciones, como recortar una herramienta, que se pagan una vez y rinden en todos.

#### Cómo se optimizan los procesos con un arnés compartido

| Proceso | Cómo se optimiza | Resultado |
|---|---|---|
| Crear un agente nuevo | Se parte de una plantilla que hereda el arnés base y solo se escribe el prompt, las herramientas propias y las excepciones | El alta es más rápida y menos propensa a errores |
| Herramientas | Un catálogo común de herramientas, cada una con su descripción y su salida optimizada | Una corrección sirve a todos y se evita duplicar herramientas casi iguales |
| Revisión de calidad | Una rúbrica base por tipo de tarea y un revisor calibrado con una sola muestra humana | Menos tiempo calibrando y una vara común |
| Control de costos | Una política común de enrutamiento de modelos y una medición central del costo por componente | Se ve y se corrige el gasto de todos en un solo lugar |
| Ciclo de mejora | Un analista y un dataset de regresión comunes, con secciones por agente | Un solo ciclo de mejora en vez de varios |
| Despliegue de cambios | Los cambios compartidos se activan poco a poco (*canary*) y con *rollback* listo | Se reduce el riesgo de afectar a todos a la vez |

#### Ejemplo hipotético: mantenimiento de la rúbrica

Con tres agentes, si cada uno tiene su rúbrica propia y se invierten 2 horas al mes en revisarla y calibrarla, son 6 horas. Con una rúbrica base (2 horas) y un ajuste por agente (0,5 horas cada uno), son 3,5 horas. Se ahorran 2,5 horas al mes, cerca de 42 %, que a $12 por hora son $30 al mes. Las cifras son inventadas: usa tus horas reales. El ahorro depende de que las tareas sean parecidas; si cada agente necesita una rúbrica muy distinta, compartir ahorra poco.
 **El costo de compartir:** el arnés compartido es un punto único de falla y crea dependencias. Un cambio mal hecho en una pieza común afecta a todos, y a veces una pieza compartida queda rígida para un agente que necesitaba algo distinto. Por eso se lleva un registro de qué agentes usan cada pieza, se prueba contra los casos de cada uno y se mantiene la capa de excepciones por agente.

### Tips importantes al compartir loops

- **Empieza compartiendo el disparador y el analista;** usa un revisor por tipo de tarea.
- **Etiquetas antes que nada:** sin `agente_id` y `version_agente`, no hay forma de saber qué mejorar.
- **No mezcles criterios distintos** en una misma rúbrica.
- **Cambia una pieza por vez,** aunque sea compartida, y pruébala contra los casos de cada agente que afecta.
- **Un componente compartido es un punto único de falla:** mide sus falsos aprobados y las propuestas aceptadas del analista, y revisa una muestra con personas.
- **Mantén el ancla:** verificaciones en código y personas calificando una muestra.
- **Protege los datos:** anonimiza las trazas y limita qué agentes puede ver cada analista.
- **Separa cuando los datos lo pidan,** por ejemplo, si un agente tiene muchos más falsos aprobados que los demás o si sus tareas cambiaron.
- **No compartas el ejecutor:** quien hace el trabajo no debe ser quien lo califica ni quien lo analiza.
- **Define el formato de la traza una sola vez** y haz que todos los agentes lo usen desde el primer día; cambiarlo después obliga a reconciliar datos viejos.
- **Un identificador de caso común** (`caso_id`) en todo el recorrido: sin él no se pueden unir las trazas de varios agentes.
- **Guarda la versión de la configuración común** en cada traza, para saber qué reglas estaban vigentes.
- **Reporta por agente y también el conjunto:** un promedio global puede esconder a un agente que empeora.
- **Fija una regla de aceptación por agente** antes de aplicar cambios compartidos.
- **Atribuye el costo por componente** (ejecutor, revisor, herramienta) para encontrar el que más pesa y optimizar ese primero.
- **La configuración es la fuente de verdad;** la traza solo la cita.
- **Revisa el registro de dependencias** antes de cambiar cualquier pieza compartida.
- **No guardes datos personales sin anonimizar** en una traza que muchos agentes y personas pueden leer.
- **Parte de una plantilla de agente** que herede el arnés base, y agrega solo las excepciones de cada uno.
- **Un catálogo único de herramientas:** antes de crear una herramienta nueva, mira si ya existe una parecida.
- **No fuerces una pieza compartida** si un agente necesita algo muy distinto: déjale una versión propia.

## 20Qué información nos da el Loop 4

Indicadores del ciclo de mejora, cómo medirlos y qué riesgos vigilar

### Indicadores del Loop 4

Estos indicadores no miden al agente: miden si el *ciclo de mejora* funciona.

| Indicador | En palabras simples | Cómo se calcula | Qué decisión informa |
|---|---|---|---|
| Mejora entre versiones (*version-over-version lift*) | Cuánto mejoró la versión nueva | Métrica de la versión nueva menos la anterior, en el mismo dataset y en producción | Si el ciclo realmente mejora el sistema |
| Tasa de cambios aceptados | De cada 10 propuestas, cuántas pasan la prueba | Aceptados / propuestos | Si el analista propone cosas útiles o ruido |
| Tiempo de la traza al arreglo (*cycle time*) | Cuánto pasa desde que aparece un problema hasta que se corrige | Fecha de activación menos fecha del primer caso | Qué tan rápido aprende el sistema |
| Problemas recurrentes abiertos y cerrados | Cuántos patrones siguen vivos | Conteo por estado | Qué atacar en el siguiente ciclo |
| Regresiones frenadas | Cambios que habrían empeorado algo y la prueba detuvo | Descartados por la evaluación | Cuánto vale tu dataset de regresión |
| Acuerdo grader–humano | Qué tanto coincide el revisor con las personas | Igual que en la Ruta B (Parte V) | Si se puede confiar en la señal que usa el Loop 4 |
| Costo del propio Loop 4 | Cuánto cuesta analizar | Tokens y costo del agente analista por lote | Que la mejora no cueste más de lo que ahorra |
| Cobertura | Qué parte de las trazas se analiza | Trazas analizadas / trazas totales | Si una muestra pequeña está escondiendo problemas |

### Cómo medirlo

#### Ruta A, con LangSmith

- Etiqueta cada traza con `version_agente` y compara versiones sobre el mismo *dataset* con *experiments*.
- Usa colas de revisión humana para calificar una muestra y vigilar el acuerdo grader–humano. Revisa en la documentación vigente los nombres exactos de cada función.

#### Ruta B, sin LangSmith (Supabase + Metabase)

Una tabla guarda cada cambio propuesto y su resultado. Es el “diario de escalada” del hill climbing:

```
create table cambios_arnes (
  id uuid primary key default gen_random_uuid(),
  version_anterior text,
  version_nueva text,
  pieza text,                  -- 'prompt' | 'tool' | 'grader' | 'modelo' | 'limites'
  hipotesis text,              -- qué problema recurrente intenta resolver
  first_pass_antes numeric,
  first_pass_despues numeric,
  costo_antes numeric,
  costo_despues numeric,
  decision text,               -- 'aceptado' | 'descartado'
  aprobado_por text,
  creado_en timestamptz default now()
);

-- qué tipo de cambio funciona mejor
select pieza,
       count(*)                          as propuestos,
       avg((decision = 'aceptado')::int) as tasa_aceptacion,
       avg(first_pass_despues - first_pass_antes)
         filter (where decision = 'aceptado') as lift_promedio
from cambios_arnes
group by pieza;
```

### Riesgos y frenos

| Riesgo | Qué pasa | Freno |
|---|---|---|
| Optimizar para el grader | El sistema aprende a complacer al revisor, no al cliente | Calificaciones humanas periódicas y varias métricas a la vez |
| Óptimo local | Ningún cambio pequeño mejora y el sistema se estanca | Probar de vez en cuando cambios más grandes o distintos, revisados por una persona |
| Regresión | Arreglar una cosa rompe otra | Dataset de regresión y regla de aceptación con tolerancia |
| Sobreajuste a pocos casos | Se cambia el sistema por un patrón de tres casos | Mínimo de casos antes de actuar (un umbral que defines tú) |
| Datos personales en las trazas | El analista ve información de clientes que no necesita | Anonimizar antes del análisis y acceso de solo lectura |
| Cambios sin control | Un cambio automático llega a todos a la vez | Aprobación humana, canary y rollback |
| Costo del análisis | Analizar cuesta más que lo que se ahorra | Tope de presupuesto y muestreo |

 **Qué hacer primero:** antes de automatizar el Loop 4, haz un ciclo completo a mano: lee trazas, elige un patrón, cambia una pieza, prueba y mide. Cuando ese ciclo manual funcione, automatiza el paso que más tiempo te quite (casi siempre, leer las trazas).
Parte V · Medir para mejorar

## 21Los indicadores y cómo leerlos

Qué números mirar para saber si el loop está mejorando

| Indicador | Lenguaje natural | Si sale mal, ajusta |
|---|---|---|
| **First-pass rate** | % de tareas aprobadas al primer intento: qué tan bueno es el agente solo | Prompt, tools o modelo del agente |
| **Final pass rate** | % aprobadas tras los reintentos: cuánta confiabilidad agrega el Loop 2 | — |
| **Lift** | Final menos primer intento: si reintentar realmente sirve | Si es bajo, el feedback no es accionable |
| **Intentos promedio** | Cuántas vueltas necesita en promedio | Mejorar el Loop 1 para fallar menos |
| **Fallo por criterio** | Qué criterio de la rúbrica falla más | Atacar ese criterio (tool o instrucción) |
| **Escalation rate** | % que agota los reintentos y pasa a un humano | Agregar tools o definir mejor el alcance |
| **Costo y latencia por tarea aprobada** | Cuánto cuesta y cuánto tarda la confiabilidad | Graders en código, modelos más baratos |
| **Acuerdo grader vs. humano** | Si el revisor califica igual que una persona | Calibrar la rúbrica con ejemplos |
| **Falsos aprobados / falsos rechazos** | Errores del revisor | Falso aprobado = riesgo con el cliente; falso rechazo = costo extra |

### Cómo leer los números juntos

- **First-pass bajo, final alto:** el loop funciona pero gastas de más. Mejora el Loop 1.
- **First-pass bajo, lift bajo:** el agente no sabe corregirse. El feedback es vago o le falta una tool.
- **Todo aprueba pero los clientes se quejan:** el grader es muy blando. Endurece la rúbrica.
- **Un criterio concentra los fallos:** ese es el próximo arreglo, y el de mayor impacto.

 **El indicador más importante y el más olvidado:** el acuerdo del grader con un humano. Si el revisor se equivoca, todos los demás números mienten. Califica a mano 30 a 50 casos y compáralos con el grader.

## 22Automáticos vs. parametrizados

Algunos números salen solos; otros los defines tú

**Son las dos cosas.** La infraestructura (latencia, costo, errores) se mide sola. La calidad (aprobó o no, qué criterio falló) solo existe si tu código la registra, porque solo tú sabes qué significa “bien hecho” para tu cliente.

| Indicador | Con LangSmith | Sin LangSmith |
|---|---|---|
| Latencia, tokens, costo, errores | Automático | Lo mides tú en el código |
| First-pass rate | Feedback + filtro por metadata `intento=1` | Consulta SQL |
| Fallo por criterio | Un feedback score por criterio | Consulta SQL sobre la lista de criterios fallidos |
| Final pass, lift, escalation | Metadata + exportar y calcular | Vista SQL por tarea |
| Acuerdo grader vs. humano | Dataset + annotation queue + experiments | Tabla de revisión humana + SQL |

## 23Comparativo: con LangSmith vs. sin LangSmith

Mismo objetivo, dos caminos. LangSmith no es indispensable.

Lo indispensable es **guardar cada intento y cada veredicto en algún lugar consultable**. LangSmith es una forma cómoda de hacerlo; tu propia base de datos es otra.

| Aspecto | Ruta A · Con LangSmith | Ruta B · Sin LangSmith |
|---|---|---|
| Qué es | Plataforma lista para trazas, feedback y evaluaciones | Tu base de datos (Supabase) + un dashboard (Metabase) |
| Esfuerzo inicial | Bajo: variables de entorno y listo | Medio: crear tablas, escribir inserciones y consultas |
| Fortaleza | Ver *por qué* falló una ejecución, paso a paso | Indicadores de negocio a tu medida, control total |
| Debilidad | Dashboards de negocio menos flexibles; difícil mostrarlo a un cliente final | No tienes la traza visual paso a paso |
| Datos del cliente | Salen a un tercero (salvo instalación propia, plan empresarial) | Se quedan en tu infraestructura |
| Panel para el cliente | Poco práctico | Natural: un dashboard filtrado por cliente |
| Qué aprendes | Buenas prácticas de evaluación con una herramienta profesional | Cómo funciona la medición por dentro |

### ¿Cuál conviene según la complejidad?

| Situación | Recomendación |
|---|---|
| Un agente, probando o prototipando | **Ruta A.** No montes infraestructura antes de saber si el agente funciona. |
| Varios clientes o necesitas mostrar resultados | **Híbrido:** LangSmith para depurar + Ruta B para indicadores y paneles. |
| Datos sensibles que no pueden salir de tu infraestructura | **Ruta B.** |

 **Recomendación:** activa LangSmith desde el día uno (no cuesta esfuerzo y te salva cuando algo falla) y, desde el primer prototipo, guarda también cada intento en una tabla propia en Supabase. Así los indicadores de negocio quedan bajo tu control y no pierdes el historial si cambias de herramienta.

## 24Ruta A: medir con LangSmith

Paso a paso usando la plataforma de LangChain

### Introducción y objetivo

**Objetivo:** que cada ejecución del agente quede registrada con su traza completa, que cada veredicto del grader quede guardado como una calificación (*feedback score*) y que los indicadores se vean en gráficos sin construir infraestructura propia.

**Para qué se usa el resultado:** depurar fallos concretos (abrir la traza y ver en qué vuelta se equivocó), seguir la tendencia de los indicadores y comparar versiones del agente con un examen fijo (dataset).

### Herramientas que necesitas

**Cuenta de LangSmith**Plataforma de trazas, feedback y evaluaciones.
smith.langchain.com (https://smith.langchain.com)
**Documentación de LangSmith**Referencia de feedback, datasets y dashboards.
docs.langchain.com/langsmith (https://docs.langchain.com/langsmith)
**Librería `langsmith`**Cliente de Python para registrar feedback y exportar datos.
`pip install -U langsmith`
**pandas (opcional)**Para calcular indicadores exportados.
pandas.pydata.org (https://pandas.pydata.org)

1.

### Crea la cuenta y la API key

Regístrate en smith.langchain.com (https://smith.langchain.com) y genera una API key en la configuración.
2.

### Activa las trazas

Con estas variables, todo lo que corra LangChain/LangGraph queda registrado automáticamente: latencia, tokens, costo, errores y cada vuelta del loop.

```
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY="tu_clave_langsmith"
export LANGSMITH_PROJECT="mi-proyecto"
```

3.

### Etiqueta cada intento con metadata

Esto permite filtrar después por cliente, tarea o número de intento. Además, asigna tú el `run_id` para poder colgarle la calificación.

```
import uuid

run_id = uuid.uuid4()
r = agent.invoke(
    {"messages": [{"role": "user", "content": prompt}]},
    config={
        "run_id": run_id,
        "tags": ["loop2"],
        "metadata": {"tarea_id": tarea_id, "intento": n, "cliente": "cliente_x"},
    },
)
```

4.

### Guarda el veredicto del grader como feedback

Un score general y uno por criterio. Esto es lo que convierte la calificación en un indicador graficable.

```
from langsmith import Client
client = Client()

client.create_feedback(run_id, key="aprobado", score=int(v.aprobado),
                       comment=v.feedback)
client.create_feedback(run_id, key="puntaje", score=v.puntaje)
for criterio in RUBRICA:
    client.create_feedback(
        run_id, key=f"criterio_{criterio}",
        score=int(criterio not in v.criterios_fallidos),
    )
```

5.

### Registra el desenlace de la tarea

Al terminar el grafo, guarda el resultado final en el último run: `aprobado_final`, `escalado`, `intentos_totales`.

```
client.create_feedback(run_id, key="aprobado_final", score=int(aprobado))
client.create_feedback(run_id, key="escalado", score=int(escalado))
client.create_feedback(run_id, key="intentos_totales", score=intentos)
```

6.

### Mira los indicadores en el proyecto

  - **Monitoring:** latencia, costo, tokens y errores (automático), más el promedio de cada feedback en el tiempo.
  - **Filtros de runs:** por ejemplo, metadata `intento = 1` y feedback `aprobado`. El promedio es tu *first-pass rate*.
  - **Dashboards personalizados:** arma gráficos de cada `criterio_*` para ver cuál falla más.

7.

### Valida al grader con humanos

Usa **annotation queues** para calificar a mano una muestra de ejecuciones y crea un **dataset** con esos casos. Luego corre experiments para comparar el grader contra tus calificaciones.
8.

### Exporta para cálculos avanzados (opcional)

Indicadores como el *lift* o el costo por tarea aprobada se calculan cómodamente en pandas.

```
runs = client.list_runs(project_name="mi-proyecto",
                        filter='has(tags, "loop2")')
# convertir a DataFrame y agrupar por metadata["tarea_id"]
```

 Los nombres exactos de los menús de LangSmith cambian con frecuencia. Si algo no aparece donde dice esta guía, búscalo en la documentación oficial (https://docs.langchain.com/langsmith).

## 25Ruta B: medir sin LangSmith

Paso a paso con tu propia base de datos y un dashboard

### Introducción y objetivo

**Objetivo:** guardar cada intento del agente como una fila en una tabla propia, calcular los indicadores con consultas SQL y graficarlos en un dashboard que controlas tú.

**Para qué se usa el resultado:** tener indicadores de negocio a la medida, mostrar un panel a cada cliente con solo sus datos, cumplir requisitos de privacidad y entender exactamente cómo se calcula cada número. Es la mejor ruta para *aprender qué hay detrás* de una plataforma como LangSmith.
Agente + grader**→ inserta fila →**Supabase (Postgres)**→ SQL →**Vistas de indicadores**→**Metabase (gráficos)

### Herramientas que necesitas

**Supabase**Base de datos Postgres administrada donde se guardan los intentos.
supabase.com (https://supabase.com)
**Librería `supabase` para Python**Para insertar filas desde el código del agente.
supabase.com/docs/reference/python (https://supabase.com/docs/reference/python/introduction)
**Metabase**Dashboards de código abierto; se conecta directo a Postgres.
metabase.com (https://www.metabase.com)
**Docker**Para correr Metabase en tu máquina o servidor.
docker.com (https://www.docker.com/products/docker-desktop/)
**Alternativa: Looker Studio**Gratis, si ya usas el ecosistema Google.
lookerstudio.google.com (https://lookerstudio.google.com)
**Alternativa: Grafana**Fuerte en series de tiempo y alertas.
grafana.com (https://grafana.com)

1.

### Crea el proyecto en Supabase

En supabase.com (https://supabase.com) crea un proyecto y copia la URL y la clave de servicio (solo para el backend, nunca en el frontend).

```
pip install -U supabase
export SUPABASE_URL="https://xxxx.supabase.co"
export SUPABASE_KEY="tu_service_role_key"
```

2.

### Crea la tabla de intentos

Una fila por intento. Esta tabla es el corazón de toda la medición. Ejecútala en el SQL Editor de Supabase.

```
create table intentos_agente (
  id uuid primary key default gen_random_uuid(),
  tarea_id text not null,
  cliente text,
  intento int not null,
  aprobado boolean,
  puntaje numeric,
  criterios_fallidos text[],
  feedback text,
  escalado boolean default false,
  latencia_ms int,
  tokens_entrada int,
  tokens_salida int,
  costo_usd numeric,
  version_agente text,          -- para comparar antes/después de un cambio
  creado_en timestamptz default now()
);
```

3.

### Inserta una fila desde el grader

Al final de cada intento, tu código mide la latencia y los tokens y guarda el veredicto.

```
import os, time
from supabase import create_client

sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_KEY"])

def registrar_intento(state, v, latencia_ms, uso, escalado=False):
    sb.table("intentos_agente").insert({
        "tarea_id": state["tarea_id"],
        "cliente": "cliente_x",
        "intento": state["intentos"],
        "aprobado": v.aprobado,
        "puntaje": v.puntaje,
        "criterios_fallidos": v.criterios_fallidos,
        "feedback": v.feedback,
        "escalado": escalado,
        "latencia_ms": latencia_ms,
        "tokens_entrada": uso["input_tokens"],
        "tokens_salida": uso["output_tokens"],
        "costo_usd": calcular_costo(uso),   # tokens x precio del modelo
        "version_agente": "v1.0",
    }).execute()
```

Los tokens los obtienes del `usage_metadata` de los mensajes del modelo. La latencia, midiendo el tiempo con `time.perf_counter()` antes y después de `agent.invoke`.
4.

### Crea una vista de resumen por tarea

Convierte “una fila por intento” en “una fila por tarea”, que es la base de casi todos los indicadores.

```
create view tareas_resumen as
select
  tarea_id, cliente, version_agente,
  min(creado_en)                            as fecha,
  bool_or(aprobado and intento = 1)         as aprobado_primer_intento,
  bool_or(aprobado)                         as aprobado_final,
  max(intento)                              as intentos,
  bool_or(escalado)                         as escalado,
  sum(costo_usd)                            as costo_total,
  sum(latencia_ms)                          as latencia_total_ms
from intentos_agente
group by tarea_id, cliente, version_agente;
```

5.

### Calcula los indicadores con SQL

```
-- Indicadores principales por día
select
  date_trunc('day', fecha)                               as dia,
  avg(aprobado_primer_intento::int)                      as first_pass_rate,
  avg(aprobado_final::int)                               as final_pass_rate,
  avg(aprobado_final::int) - avg(aprobado_primer_intento::int) as lift,
  avg(intentos)                                          as intentos_promedio,
  avg(escalado::int)                                     as escalation_rate,
  sum(costo_total) / nullif(sum(aprobado_final::int), 0) as costo_por_aprobada
from tareas_resumen
group by 1
order by 1;

-- Qué criterio falla más
select criterio, count(*) as fallos
from intentos_agente, unnest(criterios_fallidos) as criterio
group by criterio
order by fallos desc;
```

6.

### Agrega la revisión humana (validar al grader)

Una tabla donde una persona califica una muestra. Comparándola con el grader obtienes el acuerdo y los falsos aprobados.

```
create table revision_humana (
  tarea_id text,
  intento int,
  aprobado_humano boolean,
  revisor text,
  creado_en timestamptz default now()
);

select
  avg((i.aprobado = h.aprobado_humano)::int)                    as acuerdo,
  avg((i.aprobado and not h.aprobado_humano)::int)              as falsos_aprobados,
  avg((not i.aprobado and h.aprobado_humano)::int)              as falsos_rechazos
from intentos_agente i
join revision_humana h using (tarea_id, intento);
```

7.

### Instala Metabase y conéctalo a Supabase

```
docker run -d -p 3000:3000 --name metabase metabase/metabase
```

Abre `http://localhost:3000`, crea tu usuario y agrega una base de datos tipo **PostgreSQL** con los datos de conexión de Supabase (en la configuración de la base de datos del proyecto). Usa preferiblemente un usuario de *solo lectura*.
8.

### Arma el dashboard

  - Crea una “pregunta” en Metabase por cada consulta SQL del paso 5.
  - Gráfico de líneas: first-pass rate y final pass rate por día.
  - Gráfico de barras: fallos por criterio.
  - Tarjetas numéricas: escalation rate, costo por tarea aprobada, acuerdo con humanos.
  - Agrega un filtro por `cliente` y por `version_agente` para comparar antes y después de cada cambio.

 **Lo que aprendes con esta ruta:** que un “indicador” no es más que una consulta sobre datos que tú decidiste guardar. LangSmith hace lo mismo por debajo; aquí lo ves y lo controlas.
Parte VI · Costos y optimización

## 26Valor agregado: medir vs. no medir

Cuánto cuesta el proceso, de qué se compone y qué se gana al medirlo

### Introducción y objetivo

**Objetivo:** convertir los indicadores de las partes anteriores en dinero. Saber cuánto cuesta cada tarea *bien resuelta* y qué palanca lo baja sin perder calidad.

**Para qué se usa el resultado:** decidir qué optimizar primero, demostrar con datos el ahorro de cada cambio, cotizar a clientes con margen real y detectar sobrecostos antes de que lleguen a la factura.
 **Idea central:** si mides, el costo se vuelve una decisión. Si no mides, pagas a ciegas. El valor para un AI engineer no está en el gasto en tokens; está en saber *dónde* se va el dinero y qué cambio lo reduce.
 **Importante:** todos los números de esta parte son **hipotéticos**. Sirven para enseñar el método, no son resultados reales ni precios vigentes de ningún proveedor. Recalcula todo con tus datos y los precios actuales de tu modelo.

### La fórmula del costo

Costo mensual = Tareas × [ Intentos × (Costo agente + Costo grader) + Tasa de escalación × Costo humano ]

| Variable | Lenguaje natural | De dónde sale | Cómo se baja |
|---|---|---|---|
| **Tareas** | Cuántas consultas llegan al mes | `count(tarea_id)` | No se baja: es el negocio |
| **Intentos** | Cuántas veces repite el trabajo cada tarea | `intentos` en `tareas_resumen` | Subir el first-pass rate |
| **Costo agente** | Lo que cuesta una vuelta del Loop 1 | Tokens de entrada y salida × precio | Recortar contexto, usar caché, modelo más barato donde alcance |
| **Costo grader** | Lo que cuesta el revisor | `costo_grader_usd` | Código en lugar de LLM, juez barato, cortocircuito |
| **Tasa de escalación** | % de tareas que termina una persona | `escalado` | Agregar la tool que falta, mejor feedback |
| **Costo humano** | Lo que cuesta que una persona la resuelva | Parámetro tuyo: tiempo × tarifa | No lo controla el agente, pero sí cuántas veces se activa |

En los cálculos de esta parte usamos un costo humano de **$2,50 por tarea escalada** (unos 5 minutos de un asesor a $30 por hora, valor hipotético).

### Qué cuesta cada ruta de medición

|  | Ruta A · LangSmith | Ruta B · Supabase + Metabase |
|---|---|---|
| Pago directo | Suscripción según volumen de trazas | Hosting de la base y de Metabase (bajo) |
| Tiempo de ingeniería | Bajo | Medio (tablas, inserciones, SQL) |
| Cómo crece el costo | Más tráfico = más trazas pagadas | Casi plano; crece el almacenamiento |
| Mejor para | Empezar y depurar | Escalar a muchos clientes |

Los precios de LangSmith cambian: revisa su página de precios antes de decidir. En volúmenes altos la Ruta B suele salir más barata, pero cuesta más horas al inicio.

### Medir vs. no medir

| Sin medir | Midiendo |
|---|---|
| Los reintentos ocultos inflan la factura sin que lo notes | Sabes exactamente dónde se va cada peso |
| Cambias el modelo “porque sí” y no sabes si empeoró | Comparas versiones con datos (`version_agente`) |
| El grader puede aprobar errores que llegan al cliente | Mides los falsos aprobados y los corriges |
| Cotizas al cliente adivinando | Cotizas con el margen real por tarea resuelta |
| No puedes demostrar ROI | “Cuesta $0,15 frente a 6 minutos de un asesor” |

 **Valor comercial:** con el costo por tarea resuelta puedes vender por resultado (“cobro por consulta resuelta”) con margen controlado y mostrarle al cliente cuánto ahorra frente al proceso manual.

### Las palancas de ahorro y el indicador que las señala

| Lo que muestra el indicador | Palanca de ahorro |
|---|---|
| First-pass bajo | Mejorar prompt o tools. Cada punto que sube elimina reintentos |
| Un criterio concentra los fallos | Arreglar solo ese: es el mayor ahorro por esfuerzo |
| El 3.er reintento casi nunca aprueba | Bajar `max_retries` y escalar antes |
| Tareas simples con first-pass alto | **Model routing:** modelo barato para lo fácil, potente solo para lo difícil |
| Grader LLM caro en criterios objetivos | Cambiarlo por chequeos en código |
| Muchos tokens de entrada | Recortar contexto y resultados de tools; usar prompt caching |
| Escalation rate alto | Agregar la tool que falta: una persona cuesta más que muchos intentos |

## 27Método para bajar el costo, paso a paso

El mismo proceso se repite en cada mejora de costo

La regla: **no se optimiza por intuición**. Cada mejora sigue estos cinco pasos, y cada paso usa datos de la tabla `intentos_agente` que creamos en la Ruta B (o las trazas y feedback de la Ruta A).

1.

### Fijar la línea base (baseline)

Antes de cambiar nada, calcula cuánto cuesta hoy una tarea. Sin esta foto inicial no puedes demostrar el ahorro. Aquí aparece el parámetro del costo humano.

```
select version_agente,
       count(*)                                   as tareas,
       avg(intentos)                              as intentos_prom,
       avg(escalado::int)                         as escalation_rate,
       sum(costo_total) / count(*)                as costo_ia_por_tarea,
       sum(costo_total) / count(*)
         + avg(escalado::int) * 2.50              as costo_total_por_tarea
from tareas_resumen
where fecha >= now() - interval '30 days'
group by version_agente;
```

2.

### Encontrar dónde se concentra el costo (Pareto)

Parte el costo por criterio fallido, por tipo de tarea, por componente (agente, grader, humano) o por tamaño de contexto. Casi siempre una o dos causas explican la mayor parte. Ahí se ataca primero.
3.

### Formular la causa raíz leyendo trazas reales

Abre al menos 20 casos que fallaron o que costaron más y busca el patrón. Una hipótesis buena es concreta y comprobable: “el modelo no consulta un dato porque la tool no se lo dice”.
4.

### Intervenir con un solo cambio y versionarlo

Cambia una cosa y guarda la versión (`version_agente = 'v1.1'`). Si cambias varias a la vez, no sabrás cuál produjo el ahorro.
5.

### Verificar calidad y cuantificar el ahorro

Primero corre el dataset de casos de prueba para confirmar que la calidad no bajó. Después deja correr la versión nueva una o dos semanas y compara contra la línea base. El ahorro cuenta solo si la calidad se mantiene o mejora.

### Cómo se mueve un número: causa y efecto

Conviene entender algo: **ningún número de calidad o costo se cambia directamente**. No existe un lugar donde escribir “first-pass = 82 %”. Lo que se hace es cambiar una causa y medir cómo reaccionan los demás números en cadena.
Cambio en una palanca**→**sube el first-pass**→**bajan los intentos**→**baja la escalación**→**baja el costo por tarea**→**baja el costo mensual

| Tipo de número | En palabras simples | Ejemplos | Cómo se cambia |
|---|---|---|---|
| **Palanca** | Algo que tú modificas directamente | Prompt, descripción de una tool, modelo, tamaño del contexto, tipo de grader, `max_retries` | Editas, versionas y publicas |
| **Resultado** | La consecuencia de las palancas: no se ordena, se logra | First-pass rate, intentos, escalation rate, acuerdo con humanos, falsos aprobados | Cambias la palanca correcta y mides |
| **Calculado** | Sale de una fórmula con los anteriores | Costo por tarea, costo mensual | No se toca: se recalcula solo |

 **Una trampa común:** ahorrar tokens a costa de calidad. Si el costo de IA baja pero sube la tasa de escalación, el costo total sube, porque cada tarea escalada cuesta mucho más que un intento. Por eso medimos el costo *total*, no solo el de IA.

## 28Orden recomendado para optimizar el costo

Qué palanca atacar primero

1. **Calidad primero (first-pass y escalación).** Es la palanca de mayor impacto cuando los humanos pesan tanto, y mejora la experiencia del cliente.
2. **Revisor (grader).** Pasar a código lo objetivo es barato de implementar y sube la precisión.
3. **Tokens (contexto y caché).** Ahorro seguro si verificas la calidad con el dataset.
4. **Routing de modelos al final.** Necesita datos maduros por tipo de tarea y alarmas de reversa, porque es la palanca con más riesgo de degradar la calidad.

Parte VII · Poner todo junto y cierre

## 29La supervisión humana cabe en cada loop

Automatizar no es quitar a las personas: es ponerlas donde su criterio más importa

 **Qué viene de la charla y qué agrego yo:** la diapositiva dice que la revisión humana aporta donde importan el criterio, el contexto, el riesgo o el gusto, y que puede entrar en cualquiera de los cuatro loops: antes de llamadas a herramientas sensibles, como revisor o verificador, sobre los resultados del flujo y al revisar cambios al arnés. El dibujo muestra una compuerta de aprobación (sí o no) entre el paso 1 y el paso 2. La clasificación por riesgo, los pasos de implementación y los consejos son criterios de ingeniería que agrego yo.

### La compuerta de aprobación

**Paso 1** → **Aprobación humana** (sí o no) → si es sí → **Paso 2**; si es no → se corrige, se edita o se detiene

En palabras simples: el agente avanza solo hasta un punto delicado, se detiene y espera a que una persona diga “sí, sigue” o “no”. Después continúa.

Término técnico: *human-in-the-loop*: pausa del flujo (*interrupt*) hasta recibir una decisión humana (aprobar, editar o rechazar). Al reanudarse puede contar como una ejecución aparte en la plataforma, así que revisa cómo se factura.

### Los cuatro puntos, uno por loop

| Punto de la diapositiva | Loop | En palabras simples | Término técnico |
|---|---|---|---|
| [01] Antes de llamadas a herramientas sensibles | 1 | Una persona aprueba antes de que el agente haga algo delicado | Pausa antes de una herramienta de acción (*interrupt before tool call*) |
| [02] Como revisor o verificador | 2 | Una persona califica cuando el revisor automático no está seguro o en una muestra | Humano como *grader*, escalación y calibración |
| [03] Sobre los artefactos o resultados del flujo | 3 | Una persona mira lo que produjo el flujo antes de que se aplique | Aprobación antes del *system update* |
| [04] Revisando cambios al arnés | 4 | Una persona aprueba el cambio que propone el analista antes de activarlo | Aprobación humana de *harness changes*, más *canary* |

### Cuándo poner a una persona

| Criterio | Pregunta para decidir |
|---|---|
| Juicio | ¿Hace falta valorar algo que no se puede comprobar con una regla? |
| Contexto | ¿Depende de algo que el agente no sabe? |
| Riesgo | ¿Un error cuesta dinero, reputación o es irreversible? |
| Gusto | ¿Importa una preferencia de marca o de estilo? |

### Clasifica las acciones por riesgo

| Tipo de acción | Qué hacer |
|---|---|
| Solo leer | Automático; se registra en la traza |
| Escribir algo reversible | Automático con revisión de una muestra |
| Comunicar hacia afuera | Aprobación humana, al menos al inicio |
| Irreversible o con dinero | Aprobación humana obligatoria |

### Cómo implementarlo, paso a paso

1. **Lista las acciones de tu agente** y clasifícalas con la tabla anterior.
2. **Pon una pausa antes de las acciones de riesgo alto**. En LangGraph se hace con una interrupción que espera la respuesta humana (confirma el nombre exacto en la documentación vigente).
3. **Muestra a la persona lo necesario para decidir:** la acción propuesta, los datos en que se basa y tres opciones: aprobar, editar o rechazar con un motivo.
4. **Define cuándo interviene como revisor:** baja certeza del revisor automático, casos nuevos, casos de alto valor y una muestra aleatoria.
5. **Deja los resultados del flujo en una cola de revisión** antes de aplicarlos en el sistema real.
6. **Exige aprobación para los cambios del arnés:** el analista propone, la prueba de regresión valida y una persona decide.
7. **Guarda cada decisión** (quién, qué y por qué). Esas decisiones son datos para el Loop 4.

```
create table aprobaciones_humanas (
  id uuid primary key default gen_random_uuid(),
  caso_id text,
  agente_id text,
  accion text,                  -- nombre de la acción sensible
  decision text check (decision in ('aprobar', 'editar', 'rechazar')),
  motivo text,
  aprobador text,
  segundos_en_cola int,         -- cuánto esperó el caso a una persona
  creado_en timestamptz default now()
);

-- por tipo de acción: ¿se puede pasar a automático?
select accion, count(*) as casos,
       avg((decision = 'aprobar')::int) as tasa_aprobacion,
       avg(segundos_en_cola) as espera_prom
from aprobaciones_humanas
group by accion order by casos desc;
```

### Cómo hacerlo sin que frene el trabajo

- **Mide la tasa de aprobación por tipo de acción.** Si una persona aprueba casi siempre un tipo sin cambios, pásalo a automático y revisa solo una muestra. Define tú el umbral.
- **Pon un tiempo máximo de espera** y decide qué pasa si nadie responde: escalar a otra persona o no ejecutar.
- **Asigna un responsable** a cada cola. Una cola sin dueño no la revisa nadie.
- **Evita la fatiga de aprobación:** con cientos de aprobaciones al día se termina aprobando todo. Menos aprobaciones, pero con más contexto, funcionan mejor.
- **Las decisiones alimentan al Loop 4:** los rechazos y las ediciones muestran dónde falla el agente y dónde el revisor no ve los errores.

## 30Poner todo junto: la ventaja está en los loops que construyes

Qué significa que los agentes se acumulan (*compound*) y cómo construir los loops en la práctica

 **Qué viene de la charla y qué agrego yo:** la diapositiva final dice que la ingeniería de loops es la forma en que los agentes se acumulan (*compound*), y que la ventaja no está solo en el agente que construyes sino en los loops que construyes a su alrededor. Resume los cuatro loops en una frase cada uno. El orden de construcción, las etapas, la lista de verificación y el argumento comercial son criterios míos.

### La idea central

En palabras simples: dos empresas pueden usar el mismo modelo y el mismo agente. Gana la que tiene mejor revisión, mejor automatización y mejor forma de aprender de sus errores. “*Compound*” quiere decir que las mejoras se acumulan y se multiplican, como el interés compuesto.

Término técnico: *loop engineering*: diseñar los ciclos (de trabajo, de verificación, de eventos y de mejora) que rodean al agente, para que su calidad, su escala y su rendimiento mejoren con el uso.

### Los cuatro loops, una frase cada uno

| Loop | Frase de la charla | En palabras simples | Si falta |
|---|---|---|---|
| 1 · Agent loop | Hace el trabajo | El empleado que trabaja | No hay agente |
| 2 · Verification loop | Mejora la calidad | El supervisor que revisa antes de entregar | Los errores llegan al cliente |
| 3 · Event-driven loop | Escala la ejecución | El despertador que lo pone a trabajar solo y a toda hora | Alguien tiene que iniciar cada tarea a mano |
| 4 · Hill climbing loop | Mejora el sistema con el tiempo | El jefe que revisa el historial y ajusta cómo se trabaja | El sistema rinde igual hoy que dentro de un año |

La diferencia entre el 2 y el 4: el Loop 2 mejora *este* resultado; el Loop 4 mejora *todos los resultados futuros*.

### Por qué importa construir los loops

- **Un agente suelto es fácil de copiar.** Un agente rodeado de revisión, automatización y mejora continua, con sus propios datos de qué falla y qué funciona, es mucho más difícil de igualar.
- **La calidad se mantiene:** el revisor y las trazas detectan cuando algo se degrada.
- **El trabajo escala:** los eventos hacen que el agente trabaje sin que nadie lo inicie.
- **El costo baja con el tiempo:** el Loop 4 encuentra reintentos, herramientas pesadas y modelos mal asignados.

### Cómo construirlos en la práctica: etapas

| Etapa | Qué construyes | Señal de que está lista | Qué no hacer todavía |
|---|---|---|---|
| 1 · El agente y las trazas | Loop 1 con 2 a 5 herramientas y el registro de trazas activado | El agente resuelve casos reales y cada intento queda guardado | Agregar más herramientas o más agentes |
| 2 · El revisor | Loop 2 con una rúbrica de 3 a 5 criterios verificables y un tope de reintentos | Los falsos aprobados son bajos en una muestra revisada por personas | Mejorar el prompt a ciegas |
| 3 · La medición | Indicadores de las Partes V y VI y una muestra humana | Sabes tu primer intento, tus reintentos, tu costo por tarea y tus escalaciones | Conectar eventos |
| 4 · Los eventos | Loop 3 con receptor, validación y frenos (tope de costo) | Los eventos entran solos y los frenos funcionan | Automatizar la mejora |
| 5 · Una mejora a mano | Leer trazas, elegir un patrón, cambiar una pieza, probar y medir | Un ciclo completo mejoró una métrica | Un analista automático |
| 6 · El Loop 4 automático | Analista independiente, disparador, regresión y aprobación humana | Sus propuestas se aceptan y mejoran el sistema | Aprobar cambios sin una persona |
| 7 · Compartir y supervisar | Arnés compartido entre agentes y aprobación humana en los puntos de riesgo | Un cambio compartido mejora a varios agentes sin empeorar a ninguno | Compartir piezas entre agentes con criterios muy distintos |

### Lista de verificación: ¿mi sistema ya tiene este loop?

| Loop | Pregunta | Si la respuesta es no |
|---|---|---|
| 1 | ¿Mi agente decide qué herramienta usar y repite hasta terminar, y guardo la traza de cada corrida? | Construye el agente y activa el registro de trazas |
| 2 | ¿Algo o alguien verifica el resultado con criterios claros antes de entregarlo? | Escribe la rúbrica y agrega un revisor con tope de reintentos |
| 3 | ¿El agente arranca solo ante un evento, con validación y tope de costo? | Agrega el receptor y los frenos |
| 4 | ¿Reviso las trazas con regularidad y cambio una pieza con una prueba antes de activarla? | Empieza con un ciclo manual semanal |
| Humano | ¿Hay una persona antes de las acciones de riesgo alto y en los cambios al arnés? | Clasifica las acciones y pon las compuertas de aprobación (sección 29) |

### Reglas para recordar

- **Un loop a la vez.** Construirlos todos de golpe suele costar más de lo que aporta. Agrega el siguiente cuando el anterior ya funciona y los datos muestran que hace falta.
- **Mide antes de automatizar.** Sin trazas ni una señal de calidad, el Loop 4 no tiene qué optimizar.
- **Cambia una sola cosa por ciclo** y pruébala antes de activarla.
- **Deja a una persona donde hay riesgo** y en los cambios al arnés.
- **Mantén el ancla:** verificaciones en código y personas calificando una muestra.
- **Calcula el costo de cada loop:** cada capa extra cuesta; que su ahorro o su valor lo justifique.

## 31LangChain, LangGraph y LangSmith

Qué hace cada pieza y cuándo usarla

| Pieza | Rol | Úsala cuando |
|---|---|---|
| **LangChain** | Construye el agente: modelo, tools, prompt y loop (Loop 1). | Quieres un agente funcionando rápido. |
| **LangGraph** | Grafos con estado; aquí vive el Loop 2. | Necesitas reintentos, aprobaciones, varios agentes o memoria persistente. |
| **LangSmith** | Trazas, feedback, datasets y monitoreo. | Quieres depurar y medir sin montar infraestructura (Ruta A). |
| **Supabase + Metabase** | Tu propia capa de datos e indicadores. | Quieres control, paneles para clientes o privacidad (Ruta B). |

## 32Registro de versiones

| Versión | Fecha | Cambios |
|---|---|---|
| 1.0 | 3 de noviembre de 2026 | Primera versión: Loop 1, glosario, paso a paso y variables. |
| 1.1 | 4 de noviembre de 2026 | Sección “Por qué estamos haciendo esto”, Loop 2 (verificación), indicadores, comparativo y pasos a paso con LangSmith y sin LangSmith. |
| 1.2 | 4 de noviembre de 2026 | Parte de costos (hoy Parte VI): fórmula, valor de medir vs. no medir, método de optimización y cuatro ejemplos con números hipotéticos (antes y después, con el detalle de cada paso). |
| 1.3 | 4 de noviembre de 2026 | Cada número de los bloques antes/después de los cuatro ejemplos tiene ahora su apartado “Proceso para cambiar”: qué significa en palabras simples, su término técnico, qué se hizo, la lógica y cómo comprobarlo. Nueva sección sobre cómo se mueve un número (palanca, resultado y calculado). |
| 1.4 | 4 de noviembre de 2026 | Cada apartado “Proceso para cambiar” incluye ahora “Cómo lo hice, por dentro”: el cambio real en el código (antes y después), lo que ve el modelo en cada vuelta, las consultas SQL y los cálculos paso a paso. |
| 1.5 | 4 de noviembre de 2026 | Cada “Cómo lo hice, por dentro” empieza con “La historia en palabras simples”: qué se veía, qué pasaba por dentro, qué pieza se editó (tool, agente, grader, prompt, caché) y por qué cambió el número. Archivo con versión y fecha en el nombre. |
| 1.6 | 4 de noviembre de 2026 | Planteamiento de partida: cada ejemplo abre con “Planteamiento: el contexto de partida” (negocio, por qué el diseño original tenía un hueco, tabla de piezas y lección) y cada historia de indicador empieza con la fila morada “El planteamiento de partida” (por qué la tool tuvo que llamar a administración y por qué se editó el system prompt). |
| 1.7 | 4 de noviembre de 2026 | Ejemplo 2: nueva sección con los parámetros de un modelo potente vs. uno débil (tamaño, razonamiento, instrucciones, tools, contexto, latencia, precio), el comparativo medido en el ejercicio, cómo identificarlos en 5 pasos, y su relación con el Loop (el verification loop absorbe la diferencia) y con LangSmith/Ruta B. |
| 1.8 | 6 de noviembre de 2026 | Nueva Parte III, Loop 3 (event-driven loop): concepto, objetivo, nombre técnico, qué pasaría sin él, los cuatro tipos de disparador de la diapositiva, doce componentes explicados uno por uno (palabras simples, término técnico, para qué sirve, qué pasaría sin él, qué información da), flujo paso a paso, indicadores nuevos, medición con y sin LangSmith, opciones de conexión y riesgos. Las partes siguientes se renumeran (Medir pasa a IV, Costos a V, Cierre a VI). |
| 1.9 | 7 de noviembre de 2026 | Nueva Parte IV, Loop 4 (hill climbing loop): concepto, hill climbing, arnés del agente, sincronización con los otros loops, cuándo usarlo y qué combinaciones de loops tienen sentido, once componentes, flujo paso a paso, indicadores, medición y riesgos, y tres ejemplos (A: encontrar la causa en las trazas; B: descartar un cambio que empeora; C: mejorar al grader). Corrección en el Loop 3: el “system update” se lee ahora como el resultado aplicado en el sistema real; la mejora del agente pasa al Loop 4. Las partes siguientes se renumeran (Medir pasa a V, Costos a VI, Cierre a VII). |
| 1.10 | 7 de noviembre de 2026 | Parte IV, nueva sección 16: qué dispara el Loop 4 (por tiempo, por volumen y por alerta, cada uno en detalle y cómo combinarlos), dos aclaraciones (el Loop 4 no necesita al Loop 3; Loop 4 sobre Loop 3 sin Loop 2 es débil) y tres ajustes para que funcione bien (tamaño de muestra, calidad y costo, una sola pieza por ciclo). Las secciones siguientes suben un número. |
| 1.11 | 7 de noviembre de 2026 | Parte IV, nueva sección 17: quién es quién. Qué agente o rol le corresponde a cada loop, su tarea y su objetivo (cuatro loops, tres roles con agente), por qué el analista del Loop 4 debe ser independiente del ejecutor y del revisor, las cuatro separaciones más la condición de solo lectura, y cómo empezar con un analista manual. Las secciones siguientes suben un número. |
| 1.12 | 7 de noviembre de 2026 | Parte IV, nueva sección 18: qué debe mirar el agente analista. 28 parámetros y patrones en seis grupos (calidad, costo, proceso, patrones en los datos, señales de usuarios y salud del ciclo), cada uno con qué significa el resultado, para qué se usa, qué hacer, ejemplo y cómo mejorarlo; tabla de decisiones y los siete parámetros para empezar. Las secciones siguientes suben un número. |
| 1.13 | 7 de noviembre de 2026 | Sección 17: nuevo apartado “¿Cada agente interno necesita sus propios cuatro loops? Vigilancia mínima”: qué loops tiene el revisor y el analista, por qué confiar al 100 % tampoco sirve, qué vigilar y con qué, cuándo sí agregar más capas y la regla del ancla (verificaciones en código y personas). |
| 1.14 | 7 de noviembre de 2026 | Parte IV, nueva sección 19: cuándo compartir loops entre agentes. Qué se comparte y qué no loop por loop, cuándo conviene y cuándo no, cómo se comparte paso a paso, cómo ahorra costos (cálculo con las trazas y ejemplo hipotético) y tips importantes. Las secciones siguientes suben un número. |
| 1.15 | 7 de noviembre de 2026 | Sección 19 ampliada: cómo funciona y cómo se guarda la traza cuando varios agentes comparten componentes (trazas padre–hijo, campos, Ruta A y Ruta B con SQL), dos niveles de análisis, riesgo de que los agentes se parezcan, piezas compartidas y propias, dónde dejar clara esa definición (configuración versionada, traza, registro de dependencias), cómo usar la traza global para optimizar costos y procesos (consultas y ejemplo hipotético) y diez tips adicionales. |
| 1.16 | 7 de noviembre de 2026 | Arnés compartido: nota en la sección 13 (el arnés puede tener piezas compartidas y propias) y nuevo apartado en la sección 19 con qué piezas se comparten, beneficios, cómo se optimizan los procesos, ejemplo hipotético de mantenimiento, el costo de compartir y tres tips más. |
| 1.16 · solo teoría | 7 de noviembre de 2026 | Versión para el proyecto de la oficina agéntica: se quitaron los ejemplos aplicados (el caso de un negocio concreto, los tres ejemplos del Loop 4 y los cuatro de reducción de costos) y se conservó la teoría. Las filas anteriores describen el documento original. |
| 1.17 | 7 de noviembre de 2026 | Parte VII ampliada: nueva sección sobre la supervisión humana en cada loop (compuerta de aprobación, un punto por loop, cuándo poner a una persona, clasificación de acciones por riesgo, implementación y cómo evitar la fatiga de aprobación) y nueva sección «Poner todo junto» (qué significa que los agentes se acumulan, los cuatro loops en una frase, por qué importa construirlos, siete etapas de construcción, lista de verificación y reglas). Nota de cierre en la Parte 0. Las secciones siguientes se renumeran. |
| 1.17 · solo teoría | 7 de noviembre de 2026 | Versión para el proyecto de la oficina agéntica: se quitaron los ejemplos aplicados (el caso de un negocio concreto, los tres ejemplos del Loop 4 y los cuatro de reducción de costos; y en la Parte VII, las columnas de ejemplo, el argumento comercial y los nombres de herramientas de un negocio) y se conservó la teoría. Las filas anteriores describen el documento original. |

Guía de Loop Engineering · Versión 1.17 · 7 de noviembre de 2026   ↑ Índice

## Qué se omitió de la versión original

Esta es la versión de **solo teoría** para el proyecto. Del documento original se quitó:

- La sección de ejemplo aplicado a un negocio concreto (un agente de cotizaciones para una inmobiliaria conectado a un ERP) y el apartado de ejemplo del Loop 2.
- Los **tres ejemplos del Loop 4 en acción** y los **cuatro ejemplos de reducción de costos**, con sus cifras y sus historias paso a paso.
- En la Parte VII (secciones 29 y 30): las columnas «Ejemplo en Minus» y «Ejemplo» de las tablas, el punto «Para Minus» (argumento comercial) y los nombres de acciones de un negocio concreto en el SQL, que ahora es genérico.
- Las columnas de ejemplo de ese negocio en las tablas, los ejemplos sueltos que dependían de ese caso (cotizaciones con administración, inmuebles, arrendamientos) y las referencias a los ejemplos quitados.
- Los nombres de personas, de proyectos y de empresas usados como ejemplo, y los próximos pasos personales del cierre.
- El resumen comparativo de los cuatro ejemplos: se conservó solo el **orden recomendado para optimizar el costo**.

Se conservaron los ejemplos generales que no dependen de ese caso (por ejemplo, un CRM que avisa de un lead nuevo, o los ejemplos hipotéticos sobre compartir loops entre agentes), y el código de muestra, reescrito con un dominio genérico. Las secciones se renumeraron (de 37 a 32).

El original con ejemplos sigue en la carpeta de descargas de Juanse y no está en el proyecto.
