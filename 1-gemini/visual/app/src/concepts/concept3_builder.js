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
   * 7. LOS 10 HANGARES EN LOS 4 BARRIOS DE LA HERRADURA (NAVES MADRE 40-60M + NAVES MENORES 20-30M)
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

      // Nave menor anexa (20 a 30 m de altura) en la parte posterior de los hangares de los brazos (01..04, 07..10)
      if (stage.minorNave) {
        this.buildMinorNaveStructure(
          group,
          stage,
          {
            width: stage.minorNave.width,
            height: stage.minorNave.height,
            depth: stage.minorNave.depth,
            localX: stage.minorNave.offsetX,
            localZ: stage.minorNave.offsetZ
          },
          accentMat,
          false
        );
      }

      // En 05 Frameworks de agentes de IA: construir la nave menor "RAG y vectores" (26 m) con su maquinaria y letrero
      if (stage.id === 'bodega-frameworks' && stage.minorNaves) {
        stage.minorNaves.forEach((mn) => {
          // Con group.rotation.y = +Math.PI/2, local +Z apunta a +X mundo, local -Z apunta a -X mundo
          const dxWorld = mn.worldX - stage.position.x;
          const dzWorld = mn.worldZ - stage.position.z;
          const localX = -dzWorld;
          const localZ = dxWorld;
          const ragGroup = this.buildMinorNaveStructure(
            group,
            stage,
            {
              width: mn.width,
              height: mn.height,
              depth: mn.depth,
              localX,
              localZ,
              signTitle: mn.signTitle
            },
            accentMat,
            true
          );

          // Maquinaria de SEC-03 RAG dentro de la nave menor "RAG y vectores"
          const accelerator = new THREE.Mesh(
            new THREE.CylinderGeometry(6.8, 6.8, 28, 20, 1, true),
            accentMat
          );
          accelerator.rotation.z = Math.PI / 2;
          accelerator.position.set(-10, 11, -12);
          ragGroup.add(accelerator);

          const hnswCube = new THREE.Mesh(
            new THREE.BoxGeometry(12, 12, 12),
            new THREE.MeshStandardMaterial({
              color: stage.accentHex,
              emissive: stage.accentHex,
              emissiveIntensity: 0.55,
              wireframe: true
            })
          );
          hnswCube.position.set(12, 12, 14);
          ragGroup.add(hnswCube);
          this.animatedObjects.push({ type: 'rotate-xyz', mesh: hnswCube, speed: 0.85 });
        });
      }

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

    // =========================================================================
    // NAVES MENORES DENTRO DE 06 ARNÉS + AGENTE (26 M DE ALTURA):
    // 1. "Herramientas MCP" (antiguo SEC-04 Tools MCP)
    // 2. "Guardrails y topes" (antiguo SEC-07 Guardrails)
    // =========================================================================
    if (stage.minorNaves) {
      stage.minorNaves.forEach((mn) => {
        const dxWorld = mn.worldX - stage.position.x;
        const dzWorld = mn.worldZ - stage.position.z;
        const localX = -dzWorld;
        const localZ = dxWorld;

        const mnGroup = this.buildMinorNaveStructure(
          hangarSubGroup,
          stage,
          {
            width: mn.width,
            height: mn.height,
            depth: mn.depth,
            localX,
            localZ,
            signTitle: mn.signTitle
          },
          intelVioletMat,
          true
        );

        if (mn.name === 'Herramientas MCP') {
          // Brazos robóticos articulados y sandboxes de SEC-04 Tools MCP
          const cells = [
            [-18, -16], [0, -16], [18, -16],
            [-18, 16], [0, 16], [18, 16]
          ];
          cells.forEach(([bx, bz], idx) => {
            const base = new THREE.Mesh(
              new THREE.CylinderGeometry(3.5, 4.4, 3.6, 14),
              this.materials.darkCarbon
            );
            base.position.set(bx, 3.1, bz);
            mnGroup.add(base);

            const armGroup = new THREE.Group();
            armGroup.position.set(bx, 5.0, bz);

            const lower = new THREE.Mesh(
              new THREE.BoxGeometry(2.0, 10.5, 2.0),
              intelVioletMat
            );
            lower.position.set(0, 5, 0);
            lower.rotation.z = 0.3;
            armGroup.add(lower);

            const upper = new THREE.Mesh(
              new THREE.BoxGeometry(8.5, 1.5, 1.5),
              this.materials.darkTitanium
            );
            upper.position.set(3.5, 10, 0);
            armGroup.add(upper);

            mnGroup.add(armGroup);
            this.animatedObjects.push({
              type: 'robot-arm',
              mesh: armGroup,
              phase: idx * 0.9,
              speed: 1.7
            });
          });
        } else if (mn.name === 'Guardrails y topes') {
          // Pórticos de barrido láser volumétrico de SEC-07 Guardrails
          for (let gx = -24; gx <= 24; gx += 12) {
            const portal = new THREE.Mesh(
              new THREE.BoxGeometry(2.0, 18, 42),
              intelVioletMat
            );
            portal.position.set(gx, 10.5, 0);
            mnGroup.add(portal);
          }
          const laser = new THREE.Mesh(
            new THREE.BoxGeometry(56, 0.45, 38),
            new THREE.MeshBasicMaterial({
              color: stage.accentHex,
              transparent: true,
              opacity: 0.65
            })
          );
          laser.position.set(0, 10, 0);
          mnGroup.add(laser);
          this.animatedObjects.push({
            type: 'y-oscillate',
            mesh: laser,
            baseY: 10,
            amplitude: 6,
            speed: 2.4
          });
        }
      });
    }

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
    // TORRE DE ARNÉS, ANILLOS Y LOOP DE CABLES QUE UNEN EL ROBOT (+330, -400)
    // A SU HANGAR 06 (+430, -560)
    // =========================================================================
    const harnessRigGroup = new THREE.Group();
    complexGroup.add(harnessRigGroup);

    const gantryX = -56;
    const gantryZ = 92;
    const gantryH = 305;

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
