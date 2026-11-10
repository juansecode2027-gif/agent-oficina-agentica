/**
 * ============================================================================
 * CONCEPTO 3: HERRADURA DE DISTRITOS (U ABIERTA AL SUR) CON 10 HANGARES,
 *             NAVE MADRE + FILA DE NAVES MENORES + PANTALLA DE FLUJO INTERNA
 * ============================================================================
 * - Posiciones de la Parte 1 conservadas intactas.
 * - Cada hangar (01 al 10) tiene:
 *   1. Su color propio e identidad en el letrero físico frontal.
 *   2. Una NAVE MADRE (40–60 m) mirando hacia la plaza central.
 *   3. Detrás de la nave madre (hacia afuera de la U), una fila simétrica de NAVES MENORES
 *      (20–30 m), una por herramienta, alineadas y a la misma distancia, con el nombre de
 *      su herramienta en la fachada (la "principal" es más grande y va al centro).
 *   4. Dentro de la nave madre, una PANTALLA GRANDE que muestra el flujo como pasos unidos
 *      por flechas (y queda preparada para cargar un iframe HTML local con botón de cierre).
 */

export const GIANT_ROBOT_HEIGHT_M = 340;

export const DISTRICTS_3 = [
  {
    id: 'barrio-construccion',
    name: 'BARRIO CONSTRUCCIÓN',
    shortLabel: 'Construcción',
    color: '#3b82f6',
    accentHex: 0x3b82f6,
    bounds: { xMin: -755, xMax: -520, zMin: -375, zMax: 525 },
    cornerSigns: [
      { x: -530, z: 508, rotY: Math.PI * 0.25 },
      { x: -530, z: -358, rotY: Math.PI * 0.75 }
    ]
  },
  {
    id: 'campus-ia',
    name: 'CAMPUS DE IA',
    shortLabel: 'Campus de IA',
    color: '#7c3aed',
    accentHex: 0x7c3aed,
    bounds: { xMin: -755, xMax: 755, zMin: -725, zMax: -475 },
    cornerSigns: [
      { x: -315, z: -485, rotY: 0 },
      { x: 315, z: -485, rotY: 0 }
    ]
  },
  {
    id: 'barrio-calidad',
    name: 'BARRIO CALIDAD Y PUBLICACIÓN',
    shortLabel: 'Calidad y Publicación',
    color: '#f97316',
    accentHex: 0xf97316,
    bounds: { xMin: 520, xMax: 755, zMin: -375, zMax: 295 },
    cornerSigns: [
      { x: 530, z: -358, rotY: -Math.PI * 0.75 },
      { x: 530, z: 278, rotY: -Math.PI * 0.25 }
    ]
  },
  {
    id: 'barrio-resultados',
    name: 'BARRIO RESULTADOS',
    shortLabel: 'Resultados',
    color: '#38bdf8',
    accentHex: 0x38bdf8,
    bounds: { xMin: 520, xMax: 755, zMin: 315, zMax: 525 },
    cornerSigns: [
      { x: 530, z: 508, rotY: -Math.PI * 0.25 }
    ]
  }
];

