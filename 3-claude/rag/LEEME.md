# RAG de la oficina

El sistema que busca en los documentos de la oficina y devuelve los fragmentos que responden una pregunta, **siempre con su cita** (`archivo#sección`). Así un agente no tiene que leer toda la documentación: pregunta y recibe solo lo que necesita. Se ve en el hangar **RAG** (lo dibuja Gemini) y lo construye y mantiene el piso AI Engineering.

- Por qué existe y cuándo se usa: `Documentación/RAG/decisiones-rag/decision-rag-biblioteca-oficina.md`.
- Cómo es, paso por paso frente a la teoría: `Documentación/RAG/arquitectura-rag-oficina.md`.

## Archivos

| Archivo | Paso de la teoría | Qué hace |
|---|---|---|
| `corpus/<id>.json` | 2 | Qué entra a cada corpus y qué no. Cada corpus tiene su índice y no se mezcla con otros |
| `indexador.py` | 2 a 5 | Carga solo `.md`, trocea por sección, guarda metadatos (tipo, oficina, fecha, vigencia), calcula embeddings locales y arma el índice |
| `buscador.py` | 6 a 12 | La herramienta `buscar-conocimiento`: búsqueda por texto y por significado, unidas, con cita, vigencia y «no sé» |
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

## Reglas

1. **Solo `.md`.** Nunca HTML, `.env`, trazas, `1-gemini/` ni carpetas archivadas.
2. **Los datos no salen de la máquina:** el modelo de embeddings es local (`BAAI/bge-m3`).
3. **Cita o «no sé».** Cada resultado dice de qué archivo y sección sale; si nada supera el umbral, la respuesta es «no sé».
4. **Lo vigente primero.** Una decisión tachada en `DECISIONES.md` queda fuera, salvo que se pida explícitamente.
5. **Cada oficina, sus corpus.** El corpus dice qué oficinas pueden consultarlo.
6. **Trazas siempre** (A37): cada indexación, búsqueda y evaluación deja su evento en `memoria/episodica/crudas/ai-engineering/rag/`.
7. **La prueba de valor:** el RAG se queda solo si acierta 8 de cada 10 preguntas y gasta al menos 80 % menos que leer los archivos completos. Si no, se quita.
8. **Los repositorios externos** tienen su índice en su propio repositorio, nunca aquí.
