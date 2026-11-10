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
  ARCHIVADOR_Z,
  OPERACIONES_Z,
  ENTRANCE_Z,
  PARKING_Z,
  FRAMEWORKS_CAMPUS_BOUNDS,
  TORRE_DEPARTMENTS_4
} from './concept4_data.js';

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
    this.towerLODState = null;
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
    this.buildFrameworksIACampus();
    this.buildGreenStripsWithTreesAndFence();
    this.buildFactoryLaboratoriesAndRobots();
    this.buildLeftHarnessCathedralAndGiantRobot();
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
      const inDistrictX = x > -1280 && x < 1380;
      const inDistrictZ = z > -950 && z < 1180;
      if (!inDistrictX && !inDistrictZ && x > -1100) {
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

    // Explanada central entre Centro de Operaciones y Archivador (para los edificios centrales y GitHub/GitLab/Bitbucket)
    const centralIsland = new THREE.Mesh(
      new THREE.BoxGeometry(224, 0.34, 304),
      this.materials.districtSlabStone
    );
    centralIsland.position.set(0, 0.17, (OPERACIONES_Z + ARCHIVADOR_Z) * 0.5); // Z = 337.5
    centralIsland.receiveShadow = true;
    this.scene.add(centralIsland);

    // Tramo sur del bulevar: desde los parqueaderos (+880) pasando por el letrero (+615) hasta bifurcación (+510)
    const southWalk = new THREE.Mesh(
      new THREE.BoxGeometry(58, 0.32, 390),
      this.materials.compoundPadDark
    );
    southWalk.position.set(0, 0.16, 705);
    southWalk.receiveShadow = true;
    this.scene.add(southWalk);

    const southRoad = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.42, 390),
      this.materials.serviceRoad
    );
    southRoad.position.set(0, 0.22, 705);
    southRoad.receiveShadow = true;
    this.scene.add(southRoad);

    // Tramo norte del bulevar: desde unión (+205) hasta la plaza (+165)
    const northLinkRoad = new THREE.Mesh(
      new THREE.BoxGeometry(34, 0.42, 56),
      this.materials.serviceRoad
    );
    northLinkRoad.position.set(0, 0.22, 185);
    northLinkRoad.receiveShadow = true;
    this.scene.add(northLinkRoad);

    // Bifurcación simétrica en dos carriles curvos que rodean Centro de Operaciones (+415) y Archivador (+260)
    [-1, 1].forEach((side) => {
      const laneCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 515),
        new THREE.Vector3(side * 68, 0, 495),
        new THREE.Vector3(side * 128, 0, 445),
        new THREE.Vector3(side * 128, 0, 340),
        new THREE.Vector3(side * 128, 0, 240),
        new THREE.Vector3(side * 68, 0, 198),
        new THREE.Vector3(0, 0, 185)
      ]);
      this.buildFlatRoadRibbon(laneCurve, 44, 10.5, this.materials.serviceRoad);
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
   *    Centro de Operaciones -> 01..04 (izq entrada->fondo) -> 05..08 (der fondo->entrada) -> Centro
   */
  buildSubtleWorkflowPath() {
    const xL = -(HANGAR_X - 96); // -247.20 m (pasillo frontal frente a los hangares izq.)
    const xR = HANGAR_X - 96;    // +247.20 m (pasillo frontal frente a los hangares der.)

    const flowPts = [
      new THREE.Vector3(-148, 0, OPERACIONES_Z), // Salida izquierda del Centro de Operaciones
      new THREE.Vector3(xL, 0, 450),             // 01 Frontend
      new THREE.Vector3(xL, 0, 270),             // 02 Backend
      new THREE.Vector3(xL, 0, 90),              // 03 Bases de datos
      new THREE.Vector3(xL, 0, -90),             // 04 Arnés + agente
      new THREE.Vector3(-135, 0, -205),          // Paso detrás de la plaza circular
      new THREE.Vector3(0, 0, -215),
      new THREE.Vector3(135, 0, -205),
      new THREE.Vector3(xR, 0, -90),             // 05 Pruebas
      new THREE.Vector3(xR, 0, 90),              // 06 Seguridad
      new THREE.Vector3(xR, 0, 270),             // 07 Deploy y monitoreo
      new THREE.Vector3(xR, 0, 450),             // 08 Análisis de resultados
      new THREE.Vector3(148, 0, OPERACIONES_Z)   // Retorno al Centro de Operaciones (cierre de ciclo)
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
      { name: 'MINUS BLOCKCHAIN', x: -145, z: ENTRANCE_Z, color: '#3b82f6' },
      { name: 'MINUS MARKETING', x: 145, z: ENTRANCE_Z, color: '#ec4899' }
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

    // Palmeras desde los parqueaderos (+880) hasta la bifurcación (+525)
    for (let z = 530; z <= 880; z += 40) {
      if (Math.abs(z - ENTRANCE_Z) < 22) continue;
      palmPositions.push({ x: -34, z });
      palmPositions.push({ x: 34, z });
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
   * Auxiliar para fusionar varias cajas en un único BufferGeometry estilizado (agente / escritorio)
   */
  mergeStylizedBoxes(parts) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    let vertexOffset = 0;

    parts.forEach(({ w, h, d, x = 0, y = 0, z = 0 }) => {
      const box = new THREE.BoxGeometry(w, h, d);
      box.translate(x, y, z);
      const posAttr = box.attributes.position;
      const normAttr = box.attributes.normal;
      const uvAttr = box.attributes.uv;
      const idx = box.index;

      for (let i = 0; i < posAttr.count; i++) {
        positions.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
        normals.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i));
        uvs.push(uvAttr.getX(i), uvAttr.getY(i));
      }
      for (let i = 0; i < idx.count; i++) {
        indices.push(idx.getX(i) + vertexOffset);
      }
      vertexOffset += posAttr.count;
      box.dispose();
    });

    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    merged.setIndex(indices);
    return merged;
  }

  /**
   * 9. SEDE DEVMINUS EN (0, 0): PRISMA CONSTANTE 120 × 120 m × 770 m,
   *    140 PISOS / 13 DEPARTAMENTOS OFICIALES, VIDRIO TRANSPARENTE Y AGENTES IA CON LOD GPU (< 400 m)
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
    const floorH = bodyH / numFloors; // 4.2143 m por piso

    const hqGroup = new THREE.Group();
    hqGroup.position.set(0, 0, 0);
    hqGroup.userData = { stageId: hqStage.id, stageData: hqStage };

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
    hqGroup.add(podiumPlinth);
    this.pickableMeshes.push(podiumPlinth);

    const podiumGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(96.5, 1.3, 10, 48),
      devMinusBlueMat
    );
    podiumGlowRing.rotation.x = Math.PI / 2;
    podiumGlowRing.position.y = 4.2;
    hqGroup.add(podiumGlowRing);

    // Núcleo estructural interior central (40 × 588 × 40 m) con franjas verticales DevMinus
    const innerCore = new THREE.Mesh(
      new THREE.BoxGeometry(40, bodyH - 2, 40),
      this.materials.darkCarbon
    );
    innerCore.position.y = bodyH * 0.5;
    innerCore.userData = { stageId: hqStage.id };
    hqGroup.add(innerCore);
    this.pickableMeshes.push(innerCore);

    [[-19.5, -19.5], [19.5, -19.5], [-19.5, 19.5], [19.5, 19.5]].forEach(([cx, cz]) => {
      const coreBeacon = new THREE.Mesh(new THREE.BoxGeometry(1.6, bodyH - 6, 1.6), devMinusBlueMat);
      coreBeacon.position.set(cx, bodyH * 0.5, cz);
      hqGroup.add(coreBeacon);
    });

    // 140 losas de piso (InstancedMesh) + parteluces horizontales por piso
    const slabGeo = new THREE.BoxGeometry(towerW - 3.2, 0.38, towerD - 3.2);
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.25
    });
    const slabInst = new THREE.InstancedMesh(slabGeo, slabMat, numFloors);
    slabInst.receiveShadow = true;

    const transomBarGeo = new THREE.BoxGeometry(towerW + 0.5, 0.32, 0.45);
    const transomMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.85
    });
    const transomInst = new THREE.InstancedMesh(transomBarGeo, transomMat, numFloors * 4);

    // Mapeo piso -> departamento oficial (1..140)
    const getDeptForFloor = (floorNum) =>
      TORRE_DEPARTMENTS_4.find((d) => floorNum >= d.pMin && floorNum <= d.pMax) || TORRE_DEPARTMENTS_4[0];

    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    let tIdx = 0;

    for (let f = 0; f < numFloors; f++) {
      const floorNum = f + 1;
      const y = f * floorH + 0.2;
      const dept = getDeptForFloor(floorNum);

      dummy.position.set(0, y, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      slabInst.setMatrixAt(f, dummy.matrix);

      // Tinte sutil de la losa según el color del departamento
      tmpColor.set('#2b3648').lerp(new THREE.Color(dept.color), 0.22);
      slabInst.setColorAt(f, tmpColor);

      // Parteluces perimetrales del piso
      const halfW = towerW * 0.5;
      const halfD = towerD * 0.5;
      const transomFaces = [
        { x: 0, z: halfD + 0.1, rotY: 0 },
        { x: 0, z: -halfD - 0.1, rotY: 0 },
        { x: halfW + 0.1, z: 0, rotY: Math.PI / 2 },
        { x: -halfW - 0.1, z: 0, rotY: Math.PI / 2 }
      ];
      transomFaces.forEach((tf) => {
        dummy.position.set(tf.x, y + 0.15, tf.z);
        dummy.rotation.set(0, tf.rotY, 0);
        dummy.updateMatrix();
        transomInst.setMatrixAt(tIdx++, dummy.matrix);
      });
    }
    slabInst.instanceMatrix.needsUpdate = true;
    if (slabInst.instanceColor) slabInst.instanceColor.needsUpdate = true;
    transomInst.instanceMatrix.needsUpdate = true;
    hqGroup.add(slabInst);
    hqGroup.add(transomInst);

    // 48 parteluces verticales metálicos en un único InstancedMesh
    const vMullionCoords = [];
    for (let m = -50; m <= 50; m += 10) {
      vMullionCoords.push({ x: m, z: towerD * 0.5 + 0.12 });
      vMullionCoords.push({ x: m, z: -towerD * 0.5 - 0.12 });
      vMullionCoords.push({ x: towerW * 0.5 + 0.12, z: m });
      vMullionCoords.push({ x: -towerW * 0.5 - 0.12, z: m });
    }
    // Esquinas estructurales
    [[-60, 60], [60, 60], [-60, -60], [60, -60]].forEach(([cx, cz]) => {
      vMullionCoords.push({ x: cx, z: cz });
    });
    const vMullionGeo = new THREE.BoxGeometry(0.42, bodyH, 0.42);
    const vMullionInst = new THREE.InstancedMesh(vMullionGeo, transomMat, vMullionCoords.length);
    vMullionCoords.forEach((mc, i) => {
      dummy.position.set(mc.x, bodyH * 0.5, mc.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      vMullionInst.setMatrixAt(i, dummy.matrix);
    });
    vMullionInst.instanceMatrix.needsUpdate = true;
    hqGroup.add(vMullionInst);

    // Identificación discreta de los 13 departamentos oficiales (banda sutil de piso inicio + placa en fachada sur)
    TORRE_DEPARTMENTS_4.forEach((dept) => {
      const bandY = (dept.pMin - 1) * floorH + 0.42;
      const bandMat = new THREE.MeshStandardMaterial({
        color: dept.color,
        emissive: dept.color,
        emissiveIntensity: 0.42,
        roughness: 0.28,
        metalness: 0.72
      });
      this.emissiveSignMaterials.push(bandMat);

      const frontBand = new THREE.Mesh(new THREE.BoxGeometry(towerW + 0.8, 0.55, 0.55), bandMat);
      frontBand.position.set(0, bandY, towerD * 0.5 + 0.2);
      hqGroup.add(frontBand);

      const backBand = frontBand.clone();
      backBand.position.set(0, bandY, -towerD * 0.5 - 0.2);
      hqGroup.add(backBand);

      const eastBand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, towerD + 0.8), bandMat);
      eastBand.position.set(towerW * 0.5 + 0.2, bandY, 0);
      hqGroup.add(eastBand);

      const westBand = eastBand.clone();
      westBand.position.set(-towerW * 0.5 - 0.2, bandY, 0);
      hqGroup.add(westBand);

      const plaqueTex = this.createMonumentalWordSignTexture(
        `${dept.range} · ${dept.label}`,
        'TORRE DEVMINUS · DEPARTAMENTO OFICIAL',
        dept.color
      );
      const plaqueMat = this.createEmissiveSignMaterial(plaqueTex);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(25, 3.6), plaqueMat);
      // Columna discreta en el extremo izquierdo de la fachada sur para dejar libre todo el ventanal central
      plaque.position.set(-44, bandY + 2.1, towerD * 0.5 + 0.55);
      plaque.userData = {
        stageId: hqStage.id,
        openConceptId: dept.id === 'ai-engineering' ? 'oficina-ai' : null
      };
      hqGroup.add(plaque);
      this.pickableMeshes.push(plaque);
    });

    // Uniformes GPU compartidos para los 2 niveles de LOD de agentes IA en la torre
    const towerUniforms = {
      uTime: { value: 0 },
      uFocusY: { value: 180 },
      uFocusHalfSpan: { value: 155 },
      uCloseActive: { value: 0 }
    };

    // NIVEL LEJANO (dist >= 400 m, o pisos fuera de la ventana activa en vista cercana):
    // Pantalla interior perimetral animada enteramente en GPU con siluetas de agentes y monitores
    const farBackdropMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.88,
      depthWrite: true
    });
    farBackdropMat.customProgramCacheKey = () => 'devminus-tower-far-v1';
    farBackdropMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = towerUniforms.uTime;
      shader.uniforms.uFocusY = towerUniforms.uFocusY;
      shader.uniforms.uFocusHalfSpan = towerUniforms.uFocusHalfSpan;
      shader.uniforms.uCloseActive = towerUniforms.uCloseActive;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vTowerLocalPos;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vTowerLocalPos = position;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          uniform float uFocusY;
          uniform float uFocusHalfSpan;
          uniform float uCloseActive;
          varying vec3 vTowerLocalPos;`
        )
        .replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>
          if (uCloseActive > 0.5 && abs(vTowerLocalPos.y + ${(bodyH * 0.5).toFixed(1)} - uFocusY) < uFocusHalfSpan) {
            discard;
          }
          float worldY = vTowerLocalPos.y + ${(bodyH * 0.5).toFixed(1)};
          float floorIdx = floor(worldY / ${floorH.toFixed(4)});
          float floorLocal = fract(worldY / ${floorH.toFixed(4)});
          float horizCoord = (abs(vTowerLocalPos.x) > abs(vTowerLocalPos.z)) ? vTowerLocalPos.z : vTowerLocalPos.x;
          float speed = 1.6 + 1.4 * fract(sin(floorIdx * 12.9898) * 43758.5453);
          float phase = fract(sin(floorIdx * 78.233) * 19341.23) * 40.0;
          float agentCell1 = mod(horizCoord + uTime * speed + phase, 26.0) - 13.0;
          float agentCell2 = mod(horizCoord - uTime * (speed * 0.85) + phase * 1.7, 32.0) - 16.0;
          float sil1 = step(abs(agentCell1), 1.15) * step(0.08, floorLocal) * step(floorLocal, 0.55);
          float sil2 = step(abs(agentCell2), 1.05) * step(0.08, floorLocal) * step(floorLocal, 0.52);
          float warmWindow = step(0.14, floorLocal) * step(floorLocal, 0.82);
          float deskGlow = warmWindow * (0.14 + 0.16 * step(0.45, fract(horizCoord * 0.08 + floorIdx * 0.37)));
          vec3 col = mix(vec3(0.05, 0.08, 0.14), vec3(0.24, 0.45, 0.72), deskGlow);
          col = mix(col, vec3(0.75, 0.90, 1.0), clamp(sil1 + sil2, 0.0, 1.0) * 0.78);
          gl_FragColor = vec4(col, 0.84);`
        );
    };

    const farBackdropMesh = new THREE.Mesh(
      new THREE.BoxGeometry(towerW - 14, bodyH - 4, towerD - 14),
      farBackdropMat
    );
    farBackdropMesh.position.y = bodyH * 0.5;
    hqGroup.add(farBackdropMesh);

    // NIVEL CERCANO (dist < 400 m): Escritorios, monitores y agentes IA 3D animados en GPU
    const closeInteriorGroup = new THREE.Group();
    closeInteriorGroup.visible = false;

    const addGpuFloorCullShader = (material, animatedWalk = false, seatedBob = false) => {
      material.customProgramCacheKey = () =>
        `devminus-tower-${animatedWalk ? 'walk' : seatedBob ? 'seat' : 'desk'}-v1`;
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = towerUniforms.uTime;
        shader.uniforms.uFocusY = towerUniforms.uFocusY;
        shader.uniforms.uFocusHalfSpan = towerUniforms.uFocusHalfSpan;
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            attribute float aFloorY;
            attribute float aSeed;
            ${animatedWalk ? 'attribute vec2 aWalkSpan;' : ''}
            uniform float uTime;
            uniform float uFocusY;
            uniform float uFocusHalfSpan;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            if (abs(aFloorY - uFocusY) > uFocusHalfSpan) {
              transformed = vec3(0.0);
            } else {
              ${
                animatedWalk
                  ? `float spd = 0.11 + 0.05 * fract(aSeed);
                     float ping = abs(mod(uTime * spd + aSeed, 2.0) - 1.0) * 2.0 - 1.0;
                     transformed.x += ping * aWalkSpan.x;
                     transformed.z += ping * aWalkSpan.y;
                     transformed.y += abs(sin(uTime * 6.8 + aSeed * 12.0)) * 0.14;`
                  : seatedBob
                  ? `transformed.y += sin(uTime * 3.4 + aSeed * 19.0) * 0.06;`
                  : ''
              }
            }`
          );
      };
    };

    const deskCountPerFloor = 8;
    const totalDesks = numFloors * deskCountPerFloor;

    const deskGeo = this.mergeStylizedBoxes([
      { w: 4.4, h: 0.24, d: 2.0, y: 0.92 },
      { w: 0.28, h: 0.92, d: 1.8, x: -2.0, y: 0.46 },
      { w: 0.28, h: 0.92, d: 1.8, x: 2.0, y: 0.46 }
    ]);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.5 });
    addGpuFloorCullShader(deskMat, false, false);
    const deskInst = new THREE.InstancedMesh(deskGeo, deskMat, totalDesks);

    const monitorGeo = new THREE.BoxGeometry(2.6, 0.9, 0.14);
    monitorGeo.translate(0, 1.5, -0.4);
    const monitorMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    addGpuFloorCullShader(monitorMat, false, false);
    const monitorInst = new THREE.InstancedMesh(monitorGeo, monitorMat, totalDesks);

    const agentGeo = this.mergeStylizedBoxes([
      { w: 0.62, h: 0.85, d: 0.42, y: 1.15 }, // torso
      { w: 0.44, h: 0.44, d: 0.44, y: 1.82 }, // cabeza
      { w: 0.26, h: 0.72, d: 0.28, x: -0.16, y: 0.36 },
      { w: 0.26, h: 0.72, d: 0.28, x: 0.16, y: 0.36 }
    ]);
    const seatedMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      roughness: 0.35
    });
    addGpuFloorCullShader(seatedMat, false, true);
    const seatedInst = new THREE.InstancedMesh(agentGeo, seatedMat, totalDesks);

    const walkMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x93c5fd,
      emissiveIntensity: 0.55,
      roughness: 0.3
    });
    addGpuFloorCullShader(walkMat, true, false);
    const walkInst = new THREE.InstancedMesh(agentGeo, walkMat, totalDesks);

    const deskFloorY = new Float32Array(totalDesks);
    const deskSeed = new Float32Array(totalDesks);
    const walkFloorY = new Float32Array(totalDesks);
    const walkSeed = new Float32Array(totalDesks);
    const walkSpan = new Float32Array(totalDesks * 2);

    const deskSlots = [
      { x: -34, z: 36, rotY: 0 },
      { x: 34, z: 36, rotY: 0 },
      { x: -34, z: -36, rotY: Math.PI },
      { x: 34, z: -36, rotY: Math.PI },
      { x: -38, z: 0, rotY: Math.PI / 2 },
      { x: 38, z: 0, rotY: -Math.PI / 2 },
      { x: 0, z: 38, rotY: 0 },
      { x: 0, z: -38, rotY: Math.PI }
    ];

    const walkPaths = [
      { x: -16, z: 50, dx: 28, dz: 0 },
      { x: 18, z: 50, dx: -26, dz: 0 },
      { x: -16, z: -50, dx: 28, dz: 0 },
      { x: 18, z: -50, dx: -26, dz: 0 },
      { x: 50, z: -16, dx: 0, dz: 28 },
      { x: 50, z: 18, dx: 0, dz: -26 },
      { x: -50, z: -16, dx: 0, dz: 28 },
      { x: -50, z: 18, dx: 0, dz: -26 }
    ];

    let aIdx = 0;
    const monitorCol = new THREE.Color();
    const agentCol = new THREE.Color();

    for (let f = 0; f < numFloors; f++) {
      const floorNum = f + 1;
      const baseY = f * floorH + 0.40;
      const dept = getDeptForFloor(floorNum);

      for (let s = 0; s < deskCountPerFloor; s++) {
        const slot = deskSlots[s];
        const wp = walkPaths[s];

        deskFloorY[aIdx] = baseY;
        deskSeed[aIdx] = (f * 7 + s * 13) * 0.137;
        walkFloorY[aIdx] = baseY;
        walkSeed[aIdx] = ((f * 11 + s * 17) % 97) / 48.5;
        walkSpan[aIdx * 2] = wp.dx;
        walkSpan[aIdx * 2 + 1] = wp.dz;

        // Escritorio + monitor
        dummy.position.set(slot.x, baseY, slot.z);
        dummy.rotation.set(0, slot.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        deskInst.setMatrixAt(aIdx, dummy.matrix);
        monitorInst.setMatrixAt(aIdx, dummy.matrix);

        monitorCol.set(dept.color).lerp(new THREE.Color(0x93c5fd), 0.45);
        monitorInst.setColorAt(aIdx, monitorCol);

        // Agente sentado frente al escritorio
        const offZ = Math.cos(slot.rotY) * 1.1;
        const offX = Math.sin(slot.rotY) * 1.1;
        dummy.position.set(slot.x + offX, baseY, slot.z + offZ);
        dummy.rotation.set(0, slot.rotY, 0);
        dummy.updateMatrix();
        seatedInst.setMatrixAt(aIdx, dummy.matrix);
        agentCol.set(0xe2e8f0).lerp(new THREE.Color(dept.color), 0.35);
        seatedInst.setColorAt(aIdx, agentCol);

        // Agente caminando cerca de la fachada vidriada (rotación 0 -> desplazamiento GPU exacto)
        dummy.position.set(wp.x, baseY, wp.z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        walkInst.setMatrixAt(aIdx, dummy.matrix);
        agentCol.set(0xf8fafc).lerp(new THREE.Color(dept.color), 0.45);
        walkInst.setColorAt(aIdx, agentCol);

        aIdx++;
      }
    }

    deskGeo.setAttribute('aFloorY', new THREE.InstancedBufferAttribute(deskFloorY, 1));
    deskGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(deskSeed, 1));
    monitorGeo.setAttribute('aFloorY', new THREE.InstancedBufferAttribute(deskFloorY, 1));
    monitorGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(deskSeed, 1));

    const seatedGeo = agentGeo.clone();
    seatedGeo.setAttribute('aFloorY', new THREE.InstancedBufferAttribute(deskFloorY, 1));
    seatedGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(deskSeed, 1));
    seatedInst.geometry = seatedGeo;

    const walkGeo = agentGeo.clone();
    walkGeo.setAttribute('aFloorY', new THREE.InstancedBufferAttribute(walkFloorY, 1));
    walkGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(walkSeed, 1));
    walkGeo.setAttribute('aWalkSpan', new THREE.InstancedBufferAttribute(walkSpan, 2));
    walkInst.geometry = walkGeo;

    [deskInst, monitorInst, seatedInst, walkInst].forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.frustumCulled = false;
      closeInteriorGroup.add(inst);
    });
    hqGroup.add(closeInteriorGroup);

    // Muro cortina transparente perimetral (120 × 120 × 590 m) que refleja el cielo
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xa6d8ff,
      transparent: true,
      opacity: 0.26,
      metalness: 0.88,
      roughness: 0.06,
      envMapIntensity: 1.65,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const glassEnvelope = new THREE.Mesh(
      new THREE.BoxGeometry(towerW, bodyH, towerD),
      glassMat
    );
    glassEnvelope.position.y = bodyH * 0.5;
    glassEnvelope.userData = { stageId: hqStage.id };
    hqGroup.add(glassEnvelope);
    this.pickableMeshes.push(glassEnvelope);

    // Corona discreta (590 -> 615 m) y aguja hasta 770 m manteniendo la sección constante
    const crownFrame = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 0.6, crownH, towerD + 0.6),
      this.materials.darkCarbon
    );
    crownFrame.position.y = bodyH + crownH * 0.5;
    crownFrame.userData = { stageId: hqStage.id };
    hqGroup.add(crownFrame);
    this.pickableMeshes.push(crownFrame);

    const crownGlass = new THREE.Mesh(
      new THREE.BoxGeometry(towerW - 4, crownH - 2, towerD - 4),
      glassMat
    );
    crownGlass.position.y = bodyH + crownH * 0.5;
    hqGroup.add(crownGlass);

    const crownBeaconBand = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 1.8, 1.8, towerD + 1.8),
      devMinusBlueMat
    );
    crownBeaconBand.position.y = bodyH + crownH - 1.5;
    hqGroup.add(crownBeaconBand);

    const spireBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 6.2, 42, 16),
      this.materials.darkCarbon
    );
    spireBase.position.y = bodyH + crownH + 21;
    hqGroup.add(spireBase);

    const spireNeedle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 3.0, totalH - (bodyH + crownH + 42), 12),
      this.materials.mechaArmorSteel
    );
    spireNeedle.position.y = bodyH + crownH + 42 + (totalH - (bodyH + crownH + 42)) * 0.5;
    hqGroup.add(spireNeedle);

    const spireTipBeacon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 12), devMinusBlueMat);
    spireTipBeacon.position.y = totalH;
    hqGroup.add(spireTipBeacon);

    // Helipuerto H1 en voladizo a 547 m fuera de la fachada sur (z = +84 m, fuera de z = +60 m)
    const heliCenterZ = 84;
    const heliY = 547;

    [-14, 14].forEach((bx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 34), this.materials.darkCarbon);
      strut.position.set(bx, heliY - 8.5, 68);
      strut.rotation.x = -0.45;
      hqGroup.add(strut);
    });

    const heliPadDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(21, 18, 2.2, 32),
      this.materials.compoundPadDark
    );
    heliPadDeck.position.set(0, heliY, heliCenterZ);
    heliPadDeck.userData = { stageId: hqStage.id };
    hqGroup.add(heliPadDeck);
    this.pickableMeshes.push(heliPadDeck);

    const heliPadRing = new THREE.Mesh(new THREE.TorusGeometry(19.5, 0.75, 10, 40), devMinusBlueMat);
    heliPadRing.rotation.x = Math.PI / 2;
    heliPadRing.position.set(0, heliY + 1.15, heliCenterZ);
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

    this.towerLODState = {
      uniforms: towerUniforms,
      closeInteriorGroup,
      farBackdropMesh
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
   * 10. LOS 8 HANGARES EN COLUMNAS (4+4) + CENTRO DE OPERACIONES Y ARCHIVADOR EN EL EJE CENTRAL
   */
  buildSymmetricHangarsAndCentralBuildings() {
    this.stages.forEach((stage) => {
      if (stage.isTower || stage.isPartnerTower || stage.isFactoryLab || stage.isCampusFramework) return;
      this.buildSingleHangarStage(stage);
    });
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
    // - Eje central (X=0): mira al Sur (+Z -> -X local rotado -Math.PI/2)
    // - Columna izq (X<0): mira al Este (+X -> Math.PI)
    // - Columna der / Campus Frameworks (X>0): mira al Oeste (-X -> 0)
    if (stage.isCentralAxis) {
      group.rotation.y = -Math.PI / 2;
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

    const wallN = new THREE.Mesh(new THREE.BoxGeometry(w, lowerH, wallThick), this.materials.darkTitanium);
    wallN.position.set(0, 1.3 + lowerH / 2, -d / 2);
    wallN.castShadow = true;
    wallN.userData = { stageId: stage.id };
    group.add(wallN);
    this.pickableMeshes.push(wallN);

    const wallS = wallN.clone();
    wallS.position.set(0, 1.3 + lowerH / 2, d / 2);
    wallS.userData = { stageId: stage.id };
    group.add(wallS);
    this.pickableMeshes.push(wallS);

    const wallW = new THREE.Mesh(new THREE.BoxGeometry(wallThick, lowerH, d), this.materials.darkTitanium);
    wallW.position.set(-w / 2, 1.3 + lowerH / 2, 0);
    wallW.castShadow = true;
    wallW.userData = { stageId: stage.id };
    group.add(wallW);
    this.pickableMeshes.push(wallW);

    const wallE = wallW.clone();
    wallE.position.set(w / 2, 1.3 + lowerH / 2, 0);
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
      if (stage.isCentralAxis) {
        roofPaintPlane.rotation.z = Math.PI / 2;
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

    this.buildInteriorFlowScreen(group, stage, w, wallTopH, d, accentMat);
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
    repoWrap.position.set(0, 0, OPERACIONES_Z);

    const specs = [
      { tool: stage.minorNavesRow[0], x: -86, z: 0, w: 20, h: 20, d: 22 },   // GitLab al oeste
      { tool: stage.minorNavesRow[1], x: 0, z: -68, w: 26, h: 24, d: 20 },  // GitHub principal detrás (hacia Archivador)
      { tool: stage.minorNavesRow[2], x: 86, z: 0, w: 20, h: 20, d: 22 }     // Bitbucket al este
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

    // Bordillo y seto verde bajo perimetral (con acceso abierto de 60 m en cara oeste z ∈ [500..560])
    const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2f6f36, roughness: 0.85 });
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0x8e7cc3,
      emissive: 0x8e7cc3,
      emissiveIntensity: 0.28,
      roughness: 0.35,
      metalness: 0.65
    });
    this.emissiveSignMaterials.push(curbMat);

    // Bordes Norte, Sur y Este continuos
    [
      { x: cx, z: zMin, bw: w, bd: 3.2 },
      { x: cx, z: zMax, bw: w, bd: 3.2 },
      { x: xMax, z: cz, bw: 3.2, bd: d }
    ].forEach((b) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(b.bw, 0.85, b.bd * 0.65), curbMat);
      curb.position.set(b.x, 0.45, b.z);
      campusGroup.add(curb);

      const hedge = new THREE.Mesh(new THREE.BoxGeometry(b.bw, 2.2, b.bd), hedgeMat);
      hedge.position.set(b.x, 1.35, b.z);
      hedge.castShadow = true;
      campusGroup.add(hedge);
    });

    // Borde Oeste dividido en dos tramos para dejar el paso central hacia el campus (z = 500..560)
    const westNorthLen = 500 - zMin; // 115 m
    const westSouthLen = zMax - 560; // 115 m
    [
      { z: zMin + westNorthLen * 0.5, len: westNorthLen },
      { z: 560 + westSouthLen * 0.5, len: westSouthLen }
    ].forEach((seg) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, seg.len), curbMat);
      curb.position.set(xMin, 0.45, seg.z);
      campusGroup.add(curb);

      const hedge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, seg.len), hedgeMat);
      hedge.position.set(xMin, 1.35, seg.z);
      hedge.castShadow = true;
      campusGroup.add(hedge);
    });

    // Sendero interno del campus conectando la entrada oeste con los 5 hangares
    const campusAisle = new THREE.Mesh(
      new THREE.BoxGeometry(w - 30, 0.65, 22),
      this.materials.serviceRoad
    );
    campusAisle.position.set(cx, 0.35, cz);
    campusAisle.receiveShadow = true;
    campusGroup.add(campusAisle);

    // Letrero de entrada del campus "FRAMEWORKS DE IA" en el acceso oeste (586, 0, 530)
    const gateGroup = new THREE.Group();
    gateGroup.position.set(xMin - 4, 0, cz);
    [ -24, 24 ].forEach((pz) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(4.2, 25, 4.2), this.materials.darkCarbon);
      pylon.position.set(0, 12.5, pz);
      pylon.castShadow = true;
      gateGroup.add(pylon);
    });
    const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 8.8, 56), this.materials.darkTitanium);
    gateBeam.position.set(0, 23, 0);
    gateBeam.castShadow = true;
    gateGroup.add(gateBeam);

    const gateTex = this.createMonumentalWordSignTexture(
      'FRAMEWORKS DE IA',
      'CAMPUS DE ORQUESTACIÓN · TRAZAS · RAG',
      '#8e7cc3'
    );
    const gateMat = this.createEmissiveSignMaterial(gateTex);
    const gateWestFace = new THREE.Mesh(new THREE.PlaneGeometry(52, 8.0), gateMat);
    gateWestFace.rotation.y = -Math.PI / 2;
    gateWestFace.position.set(-2.5, 23, 0);
    gateGroup.add(gateWestFace);

    const gateSouthPlaque = new THREE.Mesh(new THREE.PlaneGeometry(34, 7.0), gateMat);
    gateSouthPlaque.position.set(16, 7.5, 34);
    gateGroup.add(gateSouthPlaque);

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
      for (let ax = -36; ax <= 36; ax += 24) {
        for (let az = -20; az <= 20; az += 20) {
          const cabinet = new THREE.Mesh(
            new THREE.BoxGeometry(12, 22, 8),
            this.materials.darkTitanium
          );
          cabinet.position.set(ax, 12.5, az);
          group.add(cabinet);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(12.5, 2, 8.5), accentMat);
          cap.position.set(ax, 23.5, az);
          group.add(cap);
        }
      }
      return;
    }

    this.buildHighContrastMachinery(group, stage, accentMat);
  }

  /**
   * 11. FRANJAS VERDES CON ÁRBOLES Y CERCA A ±3.8 U (±501.60 m), CUBRIENDO TODAS LAS FILAS
   */
  buildGreenStripsWithTreesAndFence() {
    const stripXPositions = [-GREEN_X, GREEN_X];
    const zMin = -180;
    const zMax = 555;
    const lenZ = zMax - zMin; // 735 m
    const centerZ = (zMin + zMax) * 0.5;
    const stripW = 24;

    const turfMat = new THREE.MeshStandardMaterial({ color: 0x2f6f36, roughness: 0.88 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xbcb096, roughness: 0.72 });
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3b8a3e, roughness: 0.75 });

    const treeLocations = [];
    const postLocations = [];

    stripXPositions.forEach((sx) => {
      const turf = new THREE.Mesh(new THREE.BoxGeometry(stripW, 0.7, lenZ), turfMat);
      turf.position.set(sx, 0.35, centerZ);
      turf.receiveShadow = true;
      this.scene.add(turf);

      [-stripW / 2 - 0.5, stripW / 2 + 0.5].forEach((dx) => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, lenZ + 2), curbMat);
        curb.position.set(sx + dx, 0.45, centerZ);
        curb.receiveShadow = true;
        this.scene.add(curb);

        [2.2, 4.2].forEach((ry) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, lenZ), fenceMat);
          rail.position.set(sx + dx, ry, centerZ);
          this.scene.add(rail);
        });

        for (let pz = zMin; pz <= zMax; pz += 14) {
          postLocations.push({ x: sx + dx, z: pz });
        }
      });

      for (let tz = zMin + 14; tz <= zMax - 14; tz += 22) {
        treeLocations.push({ x: sx - 5.2, z: tz });
        treeLocations.push({ x: sx + 5.2, z: tz + 10 });
      }
    });

    const postGeo = new THREE.BoxGeometry(0.45, 5.2, 0.45);
    postGeo.translate(0, 2.6, 0);
    const postInst = new THREE.InstancedMesh(postGeo, fenceMat, postLocations.length);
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
   * 12. LABORATORIOS TIPO FÁBRICA EN ±5.6 U (±739.20 m) + ROBOTS + LOTE VACÍO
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
        facingDir: -1,
        globe: null,
        robot: { name: 'GROK', logoType: 'grok', x: ROBOT_X }
      },
      {
        stageId: 'edificio-binance',
        name: 'BINANCE',
        sub: 'CRYPTO INFRASTRUCTURE PLANT',
        colorHex: '#e0ae27',
        facingDir: -1,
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

    const cathedralPos = { x: -395, z: -420 };
    const robotPos = { x: -270, z: -265 };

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
   * 14. ACTUALIZACIÓN POR FRAME (INCLUYE LOD GPU < 400 M PARA AGENTES IA DENTRO DE LA TORRE)
   */
  update(delta, elapsed, cameraPos = null) {
    super.update(delta, elapsed);

    if (this.towerLODState) {
      const { uniforms, closeInteriorGroup } = this.towerLODState;
      uniforms.uTime.value = elapsed;

      if (cameraPos) {
        const clampedTowerY = THREE.MathUtils.clamp(cameraPos.y, 0, 590);
        const towerDist = Math.hypot(cameraPos.x, cameraPos.y - clampedTowerY, cameraPos.z);
        const isClose = towerDist < 400;
        closeInteriorGroup.visible = isClose;
        uniforms.uCloseActive.value = isClose ? 1.0 : 0.0;
        if (isClose) {
          uniforms.uFocusY.value = THREE.MathUtils.clamp(cameraPos.y, 45, 550);
        }
      }
    }
  }
}
