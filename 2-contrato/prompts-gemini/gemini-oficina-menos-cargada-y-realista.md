# Prompt para Gemini: oficina menos cargada, más realista y sin Centro de Juegos

> Redactado por Claude el 2026-11-11 a partir de la última captura de `?concept=oficina-ai` que envió Juanse. Tercera ronda de limpieza de la escena `oficina-ai` (después de `gemini-oficina-limpieza-y-entregable.md`). Quita el Centro de Juegos, ordena la interfaz y reorganiza color, detalle y espacio con criterio de UX/UI.
> Se pega con la captura adjunta (la última que envió Juanse, vista general con el paso 5 de 17 en marcha), si Gemini la acepta; el prompt describe lo que muestra, por si no.

## Prompt

~~~~markdown
# Oficina AI Engineering · menos cargada, más realista, sin Centro de Juegos

## Tu papel
Actúa como **director de UX/UI** de un producto de operaciones. Esta oficina es una herramienta de trabajo que Juanse mira horas y desde la que decide cosas, no una demo. Hoy se ve **cargada**: demasiadas capas de interfaz a la vez, etiquetas que se pisan, mucho color y objetos decorativos que no significan nada. El objetivo es que se lea de un vistazo, que se vea **más realista** (una oficina de verdad, sobria) y que cada elemento que quede tenga una razón.

La escena es `?concept=oficina-ai` (`src/offices/`: `DepartmentOfficeBuilder.js`, `OfficeScreenRenderers.js`, `ai_engineering_theme.js`, `ai_engineering_data.js`, `main.js`). Los datos de agentes salen de `ai_engineering_data.js` y del contrato; no pongas nombres ni cifras quemadas. No cambies los otros conceptos, ni `2-contrato/`, ni la lógica del flujo de 17 pasos.

## Lo que se ve en la captura (el problema concreto)
Juanse adjunta **una sola captura** de `?concept=oficina-ai` a 1920×1080, con la vista general, el paso 5 de 17 («diseño», Arquitecto) en marcha y la simulación activa. Este prompt trabaja sobre lo que muestra esa captura:
1. **Etiquetas que se pisan y se cortan:** «Evaluador 6·14» queda debajo de «Seguridad y costos 15»; «Prompts 11», su insignia «SON…» y «Arnés 12» se encimen; «Herramientas 8» y «Memoria y RAG» se tocan. Varias etiquetas cuelgan sobre la pantalla gigante.
2. **El dock inferior tapa el tercio de abajo de la escena**, justo donde está el puesto de Juanse y su bola de cristal, y la barra superior corta la pantalla gigante por arriba. La cámara no encuadra la escena en el espacio que de verdad queda libre.
3. **Cinco capas de interfaz a la vez:** barra superior, lista lateral, chip central «Paso N/17», panel derecho «Estructura del flujo» y el dock con tres filas de botones.
4. **Zonas de piso de cuatro colores con contorno de neón** (naranja, turquesa, azul y morado) sobre un piso casi negro y morado, más dorado en la zona de Juanse. La escena se lee oscura y teñida.
5. **Una maraña de líneas** doradas, moradas y rosas con flechas que cruzan toda la sala entre los agentes, siempre visibles.
6. **Objetos que no cuentan nada:** un tablón diagonal de madera clara, cajas oscuras apiladas a la derecha, dos o tres cuadros grandes en blanco en las paredes de la izquierda, tres pantallas con paisaje retro (el Centro de Juegos) arriba a la derecha, y plantas sueltas.
7. **Los escritorios de cada zona se ven pequeños y lejanos**, con mucho suelo vacío entre ellos pero cada uno rodeado de capas de color.

