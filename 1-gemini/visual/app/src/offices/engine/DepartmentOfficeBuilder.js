/**
 * DepartmentOfficeBuilder.js
 * ---------------------------------------------------------------------------
 * Constructor 3D parametrizable de Oficinas Departamentales de DevMinus.
 * Permite instanciar cualquier departamento (AI Engineering, Backend, Frontend,
 * Diseño y Branding, etc.) cambiando únicamente su archivo de datos
 * (`officeData`), su tema visual (`officeTheme`) y su fuente de datos
 * (`OfficeDataSource`).
 *
 * Optimizaciones y limpieza visual aplicadas:
 * 1. Tres zonas claramente delimitadas con su propio tapete de piso y rótulo
 *    discreto a ras de suelo: SALA DE TRABAJO, PUESTO DE MANDO y CENTRO DE JUEGOS.
 * 2. Robots con paleta neutra unificada (blanco mate, grafito y aluminio), sin
 *    anillos en el piso; el estado vive en la luz del pecho y el color propio
 *    del agente va en una insignia pequeña del hombro y en su chip ("Nova · Pruebas").
 * 3. Puesto de mando con 6 botones (Entregable, Arnés, Orquestación, Bucle,
 *    Repositorio, Métricas).
 * 4. Clic en la Pantalla Gigante abre el informe web correspondiente en una
 *    pestaña nueva tras validar la URL contra la lista blanca de orígenes.
 * 5. InstancedMesh para mobiliario, soportes/marcos de monitores y estaciones,
 *    más frustum culling para el redibujo de la Pantalla Gigante (~110 draw calls, 60 FPS).
 */

import * as THREE from 'three';
import { SimulatedHarnessDataSource } from '../datasource/OfficeDataSource.js';
import {
  drawGiantWallScreen,
  drawLeaderMonitor,
  drawAgentMonitor,
  drawGameCenterScreen,
  createWhiteboardCanvas,
  createWallArtCanvas
} from './OfficeScreenRenderers.js';
import { drawCommandIconCanvas } from '../themes/ai_engineering_theme.js';

const SCREEN_REDRAW_INTERVAL = 0.14; // ~7 FPS para texturas dinámicas

export class DepartmentOfficeBuilder {
  constructor(scene, stages, officeData, officeTheme, dataSource = null) {
    this.scene = scene;
    this.stages = stages || [];
    this.data = this.normalizeOfficeData(officeData);
    this.theme = this.normalizeOfficeTheme(officeTheme);
    this.dataSource = dataSource || new SimulatedHarnessDataSource(this.data);

    // Mapas esperados por main.js para selección, foco de cámara y filtros
    this.stageMeshes = new Map();
    this.nodePositionMap = new Map();
    this.pickableMeshes = [];
    this.categoryGroups = {
      core: new THREE.Group(),
      support: new THREE.Group(),
      future: new THREE.Group(),
      infra: new THREE.Group()
    };
    Object.values(this.categoryGroups).forEach((g) => this.scene.add(g));

    // Pools compartidos de geometrías y materiales
    this.geos = {};
    this.mats = {};

    // Modo inicial: 'deliverable' (1. Entregable)
    this.currentScreenMode = this.data.commandButtons?.[0]?.id || 'deliverable';
    this.lastScreenRedraw = -10;
    this.lastStaticMonitorRedraw = -10;
    this.lastElapsed = 0;
    this.commandButtonMeshes = [];

    // Frustum reutilizable para pausar redibujo de la pantalla gigante cuando no se ve
    this._frustum = new THREE.Frustum();
    this._projScreenMatrix = new THREE.Matrix4();
    this.activeCamera = null;

    // Pantallas Canvas 2D registradas
    this.giantScreen = null;
    this.leaderMonitors = [];
    this.agentMonitors = new Map();
    this.gameCenterScreens = [];

    // Robots 3D articulados (Líder + 12 especialistas)
    this.leaderRobot = null;
    this.agentRobots = new Map();
    this.gpuFanInstanced = null;
    this.gpuFanTransforms = [];
    this.serverLedInstanced = null;
    this.serverLedCount = 0;

    // Estado de la secuencia Creador (Juan) -> Líder (Orion) -> Equipo
    this.promptQueue = [...(this.data.creator?.sampleInstructions || [])];
    this.promptIndex = 0;
    this.creatorState = {
      phase: 'typing',
      promptObj: this.promptQueue[0] || {
        text: 'Líder, revisa el pull request y asigna pruebas de evaluación a Nova.',
        targets: ['evaluador-ia', 'ingeniero-herramientas-mcp', 'ingeniero-prompts'],
        screenMode: 'orchestration',
        waveLabel: 'Ola 1 → Ola 2'
      },
      visibleText: '',
      charCursor: 0,
      phaseStartTime: 0,
      targets: ['evaluador-ia', 'ingeniero-herramientas-mcp', 'ingeniero-prompts']
    };

    // Líneas y partículas 3D de despacho de tareas (Líder -> Especialistas)
    this.dispatchLinesGroup = new THREE.Group();
    this.categoryGroups.core.add(this.dispatchLinesGroup);
    this.dispatchBeams = [];

    // Asientos del Centro de Juegos (3 estaciones × 2 asientos = 6 plazas)
    this.gameCenterSeats = [
      { pos: new THREE.Vector3(13.2, 0, -4.6), lookAt: new THREE.Vector3(13.2, 1.3, -6.9), stationIdx: 0, occupant: null },
      { pos: new THREE.Vector3(14.8, 0, -4.6), lookAt: new THREE.Vector3(14.0, 1.3, -6.9), stationIdx: 0, occupant: null },
      { pos: new THREE.Vector3(18.2, 0, -4.6), lookAt: new THREE.Vector3(18.2, 1.3, -6.9), stationIdx: 1, occupant: null },
      { pos: new THREE.Vector3(19.8, 0, -4.6), lookAt: new THREE.Vector3(19.0, 1.3, -6.9), stationIdx: 1, occupant: null },
      { pos: new THREE.Vector3(16.0, 0, 2.2), lookAt: new THREE.Vector3(16.0, 1.3, 4.5), stationIdx: 2, occupant: null },
      { pos: new THREE.Vector3(17.6, 0, 2.2), lookAt: new THREE.Vector3(16.8, 1.3, 4.5), stationIdx: 2, occupant: null }
    ];
  }

  normalizeOfficeData(raw = {}) {
    const rawSpecialists = raw.specialists || raw.agents || [];
    const specialists = rawSpecialists.map((ag, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const defaultDeskPos = [-8.8 + col * 4.5, -3.6 + row * 3.2];
      return {
        ...ag,
        id: ag.id || `agente-${idx + 1}`,
        displayName: ag.alias || ag.displayName || ag.shortName || ag.name || `Agente ${idx + 1}`,
        chipLabel: ag.chipLabel || ag.shortName || `${ag.alias || ag.name} · ${ag.shortRole || 'IA'}`,
        shortRole: ag.shortRole || ag.roleTitle || ag.role || 'Especialista IA',
        colorHex: ag.colorHex || ag.color || '#4b8dff',
        permission: ag.permission || ag.permissionRole || 'solo-lectura',
        activeTool: ag.activeTool || ag.primaryTool || 'Read / Grep',
        deliverable: ag.deliverable || 'entregable.md',
        deskPos: ag.deskPos || defaultDeskPos,
        category: ag.category || 'core',
        currentTask: ag.tasks?.[0] || ag.roleTitle || ag.deliverable,
        recentHistory: ag.recentHistory || ag.tasks || []
      };
    });

    const rawLeader = raw.leader || {};
    const leader = {
      ...rawLeader,
      id: rawLeader.id || 'lider-ai-engineering',
      displayName: rawLeader.alias || rawLeader.displayName || 'Orion',
      chipLabel: rawLeader.chipLabel || '★ Líder · Orion',
      shortRole: rawLeader.shortRole || 'Líder',
      colorHex: rawLeader.colorHex || rawLeader.color || '#4b8dff',
      deskPos: rawLeader.deskPos || [-2.0, 2.2],
      currentTask: rawLeader.summary || 'Orquestando olas de AI Engineering',
      recentHistory: rawLeader.recentHistory || []
    };

    const rawPrompts =
      raw.creator?.sampleInstructions ||
      raw.creator?.samplePrompts ||
      raw.creatorPrompts ||
      [];

    const sampleInstructions = rawPrompts.map((p) =>
      typeof p === 'string'
        ? {
            text: p,
            targets: specialists.slice(0, 3).map((s) => s.id),
            screenMode: 'orchestration',
            waveLabel: 'Ola 1 → Ola 2'
          }
        : {
            text: p.text || p.prompt || 'Líder, coordina la siguiente ola del grafo de AI Engineering.',
            targets: p.targets || p.assignedAgents || specialists.slice(0, 3).map((s) => s.id),
            screenMode: p.screenMode || 'orchestration',
            waveLabel: p.waveLabel || 'Ola 1 → Ola 2 · Ejecución activa'
          }
    );

    const commandButtons = raw.commandButtons || [
      { id: 'deliverable', label: 'Entregable', iconId: 'deliverable' },
      { id: 'harness', label: 'Arnés', iconId: 'harness' },
      { id: 'orchestration', label: 'Orquestación', iconId: 'orchestration' },
      { id: 'loop', label: 'Bucle', iconId: 'loop' },
      { id: 'repo', label: 'Repositorio', iconId: 'repo' },
      { id: 'metrics', label: 'Métricas', iconId: 'metrics' }
    ];

    return {
      ...raw,
      leader,
      specialists,
      commandButtons,
      creator: {
        ...(raw.creator || {}),
        name: raw.creator?.name || 'Juan',
        sampleInstructions
      }
    };
  }

