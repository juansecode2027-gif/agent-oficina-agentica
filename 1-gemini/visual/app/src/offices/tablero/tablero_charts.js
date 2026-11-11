/**
 * ============================================================================
 * GRÁFICOS SVG PROPIOS · TABLERO FOX ADMIN (AZUL MARINO OSCURO)
 * ============================================================================
 */

export function shortLabel(name, maxLen) {
  const clean = String(name)
    .replace(/^Líder (de |del )?/i, 'Líder ')
    .replace(/^Revisor (de )?/i, 'Rev. ')
    .replace(/^Analista (de )?/i, 'Analista ')
    .replace(/^Arquitecto (de )?/i, 'Arq. ');
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
}

export function countAgentStepsInProcess(dept) {
  const orderMap = new Map();
  const countMap = new Map();
  const revMap = new Map();
  let seq = 0;

  (dept.lanes || []).forEach((lane) => {
    lane.steps.forEach((st) => {
      seq++;
      if (!orderMap.has(st.actor)) orderMap.set(st.actor, seq);
      countMap.set(st.actor, (countMap.get(st.actor) || 0) + 1);
      if (st.kind === 'revision') {
        revMap.set(st.actor, (revMap.get(st.actor) || 0) + 1);
      }
    });
  });

  return dept.agents
    .map((ag, idx) => ({
      ag,
      idx,
      order: orderMap.has(ag.name) ? orderMap.get(ag.name) : 900 + idx,
      steps: countMap.get(ag.name) || 0,
      revSteps: revMap.get(ag.name) || 0
    }))
    .sort((a, b) => a.order - b.order);
}

