# Contrato del dashboard · v1 (borrador, 2026-11-12)

Contrato entre Claude (genera los datos) y Gemini (dibuja el dashboard en `1-gemini/visual/dashboard/`, puerto 5174). Decisión A51.

## 1. El recorrido

1. En la oficina 3D, clic en la pantalla gigante → el dashboard abre en **Inicio**.
2. **Inicio es un panel de botones**: una tarjeta por sección, con su cifra clave y una alerta si algo espera atención, más la bandeja de aprobaciones.
3. Clic en una tarjeta → el dashboard de esa sección. Desde cada sección se vuelve a Inicio, y desde Inicio a la oficina 3D.

## 2. Alcances (selector de arriba a la izquierda)

| id | Nombre visible | Qué muestra |
|---|---|---|
| `oficina-ai` | Oficina Artificial Intelligence | El proyecto propio (objetivo 1). Hoy, el departamento AI Engineering y LLMOps; después se suman los demás departamentos |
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
| `enterprise` | 7 · Claude Enterprise | ¿Cuánto costaría la oficina si cada agente fuera una persona con su asiento de Claude Enterprise? | — (simulación, §13) |
| `avance` | 16 · Avance de construcción | ¿Qué le falta a cada departamento para estar terminado y cuál es el siguiente paso? | Los 7 puntos de A86 (§16.1) |

## 4. Dirección (URL)

`?alcance=oficina-ai&route=agentes` · `?alcance=proyectos&repo=todos&route=costos` · `?alcance=proyectos&repo=<id>&route=loops`

Parámetros: `alcance`, `repo` (solo en proyectos), `route` (el que ya usa el dashboard), `departamento` y `agente` (para ir al detalle de un departamento o de un agente, ver §10), `theme`, `modo` (`oscuro` o `claro`). Un enlace con estos parámetros abre exactamente esa vista: así otra pantalla de la oficina podrá abrir el dashboard en su alcance.

## 5. Archivos y rutas que sirve Vite

| Qué | Real (lo genera Claude) | Ejemplo (este contrato) |
|---|---|---|
| Alcances y rutas | `3-claude/memoria/feed/dashboard/alcances.json` | `2-contrato/datos-ejemplo/dashboard/alcances.ejemplo.json` |
| Una sección | `3-claude/memoria/feed/dashboard/<alcance>/<ruta>.json` | `2-contrato/datos-ejemplo/dashboard/<alcance>/<ruta>.ejemplo.json` |
| Loops de un departamento (§14) | `3-claude/memoria/feed/dashboard/oficina-ai/loops--<departamento>.json` | `2-contrato/datos-ejemplo/dashboard/oficina-ai/loops--<departamento>.ejemplo.json` (hoy, el de `frontend-ux`) |
| Sección Claude Enterprise (§13) | `3-claude/memoria/feed/dashboard/oficina-ai/enterprise.json` | `2-contrato/datos-ejemplo/dashboard/oficina-ai/enterprise.ejemplo.json` |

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
| `enterprise` | **Rosa intenso, destacado** (`#BE185D` en claro, `#F472B6` en oscuro). Es la **única sección con el botón relleno** (fondo del acento) en vez de con borde, para que sobresalga de las demás (§13) |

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
| `agentes[]` | Todos los agentes de todos los departamentos. Cada uno: `id`, `numero`, `nombre`, `rol`, `departamento{id,nombre}`, `modelo`, `modelo_router`, `ficha{version,estado,aprobacion}`, `pasos[]` y `ruta{route,departamento,agente}`. Desde A60 trae además los campos de optimización del §12 (y ya no `tokens_ultima_corrida` ni `costo_ultima_corrida_usd`) |

Reglas:
1. **`numero` es la posición del agente dentro de su departamento** (1, 2, 3…), en el orden en que aparece en el flujo de trabajo del departamento. El dashboard lo muestra como «#». No es un identificador: el identificador estable es `id` (por función, nunca por número).
2. **`activo`** quiere decir «este departamento ya tiene datos medidos de corridas». Un departamento con `activo: false` sí muestra sus agentes (las fichas existen), pero sin tokens ni costos: «sin datos todavía».
3. **`estado: sin-agentes`** son departamentos que existen en la torre pero todavía no tienen agentes escritos (hoy: Costos y eficiencia, y DevOps y LLMOps de producción). Se muestran con su botón, deshabilitado, y la nota «Sin agentes todavía».
4. Los indicadores de la sección (`kpis`) cuentan **todos los agentes**; desde A60 son los cinco del §12.
5. `modelo_router` solo difiere de `modelo` donde existe un router (hoy AI Engineering); en los demás es igual.

