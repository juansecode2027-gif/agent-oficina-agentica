/**
 * ============================================================================
 * VARIANTES ARQUITECTÓNICAS · OFICINA DE CIBERSEGURIDAD (TORRE P51–P56)
 * ============================================================================
 * Espacios y estructura de la Oficina de Frontend, vestidos con la calidez
 * y los materiales de la foto de la sala:
 *
 * 1. Propuesta 1 · «Mañana» (`?concept=oficina-ciberseguridad&diseno=manana` o por defecto)
 *    - Marfil cálido con molduras de paneles en el muro del fondo.
 *    - Pantallas enmarcadas en roble claro natural (#C9A47A).
 *    - Textiles predominantes: bouclé blanco, cortinas de lino, alfombras de lana crema.
 *    - Piedra solo en la mesa de centro redonda.
 *
 * 2. Propuesta 2 · «Travertino» (`?concept=oficina-ciberseguridad&diseno=travertino`)
 *    - Muro del fondo revestido en grandes placas de travertino con juntas finas (#E2D6C3).
 *    - Pantallas enmarcadas en latón cepillado (#B89664).
 *    - Escritorios con cubierta de travertino sobre base de roble dorado (#B98F5E).
 *    - Plataforma del Líder en travertino con canto de roble.
 *    - Más latón en bases, remates y marcos.
 *
 * Ambas propuestas:
 * - 8 puestos en dos islas de 4 puestos cada una, plataforma circular del Líder al centro y Juanse al frente.
 * - Ventanal lateral izquierdo con cortinas de lino translúcido recogidas y vista a Dubái de mañana.
 * - Racks de la esquina convertidos en gabinetes de roble con cubierta de travertino y puertas de vidrio esmerilado.
 * - Zona lounge con sofás curvos de bouclé blanco, mesa redonda de travertino con orquídeas y libros.
 * - Lámparas de arco con cúpula de acero cromado (#C8CBCF).
 * - Ficus en maceta clara y plantas verdes en esquinas.
 * - Espejo redondo con repisas y mesas auxiliares.
 */

import * as THREE from 'three';

// ============================================================================
// 1. GENERADORES DE TEXTURAS PROCEDURALES EN ALTA RESOLUCIÓN (HD)
// ============================================================================

/**
 * Textura de tablas anchas de Roble Claro natural (o dorado para Travertino).
 */
export function createLightOakFloorTexture(isTravertino = false) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Base roble claro (#C9A47A) o roble dorado (#B98F5E)
  const baseColor = isTravertino ? '#B98F5E' : '#C9A47A';
  const lightColor = isTravertino ? '#CEAA7B' : '#DCB992';
  const darkColor = isTravertino ? '#9A7144' : '#AA8258';

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 1024, 1024);

  // Tablas anchas de 128 px
  const plankH = 128;
  for (let y = 0; y < 1024; y += plankH) {
    const shift = (y / plankH) % 2 === 0 ? 0 : 256;

    // Vetas longitudinales suaves dentro de cada tabla
    for (let i = 0; i < 70; i++) {
      const py = y + Math.random() * plankH;
      const alpha = 0.04 + Math.random() * 0.08;
      ctx.strokeStyle = Math.random() > 0.5 ? lightColor : darkColor;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1 + Math.random() * 2.5;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.bezierCurveTo(340, py + (Math.random() - 0.5) * 6, 680, py + (Math.random() - 0.5) * 6, 1024, py);
      ctx.stroke();
    }

    // Juntas finas entre tablas horizontales
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = 'rgba(60, 42, 25, 0.55)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();

    // Juntas transversales escalonadas
    for (let x = shift; x < 1024; x += 512) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + plankH);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1.0;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de piedra Travertino crema con poros y sedimentación (#E2D6C3).
 */
export function createTravertineTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Base travertino crema (#E2D6C3)
  ctx.fillStyle = '#E2D6C3';
  ctx.fillRect(0, 0, 1024, 1024);

  // Bandas sedimentarias horizontales sutiles
  for (let y = 0; y < 1024; y += 4) {
    const alpha = 0.03 + Math.random() * 0.06;
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(245, 238, 228, 0.4)' : 'rgba(195, 178, 155, 0.35)';
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y + (Math.random() - 0.5) * 3);
    ctx.stroke();
  }

  // Poros y cavidades minerales alargadas características del travertino
  for (let i = 0; i < 450; i++) {
    const px = Math.random() * 1024;
    const py = Math.random() * 1024;
    const pw = 4 + Math.random() * 14;
    const ph = 1.2 + Math.random() * 2.2;
    ctx.fillStyle = Math.random() > 0.6 ? 'rgba(155, 138, 118, 0.45)' : 'rgba(180, 162, 142, 0.35)';
    ctx.fillRect(px, py, pw, ph);
  }

  // Juntas de placas grandes (2x2 módulos en el lienzo)
  ctx.strokeStyle = 'rgba(130, 115, 95, 0.5)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(512, 0);
  ctx.lineTo(512, 1024);
  ctx.moveTo(0, 512);
  ctx.lineTo(1024, 512);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de pared Marfil cálido con molduras de paneles rectangulares en relieve (#F3EEE6).
 */
export function createIvoryPanelMoldingTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Base marfil cálido (#F3EEE6)
  ctx.fillStyle = '#F3EEE6';
  ctx.fillRect(0, 0, 1024, 1024);

  // Micro-textura de yeso liso
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 255, 255, 0.2)' : 'rgba(220, 212, 202, 0.15)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Dibujar 2 marcos rectangulares clásicos de molduras
  const drawMoldingFrame = (x, y, w, h) => {
    // Sombra exterior
    ctx.strokeStyle = 'rgba(160, 150, 138, 0.25)';
    ctx.lineWidth = 8;
    ctx.strokeRect(x, y, w, h);

    // Resalte superior/izquierdo claro (#F7F3EC)
    ctx.strokeStyle = '#F7F3EC';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + h);
    ctx.stroke();

    // Sombra inferior/derecha oscura
    ctx.strokeStyle = 'rgba(150, 140, 128, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.stroke();

    // Bisel interior fino
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
  };

  drawMoldingFrame(48, 80, 430, 860);
  drawMoldingFrame(546, 80, 430, 860);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de tejido Bouclé blanco con relieve (#F5F1EA).
 */
export function createBoucleTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#F5F1EA';
  ctx.fillRect(0, 0, 512, 512);

  // Bucles y nudos característicos del tejido bouclé
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1.5 + Math.random() * 2.5;

    // Sombra del nudo
    ctx.fillStyle = 'rgba(180, 170, 155, 0.28)';
    ctx.beginPath();
    ctx.arc(x + 1, y + 1, r, 0, Math.PI * 2);
    ctx.fill();

    // Resalte luminoso blanco del bucle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de lana crema con textura para las alfombras (#EAE2D6).
 */
export function createWoolRugTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#EAE2D6';
  ctx.fillRect(0, 0, 1024, 1024);

  // Textura orgánica de bucles de lana
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 255, 255, 0.25)' : 'rgba(190, 180, 168, 0.22)';
    ctx.fillRect(x, y, 2.0, 2.0);
  }

  // Borde perimetral tejido suave
  ctx.strokeStyle = 'rgba(180, 168, 154, 0.45)';
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, 1008, 1008);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura del gran cuadro de arte abstracto de la foto de referencia.
 * Pinceladas expresivas en carbón, negro, ocre cálido y acentos crema.
 */
