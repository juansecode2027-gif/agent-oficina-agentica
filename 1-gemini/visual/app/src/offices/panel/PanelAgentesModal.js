/**
 * ============================================================================
 * CAPA FULLSCREEN HTML/CSS · «PANEL PARA AGENTES DEL PROYECTO»
 * ============================================================================
 * - Se abre al hacer clic en la pantalla de pared de la oficina de AI Engineering.
 * - Mientras está abierta, pausa el renderizado de la oficina 3D; al cerrarla,
 *   libera por completo su único `WebGLRenderer` (geometrías, materiales y
 *   texturas incluidos) y reanuda la oficina.
 * - Dos pestañas superiores:
 *     1 · Agentes de este proyecto
 *     2 · Repositorios
 * - Cero nombres de agentes, departamentos, pasos o explicaciones en el código:
 *   todo proviene del JSON cargado por `PanelAgentesRepository`.
 */

import { PanelAgentesRepository } from '../datasource/PanelAgentesDataSource.js';
import { PanelAgentesScene3D } from './PanelAgentesScene3D.js';
import {
  escapeHtml,
  renderLoopDotsHtml,
  renderDepartmentAgentsColumnsHtml,
  extractHarnessPieces,
  renderLLMViewHtml,
  renderPromptViewHtml,
  renderProcesoViewHtml,
  renderEvalsViewHtml,
  renderRepositoriesListHtml
} from './PanelAgentesViews2D.js';

const AUTO_STEP_INTERVAL_MS = 6500; // 6,5 s por paso según especificación

export class PanelAgentesModal {
  constructor(options = {}) {
    this.repository = options.repository || new PanelAgentesRepository();
    this.onOpenStateChange = options.onOpenStateChange || null;
    this.onOpenProyectoRepos = options.onOpenProyectoRepos || null;
    this.getQualityMode = options.getQualityMode || (() => 'high');

    this.isOpen = false;
    this.themeMode = 'light'; // Claro por defecto como la guía de loops, con modo oscuro conmutable
    this.loadResult = null;

    // Estado de navegación dentro del panel
    this.activeTopTab = 'project'; // 'project' | 'repos'
    this.selectedRepoId = null;
    this.selectedDeptId = null;
    this.selectedAgentId = null;
    this.activeAgentView = 'loops'; // 'loops' | 'arnes' | 'llm' | 'prompt' | 'proceso' | 'evals'

    // Estado de la vista 3D de Loops
    this.maxLoopLayer = 4; // 1 | 2 | 3 | 4
    this.currentStepIndex = 0; // -1 = Vista general, 0..N-1 = paso activo
    this.isAutoPlaying = false;
    this.autoPlayTimer = null;
    this.selectedPiecePayload = null;

    // Estado de la vista 3D de Arnés
    this.selectedHarnessPiece = null;

    // Único renderer 3D del panel (se crea al abrir y se libera al cerrar)
    this.scene3D = null;
    this.lastGpuDisposalReport = null;
    this.currentPanelFps = 60;

    this.rootEl = null;
    this.injectStylesOnce();
    this.bindGlobalKeyboard();
  }

