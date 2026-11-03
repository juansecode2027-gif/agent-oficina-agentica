/**
 * ============================================================================
 * DUBAI DESERT INDUSTRIAL CAMPUS — CAD/CAM MASTER PLAN (ESCALA MONUMENTAL)
 * ============================================================================
 * Emplazado en el Desierto Real de Dubái (Al Qudra / Dubai Industrial City)
 * con dunas de arena dorada/terracota esculpidas por el viento, autopista
 * desértica de 8 carriles (Sheikh Mohammed Bin Zayed Rd), granjas solares y
 * el skyline real de Dubái (Burj Khalifa + Costa del Burj Al Arab).
 *
 * Distancias ampliadas dramáticamente (Parcelas individuales con >220m–350m
 * de separación entre naves y la Torre DevMinus a gran
 * distancia sobre su propio Oasis/Plaza Ejecutiva).
 *
 * Calibrado al 55% de uso de recursos en ASUS TUF Gaming A15 (Ryzen 7 + RTX 3050):
 * - Sombras Ultra-HD 4096x4096 PCFSoft
 * - Post-Procesamiento Cinematográfico (UnrealBloomPass + ACESFilmic)
 * - Iluminación Atmosférica Physically-Based Sky & Sun de Dubái
 */

export const HARDWARE_PROFILE = {
  targetSystem: 'ASUS TUF Gaming A15 (AMD Ryzen 7 + NVIDIA RTX 3050)',
  maxGpuBudgetPercent: 55,
  targetGpuLoadRange: [51, 56],
  maxPixelRatio: 1.5,
  shadowMapSize: 4096,
  bloomEnabled: true,
  targetFps: 60
};

