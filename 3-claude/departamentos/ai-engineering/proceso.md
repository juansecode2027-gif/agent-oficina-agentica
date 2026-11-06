# Piso AI Engineering · el proceso completo frente a lo que tenemos

**Estado:** propuesta de Claude, 2026-11-06, por confirmar con Juanse. Identificador del piso: `ai-engineering` (no cambia).

## 1. Objetivo del piso

Que la inteligencia artificial de un repositorio funcione mejor, cueste menos y sea segura, demostrándolo con números: la misma prueba antes y después.

## 2. Reglas de organización del piso

1. **Una sola orquestación con un solo líder** mientras los datos de los temas se puedan mezclar (regla de A11 y A16).
2. **Todos los especialistas son opcionales:** el Líder activa los que hacen falta.
3. **Una sola aprobación hacia Juanse,** más la aprobación previa de la automatización cuando se activa.

## 3. El paso a paso frente a lo que tenemos

| # | Paso | Quién lo hace | Estado |
|---|---|---|---|
| 1 | Diagnóstico de la IA del repositorio | Analista de IA | Cubierto |
| 2 | Decisiones de stack (proveedor, modelo, vectores, framework, datos que pueden salir) | Cada agente pregunta lo suyo; el Líder junta | Cubierto |
| 3 | Elegir el enfoque: código, modelo, RAG o agente | Arquitecto de soluciones de IA | Cubierto |
| 4 | Criterios de medición y línea base | Arquitecto y Evaluador | Cubierto |
| 5 | Modelo, contexto y costo | Ingeniero de modelo y costo | Cubierto |
| 6 | Prompts versionados | Ingeniero de prompts | Cubierto |
| 7 | Ingesta y troceado de documentos | Ingeniero de ingesta y troceado | Cubierto |
| 8 | Búsqueda y citas | Ingeniero de búsqueda y citas | Cubierto |
| 9 | Herramientas y servidores MCP | Ingeniero de herramientas MCP | Cubierto |
| 10 | Agentes y su coordinación | Ingeniero de agentes | Cubierto |
| 11 | Automatización de sistemas sin API | Ingeniero de automatización (opcional) | Cubierto |
| 12 | Documentos escaneados, imágenes y audio | Ingeniero de documentos y multimodal (opcional) | Cubierto |
| 13 | Evaluación contra la línea base | Evaluador de IA | Cubierto |
| 14 | Seguridad (instrucciones escondidas, fugas) y costo | Revisor de seguridad y costos de IA | Cubierto |
| 15 | Aprobación con el antes y el después | Líder AI Engineering | Cubierto |
| 16 | Vigilancia en producción | Piso Producción (LLMOps) | Fuera del piso |
| 17 | Pruebas de código normal | Piso QA y pruebas | Fuera del piso |

## 4. Cómo queda organizado

```
 PISO AI ENGINEERING
 Líder AI Engineering · una sola aprobación
   │
   diagnóstico → preguntas → plan → diseño → línea base
     → 1.ª ola (en paralelo): modelo y costo · ingesta · herramientas MCP · [automatización] · [documentos]
     → 2.ª ola (en paralelo): prompts · búsqueda y citas · agentes
     → revisión (en paralelo): Evaluador · Revisor de seguridad y costos
     → resumen → aprobación de Juanse
```

Los especialistas entre corchetes solo trabajan si el repositorio los necesita; en realidad todos se activan según el plan.
