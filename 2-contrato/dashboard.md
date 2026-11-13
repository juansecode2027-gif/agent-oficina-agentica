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

Parámetros: `alcance`, `repo` (solo en proyectos), `route` (el que ya usa el dashboard), `departamento` y `agente` (para ir al detalle de un departamento o de un agente, ver §10), `theme`, `modo` (`oscuro` o `claro`). Un enlace con estos parámetros abre exactamente esa vista: así otra pantalla de la oficina podrá abrir el dashboard en su alcance.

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
| `inicio` | `tarjetas[]` (`ruta`, `cifra{valor,unidad,formato}`, `subtitulo`, `alerta{nivel,texto}` o null) · `aprobaciones[]` (`id`, `tipo`, `titulo`, `desde`, `antiguedad_dias`, `urgencia`, `ruta`) · `saludo` · `balance_gasto` · `actividad[]` · `tokens_por_corrida` (ver §10) |
| `agentes` | `departamentos[]` · `agentes[]` (`id`, `numero`, `nombre`, `rol`, `departamento{id,nombre}`, `modelo`, `modelo_router`, `ficha{version,estado,aprobacion}`, `pasos[]`, `tokens_ultima_corrida`, `costo_ultima_corrida_usd`, `ruta`); ver §11 |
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

## 10. Inicio: decisiones, actividad y gasto (ampliación del 2026-11-13, decisión A58)

La parte de abajo de Inicio (debajo de la franja de accesos) reemplaza al Tablero de demostración con lo del proyecto. Es **aditivo**: la versión del contrato sigue en 1.

**Orden de arriba a abajo:** saludo → cuatro indicadores → fila 1 (balance de gasto, bandeja de decisiones) → fila 2 (actividad de los agentes, tokens por corrida frente al tope).

### Los cuatro indicadores de Inicio (`kpis`, en este orden)
`esperan-decision` · `sin-aprobar` · `alertas` · `gasto-hoy`. El indicador principal (costo por tarea completada con calidad) vive en Evals y Costos.

### Bloques nuevos de `bloques` en `inicio`

| Bloque | Qué trae |
|---|---|
| `saludo` | `titulo` y `subtitulo`, ya escritos por Claude (con la cifra del día) |
| `aprobaciones[]` | Los de antes más `urgencia` (`vencida` si lleva más de 3 días, `pendiente`, `sin-prisa`) y `antiguedad_dias`. Ya vienen **ordenados por urgencia** |
| `balance_gasto` | `nota_conversion`, `fuentes[]` (local y API con `conectada`), `periodos{dia,semana,mes}`, `por_agente[]`, `por_departamento[]` |
| `actividad[]` | Lo que hizo cada agente, lo más reciente primero |
| `tokens_por_corrida` | `tope_tokens` y `corridas[]` (`etiqueta`, `corrida`, `tokens`) |

**`balance_gasto.periodos.<dia|semana|mes>`:** `etiqueta`, `subtitulo`, `limite{tokens, tipo, es_propuesta, descripcion}`, `serie[]` (una barra por corrida en `dia`, por día en `semana` y `mes`), `total` y `anterior` (el período anterior, para el porcentaje de cambio). Cada punto es `{etiqueta, corrida?, local{tokens, usd_equivalente_api}, api{tokens, usd}}`.
- `limite.tipo` = `tope-por-trabajo` (el tope de 720.000 tokens, por corrida) o `presupuesto-diario` (para semana y mes, **hoy una propuesta**: `es_propuesta: true`; el valor lo fija Juanse).

**`por_agente[]`** y **`por_departamento[]`:** cada uno trae `departamento{id,nombre}`, `periodos{dia,semana,mes}` con `local` y `api` (el mismo formato de arriba), `porcentaje` del gasto y una `ruta` para ir a su detalle (ver abajo). `por_agente` agrega `agente` (id o `null` en «Otros agentes»), `nombre` y `modelo`; `por_departamento`, la cantidad de `agentes`.

**`actividad[]`:** `cuando` (ISO), `agente{id,nombre,departamento{id,nombre}}`, `tipo` (`termino`, `devuelto`, `solicitud`, `pregunto`, `alerta`), `estado` (`ok`, `hecho`, `devuelto`, `solicitud`, `pregunto`), `que_hizo`, `paso`, `corrida`, `tokens`, `usd_equivalente_api` y `ruta`.

