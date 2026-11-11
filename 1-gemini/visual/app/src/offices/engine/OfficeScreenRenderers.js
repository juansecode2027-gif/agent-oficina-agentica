/**
 * OfficeScreenRenderers.js
 * ---------------------------------------------------------------------------
 * Renderizadores Canvas 2D desacoplados para las pantallas de una oficina
 * departamental 3D:
 * - Pantalla Gigante de Pared en 6 modos (Entregable, Arnés, Orquestación,
 *   Bucle, Repositorio, Métricas) con resumen visual limpio (3–4 bloques grandes)
 *   y botón "Abrir informe completo ↗".
 * - Pantalla del Creador (Juan), 3 monitores del Líder (Orion), 12 monitores
 *   individuales de especialistas (1 cifra gigante + 1 ícono grande) y
 *   pantallas del Centro de Juegos ("GTA 6 · recreación estilizada").
 *
 * REGLA DE ARQUITECTURA:
 * - Ningún renderizador conoce de dónde vienen los datos; recibe únicamente el
 *   DTO normalizado devuelto por `OfficeDataSource.getSnapshot(elapsed)`.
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

function drawBadge(ctx, x, y, text, fg, bg, borderColor = null, fontSize = 12, height = 24) {
  ctx.save();
  ctx.font = `bold ${fontSize}px "JetBrains Mono", Consolas, monospace`;
  const padX = 10;
  const w = ctx.measureText(text).width + padX * 2;
  roundRectPath(ctx, x, y, w, height, 6);
  ctx.fillStyle = bg;
  ctx.fill();
  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + padX, y + height * 0.5 + 0.5);
  ctx.restore();
  return w;
}

// ============================================================================
// 1. PANTALLA GIGANTE DE PARED (6 MODOS DEL PUESTO DE MANDO)
// ============================================================================

export function drawGiantWallScreen(ctx, w, h, mode, snapshot, theme, elapsed) {
  ctx.save();

  // Fondo base oscuro sobrio
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#070b14');
  grad.addColorStop(1, '#0d1526');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Barra superior de estado del departamento
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, w, 62);
  ctx.fillStyle = theme.accentHex || '#4b8dff';
  ctx.fillRect(0, 59, w, 3);

  // Pulso en vivo
  const pulse = 0.55 + Math.sin(elapsed * 4.0) * 0.45;
  ctx.fillStyle = `rgba(75, 141, 255, ${pulse.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(26, 30, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px "Space Grotesk", "Segoe UI", sans-serif';
  ctx.fillText('DEVMINUS · AI ENGINEERING · PANTALLA DE ENTREGABLE Y PROCESO', 44, 26);

  // Ajuste 4: Rotulado explícito de "DATOS SIMULADOS" y nombre de la fuente activa
  const sourceName = snapshot.sourceName || 'SimulatedHarnessDataSource (3-claude/arnes v1.1)';
  const simPrefix = snapshot.isSimulated !== false ? 'DATOS SIMULADOS' : 'TRAZA REAL EN VIVO';
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(`${simPrefix} · FUENTE ACTIVA: ${sourceName}`, 44, 47);

  // Sello superior derecho con estado de fuente
  const badgeLabel = snapshot.isSimulated !== false ? 'MODO: DATOS SIMULADOS' : 'MODO: TRAZA REAL';
  const badgeW = ctx.measureText(badgeLabel).width + 28;
  drawBadge(
    ctx,
    w - badgeW - 24,
    16,
    badgeLabel,
    '#fde047',
    'rgba(234, 179, 8, 0.16)',
    'rgba(250, 204, 21, 0.55)',
    12,
    28
  );

  const normMode =
    mode === 'entregable'
      ? 'deliverable'
      : mode === 'arnes'
      ? 'harness'
      : mode === 'orquestacion'
      ? 'orchestration'
      : mode === 'bucle'
      ? 'loop'
      : mode === 'repositorio'
      ? 'repo'
      : mode === 'metricas'
      ? 'metrics'
      : mode || 'deliverable';

  // Barra de pestañas de los 6 modos
  const modes = [
    { id: 'deliverable', label: '1. ENTREGABLE', icon: 'deliverable', color: '#38bdf8' },
    { id: 'harness', label: '2. ARNÉS', icon: 'harness', color: '#4b8dff' },
    { id: 'orchestration', label: '3. ORQUESTACIÓN', icon: 'orchestration', color: '#a855f7' },
    { id: 'loop', label: '4. BUCLE', icon: 'loop', color: '#22c55e' },
    { id: 'repo', label: '5. REPOSITORIO', icon: 'repo', color: '#f59e0b' },
    { id: 'metrics', label: '6. MÉTRICAS', icon: 'metrics', color: '#ec4899' }
  ];

  const tabY = 70;
  const tabGap = 8;
  const tabW = Math.floor((w - 48 - (modes.length - 1) * tabGap) / modes.length);
  modes.forEach((m, idx) => {
    const tx = 24 + idx * (tabW + tabGap);
    const active = m.id === normMode;
    roundRectPath(ctx, tx, tabY, tabW, 34, 8);
    ctx.fillStyle = active ? 'rgba(75,141,255,0.22)' : 'rgba(15,23,42,0.85)';
    ctx.fill();
    ctx.strokeStyle = active ? m.color : 'rgba(148,163,184,0.18)';
    ctx.lineWidth = active ? 2 : 1;
    ctx.stroke();

    drawCommandIconCanvas(ctx, m.icon, tx + 18, tabY + 17, 15, active ? m.color : '#64748b');

    ctx.fillStyle = active ? '#f8fafc' : '#94a3b8';
    ctx.font = active
      ? 'bold 12px "JetBrains Mono", Consolas, monospace'
      : '12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(m.label, tx + 34, tabY + 21);
  });

  // Área útil del modo activo (dejando 42px abajo para la barra de informe web)
  const bodyY = 114;
  const bodyH = h - bodyY - 46;

  if (normMode === 'deliverable') {
    drawDeliverableMode(ctx, 24, bodyY, w - 48, bodyH, snapshot, elapsed);
  } else if (normMode === 'harness') {
    drawHarnessMode(ctx, 24, bodyY, w - 48, bodyH, snapshot);
  } else if (normMode === 'orchestration') {
    drawOrchestrationMode(ctx, 24, bodyY, w - 48, bodyH, snapshot, elapsed);
  } else if (normMode === 'loop') {
    drawLoopMode(ctx, 24, bodyY, w - 48, bodyH, snapshot);
  } else if (normMode === 'repo') {
    drawRepoMode(ctx, 24, bodyY, w - 48, bodyH, snapshot);
  } else {
    drawMetricsMode(ctx, 24, bodyY, w - 48, bodyH, snapshot);
  }

  // Barra inferior con indicación de clic y botón "Abrir informe completo ↗"
  drawFooterReportBar(ctx, w, h, normMode, snapshot);

  ctx.restore();
}

function drawFooterReportBar(ctx, w, h, normMode, snapshot) {
  const footY = h - 38;
  ctx.fillStyle = 'rgba(11, 17, 32, 0.95)';
  ctx.fillRect(0, footY, w, 38);
  ctx.fillStyle = 'rgba(75, 141, 255, 0.28)';
  ctx.fillRect(0, footY, w, 1);

  const targetUrl =
    normMode === 'repo' && snapshot.deliverable?.repositoryUrl
      ? snapshot.deliverable.repositoryUrl
      : snapshot.deliverable?.urlsByMode?.[normMode] ||
        '/informes/entregable-ai-engineering.html';

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    `DESTINO WEB AL HACER CLIC EN LA PANTALLA: ${targetUrl} (nueva pestaña)`,
    24,
    footY + 23
  );

  // Botón esquina inferior derecha "Abrir informe completo ↗"
  const btnText = 'ABRIR INFORME COMPLETO ↗';
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  const btnW = ctx.measureText(btnText).width + 28;
  const btnX = w - btnW - 24;
  roundRectPath(ctx, btnX, footY + 5, btnW, 28, 7);
  ctx.fillStyle = '#2563eb';
  ctx.fill();
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.fillText(btnText, btnX + 14, footY + 23);
}

// ============================================================================
// MODO 1: ENTREGABLE (AUTOMÁTICO: "EN CONSTRUCCIÓN" VS "TERMINADO")
// ============================================================================

function drawDeliverableMode(ctx, x, y, w, h, snapshot, elapsed) {
  const deliv = snapshot.deliverable || {};
  const isCompleted = deliv.status === 'completed';

  // Encabezado del entregable con título y sello de estado
  roundRectPath(ctx, x, y, w, 54, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.strokeStyle = isCompleted ? '#22c55e' : '#38bdf8';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(`ENTREGABLE DEL DEPARTAMENTO (TIPO: ${(deliv.type || 'harness').toUpperCase()})`, x + 16, y + 19);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 19px "Space Grotesk", sans-serif';
  ctx.fillText(deliv.title || 'Arnés Multi-Agente DevMinus v1.1', x + 16, y + 42);

  if (isCompleted) {
    drawBadge(
      ctx,
      x + w - 295,
      y + 13,
      '✓ TERMINADO · LISTO PARA PRODUCCIÓN',
      '#052e16',
      '#4ade80',
      '#22c55e',
      12,
      28
    );
    drawDeliverableCompletedAnatomy(ctx, x, y + 64, w, h - 64, deliv);
  } else {
    drawBadge(
      ctx,
      x + w - 310,
      y + 13,
      `⚙ EN CONSTRUCCIÓN · VUELTA ${deliv.currentLoop}/${deliv.maxLoops} (${deliv.progressPct}%)`,
      '#082f49',
      '#38bdf8',
      '#7dd3fc',
      12,
      28
    );
    drawDeliverableBuildingState(ctx, x, y + 64, w, h - 64, deliv, elapsed);
  }
}

function drawDeliverableBuildingState(ctx, x, y, w, h, deliv, elapsed) {
  // Columna izquierda (44%): Barra de progreso grande, etapa actual, vuelta y vista previa (`previewImage`)
  const leftW = Math.floor(w * 0.44);
  const rightX = x + leftW + 14;
  const rightW = w - leftW - 14;

  roundRectPath(ctx, x, y, leftW, h, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 1. Progreso grande + Vuelta actual
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('AVANCE DE CONSTRUCCIÓN EN COPIA DE TRABAJO', x + 16, y + 24);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px "Space Grotesk", sans-serif';
  ctx.fillText(`${deliv.progressPct}%`, x + 16, y + 62);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(`VUELTA ${deliv.currentLoop} DE ${deliv.maxLoops}`, x + 125, y + 46);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "Space Grotesk", sans-serif';
  ctx.fillText((deliv.activeStage || '').slice(0, 46), x + 125, y + 65);

  // Barra de progreso
  const barX = x + 16;
  const barY = y + 76;
  const barW = leftW - 32;
  roundRectPath(ctx, barX, barY, barW, 14, 7);
  ctx.fillStyle = '#1e293b';
  ctx.fill();
  roundRectPath(ctx, barX, barY, Math.max(18, Math.floor((barW * deliv.progressPct) / 100)), 14, 7);
  ctx.fillStyle = '#38bdf8';
  ctx.fill();

  // 2. Recuadro `previewImage` (Separado de anatomy según Ajuste 1)
  const prevY = y + 102;
  const prevH = 98;
  roundRectPath(ctx, barX, prevY, barW, prevH, 8);
  ctx.fillStyle = '#070b14';
  ctx.fill();
  ctx.strokeStyle = 'rgba(75, 141, 255, 0.4)';
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    `VISTA PREVIA (previewImage): ${deliv.previewImage?.caption?.slice(0, 44) || 'Maqueta en vivo'}`,
    barX + 12,
    prevY + 18
  );

  // Maqueta visual en canvas del entregable en construcción
  const nodes = ['INGESTA RAG', 'ROUTER SONNET/OPUS', 'MCP CATÁLOGO', 'EVALS 96.8%'];
  const nw = Math.floor((barW - 44) / 4);
  nodes.forEach((n, idx) => {
    const nx = barX + 12 + idx * (nw + 6);
    const ny = prevY + 32;
    const lit = idx <= deliv.currentLoop;
    roundRectPath(ctx, nx, ny, nw, 52, 6);
    ctx.fillStyle = lit ? 'rgba(56, 189, 248, 0.18)' : 'rgba(30, 41, 59, 0.6)';
    ctx.fill();
    ctx.strokeStyle = lit ? '#38bdf8' : '#334155';
    ctx.stroke();

    ctx.fillStyle = lit ? '#f8fafc' : '#64748b';
    ctx.font = 'bold 10px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(n, nx + 6, ny + 24);
    ctx.fillStyle = lit ? '#4ade80' : '#f59e0b';
    ctx.fillText(lit ? '● ACTIVO' : '◌ EN COLA', nx + 6, ny + 41);
  });

  // 3. Qué cambió en cada vuelta del bucle
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('CAMBIOS POR VUELTA DEL BUCLE:', barX, prevY + prevH + 20);

  (deliv.iterationChanges || []).slice(0, 3).forEach((it, idx) => {
    const iy = prevY + prevH + 38 + idx * 22;
    const done = it.loop <= deliv.currentLoop;
    ctx.fillStyle = done ? '#4ade80' : '#64748b';
    ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(done ? '✓' : '·', barX, iy);
    ctx.fillStyle = done ? '#e2e8f0' : '#64748b';
    ctx.font = '11px "Space Grotesk", sans-serif';
    ctx.fillText(it.summary.slice(0, 62), barX + 16, iy);
  });

  // Columna derecha (56%): Los 4 bloques encendiéndose a medida que cada agente construye su parte
  const blocks = deliv.anatomy?.blocks || [];
  const cols = 2;
  const rows = 2;
  const gap = 10;
  const cardW = Math.floor((rightW - gap) / cols);
  const cardH = Math.floor((h - gap) / rows);

  blocks.slice(0, 4).forEach((blk, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const bx = rightX + col * (cardW + gap);
    const by = y + row * (cardH + gap);

    const isLit = idx < deliv.currentLoop + 1;
    const pulseBorder = idx === deliv.currentLoop ? 0.5 + Math.sin(elapsed * 5) * 0.5 : 1;

    roundRectPath(ctx, bx, by, cardW, cardH, 10);
    ctx.fillStyle = isLit ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 23, 42, 0.55)';
    ctx.fill();
    ctx.strokeStyle = isLit ? blk.color || '#4b8dff' : 'rgba(100, 116, 139, 0.3)';
    ctx.lineWidth = idx === deliv.currentLoop ? 2.2 * pulseBorder + 0.8 : 1.5;
    ctx.stroke();

    // Cabecera del bloque
    ctx.fillStyle = blk.color || '#4b8dff';
    ctx.fillRect(bx, by + 8, 5, cardH - 16);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px "Space Grotesk", sans-serif';
    ctx.fillText(blk.title, bx + 14, by + 22);

    ctx.fillStyle = '#93c5fd';
    ctx.font = '11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(`Responsable: ${blk.owner}`, bx + 14, by + 39);

    drawBadge(
      ctx,
      bx + cardW - 108,
      by + 8,
      isLit ? 'CONSTRUYENDO' : 'PENDIENTE',
      isLit ? '#e0f2fe' : '#94a3b8',
      isLit ? 'rgba(2, 132, 199, 0.32)' : 'rgba(30, 41, 59, 0.7)',
      isLit ? '#38bdf8' : null,
      9,
      20
    );

    // Subcomponentes como chips pequeños debajo del bloque
    (blk.subcomponents || []).slice(0, 4).forEach((sub, sIdx) => {
      const cy = by + 50 + sIdx * 21;
      roundRectPath(ctx, bx + 14, cy, cardW - 26, 18, 4);
      ctx.fillStyle = isLit ? 'rgba(30, 41, 59, 0.9)' : 'rgba(15, 23, 42, 0.5)';
      ctx.fill();
      ctx.fillStyle = isLit ? '#e2e8f0' : '#64748b';
      ctx.font = '11px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(`• ${sub}`, bx + 20, cy + 13);
    });
  });
}

function drawDeliverableCompletedAnatomy(ctx, x, y, w, h, deliv) {
  // Ajuste 2: Anatomía completa en 4 bloques conectados con todos los subcomponentes
  // como chips debajo de cada bloque + 3 datos clave en la franja inferior.
  const blocks = deliv.anatomy?.blocks || [];
  const keyFacts = deliv.anatomy?.keyFacts || [];

  const blocksH = h - 78;
  const gap = 14;
  const cardW = Math.floor((w - gap * 3) / 4);

  blocks.slice(0, 4).forEach((blk, idx) => {
    const bx = x + idx * (cardW + gap);
    const by = y;

    roundRectPath(ctx, bx, by, cardW, blocksH, 10);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.fill();
    ctx.strokeStyle = blk.color || '#4b8dff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Franja superior de color del bloque
    ctx.fillStyle = blk.color || '#4b8dff';
    ctx.fillRect(bx + 2, by + 2, cardW - 4, 5);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px "Space Grotesk", sans-serif';
    ctx.fillText(blk.title, bx + 12, by + 26);

    ctx.fillStyle = '#93c5fd';
    ctx.font = '11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(blk.owner, bx + 12, by + 44);

    // Chips de subcomponentes (Líder, Agentes, MCP, Permisos/Guardrails, Memoria, Loop, HITL, Trazas)
    (blk.subcomponents || []).forEach((chip, cIdx) => {
      const cy = by + 56 + cIdx * 31;
      roundRectPath(ctx, bx + 10, cy, cardW - 20, 25, 6);
      ctx.fillStyle = 'rgba(30, 41, 59, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
      ctx.fillText('✓', bx + 16, cy + 16);

      ctx.fillStyle = '#f1f5f9';
      ctx.font = '11px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(chip.slice(0, 31), bx + 30, cy + 16);
    });

    // Flecha de relación hacia el siguiente bloque
    if (idx < 3) {
      const arrowX = bx + cardW + 2;
      const arrowY = by + blocksH * 0.5;
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(arrowX, arrowY);
      ctx.lineTo(arrowX + gap - 4, arrowY);
      ctx.stroke();
    }
  });

  // 3 Datos clave grandes abajo
  const factsY = y + blocksH + 10;
  const factW = Math.floor((w - 24) / 3);
  keyFacts.slice(0, 3).forEach((kf, idx) => {
    const fx = x + idx * (factW + 12);
    roundRectPath(ctx, fx, factsY, factW, 66, 8);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(75, 141, 255, 0.38)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(kf.label, fx + 14, factsY + 18);

    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 22px "Space Grotesk", sans-serif';
    ctx.fillText(kf.value, fx + 14, factsY + 44);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(kf.sub, fx + 145, factsY + 42);
  });
}

// ============================================================================
// MODO 2: ARNÉS (TARJETAS DE AGENTES CON NOMBRE, ROL Y ESTADO — SIN TABLAS)
// ============================================================================

function drawHarnessMode(ctx, x, y, w, h, snapshot) {
  // Bloque 1: Tarjeta superior del Líder Orion y guardrails del arnés
  roundRectPath(ctx, x, y, w, 56, 10);
  ctx.fillStyle = 'rgba(30, 58, 138, 0.35)';
  ctx.fill();
  ctx.strokeStyle = '#4b8dff';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 17px "Space Grotesk", sans-serif';
  ctx.fillText('★ LÍDER ORION · ORQUESTADOR DEL ARNÉS (MODELO OPUS)', x + 18, y + 24);

  ctx.fillStyle = '#93c5fd';
  ctx.font = '12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    'Guardrails activos: Permisos por rol (RBAC) · Tope 40k tok/llamada · Tope 760k tok/trabajo · Trazas JSONL',
    x + 18,
    y + 44
  );

  // Bloque 2: Grilla limpia de 4×3 tarjetas de agentes (solo nombre, rol y estado)
  const cols = 4;
  const rows = 3;
  const gapX = 12;
  const gapY = 12;
  const gridY = y + 68;
  const gridH = h - 68;
  const cardW = Math.floor((w - gapX * (cols - 1)) / cols);
  const cardH = Math.floor((gridH - gapY * (rows - 1)) / rows);

  snapshot.agents.slice(0, 12).forEach((ag, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = x + col * (cardW + gapX);
    const cy = gridY + row * (cardH + gapY);

    roundRectPath(ctx, cx, cy, cardW, cardH, 9);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.strokeStyle = ag.isDispatched
      ? '#4b8dff'
      : ag.inBreak
      ? 'rgba(148,163,184,0.22)'
      : 'rgba(75,141,255,0.32)';
    ctx.lineWidth = ag.isDispatched ? 2 : 1.2;
    ctx.stroke();

    // Detalle lateral del color del agente
    ctx.fillStyle = ag.colorHex || '#4b8dff';
    ctx.fillRect(cx, cy + 8, 5, cardH - 16);

    // Punto de estado en vivo
    const stateColor = ag.inBreak ? '#f59e0b' : ag.isDispatched ? '#38bdf8' : '#22c55e';
    const stateText = ag.inBreak
      ? 'EN PAUSA (JUEGOS)'
      : ag.isDispatched
      ? 'EJECUTANDO OLA'
      : 'TRABAJANDO';

    ctx.fillStyle = stateColor;
    ctx.beginPath();
    ctx.arc(cx + 18, cy + 24, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px "Space Grotesk", sans-serif';
    ctx.fillText(ag.chipLabel || `${ag.displayName} · ${ag.shortRole}`, cx + 30, cy + 29);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px "Space Grotesk", sans-serif';
    ctx.fillText((ag.shortRole || '').slice(0, 34), cx + 16, cy + 52);

    drawBadge(ctx, cx + 14, cy + cardH - 30, stateText, stateColor, 'rgba(30,41,59,0.9)', null, 11, 22);
  });
}

// ============================================================================
// MODO 3: ORQUESTACIÓN (DIAGRAMA DEL LÍDER Y LÍNEAS A LOS AGENTES ACTIVOS)
// ============================================================================

function drawOrchestrationMode(ctx, x, y, w, h, snapshot, elapsed) {
  const mapW = Math.floor(w * 0.65);
  const sideX = x + mapW + 14;
  const sideW = w - mapW - 14;

  // Bloque 1: Mapa radial limpio
  roundRectPath(ctx, x, y, mapW, h, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(75, 141, 255, 0.32)';
  ctx.stroke();

  const cx = x + mapW * 0.5;
  const cy = y + h * 0.52;
  const rx = mapW * 0.38;
  const ry = h * 0.38;

  const agents = snapshot.agents.slice(0, 12);
  agents.forEach((ag, idx) => {
    const angle = (idx / agents.length) * Math.PI * 2 - Math.PI * 0.5;
    const ax = cx + Math.cos(angle) * rx;
    const ay = cy + Math.sin(angle) * ry;
    const active = !ag.inBreak;

    ctx.strokeStyle = ag.isDispatched
      ? '#4b8dff'
      : active
      ? 'rgba(148,163,184,0.35)'
      : 'rgba(100,116,139,0.15)';
    ctx.lineWidth = ag.isDispatched ? 2.6 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ax, ay);
    ctx.stroke();

    if (active) {
      const t = (elapsed * 0.6 + idx * 0.12) % 1;
      const px = cx + (ax - cx) * t;
      const py = cy + (ay - cy) * t;
      ctx.fillStyle = ag.isDispatched ? '#60a5fa' : ag.colorHex;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    roundRectPath(ctx, ax - 54, ay - 16, 108, 32, 8);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = active ? ag.colorHex || '#4b8dff' : '#334155';
    ctx.lineWidth = ag.isDispatched ? 2.2 : 1.2;
    ctx.stroke();

    ctx.fillStyle = active ? '#f8fafc' : '#64748b';
    ctx.font = 'bold 11px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((ag.chipLabel || ag.displayName).slice(0, 16), ax, ay + 4);
  });

  // Nodo central del Líder Orion
  roundRectPath(ctx, cx - 72, cy - 28, 144, 56, 12);
  ctx.fillStyle = '#1e3a8a';
  ctx.fill();
  ctx.strokeStyle = '#4b8dff';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px "Space Grotesk", sans-serif';
  ctx.fillText('★ LÍDER ORION', cx, cy - 4);
  ctx.fillStyle = '#93c5fd';
  ctx.font = '11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('ORQUESTADOR', cx, cy + 15);
  ctx.textAlign = 'left';

  // Bloque 2: Orden activa de Juan y ola actual
  roundRectPath(ctx, sideX, y, sideW, h, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('ORDEN ACTIVA DE JUAN (CREADOR):', sideX + 18, y + 30);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '15px "Space Grotesk", sans-serif';
  wrapText(ctx, `"${snapshot.orchestration.activeInstruction}"`, sideX + 18, y + 58, sideW - 36, 22);

  roundRectPath(ctx, sideX + 18, y + 165, sideW - 36, 78, 8);
  ctx.fillStyle = 'rgba(75, 141, 255, 0.14)';
  ctx.fill();
  ctx.strokeStyle = '#4b8dff';
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('OLA EN EJECUCIÓN:', sideX + 30, y + 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px "Space Grotesk", sans-serif';
  ctx.fillText(snapshot.orchestration.waveLabel, sideX + 30, y + 218);

  const activeCount = snapshot.agents.filter((a) => !a.inBreak).length;
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    `● ${activeCount} especialistas activos · ${12 - activeCount} en pausa`,
    sideX + 18,
    y + 280
  );
}

// ============================================================================
// MODO 4: BUCLE (4 ETAPAS GRANDES: PLANEAR -> EJECUTAR -> EVALUAR -> CORREGIR)
// ============================================================================

function drawLoopMode(ctx, x, y, w, h, snapshot) {
  const stages = [
    { num: '1', title: 'PLANEAR', sub: 'Orion + Kael · Diseño y criterios' },
    { num: '2', title: 'EJECUTAR', sub: 'Ola 1 y Ola 2 en copia aislada' },
    { num: '3', title: 'EVALUAR', sub: 'Nova + Vex · Evals y Seguridad' },
    { num: '4', title: 'CORREGIR', sub: 'Ajuste puntual (máx. 3 vueltas)' }
  ];

  const activeStageIdx = snapshot.loop.stepIndex % 4;
  const gap = 16;
  const cardW = Math.floor((w - gap * 3) / 4);
  const topH = Math.floor(h * 0.54);

  stages.forEach((st, idx) => {
    const sx = x + idx * (cardW + gap);
    const isCurrent = idx === activeStageIdx;

    roundRectPath(ctx, sx, y, cardW, topH, 12);
    ctx.fillStyle = isCurrent ? 'rgba(34, 197, 94, 0.20)' : 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.strokeStyle = isCurrent ? '#22c55e' : 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = isCurrent ? 2.8 : 1.4;
    ctx.stroke();

    ctx.fillStyle = isCurrent ? '#4ade80' : '#64748b';
    ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(`ETAPA 0${st.num}`, sx + 18, y + 32);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px "Space Grotesk", sans-serif';
    ctx.fillText(st.title, sx + 18, y + 76);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '13px "Space Grotesk", sans-serif';
    ctx.fillText(st.sub, sx + 18, y + 110);

    if (isCurrent) {
      drawBadge(ctx, sx + 18, y + topH - 38, '▶ ETAPA ACTIVA AHORA', '#052e16', '#4ade80', null, 11, 24);
    }
  });

  // 2 grandes bloques inferiores: Contador de vuelta + Mejora sobre línea base
  const botY = y + topH + 16;
  const botH = h - topH - 16;
  const halfW = Math.floor((w - 16) / 2);

  roundRectPath(ctx, x, botY, halfW, botH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#4b8dff';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('NÚMERO DE VUELTA DEL BUCLE', x + 22, botY + 30);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Space Grotesk", sans-serif';
  ctx.fillText(`VUELTA ${snapshot.loop.iteration} DE ${snapshot.loop.maxIterations}`, x + 22, botY + 84);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('Condición de corte automático al superar el umbral ≥ 94%', x + 22, botY + 114);

  const rx = x + halfW + 16;
  roundRectPath(ctx, rx, botY, halfW, botH, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#86efac';
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('CALIDAD MEDIDA CONTRA LÍNEA BASE INMUTABLE', rx + 22, botY + 30);

  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 42px "Space Grotesk", sans-serif';
  ctx.fillText('74.2%  →  96.8%', rx + 22, botY + 84);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('+22.6% de mejora verificada por Nova · 0 regresiones', rx + 22, botY + 114);
}

// ============================================================================
// MODO 5: REPOSITORIO (RAMA ACTIVA, ÚLTIMO COMMIT Y 3 CONTADORES GRANDES)
// ============================================================================

function drawRepoMode(ctx, x, y, w, h, snapshot) {
  const repo = snapshot.repo;
  const lastCommit = repo.recentCommits?.[0] || {
    hash: 'a84f21c',
    message: 'feat(mcp): separar permisos lectura/escritura en catálogo MCP',
    author: 'Orbit · MCP'
  };

  // Bloque superior: Rama activa + Último commit grande
  const topH = Math.floor(h * 0.48);
  roundRectPath(ctx, x, y, w, topH, 12);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  drawBadge(ctx, x + 20, y + 18, `RAMA ACTIVA: ${repo.branch}`, '#082f49', '#38bdf8', null, 13, 28);
  drawBadge(
    ctx,
    x + 390,
    y + 18,
    `COPIA DE TRABAJO: ${repo.workingCopy}`,
    '#93c5fd',
    'rgba(75,141,255,0.18)',
    '#4b8dff',
    12,
    28
  );

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(`ÚLTIMO COMMIT (${lastCommit.hash} · ${lastCommit.author}):`, x + 20, y + 72);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px "Space Grotesk", sans-serif';
  ctx.fillText(lastCommit.message || lastCommit.msg || '', x + 20, y + 106);

  // 3 Contadores grandes abajo: Archivos tocados, Pruebas pasando, Estado del build
  const counters = [
    {
      label: 'ARCHIVOS TOCADOS EN LA CORRIDA',
      value: `${repo.touchedFiles?.length || 6} Artefactos`,
      sub: 'diagnostico-ia.md · plan.md · diseno-ia.md · MCP · Evals',
      color: '#4b8dff'
    },
    {
      label: 'PRUEBAS AUTOMATIZADAS PASANDO',
      value: '48 / 48',
      sub: '100% casos de evaluación y contratos MCP en verde',
      color: '#22c55e'
    },
    {
      label: 'ESTADO DEL BUILD Y PULL REQUEST',
      value: 'BUILD VERDE',
      sub: `${repo.pullRequest?.id || 'PR #142'} · Aprobado por Nova y Vex`,
      color: '#38bdf8'
    }
  ];

  const botY = y + topH + 16;
  const botH = h - topH - 16;
  const cardW = Math.floor((w - 28) / 3);

  counters.forEach((c, idx) => {
    const cx = x + idx * (cardW + 14);
    roundRectPath(ctx, cx, botY, cardW, botH, 10);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(c.label, cx + 18, botY + 28);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 36px "Space Grotesk", sans-serif';
    ctx.fillText(c.value, cx + 18, botY + 82);

    ctx.fillStyle = c.color;
    ctx.font = '12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(c.sub.slice(0, 44), cx + 18, botY + 116);
  });
}

// ============================================================================
// MODO 6: MÉTRICAS (3 NÚMEROS GRANDES: TAREAS, ÉXITO EVALS, COSTO/TOKENS)
// ============================================================================

function drawMetricsMode(ctx, x, y, w, h, snapshot) {
  const m = snapshot.metrics;
  const ratio = Math.min(1, (m.tokensUsed || 248000) / (m.tokenBudgetJob || 760000));

  const cards = [
    {
      title: '1. TAREAS COMPLETADAS HOY',
      bigValue: `${m.tasksCompletedToday}`,
      unit: 'ENTREGABLES VERIFICADOS',
      detail: `${m.activeSpecialists} de 12 especialistas activos en sala`,
      color: '#4b8dff'
    },
    {
      title: '2. PORCENTAJE DE ÉXITO (EVALS)',
      bigValue: `${(m.evalPassRate * 100).toFixed(1)}%`,
      unit: 'SUPERIOR A LÍNEA BASE (74.2%)',
      detail: 'Mejora neta de +22.6% en casos adversarios y citas [n]',
      color: '#22c55e'
    },
    {
      title: '3. COSTO Y PRESUPUESTO DE TOKENS',
      bigValue: `$${m.estimatedCostUsd.toFixed(2)} USD`,
      unit: `${(m.tokensUsed / 1000).toFixed(0)}k / 760k TOKENS (${(ratio * 100).toFixed(0)}%)`,
      detail: 'Dentro del tope de 40k/llamada y 760k/trabajo',
      color: '#f59e0b',
      hasBar: true,
      barRatio: ratio
    }
  ];

  const gap = 16;
  const cardW = Math.floor((w - gap * 2) / 3);

  cards.forEach((c, idx) => {
    const cx = x + idx * (cardW + gap);
    roundRectPath(ctx, cx, y, cardW, h, 12);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.fill();
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(c.title, cx + 22, y + 36);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 62px "Space Grotesk", sans-serif';
    ctx.fillText(c.bigValue, cx + 22, y + 126);

    ctx.fillStyle = c.color;
    ctx.font = 'bold 15px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(c.unit, cx + 22, y + 168);

    if (c.hasBar) {
      const bx = cx + 22;
      const by = y + 190;
      const bw = cardW - 44;
      roundRectPath(ctx, bx, by, bw, 18, 9);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      roundRectPath(ctx, bx, by, Math.floor(bw * c.barRatio), 18, 9);
      ctx.fillStyle = c.color;
      ctx.fill();
    }

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px "Space Grotesk", sans-serif';
    ctx.fillText(c.detail, cx + 22, y + h - 32);
  });
}

// ============================================================================
// 2. PANTALLA DEL CREADOR (JUAN · SILUETA EN SOMBRA + PROMPT EN ESPAÑOL)
// ============================================================================
// 2. MONITORES DEL LÍDER (ORION) Y MONITORES INDIVIDUALES (1 CIFRA + 1 ÍCONO)
// ============================================================================

export function drawLeaderMonitor(ctx, w, h, screenIndex, snapshot, _creatorState) {
  ctx.save();
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#4b8dff';
  ctx.fillRect(0, 0, w, 4);

  const specs = [
    { label: 'ORION · OLAS ACTIVAS', big: '5 OLAS', sub: 'Grafo 3-claude', icon: 'orchestration' },
    { label: 'ORION · EVALS PASS', big: '96.8%', sub: 'Base: 74.2%', icon: 'loop' },
    { label: 'ORION · PRESUPUESTO', big: '248k', sub: 'Tope 760k tok', icon: 'metrics' }
  ];
  const sp = specs[screenIndex] || specs[0];

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(sp.label, 14, 24);

  drawCommandIconCanvas(ctx, sp.icon, 48, 96, 28, '#4b8dff');

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px "Space Grotesk", sans-serif';
  ctx.fillText(sp.big, 96, 104);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(sp.sub, 96, 132);

  ctx.restore();
}

/**
 * Paso 2: En los monitores pequeños de cada escritorio no pongas texto ilegible:
 * usa un solo indicador grande por monitor (una cifra y un ícono).
 */
