/**
 * ============================================================================
 * CONCEPTO 3: THE SOVEREIGN CYBER-FOUNDRY, GIANT AI ROBOT (LLMs) & HARNESS
 * ============================================================================
 * - Incluye el ROBOT GIGANTE (Agente de IA, cuya altura sale de la constante
 *   única GIANT_ROBOT_HEIGHT_M) coronado por un CEREBRO 3D
 *   hiperdetallado con su letrero "LLMs".
 * - Vinculado físicamente mediante un colosal ARNÉS mecatrónico y energético
 *   con el imponente HANGAR CENTRAL "HARNESS", el cual distribuye el arnés a
 *   todos los agentes del proyecto.
 */

export const GIANT_ROBOT_HEIGHT_M = 340;

export const HARDWARE_PROFILE_3 = {
  targetSystem: 'ASUS TUF Gaming A15 (AMD Ryzen 7 + NVIDIA RTX 3050)',
  maxGpuBudgetPercent: 55,
  targetGpuLoadRange: [50, 54],
  maxPixelRatio: 1.5,
  shadowMapSize: 4096,
  bloomEnabled: true,
  targetFps: 60
};

export const PIPELINE_STAGES_3 = [
  {
    step: 1,
    id: 'hangar-inventarios',
    code: 'SEC-01 // GIT-INVENTORY',
    shortName: '01. Hangar Inventarios',
    signTitle: 'INVENTARIOS',
    name: 'Mega-Hangar Autónomo de Inventarios & Repositorios',
    subtitle: 'Acceso Sur/Oeste: Git Monorepos, Paquetes Crudos & Bóveda Criptográfica',
    category: 'Ingesta de Repositorios',
    color: '#38bdf8',
    accentHex: 0x38bdf8,
    position: { x: -1900, y: 0, z: -30 },
    dimensions: { width: 135, height: 38, depth: 115 },
    cameraOffset: { x: -2095, y: 34, z: -30 },
    lookAtOffset: { x: -1900, y: 26, z: -30 },
    interiorCameraOffset: { x: -1975, y: 22, z: -30 },
    metrics: {
      throughput: '3,400 commits/h',
      capacity: '160,000 Contenedores Git',
      latency: '2.1 ms Bóveda Aislada',
      activeWorkers: '32 AGVs Pesados'
    },
    architectureSpec: 'Hangar autónomo con pórticos de acero estructural acabado en gunmetal oscuro, letrero luminoso frontal de 75m de ancho y explanada logística propia.',
    machinery: [
      'Torres AS/RS de alta densidad con celdas indexadas por commit SHA-256',
      'Puente Grúa Magnético doble en acero corten oscuro despachando monorrieles',
      'Pórtico de Verificación de Integridad Git en la salida hacia la espina central'
    ],
    pipelineRole: 'Ingesta inicial aislada: recepciona monorrepositorios, valida hashes y lanza artefactos hacia la red del complejo.'
  },
  {
    step: 2,
    id: 'bodega-supabase',
    code: 'SEC-02 // SUPABASE DB',
    shortName: '02. Bastión Supabase',
    signTitle: 'SUPABASE',
    name: 'Bastión Independiente Supabase (PostgreSQL Silos)',
    subtitle: 'Ala Izquierda Nivel 1: Auth JWT, Políticas RLS, pgvector & Replicación',
    category: 'Bases de Datos & Persistencia',
    color: '#10b981',
    accentHex: 0x10b981,
    position: { x: -1220, y: 0, z: -820 },
    dimensions: { width: 125, height: 35, depth: 105 },
    cameraOffset: { x: -1405, y: 32, z: -820 },
    lookAtOffset: { x: -1220, y: 24, z: -820 },
    interiorCameraOffset: { x: -1290, y: 20, z: -820 },
    metrics: {
      throughput: '210,000 QPS (PostgreSQL)',
      capacity: '24 Silos Presurizados PB',
      latency: '1.1 ms Supavisor Pool',
      activeWorkers: 'Clúster Autónomo RLS'
    },
    architectureSpec: 'Complejo fortificado en titanio negro y cerchas de bronce con 10 silos verticales iluminados en verde esmeralda (#10B981) y gran letrero corporativo frontal.',
    machinery: [
      '10 Silos Cilíndricos de Alta Densidad para PostgreSQL y almacenamiento vectorial',
      'Cámara de Encriptación Row-Level Security (RLS) con validación por token JWT',
      'Viaducto transversal de 790m que inyecta datos hacia la espina central'
    ],
    pipelineRole: 'Gobierna toda la persistencia relacional, seguridad de filas y almacenamiento vectorial en aislamiento.'
  },
  {
    step: 3,
    id: 'bodega-rag',
    code: 'SEC-03 // RAG VECTORS',
    shortName: '03. Complejo RAG',
    signTitle: 'BODEGA RAG',
    name: 'Complejo Autónomo RAG (Vector & Chunking Plant)',
    subtitle: 'Ala Derecha Nivel 1: Trituración Documental, Embeddings & Hipercubo HNSW',
    category: 'Conocimiento & Vectores',
    color: '#a855f7',
    accentHex: 0xa855f7,
    position: { x: -1220, y: 0, z: 760 },
    dimensions: { width: 125, height: 35, depth: 105 },
    cameraOffset: { x: -1405, y: 32, z: 760 },
    lookAtOffset: { x: -1220, y: 24, z: 760 },
    interiorCameraOffset: { x: -1290, y: 20, z: 760 },
    metrics: {
      throughput: '36,000 Docs/min',
      capacity: 'Espacio Vectorial 3072-D',
      latency: '3.6 ms HNSW Cosine',
      activeWorkers: '16 Aceleradores Tensoriales'
    },
    architectureSpec: 'Nave monolítica prismática en gunmetal con ventanas de cristal obsidiana, pórtico frontal iluminado en púrpura neón y atrio central para el hipercubo de embeddings.',
    machinery: [
      'Molinos de Fraccionamiento Semántico (Chunking) con clasificadores sintácticos',
      'Túnel Acelerador de Embeddings de alta tasa de transferencia',
      'Hipercubo Holográfico HNSW rotatorio proyectando mapas semánticos en tiempo real'
    ],
    pipelineRole: 'Transforma documentación no estructurada en vectores optimizados e inyecta contexto verificado hacia los agentes.'
  },
  {
    step: 4,
    id: 'bodega-tools',
    code: 'SEC-04 // MCP TOOLS',
    shortName: '04. Factoría Tools MCP',
    signTitle: 'TOOLS & MCP',
    name: 'Factoría Independiente de Tools & Conectores MCP',
    subtitle: 'Ala Izquierda Nivel 2: Function Calling, Brazos KUKA CAD/CAM & Sandboxes',
    category: 'Acción & Herramientas',
    color: '#f59e0b',
    accentHex: 0xf59e0b,
    position: { x: -540, y: 0, z: -820 },
    dimensions: { width: 125, height: 35, depth: 105 },
    cameraOffset: { x: -725, y: 32, z: -820 },
    lookAtOffset: { x: -540, y: 24, z: -820 },
    interiorCameraOffset: { x: -610, y: 20, z: -820 },
    metrics: {
      throughput: '8,400 Tools/min',
      capacity: '380 Servidores MCP Activos',
      latency: '6.5 ms Sandbox RPC',
      activeWorkers: '8 Brazos Robóticos KUKA'
    },
    architectureSpec: 'Nave de manufactura mecatrónica en acero carbón oscuro con 8 celdas robotizadas en ámbar industrial, letrero luminoso frontal y bahías de pruebas MCP.',
    machinery: [
      '8 Brazos Robóticos Articulados de 6 ejes forjando conectores de terminal, Git y APIs',
      'Batería de Sandboxes en contenedores blindados para ejecución segura de código',
      'Probador Categórico de Esquemas JSON / Zod con feedback instantáneo'
    ],
    pipelineRole: 'Forja y certifica las herramientas ejecutables del mundo real para los agentes autónomos.'
  },
  {
    step: 5,
    id: 'bodega-frameworks',
    code: 'SEC-05 // LANGCHAIN & SMITH',
    shortName: '05. Complejo Frameworks',
    signTitle: 'FRAMEWORKS',
    name: 'Complejo Frameworks (LangChain & LangSmith)',
    subtitle: 'Ala Derecha Nivel 2: Grafos Cíclicos LangGraph & Observatorio LangSmith',
    category: 'Arquitectura & Trazas',
    color: '#06b6d4',
    accentHex: 0x06b6d4,
    position: { x: -540, y: 0, z: 760 },
    dimensions: { width: 130, height: 36, depth: 110 },
    cameraOffset: { x: -730, y: 33, z: 760 },
    lookAtOffset: { x: -540, y: 25, z: 760 },
    interiorCameraOffset: { x: -615, y: 21, z: 760 },
    metrics: {
      throughput: '32,000 Traces/min',
      capacity: '144 Grafos Multi-Agente',
      latency: '1.3 ms Overhead',
      activeWorkers: 'Observatorio LangSmith'
    },
    architectureSpec: 'Pabellón escultórico con domo geodésico oscuro de titanio y cristal cobalto para LangSmith, taller de grafos LangGraph y letrero frontal cian de alta visibilidad.',
    machinery: [
      'Matriz de Ensamblaje de Grafos Dirigidos con nodos reflexivos y memoria persistente',
      'Domo de Observabilidad LangSmith que renderiza tokens, latencias y árboles de llamadas',
      'Puente de Acoplamiento Multi-Agente (Arquitectura Jerárquica)'
    ],
    pipelineRole: 'Estructura la mente y lógica de toma de decisiones de los agentes y registra cada milisegundo de ejecución.'
  },
  {
    step: 6,
    id: 'bodega-harness',
    code: 'SEC-06 // HARNESS & GIANT AI AGENT (LLMs)',
    shortName: '06. Hangar HARNESS + Robot IA',
    signTitle: 'HARNESS',
    name: `Mega-Hangar HARNESS + Robot Gigante IA (${GIANT_ROBOT_HEIGHT_M}m) & Cerebro LLMs`,
    subtitle: 'Catedral de Acoplamiento Agéntico: Arnés Central compartido con todos los Agentes + Coloso IA con Cerebro 3D LLMs',
    category: 'Arnés Central & Agente Coloso LLMs',
    color: '#ec4899',
    accentHex: 0xec4899,
    // Ubicado en la gran explanada junto a la Torre DevMinus
    position: { x: 1320, y: 0, z: 460 },
    dimensions: { width: 210, height: 68, depth: 175 },
    cameraOffset: { x: 760, y: 185, z: 420 },
    lookAtOffset: { x: 1240, y: 165, z: 420 },
    interiorCameraOffset: { x: 1180, y: 42, z: 460 },
    metrics: {
      throughput: 'Arnés Maestro Global',
      capacity: `Robot IA ${GIANT_ROBOT_HEIGHT_M}m + Cerebro LLMs`,
      latency: '0.8 ms Neural Sync',
      activeWorkers: 'Conexión a todos los Agentes'
    },
    architectureSpec: `Catedral industrial imponente de 210m x 175m con letrero monumental "HARNESS", vinculada mediante un arnés mecatrónico dorsal de 310 metros de altura a un Robot Gigante de Inteligencia Artificial (${GIANT_ROBOT_HEIGHT_M}m) coronado por un Cerebro 3D detallado con letrero "LLMs".`,
    machinery: [
      `Robot Humanoide Gigante de IA (${GIANT_ROBOT_HEIGHT_M}m de altura) con núcleo torácico y articulaciones hidráulicas`,
      'Cerebro 3D Hiperdetallado sobre la cabeza del robot con hemisferios, sinapsis pulsantes y letrero "LLMs"',
      'Arnés Estructural y Energético Gigante que conecta la espalda del Robot con el Hangar HARNESS y distribuye el arnés a todos los agentes del proyecto'
    ],
    pipelineRole: 'Centro neurálgico donde el Cerebro LLMs y el Agente Gigante se acoplan al Arnés Maestro (HARNESS) que alimenta y coordina a todos los agentes del proyecto.'
  },
  {
    step: 7,
    id: 'bodega-guardrails',
    code: 'SEC-07 // GUARDRAILS QA',
    shortName: '07. Ciudadela Guardrails',
    signTitle: 'GUARDRAILS',
    name: 'Ciudadela Guardrails (Aduana de Seguridad Láser)',
    subtitle: 'Ala Derecha Nivel 3: Escáner Anti-Alucinación, PII Shield & Filtro de Inyección',
    category: 'Seguridad & Certificación',
    color: '#ef4444',
    accentHex: 0xef4444,
    position: { x: 140, y: 0, z: 760 },
    dimensions: { width: 125, height: 36, depth: 105 },
    cameraOffset: { x: -45, y: 33, z: 760 },
    lookAtOffset: { x: 140, y: 25, z: 760 },
    interiorCameraOffset: { x: 70, y: 21, z: 760 },
    metrics: {
      throughput: '100% Inspección en Línea',
      capacity: '0 Fugas / Cero Vulnerabilidades',
      latency: '2.4 ms Barrido Láser',
      activeWorkers: '32 Sensores Ópticos'
    },
    architectureSpec: 'Bastión blindado en acero corten negro y hormigón de alta densidad, con esclusas dobles, pórticos láser rojos (#EF4444) y letrero de advertencia frontal.',
    machinery: [
      'Pórticos de Barrido Láser Volumétrico para interceptación de inyecciones de prompt y alucinaciones',
      'Unidad de Descontaminación PII y redacción automática de secretos corporativos',
      'Cámara de Certificación Criptográfica antes de autorizar el despacho a la Planta'
    ],
    pipelineRole: 'Aduana crítica: ningún agente o servicio pasa a la Planta de Producción sin certificación de seguridad absoluta.'
  },
  {
    step: 8,
    id: 'planta-produccion',
    code: 'SEC-08 // FULLSTACK PLANT',
    shortName: '08. Planta Full-Stack',
    signTitle: 'PRODUCCIÓN',
    name: 'Planta Central de Manufactura Full-Stack',
    subtitle: 'Convergencia Central: Frontend 3D, Backend Distribuido, Bases de Datos & Agentes IA',
    category: 'Manufactura Full-Stack & CI/CD',
    color: '#eab308',
    accentHex: 0xeab308,
    position: { x: 820, y: 0, z: -30 },
    dimensions: { width: 175, height: 46, depth: 185 },
    cameraOffset: { x: 590, y: 42, z: -30 },
    lookAtOffset: { x: 820, y: 30, z: -30 },
    interiorCameraOffset: { x: 730, y: 26, z: -30 },
    metrics: {
      throughput: '640 Builds Full-Stack/h',
      capacity: '4 Líneas Masivas Paralelas',
      latency: 'Zero-Downtime Deploy',
      activeWorkers: '64 Celdas de Integración'
    },
    architectureSpec: 'Colosal nave industrial de 175m x 185m con cubierta en diente de sierra (Sawtooth), letrero monumental dorado en el pórtico frontal y 4 líneas maestras de ensamble.',
    machinery: [
      'Línea Maestra 1 (Frontend UI): Compilación de interfaces 3D, micro-frontends y experiencias WebGL',
      'Línea Maestra 2 (Backend APIs): Clústeres de microservicios distribuidos y tuberías de eventos',
      'Línea Maestra 3 (Database): Integración de esquemas Supabase y cachés globales de baja latencia',
      'Línea Maestra 4 (AI Integration): Empaque final de agentes certificados en contenedores rumbo a la Torre DevMinus'
    ],
    pipelineRole: 'Funde todas las capas del producto en una sola solución Full-Stack lista para producción y la envía a la Torre DevMinus.'
  },
  {
    step: 9,
    id: 'rascacielos-corporativo',
    code: 'HQ-09 // TORRE DEVMINUS 770M',
    shortName: '09. Torre DevMinus',
    signTitle: 'DEVMINUS',
    name: 'Torre DevMinus',
    subtitle: 'Cúspide Norte/Este: 590 m de cuerpo, aguja hasta 770 m y helipuerto a 547 m',
    category: 'Sede Corporativa & Producción Mundial',
    color: '#22d3ee',
    accentHex: 0x22d3ee,
    position: { x: 1500, y: 0, z: -30 },
    dimensions: { width: 92, height: 492, depth: 92 },
    cameraOffset: { x: 1120, y: 165, z: -30 },
    lookAtOffset: { x: 1500, y: 150, z: -30 },
    interiorCameraOffset: { x: 1410, y: 496, z: -30 },
    metrics: {
      throughput: '99.9999% SLA Global',
      capacity: '770 m total (590 m cuerpo) + Helipuerto (547 m)',
      latency: 'Edge CDN Red Mundial',
      activeWorkers: 'Helicóptero Biturbina Activo'
    },
    architectureSpec: 'Torre DevMinus de 770 m en total (590 m de cuerpo y una aguja hasta los 770 m) sobre una explanada privada de 260 m. Cuenta con letrero corporativo DEVMINUS iluminado en el pórtico y en la corona, ascensor magnético exterior y helipuerto a 547 m.',
    machinery: [
      'Centro de Mando de Misión (NOC) con vista panorámica total de 360° al horizonte de Dubái',
      'Elevador Magnético Exterior que asciende por la fachada oeste recorriendo los 590 m del cuerpo',
      'Helipuerto Certificado H1 a 547 m con balizas LED perimetrales y Helicóptero Ejecutivo DevMinus activo'
    ],
    pipelineRole: 'Cúspide de la compañía: recibe el release verificado, aprueba el paso a producción global y despega el Helicóptero Ejecutivo.'
  }
];
