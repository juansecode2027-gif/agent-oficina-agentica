/**
 * OfficeScreenRenderers.js
 * ---------------------------------------------------------------------------
 * Renderizadores Canvas 2D desacoplados para las pantallas de una oficina
 * departamental 3D (Pantalla Gigante de Pared en 5 modos, Pantalla del Creador,
 * 3 monitores del Líder, 12 monitores de especialistas, pantallas del Centro
 * de Juegos y pizarras / cuadros decorativos).
 *
 * REGLA DE ARQUITECTURA:
 * - Ningún renderizador conoce de dónde vienen los datos; recibe únicamente el
 *   DTO normalizado devuelto por `OfficeDataSource.getSnapshot(elapsed)`.
 * - Todos los redibujos dinámicos son gobernados por un acumulador a 8–10 FPS
 *   (~110 ms) en `DepartmentOfficeBuilder.js`, nunca a 60 FPS.
 */

import { drawCommandIconCanvas } from '../themes/ai_engineering_theme.js';

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawBadge(ctx, x, y, text, fg, bg, borderColor = null) {
  ctx.save();
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  const padX = 10;
  const w = ctx.measureText(text).width + padX * 2;
  const h = 24;
  roundRectPath(ctx, x, y, w, h, 6);
  ctx.fillStyle = bg;
  ctx.fill();
  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + padX, y + h * 0.5);
  ctx.restore();
  return w;
}

// ============================================================================
// 1. PANTALLA GIGANTE DE PARED (5 MODOS DEL PUESTO DE MANDO)
// ============================================================================

