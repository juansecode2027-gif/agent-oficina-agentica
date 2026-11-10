/**
 * ============================================================================
 * CONCEPTO 4: DISTRITO SIMÉTRICO "LABORATORIOS DE IA Y EMPRESAS" (U = 132 m)
 * ============================================================================
 * - Constante única SPACING = 1.25 para ajustar la separación global.
 * - Eje central simétrico Norte-Sur (X = 0):
 *   · Parqueaderos reales al frente en (±235, +760), más allá del letrero
 *   · Letrero DEVMINUS en (0, +615) flanqueado por Portal (±145, +615, máx. 92 m)
 *   · Centro de Operaciones en (0, +415) con GitHub/GitLab/Bitbucket alrededor
 *   · Archivador General en (0, +260) justo detrás del Centro de Operaciones
 *   · Plaza circular (0, 0) radio 1.25 U (165 m) con Sede DevMinus (770 m, #4b8dff)
 * - Columnas laterales de hangares a ±2.6 U (±343.20 m), pasillo libre 73.2 m (≥ 60 m):
 *   · Izquierda (entrada → fondo, 5): 01 Frontend, 02 Backend, 03 Bases de datos,
 *     04 Frameworks de agentes de IA, 05 Arnés + agente
 *   · Derecha (fondo → entrada, 4): 06 Pruebas, 07 Seguridad, 08 Deploy y monitoreo,
 *     09 Análisis de resultados (+ plaza pequeña con árboles en el frente derecho)
 *   · Naves menores agrupadas junto a cada hangar en el lado exterior (entre hangar y franja verde)
 *   · Catedral del Arnés y Robot Gigante junto a 05 Arnés + agente (izquierda al fondo)
 * - Franjas verdes con árboles y cerca a ±3.8 U (±501.60 m)
 * - Laboratorios tipo fábrica (2h = 92 m) a ±5.6 U (±739.20 m), pasillo libre 133.8 m (≥ 80 m)
 */

export const GIANT_ROBOT_HEIGHT_M = 340;
export const UNIT_U = 132;
export const SPACING = 1.25;

// Distancias laterales respecto al eje central usando SPACING
export const HANGAR_X = 2.08 * SPACING * UNIT_U; // 2.60 U = 343.20 m
export const GREEN_X = 3.04 * SPACING * UNIT_U;  // 3.80 U = 501.60 m
export const LAB_X = 4.48 * SPACING * UNIT_U;    // 5.60 U = 739.20 m
export const ROBOT_X = GREEN_X + 74;             // ±575.60 m (entre franja verde y fachada lab)

// Tamaños fijos de edificios (sin alterar)
export const HANGAR_W = 132;
export const HANGAR_D = 81.84; // 0.62 U
export const HANGAR_H = 46;
export const LAB_W = 250.8;    // 1.9 U
export const LAB_D = 141.24;   // 1.07 U
export const LAB_H = 92;       // 2h = 92 m

// Coordenadas Z por fila usando SPACING
const ROW_STEP_HANGAR = 124 * SPACING; // 155 m -> pasillo libre = 73.16 m (>= 60 m)
const Z_H_ROW5_BACK = -150;
const Z_H_ROW4 = Z_H_ROW5_BACK + ROW_STEP_HANGAR;  // +5
const Z_H_ROW3 = Z_H_ROW4 + ROW_STEP_HANGAR;       // +160
const Z_H_ROW2 = Z_H_ROW3 + ROW_STEP_HANGAR;       // +315
const Z_H_ROW1_FRONT = Z_H_ROW2 + ROW_STEP_HANGAR; // +470

const ROW_STEP_LAB = 220 * SPACING; // 275 m -> pasillo libre = 133.76 m (>= 80 m)
const Z_LAB_BACK = -60;
const Z_LAB_MID = Z_LAB_BACK + ROW_STEP_LAB;       // +215
const Z_LAB_FRONT = Z_LAB_MID + ROW_STEP_LAB;      // +490

export const PLAZA_RADIUS = 1.25 * UNIT_U; // 165 m
export const ARCHIVADOR_Z = 260;
export const OPERACIONES_Z = 415;
export const ENTRANCE_Z = 615;
export const PARKING_Z = 765;
export const RIGHT_FRONT_PLAZA_POS = { x: HANGAR_X, z: Z_H_ROW1_FRONT };

