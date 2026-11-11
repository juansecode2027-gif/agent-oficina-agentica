# RAG manual vs RAG con frameworks

> Versión en Markdown de «RAG manual vs RAG con Frameworks», v1.3 del 8 de noviembre de 2026 (basada en la serie «RAG From Scratch» de LangChain). Es la guía para entender y construir un RAG primero a mano y luego con LangChain, LangGraph y LangSmith, y para medirlo con 16 indicadores.
> Es una versión de **solo teoría**: se quitaron los ejemplos puntuales y se conservaron los generales y el código de muestra con datos genéricos. La lista de lo omitido está al final.
> Las librerías de IA cambian muy rápido. Los nombres de paquetes, imports y modelos corresponden a noviembre de 2026 y pueden moverse: confirma en la documentación oficial antes de usarlos.
> **Cuándo se usa:** solo si la decisión de RAG de un proceso es «sí» (`decision-rag.md`). Esta guía explica cómo se construye y se mide; no decide si hace falta. Complemento: `rag-teoria.md` (los 14 pasos con streaming).

## Índice

1. Qué es RAG y por qué existe
2. Visión general del flujo
3. Parte A · Construir RAG a mano (12 pasos)
4. Parte B · Construir RAG con frameworks (12 pasos)
5. Indicadores para registrar, probar y evaluar (16, en cuatro grupos)
6. Comparación: a mano vs frameworks, y cuál elegir
7. Errores comunes
8. Glosario
9. Historial de versiones

## 1. Qué es RAG y por qué existe

**Técnico:** RAG (*retrieval-augmented generation*) es una técnica en la que, antes de que el LLM genere una respuesta, se recuperan fragmentos relevantes de una fuente externa y se inyectan en el prompt como contexto.

**Simple:** es un examen a libro abierto: en vez de pedirle al modelo que responda de memoria, se le pasan las páginas correctas del libro justo antes de preguntar.

**El problema que resuelve.** Un LLM se entrena con enormes cantidades de texto público, pero nunca vio los datos propios de una organización (contratos, sistemas, manuales). Hay dos formas de dárselos:
- Pegarlos todos en la ventana de contexto (la «memoria de trabajo» del modelo). Sirve solo si caben, y aun si caben es caro, lento y el modelo puede pasar por alto detalles.
- Buscar solo lo relevante y pasárselo. Eso es RAG.

**La analogía del «sistema operativo de LLMs» (Karpathy):** LLM = CPU (quien piensa), ventana de contexto = RAM (rápida y pequeña), almacenamiento de datos = disco (grande, pero fuera del modelo), herramientas = calculadora, búsqueda = internet. RAG es el mecanismo que decide qué trozos del «disco» suben a la «RAM» en cada pregunta.

## 2. Visión general del flujo

Todo RAG tiene dos fases. La primera se hace una vez (o cada vez que cambian los documentos); la segunda se repite con cada pregunta.

- **Fase 1 · Indexing (preparar la biblioteca):** documentos → chunks → embeddings → almacén vectorial.
- **Fase 2 · Consulta (responder):** pregunta → embedding de la pregunta → búsqueda de los más parecidos → prompt con contexto → LLM → respuesta.

Cada paso se describe igual: objetivo, herramientas, palabras técnicas y simples, para qué sirve y qué pasa si falta. Las Partes A y B construyen **el mismo sistema con los mismos 12 pasos**: primero a mano, para ver qué ocurre por dentro, y después con frameworks, para ver cuánto trabajo se ahorra.

## 3. Parte A · Construir RAG a mano (sin frameworks)

Solo se usan el SDK de un proveedor de modelos (aquí OpenAI), `requests`, BeautifulSoup y numpy. Todo lo demás se escribe a mano.

### A1. Preparar el entorno
- **Objetivo:** dejar un entorno reproducible: dependencias en un entorno aislado y secretos en variables de entorno, para que el código corra igual en cualquier máquina.
- **Simple:** dejar el taller listo y ordenado, con la llave guardada fuera del código.
- **Herramientas:** Python, `venv` y `pip`, una cuenta de API del proveedor de modelos.
- **Para qué sirve:** el entorno aísla las versiones para no dañar otros proyectos; la variable de entorno mantiene la clave fuera del código y del repositorio.
- **Si falta:** los paquetes chocan entre proyectos, y una clave escrita en el código es fácil de subir por accidente a un repositorio público.

```
python -m venv .venv
source .venv/bin/activate      # en Windows: .venv\Scripts\activate
pip install openai requests beautifulsoup4 numpy
export OPENAI_API_KEY="tu-clave-aqui"
```

### A2. Cargar los documentos
- **Objetivo:** ingerir la fuente de conocimiento y convertirla en texto plano limpio, conservando de dónde salió (metadatos).
- **Simple:** traer los documentos al sistema y quedarse solo con el texto útil, recordando el origen de cada uno.
- **Herramientas:** `requests` (descarga páginas web), BeautifulSoup (limpia el HTML), `pypdf` (si la fuente son PDF).
- **Técnico:** *document loading*: obtener el contenido crudo de la fuente (web, PDF, base de datos) y extraer texto plano, descartando HTML, scripts y menús.
- **Si falta:** sin datos no hay RAG; si el texto entra sucio (menús, código), esa basura se indexa y luego aparece como «contexto» en las respuestas.

```
import requests
from bs4 import BeautifulSoup

def cargar_pagina(url):
    html = requests.get(url, timeout=30).text
    soup = BeautifulSoup(html, "html.parser")
    for etiqueta in soup(["script", "style", "nav", "footer"]):
        etiqueta.decompose()          # quitamos lo que no es contenido
    return soup.get_text(separator="\n", strip=True)
```

