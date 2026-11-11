/**
 * ============================================================================
 * DATOS OFICIALES DEL DEPARTAMENTO: AI ENGINEERING (`3-claude/departamentos/ai-engineering`)
 * ============================================================================
 * Fuente canónica:
 * - `3-claude/departamentos/ai-engineering/LEEME.md` (13 agentes: 1 Líder + 12 Especialistas)
 * - `3-claude/departamentos/ai-engineering/orquestaciones/ai-engineering.md`
 * - `3-claude/arnes/grafo/ai-engineering.json`
 * - `3-claude/memoria/episodica/crudas/ai-engineering/principal/sim-aie-2.jsonl`
 */

export const AI_ENGINEERING_DATA = {
  id: 'oficina-ai',
  pisoId: 'ai-engineering',
  name: 'Oficina AI Engineering',
  subtitle: 'Torre DevMinus (P61–P72) · 13 Agentes Oficiales (3-claude) · Datos simulados',

  harnessConfig: {
    version: '1.1',
    vueltasMaximas: 3,
    topePorLlamada: 40000,
    topeTrabajo: 760000, // (13 agentes + 6) * 40.000
    fuenteGrafo: '3-claude/arnes/grafo/ai-engineering.json',
    fuenteOrquestacion: '3-claude/departamentos/ai-engineering/orquestaciones/ai-engineering.md'
  },

  /**
   * ==========================================================================
   * CONTRATO DEL ENTREGABLE DEL DEPARTAMENTO (`deliverable`)
   * ==========================================================================
   * Ajuste 1: `previewImage` y `anatomy` están estrictamente separados:
   * - `previewImage`: URL de captura en construcción (o maqueta en canvas en la
   *   simulación, ideal para departamentos visuales como Frontend).
   * - `anatomy`: bloques estructurales, subcomponentes (chips), relaciones y
   *   datos clave (ideal para tipos como `harness`, `service`, `pipeline`).
   * - Estado `"building"` ("en construcción") usa `previewImage` o los bloques
   *   encendiéndose según `type`; `"completed"` ("terminado") usa `anatomy`.
   */
  deliverable: {
    type: 'harness', // 'web' | 'service' | 'pipeline' | 'suite' | 'audit' | 'roadmap' | 'harness'
    title: 'Arnés Multi-Agente DevMinus v1.1 · Piso AI Engineering',
    status: 'building', // En la fuente simulada alterna entre 'building' y 'completed'
    repositoryUrl: '', // Vacío por defecto: clic en Repositorio abre #repositorio del informe local

    // Campo 1 (separado): Vista previa visual del entregable en construcción
    previewImage: {
      url: '', // URL de captura real si existe; vacío usa maqueta Canvas en vivo
      caption: 'Maqueta en vivo · Pipeline RAG + Servidores MCP + Suite de Evaluación',
      mockupKind: 'harness-blueprint'
    },

    // Progreso por vueltas durante el estado "building" ("en construcción")
    buildCycle: {
      currentLoop: 2,
      maxLoops: 3,
      activeStage: 'Ola 2 · Integración de Prompts, Búsqueda con Citas y Agentes',
      iterationChanges: [
        {
          loop: 1,
          summary: 'Vuelta 1: Diagnóstico AST, línea base (74.2%) y Ola 1 (Modelo, Ingesta RAG y MCP)'
        },
        {
          loop: 2,
          summary: 'Vuelta 2: Corrección de recorte de contexto (18k tok) y citas obligatorias [n]'
        },
        {
          loop: 3,
          summary: 'Vuelta 3: Revisión doble (Nova + Vex) superada al 96.8% y aprobación humana lista'
        }
      ]
    },

    // Campo 2 (separado): Anatomía completa del entregable para el estado "completed" ("terminado")
    // Incluye obligatoriamente en sus chips: líder y orquestador, agentes y roles,
    // herramientas y servidores MCP, permisos y guardrails, memoria, ciclo del loop
    // (planear, ejecutar, evaluar, corregir), aprobaciones humanas y trazas.
    anatomy: {
      blocks: [
        {
          id: 'blk-orquestacion',
          title: '1. LÍDER Y ORQUESTADOR',
          owner: 'Orion · Líder (opus)',
          color: '#4b8dff',
          subcomponents: [
            'Líder Orion · Orquestador',
            '12 Agentes y roles (5 olas)',
            'Aprobaciones humanas (HITL)',
            'Puertas de plan y preguntas'
          ]
        },
        {
          id: 'blk-herramientas-memoria',
          title: '2. HERRAMIENTAS, MCP Y MEMORIA',
          owner: 'Orbit · Atlas · Lyra',
          color: '#f26b21',
          subcomponents: [
            'Herramientas CLI / AST',
            'Servidores MCP (catálogo)',
            'Memoria 4 capas (Episódica/Semántica)',
            'Buscador RAG con citas [n]'
          ]
        },
        {
          id: 'blk-permisos-guardrails',
          title: '3. PERMISOS Y GUARDRAILS',
          owner: 'Vex · Cora · Lumen',
          color: '#ec4899',
          subcomponents: [
            'Permisos por rol (RBAC)',
            'Guardrails anti-inyección y PII',
            'Router de modelos (Opus/Sonnet)',
            'Topes 40k/llamada · 760k/trabajo'
          ]
        },
        {
          id: 'blk-loop-trazas',
          title: '4. CICLO DEL LOOP Y TRAZAS',
          owner: 'Nova · Kael · Sonia',
          color: '#22c55e',
          subcomponents: [
            'Loop: Planear → Ejecutar → Evaluar → Corregir',
            'Línea base vs Evals (máx. 3 vueltas)',
            'Trazas JSONL siempre encendidas'
          ]
        }
      ],
      relations: [
        { from: 'blk-orquestacion', to: 'blk-herramientas-memoria', label: 'Despacha olas' },
        { from: 'blk-herramientas-memoria', to: 'blk-permisos-guardrails', label: 'Valida llamadas' },
        { from: 'blk-permisos-guardrails', to: 'blk-loop-trazas', label: 'Mide y audita' },
        { from: 'blk-loop-trazas', to: 'blk-orquestacion', label: 'Corrige (≤3 vueltas)' }
      ],
      keyFacts: [
        { label: 'CALIDAD MEDIDA (EVALS)', value: '96.8%', sub: 'Línea base: 74.2% (+22.6%)' },
        { label: 'EQUIPO Y ORQUESTACIÓN', value: '13 Agentes', sub: '1 Líder + 12 Especialistas · 5 Olas' },
        { label: 'PRESUPUESTO Y TRAZAS', value: '248k / 760k', sub: '$1.48 USD · Trazas JSONL activas' }
      ]
    },

    // Mapa de URLs para abrir al hacer clic en la Pantalla Gigante según el modo activo
    urlsByMode: {
      deliverable: '/informes/entregable-ai-engineering.html#entregable',
      harness: '/informes/entregable-ai-engineering.html#arnes',
      orchestration: '/informes/entregable-ai-engineering.html#orquestacion',
      loop: '/informes/entregable-ai-engineering.html#bucle',
      repo: '/informes/entregable-ai-engineering.html#repositorio',
      metrics: '/informes/metricas-ai-engineering.html'
    },
    allowedOrigins: ['self', 'https://github.com']
  },

  // 6 Botones del Puesto de Mando (físicos en 3D + barra en HTML)
  // Sin emojis: usan `iconId` dibujado con SVG/Canvas propio (`ai_engineering_theme.js`)
  commandButtons: [
    {
      id: 'deliverable',
      label: 'Entregable',
      iconId: 'deliverable',
      screenMode: 'deliverable',
      description: 'Qué está construyendo el departamento: vista previa en construcción y anatomía completa'
    },
    {
      id: 'harness',
      label: 'Arnés',
      iconId: 'harness',
      screenMode: 'harness',
      description: 'Líder Orion y tarjetas limpias de los 12 especialistas con rol y estado'
    },
    {
      id: 'orchestration',
      label: 'Orquestación',
      iconId: 'orchestration',
      screenMode: 'orchestration',
      description: 'Líder en el centro y líneas hacia los especialistas activos por ola'
    },
    {
      id: 'loop',
      label: 'Bucle',
      iconId: 'loop',
      screenMode: 'loop',
      description: 'Las 4 etapas grandes (Planear → Ejecutar → Evaluar → Corregir) y número de vuelta'
    },
    {
      id: 'repo',
      label: 'Repositorio',
      iconId: 'repo',
      screenMode: 'repo',
      description: 'Rama activa, último commit y 3 contadores (archivos tocados, pruebas, build)'
    },
    {
      id: 'metrics',
      label: 'Métricas',
      iconId: 'metrics',
      screenMode: 'metrics',
      description: '3 números grandes: tareas completadas, porcentaje de éxito y costo/tokens'
    }
  ],

  // Creador (Juan / Juanse) en el puesto de aprobación humana
  creator: {
    id: 'juanse',
    name: 'Juanse',
    role: 'Puerta de aprobación humana',
    samplePrompts: [
      {
        text: 'Líder, escanea el repositorio con Analista y abre la puerta de preguntas unificadas.',
        targets: ['analista-ia', 'lider-ai-engineering']
      },
      {
        text: 'Activa Ola 1 en paralelo: Modelo y costo, Herramientas MCP, Memoria y RAG y Trazas.',
        targets: [
          'ingeniero-modelo-costo',
          'ingeniero-herramientas-mcp',
          'ingeniero-memoria-rag',
          'ingeniero-trazas-mejora'
        ]
      },
      {
        text: 'Pasa a Ola 2 y Orquestación con Prompts, Arnés y Orquestación.',
        targets: ['ingeniero-prompts', 'ingeniero-arnes', 'ingeniero-orquestacion']
      },
      {
        text: 'Corre la revisión paralela con Evaluador y Seguridad y costos antes de aprobar.',
        targets: ['evaluador-ia', 'revisor-seguridad-costos-ia', 'lider-ai-engineering']
      }
    ]
  },

  // Puerta humana 3D (Cerebro humano procedural)
  humanGate: {
    id: 'juanse',
    shortName: 'Juanse',
    chipLabel: 'Juanse · Aprueba',
    initials: 'JU',
    name: 'Juanse · Puerta Humana',
    shortRole: 'Aprueba',
    roleTitle: 'Puerta de aprobación humana del flujo (Pasos 3 y 17)',
    permissionRole: 'aprobacion',
    model: 'humano',
    zone: 'juanse',
    wave: 'aprobacion',
    isBrain: true,
    isJuanse: true,
    deskPos: [-2.2, 6.8],
    rotY: Math.PI,
    color: '#E8C26A',
    deliverable: 'aprobacion-final.md',
    summary: 'Puerta de aprobación humana de toda la fábrica: responde preguntas del piso y aprueba la entrega final antes de aplicarla.',
    passesTo: ['lider-ai-engineering'],
    receivesFrom: ['lider-ai-engineering'],
    revisores: ['Puerta de aprobación humana'],
    recentHistory: [
      'Responde preguntas unificadas en el paso 3',
      'Evalúa resumen final y métricas antes de aplicar',
      'Aprueba o devuelve al plan cuando corresponde'
    ]
  },

  // Líder del departamento (`3-claude/departamentos/ai-engineering/agentes/lider-ai-engineering.md`)
  leader: {
    id: 'lider-ai-engineering',
    shortName: 'Líder',
    chipLabel: '★ Líder · Coordina',
    initials: 'LI',
    alias: 'Líder',
    name: 'Líder · AI Engineering',
    badgeText: 'Líder',
    role: 'Coordinación y Orquestación del Piso',
    shortRole: 'Coordina',
    permissionRole: 'lider',
    model: 'opus',
    zone: 'coordina',
    standing: true,
    deskPos: [-2.2, 0.6],
    rotY: 0,
    tokenCap: 40000,
    color: '#D9A441',
    crownType: 'halo-star',
    monitorsCount: 3,
    deliverables: ['preguntas.md', 'plan.md', 'resumen-aprobacion.md'],
    summary: 'Coordina las preguntas iniciales, arma el plan en olas paralelas y presenta el resumen final ante Juanse.',
    passesTo: [
      'juanse',
      'arquitecto-soluciones-ia',
      'evaluador-ia',
      'revisor-seguridad-costos-ia'
    ],
    receivesFrom: ['analista-ia', 'juanse'],
    revisores: ['Juanse (aprobación)'],
    recentHistory: [
      'Formula preguntas unificadas y plan de trabajo',
      'Activa Ola 1, Ola 2 y revisión paralela',
      'Consolida el resumen final para aprobación humana'
    ]
  },

  // Los 11 especialistas reales (junto al Líder completan los 12 agentes del grafo oficial)
  agents: [
    {
      id: 'analista-ia',
      shortName: 'Analista',
      chipLabel: 'Analista · Escaneo',
      initials: 'AN',
      name: 'Analista de IA',
      shortRole: 'Escaneo',
      roleTitle: 'Diagnóstico del repositorio (Paso 1)',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      zone: 'entrada',
      wave: 'entrada',
      deskPos: [-9.4, 4.1],
      rotY: Math.PI * 0.45,
      color: '#C8643B',
      monitorKind: 'diagnostico',
      metricBigValue: '31',
      metricUnit: 'PUNTOS AST',
      primaryTool: 'scanner-ast · lectura-copia',
      deliverable: 'diagnostico.md',
      initialTokens: 14200,
      initialDone: 4,
      passesTo: ['lider-ai-engineering'],
      receivesFrom: [],
      revisores: ['Líder'],
      tasks: [
        'Escanea el repositorio y detecta qué agentes y loops hacen falta',
        'Audita entradas de LLM, prompts y conocimiento vectorial',
        'Entrega diagnostico.md como base del plan'
      ],
      recentHistory: [
        'Escaneó módulos y puntos de entrada sin alterar código',
        'Documentó cobertura de los 4 loops y evidencia RAG',
        'Entregó diagnostico.md para el Líder'
      ]
    },
    {
      id: 'arquitecto-soluciones-ia',
      shortName: 'Arquitecto',
      chipLabel: 'Arquitecto · Diseño',
      initials: 'AR',
      name: 'Arquitecto de Soluciones IA',
      shortRole: 'Diseño',
      roleTitle: 'Diseño técnico y criterios de medición (Paso 5)',
      permissionRole: 'diseno',
      model: 'opus',
      zone: 'entrada',
      wave: 'entrada',
      deskPos: [-9.4, 0.8],
      rotY: Math.PI * 0.45,
      color: '#C8643B',
      monitorKind: 'arquitectura',
      metricBigValue: '5',
      metricUnit: 'OLAS GRAFO',
      primaryTool: 'matriz-enfoque · topes',
      deliverable: 'diseno-ia.md',
      initialTokens: 19600,
      initialDone: 3,
      passesTo: ['evaluador-ia'],
      receivesFrom: ['lider-ai-engineering'],
      revisores: ['Evaluador', 'Seguridad y costos'],
      tasks: [
        'Define diseno-ia.md y el reparto entre especialistas',
        'Fija criterios de evaluación inmutables y topes de tokens',
        'Delimita fronteras entre Ola 1 y Ola 2'
      ],
      recentHistory: [
        'Fijó umbral de aprobación Evals y criterios fijos',
        'Separó arquitectura en Ola 1 y Ola 2 en paralelo',
        'Publicó diseno-ia.md con tope por llamada'
      ]
    },
    {
      id: 'ingeniero-modelo-costo',
      shortName: 'Modelo y costo',
      chipLabel: 'Modelo y costo · Ola 1',
      initials: 'MC',
      name: 'Ingeniero de Modelo y Costo',
      shortRole: 'Modelo',
      roleTitle: 'Selección de modelo y presupuesto de tokens (Paso 7 · Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'ola-1',
      wave: 'ola-1',
      optional: true,
      deskPos: [-9.9, -5.0],
      rotY: 0,
      color: '#2F7F7A',
      monitorKind: 'llm',
      metricBigValue: '-38%',
      metricUnit: 'TOKENS',
      primaryTool: 'router-modelos · podador-contexto',
      deliverable: 'cambios-ingeniero-modelo-costo.md',
      initialTokens: 21300,
      initialDone: 3,
      passesTo: ['ingeniero-prompts', 'ingeniero-arnes'],
      receivesFrom: ['evaluador-ia'],
      revisores: ['Evaluador', 'Seguridad y costos'],
      tasks: [
        'Elige el modelo exacto por tarea equilibrando calidad y costo',
        'Recorta ventana de contexto sin perder señal crítica',
        'Registra cambios-ingeniero-modelo-costo.md'
      ],
      recentHistory: [
        'Asignó Opus a diseño/auditoría y Sonnet a ejecución',
        'Podó ventana de contexto dentro del tope por llamada',
        'Validó costo proyectado por vuelta del loop'
      ]
    },
    {
      id: 'ingeniero-herramientas-mcp',
      shortName: 'Herramientas',
      chipLabel: 'Herramientas · MCP',
      initials: 'HE',
      name: 'Ingeniero de Herramientas MCP',
      shortRole: 'MCP',
      roleTitle: 'Catálogo MCP con permisos mínimos (Paso 8 · Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'ola-1',
      wave: 'ola-1',
      optional: true,
      deskPos: [-6.5, -5.0],
      rotY: 0,
      color: '#2F7F7A',
      monitorKind: 'mcp',
      metricBigValue: '8',
      metricUnit: 'TOOLS MCP',
      primaryTool: 'catalogo-mcp · minimo-privilegio',
      deliverable: 'cambios-ingeniero-herramientas-mcp.md',
      initialTokens: 23100,
      initialDone: 4,
      passesTo: ['ingeniero-prompts', 'ingeniero-arnes'],
      receivesFrom: ['evaluador-ia'],
      revisores: ['Evaluador', 'Seguridad y costos'],
      tasks: [
        'Configura herramientas y servidores MCP autorizados',
        'Separa lecturas seguras de operaciones con escritura',
        'Documenta errores accionables para recuperación'
      ],
      recentHistory: [
        'Registró herramientas MCP con contrato JSON tipado',
        'Separó permisos de solo-lectura frente a escritura',
        'Documentó mensajes claros ante fallos de invocación'
      ]
    },
    {
      id: 'ingeniero-memoria-rag',
      shortName: 'Memoria y RAG',
      chipLabel: 'Memoria y RAG · Ola 1',
      initials: 'MR',
      name: 'Ingeniero de Memoria y RAG',
      shortRole: 'RAG',
      roleTitle: 'Ingesta, búsqueda vectorial y citas verificables (Paso 9 · Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'ola-1',
      wave: 'ola-1',
      optional: true,
      deskPos: [-3.1, -5.0],
      rotY: 0,
      color: '#2F7F7A',
      monitorKind: 'rag',
      metricBigValue: '99.2%',
      metricUnit: 'CITAS [n]',
      primaryTool: 'ingesta-rag · indice-hnsw',
      deliverable: 'cambios-ingeniero-memoria-rag.md',
      initialTokens: 19400,
      initialDone: 4,
      passesTo: ['ingeniero-prompts', 'ingeniero-arnes'],
      receivesFrom: ['evaluador-ia'],
      revisores: ['Evaluador', 'Seguridad y costos'],
      tasks: [
        'Trocea documentos conservando fuente para citas verificables',
        'Implementa abstención segura cuando no hay evidencia suficiente',
        'Organiza capas de memoria episódica y semántica'
      ],
      recentHistory: [
        'Indexó trozos semánticos con hash de documento fuente',
        'Forzó citas verificables [n] en respuestas de conocimiento',
        'Integró abstención controlada ante baja similitud'
      ]
    },
    {
      id: 'ingeniero-trazas-mejora',
      shortName: 'Trazas y mejora',
      chipLabel: 'Trazas · Loop',
      initials: 'TM',
      name: 'Ingeniero de Trazas y Mejora',
      shortRole: 'Trazas',
      roleTitle: 'Registro JSONL y análisis de regresiones (Paso 10 · Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'ola-1',
      wave: 'ola-1',
      optional: true,
      deskPos: [0.3, -5.0],
      rotY: 0,
      color: '#2F7F7A',
      monitorKind: 'loop',
      metricBigValue: 'JSONL',
      metricUnit: 'TRAZAS',
      primaryTool: 'trazas-jsonl · telemetria-loop',
      deliverable: 'cambios-ingeniero-trazas-mejora.md',
      initialTokens: 16200,
      initialDone: 3,
      passesTo: ['ingeniero-prompts', 'ingeniero-arnes'],
      receivesFrom: ['evaluador-ia'],
      revisores: ['Evaluador', 'Seguridad y costos'],
      tasks: [
        'Instrumenta eventos de paso, latencia, tokens y fallos',
        'Detecta bucles sin avance o regresiones entre vueltas',
        'Publica señales limpias para evaluación continua'
      ],
      recentHistory: [
        'Estandarizó esquema de eventos por corrida y paso',
        'Eliminó datos sensibles de registros locales',
        'Dejó trazas listas para comparación con línea base'
      ]
    },
    {
      id: 'ingeniero-prompts',
      shortName: 'Prompts',
      chipLabel: 'Prompts · Ola 2',
      initials: 'PR',
      name: 'Ingeniero de Prompts',
      shortRole: 'Prompts',
      roleTitle: 'Plantillas versionadas y salidas tipadas (Paso 11 · Ola 2)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'ola-2',
      wave: 'ola-2',
      optional: true,
      deskPos: [4.0, -5.0],
      rotY: 0,
      color: '#3D5A8C',
      monitorKind: 'prompts',
      metricBigValue: '100%',
      metricUnit: 'SCHEMA',
      primaryTool: 'versionador-prompts · json-schema',
      deliverable: 'cambios-ingeniero-prompts.md',
      initialTokens: 24800,
      initialDone: 5,
      passesTo: ['ingeniero-orquestacion'],
      receivesFrom: [
        'ingeniero-modelo-costo',
        'ingeniero-herramientas-mcp',
        'ingeniero-memoria-rag',
        'ingeniero-trazas-mejora'
      ],
      revisores: ['Evaluador', 'Seguridad y costos'],
      tasks: [
        'Versiona prompts fuera de la lógica de aplicación',
        'Aísla contexto externo como dato no ejecutable',
        'Garantiza contrato JSON estricto en respuestas'
      ],
      recentHistory: [
        'Aisló entradas externas frente a prompt injection',
        'Fijó esquemas JSON de salida validados',
        'Sincronizó contratos con herramientas MCP y RAG'
      ]
    },
    {
      id: 'ingeniero-arnes',
      shortName: 'Arnés',
      chipLabel: 'Arnés · Guardrails',
      initials: 'HA',
      name: 'Ingeniero de Arnés',
      shortRole: 'Arnés',
      roleTitle: 'Permisos, topes de iteración y compuertas de ejecución (Paso 12 · Ola 2)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'ola-2',
      wave: 'ola-2',
      optional: true,
      deskPos: [7.3, -5.0],
      rotY: 0,
      color: '#3D5A8C',
      monitorKind: 'harness',
      metricBigValue: '≤3',
      metricUnit: 'VUELTAS',
      primaryTool: 'guardrails-harness · sandbox',
      deliverable: 'cambios-ingeniero-arnes.md',
      initialTokens: 18500,
      initialDone: 3,
      passesTo: ['ingeniero-orquestacion'],
      receivesFrom: [
        'ingeniero-modelo-costo',
        'ingeniero-herramientas-mcp',
        'ingeniero-memoria-rag',
        'ingeniero-trazas-mejora'
      ],
      revisores: ['Evaluador', 'Seguridad y costos'],
      tasks: [
        'Implementa topes estrictos de pasos y presupuesto por llamada',
        'Conecta compuertas de aprobación humana antes de cambios críticos',
        'Protege aislamiento de ejecución'
      ],
      recentHistory: [
        'Aplicó corte automático en tope de tokens y vueltas',
        'Integró compuerta humana previa a aplicar cambios',
        'Verificó aislamiento de copia de trabajo'
      ]
    },
    {
      id: 'ingeniero-orquestacion',
      shortName: 'Orquestación',
      chipLabel: 'Orquestación · Grafo',
      initials: 'OR',
      name: 'Ingeniero de Orquestación',
      shortRole: 'Orquestación',
      roleTitle: 'Enlace del grafo completo entre olas y revisores (Paso 13)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      zone: 'ola-2',
      wave: 'ola-2',
      optional: true,
      deskPos: [6.8, -1.2],
      rotY: -Math.PI * 0.45,
      color: '#3D5A8C',
      monitorKind: 'agentes',
      metricBigValue: '17',
      metricUnit: 'PASOS GRAFO',
      primaryTool: 'motor-grafo · sincronizador-olas',
      deliverable: 'cambios-ingeniero-orquestacion.md',
      initialTokens: 17400,
      initialDone: 3,
      passesTo: ['evaluador-ia', 'revisor-seguridad-costos-ia'],
      receivesFrom: ['ingeniero-prompts', 'ingeniero-arnes'],
      revisores: ['Evaluador', 'Seguridad y costos'],
      tasks: [
        'Conecta dependencias secuenciales y paralelas del grafo',
        'Define transiciones de corrección (vuelve_a) al fallar revisión',
        'Emite bitácora unificada del ciclo completo'
      ],
      recentHistory: [
        'Enlazó Ola 1 (4), Ola 2 (2) y Revisión paralela (2)',
        'Configuró retorno automático ante hallazgos',
        'Integró consolidación de resumen hacia Juanse'
      ]
    },
    {
      id: 'evaluador-ia',
      shortName: 'Evaluador',
      chipLabel: 'Evaluador · Evals',
      initials: 'EV',
      name: 'Evaluador de IA',
      shortRole: 'Evaluación',
      roleTitle: 'Línea base (Paso 6) y evaluación integral (Paso 14)',
      permissionRole: 'pruebas',
      model: 'sonnet',
      zone: 'revision',
      wave: 'revisar',
      deskPos: [4.2, 3.8],
      rotY: -Math.PI * 0.45,
      color: '#8A4F7D',
      monitorKind: 'jest',
      metricBigValue: '96.8%',
      metricUnit: 'EVALS PASS',
      primaryTool: 'arnes-eval · casos-adversarios',
      deliverable: 'reporte-evaluacion.md',
      initialTokens: 22400,
      initialDone: 5,
      passesTo: ['lider-ai-engineering'],
      receivesFrom: ['arquitecto-soluciones-ia', 'ingeniero-orquestacion'],
      revisores: ['Juanse (en aprobación)'],
      tasks: [
        'Fija linea-base.md antes de tocar código en el paso 6',
        'Corre batería post-construcción en revisión paralela (paso 14)',
        'Devuelve correcciones puntuales cuando cae por debajo del umbral'
      ],
      recentHistory: [
        'Congeló línea base inicial antes de construir olas',
        'Ejecutó casos adversarios y de regresión al cierre',
        'Validó mejora neta tras bucle de corrección'
      ]
    },
    {
      id: 'revisor-seguridad-costos-ia',
      shortName: 'Seguridad y costos',
      chipLabel: 'Seguridad · Auditoría',
      initials: 'SC',
      name: 'Revisor de Seguridad y Costos',
      shortRole: 'Seguridad',
      roleTitle: 'Auditoría de prompt injection, PII y presupuesto (Paso 15)',
      permissionRole: 'solo-lectura',
      model: 'opus',
      zone: 'revision',
      wave: 'revisar',
      deskPos: [7.4, 3.8],
      rotY: -Math.PI * 0.45,
      color: '#8A4F7D',
      monitorKind: 'seguridad',
      metricBigValue: '0',
      metricUnit: 'FUGAS PII',
      primaryTool: 'auditor-inyeccion · auditor-tope',
      deliverable: 'reporte-seguridad-costos.md',
      initialTokens: 17900,
      initialDone: 4,
      passesTo: ['lider-ai-engineering'],
      receivesFrom: ['ingeniero-orquestacion'],
      revisores: ['Juanse (en aprobación)'],
      tasks: [
        'Audita fugas de PII, llaves e instrucciones maliciosas',
        'Verifica cumplimiento de topes de costo y presupuesto',
        'Emite sello verde o devuelve hallazgos al especialista'
      ],
      recentHistory: [
        'Validó aislamiento de datos externos ante inyección',
        'Confirmó respeto estricto de presupuesto por llamada',
        'Emitió reporte-seguridad-costos.md junto a Evaluador'
      ]
    }
  ],

  // Respaldo de los 17 pasos de `orquestaciones[0].pasos` cuando aún no responde el servidor
  orchestrationSteps: [
    { id: 'escaneo', nombre: 'escaneo', tipo: 'paso', agentes: ['analista-ia'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'preguntas', nombre: 'preguntas', tipo: 'paso', agentes: ['lider-ai-engineering'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'responder-preguntas', nombre: 'Responder las preguntas del piso', tipo: 'aprobacion', agentes: [], grupo_paralelo: null, vuelve_a: [] },
    { id: 'plan', nombre: 'plan', tipo: 'paso', agentes: ['lider-ai-engineering'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'diseno', nombre: 'diseno', tipo: 'paso', agentes: ['arquitecto-soluciones-ia'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'linea-base', nombre: 'linea-base', tipo: 'paso', agentes: ['evaluador-ia'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'modelo', nombre: 'modelo', tipo: 'paso', agentes: ['ingeniero-modelo-costo'], grupo_paralelo: 'ola-1', vuelve_a: [] },
    { id: 'herramientas', nombre: 'herramientas', tipo: 'paso', agentes: ['ingeniero-herramientas-mcp'], grupo_paralelo: 'ola-1', vuelve_a: [] },
    { id: 'memoria-rag', nombre: 'memoria-rag', tipo: 'paso', agentes: ['ingeniero-memoria-rag'], grupo_paralelo: 'ola-1', vuelve_a: [] },
    { id: 'trazas', nombre: 'trazas', tipo: 'paso', agentes: ['ingeniero-trazas-mejora'], grupo_paralelo: 'ola-1', vuelve_a: [] },
    { id: 'prompts', nombre: 'prompts', tipo: 'paso', agentes: ['ingeniero-prompts'], grupo_paralelo: 'ola-2', vuelve_a: [] },
    { id: 'arnes', nombre: 'arnes', tipo: 'paso', agentes: ['ingeniero-arnes'], grupo_paralelo: 'ola-2', vuelve_a: [] },
    { id: 'orquestacion', nombre: 'orquestacion', tipo: 'paso', agentes: ['ingeniero-orquestacion'], grupo_paralelo: null, vuelve_a: [] },
    {
      id: 'evaluacion',
      nombre: 'evaluacion',
      tipo: 'revision',
      agentes: ['evaluador-ia'],
      grupo_paralelo: 'revisar',
      vuelve_a: [
        { destino: 'arnes', cuando: 'corrige' },
        { destino: 'diseno', cuando: 'corrige' },
        { destino: 'herramientas', cuando: 'corrige' },
        { destino: 'memoria-rag', cuando: 'corrige' },
        { destino: 'modelo', cuando: 'corrige' },
        { destino: 'orquestacion', cuando: 'corrige' },
        { destino: 'prompts', cuando: 'corrige' },
        { destino: 'trazas', cuando: 'corrige' }
      ]
    },
    {
      id: 'seguridad-costos',
      nombre: 'seguridad-costos',
      tipo: 'revision',
      agentes: ['revisor-seguridad-costos-ia'],
      grupo_paralelo: 'revisar',
      vuelve_a: [
        { destino: 'arnes', cuando: 'corrige' },
        { destino: 'diseno', cuando: 'corrige' },
        { destino: 'herramientas', cuando: 'corrige' },
        { destino: 'memoria-rag', cuando: 'corrige' },
        { destino: 'modelo', cuando: 'corrige' },
        { destino: 'orquestacion', cuando: 'corrige' },
        { destino: 'prompts', cuando: 'corrige' },
        { destino: 'trazas', cuando: 'corrige' }
      ]
    },
    { id: 'resumen', nombre: 'resumen', tipo: 'paso', agentes: ['lider-ai-engineering'], grupo_paralelo: null, vuelve_a: [] },
    {
      id: 'aprobacion',
      nombre: 'Aprobar el trabajo de la fábrica de agentes',
      tipo: 'aprobacion',
      agentes: [],
      grupo_paralelo: null,
      vuelve_a: [{ destino: 'plan', cuando: 'rechaza' }]
    }
  ],

  // Pasos de alto nivel para pantalla
  graphSteps: [
    { id: 'escaneo', label: '1. Escaneo', agente: 'analista-ia', ola: 'entrada', output: 'diagnostico.md' },
    { id: 'preguntas', label: '2. Preguntas', agente: 'lider-ai-engineering', ola: 'coordina', output: 'preguntas.md' },
    { id: 'responder-preguntas', label: '3. Respuestas Juanse', agente: 'juanse', ola: 'aprobacion', output: 'respuestas.md' },
    { id: 'plan', label: '4. Plan', agente: 'lider-ai-engineering', ola: 'coordina', output: 'plan.md' },
    { id: 'diseno', label: '5. Diseño', agente: 'arquitecto-soluciones-ia', ola: 'entrada', output: 'diseno-ia.md' },
    { id: 'linea-base', label: '6. Línea base', agente: 'evaluador-ia', ola: 'revision', output: 'linea-base.md' },
    { id: 'ola-1', label: '7-10. Ola 1 (4)', agente: 'ingeniero-modelo-costo', ola: 'ola-1', output: 'ola-1.md' },
    { id: 'ola-2', label: '11-12. Ola 2 (2)', agente: 'ingeniero-prompts', ola: 'ola-2', output: 'ola-2.md' },
    { id: 'orquestacion', label: '13. Orquestación', agente: 'ingeniero-orquestacion', ola: 'ola-2', output: 'grafo.md' },
    { id: 'revisar', label: '14-15. Revisión (2)', agente: 'evaluador-ia', ola: 'revisar', output: 'reportes.md' },
    { id: 'resumen', label: '16. Resumen', agente: 'lider-ai-engineering', ola: 'coordina', output: 'resumen.md' },
    { id: 'aprobacion', label: '17. Aprobación Juanse', agente: 'juanse', ola: 'aprobacion', output: 'aprobacion.md' }
  ],

  correctionLoops: [
    { id: 'Calidad', name: 'Calidad', trigger: 'Evaluador → Especialista', detector: 'Evaluador de IA', target: 'Especialista responsable', maxLoops: 3, maxIterations: 3 },
    { id: 'Costo', name: 'Costo', trigger: 'Seguridad → Modelo/Costo', detector: 'Revisor seguridad y costos', target: 'Ingeniero de modelo y costo', maxLoops: 3, maxIterations: 3 },
    { id: 'Seguridad', name: 'Seguridad', trigger: 'Seguridad → MCP/RAG', detector: 'Revisor seguridad y costos', target: 'Especialista responsable', maxLoops: 3, maxIterations: 3 },
    { id: 'Diseño', name: 'Diseño', trigger: 'Revisión → Arquitecto', detector: 'Evaluador / Revisor', target: 'Arquitecto de soluciones de IA', maxLoops: 3, maxIterations: 3 }
  ],

  // Eventos iniciales tomados del formato real de `sim-aie-2.jsonl`
  initialTraceEvents: [
    {
      corrida: 'sim-aie-2',
      seq: 36,
      ts: '2026-11-06T21:53:41.048+00:00',
      tipo: 'corrida_terminada',
      piso: 'ai-engineering',
      paso: 'aprobacion',
      agente: 'lider-ai-engineering',
      modelo: 'opus',
      vuelta: 2,
      resumen: '[simulado] todos los pasos terminaron · estado: aprobada (248.000 tokens)'
    },
    {
      corrida: 'sim-aie-2',
      seq: 33,
      ts: '2026-11-06T21:53:41.046+00:00',
      tipo: 'paso_terminado',
      piso: 'ai-engineering',
      paso: 'resumen',
      agente: 'lider-ai-engineering',
      modelo: 'opus',
      vuelta: 2,
      resumen: '[simulado] Líder AI Engineering generó resumen-aprobacion.md'
    },
    {
      corrida: 'sim-aie-2',
      seq: 31,
      ts: '2026-11-06T21:53:41.046+00:00',
      tipo: 'paso_terminado',
      piso: 'ai-engineering',
      paso: 'seguridad-costos',
      agente: 'revisor-seguridad-costos-ia',
      modelo: 'opus',
      vuelta: 2,
      resumen: '[simulado] Revisor de seguridad y costos aprobó vuelta 2 -> reporte-seguridad-costos.md'
    },
    {
      corrida: 'sim-aie-2',
      seq: 29,
      ts: '2026-11-06T21:53:41.046+00:00',
      tipo: 'paso_terminado',
      piso: 'ai-engineering',
      paso: 'evaluacion',
      agente: 'evaluador-ia',
      modelo: 'sonnet',
      vuelta: 2,
      resumen: '[simulado] Evaluador de IA validó mejora 96.8% sobre línea base (74.2%)'
    },
    {
      corrida: 'sim-aie-2',
      seq: 27,
      ts: '2026-11-06T21:53:41.046+00:00',
      tipo: 'paso_terminado',
      piso: 'ai-engineering',
      paso: 'modelo',
      agente: 'ingeniero-modelo-costo',
      modelo: 'sonnet',
      vuelta: 2,
      resumen: '[simulado] Ingeniero de modelo y costo podó contexto a 18k tokens'
    },
    {
      corrida: 'sim-aie-2',
      seq: 25,
      ts: '2026-11-06T21:53:41.046+00:00',
      tipo: 'correccion',
      piso: 'ai-engineering',
      paso: 'evaluacion',
      agente: 'evaluador-ia',
      modelo: 'sonnet',
      vuelta: 1,
      resumen: '[simulado] Corrección vuelta 1 -> vuelve a: ingeniero-modelo-costo'
    }
  ],

  simulatedRepo: {
    name: 'devminus-suite / copia-trabajo-aie',
    branch: 'feat/ai-engineering-rag-mcp-v1',
    baseBranch: 'main',
    workingCopyRule: 'Copia aislada del arnés (nunca toca producción)',
    prNumber: '#142',
    prTitle: 'feat(ai-engineering): RAG con citas verificables [n], servidores MCP y recorte de contexto',
    prStatus: 'CHECKS PASSING · 48/48 PRUEBAS VERDES',
    testsPassing: '48 / 48',
    buildStatus: 'BUILD VERDE',
    recentCommits: [
      { hash: 'a84f21c', author: 'Orbit · MCP', msg: 'feat(mcp): separar permisos lectura/escritura en catálogo MCP', timeAgo: '2 min' },
      { hash: '7c19e04', author: 'Lyra · Citas', msg: 'feat(rag): obligar cita de trozo [n] o respuesta controlada no-sé', timeAgo: '6 min' },
      { hash: '3e92b11', author: 'Lumen · Prompts', msg: 'chore(prompts): aislar datos externos como entrada no ejecutable', timeAgo: '11 min' },
      { hash: '1d08a55', author: 'Cora · Costos', msg: 'perf(modelo): fijar versión Sonnet y podar contexto a 18k tokens', timeAgo: '18 min' }
    ],
    touchedFiles: [
      { path: 'diagnostico-ia.md', by: 'Sonia', owner: 'Sonia', delta: '+84 -0', status: 'APROBADO' },
      { path: 'plan.md', by: 'Orion', owner: 'Orion', delta: '+112 -8', status: 'ACTIVO' },
      { path: 'diseno-ia.md', by: 'Kael', owner: 'Kael', delta: '+164 -12', status: 'APROBADO' },
      { path: 'linea-base.md', by: 'Nova', owner: 'Nova', delta: '+96 -4', status: 'BASE FIJA' },
      { path: 'cambios-ingeniero-herramientas-mcp.md', by: 'Orbit', owner: 'Orbit', delta: '+210 -15', status: 'VERDE' },
      { path: 'reporte-seguridad-costos.md', by: 'Vex', owner: 'Vex', delta: '+88 -2', status: 'VERDE' }
    ]
  }
};

/**
 * Genera el arreglo `stages` compatible con el HUD lateral y las fichas de `main.js`
 * para cualquier oficina creada con `DepartmentOfficeBuilder`.
 */
export function buildOfficeStagesList(data) {
  const [lx, lz] = data.leader.deskPos || [-2.2, 0.6];
  const leaderStage = {
    step: 0,
    codeNumber: 'LI',
    isOfficeNode: true,
    isOfficeLeader: true,
    isOfficeAgent: true,
    id: data.leader.id,
    groupName: 'Líder del Departamento',
    code: `LÍDER // ${data.leader.model.toUpperCase()}`,
    shortName: data.leader.chipLabel || data.leader.shortName,
    displayName: data.leader.shortName || data.leader.name,
    signTitle: 'LÍDER',
    name: data.leader.name,
    subtitle: `${data.leader.role} · Modelo ${data.leader.model.toUpperCase()}`,
    category: 'Liderazgo · AI Engineering',
    color: data.leader.color,
    accentHex: parseInt(data.leader.color.replace('#', ''), 16),
    position: { x: lx, y: 0.2, z: lz },
    dimensions: { width: 4.4, height: 2.6, depth: 4.4 },
    flowSteps: ['Preguntas', 'Plan', 'Olas', 'Resumen'],
    flowText: 'Coordina al piso → Activa olas → Consolida aprobación',
    cameraOffset: { x: lx + 1.8, y: 4.2, z: lz + 5.8 },
    lookAtOffset: { x: lx, y: 1.3, z: lz },
    interiorCameraOffset: { x: lx + 1.2, y: 2.6, z: lz + 3.4 },
    interiorLookAtOffset: { x: lx, y: 1.35, z: lz },
    currentTask: data.leader.summary,
    recentHistory: data.leader.recentHistory || [],
    machinery: data.leader.recentHistory || [
      `Modelo: ${data.leader.model.toUpperCase()} · Tope: 40k tokens`,
      `Entregables: ${(data.leader.deliverables || []).join(', ')}`
    ],
    pipelineRole: data.leader.summary
  };

  const agentStages = (data.agents || []).map((ag, idx) => {
    const [x, z] = ag.deskPos || [-8.8 + (idx % 4) * 4.5, -3.6 + Math.floor(idx / 4) * 3.2];
    return {
      step: idx + 1,
      codeNumber: ag.initials || String(idx + 1).padStart(2, '0'),
      isOfficeNode: true,
      isOfficeAgent: true,
      id: ag.id,
      groupName: `${ag.shortRole} · ${(ag.wave || 'flujo').toUpperCase()}`,
      code: `${(ag.model || 'sonnet').toUpperCase()} // ${(ag.permissionRole || '').toUpperCase()}`,
      shortName: ag.chipLabel || ag.shortName,
      displayName: ag.shortName || ag.name,
      signTitle: (ag.chipLabel || ag.shortName).toUpperCase(),
      name: ag.name,
      subtitle: `${ag.roleTitle} · Entregable: ${ag.deliverable}`,
      category: `AI Engineering · ${ag.permissionRole}`,
      color: ag.color,
      accentHex: parseInt(ag.color.replace('#', ''), 16),
      position: { x, y: 0, z },
      dimensions: { width: 2.2, height: 2.1, depth: 1.6 },
      flowSteps: ['Trabajando', 'En espera', 'Terminó'],
      flowText: `Herramienta: ${ag.primaryTool} → ${ag.deliverable}`,
      cameraOffset: { x: x * 0.8 + (x >= 0 ? 2.2 : -2.2), y: 4.5, z: Math.min(18.5, z + 5.6) },
      lookAtOffset: { x, y: 1.1, z },
      interiorCameraOffset: { x: x, y: 1.55, z: z + 1.6 },
      interiorLookAtOffset: { x: x, y: 1.2, z: z - 0.3 },
      currentTask: ag.tasks?.[0] || ag.roleTitle,
      deliverable: ag.deliverable,
      primaryTool: ag.primaryTool,
      model: ag.model,
      permissionRole: ag.permissionRole,
      recentHistory: ag.recentHistory || ag.tasks || [],
      machinery: ag.recentHistory || [
        `Tarea activa: ${ag.tasks?.[0] || ag.deliverable}`,
        `Herramienta: ${ag.primaryTool}`,
        `Entregable: ${ag.deliverable}`
      ],
      pipelineRole: ag.roleTitle
    };
  });

  const extraStages = [];
  if (data.humanGate) {
    const hg = data.humanGate;
    const [hx, hz] = hg.deskPos || [-2.2, 6.8];
    extraStages.push({
      step: agentStages.length + 1,
      codeNumber: 'JU',
      isOfficeNode: true,
      isOfficeAgent: true,
      isBrain: true,
      id: hg.id,
      groupName: 'Puerta Humana · Aprueba',
      code: 'HUMANO // APROBACIÓN',
      shortName: hg.chipLabel || hg.shortName,
      displayName: hg.shortName,
      signTitle: 'PUESTO DE JUANSE (APRUEBA)',
      name: hg.name,
      subtitle: hg.roleTitle,
      category: 'Aprobación Humana · HITL',
      color: hg.color,
      accentHex: parseInt(hg.color.replace('#', ''), 16),
      position: { x: hx, y: 0.4, z: hz },
      dimensions: { width: 3.6, height: 2.5, depth: 3.6 },
      flowSteps: ['Responder preguntas', 'Aprobar entrega'],
      flowText: 'Responde preguntas del piso (paso 3) y aprueba entrega final (paso 17)',
      cameraOffset: { x: hx + 1.8, y: 4.0, z: hz + 5.4 },
      lookAtOffset: { x: hx, y: 1.35, z: hz },
      interiorCameraOffset: { x: hx + 1.1, y: 2.4, z: hz + 3.1 },
      interiorLookAtOffset: { x: hx, y: 1.45, z: hz },
      currentTask: hg.summary,
      recentHistory: hg.recentHistory || [],
      machinery: hg.recentHistory || [],
      pipelineRole: hg.summary
    });
  }

  const gameCenterStage = {
    step: agentStages.length + 2,
    codeNumber: 'GM',
    isOfficeNode: true,
    id: 'zona-centro-juegos',
    groupName: 'Zona de Pausa Activa',
    code: 'GAME CENTER // SWITCH 2',
    shortName: 'Centro de Juegos',
    displayName: 'Centro de Juegos · Switch 2',
    signTitle: 'CENTRO DE JUEGOS',
    name: 'Centro de Juegos · Pausa Activa',
    subtitle: '3 estaciones Nintendo Switch 2 con GTA 6 · recreación estilizada',
    category: 'Bienestar y Espera',
    color: '#F2A541',
    accentHex: 0xf2a541,
    position: { x: 16.5, y: 0, z: 0 },
    dimensions: { width: 11, height: 4.5, depth: 16 },
    flowSteps: ['Pausa activa', '3 estaciones Switch 2'],
    flowText: 'Ala conectada para pausa activa y recreación del departamento',
    cameraOffset: { x: 11.5, y: 4.8, z: 8.5 },
    lookAtOffset: { x: 17.0, y: 1.6, z: -1.5 },
    interiorCameraOffset: { x: 13.5, y: 2.4, z: 3.8 },
    interiorLookAtOffset: { x: 18.5, y: 1.8, z: -3.5 },
    currentTask: 'Ala conectada con 3 consolas Switch 2 y sillones de descanso',
    recentHistory: [
      '3 consolas estilizadas Nintendo Switch 2 encendidas',
      'Pantallas con GTA 6 · recreación estilizada',
      'Conectada visualmente con la sala Arena al atardecer'
    ],
    machinery: [
      '3 consolas estilizadas Nintendo Switch 2',
      'Pantallas con GTA 6 · recreación estilizada'
    ],
    pipelineRole: 'Zona de pausa activa junto a la sala de ingeniería'
  };

  return [leaderStage, ...agentStages, ...extraStages, gameCenterStage];
}

/* ============================================================================
 * EJEMPLOS DE CONTRATO `deliverable` PARA LOS OTROS 6 DEPARTAMENTOS DE LA TORRE
 * (Listos para instanciar nuevas oficinas cambiando solo datos + tema)
 * ============================================================================
 *
 * // 1. FRONTEND & EXPERIENCIA DE USUARIO (`type: 'web'`)
 * export const FRONTEND_DELIVERABLE_EXAMPLE = {
 *   type: 'web',
 *   title: 'Portal Corporativo DevMinus Cloud 3.0 (Next.js + WebGL)',
 *   status: 'building',
 *   repositoryUrl: '',
 *   previewImage: {
 *     url: '/informes/capturas/frontend-landing-v3.png',
 *     caption: 'Última captura del Hero interactivo y Design System en construcción',
 *     mockupKind: 'web-landing'
 *   },
 *   anatomy: {
 *     blocks: [
 *       { id: 'ui-shell', title: 'App Router & SSR', subcomponents: ['Next.js 15', 'Edge Middleware', 'i18n'] },
 *       { id: 'design-system', title: 'Design System', subcomponents: ['Tokens CSS', 'Componentes A11y', 'Storybook'] },
 *       { id: 'state-api', title: 'Estado y Caché', subcomponents: ['TanStack Query', 'Optimistic UI', 'Cliente Tipado'] },
 *       { id: 'perf-vitals', title: 'Calidad y Web Vitals', subcomponents: ['LCP < 1.2s', 'Playwright E2E', 'Visual Diff'] }
 *     ],
 *     relations: [{ from: 'ui-shell', to: 'design-system', label: 'Renderiza' }],
 *     keyFacts: [
 *       { label: 'LIGHTHOUSE SCORE', value: '99 / 100', sub: 'LCP 0.9s · CLS 0.00' },
 *       { label: 'COMPONENTES UI', value: '46', sub: '100% accesibles WCAG AA' },
 *       { label: 'COBERTURA E2E', value: '94.5%', sub: 'Playwright multi-navegador' }
 *     ]
 *   },
 *   urlsByMode: { deliverable: '/informes/entregable-frontend.html' },
 *   allowedOrigins: ['self', 'https://github.com']
 * };
 *
 * // 2. BACKEND & APIS (`type: 'service'`)
 * export const BACKEND_DELIVERABLE_EXAMPLE = {
 *   type: 'service',
 *   title: 'Pasarela Transaccional Multi-Región (gRPC + REST)',
 *   status: 'completed',
 *   repositoryUrl: '',
 *   previewImage: { url: '', caption: ' Topología de microservicios en construcción', mockupKind: 'service-mesh' },
 *   anatomy: {
 *     blocks: [
 *       { id: 'gateway', title: 'API Gateway', subcomponents: ['Rate Limit', 'mTLS', 'OpenAPI 3.1'] },
 *       { id: 'domain', title: 'Núcleo de Dominio', subcomponents: ['Casos de Uso', 'Idempotencia', 'Outbox Pattern'] },
 *       { id: 'persistence', title: 'Persistencia', subcomponents: ['PostgreSQL', 'Read Replicas', 'Redis Cache'] },
 *       { id: 'observability', title: 'Observabilidad', subcomponents: ['OpenTelemetry', 'Trazas', 'SLOs 99.99%'] }
 *     ],
 *     relations: [{ from: 'gateway', to: 'domain', label: 'Enruta RPC' }],
 *     keyFacts: [{ label: 'LATENCIA P99', value: '18 ms', sub: '12.000 req/s sostenidos' }]
 *   }
 * };
 *
 * // 3. DATOS & PLATAFORMA (`type: 'pipeline'`)
 * export const DATA_DELIVERABLE_EXAMPLE = {
 *   type: 'pipeline',
 *   title: 'Lakehouse Analítico en Tiempo Real (Ingesta → Gold)',
 *   status: 'building',
 *   repositoryUrl: '',
 *   previewImage: { url: '', caption: 'DAG de transformación en construcción', mockupKind: 'data-dag' },
 *   anatomy: {
 *     blocks: [
 *       { id: 'ingest', title: 'Ingesta CDC', subcomponents: ['Kafka', 'Debezium', 'Esquema Avro'] },
 *       { id: 'silver', title: 'Capa Silver', subcomponents: ['Limpieza PII', 'Deduplicación', 'dbt Core'] },
 *       { id: 'gold', title: 'Capa Gold', subcomponents: ['Métricas Negocio', 'Feature Store', 'Particionado'] },
 *       { id: 'quality', title: 'Gobernanza', subcomponents: ['Data Contracts', 'Linaje', 'Alertas SLA'] }
 *     ],
 *     relations: [{ from: 'ingest', to: 'silver', label: 'Stream' }],
 *     keyFacts: [{ label: 'FRESCURA DE DATOS', value: '< 45 seg', sub: 'Cero pérdida de eventos' }]
 *   }
 * };
 *
 * // 4. QA & PRUEBAS AUTOMATIZADAS (`type: 'suite'`)
 * export const QA_DELIVERABLE_EXAMPLE = {
 *   type: 'suite',
 *   title: 'Suite Integral de Regresión, Contratos y Carga',
 *   status: 'completed',
 *   repositoryUrl: '',
 *   previewImage: { url: '', caption: 'Matriz de pruebas ejecutándose', mockupKind: 'qa-matrix' },
 *   anatomy: {
 *     blocks: [
 *       { id: 'unit', title: 'Unitarias & Contratos', subcomponents: ['Vitest', 'Pact CDC', 'Mocks Deterministas'] },
 *       { id: 'e2e', title: 'Flujos E2E', subcomponents: ['Playwright', 'Viajes Críticos', ' trazas de video'] },
 *       { id: 'load', title: 'Pruebas de Carga', subcomponents: ['k6', 'Picos 10x', 'Umbrales p95'] },
 *       { id: 'gate', title: 'Quality Gate CI', subcomponents: ['Cero Flaky', 'Bloqueo de Merge', 'Reporte HTML'] }
 *     ],
 *     relations: [{ from: 'unit', to: 'e2e', label: 'Habilita' }],
 *     keyFacts: [{ label: 'CASOS VERIFICADOS', value: '1.280 / 1.280', sub: '0 flaky tests en 30 días' }]
 *   }
 * };
 *
 * // 5. SEGURIDAD & CUMPLIMIENTO (`type: 'audit'`)
 * export const SECURITY_DELIVERABLE_EXAMPLE = {
 *   type: 'audit',
 *   title: 'Blindaje Zero-Trust y Auditoría Continua DevSecOps',
 *   status: 'completed',
 *   repositoryUrl: '',
 *   previewImage: { url: '', caption: 'Escaneo de superficie de ataque', mockupKind: 'sec-audit' },
 *   anatomy: {
 *     blocks: [
 *       { id: 'iam', title: 'Identidad & RBAC', subcomponents: ['Menor Privilegio', 'Rotación Llaves', 'Vault'] },
 *       { id: 'sast', title: 'Análisis Código/Deps', subcomponents: ['SAST', 'SBOM', 'Cero Secretos en Git'] },
 *       { id: 'runtime', title: 'Defensa en Vivo', subcomponents: ['WAF', 'Anti-Prompt Injection', 'Filtro PII'] },
 *       { id: 'compliance', title: 'Auditoría & Trazas', subcomponents: ['SOC2 / ISO27001', 'Bitácora Inmutable'] }
 *     ],
 *     relations: [{ from: 'iam', to: 'runtime', label: 'Protege' }],
 *     keyFacts: [{ label: 'VULNERABILIDADES CRÍTICAS', value: '0', sub: '100% dependencias firmadas' }]
 *   }
 * };
 *
 * // 6. DIRECCIÓN & PRODUCTO (`type: 'roadmap'`)
 * export const DIRECTION_DELIVERABLE_EXAMPLE = {
 *   type: 'roadmap',
 *   title: 'Hoja de Ruta Trimestral Q4 y OKRs de Ingeniería',
 *   status: 'completed',
 *   repositoryUrl: '',
 *   previewImage: { url: '', caption: 'Mapa de iniciativas estratégicas', mockupKind: 'roadmap-board' },
 *   anatomy: {
 *     blocks: [
 *       { id: 'vision', title: 'Objetivos (OKRs)', subcomponents: ['Margen Operativo', 'Adopción IA', 'NPS'] },
 *       { id: 'epics', title: 'Iniciativas Clave', subcomponents: ['Torre DevMinus', 'Arnés v1.1', 'Campus IA'] },
 *       { id: 'budget', title: 'Presupuesto y Capacidad', subcomponents: ['Asignación por Piso', 'ROI Medido'] },
 *       { id: 'gates', title: 'Hitos de Entrega', subcomponents: ['Revisión Mensual', 'Aprobación de Juan'] }
 *     ],
 *     relations: [{ from: 'vision', to: 'epics', label: 'Prioriza' }],
 *     keyFacts: [{ label: 'HITOS CUMPLIDOS', value: '100%', sub: '13 departamentos sincronizados' }]
 *   }
 * };
 */
