/**
 * ============================================================================
 * DATOS DEL DEPARTAMENTO: CIBERSEGURIDAD (TORRE DEVMINUS · P51–P56)
 * ============================================================================
 * Estructura de sala idéntica a Frontend & UX:
 * - 8 puestos de trabajo distribuidos en dos islas (4 por lado).
 * - Puesto central del Líder en plataforma circular.
 * - Puesto frontal de Juanse (aprobación humana).
 * - Todo el contenido marcado como «EJEMPLO».
 */

export const CIBERSEGURIDAD_DATA = {
  id: 'oficina-ciberseguridad',
  pisoId: 'seguridad',
  name: 'Oficina Ciberseguridad',
  departmentTitle: 'CIBERSEGURIDAD',
  subtitle: 'Torre DevMinus · Pisos P51–P56 · SOC, Incident Response y Ciberdefensa (EJEMPLO)',

  letrero: {
    titulo: 'CIBERSEGURIDAD',
    subtitulo: 'DevMinus · Pisos P51–P56 · Centro de Operaciones'
  },

  harnessConfig: {
    version: '1.0',
    vueltasMaximas: 3,
    topePorLlamada: 40000,
    topeTrabajo: 400000,
    fuenteGrafo: 'simulado/ciberseguridad-grafo.json',
    fuenteOrquestacion: 'simulado/ciberdefensa-orquestacion.md'
  },

  deliverable: {
    type: 'security-audit',
    title: 'Informe de Postura de Seguridad, Hardening y Auditoría Zero Trust (EJEMPLO)',
    status: 'completed',
    repositoryUrl: '',

    previewImage: {
      url: '',
      caption: 'Topología de perímetros microsegmentados y matriz de mitigación',
      mockupKind: 'security-matrix'
    },

    buildCycle: {
      currentLoop: 1,
      maxLoops: 3,
      activeStage: 'Monitoreo continuo de eventos y auditoría de perímetros (EJEMPLO)',
      iterationChanges: [
        {
          loop: 1,
          summary: 'Ciclo 1: Escaneo de superficie de ataque, rotación de claves y hardening de contenedores (EJEMPLO)'
        }
      ]
    },

    anatomy: {
      blocks: [
        {
          id: 'blk-siem',
          title: '1. TELEMETRÍA & SIEM',
          owner: 'Puesto 1',
          color: '#ef4444',
          subcomponents: ['Ingesta de logs (EJEMPLO)', 'Correlación en tiempo real', 'Alertas de anomalías']
        },
        {
          id: 'blk-vuln',
          title: '2. VULNERABILIDADES & SAST',
          owner: 'Puesto 3',
          color: '#f97316',
          subcomponents: ['Escaneo de dependencias (EJEMPLO)', 'Auditoría estática', 'Score CVSS']
        },
        {
          id: 'blk-ir',
          title: '3. RESPUESTA A INCIDENTES',
          owner: 'Líder',
          color: '#eab308',
          subcomponents: ['Aislamiento preventivo (EJEMPLO)', 'Contención Zero Trust', 'Playbooks SOC']
        }
      ]
    }
  },

  commandButtons: [
    {
      id: 'deliverable',
      num: '1',
      label: 'Entregable',
      iconId: 'deliverable',
      screenMode: 'deliverable',
      description: 'Informe de seguridad, postura y matriz de mitigación (EJEMPLO)'
    },
    {
      id: 'harness',
      num: '2',
      label: 'Arnés',
      iconId: 'harness',
      screenMode: 'arnes',
      description: 'Estado de agentes y reglas de seguridad (EJEMPLO)'
    },
    {
      id: 'orchestration',
      num: '3',
      label: 'Orquestación',
      iconId: 'orchestration',
      screenMode: 'orquestacion',
      description: 'Flujo de respuesta ante incidentes (EJEMPLO)'
    },
    {
      id: 'loop',
      num: '4',
      label: 'Bucle',
      iconId: 'loop',
      screenMode: 'bucle',
      description: 'Vueltas de remediación y verificación (EJEMPLO)'
    },
    {
      id: 'repo',
      num: '5',
      label: 'Repositorio',
      iconId: 'repo',
      screenMode: 'repositorio',
      description: 'Copia aislada de configuración de seguridad (EJEMPLO)'
    },
    {
      id: 'metrics',
      num: '6',
      label: 'Métricas',
      iconId: 'metrics',
      screenMode: 'metrics',
      description: 'Eventos por segundo, severidad y latencia de mitigación (EJEMPLO)'
    }
  ],

  creator: {
    id: 'juanse',
    name: 'Juanse',
    role: 'Aprobación de políticas y acceso seguro',
    samplePrompts: [
      {
        text: 'Líder Ciberseguridad, ejecuta auditoría perimetral y revisa certificados SSL/TLS.',
        targets: ['lider-seguridad', 'puesto-1', 'puesto-6']
      },
      {
        text: 'Activa contención de tráfico anómalo y valida reglas de firewall en VPC.',
        targets: ['puesto-2', 'puesto-5', 'puesto-7']
      }
    ]
  },

  humanGate: {
    id: 'juanse',
    shortName: 'Juanse',
    chipLabel: 'Juanse · Aprueba',
    initials: 'JU',
    name: 'Juanse (Humano en el Bucle)',
    badgeText: 'HUMANO',
    role: 'Aprobador Oficial de Seguridad DevMinus',
    shortRole: 'Aprueba',
    permissionRole: 'humano',
    model: 'humano',
    zone: 'juanse',
    standing: true,
    deskPos: [0.0, 6.2],
    rotY: Math.PI,
    color: '#D9A441',
    isJuanse: true,
    monitorsCount: 2,
    deliverables: ['aprobacion-politica-seguridad.md'],
    summary: 'Valida excepciones de firewall y autoriza despliegues en modo estricto (EJEMPLO).',
    passesTo: ['lider-seguridad'],
    receivesFrom: ['lider-seguridad'],
    revisores: ['Solo Juanse aprueba'],
    recentHistory: [
      'Valida política Zero Trust de acceso a base de datos (EJEMPLO)',
      'Aprueba rotación de certificados TLS de producción (EJEMPLO)'
    ]
  },

  leader: {
    id: 'lider-seguridad',
    shortName: 'Líder',
    chipLabel: '★ Líder · Coordina',
    initials: 'LS',
    alias: 'Líder',
    name: 'Líder',
    badgeText: 'Líder',
    role: 'Líder de Ciberseguridad y Ciberdefensa',
    shortRole: 'Coordina',
    permissionRole: 'lider',
    model: 'opus',
    zone: 'coordina',
    standing: false,
    deskPos: [0.0, 0.2],
    rotY: 0,
    tokenCap: 40000,
    color: '#ef4444',
    crownType: 'halo-star',
    monitorsCount: 3,
    monitorKind: 'seguridad-lider',
    deliverables: ['plan-ciberdefensa.md', 'resumen-incidentes.md'],
    summary: 'Coordina el equipo de ciberdefensa, prioriza incidentes críticos y supervisa playbooks (EJEMPLO).',
    passesTo: ['juanse', 'puesto-1', 'puesto-2'],
    receivesFrom: ['puesto-1', 'puesto-7', 'puesto-8'],
    revisores: ['Juanse (aprobación)'],
    recentHistory: [
      'Supervisa panel de alertas en tiempo real (EJEMPLO)',
      'Coordina triaje de vulnerabilidad de severidad alta (EJEMPLO)',
      'Presenta informe ejecutivo de postura de seguridad (EJEMPLO)'
    ]
  },

  // 8 puestos distribuidos en dos islas simétricas de 4 puestos cada una
  // Isla Izquierda: Puestos 1 a 4 | Isla Derecha: Puestos 5 a 8
  agents: [
    // --- Isla Izquierda (x < 0) ---
    {
      id: 'puesto-1',
      shortName: 'Puesto 1',
      chipLabel: 'Puesto 1 · SIEM',
      initials: 'P1',
      name: 'Puesto 1',
      shortRole: 'Monitoreo',
      roleTitle: 'Monitoreo SIEM y Telemetría de Red (EJEMPLO)',
      permissionRole: 'analisis',
      model: 'sonnet',
      zone: 'analisis',
      deskPos: [-5.6, -3.8],
      rotY: 0,
      color: '#ef4444',
      monitorsCount: 2,
      standing: false,
      monitorKind: 'seguridad-mapa',
      deliverables: ['telemetria-red.md'],
      summary: 'Ingesta de eventos de red y análisis de correlación SIEM (EJEMPLO).'
    },
    {
      id: 'puesto-2',
      shortName: 'Puesto 2',
      chipLabel: 'Puesto 2 · EDR',
      initials: 'P2',
      name: 'Puesto 2',
      shortRole: 'Detección',
      roleTitle: 'Detección de Amenazas y Protección de Endpoints (EJEMPLO)',
      permissionRole: 'analisis',
      model: 'sonnet',
      zone: 'analisis',
      deskPos: [-2.6, -3.8],
      rotY: 0,
      color: '#ef4444',
      monitorsCount: 2,
      standing: false,
      monitorKind: 'seguridad-alertas',
      deliverables: ['deteccion-edr.md'],
      summary: 'Supervisión de telemetría de hosts y procesos sospechosos (EJEMPLO).'
    },
    {
      id: 'puesto-3',
      shortName: 'Puesto 3',
      chipLabel: 'Puesto 3 · Vuln',
      initials: 'P3',
      name: 'Puesto 3',
      shortRole: 'Vulnerabilidades',
      roleTitle: 'Gestión y Escaneo de Vulnerabilidades (EJEMPLO)',
      permissionRole: 'analisis',
      model: 'sonnet',
      zone: 'analisis',
      deskPos: [-5.6, 0.8],
      rotY: 0,
      color: '#f97316',
      monitorsCount: 2,
      standing: false,
      monitorKind: 'seguridad-hallazgos',
      deliverables: ['reporte-vulnerabilidades.md'],
      summary: 'Evaluación continua de vulnerabilidades de dependencias y librerías (EJEMPLO).'
    },
    {
      id: 'puesto-4',
      shortName: 'Puesto 4',
      chipLabel: 'Puesto 4 · AppSec',
      initials: 'P4',
      name: 'Puesto 4',
      shortRole: 'AppSec',
      roleTitle: 'Seguridad en Aplicaciones y Código Estático (EJEMPLO)',
      permissionRole: 'construccion',
      model: 'sonnet',
      zone: 'construccion',
      deskPos: [-2.6, 0.8],
      rotY: 0,
      color: '#f97316',
      monitorsCount: 2,
      standing: false,
      monitorKind: 'seguridad-terminal',
      deliverables: ['analisis-sast.md'],
      summary: 'Auditoría SAST/DAST y validación de reglas de codificación segura OWASP (EJEMPLO).'
    },

    // --- Isla Derecha (x > 0) ---
    {
      id: 'puesto-5',
      shortName: 'Puesto 5',
      chipLabel: 'Puesto 5 · Cloud',
      initials: 'P5',
      name: 'Puesto 5',
      shortRole: 'Cloud Security',
      roleTitle: 'Seguridad en la Nube y Políticas IAM (EJEMPLO)',
      permissionRole: 'construccion',
      model: 'sonnet',
      zone: 'construccion',
      deskPos: [2.6, -3.8],
      rotY: 0,
      color: '#eab308',
      monitorsCount: 2,
      standing: false,
      monitorKind: 'seguridad-grafica',
      deliverables: ['auditoria-iam.md'],
      summary: 'Verificación de privilegios mínimos y políticas de aislamiento en la nube (EJEMPLO).'
    },
    {
      id: 'puesto-6',
      shortName: 'Puesto 6',
      chipLabel: 'Puesto 6 · Cripto',
      initials: 'P6',
      name: 'Puesto 6',
      shortRole: 'Criptografía',
      roleTitle: 'Criptografía, Gestión de Llaves y Secretos (EJEMPLO)',
      permissionRole: 'construccion',
      model: 'sonnet',
      zone: 'construccion',
      deskPos: [5.6, -3.8],
      rotY: 0,
      color: '#eab308',
      monitorsCount: 2,
      standing: false,
      monitorKind: 'seguridad-terminal',
      deliverables: ['gestion-secretos.md'],
      summary: 'Control de ciclo de vida de certificados mTLS, HSM y rotación de tokens (EJEMPLO).'
    },
    {
      id: 'puesto-7',
      shortName: 'Puesto 7',
      chipLabel: 'Puesto 7 · IR',
      initials: 'P7',
      name: 'Puesto 7',
      shortRole: 'Incidentes',
      roleTitle: 'Respuesta Rápida y Forense Digital (EJEMPLO)',
      permissionRole: 'calidad',
      model: 'sonnet',
      zone: 'calidad',
      deskPos: [2.6, 0.8],
      rotY: 0,
      color: '#ef4444',
      monitorsCount: 2,
      standing: false,
      monitorKind: 'seguridad-alertas',
      deliverables: ['analisis-forense.md'],
      summary: 'Contención de vectores de ataque y recolección de evidencia forense (EJEMPLO).'
    },
    {
      id: 'puesto-8',
      shortName: 'Puesto 8',
      chipLabel: 'Puesto 8 · Compliance',
      initials: 'P8',
      name: 'Puesto 8',
      shortRole: 'Cumplimiento',
      roleTitle: 'Cumplimiento, Zero Trust y Políticas de Acceso (EJEMPLO)',
      permissionRole: 'calidad',
      model: 'sonnet',
      zone: 'calidad',
      deskPos: [5.6, 0.8],
      rotY: 0,
      color: '#38bdf8',
      monitorsCount: 2,
      standing: false,
      monitorKind: 'seguridad-hallazgos',
      deliverables: ['matriz-cumplimiento.md'],
      summary: 'Alineación continua con marcos de seguridad ISO 27001 y SOC2 (EJEMPLO).'
    }
  ],

  orchestrationSteps: [
    { id: 'diagnostico', nombre: 'Diagnóstico de Superficie de Ataque (EJEMPLO)', tipo: 'paso', agentes: ['puesto-1', 'puesto-2'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'escaneo', nombre: 'Escaneo de Vulnerabilidades y Código (EJEMPLO)', tipo: 'paso', agentes: ['puesto-3', 'puesto-4'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'plan', nombre: 'Plan de Hardening y Mitigación (EJEMPLO)', tipo: 'paso', agentes: ['lider-seguridad'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'aprobacion-humana', nombre: 'Aprobación de Política por Juanse (EJEMPLO)', tipo: 'aprobacion', agentes: ['juanse'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'implementacion', nombre: 'Implementación de Reglas Zero Trust (EJEMPLO)', tipo: 'paso', agentes: ['puesto-5', 'puesto-6'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'verificacion', nombre: 'Validación y Pruebas de Intrusión (EJEMPLO)', tipo: 'paso', agentes: ['puesto-7', 'puesto-8'], grupo_paralelo: null, vuelve_a: [] },
    { id: 'cierre', nombre: 'Publicación de Informe de Postura (EJEMPLO)', tipo: 'paso', agentes: ['lider-seguridad'], grupo_paralelo: null, vuelve_a: [] }
  ],

  simulatedRepo: {
    name: 'devminus-security / baseline-hardening',
    branch: 'feat/zero-trust-policies-v1',
    baseBranch: 'main',
    workingCopyRule: 'Copia aislada del arnés (no altera producción)',
    prNumber: '#51',
    prTitle: 'security: Políticas Zero Trust, mTLS perimetral y escaneo SAST limpio (EJEMPLO)',
    prStatus: 'CHECKS PASSING · 0 ALERTAS CRÍTICAS',
    testsPassing: '128 / 128',
    buildStatus: 'POLÍTICA APROBADA',
    recentCommits: [
      { hash: 'e51a89c', author: 'Puesto 6 · Criptografía', msg: 'fix(tls): rotación de certificados mTLS (EJEMPLO)', timeAgo: '6 min' },
      { hash: 'c42b10f', author: 'Puesto 4 · AppSec', msg: 'audit(sast): remediación de dependencias obsoletas (EJEMPLO)', timeAgo: '14 min' },
      { hash: '9fa311d', author: 'Líder Ciberseguridad', msg: 'policy(zero-trust): baseline de red verificado (EJEMPLO)', timeAgo: '22 min' }
    ],
    touchedFiles: [
      { path: 'security-posture.md', by: 'Líder', owner: 'Líder', delta: '+84 -2', status: 'APROBADO' },
      { path: 'policies/zero-trust.yaml', by: 'Puesto 5', owner: 'Puesto 5', delta: '+120 -8', status: 'VERDE' },
      { path: 'audit/sast-report.md', by: 'Puesto 4', owner: 'Puesto 4', delta: '+45 -0', status: 'VERDE' }
    ]
  }
};

export { buildOfficeStagesList } from './ai_engineering_data.js';
