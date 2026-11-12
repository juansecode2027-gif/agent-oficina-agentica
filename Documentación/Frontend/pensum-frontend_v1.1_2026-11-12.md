> Versión en Markdown de `Documentación/Frontend/pensum-frontend_v1.1_2026-11-12.html`, para que los agentes la lean con menos tokens. Si el HTML cambia, hay que regenerar este archivo.

# Pensum de Frontend: de cero a experto

Ruta completa con frameworks, calidad visual, branding, paneles, widgets, el aporte de UI y UX en cada tema y un proyecto final con una oficina 3D de agentes de IA

**Versión 1.0 · 2026-11-12**

## Índice

- 1. Cómo usar este pensum
   - 1.1 Mapa de las fases
   - 1.2 Cómo leer cada tema
   - 1.3 Reglas para aprender de verdad
- 2. Fase 0 — La web y tu entorno de trabajo
   - 2.1 Cómo funciona la web
   - 2.2 Editor, terminal y Git
   - 2.3 DevTools: el laboratorio del navegador
- 3. Fase 1 — HTML, CSS y JavaScript
   - 3.1 HTML semántico
   - 3.2 CSS: fundamentos
   - 3.3 Layout: Flexbox y Grid
   - 3.4 Diseño responsive
   - 3.5 JavaScript: el lenguaje
   - 3.6 DOM y eventos
   - 3.7 Asincronía y consumo de APIs
   - 3.8 TypeScript
- 4. Fase 2 — UX, UI y branding
   - 4.1 Fundamentos de UX
   - 4.2 UI visual: jerarquía, tipografía, color y espacio
   - 4.3 Branding e identidad de marca
   - 4.4 Design tokens y sistemas de diseño
   - 4.5 Figma y el paso de diseño a código
   - 4.6 Accesibilidad
- 5. Fase 3 — Frameworks y componentes
   - 5.1 React
   - 5.2 Next.js
   - 5.3 Otros frameworks y cuándo convienen
   - 5.4 Tailwind CSS
   - 5.5 Librerías de componentes
   - 5.6 Manejo de estado
   - 5.7 Datos del servidor
   - 5.8 Formularios y validación
- 6. Fase 4 — Paneles, widgets y dashboards
   - 6.1 Construir un panel administrativo
   - 6.2 Widgets: construirlos, publicarlos e incrustarlos
   - 6.3 Tablas y listados de datos
   - 6.4 Gráficos y visualización de datos
   - 6.5 Autenticación, roles y permisos
   - 6.6 Tiempo real
   - 6.7 Estados de interfaz, microtextos e idiomas
- 7. Fase 5 — Movimiento y 3D
   - 7.1 Animación y microinteracciones
   - 7.2 Fundamentos de 3D en la web
   - 7.3 React Three Fiber y su ecosistema
   - 7.4 Modelos y recursos 3D
   - 7.5 Rendimiento e integración de 3D con interfaz
- 8. Fase 6 — Calidad profesional
   - 8.1 Rendimiento web
   - 8.2 Pruebas
   - 8.3 Seguridad en el front
   - 8.4 SEO y presencia
- 9. Fase 7 — Nivel experto
   - 9.1 Arquitectura de frontend
   - 9.2 Herramientas de construcción
   - 9.3 Despliegue, integración continua y observabilidad
   - 9.4 Frontend para IA y agentes
   - 9.5 Más allá del navegador: PWA y móvil
- 10. Checklist de la más alta calidad visual
   - 10.1 Las 12 reglas del acabado profesional
   - 10.2 Proceso de pulido en cinco pasadas
   - 10.3 Señales de un front poco cuidado y su corrección
- 11. Proyecto final — Front que interactúa con una oficina 3D de agentes de IA
   - 11.1 La idea: dos mundos con un puente
   - 11.2 Demostración interactiva: de la oficina a la pantalla y de vuelta
   - 11.3 Arquitectura del front
   - 11.4 Proceso de construcción paso a paso
   - 11.5 Cómo organizar mucha información sin que se vea regada
   - 11.6 Anatomía de una pantalla de detalle
   - 11.7 Teoría del pensum aplicada en el proyecto
   - 11.8 Guion para exponerlo a un empresario
   - 11.9 Qué hacen UI y UX en este proyecto
   - 11.10 Stack recomendado para construirlo

## 1. Cómo usar este pensum

Este pensum te lleva de cero a experto en **Frontend** (todo lo que la persona ve y toca en una aplicación). Está organizado en 8 fases que van en orden, más un checklist de calidad visual y un proyecto final donde todo se aplica: un front que conversa con una oficina 3D de agentes de inteligencia artificial.

### 1.1 Mapa de las fases

| Fase | Nivel | Qué logras | Tiempo orientativo |
|---|---|---|---|
| 0. La web y tu entorno | Inicial | Entender qué pasa cuando abres una página y tener tus herramientas listas | 1–2 semanas |
| 1. HTML, CSS y JavaScript | Inicial | Construir páginas completas y adaptables sin frameworks | 8–10 semanas |
| 2. UX, UI y branding | Inicial → Intermedio | Que lo que construyes se vea profesional y se entienda solo | 4–6 semanas (en paralelo) |
| 3. Frameworks y componentes | Intermedio | Construir aplicaciones reales rápido y con orden | 8–10 semanas |
| 4. Paneles, widgets y dashboards | Intermedio → Avanzado | Armar producto: panel administrativo, widgets embebibles, tablas, gráficos | 6–8 semanas |
| 5. Movimiento y 3D | Avanzado | Animación con intención y escenas tridimensionales interactivas | 6–8 semanas |
| 6. Calidad profesional | Avanzado | Velocidad, pruebas, seguridad y posicionamiento | 4–6 semanas |
| 7. Nivel experto | Experto | Arquitectura, despliegue, front para IA y decisiones de equipo | Continuo |

Los tiempos son una estimación con dedicación de 10 a 12 horas semanales; ajústalos a tu ritmo. La fase 2 (diseño) se estudia *mientras* avanzas en la 1 y la 3, no después.

### 1.2 Cómo leer cada tema

Todos los temas tienen la misma estructura para que siempre sepas dónde buscar:

- **En simple / En técnico:** la misma idea dicha en palabras del día a día y luego con el término que usa la industria.
- **Qué debes dominar:** la lista concreta de habilidades del tema.
- **Frameworks y herramientas:** cada uno con para qué sirve y en qué parte del proceso te ahorra trabajo.
- **Tips de calidad visual:** cómo llevar ese tema al nivel más alto de acabado.
- **Qué hace UI / Qué hace UX:** el aporte de cada rol. UI (*User Interface*) decide cómo se ve; UX (*User Experience*) decide cómo funciona y se siente para la persona.
- **Ejemplo real:** en algunos temas, un caso general que ayuda a entender el concepto.

### 1.3 Reglas para aprender de verdad

- **Construye en cada fase.** Cada fase trae un proyecto de práctica; sin él, la teoría no se queda.
- **Primero la base, después el framework.** React se entiende en días si JavaScript está firme, y en meses si no.
- **Copia para aprender.** Reconstruir pantallas de productos bien hechos (Linear, Stripe, Notion) entrena el ojo más rápido que cualquier curso.
- **Un stack principal.** Este pensum recomienda React + Next.js + TypeScript + Tailwind porque es la combinación con más demanda y más ecosistema; las alternativas se explican para que sepas cuándo convienen.
- **Verifica versiones.** Las herramientas cambian rápido. A noviembre de 2026 las referencias habituales son React 19, Next.js 16 y Tailwind CSS v4; confirma en la documentación oficial antes de instalar.

## 2. Fase 0 — La web y tu entorno de trabajo

**Inicial · 1–2 semanas**

**Objetivo:** entender el recorrido completo desde que alguien escribe una dirección hasta que ve la página, y dejar instaladas las herramientas que usarás todos los días.

**Proyecto de práctica:** publicar en internet una página con tu nombre y una foto, con el código guardado en GitHub.

### 2.1 Cómo funciona la web

**En simple:** Tu navegador le pide una página a otro computador, ese computador responde con archivos, y el navegador los convierte en lo que ves.

**En técnico:** El cliente (navegador) hace una petición HTTP a un servidor localizado mediante DNS; recibe HTML, CSS y JavaScript, construye el DOM y pinta la página (*rendering*).

#### Qué debes dominar

- Cliente, servidor, dominio, DNS y hosting
- HTTP: métodos (GET, POST), códigos de estado (200, 404, 500) y cabeceras
- Diferencia entre frontend, backend y API
- Qué es JSON y por qué es el idioma entre front y back
- El camino de renderizado: HTML → DOM → estilos → layout → pintura

#### Frameworks y herramientas

- **MDN Web Docs** — La documentación de referencia de la web. *Te ayuda en: resolver cualquier duda de HTML, CSS o JS con una fuente confiable*
- **Postman / Bruno** — Probar APIs sin escribir código. *Te ayuda en: entender qué datos entrega el backend antes de diseñar la pantalla*
- **Pestaña Network del navegador** — Ver cada petición que hace una página. *Te ayuda en: diagnosticar por qué algo carga lento o no llega*

#### Tips de calidad visual

- La calidad visual empieza por la velocidad: una página que tarda se percibe como mal hecha aunque sea bonita.
- Aprende a ver la cascada de carga (*waterfall*): ahí descubres qué imagen o script frena la primera impresión.

- **Qué hace UI con este tema:** Entiende qué se puede y qué no se puede pintar en un navegador, para diseñar cosas realizables.
- **Qué hace UX con este tema:** Mapea qué información necesita la persona y de qué sistema viene, y cuánto tarda en llegar, para diseñar las esperas.

### 2.2 Editor, terminal y Git

**En simple:** Necesitas un lugar donde escribir código, una forma de darle órdenes al computador y un historial que guarde cada cambio para poder devolverte.

**En técnico:** Un editor (IDE), la línea de comandos (CLI), un gestor de paquetes y un sistema de control de versiones (Git) con un repositorio remoto.

#### Qué debes dominar

- Comandos básicos de terminal: moverte, crear, borrar, ejecutar
- Git: commit, branch, merge, pull request
- Node.js y gestores de paquetes (npm, pnpm)
- Estructura de carpetas de un proyecto
- Variables de entorno (.env) y por qué nunca se suben al repositorio

#### Frameworks y herramientas

- **VS Code / Cursor** — Editor de código con extensiones y asistencia de IA. *Te ayuda en: escribir, navegar y refactorizar más rápido*
- **Git + GitHub** — Historial de cambios y colaboración. *Te ayuda en: trabajar en equipo sin pisarse y volver atrás si algo se rompe*
- **pnpm** — Instalar librerías de forma rápida y ordenada. *Te ayuda en: arrancar proyectos y mantener dependencias*
- **Prettier + ESLint / Biome** — Formatean y revisan el código automáticamente. *Te ayuda en: mantener el código parejo sin discutir estilos*
- **Claude Code / asistentes de IA** — Generar, explicar y revisar código. *Te ayuda en: acelerar tareas repetitivas; funciona mejor cuanto más entiendes tú la base*

#### Tips de calidad visual

- Configura el formateo automático al guardar: el orden del código termina reflejándose en el orden de la interfaz.
- Commits pequeños y con nombre claro: permiten comparar el antes y el después visual de cada cambio.

- **Qué hace UI con este tema:** Mantiene los archivos de diseño versionados y con nombres consistentes con los del código.
- **Qué hace UX con este tema:** Documenta decisiones (por qué este flujo y no otro) en el mismo repositorio para que no se pierdan.

> **Ejemplo real:** Un cliente pide volver al diseño de hace dos semanas. Con Git es un comando (`git revert`); sin Git es rehacer el trabajo.

### 2.3 DevTools: el laboratorio del navegador

**En simple:** El navegador trae un taller escondido donde puedes abrir cualquier página, ver cómo está hecha y cambiarla en vivo.

**En técnico:** Las herramientas de desarrollo (DevTools) permiten inspeccionar el DOM, depurar JavaScript, medir rendimiento y simular dispositivos.

#### Qué debes dominar

- Inspeccionar elementos y editar CSS en vivo
- Consola y depuración con *breakpoints*
- Modo responsive y simulación de red lenta
- Panel de rendimiento y Lighthouse
- Panel de accesibilidad

#### Frameworks y herramientas

- **Chrome DevTools** — Inspección, depuración y medición. *Te ayuda en: ajustar detalles visuales al píxel y encontrar errores*
- **Lighthouse** — Auditoría automática de velocidad, accesibilidad y SEO. *Te ayuda en: tener una nota objetiva antes de entregar*
- **React DevTools** — Ver componentes y su estado. *Te ayuda en: entender por qué algo se vuelve a pintar*

#### Tips de calidad visual

- Ajusta espaciados y colores directamente en el navegador y luego pásalos al código: es más rápido que adivinar.
- Prueba siempre en tres anchos (celular, tableta, escritorio) y con red lenta simulada.

- **Qué hace UI con este tema:** Inspecciona productos de referencia para ver qué tamaños, espaciados y sombras usan realmente.
- **Qué hace UX con este tema:** Simula condiciones reales (celular viejo, mala señal) para verificar que la experiencia aguanta.

> **Ejemplo real:** El gerente dice que el panel 'se ve raro en su celular'. Con el modo dispositivo reproduces su pantalla exacta y encuentras el desborde en dos minutos.

## 3. Fase 1 — HTML, CSS y JavaScript

**Inicial · 8–10 semanas**

**Objetivo:** construir páginas completas, adaptables a cualquier pantalla e interactivas, usando solo los tres lenguajes base del navegador.

