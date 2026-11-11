/**
 * ============================================================================
 * TEMA VISUAL: OFICINA AI ENGINEERING (TORRE DEVMINUS)
 * ============================================================================
 * - Color de acento institucional DevMinus: Azul Cobalto (#4b8dff).
 * - Paleta sobria y unificada: pisos oscuros, muros grafito/azul profundo,
 *   cuerpos de robots en blanco mate, gris grafito y aluminio con un detalle
 *   pequeño del color del agente en el pecho/hombro.
 * - El naranja (#f26b21) queda reservado únicamente para el agente Orbit
 *   (`ingeniero-herramientas-mcp`).
 */

export const AI_ENGINEERING_THEME = {
  id: 'ai-engineering',
  departmentTitle: 'AI ENGINEERING',
  neonSignText: 'AI ENGINEERING',
  floorSubtitle: 'ESTUDIO ARENA AL ATARDECER · AI ENGINEERING',

  palette: {
    sceneBackground: 0x2c2119,
    fogColor: 0x2c2119,
    accentHex: 0xf2a541,
    accentCss: '#F2A541',
    accentSoftCss: 'rgba(242, 165, 65, 0.22)',
    background: 0x2c2119,
    fog: 0x2c2119,
    floorMain: 0x3a2c22,
    floorWorkZone: 0x433226,
    floorCommandZone: 0x4b382a,
    floorGameCenter: 0x34271e,
    wallMain: 0x4a3a2e,
    wallAccent: 0x433328,
    deskSurface: 0xd9c3a0,
    deskLegs: 0x4d3d30,
    chairBody: 0x3e3229,
    serverRack: 0x2a2018,
    glassTint: 0xe8c26a,
    robotChassisMain: 0xe2e8f0,
    robotChassisLeader: 0xf8fafc,
    robotJointDark: 0x2e2a28
  },

  zones: {
    coordina: {
      id: 'coordina',
      label: 'Coordina',
      color: '#D9A441',
      center: [-2.2, 0.6],
      radius: 2.15,
      isRound: true
    },
    entrada: {
      id: 'entrada',
      label: 'Entrada y diseño',
      color: '#C8643B',
      center: [-9.2, 2.5],
      size: [4.6, 6.2]
    },
    'ola-1': {
      id: 'ola-1',
      label: 'Ola 1 (en paralelo)',
      color: '#2F7F7A',
      center: [-4.8, -5.0],
      size: [13.8, 4.2]
    },
    'ola-2': {
      id: 'ola-2',
      label: 'Ola 2 y orquestación',
      color: '#3D5A8C',
      center: [5.8, -3.3],
      size: [6.6, 7.6]
    },
    revision: {
      id: 'revision',
      label: 'Revisión',
      color: '#8A4F7D',
      center: [5.8, 4.2],
      size: [6.6, 5.0]
    },
    juanse: {
      id: 'juanse',
      label: 'Puesto de Juanse (aprueba)',
      color: '#E8C26A',
      center: [-2.2, 6.8],
      size: [5.2, 4.2]
    }
  },

  decorations: {
    hasNeonSign: true,
    hasServerRack: true,
    hasGpuCluster: true,
    hasCableTrays: false,
    hasCoffeeStation: true,
    hasNeuralFrames: true,
    whiteboards: [
      {
        title: 'RAG · INGESTA, TROCEADO Y CITAS',
        subtitle: 'Ingesta → Troceado → Búsqueda → Citas [n]',
        diagramType: 'rag-pipeline'
      },
      {
        title: 'EVALS · LÍNEA BASE Y REVISIÓN DOBLE',
        subtitle: 'Línea Base → Evals → Seguridad → Gate ≥ 94%',
        diagramType: 'eval-matrix'
      },
      {
        title: 'ARNÉS v1.1 · GRAFO, MCP Y TRAZAS',
        subtitle: 'Planear → Ejecutar → Evaluar → Corregir',
        diagramType: 'agent-graph'
      }
    ],
    gameCenter: {
      zoneTitle: 'CENTRO DE JUEGOS',
      consoleLabel: 'Nintendo Switch 2',
      gameLabel: 'GTA 6 · recreación estilizada',
      stationsCount: 3
    }
  }
};

/**
 * Devuelve un ícono SVG vectorial limpio y coherente (sin emojis) para los
 * 6 botones del puesto de mando HTML y controles de la interfaz.
 */
