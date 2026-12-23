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
| Costos · «Antes de correr» (§17) | `3-claude/memoria/feed/dashboard/oficina-ai/antes-de-correr.json` | `2-contrato/datos-ejemplo/dashboard/oficina-ai/antes-de-correr.ejemplo.json` |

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

## 16. Dashboard 21 · RAG Documentación (ampliación del 2026-12-09)

Muestra en números cómo va el RAG de la oficina (tipo Documentos): sus 44 indicadores y la tabla de calificación caso por caso. **Solo números:** la teoría vive en `Documentación/RAG/Documentación RAG/` (Dashboard RAG v2.2 y pipeline v1.4) y no se copia.

### Archivos
- Real: `3-claude/memoria/feed/dashboard/<alcance>/rag-documentacion.json`, alcances `ai-engineering` (donde se construye) y `oficina-ai` (se ve). Mismo contenido en los dos. Lo genera Claude con `python -I 3-claude/rag/dashboard_rag.py` (correrlo con el Python de la tarjeta gráfica, `~/rag-gpu-venv`, para medir con el reordenador; no gasta tokens).
- Ejemplo: `2-contrato/datos-ejemplo/dashboard/<alcance>/rag-documentacion.ejemplo.json`. Los 44 indicadores y sus estados son los reales de la checklist v1.3; las filas de la tabla usan preguntas reales del examen con veredictos de ejemplo.

### Raíz
`version` (1) · `ejemplo` · `titulo` · `numero` (21) · `fase` (`monitor`) · `clase` · `pregunta` · `estado_datos` · `hoy` · `corpus` · `tipo_rag` · `kpis[]` · `bloques`.

### `kpis[]`
`{id, etiqueta, valor, unidad, meta?, detalle}`. `valor: null` = «sin medir todavía», nunca 0.

### `bloques`
- `resumen_estados`: cuántos indicadores hay en cada estado.
- `familias[8]`: `{id, nombre}` en orden de construcción.
- `indicadores[44]`: `{n, familia, indicador, meta, prioridad, estado, etiqueta, adelantado, detalle, explicacion}`. `estado`: `cumplido` · `pendiente` · `puede-esperar` · `antes-de-cliente` · `no-aplica`. `n` es el número del Dashboard RAG v2.2.
- `explicacion` (A116): `{termino, simple, para_que, por_que, mejora}` o `null`. Es el letrero que se muestra al pasar el mouse (o al enfocar con el teclado) sobre el nombre del indicador, para quien empieza en el campo: la palabra técnica, qué es en palabras simples, para qué sirve, por qué importa y qué se puede mejorar con él. Los textos viven en `3-claude/rag/glosario-indicadores-rag.json`; si es `null`, no se muestra letrero. Se pinta como texto, nunca como HTML.
- `tabla`: `{columnas[], filas[], filtros{}}`. Cada fila tiene las columnas de la tabla de calificación del Dashboard RAG v2.2: `n_orden, fase_del_pipeline, id_caso, pregunta, origen, estrato, campo, tipo_de_campo, tipo_de_calificador (codigo|juez|humano), variante, respuesta_esperada, chunk_esperado, chunks_recuperados, version_indice, respuesta_modelo, veredicto_codigo, veredicto_juez, explicacion_juez, muestra_de_control, coinciden, revision_humana, nota_humana, veredicto_final (correcto|incorrecto|null), donde_fallo (busqueda|datos|respuesta|null), alimenta`.
- `golden` (opcional; los datos de ejemplo no lo traen): el examen sin resultados, pestaña «Golden set». `{resumen{con_respuesta, sin_respuesta, del_chat, reales_de_juanse (null: no está marcado), meta_con_fuente, meta_reales}, filas[{id, pregunta, tema, origen (examen|chat), tipo (con respuesta|sin respuesta), fuentes[]}]}`.
- Las fases que aún no se miden (7 generación, 8 juez LLM, 10 revisión humana) llegan como filas de `tabla` con `veredicto_final: null` y `estrato: "sin medir"`.
- `configuracion` (opcional; los datos de ejemplo no lo traen): pestaña «Configuración del pipeline». `{filas[{id, perilla, valor, unidad (null si no tiene), valor_anterior, cambio_el, efecto{acierto_5, no_se, atribuible, motivo} | null, alimenta, donde_vive}], valores{}, huella, huella_documentos, medicion_anterior, mediciones}`. Las perillas salen de `3-claude/rag/corpus/biblioteca-oficina.json` y de `VERSION_TROCEADOR`. Sin medición anterior, `valor_anterior`, `cambio_el` y `efecto` son `null`. `efecto.atribuible` es `false` (con su `motivo`) si entre dos mediciones cambió más de una perilla o cambiaron los documentos. Cada corrida guarda una medición en `3-claude/rag/evals/resultados/<fecha>-<corpus>-tablero.json` (cifras, perillas y huellas, sin las filas de la tabla).
- `fuente`: rutas a la teoría y al estado.

