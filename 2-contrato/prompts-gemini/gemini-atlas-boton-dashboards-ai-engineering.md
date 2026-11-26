# Prompt para Gemini · Botón «AI Eng» y panel lateral ordenado por secciones

Fecha: 2026-11-26 · Lo pide Juanse · Zona: `1-gemini/visual/app/` (y en la fase 2, `1-gemini/visual/dashboard/`)

---

Hola, Gemini. Vamos a tocar el **panel lateral del Atlas** del campus (el riel vertical de la izquierda: Campus, Torre, Dashboards, Favoritos, Escena). A Juanse le gusta como está: **no cambies su estilo** (vidrio oscuro `hud-glass`, acento ámbar, 68 px de ancho, iconos de trazo, cifra pequeña en mono debajo del nombre). Hay que hacer dos cosas.

## 1. Ordenar el riel en secciones con título

Hoy los botones van seguidos y no se ve qué parte es de dashboards. Agrupa el riel en tres bloques, cada uno con un **título muy pequeño** arriba (mono, 8–9 px, mayúsculas, gris `slate-500`, centrado, letter-spacing suave) y un separador fino entre bloques (el mismo `w-9 h-px bg-white/15` que ya existe):

| Bloque | Título | Botones, en este orden |
|---|---|---|
| 1 | `NAVEGAR` | Campus (6 zonas) · Torre (13) · Favoritos |
| 2 | `DASHBOARDS` | **General** (el botón Dashboards de hoy, con su cifra) · **AI Eng** (nuevo, cifra `20`) |
| 3 | (sin título) | Escena |

- Dentro del bloque DASHBOARDS el botón de hoy se llama **«General»**, porque el título del bloque ya dice «Dashboards». Así se acaba el «Dashbo…» cortado.
- Atajos: **mantén los de hoy por botón, no por posición** (Campus Alt+1, Torre Alt+2, General Alt+3, Favoritos Alt+4, Escena Alt+5) y agrega **Alt+6 para AI Eng**. Actualiza el comentario del encabezado de `CampusAtlasLateral.js`.
- Si el alto de la pantalla no alcanza, que el riel haga scroll vertical por dentro; nunca que se corten botones.

## 2. El botón nuevo «AI Eng» (Dashboards de AI Engineering)

- Icono: un chip o procesador de trazo (cuadrado con patitas), mismo grosor que los demás.
- Activo: igual que los otros (ámbar). Además, para que se distinga del General, una **rayita violeta `#a855f7`** de 2 px a la izquierda del botón (el violeta es el color del piso AI Engineering en la torre).
- Al hacer clic abre en el Atlas una sección nueva, `ai-eng`, **con la misma estructura de la sección Dashboards de hoy** (columna de fases del ciclo ADLC a la izquierda, tarjetas en el centro, búsqueda, favoritos, doble clic o botón «Abrir»). Lo que cambia:
  - Encabezado: «Dashboards · AI Engineering y LLMOps» y el subtítulo «Los mismos 20 dashboards del general, solo con los datos de este piso. Lo que se mide aquí sube también al general.»
  - Una etiqueta violeta pequeña «PISO» en cada tarjeta, para no confundirla con las del general.
  - El enlace de cada tarjeta es el mismo del general **más `&departamento=ai-engineering`** (por ejemplo `http://localhost:5174/?route=llmops&departamento=ai-engineering`). Si el dashboard todavía no entiende ese parámetro, no pasa nada: abre el general (eso es la fase 2).
- La lista sale de un archivo nuevo `concepts/dashboards_ai_engineering.js` que **reutiliza** `DASHBOARDS_LISTA` y `dashboards_fases.js` (mismo número, nombre, fase, clase y qué optimiza) y solo le agrega el parámetro y la pregunta propia de cada uno. **No copies la lista a mano.**

### Las 20 tarjetas y su pregunta para AI Engineering

