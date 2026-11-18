/**
 * ============================================================================
 * VARIANTES DE DISEÑO ARQUITECTÓNICO · OFICINA BACKEND & APIS
 * ============================================================================
 * Dos propuestas ejecutivas de superlujo inspiradas en la fotografía de referencia:
 *
 * 1. Propuesta 1 · «DevMinus» (`?concept=oficina-backend&diseno=devminus`)
 *    - Fiel a la foto de referencia, manteniendo el branding y acentos de DevMinus.
 *    - Paredes en paneles verticales greige cálido (#B5A595) con ranuras finas negras (#121212)
 *      y moldura de remate superior ondulado.
 *    - Paneles monolíticos de Ónix Ámbar retroiluminado (#D89A55, vetas #F2DCC0 y #7A4E2A)
 *      de piso a techo, actuando como fuente lumínica de ambiente cálido (2.700K - 3.000K).
 *    - Escritorios volados con cubierta crema ultra-delgada (#ECE4D8) apoyada sobre mueble de nogal (#6E4A30).
 *    - Sillas ejecutivas ergonómicas en cuero crema.
 *    - Zona de reunión con 2 butacas curvas en bouclé gris carbón (#3B3B3E) y mesa escultórica en bronce (#B08A52).
 *    - Lámparas colgantes lineales con escultura de alambre sobre cada isla.
 *    - Gran alfombra texturizada gris en dos tonos (#8D9095).
 *    - Estanterías empotradas con iluminación bajo repisas, jarrones cerámicos y objetos metálicos.
 *    - Rack de servidores tipo gabinete de alta gama en madera y cristal.
 *    - Puerta de migración humana ("Aprobar migraciones...") integrada con portal arquitectónico de bronce.
 *
 * 2. Propuesta 2 · «Noche y plata» (`?concept=oficina-backend&diseno=noche`)
 *    - Nueva identidad de lujo contemporáneo, más nocturna y tecnológica.
 *    - Paredes en paneles verticales azul noche (#1C2433) con ranuras en plata (#C9CED6).
 *    - Paneles monolíticos de Ónix Blanco / Perla retroiluminado (#E9ECEF, vetas plateadas #B8BEC6).
 *    - Luz neutra de alta fidelidad (3.500K - 4.000K) con acento institucional Azul Hielo (#6FA8DC).
 *    - Escritorios con cubierta de mármol gris piedra (#8E8A86) sobre mueble de nogal oscuro (#3E2A1E).
 *    - Sillas ejecutivas en cuero gris grafito (#2E3036).
 *    - Zona de reunión con butacas en terciopelo azul petróleo (#1F4E5F) y mesa con base de acero cepillado (#C9CED6).
 *    - Logo DM y acentos de HUD en plata y azul hielo.
 *
 * 3. Ambas propuestas:
 *    - Agentes vestidos como ingenieros de backend (suéter oscuro, audífonos over-ear).
 *    - Doble monitor por puesto con pantallas específicas para cada una de las 8 funciones.
 *    - Ventanal de piso a techo con persianas superiores y skyline panorámico.
 */

import * as THREE from 'three';

// ============================================================================
// 1. GENERADORES DE TEXTURAS PROCEDURALES EN ALTA RESOLUCIÓN (SIN ASSETS EXTERNOS)
// ============================================================================

/**
 * Genera textura translúcida de Ónix Ámbar retroiluminado (Propuesta DevMinus).
 */
