/**
 * ============================================================================
 * VARIANTES DE DISEÑO ARQUITECTÓNICO · OFICINA FRONTEND & UX
 * ============================================================================
 * 1. Diseño «Lujo de Dubái» (`?concept=oficina-frontend&diseno=lujo`)
 *    - Acabados en oro pulido 24k (metales PBR con reflejos especulares).
 *    - Escritorios de cuero fino con costuras doradas sobre madera oscura.
 *    - Tapete de lujo bajo Juanse con patrón geométrico de inspiración árabe (Girih).
 *    - Piso de mármol Calacatta con vetas doradas y juntas de latón.
 *    - Paleta: negro profundo, mármol claro, oro 24k y azul noche / esmeralda.
 *    - Acuario animado con peces y vegetación acuática.
 *    - Ventanal panorámico al Burj Khalifa y skyline de Dubái (Día, Atardecer, Noche).
 *
 * 2. Diseño «Minimalista» (`?concept=oficina-frontend&diseno=minimal`)
 *    - Líneas limpias, orden zen y serenidad visual sin saturación.
 *    - Paleta: Blanco Hueso (#F6F4EE), Roble Claro (#D4BA96), Verde Salvia (#7A9A84) y Terracota (#BD6E53).
 *    - Escritorios de madera clara mate con bordes achaflanados.
 *    - Piso continuo de microcemento pulido mate.
 *    - Acuario minimalista integrado en aparador flotante.
 *    - Ventanal al Burj Khalifa con perfilería ultrafina y luz natural difusa.
 */

import * as THREE from 'three';

// ============================================================================
// 1. GENERADORES DE TEXTURAS PROCEDURALES EN CANVAS (SIN DEPENDENCIAS EXTERNAS)
// ============================================================================

/**
 * Genera textura de mármol Calacatta con vetas doradas y juntas de latón pulido.
 */
function createCalacattaGoldMarbleTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Base blanco marfil suave
  ctx.fillStyle = '#F5F4EE';
  ctx.fillRect(0, 0, 1024, 1024);

  // Vetas suaves de mármol gris cálido
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const rad = 140 + Math.random() * 220;
    const g = ctx.createRadialGradient(x, y, 10, x, y, rad);
    g.addColorStop(0, 'rgba(215, 212, 204, 0.35)');
    g.addColorStop(0.7, 'rgba(235, 233, 227, 0.15)');
    g.addColorStop(1, 'rgba(245, 244, 238, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);
  }

  // Vetas doradas orgánicas de Calacatta
  ctx.strokeStyle = 'rgba(212, 163, 61, 0.42)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawVein = (x0, y0, len, angle) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    let cx = x0;
    let cy = y0;
    for (let step = 0; step < len; step++) {
      cx += Math.cos(angle) * 14 + (Math.random() - 0.5) * 18;
      cy += Math.sin(angle) * 14 + (Math.random() - 0.5) * 18;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  };

  drawVein(80, 120, 48, 0.65);
  drawVein(320, 40, 52, 0.72);
  drawVein(640, 300, 44, 0.68);
  drawVein(120, 680, 56, 0.58);
  drawVein(520, 720, 38, 0.74);

  // Juntas de latón dorado dividiendo losas de 512x512
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 1016, 1016);
  ctx.beginPath();
  ctx.moveTo(512, 0);
  ctx.lineTo(512, 1024);
  ctx.moveTo(0, 512);
  ctx.lineTo(1024, 512);
  ctx.stroke();

  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Genera textura de microcemento pulido mate para el diseño Minimalista.
 */
function createMicrocementTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Base beige-gris cálido
  ctx.fillStyle = '#DCD7CE';
  ctx.fillRect(0, 0, 1024, 1024);

  // Granulado mineral tenue
  const imgData = ctx.getImageData(0, 0, 1024, 1024);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  // Zonas de llaneado de cemento (alisado a mano)
  ctx.fillStyle = 'rgba(245, 243, 238, 0.08)';
  for (let j = 0; j < 16; j++) {
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * 1024,
      Math.random() * 1024,
      120 + Math.random() * 180,
      60 + Math.random() * 90,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Genera tapete geométrico árabe (Girih / estrella islámica de 8 puntas).
 */
function createArabicLuxuryRugTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Fondo azul noche profundo
  ctx.fillStyle = '#0B1B3D';
  ctx.fillRect(0, 0, 1024, 1024);

  // Orla exterior dorada
  ctx.strokeStyle = '#E5A93C';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, 984, 984);

  ctx.strokeStyle = 'rgba(229, 169, 60, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, 944, 944);

  // Medallón central con rosetón de 8 puntas
  const cx = 512;
  const cy = 512;

  const drawStar = (x, y, rOut, rIn, points, fill, stroke) => {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const angle = (i * Math.PI) / points;
      const sx = x + Math.cos(angle) * r;
      const sy = y + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  };

  // Rosetón central concéntrico
  drawStar(cx, cy, 320, 210, 8, '#0E2954', '#E5A93C');
  drawStar(cx, cy, 210, 140, 8, '#1F4287', '#FBBF24');
  drawStar(cx, cy, 120, 75, 8, '#0B1B3D', '#E5A93C');

  // Esquinas
  const corners = [
    [180, 180],
    [844, 180],
    [180, 844],
    [844, 844]
  ];
  corners.forEach(([kx, ky]) => {
    drawStar(kx, ky, 90, 55, 8, '#0E2954', '#E5A93C');
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Genera textura de cuero marrón oscuro con costuras visibles para los escritorios de Lujo.
 */
function createLeatherDeskTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Base cuero chocolate oscuro
  ctx.fillStyle = '#221915';
  ctx.fillRect(0, 0, 512, 512);

  // Grano fino de cuero
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Doble costura perimetral en hilo dorado
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(18, 18, 476, 476);
  ctx.strokeRect(26, 26, 460, 460);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// 2. VENTANAL PANORÁMICO: BURJ KHALIFA Y SKYLINE DE DUBÁI (3 HORAS DEL DÍA)
// ============================================================================

export class DubaiSkylineWindowController {
  constructor(isLujo = true) {
    this.isLujo = isLujo;
    this.group = new THREE.Group();
    this.group.name = 'dubai-skyline-window-group';

    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;

    this.material = new THREE.MeshBasicMaterial({
      map: this.texture,
      side: THREE.FrontSide
    });

    const windowW = 16.6;
    const windowH = 5.2;

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(windowW, windowH), this.material);
    // Ubicado en la pared oeste mirando hacia el interior de la sala (+X)
    this.mesh.position.set(-16.76, 3.2, 0.0);
    this.mesh.rotation.y = Math.PI / 2;
    this.group.add(this.mesh);

    // Marcos y parteluces arquitectónicos
    const frameMat = new THREE.MeshStandardMaterial({
      color: isLujo ? 0xd4af37 : 0x2b333e, // Oro satinado vs Grafito mate
      metalness: isLujo ? 0.88 : 0.25,
      roughness: isLujo ? 0.22 : 0.65
    });

    // Marco exterior (superior, inferior, laterales)
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, windowW + 0.1), frameMat);
    topBar.position.set(-16.73, 3.2 + windowH / 2, 0.0);
    this.group.add(topBar);

    const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, windowW + 0.1), frameMat);
    bottomBar.position.set(-16.73, 3.2 - windowH / 2, 0.0);
    this.group.add(bottomBar);

    // 4 parteluces verticales dividiendo el ventanal en 5 grandes paños panorámicos
    [-5.5, -2.75, 0.0, 2.75, 5.5].forEach((pz) => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, windowH, 0.08), frameMat);
      mullion.position.set(-16.73, 3.2, pz);
      this.group.add(mullion);
    });

    // Vidrio de protección ultra-transparente
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.96,
      opacity: 0.16,
      transparent: true,
      roughness: 0.05,
      reflectivity: 0.3
    });
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(windowW, windowH), glassMat);
    glassPane.position.set(-16.74, 3.2, 0.0);
    glassPane.rotation.y = Math.PI / 2;
    this.group.add(glassPane);

    this.currentPreset = 'noon';
    this.redraw('noon');
  }

  redraw(preset = 'noon') {
    this.currentPreset = preset;
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.clearRect(0, 0, W, H);

    // 1. Cielo según la hora del día
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (preset === 'noon') {
      // Cielo despejado azul brillante de Dubái
      skyGrad.addColorStop(0, '#5390D9');
      skyGrad.addColorStop(0.55, '#84D2F6');
      skyGrad.addColorStop(0.9, '#FBE8A6'); // Calima dorada del desierto
      skyGrad.addColorStop(1, '#E8C78B');
    } else if (preset === 'sunset') {
      // Atardecer dorado / magenta sobre el Golfo Pérsico
      skyGrad.addColorStop(0, '#4C1D95');
      skyGrad.addColorStop(0.35, '#BE185D');
      skyGrad.addColorStop(0.65, '#EA580C');
      skyGrad.addColorStop(0.88, '#F59E0B');
      skyGrad.addColorStop(1, '#D97706');
    } else {
      // Noche profunda con resplandor urbano
      skyGrad.addColorStop(0, '#040711');
      skyGrad.addColorStop(0.65, '#0B132B');
      skyGrad.addColorStop(0.92, '#1C2541');
      skyGrad.addColorStop(1, '#1A2A4A');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Sol o Luna
    if (preset === 'noon') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.beginPath();
      ctx.arc(W * 0.72, 70, 36, 0, Math.PI * 2);
      ctx.fill();
      const corona = ctx.createRadialGradient(W * 0.72, 70, 36, W * 0.72, 70, 160);
      corona.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
      corona.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = corona;
      ctx.fillRect(0, 0, W, H);
    } else if (preset === 'sunset') {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(W * 0.28, H * 0.62, 42, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Estrellas sutiles en la noche
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      for (let s = 0; s < 60; s++) {
        const sx = Math.random() * W;
        const sy = Math.random() * (H * 0.55);
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }
    }

    // 2. Siluetas de Rascacielos secundarios en el horizonte
    const bColor =
      preset === 'noon'
        ? '#6C7A89'
        : preset === 'sunset'
        ? '#3A1E38'
        : '#0A0F1D';

    ctx.fillStyle = bColor;
    const towers = [
      [60, 160, 45],
      [120, 220, 55],
      [200, 190, 60],
      [310, 240, 70],
      [620, 260, 65],
      [710, 210, 50],
      [800, 280, 75],
      [900, 180, 55]
    ];
    towers.forEach(([tx, th, tw]) => {
      ctx.fillRect(tx, H - th, tw, th);
      // Ventanas iluminadas de noche
      if (preset === 'night') {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
        for (let wy = H - th + 15; wy < H - 20; wy += 14) {
          for (let wx = tx + 8; wx < tx + tw - 8; wx += 10) {
            if (Math.random() > 0.4) ctx.fillRect(wx, wy, 4, 6);
          }
        }
        ctx.fillStyle = bColor;
      }
    });

    // 3. BURJ KHALIFA (Centro icónico de la composición en X: 480)
    const bx = 470;
    const baseW = 90;
    const topH = 430; // Altura prominente del rascacielos

    // Silueta escalonada clásica del Burj Khalifa
    ctx.save();
    const bkGrad = ctx.createLinearGradient(bx, H - topH, bx + baseW, H);
    if (preset === 'noon') {
      bkGrad.addColorStop(0, '#E2E8F0');
      bkGrad.addColorStop(0.4, '#CBD5E1');
      bkGrad.addColorStop(1, '#94A3B8');
    } else if (preset === 'sunset') {
      bkGrad.addColorStop(0, '#FDE68A');
      bkGrad.addColorStop(0.3, '#F59E0B');
      bkGrad.addColorStop(1, '#7C2D12');
    } else {
      bkGrad.addColorStop(0, '#1E293B');
      bkGrad.addColorStop(0.5, '#0F172A');
      bkGrad.addColorStop(1, '#020617');
    }
    ctx.fillStyle = bkGrad;

    // Niveles escalonados concéntricos
    ctx.beginPath();
    ctx.moveTo(bx + 45, H - topH); // Aguja central
    ctx.lineTo(bx + 47, H - topH + 50);
    ctx.lineTo(bx + 52, H - topH + 110);
    ctx.lineTo(bx + 58, H - topH + 180);
    ctx.lineTo(bx + 68, H - topH + 260);
    ctx.lineTo(bx + 85, H); // Base derecha
    ctx.lineTo(bx + 5, H); // Base izquierda
    ctx.lineTo(bx + 22, H - topH + 260);
    ctx.lineTo(bx + 32, H - topH + 180);
    ctx.lineTo(bx + 38, H - topH + 110);
    ctx.lineTo(bx + 43, H - topH + 50);
    ctx.closePath();
    ctx.fill();

    // Detalles arquitectónicos en la fachada
    ctx.strokeStyle =
      preset === 'noon'
        ? 'rgba(255, 255, 255, 0.6)'
        : preset === 'sunset'
        ? 'rgba(254, 215, 170, 0.5)'
        : 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 1.2;

    // Aristas verticales de los 3 lóbulos en Y
    ctx.beginPath();
    ctx.moveTo(bx + 45, H - topH);
    ctx.lineTo(bx + 45, H);
    ctx.stroke();

    // Destellos e iluminación nocturna en el Burj Khalifa
    if (preset === 'night') {
      // Baliza estroboscópica blanca en la punta de la aguja
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(bx + 45, H - topH, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Franjas de luces LED verticales a lo largo del edificio
      ctx.fillStyle = '#38BDF8';
      for (let ly = H - topH + 60; ly < H - 20; ly += 12) {
        ctx.fillRect(bx + 44, ly, 2.5, 5);
        if (ly > H - topH + 160) {
          ctx.fillRect(bx + 36, ly, 2, 4);
          ctx.fillRect(bx + 54, ly, 2, 4);
        }
      }
    } else if (preset === 'noon') {
      // Brillo solar especular en la arista de acero y cristal
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + 45, H - topH);
      ctx.lineTo(bx + 48, H - topH + 140);
      ctx.stroke();
    }

    ctx.restore();

    // 4. Autopista Sheikh Zayed Road en la base con tráfico luminoso
    if (preset === 'night') {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)'; // Luces traseras rojas
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, H - 12);
      ctx.quadraticCurveTo(W * 0.45, H - 28, W, H - 10);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)'; // Luces delanteras blancas
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, H - 6);
      ctx.quadraticCurveTo(W * 0.45, H - 22, W, H - 4);
      ctx.stroke();
    }

    this.texture.needsUpdate = true;
  }
}