### El panel de departamentos
Entre la fila de pastillas de secciones y la fila de filtros hay un panel con **un botón por departamento** (más uno «Todos los departamentos»). Cada botón lleva el nombre del departamento, su cantidad de agentes y su reparto de modelos. Al elegirlo, la lista muestra solo los agentes de ese departamento. La dirección lo refleja: `?alcance=oficina-ai&route=agentes&departamento=frontend-ux` (parámetro `departamento`; ver §4 y §10). Sin `departamento`, se muestran todos, **agrupados por departamento** y con la numeración reiniciada en cada grupo.

## 12. Agentes: lo que hace falta para decidir qué optimizar (ampliación del 2026-11-13, decisión A60)

La sección Agentes pasa de ser un **inventario** («qué agentes hay») a ser un **tablero de optimización** («a cuál le meto mano primero»). Es el punto de vista del objetivo 1: una arquitectura de agentes medida en tokens. Cambia el formato de cada agente y de los indicadores; el panel de departamentos y la numeración del §11 se quedan igual.

### Campos nuevos de cada agente (`agentes[]`)

| Campo | Qué es | De dónde sale |
|---|---|---|
| `gasto.corridas` | En cuántas corridas del historial trabajó | historial (A48) |
| `gasto.tokens` | Tokens que gastó sumando todas esas corridas | historial |
| `gasto.tokens_mediana_corrida` | Lo que gasta **en una corrida típica** (mediana: una corrida rara no la mueve) | historial |
| `gasto.usd_mediana_corrida` | Lo mismo en dólares, como equivalente en API (ver §10) | historial |
| `gasto.porcentaje` | Qué parte del gasto total de la oficina se lleva este agente (0 a 100) | historial |
| `calidad.devoluciones` | Cuántas veces una revisión le devolvió el trabajo (aparece como responsable en `correcciones[]`) | historial |
| `calidad.tasa_devolucion` | Devoluciones por corrida (1.0 = una por corrida) | historial |
| `calidad.fuentes_citadas` | Cuántas afirmaciones respaldó con una fuente (A55) | historial |
| `calidad.fuentes_falsas` | Cuántas de esas fuentes resultaron falsas: lo más cercano a «alucinó» | historial |
| `topes.tokens_max_paso` / `topes.uso_tope_paso` | Su paso más caro y qué fracción del tope por paso (120.000) usó | historial + arnés |
| `topes.turnos_max` / `topes.uso_turnos` | Sus vueltas de razonamiento máximas y qué fracción del máximo (30) usó | historial + arnés |
| `ficha.caracteres` / `ficha.uso_limite_sistema` | Tamaño de su ficha (su prompt) y qué fracción del límite del prompt de sistema (24.000 caracteres) ocupa | la ficha |
| `modelo_evidencia{estado,calidad_delta,n_casos}` | `probado` si un experimento (E01) con 10 casos o más midió la calidad con otro modelo; si no, `por-regla` (el modelo sale de la regla, no de una medición) | `arnes/topes/evidencia-modelos.json` (todavía no existe: hoy todos salen `por-regla`) |
| `puede_editar` | `true` si puede editar código, `false` si solo lee y escribe documentos; `null` si su departamento todavía no tiene permisos por rol | `arnes/permisos-por-rol/<piso>.json` |

Y cada departamento (`departamentos[]`) trae `gasto_porcentaje`: qué parte del gasto total se lleva (nulo si no tiene corridas).

Reglas:
1. **Sin corridas, nulo, nunca cero.** Un agente que no ha trabajado tiene `gasto.corridas: 0` y todo lo demás de `gasto`, `calidad` y `topes` en `null`. El dashboard muestra «—» y no una barra vacía, que se leería como «gasta cero».
2. Las **fracciones** (`uso_tope_paso`, `uso_turnos`, `uso_limite_sistema`, `tasa_devolucion`) van de 0 a 1; los **porcentajes** (`gasto.porcentaje`, `gasto_porcentaje` y el indicador `gasto-opus`) van de 0 a 100.
3. Colores de los usos de topes y de ficha, con el sistema B (§10): normal por debajo de 0,8, **ámbar** desde 0,8 y **rojo** desde 1,0.
4. Nada de esto trae texto de los agentes ni del repositorio: son conteos y medidas.