**Proyecto de práctica:** una página de aterrizaje (*landing page*) de una empresa ficticia con formulario de contacto, y luego una mini aplicación que consuma una API pública.

### 3.1 HTML semántico

**En simple:** HTML es el esqueleto: le dice al navegador qué es cada cosa (un título, un botón, una tabla), no cómo se ve.

**En técnico:** Lenguaje de marcado; el HTML semántico usa la etiqueta correcta según el significado (`<nav>`, `<main>`, `<button>`) y genera el árbol de accesibilidad.

#### Qué debes dominar

- Estructura de un documento y jerarquía de títulos (h1 a h6)
- Etiquetas semánticas: header, nav, main, section, article, footer
- Formularios: tipos de input, label, validación nativa
- Tablas, listas, enlaces e imágenes con texto alternativo
- Metadatos: title, description, Open Graph

#### Frameworks y herramientas

- **Emmet** — Atajos para escribir HTML. *Te ayuda en: maquetar estructuras largas en segundos*
- **Validador W3C** — Revisa errores de marcado. *Te ayuda en: evitar fallos raros entre navegadores*
- **HTMLHint** — Revisión automática en el editor. *Te ayuda en: mantener buenas prácticas sin pensar*

#### Tips de calidad visual

- Un solo h1 por página y títulos en orden: la jerarquía visual nace de la jerarquía del contenido.
- Usa `<button>` para acciones y `<a>` para navegar; se ven y se comportan bien sin trabajo extra.
- Define ancho y alto de las imágenes para que la página no salte al cargar.

- **Qué hace UI con este tema:** Define los niveles de título y los tipos de componente que existen, que luego se traducen uno a uno en etiquetas.
- **Qué hace UX con este tema:** Ordena el contenido según lo que la persona busca primero; ese orden es el orden del HTML.

### 3.2 CSS: fundamentos

**En simple:** CSS es la ropa del esqueleto: colores, tamaños, tipos de letra, espacios y posición.

**En técnico:** Hojas de estilo en cascada: selectores, especificidad, herencia, modelo de caja (*box model*) y unidades relativas.

#### Qué debes dominar

- Selectores, cascada y especificidad
- Modelo de caja: margin, border, padding, content
- Unidades: px, rem, em, %, vw/vh, clamp()
- Colores (hex, hsl, oklch), tipografía y sombras
- Variables CSS (*custom properties*)
- Pseudo-clases y estados: hover, focus, disabled

#### Frameworks y herramientas

- **CSS nativo moderno** — Hoy trae anidación, variables, `:has()` y capas. *Te ayuda en: resolver sin librerías lo que antes las exigía*
- **Sass** — Preprocesador con funciones y mixins. *Te ayuda en: mantener proyectos antiguos; en proyectos nuevos se necesita menos*
- **PostCSS / Lightning CSS** — Transforman y optimizan el CSS. *Te ayuda en: compatibilidad y archivos más livianos*

#### Tips de calidad visual

- Usa una escala de espaciado fija (4, 8, 12, 16, 24, 32, 48) y no inventes valores intermedios.
- Define colores, radios y sombras como variables una sola vez; cambiar la marca será cambiar diez líneas.
- Diseña todos los estados de cada elemento interactivo: normal, hover, foco, activo, deshabilitado.

- **Qué hace UI con este tema:** Traduce el estilo visual a valores exactos y repetibles: paleta, escala tipográfica, radios, sombras.
- **Qué hace UX con este tema:** Verifica que los estados comuniquen: que se note qué es clicable, dónde está el foco y qué está deshabilitado.

> **Ejemplo real:** Un cliente cambia su color corporativo a mitad de proyecto. Con variables CSS se modifica `--color-primario` y toda la aplicación se actualiza.

### 3.3 Layout: Flexbox y Grid

**En simple:** Es la forma de acomodar las cosas en la pantalla: en fila, en columna o en una cuadrícula, y que se repartan el espacio solas.

**En técnico:** Flexbox distribuye en una dimensión; CSS Grid en dos. Junto con `position` y *stacking context* (z-index) resuelven casi cualquier maquetación.

#### Qué debes dominar

- Flexbox: dirección, alineación, gap, wrap, flex-grow
- Grid: columnas, filas, áreas, `auto-fit` con `minmax()`
- Posicionamiento: relative, absolute, fixed, sticky
- Capas y z-index sin peleas
- Subgrid y alineación entre tarjetas

#### Frameworks y herramientas

- **CSS Grid** — Cuadrícula bidimensional. *Te ayuda en: estructurar páginas y paneles completos*
- **Flexbox** — Alineación en una línea. *Te ayuda en: barras, botones con ícono, filas de tarjetas*
- **Flexbox Froggy / Grid Garden** — Juegos para practicar. *Te ayuda en: interiorizar las propiedades en una tarde*

#### Tips de calidad visual

- Trabaja sobre una retícula de 12 columnas: todo lo que se alinea a ella se ve ordenado sin esfuerzo.
- Usa `gap` en lugar de márgenes sueltos; el espacio queda parejo por definición.
- Alinea bordes: cuando los inicios de texto de bloques distintos coinciden en una misma línea vertical, la pantalla se percibe limpia.

- **Qué hace UI con este tema:** Define la retícula, los márgenes y el ritmo vertical de cada tipo de pantalla.
- **Qué hace UX con este tema:** Decide qué va junto y qué va separado según las tareas: la cercanía comunica relación (ley de proximidad).

> **Ejemplo real:** Un panel con 6 indicadores: Grid con `repeat(auto-fit, minmax(220px, 1fr))` muestra 6 en fila en escritorio, 3 en tableta y 1 en celular sin escribir reglas por dispositivo.

### 3.4 Diseño responsive

**En simple:** Que la misma página se vea y se use bien en un celular, una tableta y un monitor grande.

**En técnico:** Diseño adaptable con enfoque *mobile-first*, *media queries*, *container queries*, tipografía fluida e imágenes adaptativas.

#### Qué debes dominar

- Mobile-first: se diseña primero lo pequeño
- Media queries y puntos de quiebre (*breakpoints*)
- Container queries: el componente se adapta a su contenedor
- Tipografía fluida con `clamp()`
- Imágenes: srcset, formatos WebP/AVIF, `object-fit`
- Zonas táctiles de al menos 44 px

#### Frameworks y herramientas

- **Container queries** — Adaptación por componente. *Te ayuda en: tarjetas y widgets que funcionan en cualquier columna*
- **Tailwind (prefijos sm, md, lg)** — Responsive desde las clases. *Te ayuda en: escribir variantes por tamaño sin salir del HTML*
- **Modo dispositivo de DevTools** — Simula pantallas. *Te ayuda en: probar sin tener diez celulares*

#### Tips de calidad visual

- No escondas información en celular: reordénala. Lo que sobra en móvil normalmente sobra también en escritorio.
- Limita el ancho del texto a 60–75 caracteres por línea; en pantallas grandes es lo que más mejora la lectura.
- Las tablas anchas en celular se convierten en tarjetas o tienen scroll horizontal dentro de su propio contenedor.

- **Qué hace UI con este tema:** Diseña cada pantalla en al menos dos anchos y define cómo se transforma cada componente entre ambos.
- **Qué hace UX con este tema:** Investiga en qué dispositivo se usa cada pantalla: una persona en campo usa celular y una persona de oficina usa monitor.

### 3.5 JavaScript: el lenguaje

**En simple:** JavaScript es lo que hace que la página reaccione: calcula, decide, guarda y responde a lo que haces.

**En técnico:** Lenguaje de programación del navegador: tipos, funciones, *scope*, *closures*, objetos, arreglos, módulos ES y el modelo de ejecución de un solo hilo.

#### Qué debes dominar

- Variables, tipos y operadores
- Funciones, funciones flecha y closures
- Arreglos y objetos: map, filter, reduce, desestructuración
- Módulos: import y export
- Manejo de errores con try/catch
- Inmutabilidad y funciones puras

#### Frameworks y herramientas

- **JavaScript moderno (ES2020+)** — El estándar actual del lenguaje. *Te ayuda en: escribir menos código y más claro*
- **javascript.info** — Curso gratuito y profundo. *Te ayuda en: aprender el lenguaje en orden*
- **Node.js** — Ejecutar JS fuera del navegador. *Te ayuda en: herramientas, scripts y servidores*

#### Tips de calidad visual

- La lógica limpia produce interfaces predecibles: si el mismo dato siempre da la misma vista, no hay parpadeos ni estados raros.
- Formatea números, monedas y fechas con la API `Intl`; un '$ 1.250.000' bien escrito transmite cuidado.

- **Qué hace UI con este tema:** Define cómo se muestran los datos: formatos de moneda, fechas, decimales, textos truncados.
- **Qué hace UX con este tema:** Define las reglas del comportamiento: qué pasa si el dato falta, si es cero, si es demasiado largo.

> **Ejemplo real:** Una lista de 400 proyectos se filtra por ciudad y estado con `filter` y se ordena por fecha con `sort`, todo en el navegador y sin volver a pedirle nada al servidor.

### 3.6 DOM y eventos

**En simple:** El DOM es la versión viva de la página que JavaScript puede leer y modificar; los eventos son los avisos de que alguien hizo clic, escribió o movió algo.

**En técnico:** Document Object Model: árbol de nodos manipulable mediante APIs; los eventos se propagan (*bubbling*) y se manejan con *listeners* y delegación.

#### Qué debes dominar

- Seleccionar y modificar elementos
- Eventos de mouse, teclado, toque y puntero
- Propagación y delegación de eventos
- Formularios: leer, validar y enviar
- Almacenamiento local: localStorage, sessionStorage
- IntersectionObserver y ResizeObserver

#### Frameworks y herramientas

- **APIs nativas del navegador** — Todo lo que el navegador ofrece sin librerías. *Te ayuda en: entender qué hacen los frameworks por debajo*
- **Alpine.js / htmx** — Interactividad ligera sobre HTML. *Te ayuda en: sitios sencillos que no justifican un framework completo*

#### Tips de calidad visual

- Toda acción debe dar respuesta visible en menos de 100 milisegundos, aunque sea un cambio de color del botón.
- Todo lo que funciona con mouse debe funcionar con teclado: Tab para moverse, Enter para activar, Escape para cerrar.

- **Qué hace UI con este tema:** Diseña la retroalimentación (*feedback*) de cada interacción: presionado, cargando, éxito, error.
- **Qué hace UX con este tema:** Define el flujo de interacción: qué pasa después de cada clic y cómo se recupera la persona de un error.

### 3.7 Asincronía y consumo de APIs

**En simple:** Pedir datos a otro sistema toma tiempo; la asincronía permite que la página siga funcionando mientras llega la respuesta.

**En técnico:** Promesas, `async/await`, `fetch`, el *event loop*, APIs REST y manejo de estados de carga y error.

#### Qué debes dominar

- Promesas y async/await
- fetch: GET, POST, cabeceras, JSON
- Los cuatro estados de todo dato: cargando, éxito, vacío, error
- Cancelación de peticiones y reintentos
- CORS: por qué el navegador bloquea ciertas peticiones
- Nociones de REST y GraphQL

#### Frameworks y herramientas

- **fetch** — Petición HTTP nativa. *Te ayuda en: traer y enviar datos sin librerías*
- **TanStack Query** — Maneja caché, reintentos y sincronización. *Te ayuda en: dejar de escribir a mano la lógica de carga (se ve en la fase 3)*
- **Mock Service Worker** — Simula una API. *Te ayuda en: construir el front antes de que el backend exista*

#### Tips de calidad visual

- Usa esqueletos de carga (*skeletons*) con la forma del contenido final en vez de un spinner genérico.
- Diseña el estado vacío: una ilustración o frase que diga qué hacer. Un cuadro en blanco parece un error.
- Los mensajes de error dicen qué pasó y qué hacer, en lenguaje de la persona, no del sistema.

- **Qué hace UI con este tema:** Diseña los cuatro estados de cada bloque de datos, no solo el estado feliz.
- **Qué hace UX con este tema:** Redacta los mensajes y decide las salidas: reintentar, contactar soporte, continuar sin ese dato.

### 3.8 TypeScript

**En simple:** Es JavaScript con etiquetas que dicen qué tipo de dato es cada cosa, para que el editor te avise del error antes de que lo vea el cliente.

**En técnico:** Superconjunto tipado de JavaScript: tipos, interfaces, genéricos, uniones y *narrowing*, verificados en tiempo de compilación.

#### Qué debes dominar

- Tipos básicos, interfaces y type aliases
- Uniones, literales y narrowing
- Genéricos
- Tipar props de componentes y respuestas de API
- Modo strict y por qué evitar `any`
- Validación en tiempo de ejecución con esquemas

#### Frameworks y herramientas

- **TypeScript** — Tipado estático. *Te ayuda en: detectar errores al escribir y autocompletar con precisión*
- **Zod / Valibot** — Validan datos en ejecución y generan los tipos. *Te ayuda en: confiar en lo que llega de una API o un formulario*
- **tRPC / OpenAPI codegen** — Comparten tipos entre backend y front. *Te ayuda en: que un cambio en la API avise de inmediato en el front*

#### Tips de calidad visual

- Tipa las variantes de los componentes (`tamaño: 'sm' | 'md' | 'lg'`): impide que alguien invente una variante fuera del sistema de diseño.
- Los tipos son documentación viva del sistema visual.

- **Qué hace UI con este tema:** Define las variantes permitidas de cada componente; TypeScript las vuelve obligatorias.
- **Qué hace UX con este tema:** Define con precisión los datos de cada pantalla (qué campos son obligatorios, cuáles pueden faltar).

