# Evals

Para saber **qué medir y cómo** manda la guía de criterios v2.6 (5 tipos de eval, 39 indicadores y el pipeline de punta a punta), traída el 2026-12-08 de los artefactos de Juanse. `evals-teoria.md` se conserva como complemento: trae las 16 fórmulas, los loops y el glosario, que la guía nueva no tiene.

| Archivo | Qué es |
|---|---|
| `teoria-criterios-evals_v2.6_2026-12-08_sin-ejemplos.md` | **La guía vigente** de criterios y pipeline, en texto y sin los recuadros de ejemplo. Es la que se lee y la que busca el RAG |
| `dashboard-indicadores-evals_v1.9_2026-12-08_sin-ejemplos.md` | Los 39 indicadores, qué hacer con cada resultado y cómo se arma la tabla de calificación |
| `criterios-evaluacion-evals-v2.6_2026-12-08.html` y `dashboard-indicadores-evals-v1.9_2026-12-08.html` | Los originales con formato, **con ejemplos de un CRM de ventas inventado**: son para Juanse, los agentes no los leen (el RAG excluye los HTML). Se les quitó el «Historial de prompts» (el repositorio es público; sigue en los artefactos originales); lo demás no se edita aquí |
| `evals-teoria.md` | Complemento: fórmulas, loops y glosario. Es lo que cita el panel de memoria |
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