### Los cinco indicadores (`kpis`)

| id | Qué dice | Estado |
|---|---|---|
| `agentes` | Cuántos agentes hay; el detalle dice en cuántos departamentos y el reparto Opus/Sonnet | neutro |
| `gasto-opus` | Qué parte de los tokens gastó Opus (0 a 100) | neutro |
| `router-bajaria` | Cuántos agentes bajaría de modelo el router en modo sombra (A50); el detalle nombra hasta tres | neutro |
| `mas-devuelto` | Cuántas devoluciones tiene el agente más devuelto; el detalle dice quién y de qué departamento. 0 si hay corridas y nadie fue devuelto; nulo sin corridas | alerta si hay alguno |
| `fichas-aprobadas` | Fichas aprobadas sobre el total | ok si están todas |

Al filtrar por un departamento, el dashboard recalcula `agentes`, `router-bajaria` y `fichas-aprobadas` con los agentes visibles (son conteos). `gasto-opus` y `mas-devuelto` se recalculan con los campos de los agentes visibles cuando se puede; si no, se dejan como vienen.

### Qué sale de la tabla
- `tokens_ultima_corrida` y `costo_ultima_corrida_usd`: una sola corrida engaña. Los reemplaza la mediana por corrida.
- La columna «Detalle»: la fila entera abre el detalle.
- La columna «Departamento» cuando hay un departamento elegido: sobra.

## 13. Simulación de costos con Claude Enterprise (ampliación del 2026-11-14, decisión A61)

Responde: **¿cuánto costaría la oficina si cada agente fuera una persona con su asiento de Claude Enterprise?** No mide salarios: mide el gasto de tokens de la organización, generado por la actividad de los agentes, cobrado como lo cobra Claude Enterprise. Es una **simulación**: en Enterprise real los asientos son por persona, y un agente que corre solo se cobra solo por uso de API.

### Cómo cobra Enterprise (datos reales, consultados el 2026-11-14)
- **US$20 por asiento al mes**, facturado al año, con **mínimo de 20 asientos** (página de precios de Claude).
- **El uso se cobra aparte, a precio de API** (Claude, Claude Code y Cowork). No hay límite de uso por asiento: el administrador pone **topes de gasto** por organización y por usuario (centro de ayuda de Anthropic).
- Precios de API por millón de tokens (entrada / salida): Opus 5.5 4 / 20, Sonnet 5.5 2 / 10, Haiku 5.5 0,10 / 0,50.
- Todo vive en `3-claude/arnes/topes/enterprise.json` (precios, fuentes, fecha de consulta y topes). Si Anthropic cambia los precios, se cambia ahí.

### El archivo
Es una **sección propia**: ruta `enterprise`, botón **«7 · Claude Enterprise»**, archivo `oficina-ai/enterprise.json`. **Toda** la información de Enterprise vive solo aquí: Inicio y Costos no la muestran. Inicio solo trae su tarjeta en la franja de accesos (`tarjetas[]`, con el costo del mes simulado), como las demás secciones. Mismo formato común (§6) más `simulado: true` y `hoy` (la fecha de corte). Por ahora existe solo en el alcance `oficina-ai`.

| Bloque | Qué trae |
|---|---|
| `supuestos` | El supuesto principal («cada agente cuenta como una persona con su asiento»), precio del asiento, mínimo, facturación, cómo se cobra el uso, precios de API por modelo, `fuentes[]` con su URL, `consultado`, `prorrateo` y `aviso` |
| `organizacion` | `asientos` (uno por agente), `asientos_cobrados` (con el mínimo), `asientos_por_minimo`, `asientos_usd_mes`, `asientos_usd_ano`, `asientos_usd_dia` y `tope_usd_mes{valor, es_propuesta}` |
| `periodos{dia, semana, mes}` | `etiqueta`, `subtitulo`, `dias`, `serie[]`, `total{tokens, asientos_usd, uso_usd, total_usd}`, `solo_api{total_usd}`, `tope_usd{valor, es_propuesta}` y `uso_tope` |
| `por_departamento[]` | Los 8 departamentos: `asientos`, `asientos_usd_mes`, `uso_usd_mes`, `total_usd_mes`, `tope_usd_mes{valor, es_propuesta}`, `uso_tope`, `agentes_activos`, `vacantes_ociosas`, `estado` y `ruta` |
| `por_agente[]` | Cada agente: `asiento_usd_mes`, `uso_usd_mes`, `total_usd_mes`, `tokens_mes`, `corridas_mes`, `activo` y `ruta` |