| N.º | Dashboard | Fase | Pregunta en este piso |
|---|---|---|---|
| 0 | Inicio | Vista general | ¿Cómo va AI Engineering hoy y qué espera mi decisión? |
| 1 | Agentes | Build | ¿Quién hace qué en el piso, con qué modelo y cuánto contexto paga? |
| 2 | Loops | Build | ¿Cómo corre un encargo por la fábrica? |
| 3 | Arnés | Build | ¿Qué topes y permisos protegen a los 12 agentes? |
| 4 | LLM / LLMOps | Monitor | ¿Qué modelo usa cada paso y dónde se van los tokens? |
| 5 | Evals | Test | ¿El piso pasa su examen y no empeora con cada cambio? |
| 6 | Costos | Govern | ¿Cuánto gasta AI Engineering y cuánto queda del presupuesto? |
| 7 | Claude Enterprise | Govern | ¿Cuánto costarían los 12 agentes con asientos de Enterprise? |
| 8 | Panel de agentes | Monitor | ¿Qué agente trabaja ahora y en qué paso? |
| 9 | Archivador | Vista general | ¿Dónde están los documentos del piso? |
| 10 | Decisiones | Govern | ¿Qué del piso espera mi aprobación? |
| 11 | Tablero | Vista general | ¿En qué fase va el plan de AI Engineering? |
| 12 | Pipeline CI/CD | Deploy | ¿Pasan las pruebas que tocan al piso? |
| 13 | Memoria y Evals | Test | ¿Cómo responde el RAG del piso? |
| 14 | Versiones | Deploy | ¿Qué versión de cada pieza del piso está vigente? |
| 15 | Trazas y alertas | Monitor | ¿Qué falló en el piso y cuándo se disparó el gasto? |
| 16 | Avance | Build | ¿Qué le falta al piso para estar terminado? |
| 17 | Calidad contra costo | Test | ¿Cuál es el modelo más barato que pasa el examen? |
| 18 | Eficiencia | Monitor | ¿Qué agente gasta más por trabajo aprobado? |
| 19 | Buenas prácticas | Govern | ¿Cuántas de las 63 prácticas cumple el piso? |

Si alguno de estos todavía no tiene tarjeta en el general, en AI Eng se muestra igual, con la etiqueta «por crear» que ya usas.

## Lo que NO debes hacer

- No cambies los colores, el tamaño ni el vidrio del riel; solo agrega los títulos de bloque, el botón y la rayita violeta.
- No inventes cifras de AI Engineering en las tarjetas: muestra solo número, nombre, fase, clase y pregunta. Las cifras llegan en la fase 2, desde los archivos que publica Claude.
- No toques `2-contrato/`, `3-claude/`, `scripts/` ni `reglas/`.

## Cómo comprobarlo

1. El riel muestra NAVEGAR (Campus, Torre, Favoritos), DASHBOARDS (General 19, AI Eng 20) y Escena, sin nombres cortados.
2. Alt+1 a Alt+6 abren lo mismo que el clic en cada botón; Esc cierra.
3. AI Eng abre la sección con las 6 fases y las 20 tarjetas; la búsqueda y los favoritos funcionan como en General.
4. Doble clic o «Abrir» en una tarjeta abre el dashboard con `&departamento=ai-engineering` en la dirección.
5. Al volver de una oficina 3D al campus, el riel y el Atlas siguen funcionando (no repitas el error que ya se arregló).
6. `npm run build` en `1-gemini/visual/app` termina sin errores.

Commits con el prefijo `[gemini]`, en una rama `gemini/atlas-boton-ai-engineering`.

---

## Fase 2 (no la hagas todavía)

Cuando Claude publique los datos del piso en el contrato, el dashboard (`1-gemini/visual/dashboard`) leerá `departamento=ai-engineering` y mostrará cada pantalla igual que la general, con solo AI Engineering. Claude Enterprise mostrará solo la pestaña de AI Engineering, con los 12 agentes en sus puestos. Cada indicador llevará su etiqueta de origen (dato real, sale con corridas, solo con framework). Te llegará en otro prompt con el formato exacto.
