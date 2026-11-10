/**
 * ============================================================================
 * CONCEPTO 4: DISTRITO SIMÉTRICO "LABORATORIOS DE IA Y EMPRESAS" (U = 132 m)
 * ============================================================================
 * - Eje central simétrico Norte-Sur (X = 0) desde el letrero DEVMINUS (0, +4.09 U)
 *   hasta la Sede DevMinus en el origen (0, 0).
 * - Unidad U = 132 m (ancho de un hangar):
 *   - Sede DevMinus: (0, 0, 0), huella 92 × 92 m, 770 m altura, azul #4b8dff
 *   - Plaza circular: centro (0, 0, 0), radio 1.25 U = 165 m
 *   - Hangares (6 izquierda + 6 derecha): X = ±2.08 U (±274.56 m),
 *     Z = [-0.93, -0.03, 0.85, 1.75, 2.65, 3.54] U, tamaño 132 m (X) × 81.8 m (Z) × 46 m (Y)
 *   - Franja verde con árboles y cerca: X = ±3.07 U (±405.24 m), Z de -1.3 U a 3.9 U
 *   - Laboratorios tipo fábrica (2h = 92 m, 250.8 × 141.2 m): X = ±4.53 U (±597.96 m),
 *     Z = [-0.35, 1.45, 3.23] U (lote vacío en +4.53 U, +3.23 U)
 *   - Robots por laboratorio mirando al centro en X = ±446 m (Gemini, ChatGPT, Claude, Grok)
 *   - Letrero de entrada DEVMINUS en (0, 0, +4.09 U = +539.88 m) flanqueado por
 *     MINUS BLOCKCHAIN y MINUS MARKETING (altura máx. 92 m).
 */

export const GIANT_ROBOT_HEIGHT_M = 340;
export const UNIT_U = 132;
export const HANGAR_W = 132;
export const HANGAR_D = 81.84; // 0.62 U
export const HANGAR_H = 46;
export const LAB_W = 250.8;    // 1.9 U
export const LAB_D = 141.24;   // 1.07 U
export const LAB_H = 92;       // 2h = 92 m

export const DISTRICTS_4 = [
  {
    id: 'hangares-izquierda',
    name: 'HANGARES · ALA IZQUIERDA (01–06)',
    shortLabel: 'Hangares Izq.',
    color: '#3b82f6',
    accentHex: 0x3b82f6,
    bounds: { xMin: -355, xMax: -195, zMin: -175, zMax: 520 },
    cornerSigns: [
      { x: -205, z: 505, rotY: Math.PI * 0.25 }
    ]
  },
  {
    id: 'hangares-derecha',
    name: 'HANGARES · ALA DERECHA (07–10, H18–H19)',
    shortLabel: 'Hangares Der.',
    color: '#f97316',
    accentHex: 0xf97316,
    bounds: { xMin: 195, xMax: 355, zMin: -175, zMax: 520 },
    cornerSigns: [
      { x: 205, z: 505, rotY: -Math.PI * 0.25 }
    ]
  },
  {
    id: 'labs-izquierda',
    name: 'LABORATORIOS DE IA · OESTE',
    shortLabel: 'Labs IA Oeste',
    color: '#3f7fe0',
    accentHex: 0x3f7fe0,
    bounds: { xMin: -740, xMax: -435, zMin: -135, zMax: 515 },
    cornerSigns: [
      { x: -450, z: 500, rotY: Math.PI * 0.25 }
    ]
  },
  {
    id: 'labs-derecha',
    name: 'EMPRESAS & IA · ESTE',
    shortLabel: 'Empresas Este',
    color: '#e0ae27',
    accentHex: 0xe0ae27,
    bounds: { xMin: 435, xMax: 740, zMin: -135, zMax: 515 },
    cornerSigns: [
      { x: 450, z: 500, rotY: -Math.PI * 0.25 }
    ]
  }
];