### Reglas
1. Un `null` se muestra «sin calificar» o «—», nunca como fallo.
2. Las filas del juez y del humano quedan sin veredicto hasta que se midan: se ven, para que se note lo que falta.
3. No hay otros tipos de RAG en este dashboard.

## 17. Costos · «Antes de correr» (ampliación del 2026-12-21, decisiones A112 y A113)

Un bloque nuevo **dentro de la sección 6 · Costos** (fase Govern), no una sección propia: no lleva botón ni ruta en el menú. Responde **«¿Cuánto podría gastar un trabajo antes de mandarlo?»**. Lo que ya muestra Costos mira hacia atrás (lo gastado); este bloque mira hacia adelante. Maqueta aprobada por Juanse: https://claude.ai/artifact/UAFKVefAPfdS2XKeGizLgR

### Archivos
- Real: `3-claude/memoria/feed/dashboard/oficina-ai/antes-de-correr.json`. Lo genera `python -I 3-claude/memoria/dashboard.py` con el estimador de proyecto (`3-claude/arnes/topes/estimador_proyecto.py`). No gasta tokens.
- Ejemplo: `2-contrato/datos-ejemplo/dashboard/oficina-ai/antes-de-correr.ejemplo.json`. Las cifras del estimador al 2026-12-21 más **17 corridas inventadas** (AI Engineering, Frontend y Backend) para poder dibujar `frente_a_real` y `despues`; por eso el típico de AI Engineering y Frontend ya sale ajustado.
- Es un archivo **aparte** de `costos.json`: Costos se pide como siempre y este bloque se pide además. Si falta, el bloque no se muestra y el resto de Costos sigue igual.

### Raíz
`version` (1) · `ejemplo` · `generado` · `ruta` (`antes-de-correr`) · `alcance` · `titulo` · `pregunta` · `estado_datos` (`estimado`) · `unidad` (`tokens`) · `tamanos[]` (`pequeno`, `mediano`, `grande`) · `tamano_por_defecto` (`mediano`) · `base{fuente, texto}` · `por_tamano{}` · `frente_a_real[]` · `despues{}` · `avisos[]`.

- `base.fuente`: `prueba-de-humo` (hoy: el típico sale bajo) o `historial` (ya hay corridas reales). `base.texto` se muestra tal cual.
- `por_tamano.<tamano>`: `{filas[], total{tokens{minimo, tipico, maximo}, usd{minimo, tipico}}}`.
- Cada fila: `{id, departamento, nombre, agentes, pasos{minimo, tipico, maximo}, tokens{minimo, tipico, maximo, freno}, usd{minimo, tipico}, lo_corta_el_freno, base, real, ajuste}`. `id` es la orquestación (`marketing-digital/libros`); `nombre` es el texto visible. Las filas llegan en el orden en que un proyecto pasa por la oficina: se muestran en ese orden.
- `real`: `null` o `{corridas, tokens_mediana}`.
- `ajuste`: `{factor, activo, corridas, faltan, limitado, motivo}`. Con `activo`, el mínimo y el típico de la fila ya vienen multiplicados por `factor` (A114); el máximo nunca.
- `frente_a_real[]`: `{id, nombre, estimado_tipico, real_mediana, corridas, desvio_pct}`; vacío mientras no haya corridas que guardaron su pronóstico. Desde A114, `estimado_tipico` es la mediana de los pronósticos **guardados al lanzar** cada corrida, no el estimado de hoy.

