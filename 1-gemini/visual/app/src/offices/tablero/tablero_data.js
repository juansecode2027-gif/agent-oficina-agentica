/**
 * ============================================================================
 * FUENTE DE DATOS REAL + CATÁLOGO BASE · TABLERO «MARFIL Y TINTA»
 * ============================================================================
 * Combina en vivo los feeds publicados por `3-claude/memoria/publicar.py`
 * (`/__panel-agentes/real.json` y `/__panel-agentes/loop.json`) con el catálogo
 * verificado de los 8 departamentos de DevMinus, sin inventar corridas reales.
 */

export const TABLERO_TOPICS = [
  { id: 'resumen', num: '01', label: 'Resumen' },
  { id: 'agentes', num: '02', label: 'Agentes' },
  { id: 'proceso', num: '03', label: 'Proceso' },
  { id: 'loops', num: '04', label: 'Loops' },
  { id: 'arnes', num: '05', label: 'Arnés' },
  { id: 'modelos', num: '06', label: 'Modelos' }
];

export const TABLERO_SHARED = {
  rag: { hitRate: '0,81', hitGoal: '0,80', savings: '90 %', chunks: '1.703', docs: '118', p50: '218 ms' },
  traces: { status: 'Siempre encendidas', runs: '0 corridas reales' },
  tests: { motor: 71, monitors: 30, ragBase: 18, ragQuestions: 32, realAgents: 'Pendiente' },
  repos: { label: '0 externos todavía' }
};

const ROLE_ORDER_MAP = new Map([
  ['coordinador', 'Coordina'],
  ['lector', 'Lee y revisa'],
  ['solo-lectura', 'Lee y revisa'],
  ['revisor', 'Lee y revisa'],
  ['disenador', 'Diseña'],
  ['arquitecto', 'Diseña'],
  ['escritor', 'Escribe contenido'],
  ['constructor', 'Construye'],
  ['productor', 'Produce'],
  ['evaluador', 'Prueba y mide'],
  ['publicador', 'Publica']
]);

