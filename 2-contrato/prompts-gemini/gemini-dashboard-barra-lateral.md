# Prompt para Gemini: la barra lateral igual a la de la plantilla

> Redactado por Claude el 2026-11-13 a pedido de Juanse, comparando la barra lateral que construyó Gemini con la de la plantilla shadcn (`shadcn-dashboard.kiranism.dev`). Se puede pegar cuando Gemini termine lo que esté haciendo; no depende del prompt de «menos ruido».

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta las dos capturas: la barra actual («Oficina AI») y la de la plantilla («Create organization»).
2. Las dos capturas ya están limpias: abajo dice «Usuario de ejemplo».
3. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Barra lateral: misma densidad, tipografía y forma que la plantilla

## Qué te pido
La barra lateral ya tiene el contenido correcto (selector de alcance, grupo Oficina, Agentes con sus departamentos, ejemplos de la plantilla, usuario), pero **no se ve como la de la plantilla**: los ítems son más grandes, los rótulos van en mayúsculas con otra fuente, las insignias tienen colores fuertes y el ítem activo es un bloque muy marcado. Quiero que se vea **exactamente como la barra de la plantilla** (segunda captura), con nuestro contenido.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits que empiecen con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Primero, un error de datos
**Los números de agentes por departamento están mal.** En la captura sale Backend 9, Datos y SQL 8, Marketing digital 7 y Recepción y triaje 6. Los del contrato son: AI Engineering 12, Frontend y UX 7, Backend y APIs 8, Datos y SQL 5, Marketing digital 13 y Recepción y triaje 4 (49 en total). Léelos siempre de `bloques.departamentos[].agentes_total` de `agentes` (o de `alcances.departamentos`); **no escribas ningún número a mano**. Lo mismo para la línea del selector («49 agentes · 6 departamentos»): calcúlala con los datos.

## La forma (usa el componente Sidebar de shadcn y sus tokens)
Si el proyecto no usa todavía el componente `Sidebar` de shadcn, úsalo; si ya lo usa, vuelve a sus medidas por defecto. Medidas de referencia:

| Parte | Cómo queda |
|---|---|
| Ancho | 16rem (256 px) abierta; 3rem plegada, solo íconos con tooltip |
| Selector de alcance (arriba) | Botón alto de 48 px: cuadrado naranja de 32 px con esquinas de 8 px y el ícono en blanco; al lado, dos líneas: «Oficina AI» en 14 px semibold y «49 agentes · 6 departamentos» en 12 px gris, cortada con «…» si no cabe; las flechas ⇅ a la derecha. Sin borde ni tarjeta alrededor |
| Rótulo de grupo | «Oficina» y «Ejemplos de la plantilla» en **mayúscula inicial, no todo en mayúsculas**, 12 px, peso medio, gris (`--sidebar-foreground` al 70 %), sin espacio extra entre letras, 32 px de alto |
| Ítem | 32 px de alto, 14 px, peso normal, ícono de 16 px a la izquierda, 8 px entre ícono y texto, relleno horizontal de 8 px, esquinas de 6 px |
| Ítem activo | Fondo suave `--sidebar-accent` (en oscuro, un gris azulado apagado como el de «Users» en la plantilla; en claro, un gris muy claro) y texto `--sidebar-accent-foreground` en peso medio. **Nada de bloques azules fuertes** |
| Al pasar el ratón | El mismo fondo suave que el activo |
| Subítems (departamentos bajo Agentes) | Como los de «Forms»: **línea guía vertical** a la izquierda (borde de 1 px `--sidebar-border`), sangría de unos 14 px, 28 px de alto, 14 px, **sin ícono**. El punto de color del departamento (8 px) se queda antes del nombre, porque es la marca del departamento |
| Flecha para desplegar | Chevron de 16 px a la derecha, gira al abrir; «Ejemplos de la plantilla» empieza plegado y su rótulo lleva el chevron |
| Usuario (abajo) | Como en la plantilla: avatar redondo de 32 px, nombre en 14 px semibold y correo en 12 px gris, con las flechas ⇅. «Usuario de ejemplo» y «usuario@ejemplo.com». **La misma fuente que el resto**, no monoespaciada |

**Una sola fuente en toda la barra**: la de la plantilla (sans). Ningún texto monoespaciado ni en mayúsculas sostenidas.

## Insignias y números (discretos, como `SidebarMenuBadge`)
- **Los conteos** (agentes por departamento, 49 en Agentes) van como **texto gris de 12 px** a la derecha, con cifras tabulares, **sin fondo ni pastilla**.
- **Los avisos** (decisiones que esperan en Inicio, el porcentaje de alerta en Arnés) van con el mismo estilo de texto, precedidos de un **punto de 6 px** del color de su estado (naranja de acción para «esperan tu decisión», ámbar para alerta, rojo para error). Nada de pastillas rellenas de colores fuertes.
- Si el número es 0 o no hay aviso, no se muestra nada.

## Lo que no cambia
- El contenido y el orden: selector de alcance, grupo «Oficina» (Inicio, 1 · Agentes con sus departamentos, 2 · Loops, 3 · Arnés, 4 · LLM / LLMOps, 5 · Evals, 6 · Costos), grupo «Ejemplos de la plantilla» y el usuario.
- Los números de sección («1 · Agentes») se quedan, en el mismo color del texto del ítem.
- Las rutas: clic en un departamento = `?route=agentes&departamento=<id>`, y el departamento abierto se marca como activo en la barra.
- Los íconos de `lucide-react` que ya tiene cada sección.

## Calidad
- Oscuro y claro con los tokens de la barra de shadcn (`--sidebar`, `--sidebar-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-ring`), definidos en `globals.css`. Ningún color escrito a mano en el componente.
- En móvil, la barra es un cajón que se abre con el botón del encabezado.
- Teclado: se recorre con tabulador, el foco se ve, los grupos plegables tienen `aria-expanded` y el ítem activo `aria-current="page"`.
- Respeta `prefers-reduced-motion` en el giro del chevron y al plegar.

## Entrega
1. Capturas de la barra **en oscuro y en claro**, abierta y plegada, junto a la de la plantilla, a la misma escala.
2. La barra con Agentes desplegado y un departamento elegido.
3. Confirma que los números por departamento salen de los datos (dime de qué campo los lees).
~~~~
