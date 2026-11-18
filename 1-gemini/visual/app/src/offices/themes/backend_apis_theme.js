/**
 * ============================================================================
 * TEMA VISUAL: OFICINA BACKEND & APIS (TORRE DEVMINUS)
 * ============================================================================
 * Maqueta base sobre la sala y estilo de AI Engineering.
 */

export const BACKEND_APIS_THEME = {
  id: 'backend-apis',
  departmentTitle: 'BACKEND & APIS',
  neonSignText: 'BACKEND & APIS',
  floorSubtitle: 'ESTUDIO ARENA · BACKEND & APIS',

  palette: {
    sceneBackground: 0xd8d3ca,
    fogColor: 0xd8d3ca,
    accentHex: 0x42a9f2,
    accentCss: '#42A9F2',
    accentSoftCss: 'rgba(66, 169, 242, 0.18)',
    background: 0xd8d3ca,
    fog: 0xd8d3ca,
    floorMain: 0xa29a8e,
    floorWorkZone: 0xb1a99c,
    floorCommandZone: 0xb1a99c,
    wallMain: 0xcbc4b9,
    wallAccent: 0xcbc4b9,
    deskSurface: 0xd9c2a2,
    deskLegs: 0x454c56,
    chairBody: 0x343a44,
    serverRack: 0x262c36,
    glassTint: 0xcbd5e1,
    robotChassisMain: 0xe6eaf0,
    robotChassisLeader: 0xf8fafc,
    robotJointDark: 0x2b313a
  },

  zones: {
    coordina: {
      id: 'coordina',
      label: 'Coordina · Líder',
      color: '#D9A441',
      center: [0.0, 0.2],
      radius: 2.0,
      isRound: true
    },
    analisis: {
      id: 'analisis',
      label: 'Análisis y Arquitectura',
      color: '#8C8478',
      center: [-4.0, -4.6],
      size: [7.0, 3.4]
    },
    integracion: {
      id: 'integracion',
      label: 'Integraciones Externas',
      color: '#8C8478',
      center: [6.0, -4.6],
      size: [5.0, 3.4]
    },
    construccion: {
      id: 'construccion',
      label: 'Servicios y Persistencia',
      color: '#8C8478',
      center: [-6.0, 1.0],
      size: [8.0, 3.4]
    },
    calidad: {
      id: 'calidad',
      label: 'Pruebas y Seguridad',
      color: '#8C8478',
      center: [6.0, 1.0],
      size: [8.0, 3.4]
    },
    juanse: {
      id: 'juanse',
      label: 'Puesto de Juanse (aprueba)',
      color: '#D9A441',
      center: [0.0, 6.2],
      size: [4.8, 3.6]
    }
  },

  decorations: {
    hasNeonSign: true,
    hasServerRack: true,
    hasGpuCluster: false,
    hasCableTrays: false,
    hasCoffeeStation: true,
    hasNeuralFrames: true,
    whiteboards: [
      {
        title: 'ARQUITECTURA DE APIS Y SERVICIOS',
        subtitle: 'OpenAPI 3.1 → REST / gRPC → Idempotencia → Resiliencia',
        diagramType: 'agent-graph'
      },
      {
        title: 'PERSISTENCIA Y SEGURIDAD',
        subtitle: 'PostgreSQL → Migraciones Zero-Downtime → OWASP Top 10',
        diagramType: 'eval-matrix'
      }
    ]
  }
};

export { getCommandIconSvg, drawCommandIconCanvas } from './ai_engineering_theme.js';
