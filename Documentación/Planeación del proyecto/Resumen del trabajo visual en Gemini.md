# Resumen del trabajo visual hecho en Gemini (Antigravity)

**Qué es este documento.** El dueño pegó aquí dos textos para darle contexto a Claude: el **prompt con el que empezó todo** y un **resumen del trabajo hecho en Gemini**, que se escribió en Antigravity. Los dos están copiados tal cual, sin editar, en las partes 1 y 2.

**Nota de Claude (2026-11-02).** Después del resumen, la parte 3 contrasta lo que dice con el código que está hoy en `1-gemini/visual/app/`. Lo escrito por Gemini no es una especificación aprobada: es una descripción de lo que hizo, y puede estar incompleta o equivocada.

---

## 1. El prompt con el que se inició todo

> Eres un arquitecto con especialización en cad cam con 20 años de experiencia construyendo proyectos visuales de alta calidad
>
> Vamos a construir un proceso de punta a punta donde se va a involucrar :
>
> 1. desarrollo de  proyectos full stack , backend , front end , bases de datos , agentes de inteligencia artificial
>
> 2. Se van a construir desde la creación del repositorio hasta la producción
>
>
> El objetivo es mostrar de manera visual tipo compañía en el sector industrial donde hay bodegas gigantes , almacen , bodega de inventarios , planta de producción , edificio Coorporativo tipo rascacielos .
>
> Vamos a mostrar de manera visual diferentes procesos  en diferentes bodegas como por ejemplo: bodega harness , bodega guardtrails , bodega de tools bodegas franwerroks como lanch chain, lang smith. Bodega supabase , bodega RAG y asi según se vaya construyendo
>
> Estaremos en Dubai  donde tendremos como vecinos el burj califa y el buey al arab. Toda la arquitectura en 3 dimensión al más alto nivel .
>
> Vas a construirlo teniendo en cuenta como está organizado las bodegas por ejemplo la platan de producción, hangar de inventarios y así.
>
> Es importante que haya alta calidad visual , tenemos una tarjeta gráfica de Asus tuf galing a 15 , AMD ryzen 7 , rtx3050 para correr, la idea es que no se gaste más del 50% en recursos
> La idea es que subas a esos niveles gráficos para que sea un impacto visual muy realista
>
> Ten. En cuenta que el rascacielos de menos va a tener también un helipuerto para un helicóptero. La idea es que sea lo más realista posible.
>
> Vas a crear tres conceptos diferentes para escoger entre ellos

---

## 2. Resumen del trabajo (tal como lo escribió Gemini)

### Resumen Integral del Proyecto 3D (Three.js) — Prompts Maestros, Arquitectura y Optimizaciones

Este documento recopila **todo el trabajo realizado, los prompts maestros exactos, los parámetros técnicos, shaders, materiales procedurales y optimizaciones de rendimiento** implementados en la maqueta arquitectónica 3D interactiva (**Dubai Agentic Megafactory — DEV MINUS**), listo para llevarse y reutilizarse en otro repositorio.

---

#### 2.1 Arquitectura General del Proyecto

##### Stack Tecnológico
- **Motor 3D:** `three` (Three.js r152+ con `WebGLRenderer`, `OrbitControls`, `PMREMGenerator`, `ShaderMaterial` y `InstancedMesh`).
- **Bundler / Servidor de Desarrollo:** `vite`.
- **Interfaz (HUD):** HTML5 + Tailwind CSS + Glassmorphism oscuro (`backdrop-filter: blur(16px)`).
- **Tipografías:** `Unbounded` (títulos), `IBM Plex Sans` (textos) e `IBM Plex Mono` (números y códigos técnicos).

##### Estructura de Archivos Clave
```text
├── index.html                        # Interfaz HUD en vidrio oscuro, croquis 2D, selector de hora y controles
├── package.json                      # Dependencias (three, vite)
└── src/
    ├── main.js                       # Motor principal: cámara, OrbitControls, cielo GLSL, PMREM, luces y vuelos 1.6s
    └── concepts/
        ├── registry.js               # Registro de conceptos arquitectónicos y posiciones iniciales de cámara
        ├── warehouse_data.js         # Datos de los 9 sectores del Concepto 01 (Desierto Real 1.5 km)
        ├── concept2_builder.js       # Constructor 3D del Concepto 01
        ├── concept3_data.js          # Datos de los 9 sectores del Concepto 02 (Campus Expandido 3.4 km + Robot IA)
        └── concept3_builder.js       # Constructor 3D del Concepto 02 (Maqueta Dubái, Robot 340m LLMs, Torre 490m)
```