### A3. Dividir en trozos (chunks)
- **Objetivo:** segmentar el texto en unidades del tamaño justo para recuperarlas por separado y que quepan en la ventana de contexto.
- **Simple:** cortar los documentos en fichas ni muy grandes ni muy chicas, para encontrar justo la parte que responde.
- **Técnico:** *chunking / splitting*: partir el texto en fragmentos de tamaño fijo (`chunk_size`) con solapamiento (`chunk_overlap`) entre fragmentos consecutivos.
- **Para qué sirve:** recuperar solo la parte útil y no el documento entero; que lo recuperado quepa en el contexto.
- **Si falta o está mal:** trozos enormes llenan el contexto de relleno y suben el costo; trozos diminutos pierden sentido por sí solos; sin solapamiento, las ideas se cortan a la mitad.

```
def dividir_en_chunks(texto, tamano=1000, solape=200):
    chunks, inicio = [], 0
    while inicio < len(texto):
        fin = inicio + tamano
        chunks.append(texto[inicio:fin])
        if fin >= len(texto):
            break
        inicio = fin - solape
    return chunks
```

### A4. Convertir en embeddings
- **Objetivo:** representar cada chunk como un vector numérico que capture su significado, para habilitar la búsqueda semántica.
- **Simple:** ponerle coordenadas de significado a cada ficha para encontrarla aunque la pregunta use otras palabras.
- **Técnico:** un embedding es un vector de números (por ejemplo, 1536 dimensiones) que representa el significado del texto. Textos de significado parecido quedan cerca en ese espacio.
- **Herramientas:** el SDK del proveedor; `sentence-transformers` como alternativa local y gratuita, sin enviar datos a un tercero.
- **Para qué sirve:** buscar por significado y no solo por palabras exactas («reembolso» encuentra también «devolución de dinero»).
- **Si falta:** solo queda la búsqueda por palabras clave, que falla cuando el usuario pregunta con otras palabras. **El índice y las preguntas deben usar el mismo modelo de embeddings**, o las coordenadas no son comparables.

```
from openai import OpenAI
client = OpenAI()
MODELO_EMBEDDINGS = "text-embedding-3-small"

def embeber(textos):
    r = client.embeddings.create(model=MODELO_EMBEDDINGS, input=textos)
    return [d.embedding for d in r.data]

vectores = embeber(chunks)   # con miles de chunks, enviarlos por lotes
```

### A5. Guardar en un almacén vectorial
- **Objetivo:** persistir vectores, texto y metadatos en una estructura que permita búsqueda de vecinos más cercanos de forma rápida y repetible.
- **Simple:** guardar todo en un archivador ordenado para no recalcular y buscar en milisegundos.
- **Herramientas:** NumPy (matriz en memoria, para aprender o pocos datos); Chroma y pgvector/Supabase (bases vectoriales para uso real; pgvector vive dentro de PostgreSQL); Pinecone y Qdrant (servicios especializados para grandes volúmenes).
- **Técnico:** *vector store*: guarda los vectores junto al texto original y sus metadatos, para hacer búsqueda por similitud (*nearest neighbors*). Para pocos miles de chunks basta numpy; en producción se usa una base vectorial real, que añade persistencia, filtros por metadatos e índices rápidos.
- **Para qué sirve:** hace la información consultable en milisegundos y guarda de dónde salió cada trozo (la fuente), lo que permite citar.
- **Si falta:** habría que recalcular todos los embeddings en cada pregunta (lento y caro); sin la fuente no se puede decir de dónde salió la respuesta.

```
import numpy as np

matriz = np.array(vectores, dtype="float32")
matriz = matriz / np.linalg.norm(matriz, axis=1, keepdims=True)   # normalizar
almacen = {"vectores": matriz, "textos": chunks, "fuentes": fuentes}
np.save("indice.npy", matriz)    # guardar en disco para no recalcular
```

### A6. Recibir la pregunta
- **Objetivo:** llevar la consulta del usuario al mismo espacio vectorial que los documentos, para poder compararlos.
- **Simple:** poner la pregunta en el mismo mapa que las fichas para ver cuáles le quedan cerca.
- **Técnico:** *query embedding*: la pregunta se convierte en un vector con el **mismo modelo** del paso A4.
- **Herramientas:** el SDK del paso A4; FastAPI (la API que recibe las preguntas); Streamlit o Gradio (pantalla de chat rápida para probar).
- **Si falta o es otro modelo:** no hay forma de comparar la pregunta con el índice; con un modelo distinto, los resultados salen incoherentes.

```
def vectorizar_pregunta(pregunta):
    q = np.array(embeber([pregunta])[0], dtype="float32")
    return q / np.linalg.norm(q)
```

### A7. Recuperar los trozos relevantes (retrieval)
- **Objetivo:** seleccionar los *top-k* chunks más similares a la consulta, maximizando la relevancia y minimizando el ruido.
- **Simple:** sacar solo las fichas que de verdad ayudan a responder, ni de más ni de menos.
- **Técnico:** calcular la similitud de coseno entre el vector de la pregunta y todos los del índice, y devolver los *k* más similares.
- **Para qué sirve:** es el corazón de RAG: elige qué información sube a la «RAM» del modelo. El valor de *k* controla el equilibrio entre cobertura y ruido.
- **Si falta o está mal calibrado:** sin retrieval no es RAG (el modelo responde de memoria e inventa); con *k* muy bajo falta información; con *k* muy alto entra ruido y sube el costo.

```
def recuperar(pregunta, k=4):
    q = vectorizar_pregunta(pregunta)
    similitudes = almacen["vectores"] @ q        # coseno (ya normalizados)
    mejores = np.argsort(-similitudes)[:k]
    return [{"texto": almacen["textos"][i],
             "fuente": almacen["fuentes"][i],
             "puntaje": float(similitudes[i])} for i in mejores]
```

### A8. Armar el prompt (augmentation)
- **Objetivo:** construir la entrada del modelo (instrucción, contexto y pregunta) para anclar la respuesta a las fuentes recuperadas (*grounding*) y reducir las alucinaciones.
- **Simple:** darle al modelo una nota clara que diga «responde solo con estas páginas».
- **Para qué sirve:** obliga al modelo a apoyarse en los datos y le da permiso de decir «no sé».
- **Si falta:** sin la instrucción, el modelo mezcla el contexto con lo que «cree saber» y puede inventar datos con total seguridad.

