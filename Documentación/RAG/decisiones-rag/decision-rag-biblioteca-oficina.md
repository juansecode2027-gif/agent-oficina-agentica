# Decisión RAG · Biblioteca de la oficina

> Decisión por proceso, con el criterio de `Documentación/Planeación del proyecto/claude-replanteo-piso-ai-engineering.md`. Fecha: 2026-11-10. Estado: **sí, construido y medido** (decisión A40). Desde el 2026-12-08 el buscador además redacta una respuesta cuando se le pide (decisión A94). Escrita por el rol de Arquitecto; la aprueba Juanse.

## El proceso

Los agentes de AI Engineering diseñan los agentes, loops y orquestaciones de los demás pisos. Para hacerlo bien tienen que consultar las reglas del proyecto, las decisiones vigentes, las fichas de los pisos y la teoría (loops, evals, checklist, RAG).

## ¿Hace falta RAG?

**Sí.** Cumple dos de los tres criterios del «sí», y los tres del «no» no aplican:

| Criterio | En este proceso |
|---|---|
| Conocimiento grande o que cambia seguido y no cabe en el contexto | **Sí.** 118 documentos, 1.703 trozos y unos **227.000 tokens**, frente a un tope de **40.000 tokens por llamada**. Crece cada día |
| Hay que citar la fuente | **Sí.** Cada decisión de diseño debe poder rastrearse a la regla o decisión de la que sale (`DECISIONES.md#A31`) |
| Datos privados y distintos por usuario | No: es documentación interna, igual para todos |
| Conocimiento pequeño y estable (iría en el prompt) | No: es grande y cambia a diario |
| Datos estructurados (mejor una consulta SQL) | No: son documentos de texto |
| Ya se sabe qué archivo leer | No: la regla que importa puede estar en un candidato aplazado o en el `reglas.md` de otro piso |

**Esto corrige la lectura previa del documento de replanteo** («no por ahora»): al medir el corpus, la documentación ya no cabe razonablemente en el contexto de un agente.

## La evidencia: se midió antes de decidir

32 preguntas reales sobre nuestros documentos (`3-claude/rag/evals/golden-biblioteca-oficina.json`), cada una con las fuentes donde está la respuesta. Se mide con k = 5 trozos devueltos.

| Indicador | Solo texto (FTS5) | Mixto (texto + significado, `bge-m3` local) |
|---|---|---|
| Hit Rate@5 (acierta con alguno de los 5) | 0,53 | **0,81** |
| MRR (qué tan arriba sale el primer acierto) | 0,41 | 0,59 |
| Context Precision | 0,32 | 0,39 |
| Context Recall | 0,47 | 0,67 |
| Tokens por consulta | 888 | **848** |
| Tokens leyendo los archivos completos | 7.797 | 8.039 |
| **Ahorro de tokens** | 89 % | **90 %** |
| Latencia p50 / p95 (modelo ya cargado) | 7 / 13 ms | 218 / 439 ms |
| Error rate | 0 | 0 |

**Prueba de valor** (hit rate ≥ 0,8 y ahorro ≥ 80 % frente a leer los archivos completos): **pasa**, con el modo mixto. Con solo búsqueda de texto no pasaba (0,53): la búsqueda por significado es la que hace que el RAG se gane su lugar.

## Lo que no se ha medido todavía

- **Generación** (fidelidad, exactitud, alucinación, exactitud de las citas, acierto al decir «no sé»): necesita el ejecutor real y un juez.
- **Usuarios** (feedback, escalaciones): necesita uso real.
- El hit rate pasa por poco (0,81 contra un umbral de 0,80). Seis preguntas siguen sin acierto (q01, q11, q12, q18, q27, q29): son el primer material del Loop 4.

## Cómo se mejora (una perilla por ciclo)

Candidatos, en este orden y de uno en uno: más resultados devueltos (k), reordenamiento de resultados, trozos más pequeños, reformular la pregunta del agente. Cada cambio se mide contra esta línea base y solo se queda si mejora sin empeorar el ahorro.

## Cómo se usa

Los agentes llaman a la herramienta `buscar-conocimiento` (`3-claude/rag/buscador.py`): reciben de 3 a 5 trozos con su cita (`archivo#sección`), fecha y vigencia; las decisiones reemplazadas quedan fuera por defecto; si ningún trozo supera el umbral, la respuesta es «no sé». Cada búsqueda deja su traza (A37). Arquitectura: `arquitectura-rag-oficina.md`.

## Condición para quitarlo

Si en un re-medido el hit rate baja de 0,8 o el ahorro de 80 %, o si el Evaluador mide que los agentes no responden mejor ni más barato que leyendo los archivos, se quita o se ajusta.