export const PIPELINE_STAGES = [
  {
    step: 1,
    id: 'hangar-inventarios',
    code: 'SECTOR-01 // GIT-INVENTORY HANGAR',
    name: 'Mega-Hangar de Inventarios & Repositorios',
    subtitle: 'Terminal Desértica de Recepción: Git Init, Monorepos, Artefactos & Raw Data',
    category: 'Almacén & Ingesta Masiva',
    color: '#38bdf8',
    accentHex: 0x38bdf8,
    position: { x: -720, y: 0, z: -180 },
    dimensions: { width: 115, height: 34, depth: 135 },
    cameraOffset: { x: -720, y: 68, z: -5 },
    interiorCameraOffset: { x: -720, y: 22, z: -115 },
    metrics: {
      throughput: '2,840 commits/h',
      capacity: '120,000 Contenedores Git',
      latency: '3.1 ms Fibra Desértica',
      activeWorkers: '24 Grúas Puente + 40 AGVs'
    },
    architectureSpec: 'Hangar logístico colosal de 115m x 135m con cimentación profunda sobre el desierto de Dubái, fachada termo-aislante contra tormentas de arena, muelles de carga para convoyes de datos y pórticos de acero estructural de 34 metros de altura.',
    machinery: [
      '16 Racks Automatizados AS/RS de gran altura con contenedores iluminados por rama Git (main, staging, prod)',
      'Doble Puente Grúa Magnético de 100 toneladas desplazando repositorios hacia el monorriel del desierto',
      'Bóveda de Integridad Criptográfica SHA-256 en la salida del sector Noroeste'
    ],
    pipelineRole: 'Punto de entrada al complejo en el extremo oeste del desierto: inicializa los repositorios, almacena activos crudos y despacha paquetes por el tren elevado.'
  },
  {
    step: 2,
    id: 'bodega-supabase',
    code: 'SECTOR-02 // SUPABASE REFINERY',
    name: 'Complejo & Bodega Supabase (Data Silos)',
    subtitle: 'Refinería de Datos PostgreSQL, Auth, Row-Level Security & Realtime Clusters',
    category: 'Bases de Datos & Persistencia',
    color: '#3ecf8e',
    accentHex: 0x3ecf8e,
    position: { x: -460, y: 0, z: -310 },
    dimensions: { width: 105, height: 30, depth: 96 },
    cameraOffset: { x: -460, y: 62, z: -155 },
    interiorCameraOffset: { x: -460, y: 20, z: -255 },
    metrics: {
      throughput: '145,000 QPS PostgreSQL',
      capacity: '32 Silos Presurizados PB',
      latency: '1.4 ms (Supavisor Pool)',
      activeWorkers: '128 Réplicas + pgvector'
    },
    architectureSpec: 'Complejo tipo refinería criogénica en el sector Norte del desierto, compuesto por una nave blindada y 12 silos cilíndricos monumentales con anillos de enfriamiento líquido verde esmeralda (#3ECF8E) y torres de disipación térmica.',
    machinery: [
      '12 Silos Cilíndricos Presurizados PostgreSQL de alta disponibilidad con telemetría LED',
      'Reactor Central de Autenticación JWT y Firewall físico de políticas RLS (Row-Level Security)',
      'Acueducto Óptico pgvector de ultra-baja latencia que cruza la autopista hacia la Bodega RAG'
    ],
    pipelineRole: 'Almacena y gobierna todo el estado relacional, usuarios, permisos y vectores persistentes del ecosistema Full-Stack.'
  },
  {
    step: 3,
    id: 'bodega-rag',
    code: 'SECTOR-03 // RAG VECTOR PLANT',
    name: 'Bodega RAG (Planta de Procesamiento Semántico)',
    subtitle: 'Trituradoras de Documentos (Chunking), Aceleradores de Embeddings & Matriz HNSW',
    category: 'Conocimiento & Vectores',
    color: '#a855f7',
    accentHex: 0xa855f7,
    position: { x: -460, y: 0, z: 240 },
    dimensions: { width: 105, height: 30, depth: 96 },
    cameraOffset: { x: -460, y: 62, z: 395 },
    interiorCameraOffset: { x: -460, y: 20, z: 295 },
    metrics: {
      throughput: '28,000 Docs/min',
      capacity: '3072-dim Vector Space',
      latency: '4.8 ms HNSW Cosine',
      activeWorkers: '16 Aceleradores Tensoriales'
    },
    architectureSpec: 'Planta de alta energía en el sector Sur de las dunas, equipada con cámaras de fraccionamiento documental, anillos ciclotrónicos de Embeddings y un domo central que aloja la matriz vectorial tridimensional.',
    machinery: [
      'Molinos Industriales de Chunking Semántico con bandas transportadoras de alta velocidad',
      'Túnel Ciclotrónico de Embeddings que proyecta lenguaje natural en hiper-espacios vectoriales',
      'Hipercubo Holográfico HNSW de 14 metros rotando sobre pedestal magnético'
    ],
    pipelineRole: 'Transforma millones de documentos técnicos en conocimiento indexado para alimentar sin alucinaciones a los agentes de IA.'
  },
  {
    step: 4,
    id: 'bodega-tools',
    code: 'SECTOR-04 // MCP TOOLS FOUNDRY',
    name: 'Bodega de Tools & Conectores Mecatrónicos MCP',
    subtitle: 'Celdas Robóticas CAD/CAM de 6 Ejes, Function Calling, APIs & Sandboxes',
    category: 'Acción & Herramientas',
    color: '#f59e0b',
    accentHex: 0xf59e0b,
    position: { x: -160, y: 0, z: -310 },
    dimensions: { width: 105, height: 30, depth: 96 },
    cameraOffset: { x: -160, y: 62, z: -155 },
    interiorCameraOffset: { x: -160, y: 20, z: -255 },
    metrics: {
      throughput: '6,400 Tool Calls/min',
      capacity: '250 Servidores MCP',
      latency: '8.5 ms RPC Dispatch',
      activeWorkers: '12 Brazos Robóticos Pesados'
    },
    architectureSpec: 'Factoría mecatrónica de precisión con grandes ventanales industriales, grúas pórtico y 8 celdas de manufactura robotizada donde se forjan y calibran herramientas bajo el protocolo MCP (Model Context Protocol).',
    machinery: [
      '8 Brazos Robóticos Articulados CAD/CAM de 6 ejes en amarillo industrial ensamblando conectores API',
      'Carrusel Automatizado de Sandboxes seguros (Ejecución de código, SQL, Git, Terminal y Webhooks)',
      'Estación de Verificación de Esquemas JSON / Zod antes de liberar herramientas a los agentes'
    ],
    pipelineRole: 'Dota a los agentes de extremidades operativas para ejecutar acciones reales sobre bases de datos, servidores y APIs externas.'
  },
  {
    step: 5,
    id: 'bodega-frameworks',
    code: 'SECTOR-05 // LANGCHAIN & LANGSMITH',
    name: 'Bodega Frameworks (LangChain & LangSmith Lab)',
    subtitle: 'Ensamblaje de Grafos Cognitivos LangGraph + Observatorio de Telemetría LangSmith',
    category: 'Arquitectura & Observabilidad Agéntica',
    color: '#06b6d4',
    accentHex: 0x06b6d4,
    position: { x: -160, y: 0, z: 240 },
    dimensions: { width: 112, height: 32, depth: 100 },
    cameraOffset: { x: -160, y: 65, z: 400 },
    interiorCameraOffset: { x: -160, y: 21, z: 298 },
    metrics: {
      throughput: '24,000 Traces/min',
      capacity: '96 Grafos Multi-Agente',
      latency: '1.6 ms Trace Overhead',
      activeWorkers: '100% Observabilidad En Vivo'
    },
    architectureSpec: 'Pabellón tecnológico de doble nave: el Ala Oeste ensambla cadenas y grafos de estado (LangChain / LangGraph), mientras que el Ala Este es un Observatorio Geodésico acristalado para auditoría, evaluación y debugging en tiempo real (LangSmith).',
    machinery: [
      'Planetario de Grafos Dirigidos (LangGraph) con nodos de estado, memoria y enrutamiento condicional',
      'Domo Hemisférico LangSmith que registra cada token, latencia, árbol de llamadas y evaluación de calidad',
      'Sincronizador de Orquestación Multi-Agente (Supervisor / Subagents Architecture)'
    ],
    pipelineRole: 'Diseña el cerebro organizacional de los agentes (LangChain/LangGraph) y monitorea cada milisegundo de su pensamiento (LangSmith).'
  },
  {
    step: 6,
    id: 'bodega-harness',
    code: 'SECTOR-06 // AGENT HARNESS TESTBED',
    name: 'Bodega Harness (Bancos de Prueba & Runtime)',
    subtitle: 'Dinamómetros Aeroespaciales de Agentes, Context Window & Bucle Autónomo',
    category: 'Runtime & Ejecución',
    color: '#ec4899',
    accentHex: 0xec4899,
    position: { x: 140, y: 0, z: -310 },
    dimensions: { width: 108, height: 32, depth: 96 },
    cameraOffset: { x: 140, y: 64, z: -155 },
    interiorCameraOffset: { x: 140, y: 21, z: -255 },
    metrics: {
      throughput: '1,200 Agentes Activos',
      capacity: '2M+ Context Management',
      latency: '14 ms Loop Step',
      activeWorkers: '6 Giroscopios de Runtime'
    },
    architectureSpec: 'Instalación blindada tipo banco de pruebas de turbinas de aviación en el sector Noreste, diseñada para someter a los agentes a cargas extremas dentro de su chasis de ejecución (Agent Harness).',
    machinery: [
      '6 Giroscopios Industriales de Tres Ejes donde rota el núcleo del Agente (Percepción → Razonamiento → Acción)',
      'Compresores Criogénicos de Contexto (Compaction & Episodic Memory Injectors)',
      'Sistemas de Auto-Recuperación, Reintento Inteligente y Checkpointing de Estado'
    ],
    pipelineRole: 'Monta el modelo, el grafo y las herramientas dentro de un arnés de ejecución industrial capaz de operar durante horas sin fallar.'
  },
  {
    step: 7,
    id: 'bodega-guardrails',
    code: 'SECTOR-07 // GUARDRAILS BUNKER',
    name: 'Bodega Guardrails (Aduana Láser & Seguridad)',
    subtitle: 'Túneles de Barrido Óptico Anti-Alucinación, Bloqueo Prompt Injection & PII',
    category: 'Seguridad, Calidad & Compliance',
    color: '#ef4444',
    accentHex: 0xef4444,
    position: { x: 140, y: 0, z: 240 },
    dimensions: { width: 108, height: 32, depth: 96 },
    cameraOffset: { x: 140, y: 64, z: 398 },
    interiorCameraOffset: { x: 140, y: 21, z: 298 },
    metrics: {
      throughput: '100% Inspección Total',
      capacity: '0.00% Fugas / Violaciones',
      latency: '2.9 ms Escaneo Láser',
      activeWorkers: '36 Pórticos de Contención'
    },
    architectureSpec: 'Búnker de hormigón armado y acero corten con esclusas de seguridad y pórticos láser de alta potencia que escanean cada paquete antes de cruzar hacia la Megaplanta de Producción.',
    machinery: [
      '7 Pórticos de Barrido Láser Volumétrico Rojo/Ámbar para detección de alucinaciones y toxicidad',
      'Cámara de Descontaminación PII y Escudo Anti-Prompt Injection de grado militar',
      'Estampadora de Firma Criptográfica que habilita el paso hacia la Planta de Producción Central'
    ],
    pipelineRole: 'Garantiza que ningún código, consulta de base de datos o respuesta de agente llegue a producción sin cumplir el 100% de las políticas de seguridad.'
  },
  {
    step: 8,
    id: 'planta-produccion',
    code: 'SECTOR-08 // FULL-STACK GIGAFACTORY',
    name: 'Planta de Producción Central (Full-Stack Manufacturing)',
    subtitle: 'Megaplanta de Ensamblaje Final: Frontend, Backend, Bases de Datos & Agentes IA',
    category: 'Manufactura Full-Stack & CI/CD',
    color: '#eab308',
    accentHex: 0xeab308,
    position: { x: 430, y: 0, z: -35 },
    dimensions: { width: 155, height: 40, depth: 175 },
    cameraOffset: { x: 430, y: 88, z: 165 },
    interiorCameraOffset: { x: 430, y: 26, z: 45 },
    metrics: {
      throughput: '480 Releases Full-Stack/h',
      capacity: '4 Líneas Gigantes (FE/BE/DB/AI)',
      latency: 'Zero-Downtime CI/CD',
      activeWorkers: '64 Celdas de Integración'
    },
    architectureSpec: 'La estructura industrial más extensa del desierto (155m x 175m) con cubierta en diente de sierra (Sawtooth Roof) revestida de paneles fotovoltaicos. Aquí convergen todos los monorrieles de las bodegas anteriores.',
    machinery: [
      'Línea Maestra 1 (Frontend): Ensamblaje de interfaces WebGL/3D, React y sistemas de diseño',
      'Línea Maestra 2 (Backend & APIs): Turbinas de microservicios distribuidos, colas de eventos y gateways',
      'Línea Maestra 3 (Database & Storage): Acoplamiento de esquemas Supabase y cachés de borde',
      'Línea Maestra 4 (AI Agents): Empaquetado final de los agentes certificados en contenedores Kubernetes rumbo a la Torre DevMinus'
    ],
    pipelineRole: 'Integra todas las piezas (Frontend + Backend + Base de Datos + Agentes IA), ejecuta los tests end-to-end y envía el release final por el viaducto hacia la Torre DevMinus.'
  },
  {
    step: 9,
    id: 'rascacielos-corporativo',
    code: 'HQ-09 // TORRE DEVMINUS 770M',
    shortName: '09. Torre DevMinus',
    signTitle: 'DEVMINUS',
    name: 'Torre DevMinus',
    subtitle: 'Torre DevMinus en Oasis Ejecutivo (590 m de cuerpo, aguja hasta 770 m y helipuerto a 547 m), Comando Global & Helicóptero de Despliegue',
    category: 'Comando Corporativo & Producción Global',
    color: '#22d3ee',
    accentHex: 0x22d3ee,
    position: { x: 820, y: 0, z: -35 },
    dimensions: { width: 78, height: 285, depth: 78 },
    cameraOffset: { x: 960, y: 245, z: 155 },
    interiorCameraOffset: { x: 878, y: 292, z: 32 },
    metrics: {
      throughput: '99.999% Global Uptime',
      capacity: '770 m total (590 m cuerpo) + Helipuerto (547 m)',
      latency: '9 ms Global Edge Network',
      activeWorkers: 'Helicóptero Biturbina Activo'
    },
    architectureSpec: 'Erigida a 390 metros de distancia de la Planta de Producción sobre su propia plaza-oasis con palmeras y espejos de agua en medio del desierto de Dubái. Torre DevMinus de 770 m en total (590 m de cuerpo y una aguja hasta los 770 m) con fachada de cristal solar, exoesqueleto diagrid champán/titanio y Helipuerto H1 a 547 m.',
    machinery: [
      'Centro de Control de Misión (NOC) en los pisos superiores con vista directa al Burj Khalifa y al desierto',
      'Elevador Magnético Exterior de Alta Velocidad que asciende por la fachada Oeste llevando los paquetes de Producción por los 590 m del cuerpo',
      'Helipuerto Certificado H1 a 547 m con balizas de aproximación y Helicóptero Ejecutivo DevMinus que despega en cada Release'
    ],
    pipelineRole: 'Sede central corporativa y punto culminante del proceso: autoriza el paso final a Producción y despacha el Helicóptero Ejecutivo sobre el cielo de Dubái.'
  }
];