```
def armar_prompt(pregunta, fragmentos):
    contexto = "\n\n---\n\n".join(f["texto"] for f in fragmentos)
    return [
        {"role": "system",
         "content": "Responde SOLO con la información del contexto. "
                    "Si la respuesta no está en el contexto, di que no lo sabes."},
        {"role": "user", "content": f"Contexto:\n{contexto}\n\nPregunta: {pregunta}"},
    ]
```

### A9. Generar la respuesta (generation)
- **Objetivo:** producir la respuesta final en lenguaje natural, condicionada al contexto recuperado.
- **Técnico:** llamada al endpoint de chat con el prompt armado. `temperature=0` hace la salida más determinista.
- **Para qué sirve:** convierte los fragmentos sueltos en una respuesta clara y redactada para una persona.
- **Si falta:** solo habría una lista de trozos de texto: funciona como buscador, no como asistente.

```
def generar(mensajes):
    r = client.chat.completions.create(model=MODELO_CHAT, messages=mensajes, temperature=0)
    return r.choices[0].message.content
```

### A10. Registrar y observar
- **Objetivo:** capturar la telemetría de cada ejecución (entrada, chunks, prompt, salida, latencia, tokens, costo, errores) para depurar, medir y auditar.
- **Simple:** llevar la bitácora para saber qué pasó y por qué cuando algo sale mal.
- **Herramientas:** `logging` y `json` de Python (bitácora propia en archivo); SQLite o Supabase (bitácora consultable con SQL); LangSmith (funciona sin LangChain: se envuelve el cliente del modelo); Langfuse (código abierto, se puede autoalojar).
- **Para qué sirve:** distinguir si el error fue de recuperación (trajo trozos equivocados) o de generación (leyó bien pero redactó mal): son problemas con soluciones distintas.
- **Si falta:** se trabaja a ciegas y todo arreglo se vuelve prueba y error.
- **Qué registrar:** latencia por tramo, tokens, costo, errores y feedback (grupos C y D), y los chunks recuperados para poder medir el grupo A después.

```
import json, time

def responder(pregunta, k=4):
    t0 = time.time()
    fragmentos = recuperar(pregunta, k)
    respuesta = generar(armar_prompt(pregunta, fragmentos))
    with open("registro_rag.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps({"pregunta": pregunta, "fragmentos": fragmentos,
                            "respuesta": respuesta,
                            "segundos": round(time.time() - t0, 2)},
                           ensure_ascii=False) + "\n")
    return respuesta
```

### A11. Probar y evaluar
- **Objetivo:** medir de forma repetible la calidad (recuperación, generación, costo) contra un conjunto de referencia, para decidir con datos si un cambio mejora o empeora el sistema.
- **Simple:** un examen fijo que se repite después de cada cambio para saber si de verdad mejoró.
- **Técnico:** un conjunto fijo de preguntas con respuestas esperadas (*golden set*) que se ejecuta cada vez que cambia el chunking, el *k*, el prompt o el modelo.
- **Herramientas:** `pytest` (automatiza el examen); datasets y evaluadores de LangSmith o de Langfuse.
- **Para qué sirve:** evidencia de si un cambio ayuda o daña; evita mejorar una respuesta y romper cinco sin darse cuenta.
- **Si falta:** se decide por intuición con dos o tres ejemplos; el sistema parece funcionar en la demostración y falla con usuarios reales.
- **Qué medir:** los 16 indicadores de la sección 5. Para empezar a mano, los más fáciles son Hit Rate, MRR y Answer Correctness, que no necesitan LLM-as-judge.

```
casos_de_prueba = [("pregunta 1", "respuesta esperada 1"),
                   ("pregunta 2", "respuesta esperada 2")]

for pregunta, esperado in casos_de_prueba:
    r = responder(pregunta)
    print("OK " if esperado.lower() in r.lower() else "FALLA", pregunta)
```

### A12. Dar herramientas al modelo (opcional)
- **Objetivo:** permitir que el modelo decida cuándo y qué función invocar (*tool calling*), para ampliar sus capacidades más allá de buscar documentos.
- **Simple:** dejar que el asistente escoja entre buscar, calcular o responder directamente; la diferencia entre un buscador y un asistente que razona.
- **Técnico:** se describen funciones en el parámetro `tools` de la API; el modelo decide cuándo llamarlas, el código las ejecuta y le devuelve el resultado en un bucle hasta que responda.
- **Qué hay que escribir a mano:** el esquema JSON de cada herramienta, el bucle que ejecuta la función pedida, el manejo de errores y reintentos, el **límite de vueltas** para evitar bucles infinitos y el estado de la conversación. Es mucho código repetitivo, y por eso aquí los frameworks ahorran más trabajo.
- **Para qué sirve:** combinar RAG con otras acciones (consultar un sistema, calcular, buscar en la web, llamar a otro modelo).
- **Si falta:** el sistema siempre hace el mismo recorrido fijo (buscar y responder), incluso cuando la pregunta no lo necesita o requiere varios pasos.

## 4. Parte B · Construir RAG con frameworks

Mismo sistema, mismos 12 pasos, con LangChain (piezas listas para cada etapa), LangGraph (agentes con estado) y LangSmith (observabilidad). Muchas líneas de la Parte A desaparecen.

### B1. Preparar el entorno
- **Objetivo:** entorno reproducible con las dependencias del ecosistema, activando el *tracing* desde el inicio.
- **Simple:** el mismo taller ordenado, con la bitácora automática encendida desde el primer día.
- **Si falta:** sin las variables de LangSmith todo funciona igual pero sin trazas; sin la clave del modelo falla la primera llamada.
- **Nota:** las variables de LangSmith han cambiado de nombre entre versiones (antes con prefijo `LANGCHAIN_`, hoy `LANGSMITH_`); confirma cuál aplica. Nunca se pegan claves reales en cuadernos que se compartan.

