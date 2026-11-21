# Prompt para Gemini · Campus reordenado (laboratorios al oeste, Frameworks al este) y navegación rápida

> Redactado por Claude el 2026-11-20 a pedido de Juanse, que aprobó el plano en el chat. Se aplica **sobre** la integración de la línea CI/CD que Gemini ya hizo en el concepto 4 (commit `ce96b4b`). Solo visual y navegación: no cambia el contrato.
> Ids leídos en `concept4_data.js`: `edificio-spacex`, `edificio-binance`, `edificio-google`, `edificio-openai`, `edificio-anthropic`, `campus-frameworks-main`, `campus-langchain`, `campus-langgraph`, `campus-langsmith`, `campus-langfuse`, `linea-cicd-campus`.

## Antes de pegarlo (para ti, no para Gemini)
1. Adjunta la captura del distrito de Frameworks visto desde arriba: el hangar principal arriba, la calle al centro y los cuatro edificios debajo. Esa es la orientación que se pide.
2. Pega todo lo que está dentro del bloque.

## Prompt

~~~~markdown
# Campus del concepto 4: laboratorios al oeste, Frameworks al este de la línea y navegación rápida

Son dos partes. La **parte 1** reordena el campus y la **parte 2** hace que moverse por el mapa sea rápido. Trabaja solo en `1-gemini/`. No toques `2-contrato/` ni `3-claude/`. Commits con `[gemini]`. Haz un commit del estado actual antes de empezar. No esperes mi confirmación: construye y entrega.

## Parte 1 · El campus reordenado

Así queda el plano (el norte arriba, el mar al oeste):

```
 MAR   LABS        HANG.   CENTRO          LÍNEA   ÁRB.    FRAMEWORKS IA
 ≈≈≈   SpaceX                              ║ A ║
 ≈≈≈                                       ║ A ║
 ≈≈≈   Google      [04]    ╔═══════╗       ║ B ║   ♣    ┌─────────────┐
 ≈≈≈                       ║ TORRE ║       ║ B ║   ♣    │  PRINCIPAL  │
 ≈≈≈   OpenAI      [03]    ╚═══════╝       ║ B ║   ♣    └──────┬──────┘
 ≈≈≈                       Memoria         ║ B ║   ♣    ┌────┐ ┆ ┌────┐
 ≈≈≈   Anthropic   [02]    Evals           ║ B ║   ♣    │Chain│┆│Graph│
 ≈≈≈                       RAG             ║ C ║   ♣    ├────┤ ┆ ├────┤
 ≈≈≈   Binance     [01]    Operaciones     ║ D ║   ♣    │Fuse │┆│Smith│
 ≈≈≈                                       ║ D ║   ♣    └────┘ ┆ └────┘
                      ▒▒ ENTRADA ▒▒        ║ E ║
                                           ║ T ║ ▐██▌
```

### 1.1 SpaceX y Binance pasan al oeste
Los cinco laboratorios quedan en **una sola columna** en x = −LAB_X (−839,2), con el mismo paso de 275 m entre filas:

| Laboratorio | z | Cambio |
|---|---|---|
| SpaceX (`edificio-spacex`) | **−335** | se mueve desde el este |
| Google | −60 | igual |
| OpenAI | 215 | igual |
| Anthropic | 490 | igual |
| Binance (`edificio-binance`) | **765** | se mueve desde el este |

- Todo lo que acompaña a cada laboratorio se mueve con él, sin cambiar su diseño: robots, letreros, naves y cámaras.
- Ajusta la región `labs-izquierda` para que encierre la columna nueva.
- Comprueba que Binance no choque con la entrada ni con los parqueaderos, y que SpaceX no choque con el hangar 04 ni con la playa.

### 1.2 La línea CI/CD se queda donde está
`linea-cicd-campus` sigue en el eje x = +540, de z −220 a +620. No la muevas ni la cambies de tamaño.

### 1.3 El distrito de Frameworks pasa al este de la línea, con la orientación de la captura
La orientación es la de la captura adjunta: el **hangar principal al norte**, una **calle al centro de norte a sur** y debajo los cuatro edificios en 2 × 2.

| Edificio | Posición objetivo (x, z) |
|---|---|
| Hangar principal (`campus-frameworks-main`) | (1000, 40), con el letrero mirando al sur, hacia la calle |
| LangChain | (914, 180), fila de arriba, lado oeste |
| LangGraph | (1086, 180), fila de arriba, lado este |
| Langfuse | (914, 320), fila de abajo, lado oeste |
| LangSmith | (1086, 320), fila de abajo, lado este |

- Los tamaños no cambian. Entre las dos columnas queda una calle de unos 40 m, por donde se camina hacia el hangar principal.
- Actualiza `FRAMEWORKS_CAMPUS_BOUNDS`, de forma aproximada x 820–1180 y z −40 a 400, y su plataforma o piso.
- La región `labs-derecha` pasa a llamarse **«CAMPUS FRAMEWORKS DE IA · ESTE»**, porque ya no tiene laboratorios.
- Deja al menos **150 m libres** entre la nave más al este de la línea y los Frameworks. Mide esa distancia y repórtala.

### 1.4 Árboles y espacio libre
- La franja de árboles del este va en x ≈ 740, entre la línea y los Frameworks.
- El hueco entre el centro y la línea (x ≈ 210 a 410), donde estaban los hangares 05 a 08, queda como **explanada o parque**, sin edificios.
- Actualiza el minimapa y las cámaras de todo lo que se movió.

## Parte 2 · Navegación rápida por todo el mapa

**Objetivo:** ir de cualquier lugar a cualquier otro **en tres acciones o menos**, y volver al lugar anterior **en una sola**. Ejemplos que deben funcionar:
- estoy en Binance y quiero ir a la estación 6 de la línea;
- estoy en la línea y quiero volver a donde estaba;
- quiero ir a un edificio lejano, como LangSmith, desde el otro lado del campus;
- quiero ir a un piso de la torre.