**`serie[]`:** en `dia`, una barra por corrida de hoy (`etiqueta` con la hora, `corrida`, `tokens`, `uso_usd`); los asientos del día van solo en el `total`. En `semana` (los últimos 7 días, `etiqueta` lun…dom) y `mes` (del 1 a hoy, `etiqueta` con el número del día), una barra por día con `fecha`, `tokens`, `asientos_usd`, `uso_usd` y `total_usd`.

### Los cinco indicadores (`kpis`)
| id | Qué dice |
|---|---|
| `costo-mes` | Asientos del mes completo + uso del mes hasta hoy |
| `peso-asientos` | Qué parte de ese costo son asientos (0 a 100) |
| `vacantes-ociosas` | Agentes que no trabajaron en el mes y pagan su asiento igual. Alerta si hay alguna |
| `costo-por-vacante-usada` | El costo del mes dividido entre los agentes que sí trabajaron |
| `proyeccion-mes` | Asientos + el uso al ritmo de este mes hasta fin de mes. Alerta desde el 80 % del tope |

### Reglas
1. **Los dólares los calcula Claude.** El uso sale del costo que midió Claude Code en cada paso (a precio de API); si falta, se calcula con los tokens y los precios por modelo. Si un paso no tiene ni lo uno ni lo otro, el total queda en `null`: un total incompleto no se presenta como completo.
2. **Los asientos se conocen siempre; el uso no.** Sin corridas en el historial, los asientos salen con su valor y todo lo de uso en `null` («sin datos todavía»). Con corridas, un día sin actividad sí es **cero real**.
3. **Prorrateo:** los asientos se pagan al año; un día cuesta los asientos del mes × 12 ÷ 365. El tope de un período es el del mes repartido igual, salvo `mes`, que usa el tope del mes completo.
4. **Los topes son una propuesta** (`es_propuesta: true`) hasta que Juanse los fije: hoy, el doble de los asientos de cada departamento. Los departamentos sin agentes no tienen asientos ni tope.
5. Todo lleva el aviso de **simulación** visible en pantalla, con la fecha de consulta de los precios.
6. Nada de esto trae texto de los agentes: solo conteos, tokens y dólares.

### Color
El acento de la sección es el **rosa intenso destacado** (§8): su botón es el único relleno. Dentro de la sección, los asientos van en un **color neutro** (gris del tema) y el uso en el **azul** de los datos: así se ve cuánto es fijo y cuánto es actividad. La línea del tope y los umbrales siguen el sistema B (§10): ámbar desde el 80 %, rojo desde el 100 %.

## 14. Loops por departamento (ampliación del 2026-11-14, decisión A62)

La sección **2 · Loops** deja de mostrar solo AI Engineering: **cada departamento que tiene un grafo de trabajo tiene su propio monitor de Loops**, con su grafo, sus corridas, sus indicadores y el estado de sus cuatro loops.

### Archivos
- `oficina-ai/loops--<departamento>.json`, uno por departamento con grafo: hoy `ai-engineering`, `frontend-ux`, `backend-apis`, `datos-sql`, `marketing-digital` y `recepcion-triaje`. Mismo formato que `loops.json` (§7); cambia `alcance.departamento`.
- `oficina-ai/loops.json` se mantiene igual (es el de AI Engineering) para no romper lo que ya lo lee.
- Ejemplo: `oficina-ai/loops--frontend-ux.ejemplo.json`, con tres corridas inventadas.
- `alcances.json` → cada elemento de `departamentos[]` trae **`con_loops`**: verdadero si el departamento tiene grafo. Costos y eficiencia, y DevOps y LLMOps de producción, hoy no tienen.

