# Prompt para Gemini · Botón «Chat RAG» en el menú del dashboard

Fecha: 2026-12-03 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/` · Depende del PR de Claude «Buscador local del RAG» (#109) unido a `main`.

---

Hola, Gemini. Vas a agregar al dashboard el **Chat RAG** (Retrieval-Augmented Generation, generación aumentada por recuperación): una caja para preguntarle a la documentación de la oficina que muestra los fragmentos encontrados con su cita. Zona: solo `1-gemini/visual/dashboard/`. Rama: `gemini/chat-rag`, creada desde `main`.

## Qué ya existe (lo hizo Claude, no lo cambies)

- `3-claude/rag/servidor.py`: el buscador local. Juanse lo arranca con `python -I 3-claude/rag/servidor.py`. Escucha solo en `127.0.0.1` y **solo lee**: no redacta respuestas ni gasta tokens.
- Mientras corre, deja `3-claude/arnes/estado-local/rag-servidor.json` con `{ "puerto": 8787, "clave": "…" }`. Ese archivo no va a Git y se borra al cerrarlo.
- Su API: `POST /api/buscar` con JSON `{ "pregunta": "texto (máximo 500)", "corpus": "biblioteca-oficina" }`. Exige la cabecera `X-Clave` con esa clave y `Host: 127.0.0.1:<puerto>`, y rechaza cualquier `Origin` que no sea el suyo.
- Respuesta: `{ corpus, pregunta, modo, no_se, motivo, resultados: [{ cita, ruta, seccion, texto, tipo, oficina, vigente, fecha, puntaje, coseno, por }], tokens, ms }`.

## 1. El puente desde el dashboard (en `vite.config.ts`)

El navegador **nunca** debe ver la clave ni hablar directo con el puerto 8787. Agrega un middleware al servidor de desarrollo, como el que ya sirve `/__dashboard/`:

- Ruta: `POST /__rag/buscar`.
- En cada petición lee `3-claude/arnes/estado-local/rag-servidor.json` (ruta relativa como `REAL_DIR`). Si no existe, responde `503` con `{ "error": "El buscador no está encendido" }`.
- Reenvía el cuerpo a `http://127.0.0.1:<puerto>/api/buscar` con `node:http`, con `Content-Type: application/json`, `X-Clave: <clave>` y `Host: 127.0.0.1:<puerto>`, **sin** `Origin` ni `Cookie`.
- Devuelve el código y el JSON tal cual. Tope de 4 KB en el cuerpo que reenvías.
- Solo en desarrollo (`configureServer`); en el build estático el Chat RAG muestra «Disponible solo en local».

## 2. El botón en el menú

- Un botón fijo **«Chat RAG»** en **los dos menús laterales**: el del **dashboard general** (la Oficina AI, sin `?departamento=`) y el de **AI Engineering**. En el de AI Engineering va justo encima de «Volver al general»; en el general, al final del menú, en el mismo lugar. Sin número: no es un dashboard.
- Debajo o en el `title`, las siglas en inglés: **«Retrieval-Augmented Generation»**.
- Icono de trazo (burbuja de chat con una lupa), del mismo grosor que los demás.
- Al hacer clic abre un **panel lateral** a la derecha (unos 440 px; pantalla completa en teléfono) que se puede abrir desde cualquier dashboard sin perder el que está a la vista. Esc lo cierra.

## 3. El panel

- Encabezado «Chat RAG» y debajo «Retrieval-Augmented Generation · busca en la documentación de la oficina».
- Caja de pregunta abajo: Enter busca, Shift+Enter hace salto de línea, contador de 500 caracteres.
- Cada pregunta queda como un mensaje y debajo sus resultados, uno por tarjeta:
  - la **cita** en mono (por ejemplo `DECISIONES.md#P57`), con la etiqueta «REEMPLAZADA» si `vigente` es falso;
  - una línea gris: «encontrado por {por} · puntaje {puntaje}»;
  - el **texto** del fragmento, recortado a 6 líneas con «ver más».
- Si `no_se` es verdadero: una tarjeta «No sé» con el `motivo`. Nunca rellenes una respuesta.
- Pie del mensaje: «{n} fragmentos · {ms} ms · {tokens} tokens si un agente los leyera».
- **No hay respuesta redactada**: muestra solo fragmentos. Deja un aviso fijo y discreto: «Muestra fragmentos con su cita; no redacta respuestas (cero tokens)».
- Sin conexión (503): «El buscador no está encendido. Ábrelo con `python -I 3-claude/rag/servidor.py`», con un botón «Reintentar».
- El historial vive solo mientras el panel está abierto. No lo guardes en `localStorage`.

## 4. Reemplaza la maqueta vieja

La página «AI Chat» de hoy responde frases inventadas y muestra un modelo que no está conectado. Quítala del menú, o haz que lleve al panel del Chat RAG. No dejes respuestas simuladas.

## Estilo

Usa los tokens de `src/styles/globals.css` y los componentes que ya existen. Sin colores sueltos ni cambios de branding. Pinta el texto de los fragmentos como texto, nunca como HTML (sin `dangerouslySetInnerHTML`).

## No hagas

- No edites `2-contrato/`, `3-claude/`, `scripts/` ni `reglas/`.
- No pongas la clave en el código del navegador ni en la dirección.
- No llames a ningún modelo de lenguaje: este chat solo muestra lo que devuelve el buscador.

## Cómo comprobarlo

1. El botón «Chat RAG» aparece en el menú del dashboard general y en el de AI Engineering, y abre el mismo panel.
2. Con el buscador apagado, el panel muestra el aviso de cómo encenderlo y no se rompe.
3. Con `python -I 3-claude/rag/servidor.py` encendido, «¿Cuándo es obligatorio el sandbox?» devuelve tarjetas con cita.
4. «receta de arepas» muestra «No sé».
5. En las herramientas del navegador, ninguna petición va al puerto 8787 y la clave no aparece en ninguna parte.
6. El panel se abre y se cierra desde cualquier dashboard; se ve bien en claro y oscuro, a 1440 px y a 400 px.
7. `npm run build` en `1-gemini/visual/dashboard` termina sin errores.

Commits con el prefijo `[gemini]`. No hagas merge a `main`: Juanse y Claude revisan primero.
