/**
 * ============================================================================
 * TEMA VISUAL: OFICINA AI ENGINEERING (TORRE DEVMINUS)
 * ============================================================================
 * - Color de acento institucional DevMinus: Azul Cobalto (#4b8dff).
 * - El naranja (#f26b21) queda reservado únicamente para el agente Orbit
 *   (`ingeniero-herramientas-mcp`).
 * - Para crear la oficina de otro departamento (Backend, Frontend, Diseño y
 *   Branding, etc.), basta con crear un nuevo archivo de tema junto a su
 *   archivo de datos.
 */

export const AI_ENGINEERING_THEME = {
  id: 'ai-engineering',
  departmentTitle: 'AI ENGINEERING',
  neonSignText: 'AI ENGINEERING',
  floorSubtitle: 'TORRE DEVMINUS · PISO AI ENGINEERING (P61–P72)',

  palette: {
    sceneBackground: 0x0b1220,
    fogColor: 0x0b1220,
    accentHex: 0x4b8dff,
    accentCss: '#4b8dff',
    accentSoftCss: 'rgba(75, 141, 255, 0.22)',
    wallMainHex: 0xeef2f6,
    wallDarkHex: 0x111a2e,
    floorWoodHsl: [28, 30, 56],
    gameLoungeFloorHex: 0x151f33,
    leaderPlatformHex: 0x162238,
    leaderTrimHex: 0x4b8dff,
    deskTopHex: 0xe6e2d8,
    deskLegHex: 0x334155,
    chairHex: 0x1e293b,
    cableTrayHex: 0x283548,
    serverRackHex: 0x0f172a,
    screenBgTop: '#070d19',
    screenBgBottom: '#101d35'
  },

  decorations: {
    hasNeonSign: true,
    hasServerRack: true,
    hasGpuCluster: true,
    hasCableTrays: true,
    hasCoffeeStation: true,
    hasNeuralFrames: true,
    whiteboards: [
      {
        title: 'RAG · INGESTA, TROCEADO Y CITAS',
        subtitle: '3-claude · Ingeniero de ingesta + Ingeniero de búsqueda',
        diagramType: 'rag-pipeline'
      },
      {
        title: 'EVALS · LÍNEA BASE Y REVISIÓN DOBLE',
        subtitle: 'Evaluador de IA + Revisor de seguridad y costos (máx. 3 vueltas)',
        diagramType: 'eval-matrix'
      },
      {
        title: 'ARQUITECTURA AGÉNTICA · ARNÉS v1.1 & MCP',
        subtitle: 'Tope 40k/llamada · 760k/trabajo · Trazas siempre encendidas',
        diagramType: 'agent-graph'
      }
    ],
    neuralFrames: [
      { title: 'ATENCIÓN MULTICABEZA', subtitle: 'CAPAS DE TRANSFORMER · PESOS CONGELADOS' },
      { title: 'GRAFO DE ORQUESTACIÓN', subtitle: 'OLA 1 → OLA 2 → REVISIÓN PARALELA' },
      { title: 'ESPACIO VECTORIAL HNSW', subtitle: 'EMBEDDINGS & CITAS VERIFICABLES' }
    ],
    gameCenter: {
      zoneTitle: 'CENTRO DE JUEGOS · PAUSA ACTIVA',
      consoleLabel: 'Nintendo Switch 2',
      gameLabel: 'GTA 6 · recreación estilizada',
      stationsCount: 3
    }
  }
};

/**
 * Devuelve un ícono SVG vectorial limpio y coherente (sin emojis) para los
 * botones del puesto de mando HTML y controles de la interfaz.
 */
export function getCommandIconSvg(iconId, strokeColor = 'currentColor') {
  switch (iconId) {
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
 * Dibuja en un contexto Canvas 2D el mismo conjunto de íconos vectoriales
 * para los botones físicos 3D del pupitre de mando y encabezados de pantallas.
 */
export function drawCommandIconCanvas(ctx, iconId, cx, cy, r, color = '#4b8dff') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (iconId === 'harness') {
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
  } else if (iconId === 'orchestration') {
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
  } else if (iconId === 'loop') {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.68, -Math.PI * 0.8, Math.PI * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.68, Math.PI * 0.2, Math.PI * 1.05);
    ctx.stroke();

    // Puntas de flecha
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
  } else if (iconId === 'repo') {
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
  } else {
    // metrics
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