### Cómo se elige
1. En la sección Loops, el departamento sale del parámetro `departamento` de la dirección: `?alcance=oficina-ai&route=loops&departamento=frontend-ux`. Sin parámetro, AI Engineering.
2. Orden de búsqueda: `loops--<departamento>.json` real → su ejemplo → si no hay ejemplo de ese departamento, se muestra su grafo vacío con «sin datos todavía» (nunca los datos de otro departamento).
3. Un departamento con `con_loops: false` aparece en el selector deshabilitado, con la nota «Este departamento todavía no tiene loops».

### Reglas
- El estado de cada loop es el del departamento: por ejemplo, Frontend tiene el Loop 2 «diseñado» porque todavía no tiene rúbricas, aunque AI Engineering lo tenga «construido».
- Marketing digital tiene dos grafos (libros y videos). Por ahora se publica el primero (`marketing-digital/libros`). El de videos queda para cuando se pida.
- **Cada nodo del grafo trae `agente_nombre`**: el nombre real del agente («Analista de interfaz», «Líder Frontend»). Es `null` en las puertas de aprobación, que no tienen agente. La pantalla muestra este nombre y **no lo arma a partir del identificador** (`agente`).
- Nada de esto trae texto de los agentes: solo nombres de pasos, conteos, tokens y dólares.

## 15. Agentes: filtros de decisión (ampliación del 2026-11-15, decisión A66)

La tabla de la sección Agentes deja los filtros por atributo («Opus», «Sonnet», «Con devoluciones», «El router bajaría») y pasa a **filtros de decisión**: cada uno responde una pregunta y dice qué hacer. Se combinan con facetas de apoyo (departamento, rol y modelo) y con vistas guardadas.

### Campos nuevos
- Cada agente de `agentes[]` trae **`tipo_rol`**: `lider`, `constructor` o `revisor`. Revisor es el que solo revisa (todos sus pasos devuelven trabajo); el Diseñador UX/UI es constructor porque también hace la maqueta. El campo `rol` (el de la ficha) sigue igual.
- `bloques.lentes[]`, en este orden, un elemento por filtro:

| Campo | Qué es |
|---|---|
| `id` | `caros`, `errores`, `tope`, `opus-sin-probar`, `sin-corridas`, `ficha-pesada` |
| `titulo`, `pregunta`, `accion` | Lo que se muestra: el nombre, la pregunta que responde y qué hacer con lo que muestra |
| `necesita_corridas` | Si depende de datos de corridas |
| `disponible` | Falso cuando necesita corridas y todavía no hay ninguna |
| `conteo` | Cuántos agentes lo cumplen; `null` si no está disponible |
| `agentes[]` | Los `id` de los agentes que lo cumplen. **Lo calcula Claude**: la pantalla no recalcula la regla, solo cruza esta lista con las facetas |

- `bloques.vistas[]`: combinaciones con un clic. Cada una trae `id`, `titulo`, `descripcion`, `lentes[]` y `modelos[]` (vacío si no filtra por modelo). Hoy son cuatro: Optimizar el gasto, Corregir la calidad, Reducir el costo del modelo y Revisar la arquitectura.

### Qué cumple cada filtro
| Filtro | Regla |
|---|---|
| Más caros | Los **5 que más gastan en toda la oficina** (por `gasto.porcentaje`) |
| Con errores | `calidad.devoluciones` > 0 o `calidad.fuentes_falsas` > 0 |
| Cerca del tope | `topes.uso_tope_paso` ≥ 0,8 o `topes.uso_turnos` ≥ 0,8 |
| Opus sin probar | Modelo Opus y `modelo_evidencia.estado` = `por-regla` |
| Sin corridas | `gasto.corridas` = 0 |
| Ficha pesada | `ficha.uso_limite_sistema` ≥ 0,5 |

### Cómo se combinan
1. **Dentro de un grupo** (los filtros de decisión, los departamentos, los roles o los modelos), se muestran los agentes que cumplan **cualquiera** de las opciones marcadas.
2. **Entre grupos**, deben cumplirse **todos**.
3. El conteo de cada opción es lo que quedaría al marcarla, con los demás grupos ya aplicados.
4. Un filtro con `disponible: false` se muestra deshabilitado, con «—» y la nota «Necesita corridas». **Nunca con un cero.**

### Corrección de un indicador
`router-bajaria` (§12) es `null` mientras no haya corridas: el router necesita el tamaño de un encargo para decidir. Antes salía 0, y se leía como «ya está optimizado».

## 16. Dashboards accionables: las cuatro primeras piezas (ampliación del 2026-11-24, decisión A89)

