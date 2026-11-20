/**
 * CicdDashboardScreen.js
 * ---------------------------------------------------------------------------
 * Generador procedural de textura de alta definición para la gran pantalla final
 * de la Línea CI/CD (Fase T · Reporting) al final de la explanada (z ≈ +605 m).
 *
 * Muestra la estructura del tablero:
 * - Insignia destacada «DATOS DE EJEMPLO».
 * - Frase ejecutiva de estado.
 * - 4 tarjetas decisivas con mini gráficas históricas de 8 escaneos.
 * - Barras de estado por fase (A a T).
 * - Indicadores fuera de meta ordenados por prioridad de resolución.
 */

import * as THREE from 'three';
import { CICD_INDICADORES_EJEMPLO, CICD_HISTORIAL_EJEMPLO, getCicdSummaryStats } from './cicd_ejemplo.js';
import { CICD_PHASES } from './cicd_data.js';

export class CicdDashboardScreen {
  constructor(options = {}) {
    this.width = options.width || 2048;
    this.height = options.height || 1024;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace || 'srgb';
    this.texture.anisotropy = 8;

    this.stats = getCicdSummaryStats(CICD_INDICADORES_EJEMPLO);
    this.lastRenderTime = 0;
    this.render();
  }

  getTexture() {
    return this.texture;
  }