### `despues` (A114: el pronóstico que aprende)
Va **debajo** de «Antes de correr», con el título «Después · ¿qué tan bien pronosticamos?». Maqueta aprobada por Juanse: https://claude.ai/artifact/9xeg4YWnYgc1KtXkW8Fi4c

- `zona_buena_pct` (15) · `minimo_corridas_ajuste` (5) · `limites_factor` ([0.5, 2]).
- `resumen`: `{corridas_medidas, departamentos_con_corridas, departamentos, dentro_del_rango{n, total, pct}, brecha_tipica_pct, tendencia}`.
- `tendencia`: `null` (menos de 4 corridas) o `{corridas_por_lado, primeras_pct, ultimas_pct, sentido}`; `sentido` es `mejora`, `empeora` o `igual`.
- `serie[]`: una por corrida medida, de la más vieja a la más reciente: `{orden, id, nombre, inicio, tamano, desvio_pct, en_zona_buena, dentro_del_rango}`. `desvio_pct` positivo = gastó más de lo pronosticado.
- `por_departamento[]`: en el mismo orden que las filas: `{id, departamento, nombre, corridas, pronostico_tipico_hoy, pronostico_tipico_mediana, real_mediana, brecha_pct, dentro_del_rango{n, total}, tendencia, ajuste}`. Sin corridas: `corridas` 0 y lo demás `null` (salvo `pronostico_tipico_hoy` y `ajuste`).
- `ultima`: `null` o `{id, nombre, inicio, tamano, minimo, tipico, maximo, real, desvio_pct, dentro_del_rango}`: la corrida más reciente, para «Una corrida de cerca».

### Reglas
1. **Tokens primero.** Los dólares van pequeños y siempre como «≈ US$ … de referencia»: con el plan no se paga por token.
2. **Tres colores con distinta luminosidad**, no solo distinto tono: mínimo (verde), típico (naranja, el número que más se mira) y máximo (rojo). La barra de cada fila va del mínimo al máximo, con una marca en el típico, todas en la misma escala.
3. **El selector de tamaño** cambia solo `por_tamano` en pantalla; no pide nada al servidor.
4. **`frente_a_real` vacío** (y `despues.resumen.corridas_medidas` en 0) se dibuja como «Sin corridas reales todavía», nunca como cero ni como error.
5. **`avisos[]`** se muestran siempre, como notas cortas debajo de la tabla.
6. El bloque no tiene botones que corran nada: calcular no gasta, y correr se hace desde la terminal.
7. **«Después»**: la brecha se dibuja con signo alrededor de cero (arriba gastó más, abajo menos), con la franja de `zona_buena_pct`; dentro y fuera de la zona se distinguen también por luminosidad. El ajuste se muestra siempre: «×1,10 aplicado» o «Faltan N corridas».

## 18. Un dashboard por tema, con filtro de departamento (ampliación del 2026-12-21, decisión A115)

**Idea:** cada tema tiene **un solo dashboard**. El departamento es un **filtro dentro** de ese dashboard, no un dashboard ni un modo aparte. **AI Engineering es un departamento más** del filtro, igual que Frontend, Backend, Datos, Recepción, Marketing digital o DevOps. Es la misma regla que el §2 ya fija para los alcances («las secciones son las mismas; cambia solo el dato»), aplicada a los departamentos, y generaliza lo que el §14 ya hace con Loops.

### Tres clases de dashboard