Un dashboard es **accionable** cuando cada cifra tiene un **límite** y una **acción**: si pasa de X, se hace Y. Esta ampliación define las cuatro piezas que ya tienen datos reales, sin esperar corridas. Las demás de A89 se escriben cuando sus datos existan.

| Pieza | Dónde | Fase (A88) | Optimiza |
|---|---|---|---|
| Avance de construcción | Ruta nueva `avance` (botón «16 · Avance de construcción») | Build | Proceso |
| Contexto y prompts | Pestaña de `agentes`, bloque `contexto` | Build | Tokens |
| Cobertura del examen | Pestaña de `evals`, bloque `cobertura` | Test | Proceso |
| Presupuesto y alertas | Dentro de `costos`, bloque `presupuesto` | Govern | Gasto |

Reglas comunes:
- Todo lo que propone una acción trae un campo **`accion`** con un código fijo y un **`accion_texto`** corto. Gemini muestra el texto; el código sirve para filtrar.
- Los **límites viven en archivos de Claude**, nunca en el dashboard: el dashboard solo pinta el `estado` que ya viene calculado (ok, alerta, error, neutro).
- Se mantiene la regla de §6: **sin dato es `null`**, nunca cero.
- Solo existen en el alcance `oficina-ai`: en `proyectos` la ruta `avance` no aparece y los bloques no vienen.

### 16.1 Avance de construcción (`avance`)

Archivo: `3-claude/memoria/feed/dashboard/oficina-ai/avance.json` (ejemplo: `2-contrato/datos-ejemplo/dashboard/oficina-ai/avance.ejemplo.json`). Pregunta: «¿Qué le falta a cada departamento para estar terminado y cuál es el siguiente paso?».

**Indicadores (`kpis`, en este orden)**

| id | Qué dice | Estado |
|---|---|---|
| `terminados` | Departamentos con los 7 puntos completos, sobre los que tienen agentes | ok si todos; neutro si no |
| `puntos-completos` | Porcentaje de puntos completos en todos los departamentos | neutro |
| `siguiente` | El siguiente paso del departamento en curso (texto) | neutro |
| `esperan-juanse` | Pasos que no avanzan sin una decisión de Juanse | alerta si hay alguno |

**Bloques**
- `en_curso`: id del departamento que se está terminando (A86: hoy `ai-engineering`).
- `departamentos[]`: solo los departamentos con agentes escritos (un `_VACIA.md` no cuenta: hoy quedan fuera Costos y eficiencia, y DevOps y LLMOps de producción). Campos: `id`, `nombre`, `puntos[]`, `siguiente{punto, texto, modelo, necesita_juanse}`, `ruta`.
- Cada punto: `codigo` (`loops`, `arnes`, `rubricas`, `evals`, `llmops`, `trazas`, `dashboards`), `nombre`, `estado` (`completo`, `parcial`, `falta`, `no-aplica`), `evidencia` (ruta de archivo o null), `falta` (texto corto o null).

**Cómo calcula Claude cada punto**

| Punto | completo | parcial | falta |
|---|---|---|---|
| loops | Todas las fichas declaran `**Loops que lleva:**` y existe su grafo | Algunas fichas los declaran | Sin grafo |
| arnes | Permisos por rol, tabla de modelos, entrada del router y las piezas del arnés común que le tocan (P37, P38, P42, P44) | Hay permisos pero falta algo | Sin permisos |
| rubricas | Rúbricas propias y un registro de calibración con anotaciones de Juanse | Rúbricas sin calibrar | Sin rúbricas |
| evals | Casos, al menos una corrida en el historial y línea base guardada | Casos sin corrida | Sin casos |
| llmops | Tabla de modelos con evidencia de corridas y router con datos | Tabla y router sin evidencia | Sin tabla |
| trazas | Trazas de una corrida real del departamento | — | Sin corrida real |
| dashboards | Sus secciones con `estado_datos: real` | Algunas reales | Todas de ejemplo |

**Acción:** `siguiente` es el primer punto no completo, en el orden de la tabla. `modelo` es el sugerido para ese paso (`opus` si hay que decidir o diseñar; `sonnet` si es mecánico) y `necesita_juanse` es verdadero cuando el paso pide su aprobación o sus anotaciones.

### 16.2 Contexto y prompts (pestaña de `agentes`)

