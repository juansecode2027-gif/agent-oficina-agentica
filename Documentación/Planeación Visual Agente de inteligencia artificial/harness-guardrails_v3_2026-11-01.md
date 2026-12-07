> Versión en Markdown de `Planeación Visual Agente de inteligencia artificial/harness-guardrails_v3_2026-11-01.html`, para que los agentes la lean con menos tokens. El HTML sigue siendo el original: si cambia, se regenera este archivo.

↑ Índice

 Harness · Agentes de IAVersión 3 · 1 de noviembre de 2026

# Guardrails en el Harness

Qué son, a qué parte del agente pertenecen, cómo se configuran y qué pasa si no los usas.

## 1¿Qué es un guardrail de fin de loop?

Es una verificación que se ejecuta cuando el agente ya terminó su razonamiento y sus herramientas, justo **antes de entregar la respuesta final** al usuario o a otro sistema. También se le llama *output guardrail*.

Si la verificación falla, la respuesta se **bloquea**, se **corrige** o se **reintenta**.

## 2¿Al loop o al harness? El concepto

### El loop

Es solo el mecanismo: el modelo razona, llama una herramienta, recibe el resultado y repite hasta terminar. No sabe de reglas.

### El harness

Es todo lo que rodea al modelo: el loop, las herramientas, la gestión de contexto, los permisos, la memoria y los guardrails.
 **Concepto** Los guardrails son la **capa de control y seguridad del harness**. No son parte del loop: se enganchan a él en puntos concretos, normalmente como *hooks* o *middleware*. El concepto clave es **enforcement en tiempo de ejecución**: reglas que se aplican en vivo sin depender de que el modelo se porte bien.

## 3Puntos de enganche de los guardrails

| Punto | Guardrail | Ejemplo |
|---|---|---|
| Antes del loop | Input guardrail | Detectar prompt injection, temas fuera de alcance |
| Dentro del loop (antes y después de cada tool) | Tool guardrail y permisos | Validar parámetros, bloquear acciones destructivas |
| Al final del loop | Output guardrail | Validar formato, PII, groundedness |
| Condiciones de parada | Control del loop | Máximo de iteraciones, presupuesto, timeout |

## 4Tipos de guardrail

Este es el mapa central: cada tipo protege una parte distinta del agente. Un harness maduro combina varios.

### Por lo que protegen

Entrada

#### Input

**Protege:** lo que entra al agente.

**Ejemplos:** prompt injection, temas fuera de alcance, mensajes maliciosos.

Acción

#### Tool / acción

**Protege:** lo que el agente hace.

**Ejemplos:** permisos, validar parámetros, aprobación humana antes de escribir o borrar.

Salida

#### Output

**Protege:** lo que sale hacia el usuario o sistema.

**Ejemplos:** formato válido, PII, groundedness (citas a fuentes).

Recursos

#### Control del loop

**Protege:** tiempo y costo.

**Ejemplos:** máximo de pasos, presupuesto de tokens, timeout, reintentos.

Política

#### Contenido / política

**Protege:** tono y legalidad.

**Ejemplos:** temas prohibidos, lenguaje inapropiado, límites legales.

Datos

#### Datos / acceso

**Protege:** quién ve qué.

**Ejemplos:** aislar la información entre clientes o usuarios.

### Por cómo se implementan

| Método | Qué es | Ventajas | Desventajas |
|---|---|---|---|
| **Determinísticos** | Regex, esquemas, listas de bloqueo | Rápidos, baratos, predecibles | Rígidos: no entienden contexto |
| **Basados en modelo** | LLM-juez o clasificador | Flexibles, entienden matices | Más lentos y costosos, pueden fallar |
| **Humanos (human-in-the-loop)** | Una persona aprueba antes de ejecutar | Máxima seguridad en lo crítico | Lentos, no escalan |

 **Los que más pesan en agentes sobre ERP**

