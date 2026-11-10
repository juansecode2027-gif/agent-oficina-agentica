import * as THREE from 'three';
import { GIANT_ROBOT_HEIGHT_M, DISTRICTS_3 } from './concept3_data.js';

/**
 * ============================================================================
 * CONCEPTO 3: HERRADURA DE DISTRITOS CON 10 HANGARES (U ABIERTA AL SUR),
 *             TORRE DEVMINUS (770M), PLAZA CENTRAL (300M) Y ROBOT IA (LLMs)
 * ============================================================================
 * - 4 Barrios con losa de piedra, bordillo de su color y letrero bajo en la esquina:
 *   · Barrio Construcción (brazo izquierdo, bordillo azul #3b82f6): 01, 02, 03, 04
 *   · Campus de IA (fila del fondo, bordillo violeta #7c3aed): 05 (+ nave menor RAG y vectores),
 *     Torre DevMinus (sin número de hangar, en laguna circular de 200 m de radio),
 *     06 (+ naves menores Herramientas MCP y Guardrails y topes + Robot en +330, -400)
 *   · Barrio Calidad y Publicación (brazo derecho, bordillo naranja #f97316): 07, 08, 09
 *   · Barrio Resultados (esquina frente derecha, bordillo celeste #38bdf8): 10
 * - Naves madre: de 40 a 60 m. Naves menores: de 20 a 30 m.
 * - Plaza central de travertino en (0, 0) de 300 m de radio, eje ceremonial desde (0, +620)
 *   hasta la Torre con palmeras a ambos lados y letrero DEVMINUS sobre dos postes en la entrada.
 */

export class Concept3Builder {
  constructor(scene, stages) {
    this.scene = scene;
    this.stages = stages;

    this.buildingGroups = new Map();
    this.roofMeshes = new Map();
    this.stageHighlightGroups = new Map();
    this.selectedStageId = null;
    this.pickableMeshes = [];
    this.animatedObjects = [];
    this.spinePackets = [];
    this.harnessPulses = [];
    this.emissiveSignMaterials = [];
    this.aviationLightMaterials = [];
    this.waterNormalTexture = null;
    this.workflowCurve = null;
    this.rearCampusCurve = null;

    this.helicopter = null;
    this.helicopterState = {
      mode: 'idle',
      timer: 0,
      // Helipuerto a 547 m en la cara sur de la Torre DevMinus (0, -560) -> (0, 547.2, -526)
      basePosition: new THREE.Vector3(0, 547.2, -526),
      flightRadius: 345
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
      this.towerDiffuseTex.repeat.set(4, 28);

      this.towerEmissiveCanvas = document.createElement('canvas');
      this.towerEmissiveCanvas.width = 512;
      this.towerEmissiveCanvas.height = 512;
      this.towerEmissiveTex = new THREE.CanvasTexture(this.towerEmissiveCanvas);
      this.towerEmissiveTex.wrapS = THREE.RepeatWrapping;
      this.towerEmissiveTex.wrapT = THREE.RepeatWrapping;
      this.towerEmissiveTex.repeat.set(4, 28);
    }

    const dCtx = this.towerDiffuseCanvas.getContext('2d');
    const eCtx = this.towerEmissiveCanvas.getContext('2d');

    dCtx.fillStyle = '#8fb3d4';
    dCtx.fillRect(0, 0, 512, 512);

    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, 512, 512);

    const cols = 16;
    const rows = 16;
    const cellW = 512 / cols;
    const cellH = 512 / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = ((r * 37 + c * 23 + (r ^ c) * 11) % 100) / 100;
        dCtx.fillStyle = hash > 0.5 ? '#9bc0de' : '#82a7c9';
        dCtx.fillRect(c * cellW + 2, r * cellH + 2, cellW - 4, cellH - 4);