// ============================================================================
// 3. ACUARIO ESCULTÓRICO ANIMADO (BAJO COSTO EN GPU)
// ============================================================================

export class AquariumController {
  constructor(isLujo = true) {
    this.group = new THREE.Group();
    // Ubicado junto a la pared este para ser visible y admirado sin obstruir puestos
    this.group.position.set(14.8, 0, -2.4);
    this.group.rotation.y = -Math.PI / 2;

    this.fishList = [];
    this.plantList = [];
    this.isLujo = isLujo;

    this.buildAquarium();
  }

  buildAquarium() {
    // 1. Mueble / Credenza inferior
    const credMat = new THREE.MeshStandardMaterial({
      color: this.isLujo ? 0x1a120c : 0xd8c2a4, // Madera oscura de lujo vs Roble claro minimal
      roughness: this.isLujo ? 0.35 : 0.65,
      metalness: this.isLujo ? 0.25 : 0.04
    });
    const credenza = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.72, 0.95), credMat);
    credenza.position.set(0, 0.36, 0);
    credenza.castShadow = true;
    credenza.receiveShadow = true;
    this.group.add(credenza);

    // Zócalo de oro si es Lujo
    if (this.isLujo) {
      const goldRim = new THREE.Mesh(
        new THREE.BoxGeometry(2.84, 0.04, 0.98),
        new THREE.MeshStandardMaterial({ color: 0xe5a93c, metalness: 0.9, roughness: 0.16 })
      );
      goldRim.position.set(0, 0.72, 0);
      this.group.add(goldRim);
    }

    // 2. Tanque de Vidrio Ultra-Transparente
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transmission: 0.9,
      opacity: 0.28,
      transparent: true,
      roughness: 0.05,
      ior: 1.5,
      metalness: 0.05
    });
    const tank = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 0.8), glassMat);
    tank.position.set(0, 1.3, 0);
    this.group.add(tank);

    // 3. Volumen de Agua Interna con bioluminiscencia suave
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42
    });
    const water = new THREE.Mesh(new THREE.BoxGeometry(2.54, 1.05, 0.74), waterMat);
    water.position.set(0, 1.25, 0);
    this.group.add(water);

    // Luz submarina interna tenue
    const aquaLight = new THREE.PointLight(0x38bdf8, 0.85, 4.2);
    aquaLight.position.set(0, 1.55, 0);
    this.group.add(aquaLight);

    // 4. Lecho de Arena y Rocas Zen
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 });
    const sand = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 0.7), sandMat);
    sand.position.set(0, 0.76, 0);
    this.group.add(sand);

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    [-0.7, 0.1, 0.65].forEach((rx, idx) => {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.12 + idx * 0.04),
        rockMat
      );
      rock.position.set(rx, 0.84, (idx % 2 === 0 ? 0.1 : -0.1));
      this.group.add(rock);
    });

    // 5. Plantas acuáticas que se ondulan
    const plantMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 });
    const plantGeo = new THREE.ConeGeometry(0.045, 0.55, 5);
    for (let p = 0; p < 5; p++) {
      const plant = new THREE.Mesh(plantGeo, plantMat);
      plant.position.set(-0.9 + p * 0.42, 1.05, (p % 2 === 0 ? 0.12 : -0.12));
      this.group.add(plant);
      this.plantList.push({ mesh: plant, phase: p * 1.2 });
    }

    // 6. Peces Tropicales Animados (Bajo costo computacional)
    const fishColors = [0xf97316, 0x06b6d4, 0xfacc15, 0xef4444];
    for (let f = 0; f < 4; f++) {
      const fishGroup = new THREE.Group();

      const fMat = new THREE.MeshStandardMaterial({
        color: fishColors[f],
        roughness: 0.3,
        metalness: 0.2
      });

      // Cuerpo hidrodinámico
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.14, 6), fMat);
      body.rotation.z = -Math.PI / 2;
      fishGroup.add(body);

      // Cola oscilante
      const tailGeo = new THREE.BufferGeometry();
      const vertices = new Float32Array([
        -0.07, 0, 0,
        -0.12, 0.04, 0,
        -0.12, -0.04, 0
      ]);
      tailGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      const tailMesh = new THREE.Mesh(tailGeo, fMat);
      fishGroup.add(tailMesh);

      fishGroup.position.set(
        (f - 1.5) * 0.5,
        1.15 + (f % 2) * 0.18,
        (Math.random() - 0.5) * 0.3
      );
      this.group.add(fishGroup);

      this.fishList.push({
        group: fishGroup,
        tail: tailMesh,
        speed: 0.45 + f * 0.12,
        phase: f * Math.PI * 0.5,
        radiusX: 0.65 + f * 0.15,
        radiusZ: 0.18 + f * 0.04,
        centerY: 1.15 + (f % 3) * 0.1
      });
    }
  }

  update(elapsed) {
    // Animación de nado de los peces
    this.fishList.forEach((fish) => {
      const t = elapsed * fish.speed + fish.phase;
      const x = Math.sin(t) * fish.radiusX;
      const z = Math.cos(t) * fish.radiusZ;
      const y = fish.centerY + Math.sin(t * 2) * 0.04;

      fish.group.position.set(x, y, z);
      // Orientación en la dirección de nado
      const nextX = Math.sin(t + 0.05) * fish.radiusX;
      const nextZ = Math.cos(t + 0.05) * fish.radiusZ;
      fish.group.rotation.y = Math.atan2(nextZ - z, nextX - x) - Math.PI / 2;

      // Movimiento ondulatorio de la cola
      fish.tail.rotation.y = Math.sin(elapsed * 9 + fish.phase) * 0.35;
    });

    // Ondulación de las plantas acuáticas
    this.plantList.forEach((plant) => {
      plant.mesh.rotation.z = Math.sin(elapsed * 2.2 + plant.phase) * 0.12;
    });
  }
}

