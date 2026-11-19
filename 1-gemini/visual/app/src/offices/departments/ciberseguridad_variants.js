/**
 * ============================================================================
 * VARIANTES ARQUITECTÓNICAS DE SUPERLUJO · OFICINA DE CIBERSEGURIDAD (P51–P56)
 * ============================================================================
 * Dos propuestas completamente diferentes entre sí, con nivel de fotografía
 * de arquitectura HD y acabados nobles:
 *
 * 1. Propuesta 1 · «Galería» (`?concept=oficina-ciberseguridad&diseno=galeria` o por defecto)
 *    - Fiel a la fotografía de referencia:
 *      * Pasillo largo y simétrico con perspectiva de un punto de fuga.
 *      * Sala de juntas de vidrio a la izquierda (incident response room) con murete de piedra,
 *        mesa blanca, sillas de aluminio pulido y ventanal panorámico a Dubái de día.
 *      * Pared derecha en piedra caliza con rayado horizontal muy fino y luz indirecta
 *        continua arriba que baña la pared hacia abajo (cove wash light).
 *      * Mueble flotante bajo en roble encalado con tira de luz debajo que ilumina el piso.
 *      * Obra de arte abstracta textil en marco delgado de madera natural separada del muro.
 *      * Orquídeas blancas (phalaenopsis) en maceta de cerámica moteada blanca y negra.
 *      * Techo con franja central de madera teca miel y cielo raso escalonado blanco a los lados
 *        con luminarias cuadradas empotradas.
 *      * Alfombra crema con franjas de piedra y perfil metálico oscuro que refuerza la perspectiva.
 *      * Puerta con dos jambas verticales al fondo que da paso a los 8 puestos y al Líder.
 *
 * 2. Propuesta 2 · «Bóveda» (`?concept=oficina-ciberseguridad&diseno=boveda`)
 *    - Planta circular / anillo de noche:
 *      * Núcleo central cilíndrico de vidrio ahumado (sala de respuesta a incidentes)
 *        con mesa redonda negra y pantalla curva 180°.
 *      * 8 puestos en anillo alrededor del núcleo en dos arcos, mirando al centro.
 *      * Puesto del Líder en estrado bajo detrás del núcleo, con escritorio monolítico.
 *      * Muro curvo perimetral con pantallas continuas de ciberdefensa y paneles de bronce ahumado.
 *      * Portal de bóveda con puerta pivotante de acero cepillado.
 *      * Techo en anillos concéntricos con ranuras de luz circulares y óculo central.
 *      * Piso de piedra negra pulida con reflejo de pantallas y troneras verticales a Dubái nocturno.
 *      * Luz fría (4.500K) y acentos rojos de seguridad (#ef4444).
 */

import * as THREE from 'three';

// ============================================================================
// GENERADORES DE TEXTURAS PROCEDURALES EN ALTA RESOLUCIÓN (HD)
// ============================================================================

/**
 * Textura de madera teca/sapelli miel anaranjado para la franja central del techo (Galería).
 */
