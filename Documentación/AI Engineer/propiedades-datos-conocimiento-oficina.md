# Datos y conocimiento: con qué trabaja el agente

Un agente es tan bueno como la información que recibe. El RAG (A6) y la memoria (A5) del checklist (`checklist-ingenieria-agentica-teoria.md`) son puntos sueltos dentro del arnés, pero la información con la que trabaja el agente es un tema aparte. Es una lista propia del proyecto, **aparte de los 31 puntos del checklist**, que se queda como está. Redactada el 2026-11-17.

| # | Punto | En palabras simples | Cómo lo tenemos hoy | Estado |
|---|---|---|---|---|
| D1 | Fuentes de datos y su calidad | De dónde sale lo que el agente lee y qué tan confiable es | El corpus de la oficina (`biblioteca-oficina`) entra solo con archivos `.md`, nunca HTML, `.env`, trazas ni `1-gemini/`. Cada trozo lleva tipo, oficina, fecha y vigencia. Los repositorios externos tienen su índice en su propio repositorio. **No hay una revisión de la calidad de las fuentes** (documentos repetidos, desactualizados o que se contradicen) | ◐ |
| D2 | Indexación y actualización | Cómo entra el conocimiento nuevo y cómo se mantiene al día | El indexador es incremental y reconstruye todo cuando cambia el troceo (unos 22 minutos). El índice se puede rehacer en cualquier momento desde los documentos y no va a Git. **Nadie lo dispara solo:** hay que acordarse de reindexar y de volver a medir cuando entran muchos documentos nuevos | ◐ |
| D3 | Qué manda cuando no coinciden | Si la memoria y la fuente real dicen cosas distintas, cuál gana | Hay dos reglas parciales: «lo vigente primero» (una decisión tachada en `DECISIONES.md` queda fuera de las búsquedas) y que las trazas crudas son la fuente de verdad sobre el índice SQLite, que se rehace desde ellas. **No encontré escrita una regla** para cuando la documentación y el código real no coinciden | ◐ |
| D4 | Medir si la búsqueda acierta | Un examen con preguntas y respuestas esperadas | Golden set de 32 preguntas, `indicadores.py` y una prueba de valor (el RAG se queda solo si acierta 8 de 10 y gasta al menos 80 % menos que leer los archivos). Cinco preguntas siguen sin acierto. **Dos cifras sin reconciliar:** la última medición guardada (2026-11-13, k=8) da 0,812 y el LEEME del RAG da 0,844 con trozos de 900. Además `indicadores.py` mide con k=5 por defecto mientras el uso es k=8 | ✅ medido · ◐ detalles |

La carpeta de memoria semántica (`3-claude/memoria/semantica/`) sigue vacía a propósito: hoy la memoria de largo plazo la cubren el RAG y las trazas.

## Qué falta, en orden
1. **D4:** reconciliar las dos cifras y alinear el k de `indicadores.py` con el de uso. Es lo más barato.
2. **D3:** escribir la regla de qué manda cuando la documentación y el código real no coinciden.
3. **D1 y D2:** revisar la calidad de las fuentes y decidir si la reindexación se dispara sola o a mano.

Cada vez que el corpus crece, el acierto puede bajar: ya pasó de 0,781 a 0,75 (A56).
