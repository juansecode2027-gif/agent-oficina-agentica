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
  floorSubtitle: 'ESTUDIO ARENA · FRONTEND & UX · DUBÁI LUXURY',
  designVariant: 'lujo',
  designTitle: 'Lujo de Dubái',

  palette: {
    sceneBackground: 0x070b14,
    fogColor: 0x070b14,
    accentHex: 0xd4af37,
    accentCss: '#D4AF37',
    accentSoftCss: 'rgba(212, 175, 55, 0.22)',
    background: 0x070b14,
    fog: 0x070b14,
    floorMain: 0xf5f4ee,
    floorWorkZone: 0xf5f4ee,
    floorCommandZone: 0x0e1726,
    wallMain: 0x0f172a,
    wallAccent: 0x152238,
    deskSurface: 0x1a120c,
    deskLegs: 0xe5a93c,
    chairBody: 0x1e293b,
    serverRack: 0x0b1120,
    glassTint: 0xdbeafe,
    robotChassisMain: 0xe2e8f0,
    robotChassisLeader: 0xf8fafc,
    robotJointDark: 0x1e293b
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
