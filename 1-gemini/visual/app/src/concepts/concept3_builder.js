import * as THREE from 'three';
import { GIANT_ROBOT_HEIGHT_M } from './concept3_data.js';

/**
 * ============================================================================
 * CONCEPTO 3: MAQUETA ARQUITECTÓNICA LUMINOSA DE DUBÁI + ROBOT IA (LLMs) & HARNESS
 * ============================================================================
 * - Suelo general en arena clara mate (#cdb488)
 * - Plazas y lotes en travertino claro (#ece6da) con juntas finas de losas
 * - Laguna turquesa (#17b3b6) alrededor de la torre con ondas suaves animadas
 * - Mar al oeste (#0e6a86) con playa (#e6d3a8)
 * - Calles en asfalto (#2b2d33) con línea central clara
 * - Palmeras datileras con InstancedMesh (variación de escala e inclinación)
 * - Edificios en vidrio azul plateado con aletas blancas cada 3m, acero claro (#c4c9d0),
 *   metal oscuro (#22262e), acentos dorados (#d9a521) y letrero DEVMINUS (DEV en blanco y MINUS en #F26B21)
 */

export class Concept3Builder {
  constructor(scene, stages) {
    this.scene = scene;
    this.stages = stages;

    this.buildingGroups = new Map();
    this.roofMeshes = new Map();
    this.pickableMeshes = [];
    this.animatedObjects = [];
    this.spinePackets = [];
    this.harnessPulses = [];
    this.emissiveSignMaterials = [];
    this.aviationLightMaterials = [];
    this.waterNormalTexture = null;

    this.helicopter = null;
    this.helicopterState = {
      mode: 'idle',
      timer: 0,
      basePosition: new THREE.Vector3(1500, 492.2, -30),
      flightRadius: 360
    };

    this.materials = this.createArchitecturalMaterials();
  }

  /**
   * Genera la textura difusa y emisiva del vidrio de la torre (azul plateado con aletas blancas cada 3m y línea por piso)
   */
  updateTowerFacadeTextures(preset = 'noon') {
    if (!this.towerDiffuseCanvas) {
      this.towerDiffuseCanvas = document.createElement('canvas');
      this.towerDiffuseCanvas.width = 512;
      this.towerDiffuseCanvas.height = 512;
      this.towerDiffuseTex = new THREE.CanvasTexture(this.towerDiffuseCanvas);
      this.towerDiffuseTex.wrapS = THREE.RepeatWrapping;
      this.towerDiffuseTex.wrapT = THREE.RepeatWrapping;
      this.towerDiffuseTex.repeat.set(4, 24);

      this.towerEmissiveCanvas = document.createElement('canvas');
      this.towerEmissiveCanvas.width = 512;
      this.towerEmissiveCanvas.height = 512;
      this.towerEmissiveTex = new THREE.CanvasTexture(this.towerEmissiveCanvas);
      this.towerEmissiveTex.wrapS = THREE.RepeatWrapping;
      this.towerEmissiveTex.wrapT = THREE.RepeatWrapping;
      this.towerEmissiveTex.repeat.set(4, 24);
    }

    const dCtx = this.towerDiffuseCanvas.getContext('2d');
    const eCtx = this.towerEmissiveCanvas.getContext('2d');

    // Fondo azul plateado arquitectónico
    dCtx.fillStyle = '#8fb3d4';
    dCtx.fillRect(0, 0, 512, 512);

    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, 512, 512);

    // Ventanas por piso y módulo de 3m
    const cols = 16;
    const rows = 16;
    const cellW = 512 / cols;
    const cellH = 512 / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = ((r * 37 + c * 23 + (r ^ c) * 11) % 100) / 100;
        // Variación sutil en reflexión de cada paño de vidrio
        dCtx.fillStyle = hash > 0.5 ? '#9bc0de' : '#82a7c9';
        dCtx.fillRect(c * cellW + 2, r * cellH + 2, cellW - 4, cellH - 4);

