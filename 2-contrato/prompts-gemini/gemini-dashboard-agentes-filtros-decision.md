# Prompt para Gemini: filtros de decisión en la sección Agentes (modo guiado y modo avanzado)

> Redactado por Claude el 2026-11-15 a pedido de Juanse. Combina las propuestas A (preguntas de decisión, un filtro a la vez) y B (panel de facetas combinables). Usa el contrato ampliado: `2-contrato/dashboard.md` §15 (decisión A66) y el ejemplo `2-contrato/datos-ejemplo/dashboard/oficina-ai/agentes.ejemplo.json`.

## Antes de pegarlo (para ti, no para Gemini)
1. **El contrato ampliado tiene que estar en `main`** (PR `humano/contrato-agentes-filtros`). Después, en la rama de Gemini: `git merge main`. Sin eso, Gemini no encuentra `lentes[]`, `vistas[]` ni `tipo_rol`, y se los inventa.
2. Adjunta capturas de los dos artefactos de referencia (A y B), en oscuro y en claro. Son maquetas con datos inventados: sirven para el estilo y la estructura, no para los números.
3. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Sección Agentes: filtros de decisión, con un modo guiado y un modo avanzado

## Qué te pido
Reemplaza los filtros actuales de la tabla de Agentes («⊕ Modelo», «Con devoluciones», «El router bajaría») por **filtros de decisión**: cada uno responde una pregunta y dice qué hacer. Habrá **dos modos** en la misma sección, con un selector **«Guiado · Avanzado»**:

- **Guiado:** un filtro a la vez, escrito como pregunta. Es la vista por defecto.
- **Avanzado:** un panel lateral de filtros combinables, con conteos y vistas guardadas.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Los datos (léelos primero)
Lee `2-contrato/dashboard.md`, **sección 15**, y el ejemplo `agentes.ejemplo.json`. El formato manda.
- Cada agente trae **`tipo_rol`**: `lider`, `constructor` o `revisor`.
- **`bloques.lentes[]`** trae, en orden, los seis filtros: `caros`, `errores`, `tope`, `opus-sin-probar`, `sin-corridas` y `ficha-pesada`. Cada uno trae `titulo`, `pregunta`, `accion`, `disponible`, `conteo` y **`agentes[]`**, la lista de ids de los agentes que lo cumplen.
- **`bloques.vistas[]`** trae las cuatro vistas guardadas, con los filtros (`lentes[]`) y los modelos (`modelos[]`) que marcan.
- **No recalcules ninguna regla.** La pantalla solo cruza `lentes[].agentes` con las facetas (departamento, rol y modelo).
- **Un filtro con `disponible: false`** (necesita corridas y todavía no hay) se muestra **deshabilitado, con «—» y la nota «Sin datos: necesita corridas»**. **Nunca con un cero.** Lo mismo con cualquier `null`: «—» y «sin datos todavía».
- Mantén la cascada real → ejemplo, el aviso «datos de ejemplo», los siete estados y los formatos es-CO.

## Modo guiado (la propuesta A)
1. **Fila de seis tarjetas de filtro**, una por `lentes[]`, en el orden recibido. Cada tarjeta muestra el `titulo`, el `conteo` (o «—») y la `pregunta`. Se elige una a la vez (`aria-pressed`) y se vuelve a pulsar para quitarla. La elegida se marca por contraste, no con color de departamento.
2. **Banner debajo de las tarjetas**, solo con un filtro elegido: **Pregunta** (`pregunta`), **Qué hacer** (`accion`) y **Columna** (cuál se resalta).
3. **La tabla se acota** a los agentes de `lentes[].agentes` y **resalta la columna que responde**, ordenada de mayor a menor:

| Filtro | Columna que se resalta |
|---|---|
| Más caros | % del gasto |
| Con errores | Devoluciones y Fuentes falsas |
| Cerca del tope | Topes |
| Opus sin probar | Modelo |
| Sin corridas | Corridas |
| Ficha pesada | Ficha |