export function createAbstractPaintingTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext('2d');

  // Base lienzo marfil cálido texturizado
  ctx.fillStyle = '#F4EFE6';
  ctx.fillRect(0, 0, 1024, 768);

  // Grano fino de lienzo de lino
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(195,182,165,0.22)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 768, 2, 2);
  }

  // Pinceladas expresivas y verticales/horizontales (fieles al cuadro de la foto)
  const strokes = [
    // Trazos verticales en negro carbón profundo
    [220, 120, 260, 640, 56, '#18191e', 0.92],
    [320, 170, 310, 590, 72, '#24252c', 0.88],
    [410, 95, 435, 680, 88, '#141418', 0.95],
    [580, 130, 560, 620, 62, '#1f2026', 0.9],
    [700, 190, 730, 660, 52, '#18191e', 0.88],
    // Trazos transversales y cruces
    [175, 375, 785, 355, 48, '#1f2026', 0.86],
    [235, 235, 625, 245, 42, '#282932', 0.82],
    // Acentos cálidos en ocre dorado, ámbar y siena
    [275, 275, 415, 525, 52, '#C48D42', 0.78],
    [475, 315, 645, 475, 58, '#D8A254', 0.75],
    [355, 135, 485, 225, 38, '#B27A34', 0.82],
    [615, 355, 745, 535, 44, '#C29048', 0.72],
    // Resaltes en crema y blanco roto
    [295, 335, 375, 435, 32, '#F8F5EE', 0.68],
    [445, 255, 535, 315, 28, '#FAF7F2', 0.72],
    [610, 220, 660, 340, 24, '#FDFBF7', 0.65]
  ];

  strokes.forEach(([x1, y1, x2, y2, w, col, a]) => {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'square';
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de cortina de lino translúcido (#F5F1EA).
 */
export function createLinenCurtainTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  ctx.fillStyle = 'rgba(245, 241, 234, 0.85)';
  ctx.fillRect(0, 0, 512, 1024);

  // Pliegues verticales de caída de la cortina
  for (let x = 0; x < 512; x += 32) {
    const grad = ctx.createLinearGradient(x, 0, x + 32, 0);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
    grad.addColorStop(0.5, 'rgba(220, 210, 195, 0.2)');
    grad.addColorStop(1, 'rgba(180, 170, 155, 0.4)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 32, 1024);
  }

  // Trama fina de lino
  for (let y = 0; y < 1024; y += 4) {
    ctx.strokeStyle = 'rgba(210, 200, 185, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Textura de vista panorámica de Dubái con luz de mañana (#BFD6E8).
 */
export function createDubaiMorningSkylineTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Cielo matutino con suave gradiente dorado/azul cielo (#BFD6E8)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0, '#8DB4D6');
  skyGrad.addColorStop(0.45, '#BFD6E8');
  skyGrad.addColorStop(0.85, '#FCE8CC'); // Resplandor dorado de la mañana
  skyGrad.addColorStop(1, '#FFE9D0');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Sol suave de la mañana
  const sunGrad = ctx.createRadialGradient(280, 220, 10, 280, 220, 180);
  sunGrad.addColorStop(0, 'rgba(255, 250, 230, 0.95)');
  sunGrad.addColorStop(0.35, 'rgba(255, 235, 190, 0.45)');
  sunGrad.addColorStop(1, 'rgba(255, 235, 190, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Siluetas de torres de Dubái y Burj Khalifa en la distancia
  const towers = [
    { x: 60, w: 55, h: 220 },
    { x: 140, w: 40, h: 260 },
    { x: 210, w: 70, h: 320 },
    { x: 310, w: 85, h: 420 }, // Aguja icónica
    { x: 420, w: 50, h: 240 },
    { x: 500, w: 65, h: 280 },
    { x: 600, w: 75, h: 300 },
    { x: 710, w: 55, h: 230 },
    { x: 800, w: 85, h: 270 }
  ];

  ctx.fillStyle = 'rgba(145, 172, 198, 0.45)';
  towers.forEach((t) => {
    ctx.fillRect(t.x, 512 - t.h, t.w, t.h);
    if (t.w > 65) {
      ctx.fillRect(t.x + t.w / 2 - 2, 512 - t.h - 45, 4, 45); // Espira
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// 2. CONSTRUCCIÓN ESCULTÓRICA: LÁMPARA DE ARCO EN ACERO CROMADO (#C8CBCF)
// ============================================================================

export function buildChromeArcLamp() {
  const group = new THREE.Group();

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xc8cbcf,
    metalness: 0.95,
    roughness: 0.12
  });

  // Base pesada de mármol o piedra blanca en el piso
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xf5f1ea, roughness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.12, 24), baseMat);
  base.position.set(0, 0.06, 0);
  base.castShadow = true;
  group.add(base);

  // Mástil vertical inicial
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.2, 16), chromeMat);
  pole.position.set(0, 1.15, 0);
  group.add(pole);

  // Arco curvo de acero cromado elegante
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 2.2, 0),
    new THREE.Vector3(0, 4.4, 1.2),
    new THREE.Vector3(0, 3.5, 2.6)
  );
  const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.02, 12, false);
  const arcMesh = new THREE.Mesh(tubeGeo, chromeMat);
  group.add(arcMesh);

  // Cúpula semiesférica reflectante en el extremo
  const domeMat = chromeMat;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    domeMat
  );
  dome.position.set(0, 3.5, 2.6);
  dome.rotation.x = Math.PI;
  dome.castShadow = true;
  group.add(dome);

  // Foco cálido en el interior de la cúpula
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3e0 })
  );
  bulb.position.set(0, 3.42, 2.6);
  group.add(bulb);

  const arcLight = new THREE.PointLight(0xffedd5, 0.85, 7.5, 1.8);
  arcLight.position.set(0, 3.35, 2.6);
  group.add(arcLight);

  return group;
}

