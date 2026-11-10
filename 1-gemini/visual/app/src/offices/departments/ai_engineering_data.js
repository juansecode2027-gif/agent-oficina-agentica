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

  // Botones parametrizables del Puesto de Mando (físicos en 3D + barra en HTML)
  // Sin emojis: usan `iconId` dibujado con SVG/Canvas propio (`ai_engineering_theme.js`)
  commandButtons: [
    {
      id: 'btn-harness',
      label: 'Arnés',
      iconId: 'harness',
      screenMode: 'harness',
      description: 'Ciclo pensar → actuar → observar → verificar, herramientas, permisos por rol y tope 40k/llamada'
    },
    {
      id: 'btn-orchestration',
      label: 'Orquestación',
      iconId: 'orchestration',
      screenMode: 'orchestration',
      description: 'Líder en el centro y los 12 especialistas alrededor (Ola 1, Ola 2 y Revisión paralela)'
    },
    {
      id: 'btn-loop',
      label: 'Bucle',
      iconId: 'loop',
      screenMode: 'loop',
      description: 'Loop activo de ai-engineering.json: vuelta actual (máx. 3), línea base vs actual y hallazgos'
    },
    {
      id: 'btn-repo',
      label: 'Repositorio',
      iconId: 'repo',
      screenMode: 'repo',
      description: 'Copia de trabajo activa, ramas, últimos commits, documentos de paso y pull requests'
    },
    {
      id: 'btn-metrics',
      label: 'Métricas',
      iconId: 'metrics',
      screenMode: 'metrics',
      description: 'Tareas del día, evaluaciones contra línea base, tokens consumidos (tope 760k) y costo'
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
    alias: 'Orion',
    name: 'Líder AI Engineering (Orion)',
    badgeText: 'Líder',
    role: 'Líder del piso AI Engineering',
    permissionRole: 'lider',
    model: 'opus',
    tokenCap: 40000,
    color: '#4b8dff', // Azul cobalto DevMinus
    crownType: 'halo-star',
    monitorsCount: 3,
    deliverables: ['preguntas.md', 'plan.md', 'resumen-aprobacion.md'],
    summary: 'Fija el objetivo, activa solo los especialistas opcionales necesarios, junta preguntas para Juan y presenta resumen-aprobacion.md con el antes y después medidos.'
  },

  // Los 12 especialistas oficiales de `3-claude/departamentos/ai-engineering/agentes/*.md`
  // Nota: Solo Orbit (`ingeniero-herramientas-mcp`) usa el naranja #f26b21.
  agents: [
    {
      id: 'analista-ia',
      shortName: 'Analista IA',
      alias: 'Sonia',
      name: 'Analista de IA',
      roleTitle: 'Diagnóstico del repositorio (Paso 1)',
      permissionRole: 'solo-lectura',
      model: 'sonnet',
      wave: 'paso-1',
      optional: false,
      color: '#38bdf8',
      monitorKind: 'diagnostico',
      primaryTool: 'scanner-ast · lectura-copia',
      deliverable: 'diagnostico-ia.md',
      initialTokens: 14200,
      initialDone: 4,
      StartInGameCenter: false,
      tasks: [
        'Escribiendo diagnostico-ia.md sobre la copia de trabajo',
        'Ubicando llamadas a LLMs, prompts y bases de vectores',
        'Detectando si requiere automatización o lectura multimodal',
        'Verificando ausencia de llaves expuestas en el repo'
      ]
    },
    {
      id: 'arquitecto-soluciones-ia',
      shortName: 'Arquitecto IA',
      alias: 'Kael',
      name: 'Arquitecto de soluciones de IA',
      roleTitle: 'Diseño y criterios de medición (Paso 4)',
      permissionRole: 'diseno',
      model: 'opus',
      wave: 'paso-4',
      optional: false,
      color: '#6366f1',
      monitorKind: 'arquitectura',
      primaryTool: 'matriz-enfoque · topes',
      deliverable: 'diseno-ia.md',
      initialTokens: 19600,
      initialDone: 3,
      StartInGameCenter: false,
      tasks: [
        'Redefiniendo diseno-ia.md y reparto entre especialistas',
        'Fijando criterios de medición inmutables antes de construir',
        'Evaluando código normal vs modelo vs RAG vs agente',
        'Estableciendo tope de costo por llamada del diseño'
      ]
    },
    {
      id: 'evaluador-ia',
      shortName: 'Nova · Evals',
      alias: 'Nova',
      name: 'Evaluador de IA (Nova)',
      roleTitle: 'Línea base y evaluación (Pasos 5 y 8)',
      permissionRole: 'pruebas',
      model: 'sonnet',
      wave: 'revisar',
      optional: false,
      color: '#16a34a',
      monitorKind: 'jest',
      primaryTool: 'arnés-eval · casos-adversarios',
      deliverable: 'linea-base.md · reporte-evaluacion.md',
      initialTokens: 22400,
      initialDone: 5,
      StartInGameCenter: false,
      tasks: [
        'Midiendo linea-base.md con conjunto de casos difíciles',
        'Corriendo misma prueba post-construcción para reporte-evaluacion.md',
        'Probando resistencia a instrucciones escondidas en documentos',
        'Asignando gravedad y especialista responsable por hallazgo'
      ]
    },
    {
      id: 'revisor-seguridad-costos-ia',
      shortName: 'Seguridad & Costo',
      alias: 'Vex',
      name: 'Revisor de seguridad y costos de IA',
      roleTitle: 'Auditoría de prompt injection, fugas y gasto (Paso 8)',
      permissionRole: 'solo-lectura',
      model: 'opus',
      wave: 'revisar',
      optional: false,
      color: '#ec4899',
      monitorKind: 'seguridad',
      primaryTool: 'detector-fugas · auditor-tope',
      deliverable: 'reporte-seguridad-costos.md',
      initialTokens: 17900,
      initialDone: 4,
      StartInGameCenter: false,
      tasks: [
        'Auditando instrucciones escondidas en documentos externos',
        'Verificando que ningún dato sensible salga a modelos externos',
        'Comparando costo estimado por llamada frente al tope de diseno-ia.md',
        'Redactando reporte-seguridad-costos.md en paralelo con Nova'
      ]
    },
    {
      id: 'ingeniero-modelo-costo',
      shortName: 'Modelo & Costo',
      alias: 'Cora',
      name: 'Ingeniero de modelo y costo',
      roleTitle: 'Selección de modelo, versión fija y recorte de contexto (Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      color: '#14b8a6',
      monitorKind: 'llm',
      primaryTool: 'router-modelos · podador-contexto',
      deliverable: 'cambios-ingeniero-modelo-costo.md',
      initialTokens: 21300,
      initialDone: 3,
      StartInGameCenter: false,
      tasks: [
        'Fijando versión exacta de modelo por tarea según costo/calidad',
        'Recortando ventana de contexto para enviar solo lo indispensable',
        'Atendiendo hallazgo de costo en vuelta 1 del loop',
        'Escribiendo cambios-ingeniero-modelo-costo.md'
      ]
    },
    {
      id: 'ingeniero-prompts',
      shortName: 'Lumen · Prompts',
      alias: 'Lumen',
      name: 'Ingeniero de prompts (Lumen)',
      roleTitle: 'Prompts versionados y esquemas de salida (Ola 2)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-2',
      optional: true,
      color: '#8b5cf6',
      monitorKind: 'prompts',
      primaryTool: 'versionador-prompts · json-schema',
      deliverable: 'cambios-ingeniero-prompts.md',
      initialTokens: 24800,
      initialDone: 5,
      StartInGameCenter: false,
      tasks: [
        'Separando instrucciones del sistema de contenido externo no confiable',
        'Exigiendo esquema JSON tipado para pasos siguientes del grafo',
        'Versionando plantillas fuera del código fuente',
        'Documentando cambios-ingeniero-prompts.md'
      ]
    },
    {
      id: 'ingeniero-ingesta-troceado',
      shortName: 'Atlas · Ingesta RAG',
      alias: 'Atlas',
      name: 'Ingeniero de ingesta y troceado (Atlas)',
      roleTitle: 'Carga, limpieza y troceado con trazabilidad de fuente (Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      color: '#0891b2',
      monitorKind: 'rag',
      primaryTool: 'chunker-semántico · sanitizador-rag',
      deliverable: 'cambios-ingeniero-ingesta-troceado.md',
      initialTokens: 19400,
      initialDone: 4,
      StartInGameCenter: false,
      tasks: [
        'Limpiando documentos y partiendo en chunks con solapamiento óptimo',
        'Conservando metadatos de origen en cada trozo para citas verificables',
        'Neutralizando instrucciones ocultas dentro de documentos ingeridos',
        'Generando cambios-ingeniero-ingesta-troceado.md'
      ]
    },
    {
      id: 'ingeniero-busqueda-citas',
      shortName: 'Lyra · Búsqueda Citas',
      alias: 'Lyra',
      name: 'Ingeniero de búsqueda y citas',
      roleTitle: 'Buscador vectorial como herramienta con citas obligatorias (Ola 2)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-2',
      optional: true,
      color: '#06b6d4',
      monitorKind: 'citas',
      primaryTool: 'buscador-hnsw · verificador-citas',
      deliverable: 'cambios-ingeniero-busqueda-citas.md',
      initialTokens: 16800,
      initialDone: 3,
      StartInGameCenter: false,
      tasks: [
        'Exponiendo buscador vectorial con descripción clara de herramienta',
        'Forzando cita de fuente o respuesta controlada «no sé»',
        'Validando recuperación en casos con trozo objetivo conocido',
        'Escribiendo cambios-ingeniero-busqueda-citas.md'
      ]
    },
    {
      id: 'ingeniero-herramientas-mcp',
      shortName: 'Orbit · MCP',
      alias: 'Orbit',
      name: 'Ingeniero de herramientas MCP (Orbit)',
      roleTitle: 'Servidores MCP del catálogo con permisos mínimos (Ola 1)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      color: '#f26b21', // Único agente con color naranja #f26b21
      monitorKind: 'mcp',
      primaryTool: 'catálogo-mcp · separación-lectura-escritura',
      deliverable: 'cambios-ingeniero-herramientas-mcp.md',
      initialTokens: 23100,
      initialDone: 4,
      StartInGameCenter: false,
      tasks: [
        'Configurando servidores MCP autorizados en el catálogo DevMinus',
        'Separando herramientas de lectura de las de escritura con permiso mínimo',
        'Tipando parámetros y mensajes de error claros para autorrecuperación',
        'Escribiendo cambios-ingeniero-herramientas-mcp.md'
      ]
    },
    {
      id: 'ingeniero-agentes',
      shortName: 'Nexus · Agentes',
      alias: 'Nexus',
      name: 'Ingeniero de agentes',
      roleTitle: 'Coordinación de agentes, condición de parada y tope de pasos (Ola 2)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-2',
      optional: true,
      color: '#a855f7',
      monitorKind: 'agentes',
      primaryTool: 'orquestador-pasos · confirmación-humana',
      deliverable: 'cambios-ingeniero-agentes.md',
      initialTokens: 18500,
      initialDone: 3,
      StartInGameCenter: true, // Empieza en el Centro de Juegos esperando activación de Ola 2
      tasks: [
        'Implementando condición de parada y límite estricto de pasos',
        'Solicitando confirmación humana antes de acciones irreversibles',
        'Integrando herramientas MCP y prompts versionados en el agente',
        'Escribiendo cambios-ingeniero-agentes.md'
      ]
    },
    {
      id: 'ingeniero-automatizacion',
      shortName: 'Forge · Automatización',
      alias: 'Forge',
      name: 'Ingeniero de automatización (Forge)',
      roleTitle: 'Operación de sistemas sin API en entorno aislado (Ola 1 · Opcional)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      requiresPriorApproval: true,
      color: '#e11d48',
      monitorKind: 'api',
      primaryTool: 'sandbox-ui-runner · bitácora-pasos',
      deliverable: 'cambios-ingeniero-automatizacion.md',
      initialTokens: 12400,
      initialDone: 2,
      StartInGameCenter: true, // Opcional: inicia jugando en el Centro de Juegos hasta que el Líder lo active
      tasks: [
        'Ejecutando flujo UI en entorno aislado tras aprobación previa de Juan',
        'Registrando traza detenible de cada clic y formulario con datos sintéticos',
        'Verificando cero credenciales en código de automatización',
        'Escribiendo cambios-ingeniero-automatizacion.md'
      ]
    },
    {
      id: 'ingeniero-documentos-multimodal',
      shortName: 'Delta · Multimodal',
      alias: 'Delta',
      name: 'Ingeniero de documentos y multimodal (Delta)',
      roleTitle: 'Lectura de PDFs escaneados, planos, imágenes y audio (Ola 1 · Opcional)',
      permissionRole: 'escritura-codigo',
      model: 'sonnet',
      wave: 'ola-1',
      optional: true,
      color: '#ca8a04',
      monitorKind: 'sql',
      primaryTool: 'ocr-estructurado · extractor-esquema',
      deliverable: 'cambios-ingeniero-documentos-multimodal.md',
      initialTokens: 13900,
      initialDone: 2,
      StartInGameCenter: true, // Opcional: inicia jugando en el Centro de Juegos hasta que el Líder lo active
      tasks: [
        'Extrayendo tablas y planos escaneados hacia esquema fijo con fuente',
        'Blindando lector multimodal para tratar texto en imágenes como dato',
        'Validando permisos de salida antes de usar modelos multimodales externos',
        'Escribiendo cambios-ingeniero-documentos-multimodal.md'
      ]
    }
  ],

  // Pasos del grafo oficial `3-claude/arnes/grafo/ai-engineering.json`
  graphSteps: [
    { id: 'diagnostico', label: '1. Diagnóstico IA', agente: 'analista-ia', ola: 'secuencial' },
    { id: 'preguntas', label: '2. Preguntas unificadas del stack', agente: 'lider-ai-engineering', ola: 'secuencial' },
    { id: 'responder-preguntas', label: 'Puerta: Respuesta de Juan', agente: 'lider-ai-engineering', ola: 'puerta' },
    { id: 'plan', label: '3. Plan y activación de especialistas', agente: 'lider-ai-engineering', ola: 'secuencial' },
    { id: 'diseno', label: '4. Diseño y criterios de medición', agente: 'arquitecto-soluciones-ia', ola: 'secuencial' },
    { id: 'linea-base', label: '5. Medición de línea base', agente: 'evaluador-ia', ola: 'secuencial' },
    { id: 'ola-1', label: '6. Construcción Ola 1 (Modelo, Ingesta, MCP, Auto, Docs)', agente: 'ingeniero-herramientas-mcp', ola: 'ola-1' },
    { id: 'ola-2', label: '7. Construcción Ola 2 (Prompts, Búsqueda Citas, Agentes)', agente: 'ingeniero-prompts', ola: 'ola-2' },
    { id: 'revisar', label: '8. Revisión paralela (Evaluador + Seguridad y Costos)', agente: 'evaluador-ia', ola: 'revisar' },
    { id: 'resumen', label: '9. Resumen y aprobación (antes vs después)', agente: 'lider-ai-engineering', ola: 'aprobacion' }
  ],

  correctionLoops: [
    { name: 'Calidad', detector: 'Evaluador de IA', target: 'Especialista responsable', maxLoops: 3 },
    { name: 'Costo', detector: 'Revisor seguridad y costos', target: 'Ingeniero de modelo y costo', maxLoops: 3 },
    { name: 'Seguridad', detector: 'Revisor seguridad y costos', target: 'Especialista responsable', maxLoops: 3 },
    { name: 'Diseño', detector: 'Evaluador / Revisor', target: 'Arquitecto de soluciones de IA', maxLoops: 3 }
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
      vuelta: 1,
      resumen: '[simulado] todos los pasos terminaron · estado: aprobada (10.500 tokens)'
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
      vuelta: 1,
      resumen: '[simulado] Líder AI Engineering generó resumen.md (intento 1)'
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
      vuelta: 1,
      resumen: '[simulado] Revisor de seguridad y costos aprobó vuelta 1 -> seguridad-costos.md'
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
      vuelta: 1,
      resumen: '[simulado] Evaluador de IA validó mejora sobre línea base -> evaluacion.md (intento 2)'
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
      vuelta: 1,
      resumen: '[simulado] Ingeniero de modelo y costo corrigió paso modelo (intento 1) -> modelo.md'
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
      resumen: '[simulado] Corrección vuelta 1 -> vuelve a: ingeniero-modelo-costo (paso modelo)'
    }
  ],

  simulatedRepo: {
    name: 'devminus-suite / copia-trabajo-aie',
    branch: 'feat/ai-engineering-rag-mcp-v1',
    baseBranch: 'main',
    workingCopyRule: 'Copia aislada del arnés (nunca toca producción)',
    prNumber: '#142',
    prTitle: 'feat(ai-engineering): RAG con citas verificables, herramientas MCP y recorte de contexto',
    prStatus: 'LISTO PARA REVISIÓN PARALELA (VUELTA 1/3)',
    recentCommits: [
      { hash: 'a84f21c', author: 'ingeniero-herramientas-mcp', msg: 'feat(mcp): separar permisos lectura/escritura en catálogo' },
      { hash: '7c19e04', author: 'ingeniero-busqueda-citas', msg: 'feat(rag): obligar cita de trozo o respuesta controlada no-sé' },
      { hash: '3e92b11', author: 'ingeniero-prompts', msg: 'chore(prompts): aislar datos externos como entrada no ejecutable' },
      { hash: '1d08a55', author: 'ingeniero-modelo-costo', msg: 'perf(modelo): fijar versión Sonnet y podar contexto a 18k tokens' }
    ],
    touchedFiles: [
      { path: 'diagnostico-ia.md', by: 'analista-ia', status: 'APROBADO' },
      { path: 'plan.md', by: 'lider-ai-engineering', status: 'ACTIVO' },
      { path: 'diseno-ia.md', by: 'arquitecto-soluciones-ia', status: 'APROBADO' },
      { path: 'linea-base.md', by: 'evaluador-ia', status: 'BASE FIJA' },
      { path: 'cambios-ingeniero-herramientas-mcp.md', by: 'ingeniero-herramientas-mcp', status: 'EN REVISIÓN' },
      { path: 'reporte-seguridad-costos.md', by: 'revisor-seguridad-costos-ia', status: 'VERDE' }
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
    groupName: 'Liderazgo y Orquestación',
    code: `LÍDER // ${data.leader.model.toUpperCase()}`,
    shortName: data.leader.shortName,
    displayName: data.leader.name,
    signTitle: 'LÍDER',
    name: data.leader.name,
    subtitle: `${data.leader.role} · Modelo ${data.leader.model.toUpperCase()} · Tope ${data.leader.tokenCap.toLocaleString('es-CO')} tokens`,
    category: 'Liderazgo · AI Engineering',
    color: data.leader.color,
    accentHex: 0x4b8dff,
    position: { x: 0, y: 0.35, z: -4.8 },
    dimensions: { width: 4.6, height: 2.6, depth: 2.8 },
    flowSteps: ['Diagnóstico', 'Plan y Olas', 'Revisión Doble', 'Aprobación Juan'],
    flowText: 'Diagnóstico → Plan y Olas → Revisión Doble → Aprobación Juan',
    cameraOffset: { x: 0, y: 4.2, z: 1.5 },
    lookAtOffset: { x: 0, y: 1.5, z: -4.8 },
    interiorCameraOffset: { x: 0, y: 2.3, z: -1.8 },
    interiorLookAtOffset: { x: 0, y: 1.4, z: -5.2 },
    machinery: [
      `Plataforma elevada en Azul Cobalto DevMinus (#4b8dff) con 3 monitores dedicados y distintivo "Líder" sobre la cabeza`,
      `Recibe órdenes de Juan en la Pantalla del Creador y reparte tareas a los 12 especialistas del grafo 3-claude`,
      `Entregables: ${data.leader.deliverables.join(', ')}`
    ],
    pipelineRole: data.leader.summary
  };

  const agentStages = data.agents.map((ag, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const x = -7.8 + col * 5.2;
    const z = -0.8 + row * 3.8;
    return {
      step: idx + 1,
      codeNumber: String(idx + 1).padStart(2, '0'),
      isOfficeNode: true,
      isOfficeAgent: true,
      id: ag.id,
      groupName: `Especialistas · ${ag.wave.toUpperCase()}`,
      code: `${ag.model.toUpperCase()} // ${ag.permissionRole.toUpperCase()}`,
      shortName: ag.shortName,
      displayName: ag.name,
      signTitle: ag.shortName.toUpperCase(),
      name: ag.name,
      subtitle: `${ag.roleTitle} · Entregable: ${ag.deliverable}`,
      category: `AI Engineering · ${ag.permissionRole}`,
      color: ag.color,
      accentHex: parseInt(ag.color.replace('#', ''), 16),
      position: { x, y: 0, z },
      dimensions: { width: 2.2, height: 2.1, depth: 1.6 },
      flowSteps: ['Pensar', 'Actuar', 'Observar', 'Verificar'],
      flowText: `Herramienta: ${ag.primaryTool} → ${ag.deliverable}`,
      cameraOffset: { x: x + 2.4, y: 3.1, z: z + 3.4 },
      lookAtOffset: { x, y: 1.15, z },
      interiorCameraOffset: { x: x - 0.3, y: 1.55, z: z - 1.9 },
      interiorLookAtOffset: { x: x + 0.35, y: 1.25, z },
      machinery: [
        `ID oficial en 3-claude: ${ag.id} (Modelo: ${ag.model}, Rol de permisos: ${ag.permissionRole})`,
        `Herramienta principal: ${ag.primaryTool} · Tope por llamada: 40.000 tokens`,
        `Entregable en copia de trabajo: ${ag.deliverable}`
      ],
      pipelineRole: ag.roleTitle
    };
  });

  const gameCenterStage = {
    step: 13,
    codeNumber: 'GM',
    isOfficeNode: true,
    id: 'zona-centro-juegos',
    groupName: 'Pausa Activa y Recreación',
    code: 'GAME CENTER // SWITCH 2',
    shortName: 'Centro de Juegos',
    displayName: 'Centro de Juegos (Nintendo Switch 2 · GTA 6)',
    signTitle: 'CENTRO DE JUEGOS',
    name: 'Centro de Juegos · Pausa Activa',
    subtitle: '3 estaciones Nintendo Switch 2 con pantallas gigantes corriendo GTA 6 · recreación estilizada',
    category: 'Bienestar y Espera de Activación',
    color: '#4b8dff',
    accentHex: 0x4b8dff,
    position: { x: 16.5, y: 0, z: 0 },
    dimensions: { width: 11, height: 4.5, depth: 16 },
    flowSteps: ['Sin tarea activa', 'Camina al salón', 'Juega Switch 2 / GTA 6', 'Regresa al ser activado'],
    flowText: 'Especialistas opcionales en espera juegan aquí hasta que el Líder los activa en el plan',
    cameraOffset: { x: 10.5, y: 5.2, z: 9.5 },
    lookAtOffset: { x: 17.5, y: 1.8, z: -0.5 },
    interiorCameraOffset: { x: 13.0, y: 2.6, z: 4.2 },
    interiorLookAtOffset: { x: 19.5, y: 2.1, z: -1.5 },
    machinery: [
      '3 consolas estilizadas tipo Nintendo Switch 2 con mandos y docks iluminados',
      'Pantallas panorámicas con recreación propia en Canvas de mundo abierto al atardecer ("GTA 6 · recreación estilizada")',
      'Los especialistas opcionales que no están activos en la ola actual descansan aquí y regresan de inmediato cuando Orion les asigna tarea'
    ],
    pipelineRole: 'Zona de pausa conectada para especialistas en espera de activación'
  };

  return [leaderStage, ...agentStages, gameCenterStage];
}