export function drawAgentMonitor(ctx, w, h, agentConfig, agentState) {
  ctx.save();
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, w, h);

  const color = agentConfig.colorHex || '#4b8dff';
  const inBreak = Boolean(agentState?.inBreak);

  // Barra superior de color del agente
  ctx.fillStyle = inBreak ? '#f59e0b' : color;
  ctx.fillRect(0, 0, w, 6);

  // Nombre corto en la esquina superior
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText((agentConfig.chipLabel || agentConfig.displayName).toUpperCase(), 16, 28);

  if (inBreak) {
    drawCommandIconCanvas(ctx, 'loop', 62, 108, 34, '#f59e0b');
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 34px "Space Grotesk", sans-serif';
    ctx.fillText('PAUSA', 118, 114);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('CENTRO DE JUEGOS', 118, 140);
    ctx.restore();
    return;
  }

  // 1 Ícono grande a la izquierda + 1 Cifra gigante a la derecha
  drawCommandIconCanvas(ctx, agentConfig.monitorKind || 'harness', 60, 106, 36, color);

  const bigVal = agentConfig.metricBigValue || '98%';
  const unitLbl = agentConfig.metricUnit || 'ACTIVO';

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px "Space Grotesk", sans-serif';
  ctx.fillText(bigVal, 114, 114);

  ctx.fillStyle = color;
  ctx.font = 'bold 13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(unitLbl, 114, 142);

  // Barra de estado inferior limpia
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(16, h - 14, w - 32, 6);
  ctx.fillStyle = color;
  ctx.fillRect(16, h - 14, Math.floor((w - 32) * 0.82), 6);

  ctx.restore();
}