```
pip install langchain langchain-community langchain-openai \
            langchain-text-splitters langchain-chroma beautifulsoup4
export OPENAI_API_KEY="tu-clave-aqui"
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY="tu-clave-langsmith-aqui"
```

### B2. Cargar los documentos (Loader)
- **Técnico:** un *Document Loader* devuelve objetos `Document` (contenido y metadatos) desde decenas de fuentes con la misma interfaz.
- **Simple:** un «traductor universal de fuentes»: web, PDF o base de datos, siempre entrega fichas con la misma forma.
- **Para qué sirve:** reemplaza el código de descarga y limpieza (A2) y trae los metadatos ya incluidos.
- **Si falta:** se escribe y mantiene un cargador por cada tipo de fuente.

```
from langchain_community.document_loaders import WebBaseLoader
docs = WebBaseLoader(web_paths=[URL]).load()
```

### B3. Dividir en trozos (Splitter)
- **Técnico:** `RecursiveCharacterTextSplitter` intenta cortar por separadores jerárquicos (párrafos, líneas, frases, palabras) para respetar el sentido.
- **Simple:** un cortador inteligente: prefiere cortar entre párrafos y solo corta una frase si no queda otra.
- **Para qué sirve:** chunks más coherentes que un corte por caracteres, con los metadatos de cada documento.
- **Si falta:** se usa un cortador propio (A3): funciona, pero corta frases a la mitad y hay que arrastrar los metadatos a mano.

```
from langchain_text_splitters import RecursiveCharacterTextSplitter
splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
splits = splitter.split_documents(docs)
```

### B4. Embeddings
- **Técnico:** un objeto `Embeddings` estandariza la conversión de texto a vector y maneja los lotes por ti.
- **Simple:** un asignador de coordenadas que se puede cambiar por otro proveedor sin reescribir el resto.
- **Si falta:** se reescriben las llamadas al SDK de cada proveedor y se manejan lotes y reintentos a mano.

```
from langchain_openai import OpenAIEmbeddings
embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
```

### B5. Vector store
- **Técnico:** una sola llamada calcula los embeddings de todos los chunks y los guarda en la base vectorial (aquí Chroma, persistida en disco).
- **Para qué sirve:** une los pasos A4 y A5 en una línea, con persistencia y filtros por metadatos. Cambiar Chroma por pgvector o Pinecone es cambiar la clase.
- **Si falta:** se construyen índice, persistencia y filtros a mano; con numpy se agota rápido al crecer.

```
from langchain_chroma import Chroma
vectorstore = Chroma.from_documents(documents=splits, embedding=embeddings,
                                    persist_directory="./chroma_db")
```

### B6. Recibir la pregunta
- **Técnico:** la pregunta entra como entrada de la cadena; el vectorizado ocurre automáticamente dentro del retriever.
- **Para qué sirve:** un único punto de entrada con el que funcionan igual la cadena, el agente y las trazas.
- **Si falta:** hay que encadenar a mano el vectorizado de la pregunta y pasarlo a la búsqueda (A6).
- **Herramientas:** FastAPI; Streamlit o Gradio para probar.

### B7. Retriever
- **Técnico:** el vector store se expone como *retriever*, un componente estándar que recibe texto y devuelve `Document`s; se configura con *k* y filtros.
- **Simple:** una ventanilla de búsqueda con interfaz fija que se puede mejorar sin desarmar todo.
- **Para qué sirve:** al ser estándar, se puede cambiar por versiones avanzadas (multi-query, reranking, búsqueda híbrida) sin tocar el resto de la cadena.
- **Si falta:** cada mejora de búsqueda exige reescribir la función de recuperación y todo lo que dependa de ella.

```
retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
```

### B8. Plantilla de prompt
- **Técnico:** `ChatPromptTemplate` define el prompt con variables (`{context}`, `{question}`) que se rellenan en tiempo de ejecución.
- **Simple:** una carta con espacios en blanco, fácil de cambiar y de guardar por versiones.
- **Para qué sirve:** separa el texto del prompt del código, lo hace reutilizable y permite verlo y compararlo versión por versión en LangSmith.
- **Si falta:** el prompt se arma con f-strings, que se llenan de parches y son difíciles de versionar y probar.

```
from langchain_core.prompts import ChatPromptTemplate
prompt = ChatPromptTemplate.from_messages([
    ("system", "Responde SOLO con la información del contexto. Si no está, di que no lo sabes."),
    ("human", "Contexto:\n{context}\n\nPregunta: {question}"),
])
```

### B9. Cadena completa (chain) y respuesta
- **Técnico:** LCEL (*LangChain Expression Language*) encadena componentes con el operador `|`: retriever, prompt, LLM, parser de salida. `RunnablePassthrough` deja pasar la pregunta sin modificarla. La cadena soporta streaming, ejecución por lotes y asincronía.
- **Simple:** una línea de montaje: la pregunta entra por un lado y la respuesta sale por el otro.
- **Para qué sirve:** junta los pasos A6 a A9 en un solo objeto.
- **Si falta:** se escribe a mano el orden de ejecución, el streaming y la concurrencia, y cada cambio de flujo toca varias funciones.

```
from langchain_openai import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

def formatear(docs):
    return "\n\n---\n\n".join(d.page_content for d in docs)

chain = ({"context": retriever | formatear, "question": RunnablePassthrough()}
         | prompt | llm | StrOutputParser())
```

### B10. Trazas con LangSmith
- **Técnico:** con el tracing activo (B1), cada `invoke` genera una traza: árbol de pasos con entradas, salidas, chunks recuperados, prompt final, latencia y tokens.
- **Simple:** la bitácora se escribe sola y tiene un panel visual donde se puede abrir cada respuesta y ver qué pasó por dentro.
- **Para qué sirve:** dice dónde se rompió la respuesta (búsqueda, prompt o modelo), cuánto cuesta cada consulta y cuál es el paso más lento.
- **Si falta:** se construye el propio logging y panel (A10), que es lo más costoso de reinventar.
- **Aviso de privacidad:** LangSmith es un servicio externo; las trazas viajan a sus servidores y pueden incluir datos de los usuarios. Si es un problema, existen opciones autoalojadas o alternativas de código abierto como Langfuse.
- **Qué mirar:** los tramos (*spans*) de búsqueda y de modelo, con su latencia, tokens y costo.

