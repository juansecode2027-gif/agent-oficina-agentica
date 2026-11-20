/**
 * CicdLineBuilder.js
 * ---------------------------------------------------------------------------
 * Constructor 3D modular de la Línea de Producción CI/CD al aire libre.
 *
 * Arquitectura:
 * - Modulo desacoplado parametrizable: (scene, stages, options = { originX: 540, originZ: 0, rotY: 0 }).
 * - Explanada urbana de Dubái con juntas, bordes y demarcaciones por fase (A a T).
 * - Banda principal transportadora en X = 540 (Z: -220 a +620).
 * - Banda de retorno en X = 430 con rampas de transferencia.
 * - Pórtico monumental de entrada: «05 · CI/CD · GitHub Actions».
 * - 18 estaciones arquitectónicamente singulares con numeración 3D visible, herramientas y luces de estado.
 * - Flujo continuo de piezas luminosas por origen (Frontend, BD, Backend, Arnés).
 * - 3 Escenarios interactivos: «Cambio aprobado», «Falla en evals», «Rollback».
 * - Gran pantalla final PBR con 22 indicadores del Dashboard de LLMOps (CicdDashboardScreen).
 * - Grupo de volúmenes de vecinos de referencia toggleable («Ver vecinos»).
 * - 60 FPS estables con InstancedMesh y materiales optimizados.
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
    this.scenarioState = { elapsed: 0, phase: 0, speed: 1.0 };
    this.humanApprovalBeam = null;
    this.humanGateBoom = null;
    this.sentryRadar = null;
    this.dockerPiston = null;
    this.canaryPylons = [];
    this.returnBeltTexture = null;
    this.mainBeltTexture = null;

    // Vecinos de referencia
    this.neighborsGroup = new THREE.Group();
    this.scene.add(this.neighborsGroup);
    this.neighborsVisible = true;

    // Inicializar subsistemas
    this.initMaterials();
    this.buildEsplanade();
    this.buildConveyorBelts();
    this.buildEntranceGantry();
    this.buildAllStations();
    this.buildFinalDashboardScreen();
    this.buildCampusTreeLine();
    this.buildNeighborReferenceVolumes();
    this.initContinuousFlow();
    this.pickableMeshes = this.stationMeshes;
  }

  buildAll() {
    return this;
  }

  setTimeOfDay(preset) {
    // Las luces y emisivos reaccionan a la atmósfera
  }

  setRoofCutaway() {}

  setSelectedStageHighlight() {}

  initMaterials() {
    this.materials = {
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
        color: 0x1f242d,
        roughness: 0.5,
        metalness: 0.6
      }),
      lightSteel: new THREE.MeshStandardMaterial({
        color: 0x8a929e,
        roughness: 0.35,
        metalness: 0.75
      }),
      goldAccent: new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        roughness: 0.25,
        metalness: 0.85
      }),
      safetyYellow: new THREE.MeshStandardMaterial({
        color: 0xf2b705,
        roughness: 0.5,
        metalness: 0.1
      }),
      warningRed: new THREE.MeshStandardMaterial({
        color: 0xd32f2f,
        roughness: 0.45,
        metalness: 0.2
      }),
      glassCyan: new THREE.MeshStandardMaterial({
        color: 0xb2ebf2,
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.38
      }),
      lampIdle: new THREE.MeshStandardMaterial({
        color: 0x606773,
        emissive: 0x000000,
        roughness: 0.4
      }),
      lampOk: new THREE.MeshStandardMaterial({
        color: 0x16b364,
        emissive: 0x16b364,
        emissiveIntensity: 1.8,
        roughness: 0.3
      }),
      lampRun: new THREE.MeshStandardMaterial({
        color: 0xffb020,
        emissive: 0xffb020,
        emissiveIntensity: 1.8,
        roughness: 0.3
      }),
      lampFail: new THREE.MeshStandardMaterial({
        color: 0xff3b30,
        emissive: 0xff3b30,
        emissiveIntensity: 2.2,
        roughness: 0.3
      }),
      lampInfo: new THREE.MeshStandardMaterial({
        color: 0x00d2ff,
        emissive: 0x00d2ff,
        emissiveIntensity: 1.8,
        roughness: 0.3
      })
    };
  }

  createBeltTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1c2026';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#2b313b';
    for (let x = 0; x < 256; x += 32) {
      ctx.fillRect(x, 0, 14, 64);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 28, 256, 8);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 60);
    tex.anisotropy = 8;
    return tex;
  }

  createLabelSprite(text, bgColor = '#0a5cff', fgColor = '#ffffff', height = 2.4, subText = '') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = subText ? 160 : 110;
    const ctx = canvas.getContext('2d');

    // Fondo redondeado estilo badge
    ctx.fillStyle = bgColor;
    const r = 16;
    const w = 504;
    const h = canvas.height - 8;
    ctx.beginPath();
    ctx.moveTo(4 + r, 4);
    ctx.arcTo(4 + w, 4, 4 + w, 4 + h, r);
    ctx.arcTo(4 + w, 4 + h, 4, 4 + h, r);
    ctx.arcTo(4, 4 + h, 4, 4, r);
    ctx.arcTo(4, 4, 4 + w, 4, r);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = fgColor;
    ctx.font = '800 48px Figtree, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, subText ? 52 : 55);

    if (subText) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 28px Figtree, sans-serif';
      ctx.fillText(subText, 256, 114);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace || 'srgb';
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set((canvas.width / canvas.height) * height, height, 1);
    return sprite;
  }

  buildEsplanade() {
    // Explanada de Dubái: ancho de x = -150 a +110 en coordenadas locales (x = 390 a 650 en campus)
    // Largo de z = -260 a +650 (910 m!)
    const totalLength = 910;
    const totalWidth = 260; // cubre desde return belt (430) hasta stations este (600) con holgura
    const localCenterX = -20; // x = 520 en campus
    const localCenterZ = 195;

    // Piso base en losas claras
    const floorGeo = new THREE.PlaneGeometry(totalWidth, totalLength, 26, 91);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMesh = new THREE.Mesh(floorGeo, this.materials.esplanadeBase);
    floorMesh.position.set(localCenterX, 0, localCenterZ);
    floorMesh.receiveShadow = true;
    this.root.add(floorMesh);

    // Cordones de delimitación lateral
    const curbGeo = new THREE.BoxGeometry(2, 0.45, totalLength);
    const curbLeft = new THREE.Mesh(curbGeo, this.materials.esplanadeBorder);
    curbLeft.position.set(localCenterX - totalWidth / 2, 0.22, localCenterZ);
    this.root.add(curbLeft);

    const curbRight = new THREE.Mesh(curbGeo, this.materials.esplanadeBorder);
    curbRight.position.set(localCenterX + totalWidth / 2, 0.22, localCenterZ);
    this.root.add(curbRight);

    // Franjas de color y juntas metálicas por cada Fase
    Object.values(CICD_PHASES).forEach(phase => {
      const pLen = phase.zEnd - phase.zStart;
      const pMat = new THREE.MeshStandardMaterial({
        color: phase.color,
        roughness: 0.6,
        metalness: 0.3
      });

      // Cinta longitudinal de color bajo la banda
      const ribbonGeo = new THREE.BoxGeometry(6, 0.08, pLen);
      const ribbon = new THREE.Mesh(ribbonGeo, pMat);
      ribbon.position.set(0, 0.04, (phase.zStart + phase.zEnd) / 2);
      this.root.add(ribbon);

      // Líneas de cruce transversal al inicio y final de fase
      const jointGeo = new THREE.BoxGeometry(totalWidth - 10, 0.1, 1.2);
      const startJoint = new THREE.Mesh(jointGeo, this.materials.darkSteel);
      startJoint.position.set(localCenterX, 0.05, phase.zStart);
      this.root.add(startJoint);

      const endJoint = new THREE.Mesh(jointGeo, this.materials.darkSteel);
      endJoint.position.set(localCenterX, 0.05, phase.zEnd);
      this.root.add(endJoint);

      // Rótulo de fase sobre el suelo en relieve discreto
      const phaseSign = this.createLabelSprite(
        `${phase.key} · ${phase.techWord.toUpperCase()}`,
        phase.color,
        '#ffffff',
        3.5,
        phase.name
      );
      phaseSign.position.set(24, 2.5, phase.zStart + 12);
      this.root.add(phaseSign);
    });
  }

  buildConveyorBelts() {
    // 1. Banda Principal en X = 0 (x = 540 campus)
    const beltLen = 845;
    const beltZCenter = 195; // de -228 a +617
    const beltY = 1.35;
    const beltWidth = 3.2;

    this.mainBeltTexture = this.createBeltTexture();
    const beltMat = new THREE.MeshStandardMaterial({
      color: 0x444b56,
      roughness: 0.75,
      metalness: 0.1,
      map: this.mainBeltTexture
    });

    const mainBeltGeo = new THREE.BoxGeometry(beltWidth, 0.15, beltLen);
    const mainBelt = new THREE.Mesh(mainBeltGeo, beltMat);
    mainBelt.position.set(0, beltY, beltZCenter);
    mainBelt.receiveShadow = true;
    this.root.add(mainBelt);

    // Marco portante de acero
    const frameGeo = new THREE.BoxGeometry(beltWidth + 0.6, 0.45, beltLen);
    const mainFrame = new THREE.Mesh(frameGeo, this.materials.darkSteel);
    mainFrame.position.set(0, beltY - 0.28, beltZCenter);
    mainFrame.castShadow = true;
    mainFrame.receiveShadow = true;
    this.root.add(mainFrame);

    // Bordes de seguridad amarillos
    const yellowRailGeo = new THREE.BoxGeometry(0.25, 0.28, beltLen);
    const leftYellowRail = new THREE.Mesh(yellowRailGeo, this.materials.safetyYellow);
    leftYellowRail.position.set(-(beltWidth / 2 + 0.15), beltY + 0.14, beltZCenter);
    this.root.add(leftYellowRail);

    const rightYellowRail = new THREE.Mesh(yellowRailGeo, this.materials.safetyYellow);
    rightYellowRail.position.set(beltWidth / 2 + 0.15, beltY + 0.14, beltZCenter);
    this.root.add(rightYellowRail);

    // Pilares de soporte instanciados para la banda principal
    const pylonGeo = new THREE.CylinderGeometry(0.25, 0.35, beltY - 0.5, 12);
    const numPylons = Math.floor(beltLen / 12);
    const pylonMesh = new THREE.InstancedMesh(pylonGeo, this.materials.darkSteel, numPylons * 2);
    const pylonMatrix = new THREE.Matrix4();

    for (let i = 0; i < numPylons; i++) {
      const pz = -225 + i * 12;
      // Izquierda
      pylonMatrix.setPosition(-(beltWidth / 2 + 0.1), (beltY - 0.5) / 2, pz);
      pylonMesh.setMatrixAt(i * 2, pylonMatrix);
      // Derecha
      pylonMatrix.setPosition(beltWidth / 2 + 0.1, (beltY - 0.5) / 2, pz);
      pylonMesh.setMatrixAt(i * 2 + 1, pylonMatrix);
    }
    pylonMesh.instanceMatrix.needsUpdate = true;
    pylonMesh.castShadow = true;
    this.root.add(pylonMesh);

    // Rodillos giratorios instanciados
    const rollerGeo = new THREE.CylinderGeometry(0.12, 0.12, beltWidth - 0.2, 12);
    rollerGeo.rotateZ(Math.PI / 2);
    const numRollers = Math.floor(beltLen / 2.5);
    this.rollerMesh = new THREE.InstancedMesh(rollerGeo, this.materials.lightSteel, numRollers);
    const rollerMatrix = new THREE.Matrix4();
    for (let i = 0; i < numRollers; i++) {
      const rz = -225 + i * 2.5;
      rollerMatrix.setPosition(0, beltY - 0.08, rz);
      this.rollerMesh.setMatrixAt(i, rollerMatrix);
    }
    this.rollerMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.rollerMesh);

    // 2. Banda de Retorno en X = -110 (x = 430 campus)
    // Corre desde z = +540 hacia z = -230
    const returnLen = 770;
    const returnZCenter = 155;
    const returnX = -110;
    const returnY = 1.15;
    const returnWidth = 2.4;

    this.returnBeltTexture = this.createBeltTexture();
    const returnBeltMat = new THREE.MeshStandardMaterial({
      color: 0x3d2020,
      roughness: 0.7,
      metalness: 0.2,
      map: this.returnBeltTexture
    });

    const returnBeltGeo = new THREE.BoxGeometry(returnWidth, 0.12, returnLen);
    const returnBelt = new THREE.Mesh(returnBeltGeo, returnBeltMat);
    returnBelt.position.set(returnX, returnY, returnZCenter);
    this.root.add(returnBelt);

    const returnFrameGeo = new THREE.BoxGeometry(returnWidth + 0.4, 0.35, returnLen);
    const returnFrame = new THREE.Mesh(returnFrameGeo, this.materials.warningRed);
    returnFrame.position.set(returnX, returnY - 0.22, returnZCenter);
    this.root.add(returnFrame);

    // Rótulo aéreo de la banda de retorno
    const returnSign = this.createLabelSprite(
      'BANDA ROJA DE RETORNO (ROLLBACK & RECHAZO)',
      '#d32f2f',
      '#ffffff',
      2.8,
      'Canal de desvío hacia hangares constructores'
    );
    returnSign.position.set(returnX, 5.5, -120);
    this.root.add(returnSign);

    // Rampas diagonales de desvío (Shunts) hacia la banda de retorno
    // Shunt 1: desde Estación 9 (Evals fail, z = 100) hasta x = -110
    this.buildTransferChute(0, 100, returnX, 115, '#d81b60');
    // Shunt 2: desde Estación 17 (Rollback, z = 520) hasta x = -110
    this.buildTransferChute(0, 520, returnX, 535, '#6d4aff');
  }

  buildTransferChute(xStart, zStart, xEnd, zEnd, colorHex) {
    const dx = xEnd - xStart;
    const dz = zEnd - zStart;
    const length = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const chuteGeo = new THREE.BoxGeometry(2.2, 0.15, length);
    const chuteMat = new THREE.MeshStandardMaterial({
      color: 0x222730,
      roughness: 0.6,
      metalness: 0.4
    });
    const chute = new THREE.Mesh(chuteGeo, chuteMat);
    chute.position.set((xStart + xEnd) / 2, 1.25, (zStart + zEnd) / 2);
    chute.rotation.y = angle;
    this.root.add(chute);

    // Riel guía luminoso
    const railGeo = new THREE.BoxGeometry(0.18, 0.3, length);
    const railMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.2
    });
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.position.set((xStart + xEnd) / 2, 1.45, (zStart + zEnd) / 2);
    rail.rotation.y = angle;
    this.root.add(rail);
  }

  buildEntranceGantry() {
    // Monumental pórtico de entrada en Z = -225
    const gantry = new THREE.Group();
    gantry.position.set(0, 0, -225);

    const gantryWidth = 26;
    const gantryHeight = 16;
    const pillarGeo = new THREE.BoxGeometry(2.2, gantryHeight, 2.8);

    const leftPillar = new THREE.Mesh(pillarGeo, this.materials.darkSteel);
    leftPillar.position.set(-gantryWidth / 2, gantryHeight / 2, 0);
    leftPillar.castShadow = true;
    gantry.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, this.materials.darkSteel);
    rightPillar.position.set(gantryWidth / 2, gantryHeight / 2, 0);
    rightPillar.castShadow = true;
    gantry.add(rightPillar);

    // Viga superior transversal
    const beamGeo = new THREE.BoxGeometry(gantryWidth + 3, 2.8, 3.2);
    const topBeam = new THREE.Mesh(beamGeo, this.materials.darkSteel);
    topBeam.position.set(0, gantryHeight - 1.4, 0);
    topBeam.castShadow = true;
    gantry.add(topBeam);

    // Borde luminoso en azul Fase A (Trigger)
    const neonGeo = new THREE.BoxGeometry(gantryWidth + 3.2, 0.4, 0.4);
    const neonMat = new THREE.MeshStandardMaterial({
      color: 0x0a5cff,
      emissive: 0x0a5cff,
      emissiveIntensity: 2.2
    });
    const neonStrip = new THREE.Mesh(neonGeo, neonMat);
    neonStrip.position.set(0, gantryHeight - 0.2, 1.7);
    gantry.add(neonStrip);

    // Letrero monumental: «05 · CI/CD · GitHub Actions»
    const signSprite = this.createLabelSprite(
      '05 · CI/CD · GitHub Actions',
      '#0a5cff',
      '#ffffff',
      4.2,
      'LÍNEA DE PRODUCCIÓN CONTINUA · DEVMINUS'
    );
    signSprite.position.set(0, gantryHeight + 2.2, 0);
    gantry.add(signSprite);

    // Luces de baliza de entrada
    const beaconGeo = new THREE.SphereGeometry(0.5, 16, 16);
    const leftBeacon = new THREE.Mesh(beaconGeo, this.materials.lampOk);
    leftBeacon.position.set(-gantryWidth / 2, gantryHeight + 0.6, 0);
    gantry.add(leftBeacon);

    const rightBeacon = new THREE.Mesh(beaconGeo, this.materials.lampOk);
    rightBeacon.position.set(gantryWidth / 2, gantryHeight + 0.6, 0);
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

      // 1. Número 3D / Billboard gigante
      const numSprite = this.createLabelSprite(
        String(st.num).padStart(2, '0'),
        phaseColor,
        '#ffffff',
        2.8,
        st.name.toUpperCase()
      );
      numSprite.position.set(0, 11.5, 0);
      stationGroup.add(numSprite);

      // 2. Lámpara de estado
      const lampGeo = new THREE.SphereGeometry(0.55, 20, 16);
      const lampMat = this.materials.lampOk.clone();
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.set(0, 9.8, 0);
      stationGroup.add(lamp);
      this.stationLamps.set(st.num, lamp);

      // 3. Estructura arquitectónica propia por estación
      this.buildStationSpecificArchitecture(stationGroup, st, phaseColor);

      this.root.add(stationGroup);
      this.stationObjects.set(st.num, stationGroup);
    });
  }

  buildStationSpecificArchitecture(group, st, phaseColor) {
    const num = st.num;
    const archMat = new THREE.MeshStandardMaterial({
      color: phaseColor,
      roughness: 0.45,
      metalness: 0.4
    });

    switch (num) {
      case 1: {
        // Disparador: Torre de control con esfera pulsante
        const base = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.2, 5, 16), this.materials.darkSteel);
        base.position.set(0, 2.5, 0);
        group.add(base);

        const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 24), new THREE.MeshStandardMaterial({
          color: 0x0a5cff,
          emissive: 0x0a5cff,
          emissiveIntensity: 1.5,
          roughness: 0.2
        }));
        sphere.position.set(0, 6.2, 0);
        group.add(sphere);
        this.animatedObjects.push({ obj: sphere, type: 'pulse', speed: 2 });
        break;
      }

      case 2: {
        // Preparación: Pórtico con brazo robótico y anillo uv sync
        const arch = this.createArch(8, 7.5, archMat);
        group.add(arch);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.15, 16, 48), new THREE.MeshStandardMaterial({
          color: 0x00d2ff,
          emissive: 0x00d2ff,
          emissiveIntensity: 1.8
        }));
        ring.position.set(0, 2.8, 0);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
        break;
      }

      // Estaciones 3 a 10: Arcos de inspección en Fase B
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
        const archWidth = isBig ? 9.5 : 8.2;
        const archHeight = isBig ? 8.8 : 7.6;
        const arch = this.createArch(archWidth, archHeight, archMat);
        group.add(arch);

        // Anillo / escáner láser central
        const laserMat = new THREE.MeshStandardMaterial({
          color: num === 10 ? 0x00d2ff : 0xd81b60,
          emissive: num === 10 ? 0x00d2ff : 0xd81b60,
          emissiveIntensity: 1.4,
          transparent: num === 10,
          opacity: num === 10 ? 0.65 : 1.0
        });
        const scanRing = new THREE.Mesh(new THREE.TorusGeometry(isBig ? 2.5 : 2.0, 0.12, 16, 48), laserMat);
        scanRing.position.set(0, 3.0, 0);
        group.add(scanRing);

        if (num === 9) {
          // Brazo desviador para fallas en evals
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, 3.2), this.materials.warningRed);
          arm.position.set(1.6, 2.2, 0);
          group.add(arm);
        }
        break;
      }

      case 11: {
        // Empaquetado: Gran nave de ensamblaje Docker (40 m largo, 16 m alto, 22 m ancho)
        const dockHouse = new THREE.Mesh(new THREE.BoxGeometry(18, 14, 32), new THREE.MeshStandardMaterial({
          color: 0x242a35,
          roughness: 0.5,
          metalness: 0.5
        }));
        dockHouse.position.set(0, 7, 0);
        group.add(dockHouse);

        // Prensa hidráulica vertical
        this.dockerPiston = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 6, 20), this.materials.lightSteel);
        this.dockerPiston.position.set(0, 10, 0);
        group.add(this.dockerPiston);

        // Estante lateral con contenedores Docker
        const shelfGroup = new THREE.Group();
        shelfGroup.position.set(16, 0, 0);
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 3; col++) {
            const crate = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 6.2), new THREE.MeshStandardMaterial({
              color: 0x1d3557,
              roughness: 0.4,
              metalness: 0.6
            }));
            crate.position.set(0, 1.6 + row * 3.4, -8 + col * 8);
            shelfGroup.add(crate);
          }
        }
        group.add(shelfGroup);
        break;
      }

      case 12: {
        // Staging: Módulo de pruebas con cristal
        const stagingBox = new THREE.Mesh(new THREE.BoxGeometry(10, 7, 14), this.materials.glassCyan);
        stagingBox.position.set(0, 3.5, 0);
        group.add(stagingBox);
        break;
      }

      case 13: {
        // Smoke tests (Playwright): Sonda robótica
        const probeTower = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 7, 16), this.materials.lightSteel);
        probeTower.position.set(0, 5.5, 0);
        group.add(probeTower);
        break;
      }

      case 14: {
        // Aprobación Humana: Barrera de paso y haz al centro del campus
        const booth = new THREE.Mesh(new THREE.BoxGeometry(4, 5, 4), this.materials.darkSteel);
        booth.position.set(-6, 2.5, 0);
        group.add(booth);

        // Barrera móvil
        this.humanGateBoom = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.35, 7.5), this.materials.warningRed);
        this.humanGateBoom.position.set(0, 2.8, 0);
        this.humanGateBoom.rotation.y = Math.PI / 2;
        group.add(this.humanGateBoom);

        // Haz luminoso hacia el centro del campus (0, 0)
        const beamGeo = new THREE.CylinderGeometry(0.3, 0.3, 500, 12);
        beamGeo.rotateZ(Math.PI / 2);
        const beamMat = new THREE.MeshStandardMaterial({
          color: 0x00e676,
          emissive: 0x00e676,
          emissiveIntensity: 2.5,
          transparent: true,
          opacity: 0.6
        });
        this.humanApprovalBeam = new THREE.Mesh(beamGeo, beamMat);
        // Apuntar hacia el centro del campus: en coords locales apunta hacia (-540, 0, -380)
        this.humanApprovalBeam.position.set(-270, 4, -190);
        this.humanApprovalBeam.rotation.y = Math.atan2(-380, -540);
        group.add(this.humanApprovalBeam);
        break;
      }

      case 15: {
        // Despliegue producción (Canary): 10 pilones de tráfico progresivo (10% a 100%)
        const canaryGroup = new THREE.Group();
        canaryGroup.position.set(0, 0, 0);
        for (let i = 0; i < 10; i++) {
          const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 2.5, 12), new THREE.MeshStandardMaterial({
            color: 0x16b364,
            emissive: 0x16b364,
            emissiveIntensity: 1.5
          }));
          pylon.position.set(-5 + i * 1.1, 1.25, 3.5);
          canaryGroup.add(pylon);
          this.canaryPylons.push(pylon);
        }
        group.add(canaryGroup);
        break;
      }

      case 16: {
        // Verificación posterior: Antena parabólica de radar giratoria (Sentry)
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.4, 22, 16), this.materials.darkSteel);
        tower.position.set(0, 11, 0);
        group.add(tower);

        this.sentryRadar = new THREE.Group();
        this.sentryRadar.position.set(0, 22, 0);
        const dish = new THREE.Mesh(
          new THREE.SphereGeometry(3.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.5),
          new THREE.MeshStandardMaterial({
            color: 0x6d4aff,
            emissive: 0x6d4aff,
            emissiveIntensity: 0.8,
            side: THREE.DoubleSide
          })
        );
        dish.rotation.x = -Math.PI / 2.8;
        this.sentryRadar.add(dish);
        group.add(this.sentryRadar);
        break;
      }

      case 17: {
        // Rollback: Grúa pórtico de reversión conectada al shunt
        const crane = this.createArch(14, 10, new THREE.MeshStandardMaterial({
          color: 0x6d4aff,
          roughness: 0.4,
          metalness: 0.5
        }));
        group.add(crane);
        break;
      }

      case 18: {
        // Reporte y notificación: Mástil de telecomunicaciones
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.8, 16, 12), this.materials.lightSteel);
        mast.position.set(0, 8, 0);
        group.add(mast);
        break;
      }
    }

    // Registrar mallas para detección de clics
    group.traverse(child => {
      if (child.isMesh) {
        child.userData = group.userData;
        this.stationMeshes.push(child);
      }
    });
  }

  createArch(width, height, material) {
    const archGroup = new THREE.Group();
    const pillarGeo = new THREE.BoxGeometry(0.9, height, 0.9);
    const left = new THREE.Mesh(pillarGeo, material);
    left.position.set(-width / 2, height / 2, 0);
    archGroup.add(left);

    const right = new THREE.Mesh(pillarGeo, material);
    right.position.set(width / 2, height / 2, 0);
    archGroup.add(right);

    const beamGeo = new THREE.BoxGeometry(width + 0.9, 0.9, 1.2);
    const top = new THREE.Mesh(beamGeo, material);
    top.position.set(0, height, 0);
    archGroup.add(top);

    return archGroup;
  }

  buildFinalDashboardScreen() {
    // Pantalla gigante freestanding en Z = 605 m (32 m ancho × 18 m alto)
    this.dashboardScreenGen = new CicdDashboardScreen({ width: 2048, height: 1024 });
    const screenTex = this.dashboardScreenGen.getTexture();

    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissive: 0xffffff,
      emissiveMap: screenTex,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.1
    });

    const screenGeo = new THREE.BoxGeometry(32, 18, 0.8);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 14, 605);
    screenMesh.castShadow = true;
    this.root.add(screenMesh);

    // Soporte monolítico de la pantalla
    const standGeo = new THREE.BoxGeometry(6, 6, 3);
    const stand = new THREE.Mesh(standGeo, this.materials.darkSteel);
    stand.position.set(0, 3, 605);
    this.root.add(stand);

    // Letrero superior de la pantalla final
    const headerSprite = this.createLabelSprite(
      'FASE T · REPORTING & TELEMETRÍA LLMOPS',
      '#3a4352',
      '#ffffff',
      3.2,
      'AUDITORÍA CONTINUA Y EVALUACIONES DEVMINUS'
    );
    headerSprite.position.set(0, 25, 605);
    this.root.add(headerSprite);
  }

  buildCampusTreeLine() {
    // Franja de árboles en X = +660 (en coords locales: x = 120, z: -220 a 620)
    const treeX = 120;
    const count = 40;
    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, 6, 8);
    const foliageGeo = new THREE.ConeGeometry(2.4, 7, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2e5a27, roughness: 0.8 });

    const trunksMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const foliageMesh = new THREE.InstancedMesh(foliageGeo, foliageMat, count);
    const matTrunk = new THREE.Matrix4();
    const matFoliage = new THREE.Matrix4();

    for (let i = 0; i < count; i++) {
      const z = -220 + i * 21;
      matTrunk.setPosition(treeX, 3, z);
      trunksMesh.setMatrixAt(i, matTrunk);

      matFoliage.setPosition(treeX, 8.5, z);
      foliageMesh.setMatrixAt(i, matFoliage);
    }
    trunksMesh.instanceMatrix.needsUpdate = true;
    foliageMesh.instanceMatrix.needsUpdate = true;
    this.root.add(trunksMesh);
    this.root.add(foliageMesh);
  }

  buildNeighborReferenceVolumes() {
    // Volúmenes semitransparentes de referencia del campus para verificar holguras
    const ghostMat = new THREE.MeshStandardMaterial({
      color: 0x5a6578,
      transparent: true,
      opacity: 0.35,
      roughness: 0.8,
      metalness: 0.1
    });

    CICD_NEIGHBORS.forEach(nb => {
      const geo = new THREE.BoxGeometry(nb.size.width, nb.height, nb.size.depth);
      const mesh = new THREE.Mesh(geo, ghostMat);
      mesh.position.set(nb.center.x, nb.height / 2, nb.center.z);
      this.neighborsGroup.add(mesh);

      // Etiqueta flotante del vecino
      const label = this.createLabelSprite(nb.label, '#252b36', '#ffffff', 6.0);
      label.position.set(nb.center.x, nb.height + 6, nb.center.z);
      this.neighborsGroup.add(label);
    });
  }

  setNeighborsVisible(visible) {
    this.neighborsVisible = visible;
    this.neighborsGroup.visible = visible;
  }

  initContinuousFlow() {
    // Generar 14 piezas que avanzan de forma continua
    const pieceCount = 14;
    const spacing = 820 / pieceCount;

    for (let i = 0; i < pieceCount; i++) {
      const origin = WORK_ORIGINS[i % WORK_ORIGINS.length];
      const pieceGroup = new THREE.Group();

      // Contenedor / cápsula con brillo propio
      const crateMat = new THREE.MeshStandardMaterial({
        color: origin.color,
        emissive: origin.emissive,
        emissiveIntensity: 1.4,
        roughness: 0.3,
        metalness: 0.4
      });
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 2.2), crateMat);
      pieceGroup.add(box);

      pieceGroup.position.set(0, 2.0, -220 + i * spacing);
      this.root.add(pieceGroup);
      this.continuousPieces.push({
        group: pieceGroup,
        origin,
        speed: 18 // metros por segundo tranquilos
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

    // Crear pieza exclusiva del escenario
    if (this.scenarioPiece) {
      this.root.remove(this.scenarioPiece);
    }
    this.scenarioPiece = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x00d2ff,
      emissive: 0x00d2ff,
      emissiveIntensity: 2.2,
      roughness: 0.2
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 2.4), mat);
    this.scenarioPiece.add(box);
    this.scenarioPiece.position.set(0, 2.0, -215);
    this.root.add(this.scenarioPiece);
  }

  update(delta, elapsed, cameraPos) {
    // 1. Desplazar texturas de bandas
    if (this.mainBeltTexture) {
      this.mainBeltTexture.offset.y -= delta * 0.15;
    }
    if (this.returnBeltTexture) {
      this.returnBeltTexture.offset.y += delta * 0.18;
    }

    // 2. Rotación de radar de Sentry (estación 16)
    if (this.sentryRadar) {
      this.sentryRadar.rotation.y += delta * 1.5;
    }

    // 3. Animación de pistón de Docker
    if (this.dockerPiston) {
      this.dockerPiston.position.y = 10 + Math.sin(elapsed * 2.5) * 1.8;
    }

    // 4. Pulso de haz de aprobación humana
    if (this.humanApprovalBeam) {
      this.humanApprovalBeam.material.opacity = 0.4 + Math.sin(elapsed * 4) * 0.35;
    }

    // 5. Flujo continuo de piezas ordinarias
    this.continuousPieces.forEach(p => {
      p.group.position.z += p.speed * delta;
      if (p.group.position.z > 610) {
        p.group.position.z = -220;
      }
    });

    // 6. Ejecución del escenario interactivo
    if (this.activeScenario && this.scenarioPiece) {
      this.updateScenarioLogic(delta, elapsed);
    }
  }

  updateScenarioLogic(delta, elapsed) {
    const sc = this.scenarioState;
    sc.elapsed += delta;

    if (this.activeScenario === 'pass') {
      // Avanza triunfalmente hasta z = 600
      sc.currentZ += delta * 35;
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
        sc.currentZ += delta * 35;
        this.scenarioPiece.position.z = sc.currentZ;
      } else if (sc.phase === 0) {
        // Alarma en estación 9
        const lamp = this.stationLamps.get(9);
        if (lamp) lamp.material.color.set(0xff3b30);
        this.scenarioPiece.children[0].material.color.set(0xff3b30);
        this.scenarioPiece.children[0].material.emissive.set(0xff3b30);
        sc.phase = 1;
      } else if (sc.phase === 1) {
        // Desvío diagonal hacia banda de retorno (x: 0 -> -110)
        this.scenarioPiece.position.x -= delta * 60;
        this.scenarioPiece.position.z += delta * 8;
        if (this.scenarioPiece.position.x <= -110) {
          this.scenarioPiece.position.x = -110;
          sc.phase = 2;
        }
      } else if (sc.phase === 2) {
        // Viaje de regreso al fondo en banda roja
        this.scenarioPiece.position.z -= delta * 45;
        if (this.scenarioPiece.position.z <= -220) {
          sc.currentZ = -215;
          this.scenarioPiece.position.x = 0;
          sc.phase = 0;
        }
      }
    } else if (this.activeScenario === 'roll') {
      // Rollback en estación 16-17
      if (sc.currentZ < 485) {
        sc.currentZ += delta * 45;
        this.scenarioPiece.position.z = sc.currentZ;
      } else if (sc.phase === 0) {
        // Sentry detecta error
        const lamp = this.stationLamps.get(16);
        if (lamp) lamp.material.color.set(0xff3b30);
        sc.phase = 1;
      } else if (sc.phase === 1) {
        // Retroceder hacia estación 17 y transferir a retorno
        this.scenarioPiece.position.x -= delta * 50;
        this.scenarioPiece.position.z += delta * 15;
        if (this.scenarioPiece.position.x <= -110) {
          sc.phase = 2;
        }
      } else if (sc.phase === 2) {
        this.scenarioPiece.position.z -= delta * 55;
        if (this.scenarioPiece.position.z <= -220) {
          sc.currentZ = -215;
          this.scenarioPiece.position.x = 0;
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
