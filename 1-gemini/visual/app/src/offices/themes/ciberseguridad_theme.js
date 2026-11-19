/**
 * ============================================================================
 * TEMA VISUAL: OFICINA CIBERSEGURIDAD (TORRE DEVMINUS · P51–P56)
 * ============================================================================
 * Dos propuestas de superlujo:
 * 1. «Galería»: Fiel a la foto de referencia (piedra blanca, madera teca miel, alfombra crema, luz de día)
 * 2. «Bóveda»: Planta circular de noche (núcleo cilíndrico ahumado, piedra negra, metal bronce, ranuras frías)
 */

export const CIBERSEGURIDAD_THEME = {
  id: 'ciberseguridad',
  departmentTitle: 'CIBERSEGURIDAD',
  neonSignText: 'CIBERSEGURIDAD',
  floorSubtitle: 'TORRE DEVMINUS · P51–P56 · CIBERDEFENSA & SOC',
  designVariant: 'galeria',
  designTitle: 'Galería de Superlujo (Fiel a la foto)',

  palette: {
    sceneBackground: 0x0c0f14,
    fogColor: 0x0c0f14,
    accentHex: 0xef4444, // Rojo oficial de Ciberseguridad en la Torre
    accentCss: '#ef4444',
    accentSoftCss: 'rgba(239, 68, 68, 0.22)',
    background: 0x0c0f14,
    fog: 0x0c0f14,
    floorMain: 0xe6dacb,
    floorWorkZone: 0xe6dacb,
    floorCommandZone: 0x1f242d,
    wallMain: 0xf2efea,
    wallAccent: 0xb8652f,
    deskSurface: 0xe7e1d7,
    deskLegs: 0x2a2622,
    chairBody: 0xf8fafc,
    serverRack: 0x1e2328,
    glassTint: 0xffffff,
    robotChassisMain: 0x1c2128,
    robotChassisLeader: 0xf8fafc,
    robotJointDark: 0x111317
  },

  zones: {
    coordina: {
      id: 'coordina',
      label: 'Líder · Ciberdefensa',
      color: '#ef4444',
      center: [0.0, 0.4],
      radius: 2.0,
      isRound: true
    },
    analisis: {
      id: 'analisis',
      label: 'SIEM, EDR & Vulnerabilidades',
      color: '#ef4444',
      center: [-4.0, -4.2],
      size: [8.0, 3.4]
    },
    construccion: {
      id: 'construccion',
      label: 'AppSec, Cloud & Criptografía',
      color: '#f97316',
      center: [4.0, -4.2],
      size: [8.0, 3.4]
    },
    calidad: {
      id: 'calidad',
      label: 'Incident Response & Compliance',
      color: '#ef4444',
      center: [0.0, 2.8],
      size: [10.0, 3.4]
    },
    juanse: {
      id: 'juanse',
      label: 'Aprobación Humana',
      color: '#D9A441',
      center: [0.0, 7.2],
      size: [4.8, 3.6]
    }
  },

  decorations: {
    hasNeonSign: false,
    hasServerRack: true,
    hasGpuCluster: false,
    hasCableTrays: false,
    hasCoffeeStation: false,
    hasNeuralFrames: true,
    whiteboards: [
      {
        title: 'MATRIZ DE AMENAZAS & VECTORES ZERO TRUST',
        subtitle: 'Ingesta SIEM → Correlación EDR → Aislamiento Microsegmentado → Cifrado mTLS',
        diagramType: 'agent-graph'
      },
      {
        title: 'POSTURA DE SEGURIDAD & COMPLIANCE',
        subtitle: 'SAST / DAST → Hardening Docker/K8s → Rotación de Secretos Vault → Auditoría SOC2',
        diagramType: 'metrics'
      }
    ]
  }
};
