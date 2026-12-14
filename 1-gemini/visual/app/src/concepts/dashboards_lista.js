/**
 * ============================================================================
 * DEVMINUS · CATÁLOGO DE DASHBOARDS (0 A 13)
 * ============================================================================
 * Fuente única de dashboards para la navegación superior del Campus Concepto 4.
 * Cada dashboard indica su número, nombre, destino, descripción ("Qué responde")
 * y la marca de datos de ejemplo.
 */

export const DASHBOARDS_LISTA = [
  {
    number: 0,
    id: 'dashboard-inicio',
    name: 'Inicio',
    destText: 'Dashboard principal · route=inicio',
    type: 'external_dashboard',
    route: 'inicio',
    url: 'http://localhost:5174/?route=inicio',
    summary: 'Visión consolidada de la Sovereign Cyber-Foundry, estado de las 4 fábricas y métricas de agentes en tiempo real.',
    whatItAnswers: '¿Cuál es la salud global del sistema y qué proyectos están activos hoy?',
    tag: 'Ejemplo'
  },
  {
    number: 1,
    id: 'dashboard-agentes',
    name: 'Agentes',
    destText: 'Dashboard principal · route=agentes',
    type: 'external_dashboard',
    route: 'agentes',
    url: 'http://localhost:5174/?route=agentes',
    summary: 'Rendimiento por agente, tasa de éxito en tareas, roles asignados y latencia por modelo.',
    whatItAnswers: '¿Cómo rinde cada agente y cuáles presentan cuellos de botella?',
    tag: 'Ejemplo'
  },
  {
    number: 2,
    id: 'dashboard-loops',
    name: 'Loops',
    destText: 'Dashboard principal · route=loops',
    type: 'external_dashboard',
    route: 'loops',
    url: 'http://localhost:5174/?route=loops',
    summary: 'Ciclos de orquestación autónoma, bucles de retroalimentación y reintentos automáticos.',
    whatItAnswers: '¿Cuántas iteraciones toma cerrar un loop y dónde ocurren fallos recurrentes?',
    tag: 'Ejemplo'
  },
  {
    number: 3,
    id: 'dashboard-arnes',
    name: 'Arnés',
    destText: 'Dashboard principal · route=arnes',
    type: 'external_dashboard',
    route: 'arnes',
    url: 'http://localhost:5174/?route=arnes',
    summary: 'Estado de contratos de interfaz, pruebas de arnés y comunicación inter-agente.',
    whatItAnswers: '¿Cumplen los agentes el contrato estricto de entrada/salida y herramientas?',
    tag: 'Ejemplo'
  },
  {
    number: 4,
    id: 'dashboard-llmops',
    name: 'LLM / LLMOps',
    destText: 'Dashboard principal · route=llmops',
    type: 'external_dashboard',
    route: 'llmops',
    url: 'http://localhost:5174/?route=llmops',
    summary: 'Modelos y router de cada agente, tokens, latencia por paso y trazas',
    whatItAnswers: '¿Qué modelos se usan, cómo se enrutan y cómo se observan?',
    tag: 'Ejemplo'
  },
  {
    number: 5,
    id: 'dashboard-evals',
    name: 'Evals',
    destText: 'Dashboard principal · route=evals',
    type: 'external_dashboard',
    route: 'evals',
    url: 'http://localhost:5174/?route=evals',
    summary: 'Suite de evaluaciones automáticas, benchmarks de precisión, regresiones y puntuaciones comparativas.',
    whatItAnswers: '¿Superan los entregables el umbral mínimo de calidad antes del despliegue?',
    tag: 'Ejemplo'
  },
  {
    number: 6,
    id: 'dashboard-costos',
    name: 'Costos',
    destText: 'Dashboard principal · route=costos',
    type: 'external_dashboard',
    route: 'costos',
    url: 'http://localhost:5174/?route=costos',
    summary: 'Desglose de costos por departamento, modelo, tarea y proyección presupuestaria mensual.',
    whatItAnswers: '¿Cuánto cuesta cada artefacto generado y dónde optimizar gasto de cómputo?',
    tag: 'Ejemplo'
  },
  {
    number: 7,
    id: 'dashboard-enterprise',
    name: 'Claude Enterprise',
    destText: 'Dashboard principal · route=enterprise',
    type: 'external_dashboard',
    route: 'enterprise',
    url: 'http://localhost:5174/?route=enterprise',
    summary: 'Simulación: cuánto costaría la oficina si cada agente tuviera un asiento de Claude Enterprise',
    whatItAnswers: '¿Cuánto costaría la oficina con asientos de Claude Enterprise?',
    tag: 'Ejemplo'
  },
  {
    number: 8,
    id: 'dashboard-panel-agentes',
    name: 'Panel de agentes · AI Engineering',
    destText: 'App 3D · PanelAgentesModal',
    type: 'office_panel',
    action: 'openPanelAgentes',
    summary: 'Matriz de control en tiempo real de los 8 agentes de la oficina de AI Engineering con estado y tareas en curso.',
    whatItAnswers: '¿Qué agente está trabajando en este momento y en qué paso del pipeline está?',
    tag: 'Ejemplo'
  },
  {
    number: 9,
    id: 'dashboard-archivador',
    name: 'Archivador general',
    destText: 'App 3D · ArchivadorModal',
    type: 'archivador_modal',
    action: 'openArchivadorModal',
    summary: 'Fichas técnicas, planos de hangares, memoria del proyecto y documentación histórica indexada.',
    whatItAnswers: '¿Dónde están almacenadas las especificaciones y contratos de cada módulo?',
    tag: 'Ejemplo'
  },
  {
    number: 10,
    id: 'dashboard-decisiones',
    name: 'Bandeja de decisiones',
    destText: 'App 3D · Bandeja de Decisiones',
    type: 'decisiones_widget',
    action: 'openDecisionesWidget',
    summary: 'Peticiones de aprobación humana pendientes, diffs de código y validaciones de Juanse.',
    whatItAnswers: '¿Qué decisiones críticas requieren aprobación humana antes de continuar?',
    tag: 'Ejemplo'
  },
  {
    number: 11,
    id: 'dashboard-tablero',
    name: 'Tablero de proyectos',
    destText: 'App 3D · TableroAgentesOverlay',
    type: 'tablero_overlay',
    action: 'openTableroAgentes',
    summary: 'Visor kanban superpuesto con entregables, épicas activas y estado de avance de la megafactoría.',
    whatItAnswers: '¿Cuál es el porcentaje de avance del hito actual y qué tareas faltan?',
    tag: 'Ejemplo'
  },
  {
    number: 12,
    id: 'dashboard-cicd',
    name: 'Pipeline CI/CD',
    destText: 'Dashboard principal · route=cicd',
    type: 'external_dashboard',
    route: 'cicd',
    url: 'http://localhost:5174/?route=cicd',
    secondaryAction: 'flyToCicdScreen',
    secondaryLabel: 'Ver en la escena 3D',
    summary: 'Tablero de 22 indicadores LLMOps fase por fase (A a T), historial de 8 escaneos y tabla «Qué resolver primero».',
    whatItAnswers: '¿Cuáles de los 22 indicadores están en meta, en atención o en rojo, y qué resolver primero?',
    tag: 'Ejemplo'
  },
  {
    number: 13,
    id: 'dashboard-memoria-evals',
    name: 'Monitores de Memoria y Evals',
    destText: 'Hangares Memoria y Evals · Pantallas',
    type: '3d_screen',
    action: 'flyToMemoriaEvals',
    summary: 'Tríos de monitores dedicados dentro de los hangares de Memoria y Evals con telemetría en vivo.',
    whatItAnswers: '¿Cómo responde la memoria semántica y qué porcentaje de tests unitarios aprueban?',
    tag: 'Ejemplo'
  },
  {
    number: 14,
    id: 'dashboard-versiones-aprobadas',
    name: 'Versiones aprobadas',
    destText: 'Por crear · Gobernanza de versiones',
    type: 'external_dashboard',
    porCrear: true,
    summary: 'Versión vigente de fichas, rúbricas, prompts y grafos, y cómo revertir a una versión anterior.',
    whatItAnswers: '¿Qué versión está vigente en cada pieza del agente y cómo revertimos si algo falla?',
    tag: 'Por crear'
  },
  {
    number: 15,
    id: 'dashboard-trazas-alertas',
    name: 'Trazas y alertas',
    destText: 'Por crear · Trazas de corridas',
    type: 'external_dashboard',
    porCrear: true,
    summary: 'Trazas encendidas desde la primera corrida, errores, avisos y promoción de trazas fallidas a casos de examen.',
    whatItAnswers: '¿Qué ocurrió paso a paso en cada corrida y qué fallos deben convertirse en casos de prueba?',
    tag: 'Por crear'
  },
  {
    number: 16,
    id: 'dashboard-avance-construccion',
    name: 'Avance de construcción',
    destText: 'Por crear · Construcción por departamento',
    type: 'external_dashboard',
    porCrear: true,
    summary: 'Los 7 puntos de cada departamento · El siguiente paso y su modelo.',
    whatItAnswers: '¿Qué falta construir en cada departamento y cuál es el siguiente paso con su modelo?',
    tag: 'Por crear'
  },
  {
    number: 17,
    id: 'dashboard-calidad-contra-costo',
    name: 'Calidad contra costo',
    destText: 'Por crear · Frontera calidad vs. tokens',
    type: 'external_dashboard',
    porCrear: true,
    summary: 'La opción más barata que pasa el umbral · Nota y tokens de cada versión.',
    whatItAnswers: '¿Cuál es la configuración más económica que supera el umbral mínimo de calidad?',
    tag: 'Por crear'
  },
  {
    number: 18,
    id: 'dashboard-eficiencia-agentes',
    name: 'Eficiencia de agentes',
    destText: 'Por crear · Tokens por trabajo aprobado',
    type: 'external_dashboard',
    porCrear: true,
    summary: 'Tokens por trabajo aprobado · Agentes que más rehacen y más cuestan.',
    whatItAnswers: '¿Cuántos tokens cuesta cada trabajo aprobado y qué agentes rehacen más?',
    tag: 'Por crear'
  },
  {
    number: 19,
    id: 'dashboard-buenas-practicas-llmops',
    name: 'LLMOps',
    destText: 'Dashboard principal · route=buenas-practicas',
    type: 'external_dashboard',
    route: 'buenas-practicas',
    url: 'http://localhost:5174/?alcance=oficina-ai&route=buenas-practicas',
    summary: 'Cumplimiento de las 63 prácticas LLMOps por departamento, obligatorias en falla, alertas activas y registro de excepciones.',
    whatItAnswers: '¿Cuántas de las 63 prácticas LLMOps cumple cada departamento y qué hay que resolver primero?',
    tag: 'Ejemplo'
  },
  {
    number: 20,
    id: 'dashboard-agentops',
    name: 'AgentOps',
    destText: 'Dashboard principal · route=agentops',
    type: 'external_dashboard',
    route: 'agentops',
    url: 'http://localhost:5174/?alcance=oficina-ai&route=agentops',
    summary: 'Las 16 prácticas e indicadores operativos para vigilar agentes que deciden y actúan, con 8 prácticas compartidas con LLMOps.',
    whatItAnswers: '¿Qué hace cada agente, con qué permiso, cuánto cuesta y si se puede investigar cuando falla?',
    tag: 'Ejemplo'
  },
  {
    number: 21,
    id: 'dashboard-rag-documentacion',
    name: 'Dashboard RAG Documentación',
    destText: 'Dashboard principal · route=rag-documentacion',
    type: 'external_dashboard',
    route: 'rag-documentacion',
    url: 'http://localhost:5174/?alcance=oficina-ai&route=rag-documentacion',
    summary: 'Los 44 indicadores del RAG de documentos y la tabla de calificación, caso por caso.',
    whatItAnswers: '¿El buscador de la documentación encuentra lo correcto y responde bien?',
    tag: 'Ejemplo'
  }
];