export const PIPELINE_STAGES_4 = [
  // =========================================================================
  // COLUMNA IZQUIERDA DE HANGARES (X = -2.08 U = -274.56 m) · 01 a 06
  // =========================================================================
  {
    step: 1,
    codeNumber: '01',
    id: 'hangar-inventarios',
    groupName: 'Hangares · Columna Izquierda',
    code: 'SEC-01 // REPOSITORIO',
    shortName: '01. Repositorio',
    displayName: 'Repositorio',
    signTitle: 'REPOSITORIO',
    name: '01. Repositorio',
    subtitle: 'Naves menores (al fondo): GitHub (principal), GitLab, Bitbucket',
    category: 'Columna Izquierda · 01 Repositorio',
    color: '#c9a96e',
    accentHex: 0xc9a96e,
    position: { x: -274.56, y: 0, z: -122.76 }, // -2.08 U, -0.93 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'GitLab', signTitle: 'GITLAB', isPrimary: false },
      { name: 'GitHub', signTitle: 'GITHUB', isPrimary: true },
      { name: 'Bitbucket', signTitle: 'BITBUCKET', isPrimary: false }
    ],
    flowSteps: ['Llega el repositorio', 'Ramas y commits', 'Revisión', 'A la torre'],
    flowText: 'Llega el repositorio → Ramas y commits → Revisión → A la torre',
    cameraOffset: { x: -115, y: 40, z: -122.76 },
    lookAtOffset: { x: -274.56, y: 23, z: -122.76 },
    interiorCameraOffset: { x: -235, y: 22, z: -122.76 },
    interiorLookAtOffset: { x: -295, y: 22, z: -122.76 },
    machinery: [
      'Ubicado en X = -2.08 U (-274.56 m), Z = -0.93 U (-122.76 m)',
      'Naves menores (en parque trasero detrás de la sede): GitHub (principal), GitLab y Bitbucket',
      'Pantalla interior: Llega el repositorio → Ramas y commits → Revisión → A la torre'
    ],
    pipelineRole: 'Llega el repositorio → Ramas y commits → Revisión → A la torre'
  },
  {
    step: 2,
    codeNumber: '02',
    id: 'hangar-frontend',
    groupName: 'Hangares · Columna Izquierda',
    code: 'SEC-02 // FRONTEND',
    shortName: '02. Frontend',
    displayName: 'Frontend',
    signTitle: 'FRONTEND',
    name: '02. Frontend',
    subtitle: 'Naves menores (al fondo): React + Vite (principal), Next.js, Vue',
    category: 'Columna Izquierda · 02 Frontend',
    color: '#3b82f6',
    accentHex: 0x3b82f6,
    position: { x: -274.56, y: 0, z: -3.96 }, // -2.08 U, -0.03 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Next.js', signTitle: 'NEXT.JS', isPrimary: false },
      { name: 'React + Vite', signTitle: 'REACT + VITE', isPrimary: true },
      { name: 'Vue', signTitle: 'VUE', isPrimary: false }
    ],
    flowSteps: ['Diseño', 'Componentes', 'Build con Vite', 'Pantalla'],
    flowText: 'Diseño → Componentes → Build con Vite → Pantalla',
    cameraOffset: { x: -115, y: 40, z: -3.96 },
    lookAtOffset: { x: -274.56, y: 23, z: -3.96 },
    interiorCameraOffset: { x: -235, y: 22, z: -3.96 },
    interiorLookAtOffset: { x: -295, y: 22, z: -3.96 },
    machinery: [
      'Ubicado en X = -2.08 U (-274.56 m), Z = -0.03 U (-3.96 m)',
      'Naves menores (en parque trasero): React + Vite (principal), Next.js y Vue',
      'Pantalla interior: Diseño → Componentes → Build con Vite → Pantalla'
    ],
    pipelineRole: 'Diseño → Componentes → Build con Vite → Pantalla'
  },
  {
    step: 3,
    codeNumber: '03',
    id: 'hangar-backend',
    groupName: 'Hangares · Columna Izquierda',
    code: 'SEC-03 // BACKEND',
    shortName: '03. Backend',
    displayName: 'Backend',
    signTitle: 'BACKEND',
    name: '03. Backend',
    subtitle: 'Naves menores (al fondo): Node + Express (principal), FastAPI, Supabase Edge Functions',
    category: 'Columna Izquierda · 03 Backend',
    color: '#22c55e',
    accentHex: 0x22c55e,
    position: { x: -274.56, y: 0, z: 112.2 }, // -2.08 U, +0.85 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'FastAPI', signTitle: 'FASTAPI', isPrimary: false },
      { name: 'Node + Express', signTitle: 'NODE + EXPRESS', isPrimary: true },
      { name: 'Supabase Edge Functions', signTitle: 'SUPABASE EDGE FUNCTIONS', isPrimary: false }
    ],
    flowSteps: ['Contrato de API', 'Endpoints', 'Lógica', 'Respuesta'],
    flowText: 'Contrato de API → Endpoints → Lógica → Respuesta',
    cameraOffset: { x: -115, y: 40, z: 112.2 },
    lookAtOffset: { x: -274.56, y: 23, z: 112.2 },
    interiorCameraOffset: { x: -235, y: 22, z: 112.2 },
    interiorLookAtOffset: { x: -295, y: 22, z: 112.2 },
    machinery: [
      'Ubicado en X = -2.08 U (-274.56 m), Z = +0.85 U (+112.20 m)',
      'Naves menores (en parque trasero): Node + Express (principal), FastAPI y Supabase Edge Functions',
      'Pantalla interior: Contrato de API → Endpoints → Lógica → Respuesta'
    ],
    pipelineRole: 'Contrato de API → Endpoints → Lógica → Respuesta'
  },
  {
    step: 4,
    codeNumber: '04',
    id: 'bodega-supabase',
    groupName: 'Hangares · Columna Izquierda',
    code: 'SEC-04 // BASES DE DATOS',
    shortName: '04. Bases de datos',
    displayName: 'Bases de datos',
    signTitle: 'BASES DE DATOS',
    name: '04. Bases de datos',
    subtitle: 'Naves menores (al fondo): Supabase con PostgreSQL (principal), Redis, MongoDB',
    category: 'Columna Izquierda · 04 Bases de datos',
    color: '#06b6d4',
    accentHex: 0x06b6d4,
    position: { x: -274.56, y: 0, z: 231.0 }, // -2.08 U, +1.75 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Redis', signTitle: 'REDIS', isPrimary: false },
      { name: 'Supabase con PostgreSQL', signTitle: 'SUPABASE CON POSTGRESQL', isPrimary: true },
      { name: 'MongoDB', signTitle: 'MONGODB', isPrimary: false }
    ],
    flowSteps: ['Esquema', 'Migración', 'Consulta', 'Copia de seguridad'],
    flowText: 'Esquema → Migración → Consulta → Copia de seguridad',
    cameraOffset: { x: -115, y: 40, z: 231.0 },
    lookAtOffset: { x: -274.56, y: 23, z: 231.0 },
    interiorCameraOffset: { x: -235, y: 22, z: 231.0 },
    interiorLookAtOffset: { x: -295, y: 22, z: 231.0 },
    machinery: [
      'Ubicado en X = -2.08 U (-274.56 m), Z = +1.75 U (+231.00 m)',
      'Naves menores (en parque trasero): Supabase con PostgreSQL (principal), Redis y MongoDB',
      'Pantalla interior: Esquema → Migración → Consulta → Copia de seguridad'
    ],
    pipelineRole: 'Esquema → Migración → Consulta → Copia de seguridad'
  },
  {
    step: 5,
    codeNumber: '05',
    id: 'bodega-frameworks',
    groupName: 'Hangares · Columna Izquierda',
    code: 'SEC-05 // FRAMEWORKS DE AGENTES DE IA',
    shortName: '05. Frameworks de agentes de IA',
    displayName: 'Frameworks de agentes de IA',
    signTitle: 'FRAMEWORKS DE AGENTES DE IA',
    name: '05. Frameworks de agentes de IA',
    subtitle: 'Naves menores (al fondo): LangChain, LangGraph, LangSmith, RAG y vectores',
    category: 'Columna Izquierda · 05 Frameworks de agentes de IA',
    color: '#a78bfa',
    accentHex: 0xa78bfa,
    position: { x: -274.56, y: 0, z: 349.8 }, // -2.08 U, +2.65 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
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
    cameraOffset: { x: -115, y: 40, z: 349.8 },
    lookAtOffset: { x: -274.56, y: 23, z: 349.8 },
    interiorCameraOffset: { x: -235, y: 22, z: 349.8 },
    interiorLookAtOffset: { x: -295, y: 22, z: 349.8 },
    machinery: [
      'Ubicado en X = -2.08 U (-274.56 m), Z = +2.65 U (+349.80 m)',
      'Naves menores (en parque trasero): LangChain, LangGraph, LangSmith y RAG y vectores',
      'Pantalla interior: Componentes (LangChain) → Flujo del agente (LangGraph) → Conocimiento (RAG) → Observación (LangSmith)'
    ],
    pipelineRole: 'Componentes (LangChain) → Flujo del agente (LangGraph) → Conocimiento (RAG) → Observación (LangSmith)'
  },
  {
    step: 6,
    codeNumber: '06',
    id: 'bodega-harness',
    groupName: 'Hangares · Columna Izquierda',
    code: 'SEC-06 // ARNÉS + AGENTE',
    shortName: '06. Arnés + agente',
    displayName: 'Arnés + agente',
    signTitle: 'ARNÉS + AGENTE',
    name: '06. Arnés + agente',
    subtitle: 'Catedral del Arnés y Robot Gigante desplazados al fondo (+275, -395)',
    category: 'Columna Izquierda · 06 Arnés + agente',
    color: '#7c3aed',
    accentHex: 0x7c3aed,
    position: { x: -274.56, y: 0, z: 467.28 }, // -2.08 U, +3.54 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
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
    cameraOffset: { x: -115, y: 40, z: 467.28 },
    lookAtOffset: { x: -274.56, y: 23, z: 467.28 },
    interiorCameraOffset: { x: -235, y: 22, z: 467.28 },
    interiorLookAtOffset: { x: -295, y: 22, z: 467.28 },
    machinery: [
      'Ubicado en X = -2.08 U (-274.56 m), Z = +3.54 U (+467.28 m)',
      'Naves menores (en parque trasero): Herramientas MCP, Guardrails y topes y Aprobación humana',
      `Catedral del Arnés y Robot Gigante IA (${GIANT_ROBOT_HEIGHT_M} m) ubicados detrás de la sede en (+275, -395) y (+195, -305)`
    ],
    pipelineRole: 'Cola de repositorios (máximo 3) → El LLM piensa → Loop: planear, actuar, revisar, aprobar → Aprobación humana'
  },

  // =========================================================================
  // COLUMNA DERECHA DE HANGARES (X = +2.08 U = +274.56 m) · 07..10, H18, H19
  // =========================================================================
  {
    step: 7,
    codeNumber: '07',
    id: 'hangar-pruebas',
    groupName: 'Hangares · Columna Derecha',
    code: 'SEC-07 // PRUEBAS',
    shortName: '07. Pruebas',
    displayName: 'Pruebas',
    signTitle: 'PRUEBAS',
    name: '07. Pruebas',
    subtitle: 'Naves menores (al fondo): Vitest (principal), Playwright, pytest',
    category: 'Columna Derecha · 07 Pruebas',
    color: '#84cc16',
    accentHex: 0x84cc16,
    position: { x: 274.56, y: 0, z: -122.76 }, // +2.08 U, -0.93 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Playwright', signTitle: 'PLAYWRIGHT', isPrimary: false },
      { name: 'Vitest', signTitle: 'VITEST', isPrimary: true },
      { name: 'pytest', signTitle: 'PYTEST', isPrimary: false }
    ],
    flowSteps: ['Unitarias', 'Integración', 'Extremo a extremo', 'Informe'],
    flowText: 'Unitarias → Integración → Extremo a extremo → Informe',
    cameraOffset: { x: 115, y: 40, z: -122.76 },
    lookAtOffset: { x: 274.56, y: 23, z: -122.76 },
    interiorCameraOffset: { x: 235, y: 22, z: -122.76 },
    interiorLookAtOffset: { x: 295, y: 22, z: -122.76 },
    machinery: [
      'Ubicado en X = +2.08 U (+274.56 m), Z = -0.93 U (-122.76 m)',
      'Naves menores (en parque trasero): Vitest (principal), Playwright y pytest',
      'Pantalla interior: Unitarias → Integración → Extremo a extremo → Informe'
    ],
    pipelineRole: 'Unitarias → Integración → Extremo a extremo → Informe'
  },
  {
    step: 8,
    codeNumber: '08',
    id: 'hangar-seguridad',
    groupName: 'Hangares · Columna Derecha',
    code: 'SEC-08 // SEGURIDAD',
    shortName: '08. Seguridad',
    displayName: 'Seguridad',
    signTitle: 'SEGURIDAD',
    name: '08. Seguridad',
    subtitle: 'Naves menores (al fondo): Supabase Auth + RLS (principal), Clerk, Dependabot',
    category: 'Columna Derecha · 08 Seguridad',
    color: '#ef4444',
    accentHex: 0xef4444,
    position: { x: 274.56, y: 0, z: -3.96 }, // +2.08 U, -0.03 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Clerk', signTitle: 'CLERK', isPrimary: false },
      { name: 'Supabase Auth + RLS', signTitle: 'SUPABASE AUTH + RLS', isPrimary: true },
      { name: 'Dependabot', signTitle: 'DEPENDABOT', isPrimary: false }
    ],
    flowSteps: ['Secretos', 'Dependencias', 'Permisos', 'Visto bueno'],
    flowText: 'Secretos → Dependencias → Permisos → Visto bueno',
    cameraOffset: { x: 115, y: 40, z: -3.96 },
    lookAtOffset: { x: 274.56, y: 23, z: -3.96 },
    interiorCameraOffset: { x: 235, y: 22, z: -3.96 },
    interiorLookAtOffset: { x: 295, y: 22, z: -3.96 },
    machinery: [
      'Ubicado en X = +2.08 U (+274.56 m), Z = -0.03 U (-3.96 m)',
      'Naves menores (en parque trasero): Supabase Auth + RLS (principal), Clerk y Dependabot',
      'Pantalla interior: Secretos → Dependencias → Permisos → Visto bueno'
    ],
    pipelineRole: 'Secretos → Dependencias → Permisos → Visto bueno'
  },
  {
    step: 9,
    codeNumber: '09',
    id: 'hangar-deploy',
    groupName: 'Hangares · Columna Derecha',
    code: 'SEC-09 // DEPLOY Y MONITOREO',
    shortName: '09. Deploy y monitoreo',
    displayName: 'Deploy y monitoreo',
    signTitle: 'DEPLOY Y MONITOREO',
    name: '09. Deploy y monitoreo',
    subtitle: 'Naves menores (al fondo): GitHub Actions (principal), Docker, Vercel, Sentry',
    category: 'Columna Derecha · 09 Deploy y monitoreo',
    color: '#f97316',
    accentHex: 0xf97316,
    position: { x: 274.56, y: 0, z: 112.2 }, // +2.08 U, +0.85 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Docker', signTitle: 'DOCKER', isPrimary: false },
      { name: 'GitHub Actions', signTitle: 'GITHUB ACTIONS', isPrimary: true },
      { name: 'Vercel', signTitle: 'VERCEL', isPrimary: false },
      { name: 'Sentry', signTitle: 'SENTRY', isPrimary: false }
    ],
    flowSteps: ['Commit', 'Build', 'Aprobación', 'Producción', 'Monitoreo'],
    flowText: 'Commit → Build → Aprobación → Producción → Monitoreo',
    cameraOffset: { x: 115, y: 40, z: 112.2 },
    lookAtOffset: { x: 274.56, y: 23, z: 112.2 },
    interiorCameraOffset: { x: 235, y: 22, z: 112.2 },
    interiorLookAtOffset: { x: 295, y: 22, z: 112.2 },
    machinery: [
      'Ubicado en X = +2.08 U (+274.56 m), Z = +0.85 U (+112.20 m)',
      'Naves menores (en parque trasero): GitHub Actions (principal), Docker, Vercel y Sentry',
      'Pantalla interior: Commit → Build → Aprobación → Producción → Monitoreo'
    ],
    pipelineRole: 'Commit → Build → Aprobación → Producción → Monitoreo'
  },
  {
    step: 10,
    codeNumber: '10',
    id: 'hangar-resultados',
    groupName: 'Hangares · Columna Derecha',
    code: 'SEC-10 // ANÁLISIS DE RESULTADOS',
    shortName: '10. Análisis de resultados',
    displayName: 'Análisis de resultados',
    signTitle: 'ANÁLISIS DE RESULTADOS',
    name: '10. Análisis de resultados',
    subtitle: 'Naves menores (al fondo): Frontend, Backend, Datos, IA, Deploy',
    category: 'Columna Derecha · 10 Análisis de resultados',
    color: '#38bdf8',
    accentHex: 0x38bdf8,
    position: { x: 274.56, y: 0, z: 231.0 }, // +2.08 U, +1.75 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Frontend', signTitle: 'FRONTEND', isPrimary: false },
      { name: 'Backend', signTitle: 'BACKEND', isPrimary: false },
      { name: 'Datos', signTitle: 'DATOS', isPrimary: false },
      { name: 'IA', signTitle: 'IA', isPrimary: false },
      { name: 'Deploy', signTitle: 'DEPLOY', isPrimary: false }
    ],
    flowSteps: ['Resultado de cada barrio', 'Comparación', 'Mejora o aprobación'],
    flowText: 'Resultado de cada barrio → Comparación → Mejora o aprobación',
    cameraOffset: { x: 115, y: 40, z: 231.0 },
    lookAtOffset: { x: 274.56, y: 23, z: 231.0 },
    interiorCameraOffset: { x: 235, y: 22, z: 231.0 },
    interiorLookAtOffset: { x: 295, y: 22, z: 231.0 },
    machinery: [
      'Ubicado en X = +2.08 U (+274.56 m), Z = +1.75 U (+231.00 m)',
      'Naves menores (en parque trasero): Frontend, Backend, Datos, IA y Deploy',
      'Pantalla interior: Resultado de cada barrio → Comparación → Mejora o aprobación'
    ],
    pipelineRole: 'Resultado de cada barrio → Comparación → Mejora o aprobación'
  },
  {
    step: 11,
    codeNumber: 'H18',
    id: 'hangar-operaciones',
    groupName: 'Hangares · Columna Derecha',
    code: 'H18 // CENTRO DE OPERACIONES',
    shortName: 'H18. Centro de Operaciones',
    displayName: 'Centro de Operaciones',
    signTitle: 'CENTRO DE OPERACIONES',
    name: 'H18. Centro de Operaciones',
    subtitle: 'Reubicado desde el centro (0, 0) hacia la columna derecha (+2.08 U, +2.65 U)',
    category: 'Columna Derecha · H18 Operaciones',
    color: '#38bdf8',
    accentHex: 0x38bdf8,
    position: { x: 274.56, y: 0, z: 349.8 }, // +2.08 U, +2.65 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Cola global', 'Orquestaciones activas', 'Aprobación central', 'Trazas cruzadas'],
    flowText: 'Cola global → Orquestaciones activas → Aprobación central → Trazas cruzadas',
    cameraOffset: { x: 115, y: 40, z: 349.8 },
    lookAtOffset: { x: 274.56, y: 23, z: 349.8 },
    interiorCameraOffset: { x: 235, y: 22, z: 349.8 },
    interiorLookAtOffset: { x: 295, y: 22, z: 349.8 },
    machinery: [
      'Ubicado en X = +2.08 U (+274.56 m), Z = +2.65 U (+349.80 m)',
      'Consola general de control de orquestaciones, colas e interruptor global',
      'Pantalla interior: Cola global → Orquestaciones activas → Aprobación central → Trazas cruzadas'
    ],
    pipelineRole: 'Consola general de control y aprobaciones del campus'
  },
  {
    step: 12,
    codeNumber: 'H19',
    id: 'hangar-archivador',
    groupName: 'Hangares · Columna Derecha',
    code: 'H19 // ARCHIVADOR GENERAL',
    shortName: 'H19. Archivador',
    displayName: 'Archivador General',
    signTitle: 'ARCHIVADOR GENERAL',
    name: 'H19. Archivador General',
    subtitle: 'Reubicado desde la plaza hacia la columna derecha (+2.08 U, +3.54 U)',
    category: 'Columna Derecha · H19 Documentación',
    color: '#eab308',
    accentHex: 0xeab308,
    position: { x: 274.56, y: 0, z: 467.28 }, // +2.08 U, +3.54 U
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Edificio', 'Oficina', 'Corrida', 'Agente / Archivo'],
    flowText: 'Edificio → Oficina → Corrida → Agente / Archivo',
    cameraOffset: { x: 115, y: 40, z: 467.28 },
    lookAtOffset: { x: 274.56, y: 23, z: 467.28 },
    interiorCameraOffset: { x: 235, y: 22, z: 467.28 },
    interiorLookAtOffset: { x: 295, y: 22, z: 467.28 },
    machinery: [
      'Ubicado en X = +2.08 U (+274.56 m), Z = +3.54 U (+467.28 m)',
      'Repositorio físico y documental de artefactos, reportes .md, trazas y multimedia',
      'Pantalla interior: Edificio → Oficina → Corrida → Agente / Archivo'
    ],
    pipelineRole: 'Documentación, artefactos y archivador general'
  },

  // =========================================================================
  // SEDE CENTRAL DEVMINUS EN EL ORIGEN (0, 0, 0) · ÚNICA TORRE DEL DISTRITO
  // =========================================================================
  {
    step: null,
    codeNumber: 'DM',
    isTower: true,
    id: 'rascacielos-corporativo',
    groupName: 'Sede Central DevMinus',
    code: 'TORRE DEVMINUS // 770M',
    shortName: 'Sede DevMinus',
    displayName: 'Sede DevMinus',
    signTitle: 'TORRE DEVMINUS',
    name: 'Sede DevMinus',
    subtitle: 'Centro del distrito en (0, 0): única torre de 770 m en plaza circular de 1.25 U (165 m)',
    category: 'Sede Central · Azul DevMinus #4b8dff',
    color: '#4b8dff',
    accentHex: 0x4b8dff,
    position: { x: 0, y: 0, z: 0 },
    dimensions: { width: 92, height: 770, depth: 92 },
    cameraOffset: { x: 0, y: 215, z: 580 },
    lookAtOffset: { x: 0, y: 255, z: 0 },
    interiorCameraOffset: { x: 0, y: 558, z: 120 },
    interiorLookAtOffset: { x: 0, y: 547, z: 0 },
    architectureSpec: 'Sede DevMinus en el origen (0, 0) dentro de la plaza circular de 165 m de radio (1.25 U). Conserva su modelo de 770 m (92 × 92 m base) con el azul DevMinus #4b8dff con brillo propio.',
    machinery: [
      'Centro de Mando en (0, 0, 0) visible sin obstáculos desde el bulevar de entrada',
      'Helipuerto H1 a 547 m y Helicóptero Ejecutivo DevMinus activo',
      'Única torre de gran altura del distrito (770 m); azul propio #4b8dff distinto del de Google (#3f7fe0)'
    ],
    pipelineRole: 'la sede central en (0, 0) y única torre del distrito'
  },

  // =========================================================================
  // LABORATORIOS TIPO FÁBRICA (2h = 92 m) EN X = ±4.53 U = ±597.96 m
  // =========================================================================
  {
    step: null,
    codeNumber: 'GG',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    id: 'edificio-google',
    groupName: 'Laboratorios de IA · Columna Izquierda',
    code: 'LAB GOOGLE // 92M',
    shortName: 'Google',
    displayName: 'Google (Fábrica · Gemini)',
    signTitle: 'GOOGLE',
    name: 'Google',
    subtitle: 'Fábrica de IA en (-4.53 U, -0.35 U) · 250.8 × 141.2 m · Altura 92 m · Robot Gemini',
    category: 'Laboratorio IA · Azul #3f7fe0',
    color: '#3f7fe0',
    accentHex: 0x3f7fe0,
    position: { x: -597.96, y: 0, z: -46.2 }, // -4.53 U, -0.35 U
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -335, y: 85, z: -46.2 },
    lookAtOffset: { x: -560, y: 52, z: -46.2 },
    interiorCameraOffset: { x: -450, y: 175, z: 140 },
    interiorLookAtOffset: { x: -597.96, y: 60, z: -46.2 },
    machinery: [
      'Fábrica con techo en diente de sierra (92 m), chimenea y franja azul Google (#3f7fe0)',
      'Globo flotante de GEMINI suspendido sobre la cubierta de la fábrica',
      'Robot Gemini posicionado del lado interior (-446, -46.2) mirando hacia el centro'
    ],
    pipelineRole: 'laboratorio Google y robot Gemini (altura 2h = 92 m)'
  },
  {
    step: null,
    codeNumber: 'OA',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    id: 'edificio-openai',
    groupName: 'Laboratorios de IA · Columna Izquierda',
    code: 'LAB OPENAI // 92M',
    shortName: 'OpenAI',
    displayName: 'OpenAI (Fábrica · ChatGPT)',
    signTitle: 'OPENAI',
    name: 'OpenAI',
    subtitle: 'Fábrica de IA en (-4.53 U, +1.45 U) · 250.8 × 141.2 m · Altura 92 m · Robot ChatGPT',
    category: 'Laboratorio IA · Verde Esmeralda #139a80',
    color: '#139a80',
    accentHex: 0x139a80,
    position: { x: -597.96, y: 0, z: 191.4 }, // -4.53 U, +1.45 U
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -335, y: 85, z: 191.4 },
    lookAtOffset: { x: -560, y: 52, z: 191.4 },
    interiorCameraOffset: { x: -450, y: 175, z: 375 },
    interiorLookAtOffset: { x: -597.96, y: 60, z: 191.4 },
    machinery: [
      'Fábrica con techo en diente de sierra (92 m), chimenea y franja esmeralda OpenAI (#139a80)',
      'Globo flotante de ChatGPT suspendido sobre la cubierta de la fábrica',
      'Robot ChatGPT posicionado del lado interior (-446, +191.4) mirando hacia el centro'
    ],
    pipelineRole: 'laboratorio OpenAI y robot ChatGPT (altura 2h = 92 m)'
  },
  {
    step: null,
    codeNumber: 'AN',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    id: 'edificio-anthropic',
    groupName: 'Laboratorios de IA · Columna Izquierda',
    code: 'LAB ANTHROPIC // 92M',
    shortName: 'Anthropic',
    displayName: 'Anthropic (Fábrica · Claude)',
    signTitle: 'ANTHROPIC',
    name: 'Anthropic',
    subtitle: 'Fábrica de IA en (-4.53 U, +3.23 U) · 250.8 × 141.2 m · Altura 92 m · Robot Claude',
    category: 'Laboratorio IA · Terracota #c97350',
    color: '#c97350',
    accentHex: 0xc97350,
    position: { x: -597.96, y: 0, z: 426.36 }, // -4.53 U, +3.23 U
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -335, y: 85, z: 426.36 },
    lookAtOffset: { x: -560, y: 52, z: 426.36 },
    interiorCameraOffset: { x: -450, y: 175, z: 610 },
    interiorLookAtOffset: { x: -597.96, y: 60, z: 426.36 },
    machinery: [
      'Fábrica con techo en diente de sierra (92 m), chimenea y franja terracota Anthropic (#c97350)',
      'Globo flotante de CLAUDE suspendido sobre la cubierta de la fábrica',
      'Robot Claude posicionado del lado interior (-446, +426.36) mirando hacia el centro'
    ],
    pipelineRole: 'laboratorio Anthropic y robot Claude (altura 2h = 92 m)'
  },
  {
    step: null,
    codeNumber: 'SX',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    id: 'edificio-spacex',
    groupName: 'Empresas & IA · Columna Derecha',
    code: 'LAB SPACEX // 92M',
    shortName: 'SpaceX',
    displayName: 'SpaceX (Fábrica · Grok)',
    signTitle: 'SPACEX',
    name: 'SpaceX',
    subtitle: 'Fábrica aeroespacial e IA en (+4.53 U, -0.35 U) · 250.8 × 141.2 m · Altura 92 m · Robot Grok',
    category: 'Empresa & IA · Acero Titanio #a7b1c2',
    color: '#a7b1c2',
    accentHex: 0xa7b1c2,
    position: { x: 597.96, y: 0, z: -46.2 }, // +4.53 U, -0.35 U
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: 335, y: 85, z: -46.2 },
    lookAtOffset: { x: 560, y: 52, z: -46.2 },
    interiorCameraOffset: { x: 450, y: 175, z: 140 },
    interiorLookAtOffset: { x: 597.96, y: 60, z: -46.2 },
    machinery: [
      'Fábrica con techo en diente de sierra (92 m), chimenea y franja acero SpaceX (#a7b1c2)',
      'Robot Grok posicionado del lado interior (+446, -46.2) mirando hacia el centro'
    ],
    pipelineRole: 'laboratorio SpaceX y robot Grok (altura 2h = 92 m)'
  },
  {
    step: null,
    codeNumber: 'BN',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    id: 'edificio-binance',
    groupName: 'Empresas & IA · Columna Derecha',
    code: 'LAB BINANCE // 92M',
    shortName: 'Binance',
    displayName: 'Binance (Fábrica)',
    signTitle: 'BINANCE',
    name: 'Binance',
    subtitle: 'Fábrica cripto en (+4.53 U, +1.45 U) · 250.8 × 141.2 m · Altura 92 m · Sin robot',
    category: 'Empresa & Cripto · Dorado #e0ae27',
    color: '#e0ae27',
    accentHex: 0xe0ae27,
    position: { x: 597.96, y: 0, z: 191.4 }, // +4.53 U, +1.45 U
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: 335, y: 85, z: 191.4 },
    lookAtOffset: { x: 560, y: 52, z: 191.4 },
    interiorCameraOffset: { x: 450, y: 175, z: 375 },
    interiorLookAtOffset: { x: 597.96, y: 60, z: 191.4 },
    machinery: [
      'Fábrica con techo en diente de sierra (92 m), chimenea y franja dorada Binance (#e0ae27)',
      'Sin robot propio; lote contiguo en (+4.53 U, +3.23 U) reservado como lote vacío'
    ],
    pipelineRole: 'planta Binance sin robot (altura 2h = 92 m)'
  }
];