export function createTeakCeilingTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Base miel anaranjado (#B8652F)
  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#B8652F');
  grad.addColorStop(0.3, '#CF8048');
  grad.addColorStop(0.7, '#9A4E22');
  grad.addColorStop(1, '#B8652F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Vetas longitudinales rectas y finas (efecto chapa teca fina)
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * 1024;
    const alpha = 0.08 + Math.random() * 0.18;
    const isDark = Math.random() > 0.45;
    ctx.strokeStyle = isDark ? `rgba(130, 60, 24, ${alpha})` : `rgba(224, 145, 90, ${alpha * 0.9})`;
    ctx.lineWidth = 1 + Math.random() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (Math.random() - 0.5) * 8, 1024);
    ctx.stroke();
  }

  // Juntas finas transversales cada 256 px (tablones de techo)
  for (let y = 0; y <= 1024; y += 256) {
    ctx.strokeStyle = 'rgba(40, 18, 8, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(240, 180, 130, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 2);
    ctx.lineTo(1024, y + 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de piedra caliza/revoque blanco cálido con rayado horizontal muy fino (#F2EFEA).
 */
export function createLimestoneStriatedTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Fondo blanco cálido (#F2EFEA)
  ctx.fillStyle = '#F2EFEA';
  ctx.fillRect(0, 0, 1024, 1024);

  // Micro-rayado horizontal continuo
  for (let y = 0; y < 1024; y += 3) {
    const alpha = 0.04 + Math.random() * 0.07;
    ctx.strokeStyle = `rgba(180, 172, 160, ${alpha})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Poros y variaciones sutiles de piedra natural
  for (let i = 0; i < 300; i++) {
    const px = Math.random() * 1024;
    const py = Math.random() * 1024;
    ctx.fillStyle = 'rgba(195, 188, 178, 0.12)';
    ctx.fillRect(px, py, 2 + Math.random() * 8, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de madera blanqueada (roble encalado #E7E1D7) para la credenza flotante.
 */
export function createBleachedOakTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#E7E1D7';
  ctx.fillRect(0, 0, 1024, 512);

  // Vetas horizontales finas en gris cálido
  for (let i = 0; i < 280; i++) {
    const y = Math.random() * 512;
    const alpha = 0.05 + Math.random() * 0.1;
    ctx.strokeStyle = `rgba(165, 155, 142, ${alpha})`;
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y + (Math.random() - 0.5) * 4);
    ctx.stroke();
  }

  // Juntas verticales de las puertas de la credenza
  const doorWidth = 1024 / 4;
  for (let d = 1; d < 4; d++) {
    const dx = d * doorWidth;
    ctx.strokeStyle = 'rgba(100, 90, 80, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dx, 0);
    ctx.lineTo(dx, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de la obra de arte abstracta textil generada por código:
 * Trama tejida con manchas y trazos en negro ciruela (#2B2433), amarillo ocre (#D6AE4A),
 * mostaza, café claro (#C9A27A) y crema (#F1EADB).
 */
export function createAbstractTextileArtTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d');

  // Fondo textil crema (#F1EADB)
  ctx.fillStyle = '#F1EADB';
  ctx.fillRect(0, 0, 1024, 768);

  // Micro-trama de tela/tejido
  for (let y = 0; y < 768; y += 4) {
    ctx.strokeStyle = 'rgba(190, 180, 165, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  for (let x = 0; x < 1024; x += 4) {
    ctx.strokeStyle = 'rgba(190, 180, 165, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 768);
    ctx.stroke();
  }

  // Grandes manchas de fondo en café claro (#C9A27A) y amarillo ocre (#D6AE4A)
  ctx.fillStyle = 'rgba(201, 162, 122, 0.85)';
  ctx.fillRect(180, 140, 240, 380);
  ctx.fillRect(520, 260, 280, 320);

  ctx.fillStyle = 'rgba(214, 174, 74, 0.88)';
  ctx.fillRect(360, 200, 220, 340);
  ctx.fillRect(140, 380, 160, 240);

  // Trazos gruesos caligráficos y expresivos en negro ciruela (#2B2433)
  ctx.strokeStyle = '#2B2433';
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  const drawThickStroke = (x1, y1, x2, y2, width) => {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  // Trazo vertical izquierdo dominante
  drawThickStroke(180, 80, 190, 680, 48);
  drawThickStroke(240, 160, 250, 620, 36);

  // Estructura central vertical y cruzada
  drawThickStroke(360, 90, 370, 660, 56);
  drawThickStroke(450, 180, 440, 680, 44);

  // Travesaño horizontal negro
  drawThickStroke(150, 280, 520, 290, 42);
  drawThickStroke(170, 460, 560, 470, 38);

  // Bloques verticales derechos
  drawThickStroke(620, 140, 630, 640, 62);
  drawThickStroke(730, 200, 720, 660, 48);
  drawThickStroke(580, 340, 780, 340, 36);

  // Acentos diagonales y salpicaduras textiles
  drawThickStroke(320, 220, 460, 360, 28);
  drawThickStroke(480, 420, 640, 540, 32);

  // Toques luminosos crema sobre el negro
  ctx.fillStyle = 'rgba(241, 234, 219, 0.9)';
  ctx.fillRect(260, 320, 60, 100);
  ctx.fillRect(520, 240, 50, 80);
  ctx.fillRect(660, 420, 45, 90);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de cerámica moteada blanca y negra para la maceta de orquídeas.
 */
export function createSpeckledCeramicTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#F8F6F2';
  ctx.fillRect(0, 0, 512, 512);

  // Motas negras y grises finas
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 0.8 + Math.random() * 2.5;
    const alpha = 0.4 + Math.random() * 0.55;
    ctx.fillStyle = Math.random() > 0.3 ? `rgba(20, 20, 24, ${alpha})` : `rgba(80, 80, 90, ${alpha * 0.7})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de la alfombra crema del pasillo con perfil metálico (#E6DACB).
 */
export function createCorridorCarpetTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Base crema suave (#E6DACB)
  ctx.fillStyle = '#E6DACB';
  ctx.fillRect(0, 0, 1024, 1024);

  // Grano de pelo bajo
  for (let i = 0; i < 12000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(245, 238, 228, 0.22)' : 'rgba(215, 200, 185, 0.22)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de vista panorámica de Dubái de día desde el piso 52 (Galería).
 */
export function createDubaiDaySkylineTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Cielo diurno con degradado azul suave
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  skyGrad.addColorStop(0, '#5A8BB8');
  skyGrad.addColorStop(0.5, '#8CB1D2');
  skyGrad.addColorStop(0.78, '#BFD3E6');
  skyGrad.addColorStop(1, '#D9E6F2');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Nubes blancas etéreas en el horizonte
  for (let i = 0; i < 8; i++) {
    const cx = 100 + i * 140;
    const cy = 480 + (i % 3) * 60;
    const rad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 180);
    rad.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
    rad.addColorStop(0.5, 'rgba(255, 255, 255, 0.35)');
    rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(cx - 200, cy - 100, 400, 200);
  }

  // Siluetas lejanas de rascacielos de Dubái
  const towers = [
    { x: 80, w: 60, h: 260 },
    { x: 180, w: 45, h: 320 },
    { x: 260, w: 75, h: 380 },
    { x: 380, w: 90, h: 460 }, // Burj Khalifa style spire
    { x: 510, w: 55, h: 300 },
    { x: 600, w: 80, h: 350 },
    { x: 720, w: 65, h: 280 },
    { x: 830, w: 90, h: 310 }
  ];

  ctx.fillStyle = 'rgba(110, 145, 175, 0.55)';
  towers.forEach((t) => {
    ctx.fillRect(t.x, 1024 - t.h, t.w, t.h);
    // Aguja
    if (t.w > 70) {
      ctx.fillRect(t.x + t.w / 2 - 2, 1024 - t.h - 50, 4, 50);
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de pantalla corporativa para la sala de respuesta a incidentes (Galería).
 */
export function createIncidentScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Fondo oscuro sobrio
  ctx.fillStyle = '#0F1318';
  ctx.fillRect(0, 0, 1024, 512);

  // Encabezado
  ctx.fillStyle = '#1B222B';
  ctx.fillRect(0, 0, 1024, 60);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 22px "Inter", sans-serif';
  ctx.fillText('DEVMINUS · CENTRO DE RESPUESTA A INCIDENTES', 32, 38);

  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 16px "JetBrains Mono", monospace';
  ctx.fillText('● ESTADO: MONITORIZACIÓN ACTIVA [EJEMPLO]', 640, 38);

  // Cards de telemetría de ejemplo
  const metrics = [
    { title: 'AMENAZAS DETECTADAS', val: '0 CRÍTICAS', sub: '2 advertencias mitigadas', color: '#10b981' },
    { title: 'LATENCIA DE RESPUESTA', val: '14.2 ms', sub: 'Aislamiento automático listo', color: '#38bdf8' },
    { title: 'COBERTURA ZERO TRUST', val: '99.8%', sub: 'P51 a P56 microsegmentados', color: '#f59e0b' }
  ];

  metrics.forEach((m, idx) => {
    const mx = 32 + idx * 324;
    ctx.fillStyle = '#161C24';
    ctx.fillRect(mx, 85, 300, 120);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px "Inter", sans-serif';
    ctx.fillText(m.title, mx + 16, 114);

    ctx.fillStyle = m.color;
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText(m.val, mx + 16, 155);

    ctx.fillStyle = '#64748B';
    ctx.font = '12px "Inter", sans-serif';
    ctx.fillText(m.sub, mx + 16, 185);
  });

  // Gráfica de telemetría inferior (EJEMPLO)
  ctx.fillStyle = '#161C24';
  ctx.fillRect(32, 230, 960, 250);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '14px "Inter", sans-serif';
  ctx.fillText('TELEMETRÍA DE RED & EVENTOS DE FILTRADO (ÚLTIMAS 24 HORAS) · EJEMPLO', 48, 265);

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(50, 420);
  for (let x = 50; x < 970; x += 30) {
    const y = 390 + Math.sin(x * 0.03) * 35 + (Math.random() - 0.5) * 15;
    ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ----------------------------------------------------------------------------
// TEXTURAS PROCEDURALES PARA PROPUESTA 2: «BÓVEDA»
// ----------------------------------------------------------------------------

/**
 * Textura de piedra negra pulida con vetas grises finas (#121315 con vetas #3A3D42).
 */
export function createPolishedBlackStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#121315';
  ctx.fillRect(0, 0, 1024, 1024);

  // Vetas finas sinuosas en gris grafito (#3A3D42)
  const drawVein = (x0, y0, len, angle, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    let cx = x0;
    let cy = y0;
    for (let s = 0; s < len; s++) {
      cx += Math.cos(angle) * 18 + (Math.random() - 0.5) * 16;
      cy += Math.sin(angle) * 18 + (Math.random() - 0.5) * 16;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  };

  drawVein(80, 40, 50, 0.72, 'rgba(58, 61, 66, 0.45)', 2.5);
  drawVein(320, 20, 55, 0.68, 'rgba(75, 80, 88, 0.35)', 1.8);
  drawVein(540, 400, 45, 0.75, 'rgba(58, 61, 66, 0.4)', 2.2);
  drawVein(120, 600, 52, 0.62, 'rgba(75, 80, 88, 0.35)', 1.6);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de metal bronce ahumado con ranuras verticales finas (#3B3128).
 */
export function createSmokedBronzeTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#3B3128';
  ctx.fillRect(0, 0, 512, 1024);

  // Líneas finas cepilladas
  for (let x = 0; x < 512; x += 4) {
    const alpha = 0.05 + Math.random() * 0.1;
    ctx.strokeStyle = `rgba(18, 14, 11, ${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }

  // Ranuras verticales cada 128 px
  for (let x = 0; x <= 512; x += 128) {
    ctx.strokeStyle = 'rgba(10, 8, 6, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura panorámica de muro de pantallas de ciberdefensa (Bóveda).
 */
export function createCurvedCyberWallTexture() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0B0D11';
  ctx.fillRect(0, 0, 2048, 512);

  // Líneas de rejilla y HUD
  ctx.strokeStyle = 'rgba(75, 141, 255, 0.15)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 2048; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(2048, y);
    ctx.stroke();
  }

  // Mapa mundial de ciberataques (EJEMPLO)
  ctx.fillStyle = '#131822';
  ctx.fillRect(40, 40, 800, 432);

  ctx.fillStyle = '#94A3B8';
  ctx.font = 'bold 16px "Inter", sans-serif';
  ctx.fillText('MAPA GLOBAL DE TELEMETRÍA DE AMENAZAS [EJEMPLO]', 64, 76);

  // Vectores curvos de ataque
  for (let i = 0; i < 18; i++) {
    const x1 = 100 + Math.random() * 680;
    const y1 = 120 + Math.random() * 300;
    const x2 = 100 + Math.random() * 680;
    const y2 = 120 + Math.random() * 300;

    const isAlert = i % 3 === 0;
    ctx.strokeStyle = isAlert ? 'rgba(239, 68, 68, 0.85)' : 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = isAlert ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 40, x2, y2);
    ctx.stroke();

    ctx.fillStyle = isAlert ? '#ef4444' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(x2, y2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Panel central de terminales y logs
  ctx.fillStyle = '#10141D';
  ctx.fillRect(880, 40, 600, 432);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '14px "JetBrains Mono", monospace';
  ctx.fillText('TERMINAL SIEM / REGISTRO DE FILTRADO [EJEMPLO]', 904, 76);

  const logs = [
    '[02:14:08] DROP inbound 198.51.100.42 -> 443 (SURICATA_RULE_4102)',
    '[02:14:11] mTLS verify SUCCESS cert_id=sec-p51-vault.internal',
    '[02:14:15] ANOMALY_SCORE: 0.12 (Normal baseline)',
    '[02:14:22] IAM token rotation executed for cluster-core',
    '[02:14:29] Zero Trust check PASS 8/8 nodes verified'
  ];
  logs.forEach((log, lidx) => {
    ctx.fillStyle = log.includes('DROP') ? '#ef4444' : '#94a3b8';
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillText(log, 904, 120 + lidx * 34);
  });

  // Panel derecho de gráfica de anomalías
  ctx.fillStyle = '#131822';
  ctx.fillRect(1520, 40, 480, 432);
  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 16px "Inter", sans-serif';
  ctx.fillText('FRECUENCIA DE MITIGACIÓN [EJEMPLO]', 1544, 76);

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1540, 400);
  for (let x = 1540; x < 1960; x += 25) {
    const y = 360 + Math.sin(x * 0.05) * 45 + (Math.random() - 0.5) * 20;
    ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de Dubái de noche vista a través de las troneras verticales estrechas (Bóveda).
 */
export function createDubaiNightSkylineTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Noche profunda
  ctx.fillStyle = '#06080D';
  ctx.fillRect(0, 0, 512, 1024);

  // Siluetas de torres con ventanas iluminadas
  const towers = [
    { x: 40, w: 90, h: 480 },
    { x: 160, w: 110, h: 620 },
    { x: 300, w: 85, h: 520 },
    { x: 410, w: 75, h: 430 }
  ];

  towers.forEach((t) => {
    ctx.fillStyle = '#0D111A';
    ctx.fillRect(t.x, 1024 - t.h, t.w, t.h);

    // Ventanas doradas y frías
    for (let wy = 1024 - t.h + 20; wy < 1000; wy += 14) {
      for (let wx = t.x + 8; wx < t.x + t.w - 8; wx += 12) {
        if (Math.random() > 0.4) {
          ctx.fillStyle = Math.random() > 0.3 ? 'rgba(255, 230, 160, 0.75)' : 'rgba(160, 210, 255, 0.65)';
          ctx.fillRect(wx, wy, 5, 6);
        }
      }
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// CONSTRUCCIÓN ESCULTÓRICA DE ORQUÍDEAS BLANCAS (PHALAENOPSIS)
// ============================================================================

export function buildOrchidVaseGroup(ceramicTex) {
  const group = new THREE.Group();

  // Maceta de cerámica moteada blanca y negra (cilindro suavemente cónico)
  const potMat = new THREE.MeshStandardMaterial({
    map: ceramicTex,
    roughness: 0.28,
    metalness: 0.05
  });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.32, 24), potMat);
  pot.position.set(0, 0.16, 0);
  pot.castShadow = true;
  group.add(pot);

  // Tierra oscura en la maceta
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x1f1914, roughness: 0.95 });
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 24), soilMat);
  soil.position.set(0, 0.31, 0);
  group.add(soil);

  // Hojas verdes anchas en la base
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x224828, roughness: 0.45 });
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.26), leafMat);
    const angle = (i * Math.PI * 2) / 5;
    leaf.position.set(Math.sin(angle) * 0.12, 0.32, Math.cos(angle) * 0.12);
    leaf.rotation.y = angle;
    leaf.rotation.x = 0.55;
    leaf.castShadow = true;
    group.add(leaf);
  }

  // Varas arqueadas con flores de orquídea blanca pura
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2d4a2a, roughness: 0.6 });
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.02 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xe5a32b, roughness: 0.35 }); // Labio amarillo dorado

  const stemConfigs = [
    { startX: -0.04, archZ: -0.12, archH: 0.72, flowers: 5 },
    { startX: 0.05, archZ: 0.08, archH: 0.85, flowers: 6 }
  ];

  stemConfigs.forEach((sc) => {
    // Vara curva formada por segmentos
    const segments = 8;
    for (let s = 0; s < segments; s++) {
      const t = s / segments;
      const sy = 0.32 + t * sc.archH;
      const sx = sc.startX + Math.sin(t * Math.PI * 0.7) * sc.archZ * 0.5;
      const sz = Math.sin(t * Math.PI * 0.7) * sc.archZ;

      const stemPart = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, sc.archH / segments, 8), stemMat);
      stemPart.position.set(sx, sy, sz);
      stemPart.rotation.z = (t - 0.5) * 0.35;
      group.add(stemPart);

      // Flor phalaenopsis en los nudos superiores
      if (s >= 3) {
        const flower = new THREE.Group();
        flower.position.set(sx + 0.02, sy, sz + 0.03);

        // Pétalos blancos (5 lóbulos)
        for (let p = 0; p < 5; p++) {
          const petal = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.006), petalMat);
          const pAngle = (p * Math.PI * 2) / 5;
          petal.position.set(Math.sin(pAngle) * 0.028, Math.cos(pAngle) * 0.028, 0);
          petal.rotation.z = pAngle;
          flower.add(petal);
        }

        // Centro/labio dorado
        const lip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.012), lipMat);
        lip.position.set(0, 0, 0.006);
        flower.add(lip);

        flower.scale.set(1.4, 1.4, 1.4);
        group.add(flower);
      }
    }
  });

  return group;
}

// ============================================================================
// APLICACIÓN OFICIAL DE VARIANTES DE DISEÑO
// ============================================================================

export function applyCiberseguridadDesignVariant(builder, variantName = 'galeria') {
  if (!builder || !builder.scene) return;

  const infra = builder.categoryGroups.infra;
  if (!infra) return;

  // 1. Limpieza de variantes previas si existieran
  if (builder._ciberseguridadVariantGroup) {
    builder.scene.remove(builder._ciberseguridadVariantGroup);
    builder._ciberseguridadVariantGroup = null;
  }

  const isBoveda = variantName === 'boveda';
  const variantGroup = new THREE.Group();
  variantGroup.name = `ciberseguridad-variant-${variantName}`;
  builder._ciberseguridadVariantGroup = variantGroup;
  builder.scene.add(variantGroup);

  // Ocultar elementos base incompatibles de DepartmentOfficeBuilder
  infra.traverse((c) => {
    if (c.isMesh && (c.scale.x > 30 || c.scale.z > 18)) {
      c.visible = false; // Ocultar pisos y muros genéricos
    }
  });

  // Ocultar letreros de neón antiguos o elementos de otras salas si existen
  if (builder.neonSignMesh) builder.neonSignMesh.visible = false;

  // --------------------------------------------------------------------------
  // CASO 1: PROPUESTA «GALERÍA» (Fiel a la foto)
  // --------------------------------------------------------------------------
  if (!isBoveda) {
    builder.theme.designVariant = 'galeria';
    builder.theme.designTitle = 'Galería de Superlujo (Fiel a la foto)';

    // Paleta fiel a la foto
    const colors = {
      teakWood: 0xb8652f,
      wallStone: 0xf2efea,
      credenzaOak: 0xe7e1d7,
      carpetCream: 0xe6dacb,
      sideStone: 0xece5da,
      darkBronze: 0x2a2622,
      confWood: 0xc9a27c,
      frameArt: 0xa8733e,
      warmLight: 0xffedd5
    };

    const teakTex = createTeakCeilingTexture();
    const limestoneTex = createLimestoneStriatedTexture();
    const oakTex = createBleachedOakTexture();
    const artTex = createAbstractTextileArtTexture();
    const ceramicTex = createSpeckledCeramicTexture();
    const carpetTex = createCorridorCarpetTexture();
    const dubaiSkyTex = createDubaiDaySkylineTexture();
    const incidentTex = createIncidentScreenTexture();

    // Materiales PBR de superlujo
    const teakMat = new THREE.MeshStandardMaterial({
      map: teakTex,
      roughness: 0.32,
      metalness: 0.08
    });

    const limestoneMat = new THREE.MeshStandardMaterial({
      map: limestoneTex,
      roughness: 0.72,
      metalness: 0.02
    });

    const oakMat = new THREE.MeshStandardMaterial({
      map: oakTex,
      roughness: 0.42,
      metalness: 0.05
    });

    const darkMullionMat = new THREE.MeshStandardMaterial({
      color: colors.darkBronze,
      roughness: 0.28,
      metalness: 0.82
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.12,
      transmission: 0.88,
      ior: 1.52
    });

    const stoneFloorMat = new THREE.MeshStandardMaterial({
      color: colors.sideStone,
      roughness: 0.55,
      metalness: 0.08
    });

    const carpetMat = new THREE.MeshStandardMaterial({
      map: carpetTex,
      roughness: 0.88,
      metalness: 0.02
    });

    // A. PISO DEL PASILLO (Longitud 26m, centrado en X=0)
    // 1. Alfombra central crema
    const carpetMesh = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.04, 26.0), carpetMat);
    carpetMesh.position.set(0.12, 0.02, 0);
    carpetMesh.receiveShadow = true;
    variantGroup.add(carpetMesh);

    // 2. Franjas de piedra clara laterales
    const leftStoneBand = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 26.0), stoneFloorMat);
    leftStoneBand.position.set(-1.48, 0.015, 0);
    leftStoneBand.receiveShadow = true;
    variantGroup.add(leftStoneBand);

    const rightStoneBand = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 26.0), stoneFloorMat);
    rightStoneBand.position.set(1.72, 0.015, 0);
    rightStoneBand.receiveShadow = true;
    variantGroup.add(rightStoneBand);

    // 3. Perfiles metálicos oscuros separadores (#2A2622) que refuerzan la perspectiva
    [-1.055, 1.295].forEach((px) => {
      const metalInlay = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.044, 26.0), darkMullionMat);
      metalInlay.position.set(px, 0.022, 0);
      variantGroup.add(metalInlay);
    });

    // B. PARED DERECHA: PIEDRA CON RAYADO HORIZONTAL Y COVE WASH LIGHT
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.6, 26.0), limestoneMat);
    rightWall.position.set(2.15, 1.8, 0);
    rightWall.receiveShadow = true;
    variantGroup.add(rightWall);

    // Ranura de luz indirecta continua arriba que baña la pared hacia abajo (cove wash light)
    const coveLightStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.06, 26.0),
      new THREE.MeshBasicMaterial({ color: 0xfff3e0 })
    );
    coveLightStrip.position.set(1.98, 3.52, 0);
    variantGroup.add(coveLightStrip);

    // Luces de acento bañando la pared de piedra
    for (let lz = -10; lz <= 10; lz += 5) {
      const wallWashLight = new THREE.PointLight(colors.warmLight, 0.45, 4.5, 1.8);
      wallWashLight.position.set(1.85, 3.35, lz);
      variantGroup.add(wallWashLight);
    }

    // Mueble flotante largo y bajo (credenza en roble encalado #E7E1D7)
    const credenza = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.54, 7.4), oakMat);
    credenza.position.set(1.75, 0.62, 0.5);
    credenza.castShadow = true;
    credenza.receiveShadow = true;
    variantGroup.add(credenza);

    // Tira de luz debajo de la credenza iluminando el piso
    const credenzaUnderglow = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.02, 7.2),
      new THREE.MeshBasicMaterial({ color: 0xffedd5 })
    );
    credenzaUnderglow.position.set(1.75, 0.35, 0.5);
    variantGroup.add(credenzaUnderglow);

    const credenzaFloorLight = new THREE.PointLight(0xffecd2, 0.5, 2.2, 1.5);
    credenzaFloorLight.position.set(1.75, 0.22, 0.5);
    variantGroup.add(credenzaFloorLight);

    // Obra de arte abstracta grande textil con marco delgado de madera
    const artGroup = new THREE.Group();
    artGroup.position.set(1.96, 2.1, 0.6);
    artGroup.rotation.y = -Math.PI / 2;

    const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.55, 0.04), new THREE.MeshStandardMaterial({
      map: artTex,
      roughness: 0.85
    }));
    artGroup.add(artCanvas);

    // Marco de madera natural fina (#A8733E)
    const frameMat = new THREE.MeshStandardMaterial({ color: colors.frameArt, roughness: 0.45 });
    const frameT = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.035, 0.06), frameMat);
    frameT.position.set(0, 0.79, 0.01);
    artGroup.add(frameT);

    const frameB = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.035, 0.06), frameMat);
    frameB.position.set(0, -0.79, 0.01);
    artGroup.add(frameB);

    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.58, 0.06), frameMat);
    frameL.position.set(-1.36, 0, 0.01);
    artGroup.add(frameL);

    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.58, 0.06), frameMat);
    frameR.position.set(1.36, 0, 0.01);
    artGroup.add(frameR);

    variantGroup.add(artGroup);

    // Orquídeas blancas en maceta de cerámica moteada sobre el mueble
    const orchidGroup = buildOrchidVaseGroup(ceramicTex);
    orchidGroup.position.set(1.72, 0.9, 3.4);
    variantGroup.add(orchidGroup);

    // C. TECHO DEL PASILLO (Franja de madera miel + yeso blanco escalonado)
    // 1. Franja central de madera teca miel (#B8652F)
    const woodCeilingStrip = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.06, 26.0), teakMat);
    woodCeilingStrip.position.set(0.12, 3.55, 0);
    variantGroup.add(woodCeilingStrip);

    // 2. Cielo raso blanco escalonado en 2 niveles a los lados
    const gypsumMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

    // Lado izquierdo (yeso superior e inferior)
    const ceilLeft1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 26.0), gypsumMat);
    ceilLeft1.position.set(-1.32, 3.52, 0);
    variantGroup.add(ceilLeft1);

    // Lado derecho (yeso superior e inferior)
    const ceilRight1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 26.0), gypsumMat);
    ceilRight1.position.set(1.54, 3.52, 0);
    variantGroup.add(ceilRight1);

    // 3. Fila de luminarias cuadradas empotradas sin marco sobre el lado derecho de la madera
    for (let lz = -9; lz <= 11; lz += 3.2) {
      const spotMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.01, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xfff7ed })
      );
      spotMesh.position.set(0.72, 3.51, lz);
      variantGroup.add(spotMesh);

      const spotLight = new THREE.PointLight(colors.warmLight, 0.65, 5.0, 2.0);
      spotLight.position.set(0.72, 3.35, lz);
      variantGroup.add(spotLight);
    }

    // D. SALA DE JUNTAS DE VIDRIO A LA IZQUIERDA (INCIDENT RESPONSE ROOM)
    // 1. Murete bajo de piedra crema (~70 cm) en dos tramos
    const parapetMat = new THREE.MeshStandardMaterial({ color: colors.sideStone, roughness: 0.65 });
    const parapet1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.70, 7.2), parapetMat);
    parapet1.position.set(-1.85, 0.35, 1.5);
    parapet1.castShadow = true;
    variantGroup.add(parapet1);

    const parapet2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.70, 6.4), parapetMat);
    parapet2.position.set(-1.85, 0.35, -6.0);
    parapet2.castShadow = true;
    variantGroup.add(parapet2);

    // 2. Vidrio de piso a techo con montantes de bronce oscuro casi negro
    const glassWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.75, 18.0), glassMat);
    glassWall.position.set(-1.85, 2.1, -1.8);
    variantGroup.add(glassWall);

    // Montantes verticales
    for (let mz = -10.5; mz <= 7.0; mz += 2.2) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.8, 0.04), darkMullionMat);
      mullion.position.set(-1.85, 2.1, mz);
      variantGroup.add(mullion);
    }

    // Puerta corrediza de vidrio con manija cuadrada negra (#2A2622)
    const slidingDoor = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.7, 1.6), glassMat);
    slidingDoor.position.set(-1.82, 2.08, -1.8);
    variantGroup.add(slidingDoor);

    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.14), darkMullionMat);
    doorHandle.position.set(-1.78, 1.25, -1.1);
    variantGroup.add(doorHandle);

    // Riel superior empotrado y rejilla lineal de aire acondicionado
    const ceilingTrack = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 18.0), darkMullionMat);
    ceilingTrack.position.set(-1.85, 3.48, -1.8);
    variantGroup.add(ceilingTrack);

    // 3. Interior de la sala de juntas
    // Gran mesa de juntas blanca sobre base de madera
    const confTableTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.06, 6.8),
      new THREE.MeshStandardMaterial({ color: 0xfcfbf9, roughness: 0.2, metalness: 0.05 })
    );
    confTableTop.position.set(-4.8, 0.76, -1.8);
    confTableTop.castShadow = true;
    variantGroup.add(confTableTop);

    // Base de madera de la mesa
    [-4.0, 0.4].forEach((bz) => {
      const tableBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.6), teakMat);
      tableBase.position.set(-4.8, 0.36, -1.8 + bz);
      variantGroup.add(tableBase);
    });

    // Sillas ejecutivas con respaldo blanco y estructura de aluminio pulido
    const chairBackMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const alumMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.9 });

    for (let ci = 0; ci < 8; ci++) {
      const cz = -4.5 + (ci % 4) * 1.8;
      const isLeft = ci < 4;
      const cx = isLeft ? -3.4 : -6.2;
      const rot = isLeft ? -Math.PI / 2 : Math.PI / 2;

      const chair = new THREE.Group();
      chair.position.set(cx, 0, cz);
      chair.rotation.y = rot;

      // Respaldo blanco
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.06), chairBackMat);
      back.position.set(0, 0.78, -0.22);
      chair.add(back);

      // Asiento
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.5), chairBackMat);
      seat.position.set(0, 0.48, 0);
      chair.add(seat);

      // Columna y base estrella de aluminio
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 12), alumMat);
      stem.position.set(0, 0.24, 0);
      chair.add(stem);

      const star = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 5), alumMat);
      star.position.set(0, 0.04, 0);
      chair.add(star);

      chair.castShadow = true;
      variantGroup.add(chair);
    }

    // Pared de fondo de la sala revestida en madera clara (#C9A27C)
    const confBackWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 3.6, 12.0),
      new THREE.MeshStandardMaterial({ color: colors.confWood, roughness: 0.48 })
    );
    confBackWall.position.set(-8.4, 1.8, -1.8);
    variantGroup.add(confBackWall);

    // Mueble bajo de fondo y dos lámparas cilíndricas cálidas
    const confCredenza = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 5.0), teakMat);
    confCredenza.position.set(-8.1, 0.32, -1.8);
    variantGroup.add(confCredenza);

    [-3.2, -0.4].forEach((lz) => {
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16), alumMat);
      lampBase.position.set(-8.1, 0.67, lz);
      variantGroup.add(lampBase);

      const lampShade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.32, 16),
        new THREE.MeshStandardMaterial({
          color: 0xffedd5,
          emissive: 0xff9800,
          emissiveIntensity: 0.65,
          roughness: 0.3
        })
      );
      lampShade.position.set(-8.1, 0.84, lz);
      variantGroup.add(lampShade);

      const lampLight = new THREE.PointLight(0xffb74d, 0.8, 3.5, 2.0);
      lampLight.position.set(-8.1, 0.84, lz);
      variantGroup.add(lampLight);
    });

    // Ventanal panorámico de piso a techo con vista de Dubái de día
    const windowSkyMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(12.0, 3.6),
      new THREE.MeshBasicMaterial({ map: dubaiSkyTex })
    );
    windowSkyMesh.position.set(-4.8, 1.8, -7.8);
    windowSkyMesh.rotation.y = 0;
    variantGroup.add(windowSkyMesh);

    // Pantalla de respuesta a incidentes en la pared de madera
    const incidentScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 1.8),
      new THREE.MeshBasicMaterial({ map: incidentTex })
    );
    incidentScreen.position.set(-8.26, 2.1, -1.8);
    incidentScreen.rotation.y = Math.PI / 2;
    variantGroup.add(incidentScreen);

    // E. FONDO DEL PASILLO (PUERTA ABIERTA ENMARCADA EN JAMBAS DE MADERA)
    // Jambas verticales de madera teca de piso a techo
    const jambMat = teakMat;
    const jambLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.6, 0.35), jambMat);
    jambLeft.position.set(-0.85, 1.8, -12.9);
    variantGroup.add(jambLeft);

    const jambRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.6, 0.35), jambMat);
    jambRight.position.set(1.05, 1.8, -12.9);
    variantGroup.add(jambRight);

    const jambTop = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.18, 0.35), jambMat);
    jambTop.position.set(0.1, 3.45, -12.9);
    variantGroup.add(jambTop);

    // Espacio posterior visible a través de la puerta abierta:
    // Mesa redonda pequeña, orquídeas y fondo iluminado
    const backVestibuleFloor = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.04, 12.0), carpetMat);
    backVestibuleFloor.position.set(0, 0.02, -18.0);
    variantGroup.add(backVestibuleFloor);

    const accentTable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.72, 24),
      new THREE.MeshStandardMaterial({ color: colors.sideStone, roughness: 0.35 })
    );
    accentTable.position.set(0.1, 0.36, -15.2);
    accentTable.castShadow = true;
    variantGroup.add(accentTable);

    const backOrchids = buildOrchidVaseGroup(ceramicTex);
    backOrchids.position.set(0.1, 0.72, -15.2);
    variantGroup.add(backOrchids);

    // Adaptar los 8 puestos y el Líder a la zona de trabajo con materiales de superlujo
    builder.personControllers.forEach((ctrl, personId) => {
      // Reubicar puestos ordenadamente en la zona de oficinas detrás del pasillo o en módulos
      if (ctrl.deskObj?.group) {
        ctrl.deskObj.group.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry?.type === 'BoxGeometry' && child.scale?.y < 0.2) {
              child.material = oakMat; // Cubierta en roble encalado
            }
            if (child.geometry?.type === 'CylinderGeometry') {
              child.material = darkMullionMat; // Patas en bronce oscuro
            }
          }
        });
      }

      // Vestimenta de analistas de seguridad de superlujo (suéteres y camisas oscuras finas)
      if (ctrl.upperBody && !ctrl.isBrain) {
        ctrl.upperBody.traverse((part) => {
          if (part.isMesh && part.material) {
            part.material = new THREE.MeshStandardMaterial({
              color: 0x1a202c, // Suéter oscuro grafito
              roughness: 0.82
            });
          }
        });

        // Audífonos de analista SOC en algunos puestos
        if (ctrl.headGroup && (personId === 'puesto-1' || personId === 'puesto-2' || personId === 'puesto-7')) {
          const headphoneMat = new THREE.MeshStandardMaterial({ color: 0x2d3748, metalness: 0.8, roughness: 0.3 });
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
  }

  // --------------------------------------------------------------------------
  // CASO 2: PROPUESTA «BÓVEDA» (Planta circular de noche)
  // --------------------------------------------------------------------------
  else {
    builder.theme.designVariant = 'boveda';
    builder.theme.designTitle = 'Bóveda de Ciberdefensa (Circular / Noche)';

    const colors = {
      blackStone: 0x121315,
      smokedBronze: 0x3b3128,
      brushedSteel: 0x9ea3aa,
      smokedGlass: 0x1e2328,
      carpetCharcoal: 0x2c2d30,
      coldSlotLight: 0xcfe3f2,
      redSecurity: 0xef4444
    };

    const blackStoneTex = createPolishedBlackStoneTexture();
    const bronzeTex = createSmokedBronzeTexture();
    const cyberWallTex = createCurvedCyberWallTexture();
    const nightSkyTex = createDubaiNightSkylineTexture();

    const blackStoneMat = new THREE.MeshStandardMaterial({
      map: blackStoneTex,
      roughness: 0.18,
      metalness: 0.35
    });

    const bronzeMat = new THREE.MeshStandardMaterial({
      map: bronzeTex,
      roughness: 0.45,
      metalness: 0.75
    });

    const steelMat = new THREE.MeshStandardMaterial({
      color: colors.brushedSteel,
      roughness: 0.25,
      metalness: 0.92
    });

    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: colors.smokedGlass,
      transparent: true,
      opacity: 0.35,
      roughness: 0.12,
      metalness: 0.25,
      transmission: 0.65
    });

    const charcoalCarpetMat = new THREE.MeshStandardMaterial({
      color: colors.carpetCharcoal,
      roughness: 0.92,
      metalness: 0.05
    });

    // A. PISO CIRCULAR DE PIEDRA NEGRA PULIDA (Radio 16 m)
    const floorRingMesh = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 16.5, 0.1, 48), blackStoneMat);
    floorRingMesh.position.set(0, -0.05, 0);
    floorRingMesh.receiveShadow = true;
    variantGroup.add(floorRingMesh);

    // Alfombra circular gris carbón bajo el anillo de puestos (Radio 11 m)
    const carpetCircle = new THREE.Mesh(new THREE.CylinderGeometry(11.2, 11.2, 0.02, 48), charcoalCarpetMat);
    carpetCircle.position.set(0, 0.01, 0);
    carpetCircle.receiveShadow = true;
    variantGroup.add(carpetCircle);

    // Anillo sutil de acento rojo de seguridad en el piso (#ef4444)
    const ringAccent = new THREE.Mesh(
      new THREE.RingGeometry(11.25, 11.35, 48),
      new THREE.MeshBasicMaterial({ color: colors.redSecurity, side: THREE.DoubleSide })
    );
    ringAccent.rotation.x = -Math.PI / 2;
    ringAccent.position.set(0, 0.025, 0);
    variantGroup.add(ringAccent);

    // B. NÚCLEO CILÍNDRICO CENTRAL DE VIDRIO AHUMADO (INCIDENT RESPONSE ROOM)
    // Cilindro de piso a techo (Radio 3.6m, altura 4.2m)
    const coreCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(3.6, 3.6, 4.2, 48, 1, true),
      smokedGlassMat
    );
    coreCylinder.position.set(0, 2.1, 0);
    variantGroup.add(coreCylinder);

    // Marcos de acero cepillado arriba y abajo del cilindro
    [0.05, 4.15].forEach((my) => {
      const ringFrame = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.05, 12, 48), steelMat);
      ringFrame.position.set(0, my, 0);
      ringFrame.rotation.x = Math.PI / 2;
      variantGroup.add(ringFrame);
    });

    // Interior del núcleo: Mesa redonda de piedra negra y pantalla curva 180°
    const roundConfTable = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.6, 0.08, 36),
      blackStoneMat
    );
    roundConfTable.position.set(0, 0.76, 0);
    roundConfTable.castShadow = true;
    variantGroup.add(roundConfTable);

    const confPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 0.72, 24), steelMat);
    confPedestal.position.set(0, 0.36, 0);
    variantGroup.add(confPedestal);

    // Pantalla curva de incidentes dentro del núcleo
    const innerScreenGeo = new THREE.CylinderGeometry(3.45, 3.45, 1.4, 32, 1, true, -Math.PI * 0.45, Math.PI * 0.9);
    const innerScreen = new THREE.Mesh(innerScreenGeo, new THREE.MeshBasicMaterial({
      map: cyberWallTex,
      side: THREE.DoubleSide
    }));
    innerScreen.position.set(0, 2.2, 0);
    variantGroup.add(innerScreen);

    // C. ESTRADO Y PUESTO DEL LÍDER (Detrás del núcleo, mirando a la entrada)
    const daisMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.4, 0.18, 32, 1, false, Math.PI * 0.65, Math.PI * 0.7),
      blackStoneMat
    );
    daisMesh.position.set(0, 0.09, -5.6);
    variantGroup.add(daisMesh);

    // Escritorio curvo monolítico del Líder con luz debajo
    const leaderDesk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.9), blackStoneMat);
    leaderDesk.position.set(0, 0.76, -5.6);
    leaderDesk.castShadow = true;
    variantGroup.add(leaderDesk);

    const leaderUnderglow = new THREE.PointLight(colors.redSecurity, 0.8, 3.0, 2.0);
    leaderUnderglow.position.set(0, 0.35, -5.6);
    variantGroup.add(leaderUnderglow);

    // D. 8 PUESTOS EN ANILLO ALREDEDOR DEL NÚCLEO (Dos arcos de 4 puestos)
    const deskRadius = 6.8;
    const angles = [
      -0.65, -0.35, 0.35, 0.65, // Arco frontal/lateral
      Math.PI - 0.65, Math.PI - 0.35, Math.PI + 0.35, Math.PI + 0.65 // Arco posterior
    ];

    builder.personControllers.forEach((ctrl, personId) => {
      let targetX = 0;
      let targetZ = 0;
      let targetRotY = 0;

      if (ctrl.isLeader) {
        targetX = 0;
        targetZ = -5.6;
        targetRotY = 0;
      } else {
        const pNum = parseInt(personId.replace('puesto-', ''), 10) || 1;
        const angle = angles[(pNum - 1) % angles.length];
        targetX = Math.sin(angle) * deskRadius;
        targetZ = Math.cos(angle) * deskRadius;
        targetRotY = angle + Math.PI; // Mirando hacia el núcleo central
      }

      // Reubicar raíz del agente
      if (ctrl.root) {
        ctrl.root.position.set(targetX, ctrl.isLeader ? 0.18 : 0, targetZ);
        ctrl.root.rotation.y = targetRotY;
      }

      // Adaptar el escritorio y monitores
      if (ctrl.deskObj?.group) {
        ctrl.deskObj.group.position.set(targetX, 0, targetZ);
        ctrl.deskObj.group.rotation.y = targetRotY;
        ctrl.deskObj.group.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry?.type === 'BoxGeometry' && child.scale?.y < 0.2) {
              child.material = blackStoneMat; // Piedra negra pulida
            }
            if (child.geometry?.type === 'CylinderGeometry') {
              child.material = steelMat; // Estructura de acero cepillado
            }
          }
        });
      }

      // Vestir al agente con atuendo de analista nocturno
      if (ctrl.upperBody && !ctrl.isBrain) {
        ctrl.upperBody.traverse((part) => {
          if (part.isMesh && part.material) {
            part.material = new THREE.MeshStandardMaterial({
              color: 0x111317,
              roughness: 0.75
            });
          }
        });
      }
    });

    // E. PARED PERIMETRAL CURVA CON MURO DE PANTALLAS Y PANELES DE BRONCE
    const wallRadius = 15.2;
    // Muro cilíndrico exterior
    const outerWallGeo = new THREE.CylinderGeometry(wallRadius, wallRadius, 4.6, 48, 1, true, -Math.PI * 0.75, Math.PI * 1.5);
    const outerWall = new THREE.Mesh(outerWallGeo, bronzeMat);
    outerWall.position.set(0, 2.3, 0);
    variantGroup.add(outerWall);

    // Muro de pantallas continuo que sigue la curva
    const screenWallGeo = new THREE.CylinderGeometry(wallRadius - 0.1, wallRadius - 0.1, 1.8, 36, 1, true, -Math.PI * 0.65, Math.PI * 1.3);
    const screenWall = new THREE.Mesh(screenWallGeo, new THREE.MeshBasicMaterial({
      map: cyberWallTex,
      side: THREE.DoubleSide
    }));
    screenWall.position.set(0, 2.5, 0);
    variantGroup.add(screenWall);

    // Troneras verticales estrechas con vista a Dubái de noche
    [-1.2, -0.6, 0.6, 1.2].forEach((ta) => {
      const tx = Math.sin(ta) * (wallRadius - 0.05);
      const tz = Math.cos(ta) * (wallRadius - 0.05);
      const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.6), new THREE.MeshBasicMaterial({ map: nightSkyTex }));
      slit.position.set(tx, 2.2, tz);
      slit.rotation.y = ta + Math.PI;
      variantGroup.add(slit);
    });

    // F. ENTRADA TIPO BÓVEDA CON PUERTA PIVOTANTE DE ACERO CEPILLADO
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0, 14.8);

    // Marco monumental de metal oscuro
    const portalFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.8, 0.8), bronzeMat);
    portalFrame.position.set(0, 1.9, 0);
    portalGroup.add(portalFrame);

    // Abertura del portal
    const portalHole = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.85), new THREE.MeshBasicMaterial({ color: 0x07090d }));
    portalHole.position.set(0, 1.6, 0);
    portalGroup.add(portalHole);

    // Gran puerta redonda/pivotante de acero cepillado abierta
    const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.16, 32), steelMat);
    vaultDoor.rotation.x = Math.PI / 2;
    vaultDoor.rotation.y = 0.55; // Abierta en ángulo de 30°
    vaultDoor.position.set(-1.1, 1.6, 0.6);
    portalGroup.add(vaultDoor);

    // Pernos radiales de bloqueo de la bóveda
    for (let b = 0; b < 8; b++) {
      const boltAngle = (b * Math.PI * 2) / 8;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 12), steelMat);
      bolt.position.set(
        -1.1 + Math.sin(boltAngle) * 1.4,
        1.6 + Math.cos(boltAngle) * 1.4,
        0.6
      );
      bolt.rotation.z = -boltAngle;
      portalGroup.add(bolt);
    }

    variantGroup.add(portalGroup);

    // G. TECHO EN ANILLOS CONCÉNTRICOS, RANURAS CIRCULARES Y ÓCULO
    const ceilingDisc = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 16.5, 0.15, 48), bronzeMat);
    ceilingDisc.position.set(0, 4.4, 0);
    variantGroup.add(ceilingDisc);

    // Ranuras circulares de luz fría (#CFE3F2)
    [5.4, 9.8, 13.6].forEach((sr) => {
      const slot = new THREE.Mesh(
        new THREE.RingGeometry(sr - 0.06, sr + 0.06, 48),
        new THREE.MeshBasicMaterial({ color: colors.coldSlotLight, side: THREE.DoubleSide })
      );
      slot.rotation.x = Math.PI / 2;
      slot.position.set(0, 4.32, 0);
      variantGroup.add(slot);
    });

    // Óculo central sobre el núcleo cilíndrico
    const oculus = new THREE.Mesh(
      new THREE.CircleGeometry(2.4, 36),
      new THREE.MeshBasicMaterial({ color: colors.coldSlotLight, side: THREE.DoubleSide })
    );
    oculus.rotation.x = Math.PI / 2;
    oculus.position.set(0, 4.31, 0);
    variantGroup.add(oculus);

    // Luz cenital focalizada del óculo
    const oculusLight = new THREE.PointLight(colors.coldSlotLight, 1.2, 9.0, 1.8);
    oculusLight.position.set(0, 4.1, 0);
    variantGroup.add(oculusLight);
  }
}