// ============================================================================
// 3. CONSTRUCCIÓN DE LA ZONA LOUNGE CURVA EN BOUCLÉ BLANCO
// ============================================================================

export function buildBoucleLoungeArea(isTravertino = false) {
  const group = new THREE.Group();

  const boucleMat = new THREE.MeshStandardMaterial({
    map: createBoucleTexture(),
    color: 0xf5f1ea,
    roughness: 0.85,
    metalness: 0.02
  });

  const stoneTopMat = new THREE.MeshStandardMaterial({
    map: createTravertineTexture(),
    roughness: 0.28,
    metalness: 0.05
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb89664,
    metalness: 0.9,
    roughness: 0.25
  });

  const oakMat = new THREE.MeshStandardMaterial({
    map: createLightOakFloorTexture(isTravertino),
    roughness: 0.45,
    metalness: 0.05
  });

  // A. Sofá curvo modular en bouclé blanco
  const sofaRadius = 2.4;
  const sofaArc = Math.PI * 0.55;
  const sofaCurveGeo = new THREE.CylinderGeometry(sofaRadius, sofaRadius, 0.45, 24, 1, false, -sofaArc / 2, sofaArc);
  const sofaSeat = new THREE.Mesh(sofaCurveGeo, boucleMat);
  sofaSeat.position.set(0, 0.28, 0);
  sofaSeat.castShadow = true;
  group.add(sofaSeat);

  // Respaldo curvo suave
  const backGeo = new THREE.CylinderGeometry(sofaRadius + 0.15, sofaRadius + 0.15, 0.55, 24, 1, false, -sofaArc / 2, sofaArc);
  const sofaBack = new THREE.Mesh(backGeo, boucleMat);
  sofaBack.position.set(0, 0.65, 0);
  sofaBack.castShadow = true;
  group.add(sofaBack);

  // Manta tejida sobre el brazo del sofá (camel cálido)
  const throwMat = new THREE.MeshStandardMaterial({ color: 0xc49a6c, roughness: 0.92 });
  const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.65), throwMat);
  throwBlanket.position.set(Math.sin(sofaArc / 2) * sofaRadius, 0.72, Math.cos(sofaArc / 2) * sofaRadius);
  throwBlanket.rotation.y = 0.45;
  throwBlanket.castShadow = true;
  group.add(throwBlanket);

  // B. Mesa de centro redonda de piedra travertino sobre patas cilíndricas con remates de latón
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.05, 32), stoneTopMat);
  tableTop.position.set(0, 0.42, 1.5);
  tableTop.castShadow = true;
  group.add(tableTop);

  // 3 patas cilíndricas blancas con anillo de latón
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const lx = Math.sin(angle) * 0.42;
    const lz = 1.5 + Math.cos(angle) * 0.42;

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 16), boucleMat);
    leg.position.set(lx, 0.2, lz);
    group.add(leg);

    const brassCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16), brassMat);
    brassCap.position.set(lx, 0.03, lz);
    group.add(brassCap);
  }

  // Libros de arte apilados sobre la mesa
  const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.32), new THREE.MeshStandardMaterial({ color: 0x2d3748, roughness: 0.7 }));
  book1.position.set(-0.12, 0.46, 1.45);
  group.add(book1);

  const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.3), new THREE.MeshStandardMaterial({ color: 0xf5f1ea, roughness: 0.8 }));
  book2.position.set(-0.11, 0.49, 1.46);
  book2.rotation.y = 0.12;
  group.add(book2);

  // Cuenco de cerámica blanca moteada y jarrón con orquídeas
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.25 }));
  bowl.position.set(0.18, 0.47, 1.35);
  group.add(bowl);

  // Jarrón con orquídeas blancas y amarillas
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.24, 16), stoneTopMat);
  vase.position.set(0.15, 0.56, 1.65);
  group.add(vase);

  // Varas de orquídeas
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 0.6 });
  const petalWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const petalYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });

  for (let s = 0; s < 3; s++) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.45, 8), stemMat);
    stem.position.set(0.15 + (s - 1) * 0.04, 0.82, 1.65 + (s % 2) * 0.03);
    stem.rotation.z = (s - 1) * 0.18;
    group.add(stem);

    // Flor
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), s === 1 ? petalYellow : petalWhite);
    flower.position.set(0.15 + (s - 1) * 0.07, 1.02, 1.65);
    group.add(flower);
  }

  return group;
}