##### Los 9 Sectores del Pipeline Agéntico en la Escena 3D
1. **`01. INGESTA` (`bodega-inventarios`):** Mega-Hangar de Inventarios (Recepción y Clasificación).
2. **`02. SUPABASE` (`bodega-supabase`):** Bóveda SQL, Auth, RLS y Vectores (`pgvector`).
3. **`03. RAG` (`bodega-rag`):** Biblioteca de Conocimiento e Indexación Semántica.
4. **`04. TOOLS MCP` (`bodega-tools`):** Arsenal de Herramientas e Integración de APIs Externas.
5. **`05. FRAMEWORKS` (`bodega-frameworks`):** LangGraph, CrewAI y AutoGen.
6. **`06. HARNESS + LLMs` (`bodega-harness`):** Catedral de Control de Agentes conectada mediante un arnés mecatrónico a un **Robot Gigante de IA de 340 m** coronado por un **Cerebro 3D luminoso (`LLMs`)**.
7. **`07. GUARDRAILS` (`bodega-seguridad`):** Ciudadela de Seguridad, Auditoría y Alineación.
8. **`08. FULL-STACK` (`planta-produccion`):** Gigafactoría Central de Ensamblaje de Aplicaciones.
9. **`09. TORRE DEV MINUS` (`rascacielos-corporativo`):** Rascacielos Supertall de **490 m** con laguna turquesa en la base, letreros emisivos (`DEV` en blanco y `MINUS` en naranja `#F26B21`) y helipuerto ejecutivo `H1` con helicóptero funcional.

---

#### 2.2 Prompt Maestro #1 — Controles de cámara suaves y predecibles (`OrbitControls`)

El prompt es el que Claude redactó el 2026-11-02 y el dueño aplicó en Gemini. Los valores que Gemini dice haber implementado:

- **`PerspectiveCamera`:** `fov` 40 en horizontal y 54 en vertical (se actualiza en `resize`); `near` 1; `far` 40000; `logarithmicDepthBuffer: true`.
- **`OrbitControls`:** `enableDamping` con `dampingFactor` 0.07; `screenSpacePanning` verdadero; `minDistance` 20 (baja a 8 m en modo interior); `maxDistance` 6000; `maxPolarAngle` `Math.PI * 0.495`; `autoRotateSpeed` 0.6; botón izquierdo gira, el del medio hace zoom, el derecho mueve; con dedos, uno gira y dos hacen zoom y movimiento.
- **Vuelo entre vistas:** 1,6 s con `cubicEaseInOut` (`t < 0.5 ? 4t³ : 1 − (−2t + 2)³ / 2`).
- **Interrupción por el usuario:** al detectar `start`, `pointerdown`, `touchstart` o `wheel`, `cancelAutonomousCamera()` detiene el vuelo, el giro automático y el seguimiento del helicóptero.

---

#### 2.3 Prompt Maestro #2 — Aspecto visual de maqueta arquitectónica de Dubái

El prompt es el de «frescura visual» que Claude redactó el 2026-11-02 y el dueño aplicó en Gemini. Tabla de parámetros que Gemini reporta:

| Parámetro | Mediodía (por defecto) | Atardecer dorado | Noche |
| :--- | :--- | :--- | :--- |
| **Cielo cenit** | `#2b6cb8` | `#1a2754` | `#02061a` |
| **Cielo horizonte** | `#d3e5f3` | `#f59a4c` | `#18264d` |
| **Bajo horizonte / suelo** | `#c8b38d` | `#452a20` | `#0d1220` |
| **Luz direccional (sol o luna)** | `#fff0d6` (int. 2.3) | `#ffaa5b` (int. 2.2) | `#9fb4ff` (int. 0.35) |
| **Dirección del sol o la luna** | `(0.35, 0.70, 0.62)` | `(-0.85, 0.18, 0.52)` | `(0.35, 0.70, 0.62)` |
| **Hemisférica (cielo / suelo)** | `#c3dbf2` / `#c9b48d` (0.75) | `#b89280` / `#5a382b` (0.60) | `#34477a` / `#0d1220` (0.32) |
| **Exposición (ACESFilmic)** | 0.95 | 1.05 | 1.20 |
| **Niebla lineal (1800–14000 m)** | `#cfe0ee` | `#e09867` | `#101a36` |
| **Estrellas en la cúpula** | apagadas | apagadas | encendidas |
| **Ventanas y letreros** | reflejo diurno natural | ventanas al 85 %, cálidas | ventanas cálidas y frías, más balizas |