  drawRoundedRect(ctx, x, y, w, h, r, fillStyle, strokeStyle, lineWidth = 1) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawMiniChart(ctx, x, y, w, h, dataKey, targetVal, targetComp, strokeColor = '#00d2ff') {
    const data = CICD_HISTORIAL_EJEMPLO;
    if (!data || data.length === 0) return;

    const values = data.map(d => d[dataKey]);
    let min = Math.min(...values, targetVal);
    let max = Math.max(...values, targetVal);
    if (max === min) { max += 1; min -= 1; }
    const range = max - min;

    // Fondo tenue
    this.drawRoundedRect(ctx, x, y, w, h, 6, 'rgba(15, 20, 28, 0.7)', 'rgba(255, 255, 255, 0.08)', 1);

    // Línea de meta discontinua
    const targetY = y + h - ((targetVal - min) / range) * (h - 16) - 8;
    ctx.save();
    ctx.strokeStyle = 'rgba(242, 183, 5, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x + 6, targetY);
    ctx.lineTo(x + w - 6, targetY);
    ctx.stroke();
    ctx.restore();

    // Línea de datos
    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    values.forEach((val, idx) => {
      const px = x + 8 + (idx / (values.length - 1)) * (w - 16);
      const py = y + h - ((val - min) / range) * (h - 16) - 8;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Puntos
    values.forEach((val, idx) => {
      const px = x + 8 + (idx / (values.length - 1)) * (w - 16);
      const py = y + h - ((val - min) / range) * (h - 16) - 8;
      ctx.fillStyle = idx === values.length - 1 ? '#ffffff' : strokeColor;
      ctx.beginPath();
      ctx.arc(px, py, idx === values.length - 1 ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  render() {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;

    // Fondo grafito oscuro Dubai Cyber-Foundry
    ctx.fillStyle = '#0a0d13';
    ctx.fillRect(0, 0, W, H);

    // Marco exterior con brillo cian
    this.drawRoundedRect(ctx, 12, 12, W - 24, H - 24, 18, null, '#1e2634', 3);

    // --- ENCABEZADO ---
    // Barra superior
    ctx.fillStyle = '#0f141d';
    ctx.fillRect(16, 16, W - 32, 96);
    this.drawRoundedRect(ctx, 16, 16, W - 32, 96, 14, null, 'rgba(0, 151, 178, 0.3)', 1);

    // Título
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px Figtree, sans-serif';
    ctx.fillText('05 · CI/CD · DASHBOARD DE INDICADORES (LLMOPS)', 44, 58);

    ctx.fillStyle = '#8c9cb0';
    ctx.font = '600 20px Figtree, sans-serif';
    ctx.fillText('DevMinus Sovereign Cyber-Foundry · Escaneo continuo · Último: 2026-11-20', 44, 90);

    // Insignia «DATOS DE EJEMPLO» destacada en oro/ámbar
    const badgeW = 280;
    const badgeH = 46;
    const badgeX = W - badgeW - 44;
    const badgeY = 40;
    this.drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 10, 'rgba(224, 155, 0, 0.18)', '#e09b00', 2);
    ctx.fillStyle = '#ffc83b';
    ctx.font = '800 22px Figtree, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ DATOS DE EJEMPLO', badgeX + badgeW / 2, badgeY + 31);
    ctx.textAlign = 'left';

    // --- FRASE EJECUTIVA DE ESTADO ---
    const bannerY = 126;
    const bannerH = 68;
    this.drawRoundedRect(ctx, 32, bannerY, W - 64, bannerH, 12, '#141a24', 'rgba(255, 255, 255, 0.08)', 1);

    ctx.fillStyle = '#16b364';
    ctx.beginPath();
    ctx.arc(62, bannerY + bannerH / 2, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e9edf3';
    ctx.font = '700 24px Figtree, sans-serif';
    ctx.fillText(`De 22 indicadores: ${this.stats.ok} en meta, ${this.stats.atencion} en atención y ${this.stats.critico} en rojo.`, 88, bannerY + 42);

    ctx.fillStyle = '#ff5252';
    ctx.font = '700 20px Figtree, sans-serif';
    ctx.fillText('Urgente: resolver hallazgos graves SAST (Semgrep) y regla rate-limit LLMOps.', 780, bannerY + 41);

    // --- 4 TARJETAS PARA DECIDIR ---
    const cardsY = 210;
    const cardW = (W - 64 - 48) / 4;
    const cardH = 210;

    const cardsData = [
      {
        id: 'T1',
        title: 'Cumplimiento LLMOps',
        val: '74 %',
        meta: 'Meta >= 80 %',
        ant: 'Ant: 72 %',
        status: 'atencion',
        key: 'cumplimiento',
        target: 80,
        color: '#ffb020'
      },
      {
        id: 'B7',
        title: 'Precisión de evals',
        val: '0.91',
        meta: 'Meta >= 0.90',
        ant: 'Ant: 0.91',
        status: 'ok',
        key: 'precision_evals',
        target: 0.90,
        color: '#16b364'
      },
      {
        id: 'E2',
        title: 'Latencia p95',
        val: '4.8 s',
        meta: 'Meta <= 5.0 s',
        ant: 'Ant: 4.8 s',
        status: 'ok',
        key: 'latencia_p95',
        target: 5.0,
        color: '#16b364'
      },
      {
        id: 'D1',
        title: 'Despliegues / sem',
        val: '2',
        meta: 'Meta >= 2',
        ant: 'Ant: 2',
        status: 'ok',
        key: 'despliegues',
        target: 2,
        color: '#00d2ff'
      }
    ];

    cardsData.forEach((c, idx) => {
      const cx = 32 + idx * (cardW + 16);
      this.drawRoundedRect(ctx, cx, cardsY, cardW, cardH, 12, '#121721', '#1f2735', 1);

      // Top line de color
      this.drawRoundedRect(ctx, cx, cardsY, cardW, 6, 3, c.color, null);

      // Título
      ctx.fillStyle = '#9aa4b4';
      ctx.font = '600 18px Figtree, sans-serif';
      ctx.fillText(c.title, cx + 18, cardsY + 34);

      // Valor grande
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 48px Figtree, sans-serif';
      ctx.fillText(c.val, cx + 18, cardsY + 86);

      // Metas
      ctx.fillStyle = '#6b798d';
      ctx.font = '600 16px Figtree, sans-serif';
      ctx.fillText(c.meta, cx + 18, cardsY + 114);
      ctx.fillText(c.ant, cx + 18, cardsY + 134);

      // Mini gráfica de 8 escaneos
      this.drawMiniChart(ctx, cx + cardW - 170, cardsY + 48, 154, 90, c.key, c.target, '>=', c.color);

      // Status pill
      const stColor = c.status === 'ok' ? '#16b364' : (c.status === 'atencion' ? '#ffb020' : '#ff3b30');
      const stText = c.status === 'ok' ? 'EN META' : (c.status === 'atencion' ? 'ATENCIÓN' : 'CRÍTICO');
      this.drawRoundedRect(ctx, cx + 18, cardsY + 162, 100, 28, 6, 'rgba(255,255,255,0.05)', stColor, 1);
      ctx.fillStyle = stColor;
      ctx.font = '800 14px Figtree, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stText, cx + 18 + 50, cardsY + 181);
      ctx.textAlign = 'left';
    });

    // --- FICHAS DE FASE (A, B, C, D, E, T) ---
    const phaseY = 440;
    const phaseW = (W - 64 - 50) / 6;
    const phaseH = 100;
    const phaseKeys = ['A', 'B', 'C', 'D', 'E', 'T'];

    phaseKeys.forEach((pk, i) => {
      const p = CICD_PHASES[pk];
      const px = 32 + i * (phaseW + 10);
      this.drawRoundedRect(ctx, px, phaseY, phaseW, phaseH, 10, '#10151f', '#1d2533', 1);

      // Badge de letra
      this.drawRoundedRect(ctx, px + 12, phaseY + 14, 38, 38, 8, p.color, null);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 24px Figtree, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pk, px + 12 + 19, phaseY + 42);
      ctx.textAlign = 'left';

      // Tech Word
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 20px Figtree, sans-serif';
      ctx.fillText(p.techWord, px + 58, phaseY + 36);

      // Barra de estado de la fase
      const barY = phaseY + 68;
      const barW = phaseW - 24;
      const barH = 10;
      this.drawRoundedRect(ctx, px + 12, barY, barW, barH, 4, '#1b2330', null);

      // Colores de avance
      const phaseInds = CICD_INDICADORES_EJEMPLO.filter(item => item.fase === pk);
      const okCount = phaseInds.filter(item => item.estado === 'ok').length;
      const critCount = phaseInds.filter(item => item.estado === 'critico').length;
      const okW = phaseInds.length > 0 ? (okCount / phaseInds.length) * barW : barW;
      if (okW > 0) {
        this.drawRoundedRect(ctx, px + 12, barY, okW, barH, 4, p.color, null);
      }
      if (critCount > 0) {
        this.drawRoundedRect(ctx, px + 12 + barW - 14, barY, 14, barH, 4, '#ff3b30', null);
      }
    });

    // --- TABLA: QUÉ RESOLVER PRIMERO (INDICADORES FUERA DE META) ---
    const tableY = 560;
    const tableH = H - tableY - 32;
    this.drawRoundedRect(ctx, 32, tableY, W - 64, tableH, 14, '#0e1219', '#1e2634', 1);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px Figtree, sans-serif';
    ctx.fillText('ACCIONES PRIORITARIAS PARA MEJORAR EL PIPELINE (FUERA DE META)', 56, tableY + 44);

    ctx.fillStyle = '#8c9cb0';
    ctx.font = '600 16px Figtree, sans-serif';
    ctx.fillText('Ordenados por urgencia según catálogo de 63 prácticas LLMOps', 56, tableY + 68);

    // Cabecera de columnas
    const colY = tableY + 92;
    ctx.fillStyle = '#171f2b';
    ctx.fillRect(48, colY, W - 96, 36);
    ctx.fillStyle = '#8c9cb0';
    ctx.font = '700 16px Figtree, sans-serif';
    ctx.fillText('ID', 64, colY + 24);
    ctx.fillText('EST.', 110, colY + 24);
    ctx.fillText('INDICADOR', 170, colY + 24);
    ctx.fillText('VALOR ACTUAL', 450, colY + 24);
    ctx.fillText('META', 600, colY + 24);
    ctx.fillText('DECISIÓN', 720, colY + 24);
    ctx.fillText('QUÉ CAMBIAR EN EL PROYECTO', 850, colY + 24);
    ctx.fillText('ACCIÓN EN PIPELINE CI/CD', 1420, colY + 24);

    // Filas prioritarias fuera de meta
    const outOfMeta = CICD_INDICADORES_EJEMPLO
      .filter(i => i.estado !== 'ok')
      .sort((a, b) => a.prioridad - b.prioridad);

    outOfMeta.forEach((item, rIdx) => {
      const rowY = colY + 44 + rIdx * 56;
      ctx.fillStyle = rIdx % 2 === 0 ? '#111620' : '#141a25';
      ctx.fillRect(48, rowY - 8, W - 96, 52);

      // Pill estado
      const isCrit = item.estado === 'critico';
      const rowColor = isCrit ? '#ff4040' : '#ffb020';
      this.drawRoundedRect(ctx, 60, rowY + 2, 38, 28, 6, isCrit ? 'rgba(255, 64, 64, 0.2)' : 'rgba(255, 176, 32, 0.2)', rowColor, 1);
      ctx.fillStyle = rowColor;
      ctx.font = '800 15px Figtree, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.id, 79, rowY + 21);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#c5d1de';
      ctx.font = '700 16px Figtree, sans-serif';
      ctx.fillText(item.estacion, 122, rowY + 22);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 17px Figtree, sans-serif';
      ctx.fillText(item.indicador, 170, rowY + 22);

      ctx.fillStyle = rowColor;
      ctx.font = '800 18px Figtree, sans-serif';
      ctx.fillText(`${item.valor} ${item.unidad}`, 450, rowY + 22);

      ctx.fillStyle = '#8c9cb0';
      ctx.font = '600 16px Figtree, sans-serif';
      ctx.fillText(`${item.comparador} ${item.meta} ${item.unidad}`, 600, rowY + 22);

      ctx.fillStyle = isCrit ? '#ff5252' : '#ffc107';
      ctx.font = '700 16px Figtree, sans-serif';
      ctx.fillText(item.decision, 720, rowY + 22);

      ctx.fillStyle = '#e1e7f0';
      ctx.font = '500 15px Figtree, sans-serif';
      const rec = item.recomendacion.length > 56 ? item.recomendacion.slice(0, 53) + '...' : item.recomendacion;
      ctx.fillText(rec, 850, rowY + 22);

      ctx.fillStyle = '#8c9cb0';
      const act = item.accion_pipeline.length > 58 ? item.accion_pipeline.slice(0, 55) + '...' : item.accion_pipeline;
      ctx.fillText(act, 1420, rowY + 22);
    });

    this.texture.needsUpdate = true;
  }
}
