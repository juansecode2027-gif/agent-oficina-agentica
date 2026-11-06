# Motor mínimo del arnés

Corre el loop de **un piso** (nivel 2 del arnés, decisión A18). Es código determinístico: **no llama a Claude**. Recibe un *ejecutor* que hace el trabajo de cada paso; hoy solo existe el simulado.

| Archivo | Qué hace |
|---|---|
| `motor.py` | Recorre el grafo: pasos en orden, grupos en paralelo, loops de corrección, puertas de aprobación y pausa |
| `perfil.py` | Lee el encabezado de un perfil de agente (id, rol, modelo, tope) |
| `topes.py` | Tope por llamada (40.000) y por trabajo `(agentes + 6) × 40.000` |
| `trazas.py` | Escribe la memoria episódica en tres capas y tapa secretos |
| `aprobacion.py` | Aprobación humana: terminal, fija (pruebas) o por el estado (la responde otro canal) |
| `estado.py` | SQLite: cola, aprobaciones pendientes con «gana la primera respuesta», índice de trazas y consultas |
| `cola.py` | Cola de repositorios, máximo 3 activos, sobre SQLite |
| `estado_cli.py` | Consola: ver y responder aprobaciones, ver la cola, indexar y consultar trazas |
| `ejecutor.py` | Interfaz del ejecutor y el ejecutor simulado |
| `simular.py` | Corre un piso completo con agentes simulados |
| `pruebas/` | 43 pruebas sin gastar tokens |

El grafo de cada piso vive en `3-claude/arnes/grafo/<piso>.json` y se escribe a partir de su `orquestaciones/*.md`. Hoy existe el de `recepcion-triaje`.

## Comandos (desde la raíz del repositorio)

```
python -I -m unittest discover -s 3-claude/arnes/motor/pruebas -v
python -I 3-claude/arnes/motor/simular.py recepcion-triaje --auto
python -I 3-claude/arnes/motor/simular.py recepcion-triaje --auto --falla-revision 4   # escala

# aprobación por el estado: la corrida espera y la respondes desde otra terminal
python -I 3-claude/arnes/motor/simular.py recepcion-triaje --por-estado
python -I 3-claude/arnes/motor/estado_cli.py pendientes                  # el Centro ve todo
python -I 3-claude/arnes/motor/estado_cli.py pendientes --piso recepcion-triaje   # una oficina ve lo suyo
python -I 3-claude/arnes/motor/estado_cli.py responder 1 si --desde centro
python -I 3-claude/arnes/motor/estado_cli.py consultas                   # tokens por piso y agente, correcciones
```

## Reglas que hace cumplir

- Máximo 3 vueltas por loop de corrección; a la siguiente, `escalada`. El grafo no puede pedir más de 3.
- La corrección vuelve solo al agente responsable, no a todo el piso.
- **Revisores en paralelo** (por ejemplo el Tester y el Revisor de Frontend y Backend): el motor junta los hallazgos que bloquean de todos, no solo del primero. Cuenta una sola vuelta, manda cada hallazgo a su responsable y, después de corregir, **vuelve a correr a todos los revisores del grupo**, porque la corrección pudo romper algo que otro ya había dado por bueno.
- Tope de tokens por llamada y por trabajo; al pasarse, la corrida termina en `tope`.
- Interruptor de pausa: si existe `3-claude/arnes/estado-local/PAUSA`, la corrida se detiene antes del siguiente paso.
- Aprobación: un paso puede pedirla antes de ejecutarse (`aprobacion_antes`, para el piso Datos) o ser una puerta (`aprobacion`). Sin respuesta afirmativa, la corrida termina en `rechazada`. Por el estado, gana la primera respuesta, queda registrado desde dónde (`terminal`, `oficina` o `centro`) y, si nadie responde en el tiempo máximo, vence y cuenta como rechazada.
- Alcance por piso: una oficina solo ve y responde lo de su piso; el Centro, todo. Una oficina que intenta responder otro piso recibe un error y no cambia nada.
- Cada evento queda en la traza cruda. Se guardan cantidades y nombres; el único texto libre es `resumen` (280 caracteres, secretos tapados).
- Orden de las trazas: cada una se guarda en `<capa>/<oficina>/<orquestación>/`; el motor rechaza una traza que no sea de la oficina de su grafo.

## Lo que falta (en este orden)

1. **Ejecutor real** con `claude_agent_sdk`, en `3-claude/agentes-sdk/` (llama a Claude, así que va aparte). Debe cumplir: repositorio como dato no confiable, permisos por rol, copia de trabajo.
2. Grafos de Frontend, Backend y Datos.
3. Estado del repositorio por corrida (documentos de cada paso) y entregas entre pisos por la ficha de ruta.
4. Aprobación por el panel visual (Gemini).
5. Script que lee las trazas y propone mejoras (memoria procedimental).

Límites de esta versión: las corridas no se reanudan tras un corte; la pausa se revisa entre pasos, no durante uno; el motor todavía no pide la cola (la usa quien lance las corridas).