export const BASELINE_DEPARTMENTS = [
  {
    id: 'recepcion-triaje',
    folio: '01',
    name: 'Recepción',
    summary: 'Recibe el encargo y decide qué pisos recorre.',
    color: '#FFB020',
    opus: 1,
    sonnet: 3,
    stepsCount: 8,
    jobCap: '400.000',
    permissionsStatus: 'por escribir',
    loopsStatus: 'por declarar',
    progress: { fichas: true, proceso: true, permisos: false, loops: false },
    agents: [
      {
        name: 'Líder de recepción',
        group: 'Coordina',
        model: 'opus',
        fn: 'Conversa con Juanse por el chat del piso, decide qué pisos recorre el repositorio y en qué orden, y programa las etapas. Es la cara de la torre para quien llega.',
        steps: 'entrada, preguntas, ruta, programacion',
        reviewers: 'Revisor de ruta'
      },
      {
        name: 'Analista de repositorio',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Lee el repositorio y dice qué tiene y qué pisos necesita. Es el único del piso que toca el repositorio, y solo para leer.',
        steps: 'analisis'
      },
      {
        name: 'Redactor de encargo',
        group: 'Diseña',
        model: 'sonnet',
        fn: 'Convierte las instrucciones de Juanse y sus artefactos adjuntos en un encargo claro: el prompt de trabajo de cada piso.',
        steps: 'encargo',
        reviewers: 'Revisor de ruta'
      },
      {
        name: 'Revisor de ruta',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Comprueba que la ruta tenga sentido antes de que Juanse la apruebe: que no falte ni sobre ningún piso y que el orden respete las dependencias.',
        steps: 'revision'
      }
    ],
    lanes: [
      {
        title: 'Proceso de Recepción (8 pasos)',
        steps: [
          { num: 1, name: 'entrada', actor: 'Líder de recepción' },
          { num: 2, name: 'analisis', actor: 'Analista de repositorio', group: 'entender' },
          { num: 3, name: 'encargo', actor: 'Redactor de encargo', group: 'entender' },
          { num: 4, name: 'preguntas', actor: 'Líder de recepción' },
          { num: 5, name: 'ruta', actor: 'Líder de recepción' },
          { num: 6, name: 'programacion', actor: 'Líder de recepción' },
          { num: 7, name: 'revision', actor: 'Revisor de ruta', kind: 'revision' },
          { num: 8, name: 'aprobacion', actor: 'Juanse', kind: 'juanse' }
        ]
      }
    ]
  },
  {
    id: 'frontend-ux',
    folio: '02',
    name: 'Frontend',
    summary: 'Interfaz: componentes, estado y pruebas.',
    color: '#15B2D3',
    opus: 1,
    sonnet: 6,
    stepsCount: 12,
    jobCap: '520.000',
    permissionsStatus: 'escritos',
    loopsStatus: 'por declarar',
    progress: { fichas: true, proceso: true, permisos: true, loops: false },
    agents: [
      {
        name: 'Líder Frontend',
        group: 'Coordina',
        model: 'opus',
        fn: 'Coordina el piso: fija el objetivo, reparte el trabajo, junta las preguntas para Juanse y decide cuándo algo está listo para aprobación. Sin él, seis agentes trabajarían desconectados.',
        steps: 'preguntas, plan, resumen',
        tools: 6
      },
      {
        name: 'Analista de interfaz',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Lee el repositorio y dice qué tiene y qué falla. Evita construir encima de algo mal entendido.',
        steps: 'diagnostico',
        tools: 5
      },
      {
        name: 'Revisor de calidad',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Revisa el código, la accesibilidad y la velocidad. Es un segundo par de ojos distinto del que escribió.',
        steps: 'calidad',
        tools: 8
      },
      {
        name: 'Diseñador UX/UI',
        group: 'Diseña',
        model: 'sonnet',
        fn: 'Decide cómo se ve y cómo se recorre la interfaz. Define el rumbo antes del código y evita rehacer pantallas.',
        steps: 'maqueta, revision-diseno',
        tools: 6
      },
      {
        name: 'Componentes',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Construye las pantallas y sus componentes según la maqueta. Convierte el diseño en algo real.',
        steps: 'componentes',
        tools: 11,
        reviewers: 'Diseñador UX/UI y Revisor de calidad y Tester Frontend'
      },
      {
        name: 'Estado y datos',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Hace que las pantallas muestren y envíen datos bien: formularios, validaciones, llamadas a la API y estado. Una pantalla bonita con datos incorrectos no sirve.',
        steps: 'estado',
        tools: 11,
        reviewers: 'Revisor de calidad y Tester Frontend'
      },
      {
        name: 'Tester Frontend',
        group: 'Prueba y mide',
        model: 'sonnet',
        fn: 'Prueba que todo funcione como lo usará una persona. Encuentra las fallas antes que el usuario.',
        steps: 'pruebas',
        tools: 10
      }
    ],
    lanes: [
      {
        title: 'Proceso de Frontend (12 pasos)',
        steps: [
          { num: 1, name: 'diagnostico', actor: 'Analista de interfaz' },
          { num: 2, name: 'preguntas', actor: 'Líder Frontend' },
          { num: 3, name: 'responder preguntas', actor: 'Juanse', kind: 'juanse' },
          { num: 4, name: 'plan', actor: 'Líder Frontend' },
          { num: 5, name: 'maqueta', actor: 'Diseñador UX/UI' },
          { num: 6, name: 'componentes', actor: 'Componentes', group: 'construir' },
          { num: 7, name: 'estado', actor: 'Estado y datos', group: 'construir' },
          { num: 8, name: 'revision diseno', actor: 'Diseñador UX/UI', kind: 'revision' },
          { num: 9, name: 'pruebas', actor: 'Tester Frontend', group: 'revisar', kind: 'revision' },
          { num: 10, name: 'calidad', actor: 'Revisor de calidad', group: 'revisar', kind: 'revision' },
          { num: 11, name: 'resumen', actor: 'Líder Frontend' },
          { num: 12, name: 'aprobacion', actor: 'Juanse', kind: 'juanse' }
        ]
      }
    ]
  },
  {
    id: 'backend-apis',
    folio: '03',
    name: 'Backend',
    summary: 'Servicios, endpoints y seguridad del servidor.',
    color: '#42A9F2',
    opus: 3,
    sonnet: 5,
    stepsCount: 13,
    jobCap: '560.000',
    permissionsStatus: 'por escribir',
    loopsStatus: 'por declarar',
    progress: { fichas: true, proceso: true, permisos: false, loops: false },
    agents: [
      {
        name: 'Líder Backend',
        group: 'Coordina',
        model: 'opus',
        fn: 'Líder general del piso: fija el objetivo, reparte el trabajo, junta las preguntas repetidas para no preguntarle dos veces lo mismo a Juanse y presenta la única entrega consolidada.',
        steps: 'preguntas, plan, resumen'
      },
      {
        name: 'Analista de backend',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Mapea servicios, endpoints, base de datos, dependencias y problemas. Primero hay que entender cómo está armado.',
        steps: 'diagnostico'
      },
      {
        name: 'Revisor de seguridad y rendimiento',
        group: 'Lee y revisa',
        model: 'opus',
        fn: 'Revisa la autenticación y los permisos, la validación, secretos, manejo de errores y consultas lentas. Una falla de seguridad en el backend es la más cara.',
        steps: 'revision'
      },
      {
        name: 'Arquitecto de API',
        group: 'Diseña',
        model: 'opus',
        fn: 'Define qué pide y qué responde cada endpoint antes de construir. Es lo que conecta con Frontend; sin él, los pisos se rompen entre sí.',
        steps: 'contrato',
        reviewers: 'Revisor de seguridad y rendimiento y Tester Backend'
      },
      {
        name: 'Servicios',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Escribe la lógica de negocio y los endpoints según el contrato. Es el cerebro de la aplicación.',
        steps: 'servicios',
        reviewers: 'Revisor de seguridad y rendimiento y Tester Backend'
      },
      {
        name: 'Persistencia',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Maneja cómo se guardan los datos de la aplicación: modelos, consultas y migraciones. Datos mal guardados dañan todo lo demás.',
        steps: 'persistencia',
        reviewers: 'Revisor de seguridad y rendimiento y Tester Backend'
      },
      {
        name: 'Integraciones',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Conecta con servicios externos: pagos, correo, mensajería, webhooks y colas. Casi toda aplicación depende de ellos, y fallan a su manera.',
        steps: 'integraciones',
        reviewers: 'Revisor de seguridad y rendimiento y Tester Backend'
      },
      {
        name: 'Tester Backend',
        group: 'Prueba y mide',
        model: 'sonnet',
        fn: 'Prueba que la lógica funcione y que la API cumpla lo acordado. Detecta lo que se rompe sin que se note. Incluye pruebas de acceso indebido sobre los permisos.',
        steps: 'pruebas'
      }
    ],
    lanes: [
      {
        title: 'Proceso de Backend (13 pasos)',
        steps: [
          { num: 1, name: 'diagnostico', actor: 'Analista de backend' },
          { num: 2, name: 'preguntas', actor: 'Líder Backend' },
          { num: 3, name: 'responder preguntas', actor: 'Juanse', kind: 'juanse' },
          { num: 4, name: 'plan', actor: 'Líder Backend' },
          { num: 5, name: 'contrato', actor: 'Arquitecto de API' },
          { num: 6, name: 'servicios', actor: 'Servicios', group: 'construir' },
          { num: 7, name: 'persistencia', actor: 'Persistencia', group: 'construir' },
          { num: 8, name: 'integraciones', actor: 'Integraciones', group: 'construir', optional: true },
          { num: 9, name: 'aprobar migraciones', actor: 'Juanse', kind: 'juanse' },
          { num: 10, name: 'pruebas', actor: 'Tester Backend', group: 'revisar', kind: 'revision' },
          { num: 11, name: 'revision', actor: 'Revisor de seguridad y rendimiento', group: 'revisar', kind: 'revision' },
          { num: 12, name: 'resumen', actor: 'Líder Backend' },
          { num: 13, name: 'aprobacion', actor: 'Juanse', kind: 'juanse' }
        ]
      }
    ]
  },
  {
    id: 'datos-sql',
    folio: '04',
    name: 'Datos',
    summary: 'Tablas, consultas y migraciones.',
    color: '#22C55E',
    opus: 3,
    sonnet: 2,
    stepsCount: 12,
    jobCap: '440.000',
    permissionsStatus: 'por escribir',
    loopsStatus: 'por declarar',
    progress: { fichas: true, proceso: true, permisos: false, loops: false },
    agents: [
      {
        name: 'Líder de datos',
        group: 'Coordina',
        model: 'opus',
        fn: 'Coordina el piso: fija el objetivo, ordena el trabajo, junta las preguntas para Juanse y decide cuándo algo está listo para aprobación.',
        steps: 'preguntas, plan, resumen'
      },
      {
        name: 'Analista de datos',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Revisa qué hay en las tablas, cuánto pesan, cómo se relacionan y qué está mal. Primero hay que entender los datos.',
        steps: 'diagnostico'
      },
      {
        name: 'Revisor de rendimiento y seguridad de datos',
        group: 'Lee y revisa',
        model: 'opus',
        fn: 'Revisa que la base sea rápida, tenga respaldos y proteja los datos sensibles, y que no se haya perdido información. Es un segundo par de ojos distinto del que migró.',
        steps: 'revision-copia, revision-final'
      },
      {
        name: 'Arquitecto de datos',
        group: 'Diseña',
        model: 'opus',
        fn: 'Diseña cómo deben organizarse los datos y cómo se pasa del modelo actual al nuevo. Un mal modelo se paga en todo lo demás.',
        steps: 'diseno',
        reviewers: 'Revisor de rendimiento y seguridad de datos'
      },
      {
        name: 'Migración de datos',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Mueve y transforma los datos con copia previa y marcha atrás. Es el único del piso que puede tocar datos, y solo con aprobación.',
        steps: 'migracion-copia, migracion-real',
        reviewers: 'Revisor de rendimiento y seguridad de datos'
      }
    ],
    lanes: [
      {
        title: 'Proceso de Datos (12 pasos)',
        steps: [
          { num: 1, name: 'diagnostico', actor: 'Analista de datos' },
          { num: 2, name: 'preguntas', actor: 'Líder de datos' },
          { num: 3, name: 'responder preguntas', actor: 'Juanse', kind: 'juanse' },
          { num: 4, name: 'plan', actor: 'Líder de datos' },
          { num: 5, name: 'diseno', actor: 'Arquitecto de datos' },
          { num: 6, name: 'migracion copia', actor: 'Migración de datos' },
          { num: 7, name: 'revision copia', actor: 'Revisor de rendimiento y seguridad de datos', kind: 'revision' },
          { num: 8, name: 'aprobar migracion real', actor: 'Juanse', kind: 'juanse' },
          { num: 9, name: 'migracion real', actor: 'Migración de datos' },
          { num: 10, name: 'revision final', actor: 'Revisor de rendimiento y seguridad de datos', kind: 'revision' },
          { num: 11, name: 'resumen', actor: 'Líder de datos' },
          { num: 12, name: 'aprobacion', actor: 'Juanse', kind: 'juanse' }
        ]
      }
    ]
  },
  {
    id: 'ai-engineering',
    folio: '05',
    name: 'AI Engineering y LLMOps',
    summary: 'La fábrica que construye a los demás agentes.',
    color: '#7C5CF2',
    opus: 3,
    sonnet: 9,
    stepsCount: 17,
    jobCap: '720.000',
    permissionsStatus: 'escritos',
    loopsStatus: 'declarados en las fichas',
    progress: { fichas: true, proceso: true, permisos: true, loops: true },
    agents: [
      {
        name: 'Líder AI Engineering y LLMOps',
        group: 'Coordina',
        model: 'opus',
        fn: 'Coordina la fábrica de agentes: reparte el encargo, junta los trabajos y presenta el plan a Juanse.',
        steps: 'preguntas, plan, resumen',
        tools: 6,
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Analista de IA',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Escanea el repositorio o el encargo y dice qué agentes, loops y arnés hacen falta.',
        steps: 'escaneo',
        tools: 5,
        loops: ['diseñado', 'no aplica', 'no aplica', 'no aplica']
      },
      {
        name: 'Revisor de seguridad y costos de IA',
        group: 'Lee y revisa',
        model: 'opus',
        fn: 'Revisa seguridad, permisos y costos antes de que el trabajo llegue a Juanse.',
        steps: 'seguridad-costos',
        tools: 7,
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Arquitecto de agentes y orquestación',
        group: 'Diseña',
        model: 'opus',
        fn: 'Diseña los agentes y las orquestaciones: quién hace qué, en qué orden y con qué loops.',
        steps: 'diseno',
        tools: 6,
        reviewers: 'Evaluador de IA y Revisor de seguridad y costos de IA',
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Modelo y costo',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Elige el modelo de cada agente y vigila el costo en tokens.',
        steps: 'modelo',
        tools: 7,
        reviewers: 'Evaluador de IA y Revisor de seguridad y costos de IA',
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Herramientas y permisos',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Decide qué herramientas y qué rutas puede tocar cada agente.',
        steps: 'herramientas',
        tools: 7,
        reviewers: 'Evaluador de IA y Revisor de seguridad y costos de IA',
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Memoria y RAG',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Construye la memoria y el RAG de los agentes, con citas y embeddings locales.',
        steps: 'memoria-rag',
        tools: 8,
        reviewers: 'Evaluador de IA y Revisor de seguridad y costos de IA',
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Trazas y mejora',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Lee las trazas y propone mejoras al arnés de los demás (Loop 4).',
        steps: 'trazas',
        tools: 7,
        reviewers: 'Evaluador de IA y Revisor de seguridad y costos de IA',
        loops: ['diseñado', 'diseñado', 'no aplica', 'pendiente']
      },
      {
        name: 'Prompts',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Escribe y afina las instrucciones de cada agente.',
        steps: 'prompts',
        tools: 7,
        reviewers: 'Evaluador de IA y Revisor de seguridad y costos de IA',
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Arnés',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Construye el arnés de cada agente: el Loop 1 con sus herramientas, límites y trazas.',
        steps: 'arnes',
        tools: 7,
        reviewers: 'Evaluador de IA y Revisor de seguridad y costos de IA',
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Orquestación',
        group: 'Construye',
        model: 'sonnet',
        fn: 'Conecta a los agentes en grafos: orden, paralelos, correcciones y puertas de aprobación.',
        steps: 'orquestacion',
        tools: 8,
        reviewers: 'Evaluador de IA y Revisor de seguridad y costos de IA',
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      },
      {
        name: 'Evaluador de IA',
        group: 'Prueba y mide',
        model: 'sonnet',
        fn: 'Escribe las rúbricas y los casos de prueba y mide si los agentes y el RAG funcionan.',
        steps: 'linea-base, evaluacion',
        tools: 10,
        loops: ['diseñado', 'diseñado', 'no aplica', 'no aplica']
      }
    ],
    lanes: [
      {
        title: 'Proceso de AI Engineering y LLMOps (17 pasos)',
        steps: [
          { num: 1, name: 'escaneo', actor: 'Analista de IA' },
          { num: 2, name: 'preguntas', actor: 'Líder AI Engineering y LLMOps' },
          { num: 3, name: 'responder preguntas', actor: 'Juanse', kind: 'juanse' },
          { num: 4, name: 'plan', actor: 'Líder AI Engineering y LLMOps' },
          { num: 5, name: 'diseno', actor: 'Arquitecto de agentes y orquestación' },
          { num: 6, name: 'linea base', actor: 'Evaluador de IA' },
          { num: 7, name: 'modelo', actor: 'Modelo y costo', group: 'ola-1', optional: true },
          { num: 8, name: 'herramientas', actor: 'Herramientas y permisos', group: 'ola-1', optional: true },
          { num: 9, name: 'memoria rag', actor: 'Memoria y RAG', group: 'ola-1', optional: true },
          { num: 10, name: 'trazas', actor: 'Trazas y mejora', group: 'ola-1', optional: true },
          { num: 11, name: 'prompts', actor: 'Prompts', group: 'ola-2', optional: true },
          { num: 12, name: 'arnes', actor: 'Arnés', group: 'ola-2', optional: true },
          { num: 13, name: 'orquestacion', actor: 'Orquestación', optional: true },
          { num: 14, name: 'evaluacion', actor: 'Evaluador de IA', group: 'revisar', kind: 'revision' },
          { num: 15, name: 'seguridad costos', actor: 'Revisor de seguridad y costos de IA', group: 'revisar', kind: 'revision' },
          { num: 16, name: 'resumen', actor: 'Líder AI Engineering y LLMOps' },
          { num: 17, name: 'aprobacion', actor: 'Juanse', kind: 'juanse' }
        ]
      }
    ]
  },
  {
    id: 'marketing-digital',
    folio: '06',
    name: 'Marketing digital',
    summary: 'Libros digitales y videos cortos.',
    color: '#E03A5C',
    opus: 5,
    sonnet: 8,
    stepsCount: 17,
    jobCap: '760.000',
    permissionsStatus: 'por escribir',
    loopsStatus: 'por declarar',
    progress: { fichas: true, proceso: true, permisos: false, loops: false },
    agents: [
      {
        name: 'Líder de marketing digital',
        group: 'Coordina',
        model: 'opus',
        fn: 'Coordina las dos orquestaciones del piso, valida los encargos, presenta las aprobaciones a Juanse y arma el paquete para Hotmart.',
        steps: 'encargo, paquete, encargo'
      },
      {
        name: 'Curador de contenido',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Reúne el contenido propio de Juanse para el tema del libro y marca lo sensible. Evita que entre algo que no es suyo.',
        steps: 'curaduria'
      },
      {
        name: 'Editor de libros',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Revisa claridad, exactitud, estructura y tono del libro. Es un par de ojos distinto del que escribió.',
        steps: 'edicion'
      },
      {
        name: 'Revisor de cumplimiento',
        group: 'Lee y revisa',
        model: 'opus',
        fn: 'Revisa derechos, afirmaciones de salud o de dinero, datos personales y que la ficha no prometa de más. Un error aquí es el más caro.',
        steps: 'cumplimiento'
      },
      {
        name: 'Analista de rendimiento',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Mide qué pasó con cada video y cada libro y manda lo aprendido al Estratega. Es el loop de mejora del piso.',
        steps: 'analisis'
      },
      {
        name: 'Revisor de guion',
        group: 'Lee y revisa',
        model: 'opus',
        fn: 'Revisa que el libro se presente abiertamente, que lo dicho tenga sustento, que el gancho retenga y que el guion no repita videos anteriores.',
        steps: 'revision-guion'
      },
      {
        name: 'Revisor de video',
        group: 'Lee y revisa',
        model: 'sonnet',
        fn: 'Revisa la duración, el audio, los subtítulos y que el video coincida con el guion aprobado.',
        steps: 'revision-video'
      },
      {
        name: 'Arquitecto de libros',
        group: 'Diseña',
        model: 'opus',
        fn: 'Decide la promesa del libro, para quién es, los capítulos y la extensión. Es el plano del que depende todo lo demás.',
        steps: 'plano',
        reviewers: 'Revisor de cumplimiento'
      },
      {
        name: 'Estratega de contenido',
        group: 'Diseña',
        model: 'opus',
        fn: 'Planea la serie de videos de cada libro: ángulos de necesidad real, distintos entre sí, y lo que se aprendió de las series anteriores.',
        steps: 'plan'
      },
      {
        name: 'Redactor de libros',
        group: 'Escribe contenido',
        model: 'sonnet',
        fn: 'Escribe el libro siguiendo el plano y prepara la ficha de venta.',
        steps: 'redaccion',
        reviewers: 'Editor de libros y Revisor de cumplimiento'
      },
      {
        name: 'Guionista',
        group: 'Escribe contenido',
        model: 'sonnet',
        fn: 'Escribe cada guion como una conversación entre personajes en caricatura, de 1 a 3 minutos, que retiene la atención y presenta el libro abiertamente al final.',
        steps: 'guion',
        reviewers: 'Revisor de guion'
      },
      {
        name: 'Productor de video',
        group: 'Produce',
        model: 'sonnet',
        fn: 'Arma el video en caricatura con las herramientas del catálogo: voces, imágenes o animación, subtítulos, montaje y miniatura.',
        steps: 'produccion',
        reviewers: 'Revisor de video'
      },
      {
        name: 'Publicador y promotor',
        group: 'Publica',
        model: 'sonnet',
        fn: 'Programa cada video aprobado en YouTube a la hora acordada, con el enlace al libro y el aviso de promoción, y prepara la promoción orgánica.',
        steps: 'publicacion'
      }
    ],
    lanes: [
      {
        title: 'Proceso «libros» (8 pasos)',
        steps: [
          { num: 1, name: 'encargo', actor: 'Líder de marketing digital' },
          { num: 2, name: 'curaduria', actor: 'Curador de contenido' },
          { num: 3, name: 'plano', actor: 'Arquitecto de libros' },
          { num: 4, name: 'redaccion', actor: 'Redactor de libros' },
          { num: 5, name: 'edicion', actor: 'Editor de libros', kind: 'revision' },
          { num: 6, name: 'cumplimiento', actor: 'Revisor de cumplimiento', kind: 'revision' },
          { num: 7, name: 'aprobacion', actor: 'Juanse', kind: 'juanse' },
          { num: 8, name: 'paquete', actor: 'Líder de marketing digital' }
        ]
      },
      {
        title: 'Proceso «videos» (9 pasos)',
        steps: [
          { num: 1, name: 'encargo', actor: 'Líder de marketing digital' },
          { num: 2, name: 'plan', actor: 'Estratega de contenido' },
          { num: 3, name: 'guion', actor: 'Guionista' },
          { num: 4, name: 'revision guion', actor: 'Revisor de guion', kind: 'revision' },
          { num: 5, name: 'produccion', actor: 'Productor de video' },
          { num: 6, name: 'revision video', actor: 'Revisor de video', kind: 'revision' },
          { num: 7, name: 'aprobacion', actor: 'Juanse', kind: 'juanse' },
          { num: 8, name: 'publicacion', actor: 'Publicador y promotor' },
          { num: 9, name: 'analisis', actor: 'Analista de rendimiento' }
        ]
      }
    ]
  },
  {
    id: 'devops-cloud',
    folio: '07',
    name: 'DevOps y LLMOps de producción',
    summary: 'Despliegue y operación. El LLMOps de producción llega cuando haya una aplicación con IA publicada.',
    color: '#8FA3C4',
    empty: true,
    opus: 0,
    sonnet: 0,
    stepsCount: 0,
    jobCap: '—',
    permissionsStatus: 'pendiente',
    loopsStatus: 'pendiente',
    progress: { fichas: false, proceso: false, permisos: false, loops: false },
    agents: [],
    lanes: []
  },
  {
    id: 'costos-eficiencia',
    folio: '08',
    name: 'Costos',
    summary: 'Gasto y eficiencia.',
    color: '#E06BA2',
    empty: true,
    opus: 0,
    sonnet: 0,
    stepsCount: 0,
    jobCap: '—',
    permissionsStatus: 'pendiente',
    loopsStatus: 'pendiente',
    progress: { fichas: false, proceso: false, permisos: false, loops: false },
    agents: [],
    lanes: []
  }
];