| Clase | Qué hace el filtro | Dashboards |
|---|---|---|
| **General** | No hay filtro: mide algo que es de toda la oficina | 7 Claude Enterprise · 9 Archivador · 10 Decisiones* · 11 Tablero* · 12 Pipeline CI/CD · 19 Buenas prácticas LLMOps |
| **Filtrable** | «Todos» suma la oficina; cada departamento ve lo suyo con los mismos indicadores | 1 Agentes · 2 Loops · 3 Arnés · 4 LLM y LLMOps · 5 Evals · 6 Costos · 8 Panel de agentes · 13 Memoria y Evals · 14 Versiones* · 15 Trazas y alertas · 16 Avance · 17 Calidad contra costo · 18 Eficiencia · 20 AgentOps |
| **Propio** | Mide un producto o proceso de un solo departamento; el filtro queda fijo en su dueño | 21 RAG Documentación (AI Engineering) |

\* Por confirmar con Juanse; cambiar de clase no rompe nada, porque solo cambia si se muestra el filtro.

En `alcances.json`, cada elemento de `rutas[]` trae `clase`: `general` · `filtrable` · `propio`, y los propios traen `departamento_dueno` (id). El dashboard no escribe la clase a mano.

### Archivos

| Qué | Real | Ejemplo |
|---|---|---|
| Todos los departamentos | `<alcance>/<ruta>.json` (como hoy) | `<alcance>/<ruta>.ejemplo.json` |
| Un departamento | `<alcance>/<ruta>--<departamento>.json` | `<alcance>/<ruta>--<departamento>.ejemplo.json` |

- Mismo formato que el total (§6); cambia `alcance.departamento`, que trae el id del departamento (en el total es `null`).
- Vale igual para `proyectos` y `proyectos--<repo>`: en un repositorio, el filtro muestra lo que hizo cada piso en él.
- `loops--<departamento>.json` (§14) ya sigue esta forma. `oficina-ai/loops.json` sigue siendo el de AI Engineering hasta la fase 3, cuando pasa a ser el total.

### Cómo se elige

1. **Dirección:** el parámetro `departamento=<id>` del §4 es el único que guarda el filtro. Sin parámetro, «Todos». El parámetro `dep` se retira: la dirección siempre basta para volver a la misma vista.
2. **Orden de búsqueda:** real del departamento → ejemplo del departamento → «sin datos todavía» para ese departamento. **Nunca** se muestra el total ni otro departamento en su lugar.
3. **Encabezado visible:** cada dashboard filtrable dice arriba en qué vista está: «Vista: todos los departamentos» o «Vista: AI Engineering y LLMOps».
4. **Generales:** no muestran el selector; si la dirección trae `departamento`, se ignora y se ve el total.
5. **Propios:** el selector aparece fijo en su dueño, para que se entienda de quién es.
6. **Lista de departamentos:** sale de `alcances.json` (`departamentos[]`). Uno con `activo: false` aparece en el selector con la nota «sin datos todavía».
7. **Agentes:** su filtro de departamentos de la tabla pasa a ser este filtro del dashboard; no hay dos filtros de departamento en la misma pantalla.

### El modo AI Engineering se retira

- Hoy existe un dashboard paralelo para AI Engineering (barra lateral propia, carpeta `ai-engineering/`, página genérica). Con este cambio deja de ser un modo: hay **una sola barra lateral**, y «Departamentos → AI Engineering» solo pone `departamento=ai-engineering` en el dashboard donde se está.
- Los dashboards que hoy solo viven en ese modo (8, 9, 10, 11, 13 al 18) pasan a la barra general, en su fase.
- Lo que esas pantallas tengan de propio y valga la pena (por ejemplo, «Pruebas que tocan al piso» del 12) se conserva como una sección del dashboard general.
- La carpeta `ai-engineering/` y la página genérica se borran **solo al final** (fase 4), cuando cada ruta tenga su reemplazo en `oficina-ai/<ruta>--ai-engineering.json`.

### Fases (de a un dashboard; cada fase deja todo funcionando)