> **Ejemplo real:** El backend cambia `precio` de número a texto. Con TypeScript el editor marca en rojo las 14 pantallas afectadas antes de publicar; sin él, lo descubre el cliente.

## 4. Fase 2 — UX, UI y branding

**Inicial → Intermedio · 4–6 semanas, en paralelo**

**Objetivo:** que tus interfaces se entiendan sin explicación y se vean hechas por un equipo profesional, con una identidad de marca coherente.

**Proyecto de práctica:** rediseñar una pantalla real de una empresa (por ejemplo, un listado de registros) y crear una mini guía de marca con colores, tipografía y componentes.

### 4.1 Fundamentos de UX

**En simple:** UX es diseñar pensando en la persona: qué quiere lograr, qué le estorba y cómo hacerle el camino corto.

**En técnico:** Experiencia de usuario: investigación, arquitectura de información, flujos (*user flows*), wireframes, heurísticas de usabilidad y pruebas con usuarios.

#### Qué debes dominar

- Investigación: entrevistas, observación, *jobs to be done*
- Arquitectura de información: cómo se agrupa y se nombra el contenido
- Flujos de usuario y wireframes de baja fidelidad
- Las 10 heurísticas de Nielsen
- Leyes de UX: Hick (menos opciones, decisión más rápida), Fitts (lo importante, grande y cerca), Miller (grupos pequeños)
- Pruebas de usabilidad con 5 personas

#### Frameworks y herramientas

- **Figma / FigJam** — Wireframes, flujos y tableros. *Te ayuda en: pensar la solución antes de escribir código*
- **Maze / Useberry** — Pruebas de usabilidad remotas. *Te ayuda en: validar un prototipo con usuarios reales*
- **Hotjar / Microsoft Clarity** — Grabaciones y mapas de calor. *Te ayuda en: ver dónde se traba la gente en un producto ya publicado*

#### Tips de calidad visual

- Una pantalla responde una pregunta principal. Si responde cinco, divídela.
- Revelación progresiva (*progressive disclosure*): muestra primero el resumen y deja el detalle a un clic.
- Usa las palabras del usuario, no las de la base de datos: 'Usuarios sin actividad reciente', no 'Inactividad > 30d'.

- **Qué hace UI con este tema:** Convierte los wireframes aprobados en diseño visual sin alterar el orden ni la prioridad definidos.
- **Qué hace UX con este tema:** Lidera esta etapa: investiga, define flujos, prueba con usuarios y prioriza qué se muestra y qué no.

### 4.2 UI visual: jerarquía, tipografía, color y espacio

**En simple:** Es lograr que el ojo vaya primero a lo importante y que todo se sienta ordenado, usando tamaño, peso, color y espacio.

**En técnico:** Diseño visual: jerarquía, escala tipográfica, teoría del color, contraste, retícula, espacio en blanco y principios de Gestalt.

#### Qué debes dominar

- Jerarquía: tamaño, peso, color y posición
- Tipografía: escala modular, interlineado, máximo dos familias
- Color: paleta de marca, neutros, colores semánticos (éxito, alerta, error)
- Regla 60-30-10 de distribución de color
- Espacio en blanco y ritmo vertical
- Gestalt: proximidad, similitud, alineación, continuidad
- Elevación: sombras y capas

#### Frameworks y herramientas

- **Figma** — Diseño de interfaces. *Te ayuda en: componer y probar variantes visuales rápido*
- **Realtime Colors / Coolors** — Probar paletas sobre una interfaz real. *Te ayuda en: elegir colores viéndolos en contexto*
- **Fontshare / Google Fonts** — Tipografías gratuitas de calidad. *Te ayuda en: encontrar una letra con personalidad*
- **Refactoring UI (libro)** — Recetas prácticas de diseño para desarrolladores. *Te ayuda en: mejorar el acabado sin formación en diseño*

#### Tips de calidad visual

- Tres niveles de texto bastan: título, cuerpo y secundario. Más niveles se leen como desorden.
- No uses negro puro ni gris puro: neutros con un toque del color de marca se ven más cuidados.
- Diferencia por peso y color antes que por tamaño.
- Si dudas del espacio, duplícalo. El aire es lo que hace que una interfaz se vea costosa.
- Un solo color de acento para la acción principal; si todo resalta, nada resalta.

- **Qué hace UI con este tema:** Lidera esta etapa: define escala tipográfica, paleta, espaciado, sombras e iconografía.
- **Qué hace UX con este tema:** Comprueba que la jerarquía visual coincida con la prioridad real de la información para la tarea.

> **Ejemplo real:** Una tarjeta de indicador: el número grande y oscuro ('$ 482 M'), la etiqueta pequeña y gris encima ('Ventas del mes'), y la variación en verde al lado ('+12 %'). Se entiende en un segundo.

### 4.3 Branding e identidad de marca

**En simple:** La marca es la personalidad del producto: cómo se ve, cómo habla y qué sensación deja. Branding es volver esa personalidad consistente en cada pantalla.

**En técnico:** Identidad visual y verbal: logotipo y sus variantes, paleta, tipografía, iconografía, estilo de imagen, tono de voz y guía de marca (*brand guidelines*).

#### Qué debes dominar

- Estrategia: a quién le habla la marca y qué atributos transmite (3 adjetivos)
- Logotipo: versiones, área de respeto, tamaños mínimos, favicon
- Paleta: primario, secundario, neutros, semánticos, modo claro y oscuro
- Sistema tipográfico de marca
- Iconografía, ilustración y estilo fotográfico
- Tono de voz y microtextos (*microcopy*)
- Marca blanca (*white label*): un mismo producto con la marca de cada cliente

#### Frameworks y herramientas

- **Figma (variables y estilos)** — Guía de marca viva. *Te ayuda en: tener una sola fuente de verdad de la identidad*
- **Lucide / Phosphor** — Familias de íconos consistentes. *Te ayuda en: que todos los íconos tengan el mismo trazo*
- **Canva / Adobe Express** — Piezas rápidas con la marca. *Te ayuda en: que el equipo no técnico mantenga la coherencia*
- **Variables CSS por tema** — Cambian la marca en el código. *Te ayuda en: paneles de marca blanca: cada cliente con sus colores y logo*

#### Tips de calidad visual

- Elige una sola familia de íconos y un solo grosor de trazo para todo el producto.
- La marca vive en los detalles repetidos: el mismo radio de esquina, la misma sombra, la misma curva de animación.
- Aplica el color de marca con moderación: en acciones y acentos, no en fondos enteros.

- **Qué hace UI con este tema:** Construye la guía de marca y vigila que cada pantalla nueva la respete.
- **Qué hace UX con este tema:** Define el tono de voz y verifica que la marca sea reconocible y genere confianza en cada punto de contacto.

### 4.4 Design tokens y sistemas de diseño

**En simple:** Un sistema de diseño es la caja de piezas oficiales (botones, campos, tarjetas) y sus reglas. Los tokens son los valores con nombre de esas reglas: el azul oficial, el espacio mediano.

**En técnico:** Design tokens (primitivos, semánticos y de componente), librería de componentes, documentación y gobierno del sistema (*design system*).

#### Qué debes dominar

- Tokens primitivos (`azul-600`) y semánticos (`color-accion`)
- Tokens de color, tipografía, espacio, radio, sombra y movimiento
- Temas: claro, oscuro y por marca
- Componentes con variantes, tamaños y estados
- Documentación de uso: cuándo sí y cuándo no

#### Frameworks y herramientas

- **Tokens Studio / variables de Figma** — Definen tokens en diseño. *Te ayuda en: que diseño y código usen los mismos nombres*
- **Style Dictionary** — Convierte tokens a CSS, iOS, Android. *Te ayuda en: una sola definición para todas las plataformas*
- **Storybook** — Catálogo vivo de componentes. *Te ayuda en: ver, probar y documentar cada pieza aislada*
- **Tailwind (bloque @theme)** — Tokens como variables CSS. *Te ayuda en: aplicar el sistema desde las clases*

#### Tips de calidad visual

- Nombra por intención y no por apariencia: `color-peligro` sobrevive a un cambio de marca; `rojo` no.
- Si un valor no está en los tokens, no se usa. Esa disciplina es la consistencia.
- Empieza pequeño: 8 componentes bien hechos valen más que 60 a medias.

- **Qué hace UI con este tema:** Diseña y mantiene los componentes y tokens en Figma, con todas sus variantes y estados.
- **Qué hace UX con este tema:** Define patrones de uso: qué componente resuelve qué situación, para que la misma tarea se vea igual en todo el producto.

> **Ejemplo real:** El cliente pide modo oscuro. Con tokens semánticos se redefine `color-fondo` y `color-texto` para el tema oscuro; sin tokens habría que revisar cada pantalla.

### 4.5 Figma y el paso de diseño a código

**En simple:** Figma es donde se dibuja la interfaz antes de construirla; el *handoff* es entregarle ese dibujo al desarrollador con todo lo que necesita.

**En técnico:** Herramienta de diseño colaborativo: auto layout, componentes, variantes, variables, prototipos y Dev Mode para inspección de medidas y tokens.

#### Qué debes dominar

- Auto layout (equivale a Flexbox)
- Componentes, variantes y propiedades
- Variables y estilos conectados a tokens
- Prototipos navegables
- Dev Mode: medidas, espaciados y exportación
- Nombrar capas y organizar páginas

#### Frameworks y herramientas

- **Figma** — Diseño y prototipo. *Te ayuda en: acordar el resultado antes de invertir horas de código*
- **Figma Dev Mode / MCP** — Inspección y conexión con asistentes de IA. *Te ayuda en: pasar de diseño a código con menos pérdida*
- **v0 / generadores de UI** — Crean una primera versión de interfaz desde texto. *Te ayuda en: arrancar rápido; siempre requieren ajuste contra tu sistema de diseño*

#### Tips de calidad visual

- Diseña con auto layout desde el inicio: lo que se arma bien en Figma se arma igual en CSS.
- Usa datos reales en los diseños (nombres largos, cifras grandes, listas vacías).
- Compara el resultado contra el diseño con una superposición al 50 % de opacidad.

- **Qué hace UI con este tema:** Entrega archivos ordenados: componentes nombrados, estados completos y especificaciones claras.
- **Qué hace UX con este tema:** Entrega el prototipo navegable y los criterios de aceptación de cada flujo.

### 4.6 Accesibilidad

**En simple:** Que cualquier persona pueda usar el producto: quien no ve bien, quien solo usa teclado, quien está bajo el sol con el celular.

**En técnico:** Accesibilidad web (a11y): pautas WCAG 2.2, HTML semántico, roles ARIA, gestión del foco, contraste y compatibilidad con lectores de pantalla.

#### Qué debes dominar

- Contraste: 4,5:1 para texto normal y 3:1 para texto grande y elementos de interfaz
- Navegación completa por teclado y foco visible
- Texto alternativo y etiquetas de formulario
- ARIA: solo cuando el HTML no alcanza
- Respetar `prefers-reduced-motion`
- No depender solo del color para comunicar

#### Frameworks y herramientas

- **axe DevTools / WAVE** — Auditoría automática. *Te ayuda en: encontrar la mayoría de problemas comunes en minutos*
- **Radix / React Aria** — Componentes con accesibilidad resuelta. *Te ayuda en: no reimplementar menús, diálogos y selectores*
- **NVDA / VoiceOver** — Lectores de pantalla. *Te ayuda en: probar cómo se escucha tu interfaz*

#### Tips de calidad visual

- Un anillo de foco bien diseñado es parte del acabado, no un defecto por ocultar.
- Acompaña el color con ícono o texto: un estado 'vencido' en rojo también lleva la palabra.
- Buen contraste mejora la lectura para todos, no solo para quien tiene baja visión.

- **Qué hace UI con este tema:** Elige colores con contraste suficiente y diseña estados de foco y error visibles.
- **Qué hace UX con este tema:** Incluye personas con distintas capacidades y contextos en la investigación y las pruebas.

## 5. Fase 3 — Frameworks y componentes

**Intermedio · 8–10 semanas**

**Objetivo:** construir aplicaciones completas de forma rápida y ordenada usando herramientas que ya resuelven lo repetitivo.

**Proyecto de práctica:** una aplicación de gestión (por ejemplo, seguimiento de tareas) con inicio de sesión, listado, detalle, creación y edición.

Un **framework** es un conjunto de piezas y reglas ya resueltas para no empezar de cero. Cada uno optimiza una parte del proceso; esta tabla es el resumen y cada tema lo detalla.

| Herramienta | Qué proceso optimiza |
|---|---|
| React | Armar la interfaz con piezas reutilizables |
| Next.js | Rutas, carga de datos, velocidad y despliegue de la aplicación completa |
| Tailwind CSS | Aplicar estilos y el sistema de diseño sin escribir archivos CSS |
| shadcn/ui + Radix | Tener componentes accesibles y personalizables desde el primer día |
| TanStack Query | Traer, guardar en caché y sincronizar datos del servidor |
| Zustand | Compartir estado entre partes lejanas de la aplicación |
| React Hook Form + Zod | Formularios y validación |
| Motion / GSAP | Animación |
| Three.js + React Three Fiber | Escenas 3D |
| Vitest + Playwright + Storybook | Pruebas y documentación de componentes |

### 5.1 React

**En simple:** React permite armar la interfaz como un Lego: construyes piezas (un botón, una tarjeta, una tabla) y las combinas. Cuando los datos cambian, la pantalla se actualiza sola.

**En técnico:** Librería declarativa basada en componentes, JSX, props, estado y *hooks*; la interfaz es función del estado. React 19 incorpora Server Components, Actions y un compilador que automatiza gran parte de la optimización.