export const DISTRICTS_4 = [
  {
    id: 'hangares-izquierda',
    name: 'HANGARES · FLUJO DE CONSTRUCCIÓN E IA',
    shortLabel: 'Construcción e IA',
    color: '#4f7cac',
    accentHex: 0x4f7cac,
    bounds: { xMin: -(HANGAR_X + 140), xMax: -(HANGAR_X - 80), zMin: -215, zMax: 535 }
  },
  {
    id: 'hangares-derecha',
    name: 'HANGARES · CALIDAD, DEPLOY Y RESULTADOS',
    shortLabel: 'Calidad y Deploy',
    color: '#c9854b',
    accentHex: 0xc9854b,
    bounds: { xMin: HANGAR_X - 80, xMax: HANGAR_X + 140, zMin: -215, zMax: 535 }
  },
  {
    id: 'labs-izquierda',
    name: 'LABORATORIOS DE IA · OESTE',
    shortLabel: 'Labs IA Oeste',
    color: '#3f7fe0',
    accentHex: 0x3f7fe0,
    bounds: { xMin: -(LAB_X + 145), xMax: -(GREEN_X + 26), zMin: -155, zMax: 585 }
  },
  {
    id: 'labs-derecha',
    name: 'EMPRESAS & IA · ESTE',
    shortLabel: 'Empresas Este',
    color: '#e0ae27',
    accentHex: 0xe0ae27,
    bounds: { xMin: GREEN_X + 26, xMax: LAB_X + 145, zMin: -155, zMax: 585 }
  }
];

