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
import { PanelAgentesRepository } from '../datasource/PanelAgentesDataSource.js';
import {
  drawGiantWallScreen,
  drawLeaderMonitor,
  drawGameCenterScreen,
  createWhiteboardCanvas,
  createWallArtCanvas,
  drawProjectAgentsWallScreen
} from './OfficeScreenRenderers.js';
import { drawCommandIconCanvas } from '../themes/ai_engineering_theme.js';
import {
  buildJuanseBrainUnit,
  buildProceduralExecutivePerson,
  createGlowHaloTexture
} from './ArenaPersonsAndBrain.js';
import {
  buildWorkflowFromJsonSteps,
  rebuildFloorFlowRoute,
  computePersonStatesSnapshot
} from './WorkflowFlowController.js';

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
    this.projectAgentsWallScreen = null;
    this.panelAgentesRepo = new PanelAgentesRepository();
    this.leaderMonitors = [];
    this.agentMonitors = new Map();
    this.gameCenterScreens = [];

    // Personas ejecutivas 3D + Cerebro Humano de Juanse ("Arena al atardecer")
    this.personControllers = new Map();
    this.personById = new Map();
    this.allPeople = [];
    this.amberPool = [];
    this.activeWorkLights = [];
    this.travelerPointLight = null;
    this.floorFlowGroup = new THREE.Group();
    this.categoryGroups.core.add(this.floorFlowGroup);

    this.flowState = {
      activeStageIdx: 0,
      activeStepIdx: 0,
      stepProgress: 0.25,
      isLiveRun: false,
      liveCorridaData: null,
      steps17: [],
      flowStages: [],
      stepNumsByPerson: new Map(),
      flowPhases: [],
      reducedMotion:
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    };
    this.selectedStageId = 'lider-ai-engineering';

    // Mantener compatibilidad con estructuras previas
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
    this.buildArenaPeopleAndZones();
    this.buildPhysicalCommandConsole(1.05, 1.85);
    this.buildMainGiantWallScreen();
    this.buildProjectAgentsWallScreen();
    this.buildGameCenterWing();
    this.buildAIEngineeringDecorations();
    this.registerZoneStageTargets();

    // Inicializar flujo de 17 pasos, esfera(s) ámbar y carga async desde feed
    const pasosInit = this.data.orchestrationSteps || [];
    this.applyWorkflowSteps(pasosInit);
    this.initAmberPool();
    this.positionAmberForStage(0, 0.42);
    this.startCreatorOrder(this.creatorState.promptObj, 0);
    this.loadLoopLiveRunState();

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
        roughness: 0.78,
        metalness: 0.08
      }),
      floorWorkZone: new THREE.MeshStandardMaterial({
        color: pal.floorWorkZone,
        roughness: 0.74,
        metalness: 0.08
      }),
      floorCommandZone: new THREE.MeshStandardMaterial({
        color: pal.floorCommandZone,
        roughness: 0.68,
        metalness: 0.12
      }),
      floorGame: new THREE.MeshStandardMaterial({
        color: pal.floorGameCenter,
        roughness: 0.72,
        metalness: 0.1
      }),
      wallMain: new THREE.MeshStandardMaterial({
        color: pal.wallMain,
        roughness: 0.84,
        metalness: 0.06
      }),
      wallAccent: new THREE.MeshStandardMaterial({
        color: pal.wallAccent,
        roughness: 0.82,
        metalness: 0.04,
        envMapIntensity: 0.2
      }),
      accentGlow: new THREE.MeshStandardMaterial({
        color: this.theme.accentColor,
        emissive: this.theme.accentColor,
        emissiveIntensity: 0.62,
        roughness: 0.25,
        metalness: 0.25
      }),
      deskTop: new THREE.MeshStandardMaterial({
        color: pal.deskSurface,
        roughness: 0.62,
        metalness: 0.05
      }),
      deskMetal: new THREE.MeshStandardMaterial({
        color: pal.deskLegs,
        roughness: 0.52,
        metalness: 0.35
      }),
      chairBody: new THREE.MeshStandardMaterial({
        color: pal.chairBody,
        roughness: 0.65,
        metalness: 0.2
      }),
      darkFrame: new THREE.MeshStandardMaterial({
        color: 0x1e1916,
        roughness: 0.4,
        metalness: 0.55
      }),
      serverRack: new THREE.MeshStandardMaterial({
        color: pal.serverRack,
        roughness: 0.45,
        metalness: 0.6
      }),
      plantPot: new THREE.MeshStandardMaterial({
        color: 0x7b4c32,
        roughness: 0.72,
        metalness: 0.05
      }),
      plantLeaf: new THREE.MeshStandardMaterial({
        color: 0x45804f,
        roughness: 0.58,
        metalness: 0.04
      }),
      glassPartition: new THREE.MeshPhysicalMaterial({
        color: pal.glassTint,
        transparent: true,
        opacity: 0.18,
        roughness: 0.14,
        metalness: 0.08
      }),
      darkBronze: new THREE.MeshStandardMaterial({
        color: 0x3b3028,
        roughness: 0.46,
        metalness: 0.42
      }),
      goldMat: new THREE.MeshStandardMaterial({
        color: 0xe8c26a,
        emissive: 0x7c5818,
        emissiveIntensity: 0.35,
        roughness: 0.34,
        metalness: 0.62
      }),
      silverMat: new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.38,
        metalness: 0.48
      }),
      chairDark: new THREE.MeshStandardMaterial({
        color: 0x352c25,
        roughness: 0.62,
        metalness: 0.14
      }),
      charcoal: new THREE.MeshStandardMaterial({
        color: 0x1e1916,
        roughness: 0.55
      }),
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
      stateWorking: new THREE.MeshBasicMaterial({ color: 0xf2a541 }),
      stateDispatched: new THREE.MeshBasicMaterial({ color: 0xe8c26a }),
      stateWalking: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      stateBreak: new THREE.MeshBasicMaterial({ color: 0x6ee7b7 }),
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
        color: 0x3f3229,
        roughness: 0.68,
        metalness: 0.08
      })
    };
  }

  setupOfficeAtmosphere() {
    this.scene.background = new THREE.Color(this.theme.palette.background);
    this.scene.fog = new THREE.Fog(this.theme.palette.fog, 30, 74);

    // Luz ambiente cálida de estudio al atardecer
    const hemi = new THREE.HemisphereLight(0xffcca0, 0x2a1e16, 0.72);
    hemi.position.set(0, 15, 0);
    this.categoryGroups.infra.add(hemi);

    // Luz rasante de atardecer entrando desde los ventanales del muro oeste
    const sunsetKey = new THREE.DirectionalLight(0xffb070, 1.35);
    sunsetKey.position.set(-18, 6.2, 5.5);
    sunsetKey.castShadow = false;
    this.categoryGroups.infra.add(sunsetKey);

    // Relleno suave para lectura clara en zona de trabajo y juego
    const studioFill = new THREE.PointLight(0xffd2a0, 0.85, 30);
    studioFill.position.set(-2.0, 5.4, 2.5);
    this.categoryGroups.infra.add(studioFill);

    const gameCenterFill = new THREE.PointLight(0xffb878, 0.8, 22);
    gameCenterFill.position.set(16.5, 4.5, -1.5);
    this.categoryGroups.infra.add(gameCenterFill);

    // Pool de 4 luces cálidas puntuales para recortar los puestos activos (olas en paralelo)
    this.activeWorkLights = [];
    for (let i = 0; i < 4; i++) {
      const wl = new THREE.PointLight(0xffd699, 0, 5.5, 1.7);
      wl.position.set(0, 2.45, 0);
      this.categoryGroups.infra.add(wl);
      this.activeWorkLights.push(wl);
    }
  }

  // ==========================================================================
  // ARQUITECTURA Y LAS 3 ZONAS DELIMITADAS CON TAPETE Y RÓTULO DE PISO
  // ==========================================================================

  buildArchitectureAndZones() {
    const root = this.categoryGroups.infra;

    // Piso de nogal oscuro (#3A2C22)
    const mainFloor = new THREE.Mesh(this.geos.box1, this.mats.floorMain);
    mainFloor.scale.set(38.4, 0.2, 20.4);
    mainFloor.position.set(4.0, -0.1, 0);
    root.add(mainFloor);

    // Muros café humo (#4A3A2E / #433328)
    const northWall = new THREE.Mesh(this.geos.box1, this.mats.wallAccent);
    northWall.scale.set(38.4, 6.4, 0.35);
    northWall.position.set(4, 3.2, -10.1);
    root.add(northWall);

    // Moldura cálida en muro norte
    const topWarmTrim = new THREE.Mesh(this.geos.box1, this.mats.darkBronze);
    topWarmTrim.scale.set(38.0, 0.12, 0.14);
    topWarmTrim.position.set(4, 6.0, -9.88);
    root.add(topWarmTrim);

    const westWall = new THREE.Mesh(this.geos.box1, this.mats.wallMain);
    westWall.scale.set(0.35, 6.4, 20.4);
    westWall.position.set(-15.1, 3.2, 0);
    root.add(westWall);

    const eastWall = new THREE.Mesh(this.geos.box1, this.mats.wallMain);
    eastWall.scale.set(0.35, 6.4, 20.4);
    eastWall.position.set(23.1, 3.2, 0);
    root.add(eastWall);

    // Ventanales altos de atardecer en muro oeste con resplandor ámbar (#FFB070)
    [-5.2, 0.0, 5.2].forEach((wz) => {
      const frame = new THREE.Mesh(this.geos.box1, this.mats.darkBronze);
      frame.scale.set(0.18, 3.85, 3.65);
      frame.position.set(-14.9, 3.25, wz);
      root.add(frame);

      const pane = new THREE.Mesh(
        this.geos.box1,
        new THREE.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0.54 })
      );
      pane.scale.set(0.06, 3.45, 3.25);
      pane.position.set(-14.84, 3.25, wz);
      root.add(pane);
    });

    // Zona 3: Centro de Juegos al este (piso oscuro cálido y semimuro de vidrio ámbar)
    const gameFloor = new THREE.Mesh(this.geos.box1, this.mats.floorGame);
    gameFloor.scale.set(12.6, 0.025, 19.2);
    gameFloor.position.set(16.5, 0.012, 0);
    root.add(gameFloor);

    const gameZoneSign = this.createFloorZoneLabelMesh('ZONA 03 · CENTRO DE JUEGOS · PAUSA ACTIVA', '#E8C26A');
    gameZoneSign.position.set(16.5, 0.028, 8.8);
    root.add(gameZoneSign);

    const glassNorth = new THREE.Mesh(this.geos.box1, this.mats.glassPartition);
    glassNorth.scale.set(0.12, 4.4, 6.2);
    glassNorth.position.set(10.0, 2.2, -6.8);
    root.add(glassNorth);

    const glassSouth = new THREE.Mesh(this.geos.box1, this.mats.glassPartition);
    glassSouth.scale.set(0.12, 4.4, 6.2);
    glassSouth.position.set(10.0, 2.2, 6.8);
    root.add(glassSouth);

    const portalHeader = new THREE.Mesh(this.geos.box1, this.mats.goldMat);
    portalHeader.scale.set(0.22, 0.14, 7.4);
    portalHeader.position.set(10.0, 4.45, 0);
    root.add(portalHeader);

    // 6 Zonas con halo de color saturado en el piso de nogal y lámpara cálida superior
    const zones = Object.values(this.theme.zones || {});
    zones.forEach((z) => {
      const haloTex = createGlowHaloTexture(z.color);
      if (z.isRound) {
        const haloDisc = new THREE.Mesh(
          new THREE.PlaneGeometry(z.radius * 2.5, z.radius * 2.5),
          new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false })
        );
        haloDisc.rotation.x = -Math.PI / 2;
        haloDisc.position.set(z.center[0], 0.014, z.center[1]);
        root.add(haloDisc);

        const podiumRim = new THREE.Mesh(
          new THREE.CylinderGeometry(z.radius + 0.08, z.radius + 0.12, 0.14, 36),
          new THREE.MeshStandardMaterial({
            color: z.color,
            emissive: z.color,
            emissiveIntensity: 0.42,
            roughness: 0.4
          })
        );
        podiumRim.position.set(z.center[0], 0.07, z.center[1]);
        root.add(podiumRim);

        const podiumTop = new THREE.Mesh(
          new THREE.CylinderGeometry(z.radius, z.radius, 0.16, 36),
          new THREE.MeshStandardMaterial({ color: 0x4c392a, roughness: 0.68 })
        );
        podiumTop.position.set(z.center[0], 0.08, z.center[1]);
        root.add(podiumTop);

        const lamp = new THREE.PointLight(new THREE.Color(z.color), 0.72, 9);
        lamp.position.set(z.center[0], 3.8, z.center[1]);
        root.add(lamp);

        const lblMesh = this.createFloorZoneLabelMesh(z.label.toUpperCase(), z.color, 2.5, 0.36);
        lblMesh.position.set(z.center[0], 0.168, z.center[1] + 1.5);
        root.add(lblMesh);
      } else {
        const [w, d] = z.size;
        const floorPool = new THREE.Mesh(
          new THREE.PlaneGeometry(w * 1.14, d * 1.14),
          new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false })
        );
        floorPool.rotation.x = -Math.PI / 2;
        floorPool.position.set(z.center[0], 0.013, z.center[1]);
        root.add(floorPool);

        const outlineGroup = new THREE.Group();
        outlineGroup.position.set(z.center[0], 0.018, z.center[1]);
        const lineMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(z.color),
          transparent: true,
          opacity: 0.84
        });
        const barN = new THREE.Mesh(this.geos.box1, lineMat);
        barN.scale.set(w, 0.02, 0.06);
        barN.position.set(0, 0, -d * 0.5);
        const barS = new THREE.Mesh(this.geos.box1, lineMat);
        barS.scale.set(w, 0.02, 0.06);
        barS.position.set(0, 0, d * 0.5);
        const barW = new THREE.Mesh(this.geos.box1, lineMat);
        barW.scale.set(0.06, 0.02, d);
        barW.position.set(-w * 0.5, 0, 0);
        const barE = new THREE.Mesh(this.geos.box1, lineMat);
        barE.scale.set(0.06, 0.02, d);
        barE.position.set(w * 0.5, 0, 0);
        outlineGroup.add(barN, barS, barW, barE);
        root.add(outlineGroup);

        const lamp = new THREE.PointLight(new THREE.Color(z.color), 0.48, 10);
        lamp.position.set(z.center[0], 4.0, z.center[1]);
        root.add(lamp);

        const lblW = Math.min(w - 0.4, 4.3);
        const lblMesh = this.createFloorZoneLabelMesh(z.label.toUpperCase(), z.color, lblW, 0.4);
        lblMesh.position.set(z.center[0], 0.026, z.center[1] + d * 0.5 - 0.34);
        root.add(lblMesh);
      }
    });
  }

  createFloorZoneLabelMesh(text, accentHex = '#F2A541', scaleX = 6.2, scaleZ = 0.58) {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 76;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(28, 21, 16, 0.92)';
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(6, 6, 756, 64, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FAF4EB';
    ctx.font = 'bold 24px "Jost", "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 384, 38);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.scale.set(scaleX, scaleZ, 1);
    return mesh;
  }

  // ==========================================================================
  // PERSONAS EJECUTIVAS + CEREBRO HUMANO 3D DE JUANSE + FLUJO 1 → 17
  // ==========================================================================

  buildArenaPeopleAndZones() {
    this.personControllers.clear();
    this.personById.clear();
    this.allPeople = [
      this.data.leader,
      ...(this.data.specialists || []),
      ...(this.data.humanGate ? [this.data.humanGate] : [])
    ].filter(Boolean);

    const registerPick = (mesh) => {
      if (mesh && !this.pickableMeshes.includes(mesh)) {
        this.pickableMeshes.push(mesh);
      }
    };

    const zones = this.theme.zones || {};
    this.allPeople.forEach((p, idx) => {
      this.personById.set(p.id, p);
      const zColor = p.isJuanse ? '#E8C26A' : zones[p.zone]?.color || p.colorHex || '#F2A541';

      const ctrl = p.isBrain
        ? buildJuanseBrainUnit({
            rootGroup: this.categoryGroups.core,
            personData: p,
            mats: this.mats,
            registerPickable: registerPick
          })
        : buildProceduralExecutivePerson({
            rootGroup: this.categoryGroups.core,
            personData: p,
            index: idx,
            zoneColor: zColor,
            mats: this.mats,
            registerPickable: registerPick
          });

      this.personControllers.set(p.id, ctrl);
      this.stageMeshes.set(p.id, ctrl.root);
      this.nodePositionMap.set(p.id, new THREE.Vector3(p.deskPos[0], p.isBrain ? 1.4 : 1.15, p.deskPos[1]));
    });
  }

  applyWorkflowSteps(rawPasos) {
    const wf = buildWorkflowFromJsonSteps(rawPasos, this.personById);
    this.flowState.steps17 = wf.steps17;
    this.flowState.flowStages = wf.flowStages;
    this.flowState.stepNumsByPerson = wf.stepNumsByPerson;
    this.flowState.flowPhases = wf.flowPhases;

    rebuildFloorFlowRoute({
      floorFlowGroup: this.floorFlowGroup,
      steps17: wf.steps17,
      flowStages: wf.flowStages,
      personById: this.personById
    });
  }

  initAmberPool() {
    const group = this.categoryGroups.core;
    this.travelerPointLight = new THREE.PointLight(0xf2a541, 1.45, 7.5);
    this.travelerPointLight.position.set(-9.4, 2.1, 4.1);
    group.add(this.travelerPointLight);

    this.amberPool = [];
    for (let slot = 0; slot < 4; slot++) {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 14),
        new THREE.MeshBasicMaterial({ color: 0xf2a541 })
      );
      sphere.visible = slot === 0;
      group.add(sphere);

      const trail = [];
      for (let t = 0; t < 5; t++) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.13 - t * 0.02, 10, 8),
          new THREE.MeshBasicMaterial({
            color: 0xf2a541,
            transparent: true,
            opacity: 0.65 - t * 0.11
          })
        );
        dot.visible = slot === 0;
        group.add(dot);
        trail.push(dot);
      }
      this.amberPool.push({ sphere, trail });
    }
  }

  getActorOrbPos(actorId) {
    const p = this.personById.get(actorId);
    if (!p) return new THREE.Vector3(0, 1.8, 0);
    return new THREE.Vector3(
      p.deskPos[0],
      p.isBrain ? 2.1 : p.standing ? 2.1 : 1.78,
      p.deskPos[1]
    );
  }

  positionAmberForStage(stageIdx, interpT) {
    const stages = this.flowState.flowStages;
    if (!stages.length || !this.amberPool.length) return;
    const curStage = stages[stageIdx % stages.length];
    const prevStage = stages[(stageIdx - 1 + stages.length) % stages.length];
    const prevSteps = prevStage.steps;
    const curSteps = curStage.steps;

    const arriveFraction = 0.36;
    const activeOrbCount =
      interpT < arriveFraction
        ? Math.min(this.amberPool.length, Math.max(prevSteps.length, curSteps.length))
        : Math.min(this.amberPool.length, curSteps.length);

    this.amberPool.forEach((unit, idx) => {
      const isVis = idx < activeOrbCount;
      unit.sphere.visible = isVis;
      unit.trail.forEach((tr) => {
        tr.visible = isVis;
      });
      if (!isVis) return;

      const fromActor = prevSteps[idx % prevSteps.length].actor;
      const toActor = curSteps[idx % curSteps.length].actor;
      const aPos = this.getActorOrbPos(fromActor);
      const bPos = this.getActorOrbPos(toActor);

      if (interpT < arriveFraction && fromActor !== toActor) {
        const u = interpT / arriveFraction;
        const eased = u * u * (3 - 2 * u);
        const mid = aPos.clone().lerp(bPos, 0.5);
        mid.y += 1.35;
        const curve = new THREE.QuadraticBezierCurve3(aPos, mid, bPos);
        const pt = curve.getPoint(eased);
        unit.sphere.position.copy(pt);
        if (idx === 0 && this.travelerPointLight) this.travelerPointLight.position.copy(pt);

        unit.trail.forEach((tr, ti) => {
          const backU = Math.max(0, eased - (ti + 1) * 0.075);
          tr.position.copy(curve.getPoint(backU));
        });
      } else {
        const spin = ((interpT - arriveFraction) / (1 - arriveFraction)) * Math.PI * 2 + idx * 1.4;
        const hover = new THREE.Vector3(
          bPos.x + Math.cos(spin) * 0.24,
          bPos.y + 0.08 + Math.sin(spin * 2) * 0.05,
          bPos.z + Math.sin(spin) * 0.24
        );
        unit.sphere.position.copy(hover);
        if (idx === 0 && this.travelerPointLight) this.travelerPointLight.position.copy(hover);
        unit.trail.forEach((tr, ti) => {
          const backSpin = spin - (ti + 1) * 0.22;
          tr.position.set(
            bPos.x + Math.cos(backSpin) * 0.24,
            bPos.y + 0.08 + Math.sin(backSpin * 2) * 0.05,
            bPos.z + Math.sin(backSpin) * 0.24
          );
        });
      }
    });
  }

  async loadLoopLiveRunState() {
    try {
      const resp = await fetch('/__panel-agentes/loop.json', { cache: 'no-store' });
      if (!resp.ok) return;
      const loopJson = await resp.json();
      const piso =
        (loopJson.pisos || []).find((p) => p.id === 'ai-engineering') || loopJson.pisos?.[0];
      const corrida = piso?.orquestaciones?.[0]?.corrida || null;
      if (corrida && typeof corrida === 'object' && corrida.paso_actual) {
        this.flowState.isLiveRun = true;
        this.flowState.liveCorridaData = corrida;
        const liveIdx = this.flowState.flowStages.findIndex((fg) =>
          fg.steps.some((s) => s.id === corrida.paso_actual)
        );
        if (liveIdx >= 0) {
          this.flowState.activeStageIdx = liveIdx;
          this.positionAmberForStage(liveIdx, 0.55);
        }
      }
    } catch (_err) {
      // Permanece explícitamente en modo simulación cuando no hay corrida o ruta
    }
  }

  buildPhysicalCommandConsole(cx, cz) {
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(cx, 0, cz);
    consoleGroup.userData = { stageId: 'zona-puesto-mando' };

    const pedestal = new THREE.Mesh(this.geos.box1, this.mats.wallAccent);
    pedestal.scale.set(2.35, 0.86, 0.82);
    pedestal.position.set(0, 0.43, 0);
    consoleGroup.add(pedestal);

    const trim = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    trim.scale.set(2.4, 0.05, 0.86);
    trim.position.set(0, 0.87, 0);
    consoleGroup.add(trim);

    // 6 botones físicos 3D con ícono vectorial propio en Canvas (Entregable + 5 modos)
    const buttons = this.data.commandButtons || [];
    const spacing = 0.36;
    const startX = -((buttons.length - 1) * spacing) * 0.5;

    buttons.forEach((btn, idx) => {
      const bx = startX + idx * spacing;
      const btnCanvas = document.createElement('canvas');
      btnCanvas.width = 160;
      btnCanvas.height = 160;
      const bctx = btnCanvas.getContext('2d');

      bctx.fillStyle = '#1E1611';
      bctx.fillRect(0, 0, 160, 160);
      bctx.strokeStyle = '#F2A541';
      bctx.lineWidth = 6;
      bctx.strokeRect(6, 6, 148, 148);
      drawCommandIconCanvas(bctx, btn.iconId, 80, 62, 44, '#E8C26A');
      bctx.fillStyle = '#FAF4EB';
      bctx.font = 'bold 18px "JetBrains Mono", Consolas, monospace';
      bctx.textAlign = 'center';
      bctx.fillText(btn.label.toUpperCase().slice(0, 11), 80, 134);

      const btnTex = new THREE.CanvasTexture(btnCanvas);
      btnTex.colorSpace = THREE.SRGBColorSpace;

      const btnMat = new THREE.MeshStandardMaterial({
        map: btnTex,
        emissive: new THREE.Color(0xf2a541),
        emissiveIntensity: idx === 0 ? 0.48 : 0.14,
        roughness: 0.35
      });

      const btnMesh = new THREE.Mesh(this.geos.box1, btnMat);
      btnMesh.scale.set(0.31, 0.07, 0.31);
      btnMesh.position.set(bx, 0.92, 0);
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
   * Construye la pantalla en la pared con el letrero «PANEL PARA AGENTES DEL PROYECTO»
   * en el Muro Norte a la derecha de la Pantalla Gigante (X = +7.10, Y = 3.35, Z = -9.82).
   * Dimensiones: 4.20 m × 2.50 m (sin tapar la Pantalla Gigante ni el semimuro de vidrio).
   */
  buildProjectAgentsWallScreen() {
    const panelGroup = new THREE.Group();
    panelGroup.position.set(7.1, 3.35, -9.82);
    panelGroup.userData = {
      stageId: 'zona-panel-agentes-proyecto',
      isProjectAgentsPanelWall: true
    };

    const backing = new THREE.Mesh(this.geos.box1, this.mats.darkFrame);
    backing.scale.set(4.12, 2.42, 0.12);
    backing.userData = {
      stageId: 'zona-panel-agentes-proyecto',
      isProjectAgentsPanelWall: true
    };
    panelGroup.add(backing);

    const glowBorder = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    glowBorder.scale.set(4.2, 2.5, 0.08);
    glowBorder.position.set(0, 0, -0.02);
    glowBorder.userData = {
      stageId: 'zona-panel-agentes-proyecto',
      isProjectAgentsPanelWall: true
    };
    panelGroup.add(glowBorder);

    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 356;
    const ctx = canvas.getContext('2d');
    drawProjectAgentsWallScreen(ctx, canvas.width, canvas.height, {
      usingExampleFallback: true,
      departmentButtons: []
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const screenMesh = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screenMesh.scale.set(3.96, 2.26, 1);
    screenMesh.position.set(0, 0, 0.07);
    screenMesh.userData = {
      stageId: 'zona-panel-agentes-proyecto',
      isProjectAgentsPanelWall: true
    };
    panelGroup.add(screenMesh);

    this.projectAgentsWallScreen = {
      canvas,
      ctx,
      tex,
      group: panelGroup,
      mesh: screenMesh,
      backing
    };

    this.categoryGroups.core.add(panelGroup);
    this.stageMeshes.set('zona-panel-agentes-proyecto', panelGroup);
    this.nodePositionMap.set('zona-panel-agentes-proyecto', new THREE.Vector3(7.1, 3.35, -9.5));

    // Cargar resumen del JSON una sola vez para pintar los botones en el cartel 3D
    this.refreshProjectAgentsWallScreen();
  }

  async refreshProjectAgentsWallScreen() {
    if (!this.projectAgentsWallScreen) return;
    const res = await this.panelAgentesRepo.load();
    if (!res || !res.data || !this.projectAgentsWallScreen) return;

    const dept =
      (res.data.departamentos || []).find((d) => d.id === 'ai-engineering') ||
      res.data.departamentos?.[0];
    const pasos = dept?.orquestaciones?.[0]?.pasos;
    if (Array.isArray(pasos) && pasos.length > 0 && this.personById.size > 0) {
      this.applyWorkflowSteps(pasos);
      this.positionAmberForStage(this.flowState.activeStageIdx, this.flowState.stepProgress);
    }

    const deptButtons = (res.data.departamentos || []).map((d) => ({
      boton: d.boton || d.nombre || d.id,
      nombre: d.nombre || d.id,
      count: Array.isArray(d.agentes) ? d.agentes.length : 0
    }));

    drawProjectAgentsWallScreen(
      this.projectAgentsWallScreen.ctx,
      this.projectAgentsWallScreen.canvas.width,
      this.projectAgentsWallScreen.canvas.height,
      {
        usingExampleFallback: res.usingExampleFallback,
        departmentButtons: deptButtons,
        colores: res.data.colores || {}
      }
    );
    this.projectAgentsWallScreen.tex.needsUpdate = true;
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

  // ==========================================================================
  // CONSULTAS DE FLUJO NUMERADO, ESTADOS Y ETIQUETAS PROYECTADAS
  // ==========================================================================

  getWorkflowSnapshot() {
    const fs = this.flowState;
    const snap = computePersonStatesSnapshot({
      flowStages: fs.flowStages,
      steps17: fs.steps17,
      allPeople: this.allPeople,
      activeStageIdx: fs.activeStageIdx,
      isLiveRun: fs.isLiveRun,
      liveCorridaData: fs.liveCorridaData
    });
    return {
      isLiveRun: fs.isLiveRun,
      liveCorridaData: fs.liveCorridaData,
      steps17: fs.steps17,
      flowStages: fs.flowStages,
      flowPhases: fs.flowPhases,
      stepNumsByPerson: fs.stepNumsByPerson,
      snapshot: snap
    };
  }

  jumpToFlowStep(stepNum) {
    const num = Number(stepNum);
    if (!Number.isFinite(num)) return null;
    const step = this.flowState.steps17.find((s) => s.num === num);
    if (!this.flowState.isLiveRun) {
      const targetStageIdx = this.flowState.flowStages.findIndex((fg) =>
        fg.steps.some((s) => s.num === num)
      );
      if (targetStageIdx >= 0) {
        this.flowState.activeStageIdx = targetStageIdx;
        this.flowState.activeStepIdx = num - 1;
        this.flowState.stepProgress = 0.12;
        this.positionAmberForStage(targetStageIdx, 0.12);
        this.redrawAllScreens(this.lastElapsed || 0.02, true);
      }
    }
    return step?.actor || null;
  }

  getProjectedPersonTagsData(camera, viewportW, viewportH, activeFocusId) {
    if (!camera || !viewportW || !viewportH) return [];
    const { snapshot, stepNumsByPerson } = this.getWorkflowSnapshot();
    const proj = new THREE.Vector3();
    const zones = this.theme.zones || {};

    return this.allPeople.map((p) => {
      const ctrl = this.personControllers.get(p.id);
      const yHead = ctrl?.isBrain ? 2.25 : p.standing ? 2.16 : 1.84;
      proj.set(p.deskPos[0], yHead, p.deskPos[1]);
      proj.project(camera);

      const visible = proj.z <= 1;
      const sx = (proj.x * 0.5 + 0.5) * viewportW;
      const sy = (-proj.y * 0.5 + 0.5) * viewportH;
      const stInfo = snapshot.byId.get(p.id) || { status: 'waiting', label: '' };
      const nums = stepNumsByPerson.get(p.id) || [];

      return {
        id: p.id,
        shortName: p.shortName,
        model: p.model || 'sonnet',
        isJuanse: Boolean(p.isJuanse),
        zoneColor: p.isJuanse ? '#E8C26A' : zones[p.zone]?.color || p.color || '#F2A541',
        stepNumsText: nums.join(' · '),
        status: stInfo.status,
        stateLabel: stInfo.label,
        visible,
        sx,
        sy,
        isActive: p.id === activeFocusId
      };
    });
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

  dispatchCurrentOrderToTeam(_elapsed) {
    const order = this.creatorState.promptObj;
    if (typeof this.dataSource?.recordInstructionDispatch === 'function') {
      this.dataSource.recordInstructionDispatch(order);
    }
  }

  // ==========================================================================
  // BUCLE DE ANIMACIÓN, 4 ESTADOS Y ESFERA ÁMBAR (RESPETA REDUCED-MOTION)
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
    const dt = Math.min(0.05, Math.max(0.001, elapsed - (this.lastElapsed || elapsed)));
    this.lastElapsed = elapsed;

    const fs = this.flowState;
    if (!fs.reducedMotion && !fs.isLiveRun && fs.flowStages.length > 0) {
      const curStage = fs.flowStages[fs.activeStageIdx % fs.flowStages.length];
      const stageDuration = curStage && curStage.steps.length > 1 ? 3.2 : 1.95;
      fs.stepProgress += dt / stageDuration;

      if (fs.stepProgress >= 1) {
        fs.stepProgress -= 1;
        fs.activeStageIdx = (fs.activeStageIdx + 1) % fs.flowStages.length;
        const nextStage = fs.flowStages[fs.activeStageIdx];
        if (nextStage?.steps?.length) {
          fs.activeStepIdx = nextStage.steps[0].num - 1;
          nextStage.steps.forEach((s) => {
            const ctrl = this.personControllers.get(s.actor);
            if (ctrl) ctrl.receiveTimer = 1.1;
          });
        }
      }
      this.positionAmberForStage(fs.activeStageIdx, fs.stepProgress);
    }

    this.updatePeopleStatesAndAnimations(elapsed, dt);

    if (elapsed - this.lastScreenRedraw >= SCREEN_REDRAW_INTERVAL) {
      this.lastScreenRedraw = elapsed;
      this.redrawAllScreens(elapsed, false);
    }
  }

  updatePeopleStatesAndAnimations(elapsed, dt) {
    const { snapshot } = this.getWorkflowSnapshot();

    // Iluminar hasta 4 puestos de trabajo simultáneos con luz cálida de recorte
    let wlIdx = 0;
    snapshot.curSteps.forEach((st) => {
      const p = this.personById.get(st.actor);
      if (p && wlIdx < this.activeWorkLights.length) {
        this.activeWorkLights[wlIdx].position.set(p.deskPos[0], 2.45, p.deskPos[1]);
        this.activeWorkLights[wlIdx].intensity = 1.32;
        wlIdx++;
      }
    });
    for (let i = wlIdx; i < this.activeWorkLights.length; i++) {
      this.activeWorkLights[i].intensity = 0;
    }

    const juansePos = this.personById.get('juanse')?.deskPos || [-2.2, 6.8];
    const camPos = this.activeCamera?.position || new THREE.Vector3(-1.4, 12.6, 20.6);

    this.personControllers.forEach((ctrl, pid) => {
      const p = ctrl.data;
      const stInfo = snapshot.byId.get(pid) || { status: 'waiting' };
      const status = stInfo.status;

      if (ctrl.chairHaloMat && ctrl.floorRingMat) {
        if (status === 'working' || status === 'deciding') {
          const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5.2 + ctrl.phaseOffset);
          ctrl.chairHaloMat.opacity = 0.34 + 0.24 * pulse;
          ctrl.floorRingMat.opacity = 0.58 + 0.32 * pulse;
        } else if (status === 'waiting_juanse') {
          const slowPulse = 0.5 + 0.5 * Math.sin(elapsed * 3.0);
          ctrl.chairHaloMat.opacity = 0.24 + 0.1 * slowPulse;
          ctrl.floorRingMat.opacity = 0.44 + 0.14 * slowPulse;
        } else if (status === 'done') {
          ctrl.chairHaloMat.opacity = 0.16;
          ctrl.floorRingMat.opacity = 0.28;
        } else {
          ctrl.chairHaloMat.opacity = 0.015;
          ctrl.floorRingMat.opacity = 0.04;
        }
      }

      if (ctrl.deskObj && ctrl.deskObj.redrawMonitor) {
        const monState = status === 'working' ? 'working' : status === 'done' ? 'done' : 'waiting';
        const lastT = ctrl.lastMonDrawTime ?? -10;
        if (
          monState !== ctrl.lastMonState ||
          (monState === 'working' && !this.flowState.reducedMotion && elapsed - lastT > 0.14)
        ) {
          ctrl.deskObj.redrawMonitor(monState, elapsed + ctrl.phaseOffset);
          ctrl.lastMonState = monState;
          ctrl.lastMonDrawTime = elapsed;
        }
      }

      if (ctrl.isBrain) {
        const isDeciding = status === 'deciding';
        if (!this.flowState.reducedMotion) {
          ctrl.brainFloatGroup.rotation.y += dt * (isDeciding ? 0.55 : 0.24);
          const s = 1.18 * (1 + Math.sin(elapsed * (isDeciding ? 2.8 : 1.8)) * (isDeciding ? 0.032 : 0.02));
          ctrl.brainFloatGroup.scale.set(s, s, s);
          ctrl.brainFloatGroup.position.y = 1.44 + Math.sin(elapsed * 1.4) * 0.032;

          if (isDeciding) {
            ctrl.brainLight.intensity = 1.65 + 0.4 * Math.sin(elapsed * 5.2);
            ctrl.fresnelMat.uniforms.uIntensity.value = 1.42 + 0.24 * Math.sin(elapsed * 5.2);
          } else if (ctrl.receiveTimer > 0) {
            ctrl.receiveTimer = Math.max(0, ctrl.receiveTimer - dt);
            const pulseK = Math.sin((ctrl.receiveTimer / 1.1) * Math.PI);
            ctrl.brainLight.intensity = 0.85 + pulseK * 1.15;
            ctrl.fresnelMat.uniforms.uIntensity.value = 0.92 + pulseK * 0.65;
          } else {
            ctrl.brainLight.intensity = status === 'done' ? 0.95 : 0.72;
            ctrl.fresnelMat.uniforms.uIntensity.value = 0.85;
          }

          const synMult = isDeciding ? 2.45 : status === 'done' ? 1.15 : 0.65;
          ctrl.synapsePulses.forEach((sp) => {
            sp.t += dt * sp.speed * synMult;
            if (sp.t >= 1) {
              sp.t -= 1;
              sp.edgeIdx = (sp.edgeIdx + 7) % ctrl.edges.length;
            }
            const edge = ctrl.edges[sp.edgeIdx];
            if (edge) sp.mesh.position.lerpVectors(edge[0], edge[1], sp.t);
          });
        }
        return;
      }

      let goalRotY = p.rotY || 0;
      if (status === 'waiting_juanse') {
        goalRotY = Math.atan2(juansePos[0] - p.deskPos[0], juansePos[1] - p.deskPos[1]);
      } else if (pid === this.selectedStageId) {
        const dx = camPos.x - p.deskPos[0];
        const dz = camPos.z - p.deskPos[1];
        goalRotY = Math.atan2(dx, dz);
      }
      ctrl.actorPivot.rotation.y += (goalRotY - ctrl.actorPivot.rotation.y) * Math.min(1, dt * 6);

      if (this.flowState.reducedMotion) {
        ctrl.upperBody.rotation.set(0, 0, 0);
        ctrl.headGroup.rotation.set(0, 0, 0);
        return;
      }

      const breath = Math.sin(elapsed * 2.1 + ctrl.phaseOffset) * 0.012;
      ctrl.upperBody.position.y = 0.11 + breath;

      if (ctrl.receiveTimer > 0) {
        ctrl.receiveTimer = Math.max(0, ctrl.receiveTimer - dt);
        const k = Math.sin((ctrl.receiveTimer / 1.1) * Math.PI);
        ctrl.upperBody.rotation.x = -0.1 * k;
        ctrl.headGroup.rotation.x = -0.14 * k;
        ctrl.rightArm.shoulderPivot.rotation.x = -0.55 - 0.65 * k;
        ctrl.rightArm.elbowPivot.rotation.x = -0.95 + 0.35 * k;
      } else if (!p.standing) {
        const isWork = status === 'working';
        const typeRate = isWork ? 15.2 : status === 'done' ? 3.2 : 2.1;
        const typeAmp = isWork ? 0.1 : 0.025;
        ctrl.upperBody.rotation.x += ((isWork ? -0.05 : 0) - ctrl.upperBody.rotation.x) * Math.min(1, dt * 6);
        const typeL = Math.sin(elapsed * typeRate + ctrl.phaseOffset) * typeAmp;
        const typeR = Math.cos(elapsed * typeRate + ctrl.phaseOffset) * typeAmp;
        ctrl.leftArm.elbowPivot.rotation.x = -0.95 + typeL;
        ctrl.rightArm.shoulderPivot.rotation.x = -0.55;
        ctrl.rightArm.elbowPivot.rotation.x = -0.95 + typeR;
        ctrl.headGroup.rotation.y = Math.sin(elapsed * (isWork ? 1.1 : 0.5) + ctrl.phaseOffset) * 0.15;
        ctrl.headGroup.rotation.x = isWork ? 0.06 : 0.02;
      } else {
        ctrl.upperBody.rotation.x *= 0.9;
        if (status === 'waiting_juanse') {
          ctrl.headGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.06;
          ctrl.headGroup.rotation.x = -0.06;
        } else {
          ctrl.headGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.22;
          ctrl.headGroup.rotation.x = 0.03;
        }
      }
    });
  }

  /**
   * Devuelve el estado vivo de una persona/puesto para la barra lateral y ficha.
   */
  getAgentLiveStatus(agentId) {
    if (agentId === 'zona-centro-juegos') {
      return { code: 'break', label: 'SWITCH 2 · ACTIVO', dotColor: '#F2A541' };
    }
    const { snapshot } = this.getWorkflowSnapshot();
    const stInfo = snapshot.byId.get(agentId);
    if (!stInfo) {
      return { code: 'waiting', label: 'EN ESPERA', dotColor: '#94a3b8' };
    }
    if (stInfo.status === 'working') {
      return { code: 'working', label: stInfo.label.toUpperCase(), dotColor: '#F2A541' };
    }
    if (stInfo.status === 'deciding') {
      return { code: 'deciding', label: stInfo.label.toUpperCase(), dotColor: '#E8C26A' };
    }
    if (stInfo.status === 'waiting_juanse') {
      return { code: 'waiting_juanse', label: 'ESPERANDO A JUANSE', dotColor: '#FCD34D' };
    }
    if (stInfo.status === 'done') {
      return { code: 'done', label: 'TERMINÓ ✓', dotColor: '#10B981' };
    }
    return { code: 'waiting', label: 'EN ESPERA', dotColor: '#94a3b8' };
  }

  buildNormalizedSnapshot(elapsed) {
    const raw = this.dataSource?.getSnapshot?.(elapsed) || {};
    const { snapshot, steps17 } = this.getWorkflowSnapshot();
    const curSteps = snapshot.curSteps || [];
    const phases = ['pensar', 'actuar', 'observar', 'verificar'];

    const agents = (this.data.specialists || []).map((sp, idx) => {
      const stInfo = snapshot.byId.get(sp.id) || { status: 'waiting' };
      const isWorking = stInfo.status === 'working';
      const phaseIdx = Math.floor(elapsed * 0.45 + idx) % phases.length;
      return {
        id: sp.id,
        displayName: sp.displayName,
        chipLabel: sp.chipLabel,
        shortRole: sp.shortRole,
        colorHex: sp.colorHex,
        permission: sp.permission,
        activeTool: sp.activeTool || 'Read / Grep',
        deliverable: sp.deliverable,
        phase: phases[phaseIdx],
        tokensUsed: 14200 + ((idx * 3100 + Math.floor(elapsed * 90)) % 21000),
        progress: stInfo.status === 'done' ? 1.0 : isWorking ? 0.68 : 0.25,
        inBreak: false,
        isDispatched: isWorking
      };
    });

    const graphSteps = (steps17.length ? steps17 : this.data.graphSteps || []).map((st, idx) => ({
      step: st.num || st.step || idx + 1,
      label: st.label || st.title || st.id || `Paso ${idx + 1}`,
      output: st.actorLabel || st.output || 'flujo'
    }));

    const waveSummary =
      curSteps.length > 1
        ? `Pasos ${curSteps[0].num}–${curSteps[curSteps.length - 1].num}/17 · ${curSteps[0].wave} (${curSteps.length} agentes)`
        : curSteps[0]
          ? `Paso ${curSteps[0].num}/17 · ${curSteps[0].label} (${curSteps[0].actorLabel})`
          : 'Grafo 17 pasos';

    return {
      isSimulated: !this.flowState.isLiveRun,
      sourceName: this.flowState.isLiveRun ? 'Corrida en vivo (loop.json)' : 'Simulación · Studio Arena',
      sourceBadge: this.flowState.isLiveRun ? 'CORRIDA EN VIVO' : 'SIMULACIÓN · SIN CORRIDAS REALES',
      deliverable: raw.deliverable || this.data.deliverable,
      leader: this.data.leader,
      agents,
      graphSteps,
      orchestration: {
        waveLabel: waveSummary,
        activeInstruction:
          this.creatorState.promptObj?.text || 'Coordinando especialistas de AI Engineering...'
      },
      loop: {
        iteration: 1,
        maxIterations: 3,
        stepIndex: curSteps[0] ? curSteps[0].num - 1 : 0,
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
          approvals: 'Evaluador · Seguridad y costos'
        },
        recentCommits: this.data.simulatedRepo?.recentCommits || [],
        touchedFiles: this.data.simulatedRepo?.touchedFiles || []
      },
      metrics: {
        tasksCompletedToday: snapshot.finishedNums?.size || 0,
        activeSpecialists: curSteps.length,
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
      this.scene.background = new THREE.Color(0x3a2c22);
      if (this.scene.fog) this.scene.fog.color.setHex(0x3a2c22);
    } else if (preset === 'night') {
      this.scene.background = new THREE.Color(0x1f1711);
      if (this.scene.fog) this.scene.fog.color.setHex(0x1f1711);
    } else {
      this.scene.background = new THREE.Color(this.theme.palette.background);
      if (this.scene.fog) this.scene.fog.color.setHex(this.theme.palette.fog);
    }
  }

  highlightStage(stageId) {
    this.selectedStageId = stageId;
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
