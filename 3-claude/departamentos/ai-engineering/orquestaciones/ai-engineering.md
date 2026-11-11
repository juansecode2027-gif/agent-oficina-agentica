---
id: ai-engineering
nombre: Fábrica de agentes (Núcleo de AI Engineering)
departamento: ai-engineering
lider: lider-ai-engineering
version_arnes: "1.1"
vueltas_maximas: 3
estado: borrador
---

# Fábrica de agentes

## 1. Equipo

| Agente | Modelo | Rol |
|---|---|---|
| `lider-ai-engineering` | Opus | Líder |
| `analista-ia` | Sonnet | Solo lectura |
| `arquitecto-soluciones-ia` | Opus | Diseño |
| `ingeniero-modelo-costo` | Sonnet | Escritura |
| `ingeniero-prompts` | Sonnet | Escritura |
| `ingeniero-herramientas-mcp` | Sonnet | Escritura |
| `ingeniero-arnes` | Sonnet | Escritura |
| `ingeniero-orquestacion` | Sonnet | Escritura |
| `ingeniero-memoria-rag` | Sonnet | Escritura |
| `evaluador-ia` | Sonnet | Evaluación |
| `ingeniero-trazas-mejora` | Sonnet | Escritura |
| `revisor-seguridad-costos-ia` | Opus | Solo lectura |

## 2. Entrada

Por el arnés del proyecto: el encargo de construir o mejorar un piso de la oficina (o un repositorio externo) y, si existe, su estado actual.

## 3. Loop principal

1. **Escaneo.** El Analista diagnostica el piso contra los 31 puntos y las 26 piezas.
2. **Preguntas.** El Líder junta lo que falta; el motor solo se detiene si hay preguntas.
3. **Plan.** El Líder escribe el plan y activa solo los especialistas necesarios.
4. **Diseño y decisión de RAG.** El Arquitecto define agentes, contratos, puntos humanos, loops por agente, criterios de medición y, por proceso, si hace falta RAG.
5. **Línea base.** El Evaluador mide cómo está hoy, con la misma prueba que usará al final.
6. **Primera ola (en paralelo).** Modelo y costo, herramientas y permisos, memoria y RAG, trazas.
7. **Segunda ola (en paralelo).** Prompts (las fichas) y arnés (el Loop 1).
8. **Tercera ola.** Orquestación (grafos y loops 2 y 3): necesita los agentes y sus arneses listos.
9. **Revisión (en paralelo).** Evaluador (calidad contra la línea base) y Revisor (seguridad y costo).
10. **Resumen y aprobación.** Juanse ve el antes y el después; si rechaza, se reabre en el plan.

El Loop 4 de cada piso entra después, cuando haya trazas reales: lo construye el Ingeniero de trazas y mejora y lo opera Producción (LLMOps).

## 4. Loops de corrección

| Loop | Quién detecta | Vuelve a | Máximo |
|---|---|---|---|
| Calidad | Evaluador | El constructor responsable | 3 |
| Costo | Revisor | Ingeniero de modelo y costo | 3 |
| Seguridad | Revisor | El constructor responsable | 3 |
| Diseño | Evaluador o Revisor | Arquitecto | 3 |

## 5. Topes

40.000 tokens por llamada; 720.000 por trabajo: (12 + 6) × 40.000; 3 vueltas por loop.

---
Historial: 0.2.0 (2026-11-10) fábrica de agentes (A39). 0.1.0 (2026-11-06) Núcleo de AI Engineering (A31).