### B11. Probar y evaluar
- **Técnico:** en LangSmith se crean *datasets* (preguntas con respuestas esperadas) y *evaluators* (reglas o un LLM-as-judge) que puntúan cada ejecución; los experimentos se comparan lado a lado.
- **Simple:** el mismo examen de siempre, pero con un tablero que muestra la nota de cada versión.
- **Cómo se hace:** se sube la lista de preguntas como dataset, se ejecuta la cadena sobre cada una, se aplica un evaluador y se comparan los resultados entre versiones. Los pasos exactos cambian entre versiones del SDK: seguir la guía vigente.
- **Para qué sirve:** convierte «creo que quedó mejor» en un número medido.
- **Qué medir:** los 16 indicadores de la sección 5. LangSmith, Langfuse y RAGAS ya traen evaluadores para Context Recall, Context Precision, Faithfulness y Answer Relevancy.

### B12. Convertirlo en agente con LangGraph (opcional)
- **Técnico:** LangGraph modela el flujo como un grafo con estado (nodos, aristas, bucles). El retriever pasa a ser una herramienta y el agente decide cuándo usarla.
- **Simple:** en vez de una línea de montaje fija, un asistente que decide «¿busco en los documentos, calculo o ya sé la respuesta?», y repite pasos hasta resolver.
- **Para qué sirve:** flujos de varios pasos, memoria de conversación, reintentos y puntos de aprobación humana, que es lo que necesitan los agentes reales.
- **Si falta:** queda una cadena lineal; para agentes habría que escribir a mano el bucle, el estado y el control de errores (A12).
- **Nota:** `create_agent` de LangChain está construido sobre LangGraph. Estas APIs evolucionan rápido: verificar los nombres en la documentación actual.

```
from langchain_core.tools import tool
from langchain.agents import create_agent

@tool
def buscar_en_documentos(consulta: str) -> str:
    """Busca información en los documentos de la organización."""
    return formatear(retriever.invoke(consulta))

agente = create_agent(llm, tools=[buscar_en_documentos],
    system_prompt="Responde usando solo lo que devuelva la herramienta de búsqueda.")
```

## 5. Indicadores para registrar, probar y evaluar

Los 16 indicadores dicen si el RAG funciona bien y qué perilla mover cuando no. Aplican igual al RAG a mano (A10 y A11) y con frameworks (B10 y B11); solo cambia quién los calcula: el código propio o LangSmith/Langfuse.

**Dos momentos de medición:** evaluación *offline* (antes de publicar, con un dataset de preguntas con respuesta conocida) y evaluación *online* (en producción, sobre las trazas reales de los usuarios).

**Regla de diagnóstico, en este orden:** 1) ¿la búsqueda trajo las páginas correctas? (grupo A); 2) ¿el modelo respondió bien con ellas? (grupo B); 3) ¿lo hizo rápido y barato? (grupo C); 4) ¿el usuario quedó satisfecho? (grupo D). Si falla la búsqueda, ningún ajuste del prompt lo arregla.

### Vocabulario técnico

| Término | Qué es |
|---|---|
| Trace (traza) | Registro completo de una consulta, de la pregunta a la respuesta: una ficha de bitácora por pregunta |
| Span / Run (tramo) | Cada paso dentro de una traza: la búsqueda, la llamada al modelo, una herramienta |
| Project (proyecto) | Carpeta donde se agrupan las trazas |
| Metadata y tags | Datos extra pegados a la traza (usuario, versión del prompt, cliente) para filtrar después |
| Dataset / Golden set | Lista fija de preguntas con su respuesta correcta: el examen que se repite tras cada cambio |
| Ground truth | La respuesta correcta esperada, escrita o validada por una persona |
| Evaluator | La regla o el programa que califica cada respuesta y le pone una nota (*score*) |
| LLM-as-judge | Usar un LLM para calificar las respuestas de otro: rápido y escala, pero conviene revisar a mano una muestra |
| Experiment | Una corrida del sistema sobre todo el dataset con una configuración concreta; se comparan entre sí |
| Regression (regresión) | Cuando un cambio mejora algo pero empeora otra cosa que ya funcionaba |
| Feedback | La calificación del usuario real (por ejemplo, pulgar arriba o abajo) |
| p50 / p95 | p50: lo que tarda una consulta típica; p95: lo que tardan las 5 peores de cada 100, lo que sienten los usuarios molestos |

### Grupo A · Calidad de la recuperación (retrieval)

| # | Indicador | Qué mide (simple) | Cómo se mide | Señal de alerta | Cómo ajustarlo |
|---|---|---|---|---|---|
| 1 | **Context Recall** (exhaustividad del contexto) | De todas las páginas que hacían falta para responder, cuántas trajo la búsqueda | Dataset que indique qué documento o dato contiene la respuesta; RAGAS, LangSmith o LLM-as-judge | Respuestas incompletas o «no lo sé» cuando el dato sí existe | Subir *k*; ajustar `chunk_size` y subir `chunk_overlap`; otro modelo de embeddings (con buen soporte del idioma); búsqueda híbrida (vectorial más palabras clave, BM25) para nombres propios, códigos y referencias; reescribir la pregunta antes de buscar (multi-query, HyDE) |
| 2 | **Context Precision** (precisión del contexto) | De las páginas que trajo, cuántas servían de verdad | Un evaluador marca cada chunk como relevante o no (RAGAS, LangSmith) | Respuestas que mezclan temas, costos altos por tokens, dato correcto «enterrado» entre ruido | Bajar *k*; reranker; filtrar por metadatos antes de buscar; chunks más pequeños y temáticos; limpiar mejor el texto al cargar |
| 3 | **Hit Rate / Recall@k** | En cuántas preguntas la página correcta salió entre las primeras *k* | Anotar el ID del chunk correcto por pregunta y revisar si aparece; script de pocas líneas, sin LLM | Valor bajo: la búsqueda falla y nada del prompt lo corrige | Las mismas palancas que Context Recall; medir con varios *k* (1, 3, 5, 10) para elegir el menor que da buen acierto |
| 4 | **MRR** (*Mean Reciprocal Rank*) | Qué tan arriba sale el primer acierto (1 si siempre primero, 0,5 si segundo…) | Promedio de 1/posición del primer chunk relevante, con el mismo dataset del Hit Rate | Hit Rate alto pero MRR bajo: la página correcta llega, pero abajo, mezclada con ruido | Reranker; mejores embeddings; ajustar el texto que se indexa (por ejemplo, indexar un resumen de cada chunk) |

