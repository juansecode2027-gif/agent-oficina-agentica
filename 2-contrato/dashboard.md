# Contrato del dashboard · v1 (borrador, 2026-11-12)

Contrato entre Claude (genera los datos) y Gemini (dibuja el dashboard en `1-gemini/visual/dashboard/`, puerto 5174). Decisión A51.

## 1. El recorrido

1. En la oficina 3D, clic en la pantalla gigante → el dashboard abre en **Inicio**.
2. **Inicio es un panel de botones**: una tarjeta por sección, con su cifra clave y una alerta si algo espera atención, más la bandeja de aprobaciones.
3. Clic en una tarjeta → el dashboard de esa sección. Desde cada sección se vuelve a Inicio, y desde Inicio a la oficina 3D.

## 2. Alcances (selector de arriba a la izquierda)

| id | Nombre visible | Qué muestra |
|---|---|---|
| `oficina-ai` | Oficina Artificial Intelligence | El proyecto propio (objetivo 1). Hoy, el departamento AI Engineering; después se suman los demás departamentos |
| `proyectos` | Proyectos | Los repositorios externos (objetivo 2). Segundo selector: **Todos los repositorios** (vista conjugada) o un repositorio |

Las secciones son **las mismas** para todos los alcances; cambia solo el dato. La lista de alcances, departamentos y repositorios viene de `alcances.json`: el dashboard no escribe ninguno a mano.

## 3. Rutas (secciones)

Los identificadores son por función y **no cambian**. El número es solo la etiqueta del botón.

| Ruta | Botón | Pregunta que responde | Puntos del checklist |
|---|---|---|---|
| `inicio` | Inicio | ¿Cómo va todo y qué espera mi decisión? | — |
| `agentes` | 1 · Agentes | ¿Quién hace qué, con qué modelo y qué versión? | O1, M2 |
| `loops` | 2 · Loops | ¿Cómo corre el trabajo y cómo fueron las corridas? | O2–O9 |
| `arnes` | 3 · Arnés | ¿Qué hace funcionar a los agentes y qué los protege? | A1–A8, S1–S5 |
| `llmops` | 4 · LLM / LLMOps | ¿Qué modelos se usan, cómo se enrutan y cómo se observan? | M1, M3, L1, L4–L6 |
| `evals` | 5 · Evals | ¿Los agentes mejoran? | L2, L3 |
| `costos` | 6 · Costos | ¿Cuánto se gasta y dónde? | L4 |

## 4. Dirección (URL)

`?alcance=oficina-ai&route=agentes` · `?alcance=proyectos&repo=todos&route=costos` · `?alcance=proyectos&repo=<id>&route=loops`

Parámetros: `alcance`, `repo` (solo en proyectos), `route` (el que ya usa el dashboard), `theme`, `modo` (`oscuro` o `claro`). Un enlace con estos parámetros abre exactamente esa vista: así otra pantalla de la oficina podrá abrir el dashboard en su alcance.

## 5. Archivos y rutas que sirve Vite

| Qué | Real (lo genera Claude) | Ejemplo (este contrato) |
|---|---|---|
| Alcances y rutas | `3-claude/memoria/feed/dashboard/alcances.json` | `2-contrato/datos-ejemplo/dashboard/alcances.ejemplo.json` |
| Una sección | `3-claude/memoria/feed/dashboard/<alcance>/<ruta>.json` | `2-contrato/datos-ejemplo/dashboard/<alcance>/<ruta>.ejemplo.json` |

`<alcance>` es `oficina-ai`, `proyectos` (todos los repositorios) o `proyectos--<repo>` (un repositorio).

Rutas HTTP: `/__dashboard/real/<archivo>` y `/__dashboard/ejemplo/<archivo>`, con el mismo plugin de Vite que ya usa la oficina 3D (`1-gemini/visual/app/vite.config.js`), copiado al dashboard. En el build se copian los ejemplos a `dist/__dashboard/ejemplo/`.

**Orden de búsqueda:** real del alcance → ejemplo del alcance → ejemplo de `oficina-ai` de esa ruta (para un repositorio sin datos). Si se usa un ejemplo, se ve el aviso **«datos de ejemplo»**. Si `version !== 1`, aviso y no se dibuja.

Los datos reales todavía no existen: el generador (`3-claude/memoria/dashboard.py`) es el siguiente paso de Claude. Mientras tanto el dashboard funciona con los ejemplos.

## 6. Formato común de cada sección

