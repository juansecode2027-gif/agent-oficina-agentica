/**
 * ============================================================================
 * DUBAI AGENTIC MEGAFACTORY — CAD/CAM & INDUSTRIAL SPECS (CONCEPTO HÍBRIDO A+B)
 * ============================================================================
 * Eje Longitudinal Industrial de Alta Velocidad emplazado sobre una Isla
 * Logística Artificial en la costa de Dubái, flanqueado por el Burj Khalifa
 * (al Noreste) y el Burj Al Arab (al Suroeste sobre el Golfo Pérsico).
 *
 * Optimizado para ASUS TUF Gaming A15 (AMD Ryzen 7 + NVIDIA RTX 3050 <= 50% GPU)
 */

export const HARDWARE_PROFILE = {
  targetSystem: 'ASUS TUF Gaming A15 (AMD Ryzen 7 + RTX 3050)',
  maxGpuBudgetPercent: 50,
  targetGpuLoadRange: [34, 42],
  maxPixelRatio: 1.25,
  shadowMapSize: 2048,
  targetFps: 60
};

export const PIPELINE_STAGES = [
  {
    step: 1,
    id: 'hangar-inventarios',
    code: 'WH-01 // GIT-INV',
    name: 'Hangar de Inventarios & Repositorios',
    subtitle: 'Git Init, Monorepos, Raw Assets & Artefactos Base',
    category: 'Almacén & Ingesta',
    color: '#38bdf8',
    accentHex: 0x38bdf8,
    position: { x: -165, y: 0, z: 0 },
    dimensions: { width: 46, height: 18, depth: 58 },
    cameraOffset: { x: -165, y: 26, z: 54 },
    interiorCameraOffset: { x: -165, y: 12, z: 22 },
    metrics: {
      throughput: '1,420 commits/h',
      capacity: '48,000 Contenedores Git',
      latency: '4.2 ms',
      activeWorkers: '12 Grúas Puente AGV'
    },
    architectureSpec: 'Nave de gran luz con pórticos de acero estructural A36, racks automatizados de triple altura (16m) y transelevadores robóticos que clasifican ramas main, staging y paquetes npm/PyPI.',
    machinery: [
      'Racks Automatizados AS/RS de 6 niveles con contenedores codificados por rama Git',
      'Puente Grúa Magnético de doble viga para despacho de repositorios hacia la espina central',
      'Escáner de integridad SHA-256 en el pórtico de salida hacia las bodegas de datos'
    ],
    pipelineRole: 'Origen de la cadena: inicializa el repositorio, descarga dependencias base y despacha el código fuente crudo hacia la Espina Central de Manufactura.'
  },
  {
    step: 2,
    id: 'bodega-supabase',
    code: 'WH-02 // SUPABASE-DB',
    name: 'Bodega Supabase',
    subtitle: 'Clusters PostgreSQL, Auth, RLS, Realtime & Storage Silos',
    category: 'Bases de Datos & Persistencia',
    color: '#3ecf8e',
    accentHex: 0x3ecf8e,
    position: { x: -105, y: 0, z: -48 },
    dimensions: { width: 42, height: 16, depth: 36 },
    cameraOffset: { x: -105, y: 24, z: -5 },
    interiorCameraOffset: { x: -105, y: 11, z: -28 },
    metrics: {
      throughput: '85,000 QPS (PostgreSQL)',
      capacity: '16 Silos Presurizados PB',
      latency: '1.8 ms (PgBouncer)',
      activeWorkers: '64 Réplicas Read/Write'
    },
    architectureSpec: 'Nave climatizada de contención de datos con 8 silos cilíndricos verticales iluminados en verde esmeralda (#3ECF8E), colectores de replicación síncrona y bóveda de seguridad Row-Level Security (RLS).',
    machinery: [
      '8 Silos Cilíndricos PostgreSQL de alta densidad con anillos de enfriamiento líquido',
      'Reactor Auth & JWT que firma credenciales criptográficas en tiempo real',
      'Buses ópticos pgvector conectados directamente con la Bodega RAG'
    ],
    pipelineRole: 'Provee el esquema relacional, autenticación, políticas RLS y almacenamiento persistente para el backend y la memoria a largo plazo de los agentes.'
  },
  {
    step: 3,
    id: 'bodega-rag',
    code: 'WH-03 // RAG-VEC',
    name: 'Bodega RAG (Retrieval-Augmented Generation)',
    subtitle: 'Chunking Industrial, Túneles de Embeddings & Índice HNSW',
    category: 'Conocimiento & Vectores',
    color: '#a855f7',
    accentHex: 0xa855f7,
    position: { x: -105, y: 0, z: 48 },
    dimensions: { width: 42, height: 16, depth: 36 },
    cameraOffset: { x: -105, y: 24, z: 92 },
    interiorCameraOffset: { x: -105, y: 11, z: 68 },
    metrics: {
      throughput: '12,500 Docs/min',
      capacity: '1536-dim Vector Matrix',
      latency: '6.4 ms ANN Search',
      activeWorkers: '8 Turbinas de Embeddings'
    },
    architectureSpec: 'Planta de procesamiento semántico con trituradoras mecánicas de documentos (Chunking), cámara de ionización vectorial y matriz cúbica holográfica HNSW de búsqueda por similitud coseno.',
    machinery: [
      'Molino de Fraccionamiento Semántico (Document Chunker) con banda de entrada',
      'Túnel Acelerador de Embeddings que transforma texto en tensores multidimensionales',
      'Cubo Holográfico Vectorial HNSW con nodos suspendidos iluminados por proximidad semántica'
    ],
    pipelineRole: 'Ingesta documentación técnica y bases de conocimiento, las vectoriza e inyecta contexto verificado hacia los Frameworks Agénticos.'
  },
  {
    step: 4,
    id: 'bodega-tools',
    code: 'WH-04 // MCP-TOOLS',
    name: 'Bodega de Tools & Conectores MCP',
    subtitle: 'Brazos Robóticos CAD/CAM, Function Calling, APIs & Webhooks',
    category: 'Acción & Herramientas',
    color: '#f59e0b',
    accentHex: 0xf59e0b,
    position: { x: -45, y: 0, z: -48 },
    dimensions: { width: 42, height: 16, depth: 36 },
    cameraOffset: { x: -45, y: 24, z: -5 },
    interiorCameraOffset: { x: -45, y: 11, z: -28 },
    metrics: {
      throughput: '3,200 Tool Calls/min',
      capacity: '140 Servidores MCP Activos',
      latency: '11.0 ms RPC',
      activeWorkers: '6 Brazos KUKA/CAD-CAM'
    },
    architectureSpec: 'Taller mecatrónico de precisión con celdas robóticas articuladas de 6 ejes, bancos de acoplamiento Model Context Protocol (MCP) y bahías de salida para ejecución de código seguro.',
    machinery: [
      'Brazos Robóticos Articulados amarillos de 6 grados de libertad ensamblando conectores API',
      'Carrusel de Herramientas MCP (Búsqueda Web, SQL, Git, Terminal Sandbox, File I/O)',
      'Banco de calibración JSON Schema para garantizar argumentos tipados sin errores'
    ],
    pipelineRole: 'Equipa a los agentes con herramientas ejecutables del mundo real (APIs, consultas SQL, ejecución de código y automatización).'
  },
  {
    step: 5,
    id: 'bodega-frameworks',
    code: 'WH-05 // LANGCHAIN-SMITH',
    name: 'Bodega Frameworks (LangChain & LangSmith)',
    subtitle: 'Orquestación de Grafos LangGraph + Observabilidad LangSmith',
    category: 'Arquitectura Agéntica',
    color: '#06b6d4',
    accentHex: 0x06b6d4,
    position: { x: -45, y: 0, z: 48 },
    dimensions: { width: 44, height: 17, depth: 38 },
    cameraOffset: { x: -45, y: 25, z: 94 },
    interiorCameraOffset: { x: -45, y: 11, z: 68 },
    metrics: {
      throughput: '9,800 Traces/min (LangSmith)',
      capacity: '48 Grafos Cíclicos Activos',
      latency: '2.1 ms Overhead',
      activeWorkers: '100% Trace Coverage'
    },
    architectureSpec: 'Nave dual dividida en la Línea de Ensamblaje de Grafos (LangChain / LangGraph) y el Laboratorio Acristalado de Telemetría y Evaluación (LangSmith) con anillos de trazabilidad en vivo.',
    machinery: [
      'Mesa de Ensamblaje de Grafos Dirigidos (Nodos de Estado, Aristas Condicionales y Checkpointers)',
      'Domo de Diagnóstico LangSmith que captura cada prompt, token, costo y latencia en tiempo real',
      'Puente de sincronización que une cadenas cognitivas con las herramientas de la Bodega Tools'
    ],
    pipelineRole: 'Estructura la lógica cognitiva de los agentes mediante grafos de estado (LangChain/LangGraph) y audita cada paso con trazabilidad total (LangSmith).'
  },
  {
    step: 6,
    id: 'bodega-harness',
    code: 'WH-06 // AGENT-HARNESS',
    name: 'Bodega Harness (Runtime & Chasis Agéntico)',
    subtitle: 'Bancos de Prueba Dinámicos, Memoria de Contexto & Loop de Ejecución',
    category: 'Runtime & Orquestación',
    color: '#ec4899',
    accentHex: 0xec4899,
    position: { x: 18, y: 0, z: -48 },
    dimensions: { width: 44, height: 17, depth: 36 },
    cameraOffset: { x: 18, y: 24, z: -4 },
    interiorCameraOffset: { x: 18, y: 11, z: -28 },
    metrics: {
      throughput: '640 Agentes Concurrentes',
      capacity: '2M Tokens Context Window',
      latency: '18 ms Loop Tick',
      activeWorkers: '16 Dinamómetros de Agentes'
    },
    architectureSpec: 'Nave de pruebas de alto voltaje tipo banco de motores aeroespaciales, donde el modelo LLM, su memoria, sus tools y su grafo se montan dentro del chasis de ejecución (Agent Harness).',
    machinery: [
      '4 Giroscopios / Dinamómetros de Runtime donde se somete a prueba el bucle Percepción → Razonamiento → Acción',
      'Inyectores de Context Window y compresores automáticos de historial de sesión',
      'Sistema de recuperación ante fallos (Retry, Fallback & Self-Correction Loop)'
    ],
    pipelineRole: 'Encapsula a los agentes en un chasis de ejecución robusto capaz de sostener tareas autónomas de larga duración sin perder el estado.'
  },
  {
    step: 7,
    id: 'bodega-guardrails',
    code: 'WH-07 // GUARDRAILS-QA',
    name: 'Bodega Guardrails (Seguridad & Validación)',
    subtitle: 'Escáneres Láser Anti-Alucinación, PII Redaction & Policy Firewall',
    category: 'Seguridad & Calidad',
    color: '#ef4444',
    accentHex: 0xef4444,
    position: { x: 18, y: 0, z: 48 },
    dimensions: { width: 44, height: 17, depth: 36 },
    cameraOffset: { x: 18, y: 24, z: 94 },
    interiorCameraOffset: { x: 18, y: 11, z: 68 },
    metrics: {
      throughput: '100% Inspección en Línea',
      capacity: '0.00% Fuga de PII / Prompt Inj.',
      latency: '3.5 ms Escaneo Láser',
      activeWorkers: '24 Pórticos Ópticos'
    },
    architectureSpec: 'Búnker blindado de control de calidad con pórticos de barrido láser rojo/ámbar, jaula de Faraday contra inyecciones de prompt y validadores deterministas de salida.',
    machinery: [
      'Túnel de Barrido Láser Volumétrico que inspecciona cada paquete saliente del Harness',
      'Filtro de Contención PII/SecOps que neutraliza credenciales expuestas o salidas fuera de política',
      'Sello de Certificación Criptográfica que autoriza el ingreso a la Planta de Producción Central'
    ],
    pipelineRole: 'Actúa como aduana inquebrantable de calidad y seguridad antes de que cualquier agente o servicio toque la Planta de Producción.'
  },
  {
    step: 8,
    id: 'planta-produccion',
    code: 'FAC-08 // FULLSTACK-PROD',
    name: 'Planta de Producción Central (Full-Stack)',
    subtitle: 'Ensamblaje Final: Frontend UI, Backend APIs, Bases de Datos & Agentes IA',
    category: 'Manufactura Full-Stack & CI/CD',
    color: '#eab308',
    accentHex: 0xeab308,
    position: { x: 88, y: 0, z: 0 },
    dimensions: { width: 64, height: 22, depth: 76 },
    cameraOffset: { x: 88, y: 34, z: 72 },
    interiorCameraOffset: { x: 88, y: 14, z: 28 },
    metrics: {
      throughput: '240 Builds Full-Stack/h',
      capacity: '4 Líneas Paralelas (FE/BE/DB/AI)',
      latency: 'Zero-Downtime CI/CD',
      activeWorkers: '32 Celdas de Integración'
    },
    architectureSpec: 'Megaplanta industrial con cubierta en diente de sierra (Sawtooth Roof) y lucernarios solares. En su interior convergen las 4 líneas maestras: Frontend (React/Three.js/UI), Backend (Node/Python/Go), Bases de Datos (Supabase) y Enjambres de Agentes IA.',
    machinery: [
      'Línea 1 (Frontend): Ensambladora óptica de interfaces, shaders 3D y micro-frontends',
      'Línea 2 (Backend & DB): Turbinas de microservicios, APIs REST/GraphQL y conectores de datos',
      'Línea 3 (AI Agents): Integración de los agentes certificados por Guardrails dentro del producto',
      'Empacadora Contenerizada Docker/Kubernetes que envía el release final por el puente aéreo hacia la Torre DevMinus'
    ],
    pipelineRole: 'Funde el Frontend, Backend, Base de Datos y Agentes IA en un único producto Full-Stack compilado, probado y empaquetado para producción.'
  },
  {
    step: 9,
    id: 'rascacielos-corporativo',
    code: 'HQ-09 // TORRE DEVMINUS 770M',
    shortName: '09. Torre DevMinus',
    signTitle: 'DEVMINUS',
    name: 'Torre DevMinus',
    subtitle: 'Torre DevMinus (590 m de cuerpo, aguja hasta 770 m y helipuerto a 547 m), Centro de Mando Global & Despliegue Aéreo a Producción',
    category: 'Comando & Despliegue a Producción',
    color: '#22d3ee',
    accentHex: 0x22d3ee,
    position: { x: 175, y: 0, z: 0 },
    dimensions: { width: 38, height: 145, depth: 38 },
    cameraOffset: { x: 228, y: 125, z: 85 },
    interiorCameraOffset: { x: 198, y: 148, z: 32 },
    metrics: {
      throughput: '99.999% Global Uptime',
      capacity: '770 m total (590 m cuerpo) + Helipuerto (547 m)',
      latency: '12 ms Global Edge CDN',
      activeWorkers: 'Helicóptero Ejecutivo Activo'
    },
    architectureSpec: 'Torre DevMinus de 770 m en total (590 m de cuerpo y una aguja hasta los 770 m) en el extremo oriental de la isla. Cuenta con pisos iluminados de Comando Ejecutivo y un Helipuerto estructural a 547 m de altura con helicóptero biturbina.',
    machinery: [
      'Pisos de Comando Ejecutivo y NOC (Network Operations Center) con vista 360° a Dubái',
      'Ascensor Magnético Exterior de Alta Velocidad que sube el paquete de Release desde la Planta de Producción hasta la azotea',
      'Helipuerto Certificado H1 a 547 m con balizas LED perimetrales, H iluminada y Helicóptero Corporativo que despega hacia Producción Global'
    ],
    pipelineRole: 'Culminación del flujo: recibe el build certificado de la Planta de Producción, lo valida en el Centro de Mando y despega el Helicóptero Ejecutivo simbolizando el paso a Producción Mundial.'
  }
];

export const DUBAI_LANDMARKS = [
  {
    id: 'burj-khalifa',
    name: 'Burj Khalifa (Vecino Noreste — 828m Escala Escénica)',
    position: { x: 260, y: 0, z: -260 },
    height: 360,
    description: 'Torre megatall escalonada con perfil en Y, fachada de aluminio y cristal reflectante y aguja telescópica iluminada con baliza aérea.'
  },
  {
    id: 'burj-al-arab',
    name: 'Burj Al Arab (Vecino Costero Suroeste — 321m Escala Escénica)',
    position: { x: -250, y: 0, z: -230 },
    height: 175,
    description: 'Icónica torre en forma de vela sobre su propia isla artificial conectada por puente curvo, con mástil estructural, fachada de teflón tensado y helipuerto suspendido.'
  }
];
