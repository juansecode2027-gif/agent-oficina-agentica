/**
 * ============================================================================
 * DRONE BRIEFING DATABASE — EXPLICACIÓN ESTRUCTURADA (SIMPLE + TÉCNICA)
 * ============================================================================
 * Contiene la información prolija, con títulos, subtítulos, departamentos
 * enumerados y las 3 preguntas clave (¿Qué encontrarás?, ¿Para qué se usa?,
 * ¿Qué se hace con los resultados?) que el Dron despliega en pantalla al
 * visitar la Torre DevMinus y cada uno de los Hangares.
 */

export const DRONE_TOUR_ORDER = [
  'rascacielos-corporativo',
  'planta-produccion',
  'bodega-guardrails',
  'bodega-harness',
  'bodega-frameworks',
  'bodega-tools',
  'bodega-rag',
  'bodega-supabase',
  'hangar-inventarios'
];

export const DRONE_BRIEFINGS = {
  'rascacielos-corporativo': {
    headerBadge: 'SEDE CENTRAL CORPORATIVA // TORRE DEVMINUS (770 M)',
    title: 'Torre DevMinus',
    subtitle: 'Cerebro Estratégico, Departamentos de Ingeniería IA y Centro de Despliegue Mundial (770 m en total: 590 m de cuerpo, aguja hasta 770 m y helipuerto a 547 m)',
    whatYouFindSimple:
      'Es el edificio de mando donde trabajan los equipos directivos y de ingeniería avanzada que diseñan, supervisan y aprueban todos los proyectos antes de lanzarlos al mundo desde el helipuerto.',
    whatYouFindTechnical:
      'Sede de 770 m en total (590 m de cuerpo y una aguja hasta los 770 m) con Network Operations Center (NOC), clústeres de dirección de arquitectura, paneles de telemetría global SLA 99.9999%, elevador magnético de releases y helipuerto H1 certificado a 547 m.',
    departmentsTitle: 'Departamentos Corporativos dentro de la Torre DevMinus (Enumerados)',
    departments: [
      {
        num: '01',
        name: 'Departamento de AI Engine & Core Reasoning',
        desc: 'Diseña el cerebro de los agentes: selección de modelos fundacionales (LLMs), calibración de razonamiento, prompts de sistema y políticas cognitivas.'
      },
      {
        num: '02',
        name: 'Departamento de Agentic Orchestration & Multi-Agent Systems',
        desc: 'Coordina cómo múltiples agentes especialistas colaboran en equipo (arquitecturas Supervisor, Subagentes y memoria compartida).'
      },
      {
        num: '03',
        name: 'Departamento de Full-Stack & 3D Spatial Engineering',
        desc: 'Construye las experiencias visuales en 3D (WebGL/Three.js), aplicaciones web/móviles (Frontend) y la arquitectura de microservicios (Backend).'
      },
      {
        num: '04',
        name: 'Departamento de Data Engineering, Supabase & Vector Intelligence',
        desc: 'Gobierna las bases de datos relacionales, seguridad por filas (RLS), pipelines de ingestión y motores de búsqueda semántica.'
      },
      {
        num: '05',
        name: 'Departamento de Cyber-Defense, Guardrails & AI Alignment',
        desc: 'Audita que ningún sistema sufra ataques (Prompt Injection), evita alucinaciones y protege la privacidad de los datos (PII).'
      },
      {
        num: '06',
        name: 'Departamento de Cloud DevSecOps & Helipad Release Command',
        desc: 'Controla la infraestructura en la nube, despliegues sin caída (Zero-Downtime CI/CD) y autoriza el despegue del helicóptero hacia Producción.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza para dirigir toda la compañía, monitorear en vivo la salud de las aplicaciones en producción, coordinar a todos los hangares industriales y tomar decisiones de negocio basadas en datos reales.',
    whatCanYouDoWithResults:
      'Con los resultados que salen de la Torre DevMinus puedes publicar aplicaciones empresariales globales listas para millones de usuarios, escalar servicios en segundos y garantizar operación continua 24/7.'
  },

  'planta-produccion': {
    headerBadge: 'SECTOR 08 // MANUFACTURA FULL-STACK & CI/CD',
    title: 'Planta Central de Manufactura Full-Stack',
    subtitle: 'Ensamblaje Final de Frontend, Backend, Bases de Datos y Agentes IA',
    whatYouFindSimple:
      'Es la gran fábrica de montaje final. Así como en una planta automotriz se unen el motor, la carrocería y las ruedas, aquí se unen la pantalla que ve el usuario (Frontend), la lógica del servidor (Backend), la base de datos y los agentes de IA en un solo producto terminado.',
    whatYouFindTechnical:
      'Megaplanta de integración continua (CI/CD) con 4 líneas paralelas de compilación, empaquetado en contenedores Docker/Kubernetes, pruebas automatizadas End-to-End (E2E) y optimización de bundles WebGL/Vite.',
    departmentsTitle: 'Líneas de Ensamblaje dentro de la Planta (Enumeradas)',
    departments: [
      {
        num: '01',
        name: 'Línea Frontend & Experiencia Visual (UI / UX / 3D)',
        desc: 'Ensambla las pantallas interactivas, paneles de control, gráficos 3D y diseño responsivo que usará el cliente final.'
      },
      {
        num: '02',
        name: 'Línea Backend & APIs de Alta Velocidad',
        desc: 'Construye los servidores, rutas REST/GraphQL, lógica de negocio, pagos y comunicación segura entre sistemas.'
      },
      {
        num: '03',
        name: 'Línea de Acoplamiento de Datos & Caché Distribuida',
        desc: 'Conecta las bases de datos de Supabase y sistemas de memoria rápida (Redis/Edge) con el servidor.'
      },
      {
        num: '04',
        name: 'Línea de Empaquetado Cloud (Docker & Kubernetes)',
        desc: 'Sella todo el sistema dentro de contenedores listos para enviarse directamente a la Torre DevMinus y salir a producción.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza para transformar piezas sueltas de código e inteligencia artificial en un software completo, rápido, probado y sin errores de integración.',
    whatCanYouDoWithResults:
      'Obtienes un sistema Full-Stack 100% funcional (página web, plataforma empresarial o app interactiva con IA integrada) listo para ser usado por clientes reales en cualquier dispositivo.'
  },

  'bodega-guardrails': {
    headerBadge: 'SECTOR 07 // SEGURIDAD, CALIDAD & FIREWALL IA',
    title: 'Ciudadela Guardrails (Control de Calidad y Seguridad Láser)',
    subtitle: 'Escudo Anti-Alucinaciones, Protección de Datos (PII) y Bloqueo de Ataques',
    whatYouFindSimple:
      'Es la aduana y control de calidad estricto de la fábrica. Antes de que un agente de IA hable con un cliente o ejecute una orden, pasa por estos escáneres láser para asegurar que no invente datos falsos, no diga cosas inapropiadas y no revele información privada.',
    whatYouFindTechnical:
      'Búnker de validación determinista y semántica con filtros de entrada/salida (Input/Output Guardrails), detección de Prompt Injection/Jailbreak, enmascaramiento automático de PII (datos personales) y verificación de esquemas.',
    departmentsTitle: 'Módulos de Seguridad en la Ciudadela Guardrails (Enumerados)',
    departments: [
      {
        num: '01',
        name: 'Escáner de Entrada (Anti-Prompt Injection & Jailbreak)',
        desc: 'Detecta y bloquea intentos de usuarios malintencionados que buscan engañar o manipular las instrucciones del agente.'
      },
      {
        num: '02',
        name: 'Filtro de Privacidad y Redacción PII (Data Protection)',
        desc: 'Oculta automáticamente contraseñas, tarjetas de crédito, teléfonos o datos sensibles antes de que salgan del sistema.'
      },
      {
        num: '03',
        name: 'Verificador Anti-Alucinación (Fact-Checking & Grounding)',
        desc: 'Comprueba matemáticamente que la respuesta de la IA esté respaldada por los documentos reales de la Bodega RAG.'
      },
      {
        num: '04',
        name: 'Validador de Formato Técnico (JSON / Schema Enforcer)',
        desc: 'Garantiza que la salida técnica tenga la estructura exacta que necesita la Planta de Producción sin romper el código.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza para blindar la inteligencia artificial, evitando riesgos legales, fugas de información confidencial o respuestas inventadas frente a los usuarios.',
    whatCanYouDoWithResults:
      'Con los resultados certificados por Guardrails puedes desplegar agentes de IA en bancos, hospitales o empresas con total confianza de que siempre actuarán dentro de las reglas de la compañía.'
  },

  'bodega-harness': {
    headerBadge: 'SECTOR 06 // CHASIS DE EJECUCIÓN & RUNTIME AGÉNTICO',
    title: 'Nave Harness (Bancos de Prueba y Motor de Ejecución)',
    subtitle: 'El Chasis donde el Agente cobra vida, mantiene su Memoria y ejecuta Tareas Largas',
    whatYouFindSimple:
      'Imagina que el modelo de IA es solo un motor suelto; el "Harness" (arnés o chasis) es el vehículo completo donde montamos ese motor, le ponemos volante, frenos, tanque de memoria y panel de control para que pueda conducir por sí solo durante horas hasta terminar un trabajo.',
    whatYouFindTechnical:
      'Entorno de ejecución (Agent Runtime Harness) que gestiona el bucle autónomo (Percepción → Razonamiento → Llamada a Herramienta → Observación), administración de ventana de contexto (Compaction), reintentos automáticos y persistencia de sesión.',
    departmentsTitle: 'Sistemas Internos del Hangar Harness (Enumerados)',
    departments: [
      {
        num: '01',
        name: 'Dinamómetro del Bucle Agéntico (Agentic Loop Engine)',
        desc: 'Ejecuta paso a paso el ciclo pensar-actuar-verificar hasta que la meta del usuario se cumple por completo.'
      },
      {
        num: '02',
        name: 'Gestor de Memoria y Ventana de Contexto (Context Compaction)',
        desc: 'Resume y organiza la memoria de corto y largo plazo para que el agente nunca olvide lo importante ni sature su capacidad.'
      },
      {
        num: '03',
        name: 'Sistema de Auto-Corrección y Resiliencia (Self-Healing)',
        desc: 'Si un comando o herramienta falla, el Harness captura el error y le permite al agente corregirse y probar otro camino.'
      },
      {
        num: '04',
        name: 'Orquestador de Tareas en Segundo Plano (Async Background Tasks)',
        desc: 'Permite que los agentes trabajen en paralelo en tareas largas sin congelar la pantalla del usuario.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza para convertir un simple chat de texto en un trabajador digital autónomo capaz de resolver proyectos complejos de principio a fin sin supervisión constante.',
    whatCanYouDoWithResults:
      'Obtienes agentes operativos resistentes a fallos que pueden programar software completo, investigar mercados, auditar sistemas o gestionar operaciones durante horas de forma autónoma.'
  },

  'bodega-frameworks': {
    headerBadge: 'SECTOR 05 // ARQUITECTURA COGNITIVA & OBSERVABILIDAD',
    title: 'Complejo Frameworks (LangChain, LangGraph & LangSmith)',
    subtitle: 'Planos de Flujo Mental para Agentes y Laboratorio de Rayos-X en Tiempo Real',
    whatYouFindSimple:
      'Aquí se arma el "mapa de decisiones" de los agentes (usando LangChain y LangGraph) para saber qué paso dar primero y cuál después. Y justo al lado está el laboratorio LangSmith, que funciona como una cámara de rayos-X que muestra en pantalla todo lo que la IA está pensando, cuánto tarda y cuánto cuesta.',
    whatYouFindTechnical:
      'Centro de orquestación basado en Grafos de Estado Cíclicos Dirigidos (LangGraph StateMachines, Nodos, Aristas Condicionales y Checkpointers) acoplado a la plataforma de trazabilidad distribuida y evaluación continua LangSmith.',
    departmentsTitle: 'Unidades del Complejo Frameworks (Enumeradas)',
    departments: [
      {
        num: '01',
        name: 'Planta de Grafos de Estado (LangGraph State Machines)',
        desc: 'Conecta nodos de pensamiento y decisiones condicionales, permitiendo que varios agentes se pasen el trabajo de forma ordenada.'
      },
      {
        num: '02',
        name: 'Línea de Cadenas y Plantillas Cognitivas (LangChain Core)',
        desc: 'Estandariza la conexión entre cualquier modelo de IA (Gemini, OpenAI, Claude) con documentos y herramientas.'
      },
      {
        num: '03',
        name: 'Observatorio de Trazabilidad en Vivo (LangSmith Tracing)',
        desc: 'Registra cada llamada, cada token consumido, el tiempo exacto en milisegundos y el árbol completo de decisiones del agente.'
      },
      {
        num: '04',
        name: 'Laboratorio de Evaluación y Pruebas (LangSmith Evals)',
        desc: 'Califica automáticamente la precisión de las respuestas del agente contra cientos de casos de prueba antes de subir a producción.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza para no programar a ciegas: permite diseñar flujos de trabajo ordenados entre varios agentes y detectar al instante cualquier cuello de botella o error de lógica.',
    whatCanYouDoWithResults:
      'Logras flujos multi-agente predecibles, reduces costos de consumo de IA hasta en un 60% optimizando prompts y tienes auditoría total de por qué un agente tomó cada decisión.'
  },

  'bodega-tools': {
    headerBadge: 'SECTOR 04 // HERRAMIENTAS EJECUTABLES & CONECTORES MCP',
    title: 'Factoría Independiente de Tools & Conectores MCP',
    subtitle: 'Las "Manos" de la Inteligencia Artificial para ejecutar Acciones en el Mundo Real',
    whatYouFindSimple:
      'En palabras simples: un cerebro por sí solo únicamente puede pensar o hablar, pero no puede tocar nada. En este hangar fabricamos las "manos y herramientas" (Tools) para que la IA pueda buscar en internet, enviar correos, consultar bases de datos, crear archivos o mover sistemas reales.',
    whatYouFindTechnical:
      'Taller de integración bajo el estándar MCP (Model Context Protocol) y Function Calling con validación estricta JSON Schema/Zod, contenedores Sandbox aislados para ejecución de código y puentes RPC hacia APIs REST/GraphQL.',
    departmentsTitle: 'Talleres dentro de la Factoría de Tools (Enumerados)',
    departments: [
      {
        num: '01',
        name: 'Bahía de Servidores MCP (Model Context Protocol)',
        desc: 'Conectores universales estandarizados que enchufan a los agentes con GitHub, Google Workspace, Slack, bases de datos y archivos locales.'
      },
      {
        num: '02',
        name: 'Celdas de Ejecución Segura de Código (Terminal & Code Sandbox)',
        desc: 'Entornos aislados donde el agente puede escribir y correr código Python, Node.js o SQL sin poner en riesgo el servidor principal.'
      },
      {
        num: '03',
        name: 'Taller de Navegación Web y Extracción (Web Search & Browser Tools)',
        desc: 'Herramientas que permiten al agente investigar información actualizada al segundo en internet e interactuar con páginas web.'
      },
      {
        num: '04',
        name: 'Calibrador de Esquemas Técnicos (Function Calling Signatures)',
        desc: 'Define con precisión quirúrgica qué parámetros necesita cada herramienta para que la IA la invoque sin cometer errores.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza para darle poder de acción real a los agentes: transforma una IA conversacional en un operador capaz de usar el software de tu empresa.',
    whatCanYouDoWithResults:
      'Con las herramientas que salen de aquí, tus agentes pueden agendar reuniones automáticamente, generar reportes financieros desde la base de datos, abrir tickets de soporte o desplegar código por sí solos.'
  },

  'bodega-rag': {
    headerBadge: 'SECTOR 03 // MEMORIA SEMÁNTICA, CHUNKING & VECTORES',
    title: 'Complejo Autónomo RAG (Retrieval-Augmented Generation)',
    subtitle: 'Biblioteca Inteligente que convierte los Documentos de tu Empresa en Conocimiento Instantáneo',
    whatYouFindSimple:
      'En palabras simples: los modelos de IA no conocen los documentos privados ni los manuales internos de tu empresa. En esta bodega entran tus PDFs, Excels, contratos y manuales, se cortan en fragmentos ordenados y se convierten en un mapa de coordenadas numéricas para que la IA encuentre la respuesta exacta en milisegundos.',
    whatYouFindTechnical:
      'Planta de procesamiento semántico con pipelines de ingesta multimodal, algoritmos de Semantic Chunking, modelos de Embeddings de alta dimensión (1536/3072-D) e indexación vectorial HNSW (Hierarchical Navigable Small World) para búsqueda por similitud coseno e híbrida.',
    departmentsTitle: 'Estaciones de Procesamiento en la Bodega RAG (Enumeradas)',
    departments: [
      {
        num: '01',
        name: 'Molino de Limpieza y Fraccionamiento (Ingestion & Semantic Chunking)',
        desc: 'Extrae texto y tablas de PDFs o documentos complejos y los divide en bloques lógicos sin cortar ideas a la mitad.'
      },
      {
        num: '02',
        name: 'Túnel Acelerador de Vectores (Embedding Generator)',
        desc: 'Traduce cada párrafo de texto en una lista de números (vectores) que capturan su significado real más allá de las palabras exactas.'
      },
      {
        num: '03',
        name: 'Matriz Cúbica de Búsqueda Ultrarrápida (HNSW Vector Index)',
        desc: 'Organiza millones de vectores en el espacio 3D para localizar los fragmentos más relevantes en menos de 4 milisegundos.'
      },
      {
        num: '04',
        name: 'Clasificador de Relevancia y Citas (Reranker & Citation Engine)',
        desc: 'Ordena los resultados encontrados por exactitud y adjunta la página y documento original como prueba verificable.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza para que la IA responda basándose 100% en la verdad documental actualizada de tu negocio, sin necesidad de re-entrenar modelos costosos.',
    whatCanYouDoWithResults:
      'Puedes crear asistentes expertos en leyes, medicina, ingeniería o soporte técnico que responden preguntas complejas citando el artículo, manual y página exacta de donde sacaron el dato.'
  },

  'bodega-supabase': {
    headerBadge: 'SECTOR 02 // BASES DE DATOS, AUTH & STORAGE EN TIEMPO REAL',
    title: 'Bastión Independiente Supabase (Silos de Datos PostgreSQL)',
    subtitle: 'La Bóveda Central donde viven los Usuarios, las Tablas del Negocio y los Archivos',
    whatYouFindSimple:
      'Es la bóveda acorazada de información de toda la compañía. Aquí se guardan de forma ordenada y segura las cuentas de los usuarios, sus permisos de acceso, todas las tablas de ventas o inventarios, las conversaciones de los agentes y los archivos subidos.',
    whatYouFindTechnical:
      'Clúster empresarial PostgreSQL gestionado con extensión pgvector, motor de autenticación GoTrue (JWT/OAuth), seguridad a nivel de fila (Row-Level Security - RLS), replicación en tiempo real vía WebSockets y almacenamiento de objetos S3-compatible.',
    departmentsTitle: 'Silos y Reactores del Bastión Supabase (Enumerados)',
    departments: [
      {
        num: '01',
        name: 'Silos Relacionales PostgreSQL de Alta Disponibilidad',
        desc: 'Almacenan toda la información estructurada del negocio con respaldo automático y capacidad de miles de consultas por segundo.'
      },
      {
        num: '02',
        name: 'Reactor de Identidad y Seguridad por Filas (Auth & RLS)',
        desc: 'Verifica quién inicia sesión y garantiza que cada cliente o empleado vea únicamente los datos a los que tiene permiso.'
      },
      {
        num: '03',
        name: 'Bóveda Vectorial Integrada (pgvector Engine)',
        desc: 'Permite guardar y buscar vectores de inteligencia artificial directamente junto a las tablas tradicionales del negocio.'
      },
      {
        num: '04',
        name: 'Transmisor de Eventos en Tiempo Real (Realtime & Storage Buckets)',
        desc: 'Actualiza las pantallas de todos los usuarios conectados al instante cuando cambia un dato y guarda imágenes, videos o PDFs.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza como los cimientos de datos de cualquier aplicación moderna: sin una base de datos sólida y segura, ningún sistema ni agente puede recordar información ni gestionar usuarios.',
    whatCanYouDoWithResults:
      'Obtienes un backend de datos bancariamente seguro, con inicio de sesión listo para usar, sincronización en vivo entre dispositivos y memoria permanente para tus usuarios y agentes.'
  },

  'hangar-inventarios': {
    headerBadge: 'SECTOR 01 // ORIGEN DEL CÓDIGO, GIT REPOS & ACTIVOS BASE',
    title: 'Mega-Hangar Autónomo de Inventarios & Repositorios',
    subtitle: 'El Punto de Partida donde nace el Código Fuente y se almacenan las Piezas Base',
    whatYouFindSimple:
      'Es el gran almacén de materia prima donde inicia todo proyecto (desde el famoso comando "git init"). Aquí están guardadas todas las versiones del código fuente, las librerías verificadas, las plantillas de diseño y los modelos base listos para entrar a la línea de producción.',
    whatYouFindTechnical:
      'Centro de control de versiones distribuido (Git Monorepos), registro privado de paquetes y artefactos (npm/PyPI/Docker Registry), control de ramas (main, staging, feat/*) y verificación criptográfica de integridad SHA-256.',
    departmentsTitle: 'Zonas del Mega-Hangar de Inventarios (Enumeradas)',
    departments: [
      {
        num: '01',
        name: 'Bóveda de Repositorios Maestros (Git Version Control)',
        desc: 'Guarda el historial completo de cada línea de código escrita, permitiendo volver atrás en el tiempo o trabajar en equipo sin pisar el código.'
      },
      {
        num: '02',
        name: 'Almacén Automatizado de Librerías y Dependencias (Package Registry)',
        desc: 'Clasifica y audita los paquetes de software (Three.js, React, SDKs de IA) verificando que no tengan vulnerabilidades.'
      },
      {
        num: '03',
        name: 'Hangar de Activos Crudos y Semillas de Datos (Raw Assets & Seeds)',
        desc: 'Conserva las texturas 3D, configuraciones iniciales, variables de entorno seguras y conjuntos de datos de arranque.'
      },
      {
        num: '04',
        name: 'Pórtico de Despacho Inicial (Commit & Branch Dispatcher)',
        desc: 'Cada vez que un ingeniero guarda un cambio (Commit), esta grúa empaqueta el código y lo lanza por el viaducto hacia las demás bodegas.'
      }
    ],
    whatIsItUsedFor:
      'Se utiliza para mantener el orden absoluto sobre el código fuente y los activos digitales desde el día 1 de creación del proyecto hasta su evolución continua.',
    whatCanYouDoWithResults:
      'Garantizas que todo el equipo de desarrollo y los agentes constructores trabajen sobre una base limpia, trazable, auditable y lista para escalar hacia producción.'
  }
};