export function computeRoleSeries(dept) {
  const order = ['Coordina', 'Lee y revisa', 'Diseña', 'Escribe contenido', 'Construye', 'Produce', 'Prueba y mide', 'Publica'];
  const rows = countAgentStepsInProcess(dept);
  const byRole = new Map();

  rows.forEach((r) => {
    const g = r.ag.group;
    if (!byRole.has(g)) byRole.set(g, { role: g, agents: 0, steps: 0, special: 0 });
    const obj = byRole.get(g);
    obj.agents += 1;
    obj.steps += r.steps;
    if (r.ag.model === 'opus' || r.revSteps > 0) obj.special += Math.max(1, r.revSteps);
  });

  return Array.from(byRole.values()).sort((a, b) => {
    const ia = order.indexOf(a.role);
    const ib = order.indexOf(b.role);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

export function buildStepsLineSvg(dept, mode, esc) {
  let rows = countAgentStepsInProcess(dept);
  if (mode === 'mayor') {
    rows = [...rows].sort((a, b) => b.steps - a.steps);
  }
  if (!rows.length) {
    return '<div style="padding:46px 12px;text-align:center;color:var(--tb-text-dim);font-size:12px;">Sin datos de pasos todavía</div>';
  }

  const W = 500;
  const H = 210;
  const padL = 30;
  const padR = 16;
  const padT = 18;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(3, ...rows.map((r) => r.steps));
  const gridTicks = [0, 1, 2, 3, maxVal].filter((v, i, a) => v <= maxVal && a.indexOf(v) === i);

  const pts = rows.map((r, i) => {
    const x = rows.length === 1 ? padL + plotW / 2 : padL + (i / (rows.length - 1)) * plotW;
    const y = padT + plotH - (r.steps / maxVal) * plotH;
    return { x, y, r };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;overflow:visible;" role="img" aria-label="Pasos por agente en orden del proceso">
      <defs>
        <linearGradient id="tbFoxLineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#42A9F2" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#42A9F2" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridTicks
        .map((tk) => {
          const gy = padT + plotH - (tk / maxVal) * plotH;
          return `
            <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#1F2F4D" stroke-width="1" />
            <text x="${padL - 8}" y="${(gy + 3).toFixed(1)}" text-anchor="end" fill="#677A9B" font-family="Poppins, sans-serif" font-size="9.5">${tk}</text>
          `;
        })
        .join('')}
      <path d="${areaPath}" fill="url(#tbFoxLineGrad)" />
      <path d="${linePath}" fill="none" stroke="#42A9F2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      ${pts
        .map((p, idx) => {
          const lbl = shortLabel(p.r.ag.name, 9);
          const showLbl = rows.length <= 8 || idx % 2 === 0;
          return `
            <g>
              <title>${esc(p.r.ag.name)}: ${p.r.steps} pasos (${esc(p.r.ag.steps)})</title>
              <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#FFFFFF" stroke="#42A9F2" stroke-width="2.2" />
              ${
                showLbl
                  ? `<text x="${p.x.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="#8FA3C4" font-family="Poppins, sans-serif" font-size="8.5">${esc(lbl)}</text>`
                  : ''
              }
            </g>
          `;
        })
        .join('')}
    </svg>
  `;
}

export function buildComboChartSvg(dept, mode, esc) {
  const roles = computeRoleSeries(dept);
  if (!roles.length) {
    return '<div style="padding:46px 12px;text-align:center;color:var(--tb-text-dim);font-size:12px;">Sin roles declarados todavía</div>';
  }

  const W = 500;
  const H = 210;
  const padL = 30;
  const padR = 16;
  const padT = 18;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(4, ...roles.map((r) => Math.max(r.agents, r.steps)));
  const ticks = [0, Math.ceil(maxVal / 2), maxVal];
  const colW = plotW / roles.length;
  const barW = Math.min(24, Math.max(12, colW * 0.34));

  const amberPts = [];
  const redPts = [];

  const barsHtml = roles
    .map((r, i) => {
      const cx = padL + colW * (i + 0.5);
      const barH = (r.agents / maxVal) * plotH;
      const by = padT + plotH - barH;
      const ay = padT + plotH - (r.steps / maxVal) * plotH;
      const ry = padT + plotH - (r.special / maxVal) * plotH;
      amberPts.push({ x: cx, y: ay, val: r.steps, role: r.role });
      redPts.push({ x: cx, y: ry, val: r.special, role: r.role });
      return `
        <rect x="${(cx - barW / 2).toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, barH).toFixed(1)}" rx="2" fill="#42A9F2" fill-opacity="0.88">
          <title>${esc(r.role)}: ${r.agents} agentes · ${r.steps} pasos</title>
        </rect>
        <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="#8FA3C4" font-family="Poppins, sans-serif" font-size="9">${esc(shortLabel(r.role, 12))}</text>
      `;
    })
    .join('');

  const makeArea = (pts) => {
    if (pts.length === 1) {
      const p = pts[0];
      return {
        line: `M${padL},${p.y.toFixed(1)} L${W - padR},${p.y.toFixed(1)}`,
        area: `M${padL},${p.y.toFixed(1)} L${W - padR},${p.y.toFixed(1)} L${W - padR},${padT + plotH} L${padL},${padT + plotH} Z`
      };
    }
    const line = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;
    return { line, area };
  };

  const amber = makeArea(amberPts);
  const red = makeArea(redPts);

  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;overflow:visible;" role="img" aria-label="Agentes por rol y pasos por rol">
      ${ticks
        .map((tk) => {
          const gy = padT + plotH - (tk / maxVal) * plotH;
          return `
            <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#1F2F4D" stroke-width="1" />
            <text x="${padL - 8}" y="${(gy + 3).toFixed(1)}" text-anchor="end" fill="#677A9B" font-family="Poppins, sans-serif" font-size="9.5">${tk}</text>
          `;
        })
        .join('')}
      ${mode === 'combo' ? barsHtml : ''}
      <path d="${amber.area}" fill="#FFB020" fill-opacity="0.18" />
      <path d="${amber.line}" fill="none" stroke="#FFB020" stroke-width="2" />
      <path d="${red.area}" fill="#E03A5C" fill-opacity="0.16" />
      <path d="${red.line}" fill="none" stroke="#E03A5C" stroke-width="1.8" />
      ${amberPts
        .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="#FFB020" stroke="#131F36" stroke-width="1.4"><title>${esc(p.role)}: ${p.val} pasos</title></circle>`)
        .join('')}
      ${redPts
        .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.8" fill="#E03A5C" stroke="#131F36" stroke-width="1.2"><title>${esc(p.role)}: ${p.val} pasos Opus/rev.</title></circle>`)
        .join('')}
    </svg>
  `;
}

export function buildLoopsRingsSvg(rings) {
  return `
    <svg viewBox="0 0 310 310" width="100%" style="max-width:290px;display:block;margin:0 auto;" role="img" aria-label="Diagrama de 4 loops concéntricos">
      ${[...rings]
        .reverse()
        .map(
          (rk, i) => `<circle cx="155" cy="155" r="${rk.r}" fill="none" stroke="${i === 3 ? '#42A9F2' : '#26385B'}" stroke-width="1.6" />`
        )
        .join('')}
      <circle cx="155" cy="155" r="20" fill="rgba(66,169,242,0.16)" stroke="#42A9F2" stroke-width="1.6"/>
      <text x="155" y="159" text-anchor="middle" fill="#42A9F2" font-family="Poppins, sans-serif" font-size="11" font-weight="600">L1</text>
      <text x="155" y="88" text-anchor="middle" fill="#8FA3C4" font-family="Poppins, sans-serif" font-size="10">L2</text>
      <text x="155" y="56" text-anchor="middle" fill="#8FA3C4" font-family="Poppins, sans-serif" font-size="10">L3</text>
      <text x="155" y="24" text-anchor="middle" fill="#8FA3C4" font-family="Poppins, sans-serif" font-size="10">L4</text>
    </svg>
  `;
}

export function buildModelsDonutSvg(opusCount, totalCount) {
  const total = Math.max(1, totalCount);
  const pct = Math.round((opusCount / total) * 100);
  const circ = 2 * Math.PI * 60;
  const arc = (opusCount / total) * circ;

  return {
    pct,
    svg: `
      <svg viewBox="0 0 170 170" width="170" height="170" role="img" aria-label="Reparto Opus y Sonnet">
        <circle cx="85" cy="85" r="60" fill="none" stroke="#1F2F4D" stroke-width="16"/>
        <circle cx="85" cy="85" r="60" fill="none" stroke="#7C5CF2" stroke-width="16" stroke-dasharray="${arc.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 85 85)"/>
        <text x="85" y="82" text-anchor="middle" fill="#EEF2F7" font-family="Poppins, sans-serif" font-size="25" font-weight="500">${pct}%</text>
        <text x="85" y="102" text-anchor="middle" fill="#8FA3C4" font-family="Poppins, sans-serif" font-size="10.5">OPUS</text>
      </svg>
    `
  };
}
