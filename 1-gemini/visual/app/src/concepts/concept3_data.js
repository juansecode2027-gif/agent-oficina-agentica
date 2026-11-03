/**
 * ============================================================================
 * CONCEPTO 3: DISPOSICIÓN EN HERRADURA (U ABIERTA AL SUR), TORRE DEVMINUS (770M),
 *             PLAZA CENTRAL (300M RADIO) Y ROBOT GIGANTE IA (LLMs) + HARNESS
 * ============================================================================
 * - La Torre DevMinus (770 m total: 590 m de cuerpo y aguja hasta 770 m; helipuerto a 547 m)
 *   queda al fondo de la U en (0, -560), dentro de una laguna turquesa circular de 200 m de radio.
 * - Los ocho hangares forman los dos brazos de la U (cuatro por lado), mirando hacia la plaza central (0, 0).
 * - El Robot Gigante IA (altura definida por la constante única GIANT_ROBOT_HEIGHT_M)
 *   se ubica en (+400, -180), del lado interior de la U junto a su Hangar HARNESS (+560, -220),
 *   mirando hacia la plaza central sin tapar la torre desde la entrada sur.
 * - Tres grupos cromáticos + Torre:
 *   · Operación (01, 04, 08): ámbar #f59e0b
 *   · Datos (02, 03): cian #06b6d4
 *   · Inteligencia (05, 06, 07): violeta #a855f7
 *   · Torre (09): dorado #d9a521
 */

export const GIANT_ROBOT_HEIGHT_M = 340;