export const PIPELINE_STAGES_4 = [
  // =========================================================================
  // EJE CENTRAL (ENTRADA -> CENTRO DE OPERACIONES -> ARCHIVADOR -> SEDE)
  // =========================================================================
  {
    step: 0,
    codeNumber: 'CO',
    isCentralAxis: true,
    id: 'hangar-operaciones',
    groupName: 'Eje Central · Recepción y Control',
    code: 'CO // CENTRO DE OPERACIONES',
    shortName: 'Centro de Operaciones',
    displayName: 'Centro de Operaciones',
    signTitle: 'CENTRO DE OPERACIONES',
    roofTitle: '00 · CENTRO DE OPERACIONES',
    name: 'Centro de Operaciones',
    subtitle: 'Recepción de repositorios (GitHub, GitLab, Bitbucket) y control global del distrito',
    category: 'Eje Central · Control del Distrito',
    color: '#5b9bd5',
    accentHex: 0x5b9bd5,
    position: { x: 0, y: 0, z: OPERACIONES_Z },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'GitLab', signTitle: 'GITLAB', isPrimary: false },
      { name: 'GitHub', signTitle: 'GITHUB', isPrimary: true },
      { name: 'Bitbucket', signTitle: 'BITBUCKET', isPrimary: false }
    ],
    flowSteps: ['Llega el repositorio', 'Ramas y triaje', 'Orquestación', 'Aprobación central'],
    flowText: 'Llega el repositorio → Ramas y triaje → Orquestación → Aprobación central',
    cameraOffset: { x: 0, y: 78, z: OPERACIONES_Z + 175 },
    lookAtOffset: { x: 0, y: 24, z: OPERACIONES_Z },
    interiorCameraOffset: { x: 0, y: 24, z: OPERACIONES_Z + 38 },
    interiorLookAtOffset: { x: 0, y: 22, z: OPERACIONES_Z - 20 },
    machinery: [
      'Ubicado sobre el eje central (0, +415 m) al entrar por el letrero DEVMINUS',
      'Asume la recepción de repositorios (GitHub, GitLab y Bitbucket en naves perimetrales)',
      'Consola general de orquestaciones, cola de trabajo e interruptor global del distrito'
    ],
    pipelineRole: 'recepción de repositorios y centro de control del distrito'
  },
  {
    step: null,
    codeNumber: 'AR',
    isCentralAxis: true,
    id: 'hangar-archivador',
    groupName: 'Eje Central · Archivo Documental',
    code: 'AR // ARCHIVADOR GENERAL',
    shortName: 'Archivador General',
    displayName: 'Archivador General',
    signTitle: 'ARCHIVADOR GENERAL',
    roofTitle: 'AR · ARCHIVADOR GENERAL',
    name: 'Archivador General',
    subtitle: 'Justo detrás del Centro de Operaciones (0, +260 m), antes de la plaza de la sede',
    category: 'Eje Central · Documentación',
    color: '#d4a359',
    accentHex: 0xd4a359,
    position: { x: 0, y: 0, z: ARCHIVADOR_Z },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Edificio', 'Oficina', 'Corrida', 'Agente / Archivo'],
    flowText: 'Edificio → Oficina → Corrida → Agente / Archivo',
    cameraOffset: { x: 0, y: 76, z: ARCHIVADOR_Z + 165 },
    lookAtOffset: { x: 0, y: 24, z: ARCHIVADOR_Z },
    interiorCameraOffset: { x: 0, y: 24, z: ARCHIVADOR_Z + 38 },
    interiorLookAtOffset: { x: 0, y: 22, z: ARCHIVADOR_Z - 20 },
    machinery: [
      'Ubicado sobre el eje central en (0, +260 m), entre el Centro de Operaciones y la plaza',
      'Repositorio documental de artefactos, reportes .md, trazas y multimedia'
    ],
    pipelineRole: 'documentación, artefactos y archivo de corridas'
  },

  // =========================================================================
  // COLUMNA IZQUIERDA (X = -2.6 U = -343.20 m), DE ENTRADA (+470) AL FONDO (-150)
  // =========================================================================
  {
    step: 1,
    codeNumber: '01',
    id: 'hangar-frontend',
    groupName: 'Flujo Izquierdo · Construcción',
    code: '01 // FRONTEND',
    shortName: '01. Frontend',
    displayName: 'Frontend',
    signTitle: 'FRONTEND',
    roofTitle: '01 · FRONTEND',
    name: '01. Frontend',
    subtitle: 'Naves exteriores: React + Vite (principal), Next.js, Vue',
    category: 'Etapa 01 · Construcción',
    color: '#4c86c6',
    accentHex: 0x4c86c6,
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW1_FRONT }, // (-343.20, +470)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Next.js', signTitle: 'NEXT.JS', isPrimary: false },
      { name: 'React + Vite', signTitle: 'REACT + VITE', isPrimary: true },
      { name: 'Vue', signTitle: 'VUE', isPrimary: false }
    ],
    flowSteps: ['Diseño', 'Componentes', 'Build con Vite', 'Pantalla'],
    flowText: 'Diseño → Componentes → Build con Vite → Pantalla',
    cameraOffset: { x: -165, y: 46, z: Z_H_ROW1_FRONT },
    lookAtOffset: { x: -HANGAR_X, y: 23, z: Z_H_ROW1_FRONT },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW1_FRONT },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW1_FRONT },
    machinery: [
      `Ubicado en X = -2.6 U (${(-HANGAR_X).toFixed(2)} m), Z = +${Z_H_ROW1_FRONT} m`,
      'Naves de herramientas junto al lado exterior: React + Vite (principal), Next.js y Vue',
      'Pantalla interior: Diseño → Componentes → Build con Vite → Pantalla'
    ],
    pipelineRole: 'Diseño → Componentes → Build con Vite → Pantalla'
  },
  {
    step: 2,
    codeNumber: '02',
    id: 'hangar-backend',
    groupName: 'Flujo Izquierdo · Construcción',
    code: '02 // BACKEND',
    shortName: '02. Backend',
    displayName: 'Backend',
    signTitle: 'BACKEND',
    roofTitle: '02 · BACKEND',
    name: '02. Backend',
    subtitle: 'Naves exteriores: Node + Express (principal), FastAPI, Supabase Edge Functions',
    category: 'Etapa 02 · Construcción',
    color: '#3f9d78',
    accentHex: 0x3f9d78,
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW2 }, // (-343.20, +315)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'FastAPI', signTitle: 'FASTAPI', isPrimary: false },
      { name: 'Node + Express', signTitle: 'NODE + EXPRESS', isPrimary: true },
      { name: 'Supabase Edge Functions', signTitle: 'EDGE FUNCTIONS', isPrimary: false }
    ],
    flowSteps: ['Contrato de API', 'Endpoints', 'Lógica', 'Respuesta'],
    flowText: 'Contrato de API → Endpoints → Lógica → Respuesta',
    cameraOffset: { x: -165, y: 46, z: Z_H_ROW2 },
    lookAtOffset: { x: -HANGAR_X, y: 23, z: Z_H_ROW2 },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW2 },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW2 },
    machinery: [
      `Ubicado en X = -2.6 U (${(-HANGAR_X).toFixed(2)} m), Z = +${Z_H_ROW2} m`,
      'Naves de herramientas junto al lado exterior: Node + Express (principal), FastAPI y Edge Functions',
      'Pantalla interior: Contrato de API → Endpoints → Lógica → Respuesta'
    ],
    pipelineRole: 'Contrato de API → Endpoints → Lógica → Respuesta'
  },
  {
    step: 3,
    codeNumber: '03',
    id: 'bodega-supabase',
    groupName: 'Flujo Izquierdo · Datos',
    code: '03 // BASES DE DATOS',
    shortName: '03. Bases de datos',
    displayName: 'Bases de datos',
    signTitle: 'BASES DE DATOS',
    roofTitle: '03 · BASES DE DATOS',
    name: '03. Bases de datos',
    subtitle: 'Naves exteriores: Supabase con PostgreSQL (principal), Redis, MongoDB',
    category: 'Etapa 03 · Persistencia',
    color: '#3498ad',
    accentHex: 0x3498ad,
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW3 }, // (-343.20, +160)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Redis', signTitle: 'REDIS', isPrimary: false },
      { name: 'Supabase con PostgreSQL', signTitle: 'SUPABASE PG', isPrimary: true },
      { name: 'MongoDB', signTitle: 'MONGODB', isPrimary: false }
    ],
    flowSteps: ['Esquema', 'Migración', 'Consulta', 'Copia de seguridad'],
    flowText: 'Esquema → Migración → Consulta → Copia de seguridad',
    cameraOffset: { x: -165, y: 46, z: Z_H_ROW3 },
    lookAtOffset: { x: -HANGAR_X, y: 23, z: Z_H_ROW3 },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW3 },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW3 },
    machinery: [
      `Ubicado en X = -2.6 U (${(-HANGAR_X).toFixed(2)} m), Z = +${Z_H_ROW3} m`,
      'Naves de herramientas junto al lado exterior: Supabase PG (principal), Redis y MongoDB',
      'Pantalla interior: Esquema → Migración → Consulta → Copia de seguridad'
    ],
    pipelineRole: 'Esquema → Migración → Consulta → Copia de seguridad'
  },
  {
    step: 4,
    codeNumber: '04',
    id: 'bodega-frameworks',
    groupName: 'Flujo Izquierdo · Agentes IA',
    code: '04 // FRAMEWORKS DE AGENTES DE IA',
    shortName: '04. Frameworks IA',
    displayName: 'Frameworks de agentes de IA',
    signTitle: 'FRAMEWORKS DE AGENTES DE IA',
    roofTitle: '04 · FRAMEWORKS IA',
    name: '04. Frameworks de agentes de IA',
    subtitle: 'Naves exteriores: LangChain, LangGraph, LangSmith, RAG y vectores',
    category: 'Etapa 04 · Inteligencia Artificial',
    color: '#8e7cc3',
    accentHex: 0x8e7cc3,
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW4 }, // (-343.20, +5)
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
    cameraOffset: { x: -165, y: 46, z: Z_H_ROW4 },
    lookAtOffset: { x: -HANGAR_X, y: 23, z: Z_H_ROW4 },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW4 },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW4 },
    machinery: [
      `Ubicado en X = -2.6 U (${(-HANGAR_X).toFixed(2)} m), Z = +${Z_H_ROW4} m`,
      'Naves exteriores (2×2): LangChain, LangGraph, LangSmith y RAG y vectores',
      'Pantalla interior: Componentes → Flujo del agente → Conocimiento → Observación'
    ],
    pipelineRole: 'Componentes (LangChain) → Flujo del agente (LangGraph) → Conocimiento (RAG) → Observación (LangSmith)'
  },
  {
    step: 5,
    codeNumber: '05',
    id: 'bodega-harness',
    groupName: 'Flujo Izquierdo · Ejecución Autónoma',
    code: '05 // ARNÉS + AGENTE',
    shortName: '05. Arnés + agente',
    displayName: 'Arnés + agente',
    signTitle: 'ARNÉS + AGENTE',
    roofTitle: '05 · ARNÉS + AGENTE',
    name: '05. Arnés + agente',
    subtitle: 'Naves exteriores: MCP, Guardrails, Aprobación humana · Catedral y Robot Gigante contiguos al fondo',
    category: 'Etapa 05 · Arnés y Loop',
    color: '#7c5cbf',
    accentHex: 0x7c5cbf,
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW5_BACK }, // (-343.20, -150)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Herramientas MCP', signTitle: 'HERRAMIENTAS MCP', isPrimary: false },
      { name: 'Guardrails y topes', signTitle: 'GUARDRAILS', isPrimary: false },
      { name: 'Aprobación humana', signTitle: 'APROBACIÓN', isPrimary: false }
    ],
    flowSteps: [
      'Cola de repositorios (máximo 3)',
      'El LLM piensa',
      'Loop: planear, actuar, revisar, aprobar',
      'Aprobación humana'
    ],
    flowText: 'Cola de repositorios (máximo 3) → El LLM piensa → Loop: planear, actuar, revisar, aprobar → Aprobación humana',
    cameraOffset: { x: -145, y: 65, z: -20 },
    lookAtOffset: { x: -HANGAR_X, y: 40, z: Z_H_ROW5_BACK - 40 },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW5_BACK },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW5_BACK },
    machinery: [
      `Ubicado en X = -2.6 U (${(-HANGAR_X).toFixed(2)} m), Z = ${Z_H_ROW5_BACK} m`,
      'Naves exteriores: Herramientas MCP, Guardrails y topes y Aprobación humana',
      `Junto al fondo izquierdo están la Catedral del Arnés (-350, -345) y el Robot Gigante IA (${GIANT_ROBOT_HEIGHT_M} m) en (-265, -275)`
    ],
    pipelineRole: 'Cola de repositorios → El LLM piensa → Loop autónomo → Aprobación humana'
  },

  // =========================================================================
  // COLUMNA DERECHA (X = +2.6 U = +343.20 m), DEL FONDO (-150) A LA ENTRADA (+315)
  // =========================================================================
  {
    step: 6,
    codeNumber: '06',
    id: 'hangar-pruebas',
    groupName: 'Flujo Derecho · Calidad',
    code: '06 // PRUEBAS',
    shortName: '06. Pruebas',
    displayName: 'Pruebas',
    signTitle: 'PRUEBAS',
    roofTitle: '06 · PRUEBAS',
    name: '06. Pruebas',
    subtitle: 'Naves exteriores: Vitest (principal), Playwright, pytest',
    category: 'Etapa 06 · Pruebas y Calidad',
    color: '#7da842',
    accentHex: 0x7da842,
    position: { x: HANGAR_X, y: 0, z: Z_H_ROW5_BACK }, // (+343.20, -150)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Playwright', signTitle: 'PLAYWRIGHT', isPrimary: false },
      { name: 'Vitest', signTitle: 'VITEST', isPrimary: true },
      { name: 'pytest', signTitle: 'PYTEST', isPrimary: false }
    ],
    flowSteps: ['Unitarias', 'Integración', 'Extremo a extremo', 'Informe'],
    flowText: 'Unitarias → Integración → Extremo a extremo → Informe',
    cameraOffset: { x: 165, y: 46, z: Z_H_ROW5_BACK },
    lookAtOffset: { x: HANGAR_X, y: 23, z: Z_H_ROW5_BACK },
    interiorCameraOffset: { x: HANGAR_X - 42, y: 22, z: Z_H_ROW5_BACK },
    interiorLookAtOffset: { x: HANGAR_X + 24, y: 22, z: Z_H_ROW5_BACK },
    machinery: [
      `Ubicado en X = +2.6 U (+${HANGAR_X.toFixed(2)} m), Z = ${Z_H_ROW5_BACK} m`,
      'Naves exteriores: Vitest (principal), Playwright y pytest',
      'Pantalla interior: Unitarias → Integración → Extremo a extremo → Informe'
    ],
    pipelineRole: 'Unitarias → Integración → Extremo a extremo → Informe'
  },
  {
    step: 7,
    codeNumber: '07',
    id: 'hangar-seguridad',
    groupName: 'Flujo Derecho · Revisión',
    code: '07 // SEGURIDAD',
    shortName: '07. Seguridad',
    displayName: 'Seguridad',
    signTitle: 'SEGURIDAD',
    roofTitle: '07 · SEGURIDAD',
    name: '07. Seguridad',
    subtitle: 'Naves exteriores: Supabase Auth + RLS (principal), Clerk, Dependabot',
    category: 'Etapa 07 · Seguridad y Permisos',
    color: '#c95656',
    accentHex: 0xc95656,
    position: { x: HANGAR_X, y: 0, z: Z_H_ROW4 }, // (+343.20, +5)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Clerk', signTitle: 'CLERK', isPrimary: false },
      { name: 'Supabase Auth + RLS', signTitle: 'AUTH + RLS', isPrimary: true },
      { name: 'Dependabot', signTitle: 'DEPENDABOT', isPrimary: false }
    ],
    flowSteps: ['Secretos', 'Dependencias', 'Permisos', 'Visto bueno'],
    flowText: 'Secretos → Dependencias → Permisos → Visto bueno',
    cameraOffset: { x: 165, y: 46, z: Z_H_ROW4 },
    lookAtOffset: { x: HANGAR_X, y: 23, z: Z_H_ROW4 },
    interiorCameraOffset: { x: HANGAR_X - 42, y: 22, z: Z_H_ROW4 },
    interiorLookAtOffset: { x: HANGAR_X + 24, y: 22, z: Z_H_ROW4 },
    machinery: [
      `Ubicado en X = +2.6 U (+${HANGAR_X.toFixed(2)} m), Z = +${Z_H_ROW4} m`,
      'Naves exteriores: Supabase Auth + RLS (principal), Clerk y Dependabot',
      'Pantalla interior: Secretos → Dependencias → Permisos → Visto bueno'
    ],
    pipelineRole: 'Secretos → Dependencias → Permisos → Visto bueno'
  },
  {
    step: 8,
    codeNumber: '08',
    id: 'hangar-deploy',
    groupName: 'Flujo Derecho · Despliegue',
    code: '08 // DEPLOY Y MONITOREO',
    shortName: '08. Deploy y monitoreo',
    displayName: 'Deploy y monitoreo',
    signTitle: 'DEPLOY Y MONITOREO',
    roofTitle: '08 · DEPLOY Y MONITOREO',
    name: '08. Deploy y monitoreo',
    subtitle: 'Naves exteriores: GitHub Actions (principal), Docker, Vercel, Sentry',
    category: 'Etapa 08 · Publicación',
    color: '#d47c3f',
    accentHex: 0xd47c3f,
    position: { x: HANGAR_X, y: 0, z: Z_H_ROW3 }, // (+343.20, +160)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Docker', signTitle: 'DOCKER', isPrimary: false },
      { name: 'GitHub Actions', signTitle: 'GH ACTIONS', isPrimary: true },
      { name: 'Vercel', signTitle: 'VERCEL', isPrimary: false },
      { name: 'Sentry', signTitle: 'SENTRY', isPrimary: false }
    ],
    flowSteps: ['Commit', 'Build', 'Aprobación', 'Producción', 'Monitoreo'],
    flowText: 'Commit → Build → Aprobación → Producción → Monitoreo',
    cameraOffset: { x: 165, y: 46, z: Z_H_ROW3 },
    lookAtOffset: { x: HANGAR_X, y: 23, z: Z_H_ROW3 },
    interiorCameraOffset: { x: HANGAR_X - 42, y: 22, z: Z_H_ROW3 },
    interiorLookAtOffset: { x: HANGAR_X + 24, y: 22, z: Z_H_ROW3 },
    machinery: [
      `Ubicado en X = +2.6 U (+${HANGAR_X.toFixed(2)} m), Z = +${Z_H_ROW3} m`,
      'Naves exteriores (2×2): GitHub Actions (principal), Docker, Vercel y Sentry',
      'Pantalla interior: Commit → Build → Aprobación → Producción → Monitoreo'
    ],
    pipelineRole: 'Commit → Build → Aprobación → Producción → Monitoreo'
  },
  {
    step: 9,
    codeNumber: '09',
    id: 'hangar-resultados',
    groupName: 'Flujo Derecho · Cierre de Ciclo',
    code: '09 // ANÁLISIS DE RESULTADOS',
    shortName: '09. Análisis de resultados',
    displayName: 'Análisis de resultados',
    signTitle: 'ANÁLISIS DE RESULTADOS',
    roofTitle: '09 · RESULTADOS',
    name: '09. Análisis de resultados',
    subtitle: 'Naves exteriores: Frontend, Backend, Datos, IA, Deploy · Cierra el ciclo hacia Centro de Operaciones',
    category: 'Etapa 09 · Mejora Continua',
    color: '#4ea1c9',
    accentHex: 0x4ea1c9,
    position: { x: HANGAR_X, y: 0, z: Z_H_ROW2 }, // (+343.20, +315)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Frontend', signTitle: 'FRONTEND', isPrimary: false },
      { name: 'Backend', signTitle: 'BACKEND', isPrimary: false },
      { name: 'Datos', signTitle: 'DATOS', isPrimary: false },
      { name: 'IA', signTitle: 'IA', isPrimary: false },
      { name: 'Deploy', signTitle: 'DEPLOY', isPrimary: false }
    ],
    flowSteps: ['Resultado de cada etapa', 'Comparación', 'Mejora o aprobación'],
    flowText: 'Resultado de cada etapa → Comparación → Mejora o aprobación',
    cameraOffset: { x: 165, y: 46, z: Z_H_ROW2 },
    lookAtOffset: { x: HANGAR_X, y: 23, z: Z_H_ROW2 },
    interiorCameraOffset: { x: HANGAR_X - 42, y: 22, z: Z_H_ROW2 },
    interiorLookAtOffset: { x: HANGAR_X + 24, y: 22, z: Z_H_ROW2 },
    machinery: [
      `Ubicado en X = +2.6 U (+${HANGAR_X.toFixed(2)} m), Z = +${Z_H_ROW2} m (junto al Centro de Operaciones)`,
      'Naves exteriores (2+3): Frontend, Backend, Datos, IA y Deploy',
      'Espacio frontal (+343.20, +470 m) reservado como plaza pequeña arbolada'
    ],
    pipelineRole: 'Resultado de cada etapa → Comparación → Mejora o aprobación'
  },

  // =========================================================================
  // SEDE CENTRAL DEVMINUS EN (0, 0) · ÚNICA TORRE DEL DISTRITO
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
    cameraOffset: { x: 0, y: 230, z: 620 },
    lookAtOffset: { x: 0, y: 255, z: 0 },
    interiorCameraOffset: { x: 0, y: 558, z: 120 },
    interiorLookAtOffset: { x: 0, y: 547, z: 0 },
    machinery: [
      'Sede DevMinus en el origen (0, 0, 0) con visibilidad libre por encima del Centro de Operaciones y Archivador (46 m)',
      'Helipuerto H1 a 547 m y Helicóptero Ejecutivo DevMinus activo',
      'Única torre de gran altura del distrito (770 m); azul propio #4b8dff distinto del de Google (#3f7fe0)'
    ],
    pipelineRole: 'la sede central en (0, 0) y única torre del distrito'
  },

  // =========================================================================
  // LABORATORIOS TIPO FÁBRICA (2h = 92 m) EN X = ±5.6 U = ±739.20 m
  // =========================================================================
  {
    step: null,
    codeNumber: 'GG',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    labelAnchorOffset: { x: -24, y: 156, z: -20 },
    id: 'edificio-google',
    groupName: 'Laboratorios de IA · Oeste',
    code: 'LAB GOOGLE // 92M',
    shortName: 'Google',
    displayName: 'Google (Fábrica · Gemini)',
    signTitle: 'GOOGLE',
    name: 'Google',
    subtitle: 'Fábrica de IA en (-5.6 U, -60 m) · 250.8 × 141.2 m · Altura 92 m · Robot Gemini',
    category: 'Laboratorio IA · Azul #3f7fe0',
    color: '#3f7fe0',
    accentHex: 0x3f7fe0,
    position: { x: -LAB_X, y: 0, z: Z_LAB_BACK }, // (-739.20, -60)
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -420, y: 95, z: Z_LAB_BACK },
    lookAtOffset: { x: -LAB_X + 35, y: 54, z: Z_LAB_BACK },
    interiorCameraOffset: { x: -570, y: 185, z: Z_LAB_BACK + 180 },
    interiorLookAtOffset: { x: -LAB_X, y: 60, z: Z_LAB_BACK },
    machinery: [
      `Fábrica en X = -5.6 U (${(-LAB_X).toFixed(2)} m), Z = ${Z_LAB_BACK} m`,
      'Techo en diente de sierra, chimenea y franja azul Google (#3f7fe0) + globo GEMINI',
      `Robot Gemini posicionado del lado interior (${(-ROBOT_X).toFixed(1)}, ${Z_LAB_BACK}) mirando al centro`
    ],
    pipelineRole: 'laboratorio Google y robot Gemini (92 m)'
  },
  {
    step: null,
    codeNumber: 'OA',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    labelAnchorOffset: { x: 26, y: 142, z: 18 },
    id: 'edificio-openai',
    groupName: 'Laboratorios de IA · Oeste',
    code: 'LAB OPENAI // 92M',
    shortName: 'OpenAI',
    displayName: 'OpenAI (Fábrica · ChatGPT)',
    signTitle: 'OPENAI',
    name: 'OpenAI',
    subtitle: 'Fábrica de IA en (-5.6 U, +215 m) · 250.8 × 141.2 m · Altura 92 m · Robot ChatGPT',
    category: 'Laboratorio IA · Verde Esmeralda #139a80',
    color: '#139a80',
    accentHex: 0x139a80,
    position: { x: -LAB_X, y: 0, z: Z_LAB_MID }, // (-739.20, +215)
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -420, y: 95, z: Z_LAB_MID },
    lookAtOffset: { x: -LAB_X + 35, y: 54, z: Z_LAB_MID },
    interiorCameraOffset: { x: -570, y: 185, z: Z_LAB_MID + 180 },
    interiorLookAtOffset: { x: -LAB_X, y: 60, z: Z_LAB_MID },
    machinery: [
      `Fábrica en X = -5.6 U (${(-LAB_X).toFixed(2)} m), Z = +${Z_LAB_MID} m`,
      'Techo en diente de sierra, chimenea y franja esmeralda OpenAI (#139a80) + globo ChatGPT',
      `Robot ChatGPT posicionado del lado interior (${(-ROBOT_X).toFixed(1)}, +${Z_LAB_MID}) mirando al centro`
    ],
    pipelineRole: 'laboratorio OpenAI y robot ChatGPT (92 m)'
  },
  {
    step: null,
    codeNumber: 'AN',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    labelAnchorOffset: { x: -24, y: 128, z: 32 },
    id: 'edificio-anthropic',
    groupName: 'Laboratorios de IA · Oeste',
    code: 'LAB ANTHROPIC // 92M',
    shortName: 'Anthropic',
    displayName: 'Anthropic (Fábrica · Claude)',
    signTitle: 'ANTHROPIC',
    name: 'Anthropic',
    subtitle: 'Fábrica de IA en (-5.6 U, +490 m) · 250.8 × 141.2 m · Altura 92 m · Robot Claude',
    category: 'Laboratorio IA · Terracota #c97350',
    color: '#c97350',
    accentHex: 0xc97350,
    position: { x: -LAB_X, y: 0, z: Z_LAB_FRONT }, // (-739.20, +490)
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -420, y: 95, z: Z_LAB_FRONT },
    lookAtOffset: { x: -LAB_X + 35, y: 54, z: Z_LAB_FRONT },
    interiorCameraOffset: { x: -570, y: 185, z: Z_LAB_FRONT + 180 },
    interiorLookAtOffset: { x: -LAB_X, y: 60, z: Z_LAB_FRONT },
    machinery: [
      `Fábrica en X = -5.6 U (${(-LAB_X).toFixed(2)} m), Z = +${Z_LAB_FRONT} m`,
      'Techo en diente de sierra, chimenea y franja terracota Anthropic (#c97350) + globo CLAUDE',
      `Robot Claude posicionado del lado interior (${(-ROBOT_X).toFixed(1)}, +${Z_LAB_FRONT}) mirando al centro`
    ],
    pipelineRole: 'laboratorio Anthropic y robot Claude (92 m)'
  },
  {
    step: null,
    codeNumber: 'SX',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    labelAnchorOffset: { x: 24, y: 152, z: -20 },
    id: 'edificio-spacex',
    groupName: 'Empresas & IA · Este',
    code: 'LAB SPACEX // 92M',
    shortName: 'SpaceX',
    displayName: 'SpaceX (Fábrica · Grok)',
    signTitle: 'SPACEX',
    name: 'SpaceX',
    subtitle: 'Fábrica aeroespacial e IA en (+5.6 U, -60 m) · 250.8 × 141.2 m · Altura 92 m · Robot Grok',
    category: 'Empresa & IA · Acero Titanio #a7b1c2',
    color: '#a7b1c2',
    accentHex: 0xa7b1c2,
    position: { x: LAB_X, y: 0, z: Z_LAB_BACK }, // (+739.20, -60)
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: 420, y: 95, z: Z_LAB_BACK },
    lookAtOffset: { x: LAB_X - 35, y: 54, z: Z_LAB_BACK },
    interiorCameraOffset: { x: 570, y: 185, z: Z_LAB_BACK + 180 },
    interiorLookAtOffset: { x: LAB_X, y: 60, z: Z_LAB_BACK },
    machinery: [
      `Fábrica en X = +5.6 U (+${LAB_X.toFixed(2)} m), Z = ${Z_LAB_BACK} m`,
      'Techo en diente de sierra, chimenea y franja acero SpaceX (#a7b1c2)',
      `Robot Grok posicionado del lado interior (+${ROBOT_X.toFixed(1)}, ${Z_LAB_BACK}) mirando al centro`
    ],
    pipelineRole: 'laboratorio SpaceX y robot Grok (92 m)'
  },
  {
    step: null,
    codeNumber: 'BN',
    isTower: true,
    isPartnerTower: true,
    isFactoryLab: true,
    labelAnchorOffset: { x: -24, y: 130, z: 24 },
    id: 'edificio-binance',
    groupName: 'Empresas & IA · Este',
    code: 'LAB BINANCE // 92M',
    shortName: 'Binance',
    displayName: 'Binance (Fábrica)',
    signTitle: 'BINANCE',
    name: 'Binance',
    subtitle: 'Fábrica cripto en (+5.6 U, +215 m) · 250.8 × 141.2 m · Altura 92 m · Sin robot',
    category: 'Empresa & Cripto · Dorado #e0ae27',
    color: '#e0ae27',
    accentHex: 0xe0ae27,
    position: { x: LAB_X, y: 0, z: Z_LAB_MID }, // (+739.20, +215)
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: 420, y: 95, z: Z_LAB_MID },
    lookAtOffset: { x: LAB_X - 35, y: 54, z: Z_LAB_MID },
    interiorCameraOffset: { x: 570, y: 185, z: Z_LAB_MID + 180 },
    interiorLookAtOffset: { x: LAB_X, y: 60, z: Z_LAB_MID },
    machinery: [
      `Fábrica en X = +5.6 U (+${LAB_X.toFixed(2)} m), Z = +${Z_LAB_MID} m`,
      'Techo en diente de sierra, chimenea y franja dorada Binance (#e0ae27)',
      'Sin robot propio; lote contiguo (+739.20, +490 m) reservado como lote vacío'
    ],
    pipelineRole: 'planta Binance sin robot (92 m)'
  }
];
