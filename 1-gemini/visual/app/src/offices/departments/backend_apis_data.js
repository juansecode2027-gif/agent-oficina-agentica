/**
 * ============================================================================
 * DATOS OFICIALES DEL DEPARTAMENTO: BACKEND & APIS (`3-claude/departamentos/backend-apis`)
 * ============================================================================
 * Fuente canónica:
 * - `3-claude/departamentos/backend-apis/LEEME.md` (8 agentes: 1 Líder + 7 Especialistas)
 * - `3-claude/departamentos/backend-apis/orquestaciones/nucleo-backend.md`
 * - `3-claude/arnes/grafo/backend-apis.json`
 */

export const BACKEND_APIS_DATA = {
  id: 'oficina-backend',
  pisoId: 'backend-apis',
  name: 'Oficina Backend & APIs',
  departmentTitle: 'Backend & APIs',
  subtitle: 'Torre DevMinus · 8 Agentes Oficiales (3-claude) · Datos simulados',

  letrero: {
    titulo: 'BACKEND & APIs',
    subtitulo: 'DevMinus · Departamento de Backend'
  },

  harnessConfig: {
    version: '1.1',
    vueltasMaximas: 3,
    topePorLlamada: 40000,
    topeTrabajo: 560000, // (8 agentes + 6) * 40.000
    fuenteGrafo: '3-claude/arnes/grafo/backend-apis.json',
    fuenteOrquestacion: '3-claude/departamentos/backend-apis/orquestaciones/nucleo-backend.md'
  },

  deliverable: {
    type: 'service',
    title: 'Pasarela Transaccional y Núcleo de APIs DevMinus v1.0 (OpenAPI 3.1 + PostgreSQL)',
    status: 'completed',
    repositoryUrl: '',

    previewImage: {
      url: '',
      caption: 'Topología de microservicios y esquema de persistencia',
      mockupKind: 'service-mesh'
    },

    buildCycle: {
      currentLoop: 1,
      maxLoops: 3,
      activeStage: 'Paso 10-11 · Revisión en paralelo (Pruebas + Seguridad)',
      iterationChanges: [
        {
          loop: 1,
          summary: 'Vuelta 1: Contrato OpenAPI 3.1, esquema relacional y endpoints transaccionales'
        }
      ]
    },

    anatomy: {
      blocks: [
        {
          id: 'blk-gateway',
          title: '1. CONTRATO DE API & GATEWAY',
          owner: 'Arquitecto de API',
          color: '#4b8dff',
          subcomponents: ['OpenAPI 3.1', 'Permisos por endpoint', 'Rate limiting']
        },
        {
          id: 'blk-servicios',
          title: '2. LÓGICA DE NEGOCIO & DOMINIO',
          owner: 'Ing. Servicios',
          color: '#38bdf8',
          subcomponents: ['Casos de uso', 'Idempotencia', 'Validación Zod']
        },
        {
          id: 'blk-persistencia',
          title: '3. PERSISTENCIA & MIGRACIONES',
          owner: 'Ing. Persistencia',
          color: '#f59e0b',
          subcomponents: ['PostgreSQL', 'Migraciones Zero-Downtime', 'Índices optimizados']
        },
        {
          id: 'blk-integraciones',
          title: '4. INTEGRACIONES & SEGURIDAD',
          owner: 'Ing. Integraciones · Revisor',
          color: '#22c55e',
          subcomponents: ['Clientes HTTP resilientes', 'Retries exponenciales', 'OWASP Top 10']
        }
      ],
      relations: [
        { from: 'blk-gateway', to: 'blk-servicios', label: 'Enruta peticiones' },
        { from: 'blk-servicios', to: 'blk-persistencia', label: 'Transacciones' },
        { from: 'blk-servicios', to: 'blk-integraciones', label: 'Webhooks/APIs' },
        { from: 'blk-persistencia', to: 'blk-gateway', label: 'Valida esquema' }
      ],
      keyFacts: [
        { label: 'LATENCIA P99', value: '18 ms', sub: 'Cero cuellos de botella en DB' },
        { label: 'EQUIPO OFICIAL', value: '8 Agentes', sub: '3 Líder/Especialistas Opus + 5 Sonnet' },
        { label: 'PRESUPUESTO TOPE', value: '210k / 560k', sub: 'Tope máximo: 560.000 tokens' }
      ]
    },

    urlsByMode: {
      deliverable: '/informes/entregable-backend-apis.html#entregable',
      harness: '/informes/entregable-backend-apis.html#arnes',
      orchestration: '/informes/entregable-backend-apis.html#orquestacion',
      loop: '/informes/entregable-backend-apis.html#bucle',
      repo: '/informes/entregable-backend-apis.html#repositorio',
      metrics: '/informes/metricas-backend-apis.html'
    },
    allowedOrigins: ['self', 'https://github.com']
  },

  commandButtons: [
    {
      id: 'deliverable',
      label: 'Entregable',
      iconId: 'deliverable',
      screenMode: 'deliverable',
      description: 'Qué está construyendo Backend: contrato de API, servicios y migraciones de DB'
    },
    {
      id: 'harness',
      label: 'Arnés',
      iconId: 'harness',
      screenMode: 'harness',
      description: 'Líder Backend y especialistas con rol, modelo y estado'
    },
    {
      id: 'orchestration',
      label: 'Orquestación',
      iconId: 'orchestration',
      screenMode: 'orchestration',
      description: 'Flujo del grafo de 13 pasos con sus 3 puertas de decisión humana'
    },
    {
      id: 'loop',
      label: 'Bucle',
      iconId: 'loop',
      screenMode: 'loop',
      description: 'Los 3 bucles de corrección: Calidad, Contrato (Arquitecto) y Migraciones'
    },
    {
      id: 'repo',
      label: 'Repositorio',
      iconId: 'repo',
      screenMode: 'repo',
      description: 'Copia de trabajo aislada y rama con endpoints y esquema SQL'
    },
    {
      id: 'metrics',
      label: 'Métricas',
      iconId: 'metrics',
      screenMode: 'metrics',
      description: 'Consumo de tokens, latencia, vueltas de corrección y estados'
    }
  ],

  creator: {
    id: 'juanse',
    name: 'Juanse',
    role: 'Puerta de aprobación humana',
    samplePrompts: [
      {
        text: 'Líder Backend, formula preguntas de DB y define contrato OpenAPI 3.1 con Arquitecto.',
        targets: ['lider-backend', 'arquitecto-api']
      },
      {
        text: 'Activa construcción en paralelo: Servicios de dominio, Persistencia SQL e Integraciones.',
        targets: ['ingeniero-servicios', 'ingeniero-persistencia', 'ingeniero-integraciones']
      },
      {
        text: 'Revisa migraciones destructivas y ejecuta pruebas de contrato y auditoría OWASP.',
        targets: ['tester-backend', 'revisor-seguridad-rendimiento', 'lider-backend']
      }
    ]
  },

  humanGate: {
    id: 'juanse',
    shortName: 'Juanse',
    chipLabel: 'Juanse · Aprueba',
    initials: 'JU',
    name: 'Juanse (Humano en el Bucle)',
    badgeText: 'HUMANO',
    role: 'Aprobador Oficial de DevMinus',
    shortRole: 'Aprueba',
    permissionRole: 'humano',
    model: 'humano',
    zone: 'juanse',
    standing: true,
    deskPos: [0.0, 6.2],
    rotY: Math.PI,
    color: '#D9A441',
    isJuanse: true,
    monitorsCount: 2,
    deliverables: ['respuestas-stack.md', 'aprobacion-migraciones.md', 'aprobacion-final.md'],
    summary: 'Responde preguntas (paso 3), aprueba migraciones destructivas (paso 9) y aprueba entrega final (paso 13).',
    passesTo: ['lider-backend'],
    receivesFrom: ['lider-backend', 'ingeniero-persistencia'],
    revisores: ['Solo Juanse aprueba'],
    recentHistory: [
      'Responde stack de base de datos e integraciones (paso 3)',
      'Revisa impacto de migraciones destructivas antes de correr (paso 9)',
      'Aprueba el paso a producción del backend (paso 13)'
    ]
  },

  leader: {
    id: 'lider-backend',
    shortName: 'Líder',
    chipLabel: '★ Líder · Coordina',
    initials: 'LB',
    alias: 'Líder',
    name: 'Líder Backend',
    badgeText: 'Líder',
    role: 'Líder general del piso',
    shortRole: 'Coordina',
    permissionRole: 'lider',
    model: 'opus',
    zone: 'coordina',
    standing: true,
    deskPos: [0.0, 0.2],
    rotY: 0,
    tokenCap: 40000,
    color: '#D9A441',
    crownType: 'halo-star',
    monitorsCount: 3,
    monitorKind: 'backend-lider',
    deliverables: ['preguntas.md', 'plan.md', 'resumen-aprobacion.md'],
    summary: 'Coordina preguntas de DB y stack, escribe plan.md y presenta el resumen final ante Juanse.',
    passesTo: ['juanse', 'arquitecto-api', 'ingeniero-servicios'],
    receivesFrom: ['analista-backend', 'juanse', 'revisor-seguridad-rendimiento'],
    revisores: ['Juanse (aprobación)'],
    recentHistory: [
      'Formula preguntas consolidadas (la base de datos primero)',
      'Coordina la construcción paralela entre servicios, DB e integraciones',
      'Consolida el resumen de API y migraciones para Juanse'
    ]
  },

  agents: [
    {
      id: 'analista-backend',
      shortName: 'Analista',
      chipLabel: 'Analista · Backend',
      initials: 'AB',
      name: 'Analista de backend',
      shortRole: 'Escaneo',
      roleTitle: 'Diagnóstico de servicios, DB y dependencias (Paso 1)',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      zone: 'analisis',
      wave: 'entrada',
      deskPos: [-6.0, -4.6],
      rotY: 0,
      color: '#C8643B',
      monitorKind: 'backend-analista',
      metricBigValue: '14',
      metricUnit: 'ENDPOINTS',
      primaryTool: 'scanner-ast · schema-inspector',
      deliverable: 'diagnostico.md',
      initialTokens: 11800,
      initialDone: 1,
      passesTo: ['lider-backend'],
      receivesFrom: [],
      revisores: ['Líder Backend'],
      tasks: [
        'Revisa la copia y escribe diagnostico.md: endpoints, DB y dependencias',
        'Analiza necesidades-backend.md recibido del piso Frontend',
        'Identifica lo que falta definir para formular preguntas'
      ],
      recentHistory: [
        'Inspeccionó esquema relacional y rutas existentes',
        'Cotejó requisitos de API con necesidades-backend.md',
        'Entregó diagnostico.md al Líder'
      ]
    },
    {
      id: 'arquitecto-api',
      shortName: 'Arquitecto',
      chipLabel: 'Arquitecto · API',
      initials: 'AA',
      name: 'Arquitecto de API',
      shortRole: 'Diseño',
      roleTitle: 'Contrato de API versionado y permisos por endpoint (Paso 5)',
      permissionRole: 'diseno',
      model: 'opus',
      zone: 'analisis',
      wave: 'diseno',
      deskPos: [0.0, -4.6],
      rotY: 0,
      color: '#3B82F6',
      monitorKind: 'backend-openapi',
      metricBigValue: 'v1.2',
      metricUnit: 'CONTRATO API',
      primaryTool: 'openapi-spec · api-contract',
      deliverable: 'contrato-api.md',
      initialTokens: 21500,
      initialDone: 2,
      passesTo: ['ingeniero-servicios', 'ingeniero-persistencia', 'ingeniero-integraciones'],
      receivesFrom: ['lider-backend'],
      revisores: ['Líder Backend'],
      tasks: [
        'Escribe contrato-api.md con versión OpenAPI 3.1 antes de escribir código',
        'Define permisos por endpoint y esquemas de entrada/salida',
        'Atiende el loop de contrato si se detectan divergencias'
      ],
      recentHistory: [
        'Diseñó especificación OpenAPI 3.1 completa',
        'Fijó códigos de error estándar y headers de idempotencia',
        'Notificó versión estable al equipo de Frontend'
      ]
    },
    {
      id: 'ingeniero-integraciones',
      shortName: 'Integraciones',
      chipLabel: 'Integraciones · API',
      initials: 'II',
      name: 'Ingeniero de integraciones',
      shortRole: 'Integración',
      roleTitle: 'Clientes HTTP externos, webhooks y resiliencia (Paso 8)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'integracion',
      wave: 'construir',
      optional: true,
      deskPos: [6.0, -4.6],
      rotY: 0,
      color: '#0D9488',
      monitorKind: 'backend-integraciones',
      metricBigValue: '3',
      metricUnit: 'CLIENTES EXT',
      primaryTool: 'http-resilience · webhook-handler',
      deliverable: 'cambios-ingeniero-integraciones.md',
      initialTokens: 16800,
      initialDone: 2,
      passesTo: ['tester-backend', 'revisor-seguridad-rendimiento'],
      receivesFrom: ['arquitecto-api'],
      revisores: ['Tester', 'Revisor Seguridad'],
      tasks: [
        'Implementa comunicación con pasarelas externas y webhooks',
        'Configura reintentos exponenciales y disyuntores de circuito',
        'Garantiza firma de webhooks entrantes y salientes'
      ],
      recentHistory: [
        'Configuró cliente con timeout estricto y retries',
        'Implementó verificación criptográfica de webhooks',
        'Entregó cambios-ingeniero-integraciones.md'
      ]
    },
    {
      id: 'ingeniero-servicios',
      shortName: 'Servicios',
      chipLabel: 'Servicios · Lógica',
      initials: 'IS',
      name: 'Ingeniero de servicios',
      shortRole: 'Servicios',
      roleTitle: 'Lógica de negocio, endpoints e idempotencia (Paso 6)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'construccion',
      wave: 'construir',
      deskPos: [-8.0, 1.0],
      rotY: 0,
      color: '#6366F1',
      monitorKind: 'backend-servicios',
      metricBigValue: '12',
      metricUnit: 'SERVICIOS DOM',
      primaryTool: 'ts-services · zod-validator',
      deliverable: 'cambios-ingeniero-servicios.md',
      initialTokens: 28400,
      initialDone: 3,
      passesTo: ['tester-backend', 'revisor-seguridad-rendimiento'],
      receivesFrom: ['arquitecto-api'],
      revisores: ['Tester', 'Revisor Seguridad'],
      tasks: [
        'Construye casos de uso y controladores según el contrato',
        'Implementa validación de entrada estricta y manejo de idempotencia',
        'Ajusta código ante hallazgos de pruebas o seguridad'
      ],
      recentHistory: [
        'Implementó casos de uso del dominio con validación Zod',
        'Garantizó idempotencia en operaciones transaccionales',
        'Completó entrega de código sin alterar esquema'
      ]
    },
    {
      id: 'ingeniero-persistencia',
      shortName: 'Persistencia',
      chipLabel: 'Persistencia · DB',
      initials: 'IP',
      name: 'Ingeniero de persistencia',
      shortRole: 'Persistencia',
      roleTitle: 'Esquema relacional, índices y migraciones SQL (Paso 7)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'construccion',
      wave: 'construir',
      deskPos: [-4.0, 1.0],
      rotY: 0,
      color: '#E11D48',
      monitorKind: 'backend-db',
      metricBigValue: '8',
      metricUnit: 'TABLAS SQL',
      primaryTool: 'pg-migrator · query-optimizer',
      deliverable: 'cambios-ingeniero-persistencia.md',
      initialTokens: 25100,
      initialDone: 3,
      passesTo: ['juanse', 'tester-backend'],
      receivesFrom: ['arquitecto-api'],
      revisores: ['Juanse (en migraciones)', 'Tester', 'Revisor Seguridad'],
      tasks: [
        'Diseña modelos relacionales y escribe migraciones idempotentes',
        'Prueba migraciones en la copia de trabajo local',
        'Pide aprobación de Juanse si la migración borra o altera datos'
      ],
      recentHistory: [
        'Escribió migraciones PostgreSQL con rollback asegurado',
        'Optimizó índices en llaves foráneas para consultas P99',
        'Presentó reporte de migración para Juanse en paso 9'
      ]
    },
    {
      id: 'tester-backend',
      shortName: 'Tester',
      chipLabel: 'Tester · Pruebas',
      initials: 'TB',
      name: 'Tester Backend',
      shortRole: 'Pruebas',
      roleTitle: 'Pruebas unitarias, de integración y de contrato (Paso 10)',
      permissionRole: 'pruebas',
      model: 'sonnet',
      zone: 'calidad',
      wave: 'revisar',
      deskPos: [4.0, 1.0],
      rotY: 0,
      color: '#10B981',
      monitorKind: 'backend-tests',
      metricBigValue: '44/44',
      metricUnit: 'PRUEBAS VERDES',
      primaryTool: 'vitest · supertest · pact',
      deliverable: 'reporte-pruebas.md',
      initialTokens: 19800,
      initialDone: 4,
      passesTo: ['lider-backend'],
      receivesFrom: ['ingeniero-servicios', 'ingeniero-persistencia', 'ingeniero-integraciones'],
      revisores: ['Líder Backend'],
      tasks: [
        'Ejecuta pruebas unitarias, de integración y de contrato',
        'Verifica que el código cumpla exactamente con contrato-api.md',
        'Activa loops de corrección hacia el especialista causante'
      ],
      recentHistory: [
        'Validó cobertura de contrato OpenAPI 3.1 al 100%',
        'Ejecutó 44 pruebas de integración con base de datos real',
        'Emitió reporte-pruebas.md con visto bueno'
      ]
    },
    {
      id: 'revisor-seguridad-rendimiento',
      shortName: 'Seguridad',
      chipLabel: 'Seguridad · Perf',
      initials: 'RS',
      name: 'Revisor de seguridad y rendimiento',
      shortRole: 'Auditoría',
      roleTitle: 'Auditoría de seguridad OWASP, consultas lentas y acceso (Paso 11)',
      permissionRole: 'solo-lectura',
      model: 'opus',
      zone: 'calidad',
      wave: 'revisar',
      deskPos: [8.0, 1.0],
      rotY: 0,
      color: '#7C3AED',
      monitorKind: 'backend-seguridad',
      metricBigValue: '0',
      metricUnit: 'RIESGOS OWASP',
      primaryTool: 'owasp-audit · sql-explain',
      deliverable: 'reporte-revision.md',
      initialTokens: 22600,
      initialDone: 3,
      passesTo: ['lider-backend'],
      receivesFrom: ['ingeniero-servicios', 'ingeniero-persistencia', 'ingeniero-integraciones'],
      revisores: ['Líder Backend'],
      tasks: [
        'Audita inyección SQL, manejo seguro de llaves y permisos de endpoints',
        'Revisa planes de ejecución EXPLAIN ANALYZE en consultas clave',
        'Emite reporte-revision.md con aprobación o motivos de devolución'
      ],
      recentHistory: [
        'Auditó protección ante inyección SQL y control de acceso',
        'Verificó ausencia de consultas N+1 en casos de uso',
        'Emitió reporte-revision.md sin alertas bloqueantes'
      ]
    }
  ],

  orchestrationSteps: [
    { id: 'diagnostico', nombre: 'diagnostico', tipo: 'paso', agentes: ['analista-backend'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'preguntas', nombre: 'preguntas', tipo: 'paso', agentes: ['lider-backend'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'responder-preguntas', nombre: 'Responder las preguntas del piso', tipo: 'aprobacion', agentes: [], grupo_paralelo: null, vuelve_a: [] },
    { id: 'plan', nombre: 'plan', tipo: 'paso', agentes: ['lider-backend'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'contrato', nombre: 'contrato', tipo: 'paso', agentes: ['arquitecto-api'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'servicios', nombre: 'servicios', tipo: 'paso', agentes: ['ingeniero-servicios'], grupo_paralelo: 'construir', vuelve_a: [] },
    { id: 'persistencia', nombre: 'persistencia', tipo: 'paso', agentes: ['ingeniero-persistencia'], grupo_paralelo: 'construir', vuelve_a: [] },
    { id: 'integraciones', nombre: 'integraciones', tipo: 'paso', agentes: ['ingeniero-integraciones'], grupo_paralelo: 'construir', vuelve_a: [] },
    {
      id: 'aprobar-migraciones',
      nombre: 'Aprobar migraciones que borran o cambian datos',
      tipo: 'aprobacion',
      agentes: [],
      grupo_paralelo: null,
      vuelve_a: [{ destino: 'persistencia', cuando: 'rechaza' }]
    },
    {
      id: 'pruebas',
      nombre: 'pruebas',
      tipo: 'revision',
      agentes: ['tester-backend'],
      grupo_paralelo: 'revisar',
      vuelve_a: [
        { destino: 'servicios', cuando: 'corrige' },
        { destino: 'persistencia', cuando: 'corrige' },
        { destino: 'integraciones', cuando: 'corrige' },
        { destino: 'contrato', cuando: 'corrige' }
      ]
    },
    {
      id: 'revision',
      nombre: 'revision',
      tipo: 'revision',
      agentes: ['revisor-seguridad-rendimiento'],
      grupo_paralelo: 'revisar',
      vuelve_a: [
        { destino: 'servicios', cuando: 'corrige' },
        { destino: 'persistencia', cuando: 'corrige' },
        { destino: 'integraciones', cuando: 'corrige' },
        { destino: 'contrato', cuando: 'corrige' }
      ]
    },
    { id: 'resumen', nombre: 'resumen', tipo: 'paso', agentes: ['lider-backend'], grupo_paralelo: null, vuelve_a: [] },
    {
      id: 'aprobacion',
      nombre: 'Aprobar el trabajo de Backend',
      tipo: 'aprobacion',
      agentes: [],
      grupo_paralelo: null,
      vuelve_a: [{ destino: 'plan', cuando: 'rechaza' }]
    }
  ],

  graphSteps: [
    { id: 'diagnostico', label: '1. Diagnóstico', agente: 'analista-backend', ola: 'entrada', output: 'diagnostico.md' },
    { id: 'preguntas', label: '2. Preguntas', agente: 'lider-backend', ola: 'coordina', output: 'preguntas.md' },
    { id: 'responder-preguntas', label: '3. Respuestas Juanse', agente: 'juanse', ola: 'aprobacion', output: 'respuestas.md' },
    { id: 'plan', label: '4. Plan', agente: 'lider-backend', ola: 'coordina', output: 'plan.md' },
    { id: 'contrato', label: '5. Contrato API', agente: 'arquitecto-api', ola: 'diseno', output: 'contrato-api.md' },
    { id: 'construir', label: '6-8. Construcción (3)', agente: 'ingeniero-servicios', ola: 'construir', output: 'servicios-db.md' },
    { id: 'aprobar-migraciones', label: '9. Migraciones Juanse', agente: 'juanse', ola: 'aprobacion', output: 'autorizacion-db.md' },
    { id: 'revisar', label: '10-11. Pruebas + Seguridad', agente: 'tester-backend', ola: 'revisar', output: 'reportes-revision.md' },
    { id: 'resumen', label: '12. Resumen', agente: 'lider-backend', ola: 'coordina', output: 'resumen-aprobacion.md' },
    { id: 'aprobacion', label: '13. Aprobación Juanse', agente: 'juanse', ola: 'aprobacion', output: 'aprobacion-final.md' }
  ],

  correctionLoops: [
    { id: 'Calidad', name: 'Calidad', trigger: 'Tester / Revisor → Ingeniero', detector: 'Tester / Seguridad', target: 'Ingeniero responsable', maxLoops: 3, maxIterations: 3 },
    { id: 'Contrato', name: 'Contrato', trigger: 'Tester / Ingeniero → Arquitecto', detector: 'Tester Backend', target: 'Arquitecto de API', maxLoops: 3, maxIterations: 3 },
    { id: 'Migraciones', name: 'Migraciones', trigger: 'Prueba local → Persistencia', detector: 'Ingeniero de persistencia', target: 'Ingeniero de persistencia', maxLoops: 3, maxIterations: 3 }
  ],

  initialTraceEvents: [
    {
      corrida: 'sim-be-1',
      ts: '2026-11-17T18:15:00Z',
      tipo: 'paso_iniciado',
      paso: 'diagnostico',
      agente: 'analista-backend',
      piso: 'backend-apis'
    },
    {
      corrida: 'sim-be-1',
      ts: '2026-11-17T18:18:00Z',
      tipo: 'paso_completado',
      paso: 'diagnostico',
      agente: 'analista-backend',
      piso: 'backend-apis'
    },
    {
      corrida: 'sim-be-1',
      ts: '2026-11-17T18:19:00Z',
      tipo: 'paso_iniciado',
      paso: 'preguntas',
      agente: 'lider-backend',
      piso: 'backend-apis'
    },
    {
      corrida: 'sim-be-1',
      ts: '2026-11-17T18:21:00Z',
      tipo: 'paso_completado',
      paso: 'preguntas',
      agente: 'lider-backend',
      piso: 'backend-apis'
    },
    {
      corrida: 'sim-be-1',
      ts: '2026-11-17T18:22:00Z',
      tipo: 'paso_iniciado',
      paso: 'responder-preguntas',
      agente: 'juanse',
      piso: 'backend-apis'
    },
    {
      corrida: 'sim-be-1',
      ts: '2026-11-17T18:24:00Z',
      tipo: 'paso_completado',
      paso: 'responder-preguntas',
      agente: 'juanse',
      piso: 'backend-apis'
    },
    {
      corrida: 'sim-be-1',
      ts: '2026-11-17T18:25:00Z',
      tipo: 'paso_iniciado',
      paso: 'plan',
      agente: 'lider-backend',
      piso: 'backend-apis'
    }
  ],

  simulatedRepo: {
    name: 'devminus-suite / copia-trabajo-be',
    branch: 'feat/backend-apis-core-v1',
    baseBranch: 'main',
    workingCopyRule: 'Copia aislada del arnés (nunca toca producción)',
    prNumber: '#144',
    prTitle: 'feat(backend-apis): Contrato OpenAPI 3.1, migraciones SQL y suite de pruebas',
    prStatus: 'CHECKS PASSING · 44/44 PRUEBAS VERDES',
    testsPassing: '44 / 44',
    buildStatus: 'BUILD VERDE',
    recentCommits: [
      { hash: 'f21a40c', author: 'Servicios · Dominio', msg: 'feat(services): casos de uso con validación Zod', timeAgo: '4 min' },
      { hash: 'd903e1a', author: 'Persistencia · DB', msg: 'feat(db): migraciones PostgreSQL e índices optimizados', timeAgo: '8 min' },
      { hash: 'a12c87b', author: 'Arquitecto · API', msg: 'chore(openapi): especificación OpenAPI 3.1 validada', timeAgo: '15 min' }
    ],
    touchedFiles: [
      { path: 'diagnostico.md', by: 'Analista', owner: 'Analista', delta: '+72 -0', status: 'APROBADO' },
      { path: 'plan.md', by: 'Líder', owner: 'Líder', delta: '+92 -6', status: 'ACTIVO' },
      { path: 'contrato-api.md', by: 'Arquitecto', owner: 'Arquitecto', delta: '+180 -0', status: 'APROBADO' },
      { path: 'src/services/TransactionService.ts', by: 'Servicios', owner: 'Servicios', delta: '+240 -12', status: 'VERDE' },
      { path: 'migrations/001_init_schema.sql', by: 'Persistencia', owner: 'Persistencia', delta: '+110 -0', status: 'VERDE' },
      { path: 'resumen-aprobacion.md', by: 'Líder', owner: 'Líder', delta: '+55 -0', status: 'EN ESPERA' }
    ]
  }
};

export { buildOfficeStagesList } from './ai_engineering_data.js';
