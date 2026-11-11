# Decisión RAG · Marketing digital (artefactos para la fábrica de libros)

> Decisión por proceso, con el criterio de `Documentación/Planeación del proyecto/claude-replanteo-piso-ai-engineering.md`. Fecha: 2026-11-10. Estado: **sí, aplazado hasta exportar los artefactos**.

## El proceso

La fábrica de libros de Marketing digital arma cada libro a partir de los artefactos de Juanse en claude.ai (unos 166). El Curador reúne lo que dicen sobre un tema, el Redactor escribe los capítulos y el Revisor de cumplimiento comprueba que cada afirmación tenga su fuente.

## ¿Hace falta RAG?

**Sí.** Cumple los tres criterios del «sí»:

| Criterio | En este proceso |
|---|---|
| El conocimiento es grande y no cabe en el contexto | 166 artefactos; un agente tiene un tope de 40.000 tokens por llamada |
| Hay que citar la fuente | Solo entra lo que Juanse confirme como propio, y cada capítulo debe decir de qué artefacto salió |
| Los datos son privados | Son de Juanse; con embeddings locales no salen de su máquina |

Ninguna alternativa del «no» sirve: no es conocimiento pequeño ni estable, no son datos estructurados para una consulta SQL, y no se sabe de antemano qué artefacto leer para cada tema.

## Qué falta para construirlo

1. **Exportar los artefactos** de claude.ai a una carpeta local en `.md`: los agentes no pueden abrir enlaces privados.
2. Escribir esa carpeta en `3-claude/rag/corpus/marketing-artefactos.json` y activarlo.
3. Un golden set propio con preguntas sobre los temas de los libros.

## Cómo se usaría

El Curador pregunta por un tema y recibe los fragmentos de todos los artefactos que hablan de él, con el identificador de cada uno; el Redactor escribe con esos fragmentos y cita la fuente; el Revisor de cumplimiento comprueba las citas; el Guionista saca de ahí las ideas de los videos. Solo Marketing digital puede consultar este corpus.
