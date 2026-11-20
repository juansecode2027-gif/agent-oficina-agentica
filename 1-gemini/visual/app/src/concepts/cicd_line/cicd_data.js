/**
 * cicd_data.js
 * ---------------------------------------------------------------------------
 * Especificaciones completas de las 18 estaciones del Pipeline CI/CD,
 * las 6 fases (A, B, C, D, E, T), los volúmenes de vecinos de referencia del campus
 * y las coordenadas espaciales para el módulo autónomo e integrable en el Campus.
 *
 * Eje principal de la banda transportadora: X = +540 m.
 * Extensión Z: -220 m (fondo, entrada de PR) a +620 m (frente, pantalla final).
 * Banda de retorno: X = +430 m.
 */

export const CICD_PHASES = {
  A: {
    key: 'A',
    code: '01',
    name: 'Fase A · Arranque',
    techWord: 'Trigger',
    color: '#0a5cff',
    zStart: -220,
    zEnd: -160,
    zCenter: -190,
    cameraView: { x: 690, y: 80, z: -140 },
    cameraTarget: { x: 540, y: 22, z: -190 },
    simple: 'Suena el timbre de la fábrica: llega un cambio de código y la línea se enciende con una máquina limpia, siempre igual.',
    tech: 'Un evento de GitHub (pull_request, push, schedule o workflow_dispatch) dispara el workflow en runners efímeros. Se realiza checkout del commit y setup del entorno con uv sync --frozen.'
  },
  B: {
    key: 'B',
    code: '02',
    name: 'Fase B · Verificación',
    techWord: 'Quality gate',
    color: '#d81b60',
    zStart: -140,
    zEnd: 160,
    zCenter: 10,
    cameraView: { x: 710, y: 90, z: 30 },
    cameraTarget: { x: 540, y: 20, z: 10 },
    simple: 'La pieza pasa por ocho compuertas de inspección continua. Si una compuerta obligatoria se pone en rojo, la pieza es expulsada de la línea y no continúa.',
    tech: 'Integración continua (CI): 8 status checks requeridos ejecutados en paralelo y serie. Branch protection bloquea el merge hacia la rama principal si una sola compuerta obligatoria falla.'
  },
  C: {
    key: 'C',
    code: '03',
    name: 'Fase C · Empaquetado',
    techWord: 'Build',
    color: '#e09b00',
    zStart: 180,
    zEnd: 260,
    zCenter: 220,
    cameraView: { x: 700, y: 95, z: 280 },
    cameraTarget: { x: 540, y: 25, z: 220 },
    simple: 'La pieza aprobada se sella en un contenedor idéntico, inmutable, listo para correr igual en cualquier nube. Una copia queda registrada para posibles reversiones.',
    tech: 'docker build a partir del Dockerfile multicapa optimizado. La imagen se etiqueta con el commit SHA (inmutable) y se publica en el Container Registry (ghcr.io).'
  },
  D: {
    key: 'D',
    code: '04',
    name: 'Fase D · Entrega',
    techWord: 'Deploy',
    color: '#0097b2',
    zStart: 280,
    zEnd: 440,
    zCenter: 360,
    cameraView: { x: 700, y: 90, z: 410 },
    cameraTarget: { x: 540, y: 20, z: 360 },
    simple: 'El contenedor va a un ensayo general en staging, un humano autorizado da el visto bueno y sale a producción de forma progresiva (canary).',
    tech: 'Despliegue continuo (CD) orquestado por GitHub Environments: deploy to staging, smoke tests automatizados con Playwright, manual approval gate y canary release.'
  },
  E: {
    key: 'E',
    code: '05',
    name: 'Fase E · Después de publicar',
    techWord: 'Monitoring',
    color: '#6d4aff',
    zStart: 460,
    zEnd: 540,
    zCenter: 500,
    cameraView: { x: 690, y: 85, z: 545 },
    cameraTarget: { x: 540, y: 22, z: 500 },
    simple: 'Vigilancia activa de telemetría y calidad. Si la latencia o los errores se disparan, la línea revierte automáticamente a la versión anterior.',
    tech: 'Post-deploy monitoring: trazabilidad en tiempo real con Sentry y LangSmith/Langfuse etiquetadas por release. Rollback automatizado al SHA previo si se rebasa el SLA.'
  },
  T: {
    key: 'T',
    code: '06',
    name: 'Transversal · Reporte',
    techWord: 'Reporting',
    color: '#3a4352',
    zStart: 560,
    zEnd: 620,
    zCenter: 590,
    cameraView: { x: 540, y: 65, z: 460 },
    cameraTarget: { x: 540, y: 32, z: 605 },
    simple: 'Una pantalla monumental en la explanada resume los 22 indicadores del sistema, el historial de escaneos y notifica al equipo en tiempo real.',
    tech: 'Dashboard transversal, step summaries de GitHub Actions, notificaciones a Slack y persistencia en base de datos de auditoría de LLMOps.'
  }
};