export function createOnyxAmberTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Fondo ámbar cálido brillante
  const baseGrad = ctx.createLinearGradient(0, 0, 1024, 1024);
  baseGrad.addColorStop(0, '#EAA861');
  baseGrad.addColorStop(0.3, '#D89A55');
  baseGrad.addColorStop(0.7, '#C57E38');
  baseGrad.addColorStop(1, '#965624');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Manchas nebulosas de transluscencia de piedra volcánica
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 90 + Math.random() * 220;
    const g = ctx.createRadialGradient(x, y, 10, x, y, r);
    g.addColorStop(0, 'rgba(255, 235, 200, 0.45)');
    g.addColorStop(0.5, 'rgba(216, 154, 85, 0.25)');
    g.addColorStop(1, 'rgba(122, 78, 42, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);
  }

  // Vetas sinuosas oscuras de mineral (#7A4E2A)
  ctx.strokeStyle = 'rgba(122, 78, 42, 0.55)';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawVein = (x0, y0, len, angle, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    let cx = x0;
    let cy = y0;
    for (let s = 0; s < len; s++) {
      cx += Math.cos(angle) * 16 + (Math.random() - 0.5) * 22;
      cy += Math.sin(angle) * 16 + (Math.random() - 0.5) * 22;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  };

  drawVein(80, 50, 48, 0.72, 'rgba(122, 78, 42, 0.65)', 5);
  drawVein(280, 20, 52, 0.68, 'rgba(92, 54, 26, 0.55)', 4);
  drawVein(520, 400, 44, 0.75, 'rgba(122, 78, 42, 0.6)', 5.5);
  drawVein(100, 600, 50, 0.62, 'rgba(80, 44, 20, 0.7)', 6);

  // Vetas luminosas blanco-marfil (#F2DCC0)
  for (let i = 0; i < 6; i++) {
    drawVein(
      150 + i * 140,
      100 + (i % 2) * 200,
      40,
      0.7 + (Math.random() - 0.5) * 0.2,
      'rgba(242, 220, 192, 0.75)',
      3.5
    );
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Genera textura translúcida de Ónix Blanco / Perla retroiluminado (Propuesta Noche y Plata).
 */
export function createOnyxWhiteTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Fondo blanco perla suave
  const baseGrad = ctx.createLinearGradient(0, 0, 1024, 1024);
  baseGrad.addColorStop(0, '#FFFFFF');
  baseGrad.addColorStop(0.35, '#F1F3F5');
  baseGrad.addColorStop(0.7, '#E9ECEF');
  baseGrad.addColorStop(1, '#DEE2E6');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Nebulosa mineral translúcida
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 80 + Math.random() * 200;
    const g = ctx.createRadialGradient(x, y, 10, x, y, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
    g.addColorStop(0.6, 'rgba(206, 212, 218, 0.3)');
    g.addColorStop(1, 'rgba(173, 181, 189, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);
  }

  // Vetas plateadas / grafito (#B8BEC6 y #868E96)
  const drawVein = (x0, y0, len, angle, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    let cx = x0;
    let cy = y0;
    for (let s = 0; s < len; s++) {
      cx += Math.cos(angle) * 16 + (Math.random() - 0.5) * 20;
      cy += Math.sin(angle) * 16 + (Math.random() - 0.5) * 20;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  };

  drawVein(100, 40, 50, 0.68, 'rgba(184, 190, 198, 0.65)', 4.5);
  drawVein(320, 80, 46, 0.72, 'rgba(150, 160, 172, 0.55)', 3.8);
  drawVein(580, 320, 52, 0.66, 'rgba(184, 190, 198, 0.6)', 5.0);
  drawVein(140, 640, 48, 0.74, 'rgba(134, 142, 150, 0.65)', 4.2);

  // Destellos sutiles de cuarzo blanco puro
  for (let i = 0; i < 8; i++) {
    drawVein(
      180 + i * 110,
      80 + (i % 3) * 160,
      35,
      0.7,
      'rgba(255, 255, 255, 0.85)',
      2.5
    );
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Genera textura de paneles de pared verticales ranurados con acabado greige o azul noche.
 */
export function createWallSlatsTexture(isDevminus = true) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const baseColor = isDevminus ? '#B5A595' : '#1C2433';
  const grooveColor = isDevminus ? '#181512' : '#C9CED6';

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Ranuras verticales finas cada 32px
  const slatW = 32;
  const grooveW = isDevminus ? 3 : 2;

  for (let x = 0; x < 512; x += slatW) {
    ctx.fillStyle = grooveColor;
    ctx.fillRect(x, 0, grooveW, 512);

    // Sombra sutil y bisel para relieve tridimensional
    ctx.fillStyle = isDevminus ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + grooveW, 0, 2, 512);

    // Gradiente sutil entre listones
    const panelGrad = ctx.createLinearGradient(x + grooveW, 0, x + slatW, 0);
    panelGrad.addColorStop(0, 'rgba(255,255,255,0.04)');
    panelGrad.addColorStop(0.85, 'rgba(0,0,0,0.03)');
    panelGrad.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = panelGrad;
    ctx.fillRect(x + grooveW, 0, slatW - grooveW, 512);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Genera textura de madera de nogal noble (#6E4A30 / #3E2A1E) para cajoneras y muebles.
 */
export function createWalnutWoodTexture(isDevminus = true) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const baseCol = isDevminus ? '#6E4A30' : '#3E2A1E';
  const darkCol = isDevminus ? '#4D301C' : '#23160F';
  const lightCol = isDevminus ? '#885E40' : '#573D2C';

  ctx.fillStyle = baseCol;
  ctx.fillRect(0, 0, 512, 512);

  // Vetas longitudinales de nogal
  for (let y = 0; y < 512; y += 4) {
    const wave = Math.sin(y * 0.04) * 8 + Math.cos(y * 0.08) * 4;
    ctx.fillStyle = Math.random() > 0.4 ? darkCol : lightCol;
    ctx.globalAlpha = 0.28 + Math.random() * 0.22;
    ctx.fillRect(0, y + wave, 512, 2.5);
  }
  ctx.globalAlpha = 1.0;

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Genera textura de alfombra bouclé tejida en dos tonos (#8D9095 o gris frío).
 */
export function createCarpetTexture(isDevminus = true) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const colA = isDevminus ? '#8D9095' : '#454C59';
  const colB = isDevminus ? '#A3A6AC' : '#5C6473';
  const silverAccent = isDevminus ? '#75777D' : '#9AA3B2';

  ctx.fillStyle = colA;
  ctx.fillRect(0, 0, 512, 512);

  // Trama de puntos entrelazados (bouclé / loop pile)
  for (let x = 0; x < 512; x += 8) {
    for (let y = 0; y < 512; y += 8) {
      const shift = ((x / 8) % 2 === 0) ? 4 : 0;
      ctx.fillStyle = Math.random() > 0.45 ? colB : silverAccent;
      ctx.fillRect(x + shift, y, 4, 4);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// 2. RENDERIZADORES DE MONITORES DE ALTA FIDELIDAD PARA LOS 8 ROLES DE BACKEND
// ============================================================================

export function drawBackendScreenContent(ctx, roleKind, workState, timeVal, isDevminus = true) {
  const W = 256;
  const H = 160;

  ctx.fillStyle = isDevminus ? '#161413' : '#0F141C';
  ctx.fillRect(0, 0, W, H);

  // Barra de cabecera de ventana de IDE / consola
  const headerColor = isDevminus ? '#D89A55' : '#6FA8DC';
  ctx.fillStyle = headerColor;
  ctx.fillRect(0, 0, W, 8);

  // Botones de ventana (Mac / Unix style)
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(10, 3, 3, 3);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(16, 3, 3, 3);
  ctx.fillStyle = '#10B981';
  ctx.fillRect(22, 3, 3, 3);

  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'left';

  switch (roleKind) {
    case 'backend-analista': {
      // Diagnóstico del repositorio: rutas, servicios y esquema encontrados
      ctx.fillStyle = headerColor;
      ctx.fillText('SCANNER > AST REPO & SCHEMA', 34, 18);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('✓ Endpoints: 14 REST paths', 14, 34);
      ctx.fillText('✓ PostgreSQL: 8 tables / 12 idx', 14, 48);
      ctx.fillText('✓ Auth: JWT + RBAC guards', 14, 62);
      ctx.fillText('→ necesidades-backend.md: OK', 14, 76);

      // Mini mapa de estructura
      ctx.fillStyle = '#334155';
      ctx.fillRect(14, 88, 228, 48);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('/api/v1/transactions [POST]', 20, 102);
      ctx.fillText('/api/v1/ledger/{id}   [GET]', 20, 114);
      ctx.fillText('/api/v1/webhooks/pay  [POST]', 20, 126);

      // Estado inferior
      ctx.fillStyle = '#10B981';
      ctx.fillText('STATUS: DIAGNOSTICO COMPLETO (P1)', 14, 150);
      break;
    }

    case 'backend-lider': {
      // Plan y avance de los 13 pasos
      ctx.fillStyle = headerColor;
      ctx.fillText('ORCHESTRATOR > 13 PASOS OFICIALES', 34, 18);

      const steps = [
        '1. Diagnóstico ✓',
        '2. Preguntas DB ✓',
        '3. Puerta Juanse ✓',
        '4. Plan de Trabajo ✓',
        '5. Contrato OpenAPI ✓',
        '6. Servicios Dom (ACTIVO)'
      ];
      steps.forEach((st, idx) => {
        const isCurrent = idx === 5;
        ctx.fillStyle = isCurrent ? '#F59E0B' : '#94A3B8';
        ctx.fillText(st, 14, 34 + idx * 14);
      });

      // Barra de progreso
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(14, 126, 228, 8);
      ctx.fillStyle = headerColor;
      ctx.fillRect(14, 126, 120 + Math.sin(timeVal * 4) * 8, 8);

      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('BURNDOWN TOKENS: 210k / 560k', 14, 150);
      break;
    }

    case 'backend-openapi': {
      // Contrato de la API: endpoints con método, ruta y respuesta
      ctx.fillStyle = headerColor;
      ctx.fillText('OPENAPI 3.1 > CONTRATO VERIFICADO', 34, 18);

      // Bloques de métodos HTTP
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(14, 28, 36, 11);
      ctx.fillStyle = '#052E16';
      ctx.fillText('POST', 20, 37);

      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('/api/v1/orders/create', 56, 37);

      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(14, 46, 36, 11);
      ctx.fillStyle = '#082F49';
      ctx.fillText('GET', 24, 55);

      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('/api/v1/users/{uuid}', 56, 55);

      ctx.fillStyle = '#EAB308';
      ctx.fillRect(14, 64, 36, 11);
      ctx.fillStyle = '#422006';
      ctx.fillText('PUT', 24, 73);

      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('/api/v1/ledger/balance', 56, 73);

      // Esquema JSON Schema
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(14, 84, 228, 52);
      ctx.fillStyle = '#F472B6';
      ctx.fillText('Schema Response: 200 OK', 20, 98);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('{ id: UUID, status: "completed" }', 20, 112);
      ctx.fillStyle = '#A3E635';
      ctx.fillText('{ idempotency_key: string }', 20, 126);

      ctx.fillStyle = '#94A3B8';
      ctx.fillText('VERSION v1.2 · IDEMPOTENCIA STRICT', 14, 150);
      break;
    }

    case 'backend-servicios': {
      // Código de un endpoint y una terminal
      ctx.fillStyle = headerColor;
      ctx.fillText('DOMAIN SERVICE > TypeScript + Zod', 34, 18);

      ctx.fillStyle = '#A78BFA';
      ctx.fillText('export async function createOrder(', 14, 34);
      ctx.fillStyle = '#F472B6';
      ctx.fillText('  cmd: CreateOrderCommand', 14, 46);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('): Promise<OrderResult> {', 14, 58);
      ctx.fillStyle = '#94A3B8';
      ctx.fillText('  await db.transaction(async tx => {', 14, 70);
      ctx.fillStyle = '#34D399';
      ctx.fillText('    const order = await tx.insert();', 14, 82);
      ctx.fillStyle = '#94A3B8';
      ctx.fillText('  });', 14, 94);

      // Terminal inferior
      ctx.fillStyle = '#090D16';
      ctx.fillRect(14, 102, 228, 44);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('$ pnpm test:integration --filter orders', 18, 116);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('✓ Idempotency verified in 14ms', 18, 130);
      ctx.fillStyle = '#94A3B8';
      ctx.fillText('STATUS: CODIGO LIMPIO / CERO FUGAS', 18, 142);
      break;
    }

    case 'backend-db': {
      // Esquema de la base de datos y una migración
      ctx.fillStyle = headerColor;
      ctx.fillText('POSTGRESQL > SCHEMA & MIGRATION', 34, 18);

      ctx.fillStyle = '#F59E0B';
      ctx.fillText('-- Migration 20261118_ledger.sql', 14, 34);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('CREATE TABLE ledger_entries (', 14, 48);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),', 14, 60);
      ctx.fillText('  account_id UUID REFERENCES accounts(id),', 14, 72);
      ctx.fillText('  amount NUMERIC(18,4) NOT NULL,', 14, 84);
      ctx.fillText('  created_at TIMESTAMPTZ NOT NULL DEFAULT now()', 14, 96);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText(');', 14, 108);

      ctx.fillStyle = '#10B981';
      ctx.fillText('INDEX idx_ledger_acct ON (account_id, created_at);', 14, 124);

      ctx.fillStyle = '#F43F5E';
      ctx.fillText('PUERTA 2: MIGRACION NO DESTRUCTIVA (PASO 9)', 14, 150);
      break;
    }

    case 'backend-integraciones': {
      // Servicios externos, webhooks y sus respuestas
      ctx.fillStyle = headerColor;
      ctx.fillText('HTTP INTEGRATIONS > RESILIENT CLIENTS', 34, 18);

      ctx.fillStyle = '#38BDF8';
      ctx.fillText('Gateway: Stripe / PayU [CIRCUIT: CLOSED]', 14, 34);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('Latency: 42ms · Retry Policy: Exp Backoff', 14, 48);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('Webhook Signature: HMAC-SHA256 OK', 14, 62);

      // Gráfica de telemetría de red
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(14, 74, 228, 54);
      for (let bar = 0; bar < 18; bar++) {
        const h = 14 + Math.sin(timeVal * 6 + bar * 0.8) * 12 + ((bar * 7) % 18);
        ctx.fillStyle = bar === 12 ? '#EF4444' : '#38BDF8';
        ctx.fillRect(20 + bar * 12, 122 - h, 8, h);
      }

      ctx.fillStyle = '#A3E635';
      ctx.fillText('HEALTH: 99.98% SUCCESS RATE · 0 DROPS', 14, 150);
      break;
    }

    case 'backend-tests': {
      // Resultados de las pruebas en verde y en rojo
      ctx.fillStyle = headerColor;
      ctx.fillText('VITEST > SUITE CONTRACT & UNIT', 34, 18);

      ctx.fillStyle = '#22C55E';
      ctx.fillText('PASS  src/orders/orders.service.spec.ts', 14, 34);
      ctx.fillText('PASS  src/database/migrations.spec.ts', 14, 48);
      ctx.fillText('PASS  src/integrations/circuit.spec.ts', 14, 62);
      ctx.fillText('PASS  src/contracts/openapi-pact.spec.ts', 14, 76);
      ctx.fillText('PASS  src/auth/rbac-guards.spec.ts', 14, 90);

      // Resumen de resultados estilo terminal
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(14, 102, 228, 32);
      ctx.fillStyle = '#22C55E';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('✓ 44 passed (44 tests in 5 suites)', 22, 122);

      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText('COVERAGE: 94.2% LINES · 91.8% BRANCHES', 14, 150);
      break;
    }

    case 'backend-seguridad': {
      // Gráfica de latencia y hallazgos de seguridad
      ctx.fillStyle = headerColor;
      ctx.fillText('SECURITY AUDIT > OWASP & P99 LATENCY', 34, 18);

      ctx.fillStyle = '#10B981';
      ctx.fillText('✓ SQL Injection: 0 findings (Parameterized)', 14, 34);
      ctx.fillText('✓ Broken Auth: 0 findings (Strict JWT + Role)', 14, 48);
      ctx.fillText('✓ Rate Limiter: Redis Sliding Window 60r/m', 14, 62);

      // Curva de latencia P99
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(14, 74, 228, 54);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, 120);
      for (let px = 18; px < 236; px += 10) {
        const py = 120 - Math.sin((px - 18) * 0.03 + timeVal * 2) * 16 - (px > 180 ? 12 : 2);
        ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.fillText('P99: 18ms (SLA: < 50ms)', 140, 92);

      ctx.fillStyle = '#22C55E';
      ctx.fillText('AUDITORIA: APROBADA SIN DEVOLUCIONES', 14, 150);
      break;
    }

    // ========================================================================
    // ROLES ESPECÍFICOS DE QA & TESTING (OFICINA NOCHE Y PLATA)
    // ========================================================================
    case 'qa-lider': {
      ctx.fillStyle = '#6FA8DC';
      ctx.fillText('QA DASHBOARD > QUALITY GATES v1.0', 34, 18);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('STATUS: ALL SUITES PASSED ✓', 14, 34);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('• Cobertura Global: 98.4% (Threshold: 85%)', 14, 48);
      ctx.fillText('• Bloqueadores: 0 críticos / 0 altos', 14, 62);
      ctx.fillText('• Pruebas E2E + API + Carga: 248 ejecutadas', 14, 76);
      ctx.fillStyle = '#6FA8DC';
      ctx.fillText('RELEASE VERDICT: APROBADO PARA JUANSE', 14, 146);
      break;
    }

    case 'qa-playwright': {
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('PLAYWRIGHT RUNNER > E2E GRID', 34, 18);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('✓ Chromium: 48/48 passed (1.2s)', 14, 34);
      ctx.fillText('✓ Firefox: 48/48 passed (1.4s)', 14, 48);
      ctx.fillText('✓ WebKit: 46/46 passed (1.3s)', 14, 62);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('Regresión Visual: 0 pixel diffs', 14, 78);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(14, 94, 228, 20);
      ctx.fillStyle = '#0F172A';
      ctx.fillText('TOTAL: 142 TESTS PASSED (100%)', 24, 108);
      break;
    }

    case 'qa-api': {
      ctx.fillStyle = '#818CF8';
      ctx.fillText('PACT & OPENAPI > CONTRACT TESTS', 34, 18);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('Schema Validation: OpenAPI 3.1 YAML', 14, 34);
      ctx.fillText('HTTP 200/201 Status Codes: 48/48 OK', 14, 48);
      ctx.fillText('JSON Schema Payloads: 100% conformes', 14, 62);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('Mocks WireMock: 12 servicios aislados', 14, 78);
      ctx.fillStyle = '#818CF8';
      ctx.fillText('CONTRACT INTEGRITY: CERTIFIED', 14, 146);
      break;
    }

    case 'qa-k6': {
      ctx.fillStyle = '#F59E0B';
      ctx.fillText('k6 CLUSTER > STRESS & LOAD TEST', 34, 18);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('Target: 1.500 VUs / Ramp-up 10m', 14, 34);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('Requests/sec: 4.820 req/s | 0% errors', 14, 48);

      // Gráfica de curva de latencia p95 / p99
      ctx.fillStyle = '#080D14';
      ctx.fillRect(14, 58, 228, 54);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, 104);
      for (let px = 18; px < 236; px += 8) {
        const py = 104 - Math.sin((px - 18) * 0.04 + timeVal * 3) * 12 - (px > 170 ? 14 : 4);
        ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.fillText('p95: 18ms | p99: 28ms (SLA: <50ms)', 14, 128);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('THROUGHPUT STABLE: PASS', 14, 146);
      break;
    }

    case 'qa-seguridad': {
      ctx.fillStyle = '#EF4444';
      ctx.fillText('SEMGREP SAST > AUDITORIA SEGURIDAD', 34, 18);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('Ruleset: OWASP Top 10 + CWE-2026', 14, 34);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('Critical Vulnerabilities: 0', 14, 48);
      ctx.fillText('High Vulnerabilities: 0', 14, 62);
      ctx.fillText('Medium (Audit Warnings): 0', 14, 76);
      ctx.fillText('Dependency CVEs (Trivy): 0 clean', 14, 90);
      ctx.fillStyle = '#10B981';
      ctx.fillText('SECURITY STATUS: ZERO CRITICAL RISK', 14, 146);
      break;
    }

    case 'qa-a11y': {
      ctx.fillStyle = '#10B981';
      ctx.fillText('LIGHTHOUSE & AXE > ACCESIBILIDAD', 34, 18);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('WCAG 2.1 AA Compliance: 100%', 14, 34);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('• Color Contrast Ratio: ≥ 4.5:1 (Passed)', 14, 48);
      ctx.fillText('• Keyboard Traversal (Tab/Enter): OK', 14, 62);
      ctx.fillText('• Screen Reader Aria Labels: 100% OK', 14, 76);
      ctx.fillStyle = '#10B981';
      ctx.fillText('SCORE LIGHTHOUSE A11Y: 100 / 100', 14, 146);
      break;
    }

    case 'qa-regresion': {
      ctx.fillStyle = '#A855F7';
      ctx.fillText('STRYKER & JEST > REGRESION & MUTACION', 34, 18);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('Coverage: Lines 98.4% | Branch 96.2%', 14, 34);
      ctx.fillStyle = '#A855F7';
      ctx.fillText('Mutation Score: 92% (85 mutantes)', 14, 48);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('DB Migrations Rollback Test: OK', 14, 62);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('REGRESSION SUITE: 100% ROBUSTA', 14, 146);
      break;
    }

    case 'qa-gate': {
      ctx.fillStyle = '#EC4899';
      ctx.fillText('SONARQUBE > RELEASE GATE CERT', 34, 18);
      ctx.fillStyle = '#22C55E';
      ctx.fillText('QUALITY GATE STATUS: PASSED ✓', 14, 34);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText('• Bugs: 0 | Vulnerabilities: 0', 14, 48);
      ctx.fillText('• Security Hotspots: 100% revisados', 14, 62);
      ctx.fillText('• Technical Debt: 12 min (< 0.1%)', 14, 76);
      ctx.fillStyle = '#EC4899';
      ctx.fillText('CERTIFICADO EMITIDO PARA RELEASE', 14, 146);
      break;
    }

    default: {
      ctx.fillStyle = '#94A3B8';
      ctx.fillText('BACKEND SERVICE CONSOLE', 14, 34);
      break;
    }
  }
}

// ============================================================================
// 3. CONTROLADOR DE MONITORES DUALES Y TECLADOS MECÁNICOS
// ============================================================================

export class BackendDualMonitorsController {
  constructor(builder, isDevminus = true) {
    this.builder = builder;
    this.isDevminus = isDevminus;
    this.monitorsList = [];
    this.initDualMonitors();
  }

  initDualMonitors() {
    const builder = this.builder;
    const isDevminus = this.isDevminus;

    builder.personControllers.forEach((ctrl, personId) => {
      if (!ctrl.deskObj?.group) return;

      const agentData = (builder.data.specialists || []).find((s) => s.id === personId) ||
        (builder.data.leader?.id === personId ? builder.data.leader : null);

      const roleKind = agentData?.monitorKind || (agentData?.isLeader ? 'backend-lider' : 'backend-servicios');

      // Crear canvas y texturas para los 2 monitores
      const c1 = document.createElement('canvas');
      c1.width = 256;
      c1.height = 160;
      const ctx1 = c1.getContext('2d');
      const tex1 = new THREE.CanvasTexture(c1);
      tex1.colorSpace = THREE.SRGBColorSpace;

      const c2 = document.createElement('canvas');
      c2.width = 256;
      c2.height = 160;
      const ctx2 = c2.getContext('2d');
      const tex2 = new THREE.CanvasTexture(c2);
      tex2.colorSpace = THREE.SRGBColorSpace;

      // Monitor 1 (Izquierdo / Principal)
      drawBackendScreenContent(ctx1, roleKind, 'working', 0, isDevminus);
      tex1.needsUpdate = true;

      // Monitor 2 (Derecho / Auxiliar: Terminal o Métricas)
      const auxRole = roleKind === 'backend-tests' ? 'backend-seguridad' : 'backend-servicios';
      drawBackendScreenContent(ctx2, auxRole, 'working', 1.5, isDevminus);
      tex2.needsUpdate = true;

      // Eliminar el monitor simple previo si existiera
      const oldMonGrp = ctrl.deskObj.group.children.find((c) => c.isGroup && c.position.y > 0.6);
      if (oldMonGrp) {
        ctrl.deskObj.group.remove(oldMonGrp);
      }

      // Grupo del nuevo Setup Dual
      const dualGrp = new THREE.Group();
      dualGrp.position.set(0, 0.77, -0.16);

      const monFrameMat = new THREE.MeshStandardMaterial({
        color: isDevminus ? 0x1f1b18 : 0x181e28,
        metalness: isDevminus ? 0.6 : 0.85,
        roughness: 0.35
      });
      const standMat = new THREE.MeshStandardMaterial({
        color: isDevminus ? 0xb08a52 : 0xc9ced6, // Bronce vs Acero cepillado
        metalness: 0.9,
        roughness: 0.2
      });

      // Monitor Izquierdo
      const monL = new THREE.Group();
      monL.position.set(-0.36, 0.36, 0);
      monL.rotation.y = 0.16;
      const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.03), monFrameMat);
      const scrL = new THREE.Mesh(new THREE.PlaneGeometry(0.61, 0.37), new THREE.MeshBasicMaterial({ map: tex1 }));
      scrL.position.z = 0.018;
      monL.add(frameL);
      monL.add(scrL);
      dualGrp.add(monL);

      // Monitor Derecho
      const monR = new THREE.Group();
      monR.position.set(0.36, 0.36, 0);
      monR.rotation.y = -0.16;
      const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.03), monFrameMat);
      const scrR = new THREE.Mesh(new THREE.PlaneGeometry(0.61, 0.37), new THREE.MeshBasicMaterial({ map: tex2 }));
      scrR.position.z = 0.018;
      monR.add(frameR);
      monR.add(scrR);
      dualGrp.add(monR);

      // Soporte metálico ergonómico dual (Vesa arm)
      const baseArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.32, 12), standMat);
      baseArm.position.set(0, 0.16, -0.05);
      dualGrp.add(baseArm);

      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.03), standMat);
      crossBar.position.set(0, 0.32, -0.04);
      dualGrp.add(crossBar);

      // Teclado mecánico compacto y mouse ergonómico
      const kbdMat = new THREE.MeshStandardMaterial({
        color: isDevminus ? 0x2b2622 : 0x1f242d,
        roughness: 0.5
      });
      const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.14), kbdMat);
      keyboard.position.set(0, 0.01, 0.12);
      dualGrp.add(keyboard);

      // Teclas RGB sutiles
      const keyLed = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 0.10),
        new THREE.MeshBasicMaterial({ color: isDevminus ? 0xd89a55 : 0x6fa8dc, transparent: true, opacity: 0.3 })
      );
      keyLed.rotation.x = -Math.PI / 2;
      keyLed.position.set(0, 0.02, 0.12);
      dualGrp.add(keyLed);

      // Mousepad y mouse
      const pad = new THREE.Mesh(
        new THREE.PlaneGeometry(0.18, 0.22),
        new THREE.MeshStandardMaterial({ color: isDevminus ? 0x1b1816 : 0x15181f, roughness: 0.9 })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(0.32, 0.005, 0.12);
      dualGrp.add(pad);

      const mouse = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.028, 0.10),
        new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 })
      );
      mouse.position.set(0.32, 0.016, 0.12);
      dualGrp.add(mouse);

      // Lámpara de arquitecto articulada en escritorios de los extremos
      if (Math.abs(ctrl.deskObj.group.position.x) > 5.0) {
        const lamp = this.createArchitectLamp(isDevminus);
        lamp.position.set(-0.65, 0.01, -0.1);
        dualGrp.add(lamp);
      }

      ctrl.deskObj.group.add(dualGrp);

      this.monitorsList.push({
        ctx1,
        ctx2,
        tex1,
        tex2,
        roleKind,
        auxRole
      });
    });
  }

  createArchitectLamp(isDevminus) {
    const lampGrp = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({
      color: isDevminus ? 0x222222 : 0xc9ced6,
      metalness: 0.85,
      roughness: 0.3
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), metalMat);
    lampGrp.add(base);

    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 8), metalMat);
    arm1.position.set(0.04, 0.14, 0);
    arm1.rotation.z = -0.3;
    lampGrp.add(arm1);

    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), metalMat);
    arm2.position.set(0.12, 0.32, 0);
    arm2.rotation.z = 0.6;
    lampGrp.add(arm2);

    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.08, 12), metalMat);
    shade.position.set(0.22, 0.40, 0);
    shade.rotation.z = -1.2;
    lampGrp.add(shade);

    const lampLight = new THREE.PointLight(isDevminus ? 0xffdfba : 0xf1f5f9, 0.65, 2.5);
    lampLight.position.set(0.24, 0.38, 0);
    lampGrp.add(lampLight);

    return lampGrp;
  }

  update(elapsed) {
    this.monitorsList.forEach((item) => {
      drawBackendScreenContent(item.ctx1, item.roleKind, 'working', elapsed, this.isDevminus);
      item.tex1.needsUpdate = true;
    });
  }
}