#### Qué debes dominar

- Componentes, JSX y props
- Estado con useState y useReducer
- Efectos y sincronización con useEffect (y cuándo no usarlo)
- Listas, claves y renderizado condicional
- Composición y patrón *children*
- Context para datos globales simples
- Hooks propios (*custom hooks*)
- Suspense y límites de error (*error boundaries*)

#### Frameworks y herramientas

- **React** — Construcción de interfaces por componentes. *Te ayuda en: reutilizar piezas y mantener la pantalla sincronizada con los datos*
- **Vite** — Servidor de desarrollo y empaquetador muy rápido. *Te ayuda en: arrancar una aplicación de una sola página (SPA) en segundos*
- **React DevTools** — Inspección de componentes. *Te ayuda en: entender renderizados y estado*

#### Tips de calidad visual

- Un componente, una responsabilidad. Si necesita la palabra 'y' para describirse, divídelo.
- Las variantes visuales se controlan con props tipadas, no con estilos sueltos en cada uso.
- Componentes pequeños y componibles permiten pulir un detalle una vez y que mejore en toda la aplicación.

- **Qué hace UI con este tema:** Diseña pensando en componentes: lo que se repite en Figma debe ser un componente y no una copia.
- **Qué hace UX con este tema:** Define el comportamiento de cada componente ante cada estado y cada tipo de contenido.

### 5.2 Next.js

**En simple:** Si React son las piezas, Next.js es el edificio ya planeado: trae las rutas, la forma de cargar datos, la optimización y el camino para publicar.

**En técnico:** Meta-framework de React: App Router, React Server Components, renderizado en servidor (SSR), generación estática (SSG), streaming, Server Actions, optimización de imágenes y fuentes.

#### Qué debes dominar

- Rutas por carpetas, layouts anidados y rutas dinámicas
- Componentes de servidor y de cliente: cuál usar y por qué
- Carga de datos, caché y revalidación
- Server Actions para enviar formularios
- Estados de ruta: loading, error, not-found
- Metadatos y SEO
- Middleware y protección de rutas
- Optimización de imágenes y fuentes

#### Frameworks y herramientas

- **Next.js** — Framework completo sobre React. *Te ayuda en: tener rutas, datos, rendimiento y despliegue resueltos de una vez*
- **React Router (v7)** — Enrutamiento y framework; absorbió a Remix. *Te ayuda en: aplicaciones que prefieren otro modelo o una SPA pura*
- **TanStack Start** — Framework con tipado de extremo a extremo. *Te ayuda en: equipos que ya usan el ecosistema TanStack*

#### Tips de calidad visual

- Usa el componente de imagen del framework: evita saltos de contenido y sirve el tamaño correcto.
- Carga las fuentes con el sistema del framework para que el texto no parpadee al cambiar de letra.
- Los layouts anidados mantienen el menú fijo mientras cambia el contenido: la navegación se siente instantánea.

- **Qué hace UI con este tema:** Define los layouts compartidos (menú, encabezado) y qué partes cambian entre rutas.
- **Qué hace UX con este tema:** Define el mapa de rutas y qué se muestra primero mientras el resto carga (streaming).

> **Ejemplo real:** El panel de un cliente muestra de inmediato el menú y los títulos, y cada bloque de datos aparece cuando su consulta termina. La espera se percibe más corta que con una pantalla en blanco.

### 5.3 Otros frameworks y cuándo convienen

**En simple:** React no es el único camino. Hay otras herramientas con la misma idea y distinto estilo; conviene saber para qué es buena cada una.

**En técnico:** Alternativas de componentes y meta-frameworks con distintos modelos de reactividad y renderizado.

#### Qué debes dominar

- Reconocer el modelo de cada uno sin tener que dominarlos todos
- Criterios de elección: equipo, tipo de proyecto, ecosistema
- Arquitectura de islas y sitios de contenido

#### Frameworks y herramientas

- **Vue + Nuxt** — Framework progresivo con sintaxis cercana al HTML. *Te ayuda en: equipos que valoran una curva de aprendizaje suave*
- **Svelte + SvelteKit** — Compila los componentes a JavaScript mínimo. *Te ayuda en: aplicaciones livianas y muy interactivas*
- **Angular** — Framework completo y con opinión fuerte. *Te ayuda en: equipos grandes y proyectos corporativos de larga vida*
- **Astro** — Sitios de contenido que envían muy poco JavaScript. *Te ayuda en: landing pages, blogs y documentación muy rápidos*
- **React Native / Expo** — Aplicaciones móviles con React. *Te ayuda en: llevar lo aprendido a iOS y Android*

#### Tips de calidad visual

- Para un sitio de marketing, Astro suele dar la mejor velocidad con el menor esfuerzo.
- La calidad visual no depende del framework: depende del sistema de diseño y del cuidado en los detalles.

- **Qué hace UI con este tema:** Su trabajo no cambia: el sistema de diseño es independiente del framework.
- **Qué hace UX con este tema:** Ayuda a elegir según la experiencia requerida: mucho contenido y poca interacción, o al revés.

> **Ejemplo real:** Una agencia usa Astro para el sitio comercial (velocidad y SEO) y Next.js para la plataforma con inicio de sesión (interacción y datos). Mismo sistema de diseño en ambos.

### 5.4 Tailwind CSS

**En simple:** En lugar de escribir archivos de estilos, pones pequeñas etiquetas directamente en cada elemento: 'fondo azul', 'texto grande', 'espacio mediano'.

**En técnico:** Framework CSS *utility-first*: clases atómicas generadas bajo demanda. La versión 4 se configura desde el propio CSS con `@theme` y expone los tokens como variables CSS.

#### Qué debes dominar

- Utilidades de espaciado, color, tipografía y layout
- Variantes: hover, focus, dark, y tamaños sm/md/lg
- Definir el tema (tokens) propio
- Extraer componentes en vez de repetir clases
- Modo oscuro y temas por marca

#### Frameworks y herramientas

- **Tailwind CSS** — Estilos por utilidades. *Te ayuda en: maquetar rápido y siempre dentro del sistema de diseño*
- **tailwind-merge + clsx** — Combinan clases sin conflictos. *Te ayuda en: componentes con variantes limpias*
- **class-variance-authority (cva)** — Define variantes de componentes. *Te ayuda en: botones y tarjetas con tamaños y estilos tipados*
- **Extensión Tailwind IntelliSense** — Autocompletado en el editor. *Te ayuda en: escribir clases sin memorizar*

#### Tips de calidad visual

- Limita el tema a tu escala: si solo existen 8 espacios, es imposible salirse de la retícula.
- No repitas cadenas largas de clases: si aparece tres veces, es un componente.
- Define colores semánticos en el tema (`bg-superficie`, `text-secundario`) y no uses los colores crudos.

- **Qué hace UI con este tema:** Entrega los tokens que se cargan en el tema; a partir de ahí diseño y código hablan el mismo idioma.
- **Qué hace UX con este tema:** Se beneficia de la velocidad: probar tres variantes de una pantalla toma minutos y se puede validar con usuarios el mismo día.

> **Ejemplo real:** Un botón primario: `bg-accion text-white px-4 py-2 rounded-md hover:bg-accion-fuerte`. Se lee de corrido qué hace y usa solo valores del sistema.

### 5.5 Librerías de componentes

**En simple:** Son cajas de piezas ya construidas (menús, ventanas emergentes, calendarios) para no fabricar cada una desde cero.

**En técnico:** Librerías de componentes: con estilo incluido, sin estilo (*headless*) o de código copiado al proyecto.

#### Qué debes dominar

- Diferencia entre librería con estilo, headless y de código copiado
- Personalizar sin pelear contra la librería
- Componentes complejos: diálogo, combobox, selector de fecha, menú contextual
- Íconos y su consistencia

#### Frameworks y herramientas

- **shadcn/ui** — Componentes que se copian a tu proyecto, sobre Radix y Tailwind. *Te ayuda en: partir de una base accesible y adaptarla por completo a tu marca*
- **Radix / Base UI / React Aria** — Comportamiento y accesibilidad sin estilos. *Te ayuda en: construir un sistema de diseño propio*
- **MUI / Ant Design / Mantine** — Librerías completas con estilo propio. *Te ayuda en: paneles internos donde importa más la velocidad que la identidad*
- **Lucide** — Íconos consistentes. *Te ayuda en: tener una sola familia iconográfica*

#### Tips de calidad visual

- No dejes los componentes con su apariencia de fábrica: ajusta radio, tipografía, color y sombra a tu marca. Es lo que separa un producto propio de una plantilla.
- Elige una librería base y no mezcles dos estilos visuales.

- **Qué hace UI con este tema:** Adapta la librería a la identidad: redefine tokens y revisa cada componente contra la guía de marca.
- **Qué hace UX con este tema:** Escoge el componente correcto para cada tarea (selector o botones de opción, diálogo o panel lateral).

> **Ejemplo real:** Un selector de fecha accesible, con teclado y en español, toma semanas hacerlo bien. Con una librería queda listo en una hora y el tiempo se invierte en lo propio del negocio.

### 5.6 Manejo de estado

**En simple:** El estado es la memoria de la aplicación en este momento: qué pestaña está abierta, qué filtro elegiste, quién inició sesión.

**En técnico:** Gestión de estado: local, compartido (*global store*), de servidor, de URL y de formulario; cada tipo tiene su herramienta.

#### Qué debes dominar

- Clasificar el estado: local, global, servidor, URL, formulario
- Levantar estado y evitar duplicarlo
- Estado derivado: calcular en vez de guardar
- Guardar filtros y pestañas en la URL
- Máquinas de estado para flujos con pasos

#### Frameworks y herramientas

- **Zustand** — Store global mínimo. *Te ayuda en: compartir estado entre componentes lejanos, incluso entre una escena 3D y la interfaz HTML*
- **Jotai** — Estado en átomos. *Te ayuda en: estados pequeños e independientes*
- **Redux Toolkit** — Store estructurado y predecible. *Te ayuda en: aplicaciones grandes con equipos numerosos*
- **XState** — Máquinas de estado. *Te ayuda en: flujos complejos: asistentes por pasos, procesos con aprobación*
- **nuqs** — Estado sincronizado con la URL. *Te ayuda en: filtros y vistas que se pueden compartir por enlace*

#### Tips de calidad visual

- Guarda en la URL todo lo que alguien querría compartir: filtros, pestaña, elemento seleccionado.
- Un estado bien modelado elimina combinaciones imposibles (cargando y con error a la vez) y con ellas los parpadeos.

- **Qué hace UI con este tema:** Diseña la representación visual de cada estado global: sesión, tema, notificaciones.
- **Qué hace UX con este tema:** Define qué debe recordarse entre visitas y qué debe reiniciarse.

### 5.7 Datos del servidor

**En simple:** Es la capa que trae la información del backend, la guarda un rato para no pedirla dos veces y la refresca cuando cambia.

**En técnico:** *Server state*: caché, revalidación, actualizaciones optimistas, paginación y sincronización en segundo plano.

#### Qué debes dominar

- Consultas, mutaciones e invalidación de caché
- Paginación y scroll infinito
- Actualización optimista: mostrar el cambio antes de la confirmación
- Precarga de datos al pasar el cursor
- Reintentos y manejo de errores

#### Frameworks y herramientas

- **TanStack Query** — Caché y sincronización de datos del servidor. *Te ayuda en: eliminar la lógica manual de carga y refresco*
- **SWR** — Alternativa ligera. *Te ayuda en: casos simples de lectura*
- **Server Components de React** — Traen datos en el servidor. *Te ayuda en: enviar menos JavaScript y cargar más rápido*
- **tRPC / GraphQL** — Contratos tipados con el backend. *Te ayuda en: pedir exactamente lo que la pantalla necesita*

#### Tips de calidad visual

- Muestra el dato guardado de inmediato y refresca en segundo plano: la aplicación se siente instantánea.
- Las actualizaciones optimistas hacen que cada clic responda al instante.
- Indica siempre la frescura del dato cuando importa: 'Actualizado hace 5 min'.

- **Qué hace UI con este tema:** Diseña indicadores discretos de sincronización y de dato desactualizado.
- **Qué hace UX con este tema:** Decide qué tan fresco debe ser cada dato: el inventario al minuto, el reporte mensual una vez al día.

### 5.8 Formularios y validación

**En simple:** Los formularios son donde la persona le entrega datos al sistema. Hacerlos bien es que sean cortos, claros y que avisen el error justo cuando ocurre.

**En técnico:** Gestión de formularios: componentes controlados y no controlados, validación con esquemas, mensajes accesibles, envío asíncrono.

#### Qué debes dominar

- Validación en cliente y en servidor con el mismo esquema
- Mensajes de error junto al campo
- Formularios por pasos y guardado de borrador
- Máscaras y formatos: moneda, teléfono, documento
- Carga de archivos con progreso

#### Frameworks y herramientas

- **React Hook Form** — Formularios con buen rendimiento. *Te ayuda en: manejar muchos campos sin lentitud*
- **Zod** — Esquemas de validación. *Te ayuda en: una sola definición de reglas para front y back*
- **TanStack Form / Conform** — Alternativas tipadas. *Te ayuda en: formularios integrados con acciones de servidor*

#### Tips de calidad visual

- Etiqueta siempre visible encima del campo; el texto de ejemplo dentro del campo no la reemplaza.
- Un campo por fila en celular; agrupa en secciones con título cuando pasan de siete.
- Valida al salir del campo, no mientras la persona escribe.
- El botón principal dice la acción concreta: 'Guardar cambios', no 'Enviar'.

