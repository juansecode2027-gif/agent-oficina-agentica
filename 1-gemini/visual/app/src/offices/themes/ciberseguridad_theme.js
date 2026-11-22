/**
 * ============================================================================
 * TEMA VISUAL: OFICINA CIBERSEGURIDAD (TORRE DEVMINUS · P51–P56)
 * ============================================================================
 * Estructura espacial de Frontend vestida con la calidez de la sala:
 * 1. «Mañana»: Lo más fiel a la foto de la sala (marfil, bouclé blanco, roble claro, cortinas de lino)
 * 2. «Travertino»: Misma estructura y paleta, con muro de fondo y escritorios en travertino y latón
 */

export const CIBERSEGURIDAD_THEME = {
  id: 'ciberseguridad',
  departmentTitle: 'CIBERSEGURIDAD',
  neonSignText: 'CIBERSEGURIDAD',
  floorSubtitle: 'TORRE DEVMINUS · P51–P56 · CIBERDEFENSA & SOC',
  designVariant: 'travertino',
  designTitle: 'Travertino (Definitivo · Piedra, Roble Dorado y Latón)',

  palette: {
    sceneBackground: 0xf7f3ec,
    fogColor: 0xf7f3ec,
    accentHex: 0xef4444, // Rojo oficial de Ciberseguridad en la Torre
    accentCss: '#ef4444',
    accentSoftCss: 'rgba(239, 68, 68, 0.22)',
    background: 0xf7f3ec,
    fog: 0xf7f3ec,
    floorMain: 0xb98f5e, // Roble dorado
    floorWorkZone: 0xeae2d6, // Lana crema
    floorCommandZone: 0x1f242d,
    wallMain: 0xe2d6c3, // Travertino romano
    wallAccent: 0xb89664, // Latón cepillado
    deskSurface: 0xe2d6c3, // Cubierta maciza de travertino
    deskLegs: 0xb89664, // Latón cepillado
    chairBody: 0xf5f1ea, // Bouclé blanco
    serverRack: 0xb98f5e, // Gabinetes de roble con travertino y latón
    glassTint: 0xffffff,
    robotChassisMain: 0x2d3748,
    robotChassisLeader: 0xf8fafc,
    robotJointDark: 0x1a202c
  },

  zones: {
    coordina: {
      id: 'coordina',
      label: 'Líder · Ciberdefensa',
      color: '#ef4444',
      center: [0.0, 0.2],
      radius: 2.2,
      isRound: true
    },
    analisis: {
      id: 'analisis',
      label: 'Isla Izquierda · SIEM & Detección',
      color: '#ef4444',
      center: [-4.1, -1.5],
      size: [6.8, 8.2]
    },
    construccion: {
      id: 'construccion',
      label: 'Isla Derecha · Cloud & Criptografía',
      color: '#f97316',
      center: [4.1, -1.5],
      size: [6.8, 8.2]
    },
    calidad: {
      id: 'calidad',
      label: 'Respuesta & Compliance',
      color: '#ef4444',
      center: [4.1, 0.8],
      size: [6.8, 3.8]
    },
    juanse: {
      id: 'juanse',
      label: 'Aprobación Humana',
      color: '#D9A441',
      center: [0.0, 6.2],
      size: [5.4, 4.4]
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