// ============================================================================
// 3.B. LETRERO DEPARTAMENTAL SOBRE LAS PANTALLAS (PROPUESTA A Y PROPUESTA B)
// ============================================================================

/**
 * Obtiene el estado dinámico del flujo y los 8 agentes de backend para la telemetría del letrero.
 */
function getBackendSignTelemetry(builder) {
  const steps = builder.data?.orchestrationSteps || [];
  const activeIdx = builder.flowState?.activeStepIdx ?? 3;
  const curStep = steps[activeIdx % Math.max(1, steps.length)];
  const stepNum = curStep?.num ?? (activeIdx + 1);
  const totalSteps = steps.length || 13;
  const stepTitle = curStep?.title || curStep?.label || 'Arquitectura & Contratos';

  const specialists = builder.data?.specialists || [];
  const agentsState = specialists.map((sp) => {
    const ctrl = builder.personControllers?.get(sp.id);
    const status = ctrl?.currentStatus || (sp.id === curStep?.actor ? 'working' : 'waiting');
    return {
      id: sp.id,
      name: sp.displayName,
      chip: sp.chipLabel || sp.id.substring(0, 3).toUpperCase(),
      status
    };
  });

  return {
    stepNum,
    totalSteps,
    stepTitle,
    agentsState
  };
}

