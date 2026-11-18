# Propiedades de LLMOps de la oficina: de medir a decidir

Los puntos L1 a L6 del checklist (`checklist-ingenieria-agentica-teoria.md`) cubren grabar, medir y guardar. Estos seis completan el ciclo: **diagnosticar y decidir si un cambio se publica**. Es una lista propia del proyecto, **aparte de los 31 puntos del checklist**, que se queda como está. Redactada el 2026-11-17.

Lo que depende de datos (L7, L8, L10 y L11) se activa **en su debido momento, cuando haya corridas reales**. Esas corridas gastan del plan de Juanse y se hacen solo con su visto bueno.

| # | Punto | En palabras simples | Cómo lo tenemos hoy | Estado |
|---|---|---|---|---|
| L7 | Jueces y rúbricas | Quién califica (código, otro LLM o una persona) y con qué hoja; el juez también se calibra | Rúbricas por piso con criterios comprobados por código y otros por juez (A54). El juez **no está calibrado**: la ficha del Evaluador pide de 30 a 50 casos anotados por Juanse | ◐ |
| L8 | Experimentos A/B | Probar dos versiones (modelo, prompt o enfoque) con los mismos casos y comparar | `comparador.py` (A67): compara dos versiones de una ficha, una rúbrica o un modelo sobre el mismo caso, con al menos 3 corridas por lado. Construido y probado con agentes simulados; sin corridas reales todo sale «sin datos» | ◐ |
| L9 | Puerta de calidad | Si un cambio baja la calidad o sube el costo más de lo permitido, no pasa | El comparador da el veredicto «empeoró» y existe el registro de aprobación (`registro.py aprobar`), pero **no están conectados**: aprobar no mira ninguna comparación. Hoy nada impide aprobar algo que empeoró | ❌ |
| L10 | Diagnóstico de fallas | Cuando algo sale mal, ubicar en qué paso y por qué, y convertirlo en un caso de prueba | El historial guarda quién devolvió el trabajo y a quién; el dashboard muestra «el más devuelto». **Falta el paso que convierte una falla anotada en un caso de prueba** (la capa `casos` de la memoria episódica está prevista, sin construir) | ◐ |
| L11 | Alertas con umbral | Avisos cuando el costo, el tiempo o la calidad pasan un límite | Hay umbrales **visuales** en el dashboard (por ejemplo «cerca del tope» al 80 %), pero nada avisa a nadie. Lo único que actúa solo es el freno del router | ❌ |
| L12 | Privacidad de trazas | Guardar cantidades y nombres, no contenido sensible | Las trazas guardan cantidades y nombres, tapan secretos y recortan el texto libre; el historial para Git excluye nombres de repositorio, rutas y evidencia | ✅ |

## Orden sugerido al construir
1. **L9 primero.** Es la más barata y la más valiosa: las piezas ya existen y solo hay que conectarlas (para aprobar una versión, el registro exigiría una comparación contra la anterior y la rechazaría si empeoró la calidad o subió el costo más de lo permitido). Se puede probar con agentes simulados, sin gastar del plan.
2. **L7 y L8 con las primeras corridas reales:** calibrar el juez y comparar versiones.
3. **L10 y L11 después**, cuando haya trazas y anotaciones suficientes que diagnosticar o vigilar.

Sin corridas reales, ninguno de estos puntos se puede dar por comprobado.
