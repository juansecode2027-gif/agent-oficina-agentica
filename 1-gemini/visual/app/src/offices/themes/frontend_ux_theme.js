/**
 * ============================================================================
 * TEMA VISUAL: OFICINA FRONTEND & UX (TORRE DEVMINUS)
 * ============================================================================
 * Maqueta base sobre la sala y estilo de AI Engineering.
 */

export const FRONTEND_UX_THEME = {
  id: 'frontend-ux',
  departmentTitle: 'FRONTEND & UX',
  neonSignText: 'FRONTEND & UX',
  floorSubtitle: 'ESTUDIO ARENA · FRONTEND & UX',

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
    entrada: {
      id: 'entrada',
      label: 'Análisis y Diagnóstico',
      color: '#8C8478',
      center: [-6.0, -4.6],
      size: [5.0, 3.4]
    },
    diseno: {
      id: 'diseno',
      label: 'Diseño UX / UI',
      color: '#8C8478',
      center: [6.0, -4.6],
      size: [5.0, 3.4]
    },
    construccion: {
      id: 'construccion',
      label: 'Componentes y Estado',
      color: '#8C8478',
      center: [-6.0, 1.0],
      size: [8.0, 3.4]
    },
    calidad: {
      id: 'calidad',
      label: 'Pruebas y Calidad',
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
        title: 'FRONTEND · DISEÑO Y COMPONENTES',
        subtitle: 'Tokens → Layout → Microinteracciones → A11y',
        diagramType: 'agent-graph'
      },
      {
        title: 'ESTADO Y FLUJOS DE DATOS',
        subtitle: 'Stores → Reactividad → Cache → E2E',
        diagramType: 'eval-matrix'
      }
    ]
  }
};

export { getCommandIconSvg, drawCommandIconCanvas } from './ai_engineering_theme.js';