        if (preset === 'sunset') {
          if (hash < 0.85) {
            eCtx.fillStyle = hash < 0.45 ? '#ffd494' : '#ffba66';
            eCtx.fillRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8);
          }
        } else if (preset === 'night') {
          if (hash < 0.78) {
            eCtx.fillStyle = hash < 0.42 ? '#ffe0a3' : '#b8dcff';
            eCtx.fillRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8);
          }
        }
      }
    }

    dCtx.strokeStyle = '#dce6f0';
    dCtx.lineWidth = 2.0;
    for (let r = 0; r <= rows; r++) {
      const y = r * cellH;
      dCtx.beginPath();
      dCtx.moveTo(0, y);
      dCtx.lineTo(512, y);
      dCtx.stroke();
    }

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

    const travCanvas = document.createElement('canvas');
    travCanvas.width = 256;
    travCanvas.height = 256;
    const tCtx = travCanvas.getContext('2d');
    tCtx.fillStyle = '#ece6da';
    tCtx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 64) {
      for (let x = 0; x < 256; x += 64) {
        tCtx.fillStyle = (x + y) % 128 === 0 ? '#efeae0' : '#e7e0d2';
        tCtx.fillRect(x + 1, y + 1, 62, 62);
      }
    }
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

    const roadCanvas = document.createElement('canvas');
    roadCanvas.width = 256;
    roadCanvas.height = 256;
    const rCtx = roadCanvas.getContext('2d');
    rCtx.fillStyle = '#2b2d33';
    rCtx.fillRect(0, 0, 256, 256);
    rCtx.fillStyle = '#d8d3c8';
    rCtx.fillRect(0, 10, 256, 4);
    rCtx.fillRect(0, 242, 256, 4);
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
    roadTex.repeat.set(28, 1);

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
      desertGround: new THREE.MeshStandardMaterial({
        color: 0xcdb488,
        roughness: 1.0,
        metalness: 0.0
      }),
      compoundPadDark: new THREE.MeshStandardMaterial({
        map: travertineTex,
        color: 0xece6da,
        roughness: 0.7,
        metalness: 0.04
      }),
      districtSlabStone: new THREE.MeshStandardMaterial({
        map: travertineTex,
        color: 0xe4ddd0,
        roughness: 0.74,
        metalness: 0.05
      }),
      lagoonWater: new THREE.MeshStandardMaterial({
        color: 0x17b3b6,
        normalMap: this.waterNormalTexture,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.05,
        metalness: 0.35
      }),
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
      serviceRoad: new THREE.MeshStandardMaterial({
        map: roadTex,
        roughness: 0.82,
        metalness: 0.1
      }),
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

    const signIntensity = preset === 'noon' ? 0.12 : preset === 'sunset' ? 1.25 : 1.75;
    this.emissiveSignMaterials.forEach((mat) => {
      mat.emissiveIntensity = signIntensity;
    });

    const beaconIntensity = preset === 'noon' ? 0.4 : preset === 'sunset' ? 1.3 : 2.2;
    this.aviationLightMaterials.forEach((mat) => {
      mat.emissiveIntensity = beaconIntensity;
    });
  }

  /**
   * Genera la textura para el Letrero Físico integrado en la fachada de cada Hangar (01..10),
   * nave menor o de la Torre DevMinus.
   */
  createSignboardTexture(stage, customLabel = null) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 0, 1024, 256);

    const groupColor = stage.color || '#d9a521';

    if (stage.id === 'rascacielos-corporativo' && !customLabel) {
      ctx.strokeStyle = groupColor;
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 1004, 236);

      ctx.fillStyle = groupColor;
      ctx.fillRect(10, 224, 1004, 22);

      // Letrero principal de la Torre: DEV en blanco y MINUS en naranja #F26B21, en una sola palabra: DEVMINUS
      ctx.font = '900 132px sans-serif';
      ctx.textBaseline = 'middle';
      const devText = 'DEV';
      const minusText = 'MINUS';
      const devW = ctx.measureText(devText).width;
      const minusW = ctx.measureText(minusText).width;
      const startX = Math.max(40, (1024 - (devW + minusW)) / 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillText(devText, startX, 118);
      ctx.fillStyle = '#F26B21';
      ctx.fillText(minusText, startX + devW, 118);
    } else if (customLabel) {
      // Letrero para nave menor ("RAG Y VECTORES", "HERRAMIENTAS MCP", "GUARDRAILS Y TOPES") o letrero de barrio
      ctx.fillStyle = groupColor;
      ctx.fillRect(0, 0, 32, 256);
      ctx.fillRect(0, 224, 1024, 32);
      ctx.fillRect(0, 0, 1024, 8);

      ctx.strokeStyle = groupColor;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, 1018, 250);

      const text = customLabel.toUpperCase();
      let fontSize = 96;
      ctx.font = `900 ${fontSize}px sans-serif`;
      while (ctx.measureText(text).width > 910 && fontSize > 44) {
        fontSize -= 4;
        ctx.font = `900 ${fontSize}px sans-serif`;
      }

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, 524, 116);
    } else {
      // Letrero de nave madre (01..10) con franja del color de su barrio
      ctx.fillStyle = groupColor;
      ctx.fillRect(0, 0, 36, 256);
      ctx.fillRect(0, 220, 1024, 36);
      ctx.fillRect(0, 0, 1024, 10);

      ctx.strokeStyle = groupColor;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, 1018, 250);

      const numStr = stage.codeNumber || String(stage.step).padStart(2, '0');
      const shortTitle = (stage.signTitle || stage.displayName || stage.name).toUpperCase();
      const fullText = `${numStr} ${shortTitle}`;

      let fontSize = 114;
      ctx.font = `900 ${fontSize}px sans-serif`;
      while (ctx.measureText(fullText).width > 910 && fontSize > 48) {
        fontSize -= 4;
        ctx.font = `900 ${fontSize}px sans-serif`;
      }

      ctx.textBaseline = 'middle';
      const centerY = 116;
      const startX = 64;

      ctx.fillStyle = groupColor;
      ctx.fillText(numStr, startX, centerY);
      const numW = ctx.measureText(`${numStr} `).width;

      ctx.fillStyle = '#ffffff';
      ctx.fillText(shortTitle, startX + numW, centerY);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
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

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, 1000, 256);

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

  /**
   * Textura exclusiva para el letrero DEVMINUS sobre dos postes en la entrada (0, +620)
   */
  createEntranceGateSignTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#181c24';
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = '#d9a521';
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, 1004, 236);

    ctx.font = '900 116px sans-serif';
    ctx.textAlign = 'left';
    const devW = ctx.measureText('DEV').width;
    const minusW = ctx.measureText('MINUS').width;
    const startX = (1024 - (devW + minusW)) / 2;

    ctx.fillStyle = '#ffffff';
    ctx.fillText('DEV', startX, 152);
    ctx.fillStyle = '#F26B21';
    ctx.fillText('MINUS', startX + devW, 152);

    ctx.textAlign = 'center';
    ctx.font = '600 26px monospace';
    ctx.fillStyle = '#d9a521';
    ctx.fillText('TORRE DEVMINUS // ACCESO CEREMONIAL SUR', 512, 212);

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

  /**
   * Genera la textura luminosa de alta resolución para la Pantalla Grande de flujo interior de cada Hangar
   */
  createFlowScreenTexture(stage) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');

    // Fondo oscuro con rejilla sutil
    ctx.fillStyle = '#060a14';
    ctx.fillRect(0, 0, 1024, 360);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 1024; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 360);
      ctx.stroke();
    }
    for (let y = 0; y < 360; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Cabecera
    const color = stage.color || '#3b82f6';
    ctx.fillStyle = color;
    ctx.fillRect(36, 26, 10, 42);

    ctx.font = '700 26px "Unbounded", system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${stage.codeNumber || '00'} · ${stage.displayName || stage.name || 'HANGAR'}`, 58, 52);

    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillText('PIPELINE WORKFLOW // FLUJO EN VIVO', 58, 76);

    // Pasos del flujo
    const steps = stage.flowSteps || ['Entrada', 'Proceso', 'Revisión', 'Salida'];
    const totalSteps = steps.length;
    const startX = 40;
    const availW = 944;
    const stepW = Math.min(205, (availW - (totalSteps - 1) * 36) / totalSteps);
    const stepH = 170;
    const startY = 125;

    steps.forEach((step, idx) => {
      const sx = startX + idx * (stepW + 36);

      // Caja del paso
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = idx === 0 ? color : 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sx, startY, stepW, stepH, 10);
      ctx.fill();
      ctx.stroke();

      // Número de paso
      ctx.fillStyle = color;
      ctx.font = '700 14px "IBM Plex Mono", monospace';
      ctx.fillText(`ETAPA 0${idx + 1}`, sx + 16, startY + 32);

      // Franja de paso
      ctx.fillStyle = color;
      ctx.fillRect(sx + 16, startY + 42, 40, 3);

      // Texto del paso
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 15px "IBM Plex Sans", sans-serif';

      const words = step.split(' ');
      let line = '';
      let lineY = startY + 76;
      words.forEach((w) => {
        const testLine = line + w + ' ';
        if (ctx.measureText(testLine).width > stepW - 32 && line !== '') {
          ctx.fillText(line, sx + 16, lineY);
          line = w + ' ';
          lineY += 24;
        } else {
          line = testLine;
        }
      });
      ctx.fillText(line, sx + 16, lineY);

      // Flecha indicadora hacia el siguiente
      if (idx < totalSteps - 1) {
        const arrowX = sx + stepW + 6;
        const arrowY = startY + stepH / 2;
        ctx.fillStyle = color;
        ctx.font = '700 28px "IBM Plex Sans", sans-serif';
        ctx.fillText('→', arrowX + 4, arrowY + 9);
      }
    });

    // Franja inferior con el color de acento
    ctx.fillStyle = color;
    ctx.fillRect(0, 352, 1024, 8);

    const tex = new THREE.CanvasTexture(canvas);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  buildAll() {
    this.buildOpenExpansiveTerrain();
    this.buildDistrictSlabsAndCornerSigns();
    this.buildLagoonAndWestSea();
    this.buildHorseshoeRoadAndWorkflowLine();
    this.buildCeremonialEntranceGate();
    this.buildInstancedDatePalms();
    this.buildDistantDubaiLandmarks();
    this.buildIndependentHangars();
    this.buildDevMinusSupertallSkyscraper();
    this.buildCampusAdditions();
  }

  /**
   * 1. SUELO DE ARENA CLARA MATE (#cdb488), PLAZA CENTRAL CIRCULAR (300M RADIO) Y EJE CEREMONIAL
   */
  buildOpenExpansiveTerrain() {
    const terrainSize = 14000;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, 40, 40);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const inCampusX = x > -1150 && x < 1150;
      const inCampusZ = z > -1050 && z < 950;
      if (!inCampusX && !inCampusZ && x > -1100) {
        const wave = Math.sin(x * 0.0018 + z * 0.0014) * 16 + Math.cos(x * 0.003 - z * 0.0025) * 8;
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

    // Plaza central abierta en (0, 0), de 300 m de radio, en travertino claro (#ece6da), sin edificios
    const centralPlazaMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(300, 304, 0.36, 72),
      this.materials.compoundPadDark
    );
    centralPlazaMesh.position.set(0, 0.18, 0);
    centralPlazaMesh.receiveShadow = true;
    this.scene.add(centralPlazaMesh);

    const centralPlazaRim = new THREE.Mesh(
      new THREE.TorusGeometry(301, 0.9, 8, 72),
      this.materials.darkBronze
    );
    centralPlazaRim.rotation.x = Math.PI / 2;
    centralPlazaRim.position.set(0, 0.38, 0);
    this.scene.add(centralPlazaRim);

    // Eje ceremonial recto desde la entrada (0, +620) hasta la laguna de la torre (0, -360), cruzando la plaza
    const ceremonialTravertineWalk = new THREE.Mesh(
      new THREE.BoxGeometry(58, 0.32, 1020),
      this.materials.compoundPadDark
    );
    ceremonialTravertineWalk.position.set(0, 0.16, 130);
    ceremonialTravertineWalk.receiveShadow = true;
    this.scene.add(ceremonialTravertineWalk);

    const ceremonialAvenue = new THREE.Mesh(
      new THREE.BoxGeometry(990, 0.42, 26),
      this.materials.serviceRoad
    );
    ceremonialAvenue.rotation.y = Math.PI / 2;
    ceremonialAvenue.position.set(0, 0.22, 135);
    ceremonialAvenue.receiveShadow = true;
    this.scene.add(ceremonialAvenue);
  }

  /**
   * 1B. LOS 4 BARRIOS DE LA HERRADURA: LOSA DE PIEDRA CON BORDILLO DEL COLOR DEL BARRIO
   *     Y SU NOMBRE EN UN LETRERO BAJO EN LA ESQUINA
   */
  buildDistrictSlabsAndCornerSigns() {
    DISTRICTS_3.forEach((district) => {
      const { xMin, xMax, zMin, zMax } = district.bounds;
      const w = xMax - xMin;
      const d = zMax - zMin;
      const cx = (xMin + xMax) * 0.5;
      const cz = (zMin + zMax) * 0.5;

      const curbMat = new THREE.MeshStandardMaterial({
        color: district.accentHex,
        emissive: district.accentHex,
        emissiveIntensity: 0.45,
        roughness: 0.28,
        metalness: 0.78
      });
      this.emissiveSignMaterials.push(curbMat);

      // Losa de piedra del barrio
      const slabMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.65, d),
        this.materials.districtSlabStone
      );
      slabMesh.position.set(cx, 0.32, cz);
      slabMesh.receiveShadow = true;
      this.scene.add(slabMesh);

      // Bordillo perimetral del color del barrio (#3b82f6, #7c3aed, #f97316, #38bdf8)
      const curbThick = 3.6;
      const curbH = 1.45;
      const curbY = 0.72;

      const curbNorth = new THREE.Mesh(
        new THREE.BoxGeometry(w + curbThick, curbH, curbThick),
        curbMat
      );
      curbNorth.position.set(cx, curbY, zMin);
      curbNorth.castShadow = true;
      this.scene.add(curbNorth);

      const curbSouth = curbNorth.clone();
      curbSouth.position.set(cx, curbY, zMax);
      this.scene.add(curbSouth);

      const curbWest = new THREE.Mesh(
        new THREE.BoxGeometry(curbThick, curbH, d + curbThick),
        curbMat
      );
      curbWest.position.set(xMin, curbY, cz);
      curbWest.castShadow = true;
      this.scene.add(curbWest);

      const curbEast = curbWest.clone();
      curbEast.position.set(xMax, curbY, cz);
      this.scene.add(curbEast);

      // Letrero bajo en la esquina con el nombre del barrio
      const signTex = this.createSignboardTexture(
        { id: district.id, color: district.color },
        district.name
      );
      const signMat = this.createEmissiveSignMaterial(signTex);

      (district.cornerSigns || []).forEach((cs) => {
        const cornerGroup = new THREE.Group();
        cornerGroup.position.set(cs.x, 0.65, cs.z);
        cornerGroup.rotation.y = cs.rotY || 0;

        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(36, 2.0, 4.4),
          this.materials.darkCarbon
        );
        plinth.position.y = 1.0;
        plinth.castShadow = true;
        cornerGroup.add(plinth);

        const curbTrim = new THREE.Mesh(
          new THREE.BoxGeometry(37.4, 0.7, 5.2),
          curbMat
        );
        curbTrim.position.y = 2.1;
        cornerGroup.add(curbTrim);

        const boardBacking = new THREE.Mesh(
          new THREE.BoxGeometry(34, 6.8, 1.8),
          this.materials.darkCarbon
        );
        boardBacking.position.y = 5.6;
        boardBacking.castShadow = true;
        cornerGroup.add(boardBacking);

        const boardFrame = new THREE.Mesh(
          new THREE.BoxGeometry(35.2, 7.8, 1.4),
          curbMat
        );
        boardFrame.position.y = 5.6;
        cornerGroup.add(boardFrame);

        const faceFront = new THREE.Mesh(new THREE.PlaneGeometry(33.2, 6.2), signMat);
        faceFront.position.set(0, 5.6, 1.0);
        cornerGroup.add(faceFront);

        const faceBack = new THREE.Mesh(new THREE.PlaneGeometry(33.2, 6.2), signMat);
        faceBack.rotation.y = Math.PI;
        faceBack.position.set(0, 5.6, -1.0);
        cornerGroup.add(faceBack);

        this.scene.add(cornerGroup);
      });
    });
  }

  /**
   * 2. LAGUNA TURQUESA DE 200M DE RADIO EN (0, -560) Y MAR AL OESTE CON PLAYA
   */
  buildLagoonAndWestSea() {
    const lagoonOuterRim = new THREE.Mesh(
      new THREE.CylinderGeometry(208, 214, 1.8, 64),
      this.materials.compoundPadDark
    );
    lagoonOuterRim.position.set(0, 0.75, -560);
    lagoonOuterRim.receiveShadow = true;
    this.scene.add(lagoonOuterRim);

    const lagoonWaterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(200, 200, 1.1, 64),
      this.materials.lagoonWater
    );
    lagoonWaterMesh.position.set(0, 1.25, -560);
    lagoonWaterMesh.receiveShadow = true;
    this.scene.add(lagoonWaterMesh);

    // Puente ceremonial sur sobre la laguna desde el borde sur (0, -352) hasta el podio de la torre (0, -465)
    const lagoonBridge = new THREE.Mesh(
      new THREE.BoxGeometry(32, 1.8, 128),
      this.materials.compoundPadDark
    );
    lagoonBridge.position.set(0, 1.65, -412);
    lagoonBridge.receiveShadow = true;
    this.scene.add(lagoonBridge);

    [-15.5, 15.5].forEach((bx) => {
      const bridgeRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.2, 128),
        this.materials.darkBronze
      );
      bridgeRail.position.set(bx, 2.6, -412);
      this.scene.add(bridgeRail);
    });

    // Mar al oeste (-X) y franja de playa (#e6d3a8)
    const beachStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(280, 9600),
      this.materials.beachSand
    );
    beachStrip.rotation.x = -Math.PI / 2;
    beachStrip.position.set(-1180, 0.08, 0);
    beachStrip.receiveShadow = true;
    this.scene.add(beachStrip);

    const westSeaMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4500, 9600),
      this.materials.westSea
    );
    westSeaMesh.rotation.x = -Math.PI / 2;
    westSeaMesh.position.set(-3500, 0.12, 0);
    westSeaMesh.receiveShadow = true;
    this.scene.add(westSeaMesh);
  }

  /**
   * 3. CALLE INTERIOR DE LA HERRADURA (U) DEL 01 AL 10 + CRUCE DEL CAMPUS DE IA POR DETRÁS DE LA TORRE
   */
  buildHorseshoeRoadAndWorkflowLine() {
    // 1. Calle que recorre la U por dentro uniendo del 01 al 10 en orden
    const waypoints = [
      new THREE.Vector3(-445, 0, 420),  // 01 Repositorio (-600, +420)
      new THREE.Vector3(-445, 0, 190),  // 02 Frontend (-600, +190)
      new THREE.Vector3(-445, 0, -40),  // 03 Backend (-600, -40)
      new THREE.Vector3(-445, 0, -270), // 04 Bases de datos (-600, -270)
      new THREE.Vector3(-415, 0, -385), // 05 Frameworks de agentes de IA (-430, -560)
      new THREE.Vector3(-210, 0, -355), // Curva Campus de IA Oeste
      new THREE.Vector3(0, 0, -335),    // Borde sur laguna Torre DevMinus
      new THREE.Vector3(210, 0, -355),  // Curva Campus de IA Este (frente a Robot +330, -400)
      new THREE.Vector3(425, 0, -365),  // 06 Arnés + agente (+430, -560)
      new THREE.Vector3(445, 0, -270),  // 07 Pruebas (+600, -270)
      new THREE.Vector3(445, 0, -40),   // 08 Seguridad (+600, -40)
      new THREE.Vector3(445, 0, 190),   // 09 Deploy y monitoreo (+600, +190)
      new THREE.Vector3(445, 0, 420)    // 10 Análisis de resultados (+600, +420)
    ];

    this.workflowCurve = new THREE.CatmullRomCurve3(waypoints, false, 'catmullrom', 0.35);

    const colorStops = [
      { t: 0.0, col: new THREE.Color('#3b82f6') },  // 01 Construcción
      { t: 0.28, col: new THREE.Color('#3b82f6') }, // 04 Construcción
      { t: 0.38, col: new THREE.Color('#7c3aed') }, // 05 Campus de IA
      { t: 0.50, col: new THREE.Color('#d9a521') }, // Eje Torre DevMinus
      { t: 0.62, col: new THREE.Color('#7c3aed') }, // 06 Campus de IA
      { t: 0.72, col: new THREE.Color('#f97316') }, // 07 Calidad y Publicación
      { t: 0.90, col: new THREE.Color('#f97316') }, // 09 Calidad y Publicación
      { t: 1.0, col: new THREE.Color('#38bdf8') }   // 10 Resultados
    ];

    this.buildRoadAndColoredLineFromCurve(this.workflowCurve, 160, 12.0, 2.2, colorStops);

    // 2. Pasarela del Campus de IA que cruza por detrás de la Torre DevMinus (uniendo 05 -> detrás de la torre -> 06)
    const rearWaypoints = [
      new THREE.Vector3(-430, 0, -630),
      new THREE.Vector3(-250, 0, -765),
      new THREE.Vector3(0, 0, -792),
      new THREE.Vector3(250, 0, -765),
      new THREE.Vector3(430, 0, -630)
    ];
    this.rearCampusCurve = new THREE.CatmullRomCurve3(rearWaypoints, false, 'catmullrom', 0.4);
    const rearColorStops = [
      { t: 0.0, col: new THREE.Color('#7c3aed') },
      { t: 0.5, col: new THREE.Color('#d9a521') },
      { t: 1.0, col: new THREE.Color('#7c3aed') }
    ];
    this.buildRoadAndColoredLineFromCurve(this.rearCampusCurve, 72, 10.0, 2.0, rearColorStops);

    // Ramales cortos de conexión entre cada hangar (01..10) y la calle interior en U
    const hangarLinks = [
      { from: [-548, 420], to: [-445, 420] },   // 01 Repositorio
      { from: [-548, 190], to: [-445, 190] },   // 02 Frontend
      { from: [-548, -40], to: [-445, -40] },   // 03 Backend
      { from: [-548, -270], to: [-445, -270] }, // 04 Bases de datos
      { from: [-430, -504], to: [-415, -385] }, // 05 Frameworks de agentes de IA
      { from: [430, -502], to: [425, -365] },   // 06 Arnés + agente
      { from: [548, -270], to: [445, -270] },   // 07 Pruebas
      { from: [548, -40], to: [445, -40] },     // 08 Seguridad
      { from: [548, 190], to: [445, 190] },     // 09 Deploy y monitoreo
      { from: [548, 420], to: [445, 420] }      // 10 Análisis de resultados
    ];
    hangarLinks.forEach(({ from, to }) => {
      const dx = to[0] - from[0];
      const dz = to[1] - from[1];
      const len = Math.hypot(dx, dz);
      const spur = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.24, 18),
        this.materials.serviceRoad
      );
      spur.position.set((from[0] + to[0]) / 2, 0.58, (from[1] + to[1]) / 2);
      spur.rotation.y = -Math.atan2(dz, dx);
      spur.receiveShadow = true;
      this.scene.add(spur);
    });

    // Pulsos luminosos que recorren la línea del trabajo del 01 al 10
    const podMatGold = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.85,
      metalness: 0.8,
      roughness: 0.2
    });
    for (let p = 0; p < 28; p++) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(8, 1.4, 3.2), podMatGold);
      const prog = p / 28;
      const pt = this.workflowCurve.getPointAt(prog);
      pod.position.set(pt.x, 1.1, pt.z);
      this.scene.add(pod);

      this.spinePackets.push({
        mesh: pod,
        curve: this.workflowCurve,
        progress: prog,
        speed: 0.028 + (p % 3) * 0.004
      });
    }

    // Pulsos que cruzan el Campus de IA por detrás de la Torre (05 -> 06)
    const podMatViolet = new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.9,
      metalness: 0.8,
      roughness: 0.2
    });
    for (let p = 0; p < 10; p++) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(8, 1.4, 3.2), podMatViolet);
      const prog = p / 10;
      const pt = this.rearCampusCurve.getPointAt(prog);
      pod.position.set(pt.x, 1.1, pt.z);
      this.scene.add(pod);

      this.spinePackets.push({
        mesh: pod,
        curve: this.rearCampusCurve,
        progress: prog,
        speed: 0.055
      });
    }
  }

  buildRoadAndColoredLineFromCurve(curve, segments, roadHalfW, lineHalfW, colorStops) {
    const roadPositions = [];
    const roadUvs = [];
    const roadIndices = [];

    const linePositions = [];
    const lineColors = [];
    const lineIndices = [];

    const sampleColorAt = (t) => {
      for (let i = 0; i < colorStops.length - 1; i++) {
        const a = colorStops[i];
        const b = colorStops[i + 1];
        if (t >= a.t && t <= b.t) {
          const f = (t - a.t) / (b.t - a.t);
          return a.col.clone().lerp(b.col, f);
        }
      }
      return colorStops[colorStops.length - 1].col.clone();
    };

    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pt = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();
      const side = new THREE.Vector3().crossVectors(up, tangent).normalize();

      const rL = pt.clone().addScaledVector(side, -roadHalfW);
      const rR = pt.clone().addScaledVector(side, roadHalfW);
      roadPositions.push(rL.x, 0.68, rL.z, rR.x, 0.68, rR.z);
      roadUvs.push(t * 36, 0, t * 36, 1);

      const lL = pt.clone().addScaledVector(side, -lineHalfW);
      const lR = pt.clone().addScaledVector(side, lineHalfW);
      linePositions.push(lL.x, 0.78, lL.z, lR.x, 0.78, lR.z);

      const c = sampleColorAt(t);
      lineColors.push(c.r, c.g, c.b, c.r, c.g, c.b);

      if (i < segments) {
        const base = i * 2;
        roadIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        lineIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
    roadGeo.setIndex(roadIndices);
    roadGeo.computeVertexNormals();

    const uRoadMesh = new THREE.Mesh(roadGeo, this.materials.serviceRoad);
    uRoadMesh.receiveShadow = true;
    this.scene.add(uRoadMesh);

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
    lineGeo.setIndex(lineIndices);
    lineGeo.computeVertexNormals();

    const lineMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.DoubleSide
    });
    const workflowLineMesh = new THREE.Mesh(lineGeo, lineMat);
    this.scene.add(workflowLineMesh);
  }

  /**
   * 4. PÓRTICO DE ENTRADA EN (0, +620): LETRERO DEVMINUS SOBRE DOS POSTES
   */
  buildCeremonialEntranceGate() {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, 620);

    const gatePad = new THREE.Mesh(
      new THREE.BoxGeometry(120, 1.2, 34),
      this.materials.compoundPadDark
    );
    gatePad.position.y = 0.6;
    gatePad.receiveShadow = true;
    gateGroup.add(gatePad);

    const postHeight = 34;
    [-42, 42].forEach((px) => {
      const postBase = new THREE.Mesh(
        new THREE.BoxGeometry(6.5, 3.2, 6.5),
        this.materials.darkBronze
      );
      postBase.position.set(px, 1.6, 0);
      postBase.castShadow = true;
      gateGroup.add(postBase);

      const post = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, postHeight, 3.8),
        this.materials.darkCarbon
      );
      post.position.set(px, postHeight / 2, 0);
      post.castShadow = true;
      gateGroup.add(post);
    });

    const signW = 92;
    const signH = 20;
    const signY = 28;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(signW + 3.2, signH + 3.2, 3.0),
      this.materials.darkBronze
    );
    frame.position.set(0, signY, 0);
    frame.castShadow = true;
    gateGroup.add(frame);

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(signW + 1.2, signH + 1.2, 3.4),
      this.materials.darkCarbon
    );
    backing.position.set(0, signY, 0);
    gateGroup.add(backing);

    const gateTex = this.createEntranceGateSignTexture();
    const gateSignMat = this.createEmissiveSignMaterial(gateTex);

    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), gateSignMat);
    frontFace.position.set(0, signY, 1.85);
    gateGroup.add(frontFace);

    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), gateSignMat);
    backFace.rotation.y = Math.PI;
    backFace.position.set(0, signY, -1.85);
    gateGroup.add(backFace);

    this.scene.add(gateGroup);
  }

  /**
   * 5. PALMERAS CON INSTANCING A LO LARGO DEL EJE CEREMONIAL Y DEL BORDE DE LA PLAZA
   */
  buildInstancedDatePalms() {
    const palmPositions = [];

    // 1. Palmeras a ambos lados del eje ceremonial desde la entrada (0, +600) hasta la laguna (0, -350)
    for (let z = -330; z <= 595; z += 36) {
      if (Math.abs(Math.abs(z) - 300) < 14) continue;
      palmPositions.push({ x: -34, z });
      palmPositions.push({ x: 34, z });
    }

    // 2. Palmeras a lo largo del borde de la plaza central de 300 m de radio
    const plazaPalmCount = 48;
    for (let i = 0; i < plazaPalmCount; i++) {
      const ang = (i / plazaPalmCount) * Math.PI * 2;
      const px = Math.cos(ang) * 308;
      const pz = Math.sin(ang) * 308;
      if (Math.abs(px) < 42) continue;
      palmPositions.push({ x: px, z: pz });
    }

    // 3. Palmeras alrededor del borde de la laguna de 200 m de radio de la Torre DevMinus (0, -560)
    const lagoonPalmCount = 28;
    for (let a = 0; a < lagoonPalmCount; a++) {
      const ang = (a / lagoonPalmCount) * Math.PI * 2;
      const px = Math.cos(ang) * 214;
      const pz = -560 + Math.sin(ang) * 214;
      if (Math.abs(px) < 32 && pz > -400) continue;
      palmPositions.push({ x: px, z: pz });
    }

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

      dummy.position.set(p.x, 0.3, p.z);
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
   * 6. VECINOS MONUMENTALES: BURJ KHALIFA AL NORTE DETRÁS DE LA TORRE Y BURJ AL ARAB AL SUROESTE EN EL MAR
   */
  buildDistantDubaiLandmarks() {
    const burjGroup = new THREE.Group();
    burjGroup.position.set(240, 0, -2100);
    const burjScaleY = 828 / 712;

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
        new THREE.CylinderGeometry(t.rT, t.rB, t.h * burjScaleY, 6),
        this.materials.burjGlassFar
      );
      core.position.y = t.y * burjScaleY;
      core.castShadow = true;
      burjGroup.add(core);

      if (i < 6) {
        for (let w = 0; w < 3; w++) {
          const ang = (w * Math.PI * 2) / 3 + i * 0.22;
          const wingH = t.h * (1 - w * 0.12) * burjScaleY;
          const wing = new THREE.Mesh(
            new THREE.CylinderGeometry(t.rT * 0.55, t.rB * 0.6, wingH, 6),
            this.materials.burjGlassFar
          );
          wing.position.set(
            Math.cos(ang) * (t.rB * 0.65),
            t.y * burjScaleY - (t.h * burjScaleY - wingH) / 2,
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
    beacon.position.y = 828;
    burjGroup.add(beacon);
    this.scene.add(burjGroup);

    const arabGroup = new THREE.Group();
    arabGroup.position.set(-1650, 0, 680);

    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(72, 82, 6, 6),
      this.materials.compoundPadDark
    );
    island.position.y = -1;
    arabGroup.add(island);

    const mast = new THREE.Mesh(
      new THREE.BoxGeometry(10, 321, 10),
      this.materials.darkTitanium
    );
    mast.position.set(-20, 160.5, 0);
    arabGroup.add(mast);

    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 38, 265, 3),
      this.materials.supertallGlass
    );
    hull.position.set(-4, 132.5, 0);
    hull.rotation.y = Math.PI / 6;
    arabGroup.add(hull);

    for (let s = 0; s < 9; s++) {
      const t = s / 8;
      const y = 26 + t * 220;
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
   * Calcula la orientación ortogonal y simétrica de cada hangar respecto al eje norte-sur:
   * - Brazo izquierdo (x <= -500): mira al este (+X) -> rotation.y = Math.PI
   * - Fila del fondo (z <= -500): mira al sur (+Z) -> rotation.y = Math.PI / 2
   * - Brazo derecho (x >= +500): mira al oeste (-X) -> rotation.y = 0
   */
  getHangarOrthogonalRotationY(stage) {
    if (stage.position.z <= -500) return Math.PI / 2;
    if (stage.position.x < 0) return Math.PI;
    return 0;
  }

  /**
   * Construye una nave menor (20 a 30 m de altura) dentro del complejo de un hangar
   */
  buildMinorNaveStructure(parentGroup, stage, spec, accentMat, withFrontSign = false) {
    const mw = spec.width;
    const mh = spec.height; // 20..30 m
    const md = spec.depth;

    const naveGroup = new THREE.Group();
    naveGroup.position.set(spec.localX || 0, 0, spec.localZ || 0);

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(mw + 10, 1.0, md + 10),
      this.materials.compoundPadDark
    );
    pad.position.y = 0.85;
    pad.receiveShadow = true;
    pad.userData = { stageId: stage.id };
    naveGroup.add(pad);
    this.pickableMeshes.push(pad);

    const bodyH = mh * 0.58;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(mw, bodyH, md),
      this.materials.darkTitanium
    );
    body.position.y = 1.3 + bodyH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData = { stageId: stage.id };
    naveGroup.add(body);
    this.pickableMeshes.push(body);

    const glassH = mh * 0.42;
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(mw - 1.2, glassH, md - 1.2),
      this.materials.obsidianGlass
    );
    glass.position.y = 1.3 + bodyH + glassH / 2;
    glass.userData = { stageId: stage.id };
    naveGroup.add(glass);
    this.pickableMeshes.push(glass);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(mw + 2.4, 1.8, md + 2.4),
      this.materials.darkCarbon
    );
    roof.position.y = 1.3 + mh + 0.9;
    roof.castShadow = true;
    roof.userData = { stageId: stage.id };
    naveGroup.add(roof);
    this.pickableMeshes.push(roof);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(mw + 3.0, 1.0, md + 3.0),
      accentMat
    );
    trim.position.y = 1.3 + mh + 0.2;
    naveGroup.add(trim);

    if (withFrontSign && spec.signTitle) {
      const signW = Math.min(md * 0.84, 72);
      const signH = 11.0;
      const frontX = -mw / 2 - 0.6;
      const signY = mh - signH / 2 - 0.4;

      const signBacking = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, signH + 1.4, signW + 1.4),
        this.materials.darkCarbon
      );
      signBacking.position.set(frontX - 0.3, signY, 0);
      signBacking.userData = { stageId: stage.id };
      naveGroup.add(signBacking);
      this.pickableMeshes.push(signBacking);

      const signFrame = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, signH + 2.2, signW + 2.2),
        accentMat
      );
      signFrame.position.set(frontX, signY, 0);
      naveGroup.add(signFrame);

      const signTex = this.createSignboardTexture(stage, spec.signTitle);
      const signMat = this.createEmissiveSignMaterial(signTex);
      const signFace = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
      signFace.rotation.y = -Math.PI / 2;
      signFace.position.set(frontX - 1.2, signY, 0);
      signFace.userData = { stageId: stage.id };
      naveGroup.add(signFace);
      this.pickableMeshes.push(signFace);
    }

    parentGroup.add(naveGroup);
    return naveGroup;
  }

  /**
   * PANTALLA GIGANTE DENTRO DE LA NAVE MADRE
   * Muestra los pasos del flujo con flechas, visible cuando se abre o transparenta el techo (X-Ray)
   */
  buildInteriorFlowScreen(group, stage, w, h, d, accentMat) {
    const screenW = Math.min(w * 0.76, 68);
    const screenH = Math.min(h * 0.44, 22);
    const screenY = h * 0.48;
    // Ubicada en la pared interior de fondo de la nave madre, mirando hacia el frente (-X local)
    const screenX = w * 0.38;

    const screenBacking = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, screenH + 2.0, screenW + 2.0),
      this.materials.darkCarbon
    );
    screenBacking.position.set(screenX, screenY, 0);
    group.add(screenBacking);

    const screenFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, screenH + 3.2, screenW + 3.2),
      accentMat
    );
    screenFrame.position.set(screenX - 0.2, screenY, 0);
    group.add(screenFrame);

    const screenTex = this.createFlowScreenTexture(stage);
    const screenMat = this.createEmissiveSignMaterial(screenTex);
    const screenFace = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW, screenH),
      screenMat
    );
    screenFace.rotation.y = -Math.PI / 2; // mira hacia -X (frente de la nave madre)
    screenFace.position.set(screenX - 0.9, screenY, 0);
    screenFace.userData = { stageId: stage.id };
    group.add(screenFace);
    this.pickableMeshes.push(screenFace);
  }

  /**
   * FILA SIMÉTRICA DE NAVES MENORES DETRÁS DE LA NAVE MADRE
   * Hacia afuera de la U (local +X).
   * La herramienta principal va al centro de la fila y un poco más grande; las demás a los lados.
   */
  buildMinorNavesRowForHangar(group, stage, w, h, d, accentMat) {
    const row = stage.minorNavesRow || [];
    if (!row || row.length === 0) return;

    const count = row.length;
    const spacing = 50; // distancia entre centros a lo largo de Z
    const rowBackX = w * 0.5 + 38; // detrás de la nave madre (hacia afuera de la U)

    row.forEach((tool, idx) => {
      const zOffset = (idx - (count - 1) / 2) * spacing;
      const isPrimary = tool.isPrimary === true;

      const mw = isPrimary ? 38 : 30;
      const mh = isPrimary ? 28 : 22; // 20..30m
      const md = isPrimary ? 44 : 36;

      this.buildMinorNaveStructure(
        group,
        stage,
        {
          width: mw,
          height: mh,
          depth: md,
          localX: rowBackX,
          localZ: zOffset,
          signTitle: tool.signTitle || tool.name
        },
        accentMat,
        true
      );
    });
  }

  /**
   * 7. LOS 10 HANGARES EN LOS 4 BARRIOS DE LA HERRADURA (NAVES MADRE 40-60M + NAVES MENORES 20-30M)
   */
  buildIndependentHangars() {
    this.stages.forEach((stage) => {
      if (stage.id === 'rascacielos-corporativo' || stage.isPartnerTower) return;

      if (stage.id === 'bodega-harness') {
        this.buildHarnessCathedralAndGiantRobot(stage);
        return;
      }

      const group = new THREE.Group();
      group.position.set(stage.position.x, stage.position.y, stage.position.z);
      group.rotation.y = this.getHangarOrthogonalRotationY(stage);
      group.userData = { stageId: stage.id, stageData: stage };

      const { width: w, height: h, depth: d } = stage.dimensions;
      const accentMat = new THREE.MeshStandardMaterial({
        color: stage.accentHex,
        emissive: stage.accentHex,
        emissiveIntensity: 0.42,
        roughness: 0.25,
        metalness: 0.85
      });
      this.emissiveSignMaterials.push(accentMat);

      // Plinto de la nave madre sobre la losa del barrio
      const compoundPad = new THREE.Mesh(
        new THREE.BoxGeometry(w + 26, 1.2, d + 26),
        this.materials.compoundPadDark
      );
      compoundPad.position.y = 0.85;
      compoundPad.receiveShadow = true;
      group.add(compoundPad);

      const borderFence = new THREE.Mesh(
        new THREE.BoxGeometry(w + 28, 0.55, d + 28),
        accentMat
      );
      borderFence.position.y = 1.3;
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

      const lowerH = h * 0.46;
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

      for (let cx = -w / 2 + 6; cx <= w / 2 - 6; cx += 18) {
        const colN = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, h, 2.2),
          accentMat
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

      const roofSlab = new THREE.Mesh(
        new THREE.BoxGeometry(w + 3.5, 2.6, d + 3.5),
        this.materials.darkTitanium
      );
      roofSlab.castShadow = true;
      roofSlab.receiveShadow = true;
      roofSlab.userData = { stageId: stage.id };
      roofGroup.add(roofSlab);
      this.pickableMeshes.push(roofSlab);

      const roofTrim = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.85, 1.4, 5.0),
        accentMat
      );
      roofTrim.position.y = 2.1;
      roofGroup.add(roofTrim);

      group.add(roofGroup);
      this.roofMeshes.set(stage.id, {
        group: roofGroup,
        closedY: h + 1.3,
        openY: h + 62
      });

      // Pantalla gigante de flujo interior
      this.buildInteriorFlowScreen(group, stage, w, h, d, accentMat);

      // Fila simétrica de naves menores (detrás de la nave madre, hacia afuera de la U)
      this.buildMinorNavesRowForHangar(group, stage, w, h, d, accentMat);

      this.buildHighContrastMachinery(group, stage, accentMat);

      // Contorno suave de silueta con el color de su barrio
      const highlightGroup = new THREE.Group();
      highlightGroup.visible = false;

      const shellMat = new THREE.MeshBasicMaterial({
        color: stage.accentHex,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.34,
        depthWrite: false
      });
      const silhouetteShell = new THREE.Mesh(
        new THREE.BoxGeometry(w + 7.5, h + 6.5, d + 7.5),
        shellMat
      );
      silhouetteShell.position.set(0, 1.3 + (h + 2.5) / 2, 0);
      highlightGroup.add(silhouetteShell);

      const edgeMat = new THREE.LineBasicMaterial({
        color: stage.accentHex,
        transparent: true,
        opacity: 0.9
      });
      const silhouetteEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 5.0, h + 4.8, d + 5.0)),
        edgeMat
      );
      silhouetteEdges.position.set(0, 1.3 + (h + 2.5) / 2, 0);
      highlightGroup.add(silhouetteEdges);

      const baseGlow = new THREE.Mesh(
        new THREE.BoxGeometry(w + 34, 1.4, d + 34),
        shellMat
      );
      baseGlow.position.set(0, 1.3, 0);
      highlightGroup.add(baseGlow);

      group.add(highlightGroup);
      this.stageHighlightGroups.set(stage.id, highlightGroup);

      this.scene.add(group);
      this.buildingGroups.set(stage.id, group);
    });
  }

  /**
   * 8. HANGAR 06 "ARNÉS + AGENTE" EN (+430, -560), NAVES MENORES "HERRAMIENTAS MCP" Y "GUARDRAILS Y TOPES" (26M),
   *    Y ROBOT GIGANTE IA EN (+330, -400) CON SU PROPIA PLAZA CIRCULAR DE PIEDRA MIRANDO A LA PLAZA CENTRAL
   */
  buildHarnessCathedralAndGiantRobot(stage) {
    const complexGroup = new THREE.Group();
    complexGroup.position.set(stage.position.x, stage.position.y, stage.position.z);
    complexGroup.userData = { stageId: stage.id, stageData: stage };

    const { width: w, height: h, depth: d } = stage.dimensions; // h = 56 m (40..60 m)

    const goldAccentMat = this.materials.darkBronze;
    const intelVioletMat = new THREE.MeshStandardMaterial({
      color: stage.accentHex,
      emissive: stage.accentHex,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.85
    });
    const orangeAccentMat = new THREE.MeshStandardMaterial({
      color: 0xf26b21,
      emissive: 0xf26b21,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.8
    });
    this.emissiveSignMaterials.push(intelVioletMat, orangeAccentMat);

    // Subgrupo del edificio Hangar 06 orientado hacia el sur (+Z, rotation.y = Math.PI / 2)
    const hangarSubGroup = new THREE.Group();
    hangarSubGroup.rotation.y = this.getHangarOrthogonalRotationY(stage);
    complexGroup.add(hangarSubGroup);

    // Plinto bajo la nave madre de 06 Arnés + agente
    const grandPlaza = new THREE.Mesh(
      new THREE.BoxGeometry(w + 28, 1.6, d + 28),
      this.materials.compoundPadDark
    );
    grandPlaza.position.set(0, 0.9, 0);
    grandPlaza.receiveShadow = true;
    grandPlaza.userData = { stageId: stage.id };
    hangarSubGroup.add(grandPlaza);
    this.pickableMeshes.push(grandPlaza);

    const plazaBorder = new THREE.Mesh(
      new THREE.BoxGeometry(w + 32, 0.8, d + 32),
      intelVioletMat
    );
    plazaBorder.position.set(0, 1.2, 0);
    hangarSubGroup.add(plazaBorder);

    // Nave madre de 06 Arnés + agente (56 m de cuerpo, coronación de arcos a 60 m -> dentro del rango 40 a 60 m)
    const hangarFloor = new THREE.Mesh(
      new THREE.BoxGeometry(w, 1.8, d),
      this.materials.compoundPadDark
    );
    hangarFloor.position.set(0, 1.8, 0);
    hangarFloor.receiveShadow = true;
    hangarFloor.userData = { stageId: stage.id };
    hangarSubGroup.add(hangarFloor);
    this.pickableMeshes.push(hangarFloor);

    const baseWallH = h * 0.52;
    const mainBody = new THREE.Mesh(
      new THREE.BoxGeometry(w, baseWallH, d),
      this.materials.darkTitanium
    );
    mainBody.position.set(0, 1.8 + baseWallH / 2, 0);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    mainBody.userData = { stageId: stage.id };
    hangarSubGroup.add(mainBody);
    this.pickableMeshes.push(mainBody);

    const upperGlassH = h * 0.48;
    const upperGlass = new THREE.Mesh(
      new THREE.BoxGeometry(w - 3, upperGlassH, d - 3),
      this.materials.obsidianGlass
    );
    upperGlass.position.set(0, 1.8 + baseWallH + upperGlassH / 2, 0);
    upperGlass.userData = { stageId: stage.id };
    hangarSubGroup.add(upperGlass);
    this.pickableMeshes.push(upperGlass);

    for (let ax = -w / 2 + 14; ax <= w / 2 - 14; ax += 28) {
      const buttressN = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, h + 4, 6),
        intelVioletMat
      );
      buttressN.position.set(ax, (h + 4) / 2, -d / 2 - 2.5);
      buttressN.castShadow = true;
      hangarSubGroup.add(buttressN);

      const buttressS = buttressN.clone();
      buttressS.position.set(ax, (h + 4) / 2, d / 2 + 2.5);
      hangarSubGroup.add(buttressS);

      const archCross = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 3.2, d + 10),
        intelVioletMat
      );
      archCross.position.set(ax, h + 2.4, 0);
      archCross.castShadow = true;
      hangarSubGroup.add(archCross);
    }

    for (let gx = -38; gx <= 38; gx += 38) {
      const reactorCore = new THREE.Mesh(
        new THREE.CylinderGeometry(7.5, 9.5, 34, 24),
        this.materials.darkCarbon
      );
      reactorCore.position.set(gx, 19, 0);
      hangarSubGroup.add(reactorCore);

      const gyroRing = new THREE.Mesh(
        new THREE.TorusGeometry(11.5, 1.0, 14, 32),
        intelVioletMat
      );
      gyroRing.position.set(gx, 22, 0);
      hangarSubGroup.add(gyroRing);
      this.animatedObjects.push({ type: 'rotate-xyz', mesh: gyroRing, speed: 1.3 });
    }

    const roofGroup = new THREE.Group();
    roofGroup.position.y = h + 1.8;
    const roofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(w + 5, 2.8, d + 5),
      this.materials.darkTitanium
    );
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    roofSlab.userData = { stageId: stage.id };
    roofGroup.add(roofSlab);
    this.pickableMeshes.push(roofSlab);
    hangarSubGroup.add(roofGroup);

    this.roofMeshes.set(stage.id, {
      group: roofGroup,
      closedY: h + 1.8,
      openY: h + 70
    });

    // Letrero físico "06 ARNÉS + AGENTE" en la fachada sur de la nave madre
    this.buildFrontSignboardPortal(hangarSubGroup, stage, w, h, d, intelVioletMat);

    // Pantalla gigante de flujo interior para 06 Arnés + agente
    this.buildInteriorFlowScreen(hangarSubGroup, stage, w, h, d, intelVioletMat);

    // Fila simétrica de naves menores detrás de la nave madre: Herramientas MCP, Guardrails y topes, Aprobación humana
    this.buildMinorNavesRowForHangar(hangarSubGroup, stage, w, h, d, intelVioletMat);

    // =========================================================================
    // EL ROBOT GIGANTE EN (+330, -400), CON SU PROPIA PLAZA CIRCULAR DE PIEDRA,
    // MIRANDO HACIA LA PLAZA CENTRAL (0, 0)
    // =========================================================================
    const robotWorldX = 330;
    const robotWorldZ = -400;
    const robotLocalX = robotWorldX - stage.position.x; // -100
    const robotLocalZ = robotWorldZ - stage.position.z; // +160
    const robotBaseUnits = 170 * 2;
    const robotScale = GIANT_ROBOT_HEIGHT_M / robotBaseUnits;

    // Plaza circular de piedra propia del Robot en (+330, -400) con bordillo violeta #7c3aed
    const robotStonePlaza = new THREE.Mesh(
      new THREE.CylinderGeometry(78, 82, 1.2, 56),
      this.materials.districtSlabStone
    );
    robotStonePlaza.position.set(robotLocalX, 0.6, robotLocalZ);
    robotStonePlaza.receiveShadow = true;
    robotStonePlaza.userData = { stageId: stage.id };
    complexGroup.add(robotStonePlaza);
    this.pickableMeshes.push(robotStonePlaza);

    const robotPlazaCurb = new THREE.Mesh(
      new THREE.TorusGeometry(79.5, 1.6, 12, 56),
      intelVioletMat
    );
    robotPlazaCurb.rotation.x = Math.PI / 2;
    robotPlazaCurb.position.set(robotLocalX, 1.25, robotLocalZ);
    complexGroup.add(robotPlazaCurb);

    // Calzada de piedra que une la plaza circular del Robot (+330, -400) con el Hangar 06 (+430, -560)
    const linkCauseway = new THREE.Mesh(
      new THREE.BoxGeometry(44, 0.9, 150),
      this.materials.compoundPadDark
    );
    linkCauseway.position.set(robotLocalX * 0.5, 0.5, robotLocalZ * 0.5);
    linkCauseway.rotation.y = Math.atan2(-robotLocalX, -robotLocalZ);
    linkCauseway.receiveShadow = true;
    complexGroup.add(linkCauseway);

    const robotGroup = new THREE.Group();
    robotGroup.position.set(robotLocalX, 0.8, robotLocalZ);
    // El frente del robot (+Z local) apunta desde (+330, -400) hacia la plaza central (0, 0)
    robotGroup.rotation.y = Math.atan2(0 - robotWorldX, 0 - robotWorldZ);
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
      intelVioletMat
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

    const loopTurquoiseMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x2dd4bf,
      emissiveIntensity: 0.95,
      roughness: 0.2
    });
    this.emissiveSignMaterials.push(loopTurquoiseMat);

    const chestReactorCore = new THREE.Mesh(
      new THREE.SphereGeometry(10.5, 24, 24),
      loopTurquoiseMat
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

    // Cerebro 3D + Letrero "LLMs" (conservado intacto)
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
      emissive: 0x7c3aed,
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
      intelVioletMat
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
      stage.color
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

    // =========================================================================
    // 2. LOOP · EL HALO (ANILLO VERTICAL TURQUESA CON 4 MARCAS Y CÁPSULA ORBITAL)
    // =========================================================================
    const loopHaloGroup = new THREE.Group();
    // Centro a 62 % de la altura del robot (210.8 m), z = -28 (detrás del robot)
    loopHaloGroup.position.set(0, 210.8, -28);

    // Halo vertical gigante (radio 38 % = 129.2 m, grosor 2.5 % = 8.5 m)
    const haloRadius = 129.2;
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(haloRadius, 4.6, 16, 64),
      loopTurquoiseMat
    );
    loopHaloGroup.add(haloRing);

    // Soportes del anillo al pedestal del robot
    [-48, 48].forEach((sx) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(3.5, 4.2, 210, 12),
        this.materials.darkCarbon
      );
      leg.position.set(sx, -105, 0);
      leg.castShadow = true;
      loopHaloGroup.add(leg);
    });

    // Cuatro marcas en sentido horario: PLANEAR (arriba), ACTUAR (derecha), REVISAR (abajo), APROBAR (izquierda)
    const haloMarkers = [
      { label: 'PLANEAR', x: 0, y: haloRadius, z: 2 },
      { label: 'ACTUAR', x: haloRadius, y: 0, z: 2 },
      { label: 'REVISAR', x: 0, y: -haloRadius, z: 2 },
      { label: 'APROBAR', x: -haloRadius, y: 0, z: 2 }
    ];

    haloMarkers.forEach((mk) => {
      const badgeBox = new THREE.Mesh(
        new THREE.BoxGeometry(42, 14, 4),
        this.materials.darkCarbon
      );
      badgeBox.position.set(mk.x, mk.y, mk.z);
      loopHaloGroup.add(badgeBox);

      const badgeTrim = new THREE.Mesh(
        new THREE.BoxGeometry(44, 16, 2),
        loopTurquoiseMat
      );
      badgeTrim.position.set(mk.x, mk.y, mk.z - 1);
      loopHaloGroup.add(badgeTrim);

      const signTex = this.createMonumentalWordSignTexture(mk.label, 'FASE LOOP', '#2dd4bf');
      const signMat = this.createEmissiveSignMaterial(signTex);
      const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), signMat);
      signMesh.position.set(mk.x, mk.y, mk.z + 2.2);
      loopHaloGroup.add(signMesh);
    });

    // Cápsula orbital de luz turquesa (da una vuelta cada 8s en sentido horario)
    const orbitCapsule = new THREE.Mesh(
      new THREE.SphereGeometry(9.0, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0x5eead4,
        emissive: 0x2dd4bf,
        emissiveIntensity: 1.4,
        roughness: 0.1
      })
    );
    loopHaloGroup.add(orbitCapsule);
    this.animatedObjects.push({
      type: 'loop-orbit',
      mesh: orbitCapsule,
      centerX: 0,
      centerY: 0,
      radius: haloRadius,
      z: 2
    });

    // Letrero monumental "LOOP" sobre un brazo corto arriba a la izquierda
    const loopArm = new THREE.Mesh(
      new THREE.BoxGeometry(36, 4.2, 4.2),
      this.materials.darkTitanium
    );
    loopArm.position.set(-haloRadius * 0.72 - 14, haloRadius * 0.72 + 10, 0);
    loopArm.rotation.z = Math.PI / 4;
    loopHaloGroup.add(loopArm);

    const loopSignTex = this.createMonumentalWordSignTexture('LOOP', 'AGENTIC ITERATIVE LOOP // PLANEAR · ACTUAR · REVISAR · APROBAR', '#2dd4bf');
    const loopSignMat = this.createEmissiveSignMaterial(loopSignTex);
    const loopSignFrame = new THREE.Mesh(
      new THREE.BoxGeometry(94, 26, 2.6),
      loopTurquoiseMat
    );
    loopSignFrame.position.set(-haloRadius * 0.72 - 32, haloRadius * 0.72 + 26, 2);
    loopHaloGroup.add(loopSignFrame);

    const loopSignPlate = new THREE.Mesh(new THREE.PlaneGeometry(90, 22), loopSignMat);
    loopSignPlate.position.set(-haloRadius * 0.72 - 32, haloRadius * 0.72 + 26, 3.6);
    loopHaloGroup.add(loopSignPlate);

    robotGroup.add(loopHaloGroup);

    // =========================================================================
    // 4. PLACA EN LA BASE DEL ROBOT: "AGENTE = LLM + LOOP + ARNÉS"
    // =========================================================================
    const plaqueBacking = new THREE.Mesh(
      new THREE.BoxGeometry(116, 18, 3.6),
      this.materials.darkCarbon
    );
    plaqueBacking.position.set(0, 8.5, 62);
    plaqueBacking.rotation.x = -0.22;
    robotGroup.add(plaqueBacking);

    const plaqueTrim = new THREE.Mesh(
      new THREE.BoxGeometry(118, 20, 2.2),
      goldAccentMat
    );
    plaqueTrim.position.set(0, 8.5, 61.2);
    plaqueTrim.rotation.x = -0.22;
    robotGroup.add(plaqueTrim);

    const plaqueTex = this.createMonumentalWordSignTexture(
      'AGENTE',
      'LLM (CEREBRO) + LOOP (ITERACIÓN) + ARNÉS (LÍMITES Y CONTROL)',
      '#2dd4bf'
    );
    const plaqueMat = this.createEmissiveSignMaterial(plaqueTex);
    const plaqueMesh = new THREE.Mesh(new THREE.PlaneGeometry(112, 16), plaqueMat);
    plaqueMesh.position.set(0, 8.5, 63.9);
    plaqueMesh.rotation.x = -0.22;
    robotGroup.add(plaqueMesh);

    // =========================================================================
    // 3. ARNÉS: TORRE DE CELOSÍA, ANILLOS Y BRAZOS MECATRÓNICOS
    // =========================================================================
    const harnessRigGroup = new THREE.Group();
    complexGroup.add(harnessRigGroup);

    const gantryX = -56;
    const gantryZ = 92;
    const gantryH = 305;

    // Letrero monumental "ARNÉS" en la punta de la torre de celosía
    const arnesSignTex = this.createMonumentalWordSignTexture(
      'ARNÉS',
      'HARNESS CONTROL RIG // GUARDRAILS · TOOLS MCP · APPROVAL',
      '#d9a521'
    );
    const arnesSignMat = this.createEmissiveSignMaterial(arnesSignTex);

    const arnesSignFrame = new THREE.Mesh(
      new THREE.BoxGeometry(84, 24, 2.6),
      goldAccentMat
    );
    arnesSignFrame.position.set(gantryX, gantryH + 14, gantryZ + 18);
    harnessRigGroup.add(arnesSignFrame);

    const arnesSignPlate = new THREE.Mesh(new THREE.PlaneGeometry(80, 20), arnesSignMat);
    arnesSignPlate.position.set(gantryX, gantryH + 14, gantryZ + 19.5);
    harnessRigGroup.add(arnesSignPlate);

    // Balizas rojas de aviación en la punta de la torre
    [-14, 14].forEach((bx) => {
      [-14, 14].forEach((bz) => {
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(2.4, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xff1111 })
        );
        beacon.position.set(gantryX + bx, gantryH + 4, gantryZ + bz);
        harnessRigGroup.add(beacon);
      });
    });

    [
      [-14, -14],
      [14, -14],
      [-14, 14],
      [14, 14]
    ].forEach(([gx, gz]) => {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, gantryH, 5.0),
        this.materials.darkCarbon
      );
      col.position.set(gantryX + gx, gantryH / 2, gantryZ + gz);
      col.castShadow = true;
      harnessRigGroup.add(col);
    });

    for (let gy = 35; gy <= 295; gy += 45) {
      const collar = new THREE.Mesh(
        new THREE.BoxGeometry(34, 4.2, 34),
        intelVioletMat
      );
      collar.position.set(gantryX, gy, gantryZ);
      harnessRigGroup.add(collar);
    }

    const clampLevels = [
      { y: 184 * robotScale, radius: 30 * robotScale, colorMat: goldAccentMat },
      { y: 242 * robotScale, radius: 42 * robotScale, colorMat: intelVioletMat },
      { y: 282 * robotScale, radius: 34 * robotScale, colorMat: goldAccentMat }
    ];

    const robotPos = new THREE.Vector3(robotLocalX, 0, robotLocalZ);
    const gantryPos = new THREE.Vector3(gantryX, 0, gantryZ);
    const hangarLinkPos = new THREE.Vector3(-22, 0, 48);

    clampLevels.forEach((lvl) => {
      const pStart = new THREE.Vector3(gantryPos.x, lvl.y, gantryPos.z);
      const pEnd = new THREE.Vector3(robotPos.x, lvl.y, robotPos.z);
      const dist = pStart.distanceTo(pEnd);
      const mid = pStart.clone().add(pEnd).multiplyScalar(0.5);

      const bridgeArm = new THREE.Mesh(
        new THREE.BoxGeometry(9, 6.5, dist),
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
      const pB = new THREE.Vector3(hangarLinkPos.x, 34 + idx * 4, hangarLinkPos.z);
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
        idx % 2 === 0 ? intelVioletMat : goldAccentMat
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

    // Contorno suave de silueta con el color del Campus de IA (#7c3aed)
    const highlightGroup = new THREE.Group();
    highlightGroup.visible = false;

    const shellMat = new THREE.MeshBasicMaterial({
      color: stage.accentHex,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: stage.accentHex,
      transparent: true,
      opacity: 0.9
    });

    const hangarShell = new THREE.Mesh(
      new THREE.BoxGeometry(w + 10, h + 10, d + 10),
      shellMat
    );
    hangarShell.position.set(0, (h + 6) / 2, 0);
    hangarShell.rotation.y = hangarSubGroup.rotation.y;
    highlightGroup.add(hangarShell);

    const hangarEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 8, h + 8, d + 8)),
      edgeMat
    );
    hangarEdges.position.set(0, (h + 6) / 2, 0);
    hangarEdges.rotation.y = hangarSubGroup.rotation.y;
    highlightGroup.add(hangarEdges);

    const robotSilhouette = new THREE.Mesh(
      new THREE.CylinderGeometry(42, 62, GIANT_ROBOT_HEIGHT_M + 20, 16),
      shellMat
    );
    robotSilhouette.position.set(robotLocalX, (GIANT_ROBOT_HEIGHT_M + 20) / 2, robotLocalZ);
    highlightGroup.add(robotSilhouette);

    complexGroup.add(highlightGroup);
    this.stageHighlightGroups.set(stage.id, highlightGroup);

    this.scene.add(complexGroup);
    this.buildingGroups.set(stage.id, complexGroup);
  }

  /**
   * Letrero físico integrado en la fachada frontal que mira a la plaza / eje central
   */
  buildFrontSignboardPortal(group, stage, w, h, d, accentMat) {
    const signWidth = Math.min(d * 0.86, 94);
    const signHeight = 16.5;
    const frontX = -w / 2 - 0.6;
    const signCenterY = h - signHeight / 2 - 1.2;

    const groupStripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.4, d - 1.2),
      accentMat
    );
    groupStripe.position.set(frontX, signCenterY - signHeight / 2 - 1.8, 0);
    group.add(groupStripe);

    const signBacking = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, signHeight + 1.8, signWidth + 1.8),
      this.materials.darkCarbon
    );
    signBacking.position.set(frontX - 0.4, signCenterY, 0);
    signBacking.userData = { stageId: stage.id };
    group.add(signBacking);
    this.pickableMeshes.push(signBacking);

    const signGoldFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, signHeight + 2.8, signWidth + 2.8),
      accentMat
    );
    signGoldFrame.position.set(frontX, signCenterY, 0);
    group.add(signGoldFrame);

    const signTexture = this.createSignboardTexture(stage);
    const signFaceMat = this.createEmissiveSignMaterial(signTexture);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(signWidth, signHeight),
      signFaceMat
    );
    signFace.rotation.y = -Math.PI / 2;
    signFace.position.set(frontX - 1.55, signCenterY, 0);
    signFace.userData = { stageId: stage.id };
    group.add(signFace);
    this.pickableMeshes.push(signFace);

    const entranceRunway = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.35, 22),
      accentMat
    );
    entranceRunway.position.set(frontX - 13, 1.45, 0);
    group.add(entranceRunway);
  }

  /**
   * Maquinaria interior de alto contraste para los hangares (visible al abrir techos X-Ray)
   */
  buildHighContrastMachinery(group, stage, accentMat) {
    switch (stage.id) {
      case 'hangar-inventarios': {
        for (let rx = -30; rx <= 30; rx += 20) {
          for (let rz = -32; rz <= 32; rz += 32) {
            const rack = new THREE.Mesh(
              new THREE.BoxGeometry(8, 22, 13),
              this.materials.darkCarbon
            );
            rack.position.set(rx, 12, rz);
            group.add(rack);

            const gitBox = new THREE.Mesh(
              new THREE.BoxGeometry(7, 5.5, 11),
              accentMat
            );
            gitBox.position.set(rx, 9 + (Math.abs(rx + rz) % 9), rz);
            group.add(gitBox);
          }
        }
        const crane = new THREE.Mesh(
          new THREE.BoxGeometry(88, 2.2, 4.5),
          accentMat
        );
        crane.position.set(0, 30, 0);
        group.add(crane);
        this.animatedObjects.push({ type: 'z-oscillate', mesh: crane, amplitude: 34, speed: 0.9 });
        break;
      }
      case 'hangar-frontend': {
        [-28, 0, 28].forEach((lz, idx) => {
          const table = new THREE.Mesh(
            new THREE.BoxGeometry(72, 3.0, 12),
            this.materials.darkCarbon
          );
          table.position.set(0, 4, lz);
          group.add(table);

          const holoScreen = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 16, 22),
            accentMat
          );
          holoScreen.position.set(-14 + idx * 14, 15, lz);
          group.add(holoScreen);
        });
        break;
      }
      case 'hangar-backend': {
        for (let bx = -28; bx <= 28; bx += 28) {
          for (let bz = -26; bz <= 26; bz += 26) {
            const tower = new THREE.Mesh(
              new THREE.BoxGeometry(11, 24, 11),
              this.materials.darkCarbon
            );
            tower.position.set(bx, 13, bz);
            group.add(tower);

            const busRing = new THREE.Mesh(
              new THREE.BoxGeometry(12.2, 2.2, 12.2),
              accentMat
            );
            busRing.position.set(bx, 18, bz);
            group.add(busRing);
          }
        }
        break;
      }
      case 'bodega-supabase': {
        for (let sx = -28; sx <= 28; sx += 28) {
          for (let sz = -24; sz <= 24; sz += 24) {
            const vault = new THREE.Mesh(
              new THREE.CylinderGeometry(6.5, 6.5, 24, 24),
              this.materials.darkTitanium
            );
            vault.position.set(sx, 13.5, sz);
            group.add(vault);

            for (let ry = 6; ry <= 20; ry += 5) {
              const ring = new THREE.Mesh(
                new THREE.TorusGeometry(6.8, 0.42, 10, 24),
                accentMat
              );
              ring.rotation.x = Math.PI / 2;
              ring.position.set(sx, ry, sz);
              group.add(ring);
            }
          }
        }
        break;
      }
      case 'bodega-frameworks': {
        const graphRig = new THREE.Group();
        graphRig.position.set(-18, 16, 0);
        for (let n = 0; n < 8; n++) {
          const ang = (n * Math.PI * 2) / 8;
          const node = new THREE.Mesh(
            new THREE.SphereGeometry(2.8, 16, 16),
            accentMat
          );
          node.position.set(Math.cos(ang) * 14, Math.sin(ang * 2) * 3.5, Math.sin(ang) * 14);
          graphRig.add(node);
        }
        group.add(graphRig);
        this.animatedObjects.push({ type: 'rotate-y', mesh: graphRig, speed: 0.75 });

        const smithDome = new THREE.Mesh(
          new THREE.SphereGeometry(15, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
          this.materials.obsidianGlass
        );
        smithDome.position.set(20, 1.5, 0);
        group.add(smithDome);
        break;
      }
      case 'hangar-pruebas': {
        for (let gx = -28; gx <= 28; gx += 14) {
          const arch = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 24, 48),
            accentMat
          );
          arch.position.set(gx, 13.5, 0);
          group.add(arch);
        }
        break;
      }
      case 'hangar-seguridad': {
        const shieldCore = new THREE.Mesh(
          new THREE.OctahedronGeometry(12, 1),
          accentMat
        );
        shieldCore.position.set(0, 17, 0);
        group.add(shieldCore);
        this.animatedObjects.push({ type: 'rotate-xyz', mesh: shieldCore, speed: 0.7 });

        [-28, 28].forEach((sz) => {
          const wallScanner = new THREE.Mesh(
            new THREE.BoxGeometry(64, 18, 5),
            this.materials.darkCarbon
          );
          wallScanner.position.set(0, 10.5, sz);
          group.add(wallScanner);
        });
        break;
      }
      case 'hangar-deploy': {
        [-24, 0, 24].forEach((lz) => {
          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(76, 2.8, 10),
            this.materials.darkCarbon
          );
          rail.position.set(0, 3.2, lz);
          group.add(rail);

          for (let cx = -24; cx <= 24; cx += 24) {
            const container = new THREE.Mesh(
              new THREE.BoxGeometry(10, 14, 10),
              accentMat
            );
            container.position.set(cx, 11.5, lz);
            group.add(container);
          }
        });
        break;
      }
      case 'hangar-resultados': {
        const holoGlobe = new THREE.Mesh(
          new THREE.IcosahedronGeometry(13, 1),
          new THREE.MeshStandardMaterial({
            color: stage.accentHex,
            emissive: stage.accentHex,
            emissiveIntensity: 0.55,
            wireframe: true
          })
        );
        holoGlobe.position.set(0, 18, 0);
        group.add(holoGlobe);
        this.animatedObjects.push({ type: 'rotate-y', mesh: holoGlobe, speed: 0.65 });

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(20, 1.0, 12, 36),
          accentMat
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0, 12, 0);
        group.add(ring);
        break;
      }
    }
  }

  /**
   * 9. TORRE DEVMINUS EN (0, -560): 770 M TOTAL (590 M DE CUERPO + AGUJA HASTA 770 M),
   *    SIN NÚMERO DE HANGAR, HELIPUERTO A 547 M Y LETRERO DEVMINUS EN LA FACHADA SUR (+Z)
   */
  buildDevMinusSupertallSkyscraper() {
    const stage = this.stages.find((s) => s.id === 'rascacielos-corporativo');
    const hqGroup = new THREE.Group();
    hqGroup.position.set(stage.position.x, 0, stage.position.z);
    hqGroup.userData = { stageId: stage.id, stageData: stage };

    const podiumGround = new THREE.Mesh(
      new THREE.CylinderGeometry(92, 98, 3.8, 48),
      this.materials.compoundPadDark
    );
    podiumGround.position.y = 1.9;
    podiumGround.receiveShadow = true;
    hqGroup.add(podiumGround);

    const podiumRing = new THREE.Mesh(
      new THREE.TorusGeometry(95, 0.9, 8, 48),
      this.materials.darkBronze
    );
    podiumRing.rotation.x = Math.PI / 2;
    podiumRing.position.y = 3.1;
    hqGroup.add(podiumRing);

    const bodyScaleY = 590 / 491.5;
    const tiers = [
      { w: 84, h: 105 * bodyScaleY, y: 55 * bodyScaleY, rot: 0 },
      { w: 70, h: 105 * bodyScaleY, y: 160 * bodyScaleY, rot: 0.06 },
      { w: 56, h: 105 * bodyScaleY, y: 265 * bodyScaleY, rot: 0.12 },
      { w: 44, h: 100 * bodyScaleY, y: 367 * bodyScaleY, rot: 0.18 },
      { w: 32, h: 75 * bodyScaleY, y: 454 * bodyScaleY, rot: 0.24 }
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

    const spireCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 13.5, 28, 16),
      this.materials.supertallGlass
    );
    spireCrown.position.y = 604;
    spireCrown.castShadow = true;
    spireCrown.userData = { stageId: stage.id };
    hqGroup.add(spireCrown);
    this.pickableMeshes.push(spireCrown);

    const spireLower = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 7.5, 72, 16),
      this.materials.darkTitanium
    );
    spireLower.position.y = 654;
    spireLower.castShadow = true;
    spireLower.userData = { stageId: stage.id };
    hqGroup.add(spireLower);
    this.pickableMeshes.push(spireLower);

    const spireUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 3.8, 80, 12),
      this.materials.darkBronze
    );
    spireUpper.position.y = 730;
    spireUpper.castShadow = true;
    spireUpper.userData = { stageId: stage.id };
    hqGroup.add(spireUpper);
    this.pickableMeshes.push(spireUpper);

    [618, 650, 682, 715, 745].forEach((ry, idx) => {
      const spireRing = new THREE.Mesh(
        new THREE.TorusGeometry(Math.max(1.4, 8.2 - idx * 1.45), 0.55, 8, 24),
        this.materials.darkBronze
      );
      spireRing.rotation.x = Math.PI / 2;
      spireRing.position.y = ry;
      hqGroup.add(spireRing);
    });

    const hqSignTex = this.createSignboardTexture(stage);
    const hqSignMat = this.createEmissiveSignMaterial(hqSignTex);

    const hqSignBacking = new THREE.Mesh(
      new THREE.BoxGeometry(90, 24, 2.2),
      this.materials.darkBronze
    );
    hqSignBacking.position.set(0, 142, 43.2);
    hqGroup.add(hqSignBacking);

    const hqSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(88, 22), hqSignMat);
    hqSignMesh.position.set(0, 142, 44.5);
    hqSignMesh.userData = { stageId: stage.id };
    hqGroup.add(hqSignMesh);
    this.pickableMeshes.push(hqSignMesh);

    const hqCrownBacking = new THREE.Mesh(
      new THREE.BoxGeometry(58, 15.5, 2.0),
      this.materials.darkBronze
    );
    hqCrownBacking.position.set(0, 485, 23.2);
    hqGroup.add(hqCrownBacking);

    const hqCrownSign = new THREE.Mesh(new THREE.PlaneGeometry(56, 14), hqSignMat);
    hqCrownSign.position.set(0, 485, 24.4);
    hqCrownSign.userData = { stageId: stage.id };
    hqGroup.add(hqCrownSign);
    this.pickableMeshes.push(hqCrownSign);

    const elevatorTrack = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 575, 6.0),
      this.materials.darkCarbon
    );
    elevatorTrack.position.set(-43, 290, 0);
    hqGroup.add(elevatorTrack);

    const elevatorPod = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 12, 8.5),
      this.materials.darkBronze
    );
    elevatorPod.position.set(-45, 290, 0);
    hqGroup.add(elevatorPod);
    this.animatedObjects.push({
      type: 'y-oscillate',
      mesh: elevatorPod,
      baseY: 292,
      amplitude: 260,
      speed: 0.65
    });

    const helipadZ = 34;
    const helipadArm = new THREE.Mesh(
      new THREE.BoxGeometry(18, 4.5, 28),
      this.materials.darkTitanium
    );
    helipadArm.position.set(0, 543.4, 18);
    hqGroup.add(helipadArm);

    const helipadCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(26, 18, 5.5, 32),
      this.materials.darkTitanium
    );
    helipadCollar.position.set(0, 543.4, helipadZ);
    hqGroup.add(helipadCollar);

    const helipadDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 28, 1.8, 36),
      this.materials.helipadDeck
    );
    helipadDeck.position.set(0, 546.1, helipadZ);
    helipadDeck.receiveShadow = true;
    helipadDeck.userData = { stageId: stage.id };
    hqGroup.add(helipadDeck);
    this.pickableMeshes.push(helipadDeck);

    const avLightMat = new THREE.MeshStandardMaterial({
      color: 0xf26b21,
      emissive: 0xf26b21,
      emissiveIntensity: 0.5
    });
    this.aviationLightMaterials.push(avLightMat);

    for (let b = 0; b < 24; b++) {
      const ang = (b * Math.PI * 2) / 24;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 8), avLightMat);
      bead.position.set(Math.cos(ang) * 27.2, 547.2, helipadZ + Math.sin(ang) * 27.2);
      hqGroup.add(bead);
    }

    const spireTopBeacon = new THREE.Mesh(new THREE.SphereGeometry(2.8, 12, 12), avLightMat);
    spireTopBeacon.position.set(0, 770, 0);
    hqGroup.add(spireTopBeacon);

    const towerHighlightGroup = new THREE.Group();
    towerHighlightGroup.visible = false;

    const towerShellMat = new THREE.MeshBasicMaterial({
      color: stage.accentHex,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    const towerEdgeMat = new THREE.LineBasicMaterial({
      color: stage.accentHex,
      transparent: true,
      opacity: 0.9
    });

    tiers.forEach((t) => {
      const tierShell = new THREE.Mesh(
        new THREE.BoxGeometry(t.w + 7.0, t.h + 4.0, t.w + 7.0),
        towerShellMat
      );
      tierShell.position.y = t.y;
      tierShell.rotation.y = t.rot;
      towerHighlightGroup.add(tierShell);

      const tierEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(t.w + 5.0, t.h + 2.5, t.w + 5.0)),
        towerEdgeMat
      );
      tierEdges.position.y = t.y;
      tierEdges.rotation.y = t.rot;
      towerHighlightGroup.add(tierEdges);
    });

    const spireShell = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 16.5, 180, 16),
      towerShellMat
    );
    spireShell.position.y = 680;
    towerHighlightGroup.add(spireShell);

    const podiumGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(102, 106, 4.5, 48),
      towerShellMat
    );
    podiumGlow.position.y = 2.2;
    towerHighlightGroup.add(podiumGlow);

    hqGroup.add(towerHighlightGroup);
    this.stageHighlightGroups.set(stage.id, towerHighlightGroup);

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

  /**
   * EDIFICIOS ADICIONALES DEL CAMPUS (PROTOTIPO Y PLANO CLAUDE DECISIONES A24-A35):
   * 1. H18 · Centro de Operaciones en (0, 0) en el centro de la plaza central
   * 2. H19 · Documentación y Archivador junto al Centro de Operaciones
   * 3. MINUS Blockchain (-160, 640) y MINUS Marketing Digital (+160, 640) en el acceso sur (231 m)
   * 4. Fila Norte de gigantes tecnológicos detrás de la laguna (385 m): Binance, Anthropic, Google, OpenAI, SpaceX
   */
  buildCampusAdditions() {
    const campusGroup = new THREE.Group();

    // -------------------------------------------------------------------------
    // 1. H18 · CENTRO DE OPERACIONES EN (0, 0)
    // -------------------------------------------------------------------------
    const h18Group = new THREE.Group();
    h18Group.position.set(0, 0, 0);

    const h18Pad = new THREE.Mesh(
      new THREE.CylinderGeometry(58, 62, 1.4, 32),
      this.materials.compoundPadDark
    );
    h18Pad.position.y = 0.7;
    h18Pad.receiveShadow = true;
    h18Group.add(h18Pad);

    const h18Curb = new THREE.Mesh(
      new THREE.TorusGeometry(60, 1.6, 12, 32),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.5,
        roughness: 0.2
      })
    );
    h18Curb.rotation.x = Math.PI / 2;
    h18Curb.position.y = 1.3;
    h18Group.add(h18Curb);

    // Edificio octagonal / cilíndrico de 38 m de altura
    const h18Building = new THREE.Mesh(
      new THREE.CylinderGeometry(46, 50, 36, 16),
      this.materials.darkTitanium
    );
    h18Building.position.y = 1.4 + 18;
    h18Building.castShadow = true;
    h18Building.receiveShadow = true;
    h18Group.add(h18Building);

    const h18Glass = new THREE.Mesh(
      new THREE.CylinderGeometry(47, 47, 18, 16),
      this.materials.obsidianGlass
    );
    h18Glass.position.y = 1.4 + 20;
    h18Group.add(h18Glass);

    // Helipuerto en el techo
    const h18Heli = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 1.2, 24),
      this.materials.darkCarbon
    );
    h18Heli.position.y = 1.4 + 36.6;
    h18Group.add(h18Heli);

    // Letrero físico
    const h18SignTex = this.createMonumentalWordSignTexture(
      'OPERACIONES',
      'H18 · CENTRO DE OPERACIONES Y COMANDO GLOBAL // CONSOLA GENERAL',
      '#38bdf8'
    );
    const h18SignMat = this.createEmissiveSignMaterial(h18SignTex);

    [0, Math.PI].forEach((ry) => {
      const sFace = new THREE.Mesh(new THREE.PlaneGeometry(64, 16), h18SignMat);
      sFace.rotation.y = ry;
      sFace.position.set(0, 24, ry === 0 ? 51.5 : -51.5);
      h18Group.add(sFace);
    });

    campusGroup.add(h18Group);

    // -------------------------------------------------------------------------
    // 2. H19 · DOCUMENTACIÓN Y ARCHIVADOR EN (78, 0, -32)
    // -------------------------------------------------------------------------
    const h19Group = new THREE.Group();
    h19Group.position.set(78, 0, -32);

    const h19Body = new THREE.Mesh(
      new THREE.BoxGeometry(42, 26, 42),
      this.materials.darkTitanium
    );
    h19Body.position.y = 13;
    h19Body.castShadow = true;
    h19Group.add(h19Body);

    const h19Glass = new THREE.Mesh(
      new THREE.BoxGeometry(43.5, 10, 43.5),
      this.materials.obsidianGlass
    );
    h19Glass.position.y = 14;
    h19Group.add(h19Glass);

    const h19SignTex = this.createMonumentalWordSignTexture(
      'ARCHIVADOR',
      'H19 · DOCUMENTACIÓN, ARTEFACTOS Y ARCHIVADOR GENERAL',
      '#eab308'
    );
    const h19SignMat = this.createEmissiveSignMaterial(h19SignTex);
    const h19Sign = new THREE.Mesh(new THREE.PlaneGeometry(38, 10), h19SignMat);
    h19Sign.position.set(0, 20, 21.8);
    h19Group.add(h19Sign);

    campusGroup.add(h19Group);

    // -------------------------------------------------------------------------
    // 3. ENTRADA SUR (231 m): MINUS BLOCKCHAIN (-160, 640) Y MINUS MARKETING (+160, 640)
    // -------------------------------------------------------------------------
    const entranceTowers = [
      { name: 'MINUS BLOCKCHAIN', sub: 'CAMPUS BLOCKCHAIN // WEB3', x: -160, z: 640, color: '#3b82f6' },
      { name: 'MINUS MARKETING', sub: 'FÁBRICA DE CONTENIDOS Y VENTAS // YOUTUBE & HOTMART', x: 160, z: 640, color: '#ec4899' }
    ];

    entranceTowers.forEach((t) => {
      const tGroup = new THREE.Group();
      tGroup.position.set(t.x, 0, t.z);

      const baseW = 64;
      const hTotal = 231;

      // Nivel 1 (0..90 m)
      const sec1 = new THREE.Mesh(
        new THREE.BoxGeometry(baseW, 90, baseW),
        this.materials.darkTitanium
      );
      sec1.position.y = 45;
      sec1.castShadow = true;
      tGroup.add(sec1);

      const sec1Glass = new THREE.Mesh(
        new THREE.BoxGeometry(baseW - 1, 86, baseW - 1),
        this.materials.obsidianGlass
      );
      sec1Glass.position.y = 45;
      tGroup.add(sec1Glass);

      // Nivel 2 (90..165 m)
      const sec2 = new THREE.Mesh(
        new THREE.BoxGeometry(baseW * 0.8, 75, baseW * 0.8),
        this.materials.darkTitanium
      );
      sec2.position.y = 90 + 37.5;
      sec2.castShadow = true;
      tGroup.add(sec2);

      // Nivel 3 (165..231 m)
      const sec3 = new THREE.Mesh(
        new THREE.BoxGeometry(baseW * 0.6, 66, baseW * 0.6),
        this.materials.darkCarbon
      );
      sec3.position.y = 165 + 33;
      sec3.castShadow = true;
      tGroup.add(sec3);

      // Aguja superior
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 3.2, 34, 12),
        this.materials.darkBronze
      );
      spire.position.y = hTotal + 17;
      tGroup.add(spire);

      // Letrero en la corona
      const crownTex = this.createMonumentalWordSignTexture(t.name, t.sub, t.color);
      const crownMat = this.createEmissiveSignMaterial(crownTex);

      [0, Math.PI].forEach((ry) => {
        const cPlate = new THREE.Mesh(new THREE.PlaneGeometry(48, 13), crownMat);
        cPlate.rotation.y = ry;
        cPlate.position.set(0, hTotal - 14, ry === 0 ? (baseW * 0.3 + 0.6) : -(baseW * 0.3 + 0.6));
        tGroup.add(cPlate);
      });

      campusGroup.add(tGroup);
    });

    // -------------------------------------------------------------------------
    // 4. FILA NORTE (385 m): EDIFICIOS CORPORATIVOS REALISTAS CON GLOBOS DE IA
    //    BINANCE, ANTHROPIC (CLAUDE), GOOGLE (GEMINI), OPENAI (CHATGPT), xAI/SPACEX (z = -920)
    // -------------------------------------------------------------------------
    this.buildRealisticBinanceTower(campusGroup);
    this.buildRealisticAnthropicTower(campusGroup);
    this.buildRealisticGoogleTower(campusGroup);
    this.buildRealisticOpenAITower(campusGroup);

    // Quinta torre de la fila norte: xAI / SPACEX en x = 560
    const xaiTower = { name: 'xAI / SPACEX', sub: 'GROK SYSTEM // ORBITAL COMPUTATION', x: 560, color: '#ef4444' };
    const tGroup = new THREE.Group();
    tGroup.position.set(xaiTower.x, 0, -920);

    const hTotal = 385;
    const wBase = 72;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(wBase, hTotal, wBase),
      this.materials.darkTitanium
    );
    body.position.y = hTotal / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    tGroup.add(body);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(wBase - 1.5, hTotal - 8, wBase - 1.5),
      this.materials.obsidianGlass
    );
    glass.position.y = hTotal / 2;
    tGroup.add(glass);

    // Aguja
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 4.0, 48, 12),
      this.materials.darkBronze
    );
    spire.position.y = hTotal + 24;
    tGroup.add(spire);

    // Letrero de la torre
    const signTex = this.createMonumentalWordSignTexture(xaiTower.name, xaiTower.sub, xaiTower.color);
    const signMat = this.createEmissiveSignMaterial(signTex);

    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(62, 16), signMat);
    signFace.position.set(0, hTotal - 18, wBase / 2 + 0.8);
    tGroup.add(signFace);

    campusGroup.add(tGroup);

    this.scene.add(campusGroup);
  }

  /**
   * Genera texturas PBR (diffuse + emissiveMap) de alta resolución (2048x2048) con anisotropía máxima
   * para el muro cortina de oficinas del Edificio Binance:
   * - Cristal arquitectónico azul-acero reflectante con variaciones por ventana
   * - Plafones de techo internos en perspectiva con matrices de paneles LED cuadrados/rectangulares (cálidos y fríos)
   * - Bandas de entrepiso (spandrel glass oscuro) y carpintería de aluminio negro
   */
  createBinanceOfficeCurtainWallTextures(repeatX = 3, repeatY = 12) {
    const W = 2048;
    const H = 2048;

    const diffCanvas = document.createElement('canvas');
    diffCanvas.width = W;
    diffCanvas.height = H;
    const dCtx = diffCanvas.getContext('2d');

    const emiCanvas = document.createElement('canvas');
    emiCanvas.width = W;
    emiCanvas.height = H;
    const eCtx = emiCanvas.getContext('2d');

    // Fondo base azul acero oscuro de cristal reflectante
    dCtx.fillStyle = '#1f3347';
    dCtx.fillRect(0, 0, W, H);

    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, W, H);

    const cols = 8;
    const floors = 8;
    const cellW = W / cols;
    const floorH = H / floors;
    const spandrelH = floorH * 0.22; // Banda opaca de entrepiso

    for (let f = 0; f < floors; f++) {
      const fy = f * floorH;

      // 1. Banda de entrepiso (spandrel glass carbón azulado)
      const spandrelGrad = dCtx.createLinearGradient(0, fy, 0, fy + spandrelH);
      spandrelGrad.addColorStop(0, '#0f1722');
      spandrelGrad.addColorStop(0.5, '#192534');
      spandrelGrad.addColorStop(1, '#0c121b');
      dCtx.fillStyle = spandrelGrad;
      dCtx.fillRect(0, fy, W, spandrelH);

      // Perfil horizontal plateado/aluminio entre entrepiso y ventana
      dCtx.fillStyle = '#64748b';
      dCtx.fillRect(0, fy + spandrelH - 3, W, 3);
      dCtx.fillStyle = '#94a3b8';
      dCtx.fillRect(0, fy, W, 2);

      for (let c = 0; c < cols; c++) {
        const cx = c * cellW;
        const winY = fy + spandrelH;
        const winH = floorH - spandrelH;

        const seed = ((f * 41 + c * 29 + (f ^ c) * 17) % 100) / 100;
        const isLit = seed < 0.84;
        const isWarm = ((f * 19 + c * 31) % 100) < 68;

        // 2. Cristal con gradiente cielo/interior como en la foto de referencia
        const glassGrad = dCtx.createLinearGradient(cx, winY, cx, winY + winH);
        if (isLit) {
          glassGrad.addColorStop(0, isWarm ? '#496882' : '#436987');
          glassGrad.addColorStop(0.38, isWarm ? '#5a788f' : '#537c9c');
          glassGrad.addColorStop(0.75, '#2b4257');
          glassGrad.addColorStop(1, '#182635');
        } else {
          glassGrad.addColorStop(0, '#2a4359');
          glassGrad.addColorStop(0.5, '#1e3246');
          glassGrad.addColorStop(1, '#121f2d');
        }
        dCtx.fillStyle = glassGrad;
        dCtx.fillRect(cx + 6, winY + 4, cellW - 12, winH - 8);

        // Reflejo diagonal suave de rascacielos vecinos en el vidrio
        dCtx.fillStyle = 'rgba(186, 218, 245, 0.08)';
        dCtx.beginPath();
        dCtx.moveTo(cx + 8, winY + 6);
        dCtx.lineTo(cx + cellW * 0.65, winY + 6);
        dCtx.lineTo(cx + cellW * 0.35, winY + winH - 6);
        dCtx.lineTo(cx + 8, winY + winH - 6);
        dCtx.closePath();
        dCtx.fill();

        // 3. Plafón interior con luminarias LED cuadradas en escorzo (como en la foto de Binance)
        if (isLit) {
          const ceilingH = winH * 0.46;
          const ceilGrad = dCtx.createLinearGradient(cx, winY + 4, cx, winY + 4 + ceilingH);
          ceilGrad.addColorStop(0, isWarm ? 'rgba(255, 232, 185, 0.42)' : 'rgba(220, 238, 255, 0.36)');
          ceilGrad.addColorStop(1, 'rgba(30, 45, 62, 0.05)');
          dCtx.fillStyle = ceilGrad;
          dCtx.fillRect(cx + 10, winY + 6, cellW - 20, ceilingH);

          // Emissive suave del plafón
          eCtx.fillStyle = isWarm ? 'rgba(180, 135, 68, 0.48)' : 'rgba(110, 155, 195, 0.38)';
          eCtx.fillRect(cx + 12, winY + 8, cellW - 24, ceilingH * 0.85);

          // Matriz de 2x2 o 3x2 paneles LED cuadrados en el techo de cada oficina
          const ledCols = 2;
          const ledRows = 2;
          for (let lr = 0; lr < ledRows; lr++) {
            for (let lc = 0; lc < ledCols; lc++) {
              const lx = cx + 38 + lc * ((cellW - 76) / ledCols) + lr * 6;
              const ly = winY + 14 + lr * (ceilingH * 0.42);
              const lw = 38 - lr * 5;
              const lh = 13 - lr * 2;

              dCtx.fillStyle = isWarm ? '#fff7e0' : '#f0f8ff';
              dCtx.fillRect(lx, ly, lw, lh);

              eCtx.fillStyle = isWarm ? '#ffe299' : '#d6ecff';
              eCtx.fillRect(lx - 2, ly - 1, lw + 4, lh + 2);
            }
          }

          // Silueta sutil de escritorios / monitores en la parte baja de la ventana
          dCtx.fillStyle = 'rgba(12, 18, 28, 0.65)';
          dCtx.fillRect(cx + 22, winY + winH - 28, cellW - 44, 18);
          if (seed < 0.45) {
            // Pantalla de monitor encendida
            eCtx.fillStyle = 'rgba(243, 186, 47, 0.45)';
            eCtx.fillRect(cx + cellW * 0.42, winY + winH - 38, 28, 12);
          }
        }

        // 4. Montante vertical de aluminio negro (mullion)
        dCtx.fillStyle = '#0d1117';
        dCtx.fillRect(cx, fy, 8, floorH);
        dCtx.fillRect(cx + cellW - 8, fy, 8, floorH);
        // Brillo fino en el filo del montante
        dCtx.fillStyle = '#334155';
        dCtx.fillRect(cx + 6, fy, 2, floorH);
      }
    }

    const maxAniso = this.maxAnisotropy || 8;

    const diffTex = new THREE.CanvasTexture(diffCanvas);
    diffTex.wrapS = THREE.RepeatWrapping;
    diffTex.wrapT = THREE.RepeatWrapping;
    diffTex.repeat.set(repeatX, repeatY);
    diffTex.anisotropy = maxAniso;
    if (THREE.SRGBColorSpace) diffTex.colorSpace = THREE.SRGBColorSpace;

    const emiTex = new THREE.CanvasTexture(emiCanvas);
    emiTex.wrapS = THREE.RepeatWrapping;
    emiTex.wrapT = THREE.RepeatWrapping;
    emiTex.repeat.set(repeatX, repeatY);
    emiTex.anisotropy = maxAniso;
    if (THREE.SRGBColorSpace) emiTex.colorSpace = THREE.SRGBColorSpace;

    return { diffTex, emiTex };
  }

  /**
   * Genera la textura para la faja negra/antracita mate con juntas verticales de paneles de aluminio
   */
  createDarkFasciaPanelTexture(repeatX = 6) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#222731');
    grad.addColorStop(0.12, '#181c24');
    grad.addColorStop(0.88, '#14171f');
    grad.addColorStop(1, '#0d1016');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 256);

    // Juntas verticales de paneles compuestos de aluminio (como en la foto de Binance)
    const panels = 8;
    const pw = 1024 / panels;
    for (let i = 0; i <= panels; i++) {
      const x = i * pw;
      ctx.fillStyle = '#080a0e';
      ctx.fillRect(x - 2, 0, 4, 256);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(x + 2, 0, 2, 256);
    }

    // Borde metálico superior e inferior
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, 1024, 6);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 250, 1024, 6);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(repeatX, 1);
    tex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * Construye el LOGO OFICIAL DE BINANCE EN RELIEVE 3D REAL (Isotipo Diamante 45° + Wordmark "BINANCE")
   * - Isotipo geométrico exacto a 45°:
   *   1 rombo central + 2 rombos laterales (izquierdo y derecho) + 2 chevrons en V (superior e inferior)
   * - Letras "BINANCE" en relieve corpóreo 3D con frente dorado #F3BA2F y canto lateral oscuro
   */
  buildBinance3DLogoAssembly(totalWidth = 34, depth = 0.72) {
    const group = new THREE.Group();

    const goldFaceMat = new THREE.MeshStandardMaterial({
      color: 0xf3ba2f,
      emissive: 0xf3ba2f,
      emissiveIntensity: 0.36,
      roughness: 0.22,
      metalness: 0.78
    });
    this.emissiveSignMaterials.push(goldFaceMat);

    const darkReturnMat = new THREE.MeshStandardMaterial({
      color: 0x8a640f,
      roughness: 0.4,
      metalness: 0.85
    });

    const scale = totalWidth / 34;

    // -------------------------------------------------------------------------
    // A. ISOTIPO DIAMANTE BINANCE EN GEOMETRÍA 3D PURA (rotado 45°)
    // -------------------------------------------------------------------------
    const isoGroup = new THREE.Group();
    isoGroup.position.set(-11.6 * scale, 0, 0);
    isoGroup.rotation.z = Math.PI / 4; // 45° exactos

    const S = 2.95 * scale; // Semilado del cuadrado antes de rotar 45° (diagonal total = 2 * S * sqrt(2) ≈ 8.34m)
    const t = 0.68 * scale; // Grosor de las barras y rombos
    const L = 1.66 * scale; // Longitud de brazo de los chevrons superior e inferior
    const ext = depth;

    const addIsoPart = (w, h, u, v) => {
      // Cuerpo 3D con bisel frontal dorado y canto bronce oscuro
      const backMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, ext * 0.75),
        darkReturnMat
      );
      backMesh.position.set(u, v, ext * 0.375);
      isoGroup.add(backMesh);

      const frontMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.98, h * 0.98, ext * 0.3),
        goldFaceMat
      );
      frontMesh.position.set(u, v, ext * 0.85);
      isoGroup.add(frontMesh);
    };

    // 1. Rombo central en (0, 0)
    addIsoPart(t, t, 0, 0);

    // 2. Rombo lateral izquierdo: esquina (-S, +S) apunta a (-X, 0) al rotar +45°
    addIsoPart(t, t, -S + t / 2, S - t / 2);

    // 3. Rombo lateral derecho: esquina (+S, -S) apunta a (+X, 0) al rotar +45°
    addIsoPart(t, t, S - t / 2, -S + t / 2);

    // 4. Chevron superior (esquina +S, +S apunta a +Y arriba al rotar +45°)
    addIsoPart(t, L, S - t / 2, S - L / 2);
    addIsoPart(L, t, S - L / 2, S - t / 2);

    // 5. Chevron inferior (esquina -S, -S apunta a -Y abajo al rotar +45°)
    addIsoPart(t, L, -S + t / 2, -S + L / 2);
    addIsoPart(L, t, -S + L / 2, -S + t / 2);

    group.add(isoGroup);

    // -------------------------------------------------------------------------
    // B. TIPOGRAFÍA CORPÓREA "BINANCE" EN RELIEVE 3D MULTICAPA (6 CAPAS EXTRUIDAS)
    // -------------------------------------------------------------------------
    const wordCanvas = document.createElement('canvas');
    wordCanvas.width = 2048;
    wordCanvas.height = 512;
    const ctx = wordCanvas.getContext('2d');
    ctx.clearRect(0, 0, 2048, 512);

    ctx.font = '900 355px "IBM Plex Sans", "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Sombra/reborde de extrusión para las capas traseras
    const sideCanvas = document.createElement('canvas');
    sideCanvas.width = 2048;
    sideCanvas.height = 512;
    const sCtx = sideCanvas.getContext('2d');
    sCtx.font = ctx.font;
    sCtx.textAlign = 'left';
    sCtx.textBaseline = 'middle';
    sCtx.fillStyle = '#926b12';
    sCtx.fillText('BINANCE', 48, 266);

    // Cara frontal amarillo oro oficial Binance (#F3BA2F)
    const grad = ctx.createLinearGradient(0, 80, 0, 440);
    grad.addColorStop(0, '#ffe07d');
    grad.addColorStop(0.35, '#f3ba2f');
    grad.addColorStop(0.85, '#e5a91f');
    grad.addColorStop(1, '#c48b11');
    ctx.fillStyle = grad;
    ctx.fillText('BINANCE', 48, 266);

    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fff3c4';
    ctx.strokeText('BINANCE', 48, 266);

    const maxAniso = this.maxAnisotropy || 8;
    const frontTex = new THREE.CanvasTexture(wordCanvas);
    frontTex.anisotropy = maxAniso;
    if (THREE.SRGBColorSpace) frontTex.colorSpace = THREE.SRGBColorSpace;

    const sideTex = new THREE.CanvasTexture(sideCanvas);
    sideTex.anisotropy = maxAniso;
    if (THREE.SRGBColorSpace) sideTex.colorSpace = THREE.SRGBColorSpace;

    const wordFrontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      emissiveMap: frontTex,
      emissive: new THREE.Color(0xf3ba2f),
      emissiveIntensity: 0.42,
      roughness: 0.22,
      metalness: 0.72,
      transparent: true,
      alphaTest: 0.08
    });
    this.emissiveSignMaterials.push(wordFrontMat);

    const wordSideMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      roughness: 0.45,
      metalness: 0.8,
      transparent: true,
      alphaTest: 0.08
    });

    const wordW = 24.5 * scale;
    const wordH = 6.125 * scale;
    const wordGeo = new THREE.PlaneGeometry(wordW, wordH);

    // Capas de relieve 3D para dar grosor físico real al verse en escorzo desde la calle
    const layers = 6;
    for (let i = 0; i < layers; i++) {
      const zOff = (i / layers) * (depth * 0.82) + 0.06;
      const slice = new THREE.Mesh(wordGeo, i === layers - 1 ? wordFrontMat : wordSideMat);
      slice.position.set(4.5 * scale, 0, zOff);
      group.add(slice);
    }

    return group;
  }

  /**
   * Construye el EDIFICIO CORPORATIVO REALISTA DE BINANCE (385 m) en (-560, 0, -920)
   * inspirado directamente en la fotografía de referencia:
   * 1. Lobby corporativo de doble altura (0–16 m) con cristal transparente de piso a techo,
   *    interior cálido iluminado (#ffdfa8), plafones LED cuadrados en el techo, mostrador de recepción,
   *    columnas interiores, escritorios de trading, vestíbulo de entrada sobresaliente y jardineras con arbustos.
   * 2. Marquesina / Faja corporativa en negro carbón mate (16–25.5 m) con paneles compuestos y el
   *    Logo Oficial de Binance (Isotipo Diamante 45° + "BINANCE" en #F3BA2F) en relieve 3D real.
   * 3. Torre de oficinas de muro cortina reflectante azul-acero (25.5–385 m) con parteluces 3D (InstancedMesh),
   *    plafones LED interiores visibles a través del cristal y corona monumental con el logo 3D de Binance.
   */
  buildRealisticBinanceTower(campusGroup) {
    const bx = -560;
    const bz = -920;
    const hTotal = 385;

    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);
    bGroup.userData = { stageId: 'edificio-binance' };

    const markPickable = (obj) => {
      obj.userData = { ...(obj.userData || {}), stageId: 'edificio-binance' };
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData = { ...(child.userData || {}), stageId: 'edificio-binance' };
        }
      });
    };

    // Materiales arquitectónicos dedicados para el Edificio Binance
    const blackMullionMat = new THREE.MeshStandardMaterial({
      color: 0x11151c,
      roughness: 0.28,
      metalness: 0.88
    });

    const silverTrimMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.2,
      metalness: 0.92
    });

    const fasciaTex = this.createDarkFasciaPanelTexture(6);
    const charcoalFasciaMat = new THREE.MeshStandardMaterial({
      map: fasciaTex,
      color: 0x1b2029,
      roughness: 0.42,
      metalness: 0.65
    });

    const warmFloorMat = new THREE.MeshStandardMaterial({
      color: 0xd6c5a9,
      roughness: 0.18,
      metalness: 0.15
    });

    const warmInteriorWallMat = new THREE.MeshStandardMaterial({
      color: 0xf5e3c3,
      emissive: 0xffd28a,
      emissiveIntensity: 0.45,
      roughness: 0.4,
      metalness: 0.1
    });

    const warmCeilingCofferMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e7,
      emissive: 0xffdf9e,
      emissiveIntensity: 0.95,
      roughness: 0.15,
      metalness: 0.05
    });

    const lobbyClearGlassMat = new THREE.MeshStandardMaterial({
      color: 0xa8c7df,
      roughness: 0.06,
      metalness: 0.25,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });

    const planterStoneMat = new THREE.MeshStandardMaterial({
      color: 0x1e242d,
      roughness: 0.75,
      metalness: 0.15
    });

    const hedgeGreenMat = new THREE.MeshStandardMaterial({
      color: 0x2d5a27,
      roughness: 0.85,
      metalness: 0.05
    });

    // -------------------------------------------------------------------------
    // 1. EXPLANADA DE ACCESO, ACERA EJECUTIVA Y JARDINERAS DE PIEDRA CON ARBUSTOS
    // -------------------------------------------------------------------------
    const plazaBase = new THREE.Mesh(
      new THREE.BoxGeometry(118, 0.7, 118),
      this.materials.travertinePlaza
    );
    plazaBase.position.set(0, 0.35, 6);
    plazaBase.receiveShadow = true;
    bGroup.add(plazaBase);

    // Jardineras bajas con setos verdes frente a la fachada sur (como en la esquina inferior derecha de la foto)
    [-27, 27].forEach((px) => {
      const planterBox = new THREE.Mesh(
        new THREE.BoxGeometry(26, 1.35, 4.4),
        planterStoneMat
      );
      planterBox.position.set(px, 1.0, 50.5);
      planterBox.castShadow = true;
      planterBox.receiveShadow = true;
      bGroup.add(planterBox);

      const hedge = new THREE.Mesh(
        new THREE.BoxGeometry(24.6, 1.45, 3.4),
        hedgeGreenMat
      );
      hedge.position.set(px, 2.1, 50.5);
      hedge.castShadow = true;
      bGroup.add(hedge);
    });

    // -------------------------------------------------------------------------
    // 2. PODIO DE DOBLE ALTURA (0–16 m): LOBBY TRANSPARENTE ILUMINADO EN CÁLIDO
    // -------------------------------------------------------------------------
    const podiumW = 86;
    const podiumD = 84;
    const lobbyH = 16.0;

    // Piso interior de mármol cálido pulido
    const lobbyFloor = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW - 1.2, 0.6, podiumD - 1.2),
      warmFloorMat
    );
    lobbyFloor.position.set(0, 0.6, 0);
    lobbyFloor.receiveShadow = true;
    bGroup.add(lobbyFloor);

    // Núcleo interior iluminado cálido (pared de fondo del lobby y oficinas de planta baja)
    const lobbyCore = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW - 14, lobbyH - 0.8, podiumD - 18),
      warmInteriorWallMat
    );
    lobbyCore.position.set(0, lobbyH / 2, -3);
    bGroup.add(lobbyCore);

    // Mostrador principal de recepción en el lobby + muro corporativo interior con emblema Binance
    const receptionDesk = new THREE.Mesh(
      new THREE.BoxGeometry(22, 1.4, 3.2),
      charcoalFasciaMat
    );
    receptionDesk.position.set(0, 1.5, 29);
    bGroup.add(receptionDesk);

    const deskGoldStrip = new THREE.Mesh(
      new THREE.BoxGeometry(22.2, 0.28, 3.3),
      this.materials.goldTrim
    );
    deskGoldStrip.position.set(0, 2.15, 29);
    bGroup.add(deskGoldStrip);

    // Gran panel luminoso cálido detrás de la recepción (visible a través de los cristales de planta baja)
    const backdropWall = new THREE.Mesh(
      new THREE.BoxGeometry(34, 8.5, 1.2),
      warmCeilingCofferMat
    );
    backdropWall.position.set(0, 6.2, 22.5);
    bGroup.add(backdropWall);

    // Islas de escritorios y estaciones de trabajo en el lobby (izquierda y derecha)
    [-24, -14, 14, 24].forEach((dx) => {
      const deskIsland = new THREE.Mesh(
        new THREE.BoxGeometry(6.5, 1.05, 4.2),
        blackMullionMat
      );
      deskIsland.position.set(dx, 1.2, 33.5);
      bGroup.add(deskIsland);

      // Pantallas encendidas sobre los escritorios
      const monitorBar = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.9, 0.25),
        warmCeilingCofferMat
      );
      monitorBar.position.set(dx, 2.15, 33.5);
      bGroup.add(monitorBar);
    });

    // Columnas estructurales interiores oscuras detrás de la fachada de cristal
    for (let cx = -32; cx <= 32; cx += 16) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.75, lobbyH - 0.6, 12),
        blackMullionMat
      );
      col.position.set(cx, lobbyH / 2, 37.5);
      bGroup.add(col);
    }

    // Plafones luminosos rectangulares en el techo del lobby (visibles desde la calle mirando hacia arriba)
    const cofferGeo = new THREE.BoxGeometry(6.8, 0.28, 4.2);
    for (let cx = -32; cx <= 32; cx += 10.6) {
      for (let cz = 26; cz <= 39; cz += 6.2) {
        const coffer = new THREE.Mesh(cofferGeo, warmCeilingCofferMat);
        coffer.position.set(cx, lobbyH - 0.45, cz);
        bGroup.add(coffer);
      }
    }

    // Cristales transparentes de doble altura en las 4 caras del lobby
    const southLobbyGlass = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW, lobbyH, 0.35),
      lobbyClearGlassMat
    );
    southLobbyGlass.position.set(0, lobbyH / 2, podiumD / 2);
    bGroup.add(southLobbyGlass);

    const eastWestLobbyGlassGeo = new THREE.BoxGeometry(0.35, lobbyH, podiumD);
    [-podiumW / 2, podiumW / 2].forEach((xSide) => {
      const sideGlass = new THREE.Mesh(eastWestLobbyGlassGeo, lobbyClearGlassMat);
      sideGlass.position.set(xSide, lobbyH / 2, 0);
      bGroup.add(sideGlass);
    });

    // Carpintería de aluminio negro del lobby (10 vanos en fachada sur + travesaño intermedio a 5.2 m y 10.8 m)
    const lobbyBays = 10;
    const bayStep = podiumW / lobbyBays;
    for (let i = 0; i <= lobbyBays; i++) {
      const mx = -podiumW / 2 + i * bayStep;
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, lobbyH, 0.65),
        blackMullionMat
      );
      mullion.position.set(mx, lobbyH / 2, podiumD / 2 + 0.12);
      bGroup.add(mullion);
    }
    [5.4, 11.2].forEach((ty) => {
      const transom = new THREE.Mesh(
        new THREE.BoxGeometry(podiumW + 0.4, 0.36, 0.68),
        blackMullionMat
      );
      transom.position.set(0, ty, podiumD / 2 + 0.14);
      bGroup.add(transom);
    });

    // Vestíbulo central de entrada de cristal sobresaliente (puertas dobles con marco negro y dintel plateado)
    const vestibuleW = 14.5;
    const vestibuleH = 6.2;
    const vestibuleD = 3.6;
    const vestZ = podiumD / 2 + vestibuleD / 2;

    const vestGlass = new THREE.Mesh(
      new THREE.BoxGeometry(vestibuleW, vestibuleH, vestibuleD),
      lobbyClearGlassMat
    );
    vestGlass.position.set(0, vestibuleH / 2 + 0.3, vestZ);
    bGroup.add(vestGlass);

    // Marco superior plateado/acero del vestíbulo de entrada (idéntico al portal de entrada en la foto)
    const vestCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(vestibuleW + 0.8, 0.65, vestibuleD + 0.6),
      silverTrimMat
    );
    vestCanopy.position.set(0, vestibuleH + 0.5, vestZ);
    bGroup.add(vestCanopy);

    // Columnas y marcos de las puertas dobles de entrada
    [-vestibuleW / 2, -2.4, 0, 2.4, vestibuleW / 2].forEach((vx) => {
      const doorFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, vestibuleH, 0.45),
        blackMullionMat
      );
      doorFrame.position.set(vx, vestibuleH / 2 + 0.3, podiumD / 2 + vestibuleD);
      bGroup.add(doorFrame);
    });

    // -------------------------------------------------------------------------
    // 3. FAJA CORPORATIVA / MARQUESINA ANTRACITA MATE (16–25.5 m) + LOGO 3D BINANCE
    // -------------------------------------------------------------------------
    const fasciaH = 9.6;
    const fasciaY = lobbyH + fasciaH / 2; // 20.8 m
    const fasciaW = podiumW + 2.8;
    const fasciaD = podiumD + 2.8;

    const fasciaBox = new THREE.Mesh(
      new THREE.BoxGeometry(fasciaW, fasciaH, fasciaD),
      charcoalFasciaMat
    );
    fasciaBox.position.set(0, fasciaY, 0);
    fasciaBox.castShadow = true;
    fasciaBox.receiveShadow = true;
    bGroup.add(fasciaBox);

    // Cornisa metálica plateada superior e inferior de la marquesina
    [lobbyH + 0.2, lobbyH + fasciaH - 0.2].forEach((trimY) => {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(fasciaW + 0.5, 0.42, fasciaD + 0.5),
        silverTrimMat
      );
      trim.position.set(0, trimY, 0);
      bGroup.add(trim);
    });

    // LOGO OFICIAL 3D "❖ BINANCE" EN LA MARQUESINA DE ENTRADA (cara sur, justo encima del lobby)
    const podiumLogo3D = this.buildBinance3DLogoAssembly(44, 0.85);
    podiumLogo3D.position.set(0, fasciaY + 0.15, fasciaD / 2 + 0.08);
    bGroup.add(podiumLogo3D);

    // Logo también en la cara este (que da hacia el eje norte-sur y la plaza)
    const eastPodiumLogo3D = this.buildBinance3DLogoAssembly(36, 0.7);
    eastPodiumLogo3D.rotation.y = Math.PI / 2;
    eastPodiumLogo3D.position.set(fasciaW / 2 + 0.08, fasciaY + 0.15, 0);
    bGroup.add(eastPodiumLogo3D);

    // -------------------------------------------------------------------------
    // 4. CUERPO DE LA TORRE DE OFICINAS DE MURO CORTINA (25.5–385 m)
    // -------------------------------------------------------------------------
    const { diffTex: cwDiffLow, emiTex: cwEmiLow } = this.createBinanceOfficeCurtainWallTextures(3, 14);
    const { diffTex: cwDiffMid, emiTex: cwEmiMid } = this.createBinanceOfficeCurtainWallTextures(3, 11);
    const { diffTex: cwDiffTop, emiTex: cwEmiTop } = this.createBinanceOfficeCurtainWallTextures(2, 8);

    const createCurtainWallMat = (diffTex, emiTex) => {
      const mat = new THREE.MeshStandardMaterial({
        map: diffTex,
        emissiveMap: emiTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.72,
        roughness: 0.09,
        metalness: 0.84,
        envMapIntensity: 1.35
      });
      this.emissiveSignMaterials.push(mat);
      return mat;
    };

    const cwMatLow = createCurtainWallMat(cwDiffLow, cwEmiLow);
    const cwMatMid = createCurtainWallMat(cwDiffMid, cwEmiMid);
    const cwMatTop = createCurtainWallMat(cwDiffTop, cwEmiTop);

    // Tramo 1 de oficinas (25.6 m a 178 m) — justo encima de la marquesina con el logo Binance
    const t1Bottom = lobbyH + fasciaH; // 25.6 m
    const t1H = 152.4;
    const t1W = 82;
    const t1D = 78;
    const tier1Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(t1W, t1H, t1D),
      cwMatLow
    );
    tier1Mesh.position.set(0, t1Bottom + t1H / 2, -1.0);
    tier1Mesh.castShadow = true;
    tier1Mesh.receiveShadow = true;
    bGroup.add(tier1Mesh);

    // Parteluces verticales 3D e impostas horizontales en el tramo 1 (InstancedMesh para 60 FPS en RTX 3050)
    const mullionCols = 11;
    const floorRowsT1 = 18;
    const vMullionGeo = new THREE.BoxGeometry(0.38, t1H, 0.55);
    const vMullionInst = new THREE.InstancedMesh(vMullionGeo, blackMullionMat, (mullionCols + 1) * 2);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let c = 0; c <= mullionCols; c++) {
      const mx = -t1W / 2 + (c / mullionCols) * t1W;
      // Fachada sur
      dummy.position.set(mx, t1Bottom + t1H / 2, -1.0 + t1D / 2 + 0.15);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      vMullionInst.setMatrixAt(idx++, dummy.matrix);
      // Fachada norte
      dummy.position.set(mx, t1Bottom + t1H / 2, -1.0 - t1D / 2 - 0.15);
      dummy.updateMatrix();
      vMullionInst.setMatrixAt(idx++, dummy.matrix);
    }
    vMullionInst.instanceMatrix.needsUpdate = true;
    bGroup.add(vMullionInst);

    // Perfiles horizontales plateados de entrepiso en la fachada sur y laterales (como en la foto de Binance)
    const hLedgeGeo = new THREE.BoxGeometry(t1W + 0.7, 0.28, t1D + 0.7);
    const hLedgeInst = new THREE.InstancedMesh(hLedgeGeo, silverTrimMat, floorRowsT1);
    for (let r = 0; r < floorRowsT1; r++) {
      const ly = t1Bottom + 8.4 * (r + 1);
      dummy.position.set(0, ly, -1.0);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      hLedgeInst.setMatrixAt(r, dummy.matrix);
    }
    hLedgeInst.instanceMatrix.needsUpdate = true;
    bGroup.add(hLedgeInst);

    // Sky-Lobby / Terraza técnica intermedia (178 m a 184 m)
    const skyBelt1 = new THREE.Mesh(
      new THREE.BoxGeometry(t1W + 1.8, 6.0, t1D + 1.8),
      charcoalFasciaMat
    );
    skyBelt1.position.set(0, 181.0, -1.0);
    bGroup.add(skyBelt1);

    // Tramo 2 de oficinas con retranqueo arquitectónico (184 m a 298 m)
    const t2Bottom = 184.0;
    const t2H = 114.0;
    const t2W = 72;
    const t2D = 68;
    const tier2Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(t2W, t2H, t2D),
      cwMatMid
    );
    tier2Mesh.position.set(0, t2Bottom + t2H / 2, -1.0);
    tier2Mesh.castShadow = true;
    tier2Mesh.receiveShadow = true;
    bGroup.add(tier2Mesh);

    const skyBelt2 = new THREE.Mesh(
      new THREE.BoxGeometry(t2W + 1.6, 5.0, t2D + 1.6),
      charcoalFasciaMat
    );
    skyBelt2.position.set(0, 300.5, -1.0);
    bGroup.add(skyBelt2);

    // Tramo 3 superior de oficinas (303 m a 358 m)
    const t3Bottom = 303.0;
    const t3H = 55.0;
    const t3W = 64;
    const t3D = 60;
    const tier3Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(t3W, t3H, t3D),
      cwMatTop
    );
    tier3Mesh.position.set(0, t3Bottom + t3H / 2, -1.0);
    tier3Mesh.castShadow = true;
    tier3Mesh.receiveShadow = true;
    bGroup.add(tier3Mesh);

    // -------------------------------------------------------------------------
    // 5. CORONA EJECUTIVA MONUMENTAL (358–385 m) CON LOGO 3D BINANCE Y BALIZA
    // -------------------------------------------------------------------------
    const crownH = 22.0;
    const crownY = 358.0 + crownH / 2; // 369 m
    const crownBox = new THREE.Mesh(
      new THREE.BoxGeometry(t3W + 2.0, crownH, t3D + 2.0),
      charcoalFasciaMat
    );
    crownBox.position.set(0, crownY, -1.0);
    crownBox.castShadow = true;
    bGroup.add(crownBox);

    // Molduras doradas/plateadas de coronamiento
    [358.2, 379.8].forEach((cy) => {
      const crownTrim = new THREE.Mesh(
        new THREE.BoxGeometry(t3W + 3.0, 0.8, t3D + 3.0),
        this.materials.goldTrim
      );
      crownTrim.position.set(0, cy, -1.0);
      bGroup.add(crownTrim);
    });

    // Remate de cubierta y aguja de telecomunicaciones hasta 385 m (+ aguja)
    const roofPenthouse = new THREE.Mesh(
      new THREE.BoxGeometry(t3W - 10, 5.0, t3D - 10),
      blackMullionMat
    );
    roofPenthouse.position.set(0, 382.5, -1.0);
    bGroup.add(roofPenthouse);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 3.2, 42, 12),
      this.materials.goldTrim
    );
    spire.position.set(0, hTotal + 21, -1.0);
    bGroup.add(spire);

    // Logo 3D monumental "❖ BINANCE" en la corona superior (visible desde toda la Herradura de Distritos)
    const crownLogoSouth = this.buildBinance3DLogoAssembly(54, 1.1);
    crownLogoSouth.position.set(0, crownY, -1.0 + (t3D + 2.0) / 2 + 0.2);
    bGroup.add(crownLogoSouth);

    const crownLogoNorth = this.buildBinance3DLogoAssembly(54, 1.1);
    crownLogoNorth.rotation.y = Math.PI;
    crownLogoNorth.position.set(0, crownY, -1.0 - (t3D + 2.0) / 2 - 0.2);
    bGroup.add(crownLogoNorth);

    // -------------------------------------------------------------------------
    // 6. REGISTRO INTERACTIVO Y SILUETA DE SELECCIÓN
    // -------------------------------------------------------------------------
    markPickable(bGroup);
    this.pickableMeshes.push(
      fasciaBox,
      tier1Mesh,
      tier2Mesh,
      tier3Mesh,
      crownBox,
      southLobbyGlass
    );

    // Halo de selección en la base y corona cuando se selecciona el Edificio Binance
    const highlightGroup = new THREE.Group();
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xf3ba2f,
      transparent: true,
      opacity: 0.95
    });
    const baseOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(fasciaW + 1.2, lobbyH + fasciaH + 0.6, fasciaD + 1.2)),
      edgeMat
    );
    baseOutline.position.set(0, (lobbyH + fasciaH) / 2, 0);
    highlightGroup.add(baseOutline);

    const towerOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(t1W + 1.2, t1H + 0.6, t1D + 1.2)),
      edgeMat
    );
    towerOutline.position.set(0, t1Bottom + t1H / 2, -1.0);
    highlightGroup.add(towerOutline);

    highlightGroup.visible = false;
    bGroup.add(highlightGroup);
    this.stageHighlightGroups.set('edificio-binance', highlightGroup);

    campusGroup.add(bGroup);
  }

  /**
   * Genera la textura de piedra arenisca/travertino cálido para el marco monumental de Anthropic
   */
  createSandstoneMarqueeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1024, 512);
    grad.addColorStop(0, '#dfcfb3');
    grad.addColorStop(0.35, '#cfbe9f');
    grad.addColorStop(0.7, '#d6c6a8');
    grad.addColorStop(1, '#c2b08f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Estrías y granulado de cantería
    for (let y = 0; y < 512; y += 4) {
      const alpha = 0.03 + Math.random() * 0.05;
      ctx.fillStyle = `rgba(120, 95, 65, ${alpha})`;
      ctx.fillRect(0, y, 1024, 2);
    }

    // Juntas de sillería de piedra (bloques de fachada)
    ctx.strokeStyle = 'rgba(75, 55, 35, 0.45)';
    ctx.lineWidth = 3;
    [128, 256, 384].forEach((hy) => {
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(1024, hy);
      ctx.stroke();
    });
    [256, 512, 768].forEach((vx) => {
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, 512);
      ctx.stroke();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * Construye el LOGO MONUMENTAL DE ANTHROPIC EN RELIEVE 3D REAL (con marco de piedra arenisca y placa cepillada)
   * inspirado directamente en la fotografía de referencia:
   * - Marco arquitectónico de piedra arenisca beige (#cfbe9f)
   * - Placa central encastrada de aluminio cepillado (#e2e8f0)
   * - Letras corpóreas 3D en carbón mate con la emblemática barra invertida en la 'I': ANTHROP\C
   */
  buildAnthropic3DLogoAssembly(totalWidth = 38, depth = 0.85) {
    const group = new THREE.Group();
    const scale = totalWidth / 38;

    const stoneTex = this.createSandstoneMarqueeTexture();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0xdfcfb3,
      roughness: 0.65,
      metalness: 0.12
    });

    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.22,
      metalness: 0.88
    });

    const darkCharcoalFaceMat = new THREE.MeshStandardMaterial({
      color: 0x14171d,
      roughness: 0.35,
      metalness: 0.65
    });

    const darkReturnMat = new THREE.MeshStandardMaterial({
      color: 0x090b0e,
      roughness: 0.5,
      metalness: 0.85
    });

    // 1. Marco exterior de piedra arenisca (bloque arquitectónico de fachada)
    const frameW = 38 * scale;
    const frameH = 22 * scale;
    const frameMesh = new THREE.Mesh(
      new THREE.BoxGeometry(frameW, frameH, depth),
      stoneMat
    );
    frameMesh.castShadow = true;
    frameMesh.receiveShadow = true;
    group.add(frameMesh);

    // Bisel saliente del marco
    const trimMesh = new THREE.Mesh(
      new THREE.BoxGeometry(frameW + 0.6, frameH + 0.6, depth * 0.4),
      stoneMat
    );
    trimMesh.position.z = -depth * 0.25;
    group.add(trimMesh);

    // 2. Placa central encastrada de aluminio cepillado (fondo donde se montan las letras)
    const plateW = 31 * scale;
    const plateH = 16.5 * scale;
    const plateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(plateW, plateH, 0.2),
      brushedSilverMat
    );
    plateMesh.position.set(0, 0, depth / 2 + 0.08);
    group.add(plateMesh);

    // 3. Tipografía corpórea 3D "ANTHROP\C" en relieve (con su barra invertida distintiva)
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 2048;
    textCanvas.height = 512;
    const ctx = textCanvas.getContext('2d');
    ctx.clearRect(0, 0, 2048, 512);

    ctx.font = '900 295px "IBM Plex Sans", "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#14171d';
    // Tipografía oficial con barra invertida característica en la I
    ctx.fillText('ANTHROP\\C', 1024, 266);

    const sideCanvas = document.createElement('canvas');
    sideCanvas.width = 2048;
    sideCanvas.height = 512;
    const sCtx = sideCanvas.getContext('2d');
    sCtx.font = ctx.font;
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillStyle = '#080a0e';
    sCtx.fillText('ANTHROP\\C', 1024, 266);

    const maxAniso = this.maxAnisotropy || 8;
    const frontTex = new THREE.CanvasTexture(textCanvas);
    frontTex.anisotropy = maxAniso;
    if (THREE.SRGBColorSpace) frontTex.colorSpace = THREE.SRGBColorSpace;

    const sideTex = new THREE.CanvasTexture(sideCanvas);
    sideTex.anisotropy = maxAniso;
    if (THREE.SRGBColorSpace) sideTex.colorSpace = THREE.SRGBColorSpace;

    const textFrontMat = new THREE.MeshStandardMaterial({
      map: frontTex,
      roughness: 0.32,
      metalness: 0.65,
      transparent: true,
      alphaTest: 0.1
    });

    const textSideMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      roughness: 0.55,
      metalness: 0.8,
      transparent: true,
      alphaTest: 0.1
    });

    // 5 capas de relieve 3D para dar grosor físico real al verse en perspectiva angular desde la calle
    const wordGeo = new THREE.PlaneGeometry(plateW * 0.94, plateH * 0.58);
    const layers = 5;
    for (let i = 0; i < layers; i++) {
      const zOff = depth / 2 + 0.19 + (i / layers) * 0.38;
      const slice = new THREE.Mesh(wordGeo, i === layers - 1 ? textFrontMat : textSideMat);
      slice.position.set(0, 0, zOff);
      group.add(slice);
    }

    return group;
  }

  /**
   * Genera la textura de lamas horizontales / fachada acanalada (louvers) en gris pizarra oscuro para OpenAI
   */
  createFlutedLouversTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#181e26';
    ctx.fillRect(0, 0, 1024, 256);

    // Lamas horizontales de aluminio extruido cada 8px (como en la foto de OpenAI)
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = '#0e1217';
      ctx.fillRect(0, y, 1024, 2);
      ctx.fillStyle = '#262f3c';
      ctx.fillRect(0, y + 2, 1024, 4);
      ctx.fillStyle = '#425166';
      ctx.fillRect(0, y + 6, 1024, 2);
    }

    // Perfiles verticales de junta cada 256px
    for (let x = 0; x <= 1024; x += 256) {
      ctx.fillStyle = '#090c0f';
      ctx.fillRect(x - 2, 0, 4, 256);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x + 2, 0, 2, 256);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(4, 1);
    tex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * Construye el LOGO OFICIAL DE OPENAI EN RELIEVE 3D REAL (Isotipo Nudo/Flor espiral + Wordmark "OpenAI")
   * inspirado directamente en la fotografía de referencia:
   * - Marquesina acanalada horizontal en gris pizarra oscuro (#181e26)
   * - Isotipo de espiral/nudo continuo de OpenAI en 3D blanco puro con suave brillo emisivo
   * - Tipografía corpórea OpenAI en 3D blanco puro en relieve
   */
  buildOpenAI3DLogoAssembly(totalWidth = 40, depth = 0.85) {
    const group = new THREE.Group();
    const scale = totalWidth / 40;

    const flutedTex = this.createFlutedLouversTexture();
    const flutedMat = new THREE.MeshStandardMaterial({
      map: flutedTex,
      color: 0x1f2733,
      roughness: 0.42,
      metalness: 0.68
    });

    const whiteEmissiveMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.42,
      roughness: 0.18,
      metalness: 0.35
    });
    this.emissiveSignMaterials.push(whiteEmissiveMat);

    const darkReturnMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.45,
      metalness: 0.8
    });

    // 1. Marquesina horizontal acanalada (louver panel)
    const fasciaW = 40 * scale;
    const fasciaH = 17 * scale;
    const fasciaMesh = new THREE.Mesh(
      new THREE.BoxGeometry(fasciaW, fasciaH, depth),
      flutedMat
    );
    fasciaMesh.castShadow = true;
    fasciaMesh.receiveShadow = true;
    group.add(fasciaMesh);

    // Marco perimetral de hormigón/aluminio arquitectónico
    const borderMesh = new THREE.Mesh(
      new THREE.BoxGeometry(fasciaW + 0.6, fasciaH + 0.6, depth * 0.35),
      this.materials.darkTitanium
    );
    borderMesh.position.z = -depth * 0.25;
    group.add(borderMesh);

    // 2. Isotipo Roseta / Nudo de OpenAI en relieve 3D puro
    const isoCanvas = document.createElement('canvas');
    isoCanvas.width = 1024;
    isoCanvas.height = 1024;
    const iCtx = isoCanvas.getContext('2d');
    iCtx.clearRect(0, 0, 1024, 1024);

    // Dibujo geométrico del nudo OpenAI de 6 lazos continuos
    iCtx.translate(512, 512);
    iCtx.strokeStyle = '#ffffff';
    iCtx.lineWidth = 68;
    iCtx.lineCap = 'round';
    iCtx.lineJoin = 'round';

    for (let p = 0; p < 6; p++) {
      iCtx.save();
      iCtx.rotate((p * Math.PI) / 3);
      iCtx.beginPath();
      iCtx.moveTo(0, -90);
      iCtx.lineTo(0, -260);
      iCtx.arc(95, -260, 95, Math.PI, 0, false);
      iCtx.lineTo(190, -110);
      iCtx.stroke();
      iCtx.restore();
    }

    const isoTex = new THREE.CanvasTexture(isoCanvas);
    isoTex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) isoTex.colorSpace = THREE.SRGBColorSpace;

    const isoMat = new THREE.MeshStandardMaterial({
      map: isoTex,
      emissiveMap: isoTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      alphaTest: 0.12
    });
    this.emissiveSignMaterials.push(isoMat);

    const isoSize = 12.0 * scale;
    const isoGeo = new THREE.PlaneGeometry(isoSize, isoSize);
    for (let i = 0; i < 5; i++) {
      const zOff = depth / 2 + 0.08 + (i / 5) * 0.45;
      const isoSlice = new THREE.Mesh(isoGeo, isoMat);
      isoSlice.position.set(-11.2 * scale, 0, zOff);
      group.add(isoSlice);
    }

    // 3. Tipografía corpórea 3D "OpenAI"
    const wordCanvas = document.createElement('canvas');
    wordCanvas.width = 2048;
    wordCanvas.height = 512;
    const wCtx = wordCanvas.getContext('2d');
    wCtx.clearRect(0, 0, 2048, 512);

    wCtx.font = '900 375px "IBM Plex Sans", "Montserrat", "Arial Black", sans-serif';
    wCtx.textAlign = 'left';
    wCtx.textBaseline = 'middle';
    wCtx.fillStyle = '#ffffff';
    wCtx.fillText('OpenAI', 48, 266);

    const wordTex = new THREE.CanvasTexture(wordCanvas);
    wordTex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) wordTex.colorSpace = THREE.SRGBColorSpace;

    const wordMat = new THREE.MeshStandardMaterial({
      map: wordTex,
      emissiveMap: wordTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      alphaTest: 0.12
    });
    this.emissiveSignMaterials.push(wordMat);

    const wordW = 23.5 * scale;
    const wordH = 5.875 * scale;
    const wordGeo = new THREE.PlaneGeometry(wordW, wordH);
    for (let i = 0; i < 5; i++) {
      const zOff = depth / 2 + 0.08 + (i / 5) * 0.45;
      const wordSlice = new THREE.Mesh(wordGeo, wordMat);
      wordSlice.position.set(6.4 * scale, 0, zOff);
      group.add(wordSlice);
    }

    return group;
  }

  /**
   * Construye el LOGO MONUMENTAL DE GOOGLE EN RELIEVE 3D
   */
  buildGoogle3DLogoAssembly(totalWidth = 38, depth = 0.85) {
    const group = new THREE.Group();
    const scale = totalWidth / 38;

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x111622,
      roughness: 0.35,
      metalness: 0.75
    });

    const fasciaW = 38 * scale;
    const fasciaH = 16 * scale;
    const fasciaMesh = new THREE.Mesh(
      new THREE.BoxGeometry(fasciaW, fasciaH, depth),
      darkMat
    );
    group.add(fasciaMesh);

    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 2048, 512);

    ctx.font = '900 360px "IBM Plex Sans", "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Colores de Google: G(azul) o(rojo) o(amarillo) g(azul) l(verde) e(rojo)
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Google', 1024, 266);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;

    const textMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.42,
      roughness: 0.2,
      metalness: 0.4,
      transparent: true,
      alphaTest: 0.12
    });
    this.emissiveSignMaterials.push(textMat);

    const wordGeo = new THREE.PlaneGeometry(28 * scale, 7 * scale);
    for (let i = 0; i < 5; i++) {
      const zOff = depth / 2 + 0.08 + (i / 5) * 0.4;
      const slice = new THREE.Mesh(wordGeo, textMat);
      slice.position.set(0, 0, zOff);
      group.add(slice);
    }

    return group;
  }

  /**
   * Genera el medallón circular de alta resolución para el Gran Globo Aerostático de IA
   * (CLAUDE, CHATGPT, GEMINI) con sus respectivos isotipos oficiales
   */
  createAIGlobeBadgeTexture({ modelName, subtitle, brandHex, logoType }) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 1024, 1024);

    // Fondo circular tecnológico translúcido
    ctx.save();
    ctx.beginPath();
    ctx.arc(512, 512, 470, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0d14';
    ctx.fill();

    ctx.lineWidth = 14;
    ctx.strokeStyle = brandHex;
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.setLineDash([16, 12]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.stroke();
    ctx.setLineDash([]);

    // Título superior del medallón
    ctx.font = '700 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = brandHex;
    ctx.fillText(`${modelName.toUpperCase()} · ADVANCED AI FOUNDRY`, 512, 160);

    // ISOTIPO SEGÚN MODELO
    const cy = 450;
    if (logoType === 'claude') {
      // Isotipo Claude / Anthropic: Asterisco solar de 8 puntas con extremos redondeados
      ctx.fillStyle = '#fff4eb';
      ctx.strokeStyle = '#fff4eb';
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';

      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(512, cy);
        ctx.lineTo(512 + Math.cos(ang) * 145, cy + Math.sin(ang) * 145);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(512, cy, 48, 0, Math.PI * 2);
      ctx.fillStyle = brandHex;
      ctx.fill();
      ctx.fillStyle = '#fff4eb';
      ctx.beginPath();
      ctx.arc(512, cy, 28, 0, Math.PI * 2);
      ctx.fill();
    } else if (logoType === 'chatgpt') {
      // Isotipo OpenAI / ChatGPT: Nudo / espiral de 6 lazos en blanco puro
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.save();
      ctx.translate(512, cy);
      for (let p = 0; p < 6; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -38);
        ctx.lineTo(0, -115);
        ctx.arc(42, -115, 42, Math.PI, 0, false);
        ctx.lineTo(84, -48);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    } else if (logoType === 'gemini') {
      // Isotipo Gemini / Google: Estrella cuádruple centelleante (astroid 4 puntas)
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      const rOuter = 160;
      const rInner = 28;
      ctx.moveTo(512, cy - rOuter);
      ctx.quadraticCurveTo(512, cy, 512 + rOuter, cy);
      ctx.quadraticCurveTo(512, cy, 512, cy + rOuter);
      ctx.quadraticCurveTo(512, cy, 512 - rOuter, cy);
      ctx.quadraticCurveTo(512, cy, 512, cy - rOuter);
      ctx.closePath();
      ctx.fill();
    }

    // Nombre grande del modelo (CLAUDE / ChatGPT / GEMINI)
    ctx.font = '900 135px "IBM Plex Sans", "Montserrat", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(modelName, 512, 690);

    // Subtítulo inferior
    ctx.font = '700 28px monospace';
    ctx.fillStyle = brandHex;
    ctx.fillText(subtitle, 512, 770);

    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * Construye el GRAN GLOBO FLOTANTE DE IA ("Globo grande sobre la edificación")
   * que sobrevuela la corona del rascacielos indicando el modelo con el que opera:
   * - Esfera aerostática luminosa de 24 m de diámetro con atmósfera suave
   * - Medallones heráldicos en las caras Sur y Norte con el isotipo y nombre del modelo
   * - Anillos orbitales / giroscópicos con rotación continua en tiempo real
   * - Cables tensores de anclaje de carbono anclados a la cubierta y pilar de energía
   * - Animación de oscilación vertical ("respiración / flotación") y giro continuo
   */
  buildFloatingAIModelGlobe({
    modelName,
    subtitle,
    brandHex,
    logoType,
    positionY = 414,
    globeRadius = 14
  }) {
    const globeGroup = new THREE.Group();
    globeGroup.position.set(0, positionY, 0);

    // 1. Esfera aerostática central luminosa
    const sphereGeo = new THREE.SphereGeometry(globeRadius, 36, 24);
    const globeMat = new THREE.MeshStandardMaterial({
      color: brandHex,
      emissive: brandHex,
      emissiveIntensity: 0.62,
      roughness: 0.22,
      metalness: 0.42
    });
    this.emissiveSignMaterials.push(globeMat);

    const globeSphere = new THREE.Mesh(sphereGeo, globeMat);
    globeGroup.add(globeSphere);

    // Aura atmosférica exterior translúcida
    const auraGeo = new THREE.SphereGeometry(globeRadius * 1.06, 24, 16);
    const auraMat = new THREE.MeshBasicMaterial({
      color: brandHex,
      transparent: true,
      opacity: 0.22,
      side: THREE.BackSide
    });
    const auraSphere = new THREE.Mesh(auraGeo, auraMat);
    globeGroup.add(auraSphere);

    // 2. Medallones frontales y traseros (caras Sur y Norte) con el isotipo oficial del modelo
    const badgeTex = this.createAIGlobeBadgeTexture({
      modelName,
      subtitle,
      brandHex,
      logoType
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      map: badgeTex,
      emissiveMap: badgeTex,
      emissive: new THREE.Color(brandHex),
      emissiveIntensity: 0.48,
      roughness: 0.2,
      metalness: 0.35,
      transparent: true
    });
    this.emissiveSignMaterials.push(badgeMat);

    const badgeD = globeRadius * 1.76;
    const badgeGeo = new THREE.PlaneGeometry(badgeD, badgeD);

    const frontBadge = new THREE.Mesh(badgeGeo, badgeMat);
    frontBadge.position.set(0, 0, globeRadius * 0.98);
    globeGroup.add(frontBadge);

    const backBadge = new THREE.Mesh(badgeGeo, badgeMat);
    backBadge.rotation.y = Math.PI;
    backBadge.position.set(0, 0, -globeRadius * 0.98);
    globeGroup.add(backBadge);

    // 3. Anillos orbitales giroscópicos con rotación continua
    const ringGroup = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(globeRadius * 1.34, 0.42, 12, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: brandHex,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.88
    });
    const mainRing = new THREE.Mesh(ringGeo, ringMat);
    mainRing.rotation.x = 0.32;
    ringGroup.add(mainRing);

    // Balizas luminosas en el anillo
    [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((ang) => {
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      node.position.set(
        Math.cos(ang) * globeRadius * 1.34,
        Math.sin(ang) * globeRadius * 1.34 * Math.sin(0.32),
        Math.sin(ang) * globeRadius * 1.34 * Math.cos(0.32)
      );
      ringGroup.add(node);
    });

    globeGroup.add(ringGroup);

    // 4. Cables de anclaje de carbono y columna de luz hacia la azotea (382 m)
    const cableMat = new THREE.MeshStandardMaterial({
      color: 0x111622,
      roughness: 0.6,
      metalness: 0.9
    });
    const dH = positionY - 382.5;
    const cableGeo = new THREE.CylinderGeometry(0.14, 0.14, Math.sqrt(dH * dH + 22 * 22), 8);

    [
      [-22, -22],
      [-22, 22],
      [22, -22],
      [22, 22]
    ].forEach(([cx, cz]) => {
      const cable = new THREE.Mesh(cableGeo, cableMat);
      cable.position.set(cx / 2, -dH / 2, cz / 2);
      cable.lookAt(cx, -dH, cz);
      cable.rotateX(Math.PI / 2);
      globeGroup.add(cable);
    });

    // Haz de energía central
    const beamGeo = new THREE.CylinderGeometry(0.5, 1.2, dH - globeRadius, 12);
    const beamMat = new THREE.MeshStandardMaterial({
      color: brandHex,
      emissive: brandHex,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.45
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = -(dH - globeRadius) / 2 - globeRadius;
    globeGroup.add(beam);

    // Baliza superior
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 10, 10),
      this.materials.aviationLightRed
    );
    beacon.position.y = globeRadius + 1.2;
    globeGroup.add(beacon);

    // 5. Registro en animaciones del bucle de render (oscilación vertical suave y giro continuo)
    this.animatedObjects.push({
      type: 'y-oscillate',
      mesh: globeGroup,
      baseY: positionY,
      speed: 1.08,
      amplitude: 2.4
    });

    this.animatedObjects.push({
      type: 'rotate-y',
      mesh: ringGroup,
      speed: 0.2
    });

    return globeGroup;
  }

  /**
   * Construye el EDIFICIO CORPORATIVO DE ANTHROPIC (385 m) en (-280, 0, -920)
   * con su fachada de piedra arenisca y logotipo ANTHROP\C, coronado por el Gran Globo de CLAUDE
   */
  buildRealisticAnthropicTower(campusGroup) {
    const bx = -280;
    const bz = -920;
    const hTotal = 385;

    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);
    bGroup.userData = { stageId: 'edificio-anthropic' };

    const markPickable = (obj) => {
      obj.userData = { ...(obj.userData || {}), stageId: 'edificio-anthropic' };
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData = { ...(child.userData || {}), stageId: 'edificio-anthropic' };
        }
      });
    };

    const blackMullionMat = new THREE.MeshStandardMaterial({
      color: 0x11151c,
      roughness: 0.28,
      metalness: 0.88
    });
    const silverTrimMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.2,
      metalness: 0.92
    });

    // 1. Explanada de acceso y jardineras
    const plazaBase = new THREE.Mesh(
      new THREE.BoxGeometry(118, 0.7, 118),
      this.materials.travertinePlaza
    );
    plazaBase.position.set(0, 0.35, 6);
    plazaBase.receiveShadow = true;
    bGroup.add(plazaBase);

    [-27, 27].forEach((px) => {
      const planterBox = new THREE.Mesh(
        new THREE.BoxGeometry(26, 1.35, 4.4),
        this.materials.darkTitanium
      );
      planterBox.position.set(px, 1.0, 50.5);
      bGroup.add(planterBox);
      const hedge = new THREE.Mesh(
        new THREE.BoxGeometry(24.6, 1.45, 3.4),
        new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.85 })
      );
      hedge.position.set(px, 2.1, 50.5);
      bGroup.add(hedge);
    });

    // 2. Lobby de doble altura transparente (0–16 m)
    const podiumW = 86;
    const podiumD = 84;
    const lobbyH = 16.0;

    const lobbyFloor = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW - 1.2, 0.6, podiumD - 1.2),
      new THREE.MeshStandardMaterial({ color: 0xdfcfb3, roughness: 0.2 })
    );
    lobbyFloor.position.set(0, 0.6, 0);
    bGroup.add(lobbyFloor);

    const lobbyCore = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW - 14, lobbyH - 0.8, podiumD - 18),
      new THREE.MeshStandardMaterial({
        color: 0xfdecd8,
        emissive: 0xd97757,
        emissiveIntensity: 0.35,
        roughness: 0.4
      })
    );
    lobbyCore.position.set(0, lobbyH / 2, -3);
    bGroup.add(lobbyCore);

    // Muro cortina de vidrio transparente
    const southLobbyGlass = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW, lobbyH, 0.35),
      new THREE.MeshStandardMaterial({
        color: 0xbad8e8,
        roughness: 0.06,
        metalness: 0.25,
        transparent: true,
        opacity: 0.35,
        depthWrite: false
      })
    );
    southLobbyGlass.position.set(0, lobbyH / 2, podiumD / 2);
    bGroup.add(southLobbyGlass);

    // Vestíbulo central sobresaliente
    const vestGlass = new THREE.Mesh(
      new THREE.BoxGeometry(14.5, 6.2, 3.6),
      southLobbyGlass.material
    );
    vestGlass.position.set(0, 3.4, podiumD / 2 + 1.8);
    bGroup.add(vestGlass);

    // 3. Marquesina de fachada monumental con marco de piedra arenisca y logotipo ANTHROP\C
    const fasciaH = 12.0;
    const fasciaY = lobbyH + fasciaH / 2; // 22 m
    const fasciaW = podiumW + 2.8;
    const fasciaD = podiumD + 2.8;

    const baseFasciaBox = new THREE.Mesh(
      new THREE.BoxGeometry(fasciaW, fasciaH, fasciaD),
      this.materials.darkTitanium
    );
    baseFasciaBox.position.set(0, fasciaY, 0);
    bGroup.add(baseFasciaBox);

    // Logotipo 3D ANTHROP\C en la fachada Sur
    const anthropicLogo3D = this.buildAnthropic3DLogoAssembly(44, 0.9);
    anthropicLogo3D.position.set(0, fasciaY, fasciaD / 2 + 0.1);
    bGroup.add(anthropicLogo3D);

    // 4. Cuerpo de la torre de muro cortina de oficinas (28–385 m)
    const { diffTex: cwDiff, emiTex: cwEmi } = this.createBinanceOfficeCurtainWallTextures(3, 13);
    const anthropicGlassMat = new THREE.MeshStandardMaterial({
      map: cwDiff,
      emissiveMap: cwEmi,
      emissive: new THREE.Color(0xd97757),
      emissiveIntensity: 0.55,
      roughness: 0.09,
      metalness: 0.84,
      envMapIntensity: 1.35
    });
    this.emissiveSignMaterials.push(anthropicGlassMat);

    const t1Bottom = lobbyH + fasciaH; // 28 m
    const t1H = 150.0;
    const t1W = 82;
    const t1D = 78;
    const tier1Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(t1W, t1H, t1D),
      anthropicGlassMat
    );
    tier1Mesh.position.set(0, t1Bottom + t1H / 2, -1.0);
    tier1Mesh.castShadow = true;
    bGroup.add(tier1Mesh);

    // Parteluces verticales 3D (InstancedMesh para 60 FPS)
    const mullionCols = 11;
    const vMullionGeo = new THREE.BoxGeometry(0.38, t1H, 0.55);
    const vMullionInst = new THREE.InstancedMesh(vMullionGeo, blackMullionMat, (mullionCols + 1) * 2);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let c = 0; c <= mullionCols; c++) {
      const mx = -t1W / 2 + (c / mullionCols) * t1W;
      dummy.position.set(mx, t1Bottom + t1H / 2, -1.0 + t1D / 2 + 0.15);
      dummy.updateMatrix();
      vMullionInst.setMatrixAt(idx++, dummy.matrix);
      dummy.position.set(mx, t1Bottom + t1H / 2, -1.0 - t1D / 2 - 0.15);
      dummy.updateMatrix();
      vMullionInst.setMatrixAt(idx++, dummy.matrix);
    }
    vMullionInst.instanceMatrix.needsUpdate = true;
    bGroup.add(vMullionInst);

    // Tramo 2 (184–298 m) y Tramo 3 (303–358 m)
    const tier2Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(72, 114, 68),
      anthropicGlassMat
    );
    tier2Mesh.position.set(0, 184 + 57, -1.0);
    tier2Mesh.castShadow = true;
    bGroup.add(tier2Mesh);

    const tier3Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(64, 55, 60),
      anthropicGlassMat
    );
    tier3Mesh.position.set(0, 303 + 27.5, -1.0);
    tier3Mesh.castShadow = true;
    bGroup.add(tier3Mesh);

    // 5. Corona ejecutiva (358–385 m)
    const crownBox = new THREE.Mesh(
      new THREE.BoxGeometry(66, 22, 62),
      this.materials.darkTitanium
    );
    crownBox.position.set(0, 369, -1.0);
    bGroup.add(crownBox);

    const crownLogoSouth = this.buildAnthropic3DLogoAssembly(48, 0.9);
    crownLogoSouth.position.set(0, 369, 30.2);
    bGroup.add(crownLogoSouth);

    const crownLogoNorth = this.buildAnthropic3DLogoAssembly(48, 0.9);
    crownLogoNorth.rotation.y = Math.PI;
    crownLogoNorth.position.set(0, 369, -32.2);
    bGroup.add(crownLogoNorth);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 3.2, 42, 12),
      this.materials.darkBronze
    );
    spire.position.set(0, hTotal + 21, -1.0);
    bGroup.add(spire);

    // 6. GRAN GLOBO FLOTANTE DE CLAUDE (y = 414 m)
    const claudeGlobe = this.buildFloatingAIModelGlobe({
      modelName: 'CLAUDE',
      subtitle: 'ANTHROPIC AI // CONSTITUTIONAL INTELLIGENCE',
      brandHex: '#D97757',
      logoType: 'claude',
      positionY: 416,
      globeRadius: 14
    });
    bGroup.add(claudeGlobe);

    // 7. Registro interactivo
    markPickable(bGroup);
    this.pickableMeshes.push(
      baseFasciaBox,
      tier1Mesh,
      tier2Mesh,
      tier3Mesh,
      crownBox,
      southLobbyGlass
    );

    const highlightGroup = new THREE.Group();
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xd97757,
      transparent: true,
      opacity: 0.95
    });
    const baseOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(fasciaW + 1.2, lobbyH + fasciaH + 0.6, fasciaD + 1.2)),
      edgeMat
    );
    baseOutline.position.set(0, (lobbyH + fasciaH) / 2, 0);
    highlightGroup.add(baseOutline);

    highlightGroup.visible = false;
    bGroup.add(highlightGroup);
    this.stageHighlightGroups.set('edificio-anthropic', highlightGroup);

    campusGroup.add(bGroup);
  }

  /**
   * Construye el EDIFICIO CORPORATIVO DE OPENAI (385 m) en (+280, 0, -920)
   * con marquesina de lamas pizarra, isotipo en espiral y letras OpenAI en 3D blanco puro,
   * coronado por el Gran Globo de CHATGPT
   */
  buildRealisticOpenAITower(campusGroup) {
    const bx = 280;
    const bz = -920;
    const hTotal = 385;

    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);
    bGroup.userData = { stageId: 'edificio-openai' };

    const markPickable = (obj) => {
      obj.userData = { ...(obj.userData || {}), stageId: 'edificio-openai' };
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData = { ...(child.userData || {}), stageId: 'edificio-openai' };
        }
      });
    };

    const blackMullionMat = new THREE.MeshStandardMaterial({
      color: 0x11151c,
      roughness: 0.28,
      metalness: 0.88
    });

    // 1. Explanada y jardineras
    const plazaBase = new THREE.Mesh(
      new THREE.BoxGeometry(118, 0.7, 118),
      this.materials.travertinePlaza
    );
    plazaBase.position.set(0, 0.35, 6);
    plazaBase.receiveShadow = true;
    bGroup.add(plazaBase);

    [-27, 27].forEach((px) => {
      const planterBox = new THREE.Mesh(
        new THREE.BoxGeometry(26, 1.35, 4.4),
        this.materials.darkTitanium
      );
      planterBox.position.set(px, 1.0, 50.5);
      bGroup.add(planterBox);
      const hedge = new THREE.Mesh(
        new THREE.BoxGeometry(24.6, 1.45, 3.4),
        new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.85 })
      );
      hedge.position.set(px, 2.1, 50.5);
      bGroup.add(hedge);
    });

    // 2. Lobby de doble altura transparente (0–16 m)
    const podiumW = 86;
    const podiumD = 84;
    const lobbyH = 16.0;

    const lobbyFloor = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW - 1.2, 0.6, podiumD - 1.2),
      new THREE.MeshStandardMaterial({ color: 0xd8e2dc, roughness: 0.2 })
    );
    lobbyFloor.position.set(0, 0.6, 0);
    bGroup.add(lobbyFloor);

    const lobbyCore = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW - 14, lobbyH - 0.8, podiumD - 18),
      new THREE.MeshStandardMaterial({
        color: 0xe6f7f2,
        emissive: 0x10a37f,
        emissiveIntensity: 0.38,
        roughness: 0.4
      })
    );
    lobbyCore.position.set(0, lobbyH / 2, -3);
    bGroup.add(lobbyCore);

    const southLobbyGlass = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW, lobbyH, 0.35),
      new THREE.MeshStandardMaterial({
        color: 0xb4e0d4,
        roughness: 0.06,
        metalness: 0.25,
        transparent: true,
        opacity: 0.35,
        depthWrite: false
      })
    );
    southLobbyGlass.position.set(0, lobbyH / 2, podiumD / 2);
    bGroup.add(southLobbyGlass);

    // 3. Marquesina acanalada con isotipo de espiral y letras OpenAI en 3D blanco puro
    const fasciaH = 11.0;
    const fasciaY = lobbyH + fasciaH / 2; // 21.5 m
    const fasciaW = podiumW + 2.8;
    const fasciaD = podiumD + 2.8;

    const baseFasciaBox = new THREE.Mesh(
      new THREE.BoxGeometry(fasciaW, fasciaH, fasciaD),
      this.materials.darkTitanium
    );
    baseFasciaBox.position.set(0, fasciaY, 0);
    bGroup.add(baseFasciaBox);

    const openaiLogo3D = this.buildOpenAI3DLogoAssembly(44, 0.9);
    openaiLogo3D.position.set(0, fasciaY, fasciaD / 2 + 0.1);
    bGroup.add(openaiLogo3D);

    // 4. Torre de oficinas en muro cortina verde esmeralda reflectivo (28–385 m)
    const { diffTex: cwDiff, emiTex: cwEmi } = this.createBinanceOfficeCurtainWallTextures(3, 13);
    const openaiGlassMat = new THREE.MeshStandardMaterial({
      map: cwDiff,
      emissiveMap: cwEmi,
      emissive: new THREE.Color(0x10a37f),
      emissiveIntensity: 0.55,
      roughness: 0.08,
      metalness: 0.86,
      envMapIntensity: 1.35
    });
    this.emissiveSignMaterials.push(openaiGlassMat);

    const t1Bottom = lobbyH + fasciaH;
    const t1H = 150.0;
    const t1W = 82;
    const t1D = 78;
    const tier1Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(t1W, t1H, t1D),
      openaiGlassMat
    );
    tier1Mesh.position.set(0, t1Bottom + t1H / 2, -1.0);
    tier1Mesh.castShadow = true;
    bGroup.add(tier1Mesh);

    const mullionCols = 11;
    const vMullionGeo = new THREE.BoxGeometry(0.38, t1H, 0.55);
    const vMullionInst = new THREE.InstancedMesh(vMullionGeo, blackMullionMat, (mullionCols + 1) * 2);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let c = 0; c <= mullionCols; c++) {
      const mx = -t1W / 2 + (c / mullionCols) * t1W;
      dummy.position.set(mx, t1Bottom + t1H / 2, -1.0 + t1D / 2 + 0.15);
      dummy.updateMatrix();
      vMullionInst.setMatrixAt(idx++, dummy.matrix);
      dummy.position.set(mx, t1Bottom + t1H / 2, -1.0 - t1D / 2 - 0.15);
      dummy.updateMatrix();
      vMullionInst.setMatrixAt(idx++, dummy.matrix);
    }
    vMullionInst.instanceMatrix.needsUpdate = true;
    bGroup.add(vMullionInst);

    const tier2Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(72, 114, 68),
      openaiGlassMat
    );
    tier2Mesh.position.set(0, 184 + 57, -1.0);
    tier2Mesh.castShadow = true;
    bGroup.add(tier2Mesh);

    const tier3Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(64, 55, 60),
      openaiGlassMat
    );
    tier3Mesh.position.set(0, 303 + 27.5, -1.0);
    tier3Mesh.castShadow = true;
    bGroup.add(tier3Mesh);

    // 5. Corona ejecutiva (358–385 m)
    const crownBox = new THREE.Mesh(
      new THREE.BoxGeometry(66, 22, 62),
      this.materials.darkTitanium
    );
    crownBox.position.set(0, 369, -1.0);
    bGroup.add(crownBox);

    const crownLogoSouth = this.buildOpenAI3DLogoAssembly(48, 0.9);
    crownLogoSouth.position.set(0, 369, 30.2);
    bGroup.add(crownLogoSouth);

    const crownLogoNorth = this.buildOpenAI3DLogoAssembly(48, 0.9);
    crownLogoNorth.rotation.y = Math.PI;
    crownLogoNorth.position.set(0, 369, -32.2);
    bGroup.add(crownLogoNorth);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 3.2, 42, 12),
      this.materials.darkBronze
    );
    spire.position.set(0, hTotal + 21, -1.0);
    bGroup.add(spire);

    // 6. GRAN GLOBO FLOTANTE DE CHATGPT (y = 414 m)
    const chatgptGlobe = this.buildFloatingAIModelGlobe({
      modelName: 'ChatGPT',
      subtitle: 'OPENAI // REASONING & SYNTHESIS FOUNDRY',
      brandHex: '#10a37f',
      logoType: 'chatgpt',
      positionY: 416,
      globeRadius: 14
    });
    bGroup.add(chatgptGlobe);

    // 7. Registro interactivo
    markPickable(bGroup);
    this.pickableMeshes.push(
      baseFasciaBox,
      tier1Mesh,
      tier2Mesh,
      tier3Mesh,
      crownBox,
      southLobbyGlass
    );

    const highlightGroup = new THREE.Group();
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x10a37f,
      transparent: true,
      opacity: 0.95
    });
    const baseOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(fasciaW + 1.2, lobbyH + fasciaH + 0.6, fasciaD + 1.2)),
      edgeMat
    );
    baseOutline.position.set(0, (lobbyH + fasciaH) / 2, 0);
    highlightGroup.add(baseOutline);

    highlightGroup.visible = false;
    bGroup.add(highlightGroup);
    this.stageHighlightGroups.set('edificio-openai', highlightGroup);

    campusGroup.add(bGroup);
  }

  /**
   * Construye el EDIFICIO CORPORATIVO DE GOOGLE (385 m) en (0, 0, -920)
   * coronado por el Gran Globo de GEMINI
   */
  buildRealisticGoogleTower(campusGroup) {
    const bx = 0;
    const bz = -920;
    const hTotal = 385;

    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);
    bGroup.userData = { stageId: 'edificio-google' };

    const markPickable = (obj) => {
      obj.userData = { ...(obj.userData || {}), stageId: 'edificio-google' };
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData = { ...(child.userData || {}), stageId: 'edificio-google' };
        }
      });
    };

    const podiumW = 86;
    const podiumD = 84;
    const lobbyH = 16.0;

    const plazaBase = new THREE.Mesh(
      new THREE.BoxGeometry(118, 0.7, 118),
      this.materials.travertinePlaza
    );
    plazaBase.position.set(0, 0.35, 6);
    bGroup.add(plazaBase);

    // Lobby
    const southLobbyGlass = new THREE.Mesh(
      new THREE.BoxGeometry(podiumW, lobbyH, 0.35),
      new THREE.MeshStandardMaterial({
        color: 0x9bc2e6,
        roughness: 0.06,
        metalness: 0.25,
        transparent: true,
        opacity: 0.35,
        depthWrite: false
      })
    );
    southLobbyGlass.position.set(0, lobbyH / 2, podiumD / 2);
    bGroup.add(southLobbyGlass);

    // Marquesina
    const fasciaH = 11.0;
    const fasciaY = lobbyH + fasciaH / 2;
    const fasciaW = podiumW + 2.8;
    const fasciaD = podiumD + 2.8;

    const baseFasciaBox = new THREE.Mesh(
      new THREE.BoxGeometry(fasciaW, fasciaH, fasciaD),
      this.materials.darkTitanium
    );
    baseFasciaBox.position.set(0, fasciaY, 0);
    bGroup.add(baseFasciaBox);

    const googleLogo3D = this.buildGoogle3DLogoAssembly(44, 0.9);
    googleLogo3D.position.set(0, fasciaY, fasciaD / 2 + 0.1);
    bGroup.add(googleLogo3D);

    // Torre de muro cortina azul zafiro reflectivo
    const { diffTex: cwDiff, emiTex: cwEmi } = this.createBinanceOfficeCurtainWallTextures(3, 13);
    const googleGlassMat = new THREE.MeshStandardMaterial({
      map: cwDiff,
      emissiveMap: cwEmi,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.55,
      roughness: 0.08,
      metalness: 0.88,
      envMapIntensity: 1.35
    });
    this.emissiveSignMaterials.push(googleGlassMat);

    const t1Bottom = lobbyH + fasciaH;
    const tier1Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(82, 150, 78),
      googleGlassMat
    );
    tier1Mesh.position.set(0, t1Bottom + 75, -1.0);
    tier1Mesh.castShadow = true;
    bGroup.add(tier1Mesh);

    const tier2Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(72, 114, 68),
      googleGlassMat
    );
    tier2Mesh.position.set(0, 184 + 57, -1.0);
    bGroup.add(tier2Mesh);

    const tier3Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(64, 55, 60),
      googleGlassMat
    );
    tier3Mesh.position.set(0, 303 + 27.5, -1.0);
    bGroup.add(tier3Mesh);

    // Corona y aguja
    const crownBox = new THREE.Mesh(
      new THREE.BoxGeometry(66, 22, 62),
      this.materials.darkTitanium
    );
    crownBox.position.set(0, 369, -1.0);
    bGroup.add(crownBox);

    const crownLogoSouth = this.buildGoogle3DLogoAssembly(48, 0.9);
    crownLogoSouth.position.set(0, 369, 30.2);
    bGroup.add(crownLogoSouth);

    const crownLogoNorth = this.buildGoogle3DLogoAssembly(48, 0.9);
    crownLogoNorth.rotation.y = Math.PI;
    crownLogoNorth.position.set(0, 369, -32.2);
    bGroup.add(crownLogoNorth);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 3.2, 42, 12),
      this.materials.darkBronze
    );
    spire.position.set(0, hTotal + 21, -1.0);
    bGroup.add(spire);

    // GRAN GLOBO FLOTANTE DE GEMINI (y = 414 m)
    const geminiGlobe = this.buildFloatingAIModelGlobe({
      modelName: 'GEMINI',
      subtitle: 'GOOGLE RESEARCH // ADVANCED MULTIMODAL INTELLIGENCE',
      brandHex: '#38bdf8',
      logoType: 'gemini',
      positionY: 416,
      globeRadius: 14
    });
    bGroup.add(geminiGlobe);

    // Registro interactivo
    markPickable(bGroup);
    this.pickableMeshes.push(
      baseFasciaBox,
      tier1Mesh,
      tier2Mesh,
      tier3Mesh,
      crownBox,
      southLobbyGlass
    );

    const highlightGroup = new THREE.Group();
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.95
    });
    const baseOutline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(fasciaW + 1.2, lobbyH + fasciaH + 0.6, fasciaD + 1.2)),
      edgeMat
    );
    baseOutline.position.set(0, (lobbyH + fasciaH) / 2, 0);
    highlightGroup.add(baseOutline);

    highlightGroup.visible = false;
    bGroup.add(highlightGroup);
    this.stageHighlightGroups.set('edificio-google', highlightGroup);

    campusGroup.add(bGroup);
  }

  setRoofCutaway(targetStageId, forceAllOpen = false) {
    this.roofMeshes.forEach((roofData, stageId) => {
      const shouldOpen = forceAllOpen || stageId === targetStageId;
      roofData.targetY = shouldOpen ? roofData.openY : roofData.closedY;
    });
  }

  /**
   * Resalta la silueta 3D del edificio elegido con un contorno suave de su color de grupo
   */
  setSelectedStageHighlight(stageId) {
    this.selectedStageId = stageId || null;
    this.stageHighlightGroups.forEach((hlGroup, id) => {
      hlGroup.visible = id === this.selectedStageId;
    });
  }

  triggerHelicopterDeployment() {
    this.helicopterState.mode = 'takeoff';
    this.helicopterState.timer = 0;
  }

  update(delta, elapsed) {
    if (this.selectedStageId) {
      const activeHl = this.stageHighlightGroups.get(this.selectedStageId);
      if (activeHl) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.2);
        activeHl.children.forEach((child) => {
          if (child.material) {
            child.material.opacity = child.isLineSegments
              ? 0.65 + pulse * 0.32
              : 0.24 + pulse * 0.16;
          }
        });
      }
    }

    if (this.waterNormalTexture) {
      this.waterNormalTexture.offset.x = (elapsed * 0.018) % 1;
      this.waterNormalTexture.offset.y = (elapsed * 0.012) % 1;
    }

    this.spinePackets.forEach((pkt) => {
      const curve = pkt.curve || this.workflowCurve;
      if (!curve) return;
      pkt.progress = (pkt.progress + delta * pkt.speed) % 1;
      const pt = curve.getPointAt(pkt.progress);
      const tangent = curve.getTangentAt(pkt.progress);
      pkt.mesh.position.set(pt.x, 1.1, pt.z);
      pkt.mesh.rotation.y = Math.atan2(-tangent.z, tangent.x);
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
      } else if (item.type === 'loop-orbit') {
        const ang = -(elapsed / 8.0) * Math.PI * 2;
        item.mesh.position.set(
          item.centerX + Math.sin(ang) * item.radius,
          item.centerY + Math.cos(ang) * item.radius,
          item.z
        );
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
        hGroup.position.x = hs.basePosition.x;
        hGroup.position.z = hs.basePosition.z;
        hGroup.position.y = hs.basePosition.y + p * 85;
        if (p >= 1) {
          hs.mode = 'cruise';
          hs.timer = 0;
        }
      } else if (hs.mode === 'cruise') {
        hs.timer += delta * 0.42;
        const ang = hs.timer;
        hGroup.position.x = Math.sin(ang) * hs.flightRadius;
        hGroup.position.z = -246 - Math.cos(ang) * 280;
        hGroup.position.y = hs.basePosition.y + 85 + Math.sin(ang * 3) * 12;

        const dx = Math.cos(ang) * hs.flightRadius;
        const dz = Math.sin(ang) * 280;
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