## Paso 1: antes de editar
1. Haz un commit del estado actual.
2. **Auditoría.** Hazme una tabla con todo lo que hoy se ve en la oficina, dividida en dos listas:
   - **Interfaz (capas HUD):** barra superior, lista lateral de agentes, chip central «Paso 6/17 …», panel derecho «Estructura del flujo», etiquetas flotantes sobre cada agente, dock inferior (pantalla, estado, cámara, caja «Pídele algo al Líder»), etc.
   - **Escena 3D:** paredes, cuadros, tablón de madera, plantas, cajas, racks de servidores, pantallas, escritorios, zonas de color en el piso, líneas entre agentes, bola de cristal de Juanse, Centro de Juegos, etc.
   Para cada elemento di: **quitar, simplificar, fusionar o mantener**, con una frase de por qué.
3. **Centro de Juegos.** Dime todo lo que lo componen y dónde está conectado (`gameCenterStage` y `drawGameCenterScreen` en los datos y el builder, el botón de cámara «Centro de Juegos» y el preset `gamecenter` en `main.js`, el letrero, el neón, las consolas, los sillones, los pasos «Pausa activa» del flujo) para quitarlo **completo** sin dejar referencias rotas.
4. Espera mi confirmación antes de editar.

## 1. Quitar el Centro de Juegos por completo
Fuera: el ala, las 3 estaciones de consolas y sus pantallas, los sillones, el letrero y el neón, la etapa `gameCenterStage` y su paso «Pausa activa», el botón de cámara «Centro de Juegos» y el preset `gamecenter`, el texto «Switch 2» y «GTA 6» en cualquier parte. Reubica el espacio liberado (ver «Espacio»). Verifica que no quede ninguna referencia ni error en consola, y que la cuenta de pasos y de etapas siga cuadrando con el flujo de 17 pasos.

## 2. Interfaz: una sola capa a la vez
Hoy hay cinco zonas de interfaz compitiendo (barra superior, lista izquierda, chip central, panel derecho y dock inferior). Reglas:
1. **Una jerarquía clara:** barra superior (marca y vistas), lista lateral de agentes, y un dock inferior. Nada más visible por defecto.
2. **Fusiona** el chip central «Paso 6/17 · línea base (Evaluador) · SIMULACIÓN» con el panel derecho «Estructura del flujo»: un solo panel, **plegado por defecto en una línea** («Paso 6 de 17 · Línea base · Evaluador»), que se despliega al tocarlo. La etiqueta «SIMULACIÓN» queda como una insignia pequeña dentro de ese panel.
3. **El dock inferior arranca plegado** en una barra delgada (selector de pantalla y botón de cámara) y se despliega con su botón «Plegar / Desplegar». Quita el botón de cámara de Centro de Juegos. Deja libre la esquina inferior derecha: ahí va la pestaña «Bandeja» del widget de decisiones (otro prompt) y no debe quedar tapada.
4. **Etiquetas sobre los agentes:** un solo chip pequeño por agente con **nombre corto y rol** (por ejemplo «Analista · Escaneo»). La insignia del modelo, el número de paso y el estado salen **solo al pasar el ratón o al seleccionar**, o en la vista de flujo. El estado se ve en la luz del pecho del robot y en un punto pequeño en el chip.
5. **La interfaz no tapa la escena.** Calcula el área libre entre la barra superior y el dock (con el dock plegado y desplegado) y encuadra todas las cámaras dentro de ella: la pantalla gigante, el puesto de Juanse y su bola de cristal tienen que verse completos, sin quedar detrás de ningún panel.
6. **Cero superposiciones:** ninguna etiqueta puede taparse con otra, quedar cortada en el borde ni tapar la pantalla gigante. Escalona las alturas, aleja las etiquetas de las pantallas y, si dos chocan, muestra primero la del agente seleccionado y oculta la otra. Como mínimo en 1920×1080 y 1366×768.
7. **Tipografía única de interfaz:** la misma familia en todos los paneles, tamaño mínimo de 13 px, jerarquía de tres tamaños (título, texto, apoyo) y sin mezclar monoespaciada con las demás salvo en cifras o códigos.

