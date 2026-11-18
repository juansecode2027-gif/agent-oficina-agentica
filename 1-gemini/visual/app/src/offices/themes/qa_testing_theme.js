/**
 * ============================================================================
 * TEMA VISUAL: OFICINA QA & TESTING (TORRE DEVMINUS)
 * ============================================================================
 * Identidad oficial: «Noche y Plata».
 * Azul medianoche, ranuras plateadas, ónix blanco perlado, mármol gris piedra y acero pulido.
 */

export const QA_TESTING_THEME = {
  id: 'qa-testing',
  departmentTitle: 'QA & TESTING',
  neonSignText: 'QA & TESTING',
  floorSubtitle: 'ESTUDIO ARENA · QA & TESTING · NOCHE Y PLATA',
  designVariant: 'noche',
  designTitle: 'Noche y Plata',

  palette: {
    sceneBackground: 0x080c14,
    fogColor: 0x080c14,
    accentHex: 0x6fa8dc,
    accentCss: '#6FA8DC',
    accentSoftCss: 'rgba(111, 168, 220, 0.22)',
    background: 0x080c14,
    fog: 0x080c14,
    floorMain: 0x222834,
    floorWorkZone: 0x1a212d,
    floorCommandZone: 0x0f1520,
    wallMain: 0x1c2433,
    wallAccent: 0x131a26,
    deskSurface: 0x8e8a86,
    deskLegs: 0x3e2a1e,
    chairBody: 0x2e3036,
    serverRack: 0x0e131d,
    glassTint: 0x6fa8dc,
    robotChassisMain: 0x1e2736,
    robotChassisLeader: 0xf1f5f9,
    robotJointDark: 0x0f1622
  },

  zones: {
    coordina: {
      id: 'coordina',
      label: 'Coordina · Líder QA',
      color: '#6FA8DC',
      center: [0.0, 0.2],
      radius: 2.0,
      isRound: true
    },
    automatizacion: {
      id: 'automatizacion',
      label: 'Automatización E2E & Contratos',
      color: '#38BDF8',
      center: [-4.0, -4.6],
      size: [7.0, 3.4]
    },
    rendimiento: {
      id: 'rendimiento',
      label: 'Carga k6 & Seguridad SAST',
      color: '#818CF8',
      center: [-5.0, -1.8],
      size: [6.5, 3.0]
    },
    accesibilidad: {
      id: 'accesibilidad',
      label: 'Accesibilidad & Regresión',
      color: '#10B981',
      center: [5.0, -1.8],
      size: [6.5, 3.0]
    },
    revision: {
      id: 'revision',
      label: 'Quality Gates & Certificación',
      color: '#EC4899',
      center: [5.0, -4.6],
      size: [5.0, 3.4]
    }
  },

  screens: {
    giantBorder: '#6FA8DC',
    giantBacking: '#090D15',
    tableroAccent: '#38BDF8',
    cardBorder: 'rgba(111, 168, 220, 0.35)',
    cardBg: 'rgba(14, 20, 32, 0.88)'
  }
};