export function getCommandIconSvg(iconId, strokeColor = 'currentColor') {
  switch (iconId) {
    case 'deliverable':
      // Cubo isométrico / entregable del departamento
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="${strokeColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5L20 7v10l-8 4.5L4 17V7l8-4.5z"/><path d="M4 7l8 4.5L20 7"/><path d="M12 11.5V21.5"/></svg>`;
    case 'harness':
      // Escudo técnico con núcleo de circuito
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="${strokeColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l7.5 3.2v5.8c0 5.1-3.2 8.8-7.5 10.2-4.3-1.4-7.5-5.1-7.5-10.2V5.7L12 2.5z"/><circle cx="12" cy="12" r="2.6"/><path d="M12 6.8v2.6M12 14.6v2.6M6.8 12h2.6M14.6 12h2.6"/></svg>`;
    case 'orchestration':
      // Nodo central del líder repartiendo a nodos periféricos
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="${strokeColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M9.5 10L6.6 7.4M14.5 10l2.9-2.6M9.5 14l-2.9 2.6M14.5 14l2.9 2.6"/></svg>`;
    case 'loop':
      // Bucle iterativo con verificación
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="${strokeColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3.5l3.5 3.5L17 10.5"/><path d="M3.5 11V9a2 2 0 012-2h15"/><path d="M7 20.5L3.5 17 7 13.5"/><path d="M20.5 13v2a2 2 0 01-2 2h-15"/></svg>`;
    case 'repo':
      // Ramas y commits de repositorio
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="${strokeColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.3"/><circle cx="6" cy="18" r="2.3"/><circle cx="18" cy="8" r="2.3"/><path d="M6 8.3v7.4"/><path d="M18 10.3c0 4.2-3.5 5.2-9.7 5.5"/></svg>`;
    case 'metrics':
    default:
      // Barras y pulso de telemetría
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="${strokeColor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5h16"/><rect x="6" y="11" width="2.8" height="6.5" rx="0.6"/><rect x="10.6" y="7.5" width="2.8" height="10" rx="0.6"/><rect x="15.2" y="4.5" width="2.8" height="13" rx="0.6"/></svg>`;
  }
}

/**
 * Dibuja en un contexto Canvas 2D el conjunto de íconos vectoriales
 * para los 6 botones físicos 3D del pupitre de mando, encabezados de pantallas
 * y el ícono grande de cada monitor individual de especialista.
 */
export function drawCommandIconCanvas(ctx, iconId, cx, cy, r, color = '#4b8dff') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (iconId === 'deliverable' || iconId === 'arquitectura') {
    // Cubo isométrico limpio
    const dx = r * 0.78;
    const dy = r * 0.45;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.9);
    ctx.lineTo(cx + dx, cy - dy);
    ctx.lineTo(cx + dx, cy + dy);
    ctx.lineTo(cx, cy + r * 0.9);
    ctx.lineTo(cx - dx, cy + dy);
    ctx.lineTo(cx - dx, cy - dy);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - dx, cy - dy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx, cy - dy);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + r * 0.9);
    ctx.stroke();
  } else if (iconId === 'harness' || iconId === 'seguridad') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.85);
    ctx.lineTo(cx + r * 0.72, cy - r * 0.48);
    ctx.lineTo(cx + r * 0.72, cy + r * 0.18);
    ctx.quadraticCurveTo(cx + r * 0.55, cy + r * 0.72, cx, cy + r * 0.9);
    ctx.quadraticCurveTo(cx - r * 0.55, cy + r * 0.72, cx - r * 0.72, cy + r * 0.18);
    ctx.lineTo(cx - r * 0.72, cy - r * 0.48);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.25, 0, Math.PI * 2);
    ctx.stroke();
  } else if (iconId === 'orchestration' || iconId === 'agentes' || iconId === 'mcp') {
    const nodes = [
      [cx - r * 0.65, cy - r * 0.55],
      [cx + r * 0.65, cy - r * 0.55],
      [cx - r * 0.65, cy + r * 0.55],
      [cx + r * 0.65, cy + r * 0.55]
    ];
    nodes.forEach(([nx, ny]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(nx, ny, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconId === 'loop' || iconId === 'jest') {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.68, -Math.PI * 0.8, Math.PI * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.68, Math.PI * 0.2, Math.PI * 1.05);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + r * 0.45, cy - r * 0.18);
    ctx.lineTo(cx + r * 0.7, cy + r * 0.08);
    ctx.lineTo(cx + r * 0.88, cy - r * 0.2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - r * 0.45, cy + r * 0.18);
    ctx.lineTo(cx - r * 0.7, cy - r * 0.08);
    ctx.lineTo(cx - r * 0.88, cy + r * 0.2);
    ctx.stroke();
  } else if (iconId === 'repo' || iconId === 'rag' || iconId === 'citas') {
    const x1 = cx - r * 0.45;
    const x2 = cx + r * 0.45;
    ctx.beginPath();
    ctx.moveTo(x1, cy - r * 0.55);
    ctx.lineTo(x1, cy + r * 0.55);
    ctx.moveTo(x1, cy + r * 0.15);
    ctx.bezierCurveTo(x1 + r * 0.4, cy + r * 0.15, x2, cy + r * 0.05, x2, cy - r * 0.35);
    ctx.stroke();

    [
      [x1, cy - r * 0.58],
      [x1, cy + r * 0.58],
      [x2, cy - r * 0.42]
    ].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (iconId === 'diagnostico' || iconId === 'prompts') {
    // Lupa / código limpio
    ctx.beginPath();
    ctx.arc(cx - r * 0.12, cy - r * 0.12, r * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.26, cy + r * 0.26);
    ctx.lineTo(cx + r * 0.75, cy + r * 0.75);
    ctx.stroke();
  } else {
    // metrics / llm / api / sql
    const bw = r * 0.28;
    const base = cy + r * 0.68;
    [
      [cx - r * 0.58, r * 0.65],
      [cx - bw * 0.5, r * 1.02],
      [cx + r * 0.3, r * 1.32]
    ].forEach(([bx, bh]) => {
      ctx.fillRect(bx, base - bh, bw, bh);
    });
  }
  ctx.restore();
}
