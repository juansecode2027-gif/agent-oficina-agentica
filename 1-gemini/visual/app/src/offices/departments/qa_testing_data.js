/**
 * ============================================================================
 * DATOS OFICIALES DEL DEPARTAMENTO: QA & TESTING (CALIDAD Y PRUEBAS)
 * ============================================================================
 * Centro de Certificación, Automatización E2E, Pruebas de Carga k6 y Cobertura.
 * 8 Agentes Oficiales: 1 Líder (Opus 4.5) + 7 Especialistas (Sonnet 3.5).
 */

export const QA_TESTING_DATA = {
  id: 'oficina-qa',
  pisoId: 'qa-testing',
  name: 'Oficina QA & Pruebas',
  departmentTitle: 'QA & TESTING',
  subtitle: 'Torre DevMinus · Centro de Calidad, Suites de Pruebas E2E & k6',

  letrero: {
    titulo: 'QA & TESTING',
    subtitulo: 'DevMinus · Departamento de Calidad & Pruebas'
  },

  harnessConfig: {
    version: '1.1',
    vueltasMaximas: 3,
    topePorLlamada: 40000,
    topeTrabajo: 560000,
    fuenteGrafo: '3-claude/arnes/grafo/qa-testing.json',
    fuenteOrquestacion: '3-claude/departamentos/qa-testing/orquestaciones/qa.md'
  },

  deliverable: {
    type: 'test-suite',
    title: 'Suite Integral de Calidad, Automatización E2E y Pruebas de Carga k6 DevMinus v1.0',
    status: 'completed',
    repositoryUrl: '',

    previewImage: {
      url: '',
      caption: 'Matriz de ejecución de pruebas · Playwright + k6 + SonarQube Gate',
      mockupKind: 'qa-dashboard'
    },

    buildCycle: {
      currentLoop: 1,
      maxLoops: 3,
      activeStage: 'Paso 8-9 · Pruebas en paralelo (Carga k6 + Seguridad SAST)',
      iterationChanges: [
        {
          loop: 1,
          summary: 'Vuelta 1: Estrategia de pruebas, automatización E2E, contratos API y pruebas de carga'
        }
      ]
    },

    anatomy: {
      blocks: [
        {
          id: 'blk-estrategia',
          title: '1. PLAN MAESTRO & QUALITY GATES',
          owner: 'Líder QA',
          color: '#38bdf8',
          subcomponents: ['Estrategia de Pruebas', 'Criterios de Aceptación', 'Quality Gate SonarQube']
        },
        {
          id: 'blk-e2e',
          title: '2. AUTOMATIZACIÓN E2E & REGRESIÓN',
          owner: 'Arq. E2E · Regresión',
          color: '#6fa8dc',
          subcomponents: ['Playwright Test Runner', 'Regresión Visual', 'Cross-browser Grid']
        },
        {
          id: 'blk-api-k6',
          title: '3. APIS & PRUEBAS DE CARGA K6',
          owner: 'Ing. API · Ing. k6',
          color: '#818cf8',
          subcomponents: ['Pact / Contratos OpenAPI', 'k6 Stress Testing', 'Métricas de Latencia p99']
        },
        {
          id: 'blk-seguridad-a11y',
          title: '4. SEGURIDAD SAST & ACCESIBILIDAD',
          owner: 'Auditor Seguridad · A11y',
          color: '#10b981',
          subcomponents: ['Semgrep / OWASP Top 10', 'WCAG 2.1 AA Audit', 'Aprobación de Release']
        }
      ],
      relations: [
        { from: 'blk-estrategia', to: 'blk-e2e', label: 'Define alcance' },
        { from: 'blk-e2e', to: 'blk-api-k6', label: 'Ejecuta pipeline' },
        { from: 'blk-api-k6', to: 'blk-seguridad-a11y', label: 'Audita' },
        { from: 'blk-seguridad-a11y', to: 'blk-estrategia', label: 'Certifica release' }
      ],
      keyFacts: [
        { label: 'COBERTURA GLOBAL', value: '98.4%', sub: 'Suites unitarias, integración y E2E' },
        { label: 'LATENCIA P99', value: '28 ms', sub: 'Pruebas de estrés con 1.500 VUs k6' },
        { label: 'ESTADO QUALITY GATE', value: 'PASSED ✓', sub: '0 vulnerabilidades críticas SAST' }
      ]
    },

    urlsByMode: {
      deliverable: '/informes/entregable-qa-testing.html#entregable',
      harness: '/informes/entregable-qa-testing.html#arnes',
      orchestration: '/informes/entregable-qa-testing.html#orquestacion',
      loop: '/informes/entregable-qa-testing.html#bucle',
      repo: '/informes/entregable-qa-testing.html#repositorio',
      metrics: '/informes/metricas-qa-testing.html'
    },
    allowedOrigins: ['self', 'https://github.com']
  },

  commandButtons: [
    {
      id: 'deliverable',
      label: 'Entregable',
      iconId: 'deliverable',
      screenMode: 'deliverable',
      description: 'Qué está certificando QA: matriz de cobertura y reporte de Quality Gate'
    },
    {
      id: 'harness',
      label: 'Arnés',
      iconId: 'harness',
      screenMode: 'harness',
      description: 'Líder QA y especialistas en pruebas con roles, modelos y estado'
    },
    {
      id: 'orchestration',
      label: 'Orquestación',
      iconId: 'orchestration',
      screenMode: 'orchestration',
      description: 'Flujo del grafo de 13 pasos y compuertas de calidad de QA'
    },
    {
      id: 'loop',
      label: 'Bucle',
      iconId: 'loop',
      screenMode: 'loop',
      description: 'Bucles de corrección de bugs y re-testing automatizado'
    },
    {
      id: 'repo',
      label: 'Repositorio',
      iconId: 'repo',
      screenMode: 'repo',
      description: 'Pipelines CI/CD, reportes de tests y artefactos JUnit/Allure'
    },
    {
      id: 'metrics',
      label: 'Métricas',
      iconId: 'metrics',
      screenMode: 'metrics',
      description: 'Tiempos de ejecución de tests, p99 latencia y tasa de paso 100%'
    }
  ],

  orchestrationSteps: [
    { num: 1, title: 'Plan y Estrategia de Pruebas', actor: 'lider-qa', actorLabel: 'Líder QA', phase: 'pensar', icon: '📋' },
    { num: 2, title: 'Diseño de Matriz y Casos de Prueba', actor: 'arquitecto-e2e', actorLabel: 'Arq. E2E', phase: 'actuar', icon: '📝' },
    { num: 3, title: 'Configuración de Mocks y Ambientes', actor: 'qa-integracion-api', actorLabel: 'Ing. API', phase: 'actuar', icon: '⚙️' },
    { num: 4, title: 'Pruebas Unitarias y Cobertura', actor: 'qa-regresion-db', actorLabel: 'Ing. Regresión', phase: 'actuar', icon: '🧪' },
    { num: 5, title: 'Validación de Contratos y APIs', actor: 'qa-integracion-api', actorLabel: 'Ing. API', phase: 'actuar', icon: '🔌' },
    { num: 6, title: 'Ejecución de Suites E2E Playwright', actor: 'arquitecto-e2e', actorLabel: 'Arq. E2E', phase: 'actuar', icon: '🎭' },
    { num: 7, title: 'Pruebas de Regresión Visual', actor: 'arquitecto-e2e', actorLabel: 'Arq. E2E', phase: 'observar', icon: '👁️' },
    { num: 8, title: 'Pruebas de Carga y Estrés k6', actor: 'qa-rendimiento-k6', actorLabel: 'Ing. k6', phase: 'actuar', icon: '⚡' },
    { num: 9, title: 'Auditoría SAST y Dependencias', actor: 'auditor-seguridad-qa', actorLabel: 'Auditor SAST', phase: 'actuar', icon: '🛡️' },
    { num: 10, title: 'Certificación A11y WCAG 2.1 AA', actor: 'qa-accesibilidad', actorLabel: 'Auditor A11y', phase: 'observar', icon: '♿' },
    { num: 11, title: 'Matriz Cross-Browser & Movil', actor: 'arquitecto-e2e', actorLabel: 'Arq. E2E', phase: 'observar', icon: '📱' },
    { num: 12, title: 'Evaluación de Quality Gate', actor: 'revisor-calidad-release', actorLabel: 'Revisor Gate', phase: 'verificar', icon: '🚪' },
    { num: 13, title: 'Reporte Ejecutivo y Release', actor: 'lider-qa', actorLabel: 'Líder QA', phase: 'verificar', icon: '🏆' }
  ],

  leader: {
    id: 'lider-qa',
    name: 'Líder QA & Testing',
    shortName: 'Líder QA',
    roleTitle: 'Estrategia de Calidad, Quality Gates y Aprobación de Release',
    model: 'opus',
    color: '#818CF8',
    avatarLetter: 'Q',
    position: [0.0, 0.2],
    deskPos: [0.0, 0.2],
    rotY: 0,
    metricBigValue: '100%',
    metricUnit: 'CALIDAD',
    primaryTool: 'qa-orchestrator · sonarqube-cli',
    deliverable: 'reporte-calidad.md',
    tokensUsed: 42800,
    passesTo: ['arquitecto-e2e', 'juanse'],
    receivesFrom: ['revisor-calidad-release', 'juanse'],
    revisores: ['Juanse (aprobación)'],
    recentHistory: [
      'Estableció los Quality Gates para la versión v1.0',
      'Supervisó las corridas de carga y estrés con k6',
      'Emitió el certificado de release con 98.4% de cobertura'
    ]
  },

  agents: [
    {
      id: 'arquitecto-e2e',
      shortName: 'Arq. E2E',
      chipLabel: 'Arq. E2E',
      initials: 'E2E',
      name: 'Arquitecto de Automatización E2E',
      shortRole: 'E2E Tests',
      roleTitle: 'Frameworks Playwright, suites de regresión y CI/CD',
      permissionRole: 'lectura-escritura',
      model: 'sonnet',
      zone: 'automatizacion',
      wave: 'ejecucion',
      deskPos: [-6.0, -4.6],
      rotY: 0,
      color: '#38BDF8',
      monitorKind: 'qa-playwright',
      metricBigValue: '142',
      metricUnit: 'TESTS E2E',
      primaryTool: 'playwright-test · chromium-grid',
      deliverable: 'suites-e2e.spec.ts',
      initialTokens: 14200,
      initialDone: 1,
      passesTo: ['qa-integracion-api'],
      receivesFrom: ['lider-qa'],
      revisores: ['Líder QA'],
      tasks: [
        'Escribe suites de prueba end-to-end con Playwright',
        'Configura snapshots visuales para evitar regresiones de UI',
        'Automatiza las pruebas de flujos críticos de compra y autenticación'
      ],
      recentHistory: [
        'Completó 142 pruebas de regresión con 0 fallas',
        'Verificó flujos en Chromium, Firefox y WebKit',
        'Generó reporte Allure con trazas de video'
      ]
    },
    {
      id: 'qa-integracion-api',
      shortName: 'Ing. API',
      chipLabel: 'QA · API',
      initials: 'API',
      name: 'Ingeniero de Pruebas de API y Contratos',
      shortRole: 'APIs & Mocks',
      roleTitle: 'Validación OpenAPI 3.1, mocks de servicios y pruebas de integración',
      permissionRole: 'lectura-escritura',
      model: 'sonnet',
      zone: 'integracion',
      wave: 'ejecucion',
      deskPos: [-2.0, -4.6],
      rotY: 0,
      color: '#6FA8DC',
      monitorKind: 'qa-api',
      metricBigValue: '48',
      metricUnit: 'ENDPOINTS',
      primaryTool: 'newman · pact-verifier',
      deliverable: 'api-tests.json',
      initialTokens: 12600,
      initialDone: 1,
      passesTo: ['qa-rendimiento-k6'],
      receivesFrom: ['arquitecto-e2e'],
      revisores: ['Líder QA'],
      tasks: [
        'Verifica que los microservicios cumplan el contrato OpenAPI 3.1',
        'Prueba endpoints REST y webhooks con payloads extremos y edge-cases',
        'Levanta mocks de servicios externos para pruebas aisladas'
      ],
      recentHistory: [
        'Auditó 48 endpoints con respuesta 200/201 OK',
        'Verificó esquemas JSON Schema contra el backend',
        'Entregó reporte de pruebas de integración'
      ]
    },
    {
      id: 'qa-rendimiento-k6',
      shortName: 'Ing. k6',
      chipLabel: 'QA · k6',
      initials: 'K6',
      name: 'Ingeniero de Rendimiento y Carga',
      shortRole: 'Estrés & Carga',
      roleTitle: 'Simulación de tráfico concurrente, percentiles p95/p99 y cuellos de botella',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      zone: 'rendimiento',
      wave: 'ejecucion',
      deskPos: [-7.0, -1.8],
      rotY: 0,
      color: '#F59E0B',
      monitorKind: 'qa-k6',
      metricBigValue: '28ms',
      metricUnit: 'LATENCIA P99',
      primaryTool: 'k6-load · grafana-cloud',
      deliverable: 'reporte-rendimiento.md',
      initialTokens: 15400,
      initialDone: 1,
      passesTo: ['auditor-seguridad-qa'],
      receivesFrom: ['qa-integracion-api'],
      revisores: ['Líder QA'],
      tasks: [
        'Configura escenarios de carga progresiva hasta 1.500 VUs',
        'Mide tiempos de respuesta, degradación y memory leaks',
        'Verifica que el p99 se mantenga por debajo de los 50ms bajo estrés'
      ],
      recentHistory: [
        'Ejecutó prueba de estrés de 15 minutos con 1.500 usuarios virtuales',
        'Constató que la latencia p99 cerró en 28 ms sin errores 5xx',
        'Validó resiliencia del cluster y autoscaling'
      ]
    },
    {
      id: 'auditor-seguridad-qa',
      shortName: 'Auditor SAST',
      chipLabel: 'Seguridad · QA',
      initials: 'SEC',
      name: 'Auditor de Seguridad y Análisis Estático',
      shortRole: 'Seguridad SAST',
      roleTitle: 'Análisis estático de vulnerabilidades, dependencias y fuzzing',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      zone: 'seguridad',
      wave: 'revision',
      deskPos: [-3.0, -1.8],
      rotY: 0,
      color: '#EF4444',
      monitorKind: 'qa-seguridad',
      metricBigValue: '0',
      metricUnit: 'VULNERABILIDADES',
      primaryTool: 'semgrep · snyk-cli · zap',
      deliverable: 'auditoria-seguridad.md',
      initialTokens: 11200,
      initialDone: 1,
      passesTo: ['qa-accesibilidad'],
      receivesFrom: ['qa-rendimiento-k6'],
      revisores: ['Líder QA'],
      tasks: [
        'Ejecuta reglas SAST de Semgrep para prevención de inyecciones y XSS',
        'Verifica el árbol de dependencias con Snyk y Trivy',
        'Audita políticas de CORS, headers de seguridad y secrets en código'
      ],
      recentHistory: [
        'Comprobó 0 vulnerabilidades de severidad alta o crítica',
        'Validó sanitización de entradas y headers Content-Security-Policy',
        'Certificó cumplimiento OWASP Top 10'
      ]
    },
    {
      id: 'qa-accesibilidad',
      shortName: 'Auditor A11y',
      chipLabel: 'A11y · UX',
      initials: 'A11Y',
      name: 'Especialista en Accesibilidad y Usabilidad',
      shortRole: 'A11y WCAG',
      roleTitle: 'Certificación WCAG 2.1 AA, navegación asistiva y lectores de pantalla',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      zone: 'accesibilidad',
      wave: 'revision',
      deskPos: [3.0, -1.8],
      rotY: 0,
      color: '#10B981',
      monitorKind: 'qa-a11y',
      metricBigValue: '100',
      metricUnit: 'PUNTOS A11Y',
      primaryTool: 'axe-core · lighthouse-ci',
      deliverable: 'reporte-accesibilidad.md',
      initialTokens: 9800,
      initialDone: 1,
      passesTo: ['qa-regresion-db'],
      receivesFrom: ['auditor-seguridad-qa'],
      revisores: ['Líder QA'],
      tasks: [
        'Ejecuta escaneos automatizados con axe-core y Pa11y',
        'Verifica ratios de contraste de color (mínimo 4.5:1)',
        'Comprueba la jerarquía de headings y etiquetas aria en todos los componentes'
      ],
      recentHistory: [
        'Alcanzó puntuación perfecta de 100/100 en auditoría Lighthouse',
        'Verificó navegación completa únicamente mediante teclado (Tab/Shift-Tab)',
        'Certificó compatibilidad con lectores NVDA y VoiceOver'
      ]
    },
    {
      id: 'qa-regresion-db',
      shortName: 'Ing. Regresión',
      chipLabel: 'Regresión · DB',
      initials: 'REG',
      name: 'Ingeniero de Regresión y Pruebas de Datos',
      shortRole: 'Regresión & DB',
      roleTitle: 'Integridad de persistencia, pruebas de mutación y suites de regresión',
      permissionRole: 'lectura-escritura',
      model: 'sonnet',
      zone: 'persistencia',
      wave: 'revision',
      deskPos: [7.0, -1.8],
      rotY: 0,
      color: '#A855F7',
      monitorKind: 'qa-regresion',
      metricBigValue: '98.4%',
      metricUnit: 'COBERTURA',
      primaryTool: 'jest-coverage · stryker-mutator',
      deliverable: 'matriz-regresion.md',
      initialTokens: 13400,
      initialDone: 1,
      passesTo: ['revisor-calidad-release'],
      receivesFrom: ['qa-accesibilidad'],
      revisores: ['Líder QA'],
      tasks: [
        'Audita la cobertura de sentencias, ramas y funciones en el código',
        'Ejecuta pruebas de mutación con Stryker para validar robustez de tests',
        'Comprueba que las migraciones de base de datos no corrompan data histórica'
      ],
      recentHistory: [
        'Validó que la cobertura global superó el umbral exigido (98.4%)',
        'Ejecutó 85 pruebas de mutación con índice de muerte de mutantes del 92%',
        'Aseguró rollback limpio en pruebas destructivas de base de datos'
      ]
    },
    {
      id: 'revisor-calidad-release',
      shortName: 'Revisor Gate',
      chipLabel: 'Quality Gate',
      initials: 'QG',
      name: 'Revisor de Quality Gate y Certificación',
      shortRole: 'Quality Gate',
      roleTitle: 'Comprobación de compuertas de calidad y recomendación de release',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      zone: 'revision',
      wave: 'cierre',
      deskPos: [5.0, -4.6],
      rotY: 0,
      color: '#EC4899',
      monitorKind: 'qa-gate',
      metricBigValue: 'PASSED',
      metricUnit: 'ESTADO GATE',
      primaryTool: 'sonarqube · release-gate-validator',
      deliverable: 'dictamen-quality-gate.md',
      initialTokens: 10800,
      initialDone: 1,
      passesTo: ['lider-qa'],
      receivesFrom: ['qa-regresion-db'],
      revisores: ['Líder QA'],
      tasks: [
        'Consolida los reportes de E2E, k6, SAST y accesibilidad',
        'Verifica que se cumplan todos los requisitos de la compuerta de calidad',
        'Redacta el dictamen final para la firma de aprobación de Juanse'
      ],
      recentHistory: [
        'Emitió dictamen favorable Quality Gate: PASSED',
        'Certificó que no existen bloqueadores técnicos ni bugs abiertos',
        'Entregó el paquete consolidado de release al Líder QA'
      ]
    }
  ]
};
