# Prompt para Gemini · Botón «Redactar respuesta» en el Chat RAG

Fecha: 2026-12-08 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/` · Va junto con «Rediseñar el Chat RAG» (`gemini-chat-rag.md`)

---

Hola, Gemini. El «Chat RAG» (Retrieval-Augmented Generation) del dashboard hoy muestra fragmentos de la documentación con su cita. Queremos probar un botón **«Redactar respuesta»**: al pulsarlo, Claude lee esos fragmentos y contesta en 1 a 4 frases diciendo de cuáles salió. Claude ya construyó la parte del servidor y la puso en la página local del buscador. **Tu tarea es llevar el botón al panel del dashboard y mejorar cómo se ve el panel.** Rama: `gemini/redactar-respuesta`, creada desde `main`.

Antes de empezar, comprueba que `main` tenga la ruta `/api/redactar` en `3-claude/rag/servidor.py`. Si no está, avisa a Juanse y detente. Si el botón ya existe en el panel, no lo dupliques: mejóralo.

## Qué hay hoy

- El panel `src/components/chat-rag/ChatRagPanel.tsx` busca con `POST /__rag/buscar`.
- El puente `ragProxyPlugin` de `vite.config.ts` reenvía `/__rag/buscar` a `/api/buscar` y agrega la clave en el servidor.
- Referencia de comportamiento: la página local del buscador (`python -I 3-claude/rag/servidor.py`). Úsala como guía de contenido, no de estilo.

## Qué construir

### 1. La ruta en el puente (`vite.config.ts`)

Agrega `/__rag/redactar` → `/api/redactar`, **con exactamente las mismas protecciones** que `/__rag/buscar`: solo `POST`, solo desde este computador, `Host` local, `Origin` y `sec-fetch-site` del mismo sitio, JSON, máximo 4096 bytes, y la clave leída en el servidor (nunca llega al navegador). Usa una lista fija de rutas; no aceptes rutas que vengan del navegador. Para esta ruta el tiempo de espera es de **150 s** (la búsqueda sigue en 60 s).

### 2. El botón

- Aparece arriba de los fragmentos de cada pregunta, solo si hubo resultados y la búsqueda no dijo «no sé».
- Texto: «✍ Redactar respuesta (gasta tokens)». **Nunca se dispara solo**: cada clic cuesta.
- Al pulsarlo se envía `{ "pregunta": "...", "corpus": "biblioteca-oficina" }`. No mandes los fragmentos: el servidor los vuelve a buscar.
- Mientras espera: «Redactando…», botón desactivado. Si falla: el mensaje de `error` y «Reintentar».

### 3. La tarjeta de la respuesta

La respuesta llega así:

```json
{
  "respuesta": "El sandbox es obligatorio antes del primer repositorio de cliente…",
  "no_se": false,
  "citas": [{ "n": 1, "cita": "DECISIONES.md#P57" }],
  "revisar": false,
  "descartadas": 0,
  "modelo": "sonnet",
  "tokens_entrada": 4748,
  "tokens_salida": 228,
  "costo_usd": 0.0213,
  "ms": 3388
}
```

- Título «Respuesta redactada», o «No sé» si `no_se` es verdadero.
- El texto de `respuesta` y debajo las citas, cada una como `[n] cita`. Al pulsar una cita, baja hasta ese fragmento (el número `n` es su posición en la lista).
- Si `revisar` es verdadero: aviso visible «No citó ningún fragmento válido: no confíes en esta respuesta».
- Si `descartadas` es mayor que 0: «Se descartaron N citas que no existían».
- Línea de costo: modelo · tokens de entrada y salida · USD · segundos · «puede equivocarse: revisa las citas».
- Si no viene `modelo` (el buscador no encontró nada), la línea dice «no se llamó a Claude: 0 tokens».

### 3 bis. Respuesta ordenada (agregado el 2026-12-08)

La respuesta trae además `resumen` (una frase), `puntos` (lista de `{ "texto": "...", "citas": [1] }`) y `aviso` (texto, puede venir vacío). Pinta el resumen destacado, los puntos como lista con sus números `[n]` y el aviso en una caja de advertencia. `respuesta` es lo mismo en texto corrido: úsalo solo si no vienen esos campos. Todo como texto, nunca como HTML.

### 4. Mejoras del panel

- **El primer fragmento destacado**; es el que más probablemente responde.
- **Se ven 3 fragmentos** y un «ver más (5)» muestra el resto.
- Cada tarjeta muestra **la parte del fragmento que coincide con la pregunta**, no solo las primeras líneas.
- Los enlaces dentro del texto se ven como enlaces (solo `http` y `https`, en pestaña nueva con `rel="noopener noreferrer"`).
- Corrige el subtítulo «no redacta respuestas (cero tokens)»: ahora es «Buscar es gratis; redactar gasta tokens y solo ocurre al pulsar el botón».

## Reglas

- Todo texto que venga del buscador o de Claude se pinta **como texto, nunca como HTML**.
- No toques nada fuera de `1-gemini/`.
- Usa los colores y componentes del branding del dashboard; claro y oscuro.
- Al terminar: `npm run build` sin errores, y dile a Juanse qué probar. No hagas clics de prueba repetidos: cada uno gasta de su plan.