// ============================================================================
// 4. INSTALADOR DE VARIANTES EN LA OFICINA FRONTEND & UX
// ============================================================================

export function applyFrontendDesignVariant(builder, variantName) {
  if (!builder || !builder.scene) return;

  const infra = builder.categoryGroups.infra;
  if (!infra) return;

  // 1. Limpiar elementos previos de variantes si existieran
  if (builder._frontendVariantGroup) {
    builder.scene.remove(builder._frontendVariantGroup);
    builder._frontendVariantGroup = null;
  }

  // Si no hay variante (base), mantener la maqueta original
  if (variantName !== 'lujo' && variantName !== 'minimal') {
    return;
  }

  const isLujo = variantName === 'lujo';
  const variantGroup = new THREE.Group();
  variantGroup.name = `frontend-variant-${variantName}`;
  builder._frontendVariantGroup = variantGroup;
  builder.scene.add(variantGroup);

  // 2. Modificar Piso
  const mainFloor = infra.children.find(
    (c) => c.isMesh && c.geometry === builder.geos.box1 && c.scale.x > 30
  );
  if (mainFloor) {
    if (isLujo) {
      mainFloor.material = new THREE.MeshStandardMaterial({
        map: createCalacattaGoldMarbleTexture(),
        roughness: 0.18,
        metalness: 0.15
      });
    } else {
      mainFloor.material = new THREE.MeshStandardMaterial({
        map: createMicrocementTexture(),
        roughness: 0.88,
        metalness: 0.02
      });
    }
  }

  // 3. Tapete Monumental bajo Juanse
  const [jx, jz] = [0.0, 6.2];
  if (isLujo) {
    const rugMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.4, 4.4),
      new THREE.MeshStandardMaterial({
        map: createArabicLuxuryRugTexture(),
        roughness: 0.65,
        metalness: 0.1
      })
    );
    rugMesh.rotation.x = -Math.PI / 2;
    rugMesh.position.set(jx, 0.015, jz);
    variantGroup.add(rugMesh);
  } else {
    // Tapete minimalista asimétrico en Terracota / Salvia
    const minRug = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.5, 0.02, 32),
      new THREE.MeshStandardMaterial({
        color: 0xbd6e53, // Terracota suave
        roughness: 0.85,
        metalness: 0.02
      })
    );
    minRug.position.set(jx, 0.015, jz);
    variantGroup.add(minRug);
  }

  // 4. Modificar Escritorios de los Agentes
  builder.personControllers.forEach((ctrl) => {
    if (ctrl.deskObj?.group) {
      ctrl.deskObj.group.traverse((child) => {
        if (child.isMesh) {
          // Tablero del escritorio
          if (child.geometry?.type === 'BoxGeometry' && child.scale?.y < 0.2) {
            if (isLujo) {
              child.material = new THREE.MeshStandardMaterial({
                map: createLeatherDeskTexture(),
                roughness: 0.4,
                metalness: 0.05
              });
            } else {
              child.material = new THREE.MeshStandardMaterial({
                color: 0xd4ba96, // Roble claro escandinavo
                roughness: 0.62,
                metalness: 0.02
              });
            }
          }
          // Patas del escritorio
          if (child.geometry?.type === 'CylinderGeometry') {
            if (isLujo) {
              child.material = new THREE.MeshStandardMaterial({
                color: 0xe5a93c, // Oro pulido
                metalness: 0.9,
                roughness: 0.18
              });
            } else {
              child.material = new THREE.MeshStandardMaterial({
                color: 0xf1f5f9, // Blanco mate puro
                roughness: 0.7,
                metalness: 0.1
              });
            }
          }
        }
      });
    }
  });

  // Ocultar ventanales genéricos estándar de la infraestructura para dar paso al ventanal panorámico
  infra.children.forEach((c) => {
    if (c.isMesh && Math.abs(c.position.x - (-16.8)) < 0.25 && Math.abs(c.position.y - 3.2) < 0.8) {
      c.visible = false;
    }
  });

  // 5. Ventanal con vista al Burj Khalifa y Skyline
  const skylineController = new DubaiSkylineWindowController(isLujo);
  variantGroup.add(skylineController.group);
  builder._skylineController = skylineController;

  // 6. Acuario Animado
  const aquariumController = new AquariumController(isLujo);
  variantGroup.add(aquariumController.group);
  builder._aquariumController = aquariumController;

  // 7. Iluminación distintiva de cada diseño
  if (isLujo) {
    // 3 Lámparas colgantes doradas de diseño
    [-6.0, 0.0, 6.0].forEach((lx) => {
      const lampPoint = new THREE.PointLight(0xffe5b4, 0.75, 8.5);
      lampPoint.position.set(lx, 4.2, 0.5);
      variantGroup.add(lampPoint);

      const lampShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.18, 16),
        new THREE.MeshStandardMaterial({ color: 0xe5a93c, metalness: 0.92, roughness: 0.15 })
      );
      lampShade.position.set(lx, 4.4, 0.5);
      variantGroup.add(lampShade);

      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 1.6, 6),
        new THREE.MeshBasicMaterial({ color: 0x111111 })
      );
      cable.position.set(lx, 5.2, 0.5);
      variantGroup.add(cable);
    });
  } else {
    // Iluminación Minimalista: Carriles de luz LED lineal difusa empotrados en el techo
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-6.0, 6.0].forEach((lx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 18.0), ledMat);
      rail.position.set(lx, 5.95, 0.0);
      variantGroup.add(rail);

      const diffuseLight = THREE.RectAreaLight
        ? new THREE.RectAreaLight(0xffffff, 1.2, 0.2, 18.0)
        : new THREE.PointLight(0xfffaf0, 0.8, 14.0);
      diffuseLight.position.set(lx, 5.8, 0.0);
      variantGroup.add(diffuseLight);
    });
  }

  // Notificar actualización de sombras
  if (builder.renderer?.shadowMap) {
    builder.renderer.shadowMap.needsUpdate = true;
  }
}