function cloneBaseline() {
  return structuredClone(BASELINE_DEPARTMENTS);
}

function normalizeLoopState(rawState) {
  const s = String(rawState || 'pendiente').toLowerCase();
  if (s === 'no-aplica' || s === 'no aplica') return 'no aplica';
  if (s === 'diseñado' || s === 'disenado') return 'diseñado';
  return 'pendiente';
}

function mergeLiveDepartment(baseDept, liveDept) {
  const agentNameById = new Map((liveDept.agentes || []).map((a) => [a.id, a.nombre || a.id]));
  const existingByName = new Map((baseDept.agents || []).map((a) => [a.name.toLowerCase(), a]));

  const mergedAgents = (liveDept.agentes || []).map((liveAg) => {
    const prev = existingByName.get(String(liveAg.nombre || '').toLowerCase());
    const loopArr = Array.isArray(liveAg.loops)
      ? [1, 2, 3, 4].map((n) => {
          const found = liveAg.loops.find((l) => Number(l.n) === n);
          return normalizeLoopState(found?.estado);
        })
      : prev?.loops;

    const toolCount = Array.isArray(liveAg.arnes?.herramientas)
      ? liveAg.arnes.herramientas.length
      : prev?.tools;

    const reviewers = Array.isArray(liveAg.revisado_por) && liveAg.revisado_por.length
      ? liveAg.revisado_por.map((rid) => agentNameById.get(rid) || rid).join(' y ')
      : prev?.reviewers;

    const rawModel =
      liveAg.modelo && typeof liveAg.modelo === 'object'
        ? liveAg.modelo.familia || liveAg.modelo.nombre || liveAg.modelo.id
        : liveAg.modelo;
    const model = String(rawModel || prev?.model || 'sonnet').toLowerCase();

    return {
      id: liveAg.id,
      name: liveAg.nombre || prev?.name || liveAg.id,
      group: ROLE_ORDER_MAP.get(String(liveAg.rol || '').toLowerCase()) || prev?.group || 'Construye',
      model,
      fn: liveAg.funcion || prev?.fn || '',
      steps: Array.isArray(liveAg.pasos) ? liveAg.pasos.join(', ') : (prev?.steps || ''),
      tools: toolCount,
      reviewers,
      loops: loopArr
    };
  });

  const lanes = Array.isArray(liveDept.orquestaciones) && liveDept.orquestaciones.length
    ? liveDept.orquestaciones.map((orq) => ({
        title: `Proceso de ${liveDept.nombre || baseDept.name} (${(orq.pasos || []).length} pasos)`,
        steps: (orq.pasos || []).map((st, idx) => {
          const actorIds = Array.isArray(st.agentes) ? st.agentes : [];
          const actorName = st.tipo === 'aprobacion'
            ? 'Juanse'
            : actorIds.map((aid) => agentNameById.get(aid) || aid).join(', ') || 'Equipo';
          return {
            num: idx + 1,
            name: String(st.nombre || st.id).replace(/-/g, ' '),
            actor: actorName,
            kind: st.tipo === 'aprobacion' ? 'juanse' : st.tipo === 'revision' ? 'revision' : undefined,
            group: st.grupo_paralelo || undefined,
            optional: Boolean(st.opcional)
          };
        })
      }))
    : baseDept.lanes;

  const opusCount = mergedAgents.filter((a) => a.model === 'opus').length;
  const sonnetCount = mergedAgents.filter((a) => a.model === 'sonnet').length;
  const stepsCount = lanes.reduce((sum, l) => sum + l.steps.length, 0) || baseDept.stepsCount;

  return {
    ...baseDept,
    liveConnected: true,
    empty: mergedAgents.length === 0,
    agents: mergedAgents,
    lanes,
    opus: opusCount,
    sonnet: sonnetCount,
    stepsCount,
    jobCap: mergedAgents.length ? `${((mergedAgents.length + 6) * 40).toLocaleString('es-CO')}.000` : baseDept.jobCap
  };
}

