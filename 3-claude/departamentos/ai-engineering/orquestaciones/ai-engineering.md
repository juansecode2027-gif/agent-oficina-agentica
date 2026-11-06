---
id: ai-engineering
nombre: Núcleo de AI Engineering
departamento: ai-engineering
lider: lider-ai-engineering
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Núcleo de AI Engineering

## 1. Equipo

| Agente | Modelo | Rol | Paso del loop |
|---|---|---|---|
| `lider-ai-engineering` | Opus | Líder | 2, 3, resumen y aprobación |
| `analista-ia` | Sonnet | Solo lectura | 1 |
| `arquitecto-soluciones-ia` | Opus | Diseño | 4 |
| `evaluador-ia` | Sonnet | Evaluación | 5 y 8 |
| `revisor-seguridad-costos-ia` | Opus | Solo lectura | 8 |
| `ingeniero-modelo-costo` | Sonnet | Escritura de código | 6 |
| `ingeniero-prompts` | Sonnet | Escritura de código | 7 |
| `ingeniero-ingesta-troceado` | Sonnet | Escritura de código | 6 |
| `ingeniero-busqueda-citas` | Sonnet | Escritura de código | 7 |
| `ingeniero-herramientas-mcp` | Sonnet | Escritura de código | 6 |
| `ingeniero-agentes` | Sonnet | Escritura de código | 7 |
| `ingeniero-automatizacion` | Sonnet | Escritura de código | 6, opcional |
| `ingeniero-documentos-multimodal` | Sonnet | Escritura de código | 6, opcional |

## 2. Entrada

Por el arnés del proyecto: la copia de trabajo y la ficha de ruta. Si Datos preparó los datos que alimentan la búsqueda, también su entrega.

## 3. Loop principal

1. **Diagnóstico.** El Analista escribe `diagnostico-ia.md`.
2. **Preguntas.** El Líder junta lo que falta del stack en una sola pregunta para Juanse. El motor solo se detiene si hay preguntas.
3. **Plan.** El Líder escribe `plan.md` y activa solo los especialistas que el trabajo necesita.
4. **Diseño.** El Arquitecto escribe `diseno-ia.md`: enfoque, reparto, criterios de medición y tope de costo.
5. **Línea base.** El Evaluador mide cómo está la solución hoy y escribe `linea-base.md`.
6. **Construcción, primera ola (en paralelo).** Modelo y costo, ingesta y troceado, herramientas MCP y, si se activaron, automatización (con aprobación previa de Juanse) y documentos y multimodal.
7. **Construcción, segunda ola (en paralelo).** Prompts, búsqueda y citas, y agentes. Cada uno depende de algo de la primera ola: el prompt del modelo, la búsqueda de la ingesta y los agentes de las herramientas.
8. **Revisión (en paralelo).** El Evaluador compara contra la línea base con la misma prueba y el Revisor mira seguridad y costo.
9. **Resumen y aprobación.** El Líder escribe `resumen-aprobacion.md` con el antes y el después, y Juanse aprueba.

## 4. Paralelo

- **Olas de construcción:** en cada ola, cada especialista trabaja en su parte. La segunda ola espera a la primera porque depende de ella.
- **Revisión:** el Evaluador ejecuta pruebas de calidad y el Revisor solo lee, así que no se pisan.

## 5. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo | Si no se resuelve |
|---|---|---|---|---|
| Calidad | Evaluador: no mejora frente a la línea base | Solo al especialista responsable | 3 vueltas | El Líder escala a Juanse |
| Costo | Revisor: el gasto pasa el tope | Ingeniero de modelo y costo | 3 vueltas | El Líder escala a Juanse |
| Seguridad | Revisor: instrucciones escondidas o fuga de datos | El especialista responsable | 3 vueltas | El Líder escala a Juanse |
| Diseño | Evaluador o Revisor: el problema es de enfoque | Arquitecto de soluciones de IA | 3 vueltas | El Líder escala a Juanse |

Cada vuelta re-revisa con los dos revisores, porque una corrección puede romper algo que el otro ya había dado por bueno.

## 6. Aprobación

Juanse ve `resumen-aprobacion.md`: objetivo, qué se construyó, el antes y el después medidos con la misma prueba, el costo por llamada, los riesgos y lo pendiente. Es la única aprobación del piso, salvo la aprobación previa de la automatización. Si rechaza, el Líder registra el motivo y se vuelve al plan; esa vuelta cuenta para el tope.

## 7. Salida

Al arnés del proyecto, nunca directo a otro piso: el resumen aprobado y los cambios, con el modelo y los prompts versionados. La vigilancia en producción la hace LLMOps, en el piso Producción (LLMOps).

## 8. Topes

- 40.000 tokens por llamada a un agente.
- 760.000 tokens por trabajo del piso: (13 agentes + 6) × 40.000.
- 3 vueltas por loop de corrección.
- Tiempo máximo: se define con el ejecutor real.

---
Historial: 0.1.0 (2026-11-06) borrador inicial desde planeación v1.9, sección 7.7; arnés v1.1, sección 5; decisiones A10, A14 y A31.