export function drawGiantWallScreen(ctx, w, h, mode, snapshot, theme, elapsed) {
  ctx.save();

  // Fondo base oscuro con grilla sutil
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#070b14');
  grad.addColorStop(1, '#0d1324');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(75,141,255,0.06)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Barra superior de estado del departamento
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, 66);
  ctx.fillStyle = theme.accentHex || '#4b8dff';
  ctx.fillRect(0, 63, w, 3);

  // Pulso en vivo
  const pulse = 0.55 + Math.sin(elapsed * 4.5) * 0.45;
  ctx.fillStyle = `rgba(75, 141, 255, ${pulse.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(28, 33, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 21px "Space Grotesk", "Segoe UI", sans-serif';
  ctx.fillText('DEVMINUS · AI ENGINEERING · CENTRO DE CONTROL DE ARNÉS', 48, 29);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    `ORQUESTADOR: ${snapshot.leader?.displayName || 'Orion'} (${snapshot.leader?.id || 'lider-ai-engineering'}) · GRAFO: 3-claude/arnes/grafo/ai-engineering.json`,
    48,
    50
  );

  // Etiqueta de fuente de datos intercambiable + pestañas de modo
  const badgeText = snapshot.sourceBadge || 'DATOS SIMULADOS';
  drawBadge(
    ctx,
    w - 220,
    12,
    badgeText,
    '#93c5fd',
    'rgba(75,141,255,0.16)',
    'rgba(75,141,255,0.45)'
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(`PRESUPUESTO: ${(snapshot.metrics.tokensUsed / 1000).toFixed(1)}k / 760k tok`, w - 245, 52);

  const normMode =
    mode === 'arnes'
      ? 'harness'
      : mode === 'orquestacion'
      ? 'orchestration'
      : mode === 'bucle'
      ? 'loop'
      : mode === 'repositorio'
      ? 'repo'
      : mode === 'metricas'
      ? 'metrics'
      : mode;

  // Barra de pestañas de los 5 modos
  const modes = [
    { id: 'harness', label: '1. ARNÉS', icon: 'harness', color: '#4b8dff' },
    { id: 'orchestration', label: '2. ORQUESTACIÓN', icon: 'orchestration', color: '#a855f7' },
    { id: 'loop', label: '3. BUCLE', icon: 'loop', color: '#22c55e' },
    { id: 'repo', label: '4. REPOSITORIO', icon: 'repo', color: '#38bdf8' },
    { id: 'metrics', label: '5. MÉTRICAS', icon: 'metrics', color: '#eab308' }
  ];

  const tabY = 76;
  const tabW = Math.floor((w - 48 - (modes.length - 1) * 10) / modes.length);
  modes.forEach((m, idx) => {
    const tx = 24 + idx * (tabW + 10);
    const active = m.id === normMode;
    roundRectPath(ctx, tx, tabY, tabW, 38, 8);
    ctx.fillStyle = active ? 'rgba(75,141,255,0.20)' : 'rgba(15,23,42,0.82)';
    ctx.fill();
    ctx.strokeStyle = active ? m.color : 'rgba(148,163,184,0.18)';
    ctx.lineWidth = active ? 2 : 1;
    ctx.stroke();

    drawCommandIconCanvas(ctx, m.icon, tx + 22, tabY + 19, 18, active ? m.color : '#64748b');

    ctx.fillStyle = active ? '#f8fafc' : '#94a3b8';
    ctx.font = active
      ? 'bold 14px "JetBrains Mono", Consolas, monospace'
      : '13px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(m.label, tx + 40, tabY + 24);
  });

  // Área útil del modo activo
  const bodyY = 126;
  const bodyH = h - bodyY - 16;

  if (normMode === 'harness') {
    drawHarnessMode(ctx, 24, bodyY, w - 48, bodyH, snapshot, elapsed);
  } else if (normMode === 'orchestration') {
    drawOrchestrationMode(ctx, 24, bodyY, w - 48, bodyH, snapshot, elapsed);
  } else if (normMode === 'loop') {
    drawLoopMode(ctx, 24, bodyY, w - 48, bodyH, snapshot, elapsed);
  } else if (normMode === 'repo') {
    drawRepoMode(ctx, 24, bodyY, w - 48, bodyH, snapshot, elapsed);
  } else {
    drawMetricsMode(ctx, 24, bodyY, w - 48, bodyH, snapshot, elapsed);
  }

  ctx.restore();
}

function drawHarnessMode(ctx, x, y, w, h, snapshot, elapsed) {
  // Leyenda superior del ciclo cognitivo del arnés
  const phases = ['pensar', 'actuar', 'observar', 'verificar'];
  const phaseColors = {
    pensar: '#a855f7',
    actuar: '#4b8dff',
    observar: '#38bdf8',
    verificar: '#22c55e'
  };

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px "Space Grotesk", sans-serif';
  ctx.fillText('CICLO DE EJECUCIÓN DEL ARNÉS POR AGENTE (LÍMITE: 40K TOK/LLAMADA · 760K TOK/TRABAJO)', x, y + 18);

  let lx = x + w - 430;
  phases.forEach((p) => {
    lx += drawBadge(ctx, lx, y + 2, p.toUpperCase(), '#f8fafc', phaseColors[p]) + 8;
  });

  // Cuadrícula 3 columnas × 4 filas para los 12 especialistas
  const cols = 3;
  const rows = 4;
  const gapX = 14;
  const gapY = 12;
  const gridY = y + 34;
  const gridH = h - 34;
  const cardW = Math.floor((w - gapX * (cols - 1)) / cols);
  const cardH = Math.floor((gridH - gapY * (rows - 1)) / rows);

  snapshot.agents.slice(0, 12).forEach((ag, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = x + col * (cardW + gapX);
    const cy = gridY + row * (cardH + gapY);

    roundRectPath(ctx, cx, cy, cardW, cardH, 8);
    ctx.fillStyle = ag.inBreak ? 'rgba(15, 23, 42, 0.55)' : 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.strokeStyle = ag.isDispatched
      ? '#4b8dff'
      : ag.inBreak
      ? 'rgba(100,116,139,0.28)'
      : 'rgba(148,163,184,0.25)';
    ctx.lineWidth = ag.isDispatched ? 2 : 1;
    ctx.stroke();

    // Barra lateral de color del agente
    ctx.fillStyle = ag.colorHex || '#4b8dff';
    ctx.fillRect(cx, cy + 6, 5, cardH - 12);

    // Nombre corto + identificador oficial 3-claude
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 15px "Space Grotesk", sans-serif';
    ctx.fillText(`${ag.displayName} · ${ag.shortRole}`, cx + 14, cy + 22);

    ctx.fillStyle = '#64748b';
    ctx.font = '11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(ag.id, cx + 14, cy + 38);

    // Badge de permiso de arnés
    const permColor =
      ag.permission === 'escritura-codigo'
        ? '#4b8dff'
        : ag.permission === 'pruebas'
        ? '#eab308'
        : ag.permission === 'diseno'
        ? '#a855f7'
        : '#38bdf8';
    drawBadge(ctx, cx + cardW - 142, cy + 8, ag.permission, permColor, 'rgba(15,23,42,0.9)', permColor);

    if (ag.inBreak) {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
      ctx.fillText('EN CENTRO DE JUEGOS · ESPERANDO ORDEN', cx + 14, cy + 64);
    } else {
      // 4 píldoras de fase: pensar -> actuar -> observar -> verificar
      const pillW = Math.floor((cardW - 28 - 18) / 4);
      phases.forEach((p, pIdx) => {
        const px = cx + 14 + pIdx * (pillW + 6);
        const py = cy + 47;
        const isCurrent = ag.phase === p;
        roundRectPath(ctx, px, py, pillW, 18, 4);
        ctx.fillStyle = isCurrent ? phaseColors[p] : 'rgba(30,41,59,0.85)';
        ctx.fill();
        ctx.fillStyle = isCurrent ? '#070b14' : '#94a3b8';
        ctx.font = isCurrent
          ? 'bold 10px "JetBrains Mono", Consolas, monospace'
          : '10px "JetBrains Mono", Consolas, monospace';
        ctx.fillText(p.toUpperCase(), px + 6, py + 13);
      });

      // Herramienta activa + tokens consumidos
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '11px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(`Tool: ${ag.activeTool}`, cx + 14, cy + 82);

      const tokTxt = `${(ag.tokensUsed / 1000).toFixed(1)}k / 40k`;
      ctx.fillStyle = '#93c5fd';
      ctx.fillText(tokTxt, cx + cardW - 95, cy + 82);
    }

    // Barra de progreso de entregable
    const barW = cardW - 28;
    const barY = cy + cardH - 12;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx + 14, barY, barW, 5);
    ctx.fillStyle = ag.inBreak ? '#475569' : ag.colorHex || '#4b8dff';
    ctx.fillRect(cx + 14, barY, Math.floor(barW * (ag.progress || 0.4)), 5);
  });
}

function drawOrchestrationMode(ctx, x, y, w, h, snapshot, elapsed) {
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px "Space Grotesk", sans-serif';
  ctx.fillText(
    `MAPA DE ORQUESTACIÓN EN VIVO · ORION → 12 ESPECIALISTAS (${snapshot.orchestration.waveLabel})`,
    x,
    y + 18
  );

  // Panel izquierdo: grafo radial con el Líder en el centro y especialistas alrededor
  const mapW = Math.floor(w * 0.64);
  const mapH = h - 30;
  const mapX = x;
  const mapY = y + 28;

  roundRectPath(ctx, mapX, mapY, mapW, mapH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(75, 141, 255, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const cx = mapX + mapW * 0.5;
  const cy = mapY + mapH * 0.52;
  const rx = mapW * 0.39;
  const ry = mapH * 0.38;

  // Anillos guía de olas
  ctx.strokeStyle = 'rgba(75, 141, 255, 0.14)';
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Nodos de los 12 especialistas alrededor del Líder
  const agents = snapshot.agents.slice(0, 12);
  agents.forEach((ag, idx) => {
    const angle = (idx / agents.length) * Math.PI * 2 - Math.PI * 0.5;
    const ax = cx + Math.cos(angle) * rx;
    const ay = cy + Math.sin(angle) * ry;

    const activeLink = ag.isDispatched || !ag.inBreak;
    ctx.strokeStyle = ag.isDispatched
      ? '#4b8dff'
      : ag.inBreak
      ? 'rgba(100,116,139,0.25)'
      : 'rgba(148,163,184,0.35)';
    ctx.lineWidth = ag.isDispatched ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ax, ay);
    ctx.stroke();

    // Partícula viajera de ida (tarea) y vuelta (resultado)
    if (activeLink) {
      const tOut = (elapsed * 0.65 + idx * 0.11) % 1;
      const px = cx + (ax - cx) * tOut;
      const py = cy + (ay - cy) * tOut;
      ctx.fillStyle = ag.isDispatched ? '#60a5fa' : ag.colorHex;
      ctx.beginPath();
      ctx.arc(px, py, ag.isDispatched ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nodo del especialista
    ctx.fillStyle = ag.inBreak ? '#1e293b' : '#0f172a';
    ctx.beginPath();
    ctx.arc(ax, ay, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ag.colorHex || '#4b8dff';
    ctx.lineWidth = ag.isDispatched ? 3 : 2;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 12px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ag.displayName, ax, ay - 2);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(ag.shortRole.slice(0, 10), ax, ay + 11);
  });

  // Nodo central del Líder (Orion)
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4b8dff';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 15px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ORION · LÍDER', cx, cy - 4);
  ctx.fillStyle = '#93c5fd';
  ctx.font = '11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('Orquestador', cx, cy + 13);
  ctx.textAlign = 'left';

  // Panel derecho: Orden del Creador Juan + Olas del grafo
  const sideX = mapX + mapW + 16;
  const sideW = w - mapW - 16;
  roundRectPath(ctx, sideX, mapY, sideW, mapH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('ORDEN ACTIVA DEL CREADOR (JUAN):', sideX + 16, mapY + 28);

  // Texto envuelto de la instrucción activa
  ctx.fillStyle = '#f8fafc';
  ctx.font = '14px "Space Grotesk", sans-serif';
  wrapText(ctx, `"${snapshot.orchestration.activeInstruction}"`, sideX + 16, mapY + 52, sideW - 32, 20);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('SECUENCIA DEL GRAFO (9 PASOS):', sideX + 16, mapY + 132);

  snapshot.graphSteps.slice(0, 9).forEach((st, idx) => {
    const sy = mapY + 154 + idx * 28;
    const isCurrent = idx === snapshot.loop.stepIndex;
    roundRectPath(ctx, sideX + 14, sy - 14, sideW - 28, 24, 5);
    ctx.fillStyle = isCurrent ? 'rgba(75, 141, 255, 0.24)' : 'rgba(30, 41, 59, 0.55)';
    ctx.fill();

    ctx.fillStyle = isCurrent ? '#60a5fa' : idx < snapshot.loop.stepIndex ? '#22c55e' : '#64748b';
    ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(
      `${idx < snapshot.loop.stepIndex ? '✓' : isCurrent ? '▶' : '·'} P${st.step} ${st.label}`,
      sideX + 22,
      sy + 2
    );

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(st.output, sideX + sideW - 155, sy + 2);
  });
}

function drawLoopMode(ctx, x, y, w, h, snapshot, elapsed) {
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px "Space Grotesk", sans-serif';
  ctx.fillText(
    `BUCLE DE VERIFICACIÓN Y TRAZAS JSONL · VUELTA ${snapshot.loop.iteration}/${snapshot.loop.maxIterations} · EVALS: ${(snapshot.loop.evalPassRate * 100).toFixed(1)}% (BASE ${(snapshot.loop.baselinePassRate * 100).toFixed(0)}%)`,
    x,
    y + 18
  );

  // Barra horizontal de los 9 pasos del grafo + 4 bucles de retorno
  const topH = 128;
  roundRectPath(ctx, x, y + 28, w, topH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 197, 94, 0.3)';
  ctx.stroke();

  const steps = snapshot.graphSteps;
  const stepW = Math.floor((w - 40) / steps.length);
  steps.forEach((st, idx) => {
    const sx = x + 20 + idx * stepW;
    const sy = y + 52;
    const isCurrent = idx === snapshot.loop.stepIndex;
    const done = idx < snapshot.loop.stepIndex;

    roundRectPath(ctx, sx, sy, stepW - 10, 52, 7);
    ctx.fillStyle = isCurrent
      ? 'rgba(75, 141, 255, 0.28)'
      : done
      ? 'rgba(34, 197, 94, 0.16)'
      : 'rgba(30, 41, 59, 0.75)';
    ctx.fill();
    ctx.strokeStyle = isCurrent ? '#4b8dff' : done ? '#22c55e' : '#334155';
    ctx.lineWidth = isCurrent ? 2 : 1;
    ctx.stroke();

    ctx.fillStyle = isCurrent ? '#93c5fd' : done ? '#4ade80' : '#94a3b8';
    ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(`P${st.step}`, sx + 8, sy + 18);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px "Space Grotesk", sans-serif';
    ctx.fillText(st.label.slice(0, 14), sx + 8, sy + 36);
  });

  // Leyenda de bucles de corrección (máx 3 vueltas)
  let bx = x + 20;
  snapshot.loop.correctionLoops.forEach((cl) => {
    bx +=
      drawBadge(
        ctx,
        bx,
        y + 118,
        `↺ ${cl.id}: ${cl.trigger} (máx ${cl.maxIterations})`,
        '#eab308',
        'rgba(234,179,8,0.12)',
        'rgba(234,179,8,0.35)'
      ) + 10;
  });

  // Tabla inferior: eventos recientes de traza (`sim-aie-2.jsonl` schema)
  const logY = y + topH + 40;
  const logH = h - topH - 40;
  roundRectPath(ctx, x, logY, w, logH, 10);
  ctx.fillStyle = 'rgba(7, 11, 20, 0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    'FLUJO DE TRAZAS DEL ARNÉS (3-claude/memoria/episodica/crudas/ai-engineering/principal/sim-aie-2.jsonl)',
    x + 18,
    logY + 24
  );

  snapshot.loop.traceEvents.slice(0, 7).forEach((ev, idx) => {
    const ry = logY + 50 + idx * 30;
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(15, 23, 42, 0.7)' : 'rgba(30, 41, 59, 0.45)';
    ctx.fillRect(x + 14, ry - 16, w - 28, 25);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(`[${ev.tipo}]`, x + 22, ry);

    ctx.fillStyle = '#f8fafc';
    ctx.fillText(ev.agente || 'lider-ai-engineering', x + 175, ry);

    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(ev.detalle || '', x + 420, ry);

    ctx.fillStyle = ev.ok ? '#4ade80' : '#f87171';
    ctx.fillText(`${ev.duracion_ms} ms · ${ev.ok ? 'OK' : 'RETRY'}`, x + w - 165, ry);
  });
}

function drawRepoMode(ctx, x, y, w, h, snapshot, elapsed) {
  const repo = snapshot.repo;
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px "Space Grotesk", sans-serif';
  ctx.fillText(
    `REPOSITORIO ACTIVO: ${repo.workingCopy} · RAMA: ${repo.branch} · PR ${repo.pullRequest.id} (${repo.pullRequest.Approvals || repo.pullRequest.approvals})`,
    x,
    y + 18
  );

  const colW = Math.floor((w - 16) * 0.5);
  const boxY = y + 28;
  const boxH = h - 28;

  // Columna izquierda: Commits recientes + estado del PR
  roundRectPath(ctx, x, boxY, colW, boxH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('HISTORIAL DE COMMITS EN RAMA ACTIVA', x + 18, boxY + 26);

  repo.recentCommits.forEach((cm, idx) => {
    const cy = boxY + 52 + idx * 54;
    roundRectPath(ctx, x + 16, cy - 14, colW - 32, 46, 6);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.fill();

    drawBadge(ctx, x + 24, cy - 8, cm.hash, '#38bdf8', 'rgba(56,189,248,0.14)');
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px "Space Grotesk", sans-serif';
    ctx.fillText(cm.message, x + 108, cy + 4);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(`Autor: ${cm.author} · hace ${cm.timeAgo}`, x + 108, cy + 22);
  });

  // Tarjeta de Pull Request en la parte baja izquierda
  const prY = boxY + boxH - 96;
  roundRectPath(ctx, x + 16, prY, colW - 32, 80, 8);
  ctx.fillStyle = 'rgba(75, 141, 255, 0.14)';
  ctx.fill();
  ctx.strokeStyle = '#4b8dff';
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 14px "Space Grotesk", sans-serif';
  ctx.fillText(`${repo.pullRequest.id} · ${repo.pullRequest.title}`, x + 28, prY + 26);
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    `ESTADO: ${repo.pullRequest.status} · APROBACIONES: ${repo.pullRequest.approvals}`,
    x + 28,
    prY + 50
  );

  // Columna derecha: Artefactos Markdown tocados en la tarea
  const rx = x + colW + 16;
  roundRectPath(ctx, rx, boxY, colW, boxH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('ARTEFACTOS DE SALIDA DEL DEPARTAMENTO (.MD)', rx + 18, boxY + 26);

  repo.touchedFiles.forEach((f, idx) => {
    const fy = boxY + 52 + idx * 42;
    roundRectPath(ctx, rx + 16, fy - 14, colW - 32, 34, 6);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(f.path, rx + 26, fy + 7);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(f.owner, rx + 235, fy + 7);

    ctx.fillStyle = '#4ade80';
    ctx.fillText(f.delta, rx + colW - 120, fy + 7);
  });
}

function drawMetricsMode(ctx, x, y, w, h, snapshot, elapsed) {
  const m = snapshot.metrics;
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px "Space Grotesk", sans-serif';
  ctx.fillText(
    'MÉTRICAS OPERATIVAS DEL DEPARTAMENTO · RENDIMIENTO DE EVALS, PRESUPUESTO DE TOKENS Y COSTO',
    x,
    y + 18
  );

  // 4 tarjetas KPI superiores
  const kpis = [
    {
      label: 'TAREAS COMPLETADAS HOY',
      value: `${m.tasksCompletedToday}`,
      sub: `${m.activeSpecialists}/12 especialistas activos`,
      color: '#4b8dff'
    },
    {
      label: 'TASA DE APROBACIÓN EVALS',
      value: `${(m.evalPassRate * 100).toFixed(1)}%`,
      sub: `Línea base: ${(m.baselinePassRate * 100).toFixed(0)}% (+${((m.evalPassRate - m.baselinePassRate) * 100).toFixed(1)}%)`,
      color: '#22c55e'
    },
    {
      label: 'TOKENS USADOS VS TOPE',
      value: `${(m.tokensUsed / 1000).toFixed(1)}k / 760k`,
      sub: `${((m.tokensUsed / m.tokenBudgetJob) * 100).toFixed(1)}% del presupuesto del trabajo`,
      color: '#a855f7'
    },
    {
      label: 'COSTO ACUMULADO DEL CICLO',
      value: `$${m.estimatedCostUsd.toFixed(2)} USD`,
      sub: `Latencia p95: ${m.p95LatencyMs} ms`,
      color: '#eab308'
    }
  ];

  const cardW = Math.floor((w - 36) / 4);
  const cardY = y + 30;
  kpis.forEach((k, idx) => {
    const cx = x + idx * (cardW + 12);
    roundRectPath(ctx, cx, cardY, cardW, 108, 10);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.strokeStyle = k.color;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(k.label, cx + 16, cardY + 24);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px "Space Grotesk", sans-serif';
    ctx.fillText(k.value, cx + 16, cardY + 62);

    ctx.fillStyle = k.color;
    ctx.font = '12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(k.sub, cx + 16, cardY + 88);
  });

  // Gráfico inferior de barras: consumo de tokens por especialista vs tope de 40k por llamada
  const chartY = cardY + 126;
  const chartH = h - 156;
  roundRectPath(ctx, x, chartY, w, chartH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    'CONSUMO DE TOKENS POR ESPECIALISTA (TOPE POR LLAMADA: 40,000 TOKENS)',
    x + 20,
    chartY + 26
  );

  const agents = snapshot.agents.slice(0, 12);
  const barSlotW = Math.floor((w - 60) / agents.length);
  const maxBarH = chartH - 82;

  agents.forEach((ag, idx) => {
    const bx = x + 30 + idx * barSlotW;
    const ratio = Math.min(1, (ag.tokensUsed || 12000) / 40000);
    const bh = Math.max(12, Math.floor(maxBarH * ratio));
    const by = chartY + chartH - 36 - bh;

    // Fondo de columna
    ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
    ctx.fillRect(bx + 8, chartY + 42, barSlotW - 20, maxBarH);

    // Barra activa
    ctx.fillStyle = ag.colorHex || '#4b8dff';
    ctx.fillRect(bx + 8, by, barSlotW - 20, bh);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${(ag.tokensUsed / 1000).toFixed(1)}k`, bx + barSlotW * 0.5 - 2, by - 6);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px "Space Grotesk", sans-serif';
    ctx.fillText(ag.displayName, bx + barSlotW * 0.5 - 2, chartY + chartH - 16);
  });
  ctx.textAlign = 'left';
}