/**
 * Carga las fuentes reales (`/__panel-agentes/real.json` y `/__panel-agentes/loop.json`)
 * y construye los 8 expedientes normalizados para el tablero.
 */
export async function loadTableroData() {
  const departments = cloneBaseline();
  let liveFeedConnected = false;
  let liveRunsCount = 0;

  try {
    const [panelRes, loopRes] = await Promise.all([
      fetch('/__panel-agentes/real.json', { cache: 'no-store' }).catch(() => null),
      fetch('/__panel-agentes/loop.json', { cache: 'no-store' }).catch(() => null)
    ]);

    if (panelRes?.ok) {
      const json = await panelRes.json();
      if (json?.version === 1 && Array.isArray(json.departamentos)) {
        liveFeedConnected = true;
        const byId = new Map(departments.map((d, idx) => [d.id, idx]));
        json.departamentos.forEach((liveDept) => {
          const idx = byId.get(liveDept.id);
          if (idx !== undefined) {
            departments[idx] = mergeLiveDepartment(departments[idx], liveDept);
          }
        });
      }
    }

    if (loopRes?.ok) {
      const loopJson = await loopRes.json();
      const activeRuns = Array.isArray(loopJson?.pisos)
        ? loopJson.pisos.filter((p) => p.corrida && p.corrida.estado === 'en_curso').length
        : 0;
      liveRunsCount = activeRuns;
    }
  } catch {
    // Silencioso: conserva el catálogo base si el preview estático no sirve el middleware
  }

  return {
    departments,
    liveFeedConnected,
    liveRunsCount
  };
}