// ============================================================================
// 4. GRAN CONSOLA FLOTANTE Y CUADRO DE ARTE ABSTRACTO (PARED DERECHA)
// ============================================================================

export function buildFloatingConsoleAndArtwork(isTravertino = false) {
  const credenzaGroup = new THREE.Group();
  credenzaGroup.position.set(16.75, 0, 1.2);
  credenzaGroup.rotation.y = -Math.PI / 2;

  const oakMat = new THREE.MeshStandardMaterial({
    map: createLightOakFloorTexture(isTravertino),
    roughness: 0.45,
    metalness: 0.05
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb89664,
    metalness: 0.9,
    roughness: 0.25
  });

  // Mueble credenza bajo suspendido en pared derecha
  const credenzaMat = isTravertino
    ? new THREE.MeshStandardMaterial({ map: createTravertineTexture(), roughness: 0.35 })
    : new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.4 });

  const credenzaTopMat = isTravertino
    ? new THREE.MeshStandardMaterial({ map: createTravertineTexture(), roughness: 0.28 })
    : oakMat;

  // Cuerpo suspendido flotante
  const credenzaBody = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.52, 0.55), credenzaMat);
  credenzaBody.position.set(0, 0.95, 0.28);
  credenzaBody.castShadow = true;
  credenzaGroup.add(credenzaBody);

  // Cubierta superior refinada
  const credenzaTop = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.04, 0.58), credenzaTopMat);
  credenzaTop.position.set(0, 1.23, 0.28);
  credenzaGroup.add(credenzaTop);

  // Tira de luz LED cálida inferior rasante al piso
  const underGlow = new THREE.PointLight(0xffedd5, 0.45, 2.5, 2.0);
  underGlow.position.set(0, 0.5, 0.35);
  credenzaGroup.add(underGlow);

  // Gran cuadro de arte abstracto de la foto
  const artFrameMat = isTravertino ? brassMat : oakMat;
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.1, 0.06), artFrameMat);
  artFrame.position.set(0, 2.85, 0.06);
  credenzaGroup.add(artFrame);

  const canvasMat = new THREE.MeshStandardMaterial({
    map: createAbstractPaintingTexture(),
    roughness: 0.85,
    metalness: 0.02
  });
  const artCanvas = new THREE.Mesh(new THREE.PlaneGeometry(3.48, 1.98), canvasMat);
  artCanvas.position.set(0, 2.85, 0.1);
  credenzaGroup.add(artCanvas);

  // Luz cenital lineal que baña el cuadro (cove wash light)
  const artWashLight = new THREE.PointLight(0xfff7ed, 0.65, 4.2, 1.8);
  artWashLight.position.set(0, 4.4, 0.8);
  credenzaGroup.add(artWashLight);

  // Maceta de orquídeas blancas sobre el extremo de la credenza
  const orchidPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.14, 0.28, 20),
    new THREE.MeshStandardMaterial({ color: 0xf5f2ec, roughness: 0.25 })
  );
  orchidPot.position.set(-2.0, 1.4, 0.28);
  credenzaGroup.add(orchidPot);

  for (let s = 0; s < 4; s++) {
    const oStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 0.6 })
    );
    oStem.position.set(-2.0 + (s - 1.5) * 0.06, 1.75, 0.28 + (s % 2) * 0.04);
    oStem.rotation.z = (s - 1.5) * 0.15;
    credenzaGroup.add(oStem);

    // Flores de orquídea blanca pura
    for (let f = 0; f < 3; f++) {
      const oPetal = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28 })
      );
      oPetal.position.set(
        -2.0 + (s - 1.5) * 0.06 + (f - 1) * 0.03,
        1.88 + f * 0.09,
        0.28 + (s % 2) * 0.04
      );
      credenzaGroup.add(oPetal);
    }
  }

  return credenzaGroup;
}