  injectStylesOnce() {
    if (document.getElementById('panel-agentes-modal-styles')) return;
    const style = document.createElement('style');
    style.id = 'panel-agentes-modal-styles';
    style.textContent = `
      .pa-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(7, 11, 20, 0.92);
        display: flex;
        flex-direction: column;
        padding: 12px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 15px;
        line-height: 1.5;
      }
      .pa-modal-backdrop.hidden {
        display: none !important;
      }
      .pa-modal-frame {
        flex: 1;
        display: flex;
        flex-direction: column;
        border: 2px solid #4b8dff;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.65);
        background: var(--pa-bg);
        color: var(--pa-ink);
      }
      .pa-theme-light {
        --pa-bg: #f7f8fb;
        --pa-card: #ffffff;
        --pa-card-alt: #eef2ff;
        --pa-ink: #1b2333;
        --pa-muted: #475569;
        --pa-line: #cbd5e1;
        --pa-accent: #2b5fd9;
        --pa-accent-soft: #e8efff;
        --pa-code-bg: #0f172a;
        --pa-code-ink: #f8fafc;
      }
      .pa-theme-dark {
        --pa-bg: #0d1526;
        --pa-card: #13203d;
        --pa-card-alt: #1e293b;
        --pa-ink: #f8fafc;
        --pa-muted: #cbd5e1;
        --pa-line: #334155;
        --pa-accent: #60a5fa;
        --pa-accent-soft: rgba(75, 141, 255, 0.2);
        --pa-code-bg: #070b14;
        --pa-code-ink: #e2e8f0;
      }
      .pa-topbar {
        background: linear-gradient(90deg, #0b1120 0%, #152238 100%);
        color: #f8fafc;
        padding: 12px 20px;
        border-bottom: 2px solid #4b8dff;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .pa-topbar-left {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .pa-topbar-title {
        margin: 0;
        font-size: 18px;
        font-weight: 800;
        letter-spacing: 0.03em;
        color: #ffffff;
      }
      .pa-topbar-tabs {
        display: flex;
        gap: 8px;
      }
      .pa-top-tab {
        background: rgba(15, 23, 42, 0.85);
        color: #cbd5e1;
        border: 1.5px solid rgba(148, 163, 184, 0.35);
        border-radius: 10px;
        padding: 8px 16px;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .pa-top-tab:hover, .pa-top-tab:focus-visible {
        border-color: #93c5fd;
        color: #ffffff;
        outline: 2px solid #93c5fd;
        outline-offset: 2px;
      }
      .pa-top-tab--active {
        background: #2563eb;
        border-color: #93c5fd;
        color: #ffffff;
      }
      .pa-topbar-right {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .pa-corner-fallback-badge {
        background: #fef3c7;
        color: #92400e;
        border: 1.5px solid #f59e0b;
        border-radius: 999px;
        padding: 4px 12px;
        font-size: 14px;
        font-weight: 800;
        letter-spacing: 0.02em;
      }
      .pa-badge-ejemplo {
        display: inline-flex;
        align-items: center;
        background: #fee2e2;
        color: #991b1b;
        border: 1.5px solid #ef4444;
        border-radius: 6px;
        padding: 2px 9px;
        font-size: 14px;
        font-weight: 800;
        letter-spacing: 0.04em;
      }
      .pa-fps-pill {
        background: rgba(15, 23, 42, 0.9);
        color: #93c5fd;
        border: 1px solid rgba(75, 141, 255, 0.45);
        border-radius: 8px;
        padding: 4px 10px;
        font-size: 14px;
        font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      }
      .pa-btn-top {
        background: #1e293b;
        color: #f8fafc;
        border: 1.5px solid #64748b;
        border-radius: 10px;
        padding: 7px 14px;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
      }
      .pa-btn-top:hover, .pa-btn-top:focus-visible {
        background: #334155;
        border-color: #93c5fd;
        outline: 2px solid #93c5fd;
      }
      .pa-btn-close {
        background: #dc2626;
        border-color: #fca5a5;
        color: #ffffff;
      }
      .pa-btn-close:hover {
        background: #b91c1c;
      }
      .pa-body {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .pa-dept-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        padding: 12px 20px;
        background: var(--pa-card);
        border-bottom: 1px solid var(--pa-line);
      }
      .pa-dept-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 15px;
        border-radius: 10px;
        border: 1.5px solid var(--pa-line);
        background: var(--pa-bg);
        color: var(--pa-ink);
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
      }
      .pa-dept-btn--active {
        background: var(--pa-accent);
        color: #ffffff;
        border-color: var(--pa-accent);
      }
      .pa-dept-btn--empty {
        opacity: 0.62;
        border-style: dashed;
      }
      .pa-dept-empty-note {
        font-size: 14px;
        font-weight: 600;
        color: var(--pa-muted);
      }
      .pa-dept-btn--active .pa-dept-empty-note {
        color: #e2e8f0;
      }
      .pa-main-scroll {
        flex: 1;
        overflow-y: auto;
        padding: 18px 20px;
      }
      .pa-dept-flow-wrap {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .pa-dept-flow-banner {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        background: var(--pa-card);
        border: 1px solid var(--pa-line);
        border-radius: 12px;
        padding: 12px 16px;
      }
      .pa-source-code {
        margin-left: 10px;
        background: var(--pa-accent-soft);
        color: var(--pa-ink);
        padding: 2px 8px;
        border-radius: 6px;
        font-size: 14px;
      }
      .pa-loop-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        font-size: 14px;
        font-weight: 600;
      }
      .pa-leg-dot {
        display: inline-block;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        vertical-align: middle;
        margin-right: 4px;
      }
      .pa-leg-dot--construido {
        background: #1D9E75;
        border: 2px solid #1D9E75;
      }
      .pa-leg-dot--disenado {
        background: transparent;
        border: 2px solid #7F77DD;
      }
      .pa-leg-dot--pendiente {
        background: #94a3b8;
        border: 2px solid #64748b;
      }
      .pa-leg-dot--no-aplica {
        background: transparent;
        border: 2px solid #94a3b8;
        position: relative;
      }
      /* Flecha de luz que recorre las columnas de izquierda a derecha */
      .pa-light-arrow-track {
        position: relative;
        height: 10px;
        border-radius: 999px;
        background: linear-gradient(90deg, rgba(127,119,221,0.18), rgba(29,158,117,0.22));
        overflow: hidden;
      }
      .pa-light-arrow-beam {
        position: absolute;
        top: 0;
        left: -25%;
        width: 25%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, transparent, #ffc94d, #4b8dff, transparent);
        animation: paLightArrowSweep 3.8s linear infinite;
      }
      @keyframes paLightArrowSweep {
        0% { left: -25%; }
        100% { left: 100%; }
      }
      .pa-step-columns-scroll {
        display: flex;
        align-items: stretch;
        gap: 10px;
        overflow-x: auto;
        padding-bottom: 12px;
      }
      .pa-step-column {
        min-width: 268px;
        max-width: 300px;
        background: var(--pa-card);
        border: 1px solid var(--pa-line);
        border-radius: 14px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .pa-step-col-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding-bottom: 8px;
        border-bottom: 2px solid var(--pa-line);
      }
      .pa-step-col-index {
        background: var(--pa-accent-soft);
        color: var(--pa-accent);
        font-size: 14px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 6px;
      }
      .pa-step-col-title {
        font-size: 15px;
      }
      .pa-step-col-tag {
        margin-left: auto;
        background: #fef3c7;
        color: #92400e;
        font-size: 14px;
        font-weight: 700;
        padding: 1px 8px;
        border-radius: 999px;
      }
      .pa-step-col-arrow {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        font-weight: 800;
        color: var(--pa-accent);
        padding: 0 2px;
      }
      .pa-step-col-cards {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .pa-agent-card {
        text-align: left;
        background: var(--pa-bg);
        color: var(--pa-ink);
        border: 1.5px solid var(--pa-line);
        border-radius: 12px;
        padding: 12px;
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.12s ease;
      }
      .pa-agent-card:hover, .pa-agent-card:focus-visible {
        border-color: var(--pa-accent);
        transform: translateY(-2px);
        outline: 2px solid var(--pa-accent);
      }
      .pa-agent-card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .pa-agent-name {
        font-size: 16px;
        font-weight: 800;
      }
      .pa-model-badge {
        border-radius: 999px;
        padding: 2px 10px;
        font-size: 14px;
        font-weight: 800;
        text-transform: uppercase;
      }
      .pa-model-badge--opus {
        background: #ede9fe;
        color: #5b21b6;
        border: 1px solid #8b5cf6;
      }
      .pa-model-badge--sonnet {
        background: #dbeafe;
        color: #1e40af;
        border: 1px solid #3b82f6;
      }
      .pa-agent-func {
        margin: 8px 0;
        font-size: 14px;
        color: var(--pa-muted);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .pa-agent-card-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 6px;
      }
      .pa-loop-dots {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .pa-loop-dot {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 800;
        position: relative;
      }
      .pa-loop-dot--construido {
        color: #ffffff;
        border: 2px solid #1D9E75;
      }
      .pa-loop-dot--disenado {
        background: transparent;
        border: 2.5px solid #7F77DD;
      }
      .pa-loop-dot--pendiente {
        background: #cbd5e1;
        color: #334155;
        border: 2px solid #94a3b8;
      }
      .pa-loop-dot--no-aplica {
        background: transparent;
        color: #64748b;
        border: 1.5px dashed #94a3b8;
        text-decoration: line-through;
      }
      .pa-agent-steps-pill {
        font-size: 14px;
        color: var(--pa-muted);
        font-family: ui-monospace, monospace;
      }
      /* Ficha de agente con botones laterales */
      .pa-agent-detail-layout {
        display: grid;
        grid-template-columns: 230px 1fr;
        gap: 16px;
        min-height: 620px;
      }
      @media (max-width: 900px) {
        .pa-agent-detail-layout {
          grid-template-columns: 1fr;
        }
      }
      .pa-agent-sidebar {
        background: var(--pa-card);
        border: 1px solid var(--pa-line);
        border-radius: 14px;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .pa-side-view-btn {
        text-align: left;
        padding: 10px 14px;
        border-radius: 10px;
        border: 1.5px solid var(--pa-line);
        background: var(--pa-bg);
        color: var(--pa-ink);
        font-size: 15px;
        font-weight: 700;
        cursor: pointer;
      }
      .pa-side-view-btn--active {
        background: var(--pa-accent);
        color: #ffffff;
        border-color: var(--pa-accent);
      }
      .pa-agent-content {
        background: var(--pa-card);
        border: 1px solid var(--pa-line);
        border-radius: 14px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .pa-3d-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .pa-btn-group {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }
      .pa-ctrl-btn {
        padding: 7px 12px;
        border-radius: 8px;
        border: 1.5px solid var(--pa-line);
        background: var(--pa-bg);
        color: var(--pa-ink);
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
      }
      .pa-ctrl-btn--active {
        background: var(--pa-accent);
        color: #ffffff;
        border-color: var(--pa-accent);
      }
      .pa-step-dot-btn {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1.5px solid var(--pa-line);
        background: var(--pa-bg);
        color: var(--pa-ink);
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
      }
      .pa-step-dot-btn--active {
        background: #ffc94d;
        color: #1b2333;
        border-color: #b45309;
      }
      .pa-3d-stage-box {
        width: 100%;
        height: 380px;
        border-radius: 12px;
        border: 1px solid var(--pa-line);
        overflow: hidden;
        position: relative;
      }
      /* Tarjeta de 5 filas debajo de la escena 3D */
      .pa-five-rows-card {
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: var(--pa-bg);
        border: 1px solid var(--pa-line);
        border-radius: 12px;
        padding: 14px;
      }
      .pa-five-row {
        padding: 8px 12px;
        border-left: 5px solid var(--pa-accent);
        background: var(--pa-card);
        border-radius: 0 8px 8px 0;
        font-size: 15px;
      }
      .pa-five-row strong {
        display: inline-block;
        margin-right: 8px;
      }
      .pa-five-row--simple { border-left-color: #1D9E75; }
      .pa-five-row--tecnico { border-left-color: #378ADD; }
      .pa-five-row--hecho { border-left-color: #7F77DD; }
      .pa-five-row--porque { border-left-color: #BA7517; }
      .pa-five-row--mejorar { border-left-color: #D4537E; }
      /* Estado vacío y tarjetas auxiliares */
      .pa-empty-state {
        padding: 36px 24px;
        text-align: center;
        border: 2px dashed var(--pa-line);
        border-radius: 14px;
        background: var(--pa-bg);
      }
      .pa-empty-title {
        font-size: 18px;
        font-weight: 800;
        margin-bottom: 6px;
      }
      .pa-empty-sub {
        font-size: 15px;
        color: var(--pa-muted);
        margin: 0;
      }
      .pa-llm-grid, .pa-handoff-grid, .pa-evals-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 12px;
        margin-bottom: 14px;
      }
      .pa-stat-card, .pa-handoff-card {
        background: var(--pa-bg);
        border: 1px solid var(--pa-line);
        border-radius: 12px;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .pa-handoff-card--active {
        border: 2px solid #7F77DD;
      }
      .pa-stat-label {
        font-size: 14px;
        color: var(--pa-muted);
        font-weight: 700;
      }
      .pa-stat-big {
        font-size: 20px;
        font-weight: 800;
      }
      .pa-explain-box {
        background: var(--pa-bg);
        border-left: 5px solid var(--pa-accent);
        border-radius: 0 12px 12px 0;
        padding: 14px 16px;
      }
      .pa-prompt-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
      }
      .pa-prompt-actions {
        display: flex;
        gap: 8px;
      }
      .pa-btn-secondary, .pa-btn-primary {
        padding: 7px 14px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        border: 1.5px solid var(--pa-line);
        background: var(--pa-bg);
        color: var(--pa-ink);
      }
      .pa-btn-primary {
        background: var(--pa-accent);
        color: #ffffff;
        border-color: var(--pa-accent);
      }
      .pa-prompt-card {
        border: 1px solid var(--pa-line);
        border-radius: 10px;
        margin-bottom: 10px;
        background: var(--pa-bg);
      }
      .pa-prompt-summary {
        cursor: pointer;
        padding: 12px 14px;
        font-weight: 800;
        font-size: 15px;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .pa-prompt-num {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: var(--pa-accent);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
      }
      .pa-prompt-body {
        margin: 0;
        padding: 12px 16px;
        background: var(--pa-code-bg);
        color: var(--pa-code-ink);
        border-radius: 0 0 10px 10px;
        white-space: pre-wrap;
        font-size: 14px;
        font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      }
      .pa-process-svg-scroll {
        overflow-x: auto;
        border: 1px solid var(--pa-line);
        border-radius: 12px;
        background: var(--pa-bg);
        padding: 10px;
      }
      .pa-process-legend {
        display: flex;
        gap: 20px;
        margin-top: 10px;
        font-size: 14px;
        font-weight: 600;
      }
      .pa-line-solid {
        display: inline-block;
        width: 28px;
        height: 3px;
        background: #4b8dff;
        vertical-align: middle;
        margin-right: 6px;
      }
      .pa-line-dashed {
        display: inline-block;
        width: 28px;
        height: 0;
        border-top: 3px dashed #D85A30;
        vertical-align: middle;
        margin-right: 6px;
      }
      .pa-repo-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .pa-repo-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 16px;
        padding: 16px;
        background: var(--pa-card);
        border: 1.5px solid var(--pa-line);
        border-radius: 14px;
      }
      .pa-repo-num {
        font-size: 20px;
        font-weight: 900;
        color: var(--pa-accent);
        min-width: 42px;
      }
      .pa-repo-main {
        flex: 1;
        min-width: 260px;
      }
      .pa-repo-title-line {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-bottom: 6px;
      }
      .pa-repo-open-btn {
        background: none;
        border: none;
        padding: 0;
        font-size: 17px;
        font-weight: 800;
        color: var(--pa-ink);
        cursor: pointer;
        text-decoration: underline;
      }
      .pa-repo-chip {
        background: var(--pa-bg);
        border: 1px solid var(--pa-line);
        border-radius: 999px;
        padding: 2px 10px;
        font-size: 14px;
        font-weight: 700;
      }
      .pa-repo-meta-line {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        font-size: 14px;
        color: var(--pa-muted);
      }
      .pa-repo-ext-link {
        color: var(--pa-accent);
        font-weight: 700;
      }
      .pa-harness-chips-wrap {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    `;
    document.head.appendChild(style);
  }