| Fase | Qué | Quién |
|---|---|---|
| 0 | Esta sección y la decisión A115 | Claude |
| 1 | Selector de departamento reutilizable + encabezado «Vista: …», probado en un dashboard filtrable | Claude (excepción de zona) y prompt para que Gemini lo pula |
| 2 | Los generadores escriben el total y cada departamento de ese dashboard | Claude |
| 3 | Repetir 1 y 2 con los demás filtrables; pasar a la barra general los que hoy solo están en modo AI Engineering | Claude, con prompts para Gemini |
| 4 | Retirar el modo AI Engineering y su carpeta | Claude, con visto bueno de Juanse |

**Avance:** la fase 1 se hizo en **4 · LLMOps** (2026-12-21). El selector es `SelectorDepartamento`. Las rutas que ya usan el filtro están en `src/lib/filtroDepartamento.ts`; esas rutas ya no entran al modo AI Engineering. Los datos se leen con `fetchSectionDataDepartamento`. Hay un ejemplo `oficina-ai/llmops--ai-engineering`, y el total `llmops` lleva `alcance.departamento: null`. El prompt para Gemini es `2-contrato/prompts-gemini/gemini-filtro-departamento.md`.

### Reglas

- **Los indicadores y sus letreros (§16, A116) son los mismos en todos los departamentos**: si cambia una definición, cambia para todos. Así se pueden comparar.
- **El total no se inventa:** se suma o se recalcula con los mismos datos de cada departamento. Si algún departamento no tiene datos, el total lo dice: «con datos de 1 de 8 departamentos».
- Privacidad igual que el §9.

## 19. Modo análisis del RAG (ampliación del 2026-12-21, decisión A118)

Una pantalla para la **izquierda** que se lee junto a **RAG Observability** (a la derecha, en el panel del Chat RAG). Responde **«¿Qué decido hoy sobre el buscador?»** con cinco combinaciones fijas, todas con la misma plantilla. Maqueta aprobada por Juanse: https://claude.ai/artifact/AeHY3GdTChP69UWasVamGe

### Archivos
- Real: `3-claude/memoria/feed/dashboard/oficina-ai/rag-analisis.json` y su gemelo legible `rag-analisis.md`. Los escribe `python -I 3-claude/rag/informe_analisis.py` (también `dashboard_rag.py` al medir el examen). No gasta tokens.
- Ejemplo: `2-contrato/datos-ejemplo/dashboard/oficina-ai/rag-analisis.ejemplo.json` (copia del informe real del 2026-12-21 con `ejemplo: true`).
- Ruta del dashboard: `rag-analisis` (fase Monitor). Se entra por **RAG · Buscador › Modo análisis**, por la paleta de comandos o por los botones «Analizar» de Observability.

### Raíz
`version` (1, número) · `ejemplo` · `generado` · `corpus` · `combinaciones[]` (siempre las cinco, en este orden: `juez`, `calidad`, `nose`, `cambio`, `gasto`).

### Cada combinación
`id` · `n` (1–5) · `corto` (texto de la pestaña) · `tecnico` (el término técnico «esto vs esto», va entre paréntesis bajo `corto`) · `titulo` · `pregunta` (fila A) · `compara` y `porque_compara` (qué se compara y por qué) · `porque_dos` (por qué hacen falta las dos pantallas) · `opciones[]` (fila D) · `mira` (qué mirar en Observability) · `actua` (dónde se actúa) · `estado` · `cifras[]` (`{etiqueta, valor, detalle}`, fila B; `valor` ya viene formateado) · `tabla` (`{columnas[], filas[][]}`, fila C) · `sugerencia` · `fuentes[]` (rutas, solo texto).

`estado`: `atencion` (hay algo que decidir) · `pendiente` (falta un paso de Juanse) · `ok` (nada urgente) · `sin-datos`.

