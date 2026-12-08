# Evals

Aquí viven dos documentos. `evals-teoria.md` es la **teoría** de cómo evaluar agentes de IA (qué es una eval, 4 ejes de tipos, 10 categorías, 16 fórmulas, cómo medir, herramientas y glosario). Es lo que muestra el hangar **Evals** y lo que se consulta cuando diseñemos nuestros propios evals.

| Archivo | Qué es |
|---|---|
| `evals-teoria.md` | La teoría de evals: lo general, sin ejemplos de otros contextos |
| `indicadores-evals-v1.0-2026-11-11.md` y `.html` | **Nuestros** indicadores para los experimentos que optimizan procesos y costos, empezando por el costo por tarea completada con calidad sostenida. Es una definición para decidir; ningún experimento se ha corrido todavía |

## Documentos traídos de artefactos

| Archivo | Qué es |
|---|---|
| `almacenamiento-evals_v1.0_2026-11-26.md` y `.html` | Qué guardar de las evals, dónde y cómo, para usar un framework, dejarlo y volver sin perder información. **Es referencia para decidir: nada de lo que propone (framework, `evals-core`) está construido ni aprobado** |
| `origen.json` | De qué artefacto sale cada copia y su huella: si el artefacto cambia, se actualiza la copia |

## Por qué no está el documento original

El documento original (`evals-adicional`, versión 1.5) trae ejemplos resueltos de otros contextos: agentes de facturas, contratos, cotizaciones, leads… Si estuviera dentro del repositorio, un agente podría leerlo y confundir esos contextos con los de este proyecto. Por eso se guardó **fuera del proyecto**, en una carpeta hermana, y no se debe leer.

Si más adelante hace falta un ejemplo, lo pide Juanse y se trae a propósito, no se busca por su cuenta.

## A tener en cuenta (no se construye ahora)

El hangar **Evals** tiene dos pisos:

- **Piso General:** evals compartidos por todos los que comparten el arnés grande, con un monitor grande de indicadores del proyecto completo.
- **Piso Independiente:** un panel donde se elige a qué se le aplican evals (un piso de la torre como Marketing digital, una orquestación o un agente). Cada elección tiene sus propios evals, independientes de los generales.

Gemini dibuja los monitores y los paneles; los datos los definirá Claude. Candidatos aplazados: P17 (piso General), P18 (datos del panel) y P19 (piso Independiente).

## Cuando saquemos nuestros propios evals

Candidato aplazado P16: datasets, evaluadores y métricas por oficina, hechos con casos nuestros y partiendo de esta teoría y de las trazas reales de la memoria episódica. No se construye hasta que exista el ejecutor real.