// ============================================================================
// 5. APLICACIÓN DE VARIANTES: «MAÑANA» VS. «TRAVERTINO»
// ============================================================================

export function applyCiberseguridadDesignVariant(builder, variantName = 'travertino') {
  if (!builder || !builder.scene) return;

  const infra = builder.categoryGroups.infra;
  if (!infra) return;

  // 1. Limpieza de variantes previas si existieran
  if (builder._ciberseguridadVariantGroup) {
    builder.scene.remove(builder._ciberseguridadVariantGroup);
    builder._ciberseguridadVariantGroup = null;
  }

  const isTravertino = variantName === 'travertino';
  const variantGroup = new THREE.Group();
  variantGroup.name = `ciberseguridad-variant-${variantName}`;
  builder._ciberseguridadVariantGroup = variantGroup;
  builder.scene.add(variantGroup);

  builder.theme.designVariant = isTravertino ? 'travertino' : 'manana';
  builder.theme.designTitle = isTravertino
    ? 'Travertino (Piedra, Roble Dorado y Latón)'
    : 'Mañana (Roble Claro, Lino y Bouclé)';

  // Paleta de materiales de superlujo
  const colors = {
    ivoryWall: 0xf3eee6,
    moldingLight: 0xf7f3ec,
    oakLight: isTravertino ? 0xb98f5e : 0xc9a47a,
    travertine: 0xe2d6c3,
    brass: 0xb89664,
    chrome: 0xc8cbcf,
    boucle: 0xf5f1ea,
    woolRug: 0xeae2d6,
    redAccent: 0xef4444 // Rojo discreto de ciberseguridad
  };

  const oakTex = createLightOakFloorTexture(isTravertino);
  const travertineTex = createTravertineTexture();
  const moldingTex = createIvoryPanelMoldingTexture();
  const woolRugTex = createWoolRugTexture();
  const linenTex = createLinenCurtainTexture();
  const morningSkyTex = createDubaiMorningSkylineTexture();

  // Materiales PBR
  const oakFloorMat = new THREE.MeshStandardMaterial({
    map: oakTex,
    roughness: 0.48,
    metalness: 0.04
  });

  const wallMat = isTravertino
    ? new THREE.MeshStandardMaterial({
        map: travertineTex,
        roughness: 0.42,
        metalness: 0.05
      })
    : new THREE.MeshStandardMaterial({
        map: moldingTex,
        roughness: 0.65,
        metalness: 0.02
      });

  const brassMat = new THREE.MeshStandardMaterial({
    color: colors.brass,
    metalness: 0.9,
    roughness: 0.22
  });

  const oakTrimMat = new THREE.MeshStandardMaterial({
    map: oakTex,
    roughness: 0.45,
    metalness: 0.05
  });

  const travertineMat = new THREE.MeshStandardMaterial({
    map: travertineTex,
    roughness: 0.35,
    metalness: 0.05
  });

  const woolRugMat = new THREE.MeshStandardMaterial({
    map: woolRugTex,
    roughness: 0.88,
    metalness: 0.02
  });

  // A. PISO DE ROBLE CLARO (Reemplaza el mármol frío de Frontend)
  const mainFloor = infra.children.find(
    (c) => c.isMesh && c.geometry === builder.geos.box1 && c.scale.x > 30
  );
  if (mainFloor) {
    mainFloor.visible = true;
    mainFloor.material = oakFloorMat;
  }

  // B. MUROS: MARFIL CÁLIDO CON MOLDURAS O TRAVERTINO
  infra.traverse((c) => {
    if (c.isMesh && (c.scale.x > 30 || c.scale.z > 18) && c.position.y > 2.0) {
      c.visible = true;
      c.material = wallMat;
    }
  });

  // C. ALFOMBRAS DE LANA CREMA CON BORDES REDONDEADOS
  // 1. Alfombra bajo la isla izquierda (4 puestos: x < 0)
  const leftRug = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 8.4), woolRugMat);
  leftRug.rotation.x = -Math.PI / 2;
  leftRug.position.set(-4.1, 0.015, -1.5);
  leftRug.receiveShadow = true;
  variantGroup.add(leftRug);

  // 2. Alfombra bajo la isla derecha (4 puestos: x > 0)
  const rightRug = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 8.4), woolRugMat);
  rightRug.rotation.x = -Math.PI / 2;
  rightRug.position.set(4.1, 0.015, -1.5);
  rightRug.receiveShadow = true;
  variantGroup.add(rightRug);

  // 3. Alfombra monumental delante de Juanse
  const juanseRug = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 4.6), woolRugMat);
  juanseRug.rotation.x = -Math.PI / 2;
  juanseRug.position.set(0.0, 0.016, 6.2);
  juanseRug.receiveShadow = true;
  variantGroup.add(juanseRug);

  // D. PLATAFORMA CIRCULAR DEL LÍDER
  // En «Mañana»: Roble claro con canto de piedra crema
  // En «Travertino»: Travertino con canto de roble
  const leaderPlatformGroup = new THREE.Group();
  leaderPlatformGroup.position.set(0.0, 0.0, 0.2);

  const platMat = isTravertino ? travertineMat : oakTrimMat;
  const rimMat = isTravertino ? oakTrimMat : travertineMat;

  const platformBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.25, 0.12, 36), platMat);
  platformBase.position.y = 0.06;
  platformBase.receiveShadow = true;
  leaderPlatformGroup.add(platformBase);

  // Canto perimetral contrastante
  const platformRim = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.024, 12, 36), rimMat);
  platformRim.rotation.x = Math.PI / 2;
  platformRim.position.y = 0.12;
  leaderPlatformGroup.add(platformRim);

  // Tira de luz cálida rasante en el perímetro inferior
  const platLight = new THREE.PointLight(0xffedd5, 0.5, 3.2, 1.8);
  platLight.position.set(0, 0.18, 0);
  leaderPlatformGroup.add(platLight);

  variantGroup.add(leaderPlatformGroup);

  // E. VENTANAL LATERAL IZQUIERDO CON CORTINAS DE LINO TRANSLÚCIDO
  // Ocultar muro oeste para dar paso al ventanal panorámico de piso a techo
  infra.children.forEach((c) => {
    if (c.isMesh && Math.abs(c.position.x - (-16.8)) < 0.35) {
      c.visible = false;
    }
  });

  const windowGroup = new THREE.Group();
  windowGroup.position.set(-16.8, 3.2, 0);

  // Imagen panorámica de Dubái de mañana con el sol entrando
  const skyMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(21.2, 6.4),
    new THREE.MeshBasicMaterial({ map: morningSkyTex })
  );
  skyMesh.rotation.y = Math.PI / 2;
  skyMesh.position.set(0.05, 0, 0);
  windowGroup.add(skyMesh);

  // Marcos esbeltos de ventana en bronce claro / blanco cálido
  const windowFrameMat = new THREE.MeshStandardMaterial({
    color: isTravertino ? colors.brass : 0xf7f3ec,
    metalness: isTravertino ? 0.85 : 0.2,
    roughness: 0.35
  });

  for (let wz = -10.5; wz <= 10.5; wz += 3.5) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 6.4, 0.08), windowFrameMat);
    mullion.position.set(0.02, 0, wz);
    windowGroup.add(mullion);

    // Cortinas de lino translúcido recogidas a los lados de cada tramo
    const curtainMat = new THREE.MeshStandardMaterial({
      map: linenTex,
      transparent: true,
      opacity: 0.78,
      roughness: 0.9,
      side: THREE.DoubleSide
    });

    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 6.2), curtainMat);
    curtain.rotation.y = Math.PI / 2;
    curtain.position.set(-0.04, 0, wz + 0.45);
    windowGroup.add(curtain);
  }

  // Ficus en maceta clara junto al ventanal
  const ficusMat = new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 0.55 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xf5f1ea, roughness: 0.35 });

  const ficusPot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.65, 24), potMat);
  ficusPot.position.set(-15.6, 0.32, 4.5);
  ficusPot.castShadow = true;
  variantGroup.add(ficusPot);

  const ficusTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.4, 12), new THREE.MeshStandardMaterial({ color: 0x5a4635 }));
  ficusTrunk.position.set(-15.6, 1.3, 4.5);
  variantGroup.add(ficusTrunk);

  for (let f = 0; f < 6; f++) {
    const leafBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), ficusMat);
    const fa = (f * Math.PI * 2) / 6;
    leafBall.position.set(-15.6 + Math.sin(fa) * 0.25, 1.8 + (f % 3) * 0.25, 4.5 + Math.cos(fa) * 0.25);
    leafBall.scale.set(1.2, 0.8, 1.2);
    variantGroup.add(leafBall);
  }

  variantGroup.add(windowGroup);

  // F. GABINETES DE ROBLE CON TRAVERTINO (Reemplaza los racks de servidores de la esquina izquierda)
  // Ocultar racks de servidores estándar de infraestructura si existen
  infra.traverse((c) => {
    if (c.isMesh && c.material === builder.mats.serverRack) {
      c.visible = false;
    }
  });

  const cabinetGroup = new THREE.Group();
  cabinetGroup.position.set(-13.8, 0, -8.6);

  // Cuerpo del mueble en roble claro
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 1.0), oakTrimMat);
  cabBody.position.set(0, 1.2, 0);
  cabBody.castShadow = true;
  cabinetGroup.add(cabBody);

  // Cubierta de travertino pulido
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.08, 1.15), travertineMat);
  cabTop.position.set(0, 2.44, 0);
  cabTop.castShadow = true;
  cabinetGroup.add(cabTop);

  // Puertas de vidrio esmerilado con perfiles de latón/roble y LEDs interiores suaves
  const frostedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.38,
    roughness: 0.35,
    transmission: 0.55
  });

  for (let gx = -1.4; gx <= 1.4; gx += 0.95) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.04), frostedGlassMat);
    door.position.set(gx, 1.15, 0.52);
    cabinetGroup.add(door);

    // Tirador fino en latón
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.35, 0.04), brassMat);
    handle.position.set(gx + 0.35, 1.15, 0.56);
    cabinetGroup.add(handle);

    // Fulgor interior suave de los servidores (ciberseguridad)
    const ledIndicator = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.02, 0.02),
      new THREE.MeshBasicMaterial({ color: gx < 0 ? 0x38bdf8 : colors.redAccent })
    );
    ledIndicator.position.set(gx, 1.4, 0.35);
    cabinetGroup.add(ledIndicator);
  }

  variantGroup.add(cabinetGroup);

  // G. ZONA LOUNGE CURVA EN BOUCLÉ BLANCO CON MESA DE TRAVERTINO (Lado derecho)
  const loungeArea = buildBoucleLoungeArea(isTravertino);
  loungeArea.position.set(13.2, 0, -1.8);
  variantGroup.add(loungeArea);

  // G2. GRAN CONSOLA FLOTANTE Y CUADRO DE ARTE ABSTRACTO (Pared derecha)
  const credenzaGroup = buildFloatingConsoleAndArtwork(isTravertino);
  variantGroup.add(credenzaGroup);

  // H. LÁMPARAS DE ARCO CROMADAS (#C8CBCF)
  // 1. Sobre la zona lounge
  const loungeArcLamp = buildChromeArcLamp();
  loungeArcLamp.position.set(15.2, 0, -4.5);
  loungeArcLamp.rotation.y = -Math.PI * 0.75;
  variantGroup.add(loungeArcLamp);

  // 2. Sobre la isla izquierda
  const leftArcLamp = buildChromeArcLamp();
  leftArcLamp.position.set(-7.8, 0, -5.2);
  leftArcLamp.rotation.y = Math.PI * 0.35;
  variantGroup.add(leftArcLamp);

  // 3. Sobre la isla derecha
  const rightArcLamp = buildChromeArcLamp();
  rightArcLamp.position.set(7.8, 0, -5.2);
  rightArcLamp.rotation.y = -Math.PI * 0.35;
  variantGroup.add(rightArcLamp);

  // I. MARCOS DE LAS DOS PANTALLAS DEL FONDO
  // En «Mañana»: Roble claro (#C9A47A) | En «Travertino»: Latón cepillado (#B89664)
  const screenFrameMat = isTravertino ? brassMat : oakTrimMat;

  // 1. Marco para Pantalla Gigante central
  const giantFrame = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.14, 0.12), screenFrameMat);
  giantFrame.position.set(-2.2, 6.4, -10.15);
  variantGroup.add(giantFrame);

  // 2. Marco para Pantalla de Agentes lateral
  const agentsFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 0.12), screenFrameMat);
  agentsFrame.position.set(8.2, 6.4, -10.15);
  variantGroup.add(agentsFrame);

  // J. ADAPTAR LOS 8 PUESTOS, LÍDER Y JUANSE
  // Superficie de escritorios: Crema en «Mañana», Travertino en «Travertino»
  const deskCoverMat = isTravertino ? travertineMat : new THREE.MeshStandardMaterial({
    color: colors.boucle,
    roughness: 0.38,
    metalness: 0.05
  });

  const deskBaseMat = oakTrimMat;
  const chairMat = new THREE.MeshStandardMaterial({
    map: createBoucleTexture(),
    color: colors.boucle,
    roughness: 0.82
  });

  builder.personControllers.forEach((ctrl, personId) => {
    // 1. Escritorio
    if (ctrl.deskObj?.group) {
      ctrl.deskObj.group.traverse((child) => {
        if (child.isMesh) {
          // Cubierta del escritorio
          if (child.geometry?.type === 'BoxGeometry' && child.scale?.y < 0.2) {
            child.material = deskCoverMat;
          }
          // Patas del escritorio
          if (child.geometry?.type === 'CylinderGeometry') {
            child.material = isTravertino ? brassMat : deskBaseMat;
          }
        }
      });
    }

    // 2. Sillas y vestimenta de los analistas de seguridad
    if (ctrl.upperBody && !ctrl.isBrain) {
      // Suéteres y camisas en tonos crema, arena, camel o gris claro
      const analystShirts = [0xf5f1ea, 0xdecbb7, 0xc49a6c, 0xd1d5db, 0xe2d6c3];
      const pIdx = parseInt(personId.replace('puesto-', ''), 10) || 0;
      const shirtColor = analystShirts[pIdx % analystShirts.length];

      ctrl.upperBody.traverse((part) => {
        if (part.isMesh && part.material) {
          part.material = new THREE.MeshStandardMaterial({
            color: shirtColor,
            roughness: 0.85
          });
        }
      });

      // Audífonos de analista de seguridad en algunos puestos
      if (ctrl.headGroup && (personId === 'puesto-1' || personId === 'puesto-3' || personId === 'puesto-7')) {
        const headphoneMat = new THREE.MeshStandardMaterial({
          color: colors.brass,
          metalness: 0.9,
          roughness: 0.2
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

  // L. PLAFÓN CENTRAL DE MADERA SUSPENDIDO EN EL TECHO (Directo de la foto de referencia)
  const ceilingGroup = new THREE.Group();
  ceilingGroup.position.set(0, 6.32, 0);

  // Plafón longitudinal continuo en madera noble
  const ceilingMat = oakTrimMat;
  const ceilingRunner = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 20.8), ceilingMat);
  ceilingRunner.castShadow = true;
  ceilingGroup.add(ceilingRunner);

  // Fosas laterales con luz cálida indirecta perimetral
  const leftCoveLight = new THREE.PointLight(0xffedd5, 0.8, 14.0, 1.8);
  leftCoveLight.position.set(-3.4, -0.15, 0);
  ceilingGroup.add(leftCoveLight);

  const rightCoveLight = new THREE.PointLight(0xffedd5, 0.8, 14.0, 1.8);
  rightCoveLight.position.set(3.4, -0.15, 0);
  ceilingGroup.add(rightCoveLight);

  // Focos empotrados cuadrados a lo largo del plafón de madera (como en la foto)
  const spotMat = isTravertino ? brassMat : new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 });
  for (let sz = -8.0; sz <= 8.0; sz += 4.0) {
    [-1.6, 1.6].forEach((sx) => {
      const spotFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.22), spotMat);
      spotFrame.position.set(sx, -0.045, sz);
      ceilingGroup.add(spotFrame);

      const spotBulb = new THREE.Mesh(
        new THREE.PlaneGeometry(0.16, 0.16),
        new THREE.MeshBasicMaterial({ color: 0xfff7ed })
      );
      spotBulb.rotation.x = Math.PI / 2;
      spotBulb.position.set(sx, -0.05, sz);
      ceilingGroup.add(spotBulb);

      const downLight = new THREE.PointLight(0xffedd5, 0.45, 6.5, 1.6);
      downLight.position.set(sx, -0.3, sz);
      ceilingGroup.add(downLight);
    });
  }

  variantGroup.add(ceilingGroup);
  builder._ciberseguridadCeilingGroup = ceilingGroup;

  // K. ILUMINACIÓN CÁLIDA DE MAÑANA (3.000 K - 3.500 K)
  // Luz del sol suave entrando en diagonal por el ventanal
  if (builder.officeMainLight) {
    builder.officeMainLight.color.setHex(0xfff7ed);
    builder.officeMainLight.intensity = 1.35;
    builder.officeMainLight.position.set(-18, 14, 6);
  }

  if (builder.officeHemiLight) {
    builder.officeHemiLight.color.setHex(0xfffbf5); // Luz de cielo matutino cálido
    builder.officeHemiLight.groundColor.setHex(0xc9a47a); // Rebote en roble claro
    builder.officeHemiLight.intensity = 0.95;
  }
}
