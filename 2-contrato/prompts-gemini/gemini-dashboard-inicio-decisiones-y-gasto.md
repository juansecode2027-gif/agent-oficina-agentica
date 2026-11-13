# Prompt para Gemini: Inicio del dashboard con decisiones, actividad y balance de gasto (sistema de color B)

> Redactado por Claude el 2026-11-13 a pedido de Juanse. Sigue a los prompts `gemini-dashboard-fase2-secciones.md` y `gemini-dashboard-inicio-original-y-modo-claro.md`.
> Usa el contrato ampliado: `2-contrato/dashboard.md` §10 (decisión A58) y el ejemplo `2-contrato/datos-ejemplo/dashboard/oficina-ai/inicio.ejemplo.json`.

## Antes de pegarlo (para ti, no para Gemini)
1. **El contrato ampliado tiene que estar en `main`** (PR `humano/contrato-dashboard-inicio-gasto`). Después, en la rama de Gemini: `git merge main`.
2. Adjunta dos capturas de las maquetas, porque Gemini no puede abrir los enlaces privados: **(a)** el sistema de color B (https://claude.ai/artifact/2Hb5XJtD11fv61gs2pgmwg), en oscuro y en claro; **(b)** la Idea 2 ampliada (https://claude.ai/artifact/PuPtfe5WeKrigcrdZkXh2D), de donde sale el selector de fuente Local / API / Total.
3. **Hoy no existe el generador de estos datos.** Gemini trabajará con el ejemplo del contrato (marcado `ejemplo: true`). Los datos reales llegan cuando Claude haga el generador de Inicio.
4. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Dashboard · Inicio con decisiones, actividad y balance de gasto (sistema de color B)

## Qué te pido
En el dashboard de `1-gemini/visual/dashboard/`, **la parte de abajo de Inicio** (lo que hoy muestra el Tablero de demostración debajo de la franja de accesos) pasa a mostrar información del proyecto. La franja de seis accesos, el panel izquierdo y el encabezado **no cambian**.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits que empiecen con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

El Tablero de demostración (la página Overview de shadcn) **se conserva como componente sin enlazar** (`TableroOriginal.tsx`), por si se necesita más adelante. Ya no se muestra en Inicio.

## Estructura de la parte de abajo (de arriba a abajo)
1. **Saludo:** `bloques.saludo.titulo` (grande) y `bloques.saludo.subtitulo` (gris).
2. **Cuatro indicadores** (`kpis`, en el orden del archivo): `esperan-decision`, `sin-aprobar`, `alertas`, `gasto-hoy`. Cada tarjeta: etiqueta pequeña y gris arriba, número grande, una variación o nota abajo. Estado con ícono y texto (nunca solo color).
3. **Fila 1** (dos columnas, 1,75 : 1; una columna en pantallas angostas): **Balance de gasto** a la izquierda y **Bandeja de decisiones** a la derecha.
4. **Fila 2** (mismas proporciones): **Actividad de los agentes** a la izquierda y **Tokens por corrida frente al tope** a la derecha.

Todo sale de `bloques` del archivo `inicio` de cada alcance. **Ningún número, nombre de agente, departamento ni texto de datos escrito en el código.**

## Los datos (léelos primero)
Lee `2-contrato/dashboard.md`, **sección 10**, y el ejemplo `inicio.ejemplo.json`. Es el contrato: el formato manda. Puntos clave:
- **Los dólares los calcula Claude.** Cada dato trae `tokens` y `usd_equivalente_api`: tú solo los muestras. Nunca conviertas tokens a dólares en el dashboard.
- **«Equivalente en API»** significa: lo que costarían los mismos tokens si se pagaran por API. Es un estimado para comparar; el plan local no se cobra por token. Muestra siempre la nota `balance_gasto.nota_conversion`.
- **La fuente «API real» está en cero** mientras `fuentes[].conectada` sea falso. Se muestra en cero, con el motivo (`fuentes[].motivo`), y nunca se confunde con el «equivalente API» del gasto local.
- `valor: null`, una lista vacía o un bloque ausente se muestran como «sin datos todavía», **nunca como cero**. La única excepción es la fuente API, cuyo cero es real.
- `actividad[].que_hizo` es `null` en repositorios externos: muestra «Sin detalle (solo cantidades)». En la Oficina AI trae el texto.
- Mantén lo ya construido: cascada real → ejemplo, aviso «datos de ejemplo» visible, los siete estados, formatos es-CO (miles con punto, decimales con coma).

## 1 · Balance de gasto en tokens y dólares
Panel con:
- **Encabezado:** título «Balance de gasto en tokens y dólares» y subtítulo del período (`periodos.<p>.subtitulo`).
- **Tres selectores segmentados** (grupos de botones, con `aria-pressed`):
  - **Período:** Día · Semana · Mes (`periodos.dia|semana|mes`).
  - **Fuente:** Local · API · Total.
  - **Unidad:** Tokens · Dólares.
  - **El seleccionado se marca con contraste** (fondo `--sel` y texto `--sel-t`), **no con color**. Así el color queda libre para los datos.
- **Total grande** en la unidad elegida (con su rótulo pequeño: «tokens» o «equivalente en API»), y al lado la otra unidad como texto secundario («≈ $ 5,51 si se pagara por API (estimado)» o «974.600 tokens del plan local»). Debajo, el cambio frente al período anterior (`total` frente a `anterior`: «+16 % frente a la semana anterior»).
- **Tres chips de fuente:** «Local X», «API real X» (borde discontinuo) y «Total X», en la unidad elegida.
- Si la fuente elegida es **API** y no está conectada: aviso con ícono y el texto «La API no está conectada: se muestra en cero hasta que se conecte una clave de administración.»
- **Gráfico de barras** con una barra por punto de `serie` (en Día, una por corrida). Una barra con valor 0 se dibuja como una línea fina gris. Cada barra con `title` accesible («mar: 301.200 tokens, 100 % del límite»).
  - **Color de cada barra según su razón con el límite** (`valor ÷ limite.tokens`): menos de 20 % → `--m1`; de 20 % a menos de 50 % → `--m2`; de 50 % a menos de 80 % → `--m3`; de 80 % a menos de 100 % → ámbar de alerta; 100 % o más → rojo.
  - **Línea de límite** discontinua con el rótulo `limite.descripcion` («Presupuesto diario (propuesta): 300.000 tokens»). Si `limite.es_propuesta` es verdadero, el rótulo lo dice.
  - **Leyenda** con los cinco colores y la línea de límite.
- **Medidor** «Consumido del presupuesto del período»: una pista horizontal con el total del período ÷ (`limite.tokens` × cantidad de barras de la `serie`), con una marca fija en el 80 % («80 % · alerta»). Mismos colores que las barras.
- **Gasto por agente o por departamento:** un selector «Por agente | Por departamento». Cada fila: nombre; **departamento con un punto pequeño de su color** (ver colores) y su nombre; una barra horizontal; y a la derecha el valor principal (en la unidad elegida) y el otro como texto secundario. En «Por departamento», la fila dice cuántos agentes tiene. Las filas salen de `por_agente` o `por_departamento`, ordenadas por gasto.
  - Color de las barras: la de mayor gasto en `--m3`, las que superan la mitad de la mayor en `--m2` y el resto en `--m1`.
  - **Cada fila es un enlace** a su `ruta` (ver «Enlaces»). Al pasar el mouse o enfocar, se resalta y muestra «Ir →».
- Pie con la nota de conversión (`nota_conversion`) y el texto «Haz clic en un agente o en un departamento para ir a su sección.»

## 2 · Bandeja de decisiones
- Lista de `aprobaciones` en el orden recibido (ya viene ordenado por urgencia).
- Cada elemento es una fila con: tipo en tipografía monoespaciada (CORRIDA, ROUTER, MEMORIA, EXPERIMENTO, HERRAMIENTA…), el título, «Ir →» y la urgencia con **símbolo y texto**: `vencida` → «● Vencida · hace N días» (rojo); `pendiente` → «◐ …» (ámbar); `sin-prisa` → «○ … · sin prisa» (gris).
- **Franja lateral izquierda** de 4 px del color de la urgencia; en `vencida`, además, un fondo con un 6 % de rojo.
- Leyenda sobre la lista: ● Vencida (más de 3 días) · ◐ Pendiente · ○ Sin prisa.
- Cada elemento enlaza a su `ruta` (un id de ruta: `loops`, `agentes`…). Reutiliza la «Hoja azul hielo» solo si encaja con el resto; si no, esta fila.
- Vacío: «No hay nada esperándote. Cuando un agente necesite una decisión, aparecerá aquí.»

## 3 · Actividad de los agentes
- Lista de `actividad`, lo más reciente primero. Cada fila: avatar redondo con las iniciales del agente, su nombre con el **departamento y su punto de color**, la hora relativa («hace 12 min», «ayer»), lo que hizo (`que_hizo`) con una etiqueta de estado (OK, HECHO, DEVUELTO, SOLICITUD, PREGUNTÓ) y los tokens a la derecha.
- La etiqueta DEVUELTO usa el color de alerta; las demás, neutro o el verde de «ok». Siempre con texto.
- **Cada fila es un enlace** a su `ruta`.
- Nota de privacidad bajo la lista: «Para repositorios externos solo se muestran códigos y cantidades, nunca el texto de lo que hizo el agente.»
- Vacío: «Todavía ningún agente ha trabajado. Cuando se dispare el primero, aquí verás qué hizo.»

## 4 · Tokens por corrida frente al tope
Barras (una por corrida de `tokens_por_corrida.corridas`) y una línea discontinua en `tope_tokens` con el rótulo «Tope por trabajo: 720.000 tokens». Mismos colores de magnitud que el balance, con el límite = `tope_tokens`. Leyenda debajo. Vacío: «Aún no hay corridas: nada que comparar con el tope.»

## Sistema de color (el color dice cuánto y qué tan cerca del límite)
Reglas: **un color, un significado; todo neutro hasta que algo se acerca al límite; los controles seleccionados no usan color; el color nunca va solo (siempre ícono y texto).** Todo con tokens semánticos (variables CSS), **sin colores escritos a mano**, y revisado en modo oscuro y claro.

| Token | Oscuro | Claro | Para qué |
|---|---|---|---|
| `--rojo` | `#f87171` | `#c0392b` | Pasó el límite, vencida |
| `--alerta` | `#f5a524` | `#a15c00` | 80 % o más del límite, pendiente |
| `--m1` | azul del tema al 30 % sobre `--surface-2` | igual | Gasto bajo |
| `--m2` | azul del tema al 62 % sobre `--surface-2` | igual | Gasto medio |
| `--m3` | azul del tema | azul del tema | Gasto alto (sin llegar al 80 %) |
| `--sel` / `--sel-t` | `#e9ecf3` / `#0b0d12` | `#0e1220` / `#ffffff` | Botón seleccionado: fondo y texto |

**Puntos de departamento** (pequeños, de 9 px, junto al nombre; nunca para colorear barras):

| Departamento | Oscuro | Claro |
|---|---|---|
| AI Engineering (`ai-engineering`) | `#7ea6e8` | `#3c63a6` |
| Frontend y UX (`frontend-ux`) | `#b8a1e0` | `#7a5ca8` |
| Backend y APIs (`backend-apis`) | `#74bdb5` | `#2c7b74` |
| Cualquier otro o «Varios» | `#7d8597` | `#8a92a3` |

Contraste AA: texto ≥ 4,5 : 1 y elementos de interfaz ≥ 3 : 1, en los dos modos. Si un tono no llega en claro, oscurécelo.

## Enlaces: ir a un departamento o a un agente
Cada `ruta` es `{route, departamento?, agente?}`. Se traduce a la dirección del dashboard:
`?alcance=oficina-ai&departamento=<id>&route=agentes&agente=<id>`.
- Los parámetros nuevos de la dirección son `departamento` y `agente`. Un `ruta` sin `agente` lleva a la sección con ese departamento; sin ninguno, a la sección completa.
- **La sección Agentes filtra por departamento** y, si viene `agente`, abre su detalle (la hoja lateral). Si un departamento está inactivo (`activo: false` en `alcances.json`) o no tiene fichas medidas todavía, muestra el estado vacío «Este departamento todavía no tiene agentes con datos medidos.»
- Un clic en el selector de departamento del panel izquierdo y esta dirección deben dar el mismo resultado.
- Todo enlace con esos parámetros abre exactamente esa vista (así se puede compartir).

## Calidad
- Todo con teclado: los selectores se recorren con flechas o tabulador, las filas son enlaces reales, foco visible con el acento, `aria-pressed` en los selectores, `aria-live` al cambiar período, fuente o unidad.
- Responsive sin desplazamiento horizontal: dos columnas desde 980 px, una por debajo; en móvil las filas de agentes ocultan la barra y conservan el nombre y el valor.
- Respeta `prefers-reduced-motion`.
- Los siete estados de cada bloque: cargando, con datos, vacío, datos de ejemplo, error de lectura, versión incompatible y sin conexión.

## Entrega
1. Capturas **en oscuro y en claro** de Inicio completo con: el período Semana en tokens; en dólares; el período Día; el período Mes; la fuente API elegida (con su aviso); «Por departamento»; y el estado vacío (sin corridas).
2. Una tabla: bloque, componente usado, lo que quedó pendiente y cualquier duda sobre el contrato (si algo del contrato no te alcanza, dímelo y Claude lo cambia).
3. Cómo se prueba (comando y URL), incluyendo un enlace de ejemplo a un departamento y a un agente.
~~~~
