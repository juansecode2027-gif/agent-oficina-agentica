# Checklists de construcción: agentes y arnés

*Hechos el 2026-11-21 sobre `main` (hasta el pull request #81), leyendo el repositorio y ejecutando el generador `3-claude/memoria/panel_agentes.py` sobre una copia de lectura. «Construido» quiere decir que existe y qué dice, **no que se probó en una corrida real**: las pruebas van al final, según la regla del proyecto. Ninguna ficha está aprobada: los 49 agentes siguen en «borrador».*

**Leyenda:** ✅ construido · 🟡 parcial · ❌ no construido · ➖ no aplica

## 1. Construcción de los agentes por departamento

| Qué se mira | Recepción | Frontend | Datos | Backend | AI Eng. | Marketing |
|---|---|---|---|---|---|---|
| Agentes | 4 | 7 | 5 | 8 | 12 | 13 |
| Fichas, proceso y reglas del piso | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Orquestación escrita | ✅ 1 | ✅ 1 | ✅ 1 | ✅ 1 | ✅ 1 | ✅ 2 |
| Grafo del motor (Loop 1) | ✅ 10 pasos | ✅ 12 | ✅ 12 | ✅ 13 | ✅ 17 | ✅ 8 y 9 |
| Permisos por rol | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Herramientas del arnés en las fichas | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Rúbricas (Loop 2) | ✅ 1 | ✅ 3 | ✅ 2 | ✅ 2 | ✅ 7 | ❌ 0 |
| Criterios (de código / de juez) | 18 (10/8) | 21 (11/10) | 36 (24/12) | 26 (18/8) | 87 (28/59) | 0 |
| Vueltas de corrección completas | ✅ | ✅ | ✅ | ✅ | ✅ | 🟡 |
| Tabla de modelos y router (en sombra) | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Oficina 3D (Gemini) | ❌ | ✅ | ❌ | ✅ | ✅ | ❌ |
| Fichas aprobadas | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

**Sin agentes todavía:** Costos y eficiencia y DevOps y LLMOps de producción (carpetas con un marcador vacío); QA y pruebas y Ciberseguridad (solo existe la oficina 3D y los pisos de la torre, sin carpeta en `3-claude/`).

## 2. Por agente

Modelo de cada agente y su Loop 2 (la verificación).

**Recepción y triaje:** Líder de recepción (Opus, ➖), Analista de repositorio (Sonnet, ✅), Redactor de encargo (Sonnet, ✅), Revisor de ruta (Sonnet, ✅ aplica la rúbrica).

**Frontend:** Líder de frontend (Opus, ➖), Analista de interfaz (Sonnet, ✅), Diseñador UX/UI (Sonnet, ✅ aplica la rúbrica de diseño), Ingeniero de componentes (Sonnet, ✅ 16 criterios), Ingeniero de estado y datos (Sonnet, ✅), Revisor de calidad (Sonnet, ✅ aplica), Tester de frontend (Sonnet, ✅).

**Datos:** Líder de datos (Opus, ➖), Analista de datos (Sonnet, ✅), Arquitecto de datos (Opus, ✅), Ingeniero de migración de datos (Sonnet, ✅ 33 criterios), Revisor de rendimiento y seguridad de datos (Opus, ✅ aplica).

**Backend y APIs:** Líder de backend (Opus, ➖), Analista de backend (Sonnet, ✅), Arquitecto de API (Opus, ✅), Ingeniero de servicios (Sonnet, ✅ 12 criterios), Ingeniero de persistencia (Sonnet, ✅ 6), Ingeniero de integraciones (Sonnet, ✅), Tester de backend (Sonnet, ✅), Revisor de seguridad y rendimiento (Opus, ✅ aplica).

**AI Engineering y LLMOps:** Líder (Opus, ➖), Analista de IA (Sonnet, 🟡: ninguna rúbrica le atribuye criterios y las vueltas no lo alcanzan), Arquitecto de soluciones de IA (Opus, ✅ 21 criterios), Evaluador de IA (Sonnet, ✅ aplica), Ingeniero de modelo y costo (Sonnet, ✅), Ingeniero de herramientas y MCP (Sonnet, ✅), Ingeniero de memoria y RAG (Sonnet, 🟡: puede recibir una vuelta, pero ningún criterio se le atribuye), Ingeniero de trazas y mejora (Sonnet, ✅), Ingeniero de prompts (Sonnet, ✅), Ingeniero de arnés (Sonnet, ✅), Ingeniero de orquestación (Sonnet, ✅), Revisor de seguridad y costos de IA (Opus, ✅ aplica).

**Marketing digital** (todos en la versión 0.1.1): Líder (Opus, ➖); Arquitecto de libros (Opus), Redactor de libros, Guionista y Productor de video (Sonnet) en 🟡, porque pueden recibir una vuelta pero no hay rúbrica que decida; Estratega de contenido (Opus), Curador de contenido, Editor de libros, Publicador y promotor y Analista de rendimiento (Sonnet), Revisor de guion y Revisor de cumplimiento (Opus) y Revisor de video (Sonnet) en ❌.

Los líderes se marcan ➖ por interpretación: coordinan y no reciben vueltas de corrección.

**Lo atribuido a cada agente es lo mejor que se pudo leer de las rúbricas;** dos casos (Analista de IA e Ingeniero de memoria y RAG) podrían estar mejor cubiertos de lo que se muestra.

## 3. Loops
- **Loop 1 (el agente):** construido en los 7 grafos.
- **Loop 2 (la verificación):** construido en los 5 departamentos con rúbricas; cada vuelta de corrección vuelve a quien causó el hallazgo, con un tope de vueltas. Marketing no cierra: no tiene rúbricas.
- **Loop 3 (eventos) y Loop 4 (mejora automática):** ❌ aplazados (P35).
- **Loops declarados en las fichas:** solo los 12 de AI Engineering. Las otras 37 fichas no lo declaran, y el panel de agentes del proyecto marca sus cuatro loops como «pendiente» aunque el Loop 1 y el 2 existen en sus grafos.

## 4. Arnés según la documentación de harness

Documentos: `Documentación/Planeación del proyecto/v1.1_2026-11-03_arnes-compartido-oficina-devminus.md` (tres niveles) y `Documentación/Planeación Visual Agente de inteligencia artificial/harness-guardrails_v3_2026-11-01.md` (estándar frente a lo que se configura por agente).

**Nivel 3 · Proyecto**

| Pieza | Estado | Qué hay |
|---|---|---|
| Cola de repositorios (máx. 3) | ✅ | `cola.py`, máximo de 3 activos |
| Aprobación humana (el mecanismo) | ✅ | `aprobacion.py` y las puertas de los grafos |
| Decisiones del proyecto y preguntas del stack | 🟡 | contrato y datos del widget; falta el puente local (P31) |
| Registro de eventos y de consumo | ✅ | `trazas.py`, `historial.py`, tokens por piso |
| Catálogo de herramientas y de roles | ✅ | `catalogo-herramientas/` y `permisos-por-rol/` |
| Topes de tiempo y costo | 🟡 | tokens ✅ y tiempo total de 20 minutos; falta el tiempo por herramienta y que Costos proponga |
| Interruptor de emergencia | 🟡 | archivo de pausa en el motor; no se comprobó que haya uno general y otro por piso |
| Política de versiones del arnés | ❌ | la carpeta `arnes/versiones` está vacía |
| Entregas entre pisos | 🟡 | versión mínima (A82) |

**Guardrails estándar:** control del loop 🟡 (iteraciones, presupuesto y timeout total ✅; timeout por herramienta y reintentos ❌, P37); hooks de entrada, herramienta y salida 🟡 (solo el de herramienta, la guardia; el de salida es P43); detección de datos personales ❌ (P41); detección de prompt injection 🟡 (lo externo entra como dato, sin detector); validación de esquema ✅ (91 criterios con comprobación por código); registro de bloqueos hacia los evals 🟡 (convertirlos en casos es P39); flujo de aprobación humana y fallback ✅; perfil por agente que sobrescribe lo estándar ✅.

**Nivel 2 · Orquestación:** motor de loops, límite de vueltas (3), versión del arnés que usa (1.1), estado y documentos compartidos del piso, reglas propias y una sola aprobación por departamento: ✅ en los 6. La pregunta unificada del líder: ✅ en 5, ❌ en Marketing. Reglas propias del piso que pide el documento: Datos ✅ (respaldo antes de tocar datos y aprobación aparte); Backend 🟡 (el contrato se versiona, no se comprobó el aviso a Frontend); AI Engineering 🟡 (versiones fijas por tabla de modelos; falta la regla de qué datos pueden salir); DevOps y Costos ❌ porque no existen.

**Nivel 1 · Agente.** Para los 36 agentes de los cinco primeros departamentos: rol, permisos y herramientas ✅; instrucciones, contexto y entrega ✅; presupuesto de tokens ✅; formato de salida validado ✅; entorno aislado 🟡 (cada corrida usa su copia aislada, falta el entorno mínimo del subproceso, P42); umbrales de riesgo ❌ (alertas, P40). Los 13 de Marketing: rol, permisos y herramientas 🟡 (rol sí; permisos y herramientas no), instrucciones y entrega ✅, tokens ✅, formato de salida 🟡 (sin rúbricas), entorno aislado 🟡, umbrales ❌.

**Roles del documento:** líder, solo lectura, diseño, escritura de código y pruebas ✅; configuración, despliegue y propuesta (Costos) ❌. Marketing usa tres roles que el catálogo no tiene: escritura de contenido, producción y publicación.

**Por qué podría fallar (§9):** loop sin fin ✅; estado compartido dañado ✅; recursos agotados ✅; permisos mal dados ✅; aprobaciones sueltas ✅; un cambio con error en el motor 🟡; repositorio con instrucciones escondidas 🟡 (los repositorios de Juanse se consideran de confianza, A32); dependencias que cambian 🟡; secretos expuestos 🟡 (la guardia niega `.env`; falta el filtro de salida, P43); cruce de datos entre células y demasiados líderes ➖.

**Política de versiones (§10):** cada piso declara su versión ✅; proponer y registrar 🟡 (`DECISIONES.md` y git); activar en un solo piso, observar, repartir piso por piso y volver atrás con el interruptor ❌; copia de la versión anterior 🟡 (git).

**Seguridad (§11):** aprobación antes de aplicar ✅ (producción aparte ❌, no hay DevOps); registro completo con su agente ✅; topes y pausa ✅ (el interruptor 🟡); repositorios no confiables, entorno aislado y secretos fuera de documentos 🟡.

**Recuento:** nivel 3 con 4 ✅, 4 🟡 y 1 ❌; guardrails estándar con 3 ✅, 4 🟡 y 1 ❌; 36 agentes con lo esencial del arnés y 13 (Marketing) 🟡; la política de versiones, los guardrails de entrada y salida (P37, P40, P41, P42, P43) y los roles de DevOps y Costos son lo que más falta.

## 5. Para después (pruebas, según la regla del proyecto)
Ninguna corrida real completa de los 49 agentes; el acierto del RAG (0,812) es una medición; la calibración del juez; las pruebas con repositorios reales; el experimento E01 y el router en activo.