export const CICD_STATIONS = [
  // --- FASE A · ARRANQUE (Z: -220 a -160) ---
  {
    num: 1,
    id: 'st-01',
    phase: 'A',
    name: 'Disparador',
    techWord: 'trigger',
    tool: 'GitHub Actions',
    badge: '01 · DISPARADOR',
    z: -205,
    xOffset: 16, // lateral este
    decision: 'Decide cuándo corre',
    severity: 'info',
    simple: 'Detecta el evento del cambio (PR, push, cron o botón) y enciende la planta de producción.',
    tech: 'Escucha eventos de GitHub (pull_request, push: branches [main], schedule o workflow_dispatch) y despierta el runner efímero.',
    rule: 'Filtra ramas y rutas con paths: para no correr pasos innecesarios.',
    status: 'ok'
  },
  {
    num: 2,
    id: 'st-02',
    phase: 'A',
    name: 'Preparación',
    techWord: 'checkout & setup',
    tool: 'checkout · uv',
    badge: '02 · PREPARACIÓN',
    z: -175,
    xOffset: 0, // pórtico sobre la banda
    decision: 'Bloquea si no instala',
    severity: 'blocking',
    simple: 'Descarga el código del commit exacto y prepara un entorno limpio con Python y librerías idénticas.',
    tech: 'actions/checkout@v4 con fetch-depth: 0, setup de Python y sincronización determinista con uv sync --frozen y caché de dependencias.',
    rule: 'uv.lock debe coincidir exactamente con pyproject.toml; sin discrepancias.',
    status: 'ok'
  },

  // --- FASE B · VERIFICACIÓN (Z: -140 a +160) 8 arcos cada ~37.5 m ---
  {
    num: 3,
    id: 'st-03',
    phase: 'B',
    name: 'Estilo y tipos',
    techWord: 'linting & type check',
    tool: 'ruff · mypy',
    badge: '03 · ESTILO Y TIPOS',
    z: -125,
    xOffset: 0,
    decision: 'Bloquea o advierte',
    severity: 'warning',
    simple: 'Arco láser que inspecciona la sintaxis, el orden del código y verifica que ningún tipo esté roto.',
    tech: 'ruff check (linter ultrarrápido en Rust), ruff format --check y mypy con strict typing activado sobre src/.',
    rule: '0 errores de sintaxis; tipado estricto en todos los módulos nucleares.',
    status: 'ok'
  },
  {
    num: 4,
    id: 'st-04',
    phase: 'B',
    name: 'Escaneo de secretos',
    techWord: 'secret scanning',
    tool: 'gitleaks',
    badge: '04 · SECRETOS',
    z: -88,
    xOffset: 0,
    decision: 'Bloquea',
    severity: 'blocking',
    simple: 'Comprueba que no se hayan colado claves de API, tokens de OpenAI/Anthropic o contraseñas en el código ni en el historial.',
    tech: 'gitleaks detect --source=. --verbose --redact; examina diffs y árbol git completo buscando firmas criptográficas y claves de alta entropía.',
    rule: '0 secretos expuestos en commits nuevos o históricos.',
    status: 'ok'
  },
  {
    num: 5,
    id: 'st-05',
    phase: 'B',
    name: 'Seguridad del código',
    techWord: 'SAST (Semgrep)',
    tool: 'Semgrep',
    badge: '05 · SAST SEMGREP',
    z: -50,
    xOffset: 0,
    decision: 'Bloquea si es grave',
    severity: 'blocking',
    simple: 'Analiza el código en busca de patrones inseguros como inyecciones SQL, llamadas inseguras a APIs o fugas de memoria.',
    tech: 'Static Application Security Testing con reglas de Semgrep (p/python, p/owasp-top-ten y reglas personalizadas de seguridad LLM).',
    rule: '0 hallazgos de severidad ALTA o CRÍTICA permitidos para avanzar.',
    status: 'ok'
  },
  {
    num: 6,
    id: 'st-06',
    phase: 'B',
    name: 'Seguridad de librerías',
    techWord: 'SCA (Dependabot)',
    tool: 'Dependabot · pip-audit',
    badge: '06 · SCA DEPENDENCIAS',
    z: -12,
    xOffset: 0,
    decision: 'Bloquea o advierte',
    severity: 'warning',
    simple: 'Revisa las librerías de terceros contra la base de datos mundial de vulnerabilidades conocidas (CVE).',
    tech: 'Software Composition Analysis cruzando el árbol de dependencias con GitHub Advisory Database y NVD con pip-audit / Dependabot.',
    rule: '0 CVEs críticos; advertencia y plazo de 7 días para CVEs medios.',
    status: 'ok'
  },
  {
    num: 7,
    id: 'st-07',
    phase: 'B',
    name: 'Pruebas unitarias',
    techWord: 'unit tests',
    tool: 'pytest · Vitest',
    badge: '07 · TESTS UNITARIOS',
    z: 25,
    xOffset: 0,
    decision: 'Bloquea',
    severity: 'blocking',
    simple: 'Ejecuta cientos de pruebas automáticas para comprobar que cada función del agente hace lo que debe.',
    tech: 'pytest -v --cov=src --cov-report=xml; batería unitaria paralela midiendo cobertura de ramas y aserciones de lógica empresarial.',
    rule: '100% pruebas aprobadas; cobertura de código >= 80%.',
    status: 'ok'
  },
  {
    num: 8,
    id: 'st-08',
    phase: 'B',
    name: 'Escáner de buenas prácticas',
    techWord: 'LLMOps policy as code',
    tool: 'Catálogo de 63 prácticas',
    badge: '08 · POLÍTICA LLMOPS',
    z: 63,
    xOffset: 0,
    decision: 'Bloquea obligatorias',
    severity: 'blocking',
    simple: 'Escanea el proyecto frente a las 63 mejores prácticas de LLMOps reconocidas en la industria (17 obligatorias).',
    tech: 'Evaluación algorítmica de llmops.yaml: control de versiones de prompts, rate-limits, fallbacks de modelo, sanitización y auditoría.',
    rule: '0 de las 17 prácticas obligatorias en falla; score global >= 70%.',
    status: 'ok'
  },
  {
    num: 9,
    id: 'st-09',
    phase: 'B',
    name: 'Evaluaciones (evals)',
    techWord: 'regression testing',
    tool: 'Hangar Evals · LangSmith',
    badge: '09 · EVALUACIONES EVALS',
    z: 100,
    xOffset: 0,
    decision: 'Bloquea bajo el umbral',
    severity: 'blocking',
    simple: 'Mide la precisión y razonamiento del agente sobre un conjunto de preguntas clave del negocio contra la versión anterior.',
    tech: 'Ejecución automatizada de datasets de prueba contra modelos LLM evaluando exactitud fáctica, apego a contexto y coherencia.',
    rule: 'Precisión de evals >= 0.88 y sin regresión > 2% respecto al commit previo en main.',
    status: 'ok'
  },
  {
    num: 10,
    id: 'st-10',
    phase: 'B',
    name: 'Revisor con LLM',
    techWord: 'LLM code review',
    tool: 'Agente Revisor',
    badge: '10 · REVISOR LLM',
    z: 138,
    xOffset: 0,
    decision: 'Solo comenta (lámpara azul)',
    severity: 'info',
    simple: 'Un modelo de lenguaje lee el pull request completo y deja sugerencias de mejora y legibilidad sin frenar el flujo.',
    tech: 'Revisión asistida con LLM: analiza complejidad ciclomática, claridad de nombres, casos de borde y posibles optimizaciones.',
    rule: 'Comentarios constructivos en GitHub PR; nunca bloquea el merge.',
    status: 'info'
  },

  // --- FASE C · EMPAQUETADO (Z: 180 a 260) ---
  {
    num: 11,
    id: 'st-11',
    phase: 'C',
    name: 'Empaquetado',
    techWord: 'container build',
    tool: 'Docker · ghcr.io',
    badge: '11 · BUILD DOCKER',
    z: 220,
    xOffset: 0,
    decision: 'Bloquea si falla',
    severity: 'blocking',
    simple: 'La pieza aprobada se encapsula en un contenedor Docker sellado con su etiqueta de versión única y se guarda en el almacén.',
    tech: 'docker buildx build con multi-stage caching, empaquetado OCI inmutable con hash SHA-256 y publicación segura en GitHub Container Registry.',
    rule: 'La construcción del contenedor debe compilar sin advertencias y pesar <= 1.5 GB.',
    status: 'ok'
  },

  // --- FASE D · ENTREGA (Z: 280 a 440) ---
  {
    num: 12,
    id: 'st-12',
    phase: 'D',
    name: 'Despliegue a staging',
    techWord: 'deploy staging',
    tool: 'GitHub Environments',
    badge: '12 · DESPLIEGUE STAGING',
    z: 305,
    xOffset: -12, // lado oeste
    decision: 'Bloquea si no arranca',
    severity: 'blocking',
    simple: 'Ensayo general en un entorno idéntico a producción para verificar que el servicio levanta y los puertos responden.',
    tech: 'Despliegue automatizado en cluster de Staging con helm/terraform, validación de probes HTTP /healthz y /readyz en menos de 30s.',
    rule: 'Health check HTTP 200 OK en 3 intentos consecutivos.',
    status: 'ok'
  },
  {
    num: 13,
    id: 'st-13',
    phase: 'D',
    name: 'Pruebas de humo',
    techWord: 'smoke tests (e2e)',
    tool: 'Playwright',
    badge: '13 · SMOKE TESTS',
    z: 340,
    xOffset: 0,
    decision: 'Bloquea',
    severity: 'blocking',
    simple: 'Navegadores automáticos hacen preguntas reales y ejecutan el camino crítico del usuario final sobre staging.',
    tech: 'Playwright headless ejecutando el flujo transaccional crítico: login, creación de pedido con agente y recepción de respuesta.',
    rule: '100% de los flujos de humo aprobados con latencia individual <= 3.5s.',
    status: 'ok'
  },
  {
    num: 14,
    id: 'st-14',
    phase: 'D',
    name: 'Aprobación humana',
    techWord: 'manual approval gate',
    tool: 'Centro de Operaciones',
    badge: '14 · APROBACIÓN HUMANA',
    z: 380,
    xOffset: 0,
    decision: 'Bloquea hasta aprobar',
    severity: 'blocking',
    simple: 'Compuerta física con barrera cerrada. Emite un pulso al Centro de Operaciones y espera el visto bueno de Juanse.',
    tech: 'GitHub Environments Required Reviewers: notificación con diff de cambios, métricas de staging y firma criptográfica de autorización.',
    rule: 'Requiere al menos 1 visto bueno de un aprobador autorizado del equipo.',
    status: 'waiting'
  },
  {
    num: 15,
    id: 'st-15',
    phase: 'D',
    name: 'Despliegue a producción',
    techWord: 'canary deployment',
    tool: 'Vercel · Cloud Run',
    badge: '15 · DESPLIEGUE CANARY',
    z: 420,
    xOffset: 0,
    decision: 'Informa y progresa',
    severity: 'info',
    simple: 'Publicación en vivo: primero se envía el 10% del tráfico al nuevo contenedor y, al verificar estabilidad, sube al 100%.',
    tech: 'Canary Release con router de tráfico porcentual (10% -> 25% -> 50% -> 100%) con validación automática de tasa de errores.',
    rule: 'Si la tasa de error en el canary supera el 0.5%, se aborta el desvío de tráfico inmediatamente.',
    status: 'ok'
  },

  // --- FASE E · DESPUÉS DE PUBLICAR (Z: 460 a 540) ---
  {
    num: 16,
    id: 'st-16',
    phase: 'E',
    name: 'Verificación posterior',
    techWord: 'telemetry & monitoring',
    tool: 'Sentry · LangSmith',
    badge: '16 · TELEMETRÍA Y TRAZAS',
    z: 485,
    xOffset: 16,
    decision: 'Alerta',
    severity: 'warning',
    simple: 'Torre de radar con antena parabólica y pantalla de trazas en vivo: vigila errores, latencia p95 y costos de modelo.',
    tech: 'Ingesta de trazas en tiempo real con Sentry para excepciones y LangSmith/Langfuse para llamadas a LLM, evaluando latencia y gasto en USD.',
    rule: 'Alerta si latencia p95 > 5.0s, tasa de errores > 1% o costo por conversación > $0.05 USD.',
    status: 'ok'
  },
  {
    num: 17,
    id: 'st-17',
    phase: 'E',
    name: 'Reversión (rollback)',
    techWord: 'automated rollback',
    tool: 'Registro de imágenes',
    badge: '17 · ROLLBACK AUTOMÁTICO',
    z: 520,
    xOffset: -16,
    decision: 'Restaura versión',
    severity: 'blocking',
    simple: 'Si Sentry detecta anomalías graves, esta estación toma la versión anterior guardada en el almacén y la reactiva en minutos.',
    tech: 'Reversión instantánea del puntero de despliegue a la imagen previa etiquetada en ghcr.io sin requerir nueva compilación.',
    rule: 'Tiempo objetivo de recuperación (MTTR) <= 3 minutos.',
    status: 'ok'
  },

  // --- FASE T · REPORTES Y NOTIFICACIÓN (Z: 560 a 620) ---
  {
    num: 18,
    id: 'st-18',
    phase: 'T',
    name: 'Reporte y notificación',
    techWord: 'reporting & alerts',
    tool: 'Slack · Pull Request',
    badge: '18 · REPORTE Y FEED',
    z: 575,
    xOffset: 0,
    decision: 'Informa',
    severity: 'info',
    simple: 'Publica el resumen en el pull request de GitHub, envía alertas al canal de Slack y alimenta el gran tablero final.',
    tech: 'Generación de GITHUB_STEP_SUMMARY en markdown, webhook de Slack con embed estructurado y persistencia de métricas para el dashboard.',
    rule: 'Notificación enviada en menos de 5 segundos tras finalizar cualquier flujo.',
    status: 'ok'
  }
];

