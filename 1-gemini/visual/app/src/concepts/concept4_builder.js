import * as THREE from 'three';
import { Concept3Builder } from './concept3_builder.js';
import {
  GIANT_ROBOT_HEIGHT_M,
  DISTRICTS_4,
  UNIT_U,
  HANGAR_X,
  GREEN_X,
  LAB_X,
  ROBOT_X,
  HANGAR_W,
  HANGAR_D,
  HANGAR_H,
  LAB_W,
  LAB_D,
  LAB_H,
  FW_MAIN_W,
  FW_MAIN_D,
  FW_MAIN_H,
  PLAZA_RADIUS,
  CENTRAL_QUAD_X,
  ARCHIVADOR_Z,
  MEMORIA_Z,
  EVALS_Z,
  RAG_Z,
  OPERACIONES_Z,
  ENTRANCE_Z,
  PORTAL_X,
  PARKING_Z,
  FRAMEWORKS_CAMPUS_BOUNDS,
  TORRE_DEPARTMENTS_4,
  TORRE_DEPARTMENTS_META_4
} from './concept4_data.js';
import { getConcept4MemoryEvalsDataSource } from './concept4_memory_evals_datasource.js';
import {
  getArchivadorRepository,
  formatArchivadorBytes,
  ARCHIVADOR_ESTADOS_MAP,
  GRUPO_ESTADO_COLOR
} from './ArchivadorDataSource.js';
import { CicdLineBuilder } from './cicd_line/CicdLineBuilder.js';

/**
 * ============================================================================
 * CONCEPTO 4: DISTRITO SIMÉTRICO "LABORATORIOS DE IA Y EMPRESAS" (U = 132 m)
 * ============================================================================
 * - SPACING = 1.25 centralizado en concept4_data.js
 * - Sede DevMinus en (0, 0): prisma 120 × 120 m, 770 m, 140 pisos / 13 departamentos + agentes IA GPU
 * - Columnas simétricas 4 y 4 de hangares (01..04 izq, 05..08 der) + flujo en U
 * - Campus nuevo "FRAMEWORKS DE IA" junto a Binance (Hangar doble bóveda + 4 hangares solo texto)
 * - Catedral del Arnés y Robot Gigante junto a 04 Arnés + agente en la izquierda al fondo
 */
export class Concept4Builder extends Concept3Builder {
  constructor(scene, stages) {
    super(scene, stages);
    // Sede DevMinus 120 × 120 m en (0, 0, 0) -> helipuerto en voladizo a 547 m en cara sur (0, 548.2, 84)
    this.helicopterState.basePosition.set(0, 548.2, 84);
    this.helicopterState.flightRadius = 340;
    this.towerInteriorStats = { drawCalls: 0, triangles: 0 };

    // Pantallas dinámicas (8–10 Hz solo cuando están a la vista de cámara)
    this.dynamicCanvasMonitors = [];
    this._monitorLastDrawSec = -1;
    this._monitorFrustum = new THREE.Frustum();
    this._monitorProjMat = new THREE.Matrix4();
    this._monitorSphere = new THREE.Sphere();
    this.activeCamera = null;
  }

  buildAll() {
    this.buildTerrainPlazaAndSplitBoulevard();
    this.buildWestSeaAndBeach();
    this.buildDistrictZones();
    this.buildSubtleWorkflowPath();
    this.buildCeremonialEntranceGate();
    this.buildPortalBuildings();
    this.buildFrontParkingLots();
    this.buildBoulevardPalms();
    this.buildDistantDubaiLandmarks();
    this.buildDevMinusHeadquarters();
    this.buildSymmetricHangarsAndCentralBuildings();
    this.buildCicdProductionLine();
    this.buildMemoryAndEvalsConduits();
    this.buildFrameworksIACampus();
    this.buildGreenStripsWithTreesAndFence();
    this.buildFactoryLaboratoriesAndRobots();
    this.buildLeftHarnessCathedralAndGiantRobot();
    this.redrawDynamicMonitors(0, true);
  }

  /**
   * 1. TERRENO AMPLIADO, PLAZA CIRCULAR (1.25 U = 165 m) Y BULEVAR BIFURCADO
   *    QUE RODEA CENTRO DE OPERACIONES (0, +415) Y ARCHIVADOR (0, +260)
   */
  buildTerrainPlazaAndSplitBoulevard() {
    const terrainSize = 14000;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, 40, 40);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const inDistrictX = x > -1380 && x < 1480;
      const inDistrictZ = z > -950 && z < 1320;
      if (!inDistrictX && !inDistrictZ && x > -1040) {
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

    // Plaza circular de radio 1.25 U = 165 m en (0, 0, 0)
    const centralPlazaMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(PLAZA_RADIUS, PLAZA_RADIUS + 4, 0.38, 72),
      this.materials.compoundPadDark
    );
    centralPlazaMesh.position.set(0, 0.19, 0);
    centralPlazaMesh.receiveShadow = true;
    this.scene.add(centralPlazaMesh);

    const devMinusBlueRimMat = new THREE.MeshStandardMaterial({
      color: 0x4b8dff,
      emissive: 0x4b8dff,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.8
    });
    this.emissiveSignMaterials.push(devMinusBlueRimMat);

    const centralPlazaRim = new THREE.Mesh(
      new THREE.TorusGeometry(PLAZA_RADIUS + 1.2, 1.1, 8, 72),
      devMinusBlueRimMat
    );
    centralPlazaRim.rotation.x = Math.PI / 2;
    centralPlazaRim.position.set(0, 0.42, 0);
    this.scene.add(centralPlazaRim);

    // Dos explanadas simétricas bajo el 2×2 central (Oeste: Archivador/Operaciones, Este: Memoria/Evals)
    const quadCenterZ = (ARCHIVADOR_Z + OPERACIONES_Z) * 0.5; // +372.5
    [-CENTRAL_QUAD_X, CENTRAL_QUAD_X].forEach((qx) => {
      const quadSlab = new THREE.Mesh(
        new THREE.BoxGeometry(132, 0.34, 366),
        this.materials.districtSlabStone
      );
      quadSlab.position.set(qx, 0.17, quadCenterZ);
      quadSlab.receiveShadow = true;
      this.scene.add(quadSlab);
    });

    // Gran bulevar central continuo desde los parqueaderos (+1060) hasta la Plaza (+165)
    const walkLenZ = 1060 - PLAZA_RADIUS; // 895 m
    const walkCenterZ = (1060 + PLAZA_RADIUS) * 0.5; // 612.5
    const mainWalk = new THREE.Mesh(
      new THREE.BoxGeometry(68, 0.32, walkLenZ),
      this.materials.compoundPadDark
    );
    mainWalk.position.set(0, 0.16, walkCenterZ);
    mainWalk.receiveShadow = true;
    this.scene.add(mainWalk);

    const mainRoad = new THREE.Mesh(
      new THREE.BoxGeometry(34, 0.42, walkLenZ),
      this.materials.serviceRoad
    );
    mainRoad.position.set(0, 0.22, walkCenterZ);
    mainRoad.receiveShadow = true;
    this.scene.add(mainRoad);

