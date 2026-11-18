# Piso AI Engineering y LLMOps · cómo se construye un piso

**Estado:** propuesta, 2026-11-10. Decisión A39.

## Primera misión

Pasar el loop de la fábrica por la propia oficina: primero AI Engineering, después los pisos que ya tienen agentes (Recepción, Frontend, Backend, Datos y Marketing digital) y luego los que no (Producción, Costos, QA y Ciberseguridad). Hoy faltan `arnes/perfiles`, `arnes/topes` y `arnes/versiones`, y hay permisos solo para Frontend y AI Engineering.

## De punta a punta

```
 Encargo → Escaneo (31 puntos + 26 piezas) → Preguntas → Plan
   → Diseño (agentes, contratos, humanos, loops por agente, decisión de RAG) → Línea base
   → Ola 1: modelo y costo · herramientas y permisos · memoria y RAG · trazas
   → Ola 2: prompts · arnés
   → Ola 3: orquestación
   → Revisión: Evaluador · Revisor  → Aprobación de Juanse
   → (con trazas reales) Loop 4: mejora, una perilla por ciclo
```

## Qué recibe el piso construido

Fichas, permisos por rol, topes, grafo, rúbricas y golden set, captura de trazas encendida, decisión de RAG por proceso y, si aplica, su RAG.
