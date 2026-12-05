# Prompt para Gemini · Pestaña «RAG Observability» en el Chat RAG

Fecha: 2026-12-05 · Lo pide Juanse · Zona: `1-gemini/visual/dashboard/` · Va después del prompt «Rediseñar el Chat RAG» (`gemini-chat-rag.md`)

---

Hola, Gemini. El buscador local del RAG (Retrieval-Augmented Generation) ahora **mide su propia salud**: cuántas veces se usa, si las respuestas le sirvieron a Juanse, una revisión humana por muestreo y una lista de fallos que hay que arreglar y comprobar. Claude ya lo construyó del lado del servidor (PR #121) y lo puso en la página local del buscador. **Tu tarea es llevarlo al panel «Chat RAG» del dashboard** como una segunda pestaña, con el branding. Rama: `gemini/rag-observability`, creada desde `main` (si la rama `gemini/chat-rag-diseno` aún no está unida, créala desde esa).

## Qué hay hoy

- El panel `src/components/chat-rag/ChatRagPanel.tsx` busca por `POST /__rag/buscar`.
- El puente `ragProxyPlugin` de `vite.config.ts` solo reenvía `/__rag/buscar` a `/api/buscar` del buscador, agregando la clave en el servidor.
- Referencia de cómo se ve y se comporta: la página del buscador (`http://127.0.0.1:8787` con `python -I 3-claude/rag/servidor.py` encendido) ya tiene las pestañas «Query» y «RAG Observability». Úsala como guía de contenido, no de estilo.

## Qué construir

### 1. Una segunda ruta en el puente (`vite.config.ts`)

Agrega `/__rag/observabilidad` → `/api/observabilidad`, **con exactamente las mismas protecciones** que `/__rag/buscar`: solo `POST`, solo direcciones locales (`127.0.0.1`, `::1`), `Host` local, `Origin` y `sec-fetch-site` del mismo sitio, `Content-Type: application/json`, máximo 4096 bytes, y la clave `X-Clave` leída de `3-claude/arnes/estado-local/rag-servidor.json` en el servidor. La clave **nunca** llega al navegador. Lo más limpio es que el mismo middleware acepte las dos rutas con una lista fija; no aceptes rutas que vengan del navegador.

### 2. Dos pestañas en el panel

- **«Query»**: lo que hay hoy.
- **«RAG Observability»** con un contador al lado = `salud.pendientes` (revisiones pendientes + fallos abiertos). Si es 0, sin contador.
- Pestañas accesibles (`role="tablist"`, flechas izquierda/derecha).

### 3. 👍 / 👎 debajo de cada respuesta (pestaña Query)

La respuesta de la búsqueda trae `busqueda_id`. Debajo de los resultados: «¿Te sirvió?» con 👍 y 👎. Al pulsar:

```
POST /__rag/observabilidad  { "accion": "opinar", "id": "<busqueda_id>", "voto": "si" | "no" }
```

Una sola opinión por búsqueda: después de votar, muestra «Gracias» y desactiva los dos botones. Un 👎 abre un fallo (si ya hay uno sin comprobar con la misma pregunta, no se duplica); dilo en una línea («Quedó anotado como fallo para revisar»). Si responde 409 (ya votada) o 404 (búsqueda olvidada: solo se recuerdan las últimas 50), explícalo sin romper el panel.

### 4. La pestaña «RAG Observability»

Al abrirla: `POST /__rag/observabilidad { "accion": "salud" }`. Las acciones de abajo devuelven `{ "ok": true, "salud": {...} }`: repinta con esa `salud` sin pedirla de nuevo. Secciones, en este orden:

| Sección | Campos de `salud` | Qué mostrar |
|---|---|---|
| **Retrieval Quality** | `calidad.principal` = `{archivo, fecha, aciertos, total, hit}` | «40 de 43 (93 %)» con una barra, y la fecha del examen. Si es `null`: «Aún no hay examen». `calidad.chat` aparte y más pequeño, marcado «examen del chat (no es el principal)» |
| **Usage** | `uso` = `{dias, busquedas, no_se, ms_mediana}` | Búsquedas en los últimos `dias` días, cuántas terminaron en «No sé» (con %), tiempo típico en ms |
| **User Feedback** | `opinion` = `{si, no, util_pct}` | 👍 y 👎 y el % útil; `null` = «Sin opiniones todavía» |
| **Human Review** | `revision` = `{revisadas, correctas, pendientes: [{id, pregunta, citas}]}` | Hasta 3 búsquedas recientes al azar. Para cada una: la pregunta, sus citas (texto plano) y dos botones «Correcta» / «Incorrecta» → `{ "accion": "revisar", "id": "<id>", "correcta": true \| false }`. Arriba: «X revisadas, Y correctas» |
| **Improvement Loop** | `fallos` = `{por_estado: {abierto, arreglado, comprobado}, lista: [...]}` | Los tres estados como contadores y una lista. Cada fallo: `pregunta`, `citas`, `origen` (👎 o «revisión»), `estado` y sus fechas `abierto`, `arreglado`, `comprobado` (las que no han pasado vienen en `null`). Botón según el estado: abierto → «Marcar arreglado» (`{ "accion": "fallo", "id": "<id>", "estado": "arreglado" }`); arreglado → «Marcar comprobado» (`estado: "comprobado"`). Un 409 aquí significa «para comprobarlo hace falta medir el examen después del arreglo»: muéstralo como aviso, no como error |
| **Versioning** | `vigencia.vencidos` (lista de rutas o `null`) | Documentos marcados como reemplazados que ya no se usan para responder. Lista vacía = «Ninguno»; `null` = «Índice no disponible» |

El texto de la pregunta solo vive en los fallos y en la muestra de revisión: no lo copies a ningún otro lugar.

### 5. Estados

Cargando (esqueleto), buscador apagado (cómo encenderlo y reintentar), error, y vacío en cada sección. Botones desactivados mientras se envía cada acción.

## Branding

Los mismos tokens de `src/styles/globals.css` (`--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--action`) y los componentes que ya existen. Naranja DevMinus solo como acento. Verde y rojo solo para los estados con significado (correcta / incorrecta, comprobado / abierto), con texto además del color. Claro y oscuro con contraste AA.

## No cambies (es seguridad y funcionamiento)

- Las protecciones del puente y `server.fs.deny`. La ruta nueva no relaja nada.
- El formato de `/__rag/buscar` y de `/api/observabilidad`.
- Todo el texto que viene del servidor se pinta como texto: sin `dangerouslySetInnerHTML`.
- No guardes preguntas, opiniones ni fallos en `localStorage`; el único lugar es el buscador. Puedes recordar la última pestaña abierta.
- No llames a ningún modelo de lenguaje ni inventes datos.
- No edites `2-contrato/`, `3-claude/`, `scripts/` ni `reglas/`.

## Cómo comprobarlo

1. Enciende el buscador: `python -I 3-claude/rag/servidor.py`, y el dashboard: `npm run dev` en `1-gemini/visual/dashboard`.
2. Busca «¿Cuándo es obligatorio el sandbox?» y pulsa 👍: se desactiva y el % útil sube en la otra pestaña.
3. Busca algo y pulsa 👎: aparece un fallo «abierto» en Improvement Loop y el contador de la pestaña sube.
4. «Marcar arreglado» funciona; «Marcar comprobado» sin un examen nuevo muestra el aviso del 409.
5. Human Review: marcar «Incorrecta» abre otro fallo.
6. Con el buscador apagado, las dos pestañas explican cómo encenderlo.
7. Desde otro equipo de la red, `/__rag/observabilidad` responde 403.
8. Claro y oscuro, 1440 px y 400 px. `npm run build` termina sin errores.

Commits con el prefijo `[gemini]`. No hagas merge a `main`: Juanse y Claude revisan primero.