export const PIPELINE_STAGES_3 = [
  {
    step: 1,
    id: 'hangar-inventarios',
    groupName: 'Operación',
    code: 'SEC-01 // INVENTARIOS',
    shortName: '01. Inventarios',
    displayName: 'Inventarios',
    signTitle: 'INVENTARIOS',
    name: '01. Hangar de Inventarios',
    subtitle: 'Brazo Oeste (Entrada Sur): Git Monorepos, Paquetes Crudos & Bóveda Criptográfica',
    category: 'Operación · Ingesta de Repositorios',
    color: '#f59e0b',
    accentHex: 0xf59e0b,
    position: { x: -560, y: 0, z: 380 },
    dimensions: { width: 130, height: 38, depth: 110 },
    cameraOffset: { x: -403, y: 36, z: 273 },
    lookAtOffset: { x: -560, y: 24, z: 380 },
    interiorCameraOffset: { x: -498, y: 22, z: 338 },
    architectureSpec: 'Hangar del grupo Operación (#f59e0b) de 38 m de altura situado en el inicio del brazo izquierdo de la herradura (-560, +380), con su fachada principal orientada hacia la plaza central.',
    machinery: [
      'Torres AS/RS de alta densidad con celdas indexadas por commit SHA-256',
      'Puente Grúa Magnético doble en acero corten oscuro despachando monorrieles',
      'Pórtico de Verificación de Integridad Git conectado a la calle interior de la U'
    ],
    pipelineRole: 'recibe y clasifica los repositorios'
  },
  {
    step: 2,
    id: 'bodega-supabase',
    groupName: 'Datos',
    code: 'SEC-02 // SUPABASE',
    shortName: '02. Supabase',
    displayName: 'Supabase',
    signTitle: 'SUPABASE',
    name: '02. Bastión Supabase',
    subtitle: 'Brazo Oeste: Clústeres PostgreSQL, Auth JWT, Políticas RLS & pgvector',
    category: 'Datos · Bases de Datos & Persistencia',
    color: '#06b6d4',
    accentHex: 0x06b6d4,
    position: { x: -600, y: 0, z: 80 },
    dimensions: { width: 125, height: 36, depth: 105 },
    cameraOffset: { x: -417, y: 34, z: 56 },
    lookAtOffset: { x: -600, y: 24, z: 80 },
    interiorCameraOffset: { x: -526, y: 20, z: 70 },
    architectureSpec: 'Hangar del grupo Datos (#06b6d4) de 36 m de altura en (-600, +80), con bóvedas cilíndricas verticales PostgreSQL y pórtico frontal orientado hacia la plaza central de travertino.',
    machinery: [
      '10 Bóvedas Cilíndricas de Alta Densidad para PostgreSQL y almacenamiento vectorial',
      'Cámara de Encriptación Row-Level Security (RLS) con validación por token JWT',
      'Conexión directa al recorrido interior de la herradura rumbo al Complejo RAG'
    ],
    pipelineRole: 'bases de datos, autenticación y permisos'
  },
  {
    step: 3,
    id: 'bodega-rag',
    groupName: 'Datos',
    code: 'SEC-03 // RAG',
    shortName: '03. RAG',
    displayName: 'RAG',
    signTitle: 'RAG',
    name: '03. Complejo RAG',
    subtitle: 'Brazo Oeste: Trituración Documental, Embeddings & Hipercubo HNSW',
    category: 'Datos · Conocimiento & Vectores',
    color: '#06b6d4',
    accentHex: 0x06b6d4,
    position: { x: -560, y: 0, z: -220 },
    dimensions: { width: 125, height: 36, depth: 105 },
    cameraOffset: { x: -388, y: 34, z: -152 },
    lookAtOffset: { x: -560, y: 24, z: -220 },
    interiorCameraOffset: { x: -488, y: 20, z: -193 },
    architectureSpec: 'Hangar del grupo Datos (#06b6d4) de 36 m de altura en (-560, -220), con túnel ciclotrónico de embeddings, hipercubo HNSW y fachada mirando a la plaza central.',
    machinery: [
      'Molinos de Fraccionamiento Semántico (Chunking) con clasificadores sintácticos',
      'Túnel Acelerador de Embeddings para indexación documental',
      'Hipercubo Holográfico HNSW rotatorio proyectando mapas semánticos en tiempo real'
    ],
    pipelineRole: 'conocimiento e indexación para los agentes'
  },
  {
    step: 4,
    id: 'bodega-tools',
    groupName: 'Operación',
    code: 'SEC-04 // TOOLS MCP',
    shortName: '04. Tools MCP',
    displayName: 'Tools MCP',
    signTitle: 'TOOLS MCP',
    name: '04. Factoría Tools MCP',
    subtitle: 'Curva Noroeste: Function Calling, Brazos KUKA CAD/CAM & Sandboxes',
    category: 'Operación · Acción & Herramientas',
    color: '#f59e0b',
    accentHex: 0xf59e0b,
    position: { x: -360, y: 0, z: -470 },
    dimensions: { width: 125, height: 36, depth: 105 },
    cameraOffset: { x: -248, y: 34, z: -323 },
    lookAtOffset: { x: -360, y: 24, z: -470 },
    interiorCameraOffset: { x: -314, y: 20, z: -410 },
    architectureSpec: 'Hangar del grupo Operación (#f59e0b) de 36 m de altura en (-360, -470), flanqueando por el oeste la laguna de la Torre DevMinus y mirando hacia la plaza central.',
    machinery: [
      '8 Brazos Robóticos Articulados de 6 ejes forjando conectores de terminal, Git y APIs',
      'Batería de Sandboxes en contenedores blindados para ejecución segura de código',
      'Probador Categórico de Esquemas JSON / Zod con validación estructural'
    ],
    pipelineRole: 'herramientas y conexiones con servicios externos'
  },
  {
    step: 5,
    id: 'bodega-frameworks',
    groupName: 'Inteligencia',
    code: 'SEC-05 // FRAMEWORKS',
    shortName: '05. Frameworks',
    displayName: 'Frameworks',
    signTitle: 'FRAMEWORKS',
    name: '05. Complejo Frameworks',
    subtitle: 'Curva Noreste: Grafos Cíclicos LangGraph & Observatorio LangSmith',
    category: 'Inteligencia · Arquitectura & Trazas',
    color: '#a855f7',
    accentHex: 0xa855f7,
    position: { x: 360, y: 0, z: -470 },
    dimensions: { width: 125, height: 38, depth: 105 },
    cameraOffset: { x: 248, y: 35, z: -323 },
    lookAtOffset: { x: 360, y: 25, z: -470 },
    interiorCameraOffset: { x: 314, y: 21, z: -470 + 60 },
    architectureSpec: 'Hangar del grupo Inteligencia (#a855f7) de 38 m de altura en (+360, -470), con domo geodésico LangSmith, planetario de grafos LangGraph y frente orientado a la plaza central.',
    machinery: [
      'Matriz de Ensamblaje de Grafos Dirigidos con nodos reflexivos y memoria persistente',
      'Domo de Observabilidad LangSmith que visualiza árboles de ejecución de agentes',
      'Puente de Acoplamiento Multi-Agente hacia el Hangar HARNESS'
    ],
    pipelineRole: 'marcos de trabajo de agentes'
  },
  {
    step: 6,
    id: 'bodega-harness',
    groupName: 'Inteligencia',
    code: 'SEC-06 // HARNESS',
    shortName: '06. HARNESS',
    displayName: 'HARNESS',
    signTitle: 'HARNESS',
    name: `06. Hangar HARNESS + Robot Gigante IA (${GIANT_ROBOT_HEIGHT_M}m)`,
    subtitle: 'Brazo Este: Hangar HARNESS en (+560, -220) + Robot Gigante IA en (+400, -180) mirando a la plaza',
    category: 'Inteligencia · Arnés Central & Agente Coloso LLMs',
    color: '#a855f7',
    accentHex: 0xa855f7,
    position: { x: 560, y: 0, z: -220 },
    dimensions: { width: 185, height: 76, depth: 150 },
    cameraOffset: { x: 65, y: 175, z: 45 },
    lookAtOffset: { x: 450, y: 155, z: -195 },
    interiorCameraOffset: { x: 430, y: 44, z: -165 },
    architectureSpec: `Catedral del grupo Inteligencia (#a855f7) de hasta 88 m de coronación en (+560, -220) con letrero monumental "06 HARNESS", unida mediante el arnés mecatrónico dorsal y sus cables al Robot Gigante de IA (${GIANT_ROBOT_HEIGHT_M}m) situado del lado interior de la U en (+400, -180), de pie sobre su base y mirando hacia la plaza central.`,
    machinery: [
      `Robot Humanoide Gigante de IA (${GIANT_ROBOT_HEIGHT_M}m) en (+400, -180) mirando hacia la plaza central`,
      'Cerebro 3D Hiperdetallado sobre la cabeza del robot con hemisferios, sinapsis pulsantes y letrero "LLMs"',
      'Arnés Estructural y Energético que une la espalda del Robot con el Hangar HARNESS (+560, -220)'
    ],
    pipelineRole: 'control de los agentes; aquí está el robot'
  },
  {
    step: 7,
    id: 'bodega-guardrails',
    groupName: 'Inteligencia',
    code: 'SEC-07 // GUARDRAILS',
    shortName: '07. Guardrails',
    displayName: 'Guardrails',
    signTitle: 'GUARDRAILS',
    name: '07. Ciudadela Guardrails',
    subtitle: 'Brazo Este: Escáner Anti-Alucinación, PII Shield & Filtro de Inyección',
    category: 'Inteligencia · Seguridad & Certificación',
    color: '#a855f7',
    accentHex: 0xa855f7,
    position: { x: 600, y: 0, z: 80 },
    dimensions: { width: 125, height: 36, depth: 105 },
    cameraOffset: { x: 417, y: 34, z: 56 },
    lookAtOffset: { x: 600, y: 24, z: 80 },
    interiorCameraOffset: { x: 526, y: 20, z: 70 },
    architectureSpec: 'Bastión del grupo Inteligencia (#a855f7) de 36 m de altura en (+600, +80), con pórticos de barrido láser y fachada orientada hacia la plaza central.',
    machinery: [
      'Pórticos de Barrido Láser Volumétrico para interceptación de inyecciones de prompt y alucinaciones',
      'Unidad de Descontaminación PII y redacción automática de secretos corporativos',
      'Cámara de Certificación Criptográfica previa a la Planta Full-Stack'
    ],
    pipelineRole: 'seguridad, auditoría y límites'
  },
  {
    step: 8,
    id: 'planta-produccion',
    groupName: 'Operación',
    code: 'SEC-08 // PLANTA FULL-STACK',
    shortName: '08. Planta Full-Stack',
    displayName: 'Planta Full-Stack',
    signTitle: 'PLANTA FULL-STACK',
    name: '08. Planta Full-Stack',
    subtitle: 'Brazo Este (Salida Sur): Frontend 3D, Backend Distribuido, Bases de Datos & Agentes IA',
    category: 'Operación · Manufactura Full-Stack & CI/CD',
    color: '#f59e0b',
    accentHex: 0xf59e0b,
    position: { x: 560, y: 0, z: 380 },
    dimensions: { width: 165, height: 46, depth: 170 },
    cameraOffset: { x: 386, y: 42, z: 262 },
    lookAtOffset: { x: 560, y: 30, z: 380 },
    interiorCameraOffset: { x: 486, y: 26, z: 330 },
    architectureSpec: 'Planta del grupo Operación (#f59e0b) de 46 m de altura con cubierta en diente de sierra (Sawtooth) situada en el extremo derecho de la herradura (+560, +380), mirando hacia la plaza central.',
    machinery: [
      'Línea Maestra 1 (Frontend UI): Compilación de interfaces 3D, micro-frontends y experiencias WebGL',
      'Línea Maestra 2 (Backend APIs): Clústeres de microservicios distribuidos y tuberías de eventos',
      'Línea Maestra 3 (Database): Integración de esquemas Supabase y almacenamiento distribuido',
      'Línea Maestra 4 (AI Integration): Empaque final de agentes certificados al cierre del recorrido en U'
    ],
    pipelineRole: 'donde se construye y se entrega'
  },
  {
    step: 9,
    id: 'rascacielos-corporativo',
    groupName: 'Torre',
    code: 'HQ-09 // TORRE DEVMINUS 770M',
    shortName: '09. Torre DevMinus',
    displayName: 'Torre DevMinus',
    signTitle: 'TORRE DEVMINUS',
    name: '09. Torre DevMinus',
    subtitle: 'Fondo Norte de la U (0, -560): 770 m totales (590 m cuerpo + aguja hasta 770 m) y helipuerto a 547 m',
    category: 'Torre · Sede Corporativa & Producción Mundial',
    color: '#d9a521',
    accentHex: 0xd9a521,
    position: { x: 0, y: 0, z: -560 },
    dimensions: { width: 92, height: 770, depth: 92 },
    cameraOffset: { x: 0, y: 220, z: 40 },
    lookAtOffset: { x: 0, y: 260, z: -560 },
    interiorCameraOffset: { x: 0, y: 558, z: -440 },
    architectureSpec: 'Torre DevMinus (#d9a521) en el centro del fondo norte de la U (0, -560), dentro de una laguna turquesa circular de 200 m de radio. Mide 770 m en total (590 m de cuerpo escalonado y aguja arquitectónica hasta los 770 m), con helipuerto a 547 m y letrero DEVMINUS (DEV blanco, MINUS naranja #F26B21) en la fachada sur.',
    machinery: [
      'Centro de Mando de Misión (NOC) con vista panorámica hacia la plaza central y la herradura',
      'Elevador Magnético Exterior que asciende por el cuerpo de 590 m de la torre',
      'Helipuerto Certificado H1 a 547 m con balizas LED perimetrales y Helicóptero Ejecutivo DevMinus activo'
    ],
    pipelineRole: 'la sede, con los departamentos y el helipuerto'
  }
];