Bloque nuevo `contexto` en `agentes.json`:
- `tope_sistema_caracteres`: 24.000 (lo que el ejecutor acepta, `MAX_SISTEMA`).
- `agentes[]`: `agente`, `departamento`, `caracteres_sistema`, `tokens_estimados`, `uso_tope` (fracción), `herramientas` (cuántas tiene), `herramientas_sin_uso` (lista, o `null` sin corridas), `tope_tokens_por_llamada`, `estado`, `accion`, `accion_texto`.
- `kpis[]`: `prompt-mayor` (agente con más caracteres), `cerca-del-tope` (cuántos en alerta o error), `tokens-contexto` (suma estimada de todos), `herramientas-sin-uso` (null sin corridas).

`caracteres_sistema` es el tamaño real de lo que el ejecutor manda como instrucciones fijas: ficha, reglas del piso y documentos compartidos que nombra la ficha. `tokens_estimados` = caracteres ÷ 4, marcado como estimado. Cada llamada del agente paga ese contexto.

| Condición | estado | accion |
|---|---|---|
| `uso_tope` menor que 0,60 | ok | — |
| `uso_tope` de 0,60 a menos de 0,85 | alerta | `revisar-prompt` · «Revisa qué sobra en la ficha» |
| `uso_tope` de 0,85 o más | error | `recortar-prompt` · «Recorta la ficha: está cerca del límite» |
| una herramienta sin uso en 3 corridas o más | alerta | `quitar-herramienta` · «Quita las herramientas que no usa» |

### 16.3 Cobertura del examen (pestaña de `evals`)

Bloque nuevo `cobertura` en `evals.json`:
- `departamentos[]`: `id`, `criterios` (cuántos hay en sus rúbricas), `cubiertos_explicito` (criterios que un caso nombra por su código), `cubiertos_por_enfoque` (criterios de una rúbrica de enfoque que un caso usa con `enfoque:`), `sin_caso[]` (códigos), `casos`, `juez_calibrado` (verdadero o falso), `cobertura` (fracción), `estado`, `accion`, `accion_texto`.
- `kpis[]`: `cobertura-total` (fracción de criterios cubiertos en todos los departamentos).

Se lee de `3-claude/departamentos/<id>/rubricas/` (filas de criterios con su código) y de `3-claude/evals/casos/<id>/` (códigos que nombra cada caso y su `enfoque`).

| Condición | estado | accion |
|---|---|---|
| sin casos | error | `escribir-casos` · «Escribe los primeros casos» |
| cobertura menor que 0,50 | error | `escribir-caso` · «Escribe un caso para <criterio>» |
| cobertura de 0,50 a menos de 0,80 | alerta | `escribir-caso` |
| 0,80 o más y juez sin calibrar | alerta | `calibrar-juez` · «Anota 5 a 10 salidas para calibrar el juez» |
| 0,80 o más y juez calibrado | ok | — |

### 16.4 Presupuesto y alertas (dentro de `costos`)

Configuración: **`3-claude/arnes/topes/presupuesto.json`**. La fija Juanse; cambiarla es un commit. Hoy: **1.000 USD al mes**, alerta al 80 %.

Bloque nuevo `presupuesto` en `costos.json`:
- `usd_mes`, `umbral_alerta` (fracción), `mes` (AAAA-MM).
- `gastado_mes`: suma de las dos fuentes del proyecto en dólares equivalentes de API.
- `fuentes[]`: `id`, `nombre`, `usd`, `tokens`, `cuenta_en_presupuesto`:
  - `construccion` («Sesiones de Claude Code en este proyecto»): **cuenta**. Es lo que gasta Juanse construyendo la oficina.
  - `fabrica` («Corridas de los agentes»): **cuenta**. Si no hubo corridas en el mes es **0 real**, con el detalle «sin corridas este mes».
  - `equipo` («Todo Claude Code en este computador»): **no cuenta**; se muestra aparte como referencia.
- `por_modelo[]` (`modelo`, `llamadas`, `usd`) y `por_concepto[]` (`concepto`: `entrada`, `salida`, `lectura-cache`, `escritura-cache`; `usd`).
- Una corrida de la fábrica que además quede registrada como sesión de Claude Code se cuenta **una sola vez**, en `fabrica`.