4. **Debajo, dos facetas de apoyo:** **Departamento** y **Rol** (`tipo_rol`: Líder, Constructor, Revisor), más la búsqueda por nombre. Acotan los resultados y también los **conteos de las tarjetas**.
5. Un texto «N de M agentes» con `aria-live`.

## Modo avanzado (la propuesta B)
1. **Panel lateral** (arriba de la tabla en móvil, plegable), con estos grupos, cada uno con el **conteo de cada opción**:
   - **Vistas guardadas** (`vistas[]`): botones que arman una combinación con un clic: marcan sus `lentes` y sus `modelos` y limpian el resto.
   - **Decisión:** los seis filtros, con casillas y su `pregunta` debajo.
   - **Departamento**, con su punto de color.
   - **Rol:** Líder, Constructor, Revisor.
   - **Modelo:** Opus, Sonnet.
2. **Cómo se combinan.** Dentro de un grupo se muestran los agentes que cumplan **cualquiera** de las opciones marcadas; entre grupos deben cumplirse **todos**. Escribe esa regla en una línea de texto pequeño al pie del panel.
3. **El conteo de cada opción es lo que quedaría al marcarla**, con los demás grupos ya aplicados.
4. **Filtros activos** arriba de la tabla, como chips con una ✕ para quitar cada uno, y un botón «Limpiar todo».
5. **Ordenar por:** más gasto, más devoluciones, más cerca del tope, ficha más pesada y nombre.
6. **Una guía «Qué hacer con lo que ves»** que lista la `accion` de cada filtro de decisión marcado.

## Los dos modos comparten el estado
- Al pasar de un modo al otro se **conservan** los filtros. Si pasas de Avanzado a Guiado con más de un filtro de decisión marcado, se conserva el primero y se avisa con una línea: «El modo guiado muestra un filtro a la vez».
- La dirección guarda todo para poder compartir la vista: `&filtros=guiado|avanzado&decision=caros,errores&dep=frontend-ux&rol=revisor&modelo=opus&q=…&orden=gasto`.

## Qué se quita y qué se corrige
- **Quita** los filtros «⊕ Modelo», «Con devoluciones» y «El router bajaría» de la barra de la tabla: los reemplazan los de arriba. La búsqueda y el botón «View» (columnas) se quedan.
- **Quita la insignia verde «óptimo»** y el texto «Sin agentes para optimizar / Métrica de gobernanza activa» de la tarjeta «El router bajaría de modelo». Ahora su valor llega como `null` mientras no haya corridas, y se muestra «—» con el `detalle` que trae el dato. **Un 0 o un «óptimo» sin corridas engaña.**
- **Cambia el aviso «Datos parciales: las métricas se están consolidando en las corridas activas».** No hay corridas activas. Cuando `estado_datos` sea `parcial`, el aviso dice: **«Sin corridas reales todavía: lo que depende de corridas aparece como —».**

## Calidad
- Mismo branding de la plantilla: tarjetas, insignias y barras con una sola forma, solo tokens de color. El acento naranja de acción para el foco y los chips activos; el azul de los datos para las barras.
- Todo con teclado: tarjetas con `aria-pressed`, casillas con su etiqueta, chips que se quitan con Enter o Suprimir, y `aria-live` en el conteo de resultados.
- Todos los hooks arriba, antes de cualquier `return` temprano.
- Los siete estados. Sin agentes que cumplan: «Ningún agente cumple esta combinación. Quita un filtro para ver más.»
- Sin desplazamiento horizontal de la página; la tabla se desplaza dentro de su contenedor, con las columnas # y Agente fijas a la izquierda.
- `npm run build` sin errores y consola limpia.

## Entrega
1. Capturas en **oscuro y en claro** de: el modo guiado con un filtro elegido, el modo guiado sin datos de corridas (filtros deshabilitados), el modo avanzado con dos filtros combinados y una vista guardada, y el estado sin resultados.
2. Una tabla: bloque, componente usado, lo pendiente y dudas sobre el contrato (si algo no te alcanza, dímelo y Claude lo cambia).
3. Cómo se prueba, con un enlace de ejemplo por modo.
~~~~
