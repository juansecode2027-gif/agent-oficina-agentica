/**
 * DepartmentOfficeBuilder.js
 * ---------------------------------------------------------------------------
 * Constructor 3D parametrizable de Oficinas Departamentales de DevMinus.
 * Permite instanciar cualquier departamento (AI Engineering, Backend, Frontend,
 * Diseño y Branding, etc.) cambiando únicamente su archivo de datos
 * (`officeData`), su tema visual (`officeTheme`) y su fuente de datos
 * (`OfficeDataSource`).
 *
 * Cumple todas las reglas de arquitectura del Paso 2:
 * 1. `InstancedMesh` para todo mobiliario/equipo repetido (escritorios, patas,
 *    sillas, teclados, lámparas colgantes, bandejas de cables, racks, ventiladores
 *    GPU, plantas, consolas Nintendo Switch 2 y sillones del Centro de Juegos).
 * 2. Pool compartido de geometrías (`this.geos`) y materiales (`this.mats`).
 * 3. Redibujo de todos los Canvas 2D a 8–10 FPS (~110 ms por tick), nunca a 60 FPS.
 * 4. Separación estricta entre estructura 3D, renderizadores de pantalla,
 *    configuración de tema, configuración de datos e interfaz `OfficeDataSource`.
 */

import * as THREE from 'three';
import { SimulatedHarnessDataSource } from '../datasource/OfficeDataSource.js';
import {
  drawGiantWallScreen,
  drawCreatorScreen,
  drawLeaderMonitor,
  drawAgentMonitor,
  drawGameCenterScreen,
  createWhiteboardCanvas,
  createWallArtCanvas
} from './OfficeScreenRenderers.js';
import { drawCommandIconCanvas } from '../themes/ai_engineering_theme.js';