- **Qué hace UI con este tema:** Diseña campos, estados de error y de éxito, y la agrupación visual.
- **Qué hace UX con este tema:** Elimina campos innecesarios, ordena de lo fácil a lo difícil y redacta ayudas y errores.

> **Ejemplo real:** Un formulario de vinculación de cliente pasa de 23 campos en una página a 3 pasos de 6 campos con barra de avance. Los abandonos bajan porque cada paso parece corto.

## 6. Fase 4 — Paneles, widgets y dashboards

**Intermedio → Avanzado · 6–8 semanas**

**Objetivo:** construir producto de verdad: un panel administrativo completo, piezas que se incrustan en otros sitios, tablas con miles de filas y gráficos que se entienden.

**Proyecto de práctica:** un panel administrativo con marca propia, roles de usuario, un tablero de indicadores y un widget que se pueda pegar en cualquier sitio web.

### 6.1 Construir un panel administrativo

**En simple:** Un panel es la oficina digital del negocio: un menú para moverse, listados para ver, formularios para cambiar y un tablero para entender cómo va todo.

**En técnico:** Aplicación tipo *admin/back-office*: *app shell* (navegación lateral y barra superior), vistas CRUD, permisos, búsqueda global y configuración.

#### Qué debes dominar

- App shell: menú lateral, encabezado, migas de pan
- Patrón listado → detalle → edición
- Búsqueda global y paleta de comandos (Ctrl+K)
- Filtros, orden y vistas guardadas
- Notificaciones y registro de actividad
- Configuración, perfil y tema
- Arquitectura de carpetas por funcionalidad (*feature folders*)

#### Frameworks y herramientas

- **Next.js + shadcn/ui** — Base de un panel a medida. *Te ayuda en: control total del diseño y la marca*
- **Refine / React Admin** — Frameworks de paneles CRUD. *Te ayuda en: levantar un back-office en días conectándolo a una API*
- **Tremor** — Componentes de tablero. *Te ayuda en: indicadores y gráficos con buen diseño de fábrica*
- **Retool / Appsmith** — Paneles internos low-code. *Te ayuda en: herramientas internas donde la marca no importa*
- **cmdk** — Paleta de comandos. *Te ayuda en: navegación rápida por teclado*

#### Tips de calidad visual

- Máximo 7 entradas en el menú principal; agrupa el resto.
- Mantén la misma posición para las mismas cosas en todas las pantallas: título arriba a la izquierda, acción principal arriba a la derecha.
- Fondo neutro y tarjetas con borde sutil: el contenido es el protagonista.
- Densidad a medida: los operativos prefieren mucha información por pantalla; los directivos, poca y grande.

- **Qué hace UI con este tema:** Diseña el app shell, las plantillas de pantalla (listado, detalle, formulario, tablero) y la densidad visual.
- **Qué hace UX con este tema:** Define la navegación a partir de las tareas de cada rol y elimina lo que cada rol no necesita ver.

### 6.2 Widgets: construirlos, publicarlos e incrustarlos

**En simple:** Un widget es una pieza pequeña y autónoma (un chat, un cotizador, un indicador) que se puede pegar dentro de otra página, incluso de un sitio que no es tuyo.

**En técnico:** Componente embebible distribuido como *script*, *iframe* o Web Component, con estilos aislados (Shadow DOM) y comunicación mediante `postMessage`.

#### Qué debes dominar

- Tres formas de incrustar: iframe, script que inyecta, Web Component
- Aislar estilos con Shadow DOM para no chocar con el sitio anfitrión
- Empaquetar en un solo archivo liviano
- Publicarlo: subirlo a un CDN con versión y caché
- Configuración por atributos (color, idioma, cliente)
- Comunicación segura entre widget y página anfitriona
- Widgets dentro de un tablero: tamaño, arrastre y reordenamiento

#### Frameworks y herramientas

- **Web Components + Lit** — Componentes nativos del navegador. *Te ayuda en: un widget que funciona en cualquier sitio, con o sin framework*
- **Vite (modo librería)** — Empaqueta el widget en un archivo. *Te ayuda en: generar el `widget.js` que el cliente pega*
- **Cloudflare / Vercel / CDN** — Alojan y distribuyen el archivo. *Te ayuda en: subir el widget y servirlo rápido en todo el mundo*
- **iframe + postMessage** — Aislamiento total. *Te ayuda en: widgets con datos sensibles o inicio de sesión*
- **react-grid-layout / dnd-kit** — Cuadrículas arrastrables. *Te ayuda en: tableros donde el usuario acomoda sus widgets*

#### Tips de calidad visual

- El widget debe pesar poco y cargar sin frenar la página anfitriona (carga diferida).
- Permite que herede o reciba el color de marca del cliente; un widget con otra identidad se ve como un parche.
- Diseña sus tres tamaños: botón cerrado, tarjeta compacta y vista expandida.
- En tableros, todos los widgets comparten encabezado, radio y espaciado interno.

- **Qué hace UI con este tema:** Diseña el widget en sus tamaños y estados, y el mecanismo de tematización por cliente.
- **Qué hace UX con este tema:** Define qué resuelve el widget en 10 segundos y cuál es su única acción principal.

### 6.3 Tablas y listados de datos

**En simple:** Las tablas son la herramienta de trabajo diario en un panel: muchas filas que hay que poder ordenar, filtrar y recorrer rápido.

**En técnico:** *Data grid*: ordenamiento, filtrado, paginación en servidor, virtualización de filas, columnas configurables y edición en línea.

#### Qué debes dominar

- Orden, filtro y paginación del lado del servidor
- Virtualización para miles de filas
- Columnas fijas, redimensionables y ocultables
- Selección múltiple y acciones en lote
- Exportación a Excel/CSV
- Versión en tarjetas para celular

#### Frameworks y herramientas

- **TanStack Table** — Lógica de tablas sin estilos. *Te ayuda en: tablas a medida con tu diseño*
- **AG Grid** — Data grid empresarial. *Te ayuda en: hojas tipo Excel con edición, agrupación y pivotes*
- **TanStack Virtual** — Virtualización. *Te ayuda en: listas enormes sin lentitud*

#### Tips de calidad visual

- Números alineados a la derecha y con cifras tabulares (`font-variant-numeric: tabular-nums`); texto a la izquierda.
- Elimina líneas verticales y usa separadores horizontales suaves.
- Encabezado fijo al desplazarse y fila resaltada al pasar el cursor.
- Estados con etiqueta de color (*badge*), no con texto plano.

- **Qué hace UI con este tema:** Diseña densidad, alineación, estados de fila y la versión móvil.
- **Qué hace UX con este tema:** Decide qué columnas van por defecto según la tarea y qué filtros son los más usados.

### 6.4 Gráficos y visualización de datos

**En simple:** Un buen gráfico responde una pregunta de un vistazo: ¿vamos mejor o peor?, ¿quién vende más?, ¿dónde está el problema?

**En técnico:** Visualización de datos: elección del tipo de gráfico según la relación (comparación, tendencia, composición, distribución), codificación visual y accesibilidad.

#### Qué debes dominar

- Elegir el gráfico según la pregunta
- Tarjetas de indicador (KPI) con comparación y tendencia
- Ejes, escalas y por qué las barras empiezan en cero
- Color con significado y paletas accesibles
- Interacción: tooltip, filtros cruzados, zoom
- Tableros: orden de lectura y agrupación

#### Frameworks y herramientas

- **Recharts** — Gráficos para React. *Te ayuda en: tableros estándar rápido*
- **Apache ECharts** — Gráficos potentes y configurables. *Te ayuda en: grandes volúmenes y gráficos complejos*
- **visx / D3** — Piezas de bajo nivel. *Te ayuda en: visualizaciones a medida*
- **Tremor** — Componentes de tablero listos. *Te ayuda en: KPIs y gráficos coherentes sin diseñar cada uno*

#### Tips de calidad visual

- Un gráfico, un mensaje. Ponlo en el título: 'Las ventas subieron 12 % frente a marzo'.
- Quita todo lo que no informa: bordes, fondos, cuadrículas pesadas, efectos 3D.
- Un color para lo normal y otro para lo que se quiere destacar.
- Ordena un tablero de arriba abajo: indicadores, tendencias, detalle.

- **Qué hace UI con este tema:** Define la paleta de datos, el estilo de ejes y tarjetas, y la composición del tablero.
- **Qué hace UX con este tema:** Parte de las decisiones que toma la persona con esos datos y descarta lo que no lleva a una decisión.

### 6.5 Autenticación, roles y permisos

**En simple:** Es controlar quién entra y qué puede ver o hacer cada persona dentro del sistema.

**En técnico:** Autenticación (identidad) y autorización (permisos): sesiones, tokens, OAuth, control de acceso por roles (RBAC) y protección de rutas.

#### Qué debes dominar

- Flujos: inicio de sesión, registro, recuperación, verificación
- Sesiones con cookies seguras frente a tokens
- Inicio de sesión con Google o Microsoft (OAuth, SSO)
- Roles y permisos reflejados en la interfaz
- Regla clave: el front oculta, el backend protege

#### Frameworks y herramientas

- **Clerk / Auth0** — Autenticación como servicio. *Te ayuda en: tener inicio de sesión completo sin construirlo*
- **Auth.js / Better Auth** — Autenticación en tu propia aplicación. *Te ayuda en: control total de usuarios y sesiones*
- **Supabase Auth** — Autenticación integrada con base de datos. *Te ayuda en: proyectos que ya usan Supabase*

#### Tips de calidad visual

- La pantalla de inicio de sesión es la primera impresión: merece el mismo cuidado que la página comercial.
- No muestres botones que el rol no puede usar; si deben verse, explica por qué están deshabilitados.

- **Qué hace UI con este tema:** Diseña las pantallas de acceso y cómo se ve la interfaz para cada rol.
- **Qué hace UX con este tema:** Define la matriz de roles: qué ve y qué hace cada uno, y los flujos de recuperación.

> **Ejemplo real:** Cada integrante ve sus tareas; el director ve las de todo el equipo; quien solo audita no ve el menú de edición. Una sola aplicación, tres experiencias.

### 6.6 Tiempo real

**En simple:** Que la pantalla se actualice sola cuando algo cambia, sin tener que recargar.

**En técnico:** Comunicación en tiempo real: WebSockets (bidireccional), Server-Sent Events (servidor a cliente), *polling*, y streaming de respuestas.

#### Qué debes dominar

- Polling, SSE y WebSocket: cuándo usar cada uno
- Reconexión y estado de conexión
- Presencia: quién está conectado
- Streaming de texto generado por IA
- Notificaciones en vivo

#### Frameworks y herramientas

- **Server-Sent Events** — Flujo del servidor al navegador. *Te ayuda en: progreso de tareas y respuestas de agentes de IA*
- **WebSocket / Socket.IO** — Canal de ida y vuelta. *Te ayuda en: chat y colaboración*
- **Supabase Realtime / Pusher / Ably** — Tiempo real como servicio. *Te ayuda en: no operar tu propia infraestructura*
- **Liveblocks / Yjs** — Colaboración simultánea. *Te ayuda en: edición compartida tipo Figma*

#### Tips de calidad visual

- Anima suavemente la entrada de datos nuevos; un número que cambia de golpe pasa desapercibido.
- Muestra el estado de conexión de forma discreta: un punto verde 'En vivo'.

- **Qué hace UI con este tema:** Diseña indicadores de actividad en vivo y la transición de los datos que cambian.
- **Qué hace UX con este tema:** Define qué cambios merecen interrumpir (notificación) y cuáles solo deben actualizarse en silencio.

### 6.7 Estados de interfaz, microtextos e idiomas

**En simple:** Son los momentos que nadie diseña y todos ven: cuando no hay datos, cuando algo falla, cuando todo salió bien. Y las palabras exactas que se usan en cada uno.

**En técnico:** Estados de interfaz (vacío, carga, error, éxito, parcial), *microcopy*, internacionalización (i18n) y localización de formatos.

#### Qué debes dominar

- Estado vacío con llamado a la acción
- Carga: skeletons y progreso
- Errores recuperables y página 404
- Confirmaciones y notificaciones breves (*toasts*)
- Acciones destructivas: confirmar o permitir deshacer
- Traducciones, plurales y formatos de fecha y moneda por país

#### Frameworks y herramientas

- **Sonner** — Notificaciones breves. *Te ayuda en: confirmar acciones sin interrumpir*
- **next-intl / i18next** — Traducciones. *Te ayuda en: ofrecer el producto en varios idiomas*
- **API Intl del navegador** — Formatos locales. *Te ayuda en: pesos colombianos, fechas y números bien escritos*

#### Tips de calidad visual

- El estado vacío es una oportunidad: explica para qué sirve la pantalla y ofrece el primer paso.
- Prefiere 'Deshacer' a '¿Está seguro?': es más rápido y más amable.
- Tono consistente en todos los textos: mismo tratamiento, mismas palabras para las mismas cosas.

- **Qué hace UI con este tema:** Diseña ilustraciones, íconos y composición de cada estado.
- **Qué hace UX con este tema:** Escribe los microtextos y define cómo se recupera la persona de cada situación.

## 7. Fase 5 — Movimiento y 3D

**Avanzado · 6–8 semanas**

**Objetivo:** usar animación para explicar y guiar, y construir escenas tridimensionales interactivas que convivan con interfaces normales.

**Proyecto de práctica:** una escena 3D sencilla (un cuarto con tres objetos) donde al hacer clic en un objeto la cámara se acerque y aparezca un panel HTML con información.

### 7.1 Animación y microinteracciones

**En simple:** El movimiento bien usado explica: de dónde viene algo, a dónde fue, qué acaba de cambiar. Mal usado, solo distrae.

