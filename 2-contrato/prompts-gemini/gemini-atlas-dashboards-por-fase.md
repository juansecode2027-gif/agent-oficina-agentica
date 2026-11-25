# Prompt para Gemini · Dashboards del Atlas ordenados por fase del ciclo del agente (ADLC)

> Redactado por Claude el 2026-11-24 a pedido de Juanse. Diseño elegido: propuesta A «Atlas por fases» (`https://claude.ai/artifact/P5RwAeh4W2mtNZdFTSpvYd`).
> Base: `Documentación/Ciclo de Vida del Desarrollo del Agente (ADLC)/langchain-oficial_v1.1_2026-11-24.md`, sección 5.
> **Diagnóstico** (leído en el código): el Atlas ya existe (`1-gemini/visual/app/src/concepts/CampusAtlasLateral.js`, commits `f29efcd` y `cccd38e`). La sección Dashboards (`buildDashboardsSectionHTML()`) tiene dos categorías, «Todos (14)» y «Favoritos», y lee `dashboards_lista.js`. No hay ninguna noción de fase.

## Prompt

~~~~markdown
CONTEXTO
Proyecto: Oficina agéntica DevMinus Dubái. Trabajas SOLO en 1-gemini/ (no edites 2-contrato/, 3-claude/, scripts/, reglas/, .github/, .githooks/).
App: 1-gemini/visual/app (escena 3D, concept4). Dashboard web: 1-gemini/visual/dashboard (puerto 5174).
Ya construiste el Atlas lateral (src/concepts/CampusAtlasLateral.js). Su sección «Dashboards» (buildDashboardsSectionHTML) muestra hoy las categorías «Todos (14)» y «Favoritos».
Juanse decidió ordenar los dashboards según las fases del Ciclo de Vida del Desarrollo del Agente (ADLC): Build, Test, Deploy, Monitor y la capa transversal Govern. Te paso aparte la captura del prototipo de referencia.

OBJETIVO
Que la sección Dashboards del Atlas muestre cada dashboard en la fase del ciclo a la que pertenece, con más estructura y orden, conservando el branding actual de DevMinus. Un mismo dashboard puede aparecer en varias fases «con el enfoque de esa fase» (por ejemplo, Evals en Test, Deploy y Monitor): no es un dashboard nuevo, es el mismo abierto en la pestaña de esa fase.

1 · LOS DATOS: UN SOLO MÓDULO NUEVO
Crea src/concepts/dashboards_fases.js. No copies nombres ni rutas a mano: importa DASHBOARDS_LISTA y referencia cada dashboard por su número.
Exporta:

a) FASES_ADLC (en este orden):
| id | nombre | corto | color | estado | pregunta | nota |
|---|---|---|---|---|---|---|
| general | Vista general | General | #94a3b8 | activa | ¿Cómo va todo y qué espera mi decisión? | Fuera del ciclo: resume todas las fases. |
| build | Build · Construir | Build | #60a5fa | activa | ¿Está bien armado el agente? | Fichas, grafos y permisos ya tienen datos en parte. |
| test | Test · Probar | Test | #34d399 | siguiente | ¿Sabemos que funciona antes de usarlo? | Se enciende con la primera corrida y su línea base. |
| deploy | Deploy · Publicar | Deploy | #f5b942 | parcial | ¿Lo que se aprueba y publica es seguro y tiene versión? | Se enciende con el pipeline y la política de versiones. |
| monitor | Monitor · Vigilar | Monitor | #f472b6 | pendiente | ¿Cómo se comporta en el trabajo real? | Se enciende cuando la fábrica trabaje repositorios reales. |
| govern | Govern · Gobernar | Govern | #a78bfa | parcial | ¿Respeta límites, permisos y presupuesto? | Capa transversal: aplica en todas las fases. |
El campo `estado` (activa | siguiente | parcial | pendiente) debe vivir solo aquí: cuando el proyecto avance, se cambia en este módulo y toda la sección se actualiza.

