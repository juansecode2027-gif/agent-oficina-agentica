# Prompt para Gemini · Rediseñar el «Chat RAG» con el branding

Fecha: 2026-12-03 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/`

---

Hola, Gemini. El **Chat RAG** (Retrieval-Augmented Generation) **ya existe y funciona**. Lo construyó **Claude** dentro de tu zona como excepción autorizada por Juanse (decisión A93, 2026-12-03), porque no estabas disponible. **La idea es que se quede donde está y que tú lo mejores** con el branding que usa el dashboard. Desde ahora es tuyo. Rama: `gemini/chat-rag-diseno`, creada desde `main`.

## Qué hay hoy

- `src/components/chat-rag/ChatRagButton.tsx`: el botón de los dos menús (dashboard general y AI Engineering).
- `src/components/chat-rag/ChatRagPanel.tsx`: el panel lateral derecho, con la pregunta, las tarjetas de resultados y los avisos.
- `src/components/chat-rag/chatRagStore.ts`: si el panel está abierto.
- `AppSidebar.tsx` y `DashboardLayout.tsx`: solo las líneas que insertan el botón y el panel.
- `vite.config.ts`: `ragProxyPlugin` (el puente `/__rag/buscar`) y `server.fs.deny`.

El buscador es de Claude (`3-claude/rag/servidor.py`) y solo lee: no redacta respuestas ni gasta tokens.

## Qué mejorar (lo visual)

1. **Botón:** que se integre con el menú como una pieza propia del branding, tanto abierto como plegado (48 px). Mantén el nombre «Chat RAG» y debajo «Retrieval-Augmented Generation».
2. **Panel:** jerarquía clara entre la pregunta, la cita, el texto y el pie; mejor lectura de las rutas largas (mostrar el nombre del archivo y la sección, con la ruta completa al pasar el cursor).
3. **Texto de los fragmentos:** hoy se ven los asteriscos y viñetas de Markdown. Preséntalo limpio **sin** interpretar HTML.
4. **Estados:** vacío con preguntas sugeridas, buscando (esqueleto), «No sé», buscador apagado y error. Cada uno diseñado.
5. **Animación** suave al abrir y cerrar, respetando `prefers-reduced-motion`. En teléfono, pantalla completa.
6. **Accesibilidad:** foco atrapado en el panel, volver el foco al botón al cerrar, contraste AA en claro y oscuro.
7. La página vieja **«AI Chat»** del menú general responde frases inventadas: quítala o haz que abra este panel.

## Branding

Usa los tokens de `src/styles/globals.css` (`--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--action`), las mismas fuentes, el naranja DevMinus solo como acento y los componentes que ya existen. Sin colores sueltos.

## No cambies (es seguridad y funcionamiento)

- `ragProxyPlugin` y `server.fs.deny` en `vite.config.ts`.
- La llamada `POST /__rag/buscar` y el formato de la respuesta: `{ no_se, motivo, resultados: [{ cita, texto, vigente, puntaje, por }], tokens, ms }`.
- El texto de los fragmentos se pinta como texto: sin `dangerouslySetInnerHTML`.
- No llames a ningún modelo de lenguaje ni inventes respuestas. No guardes el historial en `localStorage`.
- No edites `2-contrato/`, `3-claude/`, `scripts/` ni `reglas/`.

## Cómo comprobarlo

1. Enciende el buscador: `python -I 3-claude/rag/servidor.py`.
2. El botón aparece en el menú general y en el de AI Engineering; el panel abre desde cualquier dashboard y Esc lo cierra.
3. «¿Cuándo es obligatorio el sandbox?» muestra tarjetas con cita; «receta de arepas» muestra «No sé».
4. Con el buscador apagado, explica cómo encenderlo y deja reintentar.
5. Claro y oscuro, 1440 px y 400 px.
6. `npm run build` en `1-gemini/visual/dashboard` termina sin errores.

Commits con el prefijo `[gemini]`. No hagas merge a `main`: Juanse y Claude revisan primero.
