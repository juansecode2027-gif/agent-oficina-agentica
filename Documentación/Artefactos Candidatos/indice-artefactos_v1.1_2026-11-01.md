> Versión en Markdown de `Artefactos Candidatos/indice-artefactos_v1.1_2026-11-01.html`, para que los agentes la lean con menos tokens. El HTML sigue siendo el original: si cambia, se regenera este archivo.

# Índice de artefactos

Proyecto: Cursos Sean · Harness, Loop, Eval, RAG
 Versión 1.1 Actualizado: 2026-11-01 2 artefactos

## Artefactos

ARTEFACTO 1

### Nudo de memoria

Página de referencia sobre la memoria persistente de un agente: qué es, de qué tipos hay, dónde se guarda y cómo entra y sale del contexto en cada respuesta.

- Entender que la memoria es externa al modelo (no es entrenamiento) y la maneja el arnés
- Comparar la memoria procedural, semántica y episódica: dónde vive cada una y cómo se busca
- Seguir los dos diagramas: camino de lectura (pasos 1 a 7) y de escritura (pasos 8 y 9)
- Ver los 9 pasos con “En simple”, “Técnico” y un ejemplo inmobiliario
- Tomar como base las tablas y el SQL de Supabase con pgvector, y los 7 pasos para implementarlo

 Abrir artefacto → (https://claude.ai/artifact/Pyx1HnFs2EGBWqKz4soGfb) Memoria · Arnés · RAG ↑ volver al índice

ARTEFACTO 2

### Guardrail en vivo

Simulación interactiva que muestra cómo viaja una solicitud por los guardrails de un agente de IA, con cada proceso numerado en orden y explicado en términos técnicos y en palabras simples.

- Probar cinco casos: consulta normal, intento de manipulación, acción peligrosa, datos privados y agente en bucle
- Ver qué guardia actúa en cada paso (entrada, herramientas, salida y control del loop) y qué mensaje revisa
- Tocar cada número para leer la explicación técnica junto a su equivalente en lenguaje cotidiano
- Usarlo para explicar guardrails a clientes sin tecnicismos

 Abrir artefacto → (https://claude.ai/artifact/Ak8b4YdfGDVmm6r625Mkub) Guardrails · Harness · Loop ↑ volver al índice

## Historial de versiones

| Versión | Fecha | Cambios |
|---|---|---|
| **v1.1** | 2026-11-01 | Se agregan los artefactos de las sesiones del proyecto: Nudo de memoria y Guardrail en vivo. |
| **v1.0** | 2026-11-01 | Creación del índice (sin artefactos todavía). |

 Para agregar un artefacto: añade un objeto al arreglo `ARTEFACTOS` (al final de este archivo), sube la versión en `VERSION`, y registra el cambio en `HISTORIAL`.   ↑ Índice
