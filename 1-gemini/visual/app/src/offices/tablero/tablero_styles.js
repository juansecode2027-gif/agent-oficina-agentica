/**
 * ============================================================================
 * ESTILOS SCOPED · TABLERO FOX ADMIN DASHBOARD (AZUL MARINO OSCURO)
 * ============================================================================
 */

export function injectTableroStylesOnce() {
  const existing = document.getElementById('tablero-marfil-styles');
  if (existing) existing.remove();

  const style = document.createElement('style');
  style.id = 'tablero-marfil-styles';
  style.textContent = `
    .tb-overlay {
      position: fixed;
      inset: 0;
      z-index: 9998;
      overflow-y: auto;
      background: #0E1A2E;
      color: #EEF2F7;
      font-family: 'Poppins', 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      font-weight: 400;
      font-size: 13.5px;
      line-height: 1.48;
      -webkit-font-smoothing: antialiased;

      --tb-bg-app: #0E1A2E;
      --tb-bg-sidebar: #0B1526;
      --tb-bg-panel: #131F36;
      --tb-bg-panel-alt: #162540;
      --tb-bg-input: #0D182B;
      --tb-border: #1F2F4D;
      --tb-border-soft: #26385B;
      --tb-text-main: #EEF2F7;
      --tb-text-muted: #8FA3C4;
      --tb-text-dim: #677A9B;

      --tb-red: #E03A5C;
      --tb-amber: #FFB020;
      --tb-sky: #42A9F2;
      --tb-violet: #7C5CF2;
      --tb-violet-soft: rgba(124, 92, 242, 0.16);
      --tb-violet-text: #B4A2FF;
      --tb-cyan: #15B2D3;
      --tb-green: #22C55E;
      --tb-cream: #FFF4E0;
      --tb-cream-border: #F5DEC0;

      --tb-dept-color: #42A9F2;
      --tb-radius: 5px;
      --tb-shadow: 0 2px 10px rgba(4, 9, 20, 0.28);
    }

    .tb-overlay.hidden,
    .tb-overlay [hidden] {
      display: none !important;
    }

    .tb-overlay *, .tb-overlay *::before, .tb-overlay *::after {
      box-sizing: border-box;
    }

    .tb-overlay .tb-tabular {
      font-variant-numeric: tabular-nums;
    }

    .tb-overlay :focus-visible {
      outline: 2px solid var(--tb-sky);
      outline-offset: 2px;
    }

    .tb-backdrop {
      display: none;
    }

    .tb-shell {
      display: grid;
      grid-template-columns: 225px minmax(0, 1fr);
      min-height: 100vh;
    }

    /* ==================== BARRA LATERAL (~225px · #0B1526) ==================== */
    .tb-sidebar {
      background: var(--tb-bg-sidebar);
      border-right: 1px solid var(--tb-border);
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      z-index: 30;
    }

    .tb-sidebar-profile {
      padding: 16px 14px 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      border-bottom: 1px solid rgba(31, 47, 77, 0.7);
    }

    .tb-profile-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #42A9F2 0%, #7C5CF2 100%);
      color: #FFFFFF;
      font-size: 12px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 0 0 2px rgba(66, 169, 242, 0.25);
    }

    .tb-profile-name {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--tb-text-main);
      line-height: 1.2;
    }

    .tb-profile-status {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      color: var(--tb-text-muted);
      margin-top: 2px;
    }

    .tb-online-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--tb-green);
      box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.22);
      display: inline-block;
    }

    .tb-search-wrap {
      padding: 12px 12px 8px;
    }

    .tb-search-box {
      position: relative;
      display: flex;
      align-items: center;
    }

    .tb-search-box svg {
      position: absolute;
      left: 10px;
      width: 14px;
      height: 14px;
      color: var(--tb-text-dim);
      pointer-events: none;
    }

    .tb-search-input {
      width: 100%;
      height: 32px;
      background: var(--tb-bg-input);
      border: 1px solid var(--tb-border);
      border-radius: var(--tb-radius);
      padding: 0 10px 0 30px;
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 12px;
    }

    .tb-search-input::placeholder {
      color: var(--tb-text-dim);
    }

    .tb-search-input:focus {
      border-color: var(--tb-sky);
      outline: none;
    }

    .tb-sidebar-lbl {
      padding: 10px 14px 4px;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--tb-text-dim);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .tb-unfold-btn {
      background: none;
      border: none;
      padding: 0;
      color: var(--tb-sky);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 500;
      cursor: pointer;
    }

    .tb-sidebar-nav {
      padding: 6px 10px 14px;
      display: flex;
      flex-direction: column;
      gap: 3px;
      flex: 1;
    }

    .tb-binder-list {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .tb-nav-btn {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--tb-text-muted);
      border-radius: var(--tb-radius);
      padding: 8px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 400;
      cursor: pointer;
      text-align: left;
      transition: background 0.14s ease, color 0.14s ease;
    }

    .tb-nav-btn:hover {
      background: rgba(66, 169, 242, 0.08);
      color: var(--tb-text-main);
    }

    .tb-nav-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1;
    }

    .tb-line-icon {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      opacity: 0.85;
    }

    .tb-dept-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--tb-dept-color);
      flex-shrink: 0;
      display: inline-block;
    }

    .tb-nav-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .tb-nav-chevron {
      font-size: 13px;
      line-height: 1;
      color: var(--tb-text-dim);
      flex-shrink: 0;
      transition: transform 0.15s ease;
    }

    .tb-nav-btn[aria-current="page"],
    .tb-binder.is-open > .tb-nav-btn {
      background: var(--tb-sky);
      color: #FFFFFF;
      font-weight: 500;
      box-shadow: 0 3px 10px rgba(66, 169, 242, 0.25);
    }

    .tb-nav-btn[aria-current="page"] .tb-nav-chevron,
    .tb-binder.is-open > .tb-nav-btn .tb-nav-chevron {
      color: #FFFFFF;
      transform: rotate(90deg);
    }

    .tb-binder.is-open > .tb-nav-btn .tb-dept-dot {
      box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.85);
    }

    .tb-binder.is-empty > .tb-nav-btn { opacity: 0.56; }
    .tb-binder.is-folded > .tb-nav-btn { opacity: 0.78; }

    .tb-binder-sub {
      margin: 4px 0 6px 10px;
      padding: 4px 0 4px 12px;
      border-left: 1px solid var(--tb-border);
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .tb-sub-topic-btn {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--tb-text-muted);
      border-radius: 4px;
      padding: 5px 8px;
      font-family: inherit;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      text-align: left;
    }

    .tb-sub-topic-btn:hover {
      color: var(--tb-text-main);
      background: rgba(255, 255, 255, 0.04);
    }

    .tb-sub-topic-btn[aria-current="page"] {
      color: var(--tb-sky);
      font-weight: 500;
      background: rgba(66, 169, 242, 0.1);
    }

    .tb-sub-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.7;
      flex-shrink: 0;
    }

    .tb-sidebar-footer {
      padding: 12px 14px;
      border-top: 1px solid rgba(31, 47, 77, 0.7);
      font-size: 10.5px;
      color: var(--tb-text-dim);
    }

    /* ==================== ÁREA PRINCIPAL (#0E1A2E) ==================== */
    .tb-main {
      background: var(--tb-bg-app);
      min-height: 100vh;
      min-width: 0;
      display: flex;
      flex-direction: column;
      padding: 18px 28px 28px;
      position: relative;
    }

    .tb-topbar-mobile {
      display: none;
    }

    .tb-breadcrumb {
      width: 100%;
      max-width: 1320px;
      margin: 0 auto 14px;
      padding: 8px 14px;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      border-radius: var(--tb-radius);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 12px;
      color: var(--tb-text-muted);
    }

    .tb-crumb-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
      color: var(--tb-text-main);
    }

    .tb-crumb-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--tb-dept-color);
      flex-shrink: 0;
    }

    .tb-crumb-right {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .tb-crumb-hash {
      font-size: 11px;
      color: var(--tb-text-dim);
    }

    .tb-close-3d-btn {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border-soft);
      border-radius: var(--tb-radius);
      padding: 5px 11px;
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
    }

    .tb-close-3d-btn:hover {
      border-color: var(--tb-sky);
      color: var(--tb-sky);
    }

    .tb-stage {
      flex: 1;
      width: 100%;
      max-width: 1320px;
      min-width: 0;
      margin: 0 auto;
    }

    .tb-title-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }

    .tb-h1 {
      margin: 0;
      font-family: 'Poppins', sans-serif !important;
      font-size: 20px;
      font-weight: 600;
      color: var(--tb-text-main);
      line-height: 1.25;
      display: flex;
      align-items: center;
      gap: 9px;
    }

    .tb-subtitle {
      margin: 3px 0 0;
      font-size: 12.5px;
      color: var(--tb-text-muted);
    }

    .tb-dept-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 9px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
      border: 1px solid var(--tb-border);
      background: var(--tb-bg-panel);
      color: var(--tb-text-muted);
    }

    /* Panel base oscuro (#131F36 + #1F2F4D + 5px) */
    .tb-panel {
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      border-radius: var(--tb-radius);
      box-shadow: var(--tb-shadow);
      min-width: 0;
    }

    .tb-panel-head {
      padding: 12px 16px;
      border-bottom: 1px solid var(--tb-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .tb-panel-title {
      margin: 0;
      font-family: 'Poppins', sans-serif !important;
      font-size: 13.5px;
      font-weight: 500;
      color: var(--tb-text-main);
    }

    .tb-panel-body {
      padding: 16px;
      min-width: 0;
    }

    /* 4 KPI SÓLIDOS */
    .tb-kpi-4 {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }

    .tb-kpi-solid {
      border-radius: var(--tb-radius);
      padding: 18px 18px 16px;
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      box-shadow: var(--tb-shadow);
      min-width: 0;
    }

    .tb-kpi-solid.red { background: var(--tb-red); }
    .tb-kpi-solid.amber { background: var(--tb-amber); }
    .tb-kpi-solid.sky { background: var(--tb-sky); }
    .tb-kpi-solid.violet { background: var(--tb-violet); }

    .tb-kpi-num {
      font-size: 28px;
      font-weight: 500;
      line-height: 1.1;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: #FFFFFF;
    }

    .tb-kpi-lbl {
      margin-top: 5px;
      font-size: 10.5px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: rgba(255, 255, 255, 0.88);
    }

    .tb-kpi-sub {
      margin-top: 2px;
      font-size: 10.5px;
      color: rgba(255, 255, 255, 0.78);
    }

    .tb-kpi-icon {
      width: 42px;
      height: 42px;
      flex-shrink: 0;
      color: rgba(255, 255, 255, 0.9);
    }

    /* GRÁFICOS LADO A LADO */
    .tb-charts-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }

    .tb-ctrl-row {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .tb-ctrl-pill {
      background: var(--tb-bg-app);
      border: 1px solid var(--tb-border);
      color: var(--tb-text-muted);
      border-radius: 4px;
      padding: 3px 8px;
      font-family: inherit;
      font-size: 11px;
      cursor: pointer;
    }

    .tb-ctrl-pill.active {
      background: rgba(66, 169, 242, 0.14);
      border-color: var(--tb-sky);
      color: var(--tb-sky);
      font-weight: 500;
    }

    .tb-chart-legend {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
      font-size: 11px;
      color: var(--tb-text-muted);
      margin-bottom: 8px;
    }

    .tb-leg-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .tb-leg-swatch {
      width: 9px;
      height: 9px;
      border-radius: 2px;
    }

    /* FILA INFERIOR DE 3 COLUMNAS */
    .tb-bottom-3 {
      display: grid;
      grid-template-columns: 235px minmax(0, 1fr) 245px;
      gap: 16px;
      align-items: start;
    }

    .tb-stack-col {
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }

    .tb-cream-card {
      background: var(--tb-cream);
      border: 1px solid var(--tb-cream-border);
      border-radius: var(--tb-radius);
      padding: 18px 16px;
      color: #8A4B08;
      box-shadow: var(--tb-shadow);
    }

    .tb-cream-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .tb-cream-kicker {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #D97706;
    }

    .tb-cream-val {
      font-size: 24px;
      font-weight: 600;
      color: #B45309;
      margin-top: 6px;
      line-height: 1.15;
    }

    .tb-cream-sub {
      font-size: 11.5px;
      color: #9A5B13;
      margin-top: 6px;
    }

    .tb-cream-bars {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 5px;
      margin-top: 12px;
    }

    .tb-cream-bar-cell {
      height: 5px;
      border-radius: 2px;
      background: rgba(217, 119, 6, 0.22);
    }

    .tb-cream-bar-cell.on { background: #EA8C15; }

    .tb-dark-exec-card {
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      border-radius: var(--tb-radius);
      padding: 16px;
      box-shadow: var(--tb-shadow);
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }

    .tb-exec-icon {
      width: 36px;
      height: 36px;
      border-radius: var(--tb-radius);
      background: rgba(66, 169, 242, 0.14);
      border: 1px solid rgba(66, 169, 242, 0.35);
      color: var(--tb-sky);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* TABLA AGENTES DEL PISO */
    .tb-table-wrap {
      width: 100%;
      overflow-x: auto;
      min-width: 0;
    }

    .tb-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
    }

    .tb-table th {
      text-align: left;
      padding: 10px 14px;
      font-size: 10.5px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--tb-text-dim);
      border-bottom: 1px solid var(--tb-border);
      white-space: nowrap;
    }

    .tb-table td {
      padding: 10px 14px;
      border-bottom: 1px solid rgba(31, 47, 77, 0.65);
      vertical-align: middle;
    }

    .tb-table tbody tr:last-child td { border-bottom: none; }
    .tb-table tbody tr:hover { background: rgba(66, 169, 242, 0.04); }

    .tb-row-agent-cell {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 180px;
    }

    .tb-sq-icon {
      width: 32px;
      height: 32px;
      border-radius: var(--tb-radius);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 600;
      color: #FFFFFF;
      flex-shrink: 0;
    }

    .tb-row-agent-name {
      color: var(--tb-sky);
      font-weight: 500;
      font-size: 13px;
      display: block;
      line-height: 1.25;
    }

    .tb-row-agent-sub {
      color: var(--tb-text-muted);
      font-size: 11px;
      display: block;
    }

    .tb-chip {
      display: inline-flex;
      align-items: center;
      padding: 2px 9px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
      white-space: nowrap;
      border: 1px solid transparent;
    }

    .tb-chip.disenado {
      color: #4ADE80;
      border-color: rgba(34, 197, 94, 0.45);
      background: rgba(34, 197, 94, 0.08);
    }

    .tb-chip.pendiente {
      color: var(--tb-amber);
      border-color: rgba(255, 176, 32, 0.48);
      background: rgba(255, 176, 32, 0.08);
    }

    .tb-chip.no-aplica {
      color: var(--tb-text-muted);
      border-color: var(--tb-border-soft);
      background: rgba(143, 163, 196, 0.07);
    }

    .tb-chip.opus {
      color: #D2BFFF;
      border-color: rgba(124, 92, 242, 0.5);
      background: rgba(124, 92, 242, 0.14);
    }

    .tb-chip.sonnet {
      color: #82CEFF;
      border-color: rgba(66, 169, 242, 0.45);
      background: rgba(66, 169, 242, 0.1);
    }

    .tb-sq-arrow {
      width: 28px;
      height: 28px;
      border-radius: 4px;
      border: 1px solid rgba(124, 92, 242, 0.38);
      background: var(--tb-violet-soft);
      color: var(--tb-violet-text);
      font-family: inherit;
      font-size: 15px;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .tb-sq-arrow:hover,
    .tb-sq-arrow.active {
      background: var(--tb-violet);
      border-color: var(--tb-violet);
      color: #FFFFFF;
    }

    .tb-violet-card {
      background: var(--tb-violet);
      border-radius: var(--tb-radius);
      padding: 18px 16px 16px;
      color: #FFFFFF;
      box-shadow: var(--tb-shadow);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .tb-btn-white {
      align-self: flex-start;
      background: #FFFFFF;
      color: #5135C8;
      border: none;
      border-radius: 4px;
      padding: 7px 14px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .tb-cyan-card {
      background: var(--tb-cyan);
      border-radius: var(--tb-radius);
      padding: 14px 16px;
      color: #FFFFFF;
      box-shadow: var(--tb-shadow);
    }

    .tb-detail-sheet {
      margin-top: 14px;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border-soft);
      border-left: 3px solid var(--tb-violet);
      border-radius: var(--tb-radius);
      padding: 16px 18px;
      box-shadow: var(--tb-shadow);
    }

    .tb-detail-meta {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--tb-border);
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 12px;
    }

    .tb-meta-lbl {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--tb-text-dim);
      margin-bottom: 3px;
    }

    /* TIRA FLOTANTE DERECHA */
    .tb-right-dock {
      position: fixed;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border-soft);
      border-right: none;
      border-radius: 6px 0 0 6px;
      padding: 6px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      z-index: 10002;
      box-shadow: -4px 4px 16px rgba(4, 9, 20, 0.45);
    }

    .tb-dock-btn {
      width: 30px;
      height: 30px;
      border-radius: 4px;
      border: none;
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .tb-dock-btn.cyan { background: var(--tb-cyan); }
    .tb-dock-btn.red { background: var(--tb-red); }
    .tb-dock-btn.amber { background: var(--tb-amber); }

    /* OTRAS PÁGINAS */
    .tb-cols-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .tb-org-leader { display: flex; justify-content: center; margin-bottom: 16px; }

    .tb-org-cols {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(235px, 1fr));
      gap: 14px;
      align-items: start;
    }

    .tb-org-col {
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      border-radius: var(--tb-radius);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      min-width: 0;
    }

    .tb-org-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--tb-text-dim);
      padding-bottom: 6px;
      border-bottom: 1px solid var(--tb-border);
    }

    .tb-agent-btn {
      width: 100%;
      text-align: left;
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border);
      border-radius: var(--tb-radius);
      padding: 10px 11px;
      color: var(--tb-text-main);
      font-family: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .tb-agent-btn.leader {
      max-width: 460px;
      border-color: rgba(66, 169, 242, 0.5);
    }

    .tb-agent-btn.selected {
      border-color: var(--tb-violet);
      background: rgba(124, 92, 242, 0.12);
    }

    .tb-one-liner {
      margin: 4px 0 0;
      font-size: 11.5px;
      color: var(--tb-text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .tb-proc-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 14px;
      font-size: 11.5px;
      color: var(--tb-text-muted);
    }

    .tb-leg-dot { display: inline-flex; align-items: center; gap: 6px; }
    .tb-leg-sample { width: 13px; height: 13px; border-radius: 3px; border: 1.5px solid var(--tb-sky); background: var(--tb-bg-panel-alt); }
    .tb-leg-sample.rev { border-color: var(--tb-red); background: rgba(224, 58, 92, 0.14); }
    .tb-leg-sample.juanse { border-color: var(--tb-amber); background: rgba(255, 176, 32, 0.16); border-width: 2px; }
    .tb-leg-sample.opt { border-style: dashed; border-color: var(--tb-text-muted); }

    .tb-lane + .tb-lane {
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid var(--tb-border);
    }

    .tb-lane-heading {
      font-family: 'Poppins', sans-serif !important;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--tb-sky);
      margin: 0 0 10px;
    }

    .tb-flow-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }

    .tb-step-card {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border-soft);
      border-radius: var(--tb-radius);
      padding: 9px 11px;
      min-width: 146px;
    }

    .tb-step-card.is-revision { border-color: rgba(224, 58, 92, 0.55); background: rgba(224, 58, 92, 0.08); }
    .tb-step-card.is-juanse { border: 2px solid var(--tb-amber); background: rgba(255, 176, 32, 0.1); }
    .tb-step-card.is-optional { border-style: dashed; }

    .tb-parallel-box {
      border: 1px dashed rgba(124, 92, 242, 0.55);
      background: rgba(124, 92, 242, 0.06);
      border-radius: var(--tb-radius);
      padding: 9px 10px 10px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .tb-parallel-lbl {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--tb-violet-text);
    }

    .tb-parallel-items { display: flex; flex-wrap: wrap; gap: 8px; }
    .tb-arrow-link { color: var(--tb-sky); font-size: 14px; font-weight: 500; }

    .tb-split-2 {
      display: grid;
      grid-template-columns: 310px minmax(0, 1fr);
      gap: 20px;
      align-items: center;
    }

    .tb-split-2.is-dimmed svg { opacity: 0.38; }

    .tb-harness-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }

    .tb-harness-core {
      grid-column: 2;
      grid-row: 2;
      background: rgba(124, 92, 242, 0.12);
      border: 1.5px solid var(--tb-violet);
      border-radius: var(--tb-radius);
      padding: 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
    }

    .tb-layer-box {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border);
      border-radius: var(--tb-radius);
      padding: 13px 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .tb-layer-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .tb-empty-sheet {
      background: var(--tb-bg-panel);
      border: 1px dashed var(--tb-border-soft);
      border-radius: var(--tb-radius);
      padding: 48px 24px;
      text-align: center;
      max-width: 620px;
      margin: 28px auto;
    }

    .tb-pager-footer {
      width: 100%;
      max-width: 1320px;
      margin: 18px auto 0;
      padding-top: 14px;
      border-top: 1px solid var(--tb-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .tb-pager-btn {
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border-soft);
      border-radius: var(--tb-radius);
      padding: 7px 13px;
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
    }

    .tb-pager-btn:hover:not(:disabled) {
      border-color: var(--tb-sky);
      color: var(--tb-sky);
    }

    .tb-pager-btn:disabled { opacity: 0.4; cursor: default; }

    @media (max-width: 1180px) {
      .tb-kpi-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .tb-charts-2, .tb-cols-2, .tb-split-2 { grid-template-columns: 1fr; }
      .tb-bottom-3 { grid-template-columns: 1fr; }
      .tb-harness-grid { grid-template-columns: 1fr; }
      .tb-harness-core { grid-column: auto; grid-row: auto; }
    }

    @media (max-width: 880px) {
      .tb-shell { grid-template-columns: minmax(0, 1fr); }
      .tb-sidebar {
        position: fixed;
        inset: 0 auto 0 0;
        width: 245px;
        z-index: 10010;
        transform: translateX(-105%);
        transition: transform 0.2s ease;
      }
      .tb-sidebar.open { transform: translateX(0); }
      .tb-backdrop {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(5, 10, 20, 0.65);
        z-index: 10005;
      }
      .tb-backdrop.open { display: block; }
      .tb-main { padding: 14px 14px 28px; }
      .tb-topbar-mobile {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
      }
      .tb-menu-btn {
        background: var(--tb-bg-panel);
        border: 1px solid var(--tb-border-soft);
        border-radius: var(--tb-radius);
        padding: 7px 11px;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 500;
        color: var(--tb-text-main);
        cursor: pointer;
      }
      .tb-right-dock { display: none; }
    }

    @media (max-width: 580px) {
      .tb-kpi-4 { grid-template-columns: 1fr; }
    }

    /* ==================== PROYECTO «DOS PUERTAS» · BRANDING FOX ADMIN ==================== */
    .tb-kpi-solid.cyan { background: var(--tb-cyan); }
    .tb-kpi-solid.cream {
      background: var(--tb-cream);
      border: 1px solid var(--tb-cream-border);
      color: #14213D;
    }
    .tb-kpi-solid.cream .tb-kpi-num { color: #14213D; }
    .tb-kpi-solid.cream .tb-kpi-lbl { color: #52607A; }
    .tb-kpi-solid.cream .tb-kpi-sub { color: #64748B; }
    .tb-kpi-solid.cream .tb-kpi-icon { color: #B4690E; }

    .tb-proyecto-nav-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 11px;
      margin-bottom: 6px;
      border-radius: var(--tb-radius);
      border: 1px solid rgba(66, 169, 242, 0.35);
      background: rgba(66, 169, 242, 0.12);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .tb-proyecto-nav-btn:hover {
      border-color: var(--tb-sky);
      background: rgba(66, 169, 242, 0.22);
    }

    .tb-proyecto-nav-btn[aria-current="page"] {
      background: var(--tb-sky);
      border-color: var(--tb-sky);
      color: #091326;
      font-weight: 600;
    }

    .py-wrap {
      width: 100%;
      max-width: 1320px;
      margin: 0 auto;
    }

    .py-hero-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
      margin-bottom: 20px;
    }

    .py-h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--tb-text-main);
    }

    .py-lead {
      margin: 6px 0 0;
      font-size: 14.5px;
      color: var(--tb-text-muted);
      max-width: 720px;
    }

    .py-example-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: var(--tb-radius);
      border: 1px solid rgba(255, 176, 32, 0.45);
      background: rgba(255, 176, 32, 0.14);
      color: #FFD075;
      font-size: 11.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    /* Dos puertas (#proyecto) */
    .py-doors-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }

    .py-door {
      --py-accent: var(--tb-sky);
      --py-accent-text: var(--tb-sky);
      --py-accent-soft: rgba(66, 169, 242, 0.14);
      --py-btn-ink: #091326;
      display: flex;
      flex-direction: column;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      border-radius: 12px;
      overflow: hidden;
      cursor: pointer;
      text-align: left;
      color: var(--tb-text-main);
      font-family: inherit;
      padding: 0;
      box-shadow: var(--tb-shadow);
      transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
    }

    .py-door--repos {
      --py-accent: var(--tb-violet);
      --py-accent-text: var(--tb-violet-text);
      --py-accent-soft: var(--tb-violet-soft);
      --py-btn-ink: #FFFFFF;
    }

    .py-door:hover {
      transform: translateY(-2px);
      border-color: var(--py-accent);
      box-shadow: 0 10px 28px rgba(4, 9, 20, 0.45);
    }

    .py-door-stripe {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 15px 22px;
      background: linear-gradient(135deg, #1E6EC7 0%, #3798E4 100%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
    }

    .py-door--repos .py-door-stripe {
      background: linear-gradient(135deg, #5B3FD1 0%, #7C5CF2 100%);
    }

    .py-door-num {
      font-size: 40px;
      font-weight: 700;
      line-height: 1;
      color: #FFFFFF;
    }

    .py-door-kicker {
      font-size: 11.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(255, 255, 255, 0.94);
    }

    .py-door-body {
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      flex: 1;
    }

    .py-door-title {
      margin: 0;
      font-size: 19px;
      font-weight: 600;
      color: var(--tb-text-main);
    }

    .py-door-desc {
      margin: 0;
      font-size: 13px;
      color: var(--tb-text-muted);
      line-height: 1.5;
    }

    .py-door-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      margin-top: auto;
    }

    .py-door-stats .tb-kpi-solid {
      padding: 13px 12px;
      gap: 8px;
    }

    .py-door-stats .tb-kpi-num {
      font-size: 21px;
    }

    .py-door-stats .tb-kpi-icon {
      width: 28px;
      height: 28px;
    }

    .py-door-stat {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border);
      border-radius: 8px;
      padding: 12px;
    }

    .py-door-stat-num {
      font-size: 21px;
      font-weight: 700;
      color: var(--py-accent-text);
      line-height: 1.15;
    }

    .py-door-stat-lbl {
      margin-top: 4px;
      font-size: 12px;
      color: var(--tb-text-muted);
    }

    .py-door-footer {
      padding: 0 22px 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .py-door-enter {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 9px 18px;
      border-radius: var(--tb-radius);
      background: var(--py-accent);
      color: var(--py-btn-ink);
      font-size: 13.5px;
      font-weight: 700;
    }

    /* Marco de objetivo (Panel 1 / Panel 2) */
    .py-frame {
      --py-accent: var(--tb-sky);
      --py-accent-text: var(--tb-sky);
      --py-accent-soft: rgba(66, 169, 242, 0.14);
      --py-active-ink: #091326;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      border-top: 5px solid var(--py-accent);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: var(--tb-shadow);
    }

    .py-frame--repos {
      --py-accent: var(--tb-violet);
      --py-accent-text: var(--tb-violet-text);
      --py-accent-soft: var(--tb-violet-soft);
      --py-active-ink: #FFFFFF;
    }

    .py-frame-head {
      padding: 18px 22px 16px;
      border-bottom: 1px solid var(--tb-border);
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.02), transparent);
    }

    .py-frame-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }

    .py-back-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: var(--tb-radius);
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-panel-alt);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .py-back-btn:hover {
      border-color: var(--py-accent);
      color: var(--py-accent-text);
    }

    .py-title-btn {
      background: transparent;
      border: none;
      padding: 0;
      margin: 0;
      font-family: inherit;
      font-size: 22px;
      font-weight: 700;
      color: var(--tb-text-main);
      cursor: pointer;
      text-align: left;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .py-title-btn:hover {
      color: var(--py-accent-text);
    }

    .py-goal-text {
      margin: 6px 0 0;
      font-size: 14px;
      color: var(--tb-text-muted);
      max-width: 820px;
    }

    .py-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 16px;
    }

    .py-tab {
      padding: 7px 14px;
      border-radius: 999px;
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-app);
      color: var(--tb-text-muted);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .py-tab:hover {
      color: var(--tb-text-main);
      border-color: var(--py-accent);
    }

    .py-tab.is-active {
      background: var(--py-accent);
      border-color: var(--py-accent);
      color: var(--py-active-ink);
    }

    .py-frame-body {
      padding: 20px 22px 24px;
    }

    /* Cifras grandes y tarjetas */
    .py-stat-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }

    .py-stat-grid--3 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .py-stat-card {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border);
      border-radius: 12px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .py-stat-lbl {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--tb-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .py-stat-num {
      font-size: 28px;
      font-weight: 700;
      line-height: 1.1;
      color: var(--py-accent-text);
    }

    .py-stat-sub {
      font-size: 13px;
      color: var(--tb-text-muted);
    }

    .py-card {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border);
      border-radius: 12px;
      padding: 18px;
      margin-bottom: 16px;
    }

    .py-card:last-child {
      margin-bottom: 0;
    }

    .py-card-title {
      margin: 0 0 12px;
      font-size: 15.5px;
      font-weight: 700;
      color: var(--tb-text-main);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    /* Barras de gasto / RAG */
    .py-meter-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 8px;
      font-size: 13.5px;
    }

    .py-meter-track {
      position: relative;
      height: 12px;
      border-radius: 999px;
      background: var(--tb-bg-app);
      border: 1px solid var(--tb-border);
      overflow: visible;
    }

    .py-meter-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--py-accent);
      max-width: 100%;
    }

    .py-rag-goal-pin {
      position: absolute;
      top: -5px;
      bottom: -5px;
      width: 3px;
      background: var(--tb-green);
      border-radius: 2px;
      box-shadow: 0 0 0 2px var(--tb-bg-panel-alt);
    }

    /* Agentes grid */
    .py-agents-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    .py-agent-card {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      text-align: left;
      color: var(--tb-text-main);
      font-family: inherit;
      cursor: pointer;
      transition: border-color 0.16s ease, transform 0.16s ease;
    }

    .py-agent-card:hover {
      border-color: var(--py-accent);
      transform: translateY(-2px);
    }

    .py-agent-head {
      display: flex;
      align-items: center;
      gap: 11px;
    }

    .py-agent-avatar {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: var(--py-accent-soft);
      border: 1px solid var(--py-accent);
      color: var(--py-accent-text);
      font-size: 13px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .py-agent-name {
      font-size: 14.5px;
      font-weight: 700;
      color: var(--tb-text-main);
    }

    .py-agent-role {
      font-size: 12.5px;
      color: var(--tb-text-muted);
    }

    .py-agent-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 12.5px;
      color: var(--tb-text-muted);
    }

    /* Insignias y estados */
    .py-pill {
      display: inline-flex;
      align-items: center;
      padding: 3px 9px;
      border-radius: var(--tb-radius);
      font-size: 12px;
      font-weight: 600;
      border: 1px solid transparent;
    }

    .py-pill--opus {
      background: rgba(255, 176, 32, 0.16);
      color: #FFD075;
      border-color: rgba(255, 176, 32, 0.4);
    }

    .py-pill--sonnet {
      background: rgba(66, 169, 242, 0.15);
      color: #7CC8FF;
      border-color: rgba(66, 169, 242, 0.4);
    }

    .py-pill--ok {
      background: rgba(34, 197, 94, 0.16);
      color: #7BF0A5;
      border-color: rgba(34, 197, 94, 0.4);
    }

    .py-pill--medio {
      background: rgba(255, 176, 32, 0.16);
      color: #FFD075;
      border-color: rgba(255, 176, 32, 0.4);
    }

    .py-pill--mal {
      background: rgba(224, 58, 92, 0.16);
      color: #FF8AA2;
      border-color: rgba(224, 58, 92, 0.42);
    }

    .py-pill--muted {
      background: rgba(143, 163, 196, 0.14);
      color: var(--tb-text-muted);
      border-color: var(--tb-border-soft);
    }

    /* Tarjetas desplegables (Arnés) */
    .py-acc-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 16px;
    }

    .py-acc-card {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border);
      border-radius: 12px;
      overflow: hidden;
    }

    .py-acc-btn {
      width: 100%;
      padding: 15px 16px;
      background: transparent;
      border: none;
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 15px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      text-align: left;
    }

    .py-acc-btn:hover {
      background: rgba(255, 255, 255, 0.03);
    }

    .py-acc-body {
      padding: 0 16px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .py-steps-chain {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    .py-step-node {
      padding: 5px 10px;
      border-radius: var(--tb-radius);
      background: var(--tb-bg-app);
      border: 1px solid var(--tb-border-soft);
      font-size: 13px;
      font-weight: 600;
      color: var(--tb-text-main);
    }

    /* LLM barra apilada */
    .py-stacked-bar {
      display: flex;
      height: 16px;
      border-radius: 999px;
      overflow: hidden;
      background: var(--tb-bg-app);
      border: 1px solid var(--tb-border);
      margin: 12px 0;
    }

    .py-stack-seg--opus {
      background: var(--tb-amber);
    }

    .py-stack-seg--sonnet {
      background: var(--tb-sky);
    }

    /* Kanban de repositorios (4 columnas) */
    .py-kanban {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    .py-kanban-col {
      background: var(--tb-bg-app);
      border: 1px solid var(--tb-border);
      border-radius: 12px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-height: 220px;
    }

    .py-kanban-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--tb-border);
    }

    .py-kanban-title {
      margin: 0;
      font-size: 13.5px;
      font-weight: 700;
      color: var(--tb-text-main);
    }

    .py-repo-card {
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border);
      border-radius: 12px;
      padding: 15px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
      font-family: inherit;
      color: var(--tb-text-main);
      cursor: pointer;
      transition: border-color 0.16s ease, transform 0.16s ease;
    }

    .py-repo-card:hover {
      border-color: var(--py-accent);
      transform: translateY(-2px);
    }

    .py-repo-name {
      font-size: 15px;
      font-weight: 700;
      color: var(--tb-text-main);
      word-break: break-word;
    }

    .py-repo-metric {
      font-size: 26px;
      font-weight: 700;
      line-height: 1.1;
      color: var(--py-accent-text);
    }

    /* Filas y barras Antes/Después */
    .py-kv-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .py-kv-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 12px 14px;
      border-radius: 10px;
      background: var(--tb-bg-app);
      border: 1px solid var(--tb-border);
    }

    .py-compare-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    .py-compare-row {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-top: 8px;
    }

    .py-compare-track {
      height: 10px;
      border-radius: 999px;
      background: var(--tb-bg-app);
      border: 1px solid var(--tb-border);
      overflow: hidden;
    }

    .py-compare-fill--before {
      height: 100%;
      background: rgba(224, 58, 92, 0.72);
      border-radius: 999px;
    }

    .py-compare-fill--after {
      height: 100%;
      background: var(--tb-green);
      border-radius: 999px;
    }

    .py-empty-state {
      background: var(--tb-bg-app);
      border: 1px dashed var(--tb-border-soft);
      border-radius: 12px;
      padding: 36px 20px;
      text-align: center;
    }

    .py-chips-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    @media (max-width: 1120px) {
      .py-stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .py-kanban { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .py-agents-grid, .py-acc-grid, .py-compare-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    @media (max-width: 880px) {
      .py-doors-grid { grid-template-columns: 1fr; }
      .py-door-stats { grid-template-columns: 1fr; }
    }

    @media (max-width: 600px) {
      .py-stat-grid, .py-stat-grid--3, .py-kanban, .py-agents-grid, .py-acc-grid, .py-compare-grid {
        grid-template-columns: 1fr;
      }
      .py-frame-head, .py-frame-body {
        padding-left: 14px;
        padding-right: 14px;
      }
    }

    /* ==================== BANDEJA DE DECISIONES V2 (--tb-*) ==================== */
    .tb-overlay.has-bandeja-open .tb-right-dock {
      display: none !important;
    }

    @media (min-width: 1280px) {
      .tb-overlay.has-bandeja-desplegado .tb-main {
        padding-right: 446px;
        transition: padding-right 0.2s ease;
      }
    }

    .db-launcher {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 10020;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 9px 14px;
      border-radius: var(--tb-radius);
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-sidebar);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 10px 28px rgba(4, 9, 20, 0.55);
      transition: border-color 0.16s ease, transform 0.16s ease;
    }

    .db-launcher:hover {
      border-color: var(--tb-sky);
      transform: translateY(-1px);
    }

    .db-launcher.hidden {
      display: none !important;
    }

    .db-launcher-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--tb-amber);
      box-shadow: 0 0 0 0 rgba(255, 176, 32, 0.55);
      animation: dbAmberPulse 2.2s ease-in-out infinite;
      flex-shrink: 0;
    }

    @keyframes dbAmberPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(255, 176, 32, 0.55); }
      60% { box-shadow: 0 0 0 8px rgba(255, 176, 32, 0); }
    }

    .db-count-pill {
      min-width: 22px;
      height: 22px;
      padding: 0 6px;
      border-radius: var(--tb-radius);
      background: var(--tb-sky);
      color: #091326;
      font-size: 11.5px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-variant-numeric: tabular-nums;
    }

    .db-count-pill.is-zero {
      background: rgba(34, 197, 94, 0.18);
      color: #7BF0A5;
      border: 1px solid rgba(34, 197, 94, 0.4);
    }

    .db-panel {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: 10025;
      width: 420px;
      max-width: 100vw;
      background: var(--tb-bg-sidebar);
      border-left: 1px solid var(--tb-border-soft);
      box-shadow: -12px 0 38px rgba(4, 9, 20, 0.6);
      display: flex;
      flex-direction: column;
      font-family: 'Poppins', sans-serif;
      color: var(--tb-text-main);
      transition: width 0.2s ease, transform 0.2s ease, opacity 0.2s ease;
    }

    .db-panel.is-ampliado {
      width: 760px;
    }

    .db-panel.hidden {
      display: none !important;
    }

    /* Cabecera fija */
    .db-header {
      padding: 14px 16px 12px;
      border-bottom: 1px solid var(--tb-border);
      background: var(--tb-bg-sidebar);
      flex-shrink: 0;
    }

    .db-header-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }

    .db-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: var(--tb-text-main);
      line-height: 1.25;
    }

    .db-scope {
      margin-top: 2px;
      font-size: 12px;
      font-weight: 500;
      color: var(--tb-sky);
    }

    .db-status-line {
      margin-top: 5px;
      font-size: 12px;
      color: var(--tb-text-muted);
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .db-header-actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .db-ctrl-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 9px;
      border-radius: var(--tb-radius);
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-panel);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
    }

    .db-ctrl-btn:hover {
      border-color: var(--tb-sky);
      color: var(--tb-sky);
    }

    .db-header-meta-bar {
      margin-top: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .db-dev-switch {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 8px;
      border-radius: var(--tb-radius);
      border: 1px solid var(--tb-border);
      background: var(--tb-bg-app);
      color: var(--tb-text-muted);
      font-family: inherit;
      font-size: 11px;
      cursor: pointer;
    }

    .db-dev-switch[aria-pressed="true"] {
      border-color: var(--tb-sky);
      color: var(--tb-sky);
      background: rgba(66, 169, 242, 0.12);
    }

    .db-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-top: 10px;
    }

    .db-tab {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 6px 8px;
      border-radius: var(--tb-radius);
      border: 1px solid var(--tb-border);
      background: var(--tb-bg-panel);
      color: var(--tb-text-muted);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
    }

    .db-tab.is-active {
      background: var(--tb-sky);
      border-color: var(--tb-sky);
      color: #091326;
      font-weight: 600;
    }

    .db-tab-badge {
      min-width: 20px;
      height: 18px;
      padding: 0 5px;
      border-radius: var(--tb-radius);
      background: rgba(255, 255, 255, 0.12);
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .db-tab.is-active .db-tab-badge {
      background: rgba(9, 19, 38, 0.18);
      color: #091326;
    }

    /* Cuerpo y layout ampliado de 2 columnas */
    .db-body {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 14px 16px;
      min-height: 0;
    }

    .db-split {
      display: grid;
      grid-template-columns: 270px minmax(0, 1fr);
      gap: 14px;
      align-items: start;
    }

    .db-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .db-list-row {
      width: 100%;
      padding: 11px 12px;
      border-radius: 10px;
      border: 1px solid var(--tb-border);
      background: var(--tb-bg-panel);
      color: var(--tb-text-main);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 7px;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .db-list-row:hover {
      border-color: var(--tb-sky);
      background: var(--tb-bg-panel-alt);
    }

    .db-list-row.is-active {
      border-color: var(--tb-sky);
      background: var(--tb-bg-panel-alt);
      box-shadow: inset 3px 0 0 var(--tb-sky);
    }

    .db-row-top {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }

    .db-row-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--tb-text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .db-row-tags {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    /* Avatares con iniciales y color desde ai_engineering_data */
    .db-avatar {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border: 1px solid rgba(255, 255, 255, 0.22);
    }

    .db-avatar--lg {
      width: 42px;
      height: 42px;
      font-size: 13.5px;
    }

    /* Categoría (color SOLO en la etiqueta y su ícono) */
    .db-cat-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: var(--tb-radius);
      font-size: 11px;
      font-weight: 600;
      border: 1px solid transparent;
    }

    .db-cat--rubrica {
      background: rgba(124, 92, 242, 0.16);
      color: var(--tb-violet-text);
      border-color: rgba(124, 92, 242, 0.42);
    }

    .db-cat--aprobacion {
      background: rgba(66, 169, 242, 0.16);
      color: #7CC8FF;
      border-color: rgba(66, 169, 242, 0.42);
    }

    .db-cat--herramienta {
      background: rgba(21, 178, 211, 0.16);
      color: #6CE0F7;
      border-color: rgba(21, 178, 211, 0.42);
    }

    .db-cat--pregunta {
      background: rgba(255, 244, 224, 0.14);
      color: var(--tb-cream);
      border-color: rgba(255, 244, 224, 0.35);
    }

    .db-cat--otro {
      background: rgba(143, 163, 196, 0.14);
      color: var(--tb-text-muted);
      border-color: var(--tb-border-soft);
    }

    /* Estados reservados (#22C55E, #FFB020, #E03A5C) */
    .db-state-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: var(--tb-radius);
      font-size: 11px;
      font-weight: 600;
      border: 1px solid transparent;
    }

    .db-state--amber {
      background: rgba(255, 176, 32, 0.15);
      color: #FFD075;
      border-color: rgba(255, 176, 32, 0.42);
    }

    .db-state--green {
      background: rgba(34, 197, 94, 0.16);
      color: #7BF0A5;
      border-color: rgba(34, 197, 94, 0.42);
    }

    .db-state--red {
      background: rgba(224, 58, 92, 0.16);
      color: #FF8AA2;
      border-color: rgba(224, 58, 92, 0.42);
    }

    /* Decisión abierta en 4 bloques separados por líneas finas */
    .db-detail-card {
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      border-radius: 10px;
      overflow: hidden;
    }

    .db-block {
      padding: 13px 15px;
      border-bottom: 1px solid var(--tb-border);
    }

    .db-block:last-child {
      border-bottom: none;
    }

    .db-block-kicker {
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--tb-text-dim);
      margin-bottom: 8px;
    }

    .db-who-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }

    .db-who-id {
      display: flex;
      align-items: flex-start;
      gap: 11px;
      min-width: 0;
    }

    .db-who-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--tb-text-main);
    }

    .db-who-badges {
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .db-run-line {
      margin-top: 8px;
      font-size: 12px;
      color: var(--tb-text-muted);
    }

    .db-juanse-line {
      margin-top: 6px;
      font-size: 12px;
      font-weight: 500;
      color: var(--tb-sky);
    }

    .db-question-title {
      margin: 8px 0 8px;
      font-size: 16px;
      font-weight: 600;
      line-height: 1.3;
      color: var(--tb-text-main);
    }

    .db-context-text {
      margin: 0;
      font-size: 13px;
      color: var(--tb-text-muted);
      line-height: 1.5;
    }

    .db-context-text.is-clamped {
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .db-link-btn {
      margin-top: 6px;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--tb-sky);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .db-options-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .db-panel.is-ampliado .db-options-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .db-option-card {
      width: 100%;
      padding: 11px 12px;
      border-radius: 10px;
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-app);
      color: var(--tb-text-main);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: border-color 0.14s ease, background 0.14s ease;
    }

    .db-option-card:hover {
      border-color: var(--tb-sky);
      background: var(--tb-bg-panel-alt);
    }

    .db-option-card.is-selected {
      border-color: var(--tb-sky);
      background: var(--tb-bg-panel-alt);
      box-shadow: 0 0 0 1px var(--tb-sky);
    }

    .db-option-card.is-disabled {
      opacity: 0.48;
      cursor: not-allowed;
    }

    .db-option-head {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .db-option-icon {
      width: 28px;
      height: 28px;
      border-radius: var(--tb-radius);
      background: rgba(66, 169, 242, 0.12);
      color: var(--tb-sky);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .db-option-card.is-selected .db-option-icon {
      background: var(--tb-sky);
      color: #091326;
    }

    .db-rec-badge {
      padding: 2px 7px;
      border-radius: var(--tb-radius);
      background: rgba(66, 169, 242, 0.15);
      border: 1px solid rgba(66, 169, 242, 0.38);
      color: #8FD1FF;
      font-size: 11px;
      font-weight: 600;
      align-self: flex-start;
    }

    .db-evidence-list {
      margin: 2px 0 0;
      padding-left: 16px;
      font-size: 12px;
      color: var(--tb-text-muted);
    }

    .db-effect-box {
      display: none;
      margin-top: 4px;
      padding: 8px 10px;
      border-radius: var(--tb-radius);
      background: var(--tb-bg-sidebar);
      border: 1px solid rgba(66, 169, 242, 0.4);
      font-size: 12px;
      color: var(--tb-text-main);
    }

    .db-option-card.is-selected .db-effect-box {
      display: block;
    }

    .db-sino-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }

    .db-input, .db-textarea {
      width: 100%;
      border-radius: var(--tb-radius);
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-input);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 13px;
      padding: 8px 10px;
    }

    .db-textarea {
      min-height: 76px;
      resize: vertical;
    }

    /* Pie fijo de decisión + caja al líder */
    .db-decision-footer {
      padding: 10px 16px;
      border-top: 1px solid var(--tb-border);
      background: var(--tb-bg-panel);
      display: flex;
      flex-direction: column;
      gap: 7px;
      flex-shrink: 0;
    }

    .db-footer-choice {
      font-size: 12px;
      color: var(--tb-sky);
      font-weight: 500;
      min-height: 17px;
    }

    .db-footer-btns {
      display: flex;
      gap: 8px;
    }

    .db-btn-confirm {
      flex: 1;
      padding: 8px 14px;
      border-radius: var(--tb-radius);
      border: none;
      background: var(--tb-sky);
      color: #091326;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .db-btn-confirm:disabled {
      opacity: 0.42;
      cursor: not-allowed;
      background: var(--tb-border-soft);
      color: var(--tb-text-muted);
    }

    .db-btn-secondary {
      padding: 8px 12px;
      border-radius: var(--tb-radius);
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-app);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
    }

    .db-leader-box {
      padding: 10px 16px 12px;
      border-top: 1px solid var(--tb-border);
      background: var(--tb-bg-app);
      flex-shrink: 0;
    }

    .db-leader-target {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 7px;
      font-size: 12px;
      color: var(--tb-text-muted);
    }

    .db-leader-row {
      display: flex;
      gap: 8px;
    }

    .db-dev-drawer {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-panel);
    }

    .db-dev-pre {
      margin: 8px 0 0;
      padding: 8px;
      border-radius: var(--tb-radius);
      background: var(--tb-bg-input);
      color: #93C5FD;
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 11.5px;
      white-space: pre-wrap;
      word-break: break-word;
    }

    @media (max-width: 880px) {
      .db-panel.is-ampliado {
        width: 420px;
      }
      .db-split {
        grid-template-columns: 1fr;
      }
      .db-panel.is-ampliado .db-options-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 560px) {
      .db-panel, .db-panel.is-ampliado {
        width: 100vw;
        border-left: none;
      }
      .db-expand-btn {
        display: none !important;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .tb-overlay *, .tb-overlay *::before, .tb-overlay *::after {
        animation-duration: 0.001ms !important;
        transition-duration: 0.001ms !important;
      }
    }
  `;
  document.head.appendChild(style);
}