- **Tool / acción:** qué puede escribir el agente.
- **Datos / acceso:** no mezclar información de clientes.
- **Output:** no inventar cifras.

## 5Cuándo configurarlos

No al final del proyecto. Se van sumando por etapas:

1. **Diseño**Antes de escribir el agente, define qué es un error grave: lo que no puede pasar jamás.
2. **Prototipo**Solo lo básico: límites del loop y permisos de herramientas.
3. **Antes de dar acceso a datos o sistemas reales**Aquí entran los guardrails de input, tools y output.
4. **Antes de producción**Calibra los umbrales con tus evals.
5. **En producción**Ajusta con los bloqueos reales que vayas registrando.

 **Regla de oro** El guardrail debe existir **antes** que el permiso que protege. Si el agente ya puede escribir en el ERP, el guardrail de escritura ya debió estar puesto.

## 6Qué tener en cuenta al configurarlos

| Factor | Pregunta clave |
|---|---|
| **Costo del error** | ¿Cuánto duele equivocarse? Define qué tan estricto es cada guardrail. |
| **Latencia** | Cada verificación suma tiempo; un LLM-juez suma bastante. |
| **Costo** | Un juez por cada respuesta puede duplicar el gasto de tokens. |
| **Falsos positivos** | ¿Estoy bloqueando respuestas buenas y frustrando al usuario? |
| **Falsos negativos** | ¿Estoy dejando pasar lo malo? |
| **Fallback** | ¿Qué responde el agente al bloquearse: reintentar, pedir aclaración o escalar a un humano? |
| **Reversibilidad** | Las acciones que no se pueden deshacer necesitan aprobación humana. |
| **Datos del cliente** | ¿Qué es sensible según su industria y normativa (en Colombia, la ley de protección de datos)? |

## 7Paso a paso cronológico: cómo crear un guardrail

Sigue este orden. Cada paso indica qué haces, con qué herramienta y qué debes tener al terminar.

1

### Definir los riesgos y las líneas rojas

  **Qué haces:** Lista qué no puede pasar jamás (borrar datos, filtrar PII, inventar cifras, mezclar clientes) y ordénalo por costo del error. **Herramienta:** Matriz de riesgos en una hoja de cálculo o documento; reunión con el cliente y su equipo legal o de TI. **Entregable:** Lista priorizada de riesgos, cada uno con su gravedad.

2

### Mapear el flujo y los puntos de enganche

  **Qué haces:** Dibuja el recorrido del agente (entrada, loop, herramientas, salida) y revisa qué hooks o puntos de intercepción ofrece tu harness. **Herramienta:** Diagrama (pizarra, Mermaid) y la documentación de hooks de tu framework. **Entregable:** Mapa con los puntos donde se puede interceptar: input, antes y después de cada tool, output y parada.

3

### Asignar un tipo de guardrail a cada riesgo

  **Qué haces:** Para cada riesgo del paso 1, elige el tipo que lo cubre (input, tool/acción, output, control del loop, política o datos/acceso). **Herramienta:** La tabla de tipos de la sección 4. **Entregable:** Tabla "riesgo → tipo de guardrail → punto de enganche".

4

### Elegir el método: de lo barato a lo caro

  **Qué haces:** Empieza con reglas determinísticas; usa un modelo solo donde las reglas no alcanzan; reserva al humano para lo crítico o irreversible. **Herramienta:** Regex y listas de bloqueo; JSON Schema o Pydantic para validar formato; Microsoft Presidio para PII; LLM-juez o Llama Guard para contenido y matices; aprobación humana para acciones críticas. **Entregable:** Decisión por guardrail: método, umbral y qué pasa al fallar.

5

### Implementar el guardrail en el harness

  **Qué haces:** Escribe la función de verificación y engánchala en el punto elegido (hook, middleware o decorador). **Herramienta:** Según tu stack: hooks del Claude Agent SDK, guardrails del OpenAI Agents SDK, NeMo Guardrails, Guardrails AI o LLM Guard (ver sección 8). **Entregable:** Guardrail funcionando en local, con un ejemplo que se bloquea y otro que pasa (ver el ejemplo de la sección 9).