**En técnico:** *Motion design* de interfaz: transiciones, curvas de aceleración (*easing*), duración, coreografía, animación de layout y transiciones entre vistas.

#### Qué debes dominar

- Transiciones y animaciones CSS
- Duraciones: 150–250 ms para elementos pequeños, 300–500 ms para cambios grandes
- Curvas: salida suave para lo que entra, entrada suave para lo que sale
- Animar solo `transform` y `opacity`
- Animación de entrada, salida y de layout
- View Transitions API
- Animación ligada al scroll
- Movimiento reducido para quien lo pide

#### Frameworks y herramientas

- **Motion (antes Framer Motion)** — Animación declarativa para React. *Te ayuda en: entradas, salidas, gestos y cambios de layout*
- **GSAP** — Líneas de tiempo complejas. *Te ayuda en: secuencias coreografiadas y scroll narrativo*
- **View Transitions API** — Transición nativa entre vistas. *Te ayuda en: pasar de una pantalla a otra con continuidad*
- **Lottie / Rive** — Animaciones vectoriales diseñadas. *Te ayuda en: ilustraciones animadas y estados interactivos*
- **Lenis** — Scroll suavizado. *Te ayuda en: sitios narrativos*

#### Tips de calidad visual

- Toda animación debe poder justificarse con una frase: 'muestra que el panel sale de esta tarjeta'.
- Usa dos o tres duraciones y una o dos curvas en todo el producto, como tokens.
- Escalona la entrada de una lista con 30–50 ms entre elementos; se percibe orden.
- Si dudas, hazla más corta.

- **Qué hace UI con este tema:** Define los tokens de movimiento (duraciones, curvas) y la coreografía de las transiciones clave.
- **Qué hace UX con este tema:** Usa el movimiento para mantener la orientación: que la persona nunca se pregunte '¿dónde quedé?'.

> **Ejemplo real:** Al abrir el detalle de un proyecto, la tarjeta se expande hasta convertirse en la página. Al cerrar, regresa a su lugar. La persona entiende sin pensar que es el mismo objeto.

### 7.2 Fundamentos de 3D en la web

**En simple:** Una escena 3D es como un set de grabación: hay objetos, luces y una cámara. El navegador dibuja lo que la cámara ve, muchas veces por segundo.

**En técnico:** Gráficos 3D en tiempo real con WebGL/WebGPU mediante Three.js: escena, cámara, renderizador, mallas (geometría + material), luces, sombras y ciclo de animación.

#### Qué debes dominar

- Escena, cámara y renderizador
- Geometrías, materiales y texturas
- Luces: ambiente, direccional, puntual; sombras
- Sistema de coordenadas, posición, rotación, escala
- Ciclo de render y animación por cuadro
- Raycasting: detectar sobre qué objeto se hizo clic
- Controles de cámara

#### Frameworks y herramientas

- **Three.js** — Librería 3D para la web. *Te ayuda en: crear y animar escenas sin programar la tarjeta gráfica directamente*
- **Spline** — Editor 3D visual que exporta a web. *Te ayuda en: prototipos y escenas sencillas sin código*
- **Three.js Journey (curso)** — Formación paso a paso. *Te ayuda en: aprender 3D web con orden*

#### Tips de calidad visual

- La iluminación hace el 80 % del acabado: una luz principal, una de relleno suave y un entorno.
- Paleta corta y materiales mates se ven más elegantes que brillos y colores saturados.
- Bordes ligeramente redondeados en los objetos; las aristas perfectas se ven artificiales.

- **Qué hace UI con este tema:** Define la dirección de arte de la escena: paleta, materiales, estilo (realista, *low-poly*, isométrico), iluminación.
- **Qué hace UX con este tema:** Define qué se puede hacer en la escena y cómo se descubre: qué es clicable y cómo se nota.

### 7.3 React Three Fiber y su ecosistema

**En simple:** Es la forma de construir escenas 3D con las mismas piezas de React: un escritorio, una lámpara o un personaje son componentes.

**En técnico:** React Three Fiber (R3F) es un renderizador de React para Three.js; drei aporta utilidades (cámaras, controles, carga de modelos, HTML dentro de la escena).

#### Qué debes dominar

- Canvas, mallas y luces como JSX
- useFrame para animar por cuadro
- Eventos de puntero sobre objetos 3D
- drei: OrbitControls, CameraControls, Environment, Html, Text, useGLTF
- Compartir estado entre la escena y la interfaz
- Carga diferida con Suspense

#### Frameworks y herramientas

- **React Three Fiber** — Three.js declarativo en React. *Te ayuda en: integrar 3D con el resto de la aplicación*
- **drei** — Colección de utilidades listas. *Te ayuda en: cámaras, controles, etiquetas y carga de modelos sin reinventar*
- **Zustand** — Estado compartido. *Te ayuda en: que un clic en la escena abra un panel HTML y viceversa*
- **react-three-rapier** — Física. *Te ayuda en: objetos que caen, chocan o se arrastran*
- **react-postprocessing** — Efectos de imagen. *Te ayuda en: resplandor, profundidad de campo, viñeta*
- **Leva** — Panel de ajustes en vivo. *Te ayuda en: afinar luces y posiciones sin recompilar*

#### Tips de calidad visual

- Anima la cámara con interpolación suave; los cortes bruscos desorientan.
- Usa etiquetas HTML ancladas a objetos 3D para el texto: se lee nítido a cualquier tamaño.
- Resalta lo interactivo al pasar el cursor (contorno, leve elevación, cursor de mano).

- **Qué hace UI con este tema:** Diseña las etiquetas, los estados de selección y cómo se integra visualmente la escena con los paneles 2D.
- **Qué hace UX con este tema:** Define el recorrido: vista general, acercamiento, detalle y regreso; y una alternativa sin 3D.

> **Ejemplo real:** En una oficina virtual cada escritorio es un componente `<Estacion agente="entrada" />`. Al hacer clic, se actualiza el estado compartido, la cámara vuela hacia allí y la interfaz HTML muestra el panel de ese agente.

### 7.4 Modelos y recursos 3D

**En simple:** Los objetos 3D se fabrican en programas de modelado y luego se preparan para que pesen poco y carguen rápido en la web.

**En técnico:** *Pipeline* de recursos: modelado, texturizado, exportación a glTF/GLB, compresión (Draco, Meshopt, KTX2) y horneado de luces (*baking*).

#### Qué debes dominar

- Formato glTF/GLB
- Presupuesto de polígonos y texturas
- Compresión de geometría y texturas
- Horneado de iluminación
- Convertir modelos en componentes

#### Frameworks y herramientas

- **Blender** — Modelado 3D gratuito. *Te ayuda en: crear o ajustar los objetos de la escena*
- **gltfjsx** — Convierte un modelo en componente de React. *Te ayuda en: manipular cada parte del modelo desde el código*
- **glTF Transform** — Optimiza y comprime modelos. *Te ayuda en: bajar el peso de megas a kilobytes*
- **Poly Haven / Sketchfab / Kenney** — Bibliotecas de modelos y entornos. *Te ayuda en: no modelar todo desde cero (revisa la licencia)*

#### Tips de calidad visual

- Mantén un solo estilo: no mezcles un modelo realista con uno caricaturesco.
- Hornea las sombras en la textura cuando la escena es estática: se ve mejor y rinde más.
- Menos objetos y mejor elegidos; una escena saturada compite con la información.

- **Qué hace UI con este tema:** Define el estilo de los modelos y revisa su coherencia con la marca.
- **Qué hace UX con este tema:** Verifica que los objetos comuniquen su función: una pantalla parece pantalla, una puerta parece salida.

> **Ejemplo real:** Una oficina *low-poly* de 2 MB carga en segundos en un celular; la versión realista de 40 MB se ve mejor en una captura, pero nadie espera a que cargue.

### 7.5 Rendimiento e integración de 3D con interfaz

**En simple:** El 3D exige mucho al equipo. El reto es que se mueva fluido en un celular promedio y que conviva con textos, tablas y botones normales.

**En técnico:** Optimización de render: *draw calls*, instanciado, nivel de detalle (LOD), render bajo demanda, límite de resolución (DPR) y capas HTML sobre el canvas.

#### Qué debes dominar

- Medir cuadros por segundo y draw calls
- Instanciado para objetos repetidos
- Render bajo demanda cuando nada se mueve
- Limitar la resolución en pantallas densas
- Carga diferida y pantalla de carga
- Alternativa para equipos sin soporte o con movimiento reducido
- Capas: escena al fondo, interfaz HTML encima

#### Frameworks y herramientas

- **r3f-perf / stats** — Monitor de rendimiento. *Te ayuda en: saber qué está costando cada cuadro*
- **drei: PerformanceMonitor, Instances, Detailed** — Utilidades de optimización. *Te ayuda en: adaptar la calidad al equipo*
- **Spector.js** — Inspección de llamadas gráficas. *Te ayuda en: diagnosticar cuellos de botella*

#### Tips de calidad visual

- Fluidez por encima de detalle: 60 cuadros por segundo con gráficos simples se percibe como más calidad.
- Diseña la pantalla de carga con la marca; es parte de la experiencia.
- El texto importante va en HTML, nunca dentro de la textura 3D.

- **Qué hace UI con este tema:** Diseña la pantalla de carga, los niveles de calidad y la capa de interfaz sobre la escena.
- **Qué hace UX con este tema:** Decide cuándo el 3D aporta y cuándo estorba, y garantiza que toda tarea se pueda completar sin él.

> **Ejemplo real:** Si el equipo del gerente es antiguo, la aplicación lo detecta y muestra un mapa 2D de la oficina con los mismos accesos. La presentación nunca depende de la tarjeta gráfica.

## 8. Fase 6 — Calidad profesional

**Avanzado · 4–6 semanas**

**Objetivo:** garantizar que lo construido sea rápido, no se rompa con cada cambio, sea seguro y se encuentre en buscadores.

**Proyecto de práctica:** tomar un proyecto anterior y llevarlo a más de 90 puntos en Lighthouse, con pruebas automáticas de sus tres flujos principales.

### 8.1 Rendimiento web

**En simple:** Qué tan rápido aparece la página, qué tan rápido responde al tocarla y qué tan estable se mantiene mientras carga.

**En técnico:** Core Web Vitals: LCP (aparición del contenido principal, bueno bajo 2,5 s), INP (respuesta a la interacción, bueno bajo 200 ms) y CLS (estabilidad visual, bueno bajo 0,1).

#### Qué debes dominar

- Medir antes de optimizar
- Imágenes: formato, tamaño y carga diferida
- Fuentes: precarga y `font-display`
- División de código y carga bajo demanda
- Reducir JavaScript enviado al cliente
- Caché y CDN
- Evitar trabajo pesado en el hilo principal

#### Frameworks y herramientas

- **Lighthouse / PageSpeed Insights** — Medición de laboratorio y de usuarios reales. *Te ayuda en: saber dónde estás y qué corregir primero*
- **Analizador de paquetes (bundle analyzer)** — Muestra qué pesa en tu JavaScript. *Te ayuda en: encontrar la librería que infla la aplicación*
- **Vercel Speed Insights / web-vitals** — Métricas reales de tus usuarios. *Te ayuda en: vigilar el rendimiento después de publicar*
- **React Compiler** — Optimiza renderizados automáticamente. *Te ayuda en: menos optimización manual*

#### Tips de calidad visual

- La velocidad es calidad visual: nada se ve bien si llega tarde o salta.
- Reserva el espacio de imágenes, anuncios y bloques que cargan después.
- Carga primero lo visible en pantalla y el resto cuando se necesite.

- **Qué hace UI con este tema:** Entrega imágenes y recursos optimizados y evita diseños que exijan recursos muy pesados.
- **Qué hace UX con este tema:** Prioriza qué debe verse primero y diseña la percepción de velocidad (skeletons, carga progresiva).

> **Ejemplo real:** Una landing con una foto de 4 MB tarda 6 segundos en un celular. En AVIF, con el tamaño correcto, pesa 180 KB y aparece en 1,5 segundos. Mismo diseño, otra impresión.

### 8.2 Pruebas

**En simple:** Son robots que revisan por ti que todo siga funcionando cada vez que cambias algo.

**En técnico:** Pruebas automatizadas: unitarias, de componentes, de integración, de extremo a extremo (E2E) y de regresión visual.

#### Qué debes dominar

- Qué probar y qué no
- Pruebas unitarias de lógica
- Pruebas de componentes como los usa una persona
- Pruebas E2E de los flujos críticos
- Regresión visual: comparar capturas
- Pruebas de accesibilidad automáticas

#### Frameworks y herramientas

- **Vitest** — Pruebas unitarias rápidas. *Te ayuda en: verificar funciones y lógica*
- **Testing Library** — Pruebas centradas en el usuario. *Te ayuda en: probar componentes por lo que se ve y se hace*
- **Playwright** — Pruebas E2E en navegadores reales. *Te ayuda en: simular a una persona recorriendo el flujo completo*
- **Storybook + Chromatic** — Catálogo y regresión visual. *Te ayuda en: detectar cambios visuales no intencionales*

#### Tips de calidad visual

- La regresión visual protege el acabado: te avisa cuando un cambio movió dos píxeles en otra pantalla.
- Documenta cada componente con todos sus estados en Storybook; es el control de calidad del sistema de diseño.

- **Qué hace UI con este tema:** Revisa y aprueba las diferencias visuales detectadas.
- **Qué hace UX con este tema:** Define los flujos críticos que no pueden fallar y sus criterios de aceptación.

### 8.3 Seguridad en el front

