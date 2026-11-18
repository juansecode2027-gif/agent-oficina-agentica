/**
 * ============================================================================
 * CONCEPTO 4: DISTRITO SIMÉTRICO "LABORATORIOS DE IA Y EMPRESAS" (U = 132 m)
 * ============================================================================
 * - Constante única SPACING = 1.25.
 * - Eje central simétrico (X = 0):
 *   · Parqueaderos reales al frente (±235, +765) con InstancedMesh
 *   · Letrero DEVMINUS (0, +615) flanqueado por Portal (±145, +615, máx. 92 m)
 *   · Centro de Operaciones (0, +415) con GitHub/GitLab/Bitbucket + Archivador (0, +260)
 *   · Sede DevMinus en (0, 0): prisma constante 120 × 120 m, 770 m altura, 140 pisos en 13 departamentos
 * - Columnas simétricas 4 y 4 a ±2.6 U (±343.20 m), alineadas fila a fila:
 *   · Izquierda (entrada → fondo): 01 Frontend, 02 Backend, 03 Bases de datos, 04 Arnés + agente
 *   · Derecha (fondo → entrada): 05 Pruebas, 06 Seguridad, 07 Deploy y monitoreo, 08 Análisis de resultados
 * - Campus nuevo "FRAMEWORKS DE IA" junto a Binance (X: +590..+1145, Z: +385..+675):
 *   · Hangar principal "FRAMEWORKS IA" (156 × 98 × 60 m) con techo doble bóveda + cumbrera de vidrio
 *   · 4 hangares normales (132 × 81.84 × 46 m): LangChain, LangGraph, LangSmith y Langfuse (solo texto)
 */

export const GIANT_ROBOT_HEIGHT_M = 340;
export const UNIT_U = 132;
export const SPACING = 1.25;
export const LATERAL_SHIFT_X = 100;

// Distancias laterales respecto al eje central (+100 m por lado para ampliar pasillos centrales)
export const HANGAR_X = 2.08 * SPACING * UNIT_U + LATERAL_SHIFT_X; // 443.20 m
export const GREEN_X = 3.04 * SPACING * UNIT_U + LATERAL_SHIFT_X;  // 601.60 m
export const LAB_X = 4.48 * SPACING * UNIT_U + LATERAL_SHIFT_X;    // 839.20 m
export const ROBOT_X = GREEN_X + 74;                                // ±675.60 m

// Tamaños fijos de edificios
export const HANGAR_W = 132;
export const HANGAR_D = 81.84; // 0.62 U
export const HANGAR_H = 46;
export const LAB_W = 250.8;    // 1.9 U
export const LAB_D = 141.24;   // 1.07 U
export const LAB_H = 92;       // 2h = 92 m

// Hangar principal del Campus de Frameworks de IA (~1.41x huella, 60 m altura)
export const FW_MAIN_W = 156;
export const FW_MAIN_D = 98;
export const FW_MAIN_H = 60;

// Coordenadas Z alineadas fila a fila para 4 hangares por columna (pasillo libre = 98.16 m >= 60 m)
const Z_H_ROW4_BACK = -90;
const Z_H_ROW3 = 90;
const Z_H_ROW2 = 270;
const Z_H_ROW1_FRONT = 450;

const ROW_STEP_LAB = 220 * SPACING; // 275 m -> pasillo libre = 133.76 m (>= 80 m)
const Z_LAB_BACK = -60;
const Z_LAB_MID = Z_LAB_BACK + ROW_STEP_LAB;  // +215
const Z_LAB_FRONT = Z_LAB_MID + ROW_STEP_LAB; // +490

export const PLAZA_RADIUS = 1.25 * UNIT_U; // 165 m
export const CENTRAL_QUAD_X = 145;
export const ARCHIVADOR_Z = 270;
export const MEMORIA_Z = 270;
export const OPERACIONES_Z = 475;
export const EVALS_Z = 475;
export const RAG_Z = 665;
export const ENTRANCE_Z = 785;
export const PORTAL_X = 175;
export const PARKING_Z = 935;

export const FRAMEWORKS_CAMPUS_BOUNDS = {
  xMin: 590 + LATERAL_SHIFT_X,  // 690
  xMax: 1145 + LATERAL_SHIFT_X, // 1245
  zMin: 385,
  zMax: 675
};

/**
 * 13 departamentos oficiales de la Torre DevMinus (P1–P140) tomados de
 * Documentación/Pendiente para sincronizar con Gemini/v1.0_2026-11-03_estructura-para-sincronizar-con-gemini.md
 */
export const TORRE_DEPARTMENTS_4 = [
  { id: 'podio', pisos: 'P1–P5', pStart: 1, pEnd: 5, nombre: 'Podio · entrada', color: '#64748b' },
  { id: 'recepcion-triaje', pisos: 'P6–P10', pStart: 6, pEnd: 10, nombre: 'Recepción y triaje', color: '#60a5fa' },
  { id: 'frontend-ux', pisos: 'P11–P23', pStart: 11, pEnd: 23, nombre: 'Frontend', color: '#3b82f6' },
  { id: 'datos-sql', pisos: 'P24–P31', pStart: 24, pEnd: 31, nombre: 'Datos', color: '#06b6d4' },
  { id: 'backend-apis', pisos: 'P32–P44', pStart: 32, pEnd: 44, nombre: 'Backend', color: '#22c55e' },
  { id: 'qa-pruebas', pisos: 'P45–P50', pStart: 45, pEnd: 50, nombre: 'QA y pruebas', color: '#84cc16' },
  { id: 'seguridad', pisos: 'P51–P56', pStart: 51, pEnd: 56, nombre: 'Ciberseguridad', color: '#ef4444' },
  { id: 'reserva', pisos: 'P57–P83', pStart: 57, pEnd: 83, nombre: 'Pisos de reserva', color: '#94a3b8' },
  { id: 'costos-eficiencia', pisos: 'P84–P91', pStart: 84, pEnd: 91, nombre: 'Costos y eficiencia', color: '#eab308' },
  { id: 'devops-cloud', pisos: 'P92–P104', pStart: 92, pEnd: 104, nombre: 'DevOps y LLMOps de producción', color: '#f97316' },
  { id: 'ai-engineering', pisos: 'P105–P125', pStart: 105, pEnd: 125, nombre: 'AI Engineering y LLMOps', color: '#a855f7' },
  { id: 'sala-resultados', pisos: 'P126–P131', pStart: 126, pEnd: 131, nombre: 'Sala de resultados', color: '#38bdf8' },
  { id: 'direccion-ceo', pisos: 'P132–P140', pStart: 132, pEnd: 140, nombre: 'Dirección y suite presidencial', color: '#f59e0b' }
];