| id | término técnico | se compara |
|---|---|---|
| `juez` | judge vs human labels | la nota de Juanse contra la del juez LLM, respuesta por respuesta |
| `calidad` | retrieved vs ground truth | la fuente esperada contra lo que trajo el buscador, en las preguntas falladas |
| `nose` | abstention vs unanswerable | los «no sé» del uso real contra las preguntas sin respuesta del examen |
| `cambio` | baseline vs candidate | el examen antes del cambio contra el examen después, pregunta por pregunta |
| `gasto` | cost vs usage | los tokens por respuesta contra el uso real |

### Reglas
1. **Plantilla fija.** Toda combinación se dibuja igual: A · Qué decides, B · Cifras, C · Qué pasó, D · Decisión. Lo que cambia son los datos, nunca el orden.
2. **Dos vistas, mismos datos:** «Visual» (las filas A–D) e «Informe» (el mismo contenido como documento). El selector no pide nada al servidor.
3. **Las pestañas llevan el término técnico** entre paréntesis y un punto de estado; su letrero (al pasar el mouse o con el foco) dice qué decides, qué se compara, por qué se compara y por qué las dos pantallas.
4. **`juez` es a ciegas** mientras Juanse no termine de calificar: las cifras del juez no se muestran hasta entonces. El informe ya lo respeta; la pantalla no debe calcular nada por su cuenta.
5. **Los botones de la fila D no guardan nada** por ahora: están desactivados y lo dicen. La decisión se anota en `DECISIONES.md`.
6. **Observability lleva botones sutiles «Analizar»** que abren la combinación que corresponde (Usage → `gasto`, Human Review → `juez`, «No sé» por revisar → `nose`, Retrieval Quality → `calidad`, Versioning → `cambio`). Si esa combinación ya está abierta, el botón se cambia por «← en análisis».
7. Todo texto se pinta como texto. No se guarda nada en el navegador: lo único que se recuerda es la pestaña abierta, y solo en memoria.

### «Tú vs el juez» (ampliación del 2026-12-22)

Detalle de la combinación `juez`: tu nota frente a la del juez, respuesta por respuesta, con el porqué de cada uno. Maqueta aprobada por Juanse (propuesta 4): https://claude.ai/artifact/UiKzrEaHCAwD1Fo1mY3qvR

- **Archivos.** Real: `3-claude/memoria/feed/dashboard/oficina-ai/rag-juez-detalle.json`, lo escribe `informe_analisis.py` **solo cuando Juanse calificó las 30**; mientras tanto no existe (y si quedó uno viejo, se borra). Ejemplo: `2-contrato/datos-ejemplo/dashboard/oficina-ai/rag-juez-detalle.ejemplo.json` (todo inventado).
- **Ruta** `rag-juez-detalle` (fase Monitor). Se entra con el botón **«Revelar notas del juez»** de la combinación `juez` o por la paleta de comandos.
- **Campo nuevo en la combinación `juez`:** `detalle` = `{disponible, faltan}`. Con `disponible: false` el botón lleva candado y, al pulsarlo, dice cuántas faltan; con `true` abre la pantalla.
- **Raíz del detalle:** `version` (1) · `ejemplo` · `generado` · `corpus` · `calibracion` · `resumen` · `items[]`.
- **`resumen`:** `calificadas` · `coinciden` · `porcentaje` y `meta` (en %, 0–100) · `supera` · `kappa` · `malas` `{total, juez, tu}` (malas a propósito y cuántas detectó cada uno) · `matriz` `{bien_bien, bien_mal, mal_bien, mal_mal}` (la primera palabra es tu nota y la segunda la del juez).
- **Cada `item`:** `anon` · `id_caso` · `pregunta` · `respuesta` · `tu` `{veredicto, nota}` · `juez` `{veredicto, explicacion, afirmaciones, fidelidad (0–1), relevancia_1a5}` · `coinciden` · `trampa`. `afirmaciones` es `[{texto, respaldo: si|parcial|no, fragmentos[]}]` o `null` si esa calibración no guardó el análisis por frase. `trampa` es `null` en las respuestas reales; en las malas a propósito lleva `{tipo: mezclada|ajena|contradicha, explicacion}` y, según el tipo, `antes`/`despues` o `agregado`.
- **Reglas.** (a) A ciegas: la pantalla no calcula ni muestra notas del juez sin ese archivo; con informe real y hoja sin terminar muestra un estado vacío, nunca el ejemplo. (b) La única parte de Juanse es su veredicto y su nota; el análisis frase por frase es solo del juez, y la pantalla lo rotula así. (c) Botón Día/Noche en el encabezado (usa el modo del dashboard). (d) Todo texto se pinta como texto; nada se guarda en el navegador.

