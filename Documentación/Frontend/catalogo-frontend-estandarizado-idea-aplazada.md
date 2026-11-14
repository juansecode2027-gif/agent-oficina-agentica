# Catálogo de Frontend estandarizado

**Idea aplazada (P36) · 2026-11-13 · NO está construido.** Esto es una propuesta para construir después. Ningún agente debe tratarlo como algo que ya existe.

## La idea, en simple
Hoy, cada vez que llega un proyecto, los agentes de Frontend preguntan el stack y el branding y construyen desde cero. Juanse quiere que, poco a poco, el departamento tenga **todo un Frontend estandarizado**: que cuando llegue un repositorio que necesite un dashboard, una landing o un widget, el branding y las piezas ya estén decididos y los agentes corran de largo.

## Las tres capas
| Capa | Qué contiene | Ejemplo |
|---|---|---|
| Brandings | Colores, tipografía, espacios y tono, como tokens | Dashboard (el del sistema de color B), landing, otros después |
| Piezas | Componentes reutilizables, ya probados | Tarjeta de indicador, tabla con filtros, widget de decisiones, formulario, barra lateral |
| Plantillas de proyecto | Un proyecto armado con un branding y un conjunto de piezas | Un modelo por cada tipo de dashboard (ver abajo), «Landing por defecto» |

Flujo: llega un repositorio o un artefacto → el Líder detecta qué necesita → el Diseñador elige el branding según el tipo de proyecto → el Ingeniero de componentes toma las piezas del catálogo y solo escribe lo que no existe.

## Varios modelos de dashboard (pedido de Juanse, 2026-11-13)
No hay un solo «dashboard por defecto»: hay **varios tipos de dashboard**, y el catálogo tiene que traer **un modelo por tipo**. Lo que se traiga (un repositorio, un proyecto o un artefacto) se construye a partir del modelo de su tipo.

Tipos propuestos para empezar (**por confirmar con Juanse**):

| Tipo | Para qué sirve | Forma típica |
|---|---|---|
| Ejecutivo o de indicadores | Ver de un vistazo cómo va algo | Tarjetas de KPI con tendencia, una o dos gráficas, una lista de lo reciente (como la página Overview de la plantilla) |
| Operativo o de monitoreo | Vigilar algo que cambia en el momento | Estados en vivo, alertas, actividad, umbrales en ámbar y rojo |
| Administración o tablas | Gestionar registros | Tabla con búsqueda, filtros, columnas visibles, acciones por fila y paginación (como la página Users de la plantilla) |
| Flujo de trabajo | Mover tareas por etapas | Tablero por columnas, tarjetas, responsables (como la página Kanban de la plantilla) |
| Analítico | Explorar datos y comparar | Filtros de periodo, varias series, desgloses y tablas dinámicas |

Reglas de los modelos:
- **El tipo se detecta primero.** El Líder (o el Analista, en el diagnóstico) dice qué tipo de dashboard pide el encargo, y de ahí sale el modelo. Si no está claro, se pregunta.
- **Un dashboard puede mezclar tipos** (por ejemplo, el de la oficina tiene Inicio ejecutivo y Agentes de tablas). Cada sección usa el modelo de su tipo.
- **La regla 5 manda sobre el modelo:** si el repositorio ya tiene su estilo y el trabajo es mejorarlo, se respeta lo suyo; el modelo solo sirve de referencia de buenas prácticas.
- **La semilla:** la plantilla shadcn que ya usa el dashboard de Gemini trae ejemplos de tres tipos (Overview, Users y Kanban). Se parte de ahí.

## Cómo lo encuentran los agentes: un RAG y un agente (pedido de Juanse, 2026-11-13)
La idea de Juanse es **montar un RAG propio del catálogo y un agente que lo atienda**, para que el agente que construye encuentre la pieza o el modelo que necesita **sin leer todos los archivos**.