/**
 * Calcula las alturas exactas de los 140 pisos de la Torre DevMinus (cuerpo de 590 m)
 * agrupadas por sus 13 departamentos oficiales:
 * - 140 pisos totales en bodyH = 590 m
 * - 12 pisos de transición de 7.10 m (en el arranque de cada departamento P6..P132)
 * - 128 pisos normales de oficina de 3.94375 m (~3.94 m)
 * Total: 12 × 7.10 + 128 × 3.94375 = 590.00 m
 */
export function getTowerDepartmentsMeta() {
  const numFloors = 140;
  const numTransitionFloors = 12;
  const transFloorH = 7.10;
  const bodyH = 590;
  const normFloorH = (bodyH - numTransitionFloors * transFloorH) / (numFloors - numTransitionFloors);

  const getDeptInfo = (floorNum) => {
    for (let i = 0; i < TORRE_DEPARTMENTS_4.length; i++) {
      const d = TORRE_DEPARTMENTS_4[i];
      if (floorNum >= d.pStart && floorNum <= d.pEnd) {
        return { dept: d, deptIndex: i };
      }
    }
    return { dept: TORRE_DEPARTMENTS_4[0], deptIndex: 0 };
  };

  const floorsMeta = [];
  let cursorY = 0;
  for (let f = 0; f < numFloors; f++) {
    const floorNum = f + 1;
    const { dept, deptIndex } = getDeptInfo(floorNum);
    const isTransition = floorNum > 1 && floorNum === dept.pStart;
    const h = isTransition ? transFloorH : normFloorH;
    const yBottom = cursorY;
    cursorY += h;
    floorsMeta.push({
      f,
      floorNum,
      dept,
      deptIndex,
      isTransition,
      h,
      yBottom,
      yTop: cursorY
    });
  }

  return TORRE_DEPARTMENTS_4.map((dept, idx) => {
    const startF = floorsMeta[dept.pStart - 1];
    const endF = floorsMeta[dept.pEnd - 1];
    const yBottom = startF.yBottom;
    const yTop = endF.yTop;
    const yMid = (yBottom + yTop) * 0.5;
    const height = yTop - yBottom;
    return {
      ...dept,
      deptIndex: idx,
      yBottom,
      yTop,
      yMid,
      height,
      formattedHeight: `${Math.round(yBottom)}–${Math.round(yTop)} m`
    };
  });
}

export const TORRE_DEPARTMENTS_META_4 = getTowerDepartmentsMeta();

export const DISTRICTS_4 = [
  {
    id: 'hangares-izquierda',
    name: 'HANGARES · CONSTRUCCIÓN Y ARNÉS',
    shortLabel: 'Construcción e IA',
    color: '#4f7cac',
    accentHex: 0x4f7cac,
    bounds: { xMin: -(HANGAR_X + 140), xMax: -(HANGAR_X - 80), zMin: -165, zMax: 515 }
  },
  {
    id: 'hangares-derecha',
    name: 'HANGARES · CALIDAD, DEPLOY Y RESULTADOS',
    shortLabel: 'Calidad y Deploy',
    color: '#c9854b',
    accentHex: 0xc9854b,
    bounds: { xMin: HANGAR_X - 80, xMax: HANGAR_X + 140, zMin: -165, zMax: 515 }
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
    name: 'EMPRESAS & CAMPUS FRAMEWORKS DE IA · ESTE',
    shortLabel: 'Empresas y Frameworks',
    color: '#e0ae27',
    accentHex: 0xe0ae27,
    bounds: { xMin: GREEN_X + 26, xMax: 1265, zMin: -155, zMax: 695 }
  }
];

