# Prompt para Gemini: Panel de agentes del proyecto (oficina AI Engineering)

> Redactado por Claude el 2026-11-11 y aprobado por Juanse. Los datos de ejemplo con los que se construye son `2-contrato/datos-ejemplo/panel-agentes.ejemplo.json`; los reales los publica Claude en `3-claude/memoria/feed/panel-agentes.json` (monitor `panel-agentes` de `publicar.py`).

## Antes de pegarlo (para ti, no para Gemini)
1. Confirma que esta rama (`humano/panel-agentes-ejemplo`) ya está en `main`; sin el JSON de ejemplo, Gemini inventa los datos.
2. Pega solo lo que está dentro del bloque de abajo.

## Prompt

```markdown
# Panel de agentes del proyecto · Oficina AI Engineering

## Contexto
Dentro de la oficina 3D de AI Engineering (1-gemini/visual/app/src/offices/) vas a construir el «PANEL PARA AGENTES DEL PROYECTO»: una pantalla para ver cómo está construido cada agente de la oficina por dentro. La lógica la construye Claude y la publica en un JSON. Tú dibujas lo que venga en ese JSON. No escribas en tu código nombres de agentes, departamentos, pasos ni textos de explicación: todo sale de los datos.

No cambies lo que ya existe en la oficina (distribución, agentes, pantalla gigante y sus modos, centro de juegos). Esto se suma.

## Dónde va
1. En la oficina de AI Engineering, una pantalla en la pared con el letrero «PANEL PARA AGENTES DEL PROYECTO» (propón la ubicación, sin tapar la pantalla gigante).
2. Al hacer clic se abre a pantalla completa como una capa HTML/CSS sobre el canvas, con botón para cerrar y tecla Esc. Mientras está abierta, la escena de la oficina deja de dibujarse; al cerrarla, vuelve.
3. Dos pestañas arriba: «1 · Agentes de este proyecto» y «2 · Repositorios».

## Pestaña 1 · Agentes de este proyecto
- Una fila de botones, uno por departamento de `departamentos[]`, con el texto de `boton` (por ejemplo «AI ENGINEER», «AGENTES FRONTEND»). Un departamento con `agentes: []` aparece apagado con el texto «sin agentes todavía».
- Al elegir un departamento: los agentes ya vienen ordenados por su paso en el proceso. Dibújalos en columnas que sigan el orden de `orquestaciones[0].pasos`, con una flecha de luz que recorra las columnas. Cada tarjeta muestra el nombre, la función en una línea, una insignia del modelo (opus / sonnet) y cuatro puntos para los loops 1–4 según `estado`: `construido` encendido, `diseñado` con contorno, `pendiente` gris, `no-aplica` tachado.
- Al hacer clic en un agente se abre su ficha con estas vistas (botones laterales):
  1. **Loops**: la escena 3D descrita abajo, con los pasos de los loops de ESE agente.
  2. **Arnés**: el agente en el centro y a su alrededor, en anillos, las piezas de su arnés: herramientas (agrupadas por `tipo`), rutas que puede editar y las que tiene prohibidas, topes de tokens, vueltas máximas, trazas, memoria y RAG, y quién lo revisa (`revisado_por`). Al tocar una pieza se ve qué es, en palabras simples.
  3. **LLM**: el modelo, su tope por llamada y `por_que`.
  4. **Prompt**: las secciones de `prompt[]` en tarjetas plegables.
  5. **Proceso**: el grafo de la orquestación en 2D, con los pasos del agente (`pasos`) resaltados, quién le entrega trabajo y a quién se lo pasa. Los `vuelve_a` van con línea punteada.
  6. **Evals y trazas**: `evals.indicadores` y `metricas`. Si vienen vacíos: «Todavía no hay corridas reales de este agente».
  Cada vista que llegue vacía muestra un estado vacío claro, nunca datos inventados.

## La escena 3D de los loops
Es la misma idea de la guía «El loop del agente en 3D» (https://claude.ai/artifact/XfBKpxE5HpEhqTUAxTN6FT), pero alimentada por el agente elegido:
- Cuatro plataformas, una por loop, con el color que trae `loops[].color`: Loop 1 agente (#7F77DD), Loop 2 verificación (#1D9E75), Loop 3 eventos (#D4537E, un óvalo que envuelve a 1 y 2), Loop 4 mejora (#7A8B00, un nivel debajo). Los demás colores vienen en `colores`.
- Las piezas (`loops[].piezas[]`) son figuras 3D con su etiqueta según `forma`: esfera, caja, octaedro, rombo o cilindro. Las une un tubo con flecha según `aristas` (`punteada: true` = línea punteada).
- Botones de capas: «Loop 1», «Loops 1+2», «Loops 1 a 3», «Loops 1 a 4». Un loop `pendiente` se dibuja translúcido con el letrero «pendiente» y su `por_que_estado`; uno `no-aplica` no se dibuja.
- Recorrido paso a paso con «← Anterior», «Siguiente →», «▶ Auto» (6,5 s por paso) y «Vista general», más puntos numerados para saltar a un paso. En cada paso la cámara se acerca a `pasos[i].piezas`, el resto se atenúa, y una esfera de luz amarilla (#ffc94d, con brillo) recorre las aristas de `pasos[i].aristas` (formato «de>a»).
- Debajo de la escena, una tarjeta de texto con cinco filas, cada una con su color de borde: **En palabras simples** (`simple`) · **En términos técnicos** (`tecnico`) · **Qué se hizo en este agente** (`que_se_hizo`) · **Por qué** (`por_que`) · **Cómo se podría mejorar** (`como_mejorar`).
- Rotar con el mouse y acercar con la rueda; tocar una pieza muestra su `simple` y `tecnico` en la misma tarjeta.
- Usa three.js de la app (0.170), no un CDN. Un solo renderer para el panel, creado al abrirlo y liberado al cerrarlo (geometrías, materiales y texturas incluidos).

## Pestaña 2 · Repositorios
- Lista numerada de `repositorios[]`: número `n`, `nombre`, `url` (se abre en una pestaña nueva), `tipo` (crear / mejorar), `entrada`, `estado` y `piso`.
- Al hacer clic en uno se abre la misma dinámica de la pestaña 1 (departamentos → agentes → ficha → loops, arnés, LLM, prompt, proceso, evals), con los datos de `repositorios[i].departamentos`. Un repositorio con `departamentos: []` muestra «Sin agentes todavía».
- Si la lista llega vacía: «Ningún repositorio ha pasado por la oficina todavía».
- Todo lo que traiga `"ejemplo": true` lleva un letrero visible «EJEMPLO».

## Los datos (contrato)
Crea `src/offices/datasource/PanelAgentesDataSource.js` con dos implementaciones, igual que `OfficeDataSource`: una que lee el archivo real publicado por Claude, `3-claude/memoria/feed/panel-agentes.json`, y otra que lee `2-contrato/datos-ejemplo/panel-agentes.ejemplo.json`. Si el real no existe, usa el de ejemplo y muestra «datos de ejemplo» en una esquina. Si `version` no es 1, muestra un aviso y no dibujes.

Lee el JSON de ejemplo para ver la forma exacta; es lo que manda. Resumen:
- `departamentos[]`: `id`, `nombre`, `boton`, `orquestaciones[]` (`pasos[]` con `id`, `nombre`, `tipo` paso/revision/aprobacion, `agentes`, `opcional`, `grupo_paralelo`, `vuelve_a[]`) y `agentes[]`.
- `agentes[]`: `id`, `nombre`, `funcion`, `rol`, `pasos`, `modelo`, `recibe`, `entrega`, `puede`, `no_puede`, `revisado_por`, `escala_cuando`, `arnes`, `prompt[]`, `evals`, `metricas`, `loops[]`.
- `loops[]`: `n`, `nombre`, `color`, `estado`, `por_que_estado`, `piezas[]`, `aristas[]`, `pasos[]`.
- `repositorios[]`: `n`, `id`, `nombre`, `url`, `tipo`, `entrada`, `estado`, `piso`, `ejemplo`, `departamentos[]`.
Si un campo no viene o viene vacío, la vista correspondiente muestra su estado vacío; no rellenes nada por tu cuenta.

## Estilo
- Mismo lenguaje visual de la oficina (tema de ai_engineering_theme.js) para el marco. Dentro del panel, fondo claro y legible como la guía de loops, con modo oscuro si la oficina lo tiene.
- 3D donde aporta: loops y arnés. 2D donde se lee mejor: proceso, prompt, evals y la lista de repositorios.
- Textos en español, tamaño mínimo 14 px en el panel, contraste AA. Todo se maneja también con teclado (Tab, Enter, flechas para los pasos).

## Rendimiento (ASUS TUF A15, RTX 3050 4 GB, 1920×1080)
- Con el panel abierto, la oficina no se dibuja. El panel apunta a 60 fps en Alto y no baja de 30 en Bajo.
- Las etiquetas de las piezas se dibujan en canvas una vez por agente, no por cuadro.
- Respeta los niveles de calidad de la oficina (Alto, Medio, Bajo): el brillo de la esfera de luz solo en Alto.

## Cómo trabajar
1. Antes de construir, léete OfficeDataSource.js, DepartmentOfficeBuilder.js y OfficeScreenRenderers.js. Proponme la ubicación de la pantalla, la estructura de archivos nuevos y cómo vas a cargar el JSON. Espera mi confirmación.
2. Construye primero con el JSON de ejemplo. Después prueba que, si cambio el nombre de un agente en el JSON, cambia en la pantalla sin tocar tu código.
3. Verifica y repórtame: los fps con el panel abierto y cerrado; que al cerrar se libera la memoria de la GPU (renderer.info antes y después); los estados vacíos (sin repositorios, un departamento sin agentes, un loop pendiente o no aplica); y la navegación con teclado.
4. Commits con el prefijo [gemini], en tu rama gemini/.
```