### «Observar y decidir» (ampliación del 2026-12-22, decisión A119)

Junta en **una sola pantalla** lo que antes eran dos: RAG Observability (estaba en una pestaña del Chat RAG) y el Modo análisis. Maqueta aprobada por Juanse (versión 4): https://claude.ai/artifact/4TUH7Zhf2uYSHHMiHHt1DA

- **Ruta.** Sigue siendo `rag-analisis`, pero ahora dibuja `ObservarDecidirPage` (se retira `ModoAnalisisPage`). Se entra por **RAG · Buscador › Observar y decidir**, por la paleta de comandos o por el enlace «¿Cómo va el buscador? Observar y decidir →» del Chat RAG.
- **El Chat RAG queda solo para preguntar.** Se quita su pestaña Observability; las acciones de Observability (revisar un «no sé», marcar un fallo, opinar) se hacen en esta pantalla, por el mismo puente `/__rag/observabilidad`. El 👍/👎 de cada respuesta sigue en el chat.
- **Datos.** Dos fuentes, sin campos nuevos: la salud en vivo del puente (`{accion: 'salud'}`) y el informe `rag-analisis.json` de este §19. El encabezado dice si el buscador está encendido y de qué fecha es el informe (con la insignia «ejemplo» si no hay informe real).
- **Tres zonas, siempre en este orden:** ① **Elige** (gris): los 7 temas de Observability en tres grupos (A · Uso y opinión, B · Calidad, C · Mejora y versiones). ② **Observa** (azul): cifra, lectura en una línea y el detalle con sus acciones. ③ **Decide** (naranja): la combinación del modo análisis que corresponde a ese tema, con la plantilla A–D, «Dónde actúas» y «Leer como informe (.md)».
- **Tema ↔ combinación** (fijo): 1 Uso → `gasto` · 2 Opinión → ninguna · 3 Calidad de búsqueda → `calidad` · 4 «No sé» por revisar → `nose` · 5 Revisión humana → `juez` · 6 Ciclo de mejora → ninguna · 7 Versiones → `cambio`. Los temas sin combinación muestran «Solo para observar» en la zona ③.
- **Franja de salud** arriba con 5 casillas (temas 3, 1, 4, 5 y 7), cada una con su estado; pulsarla elige el tema.
- **«Dónde actúas»** lleva a la pantalla donde se hace el cambio: `juez` → Dashboard 21, Tabla · `calidad` y `nose` → Dashboard 21, Golden set · `cambio` → Dashboard 21, Configuración · `gasto` → Dashboard 4 (LLM y LLMOps).
- **Ficha de cada tema** (al pasar el mouse o con el foco, en la lista y en el «i» junto al título): **Qué significa · Por qué es importante · Para qué se usa**. Los textos son fijos en la pantalla, no vienen del servidor.
- **Reglas.** (a) Las reglas 1–5 y 7 de este §19 siguen; la regla 6 (botones «Analizar» en Observability) se retira porque las dos caras ya están juntas. (b) A ciegas igual que antes: la zona ③ de `juez` solo muestra lo que trae el informe. (c) Botón Día/Noche en el encabezado. (d) Todo texto se pinta como texto y nada se guarda en el navegador; el tema elegido vive solo en memoria.
- **Nombre técnico y términos de evaluación (2026-12-22).** Bajo el título va el subtítulo *RAG observability & evals*. Debajo de la franja de salud hay un apartado **«Términos técnicos»** en violeta (color propio, distinto de las tres zonas), con el nombre que usa la industria para cada decisión: `juez` → *LLM-as-a-judge calibration* (tema 5) · `calidad` → *error analysis* (3) · `nose` → *abstention analysis* (4) · `cambio` → *regression testing (A/B eval)* (7) · `gasto` → *cost monitoring* (1) · y el ciclo completo, *evaluation-driven development*. El chip del tema elegido va encendido; pulsar un chip elige su tema y cada uno tiene su ficha. La zona ③ repite el término del tema como etiqueta violeta. Los textos son fijos en la pantalla.
- **Tema 8 · Trazas (tracing), grupo «D · En vivo» (2026-12-23).** Pieza 1 de las 4 que faltaban para un «observability & evals» completo. Maqueta aprobada: https://claude.ai/artifact/9NwCByCwh1yTQhJw3mtB6V. Datos: la salud del puente (`{accion: 'salud'}`) trae `trazas` = `{lista[], umbral_lenta_ms, semana {busquedas, redactadas, lentas, no_se}}`. Cada traza: `id` · `fecha` · `pregunta` · `modo` · `no_se` · `ms_total` · `lenta` · `pasos {buscar, reordenar, redactar}` (ms; `null` si el paso no ocurrió) · `citas[]` (hasta 3) · `redaccion {modelo, tokens_salida, costo_usd, citas}` o `null`. Reglas: (a) la lista son las últimas 20 búsquedas de Juanse de esta sesión del buscador (las de los agentes no se muestran); la pregunta vive solo en memoria y en disco quedan solo medidas (A37). (b) Lenta = buscar + redactar pasa `umbral_lenta_ms` (5 s); el paso que más tarda en una lenta se pinta en el color de alerta. (c) Si el buscador es de una versión anterior, `trazas` falta y la pantalla lo dice. (d) La zona ③ del tema 8 lleva una decisión fija en la pantalla («¿La respuesta salió mal por la búsqueda o por la redacción?»), no del informe, porque sus datos son en vivo. (e) No gasta tokens.
- **Temas 9 · Latencia, 10 · Evals en línea y 11 · Alertas, grupo «D · En vivo» (2026-12-23).** Las otras 3 piezas de la maqueta. Datos: la salud del puente trae además `latencia`, `alertas` y `evals_en_linea` (si el buscador es de una versión anterior faltan, y la pantalla lo dice). `latencia` = `{dias, pasos[{paso, p50, p95, n}], total, total_busqueda, con_redaccion, paso_mas_lento}` (ms; percentil por rango más cercano; `null` sin medidas), calculada con las medidas de `uso.jsonl` y `redacciones.jsonl` de los últimos 30 días. `alertas` = `{reglas[{id, indicador, nombre, op, umbral, unidad, hoy, estado}], disparadas}`, con `estado` = `disparada` · `en-orden` · `sin-datos`. `evals_en_linea` = `{activo, requisitos[{id, texto, cumple, detalle, donde}], faltan, costo_por_juicio_usd, costo_semana_usd, muestra_pct}`. Reglas: (a) los umbrales y el permiso viven en `3-claude/rag/en-vivo.json`; la pantalla no los cambia. (b) Una regla sin dato queda en `sin-datos` y nunca se dispara. (c) La franja amarilla arriba de la salud aparece solo si `alertas.disparadas > 0`, y su botón lleva al tema 11. (d) Los evals en línea están **apagados** (`activo: false`): la pantalla muestra «Apagado» y la lista en orden de lo que falta para que corran (calificar la hoja a ciegas, que el juez coincida ≥ 85 %, el permiso de Juanse para gastar y el muestreo, que construye Claude cuando se cumplan los tres anteriores). El costo es una estimación con la última corrida del juez; no se lee ningún veredicto. (e) La zona ③ de los temas 9 a 11 lleva decisiones fijas en la pantalla, como el tema 8. (f) Nada de esto gasta tokens.