export const PIPELINE_STAGES_3 = [
  {
    step: 1,
    codeNumber: '01',
    id: 'hangar-inventarios',
    groupName: 'Barrio Construcción',
    code: 'SEC-01 // REPOSITORIO',
    shortName: '01. Repositorio',
    displayName: 'Repositorio',
    signTitle: 'REPOSITORIO',
    name: '01. Repositorio',
    subtitle: 'Naves menores: GitHub (principal), GitLab, Bitbucket',
    category: 'Barrio Construcción · 01 Repositorio',
    color: '#c9a96e',
    accentHex: 0xc9a96e,
    position: { x: -600, y: 0, z: 420 },
    dimensions: { width: 92, height: 46, depth: 132 },
    minorNavesRow: [
      { name: 'GitLab', signTitle: 'GITLAB', isPrimary: false },
      { name: 'GitHub', signTitle: 'GITHUB', isPrimary: true },
      { name: 'Bitbucket', signTitle: 'BITBUCKET', isPrimary: false }
    ],
    flowSteps: ['Llega el repositorio', 'Ramas y commits', 'Revisión', 'A la torre'],
    flowText: 'Llega el repositorio → Ramas y commits → Revisión → A la torre',
    screenHtmlUrl: null,
    cameraOffset: { x: -415, y: 42, z: 420 },
    lookAtOffset: { x: -600, y: 24, z: 420 },
    interiorCameraOffset: { x: -572, y: 21, z: 420 },
    interiorLookAtOffset: { x: -620, y: 21, z: 420 },
    architectureSpec: 'Nave madre de 46 m en (-600, +420) con color #c9a96e, pantalla interior de flujo y fila simétrica trasera de 3 naves menores: GitHub (principal, al centro), GitLab y Bitbucket.',
    machinery: [
      'Naves menores (detrás de la nave madre): GitHub (principal, al centro), GitLab y Bitbucket',
      'Pantalla interior: Llega el repositorio → Ramas y commits → Revisión → A la torre'
    ],
    pipelineRole: 'Llega el repositorio → Ramas y commits → Revisión → A la torre'
  },
  {
    step: 2,
    codeNumber: '02',
    id: 'hangar-frontend',
    groupName: 'Barrio Construcción',
    code: 'SEC-02 // FRONTEND',
    shortName: '02. Frontend',
    displayName: 'Frontend',
    signTitle: 'FRONTEND',
    name: '02. Frontend',
    subtitle: 'Naves menores: React + Vite (principal), Next.js, Vue',
    category: 'Barrio Construcción · 02 Frontend',
    color: '#3b82f6',
    accentHex: 0x3b82f6,
    position: { x: -600, y: 0, z: 190 },
    dimensions: { width: 92, height: 44, depth: 132 },
    minorNavesRow: [
      { name: 'Next.js', signTitle: 'NEXT.JS', isPrimary: false },
      { name: 'React + Vite', signTitle: 'REACT + VITE', isPrimary: true },
      { name: 'Vue', signTitle: 'VUE', isPrimary: false }
    ],
    flowSteps: ['Diseño', 'Componentes', 'Build con Vite', 'Pantalla'],
    flowText: 'Diseño → Componentes → Build con Vite → Pantalla',
    screenHtmlUrl: null,
    cameraOffset: { x: -415, y: 40, z: 190 },
    lookAtOffset: { x: -600, y: 23, z: 190 },
    interiorCameraOffset: { x: -572, y: 21, z: 190 },
    interiorLookAtOffset: { x: -620, y: 21, z: 190 },
    architectureSpec: 'Nave madre de 44 m en (-600, +190) con color #3b82f6, pantalla interior de flujo y fila simétrica trasera de 3 naves menores: React + Vite (principal, al centro), Next.js y Vue.',
    machinery: [
      'Naves menores (detrás de la nave madre): React + Vite (principal, al centro), Next.js y Vue',
      'Pantalla interior: Diseño → Componentes → Build con Vite → Pantalla'
    ],
    pipelineRole: 'Diseño → Componentes → Build con Vite → Pantalla'
  },
  {
    step: 3,
    codeNumber: '03',
    id: 'hangar-backend',
    groupName: 'Barrio Construcción',
    code: 'SEC-03 // BACKEND',
    shortName: '03. Backend',
    displayName: 'Backend',
    signTitle: 'BACKEND',
    name: '03. Backend',
    subtitle: 'Naves menores: Node + Express (principal), FastAPI, Supabase Edge Functions',
    category: 'Barrio Construcción · 03 Backend',
    color: '#22c55e',
    accentHex: 0x22c55e,
    position: { x: -600, y: 0, z: -40 },
    dimensions: { width: 92, height: 44, depth: 132 },
    minorNavesRow: [
      { name: 'FastAPI', signTitle: 'FASTAPI', isPrimary: false },
      { name: 'Node + Express', signTitle: 'NODE + EXPRESS', isPrimary: true },
      { name: 'Supabase Edge Functions', signTitle: 'SUPABASE EDGE FUNCTIONS', isPrimary: false }
    ],
    flowSteps: ['Contrato de API', 'Endpoints', 'Lógica', 'Respuesta'],
    flowText: 'Contrato de API → Endpoints → Lógica → Respuesta',
    screenHtmlUrl: null,
    cameraOffset: { x: -415, y: 40, z: -40 },
    lookAtOffset: { x: -600, y: 23, z: -40 },
    interiorCameraOffset: { x: -572, y: 21, z: -40 },
    interiorLookAtOffset: { x: -620, y: 21, z: -40 },
    architectureSpec: 'Nave madre de 44 m en (-600, -40) con color #22c55e, pantalla interior de flujo y fila simétrica trasera de 3 naves menores: Node + Express (principal, al centro), FastAPI y Supabase Edge Functions.',
    machinery: [
      'Naves menores (detrás de la nave madre): Node + Express (principal, al centro), FastAPI y Supabase Edge Functions',
      'Pantalla interior: Contrato de API → Endpoints → Lógica → Respuesta'
    ],
    pipelineRole: 'Contrato de API → Endpoints → Lógica → Respuesta'
  },
  {
    step: 4,
    codeNumber: '04',
    id: 'bodega-supabase',
    groupName: 'Barrio Construcción',
    code: 'SEC-04 // BASES DE DATOS',
    shortName: '04. Bases de datos',
    displayName: 'Bases de datos',
    signTitle: 'BASES DE DATOS',
    name: '04. Bases de datos',
    subtitle: 'Naves menores: Supabase con PostgreSQL (principal), Redis, MongoDB',
    category: 'Barrio Construcción · 04 Bases de datos',
    color: '#06b6d4',
    accentHex: 0x06b6d4,
    position: { x: -600, y: 0, z: -270 },
    dimensions: { width: 92, height: 46, depth: 132 },
    minorNavesRow: [
      { name: 'Redis', signTitle: 'REDIS', isPrimary: false },
      { name: 'Supabase con PostgreSQL', signTitle: 'SUPABASE CON POSTGRESQL', isPrimary: true },
      { name: 'MongoDB', signTitle: 'MONGODB', isPrimary: false }
    ],
    flowSteps: ['Esquema', 'Migración', 'Consulta', 'Copia de seguridad'],
    flowText: 'Esquema → Migración → Consulta → Copia de seguridad',
    screenHtmlUrl: null,
    cameraOffset: { x: -415, y: 42, z: -270 },
    lookAtOffset: { x: -600, y: 24, z: -270 },
    interiorCameraOffset: { x: -572, y: 21, z: -270 },
    interiorLookAtOffset: { x: -620, y: 21, z: -270 },
    architectureSpec: 'Nave madre de 46 m en (-600, -270) con color #06b6d4, pantalla interior de flujo y fila simétrica trasera de 3 naves menores: Supabase con PostgreSQL (principal, al centro), Redis y MongoDB.',
    machinery: [
      'Naves menores (detrás de la nave madre): Supabase con PostgreSQL (principal, al centro), Redis y MongoDB',
      'Pantalla interior: Esquema → Migración → Consulta → Copia de seguridad'
    ],
    pipelineRole: 'Esquema → Migración → Consulta → Copia de seguridad'
  },
  {
    step: 5,
    codeNumber: '05',
    id: 'bodega-frameworks',
    groupName: 'Campus de IA',
    code: 'SEC-05 // FRAMEWORKS DE AGENTES DE IA',
    shortName: '05. Frameworks de agentes de IA',
    displayName: 'Frameworks de agentes de IA',
    signTitle: 'FRAMEWORKS DE AGENTES DE IA',
    name: '05. Frameworks de agentes de IA',
    subtitle: 'Naves menores: LangChain, LangGraph, LangSmith, RAG y vectores',
    category: 'Campus de IA · 05 Frameworks de agentes de IA',
    color: '#a78bfa',
    accentHex: 0xa78bfa,
    position: { x: -430, y: 0, z: -560 },
    dimensions: { width: 92, height: 50, depth: 156 },
    minorNavesRow: [
      { name: 'LangChain', signTitle: 'LANGCHAIN', isPrimary: false },
      { name: 'LangGraph', signTitle: 'LANGGRAPH', isPrimary: false },
      { name: 'LangSmith', signTitle: 'LANGSMITH', isPrimary: false },
      { name: 'RAG y vectores', signTitle: 'RAG Y VECTORES', isPrimary: false }
    ],
    flowSteps: [
      'Componentes (LangChain)',
      'Flujo del agente (LangGraph)',
      'Conocimiento (RAG)',
      'Observación (LangSmith)'
    ],
    flowText: 'Componentes (LangChain) → Flujo del agente (LangGraph) → Conocimiento (RAG) → Observación (LangSmith)',
    screenHtmlUrl: null,
    cameraOffset: { x: -430, y: 52, z: -355 },
    lookAtOffset: { x: -430, y: 25, z: -560 },
    interiorCameraOffset: { x: -430, y: 22, z: -532 },
    interiorLookAtOffset: { x: -430, y: 22, z: -580 },
    architectureSpec: 'Nave madre de 50 m en (-430, -560) con color #a78bfa, pantalla interior de flujo y fila simétrica trasera de 4 naves menores: LangChain, LangGraph, LangSmith y RAG y vectores.',
    machinery: [
      'Naves menores (detrás de la nave madre): LangChain, LangGraph, LangSmith y RAG y vectores',
      'Pantalla interior: Componentes (LangChain) → Flujo del agente (LangGraph) → Conocimiento (RAG) → Observación (LangSmith)'
    ],
    pipelineRole: 'Componentes (LangChain) → Flujo del agente (LangGraph) → Conocimiento (RAG) → Observación (LangSmith)'
  },
  {
    step: 6,
    codeNumber: '06',
    id: 'bodega-harness',
    groupName: 'Campus de IA',
    code: 'SEC-06 // ARNÉS + AGENTE',
    shortName: '06. Arnés + agente',
    displayName: 'Arnés + agente',
    signTitle: 'ARNÉS + AGENTE',
    name: `06. Arnés + agente (Robot ${GIANT_ROBOT_HEIGHT_M}m)`,
    subtitle: 'Naves menores: Herramientas MCP, Guardrails y topes, Aprobación humana',
    category: 'Campus de IA · 06 Arnés + agente',
    color: '#7c3aed',
    accentHex: 0x7c3aed,
    position: { x: 430, y: 0, z: -560 },
    dimensions: { width: 92, height: 54, depth: 146 },
    minorNavesRow: [
      { name: 'Herramientas MCP', signTitle: 'HERRAMIENTAS MCP', isPrimary: false },
      { name: 'Guardrails y topes', signTitle: 'GUARDRAILS Y TOPES', isPrimary: false },
      { name: 'Aprobación humana', signTitle: 'APROBACIÓN HUMANA', isPrimary: false }
    ],
    flowSteps: [
      'Cola de repositorios (máximo 3)',
      'El LLM piensa',
      'Loop: planear, actuar, revisar, aprobar',
      'Aprobación humana'
    ],
    flowText: 'Cola de repositorios (máximo 3) → El LLM piensa → Loop: planear, actuar, revisar, aprobar → Aprobación humana',
    screenHtmlUrl: null,
    cameraOffset: { x: 115, y: 175, z: -65 },
    lookAtOffset: { x: 375, y: 140, z: -460 },
    interiorCameraOffset: { x: 430, y: 23, z: -532 },
    interiorLookAtOffset: { x: 430, y: 23, z: -580 },
    architectureSpec: `Nave madre de 54 m en (+430, -560) con color #7c3aed, pantalla interior de flujo, fila trasera de 3 naves menores (Herramientas MCP, Guardrails y topes, Aprobación humana) y Robot Gigante IA (${GIANT_ROBOT_HEIGHT_M}m) en (+330, -400).`,
    machinery: [
      'Naves menores (detrás de la nave madre): Herramientas MCP, Guardrails y topes y Aprobación humana',
      'Pantalla interior: Cola de repositorios (máximo 3) → El LLM piensa → Loop: planear, actuar, revisar, aprobar → Aprobación humana',
      `Junto a esta nave está el Robot Gigante IA (${GIANT_ROBOT_HEIGHT_M}m) en (+330, -400) con su cerebro LLMs y arnés`
    ],
    pipelineRole: 'Cola de repositorios (máximo 3) → El LLM piensa → Loop: planear, actuar, revisar, aprobar → Aprobación humana'
  },
  {
    step: 7,
    codeNumber: '07',
    id: 'hangar-pruebas',
    groupName: 'Barrio Calidad y Publicación',
    code: 'SEC-07 // PRUEBAS',
    shortName: '07. Pruebas',
    displayName: 'Pruebas',
    signTitle: 'PRUEBAS',
    name: '07. Pruebas',
    subtitle: 'Naves menores: Vitest (principal), Playwright, pytest',
    category: 'Barrio Calidad y Publicación · 07 Pruebas',
    color: '#84cc16',
    accentHex: 0x84cc16,
    position: { x: 600, y: 0, z: -270 },
    dimensions: { width: 92, height: 46, depth: 132 },
    minorNavesRow: [
      { name: 'Playwright', signTitle: 'PLAYWRIGHT', isPrimary: false },
      { name: 'Vitest', signTitle: 'VITEST', isPrimary: true },
      { name: 'pytest', signTitle: 'PYTEST', isPrimary: false }
    ],
    flowSteps: ['Unitarias', 'Integración', 'Extremo a extremo', 'Informe'],
    flowText: 'Unitarias → Integración → Extremo a extremo → Informe',
    screenHtmlUrl: null,
    cameraOffset: { x: 415, y: 42, z: -270 },
    lookAtOffset: { x: 600, y: 24, z: -270 },
    interiorCameraOffset: { x: 572, y: 21, z: -270 },
    interiorLookAtOffset: { x: 620, y: 21, z: -270 },
    architectureSpec: 'Nave madre de 46 m en (+600, -270) con color #84cc16, pantalla interior de flujo y fila simétrica trasera de 3 naves menores: Vitest (principal, al centro), Playwright y pytest.',
    machinery: [
      'Naves menores (detrás de la nave madre): Vitest (principal, al centro), Playwright y pytest',
      'Pantalla interior: Unitarias → Integración → Extremo a extremo → Informe'
    ],
    pipelineRole: 'Unitarias → Integración → Extremo a extremo → Informe'
  },
  {
    step: 8,
    codeNumber: '08',
    id: 'hangar-seguridad',
    groupName: 'Barrio Calidad y Publicación',
    code: 'SEC-08 // SEGURIDAD',
    shortName: '08. Seguridad',
    displayName: 'Seguridad',
    signTitle: 'SEGURIDAD',
    name: '08. Seguridad',
    subtitle: 'Naves menores: Supabase Auth + RLS (principal), Clerk, Dependabot',
    category: 'Barrio Calidad y Publicación · 08 Seguridad',
    color: '#ef4444',
    accentHex: 0xef4444,
    position: { x: 600, y: 0, z: -40 },
    dimensions: { width: 92, height: 44, depth: 132 },
    minorNavesRow: [
      { name: 'Clerk', signTitle: 'CLERK', isPrimary: false },
      { name: 'Supabase Auth + RLS', signTitle: 'SUPABASE AUTH + RLS', isPrimary: true },
      { name: 'Dependabot', signTitle: 'DEPENDABOT', isPrimary: false }
    ],
    flowSteps: ['Secretos', 'Dependencias', 'Permisos', 'Visto bueno'],
    flowText: 'Secretos → Dependencias → Permisos → Visto bueno',
    screenHtmlUrl: null,
    cameraOffset: { x: 415, y: 40, z: -40 },
    lookAtOffset: { x: 600, y: 23, z: -40 },
    interiorCameraOffset: { x: 572, y: 21, z: -40 },
    interiorLookAtOffset: { x: 620, y: 21, z: -40 },
    architectureSpec: 'Nave madre de 44 m en (+600, -40) con color #ef4444, pantalla interior de flujo y fila simétrica trasera de 3 naves menores: Supabase Auth + RLS (principal, al centro), Clerk y Dependabot.',
    machinery: [
      'Naves menores (detrás de la nave madre): Supabase Auth + RLS (principal, al centro), Clerk y Dependabot',
      'Pantalla interior: Secretos → Dependencias → Permisos → Visto bueno'
    ],
    pipelineRole: 'Secretos → Dependencias → Permisos → Visto bueno'
  },
  {
    step: 9,
    codeNumber: '09',
    id: 'hangar-deploy',
    groupName: 'Barrio Calidad y Publicación',
    code: 'SEC-09 // DEPLOY Y MONITOREO',
    shortName: '09. Deploy y monitoreo',
    displayName: 'Deploy y monitoreo',
    signTitle: 'DEPLOY Y MONITOREO',
    name: '09. Deploy y monitoreo',
    subtitle: 'Naves menores: GitHub Actions (principal), Docker, Vercel, Sentry',
    category: 'Barrio Calidad y Publicación · 09 Deploy y monitoreo',
    color: '#f97316',
    accentHex: 0xf97316,
    position: { x: 600, y: 0, z: 190 },
    dimensions: { width: 92, height: 44, depth: 148 },
    minorNavesRow: [
      { name: 'Docker', signTitle: 'DOCKER', isPrimary: false },
      { name: 'GitHub Actions', signTitle: 'GITHUB ACTIONS', isPrimary: true },
      { name: 'Vercel', signTitle: 'VERCEL', isPrimary: false },
      { name: 'Sentry', signTitle: 'SENTRY', isPrimary: false }
    ],
    flowSteps: ['Commit', 'Build', 'Aprobación', 'Producción', 'Monitoreo'],
    flowText: 'Commit → Build → Aprobación → Producción → Monitoreo',
    screenHtmlUrl: null,
    cameraOffset: { x: 415, y: 40, z: 190 },
    lookAtOffset: { x: 600, y: 23, z: 190 },
    interiorCameraOffset: { x: 572, y: 21, z: 190 },
    interiorLookAtOffset: { x: 620, y: 21, z: 190 },
    architectureSpec: 'Nave madre de 44 m en (+600, +190) con color #f97316, pantalla interior de flujo y fila trasera de 4 naves menores: GitHub Actions (principal), Docker, Vercel y Sentry.',
    machinery: [
      'Naves menores (detrás de la nave madre): GitHub Actions (principal), Docker, Vercel y Sentry',
      'Pantalla interior: Commit → Build → Aprobación → Producción → Monitoreo'
    ],
    pipelineRole: 'Commit → Build → Aprobación → Producción → Monitoreo'
  },
  {
    step: 10,
    codeNumber: '10',
    id: 'hangar-resultados',
    groupName: 'Barrio Resultados',
    code: 'SEC-10 // ANÁLISIS DE RESULTADOS',
    shortName: '10. Análisis de resultados',
    displayName: 'Análisis de resultados',
    signTitle: 'ANÁLISIS DE RESULTADOS',
    name: '10. Análisis de resultados',
    subtitle: 'Naves menores (una sala por barrio): Frontend, Backend, Datos, IA, Deploy',
    category: 'Barrio Resultados · 10 Análisis de resultados',
    color: '#38bdf8',
    accentHex: 0x38bdf8,
    position: { x: 600, y: 0, z: 420 },
    dimensions: { width: 92, height: 46, depth: 158 },
    minorNavesRow: [
      { name: 'Frontend', signTitle: 'FRONTEND', isPrimary: false },
      { name: 'Backend', signTitle: 'BACKEND', isPrimary: false },
      { name: 'Datos', signTitle: 'DATOS', isPrimary: false },
      { name: 'IA', signTitle: 'IA', isPrimary: false },
      { name: 'Deploy', signTitle: 'DEPLOY', isPrimary: false }
    ],
    flowSteps: ['Resultado de cada barrio', 'Comparación', 'Mejora o aprobación'],
    flowText: 'Resultado de cada barrio → Comparación → Mejora o aprobación',
    screenHtmlUrl: null,
    cameraOffset: { x: 415, y: 42, z: 420 },
    lookAtOffset: { x: 600, y: 24, z: 420 },
    interiorCameraOffset: { x: 572, y: 21, z: 420 },
    interiorLookAtOffset: { x: 620, y: 21, z: 420 },
    architectureSpec: 'Nave madre de 46 m en (+600, +420) con color #38bdf8, pantalla interior de flujo y fila simétrica trasera de 5 naves menores (una sala por barrio): Frontend, Backend, Datos, IA y Deploy.',
    machinery: [
      'Naves menores (una sala por barrio): Frontend, Backend, Datos, IA y Deploy',
      'Pantalla interior: Resultado de cada barrio → Comparación → Mejora o aprobación'
    ],
    pipelineRole: 'Resultado de cada barrio → Comparación → Mejora o aprobación'
  },
  {
    step: null,
    codeNumber: 'DM',
    isTower: true,
    id: 'rascacielos-corporativo',
    groupName: 'Torre DevMinus',
    code: 'TORRE DEVMINUS // 770M',
    shortName: 'Torre DevMinus',
    displayName: 'Torre DevMinus',
    signTitle: 'TORRE DEVMINUS',
    name: 'Torre DevMinus',
    subtitle: 'Fondo Norte de la U (0, -560): 770 m totales (590 m cuerpo + aguja hasta 770 m) y helipuerto a 547 m',
    category: 'Sede Central · Campus de IA',
    color: '#d9a521',
    accentHex: 0xd9a521,
    position: { x: 0, y: 0, z: -560 },
    dimensions: { width: 92, height: 770, depth: 92 },
    cameraOffset: { x: 0, y: 220, z: 40 },
    lookAtOffset: { x: 0, y: 260, z: -560 },
    interiorCameraOffset: { x: 0, y: 558, z: -440 },
    interiorLookAtOffset: { x: 0, y: 547, z: -560 },
    architectureSpec: 'Torre DevMinus (#d9a521) en el centro del fondo norte de la U (0, -560), dentro de una laguna turquesa circular de 200 m de radio. No lleva número de hangar.',
    machinery: [
      'Centro de Mando de Misión (NOC) con vista panorámica hacia la plaza central y la herradura de distritos',
      'Elevador Magnético Exterior que asciende por el cuerpo de 590 m de la torre',
      'Helipuerto Certificado H1 a 547 m con balizas LED perimetrales y Helicóptero Ejecutivo DevMinus activo'
    ],
    pipelineRole: 'la sede, con los departamentos y el helipuerto'
  },
  {
    step: null,
    codeNumber: 'BN',
    isTower: true,
    isPartnerTower: true,
    id: 'edificio-binance',
    groupName: 'Fila Norte · Edificio Corporativo (385 m)',
    code: 'BINANCE TOWER // 385M',
    shortName: 'Binance',
    displayName: 'Edificio Binance',
    signTitle: 'BINANCE',
    name: 'Edificio Binance',
    subtitle: 'Rascacielos corporativo de oficinas de 385 m (mitad de la Torre DevMinus) en (-560, -920)',
    category: 'Fila Norte · Infraestructura Cripto y Oficinas',
    color: '#F3BA2F',
    accentHex: 0xf3ba2f,
    position: { x: -560, y: 0, z: -920 },
    dimensions: { width: 84, height: 385, depth: 76 },
    cameraOffset: { x: -522, y: 14.5, z: -816 },
    lookAtOffset: { x: -562, y: 22.5, z: -882 },
    interiorCameraOffset: { x: -410, y: 185, z: -535 },
    interiorLookAtOffset: { x: -560, y: 195, z: -920 },
    architectureSpec: 'Rascacielos corporativo de oficinas de 385 m en (-560, -920) con lobby acristalado de doble altura e iluminación cálida, marquesina negra antracita con el isotipo de diamante y logotipo BINANCE en relieve 3D (#F3BA2F), y muro cortina reflectivo con plafones de oficina interiores.',
    machinery: [
      'Lobby corporativo de doble altura (0–16 m) con cristal transparente, recepción iluminada, plafones LED cálidos, puertas dobles en aluminio negro y jardineras perimetrales',
      'Marquesina corporativa en negro antracita mate (#161a22) con isotipo geométrico de diamante a 45° y letras corpóreas BINANCE en relieve 3D (#F3BA2F)',
      'Torre de oficinas con muro cortina reflectivo (26–385 m), perfilería en aluminio negro (InstancedMesh), entrepisos cada 4.2 m y corona superior con logo monumental a 360 m'
    ],
    pipelineRole: 'sede corporativa de oficinas (385 m)'
  },
  {
    step: null,
    codeNumber: 'AN',
    isTower: true,
    isPartnerTower: true,
    id: 'edificio-anthropic',
    groupName: 'Fila Norte · Campus de IA (385 m)',
    code: 'ANTHROPIC TOWER // 385M',
    shortName: 'Anthropic',
    displayName: 'Edificio Anthropic (Claude)',
    signTitle: 'ANTHROPIC',
    name: 'Edificio Anthropic',
    subtitle: 'Rascacielos corporativo de IA de 385 m en (-280, -920) coronado por el Gran Globo Aerostático de CLAUDE',
    category: 'Fila Norte · Inteligencia Artificial Constitucional',
    color: '#D97757',
    accentHex: 0xd97757,
    position: { x: -280, y: 0, z: -920 },
    dimensions: { width: 84, height: 385, depth: 76 },
    cameraOffset: { x: -242, y: 14.5, z: -816 },
    lookAtOffset: { x: -282, y: 22.5, z: -882 },
    interiorCameraOffset: { x: -130, y: 195, z: -535 },
    interiorLookAtOffset: { x: -280, y: 205, z: -920 },
    architectureSpec: 'Rascacielos corporativo de 385 m en (-280, -920) con fachada monumental inspirada en su sede: marco de piedra arenisca cálida con placa de aluminio cepillado y logotipo corpóreo ANTHROP\\C, muro cortina de oficinas, y el Gran Globo Aerostático de CLAUDE flotando e iluminado sobre la corona.',
    machinery: [
      'Lobby corporativo de doble altura (0–16 m) con acristalamiento transparente, recepción ejecutiva en mármol, columnas estructurales y jardineras frontales',
      'Placa monumental de fachada con marco de piedra arenisca y logotipo en relieve corpóreo 3D ANTHROP\\C (con barra invertida característica)',
      'Torre de oficinas (26–385 m) con muro cortina reflectivo azul-bronce, entrepisos ejecutivos y plafones de oficinas visibles',
      'Gran Globo Aerostático Flotante de CLAUDE (diámetro 24 m) a 415 m de altura en tono terracota/coral (#D97757) con anillos orbitales y emblema solar de Claude'
    ],
    pipelineRole: 'sede de IA Constitucional y modelo Claude (385 m)'
  },
  {
    step: null,
    codeNumber: 'OA',
    isTower: true,
    isPartnerTower: true,
    id: 'edificio-openai',
    groupName: 'Fila Norte · Campus de IA (385 m)',
    code: 'OPENAI TOWER // 385M',
    shortName: 'OpenAI',
    displayName: 'Edificio OpenAI (ChatGPT)',
    signTitle: 'OPENAI',
    name: 'Edificio OpenAI',
    subtitle: 'Rascacielos corporativo de IA de 385 m en (+280, -920) coronado por el Gran Globo Aerostático de CHATGPT',
    category: 'Fila Norte · Razonamiento y Modelos Fundacionales',
    color: '#10a37f',
    accentHex: 0x10a37f,
    position: { x: 280, y: 0, z: -920 },
    dimensions: { width: 84, height: 385, depth: 76 },
    cameraOffset: { x: 242, y: 14.5, z: -816 },
    lookAtOffset: { x: 282, y: 22.5, z: -882 },
    interiorCameraOffset: { x: 390, y: 195, z: -535 },
    interiorLookAtOffset: { x: 280, y: 205, z: -920 },
    architectureSpec: 'Rascacielos corporativo de 385 m en (+280, -920) con marquesina louver acanalada en gris pizarra oscuro, emblema en espiral/nudo y letras OpenAI en relieve 3D blanco puro, muro cortina esmeralda-acero, y el Gran Globo Aerostático de CHATGPT flotando sobre la corona.',
    machinery: [
      'Lobby corporativo de doble altura (0–16 m) con muro cortina transparente, interior cálido iluminado, puestos de trabajo y portal de acceso en aluminio negro',
      'Marquesina arquitectónica de lamas horizontales en gris pizarra (#161c22) con el icónico Isotipo en Flor/Nudo de OpenAI y tipografía OpenAI en 3D blanco puro',
      'Torre de oficinas (26–385 m) con muro cortina reflectante esmeralda-azul de alta resolución y montantes en aluminio negro',
      'Gran Globo Aerostático Flotante de CHATGPT (diámetro 24 m) a 415 m de altura en verde esmeralda OpenAI (#10a37f) con anillos giroscópicos y emblema ChatGPT'
    ],
    pipelineRole: 'sede de investigación OpenAI y modelo ChatGPT (385 m)'
  },
  {
    step: null,
    codeNumber: 'GG',
    isTower: true,
    isPartnerTower: true,
    id: 'edificio-google',
    groupName: 'Fila Norte · Campus de IA (385 m)',
    code: 'GOOGLE TOWER // 385M',
    shortName: 'Google',
    displayName: 'Edificio Google (Gemini)',
    signTitle: 'GOOGLE',
    name: 'Edificio Google',
    subtitle: 'Rascacielos corporativo de IA de 385 m en (0, -920) coronado por el Gran Globo Aerostático de GEMINI',
    category: 'Fila Norte · Investigación Multimodal y Modelos Gemini',
    color: '#38bdf8',
    accentHex: 0x38bdf8,
    position: { x: 0, y: 0, z: -920 },
    dimensions: { width: 84, height: 385, depth: 76 },
    cameraOffset: { x: 38, y: 14.5, z: -816 },
    lookAtOffset: { x: 0, y: 22.5, z: -882 },
    interiorCameraOffset: { x: 110, y: 195, z: -535 },
    interiorLookAtOffset: { x: 0, y: 205, z: -920 },
    architectureSpec: 'Rascacielos corporativo de 385 m en (0, -920) con marquesina de alta tecnología, letras corpóreas Google y el Gran Globo Aerostático de GEMINI con su estrella centelleante multimodal.',
    machinery: [
      'Lobby corporativo de doble altura (0–16 m) con acristalamiento continuo, recepción iluminada y jardineras perimetrales',
      'Marquesina corporativa en titanio oscuro con tipografía corpórea 3D Google',
      'Torre de oficinas (26–385 m) con cristal azul zafiro reflectante y perfilería arquitectónica',
      'Gran Globo Aerostático Flotante de GEMINI (diámetro 24 m) a 415 m de altura en azul celeste/violeta (#38bdf8) con el Isotipo de Estrella Cuádruple Gemini'
    ],
    pipelineRole: 'sede de investigación Google y modelo Gemini (385 m)'
  }
];