### Grupo B · Calidad de la generación

| # | Indicador | Qué mide (simple) | Cómo se mide | Señal de alerta | Cómo ajustarlo |
|---|---|---|---|---|---|
| 5 | **Faithfulness / Groundedness** (fidelidad al contexto) | Si todo lo que dijo el modelo está en las páginas que se le dieron; el indicador principal contra las alucinaciones | LLM-as-judge: divide la respuesta en afirmaciones y verifica cada una contra el contexto (RAGAS, LangSmith, Langfuse, DeepEval) | Datos, cifras o nombres que no están en los documentos | Endurecer la instrucción («responde solo con el contexto; si no está, di que no lo sabes»); `temperature` en 0; pedir citas; modelo más capaz; revisar primero el grupo A |
| 6 | **Answer Relevancy** (pertinencia) | Si contestó lo que se preguntó (puede ser verdadera y fiel pero hablar de otra cosa) | LLM-as-judge o comparación de embeddings entre pregunta y respuesta (RAGAS) | Respuestas largas, genéricas o que responden una pregunta parecida | Ajustar el prompt («máximo N frases, directo a la pregunta»); ejemplos de buenas respuestas (*few-shot*); mejorar Context Precision |
| 7 | **Answer Correctness** (exactitud) | Coincidencia factual con la respuesta de referencia: la nota final del examen | Coincidencia exacta para datos cortos; LLM-as-judge para texto libre | Baja exactitud: cruzar con los demás (Recall bajo = búsqueda; Faithfulness bajo = generación) | Es un indicador de resultado: se mejora a través de los grupos A y B; revisar que el *ground truth* esté bien y actualizado |
| 8 | **Hallucination Rate** | De cada 100 respuestas, cuántas tienen algo inventado; el indicador de riesgo más importante cuando el sistema habla con clientes | Se deriva de Faithfulness (respuestas con fidelidad menor a 1) o con un evaluador específico | Cualquier valor que suba entre versiones; en temas sensibles, una sola puede ser grave | Las palancas de Faithfulness; un paso de verificación (un segundo llamado que revisa la respuesta contra el contexto antes de enviarla; fácil con LangGraph) |
| 9 | **Citation Accuracy** (exactitud de citas) | Si cada cita apunta al documento que de verdad contiene la afirmación | Comparar la fuente citada con los metadatos del chunk usado; automatizable si se guarda el ID de la fuente | Citas a documentos equivocados o inexistentes | Guardar la fuente en los metadatos; pasar cada chunk con su identificador y pedir que cite ese identificador; generar las citas por código a partir de los chunks usados |
| 10 | **Abstention Accuracy** (acierto al decir «no lo sé») | Si se calla cuando no tiene el dato y responde cuando sí | Incluir en el dataset preguntas «trampa» cuya respuesta no está en los documentos y medir cuántas veces dice «no lo sé» | Inventa en las preguntas trampa, o se niega a responder las que sí tienen respuesta | Si inventa: reforzar la instrucción de abstenerse. Si se abstiene de más: revisar Context Recall y suavizar la instrucción. Umbral de similitud mínimo: si ningún chunk lo supera, responder «no lo sé» sin llamar al modelo |

### Grupo C · Operación: rendimiento y costo

| # | Indicador | Qué mide (simple) | Cómo se mide | Señal de alerta | Cómo ajustarlo |
|---|---|---|---|---|---|
| 11 | **Latency (p50 / p95) y TTFT** | Cuánto espera el usuario, por percentiles y por tramo; TTFT es lo que tarda en aparecer la primera palabra | Viene en cada traza de LangSmith o Langfuse; a mano, tiempo de inicio y fin de cada paso | p95 que sube con el tiempo, o un tramo que concentra casi todo el tiempo | Streaming; modelo más rápido para preguntas simples; bajar *k* y acortar el contexto; caché de respuestas repetidas; índice adecuado si la búsqueda es lenta |
| 12 | **Token Usage** | Tokens de entrada (prompt y contexto) y de salida (respuesta) por consulta; base del costo | Lo devuelve la API del modelo en cada llamada y aparece en la traza | Tokens de entrada muy altos: casi siempre es contexto de más | Bajar *k* o el tamaño de los chunks; reranker para enviar menos chunks pero mejores; limitar `max_tokens`; recortar el historial en conversaciones largas |
| 13 | **Cost per Query** | Cuánto cuesta cada pregunta; multiplicado por el volumen, dice si el sistema es rentable | LangSmith y Langfuse lo calculan desde los tokens; a mano, tokens por precio del modelo | Costo que no cuadra con lo que se cobra o que crece más rápido que los usuarios | Las palancas de Token Usage; enrutar (modelo barato para lo simple, caro solo para lo difícil); caché; calcular los embeddings del índice una sola vez |
| 14 | **Error Rate** | Cuántas veces el sistema se cae o no contesta | Las trazas marcan el estado de error; a mano, registrar excepciones | Picos de errores, sobre todo en horas de mucho uso | Reintentos con espera progresiva (*backoff*); *timeouts* razonables y un mensaje de respaldo; modelo de respaldo; validar la salida estructurada antes de usarla |

### Grupo D · Experiencia de usuario (online)