## 3. Color: un sistema, no un arcoíris
Hoy hay zonas de piso naranja, turquesa, morada, rosa, dorada y azul, con contornos de neón, más líneas doradas entre agentes. Define y aplica esta jerarquía (reutiliza las variables `--tb-*` del Tablero cuando sea interfaz):
- **Entorno (escena 3D):** neutros cálidos y madera clara; paredes en un solo tono suave, piso continuo y sobrio. Nada de neón en el entorno.
- **Acento único de interfaz:** azul cielo `#42A9F2` (el del Tablero) para lo activo y seleccionado. Fondos de paneles `#0B1526` y `#131F36`, bordes `#1F2F4D`, texto `#EEF2F7` y apagado `#8FA3C4`.
- **Color por agente:** solo como detalle pequeño (luz del pecho y punto del chip). Líder en dorado `#D9A441`.
- **Estados:** verde, ámbar y rojo **reservados** para estados (corriendo, atención, falla). Nunca decorativos.
- **Neón:** solo el letrero «AI ENGINEERING». Nada más brilla.
- **Zonas del piso:** una sola técnica, discreta (un tapete del mismo neutro en dos tonos o una línea fina), con su rótulo bajo y pequeño. Quita los contornos de neón de colores.
- **Líneas entre agentes:** invisibles por defecto. Aparecen solo en la vista de flujo o al seleccionar un agente, finas y con baja opacidad, y solo las de ese agente.
- Revisa el contraste de cada texto sobre su fondo (AA).

## 4. Realismo y detalle
Que parezca una oficina de ingeniería real y sobria:
- **Menos objetos, mejor puestos.** Deja solo lo que cuenta algo: los escritorios con sus monitores, los racks (el cómputo del piso), la pantalla gigante, la bola de cristal de Juanse y un par de plantas. Quita el tablón diagonal de madera, las cajas apiladas y los cuadros grandes que no dicen nada. Si dejas algún cuadro, que sea uno solo y pequeño.
- **Escala coherente:** escritorios, sillas, personas y pantallas con proporciones reales y alineados en una cuadrícula legible.
- **Luz:** una luz de ambiente suave y una luz principal con sombras suaves; sin reflejos que quemen las superficies. Mantén los tres momentos del día, con «Mediodía» como el predeterminado y realista.
- **Pantallas:** el contenido de las pantallas se lee a distancia: una cifra y un ícono grandes, no tablas ni párrafos. La pantalla gigante y el «Panel para agentes del proyecto» no se pisan con ninguna etiqueta.
- **Agentes:** misma altura y estilo, postura de trabajo creíble, sin brillos exagerados. El Líder se distingue por su puesto central y su detalle dorado, no por tamaño.

## 5. Espacio
- Distribución simple y simétrica: el Líder y el puesto de Juanse al centro, los especialistas en dos filas ordenadas según el orden del flujo, y los racks y la pantalla gigante al fondo.
- **Más aire** entre escritorios (al menos un ancho de escritorio de pasillo) y ningún objeto en los pasillos.
- Usa el espacio que libera el Centro de Juegos para respirar, no para poner otra cosa.
- Los presets de cámara (Sala, Juanse · Cerebro, Pantalla Gigante) deben quedar bien encuadrados con la nueva distribución, sin objetos que tapen.

## Lo que no se toca
Los 12 agentes con sus datos, el flujo numerado de 17 pasos, el Tablero de agentes (botón y enlaces), la lista lateral, el botón de «Vista general», los modos de pantalla (Entregable, Arnés, Orquestación, Bucle, Repositorio, Métricas), la caja de texto para pedirle algo al Líder y los tres momentos del día.

## Entrega y comprobación
1. Por cada paso numerado de arriba, un commit propio con mensaje claro, para que Juanse pueda volver atrás un paso.
2. Al terminar, dime cuántas etiquetas hay visibles en la escena por defecto (la meta es que no se pisen ni se corten) y comprueba que no haya errores en la consola.
3. Entrega la misma captura del antes y el después (vista general a 1920×1080, con el paso 5 de 17 en marcha), y otra con un agente seleccionado.
4. Confirma que no quedan referencias a «Centro de Juegos», «Switch 2», «GTA 6» ni al preset `gamecenter`.
~~~~