### 2.1 Buscador rápido («Ir a…»)
- Se abre con **Ctrl+K** o con **/**, y también con un botón con lupa siempre visible arriba.
- Se escribe y salen resultados al instante, agrupados:
  - Edificios;
  - Línea CI/CD (fases y las 18 estaciones);
  - Pisos de la torre (por número o por departamento);
  - Oficinas.
- No distingue mayúsculas ni tildes y tolera errores pequeños: «lagsmith» encuentra LangSmith, «estacion 6» o «e6» la estación 6, «piso 51» el piso 51.
- Acepta **alias** desde un archivo local editable (por ejemplo `concepts/navegacion_alias.js`):
  - «pipeline», «cicd» y «github actions» → la línea;
  - «evals» → el hangar Evals y la estación 9;
  - «finanzas» y «cripto» → Binance;
  - «xai» → SpaceX.
- Con las flechas se elige un resultado y con **Enter** se vuela allí. **Esc** cierra el buscador.
- No uses librerías nuevas: la búsqueda se escribe a mano y el índice se arma una sola vez al cargar.

### 2.2 La línea navegable por estaciones
- En el campus, la línea deja de ser un solo destino: **cada fase (A a T) y cada estación (1 a 18) es un destino**, con su propia cámara.
- Dentro de la línea, **← y →** (o **[** y **]**) llevan a la estación anterior o a la siguiente. Una barra pequeña muestra «Estación 6 de 18 · Seguridad de librerías».

### 2.3 Volver, Inicio y Favoritos
- **Volver:** guarda un historial de los últimos 20 lugares. **Alt+←**, **Retroceso** o un botón «← Volver» llevan al anterior; **Alt+→** avanza. Volver desde una oficina regresa al punto del campus desde donde se entró.
- **Inicio:** la tecla **H** o un botón con una casa vuelven a la vista general del campus.
- **Favoritos:**
  - con una estrella se fija cualquier lugar, hasta 9;
  - las teclas **1 a 9** llevan a cada favorito y la **0** a la vista general;
  - se guardan en el navegador (`localStorage`), dentro de un `try/catch`, para que todo funcione aunque falle el guardado.

### 2.4 Vuelo inteligente
Hoy el vuelo dura siempre 1,6 s y va en línea recta: un salto largo puede atravesar la torre (770 m).
- **La duración depende de la distancia:** unos 0,8 s para lugares cercanos y como máximo 2,2 s de punta a punta del campus.
- **Trayectoria en arco:** la cámara sube a mitad del vuelo cuando el salto es largo o hay un edificio alto en medio, y baja suave al llegar, sin cruzar la torre ni ningún edificio.
- **Se interrumpe** en cuanto el usuario mueve el ratón, la rueda o una tecla.
- Con **movimiento reducido** activado en el sistema, salta directo, como ya hace la app.

### 2.5 Minimapa más útil
- Se ve en todo el campus. La tecla **M** o un botón lo agrandan a unos 480 px y lo vuelven a achicar.
- **Todo lo que aparece en él se puede tocar:** edificios, laboratorios, Frameworks y las estaciones de la línea. Al pasar el ratón se ve su nombre.
- Clic en un terreno vacío: vuela a ver ese punto desde arriba.
- Sigue mostrando el cono de la cámara.

### 2.6 «Estás en» y enlaces directos
- **Migas de pan** arriba, que se pueden tocar: «Campus › 05 · CI/CD › Fase B › Estación 6».
- **Enlaces directos:** la dirección se actualiza al llegar, por ejemplo `?concept=concept4&ir=linea-cicd-campus&estacion=6` o `?concept=concept4&ir=edificio-binance`. Abrir ese enlace lleva directo a ese lugar. Usa `history.replaceState`, como ya hace la app.

### 2.7 Menú lateral ordenado por zonas
- Agrupa la lista del menú lateral por zonas:
  - Oeste · Laboratorios;
  - Construcción (01 a 04);
  - Centro;
  - 05 · CI/CD, desplegable con sus fases y estaciones;
  - Frameworks;
  - Torre, con sus pisos por departamento.
- Pon un campo de filtro arriba, que use la misma búsqueda del buscador rápido.

### 2.8 Ayuda de atajos
- La tecla **?** muestra una tarjeta con todos los atajos.
- **Ningún atajo se activa mientras se escribe en un campo de texto.**

## Lo que no se toca
- El diseño de los edificios, la torre, las oficinas y la línea: en la parte 1 solo cambian de lugar.
- Las otras escenas: el concepto 3, las oficinas y `?concept=linea-cicd`.
- Las carpetas `2-contrato/` y `3-claude/`.

## Rendimiento
Los **60 fps** de la vista general se mantienen. El buscador y el historial no deben notarse en el rendimiento.

## Qué me entregas
1. Capturas:
   - vista general de día y de noche;
   - vista desde arriba comparada con el plano de este prompt;
   - el distrito de Frameworks visto desde arriba, comparado con la captura adjunta;
   - el buscador abierto con resultados;
   - el minimapa agrandado.
2. Las distancias medidas:
   - de la línea a los Frameworks;
   - de Binance a la entrada y a los parqueaderos;
   - de SpaceX al hangar 04.
3. Esta prueba, contando cuántas acciones lleva cada paso:
   - de la vista general a Binance;
   - de Binance a la estación 6;
   - volver;
   - ir a LangSmith;
   - ir al piso 51;
   - Inicio.
4. El tiempo del vuelo más largo y la confirmación de que no atraviesa la torre.
5. La lista de atajos y de archivos tocados.
~~~~