/**
 * Dibuja la textura en alta resolución para la Propuesta A: «Bronce y Ónix»
 * Letras corpóreas biseladas en bronce dorado con retroiluminación en halo cálido (2.800K)
 * sobre una franja de ónix ámbar translúcido.
 */
export function drawSignBronceOnyxCanvas(canvas, letreroData, isDevminus = true) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // 1. Fondo de la franja: textura de ónix ámbar con iluminación difusa suave
  const bgGrad = ctx.createLinearGradient(0, 0, W, 0);
  bgGrad.addColorStop(0, '#56351B');
  bgGrad.addColorStop(0.2, '#B2763D');
  bgGrad.addColorStop(0.5, '#E5A45E');
  bgGrad.addColorStop(0.8, '#A86A34');
  bgGrad.addColorStop(1, '#4A2C14');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Vetas orgánicas sutiles de la piedra ónix
  ctx.fillStyle = 'rgba(255, 238, 205, 0.14)';
  ctx.beginPath();
  ctx.ellipse(W * 0.48, H * 0.5, W * 0.45, H * 0.42, 0.05, 0, Math.PI * 2);
  ctx.fill();

  // 3. Bisel perimetral y marco en bronce satinado
  ctx.strokeStyle = '#B08A52';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, W - 24, H - 24);

  ctx.strokeStyle = 'rgba(255, 228, 160, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // 4. Retroiluminación en Halo cálido (2.700K - 3.000K) detrás del título
  const haloGrad = ctx.createRadialGradient(W * 0.5, H * 0.42, 80, W * 0.5, H * 0.42, 580);
  haloGrad.addColorStop(0, 'rgba(255, 200, 115, 0.95)');
  haloGrad.addColorStop(0.45, 'rgba(224, 154, 70, 0.65)');
  haloGrad.addColorStop(0.8, 'rgba(180, 105, 38, 0.25)');
  haloGrad.addColorStop(1, 'rgba(120, 60, 15, 0)');
  ctx.fillStyle = haloGrad;
  ctx.fillRect(40, 30, W - 80, H * 0.7);

  // 5. Título Principal en Letras Corpóreas de Bronce Dorado («BACKEND & APIs»)
  const mainTitle = (letreroData?.titulo || 'BACKEND & APIs').toUpperCase();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 106px "Unbounded", "Poppins", sans-serif';

  // Sombra proyectada profunda para separar las letras de la pared
  ctx.shadowColor = 'rgba(15, 10, 6, 0.92)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 10;

  // Relleno degradado metálico de bronce dorado con brillos
  const bronzeGrad = ctx.createLinearGradient(0, H * 0.18, 0, H * 0.65);
  bronzeGrad.addColorStop(0, '#FFF2D1'); // Brillo superior
  bronzeGrad.addColorStop(0.22, '#E8BE78');
  bronzeGrad.addColorStop(0.5, '#B08A52'); // Bronce corporativo
  bronzeGrad.addColorStop(0.78, '#825927');
  bronzeGrad.addColorStop(1, '#533411'); // Sombra de base
  ctx.fillStyle = bronzeGrad;
  ctx.fillText(mainTitle, W * 0.5, H * 0.42);

  // Quitar sombra para el perfilado nítido
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Filete de bisel superior dorado
  ctx.strokeStyle = 'rgba(255, 245, 215, 0.75)';
  ctx.lineWidth = 3;
  ctx.strokeText(mainTitle, W * 0.5, H * 0.42);

  // 6. Subtítulo Secundario en Bronce Oscuro / Negro Carbón
  const subTitle = (letreroData?.subtitulo || 'DevMinus · Departamento de Backend').toUpperCase();
  ctx.font = '700 28px "Poppins", "IBM Plex Sans", sans-serif';
  ctx.fillStyle = '#221812';
  ctx.fillText(subTitle, W * 0.5, H * 0.78);

  // Filetes laterales elegantes
  ctx.strokeStyle = '#B08A52';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const subWidth = ctx.measureText(subTitle).width;
  const lineStartLeft = Math.max(70, W * 0.5 - subWidth * 0.5 - 120);
  const lineEndLeft = W * 0.5 - subWidth * 0.5 - 28;
  const lineStartRight = W * 0.5 + subWidth * 0.5 + 28;
  const lineEndRight = Math.min(W - 70, W * 0.5 + subWidth * 0.5 + 120);
  ctx.moveTo(lineStartLeft, H * 0.78);
  ctx.lineTo(lineEndLeft, H * 0.78);
  ctx.moveTo(lineStartRight, H * 0.78);
  ctx.lineTo(lineEndRight, H * 0.78);
  ctx.stroke();

  // Puntos decorativos en bronce en los extremos de la línea
  ctx.fillStyle = '#E8BE78';
  ctx.beginPath();
  ctx.arc(lineEndLeft, H * 0.78, 4, 0, Math.PI * 2);
  ctx.arc(lineStartRight, H * 0.78, 4, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Dibuja la textura interactiva para la Propuesta B: «Luz Lineal»
 * Trazo continuo tipo neón ámbar/naranja, con barrido de luz procedural y tira inferior
 * conectada a la telemetría de pasos y agentes en tiempo real.
 */
export function drawSignLinearLightCanvas(canvas, letreroData, telemetry, elapsed = 0, isDevminus = true) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // 1. Chasis negro mate / carbón con remates arquitectónicos
  ctx.fillStyle = '#0F1218';
  ctx.fillRect(0, 0, W, H);

  // Micro-malla técnica horizontal de fondo
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  for (let y = 8; y < H; y += 8) {
    ctx.fillRect(10, y, W - 20, 1.5);
  }

  // 2. Barrido sutil de luz procedural que viaja horizontalmente cada ~4 segundos
  const sweepProgress = (elapsed * 0.25) % 1.25;
  const sweepX = (sweepProgress - 0.15) * W;
  const sweepGrad = ctx.createLinearGradient(sweepX - 220, 0, sweepX + 220, 0);
  sweepGrad.addColorStop(0, 'rgba(216, 154, 85, 0)');
  sweepGrad.addColorStop(0.5, 'rgba(255, 215, 140, 0.18)');
  sweepGrad.addColorStop(1, 'rgba(216, 154, 85, 0)');
  ctx.fillStyle = sweepGrad;
  ctx.fillRect(10, 10, W - 20, H - 20);

  // 3. Marco perimetral con remates de bronce en esquinas
  ctx.strokeStyle = '#282F3D';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  // Cantoneras de bronce satinado
  ctx.fillStyle = '#B08A52';
  const cSize = 24;
  ctx.fillRect(10, 10, cSize, 6);
  ctx.fillRect(10, 10, 6, cSize);
  ctx.fillRect(W - 10 - cSize, 10, cSize, 6);
  ctx.fillRect(W - 16, 10, 6, cSize);
  ctx.fillRect(10, H - 16, cSize, 6);
  ctx.fillRect(10, H - 10 - cSize, 6, cSize);
  ctx.fillRect(W - 10 - cSize, H - 16, cSize, 6);
  ctx.fillRect(W - 16, H - 10 - cSize, 6, cSize);

  // 4. Nombre escrito con luz continua tipo Neón («BACKEND & APIs»)
  const mainTitle = (letreroData?.titulo || 'BACKEND & APIs').toUpperCase();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 96px "Unbounded", "Poppins", sans-serif';

  // Capa 1: Resplandor difuso ambiental (bloom exterior)
  ctx.shadowColor = '#FF8E24';
  ctx.shadowBlur = 48;
  ctx.fillStyle = '#FF9D3B';
  ctx.fillText(mainTitle, W * 0.5, H * 0.38);

  // Capa 2: Halo medio concentrado
  ctx.shadowColor = '#FFAE52';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#FFE1A6';
  ctx.fillText(mainTitle, W * 0.5, H * 0.38);

  // Capa 3: Tubo central blanco cálido de máxima luminosidad
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#FFF8EE';
  ctx.fillText(mainTitle, W * 0.5, H * 0.38);

  // Trazo de tubo neón
  ctx.strokeStyle = '#FFBF75';
  ctx.lineWidth = 3;
  ctx.strokeText(mainTitle, W * 0.5, H * 0.38);

  // 5. Tira de Estado Inferior Interactiva (Conectada a los datos en vivo)
  const stripY = H * 0.68;
  const stripH = H * 0.28;

  // Base de la tira de estado en cristal ahumado
  ctx.fillStyle = 'rgba(16, 21, 30, 0.9)';
  ctx.fillRect(20, stripY, W - 40, stripH);
  ctx.strokeStyle = 'rgba(216, 154, 85, 0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, stripY, W - 40, stripH);

  // Lado Izquierdo: Paso actual del orquestador en vivo
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const midY = stripY + stripH * 0.5;

  // Pastilla del paso
  ctx.fillStyle = '#222B3A';
  ctx.beginPath();
  ctx.roundRect(38, midY - 22, 540, 44, 8);
  ctx.fill();
  ctx.strokeStyle = '#D89A55';
  ctx.lineWidth = 2;
  ctx.stroke();

  // LED indicador del paso
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(62, midY, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '700 20px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#F8FAFC';
  const stepText = `PASO ${telemetry.stepNum} DE ${telemetry.totalSteps} · ${telemetry.stepTitle.toUpperCase()}`;
  ctx.fillText(stepText.substring(0, 36), 84, midY);

  // Lado Derecho: 8 Nodos de Estado de los Agentes Backend
  const agentXStart = 620;
  const agentWidth = (W - agentXStart - 50) / 8;

  telemetry.agentsState.forEach((ag, idx) => {
    const ax = agentXStart + idx * agentWidth + agentWidth * 0.5;
    const isWorking = ag.status === 'working';
    const isDone = ag.status === 'done';

    // Punto LED del agente
    let dotColor = '#64748B'; // en espera
    if (isWorking) dotColor = '#10B981'; // trabajando
    else if (isDone) dotColor = '#A855F7'; // terminado

    // Pulso dinámico en el agente activo
    const pulseR = isWorking ? 6.5 + Math.sin(elapsed * 6.0 + idx) * 2.5 : 5.5;

    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(ax, midY - 10, pulseR, 0, Math.PI * 2);
    ctx.fill();

    if (isWorking) {
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Sigla del rol del agente
    ctx.textAlign = 'center';
    ctx.font = '600 13px "IBM Plex Mono", sans-serif';
    ctx.fillStyle = isWorking ? '#34D399' : '#94A3B8';
    ctx.fillText(ag.chip, ax, midY + 14);
  });
}

/**
 * Controlador para la animación, iluminación y ciclo de vida de los letreros departamentales.
 */
export class BackendDepartmentSignController {
  constructor(builder, signVariant, signMesh, signTex, signCanvas, letreroData, isDevminus = true) {
    this.builder = builder;
    this.signVariant = signVariant; // 'a' o 'b'
    this.signMesh = signMesh;
    this.signTex = signTex;
    this.signCanvas = signCanvas;
    this.letreroData = letreroData;
    this.isDevminus = isDevminus;
    this.lastDrawTime = -10;
    this.pointLights = [];
  }

  update(elapsed) {
    if (this.signVariant === 'b') {
      // Throttle de redibujo a ~20 FPS para mantener 55-60 FPS constantes
      if (elapsed - this.lastDrawTime >= 0.048) {
        this.lastDrawTime = elapsed;
        const telemetry = getBackendSignTelemetry(this.builder);
        drawSignLinearLightCanvas(this.signCanvas, this.letreroData, telemetry, elapsed, this.isDevminus);
        this.signTex.needsUpdate = true;
      }
    }
  }

  setTimeOfDay(preset) {
    if (!this.signMesh || !this.signMesh.material) return;
    const mat = this.signMesh.material;
    if (preset === 'night') {
      if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = 1.25;
      this.pointLights.forEach((pl) => (pl.intensity = 1.15));
    } else if (preset === 'sunset') {
      if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = 0.95;
      this.pointLights.forEach((pl) => (pl.intensity = 0.9));
    } else {
      // Mediodía
      if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = 0.72;
      this.pointLights.forEach((pl) => (pl.intensity = 0.7));
    }
  }

  dispose() {
    if (this.signTex) this.signTex.dispose();
    if (this.signMesh?.geometry) this.signMesh.geometry.dispose();
    if (this.signMesh?.material) {
      if (Array.isArray(this.signMesh.material)) {
        this.signMesh.material.forEach((m) => m.dispose());
      } else {
        this.signMesh.material.dispose();
      }
    }
  }
}

/**
 * Fabrica la arquitectura 3D del letrero departamental (Propuesta A o Propuesta B).
 */
export function createBackendDepartmentSign(builder, signVariant, isDevminus = true) {
  const signGroup = new THREE.Group();
  signGroup.name = `backend-department-sign-${signVariant}`;

  const letreroData = builder.data?.letrero || {
    titulo: 'BACKEND & APIs',
    subtitulo: 'DevMinus · Departamento de Backend'
  };

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xb08a52,
    roughness: 0.24,
    metalness: 0.88
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x141416,
    roughness: 0.42,
    metalness: 0.7
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x6e4a30,
    roughness: 0.48,
    metalness: 0.12
  });

  let signMesh = null;
  let controller = null;

  if (signVariant === 'a') {
    // ========================================================================
    // PROPUESTA A · «BRONCE Y ÓNIX»
    // Franja de ónix ámbar translúcido, letras corpóreas con relieve y halo cálido (2.800K)
    // ========================================================================
    drawSignBronceOnyxCanvas(canvas, letreroData, isDevminus);
    tex.needsUpdate = true;

    // 1. Placa posterior estructural de nogal americano
    const backplate = new THREE.Mesh(new THREE.BoxGeometry(18.6, 1.38, 0.1), walnutMat);
    backplate.position.set(0.5, 6.45, -10.28);
    backplate.castShadow = true;
    backplate.receiveShadow = true;
    signGroup.add(backplate);

    // 2. Marco exterior biselado en bronce satinado
    const frameRim = new THREE.Mesh(new THREE.BoxGeometry(18.72, 1.46, 0.06), bronzeMat);
    frameRim.position.set(0.5, 6.45, -10.25);
    signGroup.add(frameRim);

    // 3. Panel frontal con la textura de ónix, halo y tipografía corpórea
    const faceMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(0xd89a55),
      emissiveMap: tex,
      emissiveIntensity: 0.72,
      roughness: 0.28,
      metalness: 0.35
    });

    signMesh = new THREE.Mesh(new THREE.PlaneGeometry(18.5, 1.35), faceMat);
    signMesh.position.set(0.5, 6.45, -10.21);
    signGroup.add(signMesh);

    // 4. Elementos corpóreos 3D adicionales: filete en relieve de bronce
    const bottomBevel = new THREE.Mesh(new THREE.BoxGeometry(18.54, 0.05, 0.08), bronzeMat);
    bottomBevel.position.set(0.5, 5.76, -10.2);
    signGroup.add(bottomBevel);

    const topBevel = new THREE.Mesh(new THREE.BoxGeometry(18.54, 0.05, 0.08), bronzeMat);
    topBevel.position.set(0.5, 7.14, -10.2);
    signGroup.add(topBevel);

    // 5. Barra lineal de luz cálida superior (baño de luz 2.800K)
    const grazerLight = new THREE.PointLight(0xffdfba, 0.7, 6.5);
    grazerLight.position.set(0.5, 7.22, -10.05);
    signGroup.add(grazerLight);

    controller = new BackendDepartmentSignController(
      builder,
      'a',
      signMesh,
      tex,
      canvas,
      letreroData,
      isDevminus
    );
    controller.pointLights.push(grazerLight);
  } else if (signVariant === 'b') {
    // ========================================================================
    // PROPUESTA B · «LUZ LINEAL»
    // Luminaria suspendida del techo, trazo neón continuo y barra de estado con 8 agentes
    // ========================================================================
    const telemetry = getBackendSignTelemetry(builder);
    drawSignLinearLightCanvas(canvas, letreroData, telemetry, 0, isDevminus);
    tex.needsUpdate = true;

    // 1. Cables de suspensión vertical en acero negro desde riel de techo
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.9, roughness: 0.2 });
    const cableGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.85, 8);
    const collarGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.08, 12);

    [-6.8, -2.0, 2.8, 7.6].forEach((cx) => {
      const cable = new THREE.Mesh(cableGeo, cableMat);
      cable.position.set(cx, 7.05, -10.12);
      signGroup.add(cable);

      const collar = new THREE.Mesh(collarGeo, bronzeMat);
      collar.position.set(cx, 6.64, -10.12);
      signGroup.add(collar);
    });

    // 2. Chasis estructural suspendido en carbón anonizado
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(17.4, 1.28, 0.12), carbonMat);
    chassis.position.set(0.5, 6.4, -10.12);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    signGroup.add(chassis);

    // Remates laterales de bronce satinado
    [-8.7, 9.7].forEach((bx) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.32, 0.14), bronzeMat);
      cap.position.set(bx, 6.4, -10.12);
      signGroup.add(cap);
    });

    // 3. Panel frontal con emisión de luz continua tipo neón y telemetría
    const neonFaceMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(0xff9e2c),
      emissiveMap: tex,
      emissiveIntensity: 0.88,
      roughness: 0.32,
      metalness: 0.45
    });

    signMesh = new THREE.Mesh(new THREE.PlaneGeometry(17.3, 1.25), neonFaceMat);
    signMesh.position.set(0.5, 6.4, -10.05);
    signGroup.add(signMesh);

    // 4. Luz ambiental trasera proyectada en la pared
    const ambientNeonGlow = new THREE.PointLight(0xff9426, 0.82, 5.5);
    ambientNeonGlow.position.set(0.5, 6.4, -10.2);
    signGroup.add(ambientNeonGlow);

    controller = new BackendDepartmentSignController(
      builder,
      'b',
      signMesh,
      tex,
      canvas,
      letreroData,
      isDevminus
    );
    controller.pointLights.push(ambientNeonGlow);
  }

  return { signGroup, controller };
}