**Cómo se miden las sesiones:** Claude Code guarda en el computador (`~/.claude*/projects/<proyecto>/**/*.jsonl`) el uso de cada respuesta. Se suman **solo los contadores** (nunca el texto), una vez por respuesta, y se multiplican por el precio de API del modelo (`enterprise.json`, `precios_api_usd_por_millon`). La escritura de caché cuesta 1,25 veces la entrada (5 minutos) o 2 veces (1 hora). No incluye el chat de claude.ai ni otros computadores. Prototipo: `3-claude/arnes/topes/consumo_claude_code.py`.
- `uso` (fracción del presupuesto), `proyeccion_mes` (lo gastado ÷ días transcurridos × días del mes; `null` sin corridas), `diario_sugerido` (`usd_mes` ÷ días del mes).
- `corridas_cerca_tope[]`: corridas del mes con 80 % o más del tope de 720.000 tokens (`corrida`, `tokens`, `uso_tope`).
- `estado`, `accion`, `accion_texto`.

| Condición | estado | accion |
|---|---|---|
| `uso` menor que el umbral y proyección dentro del presupuesto | ok | — |
| `uso` desde el umbral, o proyección por encima del presupuesto | alerta | `frenar-grandes` · «Abre una sesión nueva por tema y pausa los encargos grandes» |
| `uso` de 1 o más | error | `presupuesto-agotado` · «Se pasó el presupuesto del mes: decide si lo subes o paras» |

Indicador nuevo en `costos`, al final de los de hoy: `presupuesto` (fracción usada, con el detalle «de 1.000 USD»).

El presupuesto mensual **reemplaza la propuesta** de §10 (`limite.tipo: presupuesto-diario`, `es_propuesta: true`): desde ahora el límite diario y semanal de Inicio sale de `usd_mes` y deja de ser propuesta.

**Ojo:** son dólares **equivalentes de API**, para comparar. El plan de Claude Code no se cobra por token: llegar a 1.000 no genera una factura, pero dice que la oficina gastó lo que costaría ese uso por API.

### 16.5 Clasificación de cada dashboard (qué clase es y qué optimiza)

Cada dashboard, y cada pestaña que se agregue, se muestra con su **clase** (`informativo`, `mixto`, `accionable`) y **qué optimiza** (`agentes`, `proceso`, `tokens`; ninguna si es informativo). `hoy` es lo que ya hace; `previsto` es lo que será cuando existan sus pestañas de A89. **Todo dashboard o pestaña nueva se agrega con estos dos datos.** La etiqueta pasa de `hoy` a `previsto` cuando su pestaña se construya.

| N.º | Dashboard | Clase hoy | Clase prevista | Optimiza (previsto) | Pestañas o piezas previstas |
|---|---|---|---|---|---|
| 0 | Inicio | mixto | mixto | proceso | — |
| 1 | Agentes | informativo | mixto | tokens, agentes | Contexto y prompts · Carga por agente |
| 2 | Loops | informativo | mixto | proceso | Pasos sin revisor · Pasos sobrantes |
| 3 | Arnés | informativo | mixto | agentes | Seguridad |
| 4 | LLM / LLMOps | mixto | mixto | tokens | Desperdicio |
| 5 | Evals | accionable | accionable | agentes, proceso, tokens | Cobertura del examen · Fallas por agente · Impacto de costo |
| 6 | Costos | informativo | mixto | tokens | Presupuesto y alertas |
| 7 | Claude Enterprise | informativo | informativo | — | — |
| 8 | Panel de agentes | informativo | informativo | — | — |
| 9 | Archivador general | informativo | informativo | — | — |
| 10 | Bandeja de decisiones | accionable | accionable | proceso | Aprobaciones lentas |
| 11 | Tablero de proyectos | informativo | informativo | — | — |
| 12 | Pipeline CI/CD | accionable | accionable | proceso | Tiempo hasta publicar |
| 13 | Monitores de Memoria y Evals | informativo | informativo | — | — |
| 14 | Versiones aprobadas (por crear) | informativo | mixto | agentes | Versiones sin probar |
| 15 | Trazas y alertas (por crear) | accionable | accionable | proceso | Cuellos de botella |
| 16 | Avance de construcción (por crear) | accionable | accionable | proceso | — |
| 17 | Calidad contra costo (por crear) | accionable | accionable | tokens | — |
| 18 | Eficiencia de agentes (por crear) | accionable | accionable | agentes, tokens | — |