// ============================================================================
// 4. PANTALLAS DEL CENTRO DE JUEGOS (NINTENDO SWITCH 2 · GTA 6 ESTILIZADO)
// ============================================================================

export function drawGameCenterScreen(ctx, w, h, stationIdx, _theme, elapsed) {
  ctx.save();

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
  sky.addColorStop(0, '#1e1b4b');
  sky.addColorStop(0.45, '#7e22ce');
  sky.addColorStop(0.8, '#f97316');
  sky.addColorStop(1, '#facc15');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.58);

  const sunX = w * 0.5;
  const sunY = h * 0.36;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  const buildings = [28, 52, 38, 68, 46, 74, 42, 58, 36, 62, 48, 32];
  const bw = w / buildings.length;
  buildings.forEach((bh, idx) => {
    ctx.fillRect(idx * bw, h * 0.58 - bh, bw - 2, bh);
  });

  const horizonY = h * 0.58;
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(w, h);
  ctx.lineTo(w * 0.62, horizonY);
  ctx.lineTo(w * 0.38, horizonY);
  ctx.closePath();
  ctx.fill();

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

  const carShift = Math.sin(elapsed * 2.1 + stationIdx * 1.4) * 36;
  const carX = w * 0.5 + carShift - 38;
  const carY = h - 56;
  roundRectPath(ctx, carX, carY, 76, 30, 8);
  ctx.fillStyle = stationIdx % 2 === 0 ? '#38bdf8' : '#f43f5e';
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(carX + 6, carY + 10, 16, 6);
  ctx.fillRect(carX + 54, carY + 10, 16, 6);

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
// 5. TEXTURAS ESTÁTICAS PARA PIZARRAS Y RÓTULOS DE PISO
// ============================================================================