### Reglas de este bloque
1. **Los dólares los calcula Claude, no el dashboard.** Cada dato trae `tokens` y `usd_equivalente_api`; Gemini solo los muestra. Dólares = lo que costarían los mismos tokens por API, con los precios de Anthropic por millón de tokens (entrada y salida). Es un estimado para comparar: el plan local no se cobra por token.
2. **La fuente API real está en cero** mientras `fuentes[].conectada` sea falso. Se muestra en cero y con el motivo; nunca se inventa. No se confunde con el «equivalente API» del gasto local.
3. **Privacidad:** `que_hizo` trae el texto de lo que hizo el agente solo en el alcance `oficina-ai`. En `proyectos` va `null` y se muestran solo códigos y cantidades.
4. **Sin datos:** un valor `null`, una lista vacía o un bloque ausente se muestra como «sin datos todavía», nunca como cero. La excepción es la fuente API, que sí es cero real.
5. **El departamento de un agente** es el del piso al que pertenece su ficha.

### Enlaces a un departamento o a un agente
Cada `ruta` es un objeto `{route, departamento?, agente?}` y se traduce a la dirección: `?alcance=oficina-ai&departamento=frontend-ux&route=agentes&agente=tester-frontend`. Los parámetros nuevos de la dirección son `departamento` y `agente`. Un agente sin `agente` (el de «Otros agentes») lleva a `route=agentes` sin filtro.

### Color (sistema B: el color dice cuánto y qué tan cerca del límite)
Todo es neutro y los controles seleccionados se marcan con contraste (no con color). El color de cada barra sale de `valor ÷ limite.tokens`:

| Razón | Color |
|---|---|
| menos de 20 % | azul del tema al 30 % sobre `--surface-2` |
| de 20 % a menos de 50 % | azul al 62 % |
| de 50 % a menos de 80 % | azul pleno |
| de 80 % a menos de 100 % | ámbar de alerta |
| 100 % o más | rojo |

Las filas de la bandeja llevan una franja lateral (roja, ámbar o gris) y un símbolo (● vencida, ◐ pendiente, ○ sin prisa) según su `urgencia`. En la lista de agentes, cada uno lleva un punto pequeño del color de su departamento. Siempre con símbolo y texto, nunca solo color.

## 11. Agentes: panel de departamentos y numeración (ampliación del 2026-11-13, decisión A59)

La sección **Agentes** del alcance `oficina-ai` deja de mostrar solo AI Engineering: muestra **los agentes de todos los departamentos**, organizados por departamento y numerados. Es aditivo sobre la versión 1 (el bloque `departamento{id,nombre}` de antes se reemplaza por `departamentos[]`; nada lo consumía todavía).

### Bloques de `agentes`

| Bloque | Qué trae |
|---|---|
| `departamentos[]` | Un elemento por departamento: `id`, `nombre`, `activo`, `agentes_total`, `opus`, `sonnet`, `haiku`, `fichas_aprobadas`, `estado` (`con-agentes` o `sin-agentes`) y `ruta` |
| `agentes[]` | Todos los agentes de todos los departamentos. Cada uno: `id`, `numero`, `nombre`, `rol`, `departamento{id,nombre}`, `modelo`, `modelo_router`, `ficha{version,estado,aprobacion}`, `pasos[]`, `tokens_ultima_corrida`, `costo_ultima_corrida_usd` y `ruta{route,departamento,agente}` |

Reglas:
1. **`numero` es la posición del agente dentro de su departamento** (1, 2, 3…), en el orden en que aparece en el flujo de trabajo del departamento. El dashboard lo muestra como «#». No es un identificador: el identificador estable es `id` (por función, nunca por número).
2. **`activo`** quiere decir «este departamento ya tiene datos medidos de corridas». Un departamento con `activo: false` sí muestra sus agentes (las fichas existen), pero sin tokens ni costos: «sin datos todavía».
3. **`estado: sin-agentes`** son departamentos que existen en la torre pero todavía no tienen agentes escritos (hoy: Costos y eficiencia, y DevOps y nube). Se muestran con su botón, deshabilitado, y la nota «Sin agentes todavía».
4. Los cuatro indicadores de la sección (`kpis`) cuentan **todos los agentes**. Al filtrar por un departamento, el dashboard recalcula esos cuatro conteos con los agentes visibles (son conteos, no dinero).
5. `modelo_router` solo difiere de `modelo` donde existe un router (hoy AI Engineering); en los demás es igual.

### El panel de departamentos
Entre la fila de pastillas de secciones y la fila de filtros hay un panel con **un botón por departamento** (más uno «Todos los departamentos»). Cada botón lleva el nombre del departamento, su cantidad de agentes y su reparto de modelos. Al elegirlo, la lista muestra solo los agentes de ese departamento. La dirección lo refleja: `?alcance=oficina-ai&route=agentes&departamento=frontend-ux` (parámetro `departamento`; ver §4 y §10). Sin `departamento`, se muestran todos, **agrupados por departamento** y con la numeración reiniciada en cada grupo.