        if (preset === 'sunset') {
          // 85% de ventanas encendidas al atardecer
          if (hash < 0.85) {
            eCtx.fillStyle = hash < 0.45 ? '#ffd494' : '#ffba66';
            eCtx.fillRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8);
          }
        } else if (preset === 'night') {
          // Ventanas encendidas en tonos cálidos y fríos de noche
          if (hash < 0.78) {
            eCtx.fillStyle = hash < 0.42 ? '#ffe0a3' : '#b8dcff';
            eCtx.fillRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8);
          }
        }
      }
    }

    // Línea horizontal fina por piso
    dCtx.strokeStyle = '#dce6f0';
    dCtx.lineWidth = 2.0;
    for (let r = 0; r <= rows; r++) {
      const y = r * cellH;
      dCtx.beginPath();
      dCtx.moveTo(0, y);
      dCtx.lineTo(512, y);
      dCtx.stroke();
    }

    // Aletas verticales blancas cada 3m
    dCtx.strokeStyle = '#ffffff';
    dCtx.lineWidth = 3.0;
    for (let c = 0; c <= cols; c++) {
      const x = c * cellW;
      dCtx.beginPath();
      dCtx.moveTo(x, 0);
      dCtx.lineTo(x, 512);
      dCtx.stroke();
    }

    this.towerDiffuseTex.needsUpdate = true;
    this.towerEmissiveTex.needsUpdate = true;
  }

  createArchitecturalMaterials() {
    this.updateTowerFacadeTextures('noon');

    // Textura de travertino claro #ece6da con juntas finas de losas
    const travCanvas = document.createElement('canvas');
    travCanvas.width = 256;
    travCanvas.height = 256;
    const tCtx = travCanvas.getContext('2d');
    tCtx.fillStyle = '#ece6da';
    tCtx.fillRect(0, 0, 256, 256);

    // Sutil variación mineral de cada losa
    for (let y = 0; y < 256; y += 64) {
      for (let x = 0; x < 256; x += 64) {
        tCtx.fillStyle = (x + y) % 128 === 0 ? '#efeae0' : '#e7e0d2';
        tCtx.fillRect(x + 1, y + 1, 62, 62);
      }
    }
    // Juntas finas de losas
    tCtx.strokeStyle = '#d5ccb9';
    tCtx.lineWidth = 1.5;
    for (let i = 0; i <= 256; i += 64) {
      tCtx.beginPath();
      tCtx.moveTo(i, 0);
      tCtx.lineTo(i, 256);
      tCtx.stroke();
      tCtx.beginPath();
      tCtx.moveTo(0, i);
      tCtx.lineTo(256, i);
      tCtx.stroke();
    }
    const travertineTex = new THREE.CanvasTexture(travCanvas);
    travertineTex.wrapS = THREE.RepeatWrapping;
    travertineTex.wrapT = THREE.RepeatWrapping;
    travertineTex.repeat.set(16, 16);

    // Normal map animado para las ondas suaves de la laguna turquesa
    const waveCanvas = document.createElement('canvas');
    waveCanvas.width = 256;
    waveCanvas.height = 256;
    const wCtx = waveCanvas.getContext('2d');
    const imgData = wCtx.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const idx = (y * 256 + x) * 4;
        const nx = Math.sin((x / 256) * Math.PI * 8) * Math.cos((y / 256) * Math.PI * 6);
        const ny = Math.cos((y / 256) * Math.PI * 8) * Math.sin((x / 256) * Math.PI * 6);
        imgData.data[idx] = Math.floor((nx * 0.25 + 0.5) * 255);
        imgData.data[idx + 1] = Math.floor((ny * 0.25 + 0.5) * 255);
        imgData.data[idx + 2] = 255;
        imgData.data[idx + 3] = 255;
      }
    }
    wCtx.putImageData(imgData, 0, 0);
    this.waterNormalTexture = new THREE.CanvasTexture(waveCanvas);
    this.waterNormalTexture.wrapS = THREE.RepeatWrapping;
    this.waterNormalTexture.wrapT = THREE.RepeatWrapping;
    this.waterNormalTexture.repeat.set(12, 12);

    // Textura de calle asfaltada #2b2d33 con línea central clara
    const roadCanvas = document.createElement('canvas');
    roadCanvas.width = 256;
    roadCanvas.height = 256;
    const rCtx = roadCanvas.getContext('2d');
    rCtx.fillStyle = '#2b2d33';
    rCtx.fillRect(0, 0, 256, 256);
    // Bordes laterales sutiles
    rCtx.fillStyle = '#d8d3c8';
    rCtx.fillRect(0, 10, 256, 4);
    rCtx.fillRect(0, 242, 256, 4);
    // Línea central clara discontinua
    rCtx.strokeStyle = '#e8e4da';
    rCtx.lineWidth = 5;
    rCtx.setLineDash([28, 20]);
    rCtx.beginPath();
    rCtx.moveTo(0, 128);
    rCtx.lineTo(256, 128);
    rCtx.stroke();
    const roadTex = new THREE.CanvasTexture(roadCanvas);
    roadTex.wrapS = THREE.RepeatWrapping;
    roadTex.wrapT = THREE.RepeatWrapping;
    roadTex.repeat.set(45, 1);

    // Textura del Helipuerto
    const heliCanvas = document.createElement('canvas');
    heliCanvas.width = 512;
    heliCanvas.height = 512;
    const hCtx = heliCanvas.getContext('2d');
    hCtx.fillStyle = '#22262e';
    hCtx.fillRect(0, 0, 512, 512);
    hCtx.strokeStyle = '#d9a521';
    hCtx.lineWidth = 16;
    hCtx.beginPath();
    hCtx.arc(256, 256, 218, 0, Math.PI * 2);
    hCtx.stroke();
    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(174, 140, 36, 232);
    hCtx.fillRect(302, 140, 36, 232);
    hCtx.fillRect(174, 238, 164, 36);
    const helipadTex = new THREE.CanvasTexture(heliCanvas);

    return {
      // 1. Suelo general: arena clara #cdb488, mate (roughness 1)
      desertGround: new THREE.MeshStandardMaterial({
        color: 0xcdb488,
        roughness: 1.0,
        metalness: 0.0
      }),
      // 2. Plazas y lotes: travertino claro #ece6da con juntas finas, roughness 0.7
      compoundPadDark: new THREE.MeshStandardMaterial({
        map: travertineTex,
        color: 0xece6da,
        roughness: 0.7,
        metalness: 0.04
      }),
      // 3. Laguna alrededor de la torre: turquesa #17b3b6, roughness 0.05, metalness 0.35
      lagoonWater: new THREE.MeshStandardMaterial({
        color: 0x17b3b6,
        normalMap: this.waterNormalTexture,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.05,
        metalness: 0.35
      }),
      // 4. Mar al oeste (#0e6a86, roughness 0.06, metalness 0.55) y Playa (#e6d3a8)
      westSea: new THREE.MeshStandardMaterial({
        color: 0x0e6a86,
        normalMap: this.waterNormalTexture,
        normalScale: new THREE.Vector2(0.25, 0.25),
        roughness: 0.06,
        metalness: 0.55
      }),
      beachSand: new THREE.MeshStandardMaterial({
        color: 0xe6d3a8,
        roughness: 0.92,
        metalness: 0.0
      }),
      // 5. Calles: asfalto #2b2d33 con línea central clara
      serviceRoad: new THREE.MeshStandardMaterial({
        map: roadTex,
        roughness: 0.82,
        metalness: 0.1
      }),
      // 6. Materiales de edificios: Acero claro #c4c9d0, Metal oscuro #22262e, Acentos dorados #d9a521
      darkTitanium: new THREE.MeshStandardMaterial({
        color: 0xc4c9d0,
        roughness: 0.28,
        metalness: 0.85
      }),
      mechaArmorSteel: new THREE.MeshStandardMaterial({
        color: 0xc4c9d0,
        roughness: 0.24,
        metalness: 0.88
      }),
      darkCarbon: new THREE.MeshStandardMaterial({
        color: 0x22262e,
        roughness: 0.38,
        metalness: 0.82
      }),
      darkBronze: new THREE.MeshStandardMaterial({
        color: 0xd9a521,
        roughness: 0.25,
        metalness: 0.9
      }),
      obsidianGlass: new THREE.MeshStandardMaterial({
        color: 0x8fb3d4,
        transparent: true,
        opacity: 0.72,
        roughness: 0.12,
        metalness: 0.82
      }),
      // Vidrio de la torre: azul plateado, metalness 0.82, roughness 0.12 + aletas blancas cada 3m
      supertallGlass: new THREE.MeshStandardMaterial({
        map: this.towerDiffuseTex,
        emissiveMap: this.towerEmissiveTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.0,
        roughness: 0.12,
        metalness: 0.82
      }),
      burjGlassFar: new THREE.MeshStandardMaterial({
        color: 0xb8cde0,
        roughness: 0.12,
        metalness: 0.85
      }),
      helipadDeck: new THREE.MeshStandardMaterial({
        map: helipadTex,
        roughness: 0.45,
        metalness: 0.35
      })
    };
  }

  /**
   * Ajusta la iluminación emisiva de ventanas, letreros y balizas según la hora del día
   */
  setTimeOfDay(preset) {
    this.updateTowerFacadeTextures(preset);

    if (preset === 'noon') {
      this.materials.supertallGlass.emissiveIntensity = 0.0;
    } else if (preset === 'sunset') {
      this.materials.supertallGlass.emissiveIntensity = 0.85;
    } else {
      this.materials.supertallGlass.emissiveIntensity = 1.35;
    }

    const signIntensity = preset === 'noon' ? 0.35 : preset === 'sunset' ? 1.1 : 1.5;
    this.emissiveSignMaterials.forEach((mat) => {
      mat.emissiveIntensity = signIntensity;
    });

    const beaconIntensity = preset === 'noon' ? 0.4 : preset === 'sunset' ? 1.3 : 2.2;
    this.aviationLightMaterials.forEach((mat) => {
      mat.emissiveIntensity = beaconIntensity;
    });
  }

  /**
   * Genera la textura para el Letrero Frontal 3D de cada Hangar o la Torre DEVMINUS
   * (Con DEV en blanco #FFFFFF y MINUS en naranja #F26B21 y material emisivo)
   */
  createSignboardTexture(stage) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#181c24';
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = '#d9a521';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 1004, 236);

    // Marca corporativa DEVMINUS: DEV (blanco) MINUS (naranja #F26B21) en una sola palabra
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('DEV', 64, 76);
    const topDevW = ctx.measureText('DEV').width;
    ctx.fillStyle = '#F26B21';
    ctx.fillText('MINUS', 64 + topDevW, 76);
    const topMinusW = ctx.measureText('MINUS').width;

    ctx.font = '600 28px monospace';
    ctx.fillStyle = '#d9a521';
    ctx.fillText(`  //  ${stage.code}`, 64 + topDevW + topMinusW, 76);

    if (stage.id === 'rascacielos-corporativo') {
      // Letrero principal de la Torre: DEV en blanco y MINUS en naranja #F26B21, en una sola palabra: DEVMINUS
      ctx.font = '900 104px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('DEV', 64, 178);
      const devW = ctx.measureText('DEV').width;
      ctx.fillStyle = '#F26B21';
      ctx.fillText('MINUS', 64 + devW, 178);
    } else {
      const mainTitle = (stage.signTitle || stage.shortName || stage.name).toUpperCase();
      ctx.font = mainTitle.length <= 12 ? '900 84px sans-serif' : 'bold 58px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(mainTitle, 64, 168);
    }

    ctx.font = '600 24px monospace';
    ctx.fillStyle = '#c4c9d0';
    ctx.fillText(stage.category.toUpperCase() + ' — DUBAI ARCHITECTURAL SECTOR', 64, 218);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  createMonumentalWordSignTexture(mainWord, subText, accentHex = '#F26B21') {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 280;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#181c24';
    ctx.fillRect(0, 0, 1024, 280);

    ctx.strokeStyle = '#d9a521';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, 1000, 256);

    // Sello DEVMINUS: DEV (blanco) MINUS (#F26B21) en una sola palabra en esquina superior
    ctx.textAlign = 'left';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('DEV', 42, 58);
    const sealDevW = ctx.measureText('DEV').width;
    ctx.fillStyle = '#F26B21';
    ctx.fillText('MINUS', 42 + sealDevW, 58);

    ctx.textAlign = 'center';
    ctx.font = '900 124px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(mainWord, 512, 174);

    ctx.font = 'bold 30px monospace';
    ctx.fillStyle = accentHex;
    ctx.fillText(subText, 512, 232);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  createEmissiveSignMaterial(texture) {
    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      emissiveMap: texture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.2,
      side: THREE.DoubleSide
    });
    this.emissiveSignMaterials.push(mat);
    return mat;
  }

  buildAll() {
    this.buildOpenExpansiveTerrain();
    this.buildLagoonAndWestSea();
    this.buildInstancedDatePalms();
    this.buildDistantDubaiLandmarks();
    this.buildHighSpeedDataViaduct();
    this.buildIndependentHangars();
    this.buildDevMinusSupertallSkyscraper();
  }

  /**
   * 1. SUELO DE ARENA CLARA MATE (#cdb488) Y CALLES DE ASFALTO (#2b2d33) CON LÍNEA CENTRAL CLARA
   */
  buildOpenExpansiveTerrain() {
    const terrainSize = 14000;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, 36, 36);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const inCampusX = x > -2350 && x < 1950;
      const inCampusZ = z > -1300 && z < 1250;
      if (!inCampusX && x > -2100) {
        const wave = Math.sin(x * 0.0018 + z * 0.0014) * 18 + Math.cos(x * 0.003 - z * 0.0025) * 9;
        pos.setY(i, Math.max(0, wave));
      } else {
        pos.setY(i, 0);
      }
    }
    terrainGeo.computeVertexNormals();

    const terrainMesh = new THREE.Mesh(terrainGeo, this.materials.desertGround);
    terrainMesh.position.y = -0.5;
    terrainMesh.receiveShadow = true;
    this.scene.add(terrainMesh);

    // Gran explanada central en travertino claro (#ece6da) bajo el eje del complejo
    const centralTravertinePlaza = new THREE.Mesh(
      new THREE.BoxGeometry(3650, 0.25, 190),
      this.materials.compoundPadDark
    );
    centralTravertinePlaza.position.set(-150, 0.12, -30);
    centralTravertinePlaza.receiveShadow = true;
    this.scene.add(centralTravertinePlaza);

    // Avenida principal de asfalto (#2b2d33) con línea central clara
    const mainCorridor = new THREE.Mesh(
      new THREE.BoxGeometry(3600, 0.35, 34),
      this.materials.serviceRoad
    );
    mainCorridor.position.set(-200, 0.26, -30);
    mainCorridor.receiveShadow = true;
    this.scene.add(mainCorridor);

    // Calles transversales
    [-1220, -540, 140].forEach((rx) => {
      const crossRoad = new THREE.Mesh(
        new THREE.BoxGeometry(1620, 0.32, 28),
        this.materials.serviceRoad
      );
      crossRoad.rotation.y = Math.PI / 2;
      crossRoad.position.set(rx, 0.24, -30);
      crossRoad.receiveShadow = true;
      this.scene.add(crossRoad);
    });

    const harnessAvenue = new THREE.Mesh(
      new THREE.BoxGeometry(620, 0.35, 36),
      this.materials.serviceRoad
    );
    harnessAvenue.rotation.y = Math.PI / 2;
    harnessAvenue.position.set(1260, 0.25, 240);
    harnessAvenue.receiveShadow = true;
    this.scene.add(harnessAvenue);
  }

  /**
   * 2. LAGUNA TURQUESA (#17b3b6) ALREDEDOR DE LA TORRE Y MAR AL OESTE (#0e6a86) CON PLAYA (#e6d3a8)
   */
  buildLagoonAndWestSea() {
    // Laguna monumental turquesa alrededor de la Torre DevMinus (x = 1500, z = -30)
    const lagoonOuterRim = new THREE.Mesh(
      new THREE.CylinderGeometry(315, 322, 1.4, 64),
      this.materials.compoundPadDark
    );
    lagoonOuterRim.position.set(1500, 0.5, -30);
    lagoonOuterRim.receiveShadow = true;
    this.scene.add(lagoonOuterRim);

    const lagoonWaterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(298, 298, 0.9, 64),
      this.materials.lagoonWater
    );
    lagoonWaterMesh.position.set(1500, 0.95, -30);
    lagoonWaterMesh.receiveShadow = true;
    this.scene.add(lagoonWaterMesh);

    // Mar al oeste (x < -2150) y franja de playa (#e6d3a8)
    const beachStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(380, 9600),
      this.materials.beachSand
    );
    beachStrip.rotation.x = -Math.PI / 2;
    beachStrip.position.set(-2220, 0.08, 0);
    beachStrip.receiveShadow = true;
    this.scene.add(beachStrip);

    const westSeaMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4500, 9600),
      this.materials.westSea
    );
    westSeaMesh.rotation.x = -Math.PI / 2;
    westSeaMesh.position.set(-4600, 0.12, 0);
    westSeaMesh.receiveShadow = true;
    this.scene.add(westSeaMesh);
  }

  /**
   * 3. PALMERAS DATILERAS CON INSTANCING (VARIACIÓN DE TAMAÑO E INCLINACIÓN)
   */
  buildInstancedDatePalms() {
    const palmPositions = [];

    // Palmeras a lo largo del bulevar central
    for (let x = -1820; x <= 1160; x += 95) {
      palmPositions.push({ x, z: -64 });
      palmPositions.push({ x, z: 4 });
    }

    // Palmeras alrededor del borde de la laguna de la Torre DevMinus
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      palmPositions.push({
        x: 1500 + Math.cos(ang) * 308,
        z: -30 + Math.sin(ang) * 308
      });
    }

    // Palmeras en las plazas de cada hangar
    this.stages.forEach((st) => {
      if (st.id === 'rascacielos-corporativo') return;
      const hw = st.dimensions.width / 2 + 24;
      const hd = st.dimensions.depth / 2 + 24;
      [
        [-hw, -hd],
        [-hw, hd],
        [hw, -hd],
        [hw, hd],
        [-hw, -hd * 0.4],
        [-hw, hd * 0.4]
      ].forEach(([ox, oz]) => {
        palmPositions.push({ x: st.position.x + ox, z: st.position.z + oz });
      });
    });

    const count = palmPositions.length;
    const trunkGeo = new THREE.CylinderGeometry(0.42, 0.72, 14, 7);
    trunkGeo.translate(0, 7, 0);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x7b5e43,
      roughness: 0.9,
      metalness: 0.0
    });

    const crownGeo = new THREE.ConeGeometry(4.8, 3.8, 7);
    crownGeo.translate(0, 14.5, 0);
    const crownMat = new THREE.MeshStandardMaterial({
      color: 0x45733e,
      roughness: 0.78,
      metalness: 0.05
    });

    const trunkInstanced = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const crownInstanced = new THREE.InstancedMesh(crownGeo, crownMat, count);
    trunkInstanced.castShadow = true;
    crownInstanced.castShadow = true;

    const dummy = new THREE.Object3D();
    palmPositions.forEach((p, i) => {
      const seed = Math.abs(Math.sin(i * 12.9898) * 43758.5453);
      const scale = 0.82 + (seed % 1) * 0.45;
      const tiltX = ((seed * 7) % 1 - 0.5) * 0.12;
      const tiltZ = ((seed * 13) % 1 - 0.5) * 0.12;

      dummy.position.set(p.x, 0, p.z);
      dummy.rotation.set(tiltX, (seed * Math.PI * 2) % (Math.PI * 2), tiltZ);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();

      trunkInstanced.setMatrixAt(i, dummy.matrix);
      crownInstanced.setMatrixAt(i, dummy.matrix);
    });

    trunkInstanced.instanceMatrix.needsUpdate = true;
    crownInstanced.instanceMatrix.needsUpdate = true;
    this.scene.add(trunkInstanced);
    this.scene.add(crownInstanced);
  }

  /**
   * 4. VECINOS MONUMENTALES EN EL HORIZONTE LEJANO
   */
  buildDistantDubaiLandmarks() {
    const burjGroup = new THREE.Group();
    burjGroup.position.set(1850, 0, -1350);

    const tiers = [
      { rB: 42, rT: 35, h: 90, y: 45 },
      { rB: 33, rT: 27, h: 95, y: 137 },
      { rB: 25, rT: 20, h: 95, y: 232 },
      { rB: 18, rT: 14, h: 90, y: 325 },
      { rB: 13, rT: 9, h: 85, y: 412 },
      { rB: 8.5, rT: 5.5, h: 80, y: 495 },
      { rB: 5.0, rT: 2.2, h: 75, y: 572 },
      { rB: 1.8, rT: 0.35, h: 100, y: 660 }
    ];

    tiers.forEach((t, i) => {
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(t.rT, t.rB, t.h, 6),
        this.materials.burjGlassFar
      );
      core.position.y = t.y;
      core.castShadow = true;
      burjGroup.add(core);

      if (i < 6) {
        for (let w = 0; w < 3; w++) {
          const ang = (w * Math.PI * 2) / 3 + i * 0.22;
          const wingH = t.h * (1 - w * 0.12);
          const wing = new THREE.Mesh(
            new THREE.CylinderGeometry(t.rT * 0.55, t.rB * 0.6, wingH, 6),
            this.materials.burjGlassFar
          );
          wing.position.set(
            Math.cos(ang) * (t.rB * 0.65),
            t.y - (t.h - wingH) / 2,
            Math.sin(ang) * (t.rB * 0.65)
          );
          burjGroup.add(wing);
        }
      }
    });

    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xff3b30,
      emissive: 0xff3b30,
      emissiveIntensity: 0.5
    });
    this.aviationLightMaterials.push(beaconMat);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 12), beaconMat);
    beacon.position.y = 712;
    burjGroup.add(beacon);
    this.scene.add(burjGroup);

    // Burj Al Arab sobre el mar al oeste
    const arabGroup = new THREE.Group();
    arabGroup.position.set(-2250, 0, -1150);

    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(72, 82, 6, 6),
      this.materials.compoundPadDark
    );
    island.position.y = -1;
    arabGroup.add(island);

    const mast = new THREE.Mesh(
      new THREE.BoxGeometry(10, 310, 10),
      this.materials.darkTitanium
    );
    mast.position.set(-20, 155, 0);
    arabGroup.add(mast);

    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 38, 260, 3),
      this.materials.supertallGlass
    );
    hull.position.set(-4, 130, 0);
    hull.rotation.y = Math.PI / 6;
    arabGroup.add(hull);

    for (let s = 0; s < 9; s++) {
      const t = s / 8;
      const y = 26 + t * 215;
      const rad = Math.sin(t * Math.PI) * 28 + 14;
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(rad, 1.2, 8, 20, Math.PI * 0.85),
        this.materials.darkTitanium
      );
      arch.position.set(-4, y, 0);
      arch.rotation.x = Math.PI / 2;
      arch.rotation.z = -Math.PI * 0.42;
      arabGroup.add(arch);
    }
    this.scene.add(arabGroup);
  }

  /**
   * 5. VIADUCTO ARQUITECTÓNICO DE DATOS
   */
  buildHighSpeedDataViaduct() {
    const spineGroup = new THREE.Group();
    const totalLength = 3400;
    const centerX = -200;
    const viaductZ = -30;

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(totalLength, 3.2, 14),
      this.materials.darkCarbon
    );
    beam.position.set(centerX, 18, viaductZ);
    beam.castShadow = true;
    spineGroup.add(beam);

    const glassTube = new THREE.Mesh(
      new THREE.BoxGeometry(totalLength, 6.2, 13),
      this.materials.obsidianGlass
    );
    glassTube.position.set(centerX, 22.5, viaductZ);
    spineGroup.add(glassTube);

    for (let px = -1850; px <= 1450; px += 150) {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 18, 6.5),
        this.materials.darkTitanium
      );
      pier.position.set(px, 9, viaductZ);
      pier.castShadow = true;
      spineGroup.add(pier);
    }

    const crossX = [-1220, -540, 140];
    crossX.forEach((cx) => {
      const branchBeam = new THREE.Mesh(
        new THREE.BoxGeometry(10, 2.6, 1580),
        this.materials.darkCarbon
      );
      branchBeam.position.set(cx, 17.5, -30);
      spineGroup.add(branchBeam);

      const branchGlass = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 5.0, 1580),
        this.materials.obsidianGlass
      );
      branchGlass.position.set(cx, 21.0, -30);
      spineGroup.add(branchGlass);
    });

    const harnessBridgeBeam = new THREE.Mesh(
      new THREE.BoxGeometry(16, 4.0, 500),
      this.materials.darkBronze
    );
    harnessBridgeBeam.position.set(1320, 22, 215);
    spineGroup.add(harnessBridgeBeam);

    const podMatGold = new THREE.MeshStandardMaterial({
      color: 0xd9a521,
      emissive: 0xd9a521,
      emissiveIntensity: 0.45,
      metalness: 0.9,
      roughness: 0.2
    });
    for (let p = 0; p < 32; p++) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(14, 3.0, 4.2), podMatGold);
      const prog = p / 32;
      pod.position.set(-1900 + prog * totalLength, 22.2, viaductZ);
      spineGroup.add(pod);

      this.spinePackets.push({
        mesh: pod,
        progress: prog,
        speed: 0.028 + (p % 4) * 0.006,
        totalLength
      });
    }

    this.scene.add(spineGroup);
  }

  /**
   * 6. HANGARES INDEPENDIENTES EN TRAVERTINO, ACERO CLARO, METAL OSCURO Y ACENTOS DORADOS
   */
  buildIndependentHangars() {
    this.stages.forEach((stage) => {
      if (stage.id === 'rascacielos-corporativo') return;

      if (stage.id === 'bodega-harness') {
        this.buildHarnessCathedralAndGiantRobot(stage);
        return;
      }

      const group = new THREE.Group();
      group.position.set(stage.position.x, stage.position.y, stage.position.z);
      group.userData = { stageId: stage.id, stageData: stage };

      const { width: w, height: h, depth: d } = stage.dimensions;
      const accentMat = new THREE.MeshStandardMaterial({
        color: 0xd9a521,
        emissive: stage.accentHex,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.9
      });
      this.emissiveSignMaterials.push(accentMat);

      // Lote / Plaza en travertino claro #ece6da
      const compoundPad = new THREE.Mesh(
        new THREE.BoxGeometry(w + 64, 1.4, d + 64),
        this.materials.compoundPadDark
      );
      compoundPad.position.y = 0.7;
      compoundPad.receiveShadow = true;
      group.add(compoundPad);

      const borderFence = new THREE.Mesh(
        new THREE.BoxGeometry(w + 66, 0.5, d + 66),
        this.materials.darkBronze
      );
      borderFence.position.y = 1.2;
      group.add(borderFence);

      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1.2, d),
        this.materials.compoundPadDark
      );
      floor.position.y = 1.3;
      floor.receiveShadow = true;
      floor.userData = { stageId: stage.id };
      group.add(floor);
      this.pickableMeshes.push(floor);

      const lowerH = h * 0.44;
      const wallThick = 1.8;

      const wallN = new THREE.Mesh(
        new THREE.BoxGeometry(w, lowerH, wallThick),
        this.materials.darkTitanium
      );
      wallN.position.set(0, 1.3 + lowerH / 2, -d / 2);
      wallN.castShadow = true;
      wallN.receiveShadow = true;
      wallN.userData = { stageId: stage.id };
      group.add(wallN);
      this.pickableMeshes.push(wallN);

      const wallS = wallN.clone();
      wallS.position.set(0, 1.3 + lowerH / 2, d / 2);
      wallS.userData = { stageId: stage.id };
      group.add(wallS);
      this.pickableMeshes.push(wallS);

      const wallW = new THREE.Mesh(
        new THREE.BoxGeometry(wallThick, lowerH, d),
        this.materials.darkTitanium
      );
      wallW.position.set(-w / 2, 1.3 + lowerH / 2, 0);
      wallW.castShadow = true;
      wallW.receiveShadow = true;
      wallW.userData = { stageId: stage.id };
      group.add(wallW);
      this.pickableMeshes.push(wallW);

      const wallE = wallW.clone();
      wallE.position.set(w / 2, 1.3 + lowerH / 2, 0);
      wallE.userData = { stageId: stage.id };
      group.add(wallE);
      this.pickableMeshes.push(wallE);

      const glassH = h * 0.46;
      const glassBox = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.6, glassH, d - 0.6),
        this.materials.obsidianGlass
      );
      glassBox.position.y = 1.3 + lowerH + glassH / 2;
      glassBox.userData = { stageId: stage.id };
      group.add(glassBox);
      this.pickableMeshes.push(glassBox);

      for (let cx = -w / 2 + 5; cx <= w / 2 - 5; cx += 18) {
        const colN = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, h, 2.2),
          this.materials.darkBronze
        );
        colN.position.set(cx, 1.3 + h / 2, -d / 2 - 0.8);
        colN.castShadow = true;
        group.add(colN);

        const colS = colN.clone();
        colS.position.set(cx, 1.3 + h / 2, d / 2 + 0.8);
        colS.castShadow = true;
        group.add(colS);
      }

      this.buildFrontSignboardPortal(group, stage, w, h, d, accentMat);

      const roofGroup = new THREE.Group();
      roofGroup.position.y = h + 1.3;

      if (stage.id === 'planta-produccion') {
        const bays = 5;
        const bayW = w / bays;
        for (let b = 0; b < bays; b++) {
          const saw = new THREE.Mesh(
            new THREE.BoxGeometry(bayW - 1.5, 6.0, d + 2.5),
            this.materials.darkTitanium
          );
          saw.position.set(-w / 2 + bayW * (b + 0.5), 2.8, 0);
          saw.rotation.z = 0.16;
          saw.castShadow = true;
          saw.receiveShadow = true;
          saw.userData = { stageId: stage.id };
          roofGroup.add(saw);
          this.pickableMeshes.push(saw);
        }
      } else {
        const roofSlab = new THREE.Mesh(
          new THREE.BoxGeometry(w + 3.5, 2.6, d + 3.5),
          this.materials.darkTitanium
        );
        roofSlab.castShadow = true;
        roofSlab.receiveShadow = true;
        roofSlab.userData = { stageId: stage.id };
        roofGroup.add(roofSlab);
        this.pickableMeshes.push(roofSlab);
      }

      const roofTrim = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.85, 1.2, 4.5),
        this.materials.darkBronze
      );
      roofTrim.position.y = 2.1;
      roofGroup.add(roofTrim);

      group.add(roofGroup);
      this.roofMeshes.set(stage.id, {
        group: roofGroup,
        closedY: h + 1.3,
        openY: h + 62
      });

      this.buildHighContrastMachinery(group, stage, accentMat);

      this.scene.add(group);
      this.buildingGroups.set(stage.id, group);
    });
  }

  /**
   * MEGA-COMPLEJO HARNESS Y ROBOT GIGANTE IA CON CEREBRO 3D "LLMs"
   */
  buildHarnessCathedralAndGiantRobot(stage) {
    const complexGroup = new THREE.Group();
    complexGroup.position.set(stage.position.x, stage.position.y, stage.position.z);
    complexGroup.userData = { stageId: stage.id, stageData: stage };

    const { width: w, height: h, depth: d } = stage.dimensions;

    const goldAccentMat = this.materials.darkBronze;
    const orangeAccentMat = new THREE.MeshStandardMaterial({
      color: 0xf26b21,
      emissive: 0xf26b21,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.8
    });
    const cyanAccentMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.8
    });
    this.emissiveSignMaterials.push(orangeAccentMat, cyanAccentMat);

    // Plaza en travertino claro #ece6da
    const grandPlaza = new THREE.Mesh(
      new THREE.BoxGeometry(520, 2.2, 420),
      this.materials.compoundPadDark
    );
    grandPlaza.position.set(-90, 1.1, -60);
    grandPlaza.receiveShadow = true;
    grandPlaza.userData = { stageId: stage.id };
    complexGroup.add(grandPlaza);
    this.pickableMeshes.push(grandPlaza);

    const plazaBorder = new THREE.Mesh(
      new THREE.BoxGeometry(524, 1.0, 424),
      goldAccentMat
    );
    plazaBorder.position.set(-90, 1.3, -60);
    complexGroup.add(plazaBorder);

    // Hangar Central HARNESS
    const hangarFloor = new THREE.Mesh(
      new THREE.BoxGeometry(w, 2.0, d),
      this.materials.compoundPadDark
    );
    hangarFloor.position.set(0, 2.2, 0);
    hangarFloor.receiveShadow = true;
    hangarFloor.userData = { stageId: stage.id };
    complexGroup.add(hangarFloor);
    this.pickableMeshes.push(hangarFloor);

    const baseWallH = h * 0.52;
    const mainBody = new THREE.Mesh(
      new THREE.BoxGeometry(w, baseWallH, d),
      this.materials.darkTitanium
    );
    mainBody.position.set(0, 2.2 + baseWallH / 2, 0);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    mainBody.userData = { stageId: stage.id };
    complexGroup.add(mainBody);
    this.pickableMeshes.push(mainBody);

    const upperGlassH = h * 0.48;
    const upperGlass = new THREE.Mesh(
      new THREE.BoxGeometry(w - 4, upperGlassH, d - 4),
      this.materials.obsidianGlass
    );
    upperGlass.position.set(0, 2.2 + baseWallH + upperGlassH / 2, 0);
    upperGlass.userData = { stageId: stage.id };
    complexGroup.add(upperGlass);
    this.pickableMeshes.push(upperGlass);

    for (let ax = -w / 2 + 15; ax <= w / 2 - 15; ax += 30) {
      const buttressN = new THREE.Mesh(
        new THREE.BoxGeometry(4.5, h + 12, 8),
        this.materials.darkBronze
      );
      buttressN.position.set(ax, (h + 12) / 2, -d / 2 - 3);
      buttressN.castShadow = true;
      complexGroup.add(buttressN);

      const buttressS = buttressN.clone();
      buttressS.position.set(ax, (h + 12) / 2, d / 2 + 3);
      complexGroup.add(buttressS);

      const archCross = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 5.5, d + 14),
        this.materials.darkBronze
      );
      archCross.position.set(ax, h + 6, 0);
      archCross.castShadow = true;
      complexGroup.add(archCross);
    }

    for (let gx = -65; gx <= 65; gx += 42) {
      const reactorCore = new THREE.Mesh(
        new THREE.CylinderGeometry(9, 11, 42, 24),
        this.materials.darkCarbon
      );
      reactorCore.position.set(gx, 24, 0);
      complexGroup.add(reactorCore);

      const gyroRing = new THREE.Mesh(
        new THREE.TorusGeometry(14, 1.2, 14, 32),
        goldAccentMat
      );
      gyroRing.position.set(gx, 28, 0);
      complexGroup.add(gyroRing);
      this.animatedObjects.push({ type: 'rotate-xyz', mesh: gyroRing, speed: 1.3 });
    }

    const roofGroup = new THREE.Group();
    roofGroup.position.y = h + 3;
    const roofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(w + 6, 3.8, d + 6),
      this.materials.darkTitanium
    );
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    roofSlab.userData = { stageId: stage.id };
    roofGroup.add(roofSlab);
    this.pickableMeshes.push(roofSlab);
    complexGroup.add(roofGroup);

    this.roofMeshes.set(stage.id, {
      group: roofGroup,
      closedY: h + 3,
      openY: h + 85
    });

    // Letrero monumental "HARNESS"
    const harnessSignTex = this.createMonumentalWordSignTexture(
      'HARNESS',
      'SHARED AGENTIC HARNESS // CENTRAL HUB',
      '#F26B21'
    );
    const harnessSignMat = this.createEmissiveSignMaterial(harnessSignTex);

    const signFrameFront = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 37, 140),
      this.materials.darkBronze
    );
    signFrameFront.position.set(-w / 2 - 4, h + 22, 0);
    complexGroup.add(signFrameFront);

    const signPlateFront = new THREE.Mesh(
      new THREE.PlaneGeometry(136, 34),
      harnessSignMat
    );
    signPlateFront.rotation.y = -Math.PI / 2;
    signPlateFront.position.set(-w / 2 - 6.2, h + 22, 0);
    signPlateFront.userData = { stageId: stage.id };
    complexGroup.add(signPlateFront);
    this.pickableMeshes.push(signPlateFront);

    [-64, 64].forEach((sz) => {
      const signPillar = new THREE.Mesh(
        new THREE.BoxGeometry(4.5, h + 38, 4.5),
        this.materials.darkCarbon
      );
      signPillar.position.set(-w / 2 - 4, (h + 38) / 2, sz);
      complexGroup.add(signPillar);
    });

    // Robot Gigante de IA (altura definida por GIANT_ROBOT_HEIGHT_M) en acero claro (#c4c9d0), metal oscuro (#22262e) y acentos dorados (#d9a521)
    const robotScale = GIANT_ROBOT_HEIGHT_M / 340;
    const robotGroup = new THREE.Group();
    robotGroup.position.set(-180, 0, -140);
    robotGroup.rotation.y = -Math.PI / 2;
    robotGroup.scale.setScalar(robotScale);
    complexGroup.add(robotGroup);

    const pedestalBase = new THREE.Mesh(
      new THREE.CylinderGeometry(58, 68, 12, 8),
      this.materials.darkCarbon
    );
    pedestalBase.position.y = 6;
    pedestalBase.receiveShadow = true;
    pedestalBase.castShadow = true;
    pedestalBase.userData = { stageId: stage.id };
    robotGroup.add(pedestalBase);
    this.pickableMeshes.push(pedestalBase);

    const pedestalRing = new THREE.Mesh(
      new THREE.TorusGeometry(60, 1.6, 12, 32),
      goldAccentMat
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = 12.5;
    robotGroup.add(pedestalRing);

    [-26, 26].forEach((legX) => {
      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(26, 12, 42),
        this.materials.darkCarbon
      );
      foot.position.set(legX, 18, 6);
      foot.castShadow = true;
      foot.userData = { stageId: stage.id };
      robotGroup.add(foot);
      this.pickableMeshes.push(foot);

      const shin = new THREE.Mesh(
        new THREE.CylinderGeometry(13, 10.5, 64, 8),
        this.materials.mechaArmorSteel
      );
      shin.position.set(legX, 56, 0);
      shin.castShadow = true;
      shin.userData = { stageId: stage.id };
      robotGroup.add(shin);
      this.pickableMeshes.push(shin);

      const shinGuard = new THREE.Mesh(
        new THREE.BoxGeometry(16, 56, 6),
        this.materials.darkCarbon
      );
      shinGuard.position.set(legX, 56, 11);
      robotGroup.add(shinGuard);

      const shinTrim = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 50, 2),
        goldAccentMat
      );
      shinTrim.position.set(legX, 56, 14.5);
      robotGroup.add(shinTrim);

      const kneeJoint = new THREE.Mesh(
        new THREE.CylinderGeometry(14, 14, 18, 16),
        this.materials.darkBronze
      );
      kneeJoint.rotation.z = Math.PI / 2;
      kneeJoint.position.set(legX, 90, 2);
      robotGroup.add(kneeJoint);

      const thigh = new THREE.Mesh(
        new THREE.BoxGeometry(25, 62, 26),
        this.materials.mechaArmorSteel
      );
      thigh.position.set(legX, 126, 0);
      thigh.castShadow = true;
      thigh.userData = { stageId: stage.id };
      robotGroup.add(thigh);
      this.pickableMeshes.push(thigh);

      const piston = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 3.2, 58, 12),
        this.materials.darkBronze
      );
      piston.position.set(legX + (legX < 0 ? -14 : 14), 126, 0);
      robotGroup.add(piston);
    });

    const pelvis = new THREE.Mesh(
      new THREE.BoxGeometry(82, 22, 36),
      this.materials.darkCarbon
    );
    pelvis.position.set(0, 166, 0);
    pelvis.castShadow = true;
    pelvis.userData = { stageId: stage.id };
    robotGroup.add(pelvis);
    this.pickableMeshes.push(pelvis);

    const waistCore = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 28, 20, 12),
      this.materials.darkCarbon
    );
    waistCore.position.set(0, 184, 0);
    robotGroup.add(waistCore);

    const waistBelt = new THREE.Mesh(
      new THREE.TorusGeometry(27, 1.8, 10, 28),
      goldAccentMat
    );
    waistBelt.rotation.x = Math.PI / 2;
    waistBelt.position.set(0, 184, 0);
    robotGroup.add(waistBelt);

    const lowerTorso = new THREE.Mesh(
      new THREE.CylinderGeometry(46, 30, 44, 8),
      this.materials.mechaArmorSteel
    );
    lowerTorso.position.set(0, 212, 0);
    lowerTorso.castShadow = true;
    lowerTorso.userData = { stageId: stage.id };
    robotGroup.add(lowerTorso);
    this.pickableMeshes.push(lowerTorso);

    const upperChest = new THREE.Mesh(
      new THREE.BoxGeometry(98, 48, 46),
      this.materials.mechaArmorSteel
    );
    upperChest.position.set(0, 254, 2);
    upperChest.castShadow = true;
    upperChest.receiveShadow = true;
    upperChest.userData = { stageId: stage.id };
    robotGroup.add(upperChest);
    this.pickableMeshes.push(upperChest);

    [-26, 26].forEach((px) => {
      const chestPlate = new THREE.Mesh(
        new THREE.BoxGeometry(32, 36, 8),
        this.materials.darkBronze
      );
      chestPlate.position.set(px, 255, 25);
      chestPlate.rotation.y = px < 0 ? 0.18 : -0.18;
      robotGroup.add(chestPlate);
    });

    const chestReactorRing = new THREE.Mesh(
      new THREE.TorusGeometry(14, 2.4, 16, 36),
      goldAccentMat
    );
    chestReactorRing.position.set(0, 254, 26);
    robotGroup.add(chestReactorRing);
    this.animatedObjects.push({ type: 'rotate-xyz', mesh: chestReactorRing, speed: 1.5 });

    const chestReactorCore = new THREE.Mesh(
      new THREE.SphereGeometry(10.5, 24, 24),
      orangeAccentMat
    );
    chestReactorCore.position.set(0, 254, 25);
    robotGroup.add(chestReactorCore);

    [-64, 64].forEach((armX, idx) => {
      const side = armX < 0 ? -1 : 1;

      const pauldron = new THREE.Mesh(
        new THREE.BoxGeometry(34, 30, 48),
        this.materials.darkCarbon
      );
      pauldron.position.set(armX, 266, 0);
      pauldron.rotation.z = side * -0.22;
      pauldron.castShadow = true;
      pauldron.userData = { stageId: stage.id };
      robotGroup.add(pauldron);
      this.pickableMeshes.push(pauldron);

      const pauldronTrim = new THREE.Mesh(
        new THREE.BoxGeometry(36, 3.5, 50),
        goldAccentMat
      );
      pauldronTrim.position.set(armX, 276, 0);
      pauldronTrim.rotation.z = side * -0.22;
      robotGroup.add(pauldronTrim);

      const armPivot = new THREE.Group();
      armPivot.position.set(armX, 252, 0);

      const upperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(10, 9, 44, 12),
        this.materials.mechaArmorSteel
      );
      upperArm.position.set(0, -24, 0);
      upperArm.castShadow = true;
      armPivot.add(upperArm);

      const elbow = new THREE.Mesh(
        new THREE.SphereGeometry(10.5, 16, 16),
        goldAccentMat
      );
      elbow.position.set(0, -48, 0);
      armPivot.add(elbow);

      const forearmGroup = new THREE.Group();
      forearmGroup.position.set(0, -48, 0);
      forearmGroup.rotation.x = -0.45;

      const forearm = new THREE.Mesh(
        new THREE.BoxGeometry(18, 46, 20),
        this.materials.darkTitanium
      );
      forearm.position.set(0, -24, 0);
      forearm.castShadow = true;
      forearmGroup.add(forearm);

      const palm = new THREE.Mesh(
        new THREE.BoxGeometry(16, 14, 12),
        this.materials.darkBronze
      );
      palm.position.set(0, -52, 2);
      forearmGroup.add(palm);

      for (let f = -1.5; f <= 1.5; f += 1) {
        const finger = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 12, 3.2),
          this.materials.darkCarbon
        );
        finger.position.set(f * 3.8, -62, 4);
        finger.rotation.x = -0.35;
        forearmGroup.add(finger);
      }

      armPivot.add(forearmGroup);
      robotGroup.add(armPivot);

      this.animatedObjects.push({
        type: 'robot-arm',
        mesh: armPivot,
        phase: idx * Math.PI,
        speed: 0.9
      });
    });

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(12, 15, 14, 12),
      this.materials.darkCarbon
    );
    neck.position.set(0, 283, 0);
    robotGroup.add(neck);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 302, 2);

    const helmet = new THREE.Mesh(
      new THREE.BoxGeometry(34, 30, 36),
      this.materials.mechaArmorSteel
    );
    helmet.castShadow = true;
    helmet.userData = { stageId: stage.id };
    headGroup.add(helmet);
    this.pickableMeshes.push(helmet);

    const opticVisor = new THREE.Mesh(
      new THREE.BoxGeometry(30, 7.5, 6),
      orangeAccentMat
    );
    opticVisor.position.set(0, 2, 17);
    headGroup.add(opticVisor);

    const faceplate = new THREE.Mesh(
      new THREE.BoxGeometry(26, 12, 8),
      this.materials.darkBronze
    );
    faceplate.position.set(0, -8, 16);
    headGroup.add(faceplate);

    [-19, 19].forEach((earX) => {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(4, 28, 12),
        this.materials.darkBronze
      );
      fin.position.set(earX, 6, -2);
      fin.rotation.z = earX < 0 ? 0.15 : -0.15;
      headGroup.add(fin);
    });

    const crownProjector = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 12, 6, 24),
      goldAccentMat
    );
    crownProjector.position.set(0, 17, 0);
    headGroup.add(crownProjector);

    robotGroup.add(headGroup);

    // Cerebro 3D + Letrero "LLMs"
    const brainContainer = new THREE.Group();
    brainContainer.position.set(0, 344, 2);
    robotGroup.add(brainContainer);

    const cortexLeftMat = new THREE.MeshStandardMaterial({
      color: 0xd9a521,
      emissive: 0xf26b21,
      emissiveIntensity: 0.28,
      roughness: 0.25,
      metalness: 0.85
    });
    const cortexRightMat = new THREE.MeshStandardMaterial({
      color: 0xb8cde0,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.82
    });
    const synapseWireMat = new THREE.MeshBasicMaterial({
      color: 0xd9a521,
      wireframe: true,
      transparent: true,
      opacity: 0.45
    });

    const brainSculptGroup = new THREE.Group();
    const lobeLayout = [
      { y: 2, z: 14, r: 12.5, sx: 0.9, sy: 1.05, sz: 1.25 },
      { y: 9, z: 10, r: 11.5, sx: 0.88, sy: 1.0, sz: 1.2 },
      { y: 13, z: -1, r: 13.5, sx: 0.92, sy: 1.08, sz: 1.25 },
      { y: 8, z: -8, r: 12.0, sx: 0.9, sy: 1.0, sz: 1.15 },
      { y: 0, z: -15, r: 11.0, sx: 0.88, sy: 0.95, sz: 1.15 },
      { y: -4, z: 3, r: 11.5, sx: 0.95, sy: 0.85, sz: 1.35 },
      { y: -3, z: -6, r: 10.5, sx: 0.92, sy: 0.85, sz: 1.2 }
    ];

    [-1, 1].forEach((hemiSide) => {
      const hemiMat = hemiSide < 0 ? cortexLeftMat : cortexRightMat;
      const offsetX = hemiSide * 10.5;

      lobeLayout.forEach((lobe) => {
        const lobeGeo = new THREE.IcosahedronGeometry(lobe.r, 1);
        const lobeMesh = new THREE.Mesh(lobeGeo, hemiMat);
        lobeMesh.position.set(offsetX, lobe.y, lobe.z);
        lobeMesh.scale.set(lobe.sx, lobe.sy, lobe.sz);
        lobeMesh.userData = { stageId: stage.id };
        brainSculptGroup.add(lobeMesh);
        this.pickableMeshes.push(lobeMesh);

        const wireMesh = new THREE.Mesh(
          new THREE.IcosahedronGeometry(lobe.r * 1.04, 0),
          synapseWireMat
        );
        wireMesh.position.copy(lobeMesh.position);
        wireMesh.scale.copy(lobeMesh.scale);
        brainSculptGroup.add(wireMesh);
      });

      for (let g = 0; g < 6; g++) {
        const gyrus = new THREE.Mesh(
          new THREE.TorusGeometry(9.5 - g * 0.6, 1.35, 10, 22, Math.PI * 1.25),
          hemiMat
        );
        gyrus.position.set(hemiSide * 12.5, 2 + (g % 3) * 4, -8 + g * 4.5);
        gyrus.rotation.y = hemiSide * 0.4 + g * 0.3;
        gyrus.rotation.x = 0.5 * g;
        brainSculptGroup.add(gyrus);
      }
    });

    const corpusCallosum = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.5, 14, 16),
      goldAccentMat
    );
    corpusCallosum.rotation.z = Math.PI / 2;
    corpusCallosum.position.set(0, 4, 0);
    brainSculptGroup.add(corpusCallosum);

    const cerebellum = new THREE.Mesh(
      new THREE.SphereGeometry(9.5, 16, 16),
      goldAccentMat
    );
    cerebellum.scale.set(1.6, 0.75, 1.1);
    cerebellum.position.set(0, -10, -10);
    brainSculptGroup.add(cerebellum);

    const brainStem = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 3.6, 18, 16),
      this.materials.darkTitanium
    );
    brainStem.position.set(0, -16, -2);
    brainSculptGroup.add(brainStem);

    const tokenRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(31, 0.9, 12, 48),
      goldAccentMat
    );
    tokenRing1.rotation.x = Math.PI / 2.4;
    brainSculptGroup.add(tokenRing1);
    this.animatedObjects.push({ type: 'rotate-xyz', mesh: tokenRing1, speed: 0.95 });

    const tokenRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(34, 0.8, 12, 48),
      orangeAccentMat
    );
    tokenRing2.rotation.y = Math.PI / 3;
    brainSculptGroup.add(tokenRing2);
    this.animatedObjects.push({ type: 'rotate-y', mesh: tokenRing2, speed: -1.15 });

    brainContainer.add(brainSculptGroup);
    this.animatedObjects.push({
      type: 'y-oscillate',
      mesh: brainSculptGroup,
      baseY: 0,
      amplitude: 2.2,
      speed: 1.8
    });

    const llmsSignTex = this.createMonumentalWordSignTexture(
      'LLMs',
      'NEURAL BRAIN // LARGE LANGUAGE MODELS',
      '#F26B21'
    );
    const llmsSignMat = this.createEmissiveSignMaterial(llmsSignTex);

    const llmsFrame = new THREE.Mesh(
      new THREE.BoxGeometry(102, 27, 2.8),
      goldAccentMat
    );
    llmsFrame.position.set(0, 42, 0);
    brainContainer.add(llmsFrame);

    const llmsPlateFront = new THREE.Mesh(
      new THREE.PlaneGeometry(98, 24),
      llmsSignMat
    );
    llmsPlateFront.position.set(0, 42, 1.8);
    llmsPlateFront.userData = { stageId: stage.id };
    brainContainer.add(llmsPlateFront);
    this.pickableMeshes.push(llmsPlateFront);

    const llmsPlateBack = new THREE.Mesh(
      new THREE.PlaneGeometry(98, 24),
      llmsSignMat
    );
    llmsPlateBack.rotation.y = Math.PI;
    llmsPlateBack.position.set(0, 42, -1.8);
    brainContainer.add(llmsPlateBack);

    // Torre y Arnés de Acoplamiento
    const harnessRigGroup = new THREE.Group();
    complexGroup.add(harnessRigGroup);

    const gantryX = -85;
    const gantryZ = -70;
    const gantryH = 305;

    [
      [-18, -18],
      [18, -18],
      [-18, 18],
      [18, 18]
    ].forEach(([gx, gz]) => {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, gantryH, 5.5),
        this.materials.darkCarbon
      );
      col.position.set(gantryX + gx, gantryH / 2, gantryZ + gz);
      col.castShadow = true;
      harnessRigGroup.add(col);
    });

    for (let gy = 35; gy <= 295; gy += 45) {
      const collar = new THREE.Mesh(
        new THREE.BoxGeometry(42, 4.5, 42),
        this.materials.darkBronze
      );
      collar.position.set(gantryX, gy, gantryZ);
      harnessRigGroup.add(collar);
    }

    const clampLevels = [
      { y: 184 * robotScale, radius: 30 * robotScale, colorMat: goldAccentMat },
      { y: 242 * robotScale, radius: 42 * robotScale, colorMat: orangeAccentMat },
      { y: 282 * robotScale, radius: 34 * robotScale, colorMat: goldAccentMat }
    ];

    const robotPos = new THREE.Vector3(-180, 0, -140);
    const gantryPos = new THREE.Vector3(gantryX, 0, gantryZ);
    const hangarLinkPos = new THREE.Vector3(-40, 0, -25);

    clampLevels.forEach((lvl) => {
      const pStart = new THREE.Vector3(gantryPos.x, lvl.y, gantryPos.z);
      const pEnd = new THREE.Vector3(robotPos.x, lvl.y, robotPos.z);
      const dist = pStart.distanceTo(pEnd);
      const mid = pStart.clone().add(pEnd).multiplyScalar(0.5);

      const bridgeArm = new THREE.Mesh(
        new THREE.BoxGeometry(10, 7, dist),
        this.materials.darkBronze
      );
      bridgeArm.position.copy(mid);
      bridgeArm.lookAt(pEnd);
      bridgeArm.castShadow = true;
      harnessRigGroup.add(bridgeArm);

      const clampRing = new THREE.Mesh(
        new THREE.TorusGeometry(lvl.radius, 3.0, 14, 36),
        lvl.colorMat
      );
      clampRing.rotation.x = Math.PI / 2;
      clampRing.position.set(robotPos.x, lvl.y, robotPos.z);
      harnessRigGroup.add(clampRing);
    });

    [55, 105, 165, 225].forEach((uy, idx) => {
      const pA = new THREE.Vector3(gantryPos.x, uy, gantryPos.z);
      const pB = new THREE.Vector3(hangarLinkPos.x, 42 + idx * 5, hangarLinkPos.z);
      const len = pA.distanceTo(pB);
      const center = pA.clone().add(pB).multiplyScalar(0.5);

      const conduit = new THREE.Mesh(
        new THREE.CylinderGeometry(2.8, 2.8, len, 12),
        this.materials.darkCarbon
      );
      conduit.position.copy(center);
      conduit.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        pB.clone().sub(pA).normalize()
      );
      harnessRigGroup.add(conduit);

      const pulseMesh = new THREE.Mesh(
        new THREE.SphereGeometry(4.5, 12, 12),
        idx % 2 === 0 ? orangeAccentMat : goldAccentMat
      );
      harnessRigGroup.add(pulseMesh);
      this.harnessPulses.push({
        mesh: pulseMesh,
        start: pB,
        end: new THREE.Vector3(robotPos.x, clampLevels[idx % 3].y, robotPos.z),
        progress: idx * 0.25,
        speed: 0.45 + idx * 0.08
      });
    });

    this.scene.add(complexGroup);
    this.buildingGroups.set(stage.id, complexGroup);
  }

  buildFrontSignboardPortal(group, stage, w, h, d, accentMat) {
    const signWidth = Math.min(d * 0.78, 86);
    const signHeight = 16;
    const frontX = -w / 2 - 2.2;

    [-signWidth / 2 + 2, signWidth / 2 - 2].forEach((sz) => {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, h + 10, 3.2),
        this.materials.darkCarbon
      );
      pillar.position.set(frontX, (h + 10) / 2, sz);
      pillar.castShadow = true;
      group.add(pillar);
    });

    const signBacking = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, signHeight + 2.4, signWidth + 2.4),
      this.materials.darkCarbon
    );
    signBacking.position.set(frontX - 0.6, h + 2, 0);
    signBacking.userData = { stageId: stage.id };
    group.add(signBacking);
    this.pickableMeshes.push(signBacking);

    const signGoldFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, signHeight + 3.2, signWidth + 3.2),
      this.materials.darkBronze
    );
    signGoldFrame.position.set(frontX - 0.2, h + 2, 0);
    group.add(signGoldFrame);

    const signTexture = this.createSignboardTexture(stage);
    const signFaceMat = this.createEmissiveSignMaterial(signTexture);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(signWidth, signHeight),
      signFaceMat
    );
    signFace.rotation.y = -Math.PI / 2;
    signFace.position.set(frontX - 1.9, h + 2, 0);
    signFace.userData = { stageId: stage.id };
    group.add(signFace);
    this.pickableMeshes.push(signFace);

    const entranceRunway = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.35, 24),
      this.materials.darkBronze
    );
    entranceRunway.position.set(frontX - 14, 1.45, 0);
    group.add(entranceRunway);
  }

  buildHighContrastMachinery(group, stage, accentMat) {
    switch (stage.id) {
      case 'hangar-inventarios': {
        for (let rx = -35; rx <= 35; rx += 18) {
          for (let rz = -35; rz <= 35; rz += 25) {
            const rack = new THREE.Mesh(
              new THREE.BoxGeometry(8, 22, 13),
              this.materials.darkCarbon
            );
            rack.position.set(rx, 12, rz);
            group.add(rack);

            const gitBox = new THREE.Mesh(
              new THREE.BoxGeometry(7, 5.5, 11),
              this.materials.darkBronze
            );
            gitBox.position.set(rx, 9 + (Math.abs(rx + rz) % 9), rz);
            group.add(gitBox);
          }
        }
        const crane = new THREE.Mesh(
          new THREE.BoxGeometry(100, 2.2, 4.5),
          this.materials.darkBronze
        );
        crane.position.set(0, 28, 0);
        group.add(crane);
        this.animatedObjects.push({ type: 'z-oscillate', mesh: crane, amplitude: 38, speed: 0.9 });
        break;
      }
      case 'bodega-supabase': {
        for (let sx = -32; sx <= 32; sx += 22) {
          for (let sz = -24; sz <= 24; sz += 24) {
            const silo = new THREE.Mesh(
              new THREE.CylinderGeometry(6.5, 6.5, 22, 24),
              this.materials.darkTitanium
            );
            silo.position.set(sx, 12.5, sz);
            group.add(silo);

            for (let ry = 5; ry <= 19; ry += 4.5) {
              const ring = new THREE.Mesh(
                new THREE.TorusGeometry(6.8, 0.42, 10, 24),
                this.materials.darkBronze
              );
              ring.rotation.x = Math.PI / 2;
              ring.position.set(sx, ry, sz);
              group.add(ring);
            }
          }
        }
        break;
      }
      case 'bodega-rag': {
        const accelerator = new THREE.Mesh(
          new THREE.CylinderGeometry(9.0, 9.0, 36, 20, 1, true),
          this.materials.darkBronze
        );
        accelerator.rotation.z = Math.PI / 2;
        accelerator.position.set(-18, 14, 0);
        group.add(accelerator);

        const hnswCube = new THREE.Mesh(
          new THREE.BoxGeometry(16, 16, 16),
          new THREE.MeshStandardMaterial({
            color: 0xd9a521,
            emissive: 0xd9a521,
            emissiveIntensity: 0.4,
            wireframe: true
          })
        );
        hnswCube.position.set(22, 15, 0);
        group.add(hnswCube);
        this.animatedObjects.push({ type: 'rotate-xyz', mesh: hnswCube, speed: 0.85 });
        break;
      }
      case 'bodega-tools': {
        const cells = [
          [-30, -20], [-10, -20], [10, -20], [30, -20],
          [-30, 20], [-10, 20], [10, 20], [30, 20]
        ];
        cells.forEach(([bx, bz], idx) => {
          const base = new THREE.Mesh(
            new THREE.CylinderGeometry(4.2, 5.2, 4.2, 16),
            this.materials.darkCarbon
          );
          base.position.set(bx, 3.4, bz);
          group.add(base);

          const armGroup = new THREE.Group();
          armGroup.position.set(bx, 5.6, bz);

          const lower = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 13, 2.4),
            this.materials.darkBronze
          );
          lower.position.set(0, 6, 0);
          lower.rotation.z = 0.32;
          armGroup.add(lower);

          const upper = new THREE.Mesh(
            new THREE.BoxGeometry(10, 1.8, 1.8),
            this.materials.darkTitanium
          );
          upper.position.set(4, 12, 0);
          armGroup.add(upper);

          group.add(armGroup);
          this.animatedObjects.push({
            type: 'robot-arm',
            mesh: armGroup,
            phase: idx * 0.9,
            speed: 1.7
          });
        });
        break;
      }
      case 'bodega-frameworks': {
        const graphRig = new THREE.Group();
        graphRig.position.set(-22, 14, 0);
        for (let n = 0; n < 8; n++) {
          const ang = (n * Math.PI * 2) / 8;
          const node = new THREE.Mesh(
            new THREE.SphereGeometry(2.8, 16, 16),
            this.materials.darkBronze
          );
          node.position.set(Math.cos(ang) * 13, Math.sin(ang * 2) * 3.5, Math.sin(ang) * 13);
          graphRig.add(node);
        }
        group.add(graphRig);
        this.animatedObjects.push({ type: 'rotate-y', mesh: graphRig, speed: 0.75 });

        const smithDome = new THREE.Mesh(
          new THREE.SphereGeometry(14, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
          this.materials.obsidianGlass
        );
        smithDome.position.set(22, 1.5, 0);
        group.add(smithDome);
        break;
      }
      case 'bodega-guardrails': {
        for (let gx = -35; gx <= 35; gx += 14) {
          const portal = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 22, 52),
            this.materials.darkBronze
          );
          portal.position.set(gx, 12.4, 0);
          group.add(portal);
        }
        const laser = new THREE.Mesh(
          new THREE.BoxGeometry(82, 0.5, 48),
          new THREE.MeshBasicMaterial({ color: 0xf26b21, transparent: true, opacity: 0.65 })
        );
        laser.position.set(0, 12, 0);
        group.add(laser);
        this.animatedObjects.push({ type: 'y-oscillate', mesh: laser, baseY: 12, amplitude: 8, speed: 2.4 });
        break;
      }
      case 'planta-produccion': {
        const lanesZ = [-50, -17, 17, 50];
        lanesZ.forEach((lz) => {
          const bed = new THREE.Mesh(
            new THREE.BoxGeometry(130, 2.6, 12),
            this.materials.darkCarbon
          );
          bed.position.set(0, 3.0, lz);
          group.add(bed);

          for (let mx = -45; mx <= 45; mx += 22.5) {
            const cell = new THREE.Mesh(
              new THREE.BoxGeometry(8.5, 18, 15),
              this.materials.darkBronze
            );
            cell.position.set(mx, 11, lz);
            group.add(cell);
          }
        });
        break;
      }
    }
  }

  /**
   * 7. TORRE DEVMINUS (770 m en total: 590 m de cuerpo y aguja hasta 770 m; helipuerto a 547 m)
   *    EN VIDRIO AZUL PLATEADO CON ALETAS BLANCAS CADA 3M + LETRERO EMISIVO "DEVMINUS"
   */
  buildDevMinusSupertallSkyscraper() {
    const stage = this.stages.find((s) => s.id === 'rascacielos-corporativo');
    const hqGroup = new THREE.Group();
    hqGroup.position.set(stage.position.x, 0, stage.position.z);
    hqGroup.userData = { stageId: stage.id, stageData: stage };

    // Isla / Podio en travertino claro en el centro de la laguna turquesa
    const podiumGround = new THREE.Mesh(
      new THREE.CylinderGeometry(125, 134, 3.5, 48),
      this.materials.compoundPadDark
    );
    podiumGround.position.y = 1.75;
    podiumGround.receiveShadow = true;
    hqGroup.add(podiumGround);

    const podiumRing = new THREE.Mesh(
      new THREE.TorusGeometry(130, 0.9, 8, 48),
      this.materials.darkBronze
    );
    podiumRing.rotation.x = Math.PI / 2;
    podiumRing.position.y = 2.8;
    hqGroup.add(podiumRing);

    const tiers = [
      { w: 84, h: 105, y: 55, rot: 0 },
      { w: 70, h: 105, y: 160, rot: 0.06 },
      { w: 56, h: 105, y: 265, rot: 0.12 },
      { w: 44, h: 100, y: 367, rot: 0.18 },
      { w: 32, h: 75, y: 454, rot: 0.24 }
    ];

    tiers.forEach((t) => {
      const shaft = new THREE.Mesh(
        new THREE.BoxGeometry(t.w, t.h, t.w),
        this.materials.supertallGlass
      );
      shaft.position.y = t.y;
      shaft.rotation.y = t.rot;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      shaft.userData = { stageId: stage.id };
      hqGroup.add(shaft);
      this.pickableMeshes.push(shaft);

      const colThick = 2.6;
      const colL = new THREE.Mesh(
        new THREE.BoxGeometry(colThick, t.h, colThick),
        this.materials.darkTitanium
      );
      colL.position.set(-t.w / 2, t.y, -t.w / 2);
      colL.rotation.y = t.rot;
      hqGroup.add(colL);

      const colR = colL.clone();
      colR.position.set(t.w / 2, t.y, t.w / 2);
      hqGroup.add(colR);

      const belt = new THREE.Mesh(
        new THREE.BoxGeometry(t.w + 2.8, 2.4, t.w + 2.8),
        this.materials.darkBronze
      );
      belt.position.y = t.y + t.h / 2;
      belt.rotation.y = t.rot;
      hqGroup.add(belt);
    });

    // Letrero DEV (blanco) MINUS (#F26B21) con material emisivo
    const hqSignTex = this.createSignboardTexture(stage);
    const hqSignMat = this.createEmissiveSignMaterial(hqSignTex);
    const hqSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(88, 22), hqSignMat);
    hqSignMesh.rotation.y = -Math.PI / 2;
    hqSignMesh.position.set(-45, 118, 0);
    hqSignMesh.userData = { stageId: stage.id };
    hqGroup.add(hqSignMesh);
    this.pickableMeshes.push(hqSignMesh);

    const elevatorTrack = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 475, 6.0),
      this.materials.darkCarbon
    );
    elevatorTrack.position.set(-43, 240, 0);
    hqGroup.add(elevatorTrack);

    const elevatorPod = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 12, 8.5),
      this.materials.darkBronze
    );
    elevatorPod.position.set(-45, 240, 0);
    hqGroup.add(elevatorPod);
    this.animatedObjects.push({
      type: 'y-oscillate',
      mesh: elevatorPod,
      baseY: 245,
      amplitude: 215,
      speed: 0.65
    });

    const helipadCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(26, 18, 5.5, 32),
      this.materials.darkTitanium
    );
    helipadCollar.position.y = 488;
    hqGroup.add(helipadCollar);

    const helipadDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 28, 1.8, 36),
      this.materials.helipadDeck
    );
    helipadDeck.position.y = 491;
    helipadDeck.receiveShadow = true;
    helipadDeck.userData = { stageId: stage.id };
    hqGroup.add(helipadDeck);
    this.pickableMeshes.push(helipadDeck);

    // Luces de aviación en el helipuerto
    const avLightMat = new THREE.MeshStandardMaterial({
      color: 0xf26b21,
      emissive: 0xf26b21,
      emissiveIntensity: 0.5
    });
    this.aviationLightMaterials.push(avLightMat);

    for (let b = 0; b < 24; b++) {
      const ang = (b * Math.PI * 2) / 24;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 8), avLightMat);
      bead.position.set(Math.cos(ang) * 27.2, 492.2, Math.sin(ang) * 27.2);
      hqGroup.add(bead);
    }

    this.scene.add(hqGroup);
    this.buildingGroups.set(stage.id, hqGroup);

    this.buildExecutiveHelicopter();
  }

  buildExecutiveHelicopter() {
    const heliGroup = new THREE.Group();
    heliGroup.position.copy(this.helicopterState.basePosition);
    heliGroup.scale.set(1.7, 1.7, 1.7);

    const bodyMat = this.materials.darkCarbon;
    const rotorMat = this.materials.darkTitanium;
    const goldStripeMat = this.materials.darkBronze;

    const cabin = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), bodyMat);
    cabin.scale.set(1.9, 0.95, 0.95);
    cabin.position.y = 2.1;
    cabin.castShadow = true;
    heliGroup.add(cabin);

    const tailBoom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.8, 8.0, 10),
      bodyMat
    );
    tailBoom.rotation.z = Math.PI / 2;
    tailBoom.position.set(-5.4, 2.35, 0);
    heliGroup.add(tailBoom);

    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.2, 0.3), goldStripeMat);
    tailFin.position.set(-8.9, 3.2, 0);
    tailFin.rotation.z = -0.25;
    heliGroup.add(tailFin);

    [-1.45, 1.45].forEach((sz) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 6.5, 8), rotorMat);
      skid.rotation.z = Math.PI / 2;
      skid.position.set(0.2, 0.35, sz);
      heliGroup.add(skid);
    });

    const mainRotorGroup = new THREE.Group();
    mainRotorGroup.position.set(0, 4.4, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.95, 10), rotorMat);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(16, 0.1, 0.6), rotorMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 16), rotorMat);
    mainRotorGroup.add(mast, blade1, blade2);
    heliGroup.add(mainRotorGroup);

    const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 0.1), rotorMat);
    tailRotor.position.set(-9.1, 3.2, 0.38);
    heliGroup.add(tailRotor);

    this.scene.add(heliGroup);
    this.helicopter = {
      group: heliGroup,
      mainRotor: mainRotorGroup,
      tailRotor
    };
  }

  setRoofCutaway(targetStageId, forceAllOpen = false) {
    this.roofMeshes.forEach((roofData, stageId) => {
      const shouldOpen = forceAllOpen || stageId === targetStageId;
      roofData.targetY = shouldOpen ? roofData.openY : roofData.closedY;
    });
  }

  triggerHelicopterDeployment() {
    this.helicopterState.mode = 'takeoff';
    this.helicopterState.timer = 0;
  }

  update(delta, elapsed) {
    // Desplazamiento suave de las ondas en la laguna y el mar
    if (this.waterNormalTexture) {
      this.waterNormalTexture.offset.x = (elapsed * 0.018) % 1;
      this.waterNormalTexture.offset.y = (elapsed * 0.012) % 1;
    }

    this.spinePackets.forEach((pkt) => {
      pkt.progress = (pkt.progress + delta * pkt.speed) % 1;
      pkt.mesh.position.x = -1900 + pkt.progress * pkt.totalLength;
    });

    this.harnessPulses.forEach((hp) => {
      hp.progress = (hp.progress + delta * hp.speed) % 1;
      hp.mesh.position.lerpVectors(hp.start, hp.end, hp.progress);
    });

    this.roofMeshes.forEach((roofData) => {
      if (roofData.targetY !== undefined) {
        roofData.group.position.y +=
          (roofData.targetY - roofData.group.position.y) * Math.min(1, delta * 5.0);
      }
    });

    this.animatedObjects.forEach((item) => {
      if (item.type === 'rotate-y') item.mesh.rotation.y += delta * item.speed;
      else if (item.type === 'rotate-xyz') {
        item.mesh.rotation.x += delta * item.speed * 0.7;
        item.mesh.rotation.y += delta * item.speed;
      } else if (item.type === 'z-oscillate') {
        item.mesh.position.z = Math.sin(elapsed * item.speed) * item.amplitude;
      } else if (item.type === 'y-oscillate') {
        item.mesh.position.y = item.baseY + Math.sin(elapsed * item.speed) * item.amplitude;
      } else if (item.type === 'robot-arm') {
        item.mesh.rotation.z = Math.sin(elapsed * item.speed + item.phase) * 0.12;
      }
    });

    if (this.helicopter) {
      const rotorSpeed = this.helicopterState.mode === 'idle' ? 12 : 30;
      this.helicopter.mainRotor.rotation.y += delta * rotorSpeed;
      this.helicopter.tailRotor.rotation.z += delta * rotorSpeed * 1.4;

      const hs = this.helicopterState;
      const hGroup = this.helicopter.group;

      if (hs.mode === 'takeoff') {
        hs.timer += delta;
        const p = Math.min(1, hs.timer / 3.8);
        hGroup.position.y = hs.basePosition.y + p * 85;
        if (p >= 1) {
          hs.mode = 'cruise';
          hs.timer = 0;
        }
      } else if (hs.mode === 'cruise') {
        hs.timer += delta * 0.42;
        const ang = hs.timer;
        hGroup.position.x = 1050 + Math.cos(ang) * 440;
        hGroup.position.z = -30 + Math.sin(ang * 2) * 240;
        hGroup.position.y = hs.basePosition.y + 85 + Math.sin(ang * 3) * 12;

        const dx = -Math.sin(ang) * 440;
        const dz = Math.cos(ang * 2) * 480;
        hGroup.rotation.y = Math.atan2(-dz, dx);

        if (hs.timer >= Math.PI * 2) {
          hs.mode = 'landing';
          hs.timer = 0;
        }
      } else if (hs.mode === 'landing') {
        hs.timer += delta;
        const t = Math.min(1, hs.timer / 3.8);
        hGroup.position.lerp(hs.basePosition, t * 0.14);
        if (hGroup.position.distanceTo(hs.basePosition) < 1.4) {
          hGroup.position.copy(hs.basePosition);
          hs.mode = 'idle';
        }
      }
    }
  }
}
