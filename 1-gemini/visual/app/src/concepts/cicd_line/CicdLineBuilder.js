/**
 * CicdLineBuilder.js
 * ---------------------------------------------------------------------------
 * Constructor 3D modular de la Línea de Producción CI/CD al aire libre.
 *
 * Escala monumental de campus:
 * - Terreno amplio de campus (6000 × 6000 m) con textura idéntica a Concept 4 (0xcdb488).
 * - Explanada urbana en losas claras con franjas y demarcación por fase (Z: -250 a +650).
 * - Banda principal transportadora: 16 m de ancho, elevada 5 m sobre pilares con barandas y rodillos visibles.
 * - Banda roja de retorno: 8 m de ancho, elevada 3 m en X = 440 (local X = -100) con shunts de conexión.
 * - Piezas en tránsito: 9 m × 4.5 m × 9 m luminosas y con colores por origen de trabajo.
 * - Pórtico monumental de entrada: «05 · CI/CD · GitHub Actions» (70 m de ancho × 40 m de alto).
 * - Arcos Fase B (Estaciones 3 a 10): 40 m de ancho × 30 m de alto con anillos láser de escaneo.
 * - Estación 11 (Docker): 60 × 35 × 45 m con pistones hidráulicos y patio de contenedores.
 * - Estación 14 (Aprobación humana): compuerta monumental de 35 m con barrera móvil de 22 m y haz verde.
 * - Pantalla final (T): 90 × 50 m de pie mirando al frente, con 22 indicadores del Dashboard LLMOps.
 * - Números 3D gigantes (11 m de alto) y lámparas de estado esféricas (3.6 m de diámetro).
 * - Volúmenes fantasma de vecinos con opacidad 0.28 y letreros de 18 m.
 */

import * as THREE from 'three';
import { CICD_PHASES, CICD_STATIONS, CICD_NEIGHBORS, WORK_ORIGINS } from './cicd_data.js';
import { CicdDashboardScreen } from './CicdDashboardScreen.js';

export class CicdLineBuilder {
  constructor(scene, stages, options = {}) {
    this.scene = scene;
    this.stages = stages || [];
    this.originX = options.originX !== undefined ? options.originX : 540;
    this.originZ = options.originZ !== undefined ? options.originZ : 0;
    this.rotY = options.rotY !== undefined ? options.rotY : 0;
    this.isCampusMode = !!options.isCampusMode;

    // Grupo raíz que contiene toda la línea
    this.root = new THREE.Group();
    this.root.position.set(this.originX, 0, this.originZ);
    this.root.rotation.y = this.rotY;
    this.scene.add(this.root);

    // Mapas para interacción de estaciones
    this.stationObjects = new Map();
    this.stationLamps = new Map();
    this.stationMeshes = [];

    // Referencias de animación
    this.animatedObjects = [];
    this.continuousPieces = [];
    this.scenarioPiece = null;
    this.activeScenario = null;
    this.scenarioState = { elapsed: 0, phase: 0, speed: 1.0, currentZ: -215 };
    this.humanApprovalBeam = null;
    this.humanGateBoom = null;
    this.sentryRadar = null;
    this.dockerPistons = [];
    this.canaryPylons = [];
    this.returnBeltTexture = null;
    this.mainBeltTexture = null;

    // Vecinos de referencia
    this.neighborsGroup = new THREE.Group();
    this.scene.add(this.neighborsGroup);
    this.neighborsVisible = true;

    // Inicializar subsistemas
    this.initMaterials();
    if (!this.isCampusMode) {
      this.buildCampusTerrain();
    }
    this.buildEsplanade();
    this.buildConveyorBelts();
    this.buildEntranceGantry();
    this.buildAllStations();
    this.buildFinalDashboardScreen();
    this.buildCampusTreeLine();
    if (!this.isCampusMode) {
      this.buildNeighborReferenceVolumes();
    }
    this.initContinuousFlow();
    this.pickableMeshes = this.stationMeshes;
  }

  buildAll() {
    return this;
  }

  setTimeOfDay(preset) {}

  setRoofCutaway() {}

  setSelectedStageHighlight() {}