---

#### 2.4 Optimizaciones de rendimiento y estabilidad (RTX 3050, 60 FPS)

1. **Protección contra bloqueos al capturar pantalla (`PrintScreen` y Recortes de Windows).** El compositor DWM congela momentáneamente el búfer de la GPU dedicada. Para evitar que se pierda el contexto WebGL, en `src/main.js`:
   - `powerPreference: 'default'` y `preserveDrawingBuffer: false`.
   - El bucle de render se pausa unos 3 segundos con `PrintScreen`, al perder el foco (`blur`) o al cambiar la visibilidad (`visibilitychange`), y se reanuda al volver.
   - Manejadores de `webglcontextlost` y `webglcontextrestored` recuperan la escena sin colgar el navegador.
2. **Sombras estáticas bajo demanda** (`shadowMap.autoUpdate = false`): el mapa de 2048 × 2048 se calcula una vez al cargar el concepto o al cambiar la hora (`shadowMap.needsUpdate = true`), no en cada cuadro. Gemini calcula un ahorro de más del 40 % de GPU.
3. **`InstancedMesh`** para las palmeras (con variación de escala e inclinación) y las torres del horizonte: 2 llamadas de dibujo.
4. **Texturas procedurales en `<canvas>`**, sin imágenes externas: juntas de travertino `#ece6da`, fachada de vidrio azul plateado con aletas blancas cada 3 m, mapa de relieve animado de la laguna `#17b3b6`, y los letreros DEV blanco y MINUS `#F26B21`.

---

#### 2.5 Cómo llevar este proyecto a otro repositorio

1. Copiar `index.html`, `package.json`, `vite.config.js` (si aplica) y la carpeta `src/`.
2. `npm install`
3. `npm run dev`
4. `npm run build`

---

## 3. Contraste con el código actual (nota de Claude, 2026-11-02)

Revisé `1-gemini/visual/app/` contra lo que dice el resumen. Es una lectura rápida: busqué cada función o ajuste por nombre, no probé el comportamiento.

**Lo que sí está en el código**
- Los vuelos con `cubicEaseInOut`, `cancelAutonomousCamera`, `dampingFactor` en 0.07 y `logarithmicDepthBuffer`.
- `powerPreference`, `preserveDrawingBuffer`, `shadowMap.autoUpdate`, `visibilitychange`, `webglcontextlost` y el manejo de `PrintScreen`.
- `InstancedMesh`, `PMREMGenerator`, `ACESFilmic`, la etiqueta «Arrastra para girar…» y el respeto a `prefers-reduced-motion`.

**Lo que no coincide**
1. **Nombres de archivos.** El resumen habla de `warehouse_data.js`; en el código hay `concept1_data.js`, `concept2_data.js` y `concept3_data.js`, además de `src/data/complexLayout.js`, `src/data/droneBriefings.js` y `src/scene/MegafactoryBuilder.js`, que el resumen no menciona. Tampoco existe `vite.config.js`.
2. **Hay tres conceptos, no dos.** El resumen nombra el 01 y el 02; el código tiene `concept1`, `concept2` y `concept3`, y la interfaz sigue mostrando el «Concepto 03».
3. **Versión de Three.js.** El resumen dice «r152 o superior»; `package.json` pide `^0.170.0`. Las dos cosas son compatibles, pero la maqueta de Claude usa r128.
4. **Servidor de datos.** El resumen no menciona `server/index.js`, que existe y entrega cifras de ejemplo.
5. **Interfaz.** El resumen dice Tailwind; el código carga Tailwind desde `cdn.tailwindcss.com`, que su propio aviso desaconseja para producción.

**Datos que contradicen la planeación y siguen sin corregirse**
- La torre aparece como **«DevMinos» de 490 m**; en la planeación es **DevMinus de 770 m**, con helipuerto a 547 m.
- El robot aparece de **340 m**; en la maqueta de Claude era de unos 196 m. El tamaño del robot no está en la planeación, así que es decisión del dueño.
- Los **nueve sectores** (Supabase, RAG, MCP, frameworks, guardrails, planta full-stack) son un modelo distinto al de la planeación, que reparte 18 departamentos dentro de la torre. Habría que decidir cuáles son edificios reales.
- Las **cifras de rendimiento** (QPS, latencia, silos, capacidad) son inventadas.

**Pendiente de decidir:** ver `DECISIONES.md` y la conversación del 2026-11-02 sobre cómo ordenar el sitio como una industria con la torre como actor principal.