// ============================================================================
// 4. INSTALADOR MAESTRO DE VARIANTES DE BACKEND
// ============================================================================

export function applyBackendDesignVariant(builder, variantName, letreroVariant = null) {
  if (!builder || !builder.scene) return;

  const infra = builder.categoryGroups.infra;
  if (!infra) return;

  // 1. Limpiar decoraciones previas de variantes si existieran
  if (builder._backendVariantGroup) {
    builder.scene.remove(builder._backendVariantGroup);
    builder._backendVariantGroup = null;
  }
  if (builder._backendSignGroup) {
    builder.scene.remove(builder._backendSignGroup);
    builder._backendSignGroup = null;
  }
  if (builder._backendSignController) {
    builder._backendSignController.dispose();
    builder._backendSignController = null;
  }

  // Si no hay variante válida (o es base), se mantiene la maqueta original
  if (variantName !== 'devminus' && variantName !== 'noche') {
    if (builder.neonSignMesh) builder.neonSignMesh.visible = true;
    return;
  }

  const isDevminus = variantName === 'devminus';
  const hasLetrero = letreroVariant === 'a' || letreroVariant === 'b';
  const variantGroup = new THREE.Group();
  variantGroup.name = `backend-variant-${variantName}`;
  builder._backendVariantGroup = variantGroup;
  builder.scene.add(variantGroup);

  // Paleta de la propuesta
  const colors = isDevminus
    ? {
        wall: 0xb5a595,
        onyx: 0xd89a55,
        onyxEmissive: 0x9a5d24,
        wood: 0x6e4a30,
        deskCover: 0xece4d8,
        leatherChair: 0xece4d8,
        loungeFabric: 0x3b3b3e,
        metalAccent: 0xb08a52, // Bronce dorado
        carpet: 0x8d9095,
        ambientLightColor: 0xffe2c4
      }
    : {
        wall: 0x1c2433,
        onyx: 0xe9ecef,
        onyxEmissive: 0xb8bec6,
        wood: 0x3e2a1e,
        deskCover: 0x8e8a86,
        leatherChair: 0x2e3036,
        loungeFabric: 0x1f4e5f, // Terciopelo petróleo
        metalAccent: 0xc9ced6, // Acero cepillado / plata
        carpet: 0x5a606d,
        ambientLightColor: 0xd8e4f5
      };

  // --------------------------------------------------------------------------
  // A. PAREDES CON PANELES VERTICALES Y REMATE SUPERIOR ONDULADO
  // --------------------------------------------------------------------------
  const wallMat = new THREE.MeshStandardMaterial({
    map: createWallSlatsTexture(isDevminus),
    roughness: 0.65,
    metalness: isDevminus ? 0.05 : 0.2
  });

  // Revestir muros existentes
  infra.traverse((c) => {
    if (c.isMesh && (c.scale.x > 30 || c.scale.z > 18) && c.position.y > 2.0) {
      c.material = wallMat;
    }
  });

  // Remate superior ondulado (moldura escultórica en el borde superior de los muros)
  const corniceMat = new THREE.MeshStandardMaterial({
    color: colors.wood,
    roughness: 0.45,
    metalness: 0.15
  });
  const northCorniceY = hasLetrero ? 7.35 : 6.25;

  if (hasLetrero) {
    const upperWallSlat = new THREE.Mesh(new THREE.BoxGeometry(34.2, 1.15, 0.35), wallMat);
    upperWallSlat.position.set(0, 6.78, -10.45);
    variantGroup.add(upperWallSlat);
  }

  const corniceNorth = new THREE.Mesh(new THREE.BoxGeometry(34.2, 0.28, 0.45), corniceMat);
  corniceNorth.position.set(0, northCorniceY, -10.35);
  variantGroup.add(corniceNorth);

  const corniceEast = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 21.0), corniceMat);
  corniceEast.position.set(16.9, 6.25, 0);
  variantGroup.add(corniceEast);

  // --------------------------------------------------------------------------
  // B. PANELES DE PIEDRA RETROILUMINADA (ÓNIX ÁMBAR U ÓÓNIX BLANCO)
  // --------------------------------------------------------------------------
  const onyxTex = isDevminus ? createOnyxAmberTexture() : createOnyxWhiteTexture();
  const onyxMat = new THREE.MeshStandardMaterial({
    map: onyxTex,
    emissive: new THREE.Color(colors.onyx),
    emissiveMap: onyxTex,
    emissiveIntensity: isDevminus ? 0.72 : 0.65,
    roughness: 0.25,
    metalness: 0.05
  });

  const frameOnyxMat = new THREE.MeshStandardMaterial({
    color: colors.metalAccent,
    metalness: 0.92,
    roughness: 0.18
  });

  // 1. Paneles de Ónix Retroiluminado de piso a techo
  const createBacklitPanel = (x, y, z, w, h, rotY = 0) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(x, y, z);
    pGroup.rotation.y = rotY;

    // Placa de ónix
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), onyxMat);
    slab.position.set(0, h / 2, 0);
    pGroup.add(slab);

    // Marco perimetral fino en bronce o acero
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.14), frameOnyxMat);
    frame.position.set(0, h / 2, -0.02);
    pGroup.add(frame);

    // Luz trasera volumétrica que emana de la piedra
    const backLight = new THREE.PointLight(colors.onyx, isDevminus ? 1.6 : 1.4, 12.0);
    backLight.position.set(0, h / 2, 0.45);
    pGroup.add(backLight);

    return pGroup;
  };

  // Paneles de piso a techo protagonistas en muros perimetrales
  const northPanelH = hasLetrero ? 6.9 : 5.8;
  // Panel Norte-Oeste (flanqueando la pantalla gigante a la izquierda)
  variantGroup.add(createBacklitPanel(-11.8, 0.0, -10.15, 3.8, northPanelH, 0));

  // Panel Norte-Este (flanqueando la pantalla de agentes a la derecha)
  variantGroup.add(createBacklitPanel(12.2, 0.0, -10.15, 3.8, northPanelH, 0));

  // Panel Muro Este (presidiendo el lounge de reunión)
  variantGroup.add(createBacklitPanel(16.72, 0.0, -2.4, 4.6, 5.8, -Math.PI / 2));

  // Panel Escultórico de Ónix tras Juanse: Credenza baja monumental y dos tótems laterales
  // Credenza ejecutiva de ónix retroiluminado tras el puesto de Juanse (altura 1.15m, no obstruye la cámara general)
  const credenzaJuanse = new THREE.Group();
  credenzaJuanse.position.set(0.0, 0.0, 8.2);

  const credSlab = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.95, 0.65), onyxMat);
  credSlab.position.set(0, 0.48, 0);
  credenzaJuanse.add(credSlab);

  const credFrame = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.05, 0.72), frameOnyxMat);
  credFrame.position.set(0, 0.52, -0.02);
  credenzaJuanse.add(credFrame);

  const credLight = new THREE.PointLight(colors.onyx, isDevminus ? 1.8 : 1.5, 6.5);
  credLight.position.set(0, 0.6, -0.3);
  credenzaJuanse.add(credLight);

  variantGroup.add(credenzaJuanse);

  // Columnas monumentales de ónix en las esquinas posteriores (Sur-Oeste y Sur-Este)
  variantGroup.add(createBacklitPanel(-13.8, 0.0, 9.8, 2.8, 5.8, Math.PI));
  variantGroup.add(createBacklitPanel(13.8, 0.0, 9.8, 2.8, 5.8, Math.PI));

  // --------------------------------------------------------------------------
  // C. ALFOMBRAS TEXTURIZADAS DE TEJIDO EN DOS TONOS
  // --------------------------------------------------------------------------
  const carpetMat = new THREE.MeshStandardMaterial({
    map: createCarpetTexture(isDevminus),
    roughness: 0.92,
    metalness: 0.02
  });

  // Alfombra central bajo Juanse y Líder
  const rugCentral = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.02, 10.4), carpetMat);
  rugCentral.position.set(0.0, 0.015, 3.2);
  rugCentral.receiveShadow = true;
  variantGroup.add(rugCentral);

  // Alfombra ala Oeste (Construcción: Servicios y Persistencia)
  const rugWest = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.02, 6.2), carpetMat);
  rugWest.position.set(-6.2, 0.015, -1.8);
  rugWest.receiveShadow = true;
  variantGroup.add(rugWest);

  // Alfombra ala Este (Calidad e Integraciones)
  const rugEast = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.02, 6.2), carpetMat);
  rugEast.position.set(6.2, 0.015, -1.8);
  rugEast.receiveShadow = true;
  variantGroup.add(rugEast);

  // --------------------------------------------------------------------------
  // D. ESCRITORIOS VOLADOS CON MUEBLE DE NOGAL Y SILLAS EJECUTIVAS
  // --------------------------------------------------------------------------
  const woodMat = new THREE.MeshStandardMaterial({
    map: createWalnutWoodTexture(isDevminus),
    roughness: 0.42,
    metalness: 0.08
  });

  const deskCoverMat = new THREE.MeshStandardMaterial({
    color: colors.deskCover,
    roughness: isDevminus ? 0.35 : 0.22,
    metalness: isDevminus ? 0.04 : 0.12
  });

  const chairLeatherMat = new THREE.MeshStandardMaterial({
    color: colors.leatherChair,
    roughness: 0.38,
    metalness: 0.05
  });

  builder.personControllers.forEach((ctrl) => {
    if (ctrl.deskObj?.group) {
      ctrl.deskObj.group.traverse((child) => {
        if (child.isMesh) {
          // Cubierta del escritorio
          if (child.geometry?.type === 'BoxGeometry' && child.scale?.y < 0.2) {
            child.material = deskCoverMat;
            child.scale.y = 0.05; // Cubierta muy delgada flotante

            // Agregar mueble de cajones de nogal en el extremo derecho
            const drawerUnit = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.68, 0.72), woodMat);
            drawerUnit.position.set(0.68, -0.34, 0);
            drawerUnit.castShadow = true;
            child.add(drawerUnit);

            // Tiradores metálicos de los cajones
            [-0.15, 0.0, 0.15].forEach((dy) => {
              const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.02), frameOnyxMat);
              handle.position.set(0.68, -0.34 + dy, 0.37);
              child.add(handle);
            });
          }
          // Patas metálicas minimalistas
          if (child.geometry?.type === 'CylinderGeometry') {
            child.material = frameOnyxMat;
          }
        }
      });
    }

    // Silla ejecutiva en cuero con respaldo alto ergonómico
    if (ctrl.upperBody && !ctrl.isLeader && !ctrl.isBrain) {
      // Vestir al agente con ropa de ingeniero de backend (suéter oscuro de lujo)
      ctrl.upperBody.traverse((part) => {
        if (part.isMesh && part.material) {
          part.material = new THREE.MeshStandardMaterial({
            color: isDevminus ? 0x1f242d : 0x141820,
            roughness: 0.85
          });
        }
      });

      // Audífonos over-ear de ingeniería en algunos puestos
      const posX = ctrl.root?.position?.x ?? ctrl.deskObj?.group?.position?.x ?? 0;
      if (Math.abs(posX) > 3.0 && ctrl.headGroup) {
        const headphoneMat = new THREE.MeshStandardMaterial({
          color: colors.metalAccent,
          metalness: 0.88,
          roughness: 0.25
        });
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 8, 16, Math.PI), headphoneMat);
        arc.position.set(0, 0.42, 0);
        arc.rotation.z = Math.PI;
        ctrl.headGroup.add(arc);

        [-0.14, 0.14].forEach((hx) => {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 12), headphoneMat);
          cup.position.set(hx, 0.42, 0);
          cup.rotation.z = Math.PI / 2;
          ctrl.headGroup.add(cup);
        });
      }
    }
  });

  // --------------------------------------------------------------------------
  // E. LÁMPARAS COLGANTES LINEALES CON ESCULTURA DE ALAMBRE
  // --------------------------------------------------------------------------
  const linearLampMat = new THREE.MeshStandardMaterial({
    color: isDevminus ? 0x181512 : 0x1a222e,
    metalness: 0.85,
    roughness: 0.3
  });
  const wireMat = new THREE.MeshStandardMaterial({
    color: colors.metalAccent,
    metalness: 0.95,
    roughness: 0.15
  });

  const createLinearChandelier = (lx, lz) => {
    const lampG = new THREE.Group();
    lampG.position.set(lx, 4.2, lz);

    // Barra lineal horizontal
    const bar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.06, 0.06), linearLampMat);
    lampG.add(bar);

    // Difusor LED continuo
    const ledDiff = new THREE.Mesh(
      new THREE.BoxGeometry(4.7, 0.02, 0.04),
      new THREE.MeshBasicMaterial({ color: isDevminus ? 0xffdfba : 0xf1f5f9 })
    );
    ledDiff.position.set(0, -0.04, 0);
    lampG.add(ledDiff);

    // Pieza escultórica de alambre metálico entrelazado
    const wireSculpture = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.014, 8, 24),
      wireMat
    );
    wireSculpture.position.set(0, 0.12, 0);
    wireSculpture.rotation.x = Math.PI / 3;
    lampG.add(wireSculpture);

    // Cables tensores al techo
    [-2.0, 2.0].forEach((cx) => {
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 1.8, 6),
        linearLampMat
      );
      cable.position.set(cx, 0.9, 0);
      lampG.add(cable);
    });

    // Luz de área / puntual cálida hacia los escritorios
    const areaLight = new THREE.PointLight(isDevminus ? 0xffdfba : 0xf1f5f9, 1.1, 7.5);
    areaLight.position.set(0, -0.2, 0);
    lampG.add(areaLight);

    return lampG;
  };

  // Una lámpara sobre cada grupo de escritorios
  variantGroup.add(createLinearChandelier(-6.0, 1.0));
  variantGroup.add(createLinearChandelier(6.0, 1.0));
  variantGroup.add(createLinearChandelier(-3.0, -4.6));
  variantGroup.add(createLinearChandelier(3.0, -4.6));

  // --------------------------------------------------------------------------
  // F. ZONA DE REUNIÓN (LOUNGE EJECUTIVO)
  // --------------------------------------------------------------------------
  const loungeGroup = new THREE.Group();
  loungeGroup.position.set(12.8, 0.0, 4.2);

  const loungeMat = new THREE.MeshStandardMaterial({
    color: colors.loungeFabric,
    roughness: isDevminus ? 0.88 : 0.65, // Bouclé vs Terciopelo
    metalness: 0.05
  });

  // Dos butacas curvas con base giratoria de 4 patas
  const createCurvedArmchair = (ax, az, rotY) => {
    const chair = new THREE.Group();
    chair.position.set(ax, 0, az);
    chair.rotation.y = rotY;

    // Asiento curvo
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.44, 0.18, 24), loungeMat);
    seat.position.set(0, 0.38, 0);
    chair.add(seat);

    // Respaldo curvo envolvente
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.48, 0.52, 24, 1, true, -Math.PI / 2, Math.PI), loungeMat);
    back.position.set(0, 0.64, 0.08);
    chair.add(back);

    // Cojín lumbar
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.12), loungeMat);
    cushion.position.set(0, 0.54, 0.22);
    chair.add(cushion);

    // Base giratoria de 4 patas metálicas
    const baseCol = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 12), frameOnyxMat);
    baseCol.position.set(0, 0.15, 0);
    chair.add(baseCol);

    for (let leg = 0; leg < 4; leg++) {
      const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.34), frameOnyxMat);
      legMesh.position.set(0, 0.04, 0.16);
      legMesh.rotation.y = (leg * Math.PI) / 2;
      chair.add(legMesh);
    }

    return chair;
  };

  loungeGroup.add(createCurvedArmchair(-1.1, 0, Math.PI / 3));
  loungeGroup.add(createCurvedArmchair(1.1, 0, -Math.PI / 3));

  // Mesa auxiliar escultórica con base metálica curva
  const tableBase = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.06, 12, 24, Math.PI),
    frameOnyxMat
  );
  tableBase.position.set(0, 0.28, 0);
  tableBase.rotation.x = Math.PI / 2;
  loungeGroup.add(tableBase);

  const tableTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.03, 32),
    deskCoverMat
  );
  tableTop.position.set(0, 0.48, 0);
  loungeGroup.add(tableTop);

  // Florero con flores secas sobre la mesa
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.06, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.2 })
  );
  vase.position.set(0, 0.58, 0);
  loungeGroup.add(vase);

  const twigMat = new THREE.MeshBasicMaterial({ color: 0xb59a7a });
  for (let tw = 0; tw < 3; tw++) {
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.24, 4), twigMat);
    twig.position.set((tw - 1) * 0.02, 0.74, 0);
    twig.rotation.z = (tw - 1) * 0.25;
    loungeGroup.add(twig);
  }

  variantGroup.add(loungeGroup);

  // --------------------------------------------------------------------------
  // G. ESTANTERÍAS EMPOTRADAS CON LUZ BAJO CADA REPISA
  // --------------------------------------------------------------------------
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(16.74, 0, 1.2);
  shelfGroup.rotation.y = -Math.PI / 2;

  const shelfMat = new THREE.MeshStandardMaterial({
    map: createWalnutWoodTexture(isDevminus),
    roughness: 0.45,
    metalness: 0.08
  });

  // Estructura vertical empotrada
  const shelfBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.8, 0.42), shelfMat);
  shelfBody.position.set(0, 2.5, 0);
  shelfGroup.add(shelfBody);

  // 4 repisas con tira de luz LED oculta en el borde inferior
  for (let s = 0; s < 4; s++) {
    const sy = 1.0 + s * 1.1;

    // Tira de luz LED bajo repisa
    const underLight = new THREE.PointLight(isDevminus ? 0xffdfba : 0xf1f5f9, 0.55, 2.2);
    underLight.position.set(0, sy - 0.05, 0.18);
    shelfGroup.add(underLight);

    // Libros y esculturas metálicas decorativas
    for (let b = 0; b < 4; b++) {
      const bookMat = new THREE.MeshStandardMaterial({
        color: b % 2 === 0 ? colors.wood : (isDevminus ? 0x2b2b2b : 0x1f4e5f),
        roughness: 0.6
      });
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.20), bookMat);
      book.position.set(-0.8 + s * 0.15 + b * 0.08, sy + 0.14, 0.08);
      shelfGroup.add(book);
    }

    // Escultura geométrica metálica
    const sculp = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.09),
      frameOnyxMat
    );
    sculp.position.set(0.65, sy + 0.12, 0.08);
    shelfGroup.add(sculp);
  }

  variantGroup.add(shelfGroup);

  // --------------------------------------------------------------------------
  // H. RACK DE SERVIDORES DE GAMA ALTA (GABINETE NOGAL & VIDRIO)
  // --------------------------------------------------------------------------
  // Ocultar racks industriales estándar previos
  infra.traverse((c) => {
    if (c.isMesh && (c.material === builder.mats.serverRack || c === builder.serverLedInstanced)) {
      c.visible = false;
    }
  });

  const cabinetGroup = new THREE.Group();
  cabinetGroup.position.set(-13.6, 0, -9.0);

  // Mueble de nogal exterior
  const cabFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 0.95), shelfMat);
  cabFrame.position.set(0, 1.6, 0);
  cabinetGroup.add(cabFrame);

  // Puertas de vidrio ahumado transparente
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isDevminus ? 0x1a120c : 0x0f172a,
    transmission: 0.85,
    opacity: 0.35,
    transparent: true,
    roughness: 0.08,
    metalness: 0.1
  });
  const glassDoors = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.9, 0.04), glassMat);
  glassDoors.position.set(0, 1.6, 0.49);
  cabinetGroup.add(glassDoors);

  // Servidores internos iluminados con tiras de estado
  for (let srv = 0; srv < 5; srv++) {
    const srvMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.1, 0.42, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x111620, roughness: 0.3 })
    );
    srvMesh.position.set(0, 0.5 + srv * 0.56, 0.05);
    cabinetGroup.add(srvMesh);

    // LEDs frontales
    const ledMat = new THREE.MeshBasicMaterial({ color: isDevminus ? 0xd89a55 : 0x6fa8dc });
    for (let ld = 0; ld < 8; ld++) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.01), ledMat);
      led.position.set(-1.2 + ld * 0.32, 0.5 + srv * 0.56, 0.43);
      cabinetGroup.add(led);
    }
  }

  // Luz interna de gabinete
  const cabLight = new THREE.PointLight(colors.onyx, 0.85, 4.0);
  cabLight.position.set(0, 1.8, 0.35);
  cabinetGroup.add(cabLight);

  variantGroup.add(cabinetGroup);

  // --------------------------------------------------------------------------
  // I. PUERTA DEL MEDIO («Aprobar migraciones que borran o cambian datos»)
  // --------------------------------------------------------------------------
  const gatePortalGroup = new THREE.Group();
  gatePortalGroup.position.set(0.0, 0.0, 1.0);

  // Portal de paso escultórico arquitectónico entre Zona Construir y Zona Revisar
  const portalFrameMat = new THREE.MeshStandardMaterial({
    color: colors.metalAccent,
    metalness: 0.92,
    roughness: 0.18
  });

  const pColL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 0.18), portalFrameMat);
  pColL.position.set(-2.4, 1.9, 0);
  gatePortalGroup.add(pColL);

  const pColR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 0.18), portalFrameMat);
  pColR.position.set(2.4, 1.9, 0);
  gatePortalGroup.add(pColR);

  const pHeader = new THREE.Mesh(new THREE.BoxGeometry(4.98, 0.28, 0.22), portalFrameMat);
  pHeader.position.set(0, 3.75, 0);
  gatePortalGroup.add(pHeader);

  // Letrero luminoso del portal
  const gateSignCanvas = document.createElement('canvas');
  gateSignCanvas.width = 512;
  gateSignCanvas.height = 96;
  const gctx = gateSignCanvas.getContext('2d');
  gctx.fillStyle = isDevminus ? '#18120C' : '#0B132B';
  gctx.fillRect(0, 0, 512, 96);
  gctx.strokeStyle = colors.metalAccent;
  gctx.lineWidth = 3;
  gctx.strokeRect(6, 6, 500, 84);
  gctx.fillStyle = '#FFFFFF';
  gctx.font = 'bold 26px "JetBrains Mono", monospace';
  gctx.textAlign = 'center';
  gctx.textBaseline = 'middle';
  gctx.fillText('PUERTA 2 · APROBAR MIGRACIONES (P9)', 256, 50);

  const gateSignTex = new THREE.CanvasTexture(gateSignCanvas);
  gateSignTex.colorSpace = THREE.SRGBColorSpace;
  const gateSignMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 0.68),
    new THREE.MeshBasicMaterial({ map: gateSignTex, side: THREE.DoubleSide })
  );
  gateSignMesh.position.set(0, 3.32, 0);
  gatePortalGroup.add(gateSignMesh);

  variantGroup.add(gatePortalGroup);

  // --------------------------------------------------------------------------
  // J. VENTANAL DE PISO A TECHO CON PERSIANAS SUPERIORES
  // --------------------------------------------------------------------------
  // Ocultar paneles estándar de ventana previa
  infra.children.forEach((c) => {
    if (c.isMesh && Math.abs(c.position.x - (-16.8)) < 0.25 && Math.abs(c.position.y - 3.2) < 0.8) {
      c.visible = false;
    }
  });

  const windowGroup = new THREE.Group();
  windowGroup.position.set(-16.76, 0, 0);
  windowGroup.rotation.y = Math.PI / 2;

  // Gran marco perimetral
  const winW = 16.6;
  const winH = 5.6;

  // Vidrio ultra-clear
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(winW, winH),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.95,
      opacity: 0.18,
      transparent: true,
      roughness: 0.05,
      reflectivity: 0.4
    })
  );
  winGlass.position.set(0, 3.2, 0.02);
  windowGroup.add(winGlass);

  // Persianas venecianas horizontales de lujo en la parte alta (los primeros 1.4m)
  const blindMat = new THREE.MeshStandardMaterial({
    color: colors.deskCover,
    roughness: 0.4
  });
  for (let bld = 0; bld < 16; bld++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.045, 0.08), blindMat);
    slat.position.set(0, 5.8 - bld * 0.09, 0.04);
    slat.rotation.x = 0.25;
    windowGroup.add(slat);
  }

  // 4 parteluces verticales
  [-5.5, -2.75, 0.0, 2.75, 5.5].forEach((pz) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, winH, 0.12), frameOnyxMat);
    mullion.position.set(pz, 3.2, 0.03);
    windowGroup.add(mullion);
  });

  variantGroup.add(windowGroup);

  // --------------------------------------------------------------------------
  // K. SETUP DE MONITORES DUALES PARA LOS 8 ROLES
  // --------------------------------------------------------------------------
  const dualMonitorsController = new BackendDualMonitorsController(builder, isDevminus);
  builder._backendDualMonitorsController = dualMonitorsController;

  // --------------------------------------------------------------------------
  // L. LETRERO DEPARTAMENTAL («BRONCE Y ÓNIX» O «LUZ LINEAL»)
  // --------------------------------------------------------------------------
  if (hasLetrero) {
    const { signGroup, controller: signCtrl } = createBackendDepartmentSign(
      builder,
      letreroVariant,
      isDevminus
    );
    variantGroup.add(signGroup);
    builder._backendSignGroup = signGroup;
    builder._backendSignController = signCtrl;

    // Ocultar el letrerito antiguo redundante sobre la pantalla de agentes
    if (builder.neonSignMesh) {
      builder.neonSignMesh.visible = false;
    }
  } else {
    if (builder.neonSignMesh) {
      builder.neonSignMesh.visible = true;
    }
  }

  builder._backendVariantController = {
    isDevminus,
    update: (elapsed) => {
      dualMonitorsController.update(elapsed);
      if (builder._backendSignController) {
        builder._backendSignController.update(elapsed);
      }
    },
    setTimeOfDay: (preset) => {
      if (preset === 'night') {
        onyxMat.emissiveIntensity = isDevminus ? 1.05 : 0.95;
      } else if (preset === 'sunset') {
        onyxMat.emissiveIntensity = isDevminus ? 0.82 : 0.75;
      } else {
        onyxMat.emissiveIntensity = isDevminus ? 0.58 : 0.52;
      }
      if (builder._backendSignController) {
        builder._backendSignController.setTimeOfDay(preset);
      }
    }
  };

  // Notificar actualización de mapas de sombra
  if (builder.renderer?.shadowMap) {
    builder.renderer.shadowMap.needsUpdate = true;
  }
}
