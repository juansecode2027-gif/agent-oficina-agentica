# Memoria procedimental

«Cómo se hace»: las versiones **aprobadas** de las fichas de los agentes, las rúbricas, los grafos de los loops, las reglas de cada piso, sus documentos compartidos y los
permisos por rol. Es la única memoria que cambia el comportamiento de los agentes, por eso solo cambia cuando Juanse aprueba (decisiones A49 y A91).

Los textos viven donde siempre (`departamentos/<piso>/`, `arnes/grafo/`, `arnes/permisos-por-rol/`), versionados en Git. Esta carpeta guarda el
**registro de qué versión está aprobada** y es la única fuente de verdad (`arnes/versiones/` no guarda nada).

| Archivo | Qué es |
|---|---|
| `registro.py` | Herramienta: revisa, resume, aprueba, vuelve atrás y cruza una corrida con lo aprobado |
| `vigente.json` | Lo aprobado: versión, hash del texto exacto, commit, quién, cuándo y el historial. **No existe hasta que apruebes algo**; se guarda en Git |

## Uso
```
python -I 3-claude/memoria/procedimental/registro.py revisar                              # qué falta aprobar, en todos los pisos
python -I 3-claude/memoria/procedimental/registro.py resumen --piso ai-engineering        # tabla por agente; permisos y reglas aparte
python -I 3-claude/memoria/procedimental/registro.py aprobar --piso ai-engineering --por Juanse
python -I 3-claude/memoria/procedimental/registro.py aprobar --id permisos:ai-engineering/permisos --por Juanse --nota "revisado"
python -I 3-claude/memoria/procedimental/registro.py volver --id ficha:ai-engineering/analista-ia      # --a 0.2.6 para una versión concreta
python -I 3-claude/memoria/procedimental/registro.py --corrida <id>                       # ¿esa corrida usó lo aprobado?
```

## Número de versión (`x.y.z`)
| Qué cambió | Sube | Cómo se aprueba |
|---|---|---|
| Arreglo de redacción | el último | en bloque (`--piso`) |
| Comportamiento: instrucciones, herramienta, criterio o tope | el del medio | uno por uno (`--id`) |
| Contrato entre agentes, o la primera versión probada con línea base | el primero | uno por uno (`--id`) |

También van uno por uno, diga lo que diga el número: cualquier cambio de **permisos**, un cambio de modelo, rol o tope en una ficha, y todo lo
que se agrega o se retira después de la primera aprobación del piso. La **primera** aprobación de un piso va completa y en bloque.

## Estados
- **vigente**: el texto actual es exactamente el que aprobaste.
- **cambiado**: se aprobó antes, pero el archivo cambió desde entonces. Si cambió **sin subir el número**, no se puede aprobar y una prueba falla.
- **sin aprobar**: nunca se aprobó. Hoy todo está así: nada se da por aprobado sin que lo digas.
- **retirado**: estaba aprobado y el archivo ya no existe. Se retira con `aprobar --id`; su historial se conserva.

## El candado
`correr_fabrica.py` no empieza ni reanuda una corrida real si algo del piso no está vigente, y lista qué falta. Con `--prueba` corre igual
(gasta del plan), queda marcada y no cuenta para la línea base ni para comparar. Una corrida de prueba nunca se vuelve real.

## Volver atrás
`volver` recupera la versión aprobada anterior en una rama `claude/volver-…`, con un número nuevo y la marca `revierte_a`. No toca tu carpeta de
trabajo, no sube nada y no aprueba: la revisas, la unes y la apruebas.

## Reglas
- Aprobar no edita las fichas: anota el hash de lo que viste y el commit que lo contiene, así que pide commit antes.
- Ningún agente puede escribir esta carpeta: la guardia la niega entera, diga lo que diga su permiso. Tampoco la cambian el repositorio ni las trazas.
- El hash es el mismo que las trazas anotan en `rubrica_aplicada`, así que una corrida se puede cruzar con lo aprobado.
- Siguiente pieza (aplazada): propuestas de cambio generadas desde el historial, en `propuestas/`. Se aprueban aquí, nunca se aplican solas.
