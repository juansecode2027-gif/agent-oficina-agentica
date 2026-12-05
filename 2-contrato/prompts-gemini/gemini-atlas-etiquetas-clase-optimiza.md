# Prompt para Gemini · Etiquetas de clase y de «qué optimiza» en los dashboards

> Redactado por Claude el 2026-11-24 a pedido de Juanse. Va encima de `gemini-atlas-dashboards-por-fase.md` (Gemini lo aplicó en `0d6dfa1`). Los datos salen de la sección 16.5 de `2-contrato/dashboard.md` (decisión A89).

## Prompt

~~~~markdown
CONTEXTO
Trabajas SOLO en 1-gemini/. App 3D: 1-gemini/visual/app. Ya organizaste los dashboards del Atlas por fase (src/concepts/dashboards_fases.js, CampusAtlasLateral.js).

OBJETIVO
Que cada dashboard muestre su CLASE (Informativo, Mixto o Accionable) y QUÉ OPTIMIZA (Agentes, Proceso, Tokens y gasto). Un dashboard accionable es aquel donde cada cifra tiene un límite y una acción.

1 · DATOS (en dashboards_fases.js, un solo lugar)
Exporta CLASIFICACION_DASHBOARDS: por número → { claseHoy, clasePrevista, optimiza: [], previsto: [] } con exactamente esta tabla:
La columna optimiza es lo que optimiza en su clase PREVISTA.
| n | claseHoy | clasePrevista | optimiza | previsto |
|0|mixto|mixto|proceso|—|
|1|informativo|mixto|tokens, agentes|Contexto y prompts; Carga por agente|
|2|informativo|mixto|proceso|Pasos sin revisor; Pasos sobrantes|
|3|informativo|mixto|agentes|Seguridad|
|4|mixto|mixto|tokens|Desperdicio|
|5|accionable|accionable|agentes, proceso, tokens|Cobertura del examen; Fallas por agente; Impacto de costo|
|6|informativo|mixto|tokens|Presupuesto y alertas|
|7|informativo|informativo|—|—|
|8|informativo|informativo|—|—|
|9|informativo|informativo|—|—|
|10|accionable|accionable|proceso|Aprobaciones lentas|
|11|informativo|informativo|—|—|
|12|accionable|accionable|proceso|Tiempo hasta publicar|
|13|informativo|informativo|—|—|
|14|informativo|mixto|agentes|Versiones sin probar|
|15|accionable|accionable|proceso|Cuellos de botella|
|16|accionable|accionable|proceso|—|
|17|accionable|accionable|tokens|—|
|18|accionable|accionable|agentes, tokens|—|
Los dashboards 16, 17 y 18 aún no existen: agrégalos a DASHBOARDS_LISTA con porCrear: true y a DASHBOARDS_POR_FASE: 16 en Build, 17 en Test y 18 en Monitor, tipo 'nuevo'. Textos «qué mirar»:
- 16 Avance de construcción: Los 7 puntos de cada departamento · El siguiente paso y su modelo
- 17 Calidad contra costo: La opción más barata que pasa el umbral · Nota y tokens de cada versión
- 18 Eficiencia de agentes: Tokens por trabajo aprobado · Agentes que más rehacen y más cuestan

2 · TARJETA
Debajo del nombre, dos filas pequeñas en mono:
- Chip de clase: «ACCIONABLE» (verde relleno suave), «MIXTO» (ámbar con borde), «INFORMATIVO» (gris con borde). Siempre texto, nunca solo color.
- Chips «Optimiza»: 👥 Agentes · ⚙️ Proceso · 💰 Tokens. Si la clase mostrada es informativo, en vez de chips va el texto gris «Solo informa».
La clase mostrada es claseHoy; si el dashboard está «por crear», usa clasePrevista. Así, un informativo de hoy no promete optimizar nada en su tarjeta.
Las tarjetas de una misma fila mantienen la misma altura.

3 · VISTA PREVIA
Añade un bloque «CLASE Y OPTIMIZACIÓN»:
- Clase de hoy y qué optimiza hoy.
- Si clasePrevista o previsto difieren: «Cuando se agreguen sus pestañas: <clasePrevista> · optimiza <optimiza>», con la lista de pestañas previstas.
- Una frase fija según la clase: Accionable «Cada cifra tiene un límite y una acción»; Mixto «Una parte propone acciones y otra solo describe»; Informativo «Describe; no propone qué hacer».

4 · FILTRO
Sobre la rejilla, junto al buscador, dos selectores pequeños: Clase (Todas, Accionable, Mixto, Informativo) y Optimiza (Todo, Agentes, Proceso, Tokens). Filtran por lo que muestra la tarjeta (un informativo de hoy no entra en ningún filtro de Optimiza). Se combinan con la fase abierta y con el texto. Si no queda nada: «Ningún dashboard de esta fase cumple el filtro».

NO HAGAS
- No cambies números, rutas, fases, el riel ni las demás secciones.
- No construyas las pestañas ni las páginas nuevas.
- No cambies la clase de hoy a la prevista: se hará cuando cada pestaña exista.

PRUEBAS
Rama propia (gemini/...), commits [gemini], npm run build en las dos apps. Prueba: en Build el 1 muestra INFORMATIVO y «Solo informa», y su vista previa dice que con sus pestañas pasará a Mixto y optimizará Tokens y Agentes; en «Todos por número», filtrar por Tokens muestra exactamente 4, 5, 17 y 18; 16, 17 y 18 dicen «Por crear». Entrega capturas.
~~~~