    // Vías transversales simétricas y carriles exteriores alrededor del 2×2
    [188, 372.5, 560].forEach((cz) => {
      const crossRoad = new THREE.Mesh(
        new THREE.BoxGeometry(528, 0.38, 18),
        this.materials.serviceRoad
      );
      crossRoad.position.set(0, 0.2, cz);
      crossRoad.receiveShadow = true;
      this.scene.add(crossRoad);
    });
    [-255, 255].forEach((lx) => {
      const sideLane = new THREE.Mesh(
        new THREE.BoxGeometry(18, 0.38, 390),
        this.materials.serviceRoad
      );
      sideLane.position.set(lx, 0.2, quadCenterZ);
      sideLane.receiveShadow = true;
      this.scene.add(sideLane);
    });
  }

  /**
   * Auxiliar para generar cintas viales planas a partir de una curva CatmullRomCurve3
   */
  buildFlatRoadRibbon(curve, segments, halfWidth, material, yHeight = 0.24) {
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);

      const pL = pt.clone().addScaledVector(perp, halfWidth);
      const pR = pt.clone().addScaledVector(perp, -halfWidth);

      positions.push(pL.x, yHeight, pL.z, pR.x, yHeight, pR.z);
      uvs.push(0, t * 12, 1, t * 12);

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, material);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    return mesh;
  }

  /**
   * 2. MAR AL OESTE Y PLAYA INTACTOS
   */
  buildWestSeaAndBeach() {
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
   * 3. LOSAS DE ZONIFICACIÓN SIMÉTRICA DE HANGARES Y LABORATORIOS (AMPLIADAS)
   */
  buildDistrictZones() {
    DISTRICTS_4.forEach((district) => {
      const { xMin, xMax, zMin, zMax } = district.bounds;
      const w = xMax - xMin;
      const d = zMax - zMin;
      const cx = (xMin + xMax) * 0.5;
      const cz = (zMin + zMax) * 0.5;

      const slabMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.44, d),
        this.materials.districtSlabStone
      );
      slabMesh.position.set(cx, 0.22, cz);
      slabMesh.receiveShadow = true;
      this.scene.add(slabMesh);

      const curbMat = new THREE.MeshStandardMaterial({
        color: district.accentHex,
        emissive: district.accentHex,
        emissiveIntensity: 0.28,
        roughness: 0.35,
        metalness: 0.65
      });
      this.emissiveSignMaterials.push(curbMat);

      const curbThick = 2.2;
      const curbH = 0.9;
      const curbY = 0.5;

      const north = new THREE.Mesh(new THREE.BoxGeometry(w + curbThick, curbH, curbThick), curbMat);
      north.position.set(cx, curbY, zMin);
      this.scene.add(north);

      const south = north.clone();
      south.position.set(cx, curbY, zMax);
      this.scene.add(south);

      const west = new THREE.Mesh(new THREE.BoxGeometry(curbThick, curbH, d + curbThick), curbMat);
      west.position.set(xMin, curbY, cz);
      this.scene.add(west);

      const east = west.clone();
      east.position.set(xMax, curbY, cz);
      this.scene.add(east);
    });
  }

  /**
   * 4. FLUJO SUTIL DEL PROYECTO EN EL SUELO (LÍNEA Y FLECHAS EN U DESDE CENTRO DE OPERACIONES)
   *    Centro de Operaciones -> 01..04 (izq entrada->fondo) -> 05 Línea CI/CD (X=540, Z=-225..+560) -> Evals
   */
  buildSubtleWorkflowPath() {
    const xL = -(HANGAR_X - 96); // -347.20 m (pasillo frontal frente a los hangares izq.)

    const flowPts = [
      new THREE.Vector3(-CENTRAL_QUAD_X - 46, 0, OPERACIONES_Z), // Salida oeste de Operaciones
      new THREE.Vector3(xL, 0, 450),             // 01 Frontend
      new THREE.Vector3(xL, 0, 270),             // 02 Backend
      new THREE.Vector3(xL, 0, 90),              // 03 Bases de datos
      new THREE.Vector3(xL, 0, -90),             // 04 Arnés + agente
      new THREE.Vector3(-155, 0, -215),          // Paso detrás de la plaza circular
      new THREE.Vector3(0, 0, -225),
      new THREE.Vector3(260, 0, -225),
      new THREE.Vector3(540, 0, -225)            // Entrada al pórtico 05 · CI/CD · GitHub Actions
    ];

    this.workflowCurve = new THREE.CatmullRomCurve3(flowPts, false, 'catmullrom', 0.25);

    // Línea tenue en el suelo
    const subtleMat = new THREE.MeshBasicMaterial({
      color: 0x7aa8e8,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    this.buildFlatRoadRibbon(this.workflowCurve, 140, 2.1, subtleMat, 0.46);

    // Flechas tenues direccionales sobre el suelo indicando el sentido del recorrido en U
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 6.5);
    arrowShape.lineTo(-4.8, -4.5);
    arrowShape.lineTo(0, -1.8);
    arrowShape.lineTo(4.8, -4.5);
    arrowShape.closePath();

    const arrowGeo = new THREE.ShapeGeometry(arrowShape);
    arrowGeo.rotateX(-Math.PI / 2);

    const arrowMat = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });

    const arrowCount = 24;
    const arrowInst = new THREE.InstancedMesh(arrowGeo, arrowMat, arrowCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < arrowCount; i++) {
      const t = (i + 0.5) / arrowCount;
      const pt = this.workflowCurve.getPointAt(t);
      const tan = this.workflowCurve.getTangentAt(t).normalize();
      dummy.position.set(pt.x, 0.54, pt.z);
      dummy.rotation.set(0, Math.atan2(tan.x, tan.z), 0);
      dummy.updateMatrix();
      arrowInst.setMatrixAt(i, dummy.matrix);
    }
    arrowInst.instanceMatrix.needsUpdate = true;
    this.scene.add(arrowInst);
  }

  /**
   * 5. LETRERO DE ENTRADA "DEVMINUS" EN (0, 0, +615 m)
   */
  buildCeremonialEntranceGate() {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, ENTRANCE_Z);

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
   * 6. PORTAL DE ENTRADA: MINUS BLOCKCHAIN (-145, +615) Y MINUS MARKETING (+145, +615), MÁX. 92 m
   */
  buildPortalBuildings() {
    const portalSpecs = [
      { name: 'MINUS BLOCKCHAIN', x: -PORTAL_X, z: ENTRANCE_Z, color: '#3b82f6' },
      { name: 'MINUS MARKETING', x: PORTAL_X, z: ENTRANCE_Z, color: '#ec4899' }
    ];

    portalSpecs.forEach((p) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(p.x, 0, p.z);

      const baseW = 48;
      const hTotal = 92;

      const sec1 = new THREE.Mesh(
        new THREE.BoxGeometry(baseW, 56, baseW),
        this.materials.darkTitanium
      );
      sec1.position.y = 28;
      sec1.castShadow = true;
      sec1.receiveShadow = true;
      pGroup.add(sec1);

      const sec1Glass = new THREE.Mesh(
        new THREE.BoxGeometry(baseW - 1.2, 52, baseW - 1.2),
        this.materials.obsidianGlass
      );
      sec1Glass.position.y = 28;
      pGroup.add(sec1Glass);

      const sec2 = new THREE.Mesh(
        new THREE.BoxGeometry(baseW * 0.78, 36, baseW * 0.78),
        this.materials.darkCarbon
      );
      sec2.position.y = 56 + 18;
      sec2.castShadow = true;
      pGroup.add(sec2);

      const accentMat = new THREE.MeshStandardMaterial({
        color: p.color,
        emissive: p.color,
        emissiveIntensity: 0.5,
        roughness: 0.25,
        metalness: 0.8
      });
      this.emissiveSignMaterials.push(accentMat);

      const crownBand = new THREE.Mesh(
        new THREE.BoxGeometry(baseW * 0.8 + 1.5, 2.2, baseW * 0.8 + 1.5),
        accentMat
      );
      crownBand.position.y = hTotal - 2;
      pGroup.add(crownBand);

      const crownTex = this.createSignboardTexture({ id: p.name, color: p.color }, p.name);
      const crownMat = this.createEmissiveSignMaterial(crownTex);
      [0, Math.PI].forEach((ry) => {
        const cPlate = new THREE.Mesh(new THREE.PlaneGeometry(36, 9.5), crownMat);
        cPlate.rotation.y = ry;
        cPlate.position.set(0, hTotal - 14, ry === 0 ? baseW * 0.39 + 0.8 : -(baseW * 0.39 + 0.8));
        pGroup.add(cPlate);
      });

      this.scene.add(pGroup);
    });
  }

  /**
   * 7. PARQUEADEROS REALES AL FRENTE (MÁS ALLÁ DEL LETRERO DEVMINUS, +765 m),
   *    SIMÉTRICOS A AMBOS LADOS DEL BULEVAR CON FILAS DE VEHÍCULOS EN INSTANCEDMESH
   */
  buildFrontParkingLots() {
    const lotW = 210;
    const lotD = 130;
    const lotCenters = [-235, 235]; // dejando corredor central libre [-130, +130]

    const asphaltMat = new THREE.MeshStandardMaterial({
      color: 0x1e242e,
      roughness: 0.86,
      metalness: 0.08
    });
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0xbcb096,
      roughness: 0.72
    });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });

    const carPositions = [];
    const stripePositions = [];

    lotCenters.forEach((lx) => {
      const lotGroup = new THREE.Group();
      lotGroup.position.set(lx, 0, PARKING_Z);

      const pad = new THREE.Mesh(new THREE.BoxGeometry(lotW, 0.55, lotD), asphaltMat);
      pad.position.y = 0.28;
      pad.receiveShadow = true;
      lotGroup.add(pad);

      // Bordillo perimetral bajo
      const rimN = new THREE.Mesh(new THREE.BoxGeometry(lotW + 2, 0.85, 1.4), curbMat);
      rimN.position.set(0, 0.45, -lotD / 2);
      lotGroup.add(rimN);
      const rimS = rimN.clone();
      rimS.position.set(0, 0.45, lotD / 2);
      lotGroup.add(rimS);

      // Vía de acceso al bulevar central
      const rampX = lx < 0 ? lotW / 2 + 52 : -(lotW / 2 + 52);
      const accessDrive = new THREE.Mesh(new THREE.BoxGeometry(108, 0.45, 18), asphaltMat);
      accessDrive.position.set(rampX, 0.23, 0);
      accessDrive.receiveShadow = true;
      lotGroup.add(accessDrive);

      // 4 filas simétricas de estacionamiento (Z: -44, -14, +14, +44 local) con 12 plazas cada una
      [-44, -14, 14, 44].forEach((rz) => {
        for (let c = -88; c <= 88; c += 16) {
          stripePositions.push({ x: lx + c - 8, z: PARKING_Z + rz });
          // Dejar alguna plaza libre al azar determinista (~85% ocupación realista)
          const hash = Math.abs(Math.sin((lx + c) * 12.98 + rz * 7.23) * 43758.5);
          if ((hash % 1) < 0.86) {
            carPositions.push({
              x: lx + c,
              z: PARKING_Z + rz,
              rotY: rz < 0 ? 0 : Math.PI,
              colorSeed: hash % 1
            });
          }
        }
      });

      this.scene.add(lotGroup);
    });

    // Líneas blancas de los cajones (InstancedMesh)
    const stripeGeo = new THREE.BoxGeometry(0.45, 0.08, 11.5);
    const stripeInst = new THREE.InstancedMesh(stripeGeo, stripeMat, stripePositions.length);
    const dummy = new THREE.Object3D();
    stripePositions.forEach((s, i) => {
      dummy.position.set(s.x, 0.58, s.z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      stripeInst.setMatrixAt(i, dummy.matrix);
    });
    stripeInst.instanceMatrix.needsUpdate = true;
    this.scene.add(stripeInst);

    // Vehículos sencillos con InstancedMesh (carrocería + cabina acristalada -> altura total 2.25 m)
    const carCount = carPositions.length;
    const bodyGeo = new THREE.BoxGeometry(4.4, 1.25, 9.2);
    bodyGeo.translate(0, 1.2, 0);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.65
    });

    const cabinGeo = new THREE.BoxGeometry(3.7, 0.95, 4.8);
    cabinGeo.translate(0, 2.25, -0.3);
    const cabinMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.85
    });

    const bodyInst = new THREE.InstancedMesh(bodyGeo, bodyMat, carCount);
    const cabinInst = new THREE.InstancedMesh(cabinGeo, cabinMat, carCount);
    bodyInst.castShadow = true;

    const carPalette = [
      new THREE.Color(0xe2e8f0),
      new THREE.Color(0x334155),
      new THREE.Color(0x64748b),
      new THREE.Color(0x1e3a5f),
      new THREE.Color(0x94a3b8),
      new THREE.Color(0x475569)
    ];

    carPositions.forEach((car, i) => {
      dummy.position.set(car.x, 0.0, car.z);
      dummy.rotation.set(0, car.rotY, 0);
      dummy.updateMatrix();
      bodyInst.setMatrixAt(i, dummy.matrix);
      cabinInst.setMatrixAt(i, dummy.matrix);
      bodyInst.setColorAt(i, carPalette[Math.floor(car.colorSeed * carPalette.length) % carPalette.length]);
    });

    bodyInst.instanceMatrix.needsUpdate = true;
    if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
    cabinInst.instanceMatrix.needsUpdate = true;
    this.scene.add(bodyInst);
    this.scene.add(cabinInst);
  }

  /**
   * 8. PALMERAS DEL BULEVAR SUR Y BORDE DE LA PLAZA CIRCULAR
   */
  buildBoulevardPalms() {
    const palmPositions = [];

    // Palmeras a lo largo del gran bulevar desde los parqueaderos hasta la plaza
    for (let z = 195; z <= PARKING_Z + 115; z += 44) {
      if (Math.abs(z - ENTRANCE_Z) < 26) continue;
      if (Math.abs(z - 188) < 22 || Math.abs(z - 372.5) < 22 || Math.abs(z - 560) < 22) continue;
      palmPositions.push({ x: -38, z });
      palmPositions.push({ x: 38, z });
    }

    // Palmeras alrededor de la plaza circular de radio 165 m
    const ringCount = 28;
    for (let i = 0; i < ringCount; i++) {
      const ang = (i / ringCount) * Math.PI * 2;
      const px = Math.cos(ang) * (PLAZA_RADIUS + 8);
      const pz = Math.sin(ang) * (PLAZA_RADIUS + 8);
      if (Math.abs(px) < 42) continue;
      palmPositions.push({ x: px, z: pz });
    }

    const count = palmPositions.length;
    const trunkGeo = new THREE.CylinderGeometry(0.42, 0.72, 14, 7);
    trunkGeo.translate(0, 7, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7b5e43, roughness: 0.9 });

    const crownGeo = new THREE.ConeGeometry(4.8, 3.8, 7);
    crownGeo.translate(0, 14.5, 0);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x45733e, roughness: 0.78 });

    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, count);
    trunkInst.castShadow = true;
    crownInst.castShadow = true;

    const dummy = new THREE.Object3D();
    palmPositions.forEach((p, i) => {
      const seed = Math.abs(Math.sin(i * 12.9898) * 43758.5453);
      const s = 0.85 + (seed % 1) * 0.4;
      dummy.position.set(p.x, 0.3, p.z);
      dummy.rotation.set(0, (seed * Math.PI * 2) % (Math.PI * 2), 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);
      crownInst.setMatrixAt(i, dummy.matrix);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    this.scene.add(trunkInst);
    this.scene.add(crownInst);
  }

  /**
   * Auxiliar para crear el atlas único (1024 × 2048 px) con los 13 nombres de departamento
   * en tono de alto contraste y letra >= 8 m en fachada.
   */
  createTowerDeptAtlasTexture(departments) {
    const W = 1024;
    const H = 2048;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, W, H);
    const bandH = H / departments.length;

    departments.forEach((dept, i) => {
      const y0 = i * bandH;
      const pad = 10;

      // Fondo oscuro translúcido de alto contraste frente al vidrio y las luminarias cálidas
      ctx.fillStyle = 'rgba(6, 10, 20, 0.78)';
      ctx.beginPath();
      ctx.roundRect(12, y0 + pad, W - 24, bandH - pad * 2, 16);
      ctx.fill();

      // Acento lateral del color oficial del departamento
      ctx.fillStyle = dept.color;
      ctx.beginPath();
      ctx.roundRect(12, y0 + pad, 20, bandH - pad * 2, 10);
      ctx.fill();

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(12, y0 + pad, W - 24, bandH - pad * 2, 16);
      ctx.stroke();

      // Texto de alto contraste (blanco puro) usando pStart/pEnd/pisos/nombre oficiales
      const label = `${dept.pisos} · ${dept.nombre.toUpperCase()}`;
      let fontSize = 86;
      ctx.font = `800 ${fontSize}px "Space Grotesk", "Segoe UI", sans-serif`;
      while (ctx.measureText(label).width > W - 110 && fontSize > 36) {
        fontSize -= 3;
        ctx.font = `800 ${fontSize}px "Space Grotesk", "Segoe UI", sans-serif`;
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, W * 0.5 + 10, y0 + bandH * 0.5 + 2);
      ctx.shadowBlur = 0;
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.maxAnisotropy || 4);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Construye un BufferGeometry combinado de quads verticales en las 3 caras visibles (Sur, Este, Oeste)
   * mapeados a las bandas UV de createTowerDeptAtlasTexture.
   */
  buildDeptSignsGeometry(entries, totalDepts, towerW, towerD, width = 64, height = 10.6) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    let vOff = 0;

    const pushFace = (cx, cy, cz, nx, ny, nz, rx, ry, rz, ux, uy, uz, u0, v0, u1, v1) => {
      const hw = width * 0.5;
      const hh = height * 0.5;
      const corners = [
        [-hw, -hh],
        [hw, -hh],
        [hw, hh],
        [-hw, hh]
      ];
      corners.forEach(([lx, ly]) => {
        positions.push(
          cx + rx * lx + ux * ly,
          cy + ry * lx + uy * ly,
          cz + rz * lx + uz * ly
        );
        normals.push(nx, ny, nz);
      });
      uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
      indices.push(vOff, vOff + 1, vOff + 2, vOff, vOff + 2, vOff + 3);
      vOff += 4;
    };

    const offsetOut = 0.48;
    entries.forEach(({ deptIndex, y }) => {
      // En CanvasTexture flipY = true: banda i arriba (y0=i*bandH) corresponde a V near 1 - i/N
      const vTop = 1 - deptIndex / totalDepts - 0.002;
      const vBot = 1 - (deptIndex + 1) / totalDepts + 0.002;
      const uMin = 0.01;
      const uMax = 0.99;

      // Cara Sur (+Z)
      pushFace(0, y, towerD * 0.5 + offsetOut, 0, 0, 1, 1, 0, 0, 0, 1, 0, uMin, vBot, uMax, vTop);
      // Cara Este (+X)
      pushFace(towerW * 0.5 + offsetOut, y, 0, 1, 0, 0, 0, 0, -1, 0, 1, 0, uMin, vBot, uMax, vTop);
      // Cara Oeste (-X)
      pushFace(-towerW * 0.5 - offsetOut, y, 0, -1, 0, 0, 0, 0, 1, 0, 1, 0, uMin, vBot, uMax, vTop);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  /**
   * 9. SEDE DEVMINUS EN (0, 0): PRISMA CONSTANTE 120 × 120 m × 770 m,
   *    140 PISOS REALES ESTÁTICOS (12 TRANSICIÓN DE 7,10 m + 128 OFICINAS DE 3,94375 m = 590 m),
   *    13 DEPARTAMENTOS OFICIALES VISIBLES A TRAVÉS DEL VIDRIO DESDE CUALQUIER DISTANCIA
   */
  buildDevMinusHeadquarters() {
    const hqStage = this.stages.find((s) => s.id === 'rascacielos-corporativo');
    if (!hqStage) return;

    const towerW = 120;
    const towerD = 120;
    const bodyH = 590;
    const crownH = 25;   // 590 -> 615 m
    const totalH = 770;  // 615 -> 770 m aguja
    const numFloors = 140;
    const numTransitionFloors = 12;
    const transFloorH = 7.10; // 12 × 7.10 = 85.20 m
    const normFloorH = (bodyH - numTransitionFloors * transFloorH) / (numFloors - numTransitionFloors); // 3.94375 m (~3,94 m)

    const hqGroup = new THREE.Group();
    hqGroup.position.set(0, 0, 0);
    hqGroup.userData = { stageId: hqStage.id, stageData: hqStage };

    const markStatic = (obj) => {
      obj.matrixAutoUpdate = false;
      obj.updateMatrix();
      return obj;
    };

    const devMinusBlueMat = new THREE.MeshStandardMaterial({
      color: 0x4b8dff,
      emissive: 0x4b8dff,
      emissiveIntensity: 0.72,
      roughness: 0.22,
      metalness: 0.78
    });
    this.emissiveSignMaterials.push(devMinusBlueMat);

    // Zócalo base discreto y anillo luminoso sobre la plaza circular
    const podiumPlinth = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 8, 3.2, towerD + 8),
      this.materials.darkCarbon
    );
    podiumPlinth.position.y = 1.6;
    podiumPlinth.receiveShadow = true;
    podiumPlinth.userData = { stageId: hqStage.id };
    markStatic(podiumPlinth);
    hqGroup.add(podiumPlinth);
    this.pickableMeshes.push(podiumPlinth);

    const podiumGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(96.5, 1.3, 10, 48),
      devMinusBlueMat
    );
    podiumGlowRing.rotation.x = Math.PI / 2;
    podiumGlowRing.position.y = 4.2;
    markStatic(podiumGlowRing);
    hqGroup.add(podiumGlowRing);

    // ------------------------------------------------------------------------
    // PASO 3A: NÚCLEO CENTRAL OPACO Y OSCURO (36 × 36 m × 588 m) SIN LUCES DE NEÓN
    // ------------------------------------------------------------------------
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b111e,
      roughness: 0.92,
      metalness: 0.08
    });
    const innerCore = new THREE.Mesh(
      new THREE.BoxGeometry(36, bodyH - 2, 36),
      coreMat
    );
    innerCore.position.y = bodyH * 0.5;
    innerCore.renderOrder = 0;
    innerCore.userData = { stageId: hqStage.id };
    markStatic(innerCore);
    hqGroup.add(innerCore);
    this.pickableMeshes.push(innerCore);

    // Mapeo exacto piso (1..140) -> departamento oficial usando pStart / pEnd
    const getDeptInfo = (floorNum) => {
      for (let i = 0; i < TORRE_DEPARTMENTS_4.length; i++) {
        const d = TORRE_DEPARTMENTS_4[i];
        if (floorNum >= d.pStart && floorNum <= d.pEnd) {
          return { dept: d, deptIndex: i };
        }
      }
      return { dept: TORRE_DEPARTMENTS_4[0], deptIndex: 0 };
    };

    const floorsMeta = [];
    let cursorY = 0;
    for (let f = 0; f < numFloors; f++) {
      const floorNum = f + 1;
      const { dept, deptIndex } = getDeptInfo(floorNum);
      const isTransition = floorNum > 1 && floorNum === dept.pStart;
      const h = isTransition ? transFloorH : normFloorH;
      const yBottom = cursorY;
      cursorY += h;
      floorsMeta.push({
        f,
        floorNum,
        dept,
        deptIndex,
        isTransition,
        h,
        yBottom,
        yTop: cursorY
      });
    }

    // Geometría unitaria compartida para todo el interior instanciado (12 tris/caja)
    const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

    // ------------------------------------------------------------------------
    // PASO 3B: 140 LOSAS CON CANTO CLARO (0,68 m) + 560 LUMINARIAS DE CIELO RASO
    // ------------------------------------------------------------------------
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.14
    });
    const slabInst = new THREE.InstancedMesh(unitBoxGeo, slabMat, numFloors);
    slabInst.receiveShadow = true;
    slabInst.renderOrder = 0;

    const ceilingLightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const ceilingLightsInst = new THREE.InstancedMesh(unitBoxGeo, ceilingLightMat, numFloors * 4);
    ceilingLightsInst.renderOrder = 0;

    // ------------------------------------------------------------------------
    // PASO 3C: 12 PISOS DE TRANSICIÓN RETRANQUEADOS CON PERSIANAS (7,10 m ALTURA)
    // ------------------------------------------------------------------------
    const transFloors = floorsMeta.filter((fm) => fm.isTransition);
    const transCoreMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.85,
      metalness: 0.18
    });
    const transitionCoreInst = new THREE.InstancedMesh(
      unitBoxGeo,
      transCoreMat,
      transFloors.length
    );
    transitionCoreInst.renderOrder = 0;

    const louverMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.68
    });
    const transitionLouverInst = new THREE.InstancedMesh(
      unitBoxGeo,
      louverMat,
      transFloors.length * 16 // 4 lamas horizontales × 4 caras
    );
    transitionLouverInst.renderOrder = 0;

    // ------------------------------------------------------------------------
    // PASO 3D: MOBILIARIO Y DIVISIONES ESTÁTICAS CON CARÁCTER POR DEPARTAMENTO
    // ------------------------------------------------------------------------
    const deskEntries = [];
    const partEntries = [];

    const layoutStyleForDept = (deptId) => {
      if (deptId === 'devops-cloud') {
        return 'empty'; // Sigue vacío a propósito: no dibujar agentes ni escritorios (LLMOps de producción aplazado)
      }
      if (deptId === 'frontend-ux' || deptId === 'backend-apis' || deptId === 'ai-engineering') {
        return 'islands';
      }
      if (
        deptId === 'datos-sql' ||
        deptId === 'seguridad' ||
        deptId === 'costos-eficiencia'
      ) {
        return 'rows';
      }
      if (deptId === 'reserva') {
        return 'reserve';
      }
      return 'executive';
    };

    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    const warmWhite = new THREE.Color(0xffe9c4);
    const slabFloorTone = new THREE.Color(0x3a4659);
    const deptColorObj = new THREE.Color();

    let clIdx = 0;
    let tcIdx = 0;
    let lvIdx = 0;

    floorsMeta.forEach((fm) => {
      const { f, floorNum, dept, deptIndex, isTransition, h, yBottom, yTop } = fm;
      deptColorObj.set(dept.color);

      // Losa estructural de 0,68 m de espesor (piso medio oscuro interior para resaltar muebles y canto claro perimetral)
      const slabSpan = isTransition ? 112.0 : towerW - 2.2;
      dummy.position.set(0, yBottom + 0.34, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(slabSpan, 0.68, slabSpan);
      dummy.updateMatrix();
      slabInst.setMatrixAt(f, dummy.matrix);

      if (isTransition) {
        tmpColor.set(0x273244).lerp(deptColorObj, 0.18);
      } else {
        tmpColor.copy(slabFloorTone).lerp(deptColorObj, 0.24);
      }
      slabInst.setColorAt(f, tmpColor);

      // Regla de intensidad por piso (garantizando >= 25% reserva y >= 20% en todo departamento)
      let intensity;
      if (isTransition) {
        intensity = 0.22;
      } else if (dept.id === 'reserva') {
        const localIdx = floorNum - dept.pStart;
        const mod4 = localIdx % 4;
        if (mod4 === 0) intensity = 0.56;       // 25% luz tenue clara
        else if (mod4 === 2) intensity = 0.42;  // 25% luz tenue suave
        else if (mod4 === 1) intensity = 0.28;  // 25% tenue mínima
        else intensity = 0.14;                  // 25% casi apagado (75% activo/tenue)
      } else {
        const tier = (floorNum * 7 + deptIndex * 3) % 10;
        if (tier < 5) intensity = 0.90 + (tier % 3) * 0.05; // 50% muy iluminados
        else if (tier < 8) intensity = 0.55 + (tier % 2) * 0.12; // 30% luz media/tenue
        else if (tier === 8) intensity = 0.32; // 10% tenue
        else intensity = 0.13;                 // 10% casi apagado
      }

      // Color cálido de oficina mezclado claramente con el tono del departamento (50% cálido / 50% depto)
      const panelY = yTop - 0.54;
      const bayOffset = isTransition ? 33.0 : 39.5;
      const bayLong = isTransition ? 72.0 : 88.0;
      const bayShort = isTransition ? 50.0 : 58.0;
      const bayWidth = isTransition ? 11.0 : 17.0;

      const ceilingBays = [
        { x: 0, z: bayOffset, sx: bayLong, sz: bayWidth },
        { x: 0, z: -bayOffset, sx: bayLong, sz: bayWidth },
        { x: bayOffset, z: 0, sx: bayWidth, sz: bayShort },
        { x: -bayOffset, z: 0, sx: bayWidth, sz: bayShort }
      ];

      ceilingBays.forEach((bay, bIdx) => {
        const bayGain = bIdx % 2 === 0 ? 1.0 : 0.90;
        dummy.position.set(bay.x, panelY, bay.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(bay.sx, 0.38, bay.sz);
        dummy.updateMatrix();
        ceilingLightsInst.setMatrixAt(clIdx, dummy.matrix);

        tmpColor.copy(warmWhite).lerp(deptColorObj, 0.52).multiplyScalar(intensity * bayGain);
        ceilingLightsInst.setColorAt(clIdx, tmpColor);
        clIdx++;
      });

      // Pisos de transición: núcleo retranqueado + 4 bandas de persianas por cada una de las 4 caras
      if (isTransition) {
        dummy.position.set(0, yBottom + h * 0.5 + 0.15, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(110.5, h - 1.1, 110.5);
        dummy.updateMatrix();
        transitionCoreInst.setMatrixAt(tcIdx++, dummy.matrix);

        const louverColor = new THREE.Color(0x64748b).lerp(deptColorObj, 0.28);
        for (let bar = 0; bar < 4; bar++) {
          const ly = yBottom + 1.35 + bar * 1.45;
          const faces = [
            { x: 0, z: 58.2, sx: 117.2, sz: 1.0 },
            { x: 0, z: -58.2, sx: 117.2, sz: 1.0 },
            { x: 58.2, z: 0, sx: 1.0, sz: 115.2 },
            { x: -58.2, z: 0, sx: 1.0, sz: 115.2 }
          ];
          faces.forEach((fc) => {
            dummy.position.set(fc.x, ly, fc.z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(fc.sx, 0.42, fc.sz);
            dummy.updateMatrix();
            transitionLouverInst.setMatrixAt(lvIdx, dummy.matrix);
            transitionLouverInst.setColorAt(lvIdx, louverColor);
            lvIdx++;
          });
        }
        return; // sin mobiliario de oficinas en pisos mecánicos de transición
      }

      // Bloques estáticos de escritorios y divisiones distintas según el departamento
      const style = layoutStyleForDept(dept.id);
      const baseFloorY = yBottom + 0.68;
      const deskCol = new THREE.Color(0x1f293b).lerp(deptColorObj, 0.16);
      const partCol = new THREE.Color(0x475569).lerp(deptColorObj, 0.18);

      if (style === 'islands') {
        // Isletas colaborativas abiertas alrededor del núcleo
        const islandSpots = [
          [-26, 36], [26, 36], [-26, -36], [26, -36],
          [-38, -12], [-38, 12], [38, -12], [38, 12]
        ];
        islandSpots.forEach(([ix, iz]) => {
          const alongX = Math.abs(iz) > Math.abs(ix);
          deskEntries.push({
            x: ix,
            y: baseFloorY + 0.42,
            z: iz,
            sx: alongX ? 9.5 : 4.2,
            sy: 0.84,
            sz: alongX ? 4.2 : 9.5,
            color: deskCol
          });
        });
        [[-14, 38], [14, -38], [-38, 0], [38, 0]].forEach(([px, pz]) => {
          const alongX = Math.abs(pz) > Math.abs(px);
          partEntries.push({
            x: px,
            y: baseFloorY + 0.82,
            z: pz,
            sx: alongX ? 11.0 : 0.35,
            sy: 1.64,
            sz: alongX ? 0.35 : 11.0,
            color: partCol
          });
        });
      } else if (style === 'rows') {
        // Hileras paralelas de racks/consolas de alta densidad
        [-42, -28, 28, 42].forEach((rx) => {
          [-34, 0, 34].forEach((rz) => {
            deskEntries.push({
              x: rx,
              y: baseFloorY + 0.62,
              z: rz,
              sx: 3.4,
              sy: 1.24,
              sz: 12.0,
              color: deskCol
            });
          });
        });
        [[-35, 0], [35, 0], [0, 38], [0, -38]].forEach(([px, pz]) => {
          partEntries.push({
            x: px,
            y: baseFloorY + 0.92,
            z: pz,
            sx: Math.abs(px) > Math.abs(pz) ? 0.38 : 16.0,
            sy: 1.84,
            sz: Math.abs(px) > Math.abs(pz) ? 18.0 : 0.38,
            color: partCol
          });
        });
      } else if (style === 'reserve') {
        // Poca densidad en pisos de reserva para mantener lectura limpia y ordenada
        [[-34, 34], [34, 34], [-34, -34], [34, -34]].forEach(([rx, rz]) => {
          deskEntries.push({
            x: rx,
            y: baseFloorY + 0.40,
            z: rz,
            sx: 6.5,
            sy: 0.80,
            sz: 3.6,
            color: deskCol
          });
        });
        [[-40, 0], [40, 0]].forEach(([px, pz]) => {
          partEntries.push({
            x: px,
            y: baseFloorY + 0.78,
            z: pz,
            sx: 0.35,
            sy: 1.56,
            sz: 12.0,
            color: partCol
          });
        });
      } else {
        // Oficinas perimetrales y mesas largas de dirección/salas
        [[0, 40], [0, -40], [-40, 0], [40, 0]].forEach(([rx, rz]) => {
          const alongX = Math.abs(rz) > Math.abs(rx);
          deskEntries.push({
            x: rx,
            y: baseFloorY + 0.44,
            z: rz,
            sx: alongX ? 16.0 : 5.2,
            sy: 0.88,
            sz: alongX ? 5.2 : 16.0,
            color: deskCol
          });
        });
        [[-22, 39], [22, 39], [-22, -39], [22, -39], [-39, -22], [39, 22]].forEach(([px, pz]) => {
          partEntries.push({
            x: px,
            y: baseFloorY + 1.05,
            z: pz,
            sx: Math.abs(pz) > Math.abs(px) ? 0.35 : 15.5,
            sy: 2.1,
            sz: Math.abs(pz) > Math.abs(px) ? 15.5 : 0.35,
            color: partCol
          });
        });
      }
    });

    slabInst.instanceMatrix.needsUpdate = true;
    if (slabInst.instanceColor) slabInst.instanceColor.needsUpdate = true;
    ceilingLightsInst.instanceMatrix.needsUpdate = true;
    if (ceilingLightsInst.instanceColor) ceilingLightsInst.instanceColor.needsUpdate = true;
    transitionCoreInst.instanceMatrix.needsUpdate = true;
    transitionLouverInst.instanceMatrix.needsUpdate = true;
    if (transitionLouverInst.instanceColor) transitionLouverInst.instanceColor.needsUpdate = true;

    [slabInst, ceilingLightsInst, transitionCoreInst, transitionLouverInst].forEach((inst) => {
      markStatic(inst);
      hqGroup.add(inst);
    });

    // InstancedMesh de escritorios y tabiques estáticos
    const desksInst = new THREE.InstancedMesh(
      unitBoxGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, metalness: 0.22 }),
      Math.max(1, deskEntries.length)
    );
    desksInst.renderOrder = 0;
    deskEntries.forEach((d, idx) => {
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(d.sx, d.sy, d.sz);
      dummy.updateMatrix();
      desksInst.setMatrixAt(idx, dummy.matrix);
      desksInst.setColorAt(idx, d.color);
    });
    desksInst.instanceMatrix.needsUpdate = true;
    if (desksInst.instanceColor) desksInst.instanceColor.needsUpdate = true;
    markStatic(desksInst);
    hqGroup.add(desksInst);

    const partitionsInst = new THREE.InstancedMesh(
      unitBoxGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.15 }),
      Math.max(1, partEntries.length)
    );
    partitionsInst.renderOrder = 0;
    partEntries.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      partitionsInst.setMatrixAt(idx, dummy.matrix);
      partitionsInst.setColorAt(idx, p.color);
    });
    partitionsInst.instanceMatrix.needsUpdate = true;
    if (partitionsInst.instanceColor) partitionsInst.instanceColor.needsUpdate = true;
    markStatic(partitionsInst);
    hqGroup.add(partitionsInst);

    // ------------------------------------------------------------------------
    // NOMBRES DISCRETOS DE LOS 13 DEPARTAMENTOS (LETRAS >= 8 M EN ATLAS ÚNICO)
    // ------------------------------------------------------------------------
    const atlasTex = this.createTowerDeptAtlasTexture(TORRE_DEPARTMENTS_4);
    const atlasSignMat = new THREE.MeshBasicMaterial({
      map: atlasTex,
      transparent: true,
      depthWrite: false
    });
    this.emissiveSignMaterials.push(atlasSignMat);

    // ------------------------------------------------------------------------
    // NOMBRES DISCRETOS DE LOS 13 DEPARTAMENTOS (LETRAS >= 8 M EN ATLAS ÚNICO)
    // CADA DEPARTAMENTO CUENTA CON SU MALLA INTERACTIVA CLICABLE EN this.pickableMeshes
    // ------------------------------------------------------------------------
    this.towerDepartmentsMeta = TORRE_DEPARTMENTS_META_4;
    this.floorsMeta = floorsMeta;

    const deptSignMeshes = [];
    TORRE_DEPARTMENTS_4.forEach((dept, idx) => {
      const startFloor = floorsMeta[dept.pStart - 1];
      if (!startFloor) return;
      // Ubicar en el primer piso de oficinas del departamento (evitando riostras del helipuerto en P126-P131)
      const yOffset =
        dept.id === 'sala-resultados'
          ? transFloorH + 3.2
          : startFloor.isTransition
          ? transFloorH + 5.2
          : 9.2;
      const signY = startFloor.yBottom + yOffset;

      const signGeo = this.buildDeptSignsGeometry(
        [{ deptIndex: idx, y: signY }],
        TORRE_DEPARTMENTS_4.length,
        towerW,
        towerD,
        78,
        11.4
      );
      const signMesh = new THREE.Mesh(signGeo, atlasSignMat);
      signMesh.renderOrder = 3;
      signMesh.userData = {
        stageId: hqStage.id,
        towerDeptId: dept.id,
        isTowerDeptSign: true,
        deptName: dept.nombre,
        deptFloors: dept.pisos,
        openConceptId: dept.id === 'ai-engineering' ? 'oficina-ai' :
                       dept.id === 'frontend-ux' ? 'oficina-frontend' :
                       dept.id === 'backend-apis' ? 'oficina-backend' :
                       dept.id === 'qa-pruebas' ? 'oficina-qa' :
                       dept.id === 'seguridad' ? 'oficina-ciberseguridad' : null
      };
      markStatic(signMesh);
      hqGroup.add(signMesh);
      this.pickableMeshes.push(signMesh);
      deptSignMeshes.push(signMesh);
    });
    this.towerDeptSignMeshes = deptSignMeshes;

    // ------------------------------------------------------------------------
    // PARTELUCES Y CANTOS CLAROS DE LOSA EN FACHADA (HORIZONTALES 0,60 m + 48 VERTICALES)
    // ------------------------------------------------------------------------
    const slabEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xd5dfec,
      roughness: 0.45,
      metalness: 0.35
    });
    const transomMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.82
    });
    const transomInst = new THREE.InstancedMesh(unitBoxGeo, slabEdgeMat, numFloors * 4);
    transomInst.renderOrder = 1;

    let tIdx = 0;
    const halfW = towerW * 0.5;
    const halfD = towerD * 0.5;
    floorsMeta.forEach((fm) => {
      const ty = fm.yBottom + 0.34;
      const edgeH = fm.isTransition ? 0.46 : 0.62;
      const outPos = fm.isTransition ? 56.4 : halfW + 0.1;
      const spanLen = fm.isTransition ? 113.2 : towerW + 0.5;
      const faces = [
        { x: 0, z: outPos, sx: spanLen, sz: 0.42 },
        { x: 0, z: -outPos, sx: spanLen, sz: 0.42 },
        { x: outPos, z: 0, sx: 0.42, sz: spanLen },
        { x: -outPos, z: 0, sx: 0.42, sz: spanLen }
      ];
      faces.forEach((fc) => {
        dummy.position.set(fc.x, ty, fc.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(fc.sx, edgeH, fc.sz);
        dummy.updateMatrix();
        transomInst.setMatrixAt(tIdx++, dummy.matrix);
      });
    });
    transomInst.instanceMatrix.needsUpdate = true;
    markStatic(transomInst);
    hqGroup.add(transomInst);

    const vMullionCoords = [];
    for (let m = -50; m <= 50; m += 10) {
      vMullionCoords.push({ x: m, z: towerD * 0.5 + 0.12 });
      vMullionCoords.push({ x: m, z: -towerD * 0.5 - 0.12 });
      vMullionCoords.push({ x: towerW * 0.5 + 0.12, z: m });
      vMullionCoords.push({ x: -towerW * 0.5 - 0.12, z: m });
    }
    [[-60, 60], [60, 60], [-60, -60], [60, -60]].forEach(([cx, cz]) => {
      vMullionCoords.push({ x: cx, z: cz });
    });
    const vMullionGeo = new THREE.BoxGeometry(0.42, bodyH, 0.42);
    const vMullionInst = new THREE.InstancedMesh(vMullionGeo, transomMat, vMullionCoords.length);
    vMullionInst.renderOrder = 1;
    vMullionCoords.forEach((mc, i) => {
      dummy.position.set(mc.x, bodyH * 0.5, mc.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      vMullionInst.setMatrixAt(i, dummy.matrix);
    });
    vMullionInst.instanceMatrix.needsUpdate = true;
    markStatic(vMullionInst);
    hqGroup.add(vMullionInst);

    // ------------------------------------------------------------------------
    // PASO 4: MURO CORTINA DE VIDRIO DE BAJA OPACIDAD (0,12) Y BAJA METALICIDAD (0,24)
    //         CON RENDERORDER = 2 PARA NO TAPAR EL INTERIOR REAL
    // ------------------------------------------------------------------------
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xaad8ff,
      transparent: true,
      opacity: 0.12,
      metalness: 0.24,
      roughness: 0.12,
      envMapIntensity: 0.9,
      depthWrite: false,
      side: THREE.FrontSide
    });
    const glassEnvelope = new THREE.Mesh(
      new THREE.BoxGeometry(towerW, bodyH, towerD),
      glassMat
    );
    glassEnvelope.position.y = bodyH * 0.5;
    glassEnvelope.renderOrder = 2;
    glassEnvelope.userData = { stageId: hqStage.id };
    markStatic(glassEnvelope);
    hqGroup.add(glassEnvelope);
    this.pickableMeshes.push(glassEnvelope);

    // Corona discreta (590 -> 615 m) y aguja hasta 770 m manteniendo la sección constante
    const crownFrame = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 0.6, crownH, towerD + 0.6),
      this.materials.darkCarbon
    );
    crownFrame.position.y = bodyH + crownH * 0.5;
    crownFrame.userData = { stageId: hqStage.id };
    markStatic(crownFrame);
    hqGroup.add(crownFrame);
    this.pickableMeshes.push(crownFrame);

    const crownGlass = new THREE.Mesh(
      new THREE.BoxGeometry(towerW - 4, crownH - 2, towerD - 4),
      glassMat
    );
    crownGlass.position.y = bodyH + crownH * 0.5;
    crownGlass.renderOrder = 2;
    markStatic(crownGlass);
    hqGroup.add(crownGlass);

    const crownBeaconBand = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 1.8, 1.8, towerD + 1.8),
      devMinusBlueMat
    );
    crownBeaconBand.position.y = bodyH + crownH - 1.5;
    markStatic(crownBeaconBand);
    hqGroup.add(crownBeaconBand);

    const spireBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 6.2, 42, 16),
      this.materials.darkCarbon
    );
    spireBase.position.y = bodyH + crownH + 21;
    markStatic(spireBase);
    hqGroup.add(spireBase);

    const spireNeedle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 3.0, totalH - (bodyH + crownH + 42), 12),
      this.materials.mechaArmorSteel
    );
    spireNeedle.position.y = bodyH + crownH + 42 + (totalH - (bodyH + crownH + 42)) * 0.5;
    markStatic(spireNeedle);
    hqGroup.add(spireNeedle);

    const spireTipBeacon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 12), devMinusBlueMat);
    spireTipBeacon.position.y = totalH;
    markStatic(spireTipBeacon);
    hqGroup.add(spireTipBeacon);

    // Helipuerto H1 en voladizo a 547 m fuera de la fachada sur (z = +84 m)
    const heliCenterZ = 84;
    const heliY = 547;

    [-14, 14].forEach((bx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 34), this.materials.darkCarbon);
      strut.position.set(bx, heliY - 8.5, 68);
      strut.rotation.x = -0.45;
      markStatic(strut);
      hqGroup.add(strut);
    });

    const heliPadDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(21, 18, 2.2, 32),
      this.materials.compoundPadDark
    );
    heliPadDeck.position.set(0, heliY, heliCenterZ);
    heliPadDeck.userData = { stageId: hqStage.id };
    markStatic(heliPadDeck);
    hqGroup.add(heliPadDeck);
    this.pickableMeshes.push(heliPadDeck);

    const heliPadRing = new THREE.Mesh(new THREE.TorusGeometry(19.5, 0.75, 10, 40), devMinusBlueMat);
    heliPadRing.rotation.x = Math.PI / 2;
    heliPadRing.position.set(0, heliY + 1.15, heliCenterZ);
    markStatic(heliPadRing);
    hqGroup.add(heliPadRing);

    // Helicóptero posado o en despegue en (0, 548.2, 84)
    if (typeof this.buildExecutiveHelicopter === 'function') {
      this.buildExecutiveHelicopter();
    }

    // Contorno de selección de la torre
    const highlightGroup = new THREE.Group();
    highlightGroup.visible = false;
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 8, bodyH + crownH + 6, towerD + 8),
      new THREE.MeshBasicMaterial({
        color: hqStage.accentHex,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.25,
        depthWrite: false
      })
    );
    shell.position.y = (bodyH + crownH) * 0.5;
    highlightGroup.add(shell);
    hqGroup.add(highlightGroup);
    this.stageHighlightGroups.set(hqStage.id, highlightGroup);

    this.scene.add(hqGroup);
    this.buildingGroups.set(hqStage.id, hqGroup);

    // Cálculo exacto de draw calls y triángulos del interior + señalización departamental
    const interiorMeshes = [
      innerCore,
      slabInst,
      ceilingLightsInst,
      transitionCoreInst,
      transitionLouverInst,
      desksInst,
      partitionsInst,
      ...deptSignMeshes
    ];
    let interiorTriangles = 0;
    interiorMeshes.forEach((m) => {
      const geoTris = m.geometry.index
        ? m.geometry.index.count / 3
        : m.geometry.attributes.position.count / 3;
      const instances = m.isInstancedMesh ? m.count : 1;
      interiorTriangles += geoTris * instances;
    });
    this.towerInteriorStats = {
      drawCalls: interiorMeshes.length,
      triangles: Math.round(interiorTriangles),
      floors: numFloors,
      transitionFloors: transFloors.length,
      bodyHeight: Number(cursorY.toFixed(2))
    };
  }

  /**
   * Genera la textura sutil pintada sobre el techo de cada hangar (legible desde la vista aérea)
   */
  createSubtleHangarRoofTexture(labelText, accentCss) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1e2532';
    ctx.fillRect(0, 0, 1024, 512);

    // Borde interior sutil
    ctx.strokeStyle = accentCss;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, 976, 464);
    ctx.globalAlpha = 1.0;

    // Texto en tono gris claro suave que contrasta de forma elegante con el techo
    const len = labelText.length;
    const fontSize = len > 20 ? 58 : len > 14 ? 72 : 84;
    ctx.font = `800 ${fontSize}px "IBM Plex Sans", "Montserrat", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
    ctx.fillText(labelText, 512, 256);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * Letrero pequeño junto a la puerta del hangar
   */
  buildSmallHangarDoorSign(group, stage, w, h, d, accentMat) {
    const signW = 34;
    const signH = 7.4;
    const frontX = -w / 2 - 0.8;
    const signY = 12.5;
    const offsetZ = d * 0.25; // junto a la puerta frontal

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, signH + 1.0, signW + 1.0),
      this.materials.darkCarbon
    );
    backing.position.set(frontX, signY, offsetZ);
    group.add(backing);

    const border = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, signH + 1.6, signW + 1.6),
      accentMat
    );
    border.position.set(frontX + 0.15, signY, offsetZ);
    group.add(border);

    const tex = this.createSignboardTexture(stage, stage.roofTitle || stage.signTitle);
    const mat = this.createEmissiveSignMaterial(tex);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), mat);
    face.rotation.y = -Math.PI / 2;
    face.position.set(frontX - 0.8, signY, offsetZ);
    face.userData = { stageId: stage.id };
    group.add(face);
    this.pickableMeshes.push(face);
  }

  /**
   * 10. LOS 4 HANGARES EN COLUMNA IZQUIERDA + CUADRÍCULA CENTRAL (OPERACIONES, ARCHIVADOR, MEMORIA, EVALS, RAG)
   */
  buildSymmetricHangarsAndCentralBuildings() {
    this.stages.forEach((stage) => {
      if (
        stage.isTower ||
        stage.isPartnerTower ||
        stage.isFactoryLab ||
        stage.isCampusFramework ||
        stage.isCicdLineStage
      ) {
        return;
      }
      this.buildSingleHangarStage(stage);
    });
  }

  /**
   * 10A. LÍNEA DE PRODUCCIÓN CI/CD AL AIRE LIBRE EN EL COSTADO ESTE DEL CAMPUS (X = +540, Z: -220 a +620)
   *      Reutiliza el módulo autónomo CicdLineBuilder con isCampusMode: true.
   */
  buildCicdProductionLine() {
    this.cicdLine = new CicdLineBuilder(this.scene, [], {
      originX: 540,
      originZ: 0,
      rotY: 0,
      isCampusMode: true
    });
    if (Array.isArray(this.cicdLine.pickableMeshes)) {
      this.pickableMeshes.push(...this.cicdLine.pickableMeshes);
    }
    this.buildingGroups.set('linea-cicd-campus', this.cicdLine.root);
  }

  playScenario(type = 'pass') {
    if (this.cicdLine && typeof this.cicdLine.playScenario === 'function') {
      this.cicdLine.playScenario(type);
    }
  }

  /**
   * Construye un hangar estándar (o con techo doble bóveda + cumbrera de vidrio si `isDoubleVault: true`)
   * Compartido entre las columnas laterales, eje central y el Campus Frameworks de IA
   */
  buildSingleHangarStage(stage, options = {}) {
    const { isDoubleVault = false } = options;

    const group = new THREE.Group();
    group.position.set(stage.position.x, stage.position.y, stage.position.z);

    // Orientación ortogonal:
    // - alignZAxis: frente hacia el Sur (+Z -> local -X rotado +Math.PI/2)
    // - Eje central (X=0): rotado -Math.PI/2
    // - Columna izq (X<0): mira al Este (+X -> Math.PI)
    // - Campus Frameworks: fila oeste (X=914) mira al Este (+X -> Math.PI) hacia la calle; fila este (X=1086) mira al Oeste (-X -> 0)
    if (stage.alignZAxis) {
      group.rotation.y = Math.PI / 2;
    } else if (stage.isCentralAxis) {
      group.rotation.y = -Math.PI / 2;
    } else if (stage.isCampusFramework) {
      group.rotation.y = stage.position.x < 1000 ? Math.PI : 0;
    } else {
      group.rotation.y = stage.position.x < 0 ? Math.PI : 0;
    }
    group.userData = { stageId: stage.id, stageData: stage };

    const { width: w, height: h, depth: d } = stage.dimensions;
    const accentMat = new THREE.MeshStandardMaterial({
      color: stage.accentHex,
      emissive: stage.accentHex,
      emissiveIntensity: 0.38,
      roughness: 0.3,
      metalness: 0.72
    });
    this.emissiveSignMaterials.push(accentMat);

    const compoundPad = new THREE.Mesh(
      new THREE.BoxGeometry(w + 10, 1.2, d + 10),
      this.materials.compoundPadDark
    );
    compoundPad.position.y = 0.85;
    compoundPad.receiveShadow = true;
    group.add(compoundPad);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(w, 1.2, d),
      this.materials.compoundPadDark
    );
    floor.position.y = 1.3;
    floor.receiveShadow = true;
    floor.userData = { stageId: stage.id };
    group.add(floor);
    this.pickableMeshes.push(floor);

    const wallTopH = isDoubleVault ? h * 0.72 : h;
    const lowerH = wallTopH * 0.50;
    const wallThick = 1.8;
    const isEvalsCutaway = stage.id === 'hangar-evals';

    // En Evals, cara Oeste (-Z local, hacia Archivador) y Sur (-X local, entrada) muestran los 2 pisos mediante vidrio
    const wallN = new THREE.Mesh(
      new THREE.BoxGeometry(w, lowerH, wallThick),
      isEvalsCutaway ? this.materials.obsidianGlass : this.materials.darkTitanium
    );
    wallN.position.set(0, 1.3 + lowerH / 2, -d / 2);
    wallN.castShadow = !isEvalsCutaway;
    wallN.userData = { stageId: stage.id };
    group.add(wallN);
    this.pickableMeshes.push(wallN);

    const wallS = new THREE.Mesh(new THREE.BoxGeometry(w, lowerH, wallThick), this.materials.darkTitanium);
    wallS.position.set(0, 1.3 + lowerH / 2, d / 2);
    wallS.castShadow = true;
    wallS.userData = { stageId: stage.id };
    group.add(wallS);
    this.pickableMeshes.push(wallS);

    const wallW = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick, lowerH, d),
      isEvalsCutaway ? this.materials.obsidianGlass : this.materials.darkTitanium
    );
    wallW.position.set(-w / 2, 1.3 + lowerH / 2, 0);
    wallW.castShadow = !isEvalsCutaway;
    wallW.userData = { stageId: stage.id };
    group.add(wallW);
    this.pickableMeshes.push(wallW);

    const wallE = new THREE.Mesh(new THREE.BoxGeometry(wallThick, lowerH, d), this.materials.darkTitanium);
    wallE.position.set(w / 2, 1.3 + lowerH / 2, 0);
    wallE.castShadow = true;
    wallE.userData = { stageId: stage.id };
    group.add(wallE);
    this.pickableMeshes.push(wallE);

    const glassH = isDoubleVault ? wallTopH - lowerH : h * 0.46;
    const glassBox = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.6, glassH, d - 0.6),
      this.materials.obsidianGlass
    );
    glassBox.position.y = 1.3 + lowerH + glassH / 2;
    glassBox.userData = { stageId: stage.id };
    group.add(glassBox);
    this.pickableMeshes.push(glassBox);

    // Franja de color fina y coherente en la fachada (alrededor de las 4 caras)
    const fineStripe = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.4, isDoubleVault ? 2.8 : 2.2, d + 1.4),
      accentMat
    );
    fineStripe.position.y = isDoubleVault ? wallTopH - 1.2 : h - 3.0;
    group.add(fineStripe);

    // Puerta frontal + letrero pequeño junto a la puerta
    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 16, 18),
      this.materials.darkCarbon
    );
    doorFrame.position.set(-w / 2 - 0.4, 9.3, -10);
    group.add(doorFrame);

    this.buildSmallHangarDoorSign(group, stage, w, h, d, accentMat);

    // Techo (plano estándar ó doble bóveda + cumbrera de vidrio)
    const roofGroup = new THREE.Group();
    const roofBaseY = isDoubleVault ? wallTopH + 1.3 : h + 1.3;
    roofGroup.position.y = roofBaseY;

    if (isDoubleVault) {
      const vaultRise = h - wallTopH; // ~16.8 m hasta llegar a 60 m
      const vaultSpanZ = (d - 10) * 0.5;
      const archShape = new THREE.Shape();
      archShape.moveTo(-vaultSpanZ * 0.5, 0);
      archShape.absarc(0, 0, vaultSpanZ * 0.5, Math.PI, 0, true);
      archShape.lineTo(vaultSpanZ * 0.5, 0);
      archShape.closePath();

      const archGeo = new THREE.ExtrudeGeometry(archShape, {
        depth: w + 2.0,
        bevelEnabled: false,
        curveSegments: 24
      });
      archGeo.rotateY(Math.PI / 2);
      archGeo.translate(-(w + 2.0) * 0.5, 0, 0);

      [-d * 0.26, d * 0.26].forEach((vz) => {
        const vaultMesh = new THREE.Mesh(archGeo, this.materials.darkTitanium);
        vaultMesh.scale.set(1, vaultRise / (vaultSpanZ * 0.5), 1);
        vaultMesh.position.set(0, 0, vz);
        vaultMesh.castShadow = true;
        vaultMesh.receiveShadow = true;
        vaultMesh.userData = { stageId: stage.id };
        roofGroup.add(vaultMesh);
        this.pickableMeshes.push(vaultMesh);
      });

      // Cumbrera central de vidrio luminoso entre ambas bóvedas
      const ridgeGlass = new THREE.Mesh(
        new THREE.BoxGeometry(w + 1.0, 5.2, 10.5),
        new THREE.MeshStandardMaterial({
          color: 0xbfe2ff,
          emissive: stage.accentHex,
          emissiveIntensity: 0.35,
          transparent: true,
          opacity: 0.72,
          roughness: 0.1,
          metalness: 0.75
        })
      );
      ridgeGlass.position.set(0, vaultRise * 0.62, 0);
      ridgeGlass.userData = { stageId: stage.id };
      roofGroup.add(ridgeGlass);
      this.pickableMeshes.push(ridgeGlass);

      // Nombre "FRAMEWORKS IA" pintado sobre un cartel plano en la cumbrera para lectura aérea
      const roofLabelTex = this.createSubtleHangarRoofTexture(
        stage.roofTitle || stage.signTitle,
        stage.color
      );
      const roofPaintMat = new THREE.MeshStandardMaterial({
        map: roofLabelTex,
        roughness: 0.55,
        metalness: 0.25
      });
      const roofBanner = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.72, d * 0.34), roofPaintMat);
      roofBanner.rotation.x = -Math.PI / 2;
      roofBanner.position.set(0, vaultRise + 0.5, 0);
      roofBanner.userData = { stageId: stage.id };
      roofGroup.add(roofBanner);
      this.pickableMeshes.push(roofBanner);
    } else {
      const roofSlab = new THREE.Mesh(
        new THREE.BoxGeometry(w + 3.0, 2.4, d + 3.0),
        this.materials.darkTitanium
      );
      roofSlab.castShadow = true;
      roofSlab.receiveShadow = true;
      roofSlab.userData = { stageId: stage.id };
      roofGroup.add(roofSlab);
      this.pickableMeshes.push(roofSlab);

      const roofLabelTex = this.createSubtleHangarRoofTexture(
        stage.roofTitle || stage.signTitle,
        stage.color
      );
      const roofPaintMat = new THREE.MeshStandardMaterial({
        map: roofLabelTex,
        roughness: 0.65,
        metalness: 0.2
      });
      const roofPaintPlane = new THREE.Mesh(new THREE.PlaneGeometry(w - 4, d - 4), roofPaintMat);
      roofPaintPlane.rotation.x = -Math.PI / 2;
      if (stage.alignZAxis) {
        roofPaintPlane.rotation.z = -Math.PI / 2;
      } else if (stage.isCentralAxis) {
        roofPaintPlane.rotation.z = Math.PI / 2;
      } else if (stage.isCampusFramework) {
        roofPaintPlane.rotation.z = stage.position.x < 1000 ? Math.PI : 0;
      } else if (stage.position.x < 0) {
        roofPaintPlane.rotation.z = Math.PI;
      }
      roofPaintPlane.position.y = 1.25;
      roofPaintPlane.userData = { stageId: stage.id };
      roofGroup.add(roofPaintPlane);
      this.pickableMeshes.push(roofPaintPlane);
    }

    group.add(roofGroup);
    this.roofMeshes.set(stage.id, {
      group: roofGroup,
      closedY: roofBaseY,
      openY: roofBaseY + 62
    });

    if (stage.id !== 'hangar-evals') {
      this.buildInteriorFlowScreen(group, stage, w, wallTopH, d, accentMat);
    }
    this.buildHangarInteriorMachinery4(group, stage, accentMat);

    // Naves menores de herramientas (si aplican)
    if (Array.isArray(stage.minorNavesRow) && stage.minorNavesRow.length > 0) {
      if (stage.isCentralAxis) {
        this.buildRepoMinorNavesAroundControlCenter(stage, accentMat);
      } else {
        this.buildExteriorClusterMinorNaves(group, stage, w, accentMat);
      }
    }

    // Contorno de selección
    const highlightGroup = new THREE.Group();
    highlightGroup.visible = false;
    const shellMat = new THREE.MeshBasicMaterial({
      color: stage.accentHex,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: stage.accentHex });
    const silhouetteShell = new THREE.Mesh(
      new THREE.BoxGeometry(w + 7.5, h + 6.5, d + 7.5),
      shellMat
    );
    silhouetteShell.position.set(0, 1.3 + (h + 2.5) / 2, 0);
    highlightGroup.add(silhouetteShell);

    const silhouetteEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 5.0, h + 4.8, d + 5.0)),
      edgeMat
    );
    silhouetteEdges.position.set(0, 1.3 + (h + 2.5) / 2, 0);
    highlightGroup.add(silhouetteEdges);

    group.add(highlightGroup);
    this.stageHighlightGroups.set(stage.id, highlightGroup);

    this.scene.add(group);
    this.buildingGroups.set(stage.id, group);
  }

  /**
   * Agrupa las naves menores de un hangar en su lado exterior (local +X),
   * dentro del corredor de 74 m entre el hangar (±414 m) y la franja verde (±488 m),
   * respetando el ancho Z del hangar (81.84 m) para dejar los pasillos de 73 m intactos.
   */
  buildExteriorClusterMinorNaves(parentGroup, stage, w, accentMat) {
    const tools = stage.minorNavesRow;
    const count = tools.length;

    if (count <= 3) {
      const spacingZ = 26;
      const xPos = w * 0.5 + 39; // world |X| = 343.2 + 66 + 39 = 448.2 m (< 488.6 franja verde)
      tools.forEach((tool, idx) => {
        const zOff = (idx - (count - 1) / 2) * spacingZ;
        const isPrimary = tool.isPrimary === true;
        this.buildMinorNaveStructure(
          parentGroup,
          stage,
          {
            width: isPrimary ? 24 : 20,
            height: isPrimary ? 24 : 19,
            depth: isPrimary ? 22 : 19,
            localX: xPos,
            localZ: zOff,
            signTitle: tool.signTitle || tool.name
          },
          accentMat,
          true
        );
      });
    } else {
      // 4 o 5 naves en 2 columnas compactas dentro de localX [w/2+24, w/2+54]
      const col1 = tools.slice(0, Math.ceil(count / 2));
      const col2 = tools.slice(Math.ceil(count / 2));

      const placeCol = (items, lx) => {
        const stepZ = items.length >= 3 ? 25 : 34;
        items.forEach((tool, idx) => {
          const zOff = (idx - (items.length - 1) / 2) * stepZ;
          const isPrimary = tool.isPrimary === true;
          this.buildMinorNaveStructure(
            parentGroup,
            stage,
            {
              width: isPrimary ? 20 : 18,
              height: isPrimary ? 23 : 19,
              depth: isPrimary ? 21 : 19,
              localX: lx,
              localZ: zOff,
              signTitle: tool.signTitle || tool.name
            },
            accentMat,
            true
          );
        });
      };

      placeCol(col1, w * 0.5 + 25); // world |X| = 434.2 m
      placeCol(col2, w * 0.5 + 53); // world |X| = 462.2 m (borde a 472 < 488.6 m)
    }
  }

  /**
   * Las 3 naves de herramientas del antiguo hangar 01 Repositorio (GitHub, GitLab, Bitbucket)
   * rodean al Centro de Operaciones (0, +415) en su isla central
   */
  buildRepoMinorNavesAroundControlCenter(stage, accentMat) {
    const repoWrap = new THREE.Group();
    repoWrap.position.set(-CENTRAL_QUAD_X, 0, OPERACIONES_Z);

    // En fila ordenada al lado exterior oeste de Operaciones para dejar la avenida central despejada
    const specs = [
      { tool: stage.minorNavesRow[0], x: -72, z: -32, w: 20, h: 20, d: 22 }, // GitLab
      { tool: stage.minorNavesRow[1], x: -74, z: 0, w: 24, h: 24, d: 22 },   // GitHub (principal)
      { tool: stage.minorNavesRow[2], x: -72, z: 32, w: 20, h: 20, d: 22 }   // Bitbucket
    ];

    specs.forEach(({ tool, x, z, w, h, d }) => {
      if (!tool) return;
      const nave = this.buildMinorNaveStructure(
        repoWrap,
        stage,
        { width: w, height: h, depth: d, localX: x, localZ: z, signTitle: tool.signTitle || tool.name },
        accentMat,
        true
      );
      nave.rotation.y = Math.PI / 2; // letrero mira al sur (+Z)
    });

    this.scene.add(repoWrap);
  }

  /**
   * 10B. CAMPUS PROPIO "FRAMEWORKS DE IA" JUNTO A BINANCE (X: +590..+1145, Z: +385..+675)
   *      - Losa de tono propio (#1e2438), seto verde bajo perimetral y pórtico "FRAMEWORKS DE IA"
   *      - Hangar principal "FRAMEWORKS IA" (156 × 98 × 60 m) con techo doble bóveda + cumbrera de vidrio
   *      - 4 hangares normales solo texto (132 × 81.84 × 46 m): LangChain, LangGraph, LangSmith, Langfuse
   */
  buildFrameworksIACampus() {
    const { xMin, xMax, zMin, zMax } = FRAMEWORKS_CAMPUS_BOUNDS;
    const w = xMax - xMin;
    const d = zMax - zMin;
    const cx = (xMin + xMax) * 0.5;
    const cz = (zMin + zMax) * 0.5;

    const campusGroup = new THREE.Group();

    // Suelo diferenciado del campus (pizarra azul-violeta sutil)
    const campusPad = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.55, d),
      new THREE.MeshStandardMaterial({ color: 0x1e2438, roughness: 0.78, metalness: 0.18 })
    );
    campusPad.position.set(cx, 0.275, cz);
    campusPad.receiveShadow = true;
    campusGroup.add(campusPad);

    // Bordillo y seto verde bajo perimetral
    const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2f6f36, roughness: 0.85 });
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0x8e7cc3,
      emissive: 0x8e7cc3,
      emissiveIntensity: 0.28,
      roughness: 0.35,
      metalness: 0.65
    });
    this.emissiveSignMaterials.push(curbMat);

    // Bordes continuos: Norte (-40), Este (1180), Oeste (820)
    [
      { x: cx, z: zMin, bw: w, bd: 3.2 },
      { x: xMax, z: cz, bw: 3.2, bd: d },
      { x: xMin, z: cz, bw: 3.2, bd: d }
    ].forEach((b) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(b.bw, 0.85, b.bd * 0.65), curbMat);
      curb.position.set(b.x, 0.45, b.z);
      campusGroup.add(curb);

      const hedge = new THREE.Mesh(new THREE.BoxGeometry(b.bw, 2.2, b.bd), hedgeMat);
      hedge.position.set(b.x, 1.35, b.z);
      hedge.castShadow = true;
      campusGroup.add(hedge);
    });

    // Borde Sur (z = 400) dividido en dos alas para dejar la calle central de 40 m (x = 980..1020)
    const southWingWestW = 980 - xMin; // 160 m
    const southWingEastW = xMax - 1020; // 160 m
    [
      { x: xMin + southWingWestW * 0.5, bw: southWingWestW },
      { x: 1020 + southWingEastW * 0.5, bw: southWingEastW }
    ].forEach((seg) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(seg.bw, 0.85, 2.1), curbMat);
      curb.position.set(seg.x, 0.45, zMax);
      campusGroup.add(curb);

      const hedge = new THREE.Mesh(new THREE.BoxGeometry(seg.bw, 2.2, 3.2), hedgeMat);
      hedge.position.set(seg.x, 1.35, zMax);
      hedge.castShadow = true;
      campusGroup.add(hedge);
    });

    // Calle central de 40 m de ancho en X = 1000, desde la entrada sur (z = 400) hasta el hangar principal (z = 89)
    const streetLen = zMax - 89; // 311 m
    const streetCenterZ = (zMax + 89) * 0.5;
    const campusAisle = new THREE.Mesh(
      new THREE.BoxGeometry(40, 0.65, streetLen),
      this.materials.serviceRoad
    );
    campusAisle.position.set(1000, 0.35, streetCenterZ);
    campusAisle.receiveShadow = true;
    campusGroup.add(campusAisle);

    // Calles transversales peatonales hacia las filas 1 (z = 180) y 2 (z = 320)
    [180, 320].forEach((crossZ) => {
      const crossWalk = new THREE.Mesh(
        new THREE.BoxGeometry(w - 40, 0.62, 18),
        this.materials.serviceRoad
      );
      crossWalk.position.set(cx, 0.33, crossZ);
      crossWalk.receiveShadow = true;
      campusGroup.add(crossWalk);
    });

    // Pórtico de entrada monumental al sur del bulevar central (1000, 0, 400)
    const gateGroup = new THREE.Group();
    gateGroup.position.set(1000, 0, zMax);
    [-22, 22].forEach((px) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(4.2, 25, 4.2), this.materials.darkCarbon);
      pylon.position.set(px, 12.5, 0);
      pylon.castShadow = true;
      gateGroup.add(pylon);
    });
    const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(50, 8.8, 4.6), this.materials.darkTitanium);
    gateBeam.position.set(0, 23, 0);
    gateBeam.castShadow = true;
    gateGroup.add(gateBeam);

    const gateTex = this.createMonumentalWordSignTexture(
      'FRAMEWORKS DE IA',
      'CAMPUS DE ORQUESTACIÓN · TRAZAS · RAG',
      '#8e7cc3'
    );
    const gateMat = this.createEmissiveSignMaterial(gateTex);
    const gateSouthFace = new THREE.Mesh(new THREE.PlaneGeometry(46, 8.0), gateMat);
    gateSouthFace.position.set(0, 23, 2.5);
    gateGroup.add(gateSouthFace);

    const gateNorthFace = new THREE.Mesh(new THREE.PlaneGeometry(46, 8.0), gateMat);
    gateNorthFace.rotation.y = Math.PI;
    gateNorthFace.position.set(0, 23, -2.5);
    gateGroup.add(gateNorthFace);

    campusGroup.add(gateGroup);
    this.scene.add(campusGroup);

    // Hangar principal "FRAMEWORKS IA" (156 × 98 × 60 m, techo doble bóveda + vidrio)
    const mainStage = this.stages.find((s) => s.id === 'campus-frameworks-main');
    if (mainStage) {
      this.buildSingleHangarStage(mainStage, { isDoubleVault: true });
    }

    // 4 hangares propios de tamaño normal (132 × 81.84 × 46 m), solo texto
    ['campus-langchain', 'campus-langgraph', 'campus-langsmith', 'campus-langfuse'].forEach((id) => {
      const st = this.stages.find((s) => s.id === id);
      if (st) this.buildSingleHangarStage(st);
    });
  }

  /**
   * Maquinaria interior de los hangares
   */
  buildHangarInteriorMachinery4(group, stage, accentMat) {
    if (stage.id === 'campus-frameworks-main') {
      // Bloque RAG & Vectores (racks luminosos de embeddings HNSW)
      for (let rx = -46; rx <= -12; rx += 17) {
        const vecRack = new THREE.Mesh(
          new THREE.BoxGeometry(8, 22, 26),
          this.materials.darkCarbon
        );
        vecRack.position.set(rx, 12.3, -12);
        group.add(vecRack);

        const vecGlow = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.2, 26.5), accentMat);
        vecGlow.position.set(rx, 21, -12);
        group.add(vecGlow);
      }

      // Núcleo de Observabilidad y trazas del campus en el ala derecha interior
      const obsDesk = new THREE.Mesh(
        new THREE.CylinderGeometry(14, 16, 4.5, 16),
        this.materials.darkCarbon
      );
      obsDesk.position.set(32, 3.6, 8);
      group.add(obsDesk);

      const obsRing = new THREE.Mesh(new THREE.TorusGeometry(13, 1.0, 12, 32), accentMat);
      obsRing.rotation.x = Math.PI / 2;
      obsRing.position.set(32, 16, 8);
      group.add(obsRing);
      this.animatedObjects.push({ type: 'rotate-y', mesh: obsRing, speed: 0.9 });
      return;
    }

    if (stage.id === 'bodega-harness') {
      for (let gx = -38; gx <= 38; gx += 38) {
        const reactorCore = new THREE.Mesh(
          new THREE.CylinderGeometry(7.5, 9.5, 30, 24),
          this.materials.darkCarbon
        );
        reactorCore.position.set(gx, 17, 0);
        group.add(reactorCore);

        const gyroRing = new THREE.Mesh(
          new THREE.TorusGeometry(11.0, 1.0, 14, 32),
          accentMat
        );
        gyroRing.position.set(gx, 20, 0);
        group.add(gyroRing);
        this.animatedObjects.push({ type: 'rotate-xyz', mesh: gyroRing, speed: 1.3 });
      }
      return;
    }

    if (stage.id === 'hangar-operaciones') {
      const consoleDesk = new THREE.Mesh(
        new THREE.CylinderGeometry(20, 22, 5, 16),
        this.materials.darkCarbon
      );
      consoleDesk.position.set(0, 4, 0);
      group.add(consoleDesk);
      const holoRing = new THREE.Mesh(
        new THREE.TorusGeometry(18, 1.2, 12, 32),
        accentMat
      );
      holoRing.rotation.x = Math.PI / 2;
      holoRing.position.set(0, 16, 0);
      group.add(holoRing);
      this.animatedObjects.push({ type: 'rotate-y', mesh: holoRing, speed: 0.8 });
      return;
    }

    if (stage.id === 'hangar-archivador') {
      this.buildArchivadorInterior4(group, stage, accentMat);
      return;
    }

    if (stage.id === 'hangar-memoria') {
      this.buildMemoriaInterior4(group, stage, accentMat);
      return;
    }

    if (stage.id === 'hangar-evals') {
      this.buildEvalsInterior4(group, stage, accentMat);
      return;
    }

    if (stage.id === 'hangar-rag') {
      this.buildRagInterior4(group, stage, accentMat);
      return;
    }

    this.buildHighContrastMachinery(group, stage, accentMat);
  }

  /**
   * Conductos discretos en el suelo que conectan:
   * - Archivador General (-145, +270) <-> Memoria (+145, +270)
   * - Memoria (+145, +270) -> Evals (+145, +475)
   * - RAG (+145, +665) <-> Memoria (+145, +270) (borde este) y RAG <-> Archivador (-145, +270)
   */
  buildMemoryAndEvalsConduits() {
    // Punteros: línea recta en la fila Norte desde Archivador (-145, +270) hasta Memoria (+145, +270)
    const startX = -CENTRAL_QUAD_X + 46;
    const endX = CENTRAL_QUAD_X - 46;
    const pointerConduit = new THREE.Mesh(
      new THREE.BoxGeometry(endX - startX, 0.34, 3.2),
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        transparent: true,
        opacity: 0.48
      })
    );
    pointerConduit.position.set(0, 0.48, ARCHIVADOR_Z);
    this.scene.add(pointerConduit);

    // Trazas: línea recta en el lado Este desde Memoria (+145, +270) hasta Evals (+145, +475)
    const traceStartZ = MEMORIA_Z + 66;
    const traceEndZ = EVALS_Z - 66;
    const traceLink = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.34, traceEndZ - traceStartZ),
      new THREE.MeshBasicMaterial({
        color: 0xf472b6,
        transparent: true,
        opacity: 0.52
      })
    );
    traceLink.position.set(CENTRAL_QUAD_X, 0.48, (traceStartZ + traceEndZ) * 0.5);
    this.scene.add(traceLink);

    // RAG <-> Memoria: conducto lateral discreto en X = +204 (evita cruzar dentro de Evals) -> 1 InstancedMesh
    const ragMemMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.5
    });
    const ragMemUnit = new THREE.BoxGeometry(1, 0.34, 1);
    const ragMemInst = new THREE.InstancedMesh(ragMemUnit, ragMemMat, 3);
    const dummy = new THREE.Object3D();
    const zMemHook = MEMORIA_Z + 18;
    const zRagHook = RAG_Z - 20;
    const bypassX = CENTRAL_QUAD_X + 59; // +204 m
    const wallEdgeX = CENTRAL_QUAD_X + 41; // +186 m
    const segs = [
      { x: (wallEdgeX + bypassX) * 0.5, z: zMemHook, sx: bypassX - wallEdgeX, sz: 2.8 },
      { x: bypassX, z: (zMemHook + zRagHook) * 0.5, sx: 2.8, sz: zRagHook - zMemHook },
      { x: (wallEdgeX + bypassX) * 0.5, z: zRagHook, sx: bypassX - wallEdgeX, sz: 2.8 }
    ];
    segs.forEach((s, i) => {
      dummy.position.set(s.x, 0.48, s.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(s.sx, 1, s.sz);
      dummy.updateMatrix();
      ragMemInst.setMatrixAt(i, dummy.matrix);
    });
    ragMemInst.instanceMatrix.needsUpdate = true;
    this.scene.add(ragMemInst);

    // RAG <-> Archivador: línea suave diagonal desde esquina NO de RAG (+104, +602) hasta SE de Archivador (-104, +336)
    const pStart = new THREE.Vector3(CENTRAL_QUAD_X - 41, 0.46, RAG_Z - 63);
    const pEnd = new THREE.Vector3(-CENTRAL_QUAD_X + 41, 0.46, ARCHIVADOR_Z + 63);
    const dx = pEnd.x - pStart.x;
    const dz = pEnd.z - pStart.z;
    const diagLen = Math.hypot(dx, dz);
    const ragArchConduit = new THREE.Mesh(
      new THREE.BoxGeometry(diagLen, 0.3, 2.4),
      new THREE.MeshBasicMaterial({
        color: 0x818cf8,
        transparent: true,
        opacity: 0.36
      })
    );
    ragArchConduit.position.set((pStart.x + pEnd.x) * 0.5, 0.46, (pStart.z + pEnd.z) * 0.5);
    ragArchConduit.rotation.y = -Math.atan2(dz, dx);
    this.scene.add(ragArchConduit);
  }

  /**
   * Registra un monitor CanvasTexture optimizado con redibujado bajo demanda (8-10 Hz y solo visible)
   */
  addDynamicMonitorScreen(parentGroup, stage, spec, drawFn) {
    const canvas = document.createElement('canvas');
    canvas.width = spec.cw || 512;
    canvas.height = spec.ch || 346;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, this.maxAnisotropy || 4);

    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.w, spec.h), mat);
    mesh.position.set(spec.x, spec.y, spec.z);
    mesh.rotation.y = spec.rotY;
    mesh.translateZ(0.65);
    mesh.userData = { stageId: stage.id };
    parentGroup.add(mesh);
    this.pickableMeshes.push(mesh);

    this.dynamicCanvasMonitors.push({
      stageId: stage.id,
      worldCenter: new THREE.Vector3(stage.position.x, 22, stage.position.z),
      radius: 78,
      canvas,
      ctx,
      tex,
      drawFn
    });
  }

  /**
   * Interior del hangar Archivador General:
   * - Dos monitores grandes en canvas (Métricas & Jerarquía / Últimos Entregables y Estados)
   * - Consola de comando central interactiva y racks de almacenamiento instanciados
   * - Al seleccionar cualquier monitor se abre el panel 2D completo de consulta
   */
  buildArchivadorInterior4(group, stage, accentMat) {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const specs = [
      {
        idx: 0,
        kind: 'metrics',
        x: -14.5,
        y: 14.5,
        z: -18.0,
        w: 24,
        h: 14.5,
        rotY: 0.10,
        cw: 768,
        ch: 480,
        userData: { isArchivadorMonitor: true }
      },
      {
        idx: 1,
        kind: 'files',
        x: 14.5,
        y: 14.5,
        z: -18.0,
        w: 24,
        h: 14.5,
        rotY: -0.10,
        cw: 768,
        ch: 480,
        userData: { isArchivadorMonitor: true }
      }
    ];

    // 1. Espaldar y marcos instanciados de las dos pantallas (cero draw calls sueltos)
    const backingInst = new THREE.InstancedMesh(unitBox, this.materials.darkCarbon, specs.length);
    const frameInst = new THREE.InstancedMesh(unitBox, accentMat, specs.length);
    const dummy = new THREE.Object3D();

    specs.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.scale.set(s.w + 1.6, s.h + 1.6, 1.0);
      dummy.updateMatrix();
      backingInst.setMatrixAt(i, dummy.matrix);

      dummy.scale.set(s.w + 2.4, s.h + 2.4, 0.45);
      dummy.updateMatrix();
      frameInst.setMatrixAt(i, dummy.matrix);
    });
    backingInst.instanceMatrix.needsUpdate = true;
    frameInst.instanceMatrix.needsUpdate = true;
    group.add(backingInst);
    group.add(frameInst);

    // 2. Consola de comando central interactiva en planta baja
    const consoleTable = new THREE.Mesh(
      new THREE.BoxGeometry(32, 2.2, 7.5),
      this.materials.darkCarbon
    );
    consoleTable.position.set(0, 1.8, -4);
    consoleTable.userData = { isArchivadorMonitor: true, stageId: stage.id };
    group.add(consoleTable);
    this.pickableMeshes.push(consoleTable);

    const consoleTop = new THREE.Mesh(
      new THREE.BoxGeometry(31, 0.35, 7.0),
      this.materials.obsidianGlass
    );
    consoleTop.position.set(0, 2.95, -4);
    group.add(consoleTop);

    // Disco holográfico sutil de acento en el suelo de la consola
    const holoRing = new THREE.Mesh(
      new THREE.RingGeometry(8, 9.4, 32),
      new THREE.MeshBasicMaterial({ color: 0xd4a359, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
    );
    holoRing.rotation.x = -Math.PI / 2;
    holoRing.position.set(0, 0.08, -4);
    group.add(holoRing);

    // 3. Racks laterales de archivo documental instanciados (10 gabinetes a los lados)
    const rackSpots = [
      [-30, -22], [-30, -10], [-30, 2], [-30, 14], [-30, 26],
      [30, -22], [30, -10], [30, 2], [30, 14], [30, 26]
    ];
    const rackInst = new THREE.InstancedMesh(unitBox, this.materials.darkTitanium, rackSpots.length);
    const rackCapInst = new THREE.InstancedMesh(unitBox, accentMat, rackSpots.length);

    rackSpots.forEach(([rx, rz], i) => {
      dummy.position.set(rx, 11, rz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(7.5, 20, 6.5);
      dummy.updateMatrix();
      rackInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(rx, 21.5, rz);
      dummy.scale.set(8.0, 1.2, 7.0);
      dummy.updateMatrix();
      rackCapInst.setMatrixAt(i, dummy.matrix);
    });
    rackInst.instanceMatrix.needsUpdate = true;
    rackCapInst.instanceMatrix.needsUpdate = true;
    group.add(rackInst);
    group.add(rackCapInst);

    // 4. Monitores dinámicos en canvas (redibujo 8-10 fps dentro del frustum)
    const repo = getArchivadorRepository();
    repo.load(); // asegura disparo de carga

    specs.forEach((s) => {
      this.addDynamicMonitorScreen(group, stage, s, (ctx, wPx, hPx, elapsedSec) => {
        const payload = repo.lastResult?.data;
        const isExample = repo.lastResult?.isExample ?? true;
        if (s.kind === 'metrics') {
          this.drawArchivadorMetricsCanvas(ctx, wPx, hPx, payload, isExample, elapsedSec);
        } else {
          this.drawArchivadorLatestFilesCanvas(ctx, wPx, hPx, payload, isExample, elapsedSec);
        }
      });
    });
  }

  drawArchivadorMetricsCanvas(ctx, w, h, data, isExample, elapsedSec) {
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    // Barra superior dorada institucional
    ctx.fillStyle = '#d4a359';
    ctx.fillRect(0, 0, w, 6);

    // Cabecera oscura
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 6, w, 66);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 24px "Space Grotesk", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARCHIVADOR GENERAL · MÉTRICAS', 22, 32);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px "IBM Plex Sans", sans-serif';
    ctx.fillText('Resumen de entregables, corridas y peso acumulado', 22, 56);

    // Badge derecha (ejemplo / real)
    const badgeText = isExample ? 'DATOS DE EJEMPLO' : 'TRAZA REAL EN VIVO';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    const badgeW = ctx.measureText(badgeText).width + 24;
    ctx.fillStyle = isExample ? 'rgba(245, 158, 11, 0.2)' : 'rgba(34, 197, 94, 0.2)';
    ctx.strokeStyle = isExample ? '#f59e0b' : '#22c55e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(w - badgeW - 20, 22, badgeW, 28, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isExample ? '#fbbf24' : '#4ade80';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, w - badgeW / 2 - 20, 36);

    const r = data?.resumen || {};

    // 4 tarjetas de KPIs
    const kpis = [
      { label: 'HOY (ENTREGABLES)', val: r.hoy ?? 0, color: '#f8fafc', sub: 'Modificados hoy' },
      { label: 'ESPERAN VISTO BUENO', val: r.esperan_aprobacion ?? 0, color: '#fbbf24', sub: 'Requiere atención' },
      { label: 'CON PROBLEMA', val: r.con_problema ?? 0, color: '#f87171', sub: 'Rechazo o error' },
      { label: 'PESO TOTAL', val: formatArchivadorBytes(r.bytes ?? 0), color: '#34d399', sub: `${r.archivos ?? 0} archivos` }
    ];

    const kw = (w - 44 - 36) / 4;
    kpis.forEach((kpi, idx) => {
      const kx = 22 + idx * (kw + 12);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(kx, 84, kw, 88, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(kpi.label, kx + 12, 104);

      ctx.fillStyle = kpi.color;
      ctx.font = '800 24px "Space Grotesk", sans-serif';
      ctx.fillText(String(kpi.val), kx + 12, 134);

      ctx.fillStyle = '#64748b';
      ctx.font = '500 11px "IBM Plex Sans", sans-serif';
      ctx.fillText(kpi.sub, kx + 12, 156);
    });

    // Sección de desglose por Jerarquía / Árbol
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.beginPath();
    ctx.roundRect(22, 184, w - 44, 236, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d4a359';
    ctx.font = '700 13px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('JERARQUÍA DOCUMENTAL (EDIFICIO → OFICINA)', 38, 208);

    const arbol = data?.arbol || [];
    let curY = 236;
    if (arbol.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '500 13px "IBM Plex Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Todavía no hay corridas guardadas', w * 0.5, 300);
    } else {
      arbol.slice(0, 4).forEach((edif) => {
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 13px "IBM Plex Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`🏢 ${edif.nombre}`, 40, curY);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 12px "IBM Plex Mono", monospace';
        ctx.fillText(`${edif.archivos} docs`, 230, curY);

        // Oficinas hijas
        const hijos = edif.hijos || [];
        hijos.slice(0, 2).forEach((ofic, oIdx) => {
          const ox = 330 + oIdx * 190;
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '500 12px "IBM Plex Sans", sans-serif';
          ctx.fillText(`› ${ofic.nombre}`, ox, curY);

          const stColor = GRUPO_ESTADO_COLOR[ofic.grupo_estado] || '#94a3b8';
          ctx.fillStyle = stColor;
          ctx.beginPath();
          ctx.arc(ox + 160, curY - 3, 4, 0, Math.PI * 2);
          ctx.fill();
        });

        curY += 36;
      });
    }

    // Franja inferior interactiva
    const pulse = 0.65 + Math.sin(elapsedSec * 4.0) * 0.35;
    ctx.fillStyle = `rgba(212, 163, 89, ${0.12 * pulse})`;
    ctx.fillRect(0, h - 44, w, 44);
    ctx.fillStyle = '#d4a359';
    ctx.font = '700 13px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ SELECCIONA EL MONITOR PARA ABRIR EL PANEL 2D COMPLETO', w * 0.5, h - 22);
  }

  drawArchivadorLatestFilesCanvas(ctx, w, h, data, isExample, elapsedSec) {
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    // Barra superior cyan
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 0, w, 6);

    // Cabecera oscura
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 6, w, 66);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 24px "Space Grotesk", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('ÚLTIMOS ENTREGABLES REGISTRADOS', 22, 32);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px "IBM Plex Sans", sans-serif';
    ctx.fillText('Ordenados cronológicamente · Solo lectura', 22, 56);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    const totalFiles = data?.archivos?.length ?? 0;
    ctx.fillText(`${totalFiles} archivos cargados`, w - 24, 40);

    // Tabla de últimos 5 entregables
    const files = (data?.archivos || []).filter((f) => f.clase === 'entregable').slice(0, 5);

    // Encabezado de columnas
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(22, 84, w - 44, 30);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HORA', 34, 100);
    ctx.fillText('OFICINA', 120, 100);
    ctx.fillText('AGENTE', 250, 100);
    ctx.fillText('DOCUMENTO', 390, 100);
    ctx.fillText('ESTADO', 610, 100);

    if (files.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '500 14px "IBM Plex Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Todavía no hay corridas guardadas', w * 0.5, 250);
    } else {
      files.forEach((f, idx) => {
        const fy = 124 + idx * 56;
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(15, 23, 42, 0.7)' : 'rgba(11, 18, 32, 0.7)';
        ctx.fillRect(22, fy - 6, w - 44, 52);

        // Hora
        const d = new Date(f.modificado);
        const timeStr = !isNaN(d.getTime())
          ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
          : '—';
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(timeStr, 34, fy + 20);

        // Oficina
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 12px "IBM Plex Sans", sans-serif';
        ctx.fillText(f.oficina, 120, fy + 20);

        // Agente
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 12px "IBM Plex Sans", sans-serif';
        ctx.fillText(f.agente, 250, fy + 20);

        // Documento
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 13px "IBM Plex Mono", monospace';
        const docName = f.nombre.length > 24 ? f.nombre.slice(0, 22) + '…' : f.nombre;
        ctx.fillText(docName, 390, fy + 20);

        // Estado con píldora coloreada
        const est = ARCHIVADOR_ESTADOS_MAP[f.estado] || {
          nombre: f.estado,
          hex: '#94a3b8',
          badgeBg: 'rgba(148, 163, 184, 0.16)'
        };
        const estW = ctx.measureText(est.nombre).width + 20;
        ctx.fillStyle = est.badgeBg;
        ctx.strokeStyle = est.hex;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(606, fy + 6, Math.min(134, estW), 26, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = est.hex;
        ctx.font = '600 10.5px "IBM Plex Sans", sans-serif';
        ctx.fillText(est.nombre.length > 18 ? est.nombre.slice(0, 16) + '…' : est.nombre, 616, fy + 20);
      });
    }

    // Banner inferior
    ctx.fillStyle = 'rgba(14, 165, 233, 0.15)';
    ctx.fillRect(0, h - 44, w, 44);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 13px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔍 BÚSQUEDA · FILTROS AVANZADOS · COPIAR RUTA · ACCESO A TABLERO', w * 0.5, h - 22);
  }

  /**
   * Interior del hangar Memoria: 3 monitores grandes en U (Semantic, Episodic, Procedural)
   * y pilares de índice instanciados (cero sombras dinámicas adicionales).
   */
  buildMemoriaInterior4(group, stage, accentMat) {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const specs = [
      { idx: 0, x: 10, y: 11.5, z: -20, w: 18, h: 12.5, rotY: -Math.PI / 2 + 0.20 },
      { idx: 1, x: 18, y: 11.5, z: 0, w: 19, h: 12.5, rotY: -Math.PI / 2 },
      { idx: 2, x: 10, y: 11.5, z: 20, w: 18, h: 12.5, rotY: -Math.PI / 2 - 0.20 }
    ];

    const backingInst = new THREE.InstancedMesh(unitBox, this.materials.darkCarbon, specs.length);
    const frameInst = new THREE.InstancedMesh(unitBox, accentMat, specs.length);
    const dummy = new THREE.Object3D();

    specs.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.scale.set(s.w + 1.6, s.h + 1.6, 1.0);
      dummy.updateMatrix();
      backingInst.setMatrixAt(i, dummy.matrix);

      dummy.scale.set(s.w + 2.4, s.h + 2.4, 0.55);
      dummy.updateMatrix();
      frameInst.setMatrixAt(i, dummy.matrix);
    });
    backingInst.instanceMatrix.needsUpdate = true;
    frameInst.instanceMatrix.needsUpdate = true;
    group.add(backingInst);
    group.add(frameInst);

    // 6 pilares de índice / punteros instanciados (1 draw call)
    const pillarInst = new THREE.InstancedMesh(unitBox, this.materials.darkTitanium, 6);
    const pillarSpots = [
      [-14, -24],
      [-14, -10],
      [-14, 10],
      [-14, 24],
      [-28, -14],
      [-28, 14]
    ];
    pillarSpots.forEach(([px, pz], i) => {
      dummy.position.set(px, 5.2, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(3.4, 6.8, 3.4);
      dummy.updateMatrix();
      pillarInst.setMatrixAt(i, dummy.matrix);
    });
    pillarInst.instanceMatrix.needsUpdate = true;
    group.add(pillarInst);

    const ds = getConcept4MemoryEvalsDataSource();
    specs.forEach((s) => {
      this.addDynamicMonitorScreen(group, stage, s, (ctx, wPx, hPx, elapsedSec) => {
        const monitors = ds.getMemoryMonitors(elapsedSec);
        const info = monitors[s.idx];
        this.drawMemoryMonitorCanvas(ctx, wPx, hPx, info, elapsedSec);
      });
    });
  }

  /**
   * Interior del hangar Evals (2 pisos visibles):
   * - Planta baja: Piso General (monitor grande + barras de ejemplo)
   * - Entrepiso de vidrio semitransparente: Piso Independiente (selector + panel del elegido)
   */
  buildEvalsInterior4(group, stage, accentMat) {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);

    // Entrepiso superior translúcido (y = 19.5 m)
    const mezzanineGlassMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0xf472b6,
      emissiveIntensity: 0.08,
      transparent: true,
      opacity: 0.44,
      roughness: 0.18,
      metalness: 0.6
    });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(46, 0.9, 70), mezzanineGlassMat);
    slab.position.set(22, 19.5, 0);
    slab.userData = { stageId: stage.id };
    group.add(slab);

    const mezzanineRim = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 70), accentMat);
    mezzanineRim.position.set(-1.2, 19.6, 0);
    group.add(mezzanineRim);

    // 6 columnas estructurales del entrepiso (InstancedMesh -> 1 draw call)
    const colsInst = new THREE.InstancedMesh(unitBox, this.materials.darkCarbon, 6);
    const dummy = new THREE.Object3D();
    const colCoords = [
      [1, -31],
      [1, 0],
      [1, 31],
      [43, -31],
      [43, 0],
      [43, 31]
    ];
    colCoords.forEach(([cx, cz], i) => {
      dummy.position.set(cx, 10.6, cz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1.8, 17.6, 1.8);
      dummy.updateMatrix();
      colsInst.setMatrixAt(i, dummy.matrix);
    });
    colsInst.instanceMatrix.needsUpdate = true;
    group.add(colsInst);

    // 4 barras verticales decorativas en planta baja (InstancedMesh -> 1 draw call)
    const barInst = new THREE.InstancedMesh(unitBox, accentMat, 4);
    const barHeights = [7.2, 9.4, 6.4, 10.2];
    barHeights.forEach((bh, i) => {
      dummy.position.set(-12, 1.9 + bh * 0.5, 13 + i * 5.2);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(2.4, bh, 2.4);
      dummy.updateMatrix();
      barInst.setMatrixAt(i, dummy.matrix);
    });
    barInst.instanceMatrix.needsUpdate = true;
    group.add(barInst);

    // 3 monitores: [0] Piso General (PB), [1] Piso Independiente Selector (P2), [2] Piso Indep. Indicadores (P2)
    const screenSpecs = [
      { kind: 'general', x: -10, y: 10.2, z: -9, w: 25, h: 14.0, rotY: -Math.PI / 2 + 0.14 },
      { kind: 'selector', x: 25, y: 28.0, z: -15, w: 23.5, h: 13.4, rotY: -Math.PI / 2 + 0.12 },
      { kind: 'indep', x: 25, y: 28.0, z: 14, w: 24.5, h: 13.4, rotY: -Math.PI / 2 - 0.12 }
    ];

    const backingInst = new THREE.InstancedMesh(unitBox, this.materials.darkCarbon, screenSpecs.length);
    const frameInst = new THREE.InstancedMesh(unitBox, accentMat, screenSpecs.length);
    screenSpecs.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.scale.set(s.w + 1.6, s.h + 1.6, 1.0);
      dummy.updateMatrix();
      backingInst.setMatrixAt(i, dummy.matrix);

      dummy.scale.set(s.w + 2.4, s.h + 2.4, 0.55);
      dummy.updateMatrix();
      frameInst.setMatrixAt(i, dummy.matrix);
    });
    backingInst.instanceMatrix.needsUpdate = true;
    frameInst.instanceMatrix.needsUpdate = true;
    group.add(backingInst);
    group.add(frameInst);

    const ds = getConcept4MemoryEvalsDataSource();
    screenSpecs.forEach((s) => {
      this.addDynamicMonitorScreen(group, stage, s, (ctx, wPx, hPx, elapsedSec) => {
        const evalsData = ds.getEvalsFloorsData(elapsedSec);
        if (s.kind === 'general') {
          this.drawEvalsGeneralCanvas(ctx, wPx, hPx, evalsData);
        } else if (s.kind === 'selector') {
          this.drawEvalsSelectorCanvas(ctx, wPx, hPx, evalsData);
        } else {
          this.drawEvalsIndependentCanvas(ctx, wPx, hPx, evalsData);
        }
      });
    });
  }

  drawMemoryMonitorCanvas(ctx, w, h, info, elapsedSec) {
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    // Encabezado
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, 72);
    ctx.fillStyle = info.accentHex;
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = info.accentHex;
    ctx.font = '800 26px "Space Grotesk", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(info.title, 20, 30);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 14px "IBM Plex Sans", "Segoe UI", sans-serif';
    ctx.fillText(info.subtitle, 20, 56);

    // Badge contador + "EJEMPLO"
    ctx.fillStyle = 'rgba(45, 212, 191, 0.16)';
    ctx.beginPath();
    ctx.roundRect(w - 204, 14, 188, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 13px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(info.countLabel, w - 110, 29);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText('DATOS DE EJEMPLO', w - 110, 56);

    // Filas de punteros al Archivador
    ctx.textAlign = 'left';
    const pulseIdx = Math.floor(elapsedSec * 0.8) % info.items.length;
    info.items.forEach((line, idx) => {
      const y = 92 + idx * 52;
      const isHighlight = idx === pulseIdx;
      ctx.fillStyle = isHighlight ? 'rgba(45, 212, 191, 0.14)' : 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = isHighlight ? info.accentHex : 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = isHighlight ? 2 : 1;
      ctx.beginPath();
      ctx.roundRect(18, y, w - 36, 42, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 15px "IBM Plex Mono", monospace';
      ctx.fillText(line, 30, y + 22);
    });

    // Pie de página: enlace de punteros al Archivador
    ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
    ctx.fillRect(0, h - 38, w, 38);
    ctx.fillStyle = info.accentHex;
    ctx.font = '700 13px "IBM Plex Sans", sans-serif';
    ctx.fillText(info.pointerNote, 20, h - 18);
  }

  drawEvalsGeneralCanvas(ctx, w, h, evalsData) {
    const gf = evalsData.generalFloor;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, 68);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '800 17px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PISO GENERAL · ARNÉS', 16, 26);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 11px "IBM Plex Sans", sans-serif';
    ctx.fillText('Comunes a todas las oficinas', 16, 50);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('DATOS DE EJEMPLO', w - 14, 26);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 13px "IBM Plex Mono", monospace';
    ctx.fillText(gf.overallScore, w - 14, 50);

    ctx.textAlign = 'left';
    gf.metrics.forEach((m, idx) => {
      const y = 82 + idx * 62;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.beginPath();
      ctx.roundRect(16, y, w - 32, 54, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 15px "IBM Plex Sans", sans-serif';
      ctx.fillText(m.category, 28, y + 18);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.fillText(m.formula, 28, y + 38);

      // Barra de ejemplo
      const barX = 290;
      const barW = 140;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, y + 20, barW, 12);
      ctx.fillStyle = m.color;
      ctx.fillRect(barX, y + 20, Math.round(barW * m.ratio), 12);

      ctx.fillStyle = m.color;
      ctx.font = '800 16px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(m.valueText, w - 26, y + 27);
      ctx.textAlign = 'left';
    });
  }

  drawEvalsSelectorCanvas(ctx, w, h, evalsData) {
    const ind = evalsData.independentFloor;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, 68);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = '#f9a8d4';
    ctx.font = '800 21px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(ind.title, 18, 26);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 13px "IBM Plex Sans", sans-serif';
    ctx.fillText('Elige a qué aplicar evals propios (selector de ejemplo)', 18, 50);

    ind.scopes.forEach((sc, idx) => {
      const y = 86 + idx * 74;
      const isActive = idx === ind.activeIndex;
      ctx.fillStyle = isActive ? 'rgba(244, 114, 182, 0.20)' : 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = isActive ? '#f472b6' : 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = isActive ? 2.5 : 1;
      ctx.beginPath();
      ctx.roundRect(18, y, w - 36, 62, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isActive ? '#f9a8d4' : '#94a3b8';
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillText(`${isActive ? '▶ [ACTIVO] ' : '○ '}${sc.scopeType.toUpperCase()}`, 32, y + 20);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 17px "IBM Plex Sans", sans-serif';
      ctx.fillText(sc.targetName, 32, y + 44);

      ctx.textAlign = 'right';
      ctx.fillStyle = isActive ? '#f472b6' : '#94a3b8';
      ctx.font = '700 14px "IBM Plex Mono", monospace';
      ctx.fillText(sc.scoreSummary, w - 32, y + 34);
      ctx.textAlign = 'left';
    });

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.fillText('DATOS DE EJEMPLO · Evals separados del Piso General', 20, h - 18);
  }

  drawEvalsIndependentCanvas(ctx, w, h, evalsData) {
    const ind = evalsData.independentFloor;
    const sc = ind.activeScope;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, 68);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = '#f9a8d4';
    ctx.font = '800 19px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`INDICADORES · ${sc.scopeType.toUpperCase()}`, 18, 25);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 15px "IBM Plex Sans", sans-serif';
    ctx.fillText(sc.targetName, 18, 50);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.fillText('DATOS DE EJEMPLO', w - 16, 25);
    ctx.textAlign = 'left';

    sc.metrics.forEach((m, idx) => {
      const y = 84 + idx * 76;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(18, y, w - 36, 64, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 16px "IBM Plex Sans", sans-serif';
      ctx.fillText(m.category, 30, y + 21);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.fillText(m.formula, 30, y + 44);

      const barX = 290;
      const barW = 136;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, y + 25, barW, 13);
      ctx.fillStyle = m.color;
      ctx.fillRect(barX, y + 25, Math.round(barW * m.ratio), 13);

      ctx.textAlign = 'right';
      ctx.fillStyle = m.color;
      ctx.font = '800 17px "IBM Plex Mono", monospace';
      ctx.fillText(m.valueText, w - 28, y + 32);
      ctx.textAlign = 'left';
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText('Alimentado por trazas de Episodic · Memoria', 20, h - 16);
  }

  /**
   * Interior del hangar RAG:
   * - 3 monitores grandes en U (Corpus, Búsquedas con citas y caso "no sé", y 16 Indicadores en 4 grupos)
   * - Nube discreta de 30 puntos de embeddings suspendida en el centro (1 único InstancedMesh)
   */
  buildRagInterior4(group, stage, accentMat) {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const specs = [
      { kind: 'corpus', x: 11, y: 11.5, z: -18.5, w: 17, h: 12.2, rotY: -Math.PI / 2 + 0.18, cw: 512, ch: 346 },
      { kind: 'searches', x: 18, y: 11.5, z: 0, w: 18, h: 12.2, rotY: -Math.PI / 2, cw: 512, ch: 346 },
      { kind: 'indicators', x: 11, y: 11.5, z: 18.5, w: 18, h: 12.2, rotY: -Math.PI / 2 - 0.18, cw: 640, ch: 432 }
    ];

    const backingInst = new THREE.InstancedMesh(unitBox, this.materials.darkCarbon, specs.length);
    const frameInst = new THREE.InstancedMesh(unitBox, accentMat, specs.length);
    const dummy = new THREE.Object3D();

    specs.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.scale.set(s.w + 1.6, s.h + 1.6, 1.0);
      dummy.updateMatrix();
      backingInst.setMatrixAt(i, dummy.matrix);

      dummy.scale.set(s.w + 2.4, s.h + 2.4, 0.55);
      dummy.updateMatrix();
      frameInst.setMatrixAt(i, dummy.matrix);
    });
    backingInst.instanceMatrix.needsUpdate = true;
    frameInst.instanceMatrix.needsUpdate = true;
    group.add(backingInst);
    group.add(frameInst);

    // 3 pedestales de índice vectorial instanciados (1 draw call)
    const pedInst = new THREE.InstancedMesh(unitBox, this.materials.darkTitanium, 3);
    [-16, 0, 16].forEach((pz, i) => {
      dummy.position.set(-16, 4.2, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(3.2, 4.8, 3.2);
      dummy.updateMatrix();
      pedInst.setMatrixAt(i, dummy.matrix);
    });
    pedInst.instanceMatrix.needsUpdate = true;
    group.add(pedInst);

    // Nube pequeña de embeddings (30 puntos en 3 temas, 1 único InstancedMesh sin animación pesada)
    const ptGeo = new THREE.IcosahedronGeometry(0.65, 0);
    const ptMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const clusterColors = [
      new THREE.Color(0x2dd4bf), // biblioteca-oficina
      new THREE.Color(0xf472b6), // marketing-artefactos
      new THREE.Color(0x818cf8)  // trazas y código
    ];
    const clusterCenters = [
      [-10, 10.5, -10],
      [-7, 13.0, 2],
      [-11, 9.5, 11]
    ];
    const ptInst = new THREE.InstancedMesh(ptGeo, ptMat, 30);
    for (let i = 0; i < 30; i++) {
      const cIdx = i % 3;
      const [cx, cy, cz] = clusterCenters[cIdx];
      const ang = (i * 2.39996) % (Math.PI * 2);
      const r = 1.6 + ((i * 7) % 5) * 0.7;
      dummy.position.set(
        cx + Math.cos(ang) * r,
        cy + Math.sin(i * 1.7) * 1.9,
        cz + Math.sin(ang) * r
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      ptInst.setMatrixAt(i, dummy.matrix);
      ptInst.setColorAt(i, clusterColors[cIdx]);
    }
    ptInst.instanceMatrix.needsUpdate = true;
    if (ptInst.instanceColor) ptInst.instanceColor.needsUpdate = true;
    group.add(ptInst);

    const ds = getConcept4MemoryEvalsDataSource();
    specs.forEach((s) => {
      this.addDynamicMonitorScreen(group, stage, s, (ctx, wPx, hPx, elapsedSec) => {
        const ragData = ds.getRagMonitorsData(elapsedSec);
        if (s.kind === 'corpus') {
          this.drawRagCorpusCanvas(ctx, wPx, hPx, ragData);
        } else if (s.kind === 'searches') {
          this.drawRagSearchesCanvas(ctx, wPx, hPx, ragData);
        } else {
          this.drawRagIndicatorsCanvas(ctx, wPx, hPx, ragData);
        }
      });
    });
  }

  drawRagCorpusCanvas(ctx, w, h, ragData) {
    const cm = ragData.corpusMonitor;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, 68);
    ctx.fillStyle = '#818cf8';
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = '#a5b4fc';
    ctx.font = '800 21px "Space Grotesk", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cm.title, 18, 26);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 12px "IBM Plex Sans", sans-serif';
    ctx.fillText(cm.subtitle, 18, 50);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('DATOS DE EJEMPLO', w - 14, 26);
    ctx.textAlign = 'left';

    cm.corpora.forEach((c, idx) => {
      const y = 84 + idx * 72;
      const isOk = c.status === 'actualizado';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = isOk ? 'rgba(45, 212, 191, 0.45)' : 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(16, y, w - 32, 62, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 15px "IBM Plex Mono", monospace';
      ctx.fillText(c.label, 28, y + 20);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 12px "IBM Plex Sans", sans-serif';
      ctx.fillText(`${c.detail}  ·  ${c.reindexedAt}`, 28, y + 43);

      // Estado y barra actualizado / pendiente
      const badgeColor = isOk ? '#34d399' : '#fbbf24';
      ctx.textAlign = 'right';
      ctx.fillStyle = badgeColor;
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillText(c.status.toUpperCase(), w - 28, y + 20);
      ctx.textAlign = 'left';

      const barX = w - 150;
      const barW = 122;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, y + 36, barW, 10);
      ctx.fillStyle = badgeColor;
      ctx.fillRect(barX, y + 36, Math.round(barW * c.progress), 10);
    });

    ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
    ctx.fillRect(0, h - 36, w, 36);
    ctx.fillStyle = '#818cf8';
    ctx.font = '700 12px "IBM Plex Sans", sans-serif';
    ctx.fillText(cm.footerNote, 18, h - 18);
  }

  drawRagSearchesCanvas(ctx, w, h, ragData) {
    const sm = ragData.searchesMonitor;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, 68);
    ctx.fillStyle = '#818cf8';
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = '#a5b4fc';
    ctx.font = '800 17px "Space Grotesk", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('2. BÚSQUEDAS · CON CITA', 18, 25);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 11px "IBM Plex Sans", sans-serif';
    ctx.fillText(sm.subtitle, 18, 50);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 10px "IBM Plex Mono", monospace';
    ctx.fillText('DATOS DE EJEMPLO', w - 14, 25);
    ctx.textAlign = 'left';

    sm.queries.forEach((q, idx) => {
      const y = 80 + idx * 74;
      const isHighlight = idx === sm.activeQueryIndex;
      const isAbst = q.isAbstention;
      ctx.fillStyle = isAbst
        ? 'rgba(245, 158, 11, 0.14)'
        : isHighlight
          ? 'rgba(129, 140, 248, 0.16)'
          : 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = isAbst
        ? '#f59e0b'
        : isHighlight
          ? '#818cf8'
          : 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = isHighlight || isAbst ? 2 : 1;
      ctx.beginPath();
      ctx.roundRect(16, y, w - 32, 66, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 13px "IBM Plex Sans", sans-serif';
      ctx.fillText(q.query, 26, y + 17);

      ctx.textAlign = 'right';
      ctx.fillStyle = isAbst ? '#fbbf24' : '#34d399';
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillText(`score ${q.score}`, w - 26, y + 17);
      ctx.textAlign = 'left';

      ctx.fillStyle = isAbst ? '#fde68a' : '#cbd5e1';
      ctx.font = '500 11px "IBM Plex Sans", sans-serif';
      ctx.fillText(q.excerpt.slice(0, 74), 26, y + 36);

      ctx.fillStyle = isAbst ? '#fbbf24' : '#2dd4bf';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillText(`Cita: ${q.citation}  ·  ${q.corpus}`, 26, y + 54);
    });

    ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
    ctx.fillRect(0, h - 34, w, 34);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px "IBM Plex Sans", sans-serif';
    ctx.fillText(sm.footerNote, 18, h - 17);
  }

  drawRagIndicatorsCanvas(ctx, w, h, ragData) {
    const im = ragData.indicatorsMonitor;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, 58);
    ctx.fillStyle = '#818cf8';
    ctx.fillRect(0, 0, w, 6);

    ctx.fillStyle = '#a5b4fc';
    ctx.font = '800 22px "Space Grotesk", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(im.title, 18, 24);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 12px "IBM Plex Sans", sans-serif';
    ctx.fillText(im.subtitle, 18, 45);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    ctx.fillText('DATOS DE EJEMPLO', w - 16, 26);
    ctx.textAlign = 'left';

    // Cuadrícula 2×2 para los 4 grupos (16 indicadores en total)
    const cards = [
      { g: im.groups[0], x: 16, y: 68, cw: 298, ch: 168 },  // A: 4 items
      { g: im.groups[1], x: 326, y: 68, cw: 298, ch: 196 }, // B: 6 items
      { g: im.groups[2], x: 16, y: 246, cw: 298, ch: 170 }, // C: 4 items
      { g: im.groups[3], x: 326, y: 274, cw: 298, ch: 142 } // D: 2 items
    ];

    cards.forEach(({ g, x, y, cw, ch }) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, cw, ch, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = g.color;
      ctx.font = '800 13px "Space Grotesk", sans-serif';
      ctx.fillText(g.title, x + 12, y + 18);

      const rowH = g.items.length >= 6 ? 26 : 32;
      g.items.forEach((m, i) => {
        const ry = y + 36 + i * rowH;
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillText(m.name, x + 12, ry + 6);

        ctx.textAlign = 'right';
        ctx.fillStyle = g.color;
        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.fillText(m.value, x + cw - 12, ry + 6);
        ctx.textAlign = 'left';

        const bx = x + 12;
        const bw = cw - 24;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(bx, ry + 13, bw, 5);
        ctx.fillStyle = g.color;
        ctx.fillRect(bx, ry + 13, Math.round(bw * m.ratio), 5);
      });
    });
  }

  /**
   * Redibuja los monitores de Memoria y Evals a 8–10 Hz (~110 ms) y solo si están en frustum/vista.
   */
  redrawDynamicMonitors(elapsedSec, forceAll = false) {
    if (!this.dynamicCanvasMonitors || this.dynamicCanvasMonitors.length === 0) return;

    const cam = this.activeCamera;
    if (!forceAll && cam && cam.isCamera) {
      cam.updateMatrixWorld();
      this._monitorProjMat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      this._monitorFrustum.setFromProjectionMatrix(this._monitorProjMat);
    }

    this.dynamicCanvasMonitors.forEach((entry) => {
      if (!forceAll && cam && cam.isCamera) {
        const dist = cam.position.distanceTo(entry.worldCenter);
        if (dist > 520) return;
        this._monitorSphere.set(entry.worldCenter, entry.radius);
        if (!this._monitorFrustum.intersectsSphere(this._monitorSphere)) return;
      }
      entry.drawFn(entry.ctx, entry.canvas.width, entry.canvas.height, elapsedSec);
      entry.tex.needsUpdate = true;
    });
  }

  /**
   * 11. FRANJAS VERDES CON ÁRBOLES: OESTE (-GREEN_X = -601.60 m) Y ESTE (+740 m)
   *     - Franja Oeste (-601.60 m): abarca los 5 laboratorios (z: -420 a +860 m).
   *     - Franja Este (+740 m): entre la Línea CI/CD (X = 540) y Frameworks (X = 820), z: -40 a +420 m.
   *     - El hueco central entre el eje central y la línea (x: 210 a 410 m) queda como explanada/parque abierto.
   */
  buildGreenStripsWithTreesAndFence() {
    const strips = [
      { sx: -GREEN_X, zMin: -420, zMax: 860, stripW: 24, hasFence: true },
      { sx: 740, zMin: -40, zMax: 420, stripW: 20, hasFence: false }
    ];

    const turfMat = new THREE.MeshStandardMaterial({ color: 0x2f6f36, roughness: 0.88 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xbcb096, roughness: 0.72 });
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3b8a3e, roughness: 0.75 });

    const treeLocations = [];
    const postLocations = [];

    strips.forEach(({ sx, zMin, zMax, stripW, hasFence }) => {
      const lenZ = zMax - zMin;
      const centerZ = (zMin + zMax) * 0.5;

      const turf = new THREE.Mesh(new THREE.BoxGeometry(stripW, 0.7, lenZ), turfMat);
      turf.position.set(sx, 0.35, centerZ);
      turf.receiveShadow = true;
      this.scene.add(turf);

      [-stripW / 2 - 0.5, stripW / 2 + 0.5].forEach((dx) => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, lenZ + 2), curbMat);
        curb.position.set(sx + dx, 0.45, centerZ);
        curb.receiveShadow = true;
        this.scene.add(curb);

        if (hasFence) {
          [2.2, 4.2].forEach((ry) => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, lenZ), fenceMat);
            rail.position.set(sx + dx, ry, centerZ);
            this.scene.add(rail);
          });

          for (let pz = zMin; pz <= zMax; pz += 14) {
            postLocations.push({ x: sx + dx, z: pz });
          }
        }
      });

      for (let tz = zMin + 14; tz <= zMax - 14; tz += 22) {
        treeLocations.push({ x: sx - 4.2, z: tz });
        treeLocations.push({ x: sx + 4.2, z: tz + 10 });
      }
    });

    const postGeo = new THREE.BoxGeometry(0.45, 5.2, 0.45);
    postGeo.translate(0, 2.6, 0);
    const postInst = new THREE.InstancedMesh(postGeo, fenceMat, Math.max(1, postLocations.length));
    const dummy = new THREE.Object3D();
    postLocations.forEach((p, i) => {
      dummy.position.set(p.x, 0.2, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
    });
    postInst.instanceMatrix.needsUpdate = true;
    this.scene.add(postInst);

    const trunkGeo = new THREE.CylinderGeometry(0.65, 0.95, 11, 8);
    trunkGeo.translate(0, 5.5, 0);
    const canopyGeo = new THREE.DodecahedronGeometry(6.2, 1);
    canopyGeo.translate(0, 14.2, 0);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeLocations.length);
    const canopyInst = new THREE.InstancedMesh(canopyGeo, foliageMat, treeLocations.length);
    trunkInst.castShadow = true;
    canopyInst.castShadow = true;

    treeLocations.forEach((p, i) => {
      const seed = Math.abs(Math.sin(i * 19.31) * 43758.54);
      const s = 0.85 + (seed % 1) * 0.42;
      dummy.position.set(p.x, 0.5, p.z);
      dummy.rotation.set(0, (seed * Math.PI * 2) % (Math.PI * 2), 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);
      canopyInst.setMatrixAt(i, dummy.matrix);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    canopyInst.instanceMatrix.needsUpdate = true;
    this.scene.add(trunkInst);
    this.scene.add(canopyInst);
  }

  /**
   * 12. LABORATORIOS TIPO FÁBRICA EN -5.6 U (-839.20 m) + ROBOTS COMPAÑEROS
   *     Columna unificada Oeste: SpaceX (-335), Google (-60), OpenAI (+215), Anthropic (+490), Binance (+765)
   */
  buildFactoryLaboratoriesAndRobots() {
    const labMeta = [
      {
        stageId: 'edificio-google',
        name: 'GOOGLE',
        sub: 'AI LAB · MULTIMODAL RESEARCH',
        colorHex: '#3f7fe0',
        facingDir: 1,
        globe: { modelName: 'GEMINI', subtitle: 'GOOGLE RESEARCH // MULTIMODAL AI', logoType: 'gemini' },
        robot: { name: 'GEMINI', logoType: 'gemini', x: -ROBOT_X }
      },
      {
        stageId: 'edificio-openai',
        name: 'OPENAI',
        sub: 'AI LAB · REASONING FOUNDRY',
        colorHex: '#139a80',
        facingDir: 1,
        globe: { modelName: 'ChatGPT', subtitle: 'OPENAI // REASONING ENGINE', logoType: 'chatgpt' },
        robot: { name: 'CHATGPT', logoType: 'chatgpt', x: -ROBOT_X }
      },
      {
        stageId: 'edificio-anthropic',
        name: 'ANTHROPIC',
        sub: 'AI LAB · CONSTITUTIONAL AI',
        colorHex: '#c97350',
        facingDir: 1,
        globe: { modelName: 'CLAUDE', subtitle: 'ANTHROPIC AI // CONSTITUTIONAL MODEL', logoType: 'claude' },
        robot: { name: 'CLAUDE', logoType: 'claude', x: -ROBOT_X }
      },
      {
        stageId: 'edificio-spacex',
        name: 'SpaceX',
        sub: 'AEROSPACE & GROK COMPUTATION',
        colorHex: '#a7b1c2',
        facingDir: 1,
        globe: null,
        robot: { name: 'GROK', logoType: 'grok', x: -ROBOT_X }
      },
      {
        stageId: 'edificio-binance',
        name: 'BINANCE',
        sub: 'CRYPTO INFRASTRUCTURE PLANT',
        colorHex: '#e0ae27',
        facingDir: 1,
        globe: null,
        robot: null
      }
    ];

    labMeta.forEach((m) => {
      const stage = this.stages.find((s) => s.id === m.stageId);
      if (!stage) return;
      const cfg = {
        ...m,
        x: stage.position.x,
        z: stage.position.z
      };
      this.buildSawtoothFactoryLab(cfg);
      if (m.robot) {
        cfg.robot = { ...m.robot, z: stage.position.z };
        this.buildLabCompanionRobot(cfg);
      }
    });
  }

  buildSawtoothFactoryLab(cfg) {
    const labGroup = new THREE.Group();
    labGroup.position.set(cfg.x, 0, cfg.z);
    labGroup.userData = { stageId: cfg.stageId };

    const brandColor = new THREE.Color(cfg.colorHex);
    const brandMat = new THREE.MeshStandardMaterial({
      color: brandColor,
      emissive: brandColor,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.72
    });
    this.emissiveSignMaterials.push(brandMat);

    const concreteWallMat = new THREE.MeshStandardMaterial({
      color: 0x242c38,
      roughness: 0.55,
      metalness: 0.45
    });
    const roofSteelMat = new THREE.MeshStandardMaterial({
      color: 0x1a202b,
      roughness: 0.4,
      metalness: 0.75
    });
    const clerestoryGlassMat = new THREE.MeshStandardMaterial({
      color: 0x9dc2df,
      emissive: brandColor,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.8
    });
    this.emissiveSignMaterials.push(clerestoryGlassMat);

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(LAB_W + 14, 1.4, LAB_D + 14),
      this.materials.compoundPadDark
    );
    pad.position.y = 0.7;
    pad.receiveShadow = true;
    labGroup.add(pad);

    const wallH = 56;
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(LAB_W, wallH, LAB_D), concreteWallMat);
    mainHall.position.y = wallH / 2 + 1.4;
    mainHall.castShadow = true;
    mainHall.receiveShadow = true;
    mainHall.userData = { stageId: cfg.stageId };
    labGroup.add(mainHall);
    this.pickableMeshes.push(mainHall);

    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(LAB_W + 0.8, 14, LAB_D + 0.8), clerestoryGlassMat);
    glassBand.position.y = 40;
    glassBand.userData = { stageId: cfg.stageId };
    labGroup.add(glassBand);
    this.pickableMeshes.push(glassBand);

    const fasciaStripe = new THREE.Mesh(new THREE.BoxGeometry(LAB_W + 2.4, 6.4, LAB_D + 2.4), brandMat);
    fasciaStripe.position.y = 53.5;
    fasciaStripe.userData = { stageId: cfg.stageId };
    labGroup.add(fasciaStripe);
    this.pickableMeshes.push(fasciaStripe);

    const baseStripe = new THREE.Mesh(new THREE.BoxGeometry(LAB_W + 1.8, 3.0, LAB_D + 1.8), brandMat);
    baseStripe.position.y = 2.9;
    labGroup.add(baseStripe);

    // Techo en diente de sierra
    const bayCount = 5;
    const bayW = LAB_W / bayCount;
    const toothRise = 20.6;
    const toothShape = new THREE.Shape();
    toothShape.moveTo(0, 0);
    toothShape.lineTo(bayW, 0);
    toothShape.lineTo(bayW * 0.22, toothRise);
    toothShape.closePath();

    const toothGeo = new THREE.ExtrudeGeometry(toothShape, { depth: LAB_D - 4, bevelEnabled: false });
    toothGeo.translate(0, 0, -(LAB_D - 4) / 2);

    for (let i = 0; i < bayCount; i++) {
      const bayX = -LAB_W / 2 + i * bayW;
      const toothMesh = new THREE.Mesh(toothGeo, roofSteelMat);
      toothMesh.position.set(bayX, wallH + 1.4, 0);
      toothMesh.castShadow = true;
      toothMesh.userData = { stageId: cfg.stageId };
      labGroup.add(toothMesh);
      this.pickableMeshes.push(toothMesh);

      const lightLen = Math.hypot(bayW * 0.22, toothRise);
      const lightSlope = Math.atan2(toothRise, bayW * 0.22);
      const skylight = new THREE.Mesh(
        new THREE.BoxGeometry(lightLen * 0.84, 1.4, LAB_D - 10),
        clerestoryGlassMat
      );
      skylight.position.set(bayX + bayW * 0.11, wallH + 1.4 + toothRise * 0.5, 0);
      skylight.rotation.z = lightSlope;
      labGroup.add(skylight);
    }

    // Chimenea con color de marca a altura 2h = 92 m
    const chimX = -cfg.facingDir * (LAB_W * 0.36);
    const chimZ = -LAB_D * 0.32;
    const chimH = LAB_H;

    const chimneyShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 9.0, chimH, 20),
      this.materials.darkCarbon
    );
    chimneyShaft.position.set(chimX, chimH / 2, chimZ);
    chimneyShaft.castShadow = true;
    chimneyShaft.userData = { stageId: cfg.stageId };
    labGroup.add(chimneyShaft);
    this.pickableMeshes.push(chimneyShaft);

    const chimBrandSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(7.0, 7.4, 14, 20),
      brandMat
    );
    chimBrandSleeve.position.set(chimX, 83, chimZ);
    labGroup.add(chimBrandSleeve);

    // Letrero de marca
    const signTex = this.createMonumentalWordSignTexture(cfg.name, cfg.sub, cfg.colorHex);
    const signMat = this.createEmissiveSignMaterial(signTex);

    const inwardFace = new THREE.Mesh(new THREE.PlaneGeometry(88, 22), signMat);
    inwardFace.rotation.y = cfg.facingDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    inwardFace.position.set(cfg.facingDir * (LAB_W / 2 + 1.4), 30, 0);
    inwardFace.userData = { stageId: cfg.stageId };
    labGroup.add(inwardFace);
    this.pickableMeshes.push(inwardFace);

    const southFace = new THREE.Mesh(new THREE.PlaneGeometry(88, 22), signMat);
    southFace.position.set(0, 30, LAB_D / 2 + 1.4);
    southFace.userData = { stageId: cfg.stageId };
    labGroup.add(southFace);
    this.pickableMeshes.push(southFace);

    if (cfg.globe) {
      const factoryGlobe = this.buildFactoryAIModelGlobe({
        modelName: cfg.globe.modelName,
        subtitle: cfg.globe.subtitle,
        brandHex: cfg.colorHex,
        logoType: cfg.globe.logoType,
        positionY: 124,
        roofAttachY: 78,
        globeRadius: 13
      });
      factoryGlobe.traverse((child) => {
        if (child.isMesh) child.userData = { stageId: cfg.stageId };
      });
      labGroup.add(factoryGlobe);
    }

    const hlGroup = new THREE.Group();
    hlGroup.visible = false;
    const hlEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(LAB_W + 6, LAB_H + 2, LAB_D + 6)),
      new THREE.LineBasicMaterial({ color: brandColor })
    );
    hlEdges.position.y = LAB_H / 2 + 1;
    hlGroup.add(hlEdges);
    labGroup.add(hlGroup);
    this.stageHighlightGroups.set(cfg.stageId, hlGroup);

    this.scene.add(labGroup);
    this.buildingGroups.set(cfg.stageId, labGroup);
  }

  buildFactoryAIModelGlobe({
    modelName,
    subtitle,
    brandHex,
    logoType,
    positionY = 124,
    roofAttachY = 78,
    globeRadius = 13
  }) {
    const globeGroup = new THREE.Group();
    globeGroup.position.set(0, positionY, 0);

    const sphereMat = new THREE.MeshStandardMaterial({
      color: brandHex,
      emissive: brandHex,
      emissiveIntensity: 0.62,
      roughness: 0.22,
      metalness: 0.42
    });
    this.emissiveSignMaterials.push(sphereMat);

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(globeRadius, 32, 24), sphereMat);
    globeGroup.add(sphere);

    const aura = new THREE.Mesh(
      new THREE.SphereGeometry(globeRadius * 1.07, 24, 16),
      new THREE.MeshBasicMaterial({
        color: brandHex,
        transparent: true,
        opacity: 0.22,
        side: THREE.BackSide
      })
    );
    globeGroup.add(aura);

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

    const badgeGeo = new THREE.PlaneGeometry(globeRadius * 1.72, globeRadius * 1.72);
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ry) => {
      const m = new THREE.Mesh(badgeGeo, badgeMat);
      m.rotation.y = ry;
      m.position.set(Math.sin(ry) * globeRadius * 0.99, 0, Math.cos(ry) * globeRadius * 0.99);
      globeGroup.add(m);
    });

    const ringGroup = new THREE.Group();
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: brandHex,
      emissiveIntensity: 0.28,
      roughness: 0.25,
      metalness: 0.88
    });
    const mainRing = new THREE.Mesh(new THREE.TorusGeometry(globeRadius * 1.32, 0.42, 12, 48), ringMat);
    mainRing.rotation.x = 0.32;
    ringGroup.add(mainRing);
    globeGroup.add(ringGroup);

    const dH = positionY - roofAttachY;
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x111622, roughness: 0.6, metalness: 0.9 });
    const cableGeo = new THREE.CylinderGeometry(0.14, 0.14, Math.sqrt(dH * dH + 18 * 18), 8);
    [
      [-18, -18], [-18, 18], [18, -18], [18, 18]
    ].forEach(([cx, cz]) => {
      const cable = new THREE.Mesh(cableGeo, cableMat);
      cable.position.set(cx / 2, -dH / 2, cz / 2);
      cable.lookAt(cx, -dH, cz);
      cable.rotateX(Math.PI / 2);
      globeGroup.add(cable);
    });

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 1.1, dH - globeRadius, 12),
      new THREE.MeshStandardMaterial({
        color: brandHex,
        emissive: brandHex,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.42
      })
    );
    beam.position.y = -(dH - globeRadius) / 2 - globeRadius;
    globeGroup.add(beam);

    this.animatedObjects.push({ type: 'y-oscillate', mesh: globeGroup, baseY: positionY, speed: 1.08, amplitude: 2.0 });
    this.animatedObjects.push({ type: 'rotate-y', mesh: ringGroup, speed: 0.22 });

    return globeGroup;
  }

  buildLabCompanionRobot(cfg) {
    const r = cfg.robot;
    const rGroup = new THREE.Group();
    rGroup.position.set(r.x, 0, r.z);
    rGroup.rotation.y = cfg.facingDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    rGroup.userData = { stageId: cfg.stageId };

    const brandCol = new THREE.Color(cfg.colorHex);
    const armorMat = new THREE.MeshStandardMaterial({ color: brandCol, roughness: 0.3, metalness: 0.72 });
    const glowMat = new THREE.MeshStandardMaterial({ color: brandCol, emissive: brandCol, emissiveIntensity: 0.85, roughness: 0.2 });
    this.emissiveSignMaterials.push(glowMat);

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(13, 15, 3.0, 8), this.materials.compoundPadDark);
    pedestal.position.y = 1.5;
    pedestal.receiveShadow = true;
    pedestal.userData = { stageId: cfg.stageId };
    rGroup.add(pedestal);
    this.pickableMeshes.push(pedestal);

    const pedRim = new THREE.Mesh(new THREE.TorusGeometry(14, 0.7, 10, 32), glowMat);
    pedRim.rotation.x = Math.PI / 2;
    pedRim.position.y = 3.0;
    rGroup.add(pedRim);

    [-3.6, 3.6].forEach((lx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 6.8), this.materials.darkCarbon);
      foot.position.set(lx, 4.1, 0.6);
      rGroup.add(foot);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.8, 10.5, 10), armorMat);
      leg.position.set(lx, 10.2, 0);
      leg.castShadow = true;
      rGroup.add(leg);
    });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(12.8, 11.2, 7.6), armorMat);
    torso.position.set(0, 21.0, 0);
    torso.castShadow = true;
    torso.userData = { stageId: cfg.stageId };
    rGroup.add(torso);
    this.pickableMeshes.push(torso);

    const badgeTex =
      r.logoType === 'grok'
        ? this.createGrokBadgeTexture(cfg.colorHex)
        : this.createAIGlobeBadgeTexture({
            modelName: r.name,
            subtitle: cfg.name,
            brandHex: cfg.colorHex,
            logoType: r.logoType
          });
    const chestPlate = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), this.createEmissiveSignMaterial(badgeTex));
    chestPlate.position.set(0, 21.2, 4.0);
    rGroup.add(chestPlate);

    [-8.6, 8.6].forEach((ax, i) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 11.5, 3.6), this.materials.darkTitanium);
      arm.position.set(ax, 20.5, 0);
      arm.castShadow = true;
      rGroup.add(arm);
      this.animatedObjects.push({ type: 'robot-arm', mesh: arm, speed: 1.5, phase: i * Math.PI });
    });

    const head = new THREE.Mesh(new THREE.BoxGeometry(7.4, 6.4, 6.6), this.materials.darkCarbon);
    head.position.set(0, 30.2, 0);
    head.castShadow = true;
    head.userData = { stageId: cfg.stageId };
    rGroup.add(head);
    this.pickableMeshes.push(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.0, 1.0), glowMat);
    visor.position.set(0, 30.4, 3.2);
    rGroup.add(visor);

    const signTex = this.createMonumentalWordSignTexture(r.name, `ROBOT · ${cfg.name}`, cfg.colorHex);
    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(20, 5.4), this.createEmissiveSignMaterial(signTex));
    signFace.position.set(0, 3.8, 14.5);
    rGroup.add(signFace);

    this.scene.add(rGroup);
  }

  createGrokBadgeTexture(brandHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0a0d14';
    ctx.beginPath();
    ctx.arc(256, 256, 240, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = brandHex;
    ctx.stroke();

    ctx.save();
    ctx.translate(256, 200);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0.35, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-78, 78);
    ctx.lineTo(78, -78);
    ctx.stroke();
    ctx.restore();

    ctx.font = '900 72px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('GROK', 256, 365);

    ctx.font = '700 22px monospace';
    ctx.fillStyle = brandHex;
    ctx.fillText('SPACEX // XAI', 256, 412);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = this.maxAnisotropy || 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * 13. CATEDRAL DEL ARNÉS Y ROBOT GIGANTE (340 m) JUNTO A 04 ARNÉS + AGENTE (-343.20, -90)
   *     DEL LADO IZQUIERDO HACIA EL FONDO, SIN TAPAR LA SEDE DEVMINUS DESDE LA CÁMARA DE ENTRADA
   */
  buildLeftHarnessCathedralAndGiantRobot() {
    const harnessStage = this.stages.find((s) => s.id === 'bodega-harness');
    if (!harnessStage) return;

    const cathedralPos = { x: -495, z: -420 };
    const robotPos = { x: -370, z: -265 };

    const violetMat = new THREE.MeshStandardMaterial({
      color: harnessStage.accentHex,
      emissive: harnessStage.accentHex,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.85
    });
    const goldMat = this.materials.darkBronze;
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf26b21,
      emissive: 0xf26b21,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.8
    });
    this.emissiveSignMaterials.push(violetMat, orangeMat);

    const group = new THREE.Group();
    group.userData = { stageId: harnessStage.id };

    // A. Catedral del Arnés al fondo izquierdo (-395, -455)
    const cw = 96;
    const ch = 54;
    const cd = 132;
    const catGroup = new THREE.Group();
    catGroup.position.set(cathedralPos.x, 0, cathedralPos.z);

    const catPad = new THREE.Mesh(new THREE.BoxGeometry(cw + 22, 1.4, cd + 22), this.materials.compoundPadDark);
    catPad.position.y = 0.7;
    catPad.receiveShadow = true;
    catGroup.add(catPad);

    const catBody = new THREE.Mesh(new THREE.BoxGeometry(cw, ch * 0.55, cd), this.materials.darkTitanium);
    catBody.position.y = 1.4 + ch * 0.275;
    catBody.castShadow = true;
    catBody.userData = { stageId: harnessStage.id };
    catGroup.add(catBody);
    this.pickableMeshes.push(catBody);

    const catGlass = new THREE.Mesh(new THREE.BoxGeometry(cw - 3, ch * 0.45, cd - 3), this.materials.obsidianGlass);
    catGlass.position.y = 1.4 + ch * 0.55 + ch * 0.225;
    catGlass.userData = { stageId: harnessStage.id };
    catGroup.add(catGlass);
    this.pickableMeshes.push(catGlass);

    for (let az = -cd / 2 + 16; az <= cd / 2 - 16; az += 28) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(cw + 8, 3.6, 4.2), violetMat);
      arch.position.set(0, ch + 2.4, az);
      catGroup.add(arch);
    }

    const catSignTex = this.createMonumentalWordSignTexture('CATEDRAL ARNÉS', 'LOOP · GUARDRAILS · MCP', '#7c5cbf');
    const catSign = new THREE.Mesh(new THREE.PlaneGeometry(54, 14), this.createEmissiveSignMaterial(catSignTex));
    catSign.position.set(0, 32, cd / 2 + 1.4);
    catGroup.add(catSign);
    group.add(catGroup);

    // Calzada que une 04 Arnés + agente (-343.2, -90) -> Robot (-270, -265) -> Catedral (-395, -420)
    const link1Len = Math.hypot(robotPos.x - (-HANGAR_X), robotPos.z - (-90));
    const link1 = new THREE.Mesh(new THREE.BoxGeometry(36, 0.8, link1Len), this.materials.compoundPadDark);
    link1.position.set((robotPos.x - HANGAR_X) * 0.5, 0.4, (robotPos.z - 90) * 0.5);
    link1.rotation.y = Math.atan2(robotPos.x - (-HANGAR_X), robotPos.z - (-90));
    link1.receiveShadow = true;
    group.add(link1);

    const link2Len = Math.hypot(cathedralPos.x - robotPos.x, cathedralPos.z - robotPos.z);
    const link2 = new THREE.Mesh(new THREE.BoxGeometry(32, 0.8, link2Len), this.materials.compoundPadDark);
    link2.position.set((cathedralPos.x + robotPos.x) * 0.5, 0.4, (cathedralPos.z + robotPos.z) * 0.5);
    link2.rotation.y = Math.atan2(cathedralPos.x - robotPos.x, cathedralPos.z - robotPos.z);
    link2.receiveShadow = true;
    group.add(link2);

    // B. Plaza circular del Robot Gigante en (-275, -305)
    const robotBaseUnits = 170 * 2;
    const robotScale = GIANT_ROBOT_HEIGHT_M / robotBaseUnits;

    const robotPlaza = new THREE.Mesh(new THREE.CylinderGeometry(74, 78, 1.2, 48), this.materials.districtSlabStone);
    robotPlaza.position.set(robotPos.x, 0.6, robotPos.z);
    robotPlaza.receiveShadow = true;
    robotPlaza.userData = { stageId: harnessStage.id };
    group.add(robotPlaza);
    this.pickableMeshes.push(robotPlaza);

    const robotCurb = new THREE.Mesh(new THREE.TorusGeometry(75.5, 1.5, 12, 48), violetMat);
    robotCurb.rotation.x = Math.PI / 2;
    robotCurb.position.set(robotPos.x, 1.25, robotPos.z);
    group.add(robotCurb);

    const robotGroup = new THREE.Group();
    robotGroup.position.set(robotPos.x, 0.8, robotPos.z);
    robotGroup.rotation.y = Math.atan2(0 - robotPos.x, 0 - robotPos.z);
    robotGroup.scale.setScalar(robotScale);
    group.add(robotGroup);

    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(58, 68, 12, 8), this.materials.darkCarbon);
    pedBase.position.y = 6;
    pedBase.castShadow = true;
    pedBase.userData = { stageId: harnessStage.id };
    robotGroup.add(pedBase);
    this.pickableMeshes.push(pedBase);

    // Piernas, torso, brazos, cabeza y cerebro LLMs (340 m)
    [-26, 26].forEach((legX) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(26, 12, 42), this.materials.darkCarbon);
      foot.position.set(legX, 18, 6);
      robotGroup.add(foot);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(13, 10.5, 64, 8), this.materials.mechaArmorSteel);
      shin.position.set(legX, 56, 0);
      shin.castShadow = true;
      robotGroup.add(shin);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(16, 13, 62, 8), this.materials.mechaArmorSteel);
      thigh.position.set(legX, 122, 0);
      thigh.castShadow = true;
      robotGroup.add(thigh);
    });

    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(68, 22, 42), this.materials.darkCarbon);
    pelvis.position.y = 158;
    robotGroup.add(pelvis);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(92, 84, 54), this.materials.mechaArmorSteel);
    torso.position.y = 212;
    torso.castShadow = true;
    torso.userData = { stageId: harnessStage.id };
    robotGroup.add(torso);
    this.pickableMeshes.push(torso);

    const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(74, 48, 14), goldMat);
    chestArmor.position.set(0, 220, 28);
    robotGroup.add(chestArmor);

    const coreHalo = new THREE.Mesh(new THREE.TorusGeometry(18, 2.2, 12, 32), this.materials.robotCoreCyan);
    coreHalo.position.set(0, 220, 36);
    robotGroup.add(coreHalo);

    const chestCore = new THREE.Mesh(new THREE.SphereGeometry(12, 20, 20), this.materials.robotCoreCyan);
    chestCore.position.set(0, 220, 35);
    robotGroup.add(chestCore);

    [-66, 66].forEach((shX, i) => {
      const shoulder = new THREE.Mesh(new THREE.BoxGeometry(34, 30, 36), this.materials.darkCarbon);
      shoulder.position.set(shX, 248, 0);
      shoulder.castShadow = true;
      robotGroup.add(shoulder);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(11, 10, 96, 8), this.materials.mechaArmorSteel);
      arm.position.set(shX, 192, 0);
      arm.castShadow = true;
      robotGroup.add(arm);
      this.animatedObjects.push({ type: 'robot-arm', mesh: arm, speed: 1.6, phase: i * Math.PI });
    });

    const head = new THREE.Mesh(new THREE.BoxGeometry(44, 34, 40), this.materials.darkCarbon);
    head.position.y = 286;
    head.castShadow = true;
    head.userData = { stageId: harnessStage.id };
    robotGroup.add(head);
    this.pickableMeshes.push(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(36, 9.5, 4), orangeMat);
    visor.position.set(0, 286, 20);
    robotGroup.add(visor);

    // Cerebro LLMs
    const brainDome = new THREE.Mesh(new THREE.SphereGeometry(32, 24, 24), this.materials.obsidianGlass);
    brainDome.position.y = 310;
    robotGroup.add(brainDome);

    const brainCore = new THREE.Mesh(new THREE.IcosahedronGeometry(18, 1), this.materials.brainGold);
    brainCore.position.y = 310;
    robotGroup.add(brainCore);
    this.animatedObjects.push({ type: 'rotate-y', mesh: brainCore, speed: 0.7 });

    // Aro LOOP vertical turquesa (8s órbita)
    const loopTurquoiseMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    this.emissiveSignMaterials.push(loopTurquoiseMat);

    const loopHalo = new THREE.Mesh(new THREE.TorusGeometry(110, 2.8, 12, 64), loopTurquoiseMat);
    loopHalo.position.set(0, 200, 0);
    robotGroup.add(loopHalo);

    const loopPod = new THREE.Mesh(new THREE.SphereGeometry(6.5, 16, 16), loopTurquoiseMat);
    robotGroup.add(loopPod);
    this.animatedObjects.push({
      type: 'loop-orbit',
      mesh: loopPod,
      centerX: 0,
      centerY: 200,
      radius: 110,
      z: 0
    });

    // Placa "AGENTE = LLM + LOOP + ARNÉS" al pie del pedestal
    const plaqueTex = this.createMonumentalWordSignTexture(
      'AGENTE = LLM + LOOP + ARNÉS',
      `ROBOT GIGANTE IA (${GIANT_ROBOT_HEIGHT_M}M) · JUNTO A 04 ARNÉS + AGENTE`,
      '#7c5cbf'
    );
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(116, 24), this.createEmissiveSignMaterial(plaqueTex));
    plaque.position.set(0, 14, 72);
    plaque.rotation.x = -0.35;
    robotGroup.add(plaque);

    this.scene.add(group);
  }

  /**
   * 14. ACTUALIZACIÓN POR FRAME (TORRE 100 % ESTÁTICA SIN LOD POR DISTANCIA + LÍNEA CI/CD)
   */
  update(delta, elapsed) {
    super.update(delta, elapsed);
    if (this.cicdLine && typeof this.cicdLine.update === 'function') {
      this.cicdLine.update(delta, elapsed, this.activeCamera?.position);
    }
    if (this._monitorLastDrawSec < 0 || elapsed - this._monitorLastDrawSec >= 0.11) {
      this._monitorLastDrawSec = elapsed;
      this.redrawDynamicMonitors(elapsed, false);
    }
  }
}
