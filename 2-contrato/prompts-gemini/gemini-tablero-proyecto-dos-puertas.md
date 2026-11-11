# Prompt para Gemini: Tablero del proyecto «Dos puertas»

> Redactado por Claude el 2026-11-11. Concepto elegido por Juanse: «Dos Puertas» (maqueta en https://claude.ai/artifact/QoguFhX3WjW3NM5b745NG8, privada: Gemini no la puede abrir, por eso el prompt lo describe todo). Adaptado a la identidad del Tablero existente (`tablero_styles.js`): Poppins y azul marino de la oficina.
> Datos: `2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json` (rama `humano/contrato-widget-decisiones`; hay que unirla a `main` antes de pegar el prompt, o Gemini inventa los datos).

## Antes de pegarlo (para ti, no para Gemini)
1. Confirma que el JSON de ejemplo ya esté en `main`.
2. Pega todo lo que está dentro del bloque de abajo, incluido el JSON del final.

## Prompt

~~~~markdown
# Tablero del proyecto «Dos puertas» · Oficina DevMinus

## Contexto
Dentro de la app visual (`1-gemini/visual/app/`) ya existe el **Tablero de agentes** (`src/offices/tablero/`, se abre con `#ai-engineering/resumen` desde la pantalla gigante) y el **Panel para agentes** (`src/offices/panel/`, la ficha de cada agente con sus 6 vistas). Vas a construir encima un nuevo nivel: el **Tablero del proyecto**, que deja claro que el proyecto tiene **dos objetivos** y le da a cada uno su propio panel:

1. **La fábrica** (objetivo 1): la arquitectura de agentes y orquestaciones, medida en gasto de tokens y calidad de procesos.
2. **Los repositorios** (objetivo 2): traer repositorios y mejorarlos o construirlos con esos agentes, midiendo también su gasto de tokens y sus procesos. **Cada repositorio tiene dentro la misma estructura que la fábrica**: Agentes, Arnés, LLM, LLMOps y Evals.

La lógica la construye Claude y la publica en un JSON; tú solo dibujas lo que venga en él. No cambies lo que ya existe (oficina 3D, pantalla gigante, Tablero de agentes de los demás departamentos, Panel para agentes). Esto se suma.

## Paso 1: antes de editar
1. Haz un commit del estado actual.
2. Dime cómo está montado hoy el Tablero (`TableroAgentesOverlay.js`, `tablero_styles.js`, `tablero_data.js`): las rutas por hash, el menú lateral y de dónde saca los datos.
3. Dime dónde propones montar el nuevo nivel (propuesta: una vista `#proyecto` que es la nueva portada del Tablero, con las rutas de abajo, sin romper `#ai-engineering/...` ni los otros departamentos) y qué pasa con la pestaña «2 · Repositorios» del Panel para agentes, que este panel 2 reemplaza.
4. Espera mi confirmación antes de editar.

## Rutas (hash)
- `#proyecto`: la portada con las dos puertas.
- `#proyecto/fabrica` y `#proyecto/fabrica/<pestaña>` con pestaña = agentes, arnes, llm, llmops, evals.
- `#proyecto/repos`: el tablero de repositorios.
- `#proyecto/repos/<id>` y `#proyecto/repos/<id>/<pestaña>` con pestaña = agentes, arnes, llm, llmops, evals, cambios.
Cada vista se puede abrir directo por su dirección y el botón Atrás del navegador funciona.

## Identidad visual: la de la oficina (no la inventes)
Reutiliza los tokens que ya existen en `tablero_styles.js` (variables `--tb-*`) en lugar de colores nuevos. Es **solo tema oscuro**, igual que el Tablero.
- Tipografía: **Poppins** en todo el Tablero. No agregues otras fuentes.
- Fondos: app `#0E1A2E`, barra lateral `#0B1526`, tarjetas `#131F36`, tarjetas alternas `#162540`, bordes `#1F2F4D` y `#26385B`.
- Texto: principal `#EEF2F7`, apagado `#8FA3C4`, tenue `#677A9B`.
- **Color de cada objetivo:** objetivo 1 (La fábrica) en azul cielo `#42A9F2`; objetivo 2 (Los repositorios) en violeta `#7C5CF2` con su texto `#B4A2FF` y fondo suave `rgba(124,92,242,0.16)`. Cada panel pinta con su color la franja superior, la pestaña activa, las cifras grandes y el borde al pasar el ratón.
- Estados: verde `#22C55E`, ámbar `#FFB020` y rojo `#E03A5C` quedan **reservados para estados** (bien, atención, mal). La insignia del modelo Opus va en ámbar suave; la de Sonnet en azul cielo.
- Forma: controles con el radio del Tablero (5 px); tarjetas grandes y puertas con 12 px. Sin degradados llamativos ni emojis.
- El contenido va en tarjetas con **cifras grandes** y poco texto por pantalla.

## La portada: dos puertas (`#proyecto`)
Título «Oficina DevMinus · AI Engineering» y una línea: «El proyecto tiene dos objetivos. Cada uno tiene su propio panel.» Debajo, **dos tarjetas enormes lado a lado** (una debajo de la otra en pantallas angostas). Cada una tiene:
- Una franja de color arriba con el número gigante («1» o «2») y a la derecha su rótulo en mayúsculas pequeñas («La fábrica» / «Los repositorios»).
- Título («La arquitectura de agentes» / «Mejorar y construir repositorios»), una frase con el objetivo (`fabrica.objetivo` y un texto equivalente del objetivo 2) y **tres datos vivos** tomados del JSON (para la fábrica: agentes totales con el reparto Opus y Sonnet, tokens medidos, rúbricas; para los repositorios: cuántos hay, cuántos esperan decisión, «Hasta 3 activos a la vez»).
- Botón «Entrar». Toda la tarjeta es clicable y operable con teclado.
Muestra una etiqueta pequeña «datos de ejemplo» si `ejemplo` es true.

## Cómo se ve por dentro de un objetivo
Un marco con franja del color del objetivo, una cabecera con botón «← Dos objetivos» (o «← Tablero» dentro de un repositorio), el título que al hacer clic lleva a su **Resumen**, la frase del objetivo y, debajo, una fila de **pestañas en píldora** (sin barra lateral). La pestaña activa se rellena con el color del objetivo.

### Panel 1 · La fábrica
- **Resumen** (al hacer clic en el título): 4 tarjetas de cifras (agentes con reparto, tokens medidos, recuperación del RAG frente a su meta, conceptos listos del checklist) y una barra «Gasto frente al tope de un trabajo» (`tokens_medidos` de `tope_trabajo`).
- **Agentes**: una ficha por agente con avatar de iniciales, nombre, función, insignia de modelo, el paso y el tope de tokens. Los datos de los agentes son los de `panel-agentes.ejemplo.json` (departamento `ai-engineering`). **Al hacer clic se abre la ficha que ya existe** (Panel para agentes con sus 6 vistas); no la reconstruyas.
- **Arnés**: tres tarjetas que se abren al tocarlas: **Loops** (los cuatro, con su estado `construido`, `diseñado`, `pendiente` o `no-aplica` y su `detalle`), **Proceso** (los pasos reales del grafo, en cadena; son unos 17, así que deja que la cadena baje en filas) y **Permisos y topes** (las capas y los topes). Abajo una tarjeta de Memoria y RAG.
- **LLM**: una barra apilada con el reparto de modelos, y tres cifras grandes (costo de un paso mínimo con cada modelo y el tope por llamada). Muestra `nota` como texto pequeño.
- **LLMOps**: cuatro cifras grandes (tokens en las pruebas, segundos por paso, tokens de caché leídos por paso, trazas) y la barra del gasto frente al tope.
- **Evals**: tarjeta de rúbricas (id, criterios, versión y estado) y tarjeta del RAG con un medidor de la recuperación y una marca en su meta, más las preguntas que fallan.

### Panel 2 · Los repositorios
- **Tablero** (`#proyecto/repos`): **Kanban de cuatro columnas** con los estados En cola, Trabajando, Esperando tu decisión y Terminado (los rótulos vienen de `estados_repositorio`). Cada columna muestra su cantidad y, si está vacía, «Ninguno todavía». Cada repositorio es una tarjeta con nombre, enfoque y, si hay `indicador`, una cifra grande (para «tokens por tarea» muestra el porcentaje que bajó; para otros, «antes → ahora»); si no hay, «Todavía sin medir». Nota al pie: «Máximo 3 activos a la vez».
- **Dentro de un repositorio**: pestañas Agentes, Arnés, LLM, LLMOps, Evals y Cambios; el título lleva al **Resumen**: cifra grande del indicador (antes → ahora y la meta), enfoque, estado y los agentes de la fábrica asignados (`agentes_fabrica`).
  - **Agentes, Arnés, LLM, Evals** son lo que **el repositorio ya tiene** (es lo que se mejora): lista de filas con etiqueta y valor; en Arnés el valor lleva color según `estado` (mal rojo, medio ámbar, ok verde); en Evals según su `estado`.
  - **LLMOps**: por cada indicador, una tarjeta con dos barras, «Antes» (roja suave) y «Después» (verde), con sus cifras.
  - **Cambios**: la rama, la cantidad de archivos, una insignia con el estado y la lista de lo que se propone tocar. Aclara siempre: «Nada se une a main sin tu aprobación».
- **Estado vacío:** si un bloque llega `null` (repositorio en cola), muestra «Este repositorio todavía no tiene esta información» y, debajo, «Está en cola: se llena después del escaneo del Analista.» (o «No usa IA en esta parte. La primera mejora sería medirla.» si el repositorio no está en cola). Nunca inventes datos.

## Reglas que no se negocian
1. Todo texto que venga del JSON se inserta con `textContent`, nunca con `innerHTML`.
2. Cero nombres de agentes, repositorios, cifras o textos de explicación quemados en el código: todo sale del JSON. Si `version` no es 1, muestra el aviso y no dibujes.
3. Una fuente de datos intercambiable, igual que `PanelAgentesDataSource.js`: `PanelesProyectoDataSource.js` con una implementación real (`3-claude/memoria/feed/paneles-proyecto.json`, la publicará Claude) y una de ejemplo (`2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json`). Si el real no existe, cae al de ejemplo y muestra «datos de ejemplo».
4. Los números se formatean en español (miles con punto, decimales con coma).
5. Todo operable con teclado, foco visible, contraste AA, Esc vuelve un nivel; animaciones suaves que se apagan con `prefers-reduced-motion`. Pensado para monitor grande (1280 a 1920 px) y que no se rompa a 390 px.
6. Nada se aprueba ni se ejecuta desde estos paneles: son de lectura. Las decisiones van por el widget de decisiones (otro prompt).

## Al terminar
Dime qué archivos creaste y cambiaste, con qué dirección se abre cada vista, y confirma que no tocaste la oficina 3D, los demás departamentos ni el Panel para agentes.

## Datos de ejemplo (`2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json`)
```json
{
 "version": 1,
 "generado": "2026-11-11T18:00:00+00:00",
 "ejemplo": true,
 "estados_repositorio": {
  "cola": "En cola",
  "trabajando": "Trabajando",
  "decision": "Esperando tu decisión",
  "terminado": "Terminado"
 },
 "fabrica": {
  "objetivo": "Construir la arquitectura de agentes y orquestaciones, y medir cuántos tokens gastan y qué tan bien funcionan sus procesos.",
  "resumen": {
   "agentes_total": 12,
   "agentes_opus": 3,
   "agentes_sonnet": 9,
   "tokens_medidos": 172178,
   "tokens_origen": "pruebas de los 12 agentes",
   "tope_trabajo": 720000,
   "tope_llamada": 40000,
   "checklist": {
    "necesarios": 63,
    "listos": 44
   },
   "rag_hit": 0.812,
   "rag_meta": 0.8,
   "rubricas": 2
  },
  "arnes": {
   "loops": [
    {
     "nombre": "Loop 1 · agente",
     "estado": "construido",
     "detalle": "La ficha, los permisos, el motor y el ejecutor real (Claude Code) están hechos; el ejecutor se probó con un paso mínimo por agente. Falta la primera corrida completa."
    },
    {
     "nombre": "Loop 2 · verificación",
     "estado": "diseñado",
     "detalle": "El motor aplica correcciones y aprobación y el ejecutor real le entrega a cada revisor su rúbrica cuando el piso tiene una; falta medir las rúbricas con una corrida real."
    },
    {
     "nombre": "Loop 3 · eventos",
     "estado": "no-aplica",
     "detalle": "La ficha de este agente no declara este loop."
    },
    {
     "nombre": "Loop 4 · mejora",
     "estado": "no-aplica",
     "detalle": "La ficha de este agente no declara este loop."
    }
   ],
   "pasos": [
    "escaneo",
    "preguntas",
    "Responder las preguntas del piso",
    "plan",
    "diseno",
    "linea-base",
    "modelo",
    "herramientas",
    "memoria-rag",
    "trazas",
    "prompts",
    "arnes",
    "orquestacion",
    "evaluacion",
    "seguridad-costos",
    "resumen",
    "Aprobar el trabajo de la fábrica de agentes"
   ],
   "capas": [
    {
     "nombre": "Herramientas y comandos",
     "detalle": "Solo los de la lista de cada rol"
    },
    {
     "nombre": "Guardia en cada uso",
     "detalle": "Revisa antes de ejecutar"
    },
    {
     "nombre": "Revisión de Git",
     "detalle": "Deshace lo que cae fuera de sus rutas"
    }
   ],
   "topes": {
    "por_llamada": 40000,
    "por_trabajo": 720000,
    "vueltas_max": 3
   },
   "memoria": {
    "tipos": [
     "semántica",
     "episódica",
     "procedimental"
    ],
    "trozos_rag": 1703,
    "embeddings": "en la máquina de Juanse"
   }
  },
  "llm": {
   "reparto": [
    {
     "modelo": "opus",
     "agentes": 3,
     "para": "Liderar, diseñar y revisar"
    },
    {
     "modelo": "sonnet",
     "agentes": 9,
     "para": "Analizar, construir y evaluar"
    }
   ],
   "costo_paso_minimo": [
    {
     "modelo": "opus",
     "usd": "≈ 0,15"
    },
    {
     "modelo": "sonnet",
     "usd": "0,05 a 0,08"
    }
   ],
   "nota": "Costos estimados por Claude Code con tu plan: sirven para comparar, no para facturar."
  },
  "llmops": {
   "tokens_pruebas": 172178,
   "tope_trabajo": 720000,
   "segundos_por_paso": [
    9,
    18
   ],
   "cache_leida_por_paso": [
    14000,
    42000
   ],
   "trazas": "siempre encendidas",
   "corridas_reales": 0,
   "tokens_corridas_reales": 0,
   "medido": "2026-11-11",
   "fuente": "pruebas reales con Claude Code 2.1.322 (prueba_de_humo.py --real y la prueba del Analista)"
  },
  "evals": {
   "rubricas": [
    {
     "id": "evaluacion",
     "criterios": 8,
     "version": "1.0.0",
     "estado": "borrador",
     "revisor": "Evaluador de IA"
    },
    {
     "id": "seguridad-costos",
     "criterios": 11,
     "version": "1.0.0",
     "estado": "borrador",
     "revisor": "Revisor de seguridad y costos de IA"
    }
   ],
   "rag": {
    "hit": 0.812,
    "meta": 0.8,
    "ahorro_pct": 90,
    "fallan": [
     "q01",
     "q11",
     "q12",
     "q18",
     "q27",
     "q29"
    ],
    "medido": "2026-11-10T23:16:52"
   }
  }
 },
 "repositorios": [
  {
   "id": "asistente",
   "nombre": "repo-ejemplo-asistente",
   "enfoque": "Tokens y procesos",
   "estado": "trabajando",
   "meta": "−15 % de tokens por tarea",
   "indicador": {
    "nombre": "tokens por tarea",
    "antes": 41200,
    "ahora": 29800
   },
   "rama": "claude/repo-ejemplo-asistente",
   "objetivo": "Un asistente de soporte que responde con un modelo de IA. Se mejora el gasto de tokens y los pasos repetidos sin perder calidad.",
   "agentes_fabrica": [
    "Analista de IA",
    "Evaluador de IA",
    "Ingeniero de modelo y costo",
    "Revisor de seguridad y costos de IA"
   ],
   "agentes": [
    {
     "nombre": "Asistente de soporte",
     "modelo": "sonnet-5-5",
     "detalle": "9 llamadas por tarea"
    },
    {
     "nombre": "Clasificador de tickets",
     "modelo": "opus-5-5",
     "detalle": "5 llamadas por tarea"
    }
   ],
   "arnes": [
    {
     "aspecto": "Caché de prompt",
     "valor": "No usa",
     "estado": "mal"
    },
    {
     "aspecto": "Contexto por llamada",
     "valor": "Historial completo",
     "estado": "mal"
    },
    {
     "aspecto": "Pasos del flujo",
     "valor": "9 (3 repiten la misma lectura)",
     "estado": "mal"
    },
    {
     "aspecto": "Topes de tokens",
     "valor": "Ninguno",
     "estado": "mal"
    },
    {
     "aspecto": "Trazas propias",
     "valor": "Parciales",
     "estado": "medio"
    }
   ],
   "llm": [
    {
     "modelo": "sonnet-5-5",
     "uso": "9 llamadas",
     "nota": "Adecuado"
    },
    {
     "modelo": "opus-5-5",
     "uso": "5 llamadas",
     "nota": "Probar con un modelo menor"
    }
   ],
   "llmops": [
    {
     "nombre": "Tokens por tarea",
     "antes": 41200,
     "ahora": 29800
    },
    {
     "nombre": "Pasos del flujo",
     "antes": 9,
     "ahora": 6
    },
    {
     "nombre": "Tiempo por tarea (s)",
     "antes": 38,
     "ahora": 27
    }
   ],
   "evals": [
    {
     "nombre": "Pruebas del repositorio",
     "valor": "12 de 12 en verde",
     "estado": "ok"
    },
    {
     "nombre": "Calidad de respuestas",
     "valor": "Sin cambio (±1 punto)",
     "estado": "ok"
    },
    {
     "nombre": "Línea base",
     "valor": "Medida con la misma prueba",
     "estado": "ok"
    }
   ],
   "cambios": {
    "estado": "Esperando revisión",
    "archivos": 5,
    "lista": [
     "Activa el caché de prompt en 14 llamadas",
     "Recorta el historial que pasa a cada llamada",
     "Une 3 lecturas repetidas del flujo",
     "Cambia el clasificador a un modelo menor"
    ]
   }
  },
  {
   "id": "flujos",
   "nombre": "repo-ejemplo-flujos",
   "enfoque": "Procesos",
   "estado": "decision",
   "meta": "Menos pasos y menos vueltas",
   "indicador": {
    "nombre": "pasos del flujo",
    "antes": 9,
    "ahora": 6
   },
   "rama": "claude/repo-ejemplo-flujos",
   "objetivo": "Automatización de documentos con varios pasos. Se busca menos pasos, menos esperas y menos fallos.",
   "agentes_fabrica": [
    "Analista de IA",
    "Evaluador de IA",
    "Ingeniero de orquestación",
    "Revisor de seguridad y costos de IA"
   ],
   "agentes": [
    {
     "nombre": "Lector de documentos",
     "modelo": "sonnet-5-5",
     "detalle": "3 llamadas por tarea"
    }
   ],
   "arnes": [
    {
     "aspecto": "Pasos del flujo",
     "valor": "9",
     "estado": "mal"
    },
    {
     "aspecto": "Reintentos",
     "valor": "Sin tope",
     "estado": "mal"
    },
    {
     "aspecto": "Trazas propias",
     "valor": "No tiene",
     "estado": "mal"
    }
   ],
   "llm": [
    {
     "modelo": "sonnet-5-5",
     "uso": "3 llamadas",
     "nota": "Adecuado"
    }
   ],
   "llmops": [
    {
     "nombre": "Pasos del flujo",
     "antes": 9,
     "ahora": 6
    },
    {
     "nombre": "Vueltas por tarea",
     "antes": 2.4,
     "ahora": 1.1
    },
    {
     "nombre": "Tiempo por tarea (s)",
     "antes": 71,
     "ahora": 44
    }
   ],
   "evals": [
    {
     "nombre": "Pruebas del repositorio",
     "valor": "7 de 8 en verde",
     "estado": "medio"
    },
    {
     "nombre": "Línea base",
     "valor": "Medida con la misma prueba",
     "estado": "ok"
    }
   ],
   "cambios": {
    "estado": "Esperando tu decisión",
    "archivos": 4,
    "lista": [
     "Elimina 2 pasos que no producen nada",
     "Pone tope de 3 reintentos",
     "Corre dos pasos en paralelo"
    ]
   }
  },
  {
   "id": "nuevo",
   "nombre": "repo-ejemplo-nuevo",
   "enfoque": "Cumplir el objetivo",
   "estado": "cola",
   "meta": "Terminar lo que falta",
   "indicador": null,
   "rama": null,
   "objetivo": "Repositorio por construir. Todavía no se ha escaneado.",
   "agentes_fabrica": [],
   "agentes": null,
   "arnes": null,
   "llm": null,
   "llmops": null,
   "evals": null,
   "cambios": null
  }
 ],
 "objetivo_repositorios": "Traer repositorios y mejorarlos o construirlos con los agentes de la fábrica, midiendo también su gasto de tokens y sus procesos."
}
```
~~~~