6

### Definir el fallback

  **Qué haces:** Decide qué ocurre al bloquear: devolver un mensaje claro al agente para que corrija, reintentar con límite, o escalar a un humano. **Herramienta:** La lógica de respuesta de tu hook (por ejemplo, deny con motivo) y un canal de escalamiento (correo, Slack, cola de revisión). **Entregable:** Comportamiento definido para cada tipo de fallo; nunca un bloqueo silencioso.

7

### Probar con casos buenos y malos

  **Qué haces:** Arma un conjunto de casos que deben pasar y casos que deben bloquearse (incluidos ataques). Mide falsos positivos y falsos negativos. **Herramienta:** Tu dataset de evals y un corredor de pruebas (por ejemplo pytest). **Entregable:** Tasas de falsos positivos y negativos, y umbrales ajustados.

8

### Desplegar con registro y trazabilidad

  **Qué haces:** Registra cada decisión del guardrail: qué se evaluó, qué se decidió y por qué. **Herramienta:** Logs estructurados y trazas (por ejemplo OpenTelemetry o la herramienta de observabilidad de tu stack). **Entregable:** Un registro consultable de todos los bloqueos y aprobaciones.

9

### Monitorear y ajustar

  **Qué haces:** Revisa los bloqueos reales cada cierto tiempo, pasa los casos nuevos a tus evals y afloja o endurece umbrales con evidencia. **Herramienta:** Dashboard o revisión periódica de los logs del paso 8. **Entregable:** Guardrails que mejoran con el uso y un dataset de evals que crece.
 **Ojo con acumular guardrails** Cada guardrail adicional suma latencia y también falsos positivos. Usa el conjunto mínimo que cubra tu lista de riesgos real. En la práctica, las reglas determinísticas responden en milisegundos, mientras que las verificaciones con LLM pueden tardar de medio segundo a varios segundos.

## 8Herramientas según el tipo de guardrail

| Necesidad | Herramienta | Para qué sirve |
|---|---|---|
| **Hooks en el harness (Claude)** | Claude Agent SDK: `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop` | Permitir, bloquear o modificar acciones; validar el prompt; controlar la parada del agente |
| **Guardrails integrados (OpenAI)** | OpenAI Agents SDK: guardrails de input, output y herramientas; librería OpenAI Guardrails | Verificaciones con "tripwire" que detienen la ejecución al dispararse |
| **Reglas programables** | NVIDIA NeMo Guardrails | Rails de input, retrieval, diálogo, ejecución y output; validación de tool calls |
| **Validación de salida** | Guardrails AI; Pydantic; JSON Schema | Validar estructura y formato, con acción al fallar (corregir, excepción, solo registrar) |
| **Escáneres de input y output** | LLM Guard (Protect AI) | Detección de prompt injection, anonimización y otros escáneres |
| **Datos personales (PII)** | Microsoft Presidio | Detectar nombres, correos, teléfonos, documentos de identidad, y bloquearlos o enmascararlos |
| **Contenido dañino** | Llama Guard u otros modelos de seguridad | Clasificar contenido inapropiado en entrada y salida |
| **Aprobación humana** | Flag de aprobación de tu framework, cola de revisión, Slack o correo | Pausar acciones críticas hasta que una persona las autorice |
| **Pruebas y trazabilidad** | Tu dataset de evals, pytest, OpenTelemetry | Medir falsos positivos y negativos; registrar cada decisión |

 **Cómo elegir** Parte del harness que ya usas: si es Claude, empieza por sus hooks; si es OpenAI, por sus guardrails nativos. Suma librerías externas (Presidio, Guardrails AI, NeMo) solo para lo que el framework no cubre.

### Documentación oficial