export const PIPELINE_STAGES_4 = [
  // =========================================================================
  // CUADRÍCULA CENTRAL SIMÉTRICA 2×2 (OESTE: AR / CO · ESTE: ME / EV)
  // =========================================================================
  {
    step: 0,
    codeNumber: 'CO',
    isCentralAxis: true,
    alignZAxis: true,
    id: 'hangar-operaciones',
    groupName: 'Eje Central · Cuadrícula 2×2 (Oeste Sur)',
    code: 'CO // CENTRO DE OPERACIONES',
    shortName: 'Centro de Operaciones',
    displayName: 'Centro de Operaciones',
    signTitle: 'CENTRO DE OPERACIONES',
    roofTitle: '00 · CENTRO DE OPERACIONES',
    name: 'Centro de Operaciones',
    subtitle: 'Recepción de repositorios (GitHub, GitLab, Bitbucket) y control global en fila sur simétrica (-145, +475 m)',
    category: 'Eje Central · Control del Distrito',
    color: '#5b9bd5',
    accentHex: 0x5b9bd5,
    position: { x: -CENTRAL_QUAD_X, y: 0, z: OPERACIONES_Z },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'GitLab', signTitle: 'GITLAB', isPrimary: false },
      { name: 'GitHub', signTitle: 'GITHUB', isPrimary: true },
      { name: 'Bitbucket', signTitle: 'BITBUCKET', isPrimary: false }
    ],
    flowSteps: ['Llega el repositorio', 'Ramas y triaje', 'Orquestación', 'Aprobación central'],
    flowText: 'Llega el repositorio → Ramas y triaje → Orquestación → Aprobación central',
    cameraOffset: { x: -CENTRAL_QUAD_X + 75, y: 74, z: OPERACIONES_Z + 165 },
    lookAtOffset: { x: -CENTRAL_QUAD_X, y: 24, z: OPERACIONES_Z },
    interiorCameraOffset: { x: -CENTRAL_QUAD_X, y: 26, z: OPERACIONES_Z + 44 },
    interiorLookAtOffset: { x: -CENTRAL_QUAD_X, y: 22, z: OPERACIONES_Z - 18 },
    machinery: [
      'Ubicado en fila sur simétrica (-145, +475 m) frente a Evals y al sur del Archivador General',
      'Asume la recepción de repositorios (GitHub, GitLab y Bitbucket en su flanco exterior oeste)',
      'Consola general de orquestaciones, cola de trabajo e interruptor global del distrito'
    ],
    pipelineRole: 'recepción de repositorios y centro de control del distrito'
  },
  {
    step: null,
    codeNumber: 'AR',
    isCentralAxis: true,
    alignZAxis: true,
    id: 'hangar-archivador',
    groupName: 'Eje Central · Cuadrícula 2×2 (Oeste Norte)',
    code: 'AR // ARCHIVADOR GENERAL',
    shortName: 'Archivador General',
    displayName: 'Archivador General',
    signTitle: 'ARCHIVADOR GENERAL',
    roofTitle: 'AR · ARCHIVADOR GENERAL',
    name: 'Archivador General',
    subtitle: 'Simétrico en fila norte (-145, +270 m), frente a Memoria y antes de la plaza de la sede',
    category: 'Eje Central · Documentación',
    color: '#d4a359',
    accentHex: 0xd4a359,
    position: { x: -CENTRAL_QUAD_X, y: 0, z: ARCHIVADOR_Z },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Edificio', 'Oficina', 'Corrida', 'Agente / Archivo'],
    flowText: 'Edificio → Oficina → Corrida → Agente / Archivo',
    cameraOffset: { x: -CENTRAL_QUAD_X + 75, y: 74, z: ARCHIVADOR_Z + 165 },
    lookAtOffset: { x: -CENTRAL_QUAD_X, y: 24, z: ARCHIVADOR_Z },
    interiorCameraOffset: { x: -CENTRAL_QUAD_X, y: 26, z: ARCHIVADOR_Z + 44 },
    interiorLookAtOffset: { x: -CENTRAL_QUAD_X, y: 22, z: ARCHIVADOR_Z - 18 },
    machinery: [
      'Ubicado en fila norte simétrica (-145, +270 m), frente a Memoria cruzando la gran avenida central',
      'Repositorio documental real de artefactos, reportes .md, trazas y multimedia'
    ],
    pipelineRole: 'documentación, artefactos y archivo de corridas'
  },
  {
    step: null,
    codeNumber: 'ME',
    isCentralAxis: true,
    alignZAxis: true,
    id: 'hangar-memoria',
    groupName: 'Archivo y Medición · Cuadrícula 2×2 (Este Norte)',
    code: 'ME // MEMORIA',
    shortName: 'Memoria',
    displayName: 'Memoria',
    signTitle: 'MEMORIA',
    roofTitle: 'ME · MEMORIA',
    name: 'Memoria',
    subtitle: 'Simétrico en fila norte (+145, +270 m) frente al Archivador: guarda punteros en Semantic, Episodic y Procedural',
    category: 'Archivo y Medición · Memoria de Agentes',
    color: '#2dd4bf',
    accentHex: 0x2dd4bf,
    position: { x: CENTRAL_QUAD_X, y: 0, z: MEMORIA_Z },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Documento / traza / agente', 'Puntero al Archivador', 'Consulta por oficina', 'Monitor'],
    flowText: 'Documento / traza / agente → Puntero al Archivador → Consulta por oficina → Monitor',
    cameraOffset: { x: CENTRAL_QUAD_X - 75, y: 74, z: MEMORIA_Z + 165 },
    lookAtOffset: { x: CENTRAL_QUAD_X, y: 23, z: MEMORIA_Z },
    interiorCameraOffset: { x: CENTRAL_QUAD_X, y: 34, z: MEMORIA_Z + 60 },
    interiorLookAtOffset: { x: CENTRAL_QUAD_X, y: 12, z: MEMORIA_Z - 12 },
    machinery: [
      'Guarda punteros en tres tipos (Semantic .md del proyecto, Episodic trazas por oficina/orquestación y Procedural reglas/grafos/tests) sin duplicar contenido.',
      'Simétrico frente al Archivador General (-145, +270 m) y conectado al sur con Evals (+145, +475 m).'
    ],
    pipelineRole: 'punteros hacia el Archivador en Semantic, Episodic y Procedural'
  },
  {
    step: null,
    codeNumber: 'EV',
    isCentralAxis: true,
    alignZAxis: true,
    id: 'hangar-evals',
    groupName: 'Archivo y Medición · Cuadrícula 2×2 (Este Sur)',
    code: 'EV // EVALS',
    shortName: 'Evals',
    displayName: 'Evals',
    signTitle: 'EVALS',
    roofTitle: 'EV · EVALS',
    name: 'Evals',
    subtitle: 'Simétrico en fila sur (+145, +475 m) frente a Operaciones: evals en Piso General e Independiente',
    category: 'Archivo y Medición · Calidad y Evals',
    color: '#f472b6',
    accentHex: 0xf472b6,
    position: { x: CENTRAL_QUAD_X, y: 0, z: EVALS_Z },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Trazas de la Memoria', 'Casos y datasets', 'Evaluadores', 'Indicadores'],
    flowText: 'Trazas de la Memoria → Casos y datasets → Evaluadores → Indicadores',
    cameraOffset: { x: CENTRAL_QUAD_X - 75, y: 74, z: EVALS_Z + 165 },
    lookAtOffset: { x: CENTRAL_QUAD_X, y: 23, z: EVALS_Z },
    interiorCameraOffset: { x: CENTRAL_QUAD_X, y: 36, z: EVALS_Z + 60 },
    interiorLookAtOffset: { x: CENTRAL_QUAD_X, y: 15, z: EVALS_Z - 14 },
    machinery: [
      'Mide la calidad con dos niveles: Piso General (evals comunes del arnés) y Piso Independiente (propios por piso, orquestación o agente).',
      'Recibe trazas desde Memoria (+145, +270 m) en simetría exacta con Centro de Operaciones (-145, +475 m).'
    ],
    pipelineRole: 'evaluación de calidad (Piso General y Piso Independiente)'
  },
  {
    step: null,
    codeNumber: 'RG',
    isCentralAxis: true,
    alignZAxis: true,
    id: 'hangar-rag',
    groupName: 'Archivo y Medición · Fila 3 (Este)',
    code: 'RG // RAG',
    shortName: 'RAG',
    displayName: 'RAG',
    signTitle: 'RAG',
    roofTitle: 'RG · RAG',
    name: 'RAG',
    subtitle: 'Buscador local semántico y por texto con citas sobre la memoria Semantic y el Archivador',
    category: 'Archivo y Medición · Recuperación con Citas',
    color: '#818cf8',
    accentHex: 0x818cf8,
    position: { x: CENTRAL_QUAD_X, y: 0, z: RAG_Z },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: [
      'Corpus',
      'Trozos y metadatos',
      'Embeddings locales',
      'Índice texto + vectores',
      'Búsqueda con citas',
      'Indicadores'
    ],
    flowText: 'Corpus → Trozos y metadatos → Embeddings locales → Índice texto + vectores → Búsqueda con citas → Indicadores',
    cameraOffset: { x: CENTRAL_QUAD_X - 75, y: 74, z: RAG_Z + 165 },
    lookAtOffset: { x: CENTRAL_QUAD_X, y: 23, z: RAG_Z },
    interiorCameraOffset: { x: CENTRAL_QUAD_X + 6, y: 34, z: RAG_Z + 62 },
    interiorLookAtOffset: { x: CENTRAL_QUAD_X + 3, y: 12, z: RAG_Z - 12 },
    machinery: [
      'Busca por significado y texto con embeddings locales (los datos no salen de la máquina) y devuelve fragmentos con cita exacta, o "no sé" si no hay fuente.',
      'Consulta la memoria Semantic en Memoria, extrae el contenido completo del Archivador General y reporta métricas medidas por Evals.',
      'Índices aislados por corpus: biblioteca-oficina, marketing-artefactos y repositorios externos.'
    ],
    pipelineRole: 'búsqueda local con citas sobre Memoria Semantic y Archivador'
  },

  // =========================================================================
  // COLUMNA IZQUIERDA 4 HANGARES (X = -2.6 U = -343.20 m), ENTRADA (+450) -> FONDO (-90)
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
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW1_FRONT }, // (-343.20, +450)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Next.js', signTitle: 'NEXT.JS', isPrimary: false },
      { name: 'React + Vite', signTitle: 'REACT + VITE', isPrimary: true },
      { name: 'Vue', signTitle: 'VUE', isPrimary: false }
    ],
    flowSteps: ['Diseño', 'Componentes', 'Build con Vite', 'Pantalla'],
    flowText: 'Diseño → Componentes → Build con Vite → Pantalla',
    cameraOffset: { x: -HANGAR_X + 178, y: 46, z: Z_H_ROW1_FRONT },
    lookAtOffset: { x: -HANGAR_X, y: 23, z: Z_H_ROW1_FRONT },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW1_FRONT },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW1_FRONT },
    machinery: [
      `Ubicado en X = -2.6 U (${(-HANGAR_X).toFixed(2)} m), Z = +${Z_H_ROW1_FRONT} m`,
      'Naves exteriores: React + Vite (principal), Next.js y Vue',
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
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW2 }, // (-343.20, +270)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'FastAPI', signTitle: 'FASTAPI', isPrimary: false },
      { name: 'Node + Express', signTitle: 'NODE + EXPRESS', isPrimary: true },
      { name: 'Supabase Edge Functions', signTitle: 'EDGE FUNCTIONS', isPrimary: false }
    ],
    flowSteps: ['Contrato de API', 'Endpoints', 'Lógica', 'Respuesta'],
    flowText: 'Contrato de API → Endpoints → Lógica → Respuesta',
    cameraOffset: { x: -HANGAR_X + 178, y: 46, z: Z_H_ROW2 },
    lookAtOffset: { x: -HANGAR_X, y: 23, z: Z_H_ROW2 },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW2 },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW2 },
    machinery: [
      `Ubicado en X = -2.6 U (${(-HANGAR_X).toFixed(2)} m), Z = +${Z_H_ROW2} m`,
      'Naves exteriores: Node + Express (principal), FastAPI y Edge Functions',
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
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW3 }, // (-343.20, +90)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Redis', signTitle: 'REDIS', isPrimary: false },
      { name: 'Supabase con PostgreSQL', signTitle: 'SUPABASE PG', isPrimary: true },
      { name: 'MongoDB', signTitle: 'MONGODB', isPrimary: false }
    ],
    flowSteps: ['Esquema', 'Migración', 'Consulta', 'Copia de seguridad'],
    flowText: 'Esquema → Migración → Consulta → Copia de seguridad',
    cameraOffset: { x: -HANGAR_X + 178, y: 46, z: Z_H_ROW3 },
    lookAtOffset: { x: -HANGAR_X, y: 23, z: Z_H_ROW3 },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW3 },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW3 },
    machinery: [
      `Ubicado en X = -2.6 U (${(-HANGAR_X).toFixed(2)} m), Z = +${Z_H_ROW3} m`,
      'Naves exteriores: Supabase PG (principal), Redis y MongoDB',
      'Pantalla interior: Esquema → Migración → Consulta → Copia de seguridad'
    ],
    pipelineRole: 'Esquema → Migración → Consulta → Copia de seguridad'
  },
  {
    step: 4,
    codeNumber: '04',
    id: 'bodega-harness',
    groupName: 'Flujo Izquierdo · Ejecución Autónoma',
    code: '04 // ARNÉS + AGENTE',
    shortName: '04. Arnés + agente',
    displayName: 'Arnés + agente',
    signTitle: 'ARNÉS + AGENTE',
    roofTitle: '04 · ARNÉS + AGENTE',
    name: '04. Arnés + agente',
    subtitle: 'Naves exteriores: MCP, Guardrails, Aprobación · Catedral y Robot Gigante contiguos al fondo',
    category: 'Etapa 04 · Arnés y Loop',
    color: '#7c5cbf',
    accentHex: 0x7c5cbf,
    position: { x: -HANGAR_X, y: 0, z: Z_H_ROW4_BACK }, // (-343.20, -90)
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
    cameraOffset: { x: -HANGAR_X + 198, y: 65, z: 30 },
    lookAtOffset: { x: -HANGAR_X, y: 40, z: Z_H_ROW4_BACK - 40 },
    interiorCameraOffset: { x: -HANGAR_X + 42, y: 22, z: Z_H_ROW4_BACK },
    interiorLookAtOffset: { x: -HANGAR_X - 24, y: 22, z: Z_H_ROW4_BACK },
    machinery: [
      `Ubicado en X = ${(-HANGAR_X).toFixed(2)} m, Z = ${Z_H_ROW4_BACK} m`,
      'Naves exteriores: Herramientas MCP, Guardrails y topes y Aprobación humana',
      `Junto al fondo izquierdo están la Catedral del Arnés (-495, -420) y el Robot Gigante IA (${GIANT_ROBOT_HEIGHT_M} m) en (-370, -265)`
    ],
    pipelineRole: 'Cola de repositorios → El LLM piensa → Loop autónomo → Aprobación humana'
  },

  // =========================================================================
  // COLUMNA DERECHA 4 HANGARES (X = +2.6 U = +343.20 m), FONDO (-90) -> ENTRADA (+450)
  // =========================================================================
  {
    step: 5,
    codeNumber: '05',
    id: 'hangar-pruebas',
    groupName: 'Flujo Derecho · Calidad',
    code: '05 // PRUEBAS',
    shortName: '05. Pruebas',
    displayName: 'Pruebas',
    signTitle: 'PRUEBAS',
    roofTitle: '05 · PRUEBAS',
    name: '05. Pruebas',
    subtitle: 'Naves exteriores: Vitest (principal), Playwright, pytest',
    category: 'Etapa 05 · Pruebas y Calidad',
    color: '#7da842',
    accentHex: 0x7da842,
    position: { x: HANGAR_X, y: 0, z: Z_H_ROW4_BACK }, // (+343.20, -90)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Playwright', signTitle: 'PLAYWRIGHT', isPrimary: false },
      { name: 'Vitest', signTitle: 'VITEST', isPrimary: true },
      { name: 'pytest', signTitle: 'PYTEST', isPrimary: false }
    ],
    flowSteps: ['Unitarias', 'Integración', 'Extremo a extremo', 'Informe'],
    flowText: 'Unitarias → Integración → Extremo a extremo → Informe',
    cameraOffset: { x: HANGAR_X - 178, y: 46, z: Z_H_ROW4_BACK },
    lookAtOffset: { x: HANGAR_X, y: 23, z: Z_H_ROW4_BACK },
    interiorCameraOffset: { x: HANGAR_X - 42, y: 22, z: Z_H_ROW4_BACK },
    interiorLookAtOffset: { x: HANGAR_X + 24, y: 22, z: Z_H_ROW4_BACK },
    machinery: [
      `Ubicado en X = +2.6 U (+${HANGAR_X.toFixed(2)} m), Z = ${Z_H_ROW4_BACK} m`,
      'Naves exteriores: Vitest (principal), Playwright y pytest',
      'Pantalla interior: Unitarias → Integración → Extremo a extremo → Informe'
    ],
    pipelineRole: 'Unitarias → Integración → Extremo a extremo → Informe'
  },
  {
    step: 6,
    codeNumber: '06',
    id: 'hangar-seguridad',
    groupName: 'Flujo Derecho · Revisión',
    code: '06 // SEGURIDAD',
    shortName: '06. Seguridad',
    displayName: 'Seguridad',
    signTitle: 'SEGURIDAD',
    roofTitle: '06 · SEGURIDAD',
    name: '06. Seguridad',
    subtitle: 'Naves exteriores: Supabase Auth + RLS (principal), Clerk, Dependabot',
    category: 'Etapa 06 · Seguridad y Permisos',
    color: '#c95656',
    accentHex: 0xc95656,
    position: { x: HANGAR_X, y: 0, z: Z_H_ROW3 }, // (+343.20, +90)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Clerk', signTitle: 'CLERK', isPrimary: false },
      { name: 'Supabase Auth + RLS', signTitle: 'AUTH + RLS', isPrimary: true },
      { name: 'Dependabot', signTitle: 'DEPENDABOT', isPrimary: false }
    ],
    flowSteps: ['Secretos', 'Dependencias', 'Permisos', 'Visto bueno'],
    flowText: 'Secretos → Dependencias → Permisos → Visto bueno',
    cameraOffset: { x: HANGAR_X - 178, y: 46, z: Z_H_ROW3 },
    lookAtOffset: { x: HANGAR_X, y: 23, z: Z_H_ROW3 },
    interiorCameraOffset: { x: HANGAR_X - 42, y: 22, z: Z_H_ROW3 },
    interiorLookAtOffset: { x: HANGAR_X + 24, y: 22, z: Z_H_ROW3 },
    machinery: [
      `Ubicado en X = +2.6 U (+${HANGAR_X.toFixed(2)} m), Z = +${Z_H_ROW3} m`,
      'Naves exteriores: Supabase Auth + RLS (principal), Clerk y Dependabot',
      'Pantalla interior: Secretos → Dependencias → Permisos → Visto bueno'
    ],
    pipelineRole: 'Secretos → Dependencias → Permisos → Visto bueno'
  },
  {
    step: 7,
    codeNumber: '07',
    id: 'hangar-deploy',
    groupName: 'Flujo Derecho · Despliegue',
    code: '07 // DEPLOY Y MONITOREO',
    shortName: '07. Deploy y monitoreo',
    displayName: 'Deploy y monitoreo',
    signTitle: 'DEPLOY Y MONITOREO',
    roofTitle: '07 · DEPLOY Y MONITOREO',
    name: '07. Deploy y monitoreo',
    subtitle: 'Naves exteriores: GitHub Actions (principal), Docker, Vercel, Sentry',
    category: 'Etapa 07 · Publicación',
    color: '#d47c3f',
    accentHex: 0xd47c3f,
    position: { x: HANGAR_X, y: 0, z: Z_H_ROW2 }, // (+343.20, +270)
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [
      { name: 'Docker', signTitle: 'DOCKER', isPrimary: false },
      { name: 'GitHub Actions', signTitle: 'GH ACTIONS', isPrimary: true },
      { name: 'Vercel', signTitle: 'VERCEL', isPrimary: false },
      { name: 'Sentry', signTitle: 'SENTRY', isPrimary: false }
    ],
    flowSteps: ['Commit', 'Build', 'Aprobación', 'Producción', 'Monitoreo'],
    flowText: 'Commit → Build → Aprobación → Producción → Monitoreo',
    cameraOffset: { x: HANGAR_X - 178, y: 46, z: Z_H_ROW2 },
    lookAtOffset: { x: HANGAR_X, y: 23, z: Z_H_ROW2 },
    interiorCameraOffset: { x: HANGAR_X - 42, y: 22, z: Z_H_ROW2 },
    interiorLookAtOffset: { x: HANGAR_X + 24, y: 22, z: Z_H_ROW2 },
    machinery: [
      `Ubicado en X = +2.6 U (+${HANGAR_X.toFixed(2)} m), Z = +${Z_H_ROW2} m`,
      'Naves exteriores (2×2): GitHub Actions (principal), Docker, Vercel y Sentry',
      'Pantalla interior: Commit → Build → Aprobación → Producción → Monitoreo'
    ],
    pipelineRole: 'Commit → Build → Aprobación → Producción → Monitoreo'
  },
  {
    step: 8,
    codeNumber: '08',
    id: 'hangar-resultados',
    groupName: 'Flujo Derecho · Cierre de Ciclo',
    code: '08 // ANÁLISIS DE RESULTADOS',
    shortName: '08. Análisis de resultados',
    displayName: 'Análisis de resultados',
    signTitle: 'ANÁLISIS DE RESULTADOS',
    roofTitle: '08 · RESULTADOS',
    name: '08. Análisis de resultados',
    subtitle: 'Naves exteriores: Frontend, Backend, Datos, IA, Deploy · Cierra el ciclo al frente derecho',
    category: 'Etapa 08 · Mejora Continua',
    color: '#4ea1c9',
    accentHex: 0x4ea1c9,
    position: { x: HANGAR_X, y: 0, z: Z_H_ROW1_FRONT }, // (+343.20, +450)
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
    cameraOffset: { x: HANGAR_X - 178, y: 46, z: Z_H_ROW1_FRONT },
    lookAtOffset: { x: HANGAR_X, y: 23, z: Z_H_ROW1_FRONT },
    interiorCameraOffset: { x: HANGAR_X - 42, y: 22, z: Z_H_ROW1_FRONT },
    interiorLookAtOffset: { x: HANGAR_X + 24, y: 22, z: Z_H_ROW1_FRONT },
    machinery: [
      `Ubicado en X = +2.6 U (+${HANGAR_X.toFixed(2)} m), Z = +${Z_H_ROW1_FRONT} m (frente al Centro de Operaciones)`,
      'Naves exteriores (2+3): Frontend, Backend, Datos, IA y Deploy',
      'Pantalla interior: Resultado de cada etapa → Comparación → Mejora o aprobación'
    ],
    pipelineRole: 'Resultado de cada etapa → Comparación → Mejora o aprobación'
  },

  // =========================================================================
  // CAMPUS NUEVO "FRAMEWORKS DE IA" JUNTO A BINANCE (X: +690..+1245, Z: +385..+675)
  // =========================================================================
  {
    step: null,
    codeNumber: 'FW',
    isCampusFramework: true,
    isMainFrameworkHangar: true,
    id: 'campus-frameworks-main',
    groupName: 'Campus Frameworks de IA · Sede Principal',
    code: 'FW // FRAMEWORKS IA (60M)',
    shortName: 'Frameworks IA',
    displayName: 'Frameworks IA (Campus Principal)',
    signTitle: 'FRAMEWORKS IA',
    roofTitle: 'FRAMEWORKS IA',
    name: 'Frameworks IA',
    subtitle: 'Hangar principal de 60 m con techo doble bóveda + vidrio, RAG y vectores y observabilidad',
    category: 'Campus Frameworks de IA · Principal',
    color: '#8e7cc3',
    accentHex: 0x8e7cc3,
    position: { x: 795, y: 0, z: 530 },
    dimensions: { width: FW_MAIN_W, height: FW_MAIN_H, depth: FW_MAIN_D }, // 156 x 60 x 98
    minorNavesRow: [],
    flowSteps: ['RAG y vectores', 'Orquestación', 'Observabilidad', 'Trazas y evals'],
    flowText: 'RAG y vectores → Orquestación → Observabilidad → Trazas y evals',
    cameraOffset: { x: 605, y: 78, z: 530 },
    lookAtOffset: { x: 840, y: 32, z: 530 },
    interiorCameraOffset: { x: 735, y: 28, z: 530 },
    interiorLookAtOffset: { x: 820, y: 26, z: 530 },
    machinery: [
      'Ubicado en (+795, +530 m), huella 156 × 98 m (~1.41× hangar normal) y altura 60 m con techo doble bóveda y cumbrera de vidrio',
      'Contiene RAG y vectores (ingesta, embeddings, búsqueda HNSW) y observabilidad general del campus',
      'Rodeado por los 4 hangares propios: LangChain, LangGraph, LangSmith y Langfuse'
    ],
    pipelineRole: 'RAG, vectores, observabilidad y núcleo del Campus Frameworks de IA'
  },
  {
    step: null,
    codeNumber: 'LC',
    isCampusFramework: true,
    id: 'campus-langchain',
    groupName: 'Campus Frameworks de IA',
    code: 'FW // LANGCHAIN',
    shortName: 'LangChain',
    displayName: 'LangChain',
    signTitle: 'LANGCHAIN',
    roofTitle: 'LANGCHAIN',
    name: 'LangChain',
    subtitle: 'Componentes, prompts, modelos e interfaces estándar de agentes (solo texto)',
    category: 'Campus Frameworks de IA',
    color: '#a78bfa',
    accentHex: 0xa78bfa,
    position: { x: 980, y: 0, z: 455 },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Prompts', 'Modelos LLM', 'Cadenas', 'Salida estructurada'],
    flowText: 'Prompts → Modelos LLM → Cadenas → Salida estructurada',
    cameraOffset: { x: 845, y: 65, z: 455 },
    lookAtOffset: { x: 980, y: 23, z: 455 },
    interiorCameraOffset: { x: 940, y: 22, z: 455 },
    interiorLookAtOffset: { x: 1000, y: 22, z: 455 },
    machinery: [
      'Hangar propio en (+980, +455 m), tamaño normal 132 × 81.8 × 46 m',
      'Capa base de componentes, plantillas e interfaz común de modelos (sin logos oficiales)'
    ],
    pipelineRole: 'componentes, prompts e interfaz de modelos'
  },
  {
    step: null,
    codeNumber: 'LG',
    isCampusFramework: true,
    id: 'campus-langgraph',
    groupName: 'Campus Frameworks de IA',
    code: 'FW // LANGGRAPH',
    shortName: 'LangGraph',
    displayName: 'LangGraph',
    signTitle: 'LANGGRAPH',
    roofTitle: 'LANGGRAPH',
    name: 'LangGraph',
    subtitle: 'Grafos de estado, nodos, memoria de corto plazo y control de flujo de agentes',
    category: 'Campus Frameworks de IA',
    color: '#818cf8',
    accentHex: 0x818cf8,
    position: { x: 980, y: 0, z: 595 },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Estado', 'Nodos', 'Aristas condicionales', 'Checkpoints'],
    flowText: 'Estado → Nodos → Aristas condicionales → Checkpoints',
    cameraOffset: { x: 845, y: 65, z: 595 },
    lookAtOffset: { x: 980, y: 23, z: 595 },
    interiorCameraOffset: { x: 940, y: 22, z: 595 },
    interiorLookAtOffset: { x: 1000, y: 22, z: 595 },
    machinery: [
      'Hangar propio en (+980, +595 m), tamaño normal 132 × 81.8 × 46 m',
      'Orquestación de grafos dirigidos, ciclos y checkpointing de estado'
    ],
    pipelineRole: 'orquestación de grafos y flujo de estado de agentes'
  },
  {
    step: null,
    codeNumber: 'LS',
    isCampusFramework: true,
    id: 'campus-langsmith',
    groupName: 'Campus Frameworks de IA',
    code: 'FW // LANGSMITH',
    shortName: 'LangSmith',
    displayName: 'LangSmith',
    signTitle: 'LANGSMITH',
    roofTitle: 'LANGSMITH',
    name: 'LangSmith',
    subtitle: 'Trazabilidad, evaluación automática de prompts y depuración de corridas',
    category: 'Campus Frameworks de IA',
    color: '#c084fc',
    accentHex: 0xc084fc,
    position: { x: 1150, y: 0, z: 455 },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Captura de traza', 'Árbol de llamadas', 'Evals', 'Comparativa'],
    flowText: 'Captura de traza → Árbol de llamadas → Evals → Comparativa',
    cameraOffset: { x: 1015, y: 65, z: 455 },
    lookAtOffset: { x: 1150, y: 23, z: 455 },
    interiorCameraOffset: { x: 1110, y: 22, z: 455 },
    interiorLookAtOffset: { x: 1170, y: 22, z: 455 },
    machinery: [
      'Hangar propio en (+1150, +455 m), tamaño normal 132 × 81.8 × 46 m',
      'Observabilidad, inspección de spans y evaluación de calidad'
    ],
    pipelineRole: 'trazas, depuración y evaluación de agentes'
  },
  {
    step: null,
    codeNumber: 'LF',
    isCampusFramework: true,
    id: 'campus-langfuse',
    groupName: 'Campus Frameworks de IA',
    code: 'FW // LANGFUSE',
    shortName: 'Langfuse',
    displayName: 'Langfuse',
    signTitle: 'LANGFUSE',
    roofTitle: 'LANGFUSE',
    name: 'Langfuse',
    subtitle: 'Observabilidad abierta de LLMs, métricas de costo/latencia y trazas de producción',
    category: 'Campus Frameworks de IA',
    color: '#67e8f9',
    accentHex: 0x67e8f9,
    position: { x: 1150, y: 0, z: 595 },
    dimensions: { width: HANGAR_W, height: HANGAR_H, depth: HANGAR_D },
    minorNavesRow: [],
    flowSteps: ['Telemetría LLM', 'Latencia y tokens', 'Scores', 'Mejora continua'],
    flowText: 'Telemetría LLM → Latencia y tokens → Scores → Mejora continua',
    cameraOffset: { x: 1015, y: 65, z: 595 },
    lookAtOffset: { x: 1150, y: 23, z: 595 },
    interiorCameraOffset: { x: 1110, y: 22, z: 595 },
    interiorLookAtOffset: { x: 1170, y: 22, z: 595 },
    machinery: [
      'Hangar propio en (+1150, +595 m), tamaño normal 132 × 81.8 × 46 m',
      'Telemetría abierta de LLMOps, consumo por modelo y puntuación de corridas'
    ],
    pipelineRole: 'observabilidad abierta LLMOps, tokens y costos'
  },

  // =========================================================================
  // SEDE CENTRAL DEVMINUS EN (0, 0) · 120 × 120 × 770 M · 140 PISOS / 13 DEPTOS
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
    subtitle: 'Prisma constante 120 × 120 m, 770 m, muro cortina cristalino (140 pisos estáticos en 13 departamentos, 12 pisos técnicos de transición)',
    category: 'Sede Central · Azul DevMinus #4b8dff',
    color: '#4b8dff',
    accentHex: 0x4b8dff,
    position: { x: 0, y: 0, z: 0 },
    dimensions: { width: 120, height: 770, depth: 120 },
    cameraOffset: { x: 220, y: 315, z: 850 },
    lookAtOffset: { x: 0, y: 310, z: 0 },
    interiorCameraOffset: { x: 45, y: 175, z: 245 },
    interiorLookAtOffset: { x: 0, y: 185, z: 0 },
    machinery: [
      'Huella prismática constante 120 × 120 m hasta los 590 m (sin angostarse), corona discreta y aguja hasta 770 m',
      '140 pisos reales estáticos con InstancedMesh: 128 pisos de oficinas (3,94 m) + 12 pisos de transición retranqueados con persianas (7,10 m)',
      'Núcleo central opaco (36 × 36 m), cielo raso iluminado por departamento y letrero interactivo en AI Engineering y LLMOps (P105–P125)'
    ],
    pipelineRole: 'la sede central (120×120×770 m) con 140 pisos y 13 departamentos estáticos'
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
    position: { x: -LAB_X, y: 0, z: Z_LAB_BACK },
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -520, y: 95, z: Z_LAB_BACK },
    lookAtOffset: { x: -LAB_X + 35, y: 54, z: Z_LAB_BACK },
    interiorCameraOffset: { x: -670, y: 185, z: Z_LAB_BACK + 180 },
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
    position: { x: -LAB_X, y: 0, z: Z_LAB_MID },
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -520, y: 95, z: Z_LAB_MID },
    lookAtOffset: { x: -LAB_X + 35, y: 54, z: Z_LAB_MID },
    interiorCameraOffset: { x: -670, y: 185, z: Z_LAB_MID + 180 },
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
    position: { x: -LAB_X, y: 0, z: Z_LAB_FRONT },
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: -520, y: 95, z: Z_LAB_FRONT },
    lookAtOffset: { x: -LAB_X + 35, y: 54, z: Z_LAB_FRONT },
    interiorCameraOffset: { x: -670, y: 185, z: Z_LAB_FRONT + 180 },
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
    position: { x: LAB_X, y: 0, z: Z_LAB_BACK },
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: 520, y: 95, z: Z_LAB_BACK },
    lookAtOffset: { x: LAB_X - 35, y: 54, z: Z_LAB_BACK },
    interiorCameraOffset: { x: 670, y: 185, z: Z_LAB_BACK + 180 },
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
    position: { x: LAB_X, y: 0, z: Z_LAB_MID },
    dimensions: { width: LAB_W, height: LAB_H, depth: LAB_D },
    cameraOffset: { x: 520, y: 95, z: Z_LAB_MID },
    lookAtOffset: { x: LAB_X - 35, y: 54, z: Z_LAB_MID },
    interiorCameraOffset: { x: 670, y: 185, z: Z_LAB_MID + 180 },
    interiorLookAtOffset: { x: LAB_X, y: 60, z: Z_LAB_MID },
    machinery: [
      `Fábrica en X = +5.6 U (+${LAB_X.toFixed(2)} m), Z = +${Z_LAB_MID} m`,
      'Techo en diente de sierra, chimenea y franja dorada Binance (#e0ae27)',
      'Al sur queda el Campus independiente de Frameworks de IA (+590..+1145)'
    ],
    pipelineRole: 'planta Binance sin robot (92 m)'
  }
];