  initMaterials() {
    this.materials = {
      campusGround: new THREE.MeshStandardMaterial({
        color: 0xcdb488,
        roughness: 1.0,
        metalness: 0.0
      }),
      esplanadeBase: new THREE.MeshStandardMaterial({
        color: 0xe6e4df,
        roughness: 0.88,
        metalness: 0.05
      }),
      esplanadeBorder: new THREE.MeshStandardMaterial({
        color: 0xc4c2bc,
        roughness: 0.75,
        metalness: 0.15
      }),
      darkSteel: new THREE.MeshStandardMaterial({
        color: 0x1a1e26,
        roughness: 0.45,
        metalness: 0.75
      }),
      lightSteel: new THREE.MeshStandardMaterial({
        color: 0x8a929e,
        roughness: 0.35,
        metalness: 0.8
      }),
      goldAccent: new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        roughness: 0.25,
        metalness: 0.85
      }),
      safetyYellow: new THREE.MeshStandardMaterial({
        color: 0xf2b705,
        roughness: 0.4,
        metalness: 0.2
      }),
      warningRed: new THREE.MeshStandardMaterial({
        color: 0xd32f2f,
        roughness: 0.4,
        metalness: 0.3
      }),
      glassCyan: new THREE.MeshStandardMaterial({
        color: 0x80deea,
        roughness: 0.08,
        metalness: 0.25,
        transparent: true,
        opacity: 0.42
      }),
      lampOk: new THREE.MeshStandardMaterial({
        color: 0x16b364,
        emissive: 0x16b364,
        emissiveIntensity: 2.8,
        roughness: 0.2
      }),
      lampRun: new THREE.MeshStandardMaterial({
        color: 0xffb020,
        emissive: 0xffb020,
        emissiveIntensity: 2.8,
        roughness: 0.2
      }),
      lampFail: new THREE.MeshStandardMaterial({
        color: 0xff3b30,
        emissive: 0xff3b30,
        emissiveIntensity: 3.2,
        roughness: 0.2
      }),
      lampInfo: new THREE.MeshStandardMaterial({
        color: 0x00d2ff,
        emissive: 0x00d2ff,
        emissiveIntensity: 2.8,
        roughness: 0.2
      })
    };
  }

  createBeltTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1c2026';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#2c3340';
    for (let x = 0; x < 512; x += 40) {
      ctx.fillRect(x, 0, 18, 128);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, 58, 512, 12);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 40);
    tex.anisotropy = 8;
    return tex;
  }

  createLabelSprite(text, bgColor = '#0a5cff', fgColor = '#ffffff', height = 11.0, subText = '') {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = subText ? 280 : 190;
    const ctx = canvas.getContext('2d');

    // Fondo estilo badge redondeado
    ctx.fillStyle = bgColor;
    const r = 24;
    const w = canvas.width - 16;
    const h = canvas.height - 16;
    ctx.beginPath();
    ctx.moveTo(8 + r, 8);
    ctx.arcTo(8 + w, 8, 8 + w, 8 + h, r);
    ctx.arcTo(8 + w, 8 + h, 8, 8 + h, r);
    ctx.arcTo(8, 8 + h, 8, 8, r);
    ctx.arcTo(8, 8, 8 + w, 8, r);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = fgColor;
    ctx.font = '900 84px Figtree, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, subText ? 85 : 95);

    if (subText) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '700 44px Figtree, sans-serif';
      ctx.fillText(subText, canvas.width / 2, 200);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace || 'srgb';
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set((canvas.width / canvas.height) * height, height, 1);
    return sprite;
  }

  buildCampusTerrain() {
    // Terreno amplio de campus de 6000 × 6000 m con color y rugosidad exactos a Concept 4 (0xcdb488)
    const terrainGeo = new THREE.PlaneGeometry(6000, 6000, 1, 1);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrain = new THREE.Mesh(terrainGeo, this.materials.campusGround);
    terrain.position.set(0, -0.5, 200);
    terrain.receiveShadow = true;
    this.root.add(terrain);
  }

  buildEsplanade() {
    // Explanada urbana en losas de travertino claro: ancho 240 m (x = -120 a +120 en local, campus X = 420 a 660), largo 900 m (z = -245 a +655)
    const totalLength = 900;
    const totalWidth = 240;
    const localCenterX = 0; // campus X = 540
    const localCenterZ = 205;

    const floorGeo = new THREE.BoxGeometry(totalWidth, 0.44, totalLength);
    const floorMesh = new THREE.Mesh(floorGeo, this.materials.esplanadeBase);
    floorMesh.position.set(localCenterX, 0.22, localCenterZ);
    floorMesh.receiveShadow = true;
    this.root.add(floorMesh);

    // Cordones de delimitación lateral
    const curbGeo = new THREE.BoxGeometry(2.6, 0.72, totalLength);
    const curbLeft = new THREE.Mesh(curbGeo, this.materials.esplanadeBorder);
    curbLeft.position.set(localCenterX - totalWidth / 2, 0.44, localCenterZ);
    this.root.add(curbLeft);

    const curbRight = new THREE.Mesh(curbGeo, this.materials.esplanadeBorder);
    curbRight.position.set(localCenterX + totalWidth / 2, 0.44, localCenterZ);
    this.root.add(curbRight);

    // Franjas de color, juntas transversales de acero y 20 m de explanada vacía entre fases
    Object.values(CICD_PHASES).forEach(phase => {
      const pLen = phase.zEnd - phase.zStart;
      const pMat = new THREE.MeshStandardMaterial({
        color: phase.color,
        roughness: 0.5,
        metalness: 0.35
      });

      // Cinta longitudinal de color bajo la banda principal
      const ribbonGeo = new THREE.BoxGeometry(18, 0.14, pLen);
      const ribbon = new THREE.Mesh(ribbonGeo, pMat);
      ribbon.position.set(0, 0.48, (phase.zStart + phase.zEnd) / 2);
      this.root.add(ribbon);

      // Juntas transversales de acero oscuro al inicio y al final de cada fase
      const jointGeo = new THREE.BoxGeometry(totalWidth - 8, 0.22, 2.5);
      const startJoint = new THREE.Mesh(jointGeo, this.materials.darkSteel);
      startJoint.position.set(localCenterX, 0.50, phase.zStart);
      this.root.add(startJoint);

      const endJoint = new THREE.Mesh(jointGeo, this.materials.darkSteel);
      endJoint.position.set(localCenterX, 0.50, phase.zEnd);
      this.root.add(endJoint);

      // Rótulo monumental de fase sobre la explanada
      const phaseSign = this.createLabelSprite(
        `FASE ${phase.key} · ${phase.techWord.toUpperCase()}`,
        phase.color,
        '#ffffff',
        8.0,
        phase.name
      );
      phaseSign.position.set(38, 5.5, phase.zStart + 16);
      this.root.add(phaseSign);
    });
  }

  buildConveyorBelts() {
    // =========================================================================
    // 1. BANDA PRINCIPAL: 16 m de ancho, elevada 5 m sobre pilares
    // =========================================================================
    const beltLen = 840;
    const beltZCenter = 200; // de -220 a +620
    const beltY = 5.0;
    const beltWidth = 16.0;

    this.mainBeltTexture = this.createBeltTexture();
    const beltMat = new THREE.MeshStandardMaterial({
      color: 0x3e4550,
      roughness: 0.7,
      metalness: 0.15,
      map: this.mainBeltTexture
    });

    const mainBeltGeo = new THREE.BoxGeometry(beltWidth, 0.3, beltLen);
    const mainBelt = new THREE.Mesh(mainBeltGeo, beltMat);
    mainBelt.position.set(0, beltY, beltZCenter);
    mainBelt.receiveShadow = true;
    this.root.add(mainBelt);

    // Marco portante de acero estructural oscuro
    const frameGeo = new THREE.BoxGeometry(beltWidth + 1.6, 1.0, beltLen);
    const mainFrame = new THREE.Mesh(frameGeo, this.materials.darkSteel);
    mainFrame.position.set(0, beltY - 0.65, beltZCenter);
    mainFrame.castShadow = true;
    mainFrame.receiveShadow = true;
    this.root.add(mainFrame);

    // Barandas de seguridad amarillas industriales con rodapié y pasamanos
    const railXOffset = beltWidth / 2 + 0.6;
    const railMat = this.materials.safetyYellow;

    const leftCurb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, beltLen), railMat);
    leftCurb.position.set(-railXOffset, beltY + 0.3, beltZCenter);
    this.root.add(leftCurb);

    const rightCurb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, beltLen), railMat);
    rightCurb.position.set(railXOffset, beltY + 0.3, beltZCenter);
    this.root.add(rightCurb);

    const leftHandrail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, beltLen), railMat);
    leftHandrail.position.set(-railXOffset, beltY + 1.6, beltZCenter);
    this.root.add(leftHandrail);

    const rightHandrail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, beltLen), railMat);
    rightHandrail.position.set(railXOffset, beltY + 1.6, beltZCenter);
    this.root.add(rightHandrail);

    // Pilares de soporte instanciados para la banda principal (altura 4.5 m)
    const pylonGeo = new THREE.CylinderGeometry(0.85, 1.15, beltY - 0.6, 16);
    const numPylons = Math.floor(beltLen / 18);
    const pylonMesh = new THREE.InstancedMesh(pylonGeo, this.materials.darkSteel, numPylons * 2);
    const pylonMatrix = new THREE.Matrix4();

    for (let i = 0; i < numPylons; i++) {
      const pz = -220 + i * 18;
      // Izquierda
      pylonMatrix.setPosition(-(beltWidth / 2 - 0.5), (beltY - 0.6) / 2, pz);
      pylonMesh.setMatrixAt(i * 2, pylonMatrix);
      // Derecha
      pylonMatrix.setPosition(beltWidth / 2 - 0.5, (beltY - 0.6) / 2, pz);
      pylonMesh.setMatrixAt(i * 2 + 1, pylonMatrix);
    }
    pylonMesh.instanceMatrix.needsUpdate = true;
    pylonMesh.castShadow = true;
    this.root.add(pylonMesh);

    // Rodillos giratorios instanciados visibles a lo largo de la banda
    const rollerGeo = new THREE.CylinderGeometry(0.4, 0.4, beltWidth - 0.6, 16);
    rollerGeo.rotateZ(Math.PI / 2);
    const numRollers = Math.floor(beltLen / 5.0);
    this.rollerMesh = new THREE.InstancedMesh(rollerGeo, this.materials.lightSteel, numRollers);
    const rollerMatrix = new THREE.Matrix4();
    for (let i = 0; i < numRollers; i++) {
      const rz = -220 + i * 5.0;
      rollerMatrix.setPosition(0, beltY - 0.2, rz);
      this.rollerMesh.setMatrixAt(i, rollerMatrix);
    }
    this.rollerMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.rollerMesh);

    // =========================================================================
    // 2. BANDA ROJA DE RETORNO: 8 m de ancho, elevada 3 m en X = 440 (local -100)
    // =========================================================================
    const returnLen = 760;
    const returnZCenter = 160;
    const returnX = -100; // campus X = 440
    const returnY = 3.0;
    const returnWidth = 8.0;

    this.returnBeltTexture = this.createBeltTexture();
    const returnBeltMat = new THREE.MeshStandardMaterial({
      color: 0x421d1d,
      roughness: 0.65,
      metalness: 0.2,
      map: this.returnBeltTexture
    });

    const returnBeltGeo = new THREE.BoxGeometry(returnWidth, 0.25, returnLen);
    const returnBelt = new THREE.Mesh(returnBeltGeo, returnBeltMat);
    returnBelt.position.set(returnX, returnY, returnZCenter);
    this.root.add(returnBelt);

    const returnFrameGeo = new THREE.BoxGeometry(returnWidth + 1.2, 0.8, returnLen);
    const returnFrame = new THREE.Mesh(returnFrameGeo, this.materials.warningRed);
    returnFrame.position.set(returnX, returnY - 0.5, returnZCenter);
    this.root.add(returnFrame);

    // Pilares instanciados banda de retorno (altura 2.6 m)
    const retPylonGeo = new THREE.CylinderGeometry(0.55, 0.75, returnY - 0.4, 12);
    const numRetPylons = Math.floor(returnLen / 18);
    const retPylonMesh = new THREE.InstancedMesh(retPylonGeo, this.materials.darkSteel, numRetPylons * 2);
    const retMatrix = new THREE.Matrix4();
    for (let i = 0; i < numRetPylons; i++) {
      const pz = -220 + i * 18;
      retMatrix.setPosition(returnX - 3.2, (returnY - 0.4) / 2, pz);
      retPylonMesh.setMatrixAt(i * 2, retMatrix);
      retMatrix.setPosition(returnX + 3.2, (returnY - 0.4) / 2, pz);
      retPylonMesh.setMatrixAt(i * 2 + 1, retMatrix);
    }
    retPylonMesh.instanceMatrix.needsUpdate = true;
    this.root.add(retPylonMesh);

    // Rótulo aéreo de la banda roja de retorno
    const returnSign = this.createLabelSprite(
      'BANDA ROJA DE RETORNO (ROLLBACK & RECHAZO)',
      '#d32f2f',
      '#ffffff',
      7.0,
      'CANAL DE DESVÍO A HANGARES CONSTRUCTORES'
    );
    returnSign.position.set(returnX, 14.0, -110);
    this.root.add(returnSign);

    // Rampas de transferencia (Shunts) monumentales (ancho 6 m, conectan Y: 5.0 a Y: 3.0)
    // Shunt 1: desde Estación 9 (Evals fail, z = 100) hasta x = -100
    this.buildTransferChute(0, 100, returnX, 125, '#d81b60');
    // Shunt 2: desde Estación 17 (Rollback, z = 520) hasta x = -100
    this.buildTransferChute(0, 520, returnX, 545, '#6d4aff');
  }

  buildTransferChute(xStart, zStart, xEnd, zEnd, colorHex) {
    const dx = xEnd - xStart;
    const dz = zEnd - zStart;
    const length = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const chuteGeo = new THREE.BoxGeometry(6.0, 0.35, length);
    const chuteMat = new THREE.MeshStandardMaterial({
      color: 0x1f242d,
      roughness: 0.5,
      metalness: 0.5
    });
    const chute = new THREE.Mesh(chuteGeo, chuteMat);
    chute.position.set((xStart + xEnd) / 2, 4.0, (zStart + zEnd) / 2);
    chute.rotation.y = angle;
    this.root.add(chute);

    // Rieles laterales luminosos
    const railGeo = new THREE.BoxGeometry(0.4, 0.8, length);
    const railMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 2.2
    });
    const railLeft = new THREE.Mesh(railGeo, railMat);
    railLeft.position.set((xStart + xEnd) / 2 - Math.cos(angle) * 3.0, 4.4, (zStart + zEnd) / 2 + Math.sin(angle) * 3.0);
    railLeft.rotation.y = angle;
    this.root.add(railLeft);

    const railRight = new THREE.Mesh(railGeo, railMat);
    railRight.position.set((xStart + xEnd) / 2 + Math.cos(angle) * 3.0, 4.4, (zStart + zEnd) / 2 - Math.sin(angle) * 3.0);
    railRight.rotation.y = angle;
    this.root.add(railRight);
  }

  buildEntranceGantry() {
    // =========================================================================
    // PÓRTICO MONUMENTAL: 70 m de ancho × 40 m de alto en Z = -225
    // =========================================================================
    const gantry = new THREE.Group();
    gantry.position.set(0, 0, -225);

    const gantryWidth = 70;
    const gantryHeight = 40;
    const pillarGeo = new THREE.BoxGeometry(5.0, gantryHeight, 6.0);

    const leftPillar = new THREE.Mesh(pillarGeo, this.materials.darkSteel);
    leftPillar.position.set(-gantryWidth / 2, gantryHeight / 2, 0);
    leftPillar.castShadow = true;
    gantry.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, this.materials.darkSteel);
    rightPillar.position.set(gantryWidth / 2, gantryHeight / 2, 0);
    rightPillar.castShadow = true;
    gantry.add(rightPillar);

    // Viga superior transversal colosal
    const beamGeo = new THREE.BoxGeometry(gantryWidth + 6.0, 6.0, 7.0);
    const topBeam = new THREE.Mesh(beamGeo, this.materials.darkSteel);
    topBeam.position.set(0, gantryHeight - 3.0, 0);
    topBeam.castShadow = true;
    gantry.add(topBeam);

    // Franja neón azul (Trigger / Fase A)
    const neonGeo = new THREE.BoxGeometry(gantryWidth + 6.2, 1.2, 1.0);
    const neonMat = new THREE.MeshStandardMaterial({
      color: 0x0a5cff,
      emissive: 0x0a5cff,
      emissiveIntensity: 2.8
    });
    const neonStrip = new THREE.Mesh(neonGeo, neonMat);
    neonStrip.position.set(0, gantryHeight - 0.5, 3.6);
    gantry.add(neonStrip);

    // Rótulo monumental: «05 · CI/CD · GitHub Actions»
    const signSprite = this.createLabelSprite(
      '05 · CI/CD · GitHub Actions',
      '#0a5cff',
      '#ffffff',
      9.5,
      'LÍNEA DE PRODUCCIÓN CONTINUA · DEVMINUS'
    );
    signSprite.position.set(0, gantryHeight + 5.5, 0);
    gantry.add(signSprite);

    // Luces de baliza de entrada de 3 m
    const beaconGeo = new THREE.SphereGeometry(1.8, 20, 20);
    const leftBeacon = new THREE.Mesh(beaconGeo, this.materials.lampOk);
    leftBeacon.position.set(-gantryWidth / 2, gantryHeight + 3.0, 0);
    gantry.add(leftBeacon);

    const rightBeacon = new THREE.Mesh(beaconGeo, this.materials.lampOk);
    rightBeacon.position.set(gantryWidth / 2, gantryHeight + 3.0, 0);
    gantry.add(rightBeacon);

    this.root.add(gantry);
  }

  buildAllStations() {
    CICD_STATIONS.forEach(st => {
      const stationGroup = new THREE.Group();
      stationGroup.position.set(st.xOffset || 0, 0, st.z);
      stationGroup.userData = {
        isCicdStation: true,
        stationId: st.id,
        stationNumber: st.num,
        stationData: st
      };

      const phase = CICD_PHASES[st.phase];
      const phaseColor = phase.color;

      // 1. Número 3D / Billboard gigante: 11 m de alto
      const numSprite = this.createLabelSprite(
        String(st.num).padStart(2, '0'),
        phaseColor,
        '#ffffff',
        11.0,
        st.name.toUpperCase()
      );
      numSprite.position.set(0, 36.0, 0);
      stationGroup.add(numSprite);

      // 2. Lámpara de estado esférica de 3.6 m de diámetro (radio 1.8 m)
      const lampGeo = new THREE.SphereGeometry(1.8, 24, 24);
      const lampMat = this.materials.lampOk.clone();
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.set(0, 31.0, 0);
      stationGroup.add(lamp);
      this.stationLamps.set(st.num, lamp);

      // 3. Estructura arquitectónica propia de 25 a 45 m de alto
      this.buildStationSpecificArchitecture(stationGroup, st, phaseColor);

      this.root.add(stationGroup);
      this.stationObjects.set(st.num, stationGroup);
    });
  }

  buildStationSpecificArchitecture(group, st, phaseColor) {
    const num = st.num;
    const archMat = new THREE.MeshStandardMaterial({
      color: phaseColor,
      roughness: 0.4,
      metalness: 0.5
    });

    switch (num) {
      case 1: {
        // Disparador: Torre de control aerodinámica de 36 m de alto con esfera pulsante gigante
        const base = new THREE.Mesh(new THREE.CylinderGeometry(7.0, 9.5, 26, 24), this.materials.darkSteel);
        base.position.set(0, 13, 0);
        base.castShadow = true;
        group.add(base);

        const domeSphere = new THREE.Mesh(new THREE.SphereGeometry(6.0, 32, 32), new THREE.MeshStandardMaterial({
          color: 0x0a5cff,
          emissive: 0x0a5cff,
          emissiveIntensity: 2.2,
          roughness: 0.15
        }));
        domeSphere.position.set(0, 27, 0);
        group.add(domeSphere);
        this.animatedObjects.push({ obj: domeSphere, type: 'pulse', speed: 2.0 });
        break;
      }

      case 2: {
        // Preparación: Pórtico industrial de 32 m de alto con anillos toroidales concéntricos uv sync
        const arch = this.createArch(40, 32, archMat);
        group.add(arch);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(12, 0.8, 16, 48), new THREE.MeshStandardMaterial({
          color: 0x00d2ff,
          emissive: 0x00d2ff,
          emissiveIntensity: 2.4
        }));
        ring.position.set(0, 12, 0);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
        break;
      }

      // Estaciones 3 a 10: Pórticos de 30 m de alto × 40 m de ancho en Fase B
      case 3: // Estilo y tipos
      case 4: // Secretos
      case 5: // Semgrep SAST
      case 6: // Dependabot SCA
      case 7: // Tests unitarios
      case 8: // Catálogo 63 prácticas LLMOps
      case 9: // Evals
      case 10: // Revisor LLM
      {
        const isBig = num === 8 || num === 9;
        const archWidth = 40.0;
        const archHeight = isBig ? 33.0 : 30.0;
        const arch = this.createArch(archWidth, archHeight, archMat);
        group.add(arch);

        // Anillo de escaneo láser colosal (radio 13 m, atraviesa la banda de 16 m)
        const laserColor = num === 10 ? 0x00d2ff : 0xd81b60;
        const laserMat = new THREE.MeshStandardMaterial({
          color: laserColor,
          emissive: laserColor,
          emissiveIntensity: 2.5,
          transparent: num === 10,
          opacity: num === 10 ? 0.75 : 1.0
        });
        const scanRing = new THREE.Mesh(new THREE.TorusGeometry(isBig ? 14.0 : 12.5, 0.65, 16, 64), laserMat);
        scanRing.position.set(0, 10.0, 0);
        group.add(scanRing);

        if (num === 9) {
          // Brazo desviador hidráulico para fallas en evals
          const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.5, 16.0), this.materials.warningRed);
          arm.position.set(6.5, 7.5, 0);
          group.add(arm);
        }
        break;
      }

      case 11: {
        // Empaquetado: Nave monumental Docker: 60 × 35 × 45 m (la pieza más grande de la línea)
        // Ancho transversal 35 m, alto 45 m, largo Z 60 m
        const dockHouse = new THREE.Mesh(new THREE.BoxGeometry(35, 45, 60), new THREE.MeshStandardMaterial({
          color: 0x1f2733,
          roughness: 0.45,
          metalness: 0.55
        }));
        dockHouse.position.set(0, 22.5, 0);
        dockHouse.castShadow = true;
        group.add(dockHouse);

        // Pistones hidráulicos verticales gigantes (diámetro 3 m)
        for (let p = -1; p <= 1; p += 2) {
          const piston = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 16, 24), this.materials.lightSteel);
          piston.position.set(p * 8, 30, 0);
          group.add(piston);
          this.dockerPistons.push(piston);
        }

        // Patio lateral de contenedores apilados en el flanco este (x = +35)
        const containerYard = new THREE.Group();
        containerYard.position.set(28, 0, 0);
        const colors = [0x1d3557, 0x457b9d, 0xe63946, 0x2a9d8f];
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 3; col++) {
            const crateMat = new THREE.MeshStandardMaterial({
              color: colors[(row + col) % colors.length],
              roughness: 0.4,
              metalness: 0.6
            });
            const crate = new THREE.Mesh(new THREE.BoxGeometry(6.5, 5.0, 14.0), crateMat);
            crate.position.set(0, 2.5 + row * 5.2, -18 + col * 18);
            containerYard.add(crate);
          }
        }
        group.add(containerYard);
        break;
      }

      case 12: {
        // Staging: Pabellón modular de pruebas con cristal reflectante de 28 m de alto
        const stagingBox = new THREE.Mesh(new THREE.BoxGeometry(32, 28, 30), this.materials.glassCyan);
        stagingBox.position.set(0, 14, 0);
        group.add(stagingBox);

        // Estructura interior de soporte
        const innerFrame = this.createArch(34, 29, this.materials.darkSteel);
        group.add(innerFrame);
        break;
      }

      case 13: {
        // Smoke tests (Playwright): Sonda robótica telescópica de 34 m de alto
        const probeTower = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 3.2, 34, 20), this.materials.lightSteel);
        probeTower.position.set(0, 17, 0);
        group.add(probeTower);

        const sensorHead = new THREE.Mesh(new THREE.SphereGeometry(3.5, 20, 20), new THREE.MeshStandardMaterial({
          color: 0x00d2ff,
          emissive: 0x00d2ff,
          emissiveIntensity: 2.2
        }));
        sensorHead.position.set(0, 34, 0);
        group.add(sensorHead);
        break;
      }

      case 14: {
        // Aprobación Humana: Compuerta monumental de 35 m de alto con barrera móvil de 22 m
        const gateArch = this.createArch(42, 35, this.materials.darkSteel);
        group.add(gateArch);

        // Caseta de control lateral suspendida
        const booth = new THREE.Mesh(new THREE.BoxGeometry(8, 10, 8), this.materials.darkSteel);
        booth.position.set(-24, 16, 0);
        group.add(booth);

        // Barrera móvil de 22 m cruzando la banda completa
        this.humanGateBoom = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 22), this.materials.warningRed);
        this.humanGateBoom.position.set(0, 7.5, 0);
        this.humanGateBoom.rotation.y = Math.PI / 2;
        group.add(this.humanGateBoom);

        // Haz luminoso colosal hacia el Centro de Operaciones (-145, 18, 475) desde Estación 14 (540, 12, 380)
        const targetLocal = new THREE.Vector3(-685, 6, 95);
        const beamLen = targetLocal.length();
        const beamGeo = new THREE.CylinderGeometry(0.85, 0.85, beamLen, 16);
        const beamMat = new THREE.MeshStandardMaterial({
          color: 0x00e676,
          emissive: 0x00e676,
          emissiveIntensity: 3.5,
          transparent: true,
          opacity: 0.75
        });
        this.humanApprovalBeam = new THREE.Mesh(beamGeo, beamMat);
        this.humanApprovalBeam.position.set(
          targetLocal.x * 0.5,
          12 + targetLocal.y * 0.5,
          targetLocal.z * 0.5
        );
        this.humanApprovalBeam.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          targetLocal.clone().normalize()
        );
        group.add(this.humanApprovalBeam);
        break;
      }

      case 15: {
        // Despliegue producción (Canary): 10 torres de tráfico progresivo (18 a 28 m)
        const canaryGroup = new THREE.Group();
        canaryGroup.position.set(0, 0, 0);
        for (let i = 0; i < 10; i++) {
          const height = 18 + i * 1.1;
          const pylon = new THREE.Mesh(
            new THREE.CylinderGeometry(0.8, 1.2, height, 16),
            new THREE.MeshStandardMaterial({
              color: 0x16b364,
              emissive: 0x16b364,
              emissiveIntensity: 1.8 + i * 0.15
            })
          );
          pylon.position.set(-22 + i * 4.9, height / 2, 10);
          canaryGroup.add(pylon);
          this.canaryPylons.push(pylon);
        }
        group.add(canaryGroup);
        break;
      }

      case 16: {
        // Verificación posterior: Torre de observación de 42 m con radar parabólico gigante (Sentry)
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 4.5, 42, 24), this.materials.darkSteel);
        tower.position.set(0, 21, 0);
        group.add(tower);

        this.sentryRadar = new THREE.Group();
        this.sentryRadar.position.set(0, 42, 0);
        const dish = new THREE.Mesh(
          new THREE.SphereGeometry(7.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.3),
          new THREE.MeshStandardMaterial({
            color: 0x6d4aff,
            emissive: 0x6d4aff,
            emissiveIntensity: 1.5,
            side: THREE.DoubleSide
          })
        );
        dish.rotation.x = -Math.PI / 2.8;
        this.sentryRadar.add(dish);
        group.add(this.sentryRadar);
        break;
      }

      case 17: {
        // Rollback: Grúa pórtico colosal de 34 m de alto × 44 m de ancho sobre el shunt de retorno
        const crane = this.createArch(44, 34, new THREE.MeshStandardMaterial({
          color: 0x6d4aff,
          roughness: 0.35,
          metalness: 0.65
        }));
        group.add(crane);
        break;
      }

      case 18: {
        // Reporte y notificación: Mástil piramidal de telecomunicaciones de 44 m de alto
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 3.5, 44, 16), this.materials.lightSteel);
        mast.position.set(0, 22, 0);
        group.add(mast);

        const beacon = new THREE.Mesh(new THREE.SphereGeometry(2.0, 16, 16), this.materials.lampOk);
        beacon.position.set(0, 44, 0);
        group.add(beacon);
        break;
      }
    }

    // Registrar mallas para detección de clics interactivos
    group.traverse(child => {
      if (child.isMesh) {
        child.userData = group.userData;
        this.stationMeshes.push(child);
      }
    });
  }

  createArch(width, height, material) {
    const archGroup = new THREE.Group();
    const pillarGeo = new THREE.BoxGeometry(3.0, height, 3.5);
    const left = new THREE.Mesh(pillarGeo, material);
    left.position.set(-width / 2, height / 2, 0);
    left.castShadow = true;
    archGroup.add(left);

    const right = new THREE.Mesh(pillarGeo, material);
    right.position.set(width / 2, height / 2, 0);
    right.castShadow = true;
    archGroup.add(right);

    const beamGeo = new THREE.BoxGeometry(width + 3.0, 3.5, 4.0);
    const top = new THREE.Mesh(beamGeo, material);
    top.position.set(0, height, 0);
    top.castShadow = true;
    archGroup.add(top);

    return archGroup;
  }

  buildFinalDashboardScreen() {
    // =========================================================================
    // PANTALLA FINAL (FASE T): 90 m de ancho × 50 m de alto, de pie mirando al frente
    // =========================================================================
    this.dashboardScreenGen = new CicdDashboardScreen({ width: 2048, height: 1024 });
    const screenTex = this.dashboardScreenGen.getTexture();

    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissive: 0xffffff,
      emissiveMap: screenTex,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.1
    });

    const screenUserData = {
      isCicdFinalScreen: true,
      dashboardUrl: 'http://localhost:5174/?route=cicd'
    };

    const screenGeo = new THREE.BoxGeometry(90, 50, 1.8);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    // Centro a Y = 37 m (base a Y = 12 m, tope a Y = 62 m)
    screenMesh.position.set(0, 37, 605);
    screenMesh.castShadow = true;
    screenMesh.userData = screenUserData;
    this.root.add(screenMesh);

    this.finalScreenMesh = screenMesh;
    this.finalScreenMat = screenMat;
    this.stationMeshes.push(screenMesh);

    // Marco perimetral luminoso (realce de borde externo, fuera del área de 90 × 50 m para no tapar contenido)
    this.finalScreenBorderMat = new THREE.MeshStandardMaterial({
      color: 0x00d2ff,
      emissive: 0x00d2ff,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.4,
      transparent: true,
      opacity: 0.65
    });

    this.finalScreenBorderGroup = new THREE.Group();
    this.finalScreenBorderGroup.position.set(0, 37, 605);
    const borderThickness = 0.7;
    const borderDepth = 2.05;

    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(90 + borderThickness * 2, borderThickness, borderDepth),
      this.finalScreenBorderMat
    );
    topBar.position.set(0, 25 + borderThickness / 2, 0);

    const bottomBar = new THREE.Mesh(
      new THREE.BoxGeometry(90 + borderThickness * 2, borderThickness, borderDepth),
      this.finalScreenBorderMat
    );
    bottomBar.position.set(0, -25 - borderThickness / 2, 0);

    const leftBar = new THREE.Mesh(
      new THREE.BoxGeometry(borderThickness, 50, borderDepth),
      this.finalScreenBorderMat
    );
    leftBar.position.set(-45 - borderThickness / 2, 0, 0);

    const rightBar = new THREE.Mesh(
      new THREE.BoxGeometry(borderThickness, 50, borderDepth),
      this.finalScreenBorderMat
    );
    rightBar.position.set(45 + borderThickness / 2, 0, 0);

    [topBar, bottomBar, leftBar, rightBar].forEach((bar) => {
      bar.userData = screenUserData;
      this.finalScreenBorderGroup.add(bar);
      this.stationMeshes.push(bar);
    });
    this.root.add(this.finalScreenBorderGroup);

    // Etiqueta pequeña «Clic para abrir el dashboard» bajo el borde inferior (Y = 9.2 m, fuera de la pantalla)
    const badgeCanvas = document.createElement('canvas');
    badgeCanvas.width = 768;
    badgeCanvas.height = 112;
    const bCtx = badgeCanvas.getContext('2d');
    if (bCtx) {
      bCtx.fillStyle = 'rgba(9, 14, 24, 0.92)';
      bCtx.beginPath();
      bCtx.roundRect(6, 6, 756, 100, 26);
      bCtx.fill();
      bCtx.lineWidth = 4;
      bCtx.strokeStyle = '#00d2ff';
      bCtx.stroke();

      bCtx.fillStyle = '#38bdf8';
      bCtx.font = '800 34px Figtree, "IBM Plex Sans", sans-serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText('↗ Clic para abrir el dashboard', 384, 56);
    }
    const badgeTex = new THREE.CanvasTexture(badgeCanvas);
    badgeTex.colorSpace = THREE.SRGBColorSpace || 'srgb';
    this.finalScreenBadgeMat = new THREE.MeshStandardMaterial({
      map: badgeTex,
      emissive: 0xffffff,
      emissiveMap: badgeTex,
      emissiveIntensity: 0.65,
      transparent: true,
      roughness: 0.2
    });
    const badgeMesh = new THREE.Mesh(new THREE.PlaneGeometry(21, 3.1), this.finalScreenBadgeMat);
    // La pantalla es de pie mirando hacia -Z y +Z; ponemos la etiqueta en ambas caras bajo la base (Y = 9.3 m < 12 m)
    const badgeBack = new THREE.Mesh(new THREE.PlaneGeometry(21, 3.1), this.finalScreenBadgeMat);
    badgeBack.rotation.y = Math.PI;
    badgeBack.position.set(0, 0, -2.0);
    badgeMesh.add(badgeBack);

    badgeMesh.position.set(0, 9.3, 606.0);
    badgeMesh.userData = screenUserData;
    badgeBack.userData = screenUserData;
    this.finalScreenClickBadge = badgeMesh;
    this.root.add(badgeMesh);
    this.stationMeshes.push(badgeMesh, badgeBack);

    // Cuatro pilares monolíticos de soporte estructural
    const standGeo = new THREE.BoxGeometry(3.5, 12, 4.0);
    for (let x of [-35, -12, 12, 35]) {
      const stand = new THREE.Mesh(standGeo, this.materials.darkSteel);
      stand.position.set(x, 6, 605);
      this.root.add(stand);
    }

    // Letrero superior monumental de la pantalla final: 12 m de alto
    const headerSprite = this.createLabelSprite(
      'FASE T · REPORTING & TELEMETRÍA LLMOPS',
      '#3a4352',
      '#ffffff',
      12.0,
      'AUDITORÍA CONTINUA Y EVALUACIONES DEVMINUS'
    );
    headerSprite.position.set(0, 68, 605);
    this.root.add(headerSprite);
  }

  setFinalScreenHovered(isHovered) {
    if (this.isFinalScreenHovered === isHovered) return;
    this.isFinalScreenHovered = isHovered;

    if (this.finalScreenBorderMat) {
      this.finalScreenBorderMat.color.setHex(isHovered ? 0x38bdf8 : 0x00d2ff);
      this.finalScreenBorderMat.emissive.setHex(isHovered ? 0x00f0ff : 0x00d2ff);
      this.finalScreenBorderMat.emissiveIntensity = isHovered ? 2.4 : 0.45;
      this.finalScreenBorderMat.opacity = isHovered ? 0.98 : 0.65;
    }
    if (this.finalScreenMat) {
      this.finalScreenMat.emissiveIntensity = isHovered ? 0.74 : 0.55;
    }
    if (this.finalScreenBadgeMat) {
      this.finalScreenBadgeMat.emissiveIntensity = isHovered ? 1.15 : 0.65;
    }
    if (this.finalScreenClickBadge) {
      this.finalScreenClickBadge.scale.setScalar(isHovered ? 1.07 : 1.0);
    }
  }

  buildCampusTreeLine() {
    // Franja de árboles en X = +660 (local X = 120): árboles de 18 a 20 m de alto
    const treeX = 120;
    const zPositions = [];
    for (let i = 0; i < 40; i++) {
      const z = -220 + i * 21;
      // Dejar vano frente al Robot Grok de SpaceX en Z ≈ -60
      if (this.isCampusMode && Math.abs(z - (-60)) < 24) continue;
      zPositions.push(z);
    }
    const count = zPositions.length;
    const trunkGeo = new THREE.CylinderGeometry(0.8, 1.2, 6, 8);
    const foliageGeo = new THREE.ConeGeometry(5.0, 14, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2e5a27, roughness: 0.8 });

    const trunksMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const foliageMesh = new THREE.InstancedMesh(foliageGeo, foliageMat, count);
    const matTrunk = new THREE.Matrix4();
    const matFoliage = new THREE.Matrix4();

    zPositions.forEach((z, i) => {
      matTrunk.setPosition(treeX, 3.4, z);
      trunksMesh.setMatrixAt(i, matTrunk);

      matFoliage.setPosition(treeX, 13.4, z);
      foliageMesh.setMatrixAt(i, matFoliage);
    });
    trunksMesh.instanceMatrix.needsUpdate = true;
    foliageMesh.instanceMatrix.needsUpdate = true;
    this.root.add(trunksMesh);
    this.root.add(foliageMesh);
  }

  buildNeighborReferenceVolumes() {
    // Volúmenes semitransparentes de referencia del campus: opacidad baja 0.28 y letreros grandes (18 m)
    const ghostMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.28,
      roughness: 0.85,
      metalness: 0.1
    });

    CICD_NEIGHBORS.forEach(nb => {
      const geo = new THREE.BoxGeometry(nb.size.width, nb.height, nb.size.depth);
      const mesh = new THREE.Mesh(geo, ghostMat);
      mesh.position.set(nb.center.x, nb.height / 2, nb.center.z);
      this.neighborsGroup.add(mesh);

      // Etiqueta flotante gigante del vecino: 18 m de alto
      const label = this.createLabelSprite(nb.label, '#1e293b', '#ffffff', 18.0, `${nb.size.width} × ${nb.size.depth} m`);
      label.position.set(nb.center.x, nb.height + 14, nb.center.z);
      this.neighborsGroup.add(label);
    });
  }

  setNeighborsVisible(visible) {
    this.neighborsVisible = visible;
    this.neighborsGroup.visible = visible;
  }

  initContinuousFlow() {
    // Generar 12 piezas de 9 × 4.5 × 9 m que avanzan de forma continua
    const pieceCount = 12;
    const spacing = 820 / pieceCount;

    for (let i = 0; i < pieceCount; i++) {
      const origin = WORK_ORIGINS[i % WORK_ORIGINS.length];
      const pieceGroup = new THREE.Group();

      // Malla del contenedor luminoso de 9 × 4.5 × 9 m
      const crateMat = new THREE.MeshStandardMaterial({
        color: origin.color,
        emissive: origin.emissive,
        emissiveIntensity: 2.2,
        roughness: 0.25,
        metalness: 0.45
      });
      const box = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.5, 9.0), crateMat);
      pieceGroup.add(box);

      // Marco de contorno luminoso
      const edgeGeo = new THREE.BoxGeometry(9.4, 4.8, 9.4);
      const edgeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: origin.emissive,
        emissiveIntensity: 1.2,
        wireframe: true
      });
      const edge = new THREE.Mesh(edgeGeo, edgeMat);
      pieceGroup.add(edge);

      pieceGroup.position.set(0, 7.4, -220 + i * spacing);
      this.root.add(pieceGroup);
      this.continuousPieces.push({
        group: pieceGroup,
        origin,
        speed: 20
      });
    }
  }

  playScenario(type = 'pass') {
    this.activeScenario = type;
    this.scenarioState = {
      elapsed: 0,
      phase: 0,
      speed: 1.0,
      currentZ: -215,
      state: 'running'
    };

    if (this.scenarioPiece) {
      this.root.remove(this.scenarioPiece);
    }
    this.scenarioPiece = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x00d2ff,
      emissive: 0x00d2ff,
      emissiveIntensity: 2.8,
      roughness: 0.2
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.5, 9.0), mat);
    this.scenarioPiece.add(box);
    this.scenarioPiece.position.set(0, 7.4, -215);
    this.root.add(this.scenarioPiece);
  }

  update(delta, elapsed, cameraPos) {
    // 1. Texturas de bandas en movimiento
    if (this.mainBeltTexture) {
      this.mainBeltTexture.offset.y -= delta * 0.12;
    }
    if (this.returnBeltTexture) {
      this.returnBeltTexture.offset.y += delta * 0.15;
    }

    // 2. Rotación radar de Sentry (estación 16)
    if (this.sentryRadar) {
      this.sentryRadar.rotation.y += delta * 1.5;
    }

    // 3. Pistones hidráulicos de Docker (estación 11)
    if (this.dockerPistons.length > 0) {
      this.dockerPistons.forEach((p, idx) => {
        p.position.y = 30 + Math.sin(elapsed * 2.5 + idx * Math.PI) * 4.0;
      });
    }

    // 4. Pulso haz de aprobación humana
    if (this.humanApprovalBeam) {
      this.humanApprovalBeam.material.opacity = 0.5 + Math.sin(elapsed * 4) * 0.3;
    }

    // 5. Flujo continuo de piezas ordinarias
    this.continuousPieces.forEach(p => {
      p.group.position.z += p.speed * delta;
      if (p.group.position.z > 610) {
        p.group.position.z = -220;
      }
    });

    // 6. Lógica de escenarios interactivos
    if (this.activeScenario && this.scenarioPiece) {
      this.updateScenarioLogic(delta, elapsed);
    }
  }

  updateScenarioLogic(delta, elapsed) {
    const sc = this.scenarioState;
    sc.elapsed += delta;

    if (this.activeScenario === 'pass') {
      sc.currentZ += delta * 40;
      this.scenarioPiece.position.z = sc.currentZ;

      // Parada breve en aprobación humana (z = 380)
      if (sc.currentZ >= 370 && sc.currentZ <= 385 && sc.phase === 0) {
        if (this.humanGateBoom) this.humanGateBoom.rotation.z = Math.PI / 2.5; // abierta
        sc.phase = 1;
      }
      if (sc.currentZ > 605) {
        sc.currentZ = -215;
        sc.phase = 0;
      }
    } else if (this.activeScenario === 'fail') {
      // Falla en evals (z = 100)
      if (sc.currentZ < 100) {
        sc.currentZ += delta * 40;
        this.scenarioPiece.position.z = sc.currentZ;
      } else if (sc.phase === 0) {
        const lamp = this.stationLamps.get(9);
        if (lamp) lamp.material.color.set(0xff3b30);
        this.scenarioPiece.children[0].material.color.set(0xff3b30);
        this.scenarioPiece.children[0].material.emissive.set(0xff3b30);
        sc.phase = 1;
      } else if (sc.phase === 1) {
        // Desvío diagonal hacia banda de retorno (x: 0 -> -100)
        this.scenarioPiece.position.x -= delta * 70;
        this.scenarioPiece.position.z += delta * 12;
        this.scenarioPiece.position.y = 7.4 - (Math.abs(this.scenarioPiece.position.x) / 100) * 2.4;
        if (this.scenarioPiece.position.x <= -100) {
          this.scenarioPiece.position.x = -100;
          this.scenarioPiece.position.y = 5.0; // altura en banda de retorno
          sc.phase = 2;
        }
      } else if (sc.phase === 2) {
        this.scenarioPiece.position.z -= delta * 50;
        if (this.scenarioPiece.position.z <= -220) {
          sc.currentZ = -215;
          this.scenarioPiece.position.x = 0;
          this.scenarioPiece.position.y = 7.4;
          sc.phase = 0;
        }
      }
    } else if (this.activeScenario === 'roll') {
      // Rollback en estación 16-17 (z = 500)
      if (sc.currentZ < 490) {
        sc.currentZ += delta * 50;
        this.scenarioPiece.position.z = sc.currentZ;
      } else if (sc.phase === 0) {
        const lamp = this.stationLamps.get(16);
        if (lamp) lamp.material.color.set(0xff3b30);
        sc.phase = 1;
      } else if (sc.phase === 1) {
        // Transferir hacia banda de retorno
        this.scenarioPiece.position.x -= delta * 65;
        this.scenarioPiece.position.z += delta * 15;
        this.scenarioPiece.position.y = 7.4 - (Math.abs(this.scenarioPiece.position.x) / 100) * 2.4;
        if (this.scenarioPiece.position.x <= -100) {
          this.scenarioPiece.position.x = -100;
          this.scenarioPiece.position.y = 5.0;
          sc.phase = 2;
        }
      } else if (sc.phase === 2) {
        this.scenarioPiece.position.z -= delta * 60;
        if (this.scenarioPiece.position.z <= -220) {
          sc.currentZ = -215;
          this.scenarioPiece.position.x = 0;
          this.scenarioPiece.position.y = 7.4;
          sc.phase = 0;
        }
      }
    }
  }

  dispose() {
    if (this.root && this.scene) {
      this.scene.remove(this.root);
    }
    if (this.neighborsGroup && this.scene) {
      this.scene.remove(this.neighborsGroup);
    }
  }
}