  normalizeOfficeTheme(raw = {}) {
    const pal = raw.palette || raw.colors || {};
    return {
      ...raw,
      accentHex: raw.accentHex || '#4b8dff',
      accentColor: raw.accentColor || 0x4b8dff,
      palette: {
        background: pal.background || 0x070b14,
        fog: pal.fog || 0x070b14,
        floorMain: pal.floorMain || 0x0d1526,
        floorWorkZone: pal.floorWorkZone || 0x111c33,
        floorCommandZone: pal.floorCommandZone || 0x13203d,
        floorGameCenter: pal.floorGameCenter || 0x10192e,
        wallMain: pal.wallMain || 0x0f172a,
        wallAccent: pal.wallAccent || 0x152238,
        deskSurface: pal.deskSurface || 0x1e293b,
        deskLegs: pal.deskLegs || 0x64748b,
        chairBody: pal.chairBody || 0x0f172a,
        serverRack: pal.serverRack || 0x0b1120,
        glassTint: pal.glassTint || 0x4b8dff,
        robotChassisMain: pal.robotChassisMain || 0xe2e8f0,
        robotChassisLeader: pal.robotChassisLeader || 0xf8fafc,
        robotJointDark: pal.robotJointDark || 0x1e293b
      },
      whiteboards: raw.decorations?.whiteboards || raw.whiteboards || []
    };
  }

  // ==========================================================================
  // CONSTRUCCIÓN PRINCIPAL DE LA OFICINA 3D
  // ==========================================================================

  buildAll() {
    this.initSharedPools();
    this.setupOfficeAtmosphere();
    this.buildArchitectureAndZones();
    this.buildInstancedWorkstations();
    this.buildLeaderPlatformAndCommandDesk();
    this.buildMainGiantWallScreen();
    this.buildGameCenterWing();
    this.buildAIEngineeringDecorations();
    this.buildAllRobots();
    this.registerZoneStageTargets();

    // Arrancar la primera orden del Creador Juan y poblar el despacho inicial
    this.startCreatorOrder(this.creatorState.promptObj, 0);
    this.dispatchCurrentOrderToTeam(0);

    // Colocar 2 de los agentes en pausa ya sentados jugando en el Centro de Juegos desde t=0
    let seatedInitial = 0;
    this.agentRobots.forEach((robot) => {
      if (robot.state === 'to_break' && seatedInitial < 2) {
        robot.group.position.copy(robot.targetPos);
        robot.state = 'playing';
        seatedInitial++;
      }
    });

    // Primer renderizado inmediato de todas las pantallas Canvas
    this.redrawAllScreens(0.01, true);
  }

