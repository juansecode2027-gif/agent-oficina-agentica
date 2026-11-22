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
      --tb-sidebar-w: 266px;
      display: grid;
      grid-template-columns: var(--tb-sidebar-w) minmax(0, 1fr);
      min-height: 100vh;
      transition: grid-template-columns 0.15s ease;
    }

    .tb-shell.is-collapsed {
      --tb-sidebar-w: 76px;
    }

    /* ==================== BARRA LATERAL · DOBLE SELECTOR (#0B1526) ==================== */
    .tb-sidebar {
      background: var(--tb-bg-sidebar);
      border-right: 1px solid var(--tb-border);
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow: hidden;
      z-index: 30;
    }

    .tb-sidebar-top {
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
    }

    .tb-sidebar-profile {
      padding: 12px 12px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1px solid rgba(31, 47, 77, 0.7);
    }

    .tb-profile-link {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 3px 4px;
      margin: -3px -4px;
      border: none;
      background: transparent;
      border-radius: 8px;
      color: inherit;
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      transition: background 0.15s ease;
    }

    .tb-profile-link:hover {
      background: rgba(255, 255, 255, 0.05);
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

    .tb-profile-text {
      min-width: 0;
      display: flex;
      flex-direction: column;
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
      font-size: 12px;
      color: var(--tb-text-muted);
      margin-top: 2px;
    }

    .tb-collapse-btn {
      width: 28px;
      height: 28px;
      flex-shrink: 0;
      border-radius: 5px;
      border: 1px solid var(--tb-border);
      background: var(--tb-bg-panel);
      color: var(--tb-text-muted);
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .tb-collapse-btn:hover {
      border-color: var(--tb-border-soft);
      color: var(--tb-text-main);
      background: var(--tb-bg-panel-alt);
    }

    .tb-online-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--tb-green);
      box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.22);
      display: inline-block;
      flex-shrink: 0;
    }

    .tb-search-wrap {
      position: relative;
      padding: 10px 12px 8px;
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
      height: 34px;
      background: var(--tb-bg-input);
      border: 1px solid var(--tb-border);
      border-radius: 5px;
      padding: 0 28px 0 30px;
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

    .tb-search-kbd {
      position: absolute;
      right: 8px;
      padding: 1px 6px;
      border-radius: 4px;
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-panel);
      color: var(--tb-text-dim);
      font-size: 12px;
      line-height: 1.2;
      pointer-events: none;
    }

    .tb-search-results {
      position: absolute;
      left: 12px;
      right: 12px;
      top: calc(100% - 2px);
      z-index: 60;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border-soft);
      border-radius: 8px;
      box-shadow: 0 14px 32px rgba(4, 9, 20, 0.72);
      max-height: 300px;
      overflow-y: auto;
      padding: 6px;
    }

    .tb-sr-group-lbl {
      padding: 6px 8px 3px;
      font-size: 12px;
      font-weight: 600;
      color: var(--tb-text-dim);
    }

    .tb-sr-item {
      width: 100%;
      border: 1px solid transparent;
      background: transparent;
      border-radius: 5px;
      padding: 6px 8px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1px;
      color: var(--tb-text-main);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
    }

    .tb-sr-item:hover,
    .tb-sr-item.is-selected {
      background: var(--tb-bg-panel-alt);
      border-color: var(--tb-sky);
    }

    .tb-sr-title {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--tb-text-main);
    }

    .tb-sr-sub {
      font-size: 12px;
      color: var(--tb-text-muted);
    }

    .tb-sr-mark {
      background: rgba(66, 169, 242, 0.25);
      color: #FFFFFF;
      border-radius: 3px;
      padding: 0 2px;
    }

    .tb-sr-empty {
      padding: 12px 10px;
      font-size: 12px;
      color: var(--tb-text-muted);
      text-align: center;
    }

    /* Interruptor dual de objetivos */
    .tb-goal-switch {
      margin: 0 12px 8px;
      padding: 4px;
      background: var(--tb-bg-input);
      border: 1px solid var(--tb-border);
      border-radius: 8px;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px;
    }

    .tb-goal-btn {
      border: 1px solid transparent;
      border-radius: 5px;
      background: transparent;
      color: var(--tb-text-muted);
      padding: 8px 8px 7px;
      font-family: inherit;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      cursor: pointer;
      text-align: left;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }

    .tb-goal-btn:hover {
      color: var(--tb-text-main);
      border-color: var(--tb-border-soft);
      background: rgba(255, 255, 255, 0.03);
    }

    .tb-goal-btn.is-remembered:not(.is-active) {
      background: var(--tb-bg-panel);
      border-color: var(--tb-border-soft);
      color: var(--tb-text-main);
    }

    .tb-goal-btn[data-tb-goal="fabrica"].is-active {
      background: var(--tb-sky);
      border-color: var(--tb-sky);
      color: #FFFFFF;
    }

    .tb-goal-btn[data-tb-goal="repos"].is-active {
      background: var(--tb-violet);
      border-color: var(--tb-violet);
      color: #FFFFFF;
    }

    .tb-goal-num {
      font-size: 18px;
      font-weight: 700;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }

    .tb-goal-name {
      font-size: 12px;
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    /* Tarjeta de contexto */
    .tb-ctx-card {
      margin: 0 12px 8px;
      padding: 9px 11px;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .tb-ctx-title-row {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .tb-ctx-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .tb-ctx-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--tb-text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tb-ctx-sub {
      font-size: 11.5px;
      color: var(--tb-text-muted);
      line-height: 1.3;
    }

    .tb-repo-select-row {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }

    .tb-repo-select {
      flex: 1;
      min-width: 0;
      height: 30px;
      padding: 0 8px;
      border-radius: 5px;
      border: 1px solid var(--tb-border-soft);
      background: var(--tb-bg-input);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }

    .tb-ctx-link {
      align-self: flex-start;
      margin-top: 2px;
      border: none;
      background: transparent;
      padding: 0;
      color: var(--tb-sky);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: underline;
    }

    /* Riel numerado con desplazamiento central y sombras */
    .tb-rail-scroll-wrap {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }

    .tb-rail-scroll-wrap::before,
    .tb-rail-scroll-wrap::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      height: 14px;
      pointer-events: none;
      opacity: 0;
      z-index: 4;
      transition: opacity 0.15s ease;
    }

    .tb-rail-scroll-wrap::before {
      top: 0;
      background: linear-gradient(180deg, rgba(4, 9, 20, 0.55), transparent);
    }

    .tb-rail-scroll-wrap::after {
      bottom: 0;
      background: linear-gradient(0deg, rgba(4, 9, 20, 0.55), transparent);
    }

    .tb-rail-scroll-wrap.has-top-shadow::before,
    .tb-rail-scroll-wrap.has-bottom-shadow::after {
      opacity: 1;
    }

    .tb-rail-scroll {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 4px 10px 8px;
    }

    .tb-rail-list {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .tb-rail-list::before {
      content: '';
      position: absolute;
      left: 19px;
      top: 18px;
      bottom: 18px;
      width: 1.5px;
      background: var(--tb-border);
      z-index: 0;
    }

    .tb-rail-row {
      position: relative;
      z-index: 1;
      width: 100%;
      border: 1px solid transparent;
      background: transparent;
      border-radius: 8px;
      padding: 6px 8px 6px 7px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    .tb-rail-row:hover {
      background: rgba(255, 255, 255, 0.04);
    }

    .tb-rail-row[aria-current="page"] {
      background: var(--tb-bg-panel-alt);
      border-color: var(--tb-border-soft);
    }

    .tb-rail-node {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      background: var(--tb-bg-sidebar);
      border: 1.5px solid var(--tb-border-soft);
      color: var(--tb-text-muted);
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.15s ease;
    }

    .tb-rail-node.is-dotted {
      border-style: dashed;
    }

    .tb-rail-node.is-dot {
      width: 10px;
      height: 10px;
      margin: 0 7px;
      border-width: 2px;
    }

    .tb-rail-row[aria-current="page"] .tb-rail-node {
      background: var(--tb-rail-accent, var(--tb-sky));
      border-color: var(--tb-rail-accent, var(--tb-sky));
      border-style: solid;
      color: #FFFFFF;
      transform: scale(1.06);
    }

    .tb-rail-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .tb-rail-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--tb-text-main);
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tb-rail-sub {
      font-size: 11.5px;
      color: var(--tb-text-muted);
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tb-rail-count {
      flex-shrink: 0;
      margin-left: auto;
      padding: 1px 7px;
      border-radius: 99px;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      color: var(--tb-text-muted);
      font-size: 12px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .tb-rail-skeleton {
      height: 44px;
      border-radius: 8px;
      background: linear-gradient(90deg, rgba(19, 31, 54, 0.7) 25%, rgba(28, 46, 78, 0.8) 50%, rgba(19, 31, 54, 0.7) 75%);
      background-size: 200% 100%;
      animation: tb-shimmer 1.2s infinite linear;
    }

    @keyframes tb-shimmer {
      from { background-position: 200% 0; }
      to { background-position: -200% 0; }
    }

    .tb-rail-empty {
      padding: 12px;
      border-radius: 8px;
      background: var(--tb-bg-panel);
      border: 1px dashed var(--tb-border-soft);
      font-size: 12px;
      color: var(--tb-text-muted);
      line-height: 1.4;
    }

    /* Zona fija inferior: cuadrícula de pisos 4x2, Bandeja y pie */
    .tb-sidebar-bottom {
      flex-shrink: 0;
      border-top: 1px solid rgba(31, 47, 77, 0.75);
      padding: 10px 12px 0;
      background: var(--tb-bg-sidebar);
    }

    .tb-floors-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      color: var(--tb-text-muted);
    }

    .tb-overview-link {
      border: none;
      background: transparent;
      padding: 2px 6px;
      border-radius: 5px;
      color: var(--tb-sky);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }

    .tb-overview-link:hover {
      background: rgba(66, 169, 242, 0.12);
    }

    .tb-overview-link[aria-current="page"] {
      background: var(--tb-sky);
      color: #FFFFFF;
    }

    .tb-floors-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
      margin-top: 7px;
    }

    .tb-floor-tile {
      position: relative;
      height: 36px;
      border-radius: 8px;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .tb-floor-tile:hover {
      background: var(--tb-bg-panel-alt);
      border-color: var(--tb-border-soft);
    }

    .tb-floor-tile.is-active {
      background: var(--tb-bg-panel-alt);
      border-color: var(--tb-floor-color);
      box-shadow: inset 0 0 0 1px var(--tb-floor-color);
    }

    .tb-floor-dot {
      position: absolute;
      top: 5px;
      right: 5px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--tb-floor-color);
    }

    .tb-bandeja-side-btn {
      margin-top: 10px;
      width: 100%;
      padding: 8px 10px;
      border-radius: 8px;
      background: var(--tb-bg-panel);
      border: 1px solid var(--tb-border);
      color: var(--tb-text-main);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    .tb-bandeja-side-btn:hover {
      background: var(--tb-bg-panel-alt);
      border-color: var(--tb-border-soft);
    }

    .tb-bandeja-side-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .tb-bandeja-side-left svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      color: var(--tb-sky);
    }

    .tb-bandeja-side-right {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .tb-bandeja-block-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--tb-amber);
    }

    .tb-bandeja-side-count {
      min-width: 22px;
      padding: 1px 7px;
      border-radius: 99px;
      background: var(--tb-bg-panel-alt);
      border: 1px solid var(--tb-border-soft);
      color: var(--tb-text-main);
      font-size: 12px;
      font-weight: 600;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }

    .tb-bandeja-side-count.is-zero {
      color: var(--tb-text-dim);
    }

    .tb-sidebar-footer {
      margin-top: 8px;
      padding: 8px 0 10px;
      border-top: 1px solid rgba(31, 47, 77, 0.55);
      font-size: 12px;
      color: var(--tb-text-dim);
      text-align: center;
    }

    /* Riel plegado de 76 px en escritorio */
    .tb-shell.is-collapsed .tb-sidebar-profile {
      flex-direction: column;
      padding: 10px 8px;
      gap: 8px;
    }

    .tb-shell.is-collapsed .tb-profile-link {
      justify-content: center;
      margin: 0;
      padding: 2px;
    }

    .tb-shell.is-collapsed .tb-profile-text,
    .tb-shell.is-collapsed .tb-search-wrap,
    .tb-shell.is-collapsed .tb-goal-name,
    .tb-shell.is-collapsed .tb-ctx-card,
    .tb-shell.is-collapsed .tb-rail-text,
    .tb-shell.is-collapsed .tb-rail-count,
    .tb-shell.is-collapsed .tb-floors-wrap,
    .tb-shell.is-collapsed .tb-bandeja-side-label,
    .tb-shell.is-collapsed .tb-sidebar-footer {
      display: none;
    }

    .tb-shell.is-collapsed .tb-goal-switch {
      grid-template-columns: 1fr;
      margin: 6px 10px;
    }

    .tb-shell.is-collapsed .tb-goal-btn {
      align-items: center;
      justify-content: center;
      padding: 7px 4px;
    }

    .tb-shell.is-collapsed .tb-rail-list::before {
      left: calc(50% - 0.75px);
    }

    .tb-shell.is-collapsed .tb-rail-row {
      justify-content: center;
      padding: 6px 4px;
    }

    .tb-shell.is-collapsed .tb-bandeja-side-btn {
      margin-top: 0;
      margin-bottom: 10px;
      flex-direction: column;
      gap: 5px;
      padding: 8px 4px;
    }

    @media (prefers-reduced-motion: reduce) {
      .tb-shell,
      .tb-sidebar *,
      .tb-rail-scroll-wrap::before,
      .tb-rail-scroll-wrap::after {
        transition: none !important;
        animation: none !important;
      }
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
      .tb-shell,
      .tb-shell.is-collapsed {
        grid-template-columns: minmax(0, 1fr);
      }
      .tb-sidebar {
        position: fixed;
        inset: 0 auto 0 0;
        width: min(272px, 88vw);
        z-index: 10010;
        transform: translateX(-105%);
        transition: transform 0.2s ease;
      }
      .tb-sidebar.open { transform: translateX(0); }
      .tb-shell.is-collapsed .tb-sidebar-profile {
        flex-direction: row;
        padding: 12px 12px 10px;
        gap: 8px;
      }
      .tb-shell.is-collapsed .tb-profile-link {
        justify-content: flex-start;
        padding: 3px 4px;
        margin: -3px -4px;
      }
      .tb-shell.is-collapsed .tb-profile-text,
      .tb-shell.is-collapsed .tb-search-wrap,
      .tb-shell.is-collapsed .tb-goal-name,
      .tb-shell.is-collapsed .tb-ctx-card,
      .tb-shell.is-collapsed .tb-rail-text,
      .tb-shell.is-collapsed .tb-rail-count,
      .tb-shell.is-collapsed .tb-floors-wrap,
      .tb-shell.is-collapsed .tb-bandeja-side-label,
      .tb-shell.is-collapsed .tb-sidebar-footer {
        display: initial;
      }
      .tb-shell.is-collapsed .tb-profile-text,
      .tb-shell.is-collapsed .tb-rail-text {
        display: flex;
      }
      .tb-shell.is-collapsed .tb-search-wrap,
      .tb-shell.is-collapsed .tb-ctx-card,
      .tb-shell.is-collapsed .tb-floors-wrap,
      .tb-shell.is-collapsed .tb-sidebar-footer {
        display: block;
      }
      .tb-shell.is-collapsed .tb-goal-switch {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        margin: 0 12px 8px;
      }
      .tb-shell.is-collapsed .tb-goal-btn {
        align-items: flex-start;
        justify-content: flex-start;
        padding: 8px 8px 7px;
      }
      .tb-shell.is-collapsed .tb-rail-list::before {
        left: 19px;
      }
      .tb-shell.is-collapsed .tb-rail-row {
        justify-content: flex-start;
        padding: 6px 8px 6px 7px;
      }
      .tb-shell.is-collapsed .tb-bandeja-side-btn {
        margin-top: 10px;
        margin-bottom: 0;
        flex-direction: row;
        gap: 8px;
        padding: 8px 10px;
      }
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

    /* ==================== BANDEJA DE DECISIONES · HOJA AZUL HIELO ==================== */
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
      --db-accent: #1A7FD0;
      --db-bg-sheet: #DCE9F7;
      --db-text: #0E1A2E;
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 10020;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 9px 14px;
      border-radius: 10px;
      border: 1px solid #C3D5EA;
      background: var(--db-bg-sheet);
      color: var(--db-text);
      font-family: 'Poppins', sans-serif;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 12px 30px rgba(2, 6, 16, 0.45);
      transition: border-color 0.16s ease, transform 0.16s ease, box-shadow 0.2s ease;
    }

    .db-launcher:hover {
      border-color: var(--db-accent);
      transform: translateY(-1px);
    }

    .db-launcher:focus-visible,
    .db-panel :focus-visible {
      outline: 3px solid #1A7FD0;
      outline-offset: 2px;
    }

    .db-launcher.is-new-flash {
      animation: dbNewFlash 0.9s ease 2;
    }

    @keyframes dbNewFlash {
      0%, 100% { box-shadow: 0 12px 30px rgba(2, 6, 16, 0.45); }
      50% { box-shadow: 0 0 0 5px rgba(26, 127, 208, 0.55), 0 12px 30px rgba(2, 6, 16, 0.45); }
    }

    .db-launcher.hidden {
      display: none !important;
    }

    .db-launcher-dot {
      width: 9px;
      height: 9px;
      border-radius: 99px;
      background: #E89A1A;
      box-shadow: 0 0 0 0 rgba(232, 154, 26, 0.55);
      animation: dbAmberPulse 2.2s ease-in-out infinite;
      flex-shrink: 0;
    }

    @keyframes dbAmberPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(232, 154, 26, 0.55); }
      60% { box-shadow: 0 0 0 8px rgba(232, 154, 26, 0); }
    }

    .db-count-pill {
      min-width: 22px;
      height: 22px;
      padding: 0 7px;
      border-radius: 99px;
      background: var(--db-accent);
      color: #FFFFFF;
      font-size: 11.5px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-variant-numeric: tabular-nums;
    }

    .db-count-pill.is-zero {
      background: #DDF5E6;
      color: #117A3E;
      border: 1px solid rgba(17, 122, 62, 0.25);
    }

    .db-sr-live {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
    }

    /* Hoja azul hielo */
    .db-panel {
      --db-bg-sheet: #DCE9F7;
      --db-bg-card: #F5F9FE;
      --db-bg-chrome: #CFDFF2;
      --db-border: #C3D5EA;
      --db-text: #0E1A2E;
      --db-text-secondary: #3F5373;
      --db-text-muted: #6B7F9E;
      --db-accent: #1A7FD0;
      --db-accent-soft: #D2E5F9;
      --db-accent-ink: #FFFFFF;
      --db-amber-bg: #FFF1D1;
      --db-amber-ink: #8A5A00;
      --db-green-bg: #DDF5E6;
      --db-green-ink: #117A3E;
      --db-red-bg: #FDE8EC;
      --db-red-ink: #9E1B37;

      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: 10025;
      width: 420px;
      max-width: 100vw;
      padding-left: 4px;
      background: var(--db-bg-sheet);
      border-left: 1px solid var(--db-border);
      box-shadow: -28px 0 70px rgba(2, 6, 16, 0.6);
      display: flex;
      flex-direction: column;
      font-family: 'Poppins', sans-serif;
      color: var(--db-text);
      transition: width 0.2s ease, transform 0.2s ease, opacity 0.2s ease;
    }

    .db-panel::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: var(--db-accent);
      pointer-events: none;
      z-index: 3;
    }

    .db-panel.is-ampliado {
      width: 760px;
    }

    .db-panel.hidden {
      display: none !important;
    }

    /* Cabecera fija */
    .db-header {
      padding: 16px 16px 0;
      border-bottom: 1px solid var(--db-border);
      background: var(--db-bg-sheet);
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
      font-size: 20px;
      font-weight: 600;
      color: var(--db-text);
      line-height: 1.22;
    }

    .db-scope-line {
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--db-text-secondary);
      flex-wrap: wrap;
    }

    .db-scope-dot {
      width: 8px;
      height: 8px;
      border-radius: 99px;
      flex-shrink: 0;
    }

    .db-example-note {
      font-size: 11.5px;
      font-weight: 400;
      color: var(--db-text-muted);
    }

    .db-status-line {
      margin-top: 8px;
      font-size: 13px;
      font-weight: 500;
      color: var(--db-text-secondary);
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .db-header-actions {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .db-icon-btn {
      width: 34px;
      height: 34px;
      padding: 0;
      border-radius: 10px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-chrome);
      color: var(--db-text);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .db-icon-btn:hover {
      border-color: var(--db-accent);
      background: var(--db-accent-soft);
      color: var(--db-accent);
    }

    .db-shortcuts-popover {
      position: absolute;
      top: 40px;
      right: 0;
      z-index: 30;
      width: 248px;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-card);
      box-shadow: 0 12px 30px rgba(14, 26, 46, 0.18);
      font-size: 12px;
      color: var(--db-text);
    }

    .db-shortcuts-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 3px 0;
      color: var(--db-text-secondary);
    }

    .db-kbd {
      padding: 1px 6px;
      border-radius: 6px;
      background: var(--db-bg-chrome);
      border: 1px solid var(--db-border);
      color: var(--db-text);
      font-size: 11px;
      font-weight: 600;
    }

    .db-ctrl-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-chrome);
      color: var(--db-text);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 0.14s ease, background 0.14s ease;
    }

    .db-ctrl-btn:hover:not(:disabled) {
      border-color: var(--db-accent);
      background: var(--db-accent-soft);
      color: var(--db-accent);
    }

    .db-ctrl-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    /* Pestañas con subrayado de 3 px y contador píldora */
    .db-tabs {
      display: flex;
      align-items: stretch;
      gap: 14px;
      margin-top: 12px;
    }

    .db-tab {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 2px 10px;
      border: none;
      border-bottom: 3px solid transparent;
      background: transparent;
      color: var(--db-text-secondary);
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: color 0.15s ease, border-color 0.15s ease;
    }

    .db-tab:hover {
      color: var(--db-text);
    }

    .db-tab.is-active {
      color: var(--db-accent);
      font-weight: 600;
      border-bottom-color: var(--db-accent);
    }

    .db-tab-badge {
      min-width: 21px;
      height: 19px;
      padding: 0 7px;
      border-radius: 99px;
      background: var(--db-bg-chrome);
      color: var(--db-text-secondary);
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-variant-numeric: tabular-nums;
    }

    .db-tab.is-active .db-tab-badge {
      background: var(--db-accent);
      color: var(--db-accent-ink);
    }

    /* Cuerpo y layout ampliado de 2 columnas */
    .db-body {
      flex: 1 1 auto;
      overflow-y: auto;
      scroll-behavior: smooth;
      padding: 14px 16px 16px;
      min-height: 0;
    }

    .db-split {
      display: grid;
      grid-template-columns: 274px minmax(0, 1fr);
      gap: 14px;
      align-items: start;
    }

    /* Píldoras de filtro rápido sobre la lista */
    .db-filter-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }

    .db-filter-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 99px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-card);
      color: var(--db-text-secondary);
      font-family: inherit;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }

    .db-filter-pill:hover {
      border-color: var(--db-accent);
      color: var(--db-text);
    }

    .db-filter-pill.is-active {
      background: var(--db-accent);
      border-color: var(--db-accent);
      color: var(--db-accent-ink);
      font-weight: 600;
    }

    .db-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .db-list-row {
      width: 100%;
      padding: 13px 14px;
      border-radius: 13px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-card);
      color: var(--db-text);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 9px;
      transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
    }

    .db-list-row:hover {
      border-color: var(--db-accent);
      box-shadow: 0 4px 14px rgba(14, 26, 46, 0.08);
    }

    .db-list-row.is-active {
      border-color: var(--db-accent);
      background: var(--db-accent-soft);
      box-shadow: inset 3px 0 0 var(--db-accent);
    }

    .db-row-head {
      display: flex;
      align-items: center;
      gap: 11px;
      min-width: 0;
    }

    .db-row-who-name {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--db-text);
      line-height: 1.25;
    }

    .db-row-who-sub {
      margin-top: 2px;
      font-size: 12px;
      font-weight: 400;
      color: var(--db-text-muted);
      line-height: 1.2;
    }

    .db-row-title {
      font-size: 15px;
      font-weight: 600;
      color: var(--db-text);
      line-height: 1.35;
    }

    .db-row-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .db-row-tags {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .db-time-rel {
      font-size: 12px;
      color: var(--db-text-muted);
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Avatares redondos 42 px con iniciales y color desde ai_engineering_data */
    .db-avatar {
      width: 42px;
      height: 42px;
      border-radius: 99px;
      color: #FFFFFF;
      font-size: 13.5px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border: 2px solid rgba(255, 255, 255, 0.55);
      box-shadow: 0 2px 6px rgba(14, 26, 46, 0.14);
    }

    .db-avatar--sm {
      width: 30px;
      height: 30px;
      font-size: 11px;
    }

    /* Categoría (16 % del color sobre tarjeta + punto + ícono lineal + texto oscurecido AA) */
    .db-cat-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 99px;
      font-size: 11.5px;
      font-weight: 600;
      border: 1px solid transparent;
    }

    .db-cat-dot {
      width: 6px;
      height: 6px;
      border-radius: 99px;
      flex-shrink: 0;
    }

    .db-cat--rubrica {
      background: rgba(124, 92, 242, 0.16);
      color: #4D31B5;
      border-color: rgba(124, 92, 242, 0.28);
    }
    .db-cat--rubrica .db-cat-dot { background: #7C5CF2; }

    .db-cat--aprobacion {
      background: rgba(66, 169, 242, 0.16);
      color: #0D5C99;
      border-color: rgba(66, 169, 242, 0.3);
    }
    .db-cat--aprobacion .db-cat-dot { background: #42A9F2; }

    .db-cat--herramienta {
      background: rgba(21, 178, 211, 0.16);
      color: #0A6275;
      border-color: rgba(21, 178, 211, 0.3);
    }
    .db-cat--herramienta .db-cat-dot { background: #15B2D3; }

    .db-cat--pregunta {
      background: rgba(232, 176, 74, 0.16);
      color: #7A5107;
      border-color: rgba(232, 176, 74, 0.34);
    }
    .db-cat--pregunta .db-cat-dot { background: #E8B04A; }

    .db-cat--otro {
      background: var(--db-bg-chrome);
      color: var(--db-text-secondary);
      border-color: var(--db-border);
    }

    /* Estados reservados */
    .db-state-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 99px;
      font-size: 11.5px;
      font-weight: 600;
    }

    .db-state--amber {
      background: var(--db-amber-bg);
      color: var(--db-amber-ink);
    }

    .db-state--green {
      background: var(--db-green-bg);
      color: var(--db-green-ink);
    }

    .db-state--red {
      background: var(--db-red-bg);
      color: var(--db-red-ink);
    }

    .db-state--neutral {
      background: var(--db-bg-chrome);
      color: var(--db-text-secondary);
    }

    /* Navegación superior de la decisión abierta (Decisión X de N) */
    .db-detail-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }

    .db-pager {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-left: auto;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--db-text-secondary);
    }

    /* Tarjetas separadas de la decisión abierta */
    .db-detail-stack {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .db-block-card {
      padding: 13px 15px;
      border-radius: 13px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-card);
    }

    .db-block-kicker {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--db-text-muted);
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
      align-items: center;
      gap: 11px;
      min-width: 0;
    }

    .db-who-name {
      font-size: 14.5px;
      font-weight: 600;
      color: var(--db-text);
    }

    .db-who-sub {
      margin-top: 2px;
      font-size: 12.5px;
      color: var(--db-text-secondary);
    }

    .db-run-line {
      margin-top: 9px;
      font-size: 12px;
      color: var(--db-text-secondary);
    }

    .db-juanse-line {
      margin-top: 6px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--db-accent);
    }

    .db-question-title {
      margin: 8px 0 6px;
      font-size: 16.5px;
      font-weight: 600;
      line-height: 1.35;
      color: var(--db-text);
      overflow-wrap: break-word;
    }

    .db-context-text {
      margin: 0;
      font-size: 13px;
      color: var(--db-text-secondary);
      line-height: 1.55;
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
      color: var(--db-accent);
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }

    .db-link-btn:hover {
      text-decoration: underline;
    }

    .db-multi-help {
      margin-bottom: 8px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--db-text-secondary);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .db-max-note {
      font-size: 12px;
      color: var(--db-amber-ink);
      background: var(--db-amber-bg);
      padding: 2px 8px;
      border-radius: 99px;
      font-weight: 600;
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
      padding: 12px 13px;
      border-radius: 13px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-sheet);
      color: var(--db-text);
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
    }

    .db-option-card:hover:not(.is-disabled) {
      border-color: var(--db-accent);
      background: var(--db-accent-soft);
    }

    .db-option-card.is-selected {
      border-color: var(--db-accent);
      background: var(--db-accent-soft);
      box-shadow: 0 0 0 2px rgba(26, 127, 208, 0.25);
    }

    .db-option-card.is-disabled {
      opacity: 0.48;
      cursor: not-allowed;
    }

    .db-option-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
    }

    .db-option-key {
      min-width: 20px;
      height: 20px;
      padding: 0 5px;
      border-radius: 6px;
      background: var(--db-bg-chrome);
      color: var(--db-text-secondary);
      font-size: 11px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .db-option-head {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .db-option-icon {
      width: 28px;
      height: 28px;
      border-radius: 10px;
      background: var(--db-bg-chrome);
      color: var(--db-accent);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .db-option-card.is-selected .db-option-icon {
      background: var(--db-accent);
      color: var(--db-accent-ink);
    }

    .db-rec-badge {
      padding: 2px 9px;
      border-radius: 99px;
      background: var(--db-green-bg);
      color: var(--db-green-ink);
      font-size: 11.5px;
      font-weight: 600;
      align-self: flex-start;
    }

    .db-evidence-list {
      margin: 2px 0 0;
      padding-left: 16px;
      font-size: 12px;
      color: var(--db-text-secondary);
    }

    .db-effect-box {
      display: none;
      margin-top: 4px;
      padding: 8px 10px;
      border-radius: 10px;
      background: var(--db-bg-card);
      border: 1px solid var(--db-border);
      font-size: 12px;
      color: var(--db-text);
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
      border-radius: 10px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-card);
      color: var(--db-text);
      font-family: inherit;
      font-size: 13px;
      padding: 8px 11px;
    }

    .db-input::placeholder,
    .db-textarea::placeholder {
      color: var(--db-text-muted);
    }

    .db-textarea {
      min-height: 76px;
      resize: vertical;
    }

    /* Tarjeta de éxito post-confirmación y estado vacío / esqueletos */
    .db-success-card {
      padding: 16px;
      border-radius: 13px;
      border: 1px solid rgba(17, 122, 62, 0.28);
      background: var(--db-green-bg);
      color: var(--db-green-ink);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .db-empty-card {
      padding: 20px 16px;
      border-radius: 13px;
      border: 1px dashed var(--db-border);
      background: var(--db-bg-card);
      color: var(--db-text-secondary);
      text-align: center;
      font-size: 13.5px;
    }

    .db-skeleton {
      padding: 14px;
      border-radius: 13px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-card);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .db-skel-bar {
      height: 12px;
      border-radius: 99px;
      background: linear-gradient(90deg, var(--db-bg-chrome) 25%, var(--db-accent-soft) 50%, var(--db-bg-chrome) 75%);
      background-size: 200% 100%;
      animation: dbShimmer 1.3s ease-in-out infinite;
    }

    @keyframes dbShimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* Pie fijo de decisión + franja de mensaje al líder (#CFDFF2) */
    .db-decision-footer {
      position: relative;
      z-index: 2;
      padding: 11px 16px;
      border-top: 1px solid var(--db-border);
      background: var(--db-bg-chrome);
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-shrink: 0;
      transition: box-shadow 0.16s ease;
    }

    .db-decision-footer.has-scroll-shadow {
      box-shadow: 0 -8px 20px rgba(14, 26, 46, 0.13);
    }

    .db-footer-choice {
      font-size: 12.5px;
      color: var(--db-text-secondary);
      font-weight: 500;
      min-height: 18px;
    }

    .db-footer-btns {
      display: flex;
      gap: 8px;
    }

    .db-btn-confirm {
      flex: 1;
      padding: 9px 14px;
      border-radius: 10px;
      border: none;
      background: var(--db-accent);
      color: var(--db-accent-ink);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.14s ease, filter 0.14s ease;
    }

    .db-btn-confirm:hover:not(:disabled) {
      filter: brightness(0.95);
    }

    .db-btn-confirm:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .db-btn-secondary {
      padding: 9px 13px;
      border-radius: 10px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-card);
      color: var(--db-text);
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .db-btn-secondary:hover {
      border-color: var(--db-accent);
      color: var(--db-accent);
    }

    .db-leader-box {
      padding: 10px 16px 12px;
      border-top: 1px solid var(--db-border);
      background: var(--db-bg-chrome);
      flex-shrink: 0;
    }

    .db-leader-target {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 7px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--db-text-secondary);
    }

    .db-leader-row {
      display: flex;
      gap: 8px;
    }

    /* Interruptor diminuto «Modo desarrollador» al final de la hoja */
    .db-dev-footer-row {
      margin-top: 16px;
      padding-top: 10px;
      border-top: 1px solid var(--db-border);
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }

    .db-dev-switch {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 3px 8px;
      border-radius: 99px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-chrome);
      color: var(--db-text-muted);
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
    }

    .db-dev-knob {
      width: 24px;
      height: 14px;
      border-radius: 99px;
      background: var(--db-border);
      position: relative;
      transition: background 0.15s ease;
    }

    .db-dev-knob::after {
      content: '';
      position: absolute;
      left: 2px;
      top: 2px;
      width: 10px;
      height: 10px;
      border-radius: 99px;
      background: var(--db-bg-card);
      transition: transform 0.15s ease;
    }

    .db-dev-switch[aria-checked="true"] {
      color: var(--db-accent);
      border-color: var(--db-accent);
    }

    .db-dev-switch[aria-checked="true"] .db-dev-knob {
      background: var(--db-accent);
    }

    .db-dev-switch[aria-checked="true"] .db-dev-knob::after {
      transform: translateX(10px);
    }

    .db-dev-drawer {
      margin-top: 10px;
      padding: 12px;
      border-radius: 13px;
      border: 1px solid var(--db-border);
      background: var(--db-bg-card);
    }

    .db-dev-pre {
      margin: 8px 0 0;
      padding: 9px;
      border-radius: 10px;
      background: var(--db-bg-sheet);
      border: 1px solid var(--db-border);
      color: var(--db-text);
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
      .db-body {
        scroll-behavior: auto !important;
      }
      .tb-overlay *, .tb-overlay *::before, .tb-overlay *::after {
        animation-duration: 0.001ms !important;
        transition-duration: 0.001ms !important;
      }
    }
  `;
  document.head.appendChild(style);
}