// ============================================================================
// 2. PANTALLA DEL CREADOR (JUAN · SILUETA EN SOMBRA + PROMPT EN ESPAÑOL)
// ============================================================================

export function drawCreatorScreen(ctx, w, h, creatorState, theme, elapsed) {
  ctx.save();

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#050811');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Borde superior azul cobalto
  ctx.fillStyle = '#4b8dff';
  ctx.fillRect(0, 0, w, 4);

  // Encabezado
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('CANAL DIRECTO DEL CREADOR · JUAN → LÍDER ORION', 18, 26);

  const statusLabel =
    creatorState.phase === 'typing'
      ? 'TRANSMITIENDO ORDEN...'
      : creatorState.phase === 'dispatching'
      ? 'DESPACHANDO TAREAS AL EQUIPO'
      : 'EN LÍNEA · ESCUCHANDO';
  drawBadge(
    ctx,
    w - 235,
    8,
    statusLabel,
    '#f8fafc',
    creatorState.phase === 'typing' ? 'rgba(75,141,255,0.45)' : 'rgba(30,41,59,0.85)',
    '#4b8dff'
  );

  // Retrato estilizado a la izquierda: silueta en sombra sin rostro (Juan)
  const silX = 20;
  const silY = 42;
  const silW = 145;
  const silH = h - 58;

  roundRectPath(ctx, silX, silY, silW, silH, 10);
  ctx.fillStyle = '#090d18';
  ctx.fill();
  ctx.strokeStyle = 'rgba(75, 141, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Halo de contraluz detrás de la silueta
  const halo = ctx.createRadialGradient(
    silX + silW * 0.5,
    silY + silH * 0.42,
    8,
    silX + silW * 0.5,
    silY + silH * 0.42,
    68
  );
  halo.addColorStop(0, 'rgba(75, 141, 255, 0.42)');
  halo.addColorStop(1, 'rgba(75, 141, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(silX + 4, silY + 4, silW - 8, silH - 8);

  // Hombros y cabeza en sombra pura (sin facciones)
  ctx.fillStyle = '#03050a';
  ctx.beginPath();
  ctx.arc(silX + silW * 0.5, silY + silH * 0.36, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(silX + 18, silY + silH - 12);
  ctx.quadraticCurveTo(silX + silW * 0.5, silY + silH * 0.56, silX + silW - 18, silY + silH - 12);
  ctx.closePath();
  ctx.fill();

  // Contorno rim-light azul cobalto sobre la silueta
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(silX + silW * 0.5, silY + silH * 0.36, 26, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('JUAN · CREADOR', silX + silW * 0.5, silY + silH - 18);
  ctx.textAlign = 'left';

  // Panel derecho: terminal de prompt escribiéndose letra por letra
  const termX = silX + silW + 16;
  const termW = w - termX - 18;
  roundRectPath(ctx, termX, silY, termW, silH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(75, 141, 255, 0.32)';
  ctx.stroke();

  ctx.fillStyle = '#60a5fa';
  ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('PROMPT ENTRANTE >_', termX + 16, silY + 24);

  const visibleText = creatorState.visibleText || '';
  const cursorChar = Math.floor(elapsed * 3) % 2 === 0 ? '▋' : '';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '15px "Space Grotesk", sans-serif';
  wrapText(ctx, `${visibleText}${cursorChar}`, termX + 16, silY + 50, termW - 32, 22);

  // Chips de especialistas destinatarios + onda de voz
  const bottomY = silY + silH - 34;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('ASIGNADOS:', termX + 16, bottomY + 15);

  let bx = termX + 96;
  (creatorState.targets || []).slice(0, 4).forEach((tId) => {
    const shortTag = tId.replace('ingeniero-', '').replace('arquitecto-', '').slice(0, 12);
    bx += drawBadge(ctx, bx, bottomY, shortTag, '#93c5fd', 'rgba(75,141,255,0.18)', '#4b8dff') + 6;
  });

  ctx.restore();
}

// ============================================================================
// 3. TRES MONITORES DEL LÍDER (ORION) Y 12 MONITORES DE ESPECIALISTAS
// ============================================================================

export function drawLeaderMonitor(ctx, w, h, screenIndex, snapshot, creatorState, theme, elapsed) {
  ctx.save();
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#4b8dff';
  ctx.fillRect(0, 0, w, 4);

  const titles = [
    'ORION · MONITOR 1 · PLAN & OLAS',
    'ORION · MONITOR 2 · DESPACHO AGÉNTICO',
    'ORION · MONITOR 3 · PRESUPUESTO 760K'
  ];
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(titles[screenIndex] || titles[0], 12, 22);

  if (screenIndex === 0) {
    snapshot.graphSteps.slice(0, 5).forEach((st, i) => {
      const y = 44 + i * 26;
      ctx.fillStyle = i === snapshot.loop.stepIndex ? '#4b8dff' : '#cbd5e1';
      ctx.font = '12px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(`P${st.step} ${st.label.slice(0, 18)} -> ${st.output}`, 12, y);
    });
  } else if (screenIndex === 1) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px "Space Grotesk", sans-serif';
    wrapText(ctx, creatorState.visibleText || snapshot.orchestration.activeInstruction, 12, 46, w - 24, 18);
  } else {
    const ratio = snapshot.metrics.tokensUsed / snapshot.metrics.tokenBudgetJob;
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px "Space Grotesk", sans-serif';
    ctx.fillText(`${(snapshot.metrics.tokensUsed / 1000).toFixed(1)}k / 760k tok`, 12, 58);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(12, 74, w - 24, 14);
    ctx.fillStyle = '#4b8dff';
    ctx.fillRect(12, 74, Math.floor((w - 24) * ratio), 14);

    ctx.fillStyle = '#4ade80';
    ctx.font = '12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(`Evals Pass Rate: ${(snapshot.metrics.evalPassRate * 100).toFixed(1)}%`, 12, 114);
    ctx.fillStyle = '#eab308';
    ctx.fillText(`Costo ciclo: $${snapshot.metrics.estimatedCostUsd.toFixed(2)} USD`, 12, 136);
  }

  ctx.restore();
}

export function drawAgentMonitor(ctx, w, h, agentConfig, agentState, theme, elapsed) {
  ctx.save();
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, w, h);

  const color = agentConfig.colorHex || '#4b8dff';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, 4);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px "Space Grotesk", sans-serif';
  ctx.fillText(`${agentConfig.displayName} · ${agentConfig.shortRole}`, 10, 22);

  if (agentState?.inBreak) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(8, 34, w - 16, h - 44);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('EN PAUSA · CENTRO DE JUEGOS', 16, 68);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Esperando llamado de Orion...', 16, 92);
    ctx.restore();
    return;
  }

  // Fase cognitiva actual + entregable oficial
  ctx.fillStyle = color;
  ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    `[${(agentState?.phase || 'actuar').toUpperCase()}] -> ${agentConfig.deliverable}`,
    10,
    42
  );

  // Líneas de código / métricas animadas según especialidad
  const scroll = Math.floor(elapsed * 2);
  for (let i = 0; i < 5; i++) {
    const ly = 60 + i * 16;
    const len = 60 + ((i * 37 + scroll * 19) % (w - 90));
    ctx.fillStyle = i === 0 ? 'rgba(75,141,255,0.45)' : 'rgba(148,163,184,0.28)';
    ctx.fillRect(10, ly, len, 8);
  }

  // Barra de progreso inferior
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(10, h - 18, w - 20, 8);
  ctx.fillStyle = color;
  ctx.fillRect(10, h - 18, Math.floor((w - 20) * (agentState?.progress || 0.65)), 8);

  ctx.restore();
}