| # | Indicador | Qué mide (simple) | Cómo se mide | Señal de alerta | Cómo ajustarlo |
|---|---|---|---|---|---|
| 15 | **User Feedback Score** | Si la respuesta le sirvió al usuario: la voz real, que ningún examen reemplaza | Botón de pulgar en la interfaz que envía la calificación ligada al ID de la traza (LangSmith y Langfuse lo soportan) | Bajadas tras un cambio de versión, o temas con mucho pulgar abajo | Revisar las trazas con pulgar abajo, identificar el patrón y ajustar según el grupo que falle; agregar esas preguntas al dataset para cerrar el ciclo |
| 16 | **Resolution / Escalation Rate** | Cuántos casos resolvió solo y cuántos pasó a una persona; el indicador de negocio | Registrar en la traza o en el sistema de atención cuándo una conversación termina escalada; hay que definir qué cuenta como «resuelto» | Escalamientos concentrados en un tema: suele ser un hueco en los documentos, no del modelo | Llenar los huecos de información; revisar los grupos A y B para esos temas; definir cuándo debe escalar a propósito (temas sensibles, usuario molesto) |

### Tabla de decisión: síntoma, indicador, qué ajustar

| Síntoma | Indicador que lo confirma | Qué ajustar primero |
|---|---|---|
| Dice «no lo sé» y el dato sí existe | Context Recall, Hit Rate | *k*, chunking, embeddings, búsqueda híbrida |
| Responde con relleno o mezcla temas | Context Precision, Answer Relevancy | Bajar *k*, reranker, filtros por metadatos |
| El dato correcto llega pero el modelo no lo usa | MRR | Reranker para subirlo al primer lugar |
| Inventa información | Faithfulness, Hallucination Rate | Prompt más estricto, `temperature` 0, paso de verificación |
| Cita fuentes equivocadas | Citation Accuracy | Fuente en metadatos, citas generadas por código |
| Inventa en vez de decir «no sé» | Abstention Accuracy | Instrucción de abstención, umbral de similitud |
| Tarda mucho | Latency p95, TTFT | Streaming, modelo más rápido, caché |
| Sale muy caro | Token Usage, Cost per Query | Menos contexto, enrutamiento de modelos, caché |
| A veces no contesta | Error Rate | Reintentos, *timeouts*, modelo de respaldo |
| Los usuarios no quedan satisfechos | User Feedback, Escalation Rate | Revisar trazas negativas y pasar sus preguntas al dataset |

### Proceso de evaluación, paso a paso

1. **Armar el golden set:** entre 30 y 100 preguntas reales del caso de uso, con su respuesta correcta y el documento que la contiene. Incluir fáciles, difíciles y algunas «trampa» sin respuesta.
2. **Medir la línea base:** correr el sistema actual sobre todo el dataset (primer experimento) y anotar cada indicador.
3. **Diagnosticar en orden:** primero el grupo A, luego el B y después el C.
4. **Cambiar una sola perilla a la vez** (solo *k*, o solo el prompt). Si se cambian tres cosas, no se sabe cuál ayudó.
5. **Correr un nuevo experimento y comparar,** revisando que lo que mejoró no haya empeorado otro indicador (regresión).
6. **Revisar a mano una muestra** de 10 o 20 respuestas para confirmar que el LLM-as-judge califica bien.
7. **Publicar y monitorear online:** latencia, costo, errores y feedback sobre las trazas reales.
8. **Cerrar el ciclo:** las trazas con mal feedback se convierten en preguntas nuevas del dataset y se vuelve al paso 2.

Las metas se definen según el caso de uso: un asistente interno puede tolerar alguna respuesta incompleta; uno que habla de precios o contratos con clientes necesita una tasa de alucinación lo más cercana posible a cero, aunque sea más lento o caro.

### Herramientas para medir

| Herramienta | Qué ofrece |
|---|---|
| LangSmith | Datasets, evaluadores, experimentos y trazas en un solo lugar |
| Langfuse | Alternativa de código abierto: trazas, scores, datasets y LLM-as-judge; se puede autoalojar |
| RAGAS | Librería de código abierto con las métricas de RAG listas (Context Recall, Context Precision, Faithfulness, Answer Relevancy) |
| DeepEval | Pruebas para LLM al estilo pytest, con métricas de RAG y de alucinación |
| pytest | Para automatizar el propio examen si se hace a mano |

## 6. Comparación: a mano vs frameworks

| Paso | A mano | Con frameworks |
|---|---|---|
| 2 · Cargar | `requests` + BeautifulSoup, uno por fuente | Loader con interfaz común para decenas de fuentes |
| 3 · Dividir | Función de corte propia | `RecursiveCharacterTextSplitter` |
| 4-5 · Embeddings y almacén | SDK + numpy (lotes y persistencia a cargo del código) | Una línea, con base vectorial intercambiable |
| 6-7 · Pregunta y búsqueda | Similitud de coseno escrita a mano | Retriever estándar, mejorable con multi-query, reranking, etc. |
| 8-9 · Prompt y respuesta | f-strings y llamada directa a la API | Plantillas y cadena con `\|`, con streaming y asincronía |
| 10 · Observabilidad | Logging propio (JSONL) | LangSmith automático, con panel |
| 11 · Evaluación | Script de pruebas propio | Datasets, evaluadores y comparación de experimentos |
| 12 · Agentes | Bucle y estado escritos a mano | LangGraph |

| | A mano | Con frameworks |
|---|---|---|
| **Pros** | Control total y cero «magia»; pocas dependencias y menos roturas por actualizaciones; se aprende cómo funciona RAG por dentro; más liviano en producción | Muchísimo menos código para empezar; piezas intercambiables (modelo, base vectorial); agentes y flujos con estado listos; trazas y evaluación integradas |
| **Contras** | Se reescriben piezas ya resueltas; cambiar de proveedor exige tocar código; lo avanzado (agentes, reranking) cuesta mucho; observabilidad y evaluación las construye uno | Capas de abstracción: más difícil ver qué ocurre al fallar; la API cambia rápido y rompe código; más código ajeno en producción; LangSmith envía trazas a un servicio externo |