```json
{
  "version": 1, "ejemplo": true, "generado": "ISO-8601",
  "ruta": "agentes",
  "alcance": {"id": "oficina-ai", "tipo": "oficina|proyectos", "nombre": "…", "departamento": "ai-engineering|null", "repo": "null|todos|<id>"},
  "titulo": "Agentes", "pregunta": "¿Quién hace qué…?",
  "estado_datos": "real|parcial|sin-datos",
  "kpis": [{"id": "…", "etiqueta": "…", "valor": 12, "unidad": "n|tokens|usd|%|s|puntos|texto", "formato": "entero|decimal|porcentaje|usd|texto", "estado": "ok|alerta|error|neutro", "detalle": "…|null"}],
  "bloques": { "…propios de cada sección…" }
}
```

Reglas:
- **`valor: null` = «sin datos todavía»**, nunca un cero ni un número inventado.
- `formato: porcentaje` con `unidad: %`: si el valor es menor o igual a 1 es una fracción (0,781 → 78,1 %); si es mayor, ya viene en porcentaje.
- `estado` es el **semáforo** (ok, alerta, error, neutro). No tiene nada que ver con el color de la sección (ver 8).
- Ningún dato trae colores, íconos ni textos de interfaz: eso es de Gemini.

## 7. Bloques de cada sección

| Ruta | Bloques |
|---|---|
| `inicio` | `tarjetas[]` (`ruta`, `cifra{valor,unidad,formato}`, `subtitulo`, `alerta{nivel,texto}` o null) · `aprobaciones[]` (`id`, `tipo`, `titulo`, `desde`, `ruta`) |
| `agentes` | `departamento{id,nombre}` · `agentes[]` (`id`, `nombre`, `rol`, `modelo`, `modelo_router`, `ficha{version,estado,aprobacion}`, `pasos[]`, `tokens_ultima_corrida`, `costo_ultima_corrida_usd`) |
| `loops` | `loops[]` (`id`, `nombre`, `estado`: construido, diseñado, pendiente o no-aplica, `motivo`) · `grafo{orquestacion, vueltas_maximas, nodos[], aristas[] (tipo sigue o corrige)}` · `corridas[]` (`corrida`, `fecha`, `estado`, `vueltas`, `tokens`, `costo_usd`, `calidad`, `tamano`) |
| `arnes` | `topes{…}` · `permisos[]` · `guardia{negados,deshechos}` · `memoria{episodica, semantica{rag_hit,meta,preguntas,fallan}, procedimental{vigente,cambiado,sin_aprobar,retirado}}` · `checklist[]` (`codigo`, `punto`, `estado`: completo, parcial, falta o no-aplica) |
| `llmops` | `modelos[]` (`agente`, `ficha`, `router`, `evidencia`) · `router{modo, reglas_version, tamano_ultima_corrida, pasos_que_sobran, tokens…, costo…}` · `latencia[]` · `trazas{…}` · `versionado{…}` · `checklist[]` |
| `evals` | `calidad_por_corrida[]` · `rubricas[]` (`id`, `nombre`, `version`, `aprobacion`, `criterios`, `cumplen_pct`) · `experimentos[]` (`id` E00–E05, `nombre`, `estado`, `resultado`) · `rag{hit,meta,fallan}` · `checklist[]` |
| `costos` | `total{tokens,costo_usd,corridas}` · `por_agente[]` · `por_loop[]` · `por_modelo[]` · `serie[]` · `escenarios_modelo[]` · `por_repo[]` (solo en proyectos) · `nota` |

El ejemplo completo de cada una está en `datos-ejemplo/dashboard/`.

## 8. Identidad visual por sección (para Gemini)

Mismo branding en todas: tecnológico y sobrio. Cambia solo el **color de acento**, para saber en qué sección se está:

| Ruta | Acento |
|---|---|
| `inicio` | El de hoy, sin cambios (azul del tema Astro Vista) |
| `agentes` | Violeta |
| `loops` | Cian |
| `arnes` | Naranja |
| `llmops` | Fucsia |
| `evals` | Esmeralda |
| `costos` | Ámbar |

El acento es identidad, no significado. El semáforo (`estado`) siempre va con ícono y texto, nunca solo con color. Cada sección funciona en modo oscuro y claro.

## 9. Privacidad

En la vista de todos los repositorios solo van datos derivados (código del repositorio, tokens, versiones, costos). Nunca texto de los agentes ni datos de clientes. Los nombres de repositorios de ejemplo son inventados.