- **El RAG:** un corpus nuevo, por ejemplo `catalogo-frontend`, con su archivo en `3-claude/rag/corpus/` (el RAG de la oficina ya maneja varios corpus, cada uno con su configuración). Indexaría los brandings, las piezas y los modelos de dashboard con su descripción, su tipo, sus estados y su versión.
- **El agente:** uno que atienda el catálogo. Tareas posibles: encontrar el modelo o las piezas para un encargo, registrar una pieza nueva con su versión, y avisar cuando una pieza se repite lo bastante como para proponerla al catálogo. **Nunca agrega una pieza solo:** entra con la aprobación de Juanse (regla 1).
- **Por decidir:** si es un agente nuevo del departamento Frontend o una capacidad del Ingeniero de memoria y RAG de AI Engineering. Cualquier agente nuevo se decide con Juanse antes de escribirlo.
- **Un punto técnico abierto:** el RAG actual corta el texto en trozos de 900 caracteres, pensado para documentos. El código y las descripciones de piezas pueden necesitar otro troceado. Está anotado como P28 (separar la ingesta y el troceado), que hasta hoy estaba aplazado y este caso lo activaría.
- **Cómo se mediría:** el mismo método del RAG de la oficina: un conjunto de preguntas con su respuesta esperada («necesito una tabla con filtros para un dashboard de administración») y el acierto de la búsqueda.

## Reglas (la 5 ya está confirmada; las demás son propuestas por confirmar con Juanse)
1. **Una pieza entra al catálogo solo si se repitió** y con aprobación de Juanse. Así no se llena de piezas que nadie reutiliza.
2. **Cada pieza se versiona** en el registro de versiones aprobadas (A49), igual que las fichas.
3. **Cada pieza nace con los 7 estados y accesibilidad.** Así esos criterios se cumplen por construcción, sin que un agente tenga que acordarse.
4. **Las piezas son código real con pruebas**, no solo una descripción. Probable lugar: un repositorio propio de piezas.
5. **Repositorios que ya tienen su estilo (regla confirmada por Juanse el 2026-11-13):** cuando un repositorio ya tiene su branding, su forma, su estructura y su stack, y el trabajo es hacerle mejoras, **se respetan su branding y su estructura**. Las mejoras visuales se hacen **a partir de ese branding, esa estructura y ese stack**, para optimizarlo; el catálogo no se le impone. Solo se migra al estándar si Juanse lo pide. Esta regla vale aunque el catálogo todavía no exista: el catálogo es para proyectos nuevos y para los de Juanse.
6. **La aprobación humana no desaparece:** la aprobación final, la de cada paquete nuevo y la de cada pieza que entra al catálogo siguen siendo de Juanse.
7. **La parte visual la hace Gemini**; Claude define el formato (cómo se registra una pieza, cómo se elige y cómo se versiona). El dashboard actual de Gemini, que ya usa la plantilla shadcn y los tokens del sistema de color B, es la primera semilla.
8. **El RAG puede indexar el catálogo** para que el agente encuentre la pieza sin leer todos los archivos.

## Cómo se mediría (objetivo 1)
- **Tasa de reutilización:** de las piezas que usó una corrida, cuántas salieron del catálogo y cuántas se escribieron de cero.
- Tokens por pantalla, con y sin catálogo.
- Preguntas de stack que el Líder tuvo que hacer.
- Devoluciones de los pasos de pruebas y de calidad.

## Cuándo se construye
No antes de la **primera corrida real de Frontend con un artefacto inyectado** y el branding del dashboard. De esa corrida y las siguientes se ve qué piezas se repiten, y el catálogo se arma con eso, no con lo que se imagina.

## Qué implica la regla 5 para el departamento
- El **diagnóstico** del Analista de interfaz (paso 1) tiene que dejar escrito el branding, la estructura y el stack que el repositorio **ya tiene**: ese documento es la referencia de todo el trabajo siguiente.
- Un criterio como «colores solo por tokens» se mide contra **los tokens del propio repositorio**, no contra los del catálogo.
- El Diseñador propone mejoras visuales dentro de ese lenguaje (jerarquía, espacios, estados, accesibilidad), sin cambiar la identidad del proyecto.

## Relacionado
- Kit de medición por departamento: `Documentación/Evals/kit-medicion-departamentos-v1.0-2026-11-13.md` (respuesta 4b).
- Hangar H1, stack por defecto (A35): «lo que no está en el catálogo no se usa y lo por defecto se cambia en un solo lugar».
- Registro de versiones (A49) y entrada de proyectos desde el Centro de operaciones (A33).
