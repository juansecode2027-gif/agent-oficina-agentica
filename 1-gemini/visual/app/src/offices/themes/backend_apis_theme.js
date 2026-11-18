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
  floorSubtitle: 'ESTUDIO ARENA · BACKEND & APIS · DEVMINUS EJECUTIVO (ÁMBAR)',
  designVariant: 'devminus',
  designTitle: 'DevMinus Ejecutivo (Ámbar)',

  palette: {
    sceneBackground: 0x0b0e14,
    fogColor: 0x0b0e14,
    accentHex: 0xd89a55,
    accentCss: '#D89A55',
    accentSoftCss: 'rgba(216, 154, 85, 0.22)',
    background: 0x0b0e14,
    fog: 0x0b0e14,
    floorMain: 0x8d9095,
    floorWorkZone: 0x8d9095,
    floorCommandZone: 0x1f242d,
    wallMain: 0xb5a595,
    wallAccent: 0x241d18,
    deskSurface: 0xece4d8,
    deskLegs: 0x6e4a30,
    chairBody: 0x3b3b3e,
    serverRack: 0x1a1512,
    glassTint: 0xd89a55,
    robotChassisMain: 0x22252a,
    robotChassisLeader: 0xf8fafc,
    robotJointDark: 0x111317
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
