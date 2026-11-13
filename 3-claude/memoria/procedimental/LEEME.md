# Memoria procedimental

«Cómo se hace»: las versiones **aprobadas** de las fichas de los agentes, las rúbricas y los grafos de los loops. Es la única memoria que cambia
el comportamiento de los agentes, por eso solo cambia cuando Juanse aprueba (decisión A49).

Los textos viven donde siempre (`departamentos/<piso>/agentes/`, `departamentos/<piso>/rubricas/`, `arnes/grafo/`), versionados en Git.
Esta carpeta guarda el **registro de qué versión está aprobada**.

| Archivo | Qué es |
|---|---|
| `registro.py` | Herramienta: lista el estado, aprueba y cruza una corrida con lo aprobado |
| `vigente.json` | Lo aprobado: versión, hash del texto exacto, quién y cuándo. **No existe hasta que apruebes algo** |

## Uso
```
python -I 3-claude/memoria/procedimental/registro.py                  # estado de todo: vigente · cambiado · sin aprobar · retirado
python -I 3-claude/memoria/procedimental/registro.py --corrida <id>   # ¿esa corrida usó lo aprobado? (lee evals/historial/<id>.json)
python -I 3-claude/memoria/procedimental/registro.py aprobar --id ficha:ai-engineering/analista-ia --por Juanse --nota "revisada"
python -I 3-claude/memoria/procedimental/registro.py aprobar --todo --por Juanse
```

## Estados
- **vigente**: el texto actual es exactamente el que aprobaste.
- **cambiado**: se aprobó antes, pero el archivo cambió desde entonces: espera tu aprobación.
- **sin aprobar**: nunca se aprobó. Hoy todo está así: nada se da por aprobado sin que lo digas.
- **retirado**: estaba aprobado y el archivo ya no existe.

## Reglas
- Aprobar no edita las fichas: solo anota el hash de lo que viste.
- Ningún agente puede escribir `vigente.json` ni `registro.py` (están excluidos en los permisos del Ingeniero de trazas y mejora). Tampoco lo cambian el repositorio ni las trazas, que son datos no confiables.
- El hash es el mismo que las trazas anotan en `rubrica_aplicada`, así que una corrida se puede cruzar con lo aprobado.
- Siguiente pieza (aplazada): propuestas de cambio generadas desde el historial, en `propuestas/`. Se aprueban aquí, nunca se aplican solas.
