# Memoria del proyecto (hangar 11)

Tres tipos de memoria, con los nombres oficiales que lleva el letrero del hangar:

| Carpeta | Tipo | Qué guarda | ¿Va a Git? |
|---|---|---|---|
| `semantica/` | Semantic Memory | Lo que se sabe: enlaza a CLAUDE.md, DECISIONES, NOTAS y la planeación (no los copia) | Sí |
| `episodica/` | Episodic Memory | Lo que pasó: trazas de los loops en tres capas | **No** (puede traer datos de repositorios) |
| `procedimental/` | Procedural Memory | Cómo se hace: versiones aprobadas de perfiles, reglas, pasos de loop y casos de prueba | Sí |

## Episódica: las tres capas

```
episodica/
├── crudas/    una línea JSON por evento, solo se agrega; al cerrar la corrida queda de solo lectura
├── trabajo/   copia de una corrida con las anotaciones de Juanse («bien» o «mal» y por qué)
└── casos/     las fallas convertidas en casos de prueba (por construir)
```

Las escribe `3-claude/arnes/motor/trazas.py`. El formato (JSON Lines con corrida, paso, agente, modelo, tokens y estado) es neutro para poder exportarlo a LangSmith o Langfuse cuando se haga LLMOps (candidato P14). Hasta entonces las trazas **no salen de la máquina**.

## Cómo se mejora (el «entrenamiento»)

No se reentrena el modelo. Se mejoran las instrucciones, los ejemplos, las reglas y los pasos del loop:

1. La corrida deja su traza cruda.
2. Juanse anota las buenas y las malas en la capa de trabajo.
3. Las fallas pasan a casos de prueba.
4. Se propone un cambio a la memoria procedimental; **solo se aplica con aprobación de Juanse**.
5. Se vuelve a correr y se compara con la línea base.

La memoria procedimental es la única que cambia el comportamiento de los agentes, por eso el repositorio y las trazas (datos no confiables) nunca la modifican solos.