// ============================================================================
// 4. PANTALLAS DEL CENTRO DE JUEGOS (NINTENDO SWITCH 2 · GTA 6 ESTILIZADO)
// ============================================================================

export function drawGameCenterScreen(ctx, w, h, stationIdx, theme, elapsed) {
  ctx.save();

  // Cielo de atardecer estilizado
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
  sky.addColorStop(0, '#1e1b4b');
  sky.addColorStop(0.45, '#7e22ce');
  sky.addColorStop(0.8, '#f97316');
  sky.addColorStop(1, '#facc15');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.58);

  // Sol estilizado con franjas synthwave
  const sunX = w * 0.5;
  const sunY = h * 0.36;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Horizonte de rascacielos en silueta
  ctx.fillStyle = '#0f172a';
  const buildings = [28, 52, 38, 68, 46, 74, 42, 58, 36, 62, 48, 32];
  const bw = w / buildings.length;
  buildings.forEach((bh, idx) => {
    ctx.fillRect(idx * bw, h * 0.58 - bh, bw - 2, bh);
  });

  // Carretera en perspectiva hacia el horizonte
  const horizonY = h * 0.58;
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(w, h);
  ctx.lineTo(w * 0.62, horizonY);
  ctx.lineTo(w * 0.38, horizonY);
  ctx.closePath();
  ctx.fill();

  // Líneas divisorias animadas en la autopista
  const dashOffset = (elapsed * 6) % 1;
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const t0 = ((i + dashOffset) / 5) ** 1.6;
    const t1 = Math.min(1, ((i + 0.45 + dashOffset) / 5) ** 1.6);
    const y0 = horizonY + (h - horizonY) * t0;
    const y1 = horizonY + (h - horizonY) * t1;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, y0);
    ctx.lineTo(w * 0.5, y1);
    ctx.stroke();
  }

  // Deportivo estilizado visto desde atrás con desplazamiento lateral suave
  const carShift = Math.sin(elapsed * 2.1 + stationIdx * 1.4) * 36;
  const carX = w * 0.5 + carShift - 38;
  const carY = h - 56;
  roundRectPath(ctx, carX, carY, 76, 30, 8);
  ctx.fillStyle = stationIdx % 2 === 0 ? '#38bdf8' : '#f43f5e';
  ctx.fill();

  // Luces traseras neón del auto
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(carX + 6, carY + 10, 16, 6);
  ctx.fillRect(carX + 54, carY + 10, 16, 6);

  // Rótulo superior obligatorio sin marcas ni lugares protegidos
  roundRectPath(ctx, 12, 10, w - 24, 30, 6);
  ctx.fillStyle = 'rgba(7, 11, 20, 0.78)';
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px "Space Grotesk", sans-serif';
  ctx.fillText('GTA 6 · recreación estilizada', 22, 29);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('Nintendo Switch 2', w - 138, 29);

  ctx.restore();
}