**Cuál elegir:**
- **Aprender o prototipo pequeño:** construir la Parte A al menos una vez; se entiende lo que esconde el framework.
- **Producto con varios pasos, agentes o equipo:** frameworks, sobre todo LangGraph.
- **Observabilidad:** casi siempre conviene una herramienta (LangSmith o Langfuse), aunque el resto sea a mano.
- **Camino mixto, muy común:** empezar a mano, detectar dónde duele y adoptar el framework solo en esas piezas.

## 7. Errores comunes y cómo detectarlos

| Síntoma | Qué revisar |
|---|---|
| La respuesta inventa datos | Mirar en la traza si el contexto traía la información. Si no la traía, el problema es de recuperación; si la traía y aun así inventó, reforzar la instrucción del prompt |
| «No lo sé» aunque el dato existe | Chunks muy grandes o muy pequeños, o *k* bajo: probar otros tamaños, más solapamiento o más *k* |
| Resultados raros tras cambiar de modelo de embeddings | Hay que reindexar todo: el índice y las preguntas deben usar el mismo modelo |
| Costos altos | Mirar los tokens por consulta en la traza; bajar *k*, acortar los chunks o usar un modelo más barato |
| El código del tutorial no corre | Casi siempre son imports que se movieron entre versiones: revisar la documentación vigente del paquete |

## 8. Glosario

| Término | Significado |
|---|---|
| LLM | Modelo de lenguaje grande: el «cerebro» que redacta las respuestas |
| Token | Pedazo de texto (parte de una palabra) con el que el modelo cuenta y cobra |
| Context window | Cuántos tokens puede leer el modelo en una consulta: su «memoria de trabajo» |
| Chunk | Fragmento de un documento: la «ficha» que se indexa y se recupera |
| Embedding | Lista de números que representa el significado de un texto |
| Vector store | Base de datos especializada en guardar embeddings y buscar los más cercanos |
| Similitud de coseno | Medida de qué tan parecidos son dos vectores |
| Top-k | Los *k* resultados más parecidos a la pregunta |
| Retriever | Componente que, dada una pregunta, devuelve los chunks relevantes |
| Prompt | El texto completo que se le entrega al modelo (instrucciones, contexto y pregunta) |
| Alucinación | Cuando el modelo inventa algo que suena creíble pero es falso |
| Chain / LCEL | Cadena de componentes conectados con `\|` |
| Tool calling | Capacidad del modelo de pedir que se ejecute una función (buscar, calcular) |
| Agente | Sistema donde el modelo decide qué pasos y herramientas usar para resolver una tarea |
| Tracing | Registro detallado, paso a paso, de lo que hizo el sistema en cada consulta |
| Evaluación | Medir con preguntas de prueba si el sistema responde bien |
| Trace / Span | Registro de una consulta completa / de cada paso dentro de ella |
| Golden set | Conjunto fijo de preguntas con respuesta correcta para evaluar |
| LLM-as-judge | Un modelo que califica las respuestas de otro |
| Reranker | Componente que reordena los chunks recuperados y deja arriba los más útiles |
| Búsqueda híbrida | Combina búsqueda por significado (vectores) y por palabras clave (BM25) |
| Faithfulness | Qué tanto de la respuesta está respaldado por el contexto: lo opuesto a alucinar |

## 9. Historial de versiones

| Versión | Fecha | Cambios |
|---|---|---|
| 1.0 | 8 de noviembre de 2026 | Versión inicial: concepto, RAG manual (12 pasos), RAG con frameworks (12 pasos), comparación, errores comunes y glosario |
| 1.1 | 8 de noviembre de 2026 | Cuadro «Herramientas necesarias» con enlaces en cada paso; ejemplo de agente actualizado a `create_agent` |
| 1.2 | 8 de noviembre de 2026 | Sección de indicadores: 16 en cuatro grupos, vocabulario técnico, tabla de decisión, proceso de evaluación y herramientas; glosario ampliado |
| 1.3 | 8 de noviembre de 2026 | Cuadro «Objetivo de este paso» (técnico y simple) en cada uno de los 24 pasos |
| 1.3 · solo teoría | 10 de noviembre de 2026 | Versión para el proyecto de la oficina agéntica: Markdown, sin ejemplos puntuales, con las tablas de indicadores unificadas. Las filas anteriores describen el documento original |

## Fuentes

- Serie de videos «RAG From Scratch», LangChain (parte 1: motivación y flujo; notebook de las partes 1 a 4).
- Diapositiva «Connecting LLMs to external data is a central need», basada en la analogía de sistema operativo de LLMs de Andrej Karpathy.
- Documentación de LangChain, LangGraph y LangSmith: confirmar allí nombres y versiones vigentes.

## Qué se omitió del original

Esta es la versión de **solo teoría** para el proyecto. Del documento original (`Rag versus Rag Frameworks.html`) se quitó o se generalizó:

- Las preguntas, respuestas esperadas y nombres de ejemplo de los fragmentos de código (un plazo de devolución, una persona responsable, un artículo sobre un tema), que ahora son marcadores genéricos (`pregunta 1`, `respuesta esperada 1`, `URL`).
- La dirección web de ejemplo y el nombre de proyecto de ejemplo en LangSmith.
- La cifra de ejemplo de mejora entre versiones (de un porcentaje a otro) y las menciones a sistemas concretos de un negocio (contratos, CRM, ERP, manuales), que ahora dicen «datos propios de una organización».
- Los enlaces de cada paso a sitios externos (se conservan los nombres de las herramientas) y el script del botón flotante del índice.

Se conservaron los ejemplos generales (la analogía del examen a libro abierto y del sistema operativo, «reembolso» y «devolución de dinero», las tablas de síntomas) y el código de muestra con datos genéricos. Además, se corrigió la función de chunking, que en el texto extraído del HTML original aparecía con un fragmento cortado.

El original está en la carpeta de descargas de Juanse y no está en el proyecto.