**En simple:** Cuidar que nadie pueda usar tu interfaz para robar datos, suplantar usuarios o ejecutar código malicioso.

**En técnico:** Seguridad del lado del cliente: XSS, CSRF, política de seguridad de contenido (CSP), manejo de secretos, cookies seguras y dependencias.

#### Qué debes dominar

- Nunca confiar en datos del usuario: escapar y sanitizar
- Los secretos no viven en el front
- Cookies HttpOnly, Secure y SameSite
- Cabeceras de seguridad y CSP
- Auditar dependencias
- Validar siempre también en el servidor

#### Frameworks y herramientas

- **npm audit / Dependabot / Socket** — Revisan dependencias vulnerables. *Te ayuda en: enterarte de riesgos antes que un atacante*
- **DOMPurify** — Limpia HTML no confiable. *Te ayuda en: mostrar contenido externo sin riesgo*
- **OWASP Top 10** — Lista de riesgos más comunes. *Te ayuda en: tener una guía de revisión*

#### Tips de calidad visual

- Los avisos de seguridad también se diseñan: claros, tranquilos y con el siguiente paso.
- Enmascara datos sensibles por defecto (documento, cuenta) con opción de mostrarlos.

- **Qué hace UI con este tema:** Diseña patrones de datos sensibles, avisos de sesión y confirmaciones.
- **Qué hace UX con este tema:** Equilibra seguridad y fricción: protege sin volver cada tarea un trámite.

> **Ejemplo real:** Una clave de API puesta en el código del navegador puede verla cualquiera. La llamada se mueve a una ruta del servidor y el front solo recibe el resultado.

### 8.4 SEO y presencia

**En simple:** Que Google, las redes sociales y los asistentes de IA entiendan tu página y la muestren bien.

**En técnico:** Optimización para buscadores: renderizado en servidor, metadatos, datos estructurados (schema.org), sitemap, URLs limpias y rendimiento.

#### Qué debes dominar

- Títulos y descripciones únicos por página
- Open Graph: cómo se ve el enlace al compartirlo
- Datos estructurados
- Sitemap y robots
- Contenido renderizado en servidor
- Velocidad como factor de posicionamiento

#### Frameworks y herramientas

- **Next.js Metadata API** — Metadatos por ruta. *Te ayuda en: controlar título, descripción e imagen de cada página*
- **Google Search Console** — Estado de tu sitio en Google. *Te ayuda en: ver cómo te encuentran y qué falla*
- **Astro** — Sitios de contenido muy rápidos. *Te ayuda en: blogs y landing pages bien posicionados*

#### Tips de calidad visual

- Diseña la imagen de vista previa para compartir: es el primer contacto visual con muchas personas.
- Favicon e íconos de aplicación en todos los tamaños.

- **Qué hace UI con este tema:** Diseña las imágenes de vista previa y los íconos del sitio.
- **Qué hace UX con este tema:** Estructura el contenido según lo que la gente busca y con sus propias palabras.

## 9. Fase 7 — Nivel experto

**Experto · Continuo**

**Objetivo:** tomar decisiones de arquitectura, sostener productos grandes en el tiempo, liderar la calidad de un equipo y construir interfaces para sistemas de inteligencia artificial.

**Proyecto de práctica:** el proyecto final de este pensum: un front que interactúa con una oficina 3D de agentes de IA.

### 9.1 Arquitectura de frontend

**En simple:** Es decidir cómo se organiza el código para que el proyecto pueda crecer durante años sin volverse un enredo.

**En técnico:** Arquitectura de aplicación: modularidad por dominio, límites entre capas, monorepos, micro-frontends, estrategias de renderizado y sistemas de diseño a escala.

#### Qué debes dominar

- Organización por funcionalidad y límites entre módulos
- Elegir estrategia de renderizado por página: estático, servidor, cliente
- Monorepo: varias aplicaciones y paquetes compartidos
- Micro-frontends: cuándo sí y cuándo no
- Sistema de diseño como paquete versionado
- Registro de decisiones de arquitectura (ADR)
- Deuda técnica y migraciones graduales

#### Frameworks y herramientas

- **Turborepo / Nx** — Gestión de monorepos. *Te ayuda en: compartir componentes y tokens entre el panel, el sitio y los widgets*
- **Module Federation** — Micro-frontends. *Te ayuda en: equipos independientes sobre un mismo producto*
- **Feature-Sliced Design** — Convención de estructura. *Te ayuda en: orden predecible en proyectos grandes*
- **Changesets** — Versionado de paquetes. *Te ayuda en: publicar el sistema de diseño con control*

#### Tips de calidad visual

- La consistencia visual a escala no se logra revisando pantallas: se logra con un sistema de diseño compartido y obligatorio.
- Un paquete de interfaz único para todos los productos hace que cada mejora se multiplique.

- **Qué hace UI con este tema:** Gobierna el sistema de diseño: aprueba componentes nuevos y evita duplicados.
- **Qué hace UX con este tema:** Mantiene patrones de experiencia coherentes entre productos distintos de la misma empresa.

> **Ejemplo real:** Una agencia mantiene en un monorepo el paquete `ui` (componentes y tokens) y lo usan el panel de clientes, el sitio comercial y el widget. Un ajuste al botón llega a los tres.

### 9.2 Herramientas de construcción

**En simple:** Son las máquinas que toman tu código y lo convierten en archivos pequeños y rápidos que el navegador entiende.

**En técnico:** *Tooling*: empaquetadores, transpiladores, *tree shaking*, división de código, *linters* y entornos de ejecución.

#### Qué debes dominar

- Qué hace un empaquetador
- Desarrollo con recarga instantánea
- Tree shaking y división de código
- Linting, formato y revisión de tipos automáticos
- Entornos: desarrollo, pruebas, producción

#### Frameworks y herramientas

- **Vite** — Empaquetador y servidor de desarrollo. *Te ayuda en: proyectos sin framework completo y librerías*
- **Turbopack** — Empaquetador de Next.js. *Te ayuda en: compilación rápida en proyectos grandes*
- **Biome / ESLint** — Calidad de código automática. *Te ayuda en: detectar errores y mantener el estilo*
- **Bun** — Entorno de ejecución y gestor rápido. *Te ayuda en: scripts y herramientas más veloces*

#### Tips de calidad visual

- Automatiza la revisión de formato, tipos y pruebas antes de cada commit: los descuidos no llegan a producción.
- Vigila el tamaño del paquete en cada cambio.

- **Qué hace UI con este tema:** Su proceso de exportación de recursos (íconos, imágenes) se integra a la construcción automática.
- **Qué hace UX con este tema:** Se beneficia de entornos de vista previa para probar con usuarios antes de publicar.

> **Ejemplo real:** Un script convierte todos los SVG de Figma en componentes de ícono al compilar. El diseñador agrega un ícono y aparece disponible en el código sin pasos manuales.

### 9.3 Despliegue, integración continua y observabilidad

**En simple:** Es el camino automático desde tu computador hasta internet, y los sensores que te avisan si algo falla cuando ya hay gente usándolo.

**En técnico:** CI/CD: integración y despliegue continuos, entornos de vista previa, CDN y *edge*, monitoreo de errores, analítica y *feature flags*.

#### Qué debes dominar

- Despliegue automático por cada cambio
- Vista previa por rama
- Variables de entorno por ambiente
- Monitoreo de errores y de rendimiento real
- Analítica de producto
- Activar funciones por grupos (feature flags)
- Reversión rápida

#### Frameworks y herramientas

- **Vercel / Netlify / Cloudflare** — Alojamiento y despliegue. *Te ayuda en: publicar con un push y tener una vista previa por cada cambio*
- **GitHub Actions** — Automatización. *Te ayuda en: correr pruebas y validaciones antes de publicar*
- **Sentry** — Monitoreo de errores. *Te ayuda en: enterarte del fallo con contexto antes de que te llamen*
- **PostHog** — Analítica, grabaciones y feature flags. *Te ayuda en: ver cómo se usa el producto y lanzar gradualmente*

#### Tips de calidad visual

- Usa las vistas previas para la revisión de diseño: el diseñador aprueba sobre la versión real, no sobre capturas.
- Vigila los errores visuales en producción igual que los de lógica.

- **Qué hace UI con este tema:** Revisa cada vista previa contra el diseño antes de aprobar.
- **Qué hace UX con este tema:** Usa analítica y grabaciones para descubrir dónde abandona la gente y proponer mejoras.

> **Ejemplo real:** Cada cambio genera un enlace de prueba que se le envía al cliente. El cliente aprueba sobre algo real y la publicación final es un clic.

### 9.4 Frontend para IA y agentes

**En simple:** Es diseñar pantallas para sistemas que piensan paso a paso: mostrar qué está haciendo el agente, dejar que la persona lo corrija y presentar sus resultados con claridad.

**En técnico:** Interfaces para LLM y agentes: streaming de tokens, renderizado de llamadas a herramientas (*tool calls*), *human-in-the-loop*, interfaz generativa y trazabilidad.

#### Qué debes dominar

- Streaming: mostrar la respuesta mientras se genera
- Mostrar pasos, herramientas usadas y fuentes
- Aprobación humana antes de acciones sensibles (human-in-the-loop)
- Interfaz generativa: el agente responde con componentes, no solo texto
- Estados de un agente: en espera, pensando, ejecutando, esperando aprobación, terminado, con error
- Historial, reintentos y retroalimentación
- Conectar con el backend de agentes

#### Frameworks y herramientas

- **Vercel AI SDK** — Streaming, herramientas e interfaz de chat. *Te ayuda en: conectar modelos al front con pocas líneas*
- **SDK de LangGraph para React (useStream)** — Conecta la interfaz con agentes de LangGraph. *Te ayuda en: mostrar estado, pasos e interrupciones de un agente*
- **assistant-ui** — Componentes de chat de IA. *Te ayuda en: tener una interfaz conversacional pulida rápido*
- **CopilotKit / AG-UI** — Agentes integrados a la aplicación. *Te ayuda en: que el agente actúe sobre la interfaz*
- **LangSmith / Langfuse** — Trazas y observabilidad. *Te ayuda en: enlazar desde el front a la traza de cada ejecución*

#### Tips de calidad visual

- Muestra el proceso, no solo el resultado: ver los pasos genera confianza.
- Texto en streaming con ritmo estable y sin saltos de layout.
- Diferencia visualmente lo que dijo la persona, lo que respondió el agente y lo que hizo una herramienta.
- Las acciones que cambian datos reales siempre piden confirmación con un resumen claro.

- **Qué hace UI con este tema:** Diseña la representación de cada estado del agente, de los pasos y de las tarjetas de resultado.
- **Qué hace UX con este tema:** Define cuánto control tiene la persona: qué aprueba, qué puede editar, cómo corrige al agente y cómo se entera de un error.

### 9.5 Más allá del navegador: PWA y móvil

**En simple:** Llevar el mismo producto al celular como una aplicación instalable, que funcione incluso con mala señal.

**En técnico:** Aplicaciones web progresivas (PWA): *service workers*, manifiesto, caché sin conexión, notificaciones; y aplicaciones nativas con React Native.

#### Qué debes dominar

- Manifiesto e instalación
- Caché sin conexión y sincronización posterior
- Notificaciones push
- Cuándo PWA y cuándo aplicación nativa

#### Frameworks y herramientas

- **Serwist / Workbox** — Service workers. *Te ayuda en: funcionamiento sin conexión*
- **Expo (React Native)** — Aplicaciones nativas con React. *Te ayuda en: publicar en tiendas con el mismo equipo*
- **Capacitor / Tauri** — Empaquetan una web como app móvil o de escritorio. *Te ayuda en: reutilizar el front existente*

#### Tips de calidad visual

- Respeta las convenciones de cada plataforma: gestos, barras, áreas seguras.
- Diseña el estado sin conexión: qué se puede seguir haciendo y qué queda pendiente.

- **Qué hace UI con este tema:** Adapta el sistema de diseño a las convenciones móviles.
- **Qué hace UX con este tema:** Diseña para el contexto real de uso: una mano, movimiento, señal intermitente.

## 10. Checklist de la más alta calidad visual

Este apartado reúne en un solo lugar las reglas que más elevan el acabado. Úsalo como lista de revisión antes de mostrarle cualquier pantalla a un cliente.

### 10.1 Las 12 reglas del acabado profesional

1. **Una escala de espaciado.** Solo múltiplos de 4 u 8. Nada de valores sueltos.
2. **Una retícula.** Todo se alinea a 12 columnas; los bordes de los bloques coinciden.
3. **Tres niveles de texto.** Título, cuerpo y secundario. Máximo dos familias tipográficas.
4. **Un color de acento.** Reservado para la acción principal. Neutros con un tinte de la marca.
5. **Contraste suficiente.** 4,5:1 en texto. Se revisa con herramienta, no a ojo.
6. **Radios y sombras del sistema.** Dos o tres radios y dos o tres sombras, siempre los mismos.
7. **Todos los estados.** Normal, hover, foco, activo, deshabilitado, cargando, vacío, error.
8. **Datos reales.** Diseña y prueba con nombres largos, cifras grandes y listas vacías.
9. **Una familia de íconos.** Mismo trazo, mismo tamaño, misma alineación.
10. **Movimiento con intención.** Corto, suave y con la misma curva en todo el producto.
11. **Nada salta.** El espacio de lo que carga después está reservado.
12. **Aire.** Cuando algo se ve apretado, la respuesta casi siempre es más espacio y menos elementos.

### 10.2 Proceso de pulido en cinco pasadas