- Claude Agent SDK: hooks (https://platform.claude.com/en/docs/agent-sdk/hooks)
- OpenAI Guardrails con Agents SDK (https://openai.github.io/openai-guardrails-python/agents_sdk_integration/)
- NVIDIA NeMo Guardrails (https://docs.nvidia.com/nemo/guardrails/latest/introduction.html)

## 9Ejemplo mínimo: guardrail de herramienta con hooks

Un guardrail de tipo **tool/acción** con el Claude Agent SDK (Python): bloquea que el agente modifique archivos `.env` antes de ejecutar la herramienta.

```
from claude_agent_sdk import query, ClaudeAgentOptions, HookMatcher

async def proteger_env(input_data, tool_use_id, context):
    ruta = input_data["tool_input"].get("file_path", "")
    if ruta.endswith(".env"):
        return {
            "hookSpecificOutput": {
                "hookEventName": "PreToolUse",
                "permissionDecision": "deny",
                "permissionDecisionReason": "No se permite modificar archivos .env",
            }
        }
    return {}

options = ClaudeAgentOptions(
    hooks={"PreToolUse": [HookMatcher(matcher="Write|Edit", hooks=[proteger_env])]}
)
```

- **Dónde se engancha:** evento `PreToolUse`, antes de cada Write o Edit.
- **Método:** regla determinística (comprueba la ruta).
- **Fallback:** el motivo del bloqueo vuelve al agente para que corrija su plan.

 **Para el guardrail de fin de loop** El evento `Stop` se dispara cuando el agente va a terminar, y es el punto natural para verificar la respuesta final. Revisa en la documentación de tu SDK cómo bloquear el cierre y pedir una corrección.

## 10Para qué se usan y qué se obtiene

### Usos

- **Evitar alucinaciones:** comprobar que la respuesta esté respaldada por las fuentes (en RAG, *groundedness*).
- **Filtrar datos sensibles:** PII, credenciales, información de otro cliente.
- **Validar formato:** JSON válido, esquema correcto, campos obligatorios.
- **Cumplir políticas:** tono, temas prohibidos, límites legales.
- **Detener loops mal terminados:** respuestas vacías, a medias o que no cumplen el objetivo.

### Qué obtienes

- Menos errores llegando al usuario final.
- Seguridad y cumplimiento.
- Trazabilidad: cada bloqueo queda registrado y se vuelve un caso para tus evals.
- Confianza para poner el agente en producción.

### Cómo se implementan

- **Reglas determinísticas:** regex, validación de esquema, listas de bloqueo. Rápidas y baratas.
- **LLM como juez:** un modelo pequeño revisa la respuesta contra criterios.
- **Verificación contra fuentes:** en RAG, comprobar que cada afirmación tenga cita.

 **Buen diseño** Empezar con reglas baratas y dejar al LLM-juez solo para lo que no se puede reglar.

## 11Cuándo son indispensables

- El agente habla directamente con clientes.
- Escribe en sistemas reales (ERP, CRM, correos, pagos).
- Maneja datos sensibles o regulados.
- Su salida alimenta otro sistema automático.

 **Cuándo son opcionales** En un prototipo interno o cuando un humano revisa todo. Para clientes enterprise (por ejemplo, integraciones con SAP o Siesa) casi siempre se necesitan.

## 12Qué pasa si no los usas

 **Riesgos**

- Errores y alucinaciones llegan directo al usuario.
- Riesgo de fuga de datos (PII, información de otro cliente).
- Un prompt injection puede hacer que el agente ejecute acciones no deseadas.
- Loops infinitos o costos de tokens descontrolados.
- Acciones irreversibles en sistemas reales (borrar registros, enviar correos, pagos).
- Cero trazabilidad: no sabes qué falló ni por qué.

## 13¿Vienen por defecto o los configuro yo?

**Parcialmente.** Depende del harness.

- **Vienen incluidos:** límites básicos (máximo de iteraciones, timeouts) y, según el framework, un sistema de permisos para herramientas. Claude Code, por ejemplo, pide aprobación antes de ciertas acciones.
- **Los defines tú:** todo lo específico de tu negocio (qué datos son sensibles, qué formato es válido, qué temas están prohibidos). Ningún framework sabe eso por ti.
- **Los modelos** traen seguridad general, pero no reemplaza tus reglas de negocio.

 **Regla práctica** Lo genérico viene dado; lo de dominio lo configuras tú.

## 14Qué configurar: parámetros

### Control del loop

- Máximo de iteraciones o pasos
- Presupuesto de tokens y costo por ejecución
- Timeout total y por herramienta
- Máximo de reintentos

### Herramientas

- Lista de herramientas permitidas (mínimo privilegio)
- Solo lectura vs. escritura
- Aprobación humana en acciones destructivas
- Validación de parámetros antes de ejecutar

### Input

- Detección de prompt injection
- Filtro de temas fuera de alcance

### Output

- Validación de esquema o formato
- Detección y enmascarado de PII
- Groundedness (citas a fuentes en RAG)
- Qué hacer al fallar: bloquear, reintentar o escalar a humano

### Observabilidad

- Log de cada bloqueo, para convertirlo en casos de tus evals.

## 15Estándar vs. por agente

Una parte importante se puede dejar estándar en el harness y reutilizar en todos los agentes. Lo que cambia es la configuración de cada uno.

### Estándar (se construye una vez)

- Control del loop: iteraciones, timeouts, presupuesto, reintentos
- Infraestructura de hooks: entrada, herramienta y salida
- Detección de PII y de prompt injection
- Mecanismo de validación de esquema
- Logging de bloqueos hacia los evals
- Flujo de aprobación humana y fallback

### Por agente (se configura)

- Herramientas y permisos
- Formato de salida válido
- Temas prohibidos o permitidos
- Umbrales de riesgo según el costo del error
- Reglas de negocio (ej.: un agente de ERP no puede borrar facturas)

 **Patrón recomendado** Un harness base con políticas por defecto y un archivo de configuración o "perfil" por agente que sobrescribe lo necesario. Un agente de solo consulta hereda todo y restringe herramientas a lectura; uno que escribe en SAP añade aprobación humana obligatoria.
 **Ventaja comercial** Se construye el harness una vez y cada cliente nuevo es solo un perfil de configuración, no un desarrollo desde cero.
 **Cuidado** Estándar no significa fijo. Revisa los umbrales con los datos de tus evals: lo que sirve para un cliente puede ser demasiado estricto o laxo para otro.

## 16Guardrails vs. Evals

|  | Guardrails | Evals |
|---|---|---|
| Momento | Online (en producción) | Offline (antes o después) |
| Acción | Bloquean o corrigen en el momento | Miden, no bloquean |
| Objetivo | Proteger al usuario | Saber si el agente mejora o empeora |

 **Conexión** Cada bloqueo de un guardrail en producción se convierte en un caso nuevo para tu dataset de evals.

## 17Consejos de implementación

- **Empieza estricto** y afloja con evidencia, no al revés.
- **Calibra el umbral:** demasiado estricto genera falsos positivos y frustra al usuario; demasiado laxo no protege.
- **Prioriza por riesgo:** más control donde el error cuesta más.
- **Define siempre el fallback:** qué responde el agente cuando algo se bloquea.

## 18Historial de versiones

| Versión | Fecha | Cambios |
|---|---|---|
| v1 | 01/11/2026 | Primera versión: concepto, harness vs. loop, usos, parámetros, estándar vs. por agente, evals y consejos. |
| v2 | 01/11/2026 | Se añaden tipos de guardrail, cuándo configurarlos y qué tener en cuenta. |
| v3 | 01/11/2026 | Se añaden el paso a paso cronológico, las herramientas por tipo, un ejemplo de código y este historial. |

Las versiones anteriores se conservan en la carpeta `versiones/` con la fecha en el nombre del archivo.

Harness · Guardrails — Notas del curso · v3 · 2026-11-01