const SCREEN_REDRAW_INTERVAL = 0.11; // ~9 FPS (entre 8 y 10 FPS)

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

    // Pools compartidos de geometrías y materiales (Regla 2)
    this.geos = {};
    this.mats = {};

    // Estado de pantallas y modo activo del Puesto de Mando
    this.currentScreenMode = this.data.commandButtons?.[0]?.id || 'harness';
    this.lastScreenRedraw = -10;
    this.lastElapsed = 0;
    this.commandButtonMeshes = [];

    // Pantallas Canvas 2D registradas
    this.giantScreen = null;
    this.creatorScreen = null;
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
      phase: 'typing', // 'typing' | 'dispatching' | 'monitoring'
      promptObj: this.promptQueue[0] || {
        text: 'Líder, revisa el pull request y asigna pruebas de evaluación a Nova.',
        targets: ['ingeniero-evaluacion-ia', 'ingeniero-llm', 'ingeniero-herramientas-mcp'],
        screenMode: 'orchestration',
        waveLabel: 'Ola 1 → Ola 2'
      },
      visibleText: '',
      charCursor: 0,
      phaseStartTime: 0,
      targets: ['ingeniero-evaluacion-ia', 'ingeniero-llm', 'ingeniero-herramientas-mcp']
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
        displayName: ag.displayName || ag.shortName || ag.name || `Agente ${idx + 1}`,
        shortRole: ag.shortRole || ag.roleTitle || ag.role || 'Especialista IA',
        colorHex: ag.colorHex || ag.color || '#4b8dff',
        permission: ag.permission || ag.permissionRole || 'solo-lectura',
        activeTool: ag.activeTool || ag.primaryTool || 'Read / Grep',
        deliverable: ag.deliverable || 'entregable.md',
        deskPos: ag.deskPos || defaultDeskPos,
        category: ag.category || 'core'
      };
    });

    const rawLeader = raw.leader || {};
    const leader = {
      ...rawLeader,
      id: rawLeader.id || 'lider-ai-engineering',
      displayName: rawLeader.displayName || rawLeader.shortName || rawLeader.name || 'Orion',
      shortRole: rawLeader.shortRole || rawLeader.role || 'Líder de Departamento',
      colorHex: rawLeader.colorHex || rawLeader.color || '#4b8dff',
      deskPos: rawLeader.deskPos || [-2.0, 2.2]
    };

    const rawPrompts =
      raw.creator?.sampleInstructions ||
      raw.creatorPrompts ||
      [
        {
          text: 'Líder, revisa el pull request del formulario de contacto y asigna las pruebas de evaluación a Nova y herramientas MCP a Orbit.',
          targets: ['evaluador-ia', 'ingeniero-herramientas-mcp', 'ingeniero-llm'],
          screenMode: 'orchestration',
          waveLabel: 'Ola 1 → Ola 2 · Evaluación y MCP'
        },
        {
          text: 'Orion, coordina con Vector y Veritas el pipeline RAG con citas verificables [n] antes de pasar a Aegis para auditoría de costos.',
          targets: ['ingeniero-rag', 'ingeniero-citas-alucinaciones', 'revisor-seguridad-costos-ia'],
          screenMode: 'harness',
          waveLabel: 'Ola 2 → Revisión paralela'
        },
        {
          text: 'Líder, ejecuta el bucle de evaluación contra linea-base.md con Lyra y Koda hasta superar el 94% sin exceder 760k tokens.',
          targets: ['ingeniero-prompts', 'ingeniero-sistemas-agenticos', 'evaluador-ia', 'ingeniero-modelo-costo'],
          screenMode: 'loop',
          waveLabel: 'Bucle de verificación (vuelta 1/3)'
        }
      ];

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
            waveLabel: p.waveLabel || 'Ola 1 → Ola 2'
          }
    );

    const commandButtons = [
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
        background: pal.background || 0x060a12,
        fog: pal.fog || 0x060a12,
        floorMain: pal.floorMain || 0x0f172a,
        floorGameCenter: pal.floorGameCenter || 0x131c33,
        wallMain: pal.wallMain || 0x111827,
        wallAccent: pal.wallAccent || 0x172554,
        deskSurface: pal.deskSurface || 0x1e293b,
        deskLegs: pal.deskLegs || 0x475569,
        chairBody: pal.chairBody || 0x1e293b,
        serverRack: pal.serverRack || 0x0f172a,
        glassTint: pal.glassTint || 0x4b8dff
      },
      whiteboards: raw.whiteboards || [
        {
          title: 'ARQUITECTURA RAG & CITAS [n]',
          subtitle: 'Ingesta → Chunking → Embeddings → Re-Rank → Citas'
        },
        {
          title: 'BUCLE DE EVALUACIÓN (EVALS)',
          subtitle: 'Línea Base → Dataset → Métricas → Gate ≥ 94%'
        },
        {
          title: 'ARNÉS AGÉNTICO · 3-CLAUDE MCP',
          subtitle: 'Pensar → Actuar → Observar → Verificar (760k cap)'
        }
      ]
    };
  }

  // ==========================================================================
  // CONSTRUCCIÓN PRINCIPAL DE LA OFICINA 3D
  // ==========================================================================

  buildAll() {
    this.initSharedPools();
    this.setupOfficeAtmosphere();
    this.buildArchitectureAndShell();
    this.buildInstancedWorkstations();
    this.buildLeaderPlatformAndCommandDesk();
    this.buildMainGiantWallScreen();
    this.buildCreatorScreenUnit();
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
    this.redrawAllScreens(0.01);
  }

  initSharedPools() {
    const pal = this.theme.palette;
    this.geos = {
      box1: new THREE.BoxGeometry(1, 1, 1),
      cyl1: new THREE.CylinderGeometry(1, 1, 1, 16),
      sphere1: new THREE.SphereGeometry(1, 16, 12),
      torusHalo: new THREE.TorusGeometry(0.32, 0.028, 12, 32),
      ringFloor: new THREE.RingGeometry(0.75, 0.92, 32),
      plane1: new THREE.PlaneGeometry(1, 1)
    };

    this.mats = {
      floorMain: new THREE.MeshStandardMaterial({
        color: pal.floorMain,
        roughness: 0.75,
        metalness: 0.15
      }),
      floorGame: new THREE.MeshStandardMaterial({
        color: pal.floorGameCenter,
        roughness: 0.65,
        metalness: 0.2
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
        opacity: 0.22,
        roughness: 0.1,
        metalness: 0.1
      }),
      robotDarkJoint: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.4,
        metalness: 0.7
      }),
      robotVisor: new THREE.MeshStandardMaterial({
        color: 0x050811,
        roughness: 0.15,
        metalness: 0.9
      }),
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
    this.scene.fog = new THREE.FogExp2(this.theme.palette.fog, 0.012);

    // Iluminación interior equilibrada para resaltar el azul cobalto #4b8dff
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.85);
    hemi.position.set(0, 14, 0);
    this.categoryGroups.infra.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.15);
    keyLight.position.set(8, 18, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -26;
    keyLight.shadow.camera.right = 26;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    this.categoryGroups.infra.add(keyLight);

    const cobaltFill = new THREE.PointLight(this.theme.accentColor, 1.6, 28);
    cobaltFill.position.set(-2, 5.2, -5.5);
    this.categoryGroups.infra.add(cobaltFill);

    const gameCenterFill = new THREE.PointLight(0xa855f7, 1.2, 20);
    gameCenterFill.position.set(16.5, 4.5, -1.5);
    this.categoryGroups.infra.add(gameCenterFill);
  }

  // ==========================================================================
  // ARQUITECTURA DE SALA PRINCIPAL + ALA CONECTADA DEL CENTRO DE JUEGOS
  // ==========================================================================

  buildArchitectureAndShell() {
    const root = this.categoryGroups.infra;

    // Piso de la Sala Principal de AI Engineering (x: -15 a +9.5, z: -10 a +10)
    const mainFloor = new THREE.Mesh(this.geos.box1, this.mats.floorMain);
    mainFloor.scale.set(25, 0.2, 20);
    mainFloor.position.set(-2.5, -0.1, 0);
    mainFloor.receiveShadow = true;
    root.add(mainFloor);

    // Piso del Centro de Juegos conectado a la derecha (x: +10 a +23, z: -10 a +10)
    const gameFloor = new THREE.Mesh(this.geos.box1, this.mats.floorGame);
    gameFloor.scale.set(13, 0.2, 20);
    gameFloor.position.set(16.5, -0.09, 0);
    gameFloor.receiveShadow = true;
    root.add(gameFloor);

    // Grilla técnica sutil sobre toda la planta
    const grid = new THREE.GridHelper(48, 48, this.theme.accentColor, 0x1e293b);
    grid.position.set(4, 0.01, 0);
    grid.material.opacity = 0.22;
    grid.material.transparent = true;
    root.add(grid);

    // Muro Norte principal (Muro de acento con la Pantalla Gigante y el Neón)
    const northWall = new THREE.Mesh(this.geos.box1, this.mats.wallAccent);
    northWall.scale.set(38, 6.2, 0.35);
    northWall.position.set(4, 3.1, -10.1);
    northWall.receiveShadow = true;
    root.add(northWall);

    // Franja luminosa azul cobalto (#4b8dff) a lo largo del muro norte y rodapié
    const topNeonBar = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    topNeonBar.scale.set(37.6, 0.09, 0.12);
    topNeonBar.position.set(4, 5.95, -9.88);
    root.add(topNeonBar);

    const bottomNeonBar = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    bottomNeonBar.scale.set(37.6, 0.06, 0.12);
    bottomNeonBar.position.set(4, 0.12, -9.88);
    root.add(bottomNeonBar);

    // Muro Oeste (detrás de pizarras y rack de servidores)
    const westWall = new THREE.Mesh(this.geos.box1, this.mats.wallMain);
    westWall.scale.set(0.35, 6.2, 20.4);
    westWall.position.set(-15.1, 3.1, 0);
    root.add(westWall);

    // Muro Este (cierre del Centro de Juegos)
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

    // Marco luminoso azul cobalto sobre el pórtico hacia el Centro de Juegos
    const portalHeader = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    portalHeader.scale.set(0.22, 0.16, 7.4);
    portalHeader.position.set(10.0, 4.45, 0);
    root.add(portalHeader);
  }

  // ==========================================================================
  // PUESTOS DE LOS 12 ESPECIALISTAS CON INSTANCEDMESH (REGLA 1)
  // ==========================================================================

  buildInstancedWorkstations() {
    const specialists = this.data.specialists || [];
    const count = specialists.length;
    if (!count) return;

    const group = this.categoryGroups.core;
    const dummy = new THREE.Object3D();

    // 1. Tableros de escritorio (12 instancias)
    const deskTopInst = new THREE.InstancedMesh(this.geos.box1, this.mats.deskTop, count);
    deskTopInst.castShadow = true;
    deskTopInst.receiveShadow = true;

    // 2. Patas metálicas (48 instancias = 4 por escritorio)
    const deskLegsInst = new THREE.InstancedMesh(this.geos.cyl1, this.mats.deskMetal, count * 4);

    // 3. Franjas frontales luminosas en azul cobalto (12 instancias)
    const deskStripInst = new THREE.InstancedMesh(this.geos.box1, this.mats.accentGlow, count);

    // 4. Teclados mecánicos (12 instancias)
    const keyboardInst = new THREE.InstancedMesh(this.geos.box1, this.mats.darkFrame, count);

    // 5. Sillas ergonómicas: asiento + respaldo + columna (12 instancias cada una)
    const chairSeatInst = new THREE.InstancedMesh(this.geos.box1, this.mats.chairBody, count);
    const chairBackInst = new THREE.InstancedMesh(this.geos.box1, this.mats.chairBody, count);
    const chairStemInst = new THREE.InstancedMesh(this.geos.cyl1, this.mats.deskMetal, count);

    specialists.forEach((ag, i) => {
      const [dx, dz] = ag.deskPos;

      // Tablero del escritorio (1.75 m × 0.07 m × 0.88 m a altura 0.76 m)
      dummy.position.set(dx, 0.76, dz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1.75, 0.07, 0.88);
      dummy.updateMatrix();
      deskTopInst.setMatrixAt(i, dummy.matrix);

      // Franja frontal #4b8dff mirando hacia el norte
      dummy.position.set(dx, 0.76, dz - 0.44);
      dummy.scale.set(1.72, 0.05, 0.03);
      dummy.updateMatrix();
      deskStripInst.setMatrixAt(i, dummy.matrix);

      // Teclado sobre el escritorio
      dummy.position.set(dx, 0.81, dz + 0.14);
      dummy.scale.set(0.46, 0.025, 0.16);
      dummy.updateMatrix();
      keyboardInst.setMatrixAt(i, dummy.matrix);

      // 4 patas por escritorio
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

      // Silla ergonómica detrás del escritorio (z + 0.68)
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

      // Monitor individual con Canvas 2D vivo sobre el escritorio
      this.createSpecialistMonitor(ag);
    });

    [
      deskTopInst,
      deskLegsInst,
      deskStripInst,
      keyboardInst,
      chairSeatInst,
      chairBackInst,
      chairStemInst
    ].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      group.add(inst);
    });
  }

  createSpecialistMonitor(agentConfig) {
    const [dx, dz] = agentConfig.deskPos;
    const monGroup = new THREE.Group();
    monGroup.position.set(dx, 0.8, dz - 0.18);

    // Soporte y marco del monitor
    const stand = new THREE.Mesh(this.geos.box1, this.mats.deskMetal);
    stand.scale.set(0.08, 0.32, 0.08);
    stand.position.set(0, 0.16, -0.04);
    monGroup.add(stand);

    const frame = new THREE.Mesh(this.geos.box1, this.mats.darkFrame);
    frame.scale.set(0.92, 0.56, 0.04);
    frame.position.set(0, 0.44, 0);
    monGroup.add(frame);

    // Canvas 2D para el contenido vivo de la especialidad (redibujado a ~9 FPS)
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const screenMat = new THREE.MeshBasicMaterial({ map: tex });
    const screenMesh = new THREE.Mesh(this.geos.plane1, screenMat);
    screenMesh.scale.set(0.86, 0.5, 1);
    screenMesh.position.set(0, 0.44, 0.024);
    monGroup.add(screenMesh);

    this.categoryGroups.core.add(monGroup);
    this.agentMonitors.set(agentConfig.id, { canvas, ctx, tex, agentConfig });
  }

  // ==========================================================================
  // PLATAFORMA ELEVADA DEL LÍDER (ORION · 3 MONITORES) Y PUESTO DE MANDO 3D
  // ==========================================================================

  buildLeaderPlatformAndCommandDesk() {
    const group = this.categoryGroups.core;
    const [lx, lz] = this.data.leader.deskPos; // [-2.0, 2.2]

    // Plataforma circular elevada del Líder con borde luminoso azul cobalto (#4b8dff)
    const platform = new THREE.Mesh(this.geos.cyl1, this.mats.wallAccent);
    platform.scale.set(2.35, 0.24, 2.35);
    platform.position.set(lx, 0.12, lz + 0.35);
    platform.receiveShadow = true;
    group.add(platform);

    const platformRim = new THREE.Mesh(this.geos.cyl1, this.mats.accentGlow);
    platformRim.scale.set(2.4, 0.05, 2.4);
    platformRim.position.set(lx, 0.24, lz + 0.35);
    group.add(platformRim);

    // Escritorio ancho de comando del Líder (3 monitores)
    const leaderDesk = new THREE.Mesh(this.geos.box1, this.mats.deskTop);
    leaderDesk.scale.set(2.55, 0.08, 1.0);
    leaderDesk.position.set(lx, 1.0, lz);
    leaderDesk.castShadow = true;
    group.add(leaderDesk);

    const leaderDeskFront = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    leaderDeskFront.scale.set(2.5, 0.06, 0.04);
    leaderDeskFront.position.set(lx, 1.0, lz - 0.5);
    group.add(leaderDeskFront);

    // 3 Monitores curvos para Orion (Plan, Orquestación y Presupuesto 760k)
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
      canvas.width = 280;
      canvas.height = 170;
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

    // Consola física de Puesto de Mando con los 5 botones 3D clicables
    this.buildPhysicalCommandConsole(lx + 2.85, lz + 0.35);
  }

  buildPhysicalCommandConsole(cx, cz) {
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(cx, 0, cz);
    consoleGroup.userData = { stageId: 'zona-puesto-mando' };

    const pedestal = new THREE.Mesh(this.geos.box1, this.mats.wallAccent);
    pedestal.scale.set(2.3, 0.92, 0.95);
    pedestal.position.set(0, 0.46, 0);
    pedestal.castShadow = true;
    consoleGroup.add(pedestal);

    const trim = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    trim.scale.set(2.34, 0.05, 0.98);
    trim.position.set(0, 0.93, 0);
    consoleGroup.add(trim);

    // 5 botones físicos 3D con ícono vectorial propio en Canvas (sin emojis)
    const buttons = this.data.commandButtons || [];
    buttons.forEach((btn, idx) => {
      const bx = -0.84 + idx * 0.42;
      const btnCanvas = document.createElement('canvas');
      btnCanvas.width = 160;
      btnCanvas.height = 160;
      const bctx = btnCanvas.getContext('2d');

      bctx.fillStyle = '#0f172a';
      bctx.fillRect(0, 0, 160, 160);
      bctx.strokeStyle = '#4b8dff';
      bctx.lineWidth = 6;
      bctx.strokeRect(6, 6, 148, 148);
      drawCommandIconCanvas(bctx, btn.iconId, 80, 62, 46, '#60a5fa');
      bctx.fillStyle = '#f8fafc';
      bctx.font = 'bold 20px "JetBrains Mono", Consolas, monospace';
      bctx.textAlign = 'center';
      bctx.fillText(btn.label.toUpperCase().slice(0, 10), 80, 134);

      const btnTex = new THREE.CanvasTexture(btnCanvas);
      btnTex.colorSpace = THREE.SRGBColorSpace;

      const btnMat = new THREE.MeshStandardMaterial({
        map: btnTex,
        emissive: new THREE.Color(0x4b8dff),
        emissiveIntensity: idx === 0 ? 0.55 : 0.15,
        roughness: 0.3
      });

      const btnMesh = new THREE.Mesh(this.geos.box1, btnMat);
      btnMesh.scale.set(0.34, 0.08, 0.34);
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
  // PANTALLA GIGANTE DE PARED Y SEGUNDA PANTALLA DEL CREADOR (JUAN)
  // ==========================================================================

  buildMainGiantWallScreen() {
    const screenGroup = new THREE.Group();
    screenGroup.position.set(-2.0, 3.35, -9.82);
    screenGroup.userData = { stageId: 'zona-pantalla-gigante' };

    // Marco metálico + halo azul cobalto
    const backing = new THREE.Mesh(this.geos.box1, this.mats.darkFrame);
    backing.scale.set(11.6, 4.5, 0.14);
    screenGroup.add(backing);

    const glowBorder = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    glowBorder.scale.set(11.75, 4.64, 0.08);
    glowBorder.position.set(0, 0, -0.03);
    screenGroup.add(glowBorder);

    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const screenMesh = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screenMesh.scale.set(11.2, 4.25, 1);
    screenMesh.position.set(0, 0, 0.08);
    screenMesh.userData = { stageId: 'zona-pantalla-gigante' };
    screenGroup.add(screenMesh);

    this.giantScreen = { canvas, ctx, tex, group: screenGroup };
    this.categoryGroups.core.add(screenGroup);
    this.stageMeshes.set('zona-pantalla-gigante', screenGroup);
    this.nodePositionMap.set('zona-pantalla-gigante', new THREE.Vector3(-2.0, 3.35, -9.5));
  }

  buildCreatorScreenUnit() {
    // Segunda pantalla dedicada junto al Líder Orion (x: -5.4, y: 2.25, z: 1.5)
    const creatorGroup = new THREE.Group();
    creatorGroup.position.set(-5.3, 2.2, 1.5);
    creatorGroup.rotation.y = 0.42;

    const pillar = new THREE.Mesh(this.geos.cyl1, this.mats.deskMetal);
    pillar.scale.set(0.08, 2.2, 0.08);
    pillar.position.set(0, -1.1, 0);
    creatorGroup.add(pillar);

    const frame = new THREE.Mesh(this.geos.box1, this.mats.darkFrame);
    frame.scale.set(3.2, 1.75, 0.1);
    creatorGroup.add(frame);

    const rim = new THREE.Mesh(this.geos.box1, this.mats.accentGlow);
    rim.scale.set(3.28, 1.83, 0.06);
    rim.position.set(0, 0, -0.02);
    creatorGroup.add(rim);

    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 350;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const screenMesh = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screenMesh.scale.set(3.06, 1.64, 1);
    screenMesh.position.set(0, 0, 0.06);
    creatorGroup.add(screenMesh);

    this.creatorScreen = {
      canvas,
      ctx,
      tex,
      group: creatorGroup,
      worldPos: new THREE.Vector3(-5.3, 2.2, 1.5)
    };
    this.categoryGroups.core.add(creatorGroup);
  }

  // ==========================================================================
  // ZONA 3: CENTRO DE JUEGOS CONECTADO (NINTENDO SWITCH 2 · GTA 6 ESTILIZADO)
  // ==========================================================================

  buildGameCenterWing() {
    const gameGroup = new THREE.Group();
    gameGroup.userData = { stageId: 'zona-centro-juegos' };

    // 3 grandes estaciones de juego con pantallas de 65" y consolas Nintendo Switch 2
    const stations = [
      { x: 14.0, z: -7.2, rotY: 0 },
      { x: 19.0, z: -7.2, rotY: 0 },
      { x: 16.8, z: 4.8, rotY: Math.PI }
    ];

    // InstancedMesh para los 3 docks de Nintendo Switch 2, 6 Joy-Con y 6 sillones lounge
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
      const stGroup = new THREE.Group();
      stGroup.position.set(st.x, 0, st.z);
      stGroup.rotation.y = st.rotY;

      // Mueble bajo de TV
      const credenza = new THREE.Mesh(this.geos.box1, this.mats.wallAccent);
      credenza.scale.set(3.2, 0.55, 0.7);
      credenza.position.set(0, 0.28, 0);
      stGroup.add(credenza);

      // Marco de pantalla de juego
      const tvFrame = new THREE.Mesh(this.geos.box1, this.mats.darkFrame);
      tvFrame.scale.set(3.1, 1.8, 0.1);
      tvFrame.position.set(0, 1.65, 0);
      stGroup.add(tvFrame);

      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 270;
      const ctx = canvas.getContext('2d');
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;

      const tvScreen = new THREE.Mesh(
        this.geos.plane1,
        new THREE.MeshBasicMaterial({ map: tex })
      );
      tvScreen.scale.set(2.96, 1.66, 1);
      tvScreen.position.set(0, 1.65, 0.06);
      stGroup.add(tvScreen);

      gameGroup.add(stGroup);
      this.gameCenterScreens.push({ canvas, ctx, tex, stationIdx: idx });

      // Posicionar consola Nintendo Switch 2 sobre el mueble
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

    // Sillones puff / lounge en las 6 plazas del Centro de Juegos
    this.gameCenterSeats.forEach((seat, sIdx) => {
      dummy.position.set(seat.pos.x, 0.34, seat.pos.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.95, 0.56, 0.9);
      dummy.updateMatrix();
      sofaInst.setMatrixAt(sIdx, dummy.matrix);
    });

    [dockInst, joyCyanInst, joyCoralInst, sofaInst].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      gameGroup.add(inst);
    });

    this.categoryGroups.support.add(gameGroup);
    this.stageMeshes.set('zona-centro-juegos', gameGroup);
    this.nodePositionMap.set('zona-centro-juegos', new THREE.Vector3(16.5, 1.5, -1.5));
  }

  // ==========================================================================
  // PASO 6: DECORACIÓN PROPIA DE AI ENGINEERING (PIZARRAS, RACKS, GPU, NEÓN)
  // ==========================================================================

  buildAIEngineeringDecorations() {
    const group = this.categoryGroups.infra;
    const dummy = new THREE.Object3D();

    // 1. Letrero de neón en la pared con el nombre "AI ENGINEERING" en #4b8dff
    const neonCanvas = document.createElement('canvas');
    neonCanvas.width = 1024;
    neonCanvas.height = 160;
    const nctx = neonCanvas.getContext('2d');
    nctx.fillStyle = '#070b14';
    nctx.fillRect(0, 0, 1024, 160);
    nctx.strokeStyle = '#4b8dff';
    nctx.lineWidth = 5;
    nctx.strokeRect(8, 8, 1008, 144);
    nctx.shadowColor = '#4b8dff';
    nctx.shadowBlur = 22;
    nctx.fillStyle = '#f8fafc';
    nctx.font = 'bold 54px "Space Grotesk", "Segoe UI", sans-serif';
    nctx.textAlign = 'center';
    nctx.fillText('AI ENGINEERING · DEVMINUS', 512, 92);
    nctx.shadowBlur = 0;
    nctx.fillStyle = '#93c5fd';
    nctx.font = 'bold 20px "JetBrains Mono", Consolas, monospace';
    nctx.fillText('CENTRO DE JUEGOS · NINTENDO SWITCH 2 · GTA 6 RECREACIÓN ESTILIZADA', 512, 132);

    const neonTex = new THREE.CanvasTexture(neonCanvas);
    neonTex.colorSpace = THREE.SRGBColorSpace;
    const neonSign = new THREE.Mesh(
      this.geos.plane1,
      new THREE.MeshBasicMaterial({ map: neonTex })
    );
    neonSign.scale.set(8.8, 1.35, 1);
    neonSign.position.set(16.2, 4.75, -9.85);
    group.add(neonSign);

    // 2. Tres Pizarras con diagramas de RAG, Evals y Arquitectura Agéntica en muro oeste
    (this.theme.whiteboards || []).forEach((wb, idx) => {
      const wbCanvas = createWhiteboardCanvas(wb, this.theme);
      const wbTex = new THREE.CanvasTexture(wbCanvas);
      wbTex.colorSpace = THREE.SRGBColorSpace;
      const wbMesh = new THREE.Mesh(
        this.geos.plane1,
        new THREE.MeshBasicMaterial({ map: wbTex })
      );
      wbMesh.scale.set(2.8, 1.75, 1);
      wbMesh.position.set(-14.85, 2.55, -5.8 + idx * 3.8);
      wbMesh.rotation.y = Math.PI * 0.5;
      group.add(wbMesh);
    });

    // 3. Tres cuadros de redes neuronales en el muro este del Centro de Juegos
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

    // 4. Rack de servidores con luces parpadeantes + Cluster de GPUs con ventiladores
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

    // Luces LED parpadeantes en los racks (InstancedMesh con color por instancia)
    this.serverLedCount = rackCount * 8;
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.serverLedInstanced = new THREE.InstancedMesh(
      this.geos.box1,
      ledMat,
      this.serverLedCount
    );
    let ledIdx = 0;
    for (let r = 0; r < rackCount; r++) {
      for (let row = 0; row < 8; row++) {
        dummy.position.set(-13.6 + r * 1.15 - 0.25, 0.45 + row * 0.28, -8.31);
        dummy.scale.set(0.18, 0.04, 0.02);
        dummy.updateMatrix();
        this.serverLedInstanced.setMatrixAt(ledIdx, dummy.matrix);
        this.serverLedInstanced.setColorAt(
          ledIdx,
          new THREE.Color(row % 3 === 0 ? 0x4b8dff : 0x22c55e)
        );
        ledIdx++;
      }
    }
    this.serverLedInstanced.instanceMatrix.needsUpdate = true;
    if (this.serverLedInstanced.instanceColor) {
      this.serverLedInstanced.instanceColor.needsUpdate = true;
    }
    group.add(this.serverLedInstanced);

    // Cluster de GPUs con ventiladores giratorios (12 ventiladores en InstancedMesh)
    const gpuChasis = new THREE.Mesh(this.geos.box1, this.mats.darkFrame);
    gpuChasis.scale.set(2.6, 1.5, 1.0);
    gpuChasis.position.set(6.8, 0.75, -8.8);
    group.add(gpuChasis);

    const fanCount = 12;
    this.gpuFanInstanced = new THREE.InstancedMesh(
      this.geos.cyl1,
      this.mats.accentGlow,
      fanCount
    );
    this.gpuFanTransforms = [];
    for (let f = 0; f < fanCount; f++) {
      const col = f % 4;
      const row = Math.floor(f / 4);
      const fx = 5.9 + col * 0.58;
      const fy = 0.42 + row * 0.36;
      const fz = -8.28;
      this.gpuFanTransforms.push({ x: fx, y: fy, z: fz, phase: f * 0.5 });
      dummy.position.set(fx, fy, fz);
      dummy.rotation.set(Math.PI * 0.5, 0, 0);
      dummy.scale.set(0.14, 0.03, 0.04);
      dummy.updateMatrix();
      this.gpuFanInstanced.setMatrixAt(f, dummy.matrix);
    }
    this.gpuFanInstanced.instanceMatrix.needsUpdate = true;
    group.add(this.gpuFanInstanced);

    // 5. Bandejas de cables en el perímetro superior y lámparas colgantes (InstancedMesh)
    const trayPositions = [-11.5, -5.5, 0.5, 6.5, 13.5, 19.5];
    const trayInst = new THREE.InstancedMesh(
      this.geos.box1,
      this.mats.deskMetal,
      trayPositions.length
    );
    trayPositions.forEach((tx, idx) => {
      dummy.position.set(tx, 5.75, -9.25);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(5.4, 0.06, 0.32);
      dummy.updateMatrix();
      trayInst.setMatrixAt(idx, dummy.matrix);
    });
    trayInst.instanceMatrix.needsUpdate = true;
    group.add(trayInst);

    const lampInst = new THREE.InstancedMesh(
      this.geos.box1,
      this.mats.accentGlow,
      trayPositions.length * 2
    );
    trayPositions.forEach((tx, idx) => {
      [-9.2, 8.8].forEach((lz, zIdx) => {
        dummy.position.set(tx, 5.65, lz);
        dummy.scale.set(2.2, 0.05, 0.14);
        dummy.updateMatrix();
        lampInst.setMatrixAt(idx * 2 + zIdx, dummy.matrix);
      });
    });
    lampInst.instanceMatrix.needsUpdate = true;
    group.add(lampInst);

    // 6. Plantas de oficina (InstancedMesh) y Estación de Café
    const plantCoords = [
      [-14.0, 8.2],
      [8.8, -8.5],
      [8.8, 8.2],
      [11.2, -8.5],
      [21.8, -8.5],
      [21.8, 8.2]
    ];
    const potInst = new THREE.InstancedMesh(this.geos.cyl1, this.mats.plantPot, plantCoords.length);
    const leafInst = new THREE.InstancedMesh(
      this.geos.sphere1,
      this.mats.plantLeaf,
      plantCoords.length
    );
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

    // Estación de café expreso junto a la entrada del Centro de Juegos
    const coffeeCounter = new THREE.Mesh(this.geos.box1, this.mats.wallAccent);
    coffeeCounter.scale.set(1.8, 0.9, 0.75);
    coffeeCounter.position.set(11.6, 0.45, 8.4);
    group.add(coffeeCounter);

    const coffeeMachine = new THREE.Mesh(this.geos.box1, this.mats.deskMetal);
    coffeeMachine.scale.set(0.55, 0.52, 0.45);
    coffeeMachine.position.set(11.6, 1.16, 8.4);
    group.add(coffeeMachine);
  }

  // ==========================================================================
  // ROBOTS INGENIEROS 3D ARTICULADOS (LÍDER ORION + 12 ESPECIALISTAS)
  // ==========================================================================

  buildAllRobots() {
    // 1. Construir al Líder Orion sobre su plataforma elevada
    const leaderCfg = this.data.leader;
    this.leaderRobot = this.createArticulatedRobot(leaderCfg, true);
    const [lx, lz] = leaderCfg.deskPos;
    this.leaderRobot.group.position.set(lx, 0.24, lz + 0.68);
    this.leaderRobot.group.rotation.y = Math.PI; // Mirando hacia sus 3 monitores / norte
    this.categoryGroups.core.add(this.leaderRobot.group);

    this.stageMeshes.set(leaderCfg.id, this.leaderRobot.group);
    this.nodePositionMap.set(leaderCfg.id, new THREE.Vector3(lx, 1.6, lz + 0.68));

    // 2. Construir los 12 especialistas
    (this.data.specialists || []).forEach((agCfg, idx) => {
      const robot = this.createArticulatedRobot(agCfg, false);
      const [dx, dz] = agCfg.deskPos;
      const homePos = new THREE.Vector3(dx, 0, dz + 0.68);
      robot.homePos = homePos;
      robot.targetPos = homePos.clone();
      robot.state = 'working'; // 'working' | 'to_break' | 'playing' | 'to_work'
      robot.seatIndex = -1;
      robot.phaseOffset = idx * 0.7;

      robot.group.position.copy(homePos);
      robot.group.rotation.y = Math.PI; // Mirando a su monitor

      const catGroup = this.categoryGroups[agCfg.category] || this.categoryGroups.core;
      catGroup.add(robot.group);

      this.agentRobots.set(agCfg.id, robot);
      this.stageMeshes.set(agCfg.id, robot.group);
      this.nodePositionMap.set(agCfg.id, homePos.clone().setY(1.4));
    });
  }

  createArticulatedRobot(agentConfig, isLeader = false) {
    const root = new THREE.Group();
    root.userData = { stageId: agentConfig.id };

    const bodyColor = new THREE.Color(agentConfig.colorHex || '#4b8dff');
    const armorMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      roughness: 0.32,
      metalness: 0.55
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      emissive: bodyColor,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });

    // Anillo indicador de selección en el piso
    const ring = new THREE.Mesh(this.geos.ringFloor, glowMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.02;
    root.add(ring);

    // Torso
    const torso = new THREE.Mesh(this.geos.box1, armorMat);
    torso.scale.set(isLeader ? 0.48 : 0.42, isLeader ? 0.56 : 0.5, 0.28);
    torso.position.set(0, 0.92, 0);
    torso.castShadow = true;
    torso.userData = { stageId: agentConfig.id };
    root.add(torso);

    // Núcleo luminoso en el pecho
    const chestCore = new THREE.Mesh(this.geos.sphere1, glowMat);
    chestCore.scale.set(0.08, 0.08, 0.04);
    chestCore.position.set(0, 0.96, 0.15);
    root.add(chestCore);

    // Cabeza + visor con ojos LED
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.36, 0);

    const headBox = new THREE.Mesh(this.geos.box1, armorMat);
    headBox.scale.set(0.34, 0.28, 0.3);
    headBox.castShadow = true;
    headBox.userData = { stageId: agentConfig.id };
    headGroup.add(headBox);

    const visor = new THREE.Mesh(this.geos.box1, this.mats.robotVisor);
    visor.scale.set(0.28, 0.12, 0.04);
    visor.position.set(0, 0.02, 0.14);
    headGroup.add(visor);

    const leftEye = new THREE.Mesh(this.geos.sphere1, glowMat);
    leftEye.scale.set(0.032, 0.032, 0.015);
    leftEye.position.set(-0.065, 0.02, 0.16);
    headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(this.geos.sphere1, glowMat);
    rightEye.scale.set(0.032, 0.032, 0.015);
    rightEye.position.set(0.065, 0.02, 0.16);
    headGroup.add(rightEye);

    // Halo + corona de estrella para el Líder Orion
    let haloMesh = null;
    if (isLeader) {
      haloMesh = new THREE.Mesh(this.geos.torusHalo, this.mats.accentGlow);
      haloMesh.rotation.x = Math.PI * 0.5;
      haloMesh.position.set(0, 0.28, 0);
      headGroup.add(haloMesh);
    }

    root.add(headGroup);

    // Brazos articulados
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.28, 1.12, 0);
    const leftArmMesh = new THREE.Mesh(this.geos.box1, this.mats.robotDarkJoint);
    leftArmMesh.scale.set(0.11, 0.42, 0.11);
    leftArmMesh.position.set(0, -0.18, 0);
    leftArm.add(leftArmMesh);
    root.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.28, 1.12, 0);
    const rightArmMesh = new THREE.Mesh(this.geos.box1, this.mats.robotDarkJoint);
    rightArmMesh.scale.set(0.11, 0.42, 0.11);
    rightArmMesh.position.set(0, -0.18, 0);
    rightArm.add(rightArmMesh);
    root.add(rightArm);

    // Control de Nintendo Switch 2 en las manos (visible solo cuando juega en el Centro de Juegos)
    const gamepad = new THREE.Mesh(this.geos.box1, this.mats.switchCyan);
    gamepad.scale.set(0.24, 0.09, 0.05);
    gamepad.position.set(0, 0.86, 0.28);
    gamepad.visible = false;
    root.add(gamepad);

    // Piernas articuladas
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.12, 0.62, 0);
    const leftLegMesh = new THREE.Mesh(this.geos.box1, this.mats.robotDarkJoint);
    leftLegMesh.scale.set(0.13, 0.52, 0.13);
    leftLegMesh.position.set(0, -0.24, 0);
    leftLeg.add(leftLegMesh);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.12, 0.62, 0);
    const rightLegMesh = new THREE.Mesh(this.geos.box1, this.mats.robotDarkJoint);
    rightLegMesh.scale.set(0.13, 0.52, 0.13);
    rightLegMesh.position.set(0, -0.24, 0);
    rightLeg.add(rightLegMesh);
    root.add(rightLeg);

    // Etiqueta flotante con el nombre y especialidad (o "Líder")
    const badgeSprite = this.createRobotLabelSprite(
      isLeader ? `★ LÍDER · ${agentConfig.displayName}` : `${agentConfig.displayName} · ${agentConfig.shortRole}`,
      agentConfig.colorHex || '#4b8dff',
      isLeader
    );
    badgeSprite.position.set(0, isLeader ? 1.98 : 1.82, 0);
    root.add(badgeSprite);

    return {
      id: agentConfig.id,
      config: agentConfig,
      isLeader,
      group: root,
      headGroup,
      haloMesh,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      gamepad,
      ring
    };
  }

  createRobotLabelSprite(text, colorHex, isLeader = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isLeader ? 'rgba(30, 58, 138, 0.92)' : 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = isLeader ? 5 : 3;
    ctx.beginPath();
    ctx.roundRect(12, 12, 488, 72, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = isLeader
      ? 'bold 30px "Space Grotesk", "Segoe UI", sans-serif'
      : 'bold 26px "Space Grotesk", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 48);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(isLeader ? 2.4 : 2.0, isLeader ? 0.45 : 0.38, 1);
    return sprite;
  }

  registerZoneStageTargets() {
    // Asegurar que todos los stages en PIPELINE tengan entrada válida
    this.stages.forEach((st) => {
      if (!this.nodePositionMap.has(st.id) && st.deskPos) {
        this.nodePositionMap.set(
          st.id,
          new THREE.Vector3(st.deskPos[0], 1.4, st.deskPos[1])
        );
      }
    });

    // Poblar pickableMeshes para raycasting de main.js (botones 3D de mando, robots y pantallas)
    this.pickableMeshes = [];
    this.commandButtonMeshes.forEach((b) => this.pickableMeshes.push(b.mesh));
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
  // PASO 4: SECUENCIA CREADOR (JUAN) -> LÍDER (ORION) -> EQUIPO + CENTRO DE JUEGOS
  // ==========================================================================

  startCreatorOrder(promptObj, elapsed = 0) {
    const order = promptObj || {
      text: 'Líder, revisa el pull request y asigna las pruebas de evaluación a Nova.',
      targets: ['ingeniero-evaluacion-ia', 'ingeniero-llm', 'ingeniero-herramientas-mcp'],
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

    // Detectar agentes mencionados por nombre o usar un subconjunto representativo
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
            'ingeniero-evaluacion-ia',
            'ingeniero-herramientas-mcp',
            'ingeniero-sistemas-agenticos',
            'ingeniero-rag'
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

    // Notificar a la fuente de datos intercambiable (compatible con cualquier implementación)
    if (typeof this.dataSource?.setOrchestrationOrder === 'function') {
      this.dataSource.setOrchestrationOrder({
        instructionText: order.text,
        targetIds: order.targets || [],
        waveLabel: order.waveLabel || 'Ola 1 → Ola 2 · Despacho activo'
      });
    } else if (typeof this.dataSource?.dispatchCreatorOrder === 'function') {
      this.dataSource.dispatchCreatorOrder(order.text, order.targets || []);
    }

    // 1. Todo agente asignado que esté en el Centro de Juegos se levanta y vuelve a su puesto
    this.agentRobots.forEach((robot, id) => {
      if (assignedSet.has(id)) {
        this.releaseSeatForAgent(id);
        robot.state = robot.group.position.distanceTo(robot.homePos) > 0.4 ? 'to_work' : 'working';
        robot.targetPos = robot.homePos.clone();
        this.dataSource?.setAgentBreakState?.(id, false);
      }
    });

    // 2. Elegir hasta 3 agentes NO asignados en esta orden para ir a descansar al Centro de Juegos
    const unassignedIds = [];
    this.agentRobots.forEach((robot, id) => {
      if (!assignedSet.has(id)) unassignedIds.push(id);
    });

    // Liberar asientos actuales de quienes no estén en el nuevo grupo de descanso
    const breakCandidates = new Set(unassignedIds.slice(0, 3));
    this.agentRobots.forEach((robot, id) => {
      if (!breakCandidates.has(id) && (robot.state === 'playing' || robot.state === 'to_break')) {
        this.releaseSeatForAgent(id);
        robot.state = 'to_work';
        robot.targetPos = robot.homePos.clone();
        this.dataSource?.setAgentBreakState?.(id, false);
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
          this.dataSource?.setAgentBreakState?.(id, true);
        }
      }
    });

    // 3. Reconstruir las líneas luminosas 3D desde el Líder Orion hacia los agentes asignados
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
      const points = curve.getPoints(28);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({
        color: this.theme.accentColor,
        transparent: true,
        opacity: 0.78
      });
      const line = new THREE.Line(lineGeo, lineMat);
      this.dispatchLinesGroup.add(line);

      const pulseMesh = new THREE.Mesh(this.geos.sphere1, this.mats.accentGlow);
      pulseMesh.scale.set(0.11, 0.11, 0.11);
      this.dispatchLinesGroup.add(pulseMesh);

      this.dispatchBeams.push({ curve, line, pulseMesh, offset: idx * 0.23 });
    });
  }

  // ==========================================================================
  // BUCLE DE ANIMACIÓN Y REDIBUJO DE PANTALLAS A 8–10 FPS (REGLA 3)
  // ==========================================================================

  update(delta, elapsed) {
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
    this.updateHardwareDecorations(elapsed);

    // Acumulador de redibujo de pantallas Canvas 2D a ~9 FPS (cada 110 ms)
    if (elapsed - this.lastScreenRedraw >= SCREEN_REDRAW_INTERVAL) {
      this.lastScreenRedraw = elapsed;
      this.redrawAllScreens(elapsed);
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

    // Animar partículas viajeras sobre las líneas de despacho
    this.dispatchBeams.forEach((b) => {
      const t = (elapsed * 0.75 + b.offset) % 1;
      const pt = b.curve.getPoint(t);
      b.pulseMesh.position.copy(pt);
    });
  }

  updateRobotsPosesAndMovement(elapsed, dt) {
    // 1. Animación del Líder Orion: mira a la Pantalla del Creador cuando Juan habla,
    //    y se gira hacia el equipo cuando despacha las tareas.
    if (this.leaderRobot) {
      const lr = this.leaderRobot;
      if (this.creatorState.phase === 'typing') {
        // Mirando hacia la pantalla del Creador Juan (izquierda-frente)
        lr.group.rotation.y = THREE.MathUtils.lerp(lr.group.rotation.y, -1.15, dt * 4.5);
        lr.rightArm.rotation.x = -0.65 + Math.sin(elapsed * 4) * 0.15;
        lr.leftArm.rotation.x = -0.25;
      } else {
        // Mirando hacia la sala y los especialistas para coordinar olas
        lr.group.rotation.y = THREE.MathUtils.lerp(lr.group.rotation.y, Math.PI, dt * 4.5);
        lr.leftArm.rotation.x = -0.55 + Math.sin(elapsed * 6) * 0.22;
        lr.rightArm.rotation.x = -0.55 + Math.cos(elapsed * 6) * 0.22;
      }
      if (lr.haloMesh) {
        lr.haloMesh.rotation.z = elapsed * 1.8;
      }
    }

    // 2. Animación de los 12 especialistas (tecleando, caminando o jugando en el Centro de Juegos)
    const walkSpeed = 3.4;
    this.agentRobots.forEach((robot) => {
      const pos = robot.group.position;

      if (robot.state === 'to_break' || robot.state === 'to_work') {
        const toTarget = robot.targetPos.clone().sub(pos);
        toTarget.y = 0;
        const dist = toTarget.length();

        if (dist > 0.12) {
          toTarget.normalize();
          pos.addScaledVector(toTarget, Math.min(dist, walkSpeed * dt));
          const desiredYaw = Math.atan2(toTarget.x, toTarget.z);
          robot.group.rotation.y = desiredYaw;

          // Braceo y zancada de caminata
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
        // Sentado en el sillón del Centro de Juegos con control de Switch 2 en las manos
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
        // Trabajando frente a su monitor en su escritorio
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

  updateHardwareDecorations(elapsed) {
    if (!this.gpuFanInstanced) return;
    const dummy = new THREE.Object3D();
    this.gpuFanTransforms.forEach((f, idx) => {
      dummy.position.set(f.x, f.y, f.z);
      dummy.rotation.set(Math.PI * 0.5, elapsed * 9 + f.phase, 0);
      dummy.scale.set(0.14, 0.03, 0.04);
      dummy.updateMatrix();
      this.gpuFanInstanced.setMatrixAt(idx, dummy.matrix);
    });
    this.gpuFanInstanced.instanceMatrix.needsUpdate = true;
  }

  buildNormalizedSnapshot(elapsed) {
    this.dataSource?.tick?.(0.11, elapsed);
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
        shortRole: sp.shortRole,
        colorHex: sp.colorHex,
        permission: sp.permission,
        activeTool: ra.activeTool || sp.activeTool || 'Read / Grep',
        deliverable: sp.deliverable,
        phase: ra.phase || phases[phaseIdx],
        tokensUsed: ra.tokensUsed || 14200 + ((idx * 3100 + Math.floor(elapsed * 90)) % 21000),
        progress: ra.progress ?? (0.35 + ((Math.sin(elapsed * 0.6 + idx) + 1) * 0.3)),
        inBreak,
        isDispatched: assignedSet.has(sp.id)
      };
    });

    const graphSteps = (this.data.graphSteps || raw.graphSteps || [
      { step: 1, label: 'Diagnóstico IA', output: 'diagnostico-ia.md' },
      { step: 2, label: 'Plan y Olas', output: 'plan.md' },
      { step: 3, label: 'Diseño IA', output: 'diseno-ia.md' },
      { step: 4, label: 'Línea Base', output: 'linea-base.md' },
      { step: 5, label: ' Construcción Ola 2', output: 'prompts/rag/mcp.md' },
      { step: 6, label: 'Evaluación Evals', output: 'evaluacion.md' },
      { step: 7, label: 'Seguridad y Costos', output: 'seguridad-costos.md' },
      { step: 8, label: 'Resumen Ejecutivo', output: 'resumen.md' },
      { step: 9, label: 'Aprobación Juan', output: 'PR #142 Ready' }
    ]).map((st, idx) => ({
      step: st.step || idx + 1,
      label: st.label || st.title || st.id || `Paso ${idx + 1}`,
      output: st.output || st.deliverable || 'entregable.md'
    }));

    const totalTokens = agents.reduce((acc, a) => acc + a.tokensUsed, 0) + 28500;
    const activeSpecialists = agents.filter((a) => !a.inBreak).length;

    return {
      sourceBadge: raw.sourceBadge || raw.sourceLabel || 'DATOS SIMULADOS',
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
        iteration: raw.loop?.iteration || 1,
        maxIterations: raw.loop?.maxIterations || 3,
        stepIndex: Math.floor(elapsed * 0.25) % graphSteps.length,
        evalPassRate: raw.loop?.evalPassRate || 0.964,
        baselinePassRate: raw.loop?.baselinePassRate || 0.82,
        correctionLoops: this.data.correctionLoops || [
          { id: 'eval->prompts', trigger: 'regresión evals', maxIterations: 3 },
          { id: 'seguridad->mcp', trigger: 'riesgo tool/PII', maxIterations: 3 },
          { id: 'costos->modelo', trigger: 'presupuesto >760k', maxIterations: 3 }
        ],
        traceEvents: (this.data.initialTraceEvents || []).slice(0, 7).map((ev, idx) => ({
          tipo: ev.tipo || 'paso_terminado',
          agente: ev.agente || 'lider-ai-engineering',
          detalle: ev.resumen || ev.detalle || `Paso ${ev.paso || 'eval'} completado`,
          duracion_ms: ev.duracion_ms || 420 + idx * 115,
          ok: ev.tipo !== 'correccion'
        }))
      },
      repo: {
        workingCopy: raw.repo?.workingCopy || '3-claude/departamentos/ai-engineering',
        branch: raw.repo?.branch || 'feat/ai-engineering-harness-v2',
        pullRequest: raw.repo?.pullRequest || {
          id: 'PR #142',
          title: 'feat(ai-engineering): pipeline RAG con citas [n], herramientas MCP y suite evals',
          status: 'CHECKS PASSING · SIN REGRESIONES',
          approvals: '2/2 (Nova · Aegis)'
        },
        recentCommits: raw.repo?.recentCommits || [
          { hash: 'a8f31c2', message: 'feat(mcp): servidor MCP con esquema JSON estricto y timeout', author: 'Orbit (ingeniero-herramientas-mcp)', timeAgo: '2 min' },
          { hash: '7d92e04', message: 'feat(rag): re-ranking híbrido + verificación de citas [n]', author: 'Vector & Veritas', timeAgo: '6 min' },
          { hash: '4c10b89', message: 'test(evals): línea base 82% -> 96.4% en casos de borde', author: 'Nova (evaluador-ia)', timeAgo: '11 min' },
          { hash: '1e55a90', message: 'docs(plan): división en 2 olas y tope 760k tokens', author: 'Orion (lider-ai-engineering)', timeAgo: '18 min' }
        ],
        touchedFiles: raw.repo?.touchedFiles || [
          { path: 'diagnostico-ia.md', owner: 'Scout', delta: '+84 -0' },
          { path: 'plan.md', owner: 'Orion (Líder)', delta: '+112 -8' },
          { path: 'diseno-ia.md', owner: 'Atlas', delta: '+164 -12' },
          { path: 'linea-base.md', owner: 'Nova', delta: '+96 -4' },
          { path: 'herramientas-mcp.md', owner: 'Orbit', delta: '+210 -15' },
          { path: 'rag.md', owner: 'Vector', delta: '+178 -9' },
          { path: 'evaluacion.md', owner: 'Nova', delta: '+132 -0' },
          { path: 'seguridad-costos.md', owner: 'Aegis', delta: '+88 -2' }
        ]
      },
      metrics: {
        tasksCompletedToday: 28,
        activeSpecialists,
        evalPassRate: 0.964,
        baselinePassRate: 0.82,
        tokensUsed: Math.min(740000, totalTokens),
        tokenBudgetJob: 760000,
        estimatedCostUsd: 4.82,
        p95LatencyMs: 680
      }
    };
  }

  redrawAllScreens(elapsed) {
    const snapshot = this.buildNormalizedSnapshot(elapsed);
    const stateByAgent = new Map(snapshot.agents.map((a) => [a.id, a]));

    // 1. Pantalla Gigante de Pared (modo activo)
    if (this.giantScreen) {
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

    // 2. Pantalla del Creador (Juan)
    if (this.creatorScreen) {
      drawCreatorScreen(
        this.creatorScreen.ctx,
        this.creatorScreen.canvas.width,
        this.creatorScreen.canvas.height,
        this.creatorState,
        this.theme,
        elapsed
      );
      this.creatorScreen.tex.needsUpdate = true;
    }

    // 3. Los 3 monitores del Líder Orion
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

    // 4. Los 12 monitores de especialistas
    this.agentMonitors.forEach((am, id) => {
      drawAgentMonitor(
        am.ctx,
        am.canvas.width,
        am.canvas.height,
        am.agentConfig,
        stateByAgent.get(id),
        this.theme,
        elapsed
      );
      am.tex.needsUpdate = true;
    });

    // 5. Pantallas del Centro de Juegos (Nintendo Switch 2 · GTA 6 estilizado)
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
  // MÉTODOS DE INTERFAZ CON MAIN.JS (MODOS DE PANTALLA, CÁMARA, HIGHLIGHT)
  // ==========================================================================

  setScreenMode(modeId) {
    if (!modeId) return;
    this.currentScreenMode = modeId;

    this.commandButtonMeshes.forEach((b) => {
      b.mat.emissiveIntensity = b.id === modeId ? 0.65 : 0.14;
    });

    this.redrawAllScreens(this.lastElapsed || 0.02);
  }

  setTimeOfDay(preset) {
    if (preset === 'day') {
      this.scene.background = new THREE.Color(0x0f172a);
    } else if (preset === 'sunset') {
      this.scene.background = new THREE.Color(0x0b1120);
    } else {
      this.scene.background = new THREE.Color(this.theme.palette.background);
    }
  }

  highlightStage(stageId) {
    this.agentRobots.forEach((robot, id) => {
      robot.ring.scale.setScalar(id === stageId ? 1.35 : 1.0);
    });
    if (this.leaderRobot) {
      this.leaderRobot.ring.scale.setScalar(stageId === this.leaderRobot.id ? 1.4 : 1.0);
    }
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
