# Prompt para Gemini · Tarjeta de cifra en el Chat RAG (consulta directa de indicadores)

Fecha: 2026-12-23 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/` · Decisión A120

---

Hola, Gemini. El buscador del Chat RAG ahora responde **preguntas de cifras** con el número del dashboard, sin buscar en documentos. Por ejemplo: «cuanto llevo gastado este mes», «que tan fieles son las respuestas del rag» o «cuanto cumplimos de buenas practicas». Claude ya construyó la lógica (`3-claude/rag/consulta_indicadores.py` y `3-claude/rag/catalogo-indicadores.json`). Tu tarea es **mostrar esa respuesta en el panel del Chat RAG** (`src/components/chat-rag/ChatRagPanel.tsx`). No cambies el puente `/__rag/buscar` ni el buscador.

## Qué llega

Cuando la pregunta pide una cifra del catálogo, `/api/buscar` responde con `modo: "indicador"`, `no_se: false`, `resultados: []`, `tokens: 0`, un texto listo en `respuesta` y este objeto en `indicador`:

```json
{
  "id": "cumplimiento-buenas-practicas",
  "etiqueta": "Cumplimiento de buenas prácticas",
  "valor": 44.5,
  "texto": "44,5 %",
  "estado": "real",
  "fecha": "2026-12-23",
  "dias": 0,
  "viejo": false,
  "fuente": "oficina-ai/buenas-practicas.json",
  "dashboard": {"nombre": "Buenas prácticas", "ruta": "buenas-practicas"},
  "nota": null,
  "motivo": null,
  "respuesta": "Cumplimiento de buenas prácticas: 44,5 %. Dato del 2026-12-23. Míralo en el dashboard «Buenas prácticas»."
}
```

- `estado` es `"real"` o `"sin-dato"`. Con `"sin-dato"`, `valor` y `texto` vienen en `null` y `motivo` dice por qué (por ejemplo, «todavía no hay corridas reales en el historial»). **Nunca muestres un número inventado ni uno del ejemplo del contrato.**
- `viejo: true` significa que el dato tiene más de 7 días (`dias` dice cuántos).
- `nota` (puede venir en `null`) explica cómo leer la cifra, por ejemplo «menos es mejor».
- `dashboard.ruta` es la ruta del dashboard donde vive la cifra.

## Qué construir

1. **Tarjeta de cifra**, distinta de las tarjetas de fragmentos: la etiqueta arriba, el `texto` grande (con la misma jerarquía que las tarjetas KPI de los dashboards) y debajo «Dato real · fecha».
2. **Sin dato:** la misma tarjeta, con «Sin dato todavía» en lugar del número y el `motivo` debajo. Que se vea como un estado normal, no como un error.
3. **Dato viejo:** un aviso pequeño, «⚠️ Tiene N días: puede estar viejo».
4. **Enlace «Ver en el dashboard»** que lleve a `dashboard.ruta` con el mismo alcance que ya está abierto.
5. Un pie discreto: «sin modelo · 0 tokens».
6. Con `modo: "indicador"` no muestres el botón «Redactar respuesta» ni el «No sé».
7. Accesibilidad: el número con su etiqueta leída junto (`aria-label`), contraste AA en claro y oscuro.

## Referencia

La página local del buscador (`3-claude/rag/buscador.html`, clase `.cifra`) ya muestra una versión simple de esta tarjeta: úsala solo como guía de contenido, no de estilo.