b) DASHBOARDS_POR_FASE: una entrada por tarjeta. Campos: fase, numero, tipo ('casa' | 'enfoque' | 'nuevo'), enfoque (texto o null), queMirar (2 o 3 frases cortas).
| fase | n.º | tipo | enfoque | queMirar |
|---|---|---|---|---|
| general | 0 Inicio | casa | — | Resumen de todas las fases · Qué espera tu decisión · Gasto del día |
| general | 11 Tablero de proyectos | casa | — | Avance del hito actual · Entregables y tareas que faltan |
| general | 9 Archivador general | casa | — | Biblioteca: fichas, planos y contratos · Es para consultar, no mide nada |
| build | 1 Agentes | casa | — | Ficha de cada agente: modelo, rol y versión · Loops declarados · Reparto Opus/Sonnet |
| build | 2 Loops | casa | — | Grafo de cada orquestación · Quién revisa a quién · Vueltas máximas |
| build | 3 Arnés | casa | — | Herramientas y topes por agente · Memoria y RAG · Checklist del arnés |
| build | 15 Trazas y alertas | nuevo | Desarrollo | Trazas encendidas desde la primera corrida · Qué paso falló al construir |
| test | 13 Monitores de Memoria y Evals | casa | — | Pruebas que pasan · Acierto del RAG |
| test | 5 Evals | enfoque | Examen | Casos y golden set · Línea base y resultado de cada versión · Rúbricas calibradas |
| test | 2 Loops | enfoque | Trayectoria | Pasos, orden y vueltas de cada corrida de prueba |
| deploy | 12 Pipeline CI/CD | casa | — | Pruebas, zonas y claves en cada PR y en main · Compilación de las dos apps |
| deploy | 14 Versiones aprobadas | nuevo | — | Versión vigente de fichas, rúbricas, prompts y grafos · Cómo revertir |
| deploy | 5 Evals | enfoque | Puerta | ¿La versión nueva empeora algo? · Si baja la calidad, no se publica |
| deploy | 10 Bandeja de decisiones | enfoque | Publicar | Tu aprobación antes de aplicar un cambio |
| monitor | 4 LLM / LLMOps | casa | — | Tokens y latencia por paso · Router en sombra y ahorro posible |
| monitor | 8 Panel de agentes · AI Engineering | casa | — | Qué agente trabaja ahora y en qué paso |
| monitor | 15 Trazas y alertas | nuevo | Real | Corridas reales, errores y avisos · Pasar una traza mala al examen |
| monitor | 5 Evals | enfoque | En uso real | Calidad en una muestra de corridas reales · ¿Está bajando con el tiempo? |
| govern | 6 Costos | casa | — | Gasto contra presupuesto · Por agente, por loop y por modelo |
| govern | 7 Claude Enterprise | casa | — | Simulación de costo con asientos de Enterprise |
| govern | 10 Bandeja de decisiones | casa | — | Aprobaciones pendientes y su antigüedad |
| govern | 3 Arnés | enfoque | Permisos | Permisos mínimos por herramienta · Acciones negadas por la guardia |

c) Los dashboards 14 «Versiones aprobadas» y 15 «Trazas y alertas» todavía NO existen. Agrégalos a DASHBOARDS_LISTA con `porCrear: true`, sin url ni acción. No construyas sus páginas.

d) Corrige en DASHBOARDS_LISTA dos textos que no coinciden con el contrato del dashboard:
- 4 LLM / LLMOps: la oficina usa solo Claude. Cambia la descripción a «Modelos y router de cada agente, tokens, latencia por paso y trazas» y la pregunta a «¿Qué modelos se usan, cómo se enrutan y cómo se observan?».
- 7 Claude Enterprise: es una simulación de costo, no auditoría. Descripción: «Simulación: cuánto costaría la oficina si cada agente tuviera un asiento de Claude Enterprise». Pregunta: «¿Cuánto costaría la oficina con asientos de Claude Enterprise?».

2 · COLUMNA IZQUIERDA (categorías)
Reemplaza «Todos / Favoritos» por este orden fijo:
  Vista general · Build · Test · Deploy · Monitor
  ── separador ──
  Govern (con la etiqueta «transversal»)
  ── separador ──
  Todos por número · Favoritos
Cada fila: una barra vertical de 4 px con el color de la fase, el nombre, debajo su estado en mono pequeño en mayúsculas («ACTIVA», «SIGUIENTE», «PARCIAL», «AÚN SIN DATOS») y a la derecha cuántas tarjetas tiene.
Las fases con estado `pendiente` se ven atenuadas (texto gris) pero se pueden abrir.
Debajo de la lista, una nota pequeña con borde punteado: «El bucle: lo que falla en Monitor vuelve a Build como corrección y entra a Test como caso nuevo».
Al abrir la sección Dashboards sin categoría elegida, abre la fase cuyo estado sea `siguiente` (hoy Test). Si no hay ninguna, la primera `activa`.

3 · COLUMNA CENTRAL (tarjetas)
- Cabecera de la fase: nombre en font-title con el color de la fase, una píldora con su estado, y en una línea la pregunta y la nota de la fase.
- Filtro por nombre, número o enfoque, solo dentro de la fase abierta.
- Dos grupos con subtítulo en mono pequeño: «VIVEN EN ESTA FASE» (tipo casa) y «CON EL ENFOQUE DE ESTA FASE» (tipo enfoque y nuevo). Dentro de cada grupo, ordenadas por número.
- Tarjeta (misma rejilla y tamaño que hoy): borde superior de 3 px con el color de la fase; número grande en ámbar; si tiene enfoque, el enfoque en mono pequeño con el color de la fase al lado del número; el nombre; abajo «WEB · EJEMPLO» o «ESCENA 3D · EJEMPLO» como hoy.
  - Tipo enfoque: fondo con rayado diagonal muy tenue y una etiqueta «ENFOQUE» arriba a la derecha con borde del color de la fase.
  - Tipo nuevo: borde punteado y etiqueta «NUEVO» en ámbar relleno; el pie dice «POR CREAR».
  - Si la fase está `pendiente`, las tarjetas se ven al 55 % de opacidad.
- «Todos por número»: cada dashboard una sola vez, en su casa principal, ordenado de 0 a 15, sin agrupar.
- «Favoritos»: igual que hoy.

