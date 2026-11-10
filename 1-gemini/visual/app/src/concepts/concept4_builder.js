import * as THREE from 'three';
import { Concept3Builder } from './concept3_builder.js';
import {
  GIANT_ROBOT_HEIGHT_M,
  DISTRICTS_4,
  UNIT_U,
  HANGAR_W,
  HANGAR_D,
  HANGAR_H,
  LAB_W,
  LAB_D,
  LAB_H
} from './concept4_data.js';

/**
 * ============================================================================
 * CONCEPTO 4: DISTRITO SIMÉTRICO "LABORATORIOS DE IA Y EMPRESAS" (U = 132 m)
 * ============================================================================
 * Reutiliza materiales, texturas, marcadores y modelos base de Concept3Builder
 * sin modificar concept3.
 */
export class Concept4Builder extends Concept3Builder {
  constructor(scene, stages) {
    super(scene, stages);
    // Sede DevMinus en (0, 0, 0) -> helipuerto a 547 m en cara sur (0, 547.2, 34)
    this.helicopterState.basePosition.set(0, 547.2, 34);
    this.helicopterState.flightRadius = 320;
  }

  buildAll() {
    this.buildTerrainAndPlaza();
    this.buildWestSeaAndBeach();
    this.buildDistrictZones();
    this.buildBoulevardAndServiceRoads();
    this.buildCeremonialEntranceGate();
    this.buildPortalBuildings();
    this.buildBoulevardPalms();
    this.buildDistantDubaiLandmarks();
    this.buildDevMinusHeadquarters();
    this.buildSymmetricHangars();
    this.buildGreenStripsWithTreesAndFence();
    this.buildFactoryLaboratoriesAndRobots();
    this.buildRearParkHarnessAndMinorNaves();
  }