  initSharedPools() {
    const pal = this.theme.palette;
    this.geos = {
      box1: new THREE.BoxGeometry(1, 1, 1),
      cyl1: new THREE.CylinderGeometry(1, 1, 1, 12),
      sphere1: new THREE.SphereGeometry(1, 12, 10),
      torusHalo: new THREE.TorusGeometry(0.32, 0.026, 10, 24),
      plane1: new THREE.PlaneGeometry(1, 1)
    };

    this.mats = {
      floorMain: new THREE.MeshStandardMaterial({
        color: pal.floorMain,
        roughness: 0.8,
        metalness: 0.12
      }),
      floorWorkZone: new THREE.MeshStandardMaterial({
        color: pal.floorWorkZone,
        roughness: 0.72,
        metalness: 0.15
      }),
      floorCommandZone: new THREE.MeshStandardMaterial({
        color: pal.floorCommandZone,
        roughness: 0.65,
        metalness: 0.2
      }),
      floorGame: new THREE.MeshStandardMaterial({
        color: pal.floorGameCenter,
        roughness: 0.68,
        metalness: 0.18
      }),
      wallMain: new THREE.MeshStandardMaterial({
        color: pal.wallMain,
        roughness: 0.8,
        metalness: 0.1
      }),
      wallAccent: new THREE.MeshStandardMaterial({
        color: pal.wallAccent,
        roughness: 0.55,
        metalness: 0.25
      }),
      accentGlow: new THREE.MeshStandardMaterial({
        color: this.theme.accentColor,
        emissive: this.theme.accentColor,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.3
      }),
      deskTop: new THREE.MeshStandardMaterial({
        color: pal.deskSurface,
        roughness: 0.45,
        metalness: 0.25
      }),
      deskMetal: new THREE.MeshStandardMaterial({
        color: pal.deskLegs,
        roughness: 0.35,
        metalness: 0.75
      }),
      chairBody: new THREE.MeshStandardMaterial({
        color: pal.chairBody,
        roughness: 0.6,
        metalness: 0.25
      }),
      darkFrame: new THREE.MeshStandardMaterial({
        color: 0x0b101d,
        roughness: 0.35,
        metalness: 0.65
      }),
      serverRack: new THREE.MeshStandardMaterial({
        color: pal.serverRack,
        roughness: 0.4,
        metalness: 0.7
      }),
      plantPot: new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.7,
        metalness: 0.15
      }),
      plantLeaf: new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.55,
        metalness: 0.05
      }),
      glassPartition: new THREE.MeshPhysicalMaterial({
        color: pal.glassTint,
        transparent: true,
        opacity: 0.2,
        roughness: 0.1,
        metalness: 0.1
      }),
      // Paleta neutra unificada para los robots (blanco mate / grafito / aluminio)
      robotChassisWhite: new THREE.MeshStandardMaterial({
        color: pal.robotChassisMain,
        roughness: 0.32,
        metalness: 0.35
      }),
      robotChassisLeader: new THREE.MeshStandardMaterial({
        color: pal.robotChassisLeader,
        roughness: 0.25,
        metalness: 0.45
      }),
      robotDarkJoint: new THREE.MeshStandardMaterial({
        color: pal.robotJointDark,
        roughness: 0.42,
        metalness: 0.68
      }),
      robotVisor: new THREE.MeshStandardMaterial({
        color: 0x050811,
        roughness: 0.15,
        metalness: 0.9
      }),
      // Materiales compartidos para la luz de estado del pecho del robot
      stateWorking: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
      stateDispatched: new THREE.MeshBasicMaterial({ color: 0x4b8dff }),
      stateWalking: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      stateBreak: new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
      switchCyan: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        roughness: 0.3
      }),
      switchCoral: new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.45,
        roughness: 0.3
      }),
      loungeSofa: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.65,
        metalness: 0.12
      })
    };
  }

  setupOfficeAtmosphere() {
    this.scene.background = new THREE.Color(this.theme.palette.background);
    this.scene.fog = new THREE.FogExp2(this.theme.palette.fog, 0.011);

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
    hemi.position.set(0, 14, 0);
    this.categoryGroups.infra.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.15);
    keyLight.position.set(8, 18, 12);
    keyLight.castShadow = false; // Evita pase extra de sombras dinámicas por frame
    this.categoryGroups.infra.add(keyLight);

    const cobaltFill = new THREE.PointLight(this.theme.accentColor, 1.4, 28);
    cobaltFill.position.set(-2, 5.2, -5.5);
    this.categoryGroups.infra.add(cobaltFill);

    const gameCenterFill = new THREE.PointLight(0x4b8dff, 1.1, 20);
    gameCenterFill.position.set(16.5, 4.5, -1.5);
    this.categoryGroups.infra.add(gameCenterFill);
  }

  // ==========================================================================
  // ARQUITECTURA Y LAS 3 ZONAS DELIMITADAS CON TAPETE Y RÓTULO DE PISO
  // ==========================================================================

  buildArchitectureAndZones() {
    const root = this.categoryGroups.infra;

    // Piso base general de la oficina
    const mainFloor = new THREE.Mesh(this.geos.box1, this.mats.floorMain);
    mainFloor.scale.set(38.4, 0.2, 20.4);
    mainFloor.position.set(4.0, -0.1, 0);
    root.add(mainFloor);

    // Grilla técnica muy sutil
    const grid = new THREE.GridHelper(46, 23, 0x1e3a8a, 0x152238);
    grid.position.set(4, 0.005, 0);
    grid.material.opacity = 0.18;
    grid.material.transparent = true;
    root.add(grid);

    // ------------------------------------------------------------------------
    // ZONA 1: SALA DE TRABAJO (Tapete propio + rótulo de piso bajo)
    // ------------------------------------------------------------------------
    const workZoneMat = new THREE.Mesh(this.geos.box1, this.mats.floorWorkZone);
    workZoneMat.scale.set(19.6, 0.02, 11.2);
    workZoneMat.position.set(-2.0, 0.01, -0.5);
    root.add(workZoneMat);

    const workZoneSign = this.createFloorZoneLabelMesh('ZONA 01 · SALA DE TRABAJO (12 ESPECIALISTAS)');
    workZoneSign.position.set(-2.0, 0.025, -5.65);
    root.add(workZoneSign);

    // ------------------------------------------------------------------------
    // ZONA 2: PUESTO DE MANDO (Tapete propio + rótulo de piso bajo)
    // ------------------------------------------------------------------------
    const commandZoneMat = new THREE.Mesh(this.geos.box1, this.mats.floorCommandZone);
    commandZoneMat.scale.set(12.6, 0.025, 4.8);
    commandZoneMat.position.set(-1.2, 0.012, 7.1);
    root.add(commandZoneMat);

    const commandZoneSign = this.createFloorZoneLabelMesh('ZONA 02 · PUESTO DE MANDO Y LIDERAZGO (ORION + JUAN)');
    commandZoneSign.position.set(-1.2, 0.028, 9.1);
    root.add(commandZoneSign);

    // ------------------------------------------------------------------------
    // ZONA 3: CENTRO DE JUEGOS (Tapete propio + rótulo de piso bajo)
    // ------------------------------------------------------------------------
    const gameFloor = new THREE.Mesh(this.geos.box1, this.mats.floorGame);
    gameFloor.scale.set(12.6, 0.025, 19.2);
    gameFloor.position.set(16.5, 0.012, 0);
    root.add(gameFloor);

    const gameZoneSign = this.createFloorZoneLabelMesh('ZONA 03 · CENTRO DE JUEGOS · PAUSA ACTIVA');
    gameZoneSign.position.set(16.5, 0.028, 8.8);
    root.add(gameZoneSign);

    // Muro Norte principal (Muro de acento con la Pantalla Gigante y el Neón)
    const northWall = new THREE.Mesh(this.geos.box1, this.mats.wallAccent);
    northWall.scale.set(38.4, 6.2, 0.35);
    northWall.position.set(4, 3.1, -10.1);
    root.add(northWall);

    // Franja luminosa azul cobalto (#4b8dff) a lo largo del muro norte y rodapié
    const topNeonBar = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    topNeonBar.scale.set(37.8, 0.08, 0.12);
    topNeonBar.position.set(4, 5.95, -9.88);
    root.add(topNeonBar);

    const bottomNeonBar = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    bottomNeonBar.scale.set(37.8, 0.05, 0.12);
    bottomNeonBar.position.set(4, 0.12, -9.88);
    root.add(bottomNeonBar);

    // Muro Oeste y Muro Este
    const westWall = new THREE.Mesh(this.geos.box1, this.mats.wallMain);
    westWall.scale.set(0.35, 6.2, 20.4);
    westWall.position.set(-15.1, 3.1, 0);
    root.add(westWall);

    const eastWall = new THREE.Mesh(this.geos.box1, this.mats.wallMain);
    eastWall.scale.set(0.35, 6.2, 20.4);
    eastWall.position.set(23.1, 3.1, 0);
    root.add(eastWall);

    // Semimuro de vidrio con pórtico abierto entre Sala de Trabajo y Centro de Juegos (x = +10)
    const glassNorth = new THREE.Mesh(this.geos.box1, this.mats.glassPartition);
    glassNorth.scale.set(0.12, 4.4, 6.2);
    glassNorth.position.set(10.0, 2.2, -6.8);
    root.add(glassNorth);

    const glassSouth = new THREE.Mesh(this.geos.box1, this.mats.glassPartition);
    glassSouth.scale.set(0.12, 4.4, 6.2);
    glassSouth.position.set(10.0, 2.2, 6.8);
    root.add(glassSouth);

    const portalHeader = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    portalHeader.scale.set(0.22, 0.14, 7.4);
    portalHeader.position.set(10.0, 4.45, 0);
    root.add(portalHeader);
  }

  createFloorZoneLabelMesh(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(11, 17, 32, 0.88)';
    ctx.strokeStyle = 'rgba(75, 141, 255, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(6, 6, 756, 60, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 22px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 384, 36);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.scale.set(6.4, 0.6, 1);
    return mesh;
  }

  // ==========================================================================
  // PUESTOS DE LOS 12 ESPECIALISTAS CON INSTANCEDMESH (OPTIMIZADO)
  // ==========================================================================

  buildInstancedWorkstations() {
    const specialists = this.data.specialists || [];
    const count = specialists.length;
    if (!count) return;

    const group = this.categoryGroups.core;
    const dummy = new THREE.Object3D();

    const deskTopInst = new THREE.InstancedMesh(this.geos.box1, this.mats.deskTop, count);
    const deskLegsInst = new THREE.InstancedMesh(this.geos.cyl1, this.mats.deskMetal, count * 4);
    const deskStripInst = new THREE.InstancedMesh(this.geos.box1, this.mats.accentGlow, count);
    const keyboardInst = new THREE.InstancedMesh(this.geos.box1, this.mats.darkFrame, count);
    const chairSeatInst = new THREE.InstancedMesh(this.geos.box1, this.mats.chairBody, count);
    const chairBackInst = new THREE.InstancedMesh(this.geos.box1, this.mats.chairBody, count);
    const chairStemInst = new THREE.InstancedMesh(this.geos.cyl1, this.mats.deskMetal, count);

    // Soportes y marcos de los 12 monitores también en InstancedMesh (-22 draw calls)
    const monStandInst = new THREE.InstancedMesh(this.geos.box1, this.mats.deskMetal, count);
    const monFrameInst = new THREE.InstancedMesh(this.geos.box1, this.mats.darkFrame, count);

    specialists.forEach((ag, i) => {
      const [dx, dz] = ag.deskPos;

      dummy.position.set(dx, 0.76, dz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1.75, 0.07, 0.88);
      dummy.updateMatrix();
      deskTopInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(dx, 0.76, dz - 0.44);
      dummy.scale.set(1.72, 0.05, 0.03);
      dummy.updateMatrix();
      deskStripInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(dx, 0.81, dz + 0.14);
      dummy.scale.set(0.46, 0.025, 0.16);
      dummy.updateMatrix();
      keyboardInst.setMatrixAt(i, dummy.matrix);

      const legOffsets = [
        [-0.78, -0.36],
        [0.78, -0.36],
        [-0.78, 0.36],
        [0.78, 0.36]
      ];
      legOffsets.forEach(([ox, oz], legIdx) => {
        dummy.position.set(dx + ox, 0.38, dz + oz);
        dummy.scale.set(0.035, 0.76, 0.035);
        dummy.updateMatrix();
        deskLegsInst.setMatrixAt(i * 4 + legIdx, dummy.matrix);
      });

      const chairZ = dz + 0.68;
      dummy.position.set(dx, 0.46, chairZ);
      dummy.scale.set(0.52, 0.07, 0.52);
      dummy.updateMatrix();
      chairSeatInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(dx, 0.82, chairZ + 0.23);
      dummy.scale.set(0.48, 0.62, 0.07);
      dummy.updateMatrix();
      chairBackInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(dx, 0.23, chairZ);
      dummy.scale.set(0.04, 0.46, 0.04);
      dummy.updateMatrix();
      chairStemInst.setMatrixAt(i, dummy.matrix);

      // Soporte y marco instanciados del monitor
      dummy.position.set(dx, 0.96, dz - 0.22);
      dummy.scale.set(0.08, 0.32, 0.08);
      dummy.updateMatrix();
      monStandInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(dx, 1.24, dz - 0.18);
      dummy.scale.set(0.92, 0.56, 0.04);
      dummy.updateMatrix();
      monFrameInst.setMatrixAt(i, dummy.matrix);

      this.createSpecialistMonitorScreen(ag);
    });

    [
      deskTopInst,
      deskLegsInst,
      deskStripInst,
      keyboardInst,
      chairSeatInst,
      chairBackInst,
      chairStemInst,
      monStandInst,
      monFrameInst
    ].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      group.add(inst);
    });
  }

  createSpecialistMonitorScreen(agentConfig) {
    const [dx, dz] = agentConfig.deskPos;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const screenMesh = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screenMesh.scale.set(0.86, 0.5, 1);
    screenMesh.position.set(dx, 1.24, dz - 0.156);
    screenMesh.userData = { stageId: agentConfig.id };

    this.categoryGroups.core.add(screenMesh);
    this.agentMonitors.set(agentConfig.id, {
      canvas,
      ctx,
      tex,
      agentConfig,
      lastBreakState: null
    });
  }

  // ==========================================================================
  // PLATAFORMA ELEVADA DEL LÍDER (ORION) Y PUESTO DE MANDO 3D (6 BOTONES)
  // ==========================================================================

  buildLeaderPlatformAndCommandDesk() {
    const group = this.categoryGroups.core;
    const [lx, lz] = this.data.leader.deskPos; // [-2.0, 2.2]

    const platform = new THREE.Mesh(this.geos.cyl1, this.mats.wallAccent);
    platform.scale.set(2.35, 0.24, 2.35);
    platform.position.set(lx, 0.12, lz + 0.35);
    group.add(platform);

    const platformRim = new THREE.Mesh(this.geos.cyl1, this.mats.accentGlow);
    platformRim.scale.set(2.4, 0.05, 2.4);
    platformRim.position.set(lx, 0.24, lz + 0.35);
    group.add(platformRim);

    const leaderDesk = new THREE.Mesh(this.geos.box1, this.mats.deskTop);
    leaderDesk.scale.set(2.55, 0.08, 1.0);
    leaderDesk.position.set(lx, 1.0, lz);
    group.add(leaderDesk);

    const leaderDeskFront = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    leaderDeskFront.scale.set(2.5, 0.06, 0.04);
    leaderDeskFront.position.set(lx, 1.0, lz - 0.5);
    group.add(leaderDeskFront);

    // 3 Monitores para Orion
    const monOffsets = [
      { x: -0.84, z: -0.14, rotY: 0.26 },
      { x: 0.0, z: -0.24, rotY: 0.0 },
      { x: 0.84, z: -0.14, rotY: -0.26 }
    ];

    monOffsets.forEach((mo, idx) => {
      const holder = new THREE.Group();
      holder.position.set(lx + mo.x, 1.04, lz + mo.z);
      holder.rotation.y = mo.rotY;

      const frame = new THREE.Mesh(this.geos.box1, this.mats.darkFrame);
      frame.scale.set(0.78, 0.48, 0.04);
      frame.position.set(0, 0.36, 0);
      holder.add(frame);

      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 160;
      const ctx = canvas.getContext('2d');
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;

      const screen = new THREE.Mesh(
        this.geos.plane1,
        new THREE.MeshBasicMaterial({ map: tex })
      );
      screen.scale.set(0.73, 0.43, 1);
      screen.position.set(0, 0.36, 0.025);
      holder.add(screen);

      group.add(holder);
      this.leaderMonitors.push({ canvas, ctx, tex, screenIndex: idx });
    });

    // Consola física de Puesto de Mando con los 6 botones 3D clicables
    this.buildPhysicalCommandConsole(lx + 3.05, lz + 0.35);
  }

  buildPhysicalCommandConsole(cx, cz) {
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(cx, 0, cz);
    consoleGroup.userData = { stageId: 'zona-puesto-mando' };

    const pedestal = new THREE.Mesh(this.geos.box1, this.mats.wallAccent);
    pedestal.scale.set(2.75, 0.92, 0.95);
    pedestal.position.set(0, 0.46, 0);
    consoleGroup.add(pedestal);

    const trim = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    trim.scale.set(2.79, 0.05, 0.98);
    trim.position.set(0, 0.93, 0);
    consoleGroup.add(trim);

    // 6 botones físicos 3D con ícono vectorial propio en Canvas (Entregable + 5 modos)
    const buttons = this.data.commandButtons || [];
    const spacing = 0.42;
    const startX = -((buttons.length - 1) * spacing) * 0.5;

    buttons.forEach((btn, idx) => {
      const bx = startX + idx * spacing;
      const btnCanvas = document.createElement('canvas');
      btnCanvas.width = 160;
      btnCanvas.height = 160;
      const bctx = btnCanvas.getContext('2d');

      bctx.fillStyle = '#0f172a';
      bctx.fillRect(0, 0, 160, 160);
      bctx.strokeStyle = '#4b8dff';
      bctx.lineWidth = 6;
      bctx.strokeRect(6, 6, 148, 148);
      drawCommandIconCanvas(bctx, btn.iconId, 80, 62, 44, '#60a5fa');
      bctx.fillStyle = '#f8fafc';
      bctx.font = 'bold 18px "JetBrains Mono", Consolas, monospace';
      bctx.textAlign = 'center';
      bctx.fillText(btn.label.toUpperCase().slice(0, 11), 80, 134);

      const btnTex = new THREE.CanvasTexture(btnCanvas);
      btnTex.colorSpace = THREE.SRGBColorSpace;

      const btnMat = new THREE.MeshStandardMaterial({
        map: btnTex,
        emissive: new THREE.Color(0x4b8dff),
        emissiveIntensity: idx === 0 ? 0.65 : 0.15,
        roughness: 0.3
      });

      const btnMesh = new THREE.Mesh(this.geos.box1, btnMat);
      btnMesh.scale.set(0.35, 0.08, 0.35);
      btnMesh.position.set(bx, 0.98, 0);
      btnMesh.userData = {
        commandScreenMode: btn.id,
        stageId: 'zona-puesto-mando'
      };
      consoleGroup.add(btnMesh);
      this.commandButtonMeshes.push({ id: btn.id, mesh: btnMesh, mat: btnMat });
    });

    this.categoryGroups.core.add(consoleGroup);
    this.stageMeshes.set('zona-puesto-mando', consoleGroup);
    this.nodePositionMap.set('zona-puesto-mando', new THREE.Vector3(cx, 1.0, cz));
  }

  // ==========================================================================
  // PANTALLA GIGANTE DE PARED (CLIC ABRE INFORME WEB) Y PANTALLA DEL CREADOR
  // ==========================================================================

  buildMainGiantWallScreen() {
    const screenGroup = new THREE.Group();
    screenGroup.position.set(-2.0, 3.35, -9.82);
    screenGroup.userData = {
      stageId: 'zona-pantalla-gigante',
      isGiantScreenWall: true
    };

    const backing = new THREE.Mesh(this.geos.box1, this.mats.darkFrame);
    backing.scale.set(12.2, 4.7, 0.14);
    backing.userData = { isGiantScreenWall: true };
    screenGroup.add(backing);

    const glowBorder = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    glowBorder.scale.set(12.35, 4.84, 0.08);
    glowBorder.position.set(0, 0, -0.03);
    screenGroup.add(glowBorder);

    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const screenMesh = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screenMesh.scale.set(11.8, 4.45, 1);
    screenMesh.position.set(0, 0, 0.08);
    screenMesh.userData = {
      stageId: 'zona-pantalla-gigante',
      isGiantScreenWall: true
    };
    screenGroup.add(screenMesh);

    this.giantScreen = { canvas, ctx, tex, group: screenGroup, mesh: screenMesh };
    this.categoryGroups.core.add(screenGroup);
    this.stageMeshes.set('zona-pantalla-gigante', screenGroup);
    this.nodePositionMap.set('zona-pantalla-gigante', new THREE.Vector3(-2.0, 3.35, -9.5));
  }

  /**
   * Devuelve la URL de informe web correspondiente al modo actual de la Pantalla Gigante.
   * Ajuste 3: En modo Repositorio (`repo`), usa `#repositorio` del informe local
   * salvo que `deliverable.repositoryUrl` tenga una URL real configurada.
   */
  getGiantScreenReportUrl(mode = this.currentScreenMode) {
    const deliv = this.data.deliverable || {};
    const urls = deliv.urlsByMode || {};
    const normMode = mode || 'deliverable';

    if (normMode === 'repo' && deliv.repositoryUrl && String(deliv.repositoryUrl).trim() !== '') {
      return String(deliv.repositoryUrl).trim();
    }
    if (normMode === 'metrics') {
      return urls.metrics || '/informes/metricas-ai-engineering.html';
    }
    return (
      urls[normMode] ||
      `/informes/entregable-ai-engineering.html#${normMode === 'deliverable' ? 'entregable' : normMode}`
    );
  }

  /**
   * Valida la URL contra la lista blanca de orígenes permitidos antes de abrirla
   * en una pestaña nueva con `window.open(url, '_blank', 'noopener')`.
   */
  openGiantScreenReport(mode = this.currentScreenMode) {
    const rawTarget = this.getGiantScreenReportUrl(mode);
    if (!rawTarget) return null;

    try {
      const resolved = new URL(rawTarget, window.location.origin);
      const allowedOrigins = this.data.deliverable?.allowedOrigins || ['self', 'https://github.com'];
      const isSameOrigin = resolved.origin === window.location.origin;
      const isAllowedExternal = allowedOrigins.includes(resolved.origin);

      // Nunca abrir github.com raíz sin un repositorio concreto
      if (resolved.origin === 'https://github.com' && (!resolved.pathname || resolved.pathname === '/')) {
        return null;
      }

      if (isSameOrigin || isAllowedExternal) {
        window.open(resolved.href, '_blank', 'noopener');
        return resolved.href;
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  // ==========================================================================
  // ZONA 3: CENTRO DE JUEGOS CONECTADO (INSTANCEDMESH OPTIMIZADO)
  // ==========================================================================

  buildGameCenterWing() {
    const gameGroup = new THREE.Group();
    gameGroup.userData = { stageId: 'zona-centro-juegos' };

    const stations = [
      { x: 14.0, z: -7.2, rotY: 0 },
      { x: 19.0, z: -7.2, rotY: 0 },
      { x: 16.8, z: 4.8, rotY: Math.PI }
    ];

    const credenzaInst = new THREE.InstancedMesh(this.geos.box1, this.mats.wallAccent, stations.length);
    const tvFrameInst = new THREE.InstancedMesh(this.geos.box1, this.mats.darkFrame, stations.length);
    const dockInst = new THREE.InstancedMesh(this.geos.box1, this.mats.darkFrame, stations.length);
    const joyCyanInst = new THREE.InstancedMesh(this.geos.box1, this.mats.switchCyan, stations.length);
    const joyCoralInst = new THREE.InstancedMesh(this.geos.box1, this.mats.switchCoral, stations.length);
    const sofaInst = new THREE.InstancedMesh(
      this.geos.box1,
      this.mats.loungeSofa,
      this.gameCenterSeats.length
    );

    const dummy = new THREE.Object3D();

    stations.forEach((st, idx) => {
      // Mueble bajo instanciado
      dummy.position.set(st.x, 0.28, st.z);
      dummy.rotation.set(0, st.rotY, 0);
      dummy.scale.set(3.2, 0.55, 0.7);
      dummy.updateMatrix();
      credenzaInst.setMatrixAt(idx, dummy.matrix);

      // Marco de TV instanciado
      dummy.position.set(st.x, 1.65, st.z);
      dummy.rotation.set(0, st.rotY, 0);
      dummy.scale.set(3.1, 1.8, 0.1);
      dummy.updateMatrix();
      tvFrameInst.setMatrixAt(idx, dummy.matrix);

      const canvas = document.createElement('canvas');
      canvas.width = 420;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;

      const tvScreen = new THREE.Mesh(
        this.geos.plane1,
        new THREE.MeshBasicMaterial({ map: tex })
      );
      tvScreen.scale.set(2.96, 1.66, 1);
      const zOff = st.rotY === 0 ? 0.06 : -0.06;
      tvScreen.position.set(st.x, 1.65, st.z + zOff);
      tvScreen.rotation.y = st.rotY;
      gameGroup.add(tvScreen);

      this.gameCenterScreens.push({ canvas, ctx, tex, stationIdx: idx });

      dummy.position.set(st.x, 0.68, st.z);
      dummy.rotation.set(0, st.rotY, 0);
      dummy.scale.set(0.36, 0.22, 0.12);
      dummy.updateMatrix();
      dockInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(st.x - 0.22, 0.68, st.z);
      dummy.scale.set(0.08, 0.2, 0.1);
      dummy.updateMatrix();
      joyCyanInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(st.x + 0.22, 0.68, st.z);
      dummy.scale.set(0.08, 0.2, 0.1);
      dummy.updateMatrix();
      joyCoralInst.setMatrixAt(idx, dummy.matrix);
    });

    this.gameCenterSeats.forEach((seat, sIdx) => {
      dummy.position.set(seat.pos.x, 0.34, seat.pos.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.95, 0.56, 0.9);
      dummy.updateMatrix();
      sofaInst.setMatrixAt(sIdx, dummy.matrix);
    });

    [credenzaInst, tvFrameInst, dockInst, joyCyanInst, joyCoralInst, sofaInst].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      gameGroup.add(inst);
    });

    this.categoryGroups.support.add(gameGroup);
    this.stageMeshes.set('zona-centro-juegos', gameGroup);
    this.nodePositionMap.set('zona-centro-juegos', new THREE.Vector3(16.5, 1.5, -1.5));
  }

  // ==========================================================================
  // DECORACIÓN PROPIA DE AI ENGINEERING (LIMPIA Y ORDENADA POR ZONA)
  // ==========================================================================

  buildAIEngineeringDecorations() {
    const group = this.categoryGroups.infra;
    const dummy = new THREE.Object3D();

    // 1. Letrero de neón sobrio sobre el Centro de Juegos en #4b8dff
    const neonCanvas = document.createElement('canvas');
    neonCanvas.width = 1024;
    neonCanvas.height = 140;
    const nctx = neonCanvas.getContext('2d');
    nctx.fillStyle = '#070b14';
    nctx.fillRect(0, 0, 1024, 140);
    nctx.strokeStyle = '#4b8dff';
    nctx.lineWidth = 4;
    nctx.strokeRect(8, 8, 1008, 124);
    nctx.fillStyle = '#f8fafc';
    nctx.font = 'bold 46px "Space Grotesk", "Segoe UI", sans-serif';
    nctx.textAlign = 'center';
    nctx.fillText('AI ENGINEERING · DEVMINUS', 512, 74);
    nctx.fillStyle = '#93c5fd';
    nctx.font = 'bold 18px "JetBrains Mono", Consolas, monospace';
    nctx.fillText('CENTRO DE JUEGOS · NINTENDO SWITCH 2 · GTA 6 · RECREACIÓN ESTILIZADA', 512, 114);

    const neonTex = new THREE.CanvasTexture(neonCanvas);
    neonTex.colorSpace = THREE.SRGBColorSpace;
    const neonSign = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: neonTex })
    );
    neonSign.scale.set(8.4, 1.15, 1);
    neonSign.position.set(16.5, 4.85, -9.85);
    group.add(neonSign);

    // 2. Tres Pizarras en el muro oeste (Sala de Trabajo)
    (this.theme.whiteboards || []).forEach((wb, idx) => {
      const wbCanvas = createWhiteboardCanvas(wb, this.theme);
      const wbTex = new THREE.CanvasTexture(wbCanvas);
      wbTex.colorSpace = THREE.SRGBColorSpace;
      const wbMesh = new THREE.Mesh(
        this.geos.plane1,
        new THREE.MeshBasicMaterial({ map: wbTex })
      );
      wbMesh.scale.set(2.8, 1.75, 1);
      wbMesh.position.set(-14.85, 2.55, -5.2 + idx * 4.2);
      wbMesh.rotation.y = Math.PI * 0.5;
      group.add(wbMesh);
    });

    // 3. Tres cuadros de redes neuronales en el muro este
    const artTitles = ['TRANSFORMER ATTENTION', 'RAG VECTOR LATENT SPACE', 'MULTI-AGENT HARNESS'];
    artTitles.forEach((title, idx) => {
      const artCanvas = createWallArtCanvas(title, this.theme.accentHex);
      const artTex = new THREE.CanvasTexture(artCanvas);
      artTex.colorSpace = THREE.SRGBColorSpace;
      const artMesh = new THREE.Mesh(
        this.geos.plane1,
        new THREE.MeshBasicMaterial({ map: artTex })
      );
      artMesh.scale.set(1.5, 1.9, 1);
      artMesh.position.set(22.85, 2.7, -5.0 + idx * 4.5);
      artMesh.rotation.y = -Math.PI * 0.5;
      group.add(artMesh);
    });

    // 4. Racks de servidores alineados en la esquina noroeste
    const rackCount = 4;
    const rackInst = new THREE.InstancedMesh(this.geos.box1, this.mats.serverRack, rackCount);
    for (let r = 0; r < rackCount; r++) {
      dummy.position.set(-13.6 + r * 1.15, 1.4, -8.8);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.95, 2.8, 0.95);
      dummy.updateMatrix();
      rackInst.setMatrixAt(r, dummy.matrix);
    }
    rackInst.instanceMatrix.needsUpdate = true;
    group.add(rackInst);

    this.serverLedCount = rackCount * 6;
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.serverLedInstanced = new THREE.InstancedMesh(
      this.geos.box1,
      ledMat,
      this.serverLedCount
    );
    let ledIdx = 0;
    for (let r = 0; r < rackCount; r++) {
      for (let row = 0; row < 6; row++) {
        dummy.position.set(-13.6 + r * 1.15 - 0.25, 0.55 + row * 0.34, -8.31);
        dummy.scale.set(0.18, 0.04, 0.02);
        dummy.updateMatrix();
        this.serverLedInstanced.setMatrixAt(ledIdx, dummy.matrix);
        this.serverLedInstanced.setColorAt(
          ledIdx,
          new THREE.Color(row % 2 === 0 ? 0x4b8dff : 0x22c55e)
        );
        ledIdx++;
      }
    }
    this.serverLedInstanced.instanceMatrix.needsUpdate = true;
    if (this.serverLedInstanced.instanceColor) {
      this.serverLedInstanced.instanceColor.needsUpdate = true;
    }
    group.add(this.serverLedInstanced);

    // 5. Plantas perimetrales (InstancedMesh)
    const plantCoords = [
      [-14.0, 8.2],
      [8.8, -8.5],
      [8.8, 8.2],
      [21.8, -8.5],
      [21.8, 8.2]
    ];
    const potInst = new THREE.InstancedMesh(this.geos.cyl1, this.mats.plantPot, plantCoords.length);
    const leafInst = new THREE.InstancedMesh(this.geos.sphere1, this.mats.plantLeaf, plantCoords.length);
    plantCoords.forEach(([px, pz], idx) => {
      dummy.position.set(px, 0.32, pz);
      dummy.scale.set(0.32, 0.64, 0.32);
      dummy.updateMatrix();
      potInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(px, 0.95, pz);
      dummy.scale.set(0.52, 0.68, 0.52);
      dummy.updateMatrix();
      leafInst.setMatrixAt(idx, dummy.matrix);
    });
    potInst.instanceMatrix.needsUpdate = true;
    leafInst.instanceMatrix.needsUpdate = true;
    group.add(potInst);
    group.add(leafInst);
  }

  // ==========================================================================
  // ROBOTS INGENIEROS 3D CON PALETA UNIFICADA Y CHIP SOBRIO (SIN ANILLOS DE PISO)
  // ==========================================================================

  buildAllRobots() {
    const leaderCfg = this.data.leader;
    this.leaderRobot = this.createArticulatedRobot(leaderCfg, true);
    const [lx, lz] = leaderCfg.deskPos;
    this.leaderRobot.group.position.set(lx, 0.24, lz + 0.68);
    this.leaderRobot.group.rotation.y = Math.PI;
    this.categoryGroups.core.add(this.leaderRobot.group);

    this.stageMeshes.set(leaderCfg.id, this.leaderRobot.group);
    this.nodePositionMap.set(leaderCfg.id, new THREE.Vector3(lx, 1.6, lz + 0.68));

    (this.data.specialists || []).forEach((agCfg, idx) => {
      const robot = this.createArticulatedRobot(agCfg, false);
      const [dx, dz] = agCfg.deskPos;
      const homePos = new THREE.Vector3(dx, 0, dz + 0.68);
      robot.homePos = homePos;
      robot.targetPos = homePos.clone();
      robot.state = 'working';
      robot.seatIndex = -1;
      robot.phaseOffset = idx * 0.7;

      robot.group.position.copy(homePos);
      robot.group.rotation.y = Math.PI;

      const catGroup = this.categoryGroups[agCfg.category] || this.categoryGroups.core;
      catGroup.add(robot.group);

      this.agentRobots.set(agCfg.id, robot);
      this.stageMeshes.set(agCfg.id, robot.group);
      this.nodePositionMap.set(agCfg.id, homePos.clone().setY(1.4));
    });
  }

  /**
   * Paso 2 + Paso 6:
   * - Sin anillo de piso (`ringFloor` eliminado).
   * - Cuerpo del robot en paleta neutra compartida (`robotChassisWhite` / `robotChassisLeader` + `robotDarkJoint`),
   *   reduciendo materiales y llamadas de dibujo a solo 6 mallas por robot.
   * - Color propio del agente en una insignia pequeña del pecho/hombro (`agentBadge`).
   * - Luz del pecho (`chestCore`) refleja el estado vivo (trabajando, caminando, en pausa, recibiendo orden).
   */
  createArticulatedRobot(agentConfig, isLeader = false) {
    const root = new THREE.Group();
    root.userData = { stageId: agentConfig.id };

    const chassisMat = isLeader ? this.mats.robotChassisLeader : this.mats.robotChassisWhite;
    const agentColor = new THREE.Color(agentConfig.colorHex || '#4b8dff');
    const badgeMat = new THREE.MeshBasicMaterial({ color: agentColor });

    // 1. Torso neutro (blanco mate / aluminio claro)
    const torso = new THREE.Mesh(this.geos.box1, chassisMat);
    torso.scale.set(isLeader ? 0.48 : 0.42, isLeader ? 0.56 : 0.5, 0.28);
    torso.position.set(0, 0.92, 0);
    torso.userData = { stageId: agentConfig.id };
    root.add(torso);

    // 2. Detalle pequeño con el color propio del agente en el hombro/pecho
    const agentBadge = new THREE.Mesh(this.geos.box1, badgeMat);
    agentBadge.scale.set(0.12, 0.05, 0.3);
    agentBadge.position.set(0.12, 1.08, 0);
    root.add(agentBadge);

    // 3. Luz de estado en el centro del pecho (cambia según working / walking / break / receiving)
    const chestCore = new THREE.Mesh(
      this.geos.sphere1,
      isLeader ? this.mats.stateDispatched : this.mats.stateWorking
    );
    chestCore.scale.set(0.075, 0.075, 0.04);
    chestCore.position.set(0, 0.94, 0.15);
    root.add(chestCore);

    // 4. Cabeza compacta con visor oscuro integrado
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.36, 0);

    const headBox = new THREE.Mesh(this.geos.box1, chassisMat);
    headBox.scale.set(0.34, 0.28, 0.3);
    headBox.userData = { stageId: agentConfig.id };
    headGroup.add(headBox);

    const visor = new THREE.Mesh(this.geos.box1, this.mats.robotVisor);
    visor.scale.set(0.28, 0.11, 0.03);
    visor.position.set(0, 0.02, 0.145);
    headGroup.add(visor);

    // Halo exclusivo del Líder Orion
    let haloMesh = null;
    if (isLeader) {
      haloMesh = new THREE.Mesh(this.geos.torusHalo, this.mats.accentGlow);
      haloMesh.rotation.x = Math.PI * 0.5;
      haloMesh.position.set(0, 0.26, 0);
      headGroup.add(haloMesh);
    }
    root.add(headGroup);

    // 5. Brazos articulados en grafito oscuro
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.27, 1.12, 0);
    const leftArmMesh = new THREE.Mesh(this.geos.box1, this.mats.robotDarkJoint);
    leftArmMesh.scale.set(0.1, 0.42, 0.1);
    leftArmMesh.position.set(0, -0.18, 0);
    leftArm.add(leftArmMesh);
    root.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.27, 1.12, 0);
    const rightArmMesh = new THREE.Mesh(this.geos.box1, this.mats.robotDarkJoint);
    rightArmMesh.scale.set(0.1, 0.42, 0.1);
    rightArmMesh.position.set(0, -0.18, 0);
    rightArm.add(rightArmMesh);
    root.add(rightArm);

    // Control de Nintendo Switch 2 (visible solo cuando juega)
    const gamepad = new THREE.Mesh(this.geos.box1, this.mats.switchCyan);
    gamepad.scale.set(0.24, 0.09, 0.05);
    gamepad.position.set(0, 0.86, 0.28);
    gamepad.visible = false;
    root.add(gamepad);

    // 6. Piernas articuladas en grafito oscuro
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.12, 0.62, 0);
    const leftLegMesh = new THREE.Mesh(this.geos.box1, this.mats.robotDarkJoint);
    leftLegMesh.scale.set(0.12, 0.52, 0.12);
    leftLegMesh.position.set(0, -0.24, 0);
    leftLeg.add(leftLegMesh);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.12, 0.62, 0);
    const rightLegMesh = new THREE.Mesh(this.geos.box1, this.mats.robotDarkJoint);
    rightLegMesh.scale.set(0.12, 0.52, 0.12);
    rightLegMesh.position.set(0, -0.24, 0);
    rightLeg.add(rightLegMesh);
    root.add(rightLeg);

    // 7. Chip pequeño y limpio sobre cada agente: solo "Nombre · Rol" (ej. "Nova · Pruebas")
    const chipText = isLeader
      ? '★ Líder · Orion'
      : agentConfig.chipLabel || `${agentConfig.displayName} · ${agentConfig.shortRole}`;

    const badgeSprite = this.createRobotLabelSprite(
      chipText,
      agentConfig.colorHex || '#4b8dff',
      isLeader
    );
    badgeSprite.position.set(0, isLeader ? 1.92 : 1.76, 0);
    root.add(badgeSprite);

    return {
      id: agentConfig.id,
      config: agentConfig,
      isLeader,
      group: root,
      headGroup,
      haloMesh,
      chestCore,
      badgeSprite,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      gamepad
    };
  }

  createRobotLabelSprite(text, colorHex, isLeader = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isLeader ? 'rgba(23, 37, 84, 0.94)' : 'rgba(11, 17, 32, 0.90)';
    ctx.strokeStyle = isLeader ? '#4b8dff' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = isLeader ? 4 : 2;
    ctx.beginPath();
    ctx.roundRect(10, 10, 364, 52, 26);
    ctx.fill();
    ctx.stroke();

    // Punto lateral con el color propio del agente
    ctx.fillStyle = colorHex;
    ctx.beginPath();
    ctx.arc(34, 36, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = isLeader
      ? 'bold 23px "Space Grotesk", "Segoe UI", sans-serif'
      : 'bold 21px "Space Grotesk", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 200, 37);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(isLeader ? 1.85 : 1.55, isLeader ? 0.35 : 0.29, 1);
    return sprite;
  }

  registerZoneStageTargets() {
    this.stages.forEach((st) => {
      if (!this.nodePositionMap.has(st.id) && st.deskPos) {
        this.nodePositionMap.set(
          st.id,
          new THREE.Vector3(st.deskPos[0], 1.4, st.deskPos[1])
        );
      }
    });

    this.pickableMeshes = [];
    this.commandButtonMeshes.forEach((b) => this.pickableMeshes.push(b.mesh));
    if (this.giantScreen?.mesh) {
      this.pickableMeshes.push(this.giantScreen.mesh);
    }
    this.stageMeshes.forEach((grp, stageId) => {
      grp.traverse((child) => {
        if (child.isMesh) {
          if (!child.userData.stageId) child.userData.stageId = stageId;
          this.pickableMeshes.push(child);
        }
      });
    });
  }

  // ==========================================================================
  // SECUENCIA CREADOR (JUAN) -> LÍDER (ORION) -> EQUIPO + CENTRO DE JUEGOS
  // ==========================================================================

  startCreatorOrder(promptObj, elapsed = 0) {
    const order = promptObj || {
      text: 'Líder, revisa el pull request y asigna las pruebas de evaluación a Nova.',
      targets: ['evaluador-ia', 'ingeniero-herramientas-mcp', 'ingeniero-prompts'],
      screenMode: 'orchestration',
      waveLabel: 'Ola 1 → Ola 2'
    };

    this.creatorState.promptObj = order;
    this.creatorState.targets = order.targets || [];
    this.creatorState.visibleText = '';
    this.creatorState.charCursor = 0;
    this.creatorState.phase = 'typing';
    this.creatorState.phaseStartTime = elapsed;
  }

  injectCreatorInstruction(customText, customTargets = null) {
    const cleanText = String(customText || '').trim();
    if (!cleanText) return;

    const matchedTargets = [];
    const lower = cleanText.toLowerCase();
    (this.data.specialists || []).forEach((sp) => {
      if (
        lower.includes(sp.displayName.toLowerCase()) ||
        lower.includes(sp.shortRole.toLowerCase()) ||
        lower.includes(sp.id.toLowerCase())
      ) {
        matchedTargets.push(sp.id);
      }
    });

    const targets =
      customTargets && customTargets.length
        ? customTargets
        : matchedTargets.length
        ? matchedTargets
        : [
            'evaluador-ia',
            'ingeniero-herramientas-mcp',
            'ingeniero-prompts',
            'ingeniero-ingesta-troceado'
          ];

    this.startCreatorOrder(
      {
        text: cleanText,
        targets,
        screenMode: 'orchestration',
        waveLabel: 'Orden directa de Juan → Despacho inmediato'
      },
      this.lastElapsed
    );
    this.setScreenMode('orchestration');
  }

  dispatchCurrentOrderToTeam(elapsed) {
    const order = this.creatorState.promptObj;
    const assignedSet = new Set(order.targets || []);

    if (typeof this.dataSource?.recordInstructionDispatch === 'function') {
      this.dataSource.recordInstructionDispatch(order);
    }

    // 1. Todo agente asignado que esté en el Centro de Juegos vuelve a su puesto
    this.agentRobots.forEach((robot, id) => {
      if (assignedSet.has(id)) {
        this.releaseSeatForAgent(id);
        robot.state = robot.group.position.distanceTo(robot.homePos) > 0.4 ? 'to_work' : 'working';
        robot.targetPos = robot.homePos.clone();
      }
    });

    // 2. Elegir hasta 3 agentes NO asignados para ir al Centro de Juegos
    const unassignedIds = [];
    this.agentRobots.forEach((_robot, id) => {
      if (!assignedSet.has(id)) unassignedIds.push(id);
    });

    const breakCandidates = new Set(unassignedIds.slice(-3));
    this.agentRobots.forEach((robot, id) => {
      if (!breakCandidates.has(id) && (robot.state === 'playing' || robot.state === 'to_break')) {
        this.releaseSeatForAgent(id);
        robot.state = 'to_work';
        robot.targetPos = robot.homePos.clone();
      }
    });

    breakCandidates.forEach((id) => {
      const robot = this.agentRobots.get(id);
      if (!robot) return;
      if (robot.state !== 'playing' && robot.state !== 'to_break') {
        const seatIdx = this.claimFreeSeatForAgent(id);
        if (seatIdx !== -1) {
          robot.seatIndex = seatIdx;
          robot.targetPos = this.gameCenterSeats[seatIdx].pos.clone();
          robot.state = 'to_break';
        }
      }
    });

    this.rebuildDispatchBeams(order.targets || []);
  }

  claimFreeSeatForAgent(agentId) {
    const existing = this.gameCenterSeats.findIndex((s) => s.occupant === agentId);
    if (existing !== -1) return existing;
    const freeIdx = this.gameCenterSeats.findIndex((s) => s.occupant === null);
    if (freeIdx !== -1) {
      this.gameCenterSeats[freeIdx].occupant = agentId;
    }
    return freeIdx;
  }

  releaseSeatForAgent(agentId) {
    this.gameCenterSeats.forEach((s) => {
      if (s.occupant === agentId) s.occupant = null;
    });
  }

  rebuildDispatchBeams(targetIds) {
    while (this.dispatchLinesGroup.children.length > 0) {
      const child = this.dispatchLinesGroup.children.pop();
      if (child.geometry && child.geometry !== this.geos.sphere1) child.geometry.dispose();
    }
    this.dispatchBeams = [];

    if (!this.leaderRobot) return;
    const start = this.leaderRobot.group.position.clone().add(new THREE.Vector3(0, 1.25, 0));

    targetIds.forEach((tId, idx) => {
      const targetRobot = this.agentRobots.get(tId);
      if (!targetRobot) return;
      const end = targetRobot.homePos.clone().add(new THREE.Vector3(0, 1.15, 0));
      const mid = start.clone().lerp(end, 0.5);
      mid.y += 1.35 + (idx % 2) * 0.35;

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const points = curve.getPoints(20);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({
        color: this.theme.accentColor,
        transparent: true,
        opacity: 0.72
      });
      const line = new THREE.Line(lineGeo, lineMat);
      this.dispatchLinesGroup.add(line);

      const pulseMesh = new THREE.Mesh(this.geos.sphere1, this.mats.accentGlow);
      pulseMesh.scale.set(0.09, 0.09, 0.09);
      this.dispatchLinesGroup.add(pulseMesh);

      this.dispatchBeams.push({ curve, line, pulseMesh, offset: idx * 0.23 });
    });
  }

  // ==========================================================================
  // BUCLE DE ANIMACIÓN Y REDIBUJO CON FRUSTUM CULLING (PASO 6)
  // ==========================================================================

  update(delta, elapsed, camera = null) {
    if (camera && camera.isCamera) this.activeCamera = camera;
    const t = typeof elapsed === 'number' ? elapsed : (this.lastElapsed || 0) + (delta || 0.016);
    this.updateAnimations(t);
  }

  setSelectedStageHighlight(stageId) {
    this.highlightStage(stageId);
  }

  updateAnimations(elapsed) {
    const dt = Math.min(0.1, Math.max(0.001, elapsed - (this.lastElapsed || elapsed)));
    this.lastElapsed = elapsed;

    this.updateCreatorOrchestrationCycle(elapsed);
    this.updateRobotsPosesAndMovement(elapsed, dt);

    if (elapsed - this.lastScreenRedraw >= SCREEN_REDRAW_INTERVAL) {
      this.lastScreenRedraw = elapsed;
      this.redrawAllScreens(elapsed, false);
    }
  }

  updateCreatorOrchestrationCycle(elapsed) {
    const cs = this.creatorState;
    const fullText = cs.promptObj?.text || '';
    const phaseElapsed = elapsed - cs.phaseStartTime;

    if (cs.phase === 'typing') {
      const charsPerSec = 28;
      const count = Math.min(fullText.length, Math.floor(phaseElapsed * charsPerSec));
      cs.visibleText = fullText.slice(0, count);

      if (count >= fullText.length && phaseElapsed > fullText.length / charsPerSec + 0.8) {
        cs.phase = 'dispatching';
        cs.phaseStartTime = elapsed;
        this.dispatchCurrentOrderToTeam(elapsed);
      }
    } else if (cs.phase === 'dispatching') {
      if (phaseElapsed > 6.5) {
        cs.phase = 'monitoring';
        cs.phaseStartTime = elapsed;
      }
    } else if (cs.phase === 'monitoring') {
      if (phaseElapsed > 9.5 && this.promptQueue.length > 0) {
        this.promptIndex = (this.promptIndex + 1) % this.promptQueue.length;
        this.startCreatorOrder(this.promptQueue[this.promptIndex], elapsed);
      }
    }

    this.dispatchBeams.forEach((b) => {
      const t = (elapsed * 0.75 + b.offset) % 1;
      const pt = b.curve.getPoint(t);
      b.pulseMesh.position.copy(pt);
    });
  }

  updateRobotsPosesAndMovement(elapsed, dt) {
    const assignedSet = new Set(this.creatorState.targets || []);

    if (this.leaderRobot) {
      const lr = this.leaderRobot;
      if (this.creatorState.phase === 'typing') {
        lr.group.rotation.y = THREE.MathUtils.lerp(lr.group.rotation.y, -1.15, dt * 4.5);
        lr.rightArm.rotation.x = -0.65 + Math.sin(elapsed * 4) * 0.15;
        lr.leftArm.rotation.x = -0.25;
      } else {
        lr.group.rotation.y = THREE.MathUtils.lerp(lr.group.rotation.y, Math.PI, dt * 4.5);
        lr.leftArm.rotation.x = -0.55 + Math.sin(elapsed * 6) * 0.22;
        lr.rightArm.rotation.x = -0.55 + Math.cos(elapsed * 6) * 0.22;
      }
      if (lr.haloMesh) {
        lr.haloMesh.rotation.z = elapsed * 1.8;
      }
    }

    const walkSpeed = 3.4;
    this.agentRobots.forEach((robot, id) => {
      const pos = robot.group.position;

      // Actualizar color de la luz del pecho según el estado vivo del agente
      if (robot.state === 'to_break' || robot.state === 'to_work') {
        robot.chestCore.material = this.mats.stateWalking;
      } else if (robot.state === 'playing') {
        robot.chestCore.material = this.mats.stateBreak;
      } else if (assignedSet.has(id)) {
        robot.chestCore.material = this.mats.stateDispatched;
      } else {
        robot.chestCore.material = this.mats.stateWorking;
      }

      if (robot.state === 'to_break' || robot.state === 'to_work') {
        const toTarget = robot.targetPos.clone().sub(pos);
        toTarget.y = 0;
        const dist = toTarget.length();

        if (dist > 0.12) {
          toTarget.normalize();
          pos.addScaledVector(toTarget, Math.min(dist, walkSpeed * dt));
          robot.group.rotation.y = Math.atan2(toTarget.x, toTarget.z);

          const swing = Math.sin(elapsed * 9 + robot.phaseOffset) * 0.55;
          robot.leftLeg.rotation.x = swing;
          robot.rightLeg.rotation.x = -swing;
          robot.leftArm.rotation.x = -swing * 0.8;
          robot.rightArm.rotation.x = swing * 0.8;
          robot.gamepad.visible = false;
        } else {
          pos.copy(robot.targetPos);
          robot.leftLeg.rotation.x = 0;
          robot.rightLeg.rotation.x = 0;
          robot.state = robot.state === 'to_break' ? 'playing' : 'working';
        }
      } else if (robot.state === 'playing') {
        const seat = this.gameCenterSeats[robot.seatIndex];
        if (seat) {
          const dir = seat.lookAt.clone().sub(pos);
          robot.group.rotation.y = Math.atan2(dir.x, dir.z);
        }
        robot.leftLeg.rotation.x = -1.1;
        robot.rightLeg.rotation.x = -1.1;
        robot.leftArm.rotation.x = -0.95 + Math.sin(elapsed * 8 + robot.phaseOffset) * 0.08;
        robot.rightArm.rotation.x = -0.95 + Math.cos(elapsed * 8 + robot.phaseOffset) * 0.08;
        robot.headGroup.rotation.y = Math.sin(elapsed * 2.4 + robot.phaseOffset) * 0.18;
        robot.gamepad.visible = true;
      } else {
        robot.group.rotation.y = Math.PI;
        robot.leftLeg.rotation.x = 0;
        robot.rightLeg.rotation.x = 0;
        robot.leftArm.rotation.x = -0.75 + Math.sin(elapsed * 10 + robot.phaseOffset) * 0.14;
        robot.rightArm.rotation.x = -0.75 + Math.cos(elapsed * 10 + robot.phaseOffset) * 0.14;
        robot.headGroup.rotation.y = Math.sin(elapsed * 1.7 + robot.phaseOffset) * 0.12;
        robot.gamepad.visible = false;
      }
    });
  }

  /**
   * Devuelve el estado vivo de un agente ('working' | 'dispatched' | 'walking' | 'break')
   * para la lista lateral y la ficha compacta.
   */
  getAgentLiveStatus(agentId) {
    if (agentId === this.data.leader.id) {
      return {
        code: 'leader',
        label: 'ORQUESTANDO OLAS',
        dotColor: '#4b8dff'
      };
    }
    const robot = this.agentRobots.get(agentId);
    const assignedSet = new Set(this.creatorState.targets || []);
    if (!robot) {
      return { code: 'working', label: 'TRABAJANDO', dotColor: '#22c55e' };
    }
    if (robot.state === 'playing') {
      return { code: 'break', label: 'EN PAUSA · JUEGOS', dotColor: '#f59e0b' };
    }
    if (robot.state === 'to_break' || robot.state === 'to_work') {
      return { code: 'walking', label: 'CAMINANDO', dotColor: '#38bdf8' };
    }
    if (assignedSet.has(agentId)) {
      return { code: 'dispatched', label: 'EJECUTANDO ORDEN', dotColor: '#4b8dff' };
    }
    return { code: 'working', label: 'TRABAJANDO', dotColor: '#22c55e' };
  }

  buildNormalizedSnapshot(elapsed) {
    const raw = this.dataSource?.getSnapshot?.(elapsed) || {};
    const rawAgentMap = new Map(
      (raw.agents || raw.harness?.agents || []).map((a) => [a.id, a])
    );

    const phases = ['pensar', 'actuar', 'observar', 'verificar'];
    const assignedSet = new Set(this.creatorState.targets || []);

    const agents = (this.data.specialists || []).map((sp, idx) => {
      const ra = rawAgentMap.get(sp.id) || {};
      const robot = this.agentRobots.get(sp.id);
      const inBreak = Boolean(
        ra.inBreak ?? (robot && (robot.state === 'playing' || robot.state === 'to_break'))
      );
      const phaseIdx = Math.floor(elapsed * 0.45 + idx) % phases.length;
      return {
        id: sp.id,
        displayName: sp.displayName,
        chipLabel: sp.chipLabel,
        shortRole: sp.shortRole,
        colorHex: sp.colorHex,
        permission: sp.permission,
        activeTool: ra.activeTool || sp.activeTool || 'Read / Grep',
        deliverable: sp.deliverable,
        phase: ra.phase || phases[phaseIdx],
        tokensUsed: ra.tokensUsed || 14200 + ((idx * 3100 + Math.floor(elapsed * 90)) % 21000),
        progress: ra.progress ?? 0.82,
        inBreak,
        isDispatched: assignedSet.has(sp.id)
      };
    });

    const graphSteps = (this.data.graphSteps || raw.graphSteps || []).map((st, idx) => ({
      step: st.step || idx + 1,
      label: st.label || st.title || st.id || `Paso ${idx + 1}`,
      output: st.output || st.deliverable || 'entregable.md'
    }));

    const activeSpecialists = agents.filter((a) => !a.inBreak).length;

    return {
      isSimulated: raw.isSimulated !== false,
      sourceName: raw.sourceName || 'SimulatedHarnessDataSource (3-claude/arnes v1.1)',
      sourceBadge: raw.sourceBadge || 'DATOS SIMULADOS · FUENTE: SimulatedHarnessDataSource',
      deliverable: raw.deliverable || this.data.deliverable,
      leader: this.data.leader,
      agents,
      graphSteps,
      orchestration: {
        waveLabel:
          this.creatorState.promptObj?.waveLabel ||
          raw.orchestration?.waveLabel ||
          'Ola 1 → Ola 2 · Ejecución paralela',
        activeInstruction:
          this.creatorState.promptObj?.text ||
          raw.orchestration?.activeInstruction ||
          'Coordinando especialistas de AI Engineering...'
      },
      loop: {
        iteration: raw.loop?.currentLoop || raw.loop?.iteration || 2,
        maxIterations: raw.loop?.maxLoops || raw.loop?.maxIterations || 3,
        stepIndex: Math.floor(elapsed * 0.25) % Math.max(1, graphSteps.length),
        evalPassRate: 0.968,
        baselinePassRate: 0.742,
        correctionLoops: this.data.correctionLoops || [],
        traceEvents: (this.data.initialTraceEvents || []).slice(0, 6).map((ev, idx) => ({
          tipo: ev.tipo || 'paso_terminado',
          agente: ev.agente || 'lider-ai-engineering',
          detalle: ev.resumen || ev.detalle || `Paso ${ev.paso || 'eval'} completado`,
          duracion_ms: ev.duracion_ms || 420 + idx * 115,
          ok: ev.tipo !== 'correccion'
        }))
      },
      repo: {
        workingCopy: this.data.simulatedRepo?.name || 'devminus-suite / copia-trabajo-aie',
        branch: this.data.simulatedRepo?.branch || 'feat/ai-engineering-rag-mcp-v1',
        pullRequest: {
          id: this.data.simulatedRepo?.prNumber || 'PR #142',
          title: this.data.simulatedRepo?.prTitle || 'feat(ai-engineering): RAG + MCP + Evals',
          status: this.data.simulatedRepo?.prStatus || 'CHECKS PASSING',
          approvals: '2/2 (Nova · Vex)'
        },
        recentCommits: this.data.simulatedRepo?.recentCommits || [],
        touchedFiles: this.data.simulatedRepo?.touchedFiles || []
      },
      metrics: {
        tasksCompletedToday: 28,
        activeSpecialists,
        evalPassRate: 0.968,
        baselinePassRate: 0.742,
        tokensUsed: 248000,
        tokenBudgetJob: 760000,
        estimatedCostUsd: 1.48,
        p95LatencyMs: 640
      }
    };
  }

  isMeshInCameraFrustum(mesh) {
    if (!this.activeCamera || !mesh) return true;
    this._projScreenMatrix.multiplyMatrices(
      this.activeCamera.projectionMatrix,
      this.activeCamera.matrixWorldInverse
    );
    this._frustum.setFromProjectionMatrix(this._projScreenMatrix);
    return this._frustum.intersectsObject(mesh);
  }

  redrawAllScreens(elapsed, forceAll = false) {
    const snapshot = this.buildNormalizedSnapshot(elapsed);
    this.lastSnapshot = snapshot;
    const stateByAgent = new Map(snapshot.agents.map((a) => [a.id, a]));

    // 1. Pantalla Gigante de Pared (pausa su redibujo si queda fuera del frustum de cámara)
    if (this.giantScreen && (forceAll || this.isMeshInCameraFrustum(this.giantScreen.mesh))) {
      drawGiantWallScreen(
        this.giantScreen.ctx,
        this.giantScreen.canvas.width,
        this.giantScreen.canvas.height,
        this.currentScreenMode,
        snapshot,
        this.theme,
        elapsed
      );
      this.giantScreen.tex.needsUpdate = true;
    }

    // 2. Monitores del Líder y de Especialistas: solo se redibujan al inicio o cuando cambia su estado
    if (forceAll || elapsed - this.lastStaticMonitorRedraw >= 1.0) {
      this.lastStaticMonitorRedraw = elapsed;

      this.leaderMonitors.forEach((lm) => {
        drawLeaderMonitor(
          lm.ctx,
          lm.canvas.width,
          lm.canvas.height,
          lm.screenIndex,
          snapshot,
          this.creatorState,
          this.theme,
          elapsed
        );
        lm.tex.needsUpdate = true;
      });

      this.agentMonitors.forEach((am, id) => {
        const st = stateByAgent.get(id);
        const inBreak = Boolean(st?.inBreak);
        if (forceAll || am.lastBreakState !== inBreak) {
          am.lastBreakState = inBreak;
          drawAgentMonitor(
            am.ctx,
            am.canvas.width,
            am.canvas.height,
            am.agentConfig,
            st,
            this.theme,
            elapsed
          );
          am.tex.needsUpdate = true;
        }
      });
    }

    // 4. Pantallas del Centro de Juegos (Nintendo Switch 2 · GTA 6 estilizado)
    this.gameCenterScreens.forEach((gs) => {
      drawGameCenterScreen(
        gs.ctx,
        gs.canvas.width,
        gs.canvas.height,
        gs.stationIdx,
        this.theme,
        elapsed
      );
      gs.tex.needsUpdate = true;
    });
  }

  // ==========================================================================
  // MÉTODOS DE INTERFAZ CON MAIN.JS (MODOS DE PANTALLA, ENTREGABLE, HIGHLIGHT)
  // ==========================================================================

  setScreenMode(modeId) {
    if (!modeId) return;
    this.currentScreenMode = modeId;

    this.commandButtonMeshes.forEach((b) => {
      b.mat.emissiveIntensity = b.id === modeId ? 0.65 : 0.14;
    });

    this.redrawAllScreens(this.lastElapsed || 0.02, true);
  }

  setDeliverableStatusOverride(status) {
    this.dataSource?.setDeliverableStatusOverride?.(status);
    this.redrawAllScreens(this.lastElapsed || 0.02, true);
  }

  getDeliverableStatus() {
    return this.lastSnapshot?.deliverable?.status || 'building';
  }

  setTimeOfDay(preset) {
    if (preset === 'day') {
      this.scene.background = new THREE.Color(0x0b1324);
    } else if (preset === 'sunset') {
      this.scene.background = new THREE.Color(0x09101f);
    } else {
      this.scene.background = new THREE.Color(this.theme.palette.background);
    }
  }

  highlightStage(stageId) {
    this.agentRobots.forEach((robot, id) => {
      const selected = id === stageId;
      robot.badgeSprite.scale.set(selected ? 1.85 : 1.55, selected ? 0.35 : 0.29, 1);
    });
  }

  setLayerVisibility(category, visible) {
    const grp = this.categoryGroups[category];
    if (grp) grp.visible = visible;
  }

  setRoofCutaway() {}

  isHelicopterFlying() {
    return false;
  }

  getHelicopterFollowPose() {
    return null;
  }

  launchHelicopterTour() {}
}

/**
 * Fábrica para registrar cualquier oficina departamental en `registry.js`
 * pasando únicamente sus datos, su tema visual y opcionalmente su DataSource.
 */
export function createDepartmentOfficeBuilderClass(
  officeData,
  officeTheme,
  dataSourceFactory = null
) {
  return class ConfiguredDepartmentOfficeBuilder extends DepartmentOfficeBuilder {
    constructor(scene, stages) {
      const ds = dataSourceFactory ? dataSourceFactory(officeData) : null;
      super(scene, stages, officeData, officeTheme, ds);
    }
  };
}