// ============================================================================
// 5. TEXTURAS ESTÁTICAS PARA PIZARRAS Y CUADROS DE PARED
// ============================================================================

export function createWhiteboardCanvas(boardSpec, theme) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Cuadrícula tenue de pizarra técnica
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < canvas.width; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, canvas.height);
    ctx.stroke();
  }
  for (let gy = 0; gy < canvas.height; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(canvas.width, gy);
    ctx.stroke();
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px "Space Grotesk", sans-serif';
  ctx.fillText(boardSpec.title, 24, 38);

  ctx.fillStyle = '#1e40af';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(boardSpec.subtitle, 24, 62);

  // Diagrama de cajas de flujo
  const nodes = boardSpec.subtitle.split('→').map((s) => s.trim());
  const boxW = Math.min(108, Math.floor((canvas.width - 48) / Math.max(1, nodes.length)) - 10);
  nodes.forEach((n, idx) => {
    const bx = 24 + idx * (boxW + 12);
    const by = 92;
    roundRectPath(ctx, bx, by, boxW, 56, 8);
    ctx.fillStyle = 'rgba(75, 141, 255, 0.14)';
    ctx.fill();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px "Space Grotesk", sans-serif';
    ctx.fillText(n.slice(0, 12), bx + 8, by + 32);
  });

  // Notas manuscritas técnicas en la parte inferior
  ctx.fillStyle = '#334155';
  ctx.font = '14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('• Presupuesto máx: 40k tok/llamada · 760k tok/trabajo', 24, 198);
  ctx.fillText('• Cero regresiones sobre linea-base.md (máx 3 vueltas)', 24, 226);
  ctx.fillText('• Fuentes verificadas [n] + cero PII en prompts/logs', 24, 254);

  return canvas;
}

export function createWallArtCanvas(title, accentHex = '#4b8dff') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090d18';
  ctx.fillRect(0, 0, 256, 320);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 304);

  // Red neuronal geométrica
  const layers = [3, 5, 4, 2];
  const pts = [];
  layers.forEach((count, lIdx) => {
    const lx = 42 + lIdx * 56;
    const col = [];
    for (let i = 0; i < count; i++) {
      const ly = 65 + ((i + 0.5) / count) * 175;
      col.push({ x: lx, y: ly });
    }
    pts.push(col);
  });

  ctx.strokeStyle = 'rgba(75, 141, 255, 0.42)';
  ctx.lineWidth = 1.4;
  for (let l = 0; l < pts.length - 1; l++) {
    pts[l].forEach((a) => {
      pts[l + 1].forEach((b) => {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });
    });
  }

  pts.flat().forEach((p) => {
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 282);

  return canvas;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(' ');
  let line = '';
  let cy = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line, x, cy);
      line = words[n] + ' ';
      cy += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, cy);
}