  /**
   * 1. SUELO, DUNAS PERIMETRALES, PLAZA CIRCULAR (RADIO 1.25 U = 165 m) Y BULEVAR CENTRAL
   */
  buildTerrainAndPlaza() {
    const terrainSize = 14000;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, 40, 40);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const inDistrictX = x > -1050 && x < 1050;
      const inDistrictZ = z > -850 && z < 850;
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
    const plazaRadius = 1.25 * UNIT_U; // 165 m
    const centralPlazaMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(plazaRadius, plazaRadius + 4, 0.38, 72),
      this.materials.compoundPadDark
    );
    centralPlazaMesh.position.set(0, 0.19, 0);
    centralPlazaMesh.receiveShadow = true;
    this.scene.add(centralPlazaMesh);

    const devMinusBlueRimMat = new THREE.MeshStandardMaterial({
      color: 0x4b8dff,
      emissive: 0x4b8dff,
      emissiveIntensity: 0.5,
      roughness: 0.25,
      metalness: 0.8
    });
    this.emissiveSignMaterials.push(devMinusBlueRimMat);

    const centralPlazaRim = new THREE.Mesh(
      new THREE.TorusGeometry(plazaRadius + 1.2, 1.1, 8, 72),
      devMinusBlueRimMat
    );
    centralPlazaRim.rotation.x = Math.PI / 2;
    centralPlazaRim.position.set(0, 0.42, 0);
    this.scene.add(centralPlazaRim);

    // Bulevar central recto desde la plaza (0, 0) hasta el letrero de entrada (0, 4.09 U = 539.88 m)
    const entryZ = 4.09 * UNIT_U; // 539.88 m
    const boulevardLen = entryZ + 20;
    const boulevardWalk = new THREE.Mesh(
      new THREE.BoxGeometry(58, 0.32, boulevardLen),
      this.materials.compoundPadDark
    );
    boulevardWalk.position.set(0, 0.16, entryZ * 0.5);
    boulevardWalk.receiveShadow = true;
    this.scene.add(boulevardWalk);

    const boulevardRoad = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.42, entryZ - 40),
      this.materials.serviceRoad
    );
    boulevardRoad.position.set(0, 0.22, entryZ * 0.5 + 10);
    boulevardRoad.receiveShadow = true;
    this.scene.add(boulevardRoad);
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
   * 3. LOSAS DE ZONIFICACIÓN SIMÉTRICA DE HANGARES Y LABORATORIOS
   */
  buildDistrictZones() {
    DISTRICTS_4.forEach((district) => {
      const { xMin, xMax, zMin, zMax } = district.bounds;
      const w = xMax - xMin;
      const d = zMax - zMin;
      const cx = (xMin + xMax) * 0.5;
      const cz = (zMin + zMax) * 0.5;

      const slabMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.48, d),
        this.materials.districtSlabStone
      );
      slabMesh.position.set(cx, 0.24, cz);
      slabMesh.receiveShadow = true;
      this.scene.add(slabMesh);

      const curbMat = new THREE.MeshStandardMaterial({
        color: district.accentHex,
        emissive: district.accentHex,
        emissiveIntensity: 0.4,
        roughness: 0.3,
        metalness: 0.75
      });
      this.emissiveSignMaterials.push(curbMat);

      const curbThick = 2.6;
      const curbH = 1.05;
      const curbY = 0.55;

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
   * 4. VÍAS DE SERVICIO SIMÉTRICAS ENTRE EL BULEVAR, LA PLAZA Y LAS COLUMNAS DE HANGARES
   */
  buildBoulevardAndServiceRoads() {
    // Dos avenidas longitudinales paralelas al bulevar frente a cada columna de hangares (X = ±184 m)
    [-184, 184].forEach((rx) => {
      const colRoad = new THREE.Mesh(
        new THREE.BoxGeometry(18, 0.36, 650),
        this.materials.serviceRoad
      );
      colRoad.position.set(rx, 0.2, 180);
      colRoad.receiveShadow = true;
      this.scene.add(colRoad);
    });

    // Conectores transversales al bulevar en el frente (Z = +505 m) y al borde de la plaza
    const frontCross = new THREE.Mesh(
      new THREE.BoxGeometry(386, 0.34, 18),
      this.materials.serviceRoad
    );
    frontCross.position.set(0, 0.2, 505);
    frontCross.receiveShadow = true;
    this.scene.add(frontCross);
  }

  /**
   * 5. LETRERO DE ENTRADA "DEVMINUS" EN (0, 0, +4.09 U = +539.88 m)
   */
  buildCeremonialEntranceGate() {
    const entryZ = 4.09 * UNIT_U; // 539.88 m
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, entryZ);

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
   * 6. PORTAL DE ENTRADA: MINUS BLOCKCHAIN (-135, +539.88) Y MINUS MARKETING (+135, +539.88)
   *    CON ALTURA MÁXIMA DE 92 m (PARA QUE LA SEDE DEVMINUS SEA LA ÚNICA TORRE)
   */
  buildPortalBuildings() {
    const entryZ = 4.09 * UNIT_U; // 539.88 m
    const portalSpecs = [
      { name: 'MINUS BLOCKCHAIN', sub: 'CAMPUS BLOCKCHAIN // WEB3', x: -135, z: entryZ, color: '#3b82f6' },
      { name: 'MINUS MARKETING', sub: 'FÁBRICA DE CONTENIDOS Y VENTAS', x: 135, z: entryZ, color: '#ec4899' }
    ];

    portalSpecs.forEach((p) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(p.x, 0, p.z);

      const baseW = 48;
      const hTotal = 92; // Altura máxima 92 m (igual a 2h)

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
        emissiveIntensity: 0.55,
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

      const crownTex = this.createSignboardTexture(
        { id: p.name, color: p.color },
        p.name
      );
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
   * 7. PALMERAS DEL BULEVAR Y BORDE DE LA PLAZA CIRCULAR (SIN OBSTACULIZAR LA VISTA CENTRAL)
   */
  buildBoulevardPalms() {
    const palmPositions = [];
    const entryZ = 4.09 * UNIT_U; // 539.88 m
    const plazaR = 1.25 * UNIT_U; // 165 m

    // Palmeras flanqueando el bulevar desde el borde sur de la plaza hasta la entrada
    for (let z = plazaR + 18; z <= entryZ - 26; z += 36) {
      palmPositions.push({ x: -34, z });
      palmPositions.push({ x: 34, z });
    }

    // Palmeras alrededor de la plaza circular de radio 165 m (dejando libre el eje central X=0)
    const ringCount = 28;
    for (let i = 0; i < ringCount; i++) {
      const ang = (i / ringCount) * Math.PI * 2;
      const px = Math.cos(ang) * (plazaR + 8);
      const pz = Math.sin(ang) * (plazaR + 8);
      if (Math.abs(px) < 44) continue;
      palmPositions.push({ x: px, z: pz });
    }

    const count = palmPositions.length;
    const trunkGeo = new THREE.CylinderGeometry(0.42, 0.72, 14, 7);
    trunkGeo.translate(0, 7, 0);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x7b5e43,
      roughness: 0.9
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
      const scale = 0.85 + (seed % 1) * 0.4;
      dummy.position.set(p.x, 0.3, p.z);
      dummy.rotation.set(0, (seed * Math.PI * 2) % (Math.PI * 2), 0);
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
   * 8. SEDE DEVMINUS EN (0, 0): MODELO CONSERVADO + BRILLO AZUL DEVMINUS (#4b8dff)
   */
  buildDevMinusHeadquarters() {
    this.buildDevMinusSupertallSkyscraper();

    const hqGroup = this.buildingGroups.get('rascacielos-corporativo');
    if (!hqGroup) return;

    const devMinusBlueMat = new THREE.MeshStandardMaterial({
      color: 0x4b8dff,
      emissive: 0x4b8dff,
      emissiveIntensity: 0.78,
      roughness: 0.2,
      metalness: 0.75
    });
    this.emissiveSignMaterials.push(devMinusBlueMat);

    // Anillo luminoso DevMinus (#4b8dff) en el podio y cinturones de la torre (sin cambiar su silueta)
    const podiumGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(96.5, 1.3, 10, 48),
      devMinusBlueMat
    );
    podiumGlowRing.rotation.x = Math.PI / 2;
    podiumGlowRing.position.y = 4.2;
    hqGroup.add(podiumGlowRing);

    const bodyScaleY = 590 / 491.5;
    [
      { w: 84, y: 107 * bodyScaleY, rot: 0 },
      { w: 70, y: 212 * bodyScaleY, rot: 0.06 },
      { w: 56, y: 317 * bodyScaleY, rot: 0.12 },
      { w: 44, y: 417 * bodyScaleY, rot: 0.18 },
      { w: 32, y: 491 * bodyScaleY, rot: 0.24 }
    ].forEach((b) => {
      const blueBelt = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 3.4, 1.3, b.w + 3.4),
        devMinusBlueMat
      );
      blueBelt.position.y = b.y;
      blueBelt.rotation.y = b.rot;
      hqGroup.add(blueBelt);
    });

    // Baliza azul propia DevMinus en la base de la aguja
    const crownBeaconRing = new THREE.Mesh(
      new THREE.TorusGeometry(13.5, 0.85, 10, 32),
      devMinusBlueMat
    );
    crownBeaconRing.rotation.x = Math.PI / 2;
    crownBeaconRing.position.y = 592;
    hqGroup.add(crownBeaconRing);
  }

  /**
   * 9. 12 HANGARES EN DOS COLUMNAS SIMÉTRICAS (X = ±2.08 U = ±274.56 m),
   *    TAMAÑO 132 m (X) × 81.8 m (Z) × 46 m (Y).
   *    (Sin filas traseras para no invadir la franja verde en X = ±3.07 U).
   */
  buildSymmetricHangars() {
    this.stages.forEach((stage) => {
      if (stage.isTower || stage.isPartnerTower || stage.isFactoryLab) return;

      const group = new THREE.Group();
      group.position.set(stage.position.x, stage.position.y, stage.position.z);
      // Columna izquierda (-X) mira al centro (+X -> Math.PI); columna derecha (+X) mira al centro (-X -> 0)
      group.rotation.y = stage.position.x < 0 ? Math.PI : 0;
      group.userData = { stageId: stage.id, stageData: stage };

      const { width: w, height: h, depth: d } = stage.dimensions; // 132 x 46 x 81.84
      const accentMat = new THREE.MeshStandardMaterial({
        color: stage.accentHex,
        emissive: stage.accentHex,
        emissiveIntensity: 0.42,
        roughness: 0.25,
        metalness: 0.85
      });
      this.emissiveSignMaterials.push(accentMat);

      // Plinto compacto (no excede límites ni invade franja verde)
      const compoundPad = new THREE.Mesh(
        new THREE.BoxGeometry(w + 10, 1.2, d + 10),
        this.materials.compoundPadDark
      );
      compoundPad.position.y = 0.85;
      compoundPad.receiveShadow = true;
      group.add(compoundPad);

      const borderFence = new THREE.Mesh(
        new THREE.BoxGeometry(w + 12, 0.55, d + 12),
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

      for (let cx = -w / 2 + 12; cx <= w / 2 - 12; cx += 24) {
        const colN = new THREE.Mesh(new THREE.BoxGeometry(2.2, h, 2.2), accentMat);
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

      this.buildInteriorFlowScreen(group, stage, w, h, d, accentMat);
      this.buildHangarInteriorMachinery4(group, stage, accentMat);

      // Halo de selección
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
    });
  }

  /**
   * Maquinaria interior de los hangares (reutiliza Concept 3 + interiores de 06, H18, H19)
   */
  buildHangarInteriorMachinery4(group, stage, accentMat) {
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
   * 10. FRANJA VERDE CON ÁRBOLES Y CERCA A AMBOS LADOS (X = ±3.07 U = ±405.24 m, Z DE -1.3 U A 3.9 U)
   */
  buildGreenStripsWithTreesAndFence() {
    const stripXPositions = [-3.07 * UNIT_U, 3.07 * UNIT_U]; // -405.24, +405.24
    const zMin = -1.3 * UNIT_U; // -171.6 m
    const zMax = 3.9 * UNIT_U;  // +514.8 m
    const lenZ = zMax - zMin;   // 686.4 m
    const centerZ = (zMin + zMax) * 0.5; // +171.6 m
    const stripW = 24;

    const turfMat = new THREE.MeshStandardMaterial({
      color: 0x2f6f36,
      roughness: 0.88,
      metalness: 0.04
    });

    const curbMat = new THREE.MeshStandardMaterial({
      color: 0xbcb096,
      roughness: 0.72,
      metalness: 0.1
    });

    const fenceMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.85
    });

    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x6b4c35,
      roughness: 0.9
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x3b8a3e,
      roughness: 0.75,
      metalness: 0.05
    });

    const treeLocations = [];
    const postLocations = [];

    stripXPositions.forEach((sx) => {
      // Base de césped verde
      const turf = new THREE.Mesh(
        new THREE.BoxGeometry(stripW, 0.7, lenZ),
        turfMat
      );
      turf.position.set(sx, 0.35, centerZ);
      turf.receiveShadow = true;
      this.scene.add(turf);

      // Bordillos de piedra a ambos lados
      [-stripW / 2 - 0.5, stripW / 2 + 0.5].forEach((dx) => {
        const curb = new THREE.Mesh(
          new THREE.BoxGeometry(1.0, 0.9, lenZ + 2),
          curbMat
        );
        curb.position.set(sx + dx, 0.45, centerZ);
        curb.receiveShadow = true;
        this.scene.add(curb);

        // Barandales horizontales continuos de la cerca (2 alturas)
        [2.2, 4.2].forEach((ry) => {
          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.28, lenZ),
            fenceMat
          );
          rail.position.set(sx + dx, ry, centerZ);
          this.scene.add(rail);
        });

        // Postes verticales de la cerca
        for (let pz = zMin; pz <= zMax; pz += 14) {
          postLocations.push({ x: sx + dx, z: pz });
        }
      });

      // Dos filas alternadas de árboles frondosos a lo largo de la franja verde
      for (let tz = zMin + 12; tz <= zMax - 12; tz += 22) {
        treeLocations.push({ x: sx - 5.2, z: tz });
        treeLocations.push({ x: sx + 5.2, z: tz + 10 });
      }
    });

    // Instancing para los postes de cerca (60 FPS en RTX 3050)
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

    // Instancing para los árboles de las franjas verdes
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
   * 11. LABORATORIOS TIPO FÁBRICA (2h = 92 m, TECHO EN DIENTE DE SIERRA, CHIMENEA Y FRANJA)
   *     + GLOBOS FLOTANTES DE IA (GOOGLE/GEMINI, OPENAI/CHATGPT, ANTHROPIC/CLAUDE)
   *     + ROBOTS INDIVIDUALES POR LABORATORIO MIRANDO AL CENTRO
   *     + LOTE VACÍO EN (+4.53 U, +3.23 U)
   */
  buildFactoryLaboratoriesAndRobots() {
    const labConfigs = [
      // Columna izquierda (-4.53 U = -597.96 m), mirando al centro (+X)
      {
        stageId: 'edificio-google',
        name: 'GOOGLE',
        sub: 'AI LAB · MULTIMODAL RESEARCH',
        colorHex: '#3f7fe0',
        x: -4.53 * UNIT_U,
        z: -0.35 * UNIT_U,
        facingDir: 1, // mira hacia +X (centro)
        globe: { modelName: 'GEMINI', subtitle: 'GOOGLE RESEARCH // MULTIMODAL AI', logoType: 'gemini' },
        robot: { name: 'GEMINI', logoType: 'gemini', x: -446, z: -0.35 * UNIT_U }
      },
      {
        stageId: 'edificio-openai',
        name: 'OPENAI',
        sub: 'AI LAB · REASONING FOUNDRY',
        colorHex: '#139a80',
        x: -4.53 * UNIT_U,
        z: 1.45 * UNIT_U,
        facingDir: 1,
        globe: { modelName: 'ChatGPT', subtitle: 'OPENAI // REASONING ENGINE', logoType: 'chatgpt' },
        robot: { name: 'CHATGPT', logoType: 'chatgpt', x: -446, z: 1.45 * UNIT_U }
      },
      {
        stageId: 'edificio-anthropic',
        name: 'ANTHROPIC',
        sub: 'AI LAB · CONSTITUTIONAL AI',
        colorHex: '#c97350',
        x: -4.53 * UNIT_U,
        z: 3.23 * UNIT_U,
        facingDir: 1,
        globe: { modelName: 'CLAUDE', subtitle: 'ANTHROPIC AI // CONSTITUTIONAL MODEL', logoType: 'claude' },
        robot: { name: 'CLAUDE', logoType: 'claude', x: -446, z: 3.23 * UNIT_U }
      },
      // Columna derecha (+4.53 U = +597.96 m), mirando al centro (-X)
      {
        stageId: 'edificio-spacex',
        name: 'SpaceX',
        sub: 'AEROSPACE & GROK COMPUTATION',
        colorHex: '#a7b1c2',
        x: 4.53 * UNIT_U,
        z: -0.35 * UNIT_U,
        facingDir: -1, // mira hacia -X (centro)
        globe: null,
        robot: { name: 'GROK', logoType: 'grok', x: 446, z: -0.35 * UNIT_U }
      },
      {
        stageId: 'edificio-binance',
        name: 'BINANCE',
        sub: 'CRYPTO INFRASTRUCTURE PLANT',
        colorHex: '#e0ae27',
        x: 4.53 * UNIT_U,
        z: 1.45 * UNIT_U,
        facingDir: -1,
        globe: null,
        robot: null // Binance no tiene robot
      }
    ];

    labConfigs.forEach((cfg) => {
      this.buildSawtoothFactoryLab(cfg);
      if (cfg.robot) {
        this.buildLabCompanionRobot(cfg);
      }
    });

    // Lote vacío en (+4.53 U, +3.23 U) = (+597.96, 0, +426.36) — SIN EDIFICIO
    this.buildEmptyReservedLot(4.53 * UNIT_U, 3.23 * UNIT_U);
  }

  /**
   * Construye una fábrica con techo en diente de sierra, chimenea con color de empresa,
   * franja en fachada y altura exacta 2h = 92 m
   */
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

    // 1. Plinto industrial
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(LAB_W + 14, 1.4, LAB_D + 14),
      this.materials.compoundPadDark
    );
    pad.position.y = 0.7;
    pad.receiveShadow = true;
    labGroup.add(pad);

    // 2. Cuerpo principal de la fábrica (altura nave base 58 m, diente de sierra a 78 m, chimenea a 92 m = 2h)
    const wallH = 56;
    const mainHall = new THREE.Mesh(
      new THREE.BoxGeometry(LAB_W, wallH, LAB_D),
      concreteWallMat
    );
    mainHall.position.y = wallH / 2 + 1.4;
    mainHall.castShadow = true;
    mainHall.receiveShadow = true;
    mainHall.userData = { stageId: cfg.stageId };
    labGroup.add(mainHall);
    this.pickableMeshes.push(mainHall);

    // Ventanales industriales en el tercio superior del cuerpo base
    const glassBand = new THREE.Mesh(
      new THREE.BoxGeometry(LAB_W + 0.8, 14, LAB_D + 0.8),
      clerestoryGlassMat
    );
    glassBand.position.y = 40;
    glassBand.userData = { stageId: cfg.stageId };
    labGroup.add(glassBand);
    this.pickableMeshes.push(glassBand);

    // Franja horizontal del color de la empresa en la fachada (alrededor de las 4 caras)
    const fasciaStripe = new THREE.Mesh(
      new THREE.BoxGeometry(LAB_W + 2.4, 6.4, LAB_D + 2.4),
      brandMat
    );
    fasciaStripe.position.y = 53.5;
    fasciaStripe.userData = { stageId: cfg.stageId };
    labGroup.add(fasciaStripe);
    this.pickableMeshes.push(fasciaStripe);

    // Zócalo inferior de acento
    const baseStripe = new THREE.Mesh(
      new THREE.BoxGeometry(LAB_W + 1.8, 3.0, LAB_D + 1.8),
      brandMat
    );
    baseStripe.position.y = 2.9;
    labGroup.add(baseStripe);

    // 3. TECHO EN DIENTE DE SIERRA (5 dientes de 57.4 m hasta 78 m)
    const bayCount = 5;
    const bayW = LAB_W / bayCount; // ~50.16 m
    const toothRise = 20.6; // cima del diente en 78 m; chimenea remata en 92 m (2h)

    // Perfil triangular del diente de sierra extruido a lo largo del fondo (LAB_D)
    const toothShape = new THREE.Shape();
    toothShape.moveTo(0, 0);
    toothShape.lineTo(bayW, 0);
    toothShape.lineTo(bayW * 0.22, toothRise);
    toothShape.closePath();

    const toothGeo = new THREE.ExtrudeGeometry(toothShape, {
      depth: LAB_D - 4,
      bevelEnabled: false
    });
    toothGeo.translate(0, 0, -(LAB_D - 4) / 2);

    for (let i = 0; i < bayCount; i++) {
      const bayX = -LAB_W / 2 + i * bayW;
      const toothMesh = new THREE.Mesh(toothGeo, roofSteelMat);
      toothMesh.position.set(bayX, wallH + 1.4, 0);
      toothMesh.castShadow = true;
      toothMesh.receiveShadow = true;
      toothMesh.userData = { stageId: cfg.stageId };
      labGroup.add(toothMesh);
      this.pickableMeshes.push(toothMesh);

      // Ventana cenital inclinada (lado corto del diente de sierra)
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

    // 4. CHIMENEA INDUSTRIAL CON EL COLOR DE LA EMPRESA (altura máxima 92 m = 2h, sobresaliendo sobre el techo)
    const chimX = -cfg.facingDir * (LAB_W * 0.36); // en la esquina exterior trasera
    const chimZ = -LAB_D * 0.32;
    const chimH = 92; // Altura total 2h = 92 m

    const chimneyShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 9.0, chimH, 20),
      this.materials.darkCarbon
    );
    chimneyShaft.position.set(chimX, chimH / 2, chimZ);
    chimneyShaft.castShadow = true;
    chimneyShaft.userData = { stageId: cfg.stageId };
    labGroup.add(chimneyShaft);
    this.pickableMeshes.push(chimneyShaft);

    // Anillos y banda superior del color de la empresa en la chimenea
    const chimBrandSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(7.0, 7.4, 14, 20),
      brandMat
    );
    chimBrandSleeve.position.set(chimX, 83, chimZ);
    labGroup.add(chimBrandSleeve);

    // 5. LETRERO DE MARCA EN LA FACHADA QUE MIRA AL CENTRO (+X izq. / -X der.) Y EN FACHADA SUR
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

    // 6. GLOBO FLOTANTE DE IA ENCIMA DE LA FÁBRICA (Anthropic -> Claude, Google -> Gemini, OpenAI -> ChatGPT)
    if (cfg.globe) {
      const factoryGlobe = this.buildFactoryAIModelGlobe({
        modelName: cfg.globe.modelName,
        subtitle: cfg.globe.subtitle,
        brandHex: cfg.colorHex,
        logoType: cfg.globe.logoType,
        positionY: 126,
        roofAttachY: 84,
        globeRadius: 13
      });
      factoryGlobe.traverse((child) => {
        if (child.isMesh) child.userData = { stageId: cfg.stageId };
      });
      labGroup.add(factoryGlobe);
    }

    // Contorno de selección
    const hlGroup = new THREE.Group();
    hlGroup.visible = false;
    const edgeMat = new THREE.LineBasicMaterial({ color: brandColor });
    const hlEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(LAB_W + 6, LAB_H + 2, LAB_D + 6)),
      edgeMat
    );
    hlEdges.position.y = LAB_H / 2 + 1;
    hlGroup.add(hlEdges);
    labGroup.add(hlGroup);
    this.stageHighlightGroups.set(cfg.stageId, hlGroup);

    this.scene.add(labGroup);
    this.buildingGroups.set(cfg.stageId, labGroup);
  }

  /**
   * Globo aerostático de IA ajustado para flotar encima de una fábrica de 92 m
   */
  buildFactoryAIModelGlobe({
    modelName,
    subtitle,
    brandHex,
    logoType,
    positionY = 126,
    roofAttachY = 84,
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
    // Medallones en las 4 direcciones para leerse desde el bulevar (Este/Oeste) y desde la entrada (Sur/Norte)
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
    const mainRing = new THREE.Mesh(
      new THREE.TorusGeometry(globeRadius * 1.32, 0.42, 12, 48),
      ringMat
    );
    mainRing.rotation.x = 0.32;
    ringGroup.add(mainRing);
    globeGroup.add(ringGroup);

    // Cables tensores anclados al techo de la fábrica (y = 84 m)
    const dH = positionY - roofAttachY;
    const cableMat = new THREE.MeshStandardMaterial({
      color: 0x111622,
      roughness: 0.6,
      metalness: 0.9
    });
    const cableGeo = new THREE.CylinderGeometry(0.14, 0.14, Math.sqrt(dH * dH + 18 * 18), 8);
    [
      [-18, -18],
      [-18, 18],
      [18, -18],
      [18, 18]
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

    this.animatedObjects.push({
      type: 'y-oscillate',
      mesh: globeGroup,
      baseY: positionY,
      speed: 1.08,
      amplitude: 2.0
    });
    this.animatedObjects.push({
      type: 'rotate-y',
      mesh: ringGroup,
      speed: 0.22
    });

    return globeGroup;
  }

  /**
   * Construye el robot compañero junto a cada laboratorio (Gemini, ChatGPT, Claude, Grok),
   * del lado que mira hacia el centro
   */
  buildLabCompanionRobot(cfg) {
    const r = cfg.robot;
    const rGroup = new THREE.Group();
    rGroup.position.set(r.x, 0, r.z);
    // Frente local (+Z) apunta hacia el centro (+X para columna izq., -X para columna der.)
    rGroup.rotation.y = cfg.facingDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    rGroup.userData = { stageId: cfg.stageId };

    const brandCol = new THREE.Color(cfg.colorHex);
    const armorMat = new THREE.MeshStandardMaterial({
      color: brandCol,
      roughness: 0.3,
      metalness: 0.72
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: brandCol,
      emissive: brandCol,
      emissiveIntensity: 0.85,
      roughness: 0.2
    });
    this.emissiveSignMaterials.push(glowMat);

    // Pedestal octagonal de piedra
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(13, 15, 3.0, 8),
      this.materials.compoundPadDark
    );
    pedestal.position.y = 1.5;
    pedestal.receiveShadow = true;
    pedestal.userData = { stageId: cfg.stageId };
    rGroup.add(pedestal);
    this.pickableMeshes.push(pedestal);

    const pedRim = new THREE.Mesh(
      new THREE.TorusGeometry(14, 0.7, 10, 32),
      glowMat
    );
    pedRim.rotation.x = Math.PI / 2;
    pedRim.position.y = 3.0;
    rGroup.add(pedRim);

    // Piernas (~12 m)
    [-3.6, 3.6].forEach((lx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 6.8), this.materials.darkCarbon);
      foot.position.set(lx, 4.1, 0.6);
      rGroup.add(foot);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.8, 10.5, 10), armorMat);
      leg.position.set(lx, 10.2, 0);
      leg.castShadow = true;
      rGroup.add(leg);
    });

    // Torso (~11 m)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(12.8, 11.2, 7.6), armorMat);
    torso.position.set(0, 21.0, 0);
    torso.castShadow = true;
    torso.userData = { stageId: cfg.stageId };
    rGroup.add(torso);
    this.pickableMeshes.push(torso);

    // Emblema en el pecho
    const badgeTex =
      r.logoType === 'grok'
        ? this.createGrokBadgeTexture(cfg.colorHex)
        : this.createAIGlobeBadgeTexture({
            modelName: r.name,
            subtitle: cfg.name,
            brandHex: cfg.colorHex,
            logoType: r.logoType
          });
    const chestPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      this.createEmissiveSignMaterial(badgeTex)
    );
    chestPlate.position.set(0, 21.2, 4.0);
    rGroup.add(chestPlate);

    // Brazos articulados
    [-8.6, 8.6].forEach((ax, i) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 11.5, 3.6), this.materials.darkTitanium);
      arm.position.set(ax, 20.5, 0);
      arm.castShadow = true;
      rGroup.add(arm);
      this.animatedObjects.push({ type: 'robot-arm', mesh: arm, speed: 1.5, phase: i * Math.PI });
    });

    // Cabeza y visor luminoso (~7 m -> altura total ~34 m)
    const head = new THREE.Mesh(new THREE.BoxGeometry(7.4, 6.4, 6.6), this.materials.darkCarbon);
    head.position.set(0, 30.2, 0);
    head.castShadow = true;
    head.userData = { stageId: cfg.stageId };
    rGroup.add(head);
    this.pickableMeshes.push(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.0, 1.0), glowMat);
    visor.position.set(0, 30.4, 3.2);
    rGroup.add(visor);

    // Letrero al pie del pedestal mirando hacia el centro
    const signTex = this.createMonumentalWordSignTexture(r.name, `ROBOT · ${cfg.name}`, cfg.colorHex);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 5.4),
      this.createEmissiveSignMaterial(signTex)
    );
    signFace.position.set(0, 3.8, 14.5);
    rGroup.add(signFace);

    this.scene.add(rGroup);
  }

  /**
   * Emblema circular específico para Grok (SpaceX) con anillo orbital y barra diagonal
   */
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

    // Anillo inclinado + corte diagonal estilo Grok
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
   * Lote vacío demarcado en (+4.53 U, +3.23 U) = (+597.96, 0, +426.36) sin edificio
   */
  buildEmptyReservedLot(x, z) {
    const lotGroup = new THREE.Group();
    lotGroup.position.set(x, 0, z);

    const lotPad = new THREE.Mesh(
      new THREE.BoxGeometry(LAB_W, 0.5, LAB_D),
      this.materials.districtSlabStone
    );
    lotPad.position.y = 0.25;
    lotPad.receiveShadow = true;
    lotGroup.add(lotPad);

    const borderMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.6,
      metalness: 0.4
    });

    // Marco perimetral bajo + bolardos en las 4 esquinas
    const t = 1.6;
    const h = 0.9;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(LAB_W, h, t), borderMat);
    topBar.position.set(0, h / 2, -LAB_D / 2);
    lotGroup.add(topBar);
    const botBar = topBar.clone();
    botBar.position.set(0, h / 2, LAB_D / 2);
    lotGroup.add(botBar);

    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(t, h, LAB_D), borderMat);
    leftBar.position.set(-LAB_W / 2, h / 2, 0);
    lotGroup.add(leftBar);
    const rightBar = leftBar.clone();
    rightBar.position.set(LAB_W / 2, h / 2, 0);
    lotGroup.add(rightBar);

    this.scene.add(lotGroup);
  }

  /**
   * 12. PARQUE TRASERO DETRÁS DE LA SEDE DEVMINUS (Z < -260 m):
   *     - Naves menores con ficha/contenido movidas detrás de la sede (lado oeste-norte)
   *     - Catedral del Arnés (+430, -560) y Robot Gigante IA 340m (+330, -400) desplazados al lado este
   *       de modo que no tapen la Sede DevMinus desde la cámara de entrada
   */
  buildRearParkHarnessAndMinorNaves() {
    // A. Naves menores con contenido (de los hangares 01..10) organizadas en el parque trasero Oeste
    const stagesWithMinor = this.stages.filter(
      (s) => Array.isArray(s.minorNavesRow) && s.minorNavesRow.length > 0
    );

    const clusterCols = 2; // 2 clústeres por fila, 5 filas en Z (-280 a -540)
    stagesWithMinor.forEach((stage, sIdx) => {
      const rowIdx = Math.floor(sIdx / clusterCols);
      const colIdx = sIdx % clusterCols;

      const clusterX = colIdx === 0 ? -500 : -230;
      const clusterZ = -285 - rowIdx * 65;

      const clusterGroup = new THREE.Group();
      clusterGroup.position.set(clusterX, 0, clusterZ);

      const accentMat = new THREE.MeshStandardMaterial({
        color: stage.accentHex,
        emissive: stage.accentHex,
        emissiveIntensity: 0.42,
        roughness: 0.25,
        metalness: 0.85
      });
      this.emissiveSignMaterials.push(accentMat);

      const tools = stage.minorNavesRow;
      const spacing = 42;
      tools.forEach((tool, tIdx) => {
        const xOff = (tIdx - (tools.length - 1) / 2) * spacing;
        const isPrimary = tool.isPrimary === true;
        const mw = isPrimary ? 30 : 24;
        const mh = isPrimary ? 26 : 20;
        const md = isPrimary ? 34 : 28;

        const nave = this.buildMinorNaveStructure(
          clusterGroup,
          stage,
          {
            width: mw,
            height: mh,
            depth: md,
            localX: xOff,
            localZ: 0,
            signTitle: tool.signTitle || tool.name
          },
          accentMat,
          true
        );
        // Rotar para que su letrero (-X local) mire al sur (+Z)
        nave.rotation.y = Math.PI / 2;
      });

      this.scene.add(clusterGroup);
    });

    // B. Catedral del Arnés + Robot Gigante IA (340 m) detrás de la sede y desplazados al este (+X)
    const harnessStage = this.stages.find((s) => s.id === 'bodega-harness');
    if (harnessStage) {
      const rearHarnessSpec = {
        ...harnessStage,
        id: 'catedral-arnes-fondo',
        position: { x: 430, y: 0, z: -560 },
        dimensions: { width: 92, height: 54, depth: 146 },
        minorNavesRow: []
      };
      this.buildHarnessCathedralAndGiantRobot(rearHarnessSpec);

      // Enlazar selección de la Catedral y Robot trasero a 'bodega-harness' conservando la silueta de 06
      const rearGroup = this.buildingGroups.get('catedral-arnes-fondo');
      if (rearGroup) {
        rearGroup.traverse((child) => {
          if (child.isMesh && child.userData?.stageId === 'catedral-arnes-fondo') {
            child.userData.stageId = 'bodega-harness';
          }
        });
      }
    }
  }
}