1. **Estructura.** Entrecierra los ojos: ¿se distingue qué es lo más importante? Si no, corrige jerarquía antes que cualquier detalle.
2. **Alineación y espacio.** Activa la retícula y revisa que cada borde caiga en ella y que los espacios sean de la escala.
3. **Tipografía y color.** Verifica niveles de texto, interlineado, contraste y uso del acento.
4. **Estados y contenido extremo.** Recorre cada estado y prueba con el dato más largo, el más corto y el vacío.
5. **Dispositivos y movimiento.** Revisa en celular real, con red lenta y con movimiento reducido activado.

### 10.3 Señales de un front poco cuidado y su corrección

| Señal | Corrección |
|---|---|
| Todo tiene el mismo tamaño y peso | Definir jerarquía: un elemento principal por bloque |
| Muchos colores compitiendo | Neutros más un acento; color solo con significado |
| Bordes y líneas por todas partes | Separar con espacio y con cambios sutiles de fondo |
| Espaciados distintos entre bloques parecidos | Escala de espaciado y uso de `gap` |
| Componentes de librería sin personalizar | Aplicar tokens de marca a radio, tipografía y color |
| Texto de borde a borde en pantallas grandes | Limitar el ancho de lectura |
| Pantallas en blanco mientras carga | Skeletons y carga progresiva |
| Animaciones largas o rebotes | 200–300 ms con curva suave |

## 11. Proyecto final — Front que interactúa con una oficina 3D de agentes de IA

Este apartado muestra cómo construiría un frontend donde una **oficina tridimensional** de agentes de IA y unas **pantallas de detalle** trabajan juntas, pensado para presentárselo a un empresario: se parte de la oficina, se entra a una pantalla para ver resultados y teoría, y se regresa a la oficina, siempre sabiendo dónde se está.

### 11.1 La idea: dos mundos con un puente

|  | Oficina 3D | Pantallas de detalle |
|---|---|---|
| **Responde** | ¿Quién hace qué y cómo se conecta todo? | ¿Qué resultados dio y cómo funciona por dentro? |
| **Fortaleza** | Visión de conjunto, memoria espacial, impacto | Precisión, lectura, comparación de cifras |
| **Contenido** | Poco: nombre, estado y una cifra por agente | Mucho, pero organizado en niveles |
| **Tecnología** | React Three Fiber sobre un canvas | HTML y CSS con el sistema de diseño |

La regla que ordena todo: **la oficina orienta y las pantallas explican**. La oficina nunca carga párrafos; las pantallas nunca pierden la referencia de a qué agente pertenecen. El **puente** entre ambas es una transición de cámara: se hace clic en un escritorio, la cámara se acerca a su monitor y ese monitor se convierte en la pantalla completa. Al volver, el recorrido se invierte.

### 11.2 Demostración interactiva: de la oficina a la pantalla y de vuelta

Esta maqueta está hecha solo con HTML y CSS 3D para que funcione dentro de este archivo; el proyecto real usaría React Three Fiber. Toca un escritorio (o los botones de estación), revisa las tres pestañas de la pantalla (Resultados, Cómo funciona, Teoría) y vuelve a la oficina. Arrastra horizontalmente para girar la vista. Los datos son de ejemplo.

*(Aquí el HTML trae una demostración interactiva de una oficina 3D con cuatro agentes de ejemplo: Entrada, Revisión, Reportes y Atención. Se ve abriendo el archivo HTML.)*

### 11.3 Arquitectura del front

- **Capa de escena (3D).** Un `Canvas` de React Three Fiber con la oficina: piso, escritorios, agentes, luces y cámara. Cada escritorio es un componente que recibe el estado de su agente.
- **Capa de interfaz (HTML).** Encima del canvas: barra superior con migas de pan, panel de pantalla y controles del recorrido. Usa el sistema de diseño (tokens, componentes).
- **Estado compartido.** Un store de Zustand con `estacionActiva`, `vista` (oficina o pantalla) y `pestaña`. La escena y la interfaz leen y escriben el mismo estado; ninguna conoce a la otra directamente.
- **La URL como fuente de verdad.** `/oficina`, `/oficina/entrada`, `/oficina/entrada?tab=teoria`. Permite compartir un punto exacto de la presentación y usar el botón Atrás del navegador.
- **Datos.** TanStack Query consulta los resultados de cada agente; un canal SSE trae el estado en vivo desde el backend de agentes (por ejemplo, LangGraph) para animar quién está trabajando.
- **Contenido teórico.** Archivos de contenido (MDX o JSON) por estación, separados del código, para poder corregir un texto sin tocar la escena.

Flujo de un clic: escritorio → cambia `estacionActiva` en el store → la URL se actualiza → la cámara anima hacia el escritorio → al terminar, la interfaz muestra la pantalla → la pantalla pide sus datos (ya precargados al pasar el cursor).

### 11.4 Proceso de construcción paso a paso

1. **Entender a la audiencia (UX).** ¿Qué necesita ver un empresario para decidir? Normalmente: qué hace cada agente, cuánto ahorra y qué tan confiable es. Eso define el contenido; la tecnología se explica solo como soporte.
2. **Inventario de información.** Listar todo lo que se quiere mostrar y clasificarlo en tres niveles: lo que se ve en la oficina (nivel 1), lo que se ve al abrir una pantalla (nivel 2) y lo que queda a un clic dentro de ella (nivel 3).
3. **Mapa y guion.** Dibujar la oficina en planta: qué estaciones hay y en qué orden se recorren. El orden espacial debe coincidir con el orden del proceso de negocio.
4. **Wireframes de las pantallas.** Una plantilla única para todas las estaciones, en gris y sin estilo, validada con datos reales.
5. **Sistema visual (UI).** Tokens de color, tipografía, espacio y movimiento compartidos por la escena y las pantallas: el acento de la interfaz es el mismo color que la luz del agente activo.
6. **Escena en bloques.** Construir la oficina con cajas simples (*blockout*), cámara y clics funcionando. Aún sin modelos bonitos.
7. **El puente.** Estado compartido, rutas, animación de cámara y transición monitor → pantalla. Es la pieza que más se ensaya.
8. **Pantallas con datos.** Componentes de indicador, gráfico, tabla y bloque de teoría, con sus estados de carga, vacío y error.
9. **Vida en tiempo real.** Conectar el estado de los agentes: quién trabaja, quién espera aprobación, pulsos entre escritorios cuando un agente le pasa trabajo a otro.
10. **Arte final y pulido.** Reemplazar bloques por modelos, afinar luz, aplicar el checklist de calidad visual.
11. **Rendimiento y respaldo.** Probar en el equipo real de la presentación; modo 2D alternativo; pantalla de carga con marca.
12. **Ensayo.** Recorrer el guion completo, medir tiempos y recortar lo que no aporte a la decisión.

### 11.5 Cómo organizar mucha información sin que se vea regada

- **Una pregunta por pantalla.** Cada estación responde: ¿qué hace este agente y qué resultado da?
- **Tres niveles, siempre.** Resumen (lo que se entiende en 5 segundos), desarrollo (pestañas) y detalle (desplegables o enlaces).
- **Misma plantilla en todas las estaciones.** El empresario aprende a leer la primera pantalla y ya sabe leer las demás.
- **Pestañas por tipo de contenido.** Resultados, Cómo funciona y Teoría. Nunca mezclar cifras con explicación larga en el mismo bloque.
- **Orden de lectura fijo.** Indicadores → tendencia → detalle. De lo general a lo particular.
- **Retícula de 12 columnas y tarjetas.** Cada bloque tiene título, contenido y, si aplica, una acción. Mismo espaciado interno en todos.
- **Doble lenguaje.** Cada concepto con su explicación simple y el término técnico al lado, para que sirva al gerente y al ingeniero.
- **Texto corto y escaneable.** Párrafos de máximo tres líneas, listas y cifras destacadas.
- **Navegación siempre visible.** Migas de pan (Oficina › Agente), botón de volver y siguiente estación, en el mismo lugar.

### 11.6 Anatomía de una pantalla de detalle

Distribución sobre una retícula de 12 columnas (en celular, cada bloque ocupa el ancho completo):

Distribución de la pantalla (12 columnas):

- **Barra fija:** ← Oficina · Oficina › Agente de Entrada · Siguiente estación →
- **Encabezado:** nombre del agente, qué hace en una línea
- **Estado:** En vivo · Trabajando
- **Pestañas:** Resultados · Cómo funciona · Teoría
- **KPI 1** cifra + variación
- **KPI 2** cifra + variación
- **KPI 3** cifra + variación
- **Tendencia:** gráfico con el mensaje en el título
- **Actividad reciente:** últimas acciones del agente
- **Detalle:** tabla o desplegables con el nivel 3

### 11.7 Teoría del pensum aplicada en el proyecto

| Tema del pensum | Dónde se aplica en la oficina y sus pantallas |
|---|---|
| 4.1 Fundamentos de UX | El recorrido se diseña desde lo que el empresario necesita decidir; revelación progresiva en tres niveles. |
| 4.2 UI visual: jerarquía, tipografía, color y espacio | En cada pantalla, la cifra es lo más grande; etiquetas y explicación en segundo plano. |
| 4.3 Branding e identidad de marca | Los colores y la tipografía de la marca viven tanto en la escena como en las pantallas. |
| 4.4 Design tokens y sistemas de diseño | Un mismo conjunto de tokens alimenta materiales 3D e interfaz HTML. |
| 3.3 Layout: Flexbox y Grid | Retícula de 12 columnas y tarjetas con `gap` uniforme. |
| 3.4 Diseño responsive | En celular la pantalla ocupa todo y la oficina se simplifica o pasa a mapa 2D. |
| 4.6 Accesibilidad | Botones de estación accesibles por teclado, foco visible y respeto por movimiento reducido. |
| 5.1 React | Cada escritorio y cada bloque de pantalla es un componente reutilizable. |
| 5.2 Next.js | Una ruta por estación; la URL recuerda dónde va la presentación. |
| 5.6 Manejo de estado | Estado compartido entre escena e interfaz; la pestaña activa vive en la URL. |
| 5.7 Datos del servidor | Resultados en caché y precarga al pasar el cursor por un escritorio. |
| 6.1 Construir un panel administrativo | Barra fija, migas de pan y plantilla única de pantalla. |
| 6.4 Gráficos y visualización de datos | Indicadores con variación, un gráfico con su mensaje en el título. |
| 6.6 Tiempo real | El estado de cada agente llega en vivo y anima la oficina. |
| 6.7 Estados de interfaz, microtextos e idiomas | Carga, vacío y error diseñados para cada bloque. |
| 7.1 Animación y microinteracciones | La transición oficina ↔ pantalla mantiene la orientación espacial. |
| 7.3 React Three Fiber y su ecosistema | La oficina se construye con React Three Fiber y drei. |
| 7.5 Rendimiento e integración de 3D con interfaz | Render bajo demanda, calidad adaptable y modo alternativo sin 3D. |
| 9.4 Frontend para IA y agentes | Se muestran pasos, herramientas y aprobaciones humanas de cada agente. |
| 8.2 Pruebas | El recorrido de la presentación se prueba de extremo a extremo antes de mostrarlo. |

### 11.8 Guion para exponerlo a un empresario

1. **Vista general (30 segundos).** La oficina completa girando lentamente. Frase: 'Este es su equipo digital; cada escritorio es un agente con una tarea'.
2. **El flujo (1 minuto).** Se ilumina el recorrido de una solicitud real pasando de escritorio en escritorio. El empresario ve su propio proceso.
3. **Primera estación (2 minutos).** Clic en el agente con el resultado más fuerte. Pestaña Resultados: tres cifras de negocio. Luego Cómo funciona, en lenguaje simple.
4. **Volver y elegir (libre).** Regreso a la oficina y se le pregunta cuál quiere ver. La presentación se vuelve conversación.
5. **Control humano (1 minuto).** Mostrar un agente esperando aprobación: la persona sigue al mando.
6. **Cierre (30 segundos).** Vista general con los indicadores totales sobre la oficina.

La pestaña de teoría queda disponible para el equipo técnico del cliente sin interrumpir el relato de negocio.

### 11.9 Qué hacen UI y UX en este proyecto

- **UI:** Define la dirección de arte de la oficina (estilo, paleta, luz), los tokens compartidos entre 3D y 2D, la plantilla de pantalla, las etiquetas flotantes, los estados visuales de cada agente y la coreografía de la transición oficina ↔ pantalla.
- **UX:** Define a quién se le presenta y qué necesita decidir, el inventario y los niveles de información, el orden de las estaciones, el guion del recorrido, la navegación (migas, volver, siguiente), el modo alternativo sin 3D y prueba la presentación con una persona que no conozca el proyecto.

### 11.10 Stack recomendado para construirlo

| Necesidad | Herramienta | Por qué |
|---|---|---|
| Aplicación y rutas | Next.js + TypeScript | Rutas por estación, carga rápida, despliegue simple |
| Escena 3D | React Three Fiber + drei | La oficina como componentes de React |
| Cámara | CameraControls de drei | Vuelos suaves entre estaciones |
| Estado compartido | Zustand | Un solo estado para escena e interfaz |
| Estilos y componentes | Tailwind + shadcn/ui | Sistema de diseño con marca propia |
| Animación de interfaz | Motion | Transición de pantalla y entrada escalonada |
| Datos | TanStack Query + SSE | Resultados en caché y estado en vivo |
| Gráficos | Recharts o Tremor | Indicadores y tendencias coherentes |
| Agentes | SDK de LangGraph para React | Estado, pasos e interrupciones de cada agente |
| Modelos | Blender + gltfjsx + glTF Transform | Oficina liviana y controlable desde el código |
| Calidad | Playwright + Sentry | El recorrido de la presentación probado y vigilado |