4 · COLUMNA DERECHA (vista previa)
Muestra, en este orden:
- «DASHBOARD n · ENFOQUE» en mono ámbar, el nombre en font-title y la pregunta del dashboard (whatItAnswers) en ámbar.
- Una tabla corta: Fase (con su color) · Tipo («Casa principal», «Enfoque de esta fase» o «Nuevo, por crear») · Se abre en («Pestaña nueva (web)» o «Escena 3D», y «pestaña Examen» si tiene enfoque) · Datos («De ejemplo», o «Aún sin datos» si la fase está pendiente).
- «QUÉ MIRAR EN ESTA FASE»: la lista queMirar.
- «TAMBIÉN APARECE EN»: chips con el color de cada fase donde aparece el mismo número (por ejemplo «Deploy · Puerta», «Monitor · En uso real»). Un clic en un chip abre esa fase con esa tarjeta seleccionada.
- Botones: «Abrir ↗» (principal, ámbar), «☆» favorito y «Ver en la escena 3D», como hoy. En los nuevos, «Abrir» queda desactivado con el texto «Por crear».

5 · ABRIR CON ENFOQUE
- Dashboards web (0–7 y 12): si la tarjeta tiene enfoque, añade `&enfoque=<id>` a la url (ids: examen, puerta, en-uso-real, trayectoria, permisos). Sin enfoque, la url de hoy.
- En el dashboard web (1-gemini/visual/dashboard):
  - Evals (route=evals) muestra tres pestañas arriba: «Examen», «Puerta» y «En uso real». Abre la que diga `enfoque` (por defecto Examen). Examen muestra lo que la página tiene hoy. Puerta y En uso real muestran un estado vacío bien diseñado: «Aún sin datos: se enciende con la puerta de calidad» y «Aún sin datos: se enciende con la primera corrida real». No inventes cifras.
  - Loops con enfoque=trayectoria y Arnés con enfoque=permisos: abren su página de siempre y llevan la vista (scroll suave) al bloque de corridas o al de permisos, con un realce breve.
- Escena 3D (8–11 y 13): la misma acción de hoy. La réplica de 10 «Publicar» abre la misma bandeja.

6 · FAVORITOS
Guarda en el almacenamiento actual (devminus_favorites_v1) el número y el enfoque, para que «5 · Examen» y «5 · Puerta» sean favoritos distintos. Los favoritos que ya existen deben seguir funcionando.

7 · BRANDING Y ORDEN VISUAL (conservar el de DevMinus)
- Mismo vidrio (hud-glass, hud-glass-strong), mismas fuentes (font-title para títulos, mono para números, estados y etiquetas), mismos radios y el ámbar de la app como acento principal (selección, número de tarjeta, botón Abrir). #F26B21 solo en «MINUS».
- Los colores de fase se usan SOLO como acento fino: barra de 4 px, borde superior de 3 px, chips y el título de la fase. Nunca como fondo de un bloque grande.
- Misma separación y alineación en todas las tarjetas; nada de tarjetas de distinto alto en la misma fila.
- Migas de la barra superior: «Dashboards › Build · Construir» (cambian con la fase).

8 · TECLADO Y ACCESIBILIDAD
- Flechas arriba/abajo en la columna izquierda cambian de fase; Tab entra a las tarjetas; flechas recorren la rejilla; Enter abre; Esc cierra.
- aria-current en la fase y la tarjeta elegidas; aria-label en los botones de solo icono; foco visible en todos.

NO HAGAS
- No cambies las secciones Campus, Torre y Escena del Atlas, el riel, el minimapa, el selector de pisos ni el botón del helicóptero.
- No cambies los números de los dashboards ni sus rutas, salvo añadir `&enfoque=`.
- No construyas las páginas de los dashboards 14 y 15.
- No inventes indicadores ni cifras en las pestañas nuevas de Evals.
- No pongas claves ni credenciales en ningún archivo.

ENTREGA Y PRUEBAS
- Trabaja en una rama tuya (gemini/atlas-dashboards-por-fase) y no hagas commit directo en main. Commits con el prefijo [gemini]. `npm run build` en las dos apps.
- Prueba y cuéntame:
  1. Al abrir Dashboards se abre Test (la fase «siguiente»), con 13, 5·Examen y 2·Trayectoria.
  2. Cada fase muestra exactamente las tarjetas de la tabla del punto 1.b.
  3. 5·Puerta → «Abrir» lleva a ?route=evals&enfoque=puerta con la pestaña Puerta y su estado vacío.
  4. En la vista previa de 5·Examen, el chip «Monitor · En uso real» salta a Monitor con esa tarjeta elegida.
  5. Monitor se ve atenuado; las tarjetas 14 y 15 dicen «Por crear» y su botón está desactivado.
  6. «Todos por número» lista 0 a 15 sin repetir.
  7. Favorito en 5·Examen y en 5·Puerta: aparecen las dos en Favoritos; los favoritos viejos siguen.
  8. Teclado completo y móvil (390 px) con la hoja inferior.
- Entrega capturas de: Test, Deploy, Monitor (atenuado), «Todos por número» y la pestaña Puerta de Evals.
~~~~
