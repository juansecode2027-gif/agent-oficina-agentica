# Prompt para Gemini: sección Agentes con menos ruido

> Redactado por Claude el 2026-11-13 a pedido de Juanse, después de revisar una captura de la sección Agentes ya construida. Se pega **después** de que Gemini termine el prompt de branding (`gemini-dashboard-branding-plantilla.md`).
> No cambia el contrato: los datos siguen llegando igual (§11 y §12 de `2-contrato/dashboard.md`). Solo cambia lo que se muestra.

## Antes de pegarlo (para ti, no para Gemini)
1. Espera a que Gemini entregue el branding y revisa sus capturas.
2. Adjunta una captura de la sección Agentes como quede después del branding (recortada si sale tu nombre o tu correo).
3. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Sección Agentes: quitar lo que se repite y dejar lo que lleva a una decisión

## Qué te pido
La sección Agentes muestra lo mismo dos o tres veces y tiene avisos que nunca cambian. Quiero que quede **solo lo que ayuda a decidir a qué agente optimizar**. Es una limpieza: no agregues bloques nuevos salvo el indicador que se indica abajo, y no cambies el estilo que acabas de aplicar con el branding.

**No cambia el contrato.** Los datos siguen llegando igual; hay campos que simplemente dejan de mostrarse. No borres su lectura del código si otra sección la usa.

Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits que empiecen con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y, al entregar, dime lo que cambiarías.

## Qué se quita

1. **El indicador «Agentes».** Su número ya aparece en el botón del departamento y en los filtros. El dato `kpis[id=agentes]` sigue llegando, pero no se pinta como tarjeta.
2. **El indicador «Fichas aprobadas».** Es una tarea de aprobación, no una medida de los agentes, y con alerta fija deja de leerse. El dato sigue llegando y la columna «Ficha» de la tabla ya muestra la aprobación de cada uno. No se pinta como tarjeta.
3. **La referencia «Contrato A51 · 2-contrato/dashboard.md»** junto al título. Es para quien construye; quítala de la pantalla (si quieres, déjala solo dentro del tooltip del ícono de información).
4. **Los chips de arriba a la derecha** («Ver todos los departamentos ✕» y «Departamento · N Agentes»). El departamento elegido ya se ve en la barra lateral, en la miga de pan y en el panel de departamentos.
5. **La franja grande de «Datos de ejemplo».** Se reemplaza por una **insignia pequeña** junto al título, con borde ámbar y el texto «Datos de ejemplo». El tooltip dice: «Estos números son inventados para probar la interfaz; los reales llegan con la primera corrida». La regla del contrato sigue: si los datos son de ejemplo, el aviso tiene que verse.
6. **La fila de pastillas de secciones**, si todavía queda después del branding (la barra lateral la reemplaza).
7. **Los filtros «Opus», «Sonnet» y «Puede editar».** El modelo pasa a un filtro con borde punteado «⊕ Modelo» (Opus / Sonnet, con conteos), como los filtros de la plantilla. «Puede editar» deja de ser filtro: la etiqueta «edita código / solo lee» sigue en la columna Agente.
8. **Los dos botones grises de departamentos sin agentes** (Costos y eficiencia, DevOps y nube). Se reemplazan por **una sola línea** de texto pequeño en gris al final del panel: «2 departamentos sin agentes todavía: Costos y eficiencia, DevOps y nube». Calcúlala con los departamentos que traen `estado: sin-agentes`; no escribas nombres a mano.

## Qué se queda y cómo

### Indicadores: tres tarjetas
En este orden y con el patrón de tarjeta del branding:

1. **Corrida típica** (nuevo, calculado en el panel, sin cambiar el contrato): la **suma de `gasto.tokens_mediana_corrida`** de los agentes visibles que tengan ese dato, en tokens. Debajo, en la parte de abajo de la tarjeta, la suma de `gasto.usd_mediana_corrida` («≈ US$0,72 en equivalente de API») y la línea gris «Suma de lo que gasta cada agente en una corrida típica». Si ningún agente visible tiene datos, «—» y «Aparece con la primera corrida real». Pon un tooltip honesto: «Es una aproximación: suma la mediana de cada agente, no la mediana de las corridas completas».
2. **El que más devuelve** (`mas-devuelto`): como está.
3. **El router bajaría de modelo** (`router-bajaria`): como está.

Y **«Gasto en Opus»** (`gasto-opus`) **no va como tarjeta**: pasa a una línea pequeña debajo de las tres tarjetas, junto a una barra fina partida en dos colores (Opus / Sonnet) con su porcentaje: «Opus 35,4 % · Sonnet 64,6 % de los tokens». Si es nulo, la línea no se muestra.

Al elegir un departamento, las tres tarjetas y la barra se recalculan con los agentes visibles, como ya hace la sección.

### Panel de departamentos, más limpio
Cada botón muestra **solo dos líneas**:
- El punto de color y el **nombre** del departamento.
- «**12 agentes · 38 % del gasto**». Si `gasto_porcentaje` es nulo: «12 agentes · sin datos medidos».

El reparto de modelos («3 Op / 9 So») sale del botón y pasa a su tooltip. Ningún texto se corta con «…»: si no cabe, el botón crece o el texto pasa a la segunda línea.

### Filtros
Una sola fila: búsqueda, **«⊕ Modelo»**, **«Con devoluciones (N)»** y **«El router bajaría (N)»**, y a la derecha el botón «View». Los conteos se recalculan con los agentes visibles.

### Tabla y hoja lateral
Sin cambios: siguen como quedaron con el prompt de optimización y el branding.

## Calidad
- No debe quedar ningún lugar donde el mismo número aparezca dos veces en la misma vista. Revísalo con «Todos los departamentos» y con un departamento elegido.
- Mantén los siete estados, la cascada real → ejemplo, los formatos es-CO y las rutas de la dirección.
- Todo con teclado; la insignia «Datos de ejemplo» abre su tooltip con el foco.

## Entrega
1. Capturas **antes y después**, en oscuro y en claro, con «Todos los departamentos» y con AI Engineering elegido.
2. Una lista de lo que quitaste y dónde quedó cada dato, si quedó en otro lugar.
3. Cómo se prueba (comando y URL).
~~~~
