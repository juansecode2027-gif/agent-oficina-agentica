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

  // Creador (Juan) en silueta dando órdenes en español letra por letra
  creator: {
    id: 'creador-juan',
    name: 'Juan',
    role: 'Creador · Dirección General DevMinus',
    samplePrompts: [
      {
        text: 'Líder, revisa el pull request del formulario de contacto y asigna las pruebas de evaluación a Nova y herramientas MCP a Orbit.',
        targets: ['analista-ia', 'arquitecto-soluciones-ia', 'evaluador-ia', 'ingeniero-herramientas-mcp', 'revisor-seguridad-costos-ia']
      },
      {
        text: 'Orion, activa la Ola 1 y Ola 2 de RAG: ingesta y troceado con Atlas, búsqueda con citas con Lyra y prompts con Lumen.',
        targets: ['ingeniero-ingesta-troceado', 'ingeniero-busqueda-citas', 'ingeniero-prompts', 'ingeniero-modelo-costo', 'evaluador-ia']
      },
      {
        text: 'Líder, necesitamos automatización en entorno aislado con Forge y lectura multimodal de planos PDF con Delta antes de revisar costos.',
        targets: ['ingeniero-automatizacion', 'ingeniero-documentos-multimodal', 'ingeniero-agentes', 'revisor-seguridad-costos-ia']
      },
      {
        text: 'Líder, corre la revisión paralela con Evaluador de IA y Revisor de seguridad y costos y prepara resumen-aprobacion.md.',
        targets: ['evaluador-ia', 'revisor-seguridad-costos-ia', 'arquitecto-soluciones-ia', 'ingeniero-modelo-costo', 'ingeniero-prompts', 'ingeniero-agentes']
      }
    ]
  },

  // Líder del departamento (`3-claude/departamentos/ai-engineering/agentes/lider-ai-engineering.md`)
  leader: {
    id: 'lider-ai-engineering',
    shortName: 'Orion · Líder',
    chipLabel: '★ Líder · Orion',
    alias: 'Orion',
    name: 'Orion · Líder AI Engineering',
    badgeText: 'Líder',
    role: 'Líder y Orquestador del Departamento',
    shortRole: 'Líder',
    permissionRole: 'lider',
    model: 'opus',
    tokenCap: 40000,
    color: '#4b8dff', // Azul cobalto DevMinus
    crownType: 'halo-star',
    monitorsCount: 3,
    deliverables: ['preguntas.md', 'plan.md', 'resumen-aprobacion.md'],
    summary: 'Recibe la orden de Juan, activa las olas necesarias y consolida resumen-aprobacion.md.',
    recentHistory: [
      'Aprobó plan.md y activó Ola 1 + Ola 2',
      'Despachó revisión paralela a Nova y Vex',
      'Consolidó resumen-aprobacion.md (vuelta 2)'
    ]
  },

  // Los 12 especialistas oficiales de `3-claude/departamentos/ai-engineering/agentes/*.md`
  // Nota: Solo Orbit (`ingeniero-herramientas-mcp`) usa el naranja #f26b21.
  agents: [
    {
      id: 'analista-ia',
      shortName: 'Sonia · Diagnóstico',
      chipLabel: 'Sonia · Diagnóstico',
      alias: 'Sonia',
      name: 'Sonia · Analista de IA',
      shortRole: 'Diagnóstico',
      roleTitle: 'Diagnóstico del repositorio (Paso 1)',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      wave: 'paso-1',
      optional: false,
      color: '#38bdf8',
      monitorKind: 'diagnostico',
      metricBigValue: '42',
      metricUnit: 'ARCHIVOS AST',
      primaryTool: 'scanner-ast · lectura-copia',
      deliverable: 'diagnostico-ia.md',
      initialTokens: 14200,
      initialDone: 4,
      StartInGameCenter: false,
      tasks: [
        'Escribiendo diagnostico-ia.md sobre la copia de trabajo',
        'Ubicando llamadas a LLMs, prompts y bases de vectores',
        'Verificando ausencia de llaves expuestas en el repo'
      ],
      recentHistory: [
        'Escaneó 42 módulos del repositorio sin llaves expuestas',
        'Detectó 6 puntos de entrada LLM y 2 índices vectoriales',
        'Entregó diagnostico-ia.md validado para Paso 2'
      ]
    },
    {
      id: 'arquitecto-soluciones-ia',
      shortName: 'Kael · Arquitectura',
      chipLabel: 'Kael · Arquitectura',
      alias: 'Kael',
      name: 'Kael · Arquitecto de Soluciones IA',
      shortRole: 'Arquitectura',
      roleTitle: 'Diseño y criterios de medición (Paso 4)',
      permissionRole: 'diseno',
      model: 'opus',
      wave: 'paso-4',
      optional: false,
      color: '#6366f1',
      monitorKind: 'arquitectura',
      metricBigValue: '5',
      metricUnit: 'OLAS GRAFO',
      primaryTool: 'matriz-enfoque · topes',
      deliverable: 'diseno-ia.md',
      initialTokens: 19600,
      initialDone: 3,
      StartInGameCenter: false,
      tasks: [
        'Definiendo diseno-ia.md y reparto entre especialistas',
        'Fijando criterios de medición inmutables antes de construir',
        'Estableciendo tope de costo por llamada del diseño'
      ],
      recentHistory: [
        'Fijó umbral de aprobación Evals ≥ 94.0%',
        'Separó arquitectura en Ola 1 (datos/MCP) y Ola 2 (prompts/agentes)',
        'Publicó diseno-ia.md con tope de 40k tokens/llamada'
      ]
    },
    {
      id: 'evaluador-ia',
      shortName: 'Nova · Pruebas',
      chipLabel: 'Nova · Pruebas',
      alias: 'Nova',
      name: 'Nova · Evaluador de IA',
      shortRole: 'Pruebas',
      roleTitle: 'Línea base y evaluación (Pasos 5 y 8)',
      permissionRole: 'pruebas',
      model: 'sonnet',
      wave: 'revisar',
      optional: false,
      color: '#16a34a',
      monitorKind: 'jest',
      metricBigValue: '96.8%',
      metricUnit: 'EVALS PASS',
      primaryTool: 'arnés-eval · casos-adversarios',
      deliverable: 'reporte-evaluacion.md',
      initialTokens: 22400,
      initialDone: 5,
      StartInGameCenter: false,
      tasks: [
        'Corriendo suite post-construcción para reporte-evaluacion.md',
        'Midiendo mejora de +22.6% frente a linea-base.md (74.2%)',
        'Probando resistencia a instrucciones escondidas'
      ],
      recentHistory: [
        'Congeló linea-base.md en 74.2% (120 casos difíciles)',
        'Detectó hallazgo de contexto en vuelta 1 → asignado a Cora',
        'Certificó 96.8% en vuelta 2 sin regresiones'
      ]
    },
    {
      id: 'revisor-seguridad-costos-ia',
      shortName: 'Vex · Seguridad',
      chipLabel: 'Vex · Seguridad',
      alias: 'Vex',
      name: 'Vex · Revisor de Seguridad y Costos',
      shortRole: 'Seguridad',
      roleTitle: 'Auditoría de prompt injection, fugas y gasto (Paso 8)',
      permissionRole: 'solo-lectura',
      model: 'opus',
      wave: 'revisar',
      optional: false,
      color: '#ec4899',
      monitorKind: 'seguridad',
      metricBigValue: '0',
      metricUnit: 'FUGAS PII',
      primaryTool: 'detector-fugas · auditor-tope',
      deliverable: 'reporte-seguridad-costos.md',
      initialTokens: 17900,
      initialDone: 4,
      StartInGameCenter: false,
      tasks: [
        'Auditando instrucciones escondidas en documentos externos',
        'Verificando cero salida de PII hacia modelos externos',
        'Redactando reporte-seguridad-costos.md junto a Nova'
      ],
      recentHistory: [
        'Bloqueó 14 intentos sintéticos de prompt injection en RAG',
        'Verificó presupuesto en 248k / 760k tokens ($1.48 USD)',
        'Emitió sello VERDE en reporte-seguridad-costos.md'
      ]
    },
    {
      id: 'ingeniero-modelo-costo',
      shortName: 'Cora · Costos',
      chipLabel: 'Cora · Costos',
      alias: 'Cora',
      name: 'Cora · Ingeniero de Modelo y Costo',
      shortRole: 'Costos',
      roleTitle: 'Selección de modelo y recorte de contexto (Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      color: '#14b8a6',
      monitorKind: 'llm',
      metricBigValue: '-38%',
      metricUnit: 'LATENCIA TOK',
      primaryTool: 'router-modelos · podador-contexto',
      deliverable: 'cambios-ingeniero-modelo-costo.md',
      initialTokens: 21300,
      initialDone: 3,
      StartInGameCenter: false,
      tasks: [
        'Fijando versión exacta de modelo por tarea según costo/calidad',
        'Recortando ventana de contexto a 18k tokens efectivos',
        'Escribiendo cambios-ingeniero-modelo-costo.md'
      ],
      recentHistory: [
        'Enrutó tareas de síntesis a Sonnet y diseño/auditoría a Opus',
        'Podó ventana de contexto en -38% de tokens por llamada',
        'Cerró hallazgo de costo de la vuelta 1'
      ]
    },
    {
      id: 'ingeniero-prompts',
      shortName: 'Lumen · Prompts',
      chipLabel: 'Lumen · Prompts',
      alias: 'Lumen',
      name: 'Lumen · Ingeniero de Prompts',
      shortRole: 'Prompts',
      roleTitle: 'Prompts versionados y esquemas JSON (Ola 2)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-2',
      optional: true,
      color: '#8b5cf6',
      monitorKind: 'prompts',
      metricBigValue: '100%',
      metricUnit: 'JSON SCHEMA',
      primaryTool: 'versionador-prompts · json-schema',
      deliverable: 'cambios-ingeniero-prompts.md',
      initialTokens: 24800,
      initialDone: 5,
      StartInGameCenter: false,
      tasks: [
        'Separando instrucciones del sistema de datos externos no confiables',
        'Exigiendo esquema JSON tipado para pasos del grafo',
        'Documentando cambios-ingeniero-prompts.md'
      ],
      recentHistory: [
        'Aisló documentos externos con delimitadores XML seguros',
        'Validó 100% de salidas contra JSON Schema v2',
        'Versionó 9 plantillas de prompt fuera del código'
      ]
    },
    {
      id: 'ingeniero-ingesta-troceado',
      shortName: 'Atlas · Ingesta',
      chipLabel: 'Atlas · Ingesta',
      alias: 'Atlas',
      name: 'Atlas · Ingeniero de Ingesta y Troceado',
      shortRole: 'Ingesta',
      roleTitle: 'Carga, limpieza y troceado con trazabilidad (Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      color: '#0891b2',
      monitorKind: 'rag',
      metricBigValue: '1.4k',
      metricUnit: 'CHUNKS RAG',
      primaryTool: 'chunker-semántico · sanitizador-rag',
      deliverable: 'cambios-ingeniero-ingesta-troceado.md',
      initialTokens: 19400,
      initialDone: 4,
      StartInGameCenter: false,
      tasks: [
        'Limpiando documentos y partiendo en chunks con solapamiento óptimo',
        'Conservando metadatos de origen en cada trozo para citas',
        'Generando cambios-ingeniero-ingesta-troceado.md'
      ],
      recentHistory: [
        'Procesó 1.420 trozos semánticos con hash de documento fuente',
        'Sanitizó texto ingerido contra instrucciones ocultas',
        'Entregó cambios-ingeniero-ingesta-troceado.md'
      ]
    },
    {
      id: 'ingeniero-busqueda-citas',
      shortName: 'Lyra · Citas',
      chipLabel: 'Lyra · Citas',
      alias: 'Lyra',
      name: 'Lyra · Ingeniero de Búsqueda y Citas',
      shortRole: 'Citas',
      roleTitle: 'Buscador vectorial con citas obligatorias (Ola 2)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-2',
      optional: true,
      color: '#06b6d4',
      monitorKind: 'citas',
      metricBigValue: '99.2%',
      metricUnit: 'CITAS [n]',
      primaryTool: 'buscador-hnsw · verificador-citas',
      deliverable: 'cambios-ingeniero-busqueda-citas.md',
      initialTokens: 16800,
      initialDone: 3,
      StartInGameCenter: false,
      tasks: [
        'Exponiendo buscador vectorial con descripción clara de herramienta',
        'Forzando cita verificable [n] o respuesta controlada «no sé»',
        'Escribiendo cambios-ingeniero-busqueda-citas.md'
      ],
      recentHistory: [
        'Alcanzó 99.2% de precisión en citas verificables [n]',
        'Configuró abstención segura cuando score HNSW < 0.78',
        'Integró buscador con el catálogo MCP de Orbit'
      ]
    },
    {
      id: 'ingeniero-herramientas-mcp',
      shortName: 'Orbit · MCP',
      chipLabel: 'Orbit · MCP',
      alias: 'Orbit',
      name: 'Orbit · Ingeniero de Herramientas MCP',
      shortRole: 'MCP',
      roleTitle: 'Servidores MCP con permisos mínimos (Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      color: '#f26b21', // Único agente con color naranja #f26b21
      monitorKind: 'mcp',
      metricBigValue: '8',
      metricUnit: 'TOOLS MCP',
      primaryTool: 'catálogo-mcp · separación-lectura-escritura',
      deliverable: 'cambios-ingeniero-herramientas-mcp.md',
      initialTokens: 23100,
      initialDone: 4,
      StartInGameCenter: false,
      tasks: [
        'Configurando servidores MCP autorizados en el catálogo DevMinus',
        'Separando herramientas de lectura y escritura con permiso mínimo',
        'Escribiendo cambios-ingeniero-herramientas-mcp.md'
      ],
      recentHistory: [
        'Registró 8 herramientas MCP con contrato JSON tipado',
        'Separó credenciales de solo-lectura de escritura',
        'Añadió errores descriptivos para autorrecuperación del agente'
      ]
    },
    {
      id: 'ingeniero-agentes',
      shortName: 'Nexus · Agentes',
      chipLabel: 'Nexus · Agentes',
      alias: 'Nexus',
      name: 'Nexus · Ingeniero de Agentes',
      shortRole: 'Agentes',
      roleTitle: 'Coordinación, condición de parada y tope de pasos (Ola 2)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-2',
      optional: true,
      color: '#a855f7',
      monitorKind: 'agentes',
      metricBigValue: '≤3',
      metricUnit: 'VUELTAS LOOP',
      primaryTool: 'orquestador-pasos · confirmación-humana',
      deliverable: 'cambios-ingeniero-agentes.md',
      initialTokens: 18500,
      initialDone: 3,
      StartInGameCenter: true,
      tasks: [
        'Implementando condición de parada y límite estricto de 3 vueltas',
        'Solicitando confirmación humana antes de acciones irreversibles',
        'Escribiendo cambios-ingeniero-agentes.md'
      ],
      recentHistory: [
        'Configuró compuerta de aprobación humana (HITL) para Juan',
        'Aseguró corte automático en vuelta 3 del loop',
        'En espera activa hasta siguiente despacho de Ola 2'
      ]
    },
    {
      id: 'ingeniero-automatizacion',
      shortName: 'Forge · Automatización',
      chipLabel: 'Forge · Automatización',
      alias: 'Forge',
      name: 'Forge · Ingeniero de Automatización',
      shortRole: 'Automatización',
      roleTitle: 'Operación en entorno aislado (Ola 1 · Opcional)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      requiresPriorApproval: true,
      color: '#e11d48',
      monitorKind: 'api',
      metricBigValue: '100%',
      metricUnit: 'SANDBOX UI',
      primaryTool: 'sandbox-ui-runner · bitácora-pasos',
      deliverable: 'cambios-ingeniero-automatizacion.md',
      initialTokens: 12400,
      initialDone: 2,
      StartInGameCenter: true,
      tasks: [
        'Ejecutando flujo UI en entorno aislado tras aprobación de Juan',
        'Registrando traza detenible de cada paso con datos sintéticos',
        'Escribiendo cambios-ingeniero-automatizacion.md'
      ],
      recentHistory: [
        'Preparó contenedor efímero con datos sintéticos de prueba',
        'Verificó cero credenciales en scripts de automatización',
        'En pausa en Centro de Juegos esperando activación opcional'
      ]
    },
    {
      id: 'ingeniero-documentos-multimodal',
      shortName: 'Delta · Multimodal',
      chipLabel: 'Delta · Multimodal',
      alias: 'Delta',
      name: 'Delta · Ingeniero Multimodal',
      shortRole: 'Multimodal',
      roleTitle: 'Lectura de PDFs, planos e imágenes (Ola 1 · Opcional)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      color: '#ca8a04',
      monitorKind: 'sql',
      metricBigValue: '24',
      metricUnit: 'PLANOS OCR',
      primaryTool: 'ocr-estructurado · extractor-esquema',
      deliverable: 'cambios-ingeniero-documentos-multimodal.md',
      initialTokens: 13900,
      initialDone: 2,
      StartInGameCenter: true,
      tasks: [
        'Extrayendo tablas y planos escaneados hacia esquema fijo',
        'Blindando lector multimodal para tratar imágenes como dato',
        'Escribiendo cambios-ingeniero-documentos-multimodal.md'
      ],
      recentHistory: [
        'Extrajo 24 tablas de planos PDF con coordenada de página',
        'Blindó pipeline OCR contra inyecciones en imagen',
        'En pausa en Centro de Juegos esperando activación opcional'
      ]
    }
  ],

  // Pasos del grafo oficial `3-claude/arnes/grafo/ai-engineering.json`
  graphSteps: [
    { id: 'diagnostico', label: '1. Diagnóstico IA', agente: 'analista-ia', ola: 'secuencial', output: 'diagnostico-ia.md' },
    { id: 'preguntas', label: '2. Preguntas unificadas', agente: 'lider-ai-engineering', ola: 'secuencial', output: 'preguntas.md' },
    { id: 'responder-preguntas', label: 'Puerta: Respuesta de Juan', agente: 'lider-ai-engineering', ola: 'puerta', output: 'respuestas.md' },
    { id: 'plan', label: '3. Plan y activación de olas', agente: 'lider-ai-engineering', ola: 'secuencial', output: 'plan.md' },
    { id: 'diseno', label: '4. Diseño y criterios', agente: 'arquitecto-soluciones-ia', ola: 'secuencial', output: 'diseno-ia.md' },
    { id: 'linea-base', label: '5. Medición línea base', agente: 'evaluador-ia', ola: 'secuencial', output: 'linea-base.md' },
    { id: 'ola-1', label: '6. Construcción Ola 1', agente: 'ingeniero-herramientas-mcp', ola: 'ola-1', output: 'ola-1-cambios.md' },
    { id: 'ola-2', label: '7. Construcción Ola 2', agente: 'ingeniero-prompts', ola: 'ola-2', output: 'ola-2-cambios.md' },
    { id: 'revisar', label: '8. Revisión paralela', agente: 'evaluador-ia', ola: 'revisar', output: 'reportes-eval-seg.md' },
    { id: 'resumen', label: '9. Resumen y aprobación', agente: 'lider-ai-engineering', ola: 'aprobacion', output: 'resumen-aprobacion.md' }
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
  const leaderStage = {
    step: 0,
    codeNumber: 'LD',
    isOfficeNode: true,
    isOfficeLeader: true,
    id: data.leader.id,
    groupName: 'Líder del Departamento',
    code: `LÍDER // ${data.leader.model.toUpperCase()}`,
    shortName: data.leader.chipLabel || data.leader.shortName,
    displayName: data.leader.chipLabel || data.leader.name,
    signTitle: 'LÍDER ORION',
    name: data.leader.name,
    subtitle: `${data.leader.role} · Modelo ${data.leader.model.toUpperCase()}`,
    category: 'Liderazgo · AI Engineering',
    color: data.leader.color,
    accentHex: 0x4b8dff,
    position: { x: -2.0, y: 0.35, z: 2.2 },
    dimensions: { width: 4.6, height: 2.6, depth: 2.8 },
    flowSteps: ['Planear', 'Ejecutar', 'Evaluar', 'Corregir'],
    flowText: 'Recibe orden de Juan → Activa olas → Consolida aprobación',
    cameraOffset: { x: -1.8, y: 3.1, z: 6.4 },
    lookAtOffset: { x: -2.0, y: 1.5, z: 2.2 },
    interiorCameraOffset: { x: -2.0, y: 2.2, z: 4.4 },
    interiorLookAtOffset: { x: -2.0, y: 1.4, z: 1.2 },
    currentTask: data.leader.summary,
    recentHistory: data.leader.recentHistory || [],
    machinery: data.leader.recentHistory || [
      `Modelo: ${data.leader.model.toUpperCase()} · Tope: 40k tokens`,
      `Entregables: ${data.leader.deliverables.join(', ')}`
    ],
    pipelineRole: data.leader.summary
  };

  const agentStages = data.agents.map((ag, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const x = -8.8 + col * 4.5;
    const z = -3.6 + row * 3.2;
    return {
      step: idx + 1,
      codeNumber: String(idx + 1).padStart(2, '0'),
      isOfficeNode: true,
      isOfficeAgent: true,
      id: ag.id,
      groupName: `${ag.shortRole} · ${ag.wave.toUpperCase()}`,
      code: `${ag.model.toUpperCase()} // ${ag.permissionRole.toUpperCase()}`,
      shortName: ag.chipLabel || ag.shortName,
      displayName: ag.chipLabel || ag.shortName,
      signTitle: (ag.chipLabel || ag.shortName).toUpperCase(),
      name: ag.name,
      subtitle: `${ag.roleTitle} · Entregable: ${ag.deliverable}`,
      category: `AI Engineering · ${ag.permissionRole}`,
      color: ag.color,
      accentHex: parseInt(ag.color.replace('#', ''), 16),
      position: { x, y: 0, z },
      dimensions: { width: 2.2, height: 2.1, depth: 1.6 },
      flowSteps: ['Pensar', 'Actuar', 'Observar', 'Verificar'],
      flowText: `Herramienta: ${ag.primaryTool} → ${ag.deliverable}`,
      cameraOffset: { x: x + 1.8, y: 2.8, z: z + 3.2 },
      lookAtOffset: { x, y: 1.15, z },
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

  const gameCenterStage = {
    step: 13,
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
    category: 'Bienestar y Espera de Activación',
    color: '#4b8dff',
    accentHex: 0x4b8dff,
    position: { x: 16.5, y: 0, z: 0 },
    dimensions: { width: 11, height: 4.5, depth: 16 },
    flowSteps: ['Sin tarea activa', 'Descansa en salón', 'Regresa al ser activado'],
    flowText: 'Especialistas opcionales en espera descansan aquí hasta que Orion los activa',
    cameraOffset: { x: 11.5, y: 4.8, z: 8.5 },
    lookAtOffset: { x: 17.0, y: 1.6, z: -1.5 },
    interiorCameraOffset: { x: 13.5, y: 2.4, z: 3.8 },
    interiorLookAtOffset: { x: 18.5, y: 1.8, z: -3.5 },
    currentTask: 'Alojando a los especialistas opcionales que esperan su ola de activación',
    recentHistory: [
      '3 consolas Nintendo Switch 2 encendidas',
      'Corriendo GTA 6 · recreación estilizada en 3 pantallas',
      'Retorno inmediato al escritorio cuando Orion despacha orden'
    ],
    machinery: [
      '3 consolas estilizadas Nintendo Switch 2',
      'Pantallas con GTA 6 · recreación estilizada',
      'Regreso inmediato al puesto al recibir orden de Orion'
    ],
    pipelineRole: 'Zona de pausa conectada para especialistas en espera de activación'
  };

  return [leaderStage, ...agentStages, gameCenterStage];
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