  ensureRootElement() {
    if (this.rootEl) return this.rootEl;
    const el = document.createElement('div');
    el.id = 'panel-agentes-proyecto-modal';
    el.className = `pa-modal-backdrop hidden pa-theme-${this.themeMode}`;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'PANEL PARA AGENTES DEL PROYECTO');
    document.body.appendChild(el);
    this.rootEl = el;
    return el;
  }

  bindGlobalKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        this.close();
        return;
      }

      // Flechas izquierda / derecha para recorrer los pasos del loop 3D
      if (this.selectedAgentId && this.activeAgentView === 'loops') {
        const tag = e.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.stepForward();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.stepBackward();
        }
      }
    });
  }

  async open(options = {}) {
    const root = this.ensureRootElement();
    this.isOpen = true;
    root.classList.remove('hidden');

    if (typeof this.onOpenStateChange === 'function') {
      this.onOpenStateChange(true);
    }

    this.loadResult = await this.repository.load();
    if (options.topTab) this.activeTopTab = options.topTab;
    if (options.deptId) this.selectedDeptId = options.deptId;
    if (options.agentId) {
      this.selectedAgentId = options.agentId;
      this.activeAgentView = options.agentView || 'loops';
      this.maxLoopLayer = 4;
      this.currentStepIndex = 0;
      this.selectedPiecePayload = null;
      this.selectedHarnessPiece = null;
    }
    this.initializeSelectionDefaults();
    this.renderModalDOM();

    // Enfocar el primer botón interactivo para navegación inmediata con teclado
    const firstTab = root.querySelector('.pa-top-tab');
    firstTab?.focus();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.stopAutoPlay();

    if (this.scene3D) {
      this.lastGpuDisposalReport = this.scene3D.dispose();
      this.scene3D = null;
    }

    if (this.rootEl) {
      this.rootEl.classList.add('hidden');
      this.rootEl.innerHTML = '';
    }

    if (typeof this.onOpenStateChange === 'function') {
      this.onOpenStateChange(false);
    }
  }

  initializeSelectionDefaults() {
    const data = this.loadResult?.data;
    if (!data) return;

    const depts = this.getActiveDepartmentsList();
    if (!this.selectedDeptId || !depts.some((d) => d.id === this.selectedDeptId)) {
      const firstWithAgents = depts.find((d) => Array.isArray(d.agentes) && d.agentes.length > 0);
      this.selectedDeptId = (firstWithAgents || depts[0])?.id || null;
    }
  }

  getActiveDepartmentsList() {
    const data = this.loadResult?.data;
    if (!data) return [];
    if (this.activeTopTab === 'repos' && this.selectedRepoId) {
      const repo = (data.repositorios || []).find((r) => r.id === this.selectedRepoId);
      return Array.isArray(repo?.departamentos) ? repo.departamentos : [];
    }
    return Array.isArray(data.departamentos) ? data.departamentos : [];
  }

  getActiveDepartment() {
    const depts = this.getActiveDepartmentsList();
    return depts.find((d) => d.id === this.selectedDeptId) || depts[0] || null;
  }

  getActiveAgent() {
    const dept = this.getActiveDepartment();
    if (!dept || !this.selectedAgentId) return null;
    return (dept.agentes || []).find((a) => a.id === this.selectedAgentId) || null;
  }

  getActiveLoopStepsForAgent(agent) {
    if (!agent || !Array.isArray(agent.loops)) return [];
    const steps = [];
    agent.loops.forEach((loopObj) => {
      const n = Number(loopObj.n);
      if (loopObj.estado === 'no-aplica' || n > this.maxLoopLayer) return;
      (loopObj.pasos || []).forEach((p, idx) => {
        steps.push({
          ...p,
          loopN: n,
          loopNombre: loopObj.nombre || `Loop ${n}`,
          loopColor: loopObj.color || '#7F77DD',
          localIndex: idx + 1
        });
      });
    });
    return steps;
  }

  stopAutoPlay() {
    this.isAutoPlaying = false;
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
  }

  toggleAutoPlay() {
    if (this.isAutoPlaying) {
      this.stopAutoPlay();
      this.updateLoopsStepUI();
      return;
    }
    const agent = this.getActiveAgent();
    const steps = this.getActiveLoopStepsForAgent(agent);
    if (!steps.length) return;

    this.isAutoPlaying = true;
    if (this.currentStepIndex < 0) {
      this.currentStepIndex = 0;
    }
    this.selectedPiecePayload = null;
    this.updateLoopsStepUI();

    this.autoPlayTimer = setInterval(() => {
      if (!this.isOpen || this.activeAgentView !== 'loops') {
        this.stopAutoPlay();
        return;
      }
      const currSteps = this.getActiveLoopStepsForAgent(this.getActiveAgent());
      if (!currSteps.length) {
        this.stopAutoPlay();
        return;
      }
      this.currentStepIndex = (this.currentStepIndex + 1) % currSteps.length;
      this.selectedPiecePayload = null;
      this.updateLoopsStepUI();
    }, AUTO_STEP_INTERVAL_MS);
  }

  stepForward() {
    const steps = this.getActiveLoopStepsForAgent(this.getActiveAgent());
    if (!steps.length) return;
    this.selectedPiecePayload = null;
    this.currentStepIndex = (this.currentStepIndex + 1) % steps.length;
    this.updateLoopsStepUI();
  }

  stepBackward() {
    const steps = this.getActiveLoopStepsForAgent(this.getActiveAgent());
    if (!steps.length) return;
    this.selectedPiecePayload = null;
    this.currentStepIndex =
      this.currentStepIndex <= 0 ? steps.length - 1 : this.currentStepIndex - 1;
    this.updateLoopsStepUI();
  }

  renderModalDOM() {
    if (!this.rootEl) return;
    this.stopAutoPlay();
    this.rootEl.className = `pa-modal-backdrop pa-theme-${this.themeMode}`;

    const res = this.loadResult;
    const isFallbackExample = Boolean(res?.usingExampleFallback);
    const isRootEjemplo = Boolean(res?.data?.ejemplo === true);

    // Si `version !== 1` o no se pudo cargar, mostrar aviso claro y NO dibujar vistas
    if (!res || !res.validVersion || !res.data) {
      this.rootEl.innerHTML = `
        <div class="pa-modal-frame">
          <header class="pa-topbar">
            <div class="pa-topbar-left">
              <h2 class="pa-topbar-title">PANEL PARA AGENTES DEL PROYECTO</h2>
            </div>
            <div class="pa-topbar-right">
              <button type="button" class="pa-btn-top pa-btn-close" data-action="close-modal">
                ✕ Cerrar (Esc)
              </button>
            </div>
          </header>
          <div class="pa-body" style="padding:32px;">
            <div class="pa-empty-state" data-testid="invalid-contract-version">
              <div class="pa-empty-title">Aviso de versión de contrato</div>
              <p class="pa-empty-sub">
                ${escapeHtml(
                  res?.errorMessage ||
                    'El archivo JSON no tiene version: 1. No se puede dibujar el panel.'
                )}
              </p>
            </div>
          </div>
        </div>
      `;
      this.rootEl
        .querySelector('[data-action="close-modal"]')
        ?.addEventListener('click', () => this.close());
      return;
    }

    const activeRepo =
      this.activeTopTab === 'repos' && this.selectedRepoId
        ? (res.data.repositorios || []).find((r) => r.id === this.selectedRepoId)
        : null;

    const showEjemploBadge = isRootEjemplo || Boolean(activeRepo?.ejemplo === true);

    this.rootEl.innerHTML = `
      <div class="pa-modal-frame">
        <header class="pa-topbar">
          <div class="pa-topbar-left">
            <h2 class="pa-topbar-title">PANEL PARA AGENTES DEL PROYECTO</h2>
            <nav class="pa-topbar-tabs" role="tablist" aria-label="Pestañas principales del panel">
              <button
                type="button"
                role="tab"
                aria-selected="${this.activeTopTab === 'project'}"
                class="pa-top-tab ${this.activeTopTab === 'project' ? 'pa-top-tab--active' : ''}"
                data-top-tab="project"
              >
                1 · Agentes de este proyecto
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="${this.activeTopTab === 'repos'}"
                class="pa-top-tab ${this.activeTopTab === 'repos' ? 'pa-top-tab--active' : ''}"
                data-top-tab="repos"
              >
                2 · Repositorios
              </button>
            </nav>
          </div>

          <div class="pa-topbar-right">
            ${
              isFallbackExample
                ? `<span class="pa-corner-fallback-badge" data-testid="corner-datos-ejemplo">datos de ejemplo</span>`
                : ''
            }
            ${
              showEjemploBadge
                ? `<span class="pa-badge-ejemplo" data-testid="header-ejemplo-badge">EJEMPLO</span>`
                : ''
            }
            <span class="pa-fps-pill" id="pa-fps-readout">60 FPS</span>
            <button
              type="button"
              class="pa-btn-top"
              data-action="toggle-theme"
              aria-label="Alternar modo claro u oscuro"
            >
              ${this.themeMode === 'light' ? '☾ Modo oscuro' : '☀ Modo claro'}
            </button>
            <button
              type="button"
              class="pa-btn-top pa-btn-close"
              data-action="close-modal"
              aria-label="Cerrar panel (Esc)"
            >
              ✕ Cerrar (Esc)
            </button>
          </div>
        </header>

        <div class="pa-body" id="pa-modal-body-region">
          ${this.renderBodyContentHtml()}
        </div>
      </div>
    `;

    this.bindModalDOMEvents();
    this.sync3DSceneAfterRender();
  }

  renderBodyContentHtml() {
    const data = this.loadResult?.data;
    if (!data) return '';

    // Pestaña 2 cuando aún no se ha elegido un repositorio concreto
    if (this.activeTopTab === 'repos' && !this.selectedRepoId) {
      return `
        <div class="pa-main-scroll">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 16px;margin-bottom:14px;border-radius:10px;border:1px solid rgba(124,92,242,0.45);background:rgba(124,92,242,0.12);">
            <span style="font-size:14px;font-weight:600;">Esta vista tiene ahora un panel completo en el Tablero del proyecto.</span>
            <button type="button" class="pa-btn-secondary" data-action="open-proyecto-repos">
              Abrir el nuevo Tablero de Repositorios (#proyecto/repos) ↗
            </button>
          </div>
          ${renderRepositoriesListHtml(data.repositorios || [])}
        </div>
      `;
    }

    const depts = this.getActiveDepartmentsList();
    const activeRepo =
      this.activeTopTab === 'repos' && this.selectedRepoId
        ? (data.repositorios || []).find((r) => r.id === this.selectedRepoId)
        : null;

    const repoHeaderBar = activeRepo
      ? `
        <div class="pa-dept-bar" style="justify-content:space-between;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="pa-btn-secondary" data-action="back-to-repos-list">
              ← Volver a la lista de repositorios
            </button>
            <strong>#${escapeHtml(activeRepo.n)} · ${escapeHtml(activeRepo.nombre)}</strong>
            ${
              activeRepo.ejemplo === true
                ? `<span class="pa-badge-ejemplo">EJEMPLO</span>`
                : ''
            }
            <span class="pa-repo-chip">${escapeHtml(activeRepo.tipo || '')}</span>
            <span class="pa-repo-chip">${escapeHtml(activeRepo.piso || '')}</span>
          </div>
          ${
            activeRepo.url
              ? `<a href="${escapeHtml(
                  activeRepo.url
                )}" target="_blank" rel="noopener noreferrer" class="pa-repo-ext-link">Abrir repositorio en pestaña nueva ↗</a>`
              : ''
          }
        </div>
      `
      : '';

    // Si es un repositorio con `departamentos: []`, mostrar «Sin agentes todavía»
    if (depts.length === 0) {
      return `
        ${repoHeaderBar}
        <div class="pa-main-scroll">
          <div class="pa-empty-state" data-testid="empty-repo-departments">
            <div class="pa-empty-title">Sin agentes todavía</div>
            <p class="pa-empty-sub">Este repositorio tiene <code>departamentos: []</code>.</p>
          </div>
        </div>
      `;
    }

    const activeDept = this.getActiveDepartment();
    const deptButtonsHtml = depts
      .map((d) => {
        const hasAgents = Array.isArray(d.agentes) && d.agentes.length > 0;
        const isActive = activeDept && d.id === activeDept.id;
        return `
          <button
            type="button"
            class="pa-dept-btn ${isActive ? 'pa-dept-btn--active' : ''} ${
              !hasAgents ? 'pa-dept-btn--empty' : ''
            }"
            data-dept-id="${escapeHtml(d.id)}"
            aria-pressed="${Boolean(isActive)}"
          >
            <span>${escapeHtml(d.boton || d.nombre || d.id)}</span>
            ${
              !hasAgents
                ? `<span class="pa-dept-empty-note">· sin agentes todavía</span>`
                : `<span class="pa-dept-empty-note">(${d.agentes.length})</span>`
            }
          </button>
        `;
      })
      .join('');

    const activeAgent = this.getActiveAgent();

    return `
      ${repoHeaderBar}
      <div class="pa-dept-bar" role="toolbar" aria-label="Departamentos">
        ${deptButtonsHtml}
      </div>
      <div class="pa-main-scroll">
        ${
          activeAgent
            ? this.renderAgentFichaHtml(activeAgent, activeDept)
            : renderDepartmentAgentsColumnsHtml(activeDept)
        }
      </div>
    `;
  }

  renderAgentFichaHtml(agent, dept) {
    const views = [
      { id: 'loops', label: '1. Loops (3D)' },
      { id: 'arnes', label: '2. Arnés (3D)' },
      { id: 'llm', label: '3. LLM' },
      { id: 'prompt', label: '4. Prompt' },
      { id: 'proceso', label: '5. Proceso' },
      { id: 'evals', label: '6. Evals y trazas' }
    ];

    const fam = String(agent.modelo?.familia || '').toLowerCase();
    const modelClass = fam.includes('opus') ? 'pa-model-badge--opus' : 'pa-model-badge--sonnet';

    return `
      <div class="pa-agent-detail-layout">
        <aside class="pa-agent-sidebar" aria-label="Vistas de la ficha del agente">
          <button type="button" class="pa-btn-secondary" data-action="back-to-dept-columns">
            ← Volver a ${escapeHtml(dept?.boton || dept?.nombre || 'departamento')}
          </button>
          <div style="padding:8px 4px;border-bottom:1px solid var(--pa-line);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <strong style="font-size:17px;">${escapeHtml(agent.nombre)}</strong>
              ${
                fam
                  ? `<span class="pa-model-badge ${modelClass}">${escapeHtml(fam)}</span>`
                  : ''
              }
            </div>
            <p style="margin:6px 0;font-size:14px;color:var(--pa-muted);">
              ${escapeHtml(agent.funcion || '')}
            </p>
            ${renderLoopDotsHtml(agent.loops)}
          </div>

          ${views
            .map(
              (v) => `
            <button
              type="button"
              class="pa-side-view-btn ${this.activeAgentView === v.id ? 'pa-side-view-btn--active' : ''}"
              data-agent-view="${v.id}"
            >
              ${escapeHtml(v.label)}
            </button>
          `
            )
            .join('')}
        </aside>

        <section class="pa-agent-content" aria-live="polite">
          ${this.renderActiveAgentViewContentHtml(agent, dept)}
        </section>
      </div>
    `;
  }

  renderActiveAgentViewContentHtml(agent, dept) {
    if (this.activeAgentView === 'loops') {
      const steps = this.getActiveLoopStepsForAgent(agent);
      const layerButtons = [
        { n: 1, label: 'Loop 1' },
        { n: 2, label: 'Loops 1+2' },
        { n: 3, label: 'Loops 1 a 3' },
        { n: 4, label: 'Loops 1 a 4' }
      ];

      return `
        <div class="pa-3d-toolbar">
          <div class="pa-btn-group" role="group" aria-label="Capas de loops">
            ${layerButtons
              .map(
                (b) => `
              <button
                type="button"
                class="pa-ctrl-btn ${this.maxLoopLayer === b.n ? 'pa-ctrl-btn--active' : ''}"
                data-loop-layer="${b.n}"
              >
                ${b.label}
              </button>
            `
              )
              .join('')}
          </div>

          <div class="pa-btn-group" role="group" aria-label="Controles paso a paso">
            <button type="button" class="pa-ctrl-btn" data-step-nav="prev">← Anterior</button>
            <button type="button" class="pa-ctrl-btn" data-step-nav="next">Siguiente →</button>
            <button
              type="button"
              class="pa-ctrl-btn ${this.isAutoPlaying ? 'pa-ctrl-btn--active' : ''}"
              data-step-nav="auto"
              id="pa-btn-auto-step"
            >
              ▶ Auto (6,5 s)
            </button>
            <button
              type="button"
              class="pa-ctrl-btn ${this.currentStepIndex === -1 ? 'pa-ctrl-btn--active' : ''}"
              data-step-nav="overview"
              id="pa-btn-overview-step"
            >
              Vista general
            </button>
            ${steps
              .map(
                (st, idx) => `
              <button
                type="button"
                class="pa-step-dot-btn ${this.currentStepIndex === idx ? 'pa-step-dot-btn--active' : ''}"
                data-step-jump="${idx}"
                title="${escapeHtml(`${st.loopNombre}: ${st.titulo}`)}"
                aria-label="Paso ${idx + 1}: ${escapeHtml(st.titulo)}"
              >
                ${idx + 1}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div id="pa-3d-viewport" class="pa-3d-stage-box" aria-label="Escena 3D interactiva de los loops"></div>

        <div id="pa-loops-five-rows-container">
          ${this.renderLoopsFiveRowsCardHtml(agent)}
        </div>
      `;
    }

    if (this.activeAgentView === 'arnes') {
      const colores = this.loadResult?.data?.colores || {};
      const pieces = extractHarnessPieces(agent, colores);
      if (!this.selectedHarnessPiece && pieces.length > 0) {
        this.selectedHarnessPiece = pieces[0];
      }

      return `
        <div class="pa-3d-toolbar">
          <strong>Anillos del arnés alrededor de ${escapeHtml(agent.nombre)}</strong>
          <span style="font-size:14px;color:var(--pa-muted);">
            Toca una pieza en el espacio 3D o selecciónala con Tab/Enter abajo para ver qué es
          </span>
        </div>

        <div id="pa-3d-viewport" class="pa-3d-stage-box" aria-label="Escena 3D interactiva de los anillos del arnés"></div>

        <div class="pa-harness-chips-wrap" role="group" aria-label="Piezas del arnés">
          ${pieces
            .map(
              (p) => `
            <button
              type="button"
              class="pa-ctrl-btn ${this.selectedHarnessPiece?.id === p.id ? 'pa-ctrl-btn--active' : ''}"
              data-harness-piece-id="${escapeHtml(p.id)}"
            >
              ${escapeHtml(p.nombre)} · <small>${escapeHtml(p.categoria)}</small>
            </button>
          `
            )
            .join('')}
        </div>

        <div id="pa-harness-detail-card" class="pa-five-rows-card">
          ${this.renderHarnessSelectedPieceHtml(this.selectedHarnessPiece)}
        </div>
      `;
    }

    if (this.activeAgentView === 'llm') {
      return renderLLMViewHtml(agent);
    }
    if (this.activeAgentView === 'prompt') {
      return renderPromptViewHtml(agent);
    }
    if (this.activeAgentView === 'proceso') {
      return renderProcesoViewHtml(agent, dept);
    }
    return renderEvalsViewHtml(agent);
  }

  renderLoopsFiveRowsCardHtml(agent) {
    // Si el usuario tocó una pieza 3D concreta, mostramos su explicación en la tarjeta
    if (this.selectedPiecePayload) {
      const p = this.selectedPiecePayload;
      return `
        <div class="pa-five-rows-card" data-testid="loops-piece-explanation-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>Pieza seleccionada: ${escapeHtml(p.nombre)} (${escapeHtml(p.loopNombre || '')})</strong>
            <button type="button" class="pa-btn-secondary" data-action="clear-piece-selection">
              Volver a la explicación del paso
            </button>
          </div>
          <div class="pa-five-row pa-five-row--simple">
            <strong>En palabras simples:</strong>
            <span>${escapeHtml(p.simple || 'Sin descripción simple en el JSON.')}</span>
          </div>
          <div class="pa-five-row pa-five-row--tecnico">
            <strong>En términos técnicos:</strong>
            <span>${escapeHtml(p.tecnico || 'Sin descripción técnica en el JSON.')}</span>
          </div>
        </div>
      `;
    }

    const steps = this.getActiveLoopStepsForAgent(agent);
    if (!steps.length) {
      const pendingLoop = (agent?.loops || []).find(
        (l) => Number(l.n) <= this.maxLoopLayer && l.estado === 'pendiente'
      );
      return `
        <div class="pa-empty-state" data-testid="empty-loop-steps">
          <div class="pa-empty-title">
            ${escapeHtml(pendingLoop ? `${pendingLoop.nombre} · pendiente` : 'Sin pasos construidos en esta capa')}
          </div>
          <p class="pa-empty-sub">
            ${escapeHtml(pendingLoop?.por_que_estado || 'Los loops activos de este agente no declaran pasos todavía.')}
          </p>
        </div>
      `;
    }

    const stepIdx = this.currentStepIndex >= 0 && this.currentStepIndex < steps.length ? this.currentStepIndex : 0;
    const st = steps[stepIdx];

    return `
      <div class="pa-five-rows-card" data-testid="loops-five-rows-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong>
            Paso ${stepIdx + 1} de ${steps.length} · ${escapeHtml(st.loopNombre)} — ${escapeHtml(st.titulo)}
          </strong>
          <span style="font-size:14px;color:var(--pa-muted);">
            Piezas activas: <code>${escapeHtml((st.piezas || []).join(', '))}</code>
          </span>
        </div>
        <div class="pa-five-row pa-five-row--simple">
          <strong>En palabras simples:</strong>
          <span>${escapeHtml(st.simple || '')}</span>
        </div>
        <div class="pa-five-row pa-five-row--tecnico">
          <strong>En términos técnicos:</strong>
          <span>${escapeHtml(st.tecnico || '')}</span>
        </div>
        <div class="pa-five-row pa-five-row--hecho">
          <strong>Qué se hizo en este agente:</strong>
          <span>${escapeHtml(st.que_se_hizo || '')}</span>
        </div>
        <div class="pa-five-row pa-five-row--porque">
          <strong>Por qué:</strong>
          <span>${escapeHtml(st.por_que || '')}</span>
        </div>
        <div class="pa-five-row pa-five-row--mejorar">
          <strong>Cómo se podría mejorar:</strong>
          <span>${escapeHtml(st.como_mejorar || '')}</span>
        </div>
      </div>
    `;
  }

  renderHarnessSelectedPieceHtml(piece) {
    if (!piece) {
      return `
        <div class="pa-empty-state">
          <div class="pa-empty-title">Sin pieza seleccionada</div>
        </div>
      `;
    }
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${escapeHtml(piece.nombre)}</strong>
        <span class="pa-repo-chip">${escapeHtml(piece.categoria)}</span>
      </div>
      <div class="pa-five-row pa-five-row--simple">
        <strong>En palabras simples:</strong>
        <span>${escapeHtml(piece.simple || '')}</span>
      </div>
      <div class="pa-five-row pa-five-row--tecnico">
        <strong>En términos técnicos:</strong>
        <span>${escapeHtml(piece.tecnico || '')}</span>
      </div>
    `;
  }

  updateLoopsStepUI() {
    const agent = this.getActiveAgent();
    if (!agent || !this.rootEl) return;

    const steps = this.getActiveLoopStepsForAgent(agent);
    const activeStep =
      this.currentStepIndex >= 0 && this.currentStepIndex < steps.length
        ? steps[this.currentStepIndex]
        : null;

    if (this.scene3D) {
      this.scene3D.applyStepHighlight(activeStep);
    }

    const fiveRowsContainer = this.rootEl.querySelector('#pa-loops-five-rows-container');
    if (fiveRowsContainer) {
      fiveRowsContainer.innerHTML = this.renderLoopsFiveRowsCardHtml(agent);
      fiveRowsContainer
        .querySelector('[data-action="clear-piece-selection"]')
        ?.addEventListener('click', () => {
          this.selectedPiecePayload = null;
          this.updateLoopsStepUI();
        });
    }

    this.rootEl.querySelectorAll('[data-step-jump]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-step-jump'));
      btn.classList.toggle('pa-step-dot-btn--active', idx === this.currentStepIndex);
    });

    const ovBtn = this.rootEl.querySelector('#pa-btn-overview-step');
    ovBtn?.classList.toggle('pa-ctrl-btn--active', this.currentStepIndex === -1);

    const autoBtn = this.rootEl.querySelector('#pa-btn-auto-step');
    autoBtn?.classList.toggle('pa-ctrl-btn--active', this.isAutoPlaying);
  }

  sync3DSceneAfterRender() {
    const viewportEl = this.rootEl?.querySelector('#pa-3d-viewport');
    const agent = this.getActiveAgent();

    if (!viewportEl || !agent || (this.activeAgentView !== 'loops' && this.activeAgentView !== 'arnes')) {
      if (this.scene3D) {
        this.lastGpuDisposalReport = this.scene3D.dispose();
        this.scene3D = null;
      }
      return;
    }

    if (!this.scene3D || this.scene3D.containerEl !== viewportEl) {
      if (this.scene3D) {
        this.scene3D.dispose();
      }
      this.scene3D = new PanelAgentesScene3D(viewportEl, {
        qualityMode: this.getQualityMode(),
        themeMode: this.themeMode,
        onPieceClick: (payload) => {
          if (this.activeAgentView === 'loops') {
            this.selectedPiecePayload = payload;
            this.updateLoopsStepUI();
          } else if (this.activeAgentView === 'arnes') {
            this.selectedHarnessPiece = payload;
            const cardEl = this.rootEl?.querySelector('#pa-harness-detail-card');
            if (cardEl) {
              cardEl.innerHTML = this.renderHarnessSelectedPieceHtml(payload);
            }
          }
        },
        onFpsSample: (fps) => {
          this.currentPanelFps = fps;
          const el = this.rootEl?.querySelector('#pa-fps-readout');
          if (el) el.textContent = `${fps} FPS`;
        }
      });
    } else {
      this.scene3D.setThemeMode(this.themeMode);
      this.scene3D.setQualityMode(this.getQualityMode());
    }

    const colores = this.loadResult?.data?.colores || {};

    if (this.activeAgentView === 'loops') {
      this.scene3D.buildLoopsScene(agent, colores, this.maxLoopLayer);
      this.updateLoopsStepUI();
    } else if (this.activeAgentView === 'arnes') {
      const pieces = extractHarnessPieces(agent, colores);
      this.scene3D.buildHarnessRingsScene(agent, colores, pieces);
    }
  }

  bindModalDOMEvents() {
    if (!this.rootEl) return;

    this.rootEl
      .querySelector('[data-action="close-modal"]')
      ?.addEventListener('click', () => this.close());

    this.rootEl
      .querySelector('[data-action="open-proyecto-repos"]')
      ?.addEventListener('click', () => {
        this.close();
        if (typeof this.onOpenProyectoRepos === 'function') {
          this.onOpenProyectoRepos();
        }
      });

    this.rootEl
      .querySelector('[data-action="toggle-theme"]')
      ?.addEventListener('click', () => {
        this.themeMode = this.themeMode === 'light' ? 'dark' : 'light';
        this.renderModalDOM();
      });

    this.rootEl.querySelectorAll('[data-top-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-top-tab');
        if (!tab || tab === this.activeTopTab) return;
        this.activeTopTab = tab;
        this.selectedRepoId = null;
        this.selectedAgentId = null;
        this.initializeSelectionDefaults();
        this.renderModalDOM();
      });
    });

    this.rootEl.querySelectorAll('[data-open-repo-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedRepoId = btn.getAttribute('data-open-repo-id');
        this.selectedDeptId = null;
        this.selectedAgentId = null;
        this.initializeSelectionDefaults();
        this.renderModalDOM();
      });
    });

    this.rootEl
      .querySelector('[data-action="back-to-repos-list"]')
      ?.addEventListener('click', () => {
        this.selectedRepoId = null;
        this.selectedAgentId = null;
        this.renderModalDOM();
      });

    this.rootEl.querySelectorAll('[data-dept-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedDeptId = btn.getAttribute('data-dept-id');
        this.selectedAgentId = null;
        this.renderModalDOM();
      });
    });

    this.rootEl.querySelectorAll('[data-agent-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedAgentId = btn.getAttribute('data-agent-id');
        this.activeAgentView = 'loops';
        this.maxLoopLayer = 4;
        this.currentStepIndex = 0;
        this.selectedPiecePayload = null;
        this.selectedHarnessPiece = null;
        this.renderModalDOM();
      });
    });

    this.rootEl
      .querySelector('[data-action="back-to-dept-columns"]')
      ?.addEventListener('click', () => {
        this.selectedAgentId = null;
        this.renderModalDOM();
      });

    this.rootEl.querySelectorAll('[data-agent-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeAgentView = btn.getAttribute('data-agent-view') || 'loops';
        this.selectedPiecePayload = null;
        this.renderModalDOM();
      });
    });

    this.rootEl.querySelectorAll('[data-loop-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.maxLoopLayer = Number(btn.getAttribute('data-loop-layer')) || 4;
        this.currentStepIndex = 0;
        this.selectedPiecePayload = null;
        this.renderModalDOM();
      });
    });

    this.rootEl.querySelectorAll('[data-step-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-step-nav');
        if (action === 'prev') this.stepBackward();
        else if (action === 'next') this.stepForward();
        else if (action === 'auto') this.toggleAutoPlay();
        else if (action === 'overview') {
          this.stopAutoPlay();
          this.currentStepIndex = -1;
          this.selectedPiecePayload = null;
          this.updateLoopsStepUI();
        }
      });
    });

    this.rootEl.querySelectorAll('[data-step-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.stopAutoPlay();
        this.currentStepIndex = Number(btn.getAttribute('data-step-jump')) || 0;
        this.selectedPiecePayload = null;
        this.updateLoopsStepUI();
      });
    });

    this.rootEl.querySelectorAll('[data-harness-piece-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-harness-piece-id');
        const agent = this.getActiveAgent();
        const colores = this.loadResult?.data?.colores || {};
        const pieces = extractHarnessPieces(agent, colores);
        const found = pieces.find((p) => p.id === pid);
        if (found) {
          this.selectedHarnessPiece = found;
          this.scene3D?.focusPieceByKey(`harness:${found.id}`);
          this.rootEl.querySelectorAll('[data-harness-piece-id]').forEach((b) => {
            b.classList.toggle(
              'pa-ctrl-btn--active',
              b.getAttribute('data-harness-piece-id') === pid
            );
          });
          const cardEl = this.rootEl.querySelector('#pa-harness-detail-card');
          if (cardEl) {
            cardEl.innerHTML = this.renderHarnessSelectedPieceHtml(found);
          }
        }
      });
    });

    this.rootEl.querySelectorAll('[data-prompt-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const openAll = btn.getAttribute('data-prompt-toggle') === 'open';
        this.rootEl.querySelectorAll('.pa-prompt-card').forEach((det) => {
          det.open = openAll;
        });
      });
    });
  }
}

