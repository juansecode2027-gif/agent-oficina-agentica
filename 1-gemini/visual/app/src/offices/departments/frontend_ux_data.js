/**
 * ============================================================================
 * DATOS OFICIALES DEL DEPARTAMENTO: FRONTEND & UX (`3-claude/departamentos/frontend-ux`)
 * ============================================================================
 * Fuente canónica:
 * - `3-claude/departamentos/frontend-ux/LEEME.md` (7 agentes: 1 Líder + 6 Especialistas)
 * - `3-claude/departamentos/frontend-ux/orquestaciones/frontend.md`
 * - `3-claude/arnes/grafo/frontend-ux.json`
 */

export const FRONTEND_UX_DATA = {
  id: 'oficina-frontend',
  pisoId: 'frontend-ux',
  name: 'Oficina Frontend & UX',
  departmentTitle: 'Frontend & UX',
  subtitle: 'Torre DevMinus · 7 Agentes Oficiales (3-claude) · Datos simulados',

  letrero: {
    titulo: 'FRONTEND & UX',
    subtitulo: 'DevMinus · Departamento de Frontend'
  },

  harnessConfig: {
    version: '1.1',
    vueltasMaximas: 3,
    topePorLlamada: 40000,
    topeTrabajo: 520000, // (7 agentes + 6) * 40.000
    fuenteGrafo: '3-claude/arnes/grafo/frontend-ux.json',
    fuenteOrquestacion: '3-claude/departamentos/frontend-ux/orquestaciones/frontend.md'
  },

  deliverable: {
    type: 'web',
    title: 'Portal y Suite Frontend DevMinus v1.0 (React + Vite + Zustand)',
    status: 'building',
    repositoryUrl: '',

    previewImage: {
      url: '',
      caption: 'Maqueta interactiva en canvas · Componentes accesibles y estado reactivo',
      mockupKind: 'web-landing'
    },

    buildCycle: {
      currentLoop: 1,
      maxLoops: 3,
      activeStage: 'Paso 6-7 · Construcción en paralelo (Componentes + Estado)',
      iterationChanges: [
        {
          loop: 1,
          summary: 'Vuelta 1: Diagnóstico de interfaz, maqueta de pantallas y armado modular'
        }
      ]
    },

    anatomy: {
      blocks: [
        {
          id: 'blk-ui-shell',
          title: '1. UI SHELL & ROUTER',
          owner: 'Líder · Diseñador',
          color: '#4b8dff',
          subcomponents: ['Vite + React 18', 'Enrutamiento SPA', 'Diseño Responsive']
        },
        {
          id: 'blk-componentes',
          title: '2. DESIGN SYSTEM & COMPONENTES',
          owner: 'Ing. Componentes',
          color: '#38bdf8',
          subcomponents: ['CSS Modules', 'Tokens de Diseño', 'Accesibilidad WCAG AA']
        },
        {
          id: 'blk-estado',
          title: '3. GESTIÓN DE ESTADO Y APIS',
          owner: 'Ing. Estado y Datos',
          color: '#f59e0b',
          subcomponents: ['Zustand Store', 'Optimistic UI', 'Manejo de Errores']
        },
        {
          id: 'blk-calidad',
          title: '4. PRUEBAS Y CONTROL DE CALIDAD',
          owner: 'Tester · Revisor Calidad',
          color: '#22c55e',
          subcomponents: ['Playwright E2E', 'Pruebas Unitarias', 'Auditoría A11y']
        }
      ],
      relations: [
        { from: 'blk-ui-shell', to: 'blk-componentes', label: 'Estructura' },
        { from: 'blk-componentes', to: 'blk-estado', label: 'Enlaza datos' },
        { from: 'blk-estado', to: 'blk-calidad', label: 'Verifica' },
        { from: 'blk-calidad', to: 'blk-componentes', label: 'Corrige (≤3 vueltas)' }
      ],
      keyFacts: [
        { label: 'ACCESIBILIDAD WCAG', value: '100% AA', sub: 'Foco visible, aria-labels y contraste' },
        { label: 'EQUIPO OFICIAL', value: '7 Agentes', sub: '1 Líder Opus + 6 Especialistas Sonnet' },
        { label: 'PRESUPUESTO TOPE', value: '168k / 520k', sub: 'Tope máximo: 520.000 tokens' }
      ]
    },

    urlsByMode: {
      deliverable: '/informes/entregable-frontend-ux.html#entregable',
      harness: '/informes/entregable-frontend-ux.html#arnes',
      orchestration: '/informes/entregable-frontend-ux.html#orquestacion',
      loop: '/informes/entregable-frontend-ux.html#bucle',
      repo: '/informes/entregable-frontend-ux.html#repositorio',
      metrics: '/informes/metricas-frontend-ux.html'
    },
    allowedOrigins: ['self', 'https://github.com']
  },

  commandButtons: [
    {
      id: 'deliverable',
      label: 'Entregable',
      iconId: 'deliverable',
      screenMode: 'deliverable',
      description: 'Qué está construyendo Frontend: maqueta de la interfaz y anatomía de componentes'
    },
    {
      id: 'harness',
      label: 'Arnés',
      iconId: 'harness',
      screenMode: 'harness',
      description: 'Líder Frontend y especialistas con rol, modelo y estado'
    },
    {
      id: 'orchestration',
      label: 'Orquestación',
      iconId: 'orchestration',
      screenMode: 'orchestration',
      description: 'Flujo del grafo de 12 pasos y grupos paralelos de Frontend'
    },
    {
      id: 'loop',
      label: 'Bucle',
      iconId: 'loop',
      screenMode: 'loop',
      description: 'Los dos bucles de corrección: Calidad (Tester/Revisor) y Diseño (UX/UI)'
    },
    {
      id: 'repo',
      label: 'Repositorio',
      iconId: 'repo',
      screenMode: 'repo',
      description: 'Copia de trabajo aislada y rama con los cambios de interfaz'
    },
    {
      id: 'metrics',
      label: 'Métricas',
      iconId: 'metrics',
      screenMode: 'metrics',
      description: 'Consumo de tokens, vueltas de corrección y estados del piso'
    }
  ],

  creator: {
    id: 'juanse',
    name: 'Juanse',
    role: 'Puerta de aprobación humana',
    samplePrompts: [
      {
        text: 'Líder Frontend, formula las preguntas del stack y coordina la maqueta accesible.',
        targets: ['lider-frontend', 'analista-interfaz']
      },
      {
        text: 'Activa construcción en paralelo de Componentes modulares y Estado con Zustand.',
        targets: ['ingeniero-componentes', 'ingeniero-estado-datos']
      },
      {
        text: 'Ejecuta suite de pruebas Playwright y revisión de calidad WCAG antes de entregar.',
        targets: ['tester-frontend', 'revisor-calidad', 'lider-frontend']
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
    deliverables: ['respuestas-preguntas.md', 'aprobacion-final.md'],
    summary: 'Responde preguntas de stack en el paso 3 y aprueba entrega final en el paso 12.',
    passesTo: ['lider-frontend'],
    receivesFrom: ['lider-frontend'],
    revisores: ['Solo Juanse aprueba'],
    recentHistory: [
      'Responde las preguntas consolidadas del piso',
      'Evalúa reporte de pruebas y accesibilidad',
      'Aprueba o devuelve al plan cuando corresponde'
    ]
  },

  leader: {
    id: 'lider-frontend',
    shortName: 'Líder',
    chipLabel: '★ Líder · Coordina',
    initials: 'LF',
    alias: 'Líder',
    name: 'Líder Frontend',
    badgeText: 'Líder',
    role: 'Líder orquestador del piso',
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
    deliverables: ['preguntas.md', 'plan.md', 'resumen-aprobacion.md'],
    summary: 'Junta preguntas para Juanse, escribe plan.md con objetivos medibles y presenta el resumen final.',
    passesTo: ['juanse', 'disenador-ux-ui', 'ingeniero-componentes'],
    receivesFrom: ['analista-interfaz', 'juanse', 'revisor-calidad'],
    revisores: ['Juanse (aprobación)'],
    recentHistory: [
      'Formula preguntas unificadas del stack',
      'Mide el tamaño del encargo (router modo sombra)',
      'Consolida resumen y entrega para Juanse'
    ]
  },

  agents: [
    {
      id: 'analista-interfaz',
      shortName: 'Analista',
      chipLabel: 'Analista · Interfaz',
      initials: 'AI',
      name: 'Analista de interfaz',
      shortRole: 'Escaneo',
      roleTitle: 'Diagnóstico del repositorio y componentes (Paso 1)',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      zone: 'entrada',
      wave: 'entrada',
      deskPos: [-6.0, -4.6],
      rotY: 0,
      color: '#C8643B',
      monitorKind: 'diagnostico',
      metricBigValue: '18',
      metricUnit: 'ARCHIVOS UI',
      primaryTool: 'scanner-ast · lectura-copia',
      deliverable: 'diagnostico.md',
      initialTokens: 12400,
      initialDone: 1,
      passesTo: ['lider-frontend'],
      receivesFrom: [],
      revisores: ['Líder Frontend'],
      tasks: [
        'Revisa la copia y detecta stack, páginas y componentes',
        'Identifica problemas de accesibilidad y lo que falta definir',
        'Entrega diagnostico.md al Líder'
      ],
      recentHistory: [
        'Escaneó estructura de carpetas y dependencias de UI',
        'Identificó componentes reutilizables existentes',
        'Entregó diagnostico.md para formular preguntas'
      ]
    },
    {
      id: 'disenador-ux-ui',
      shortName: 'Diseñador',
      chipLabel: 'Diseñador · UX/UI',
      initials: 'DI',
      name: 'Diseñador UX/UI',
      shortRole: 'Diseño',
      roleTitle: 'Maqueta y revisión de diseño (Pasos 5 y 8)',
      permissionRole: 'diseno',
      model: 'sonnet',
      zone: 'diseno',
      wave: 'diseno',
      optional: true,
      deskPos: [6.0, -4.6],
      rotY: 0,
      color: '#A855F7',
      monitorKind: 'arquitectura',
      metricBigValue: '8',
      metricUnit: 'PANTALLAS UI',
      primaryTool: 'design-tokens · maqueta-spec',
      deliverable: 'maqueta.md',
      initialTokens: 18200,
      initialDone: 2,
      passesTo: ['ingeniero-componentes'],
      receivesFrom: ['lider-frontend'],
      revisores: ['Líder Frontend'],
      tasks: [
        'Escribe maqueta.md con branding, pantallas y recorrido',
        'Compara cada pantalla construida contra la maqueta',
        'Devuelve ajustes concretos al Ingeniero de componentes'
      ],
      recentHistory: [
        'Definió tokens de color, tipografía y espaciado',
        'Especificó estados vacío, cargando y error',
        'Realizó revisión visual de pantallas principales'
      ]
    },
    {
      id: 'ingeniero-componentes',
      shortName: 'Componentes',
      chipLabel: 'Componentes · UI',
      initials: 'IC',
      name: 'Ingeniero de componentes',
      shortRole: 'Construcción',
      roleTitle: 'Construcción de componentes y accesibilidad (Paso 6)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'construccion',
      wave: 'construir',
      deskPos: [-8.0, 1.0],
      rotY: 0,
      color: '#0284C7',
      monitorKind: 'prompts',
      metricBigValue: '24',
      metricUnit: 'COMPONENTES',
      primaryTool: 'react-builder · css-modules',
      deliverable: 'cambios-ingeniero-componentes.md',
      initialTokens: 26800,
      initialDone: 3,
      passesTo: ['disenador-ux-ui', 'tester-frontend', 'revisor-calidad'],
      receivesFrom: ['lider-frontend', 'disenador-ux-ui'],
      revisores: ['Diseñador UX/UI', 'Tester', 'Revisor Calidad'],
      tasks: [
        'Construye componentes modulares en React con CSS Modules',
        'Garantiza accesibilidad básica: etiquetas, foco y contraste',
        'Corrige diferencias reportadas por el Diseñador'
      ],
      recentHistory: [
        'Construyó layout principal y componentes de tarjetas',
        'Implementó navegación por teclado y etiquetas ARIA',
        'Ajustó estilos tras devolución del loop de diseño'
      ]
    },
    {
      id: 'ingeniero-estado-datos',
      shortName: 'Estado',
      chipLabel: 'Estado · Datos',
      initials: 'IE',
      name: 'Ingeniero de estado y datos',
      shortRole: 'Estado',
      roleTitle: 'Gestión de estado, hooks y comunicación (Paso 7)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'construccion',
      wave: 'construir',
      optional: true,
      deskPos: [-4.0, 1.0],
      rotY: 0,
      color: '#D97706',
      monitorKind: 'mcp',
      metricBigValue: '4',
      metricUnit: 'STORES ZUSTAND',
      primaryTool: 'zustand · fetch-client',
      deliverable: 'cambios-ingeniero-estado-datos.md',
      initialTokens: 19400,
      initialDone: 2,
      passesTo: ['tester-frontend', 'revisor-calidad'],
      receivesFrom: ['lider-frontend'],
      revisores: ['Tester', 'Revisor Calidad'],
      tasks: [
        'Organiza stores de Zustand y selectores eficientes',
        'Configura consumo de API mediante variables de entorno',
        'Entrega lista de necesidades-backend.md para Datos y Backend'
      ],
      recentHistory: [
        'Definió store global y caché de consultas locales',
        'Aisló llamadas HTTP con manejo de errores desacoplado',
        'Documentó necesidades-backend.md para el arnés'
      ]
    },
    {
      id: 'tester-frontend',
      shortName: 'Tester',
      chipLabel: 'Tester · Pruebas',
      initials: 'TF',
      name: 'Tester Frontend',
      shortRole: 'Pruebas',
      roleTitle: 'Pruebas unitarias, integración y e2e (Paso 9)',
      permissionRole: 'pruebas',
      model: 'sonnet',
      zone: 'calidad',
      wave: 'revisar',
      deskPos: [4.0, 1.0],
      rotY: 0,
      color: '#16A34A',
      monitorKind: 'jest',
      metricBigValue: '32/32',
      metricUnit: 'PRUEBAS VERDES',
      primaryTool: 'playwright · vitest',
      deliverable: 'reporte-pruebas.md',
      initialTokens: 18100,
      initialDone: 3,
      passesTo: ['lider-frontend'],
      receivesFrom: ['ingeniero-componentes', 'ingeniero-estado-datos'],
      revisores: ['Líder Frontend'],
      tasks: [
        'Escribe y ejecuta pruebas de componentes y flujos de usuario',
        'Verifica que no haya regresiones visuales ni de funcionalidad',
        'Emite reporte-pruebas.md para el Líder'
      ],
      recentHistory: [
        'Ejecutó suite de pruebas de renderizado en Vitest',
        'Validó recorridos críticos con Playwright sin fallas',
        'Aprobó suite con 32 pruebas verdes'
      ]
    },
    {
      id: 'revisor-calidad',
      shortName: 'Calidad',
      chipLabel: 'Calidad · A11y',
      initials: 'RC',
      name: 'Revisor de calidad',
      shortRole: 'Auditoría',
      roleTitle: 'Revisión de calidad, accesibilidad y branding (Paso 10)',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      zone: 'calidad',
      wave: 'revisar',
      deskPos: [8.0, 1.0],
      rotY: 0,
      color: '#9333EA',
      monitorKind: 'seguridad',
      metricBigValue: '0',
      metricUnit: 'HALLAZGOS A11Y',
      primaryTool: 'axe-core · linter-reglas',
      deliverable: 'reporte-revision.md',
      initialTokens: 15300,
      initialDone: 3,
      passesTo: ['lider-frontend'],
      receivesFrom: ['ingeniero-componentes', 'ingeniero-estado-datos'],
      revisores: ['Líder Frontend'],
      tasks: [
        'Audita apego estricto a las 18 reglas del arnés y branding',
        'Verifica que no se dupliquen componentes ni se agreguen librerías sueltas',
        'Emite reporte-revision.md con aprobación o lista de ajustes'
      ],
      recentHistory: [
        'Auditó contraste y etiquetas accesibles con axe-core',
        'Confirmó consistencia con el diseño preexistente',
        'Emitió visto bueno sin hallazgos bloqueantes'
      ]
    }
  ],

  orchestrationSteps: [
    { id: 'diagnostico', nombre: 'diagnostico', tipo: 'paso', agentes: ['analista-interfaz'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'preguntas', nombre: 'preguntas', tipo: 'paso', agentes: ['lider-frontend'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'responder-preguntas', nombre: 'Responder las preguntas del piso', tipo: 'aprobacion', agentes: [], grupo_paralelo: null, vuelve_a: [] },
    { id: 'plan', nombre: 'plan', tipo: 'paso', agentes: ['lider-frontend'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'maqueta', nombre: 'maqueta', tipo: 'paso', agentes: ['disenador-ux-ui'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'componentes', nombre: 'componentes', tipo: 'paso', agentes: ['ingeniero-componentes'], grupo_paralelo: 'construir', vuelve_a: [] },
    { id: 'estado', nombre: 'estado', tipo: 'paso', agentes: ['ingeniero-estado-datos'], grupo_paralelo: 'construir', vuelve_a: [] },
    {
      id: 'revision-diseno',
      nombre: 'revision-diseno',
      tipo: 'revision',
      agentes: ['disenador-ux-ui'],
      grupo_paralelo: null,
      vuelve_a: [{ destino: 'componentes', cuando: 'corrige' }]
    },
    {
      id: 'pruebas',
      nombre: 'pruebas',
      tipo: 'revision',
      agentes: ['tester-frontend'],
      grupo_paralelo: 'revisar',
      vuelve_a: [
        { destino: 'componentes', cuando: 'corrige' },
        { destino: 'estado', cuando: 'corrige' }
      ]
    },
    {
      id: 'calidad',
      nombre: 'calidad',
      tipo: 'revision',
      agentes: ['revisor-calidad'],
      grupo_paralelo: 'revisar',
      vuelve_a: [
        { destino: 'componentes', cuando: 'corrige' },
        { destino: 'estado', cuando: 'corrige' }
      ]
    },
    { id: 'resumen', nombre: 'resumen', tipo: 'paso', agentes: ['lider-frontend'], grupo_paralelo: null, vuelve_a: [] },
    {
      id: 'aprobacion',
      nombre: 'Aprobar el trabajo de Frontend',
      tipo: 'aprobacion',
      agentes: [],
      grupo_paralelo: null,
      vuelve_a: [{ destino: 'plan', cuando: 'rechaza' }]
    }
  ],

  graphSteps: [
    { id: 'diagnostico', label: '1. Diagnóstico', agente: 'analista-interfaz', ola: 'entrada', output: 'diagnostico.md' },
    { id: 'preguntas', label: '2. Preguntas', agente: 'lider-frontend', ola: 'coordina', output: 'preguntas.md' },
    { id: 'responder-preguntas', label: '3. Respuestas Juanse', agente: 'juanse', ola: 'aprobacion', output: 'respuestas.md' },
    { id: 'plan', label: '4. Plan', agente: 'lider-frontend', ola: 'coordina', output: 'plan.md' },
    { id: 'maqueta', label: '5. Maqueta (opc)', agente: 'disenador-ux-ui', ola: 'diseno', output: 'maqueta.md' },
    { id: 'construir', label: '6-7. Componentes + Estado', agente: 'ingeniero-componentes', ola: 'construir', output: 'cambios-ui.md' },
    { id: 'revision-diseno', label: '8. Revisión Diseño', agente: 'disenador-ux-ui', ola: 'diseno', output: 'ajustes-diseno.md' },
    { id: 'revisar', label: '9-10. Pruebas + Calidad', agente: 'tester-frontend', ola: 'revisar', output: 'reportes-calidad.md' },
    { id: 'resumen', label: '11. Resumen', agente: 'lider-frontend', ola: 'coordina', output: 'resumen-aprobacion.md' },
    { id: 'aprobacion', label: '12. Aprobación Juanse', agente: 'juanse', ola: 'aprobacion', output: 'aprobacion-final.md' }
  ],

  correctionLoops: [
    { id: 'Diseno', name: 'Diseño', trigger: 'Diseñador → Componentes', detector: 'Diseñador UX/UI', target: 'Ingeniero de componentes', maxLoops: 3, maxIterations: 3 },
    { id: 'Calidad', name: 'Calidad', trigger: 'Tester / Calidad → Ingenieros', detector: 'Tester Frontend / Revisor Calidad', target: 'Ingeniero responsable', maxLoops: 3, maxIterations: 3 }
  ],

  initialTraceEvents: [
    {
      corrida: 'sim-fe-1',
      ts: '2026-11-17T18:00:00Z',
      tipo: 'paso_iniciado',
      paso: 'diagnostico',
      agente: 'analista-interfaz',
      piso: 'frontend-ux'
    },
    {
      corrida: 'sim-fe-1',
      ts: '2026-11-17T18:03:00Z',
      tipo: 'paso_completado',
      paso: 'diagnostico',
      agente: 'analista-interfaz',
      piso: 'frontend-ux'
    },
    {
      corrida: 'sim-fe-1',
      ts: '2026-11-17T18:04:00Z',
      tipo: 'paso_iniciado',
      paso: 'preguntas',
      agente: 'lider-frontend',
      piso: 'frontend-ux'
    },
    {
      corrida: 'sim-fe-1',
      ts: '2026-11-17T18:06:00Z',
      tipo: 'paso_completado',
      paso: 'preguntas',
      agente: 'lider-frontend',
      piso: 'frontend-ux'
    },
    {
      corrida: 'sim-fe-1',
      ts: '2026-11-17T18:07:00Z',
      tipo: 'paso_iniciado',
      paso: 'responder-preguntas',
      agente: 'juanse',
      piso: 'frontend-ux'
    },
    {
      corrida: 'sim-fe-1',
      ts: '2026-11-17T18:09:00Z',
      tipo: 'paso_completado',
      paso: 'responder-preguntas',
      agente: 'juanse',
      piso: 'frontend-ux'
    },
    {
      corrida: 'sim-fe-1',
      ts: '2026-11-17T18:10:00Z',
      tipo: 'paso_iniciado',
      paso: 'plan',
      agente: 'lider-frontend',
      piso: 'frontend-ux'
    }
  ],

  simulatedRepo: {
    name: 'devminus-suite / copia-trabajo-fe',
    branch: 'feat/frontend-ux-redesign-v1',
    baseBranch: 'main',
    workingCopyRule: 'Copia aislada del arnés (nunca toca producción)',
    prNumber: '#143',
    prTitle: 'feat(frontend-ux): Interfaz moderna accesible, stores Zustand y suite Playwright',
    prStatus: 'CHECKS PASSING · 32/32 PRUEBAS VERDES',
    testsPassing: '32 / 32',
    buildStatus: 'BUILD VERDE',
    recentCommits: [
      { hash: 'b12a84f', author: 'Componentes · UI', msg: 'feat(ui): componentes modulares con CSS Modules y A11y', timeAgo: '3 min' },
      { hash: 'e48a129', author: 'Estado · Datos', msg: 'feat(store): Zustand store centralizado y variables .env', timeAgo: '7 min' },
      { hash: 'c9823ef', author: 'Diseñador · UX', msg: 'chore(tokens): tokens CSS y microinteracciones fluidas', timeAgo: '12 min' }
    ],
    touchedFiles: [
      { path: 'diagnostico.md', by: 'Analista', owner: 'Analista', delta: '+64 -0', status: 'APROBADO' },
      { path: 'plan.md', by: 'Líder', owner: 'Líder', delta: '+88 -4', status: 'ACTIVO' },
      { path: 'maqueta.md', by: 'Diseñador', owner: 'Diseñador', delta: '+140 -0', status: 'APROBADO' },
      { path: 'src/components/Dashboard.tsx', by: 'Componentes', owner: 'Componentes', delta: '+220 -15', status: 'VERDE' },
      { path: 'src/stores/useAppStore.ts', by: 'Estado', owner: 'Estado', delta: '+95 -5', status: 'VERDE' },
      { path: 'necesidades-backend.md', by: 'Estado', owner: 'Estado', delta: '+42 -0', status: 'APROBADO' }
    ]
  }
};

export { buildOfficeStagesList } from './ai_engineering_data.js';