export const CICD_NEIGHBORS = [
  {
    id: 'spacex',
    name: 'SpaceX',
    center: { x: 839, z: -60 },
    size: { width: 250, depth: 141 },
    height: 42,
    color: '#30363d',
    label: 'SpaceX (250 × 141 m)'
  },
  {
    id: 'binance',
    name: 'Binance',
    center: { x: 839, z: 215 },
    size: { width: 250, depth: 141 },
    height: 42,
    color: '#30363d',
    label: 'Binance (250 × 141 m)'
  },
  {
    id: 'frameworks',
    name: 'Campus Frameworks IA',
    // x: 690 a 1245 (centro 967.5, ancho 555) | z: 385 a 675 (centro 530, fondo 290)
    center: { x: 967.5, z: 530 },
    size: { width: 555, depth: 290 },
    height: 48,
    color: '#252b36',
    label: 'Campus de Frameworks (555 × 290 m)'
  },
  {
    id: 'memoria',
    name: 'Hangar Memoria',
    center: { x: 145, z: 270 },
    size: { width: 132, depth: 82 },
    height: 32,
    color: '#343b47',
    label: 'Hangar Memoria (132 × 82 m)'
  },
  {
    id: 'evals',
    name: 'Hangar Evals',
    center: { x: 145, z: 475 },
    size: { width: 132, depth: 82 },
    height: 32,
    color: '#343b47',
    label: 'Hangar Evals (132 × 82 m)'
  },
  {
    id: 'rag',
    name: 'Hangar RAG',
    center: { x: 145, z: 665 },
    size: { width: 132, depth: 82 },
    height: 32,
    color: '#343b47',
    label: 'Hangar RAG (132 × 82 m)'
  },
  {
    id: 'torre',
    name: 'Torre DevMinus',
    center: { x: 0, z: 0 },
    size: { width: 120, depth: 120 },
    height: 770,
    color: '#1a202c',
    label: 'Torre DevMinus (120 × 120 × 770 m)'
  }
];

export const WORK_ORIGINS = [
  { id: 'frontend', name: 'Frontend & UX', color: '#00d2ff', emissive: '#0097b2' },
  { id: 'backend', name: 'Backend & APIs', color: '#8c52ff', emissive: '#6d4aff' },
  { id: 'database', name: 'Bases de datos', color: '#00e676', emissive: '#16b364' },
  { id: 'harness', name: 'Arnés & LLMOps', color: '#ffb300', emissive: '#e09b00' }
];