export function createWhiteboardCanvas(boardSpec) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#4b8dff';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px "Space Grotesk", sans-serif';
  ctx.fillText(boardSpec.title, 24, 42);

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(boardSpec.subtitle, 24, 70);

  const nodes = boardSpec.subtitle.split('→').map((s) => s.trim());
  const boxW = Math.min(112, Math.floor((canvas.width - 48) / Math.max(1, nodes.length)) - 10);
  nodes.forEach((n, idx) => {
    const bx = 24 + idx * (boxW + 12);
    const by = 104;
    roundRectPath(ctx, bx, by, boxW, 64, 8);
    ctx.fillStyle = 'rgba(75, 141, 255, 0.18)';
    ctx.fill();
    ctx.strokeStyle = '#4b8dff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px "Space Grotesk", sans-serif';
    ctx.fillText(n.slice(0, 12), bx + 10, by + 37);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('• Tope: 40k tok/llamada · 760k tok/trabajo', 24, 214);
  ctx.fillText('• Gate Evals ≥ 94% contra linea-base.md', 24, 242);
  ctx.fillText('• Citas verificadas [n] + Trazas JSONL', 24, 270);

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

  const layers = [3, 4, 3];
  const pts = [];
  layers.forEach((count, lIdx) => {
    const lx = 52 + lIdx * 76;
    const col = [];
    for (let i = 0; i < count; i++) {
      const ly = 65 + ((i + 0.5) / count) * 175;
      col.push({ x: lx, y: ly });
    }
    pts.push(col);
  });

  ctx.strokeStyle = 'rgba(75, 141, 255, 0.42)';
  ctx.lineWidth = 1.5;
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

// ============================================================================
// 5. PANTALLA DE PARED: «PANEL PARA AGENTES DEL PROYECTO» (MURO NORTE X=+7.10)
// ============================================================================

export function drawProjectAgentsWallScreen(ctx, w, h, summary = {}) {
  ctx.save();

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#070b14');
  grad.addColorStop(1, '#111c33');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Cabecera superior con el letrero «PANEL PARA AGENTES DEL PROYECTO»
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, w, 66);
  ctx.fillStyle = '#7F77DD';
  ctx.fillRect(0, 62, w, 4);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "Space Grotesk", "Segoe UI", sans-serif';
  ctx.fillText('PANEL PARA AGENTES DEL PROYECTO', 24, 34);

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 12px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    '1 · AGENTES DE ESTE PROYECTO   |   2 · REPOSITORIOS   |   LOOPS 3D · ARNÉS · LLM · PROMPT · PROCESO · EVALS',
    24,
    54
  );

  if (summary.usingExampleFallback) {
    drawBadge(
      ctx,
      w - 178,
      14,
      'datos de ejemplo',
      '#fde047',
      'rgba(234, 179, 8, 0.2)',
      '#f59e0b',
      12,
      26
    );
  }

  // Botones de departamentos leídos dinámicamente del JSON
  const deptButtons = Array.isArray(summary.departmentButtons) ? summary.departmentButtons : [];
  let bx = 24;
  const by = 82;
  deptButtons.slice(0, 4).forEach((d, idx) => {
    const label = `${d.boton || d.nombre}${d.count > 0 ? ` (${d.count})` : ' · sin agentes todavía'}`;
    const bw = drawBadge(
      ctx,
      bx,
      by,
      label,
      idx === 0 ? '#ffffff' : '#cbd5e1',
      idx === 0 ? 'rgba(127, 119, 221, 0.36)' : 'rgba(15, 23, 42, 0.85)',
      idx === 0 ? '#7F77DD' : 'rgba(148, 163, 184, 0.35)',
      12,
      30
    );
    bx += bw + 10;
  });

  // 4 Plataformas de Loops (colores del contrato)
  const loopBoxes = [
    { label: 'LOOP 1', color: summary.colores?.agente || '#7F77DD' },
    { label: 'LOOP 2', color: summary.colores?.verificacion || '#1D9E75' },
    { label: 'LOOP 3', color: summary.colores?.eventos || '#D4537E' },
    { label: 'LOOP 4', color: summary.colores?.mejora || '#7A8B00' }
  ];

  const cardY = 128;
  const cardW = Math.floor((w - 48 - 30) / 4);
  const cardH = 148;

  loopBoxes.forEach((lb, i) => {
    const cx = 24 + i * (cardW + 10);
    roundRectPath(ctx, cx, cardY, cardW, cardH, 12);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.strokeStyle = lb.color;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = lb.color;
    ctx.beginPath();
    ctx.arc(cx + cardW * 0.5, cardY + 56, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lb.label, cx + cardW * 0.5, cardY + 114);
    ctx.textAlign = 'left';
  });

  // Pie de pantalla con llamada a la acción para abrir a pantalla completa
  const footY = h - 54;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, footY, w, 54);
  ctx.fillStyle = '#4b8dff';
  ctx.fillRect(0, footY, w, 2);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 15px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('CLIC EN ESTA PANTALLA PARA ABRIR A PANTALLA COMPLETA (ESC PARA CERRAR) ⤢', 24, footY + 32);

  ctx.restore();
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
