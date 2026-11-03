import * as THREE from 'three';

/**
 * ============================================================================
 * DUBAI AGENTIC MEGAFACTORY — CAD/CAM 3D SCENE BUILDER (HYBRID CONCEPT A + B)
 * ============================================================================
 * Construye:
 * 1. El Golfo Pérsico y la Isla Logística Costera con muelles y vialidades CAD
 * 2. Vecinos Icónicos de Dubái: Burj Khalifa (Noreste) y Burj Al Arab (Suroeste)
 * 3. Espina Central de Manufactura (Sky-Conveyor) con flujo de paquetes de datos
 * 4. Las 7 Bodegas Especializadas + Planta de Producción Full-Stack (con techos
 *    retráctiles X-Ray / Cutaway CAD y maquinaria interna animada en 3D)
 * 5. Rascacielos Corporativo de 70 pisos + Helipuerto en voladizo + Helicóptero
 *    biturbina animado que despega en los despliegues a Producción.
 *
 * Optimizado para ASUS TUF Gaming A15 (Ryzen 7 + RTX 3050 <= 50% GPU Load)
 */

export class MegafactoryBuilder {
  constructor(scene, stages) {
    this.scene = scene;
    this.stages = stages;

    // Mapas de referencia para interacción, Raycasting y modo X-Ray (Techos retráctiles)
    this.buildingGroups = new Map();
    this.roofMeshes = new Map();
    this.pickableMeshes = [];
    this.animatedObjects = [];
    this.spinePackets = [];

    // Referencia al helicóptero ejecutivo para controlar su vuelo a producción
    this.helicopter = null;
    this.helicopterState = {
      mode: 'idle', // 'idle' | 'takeoff' | 'cruise' | 'landing'
      timer: 0,
      basePosition: new THREE.Vector3(175, 146.6, 0),
      flightRadius: 75
    };

    // Materiales compartidos (PBR optimizados para evitar recompilación de shaders en RTX 3050)
    this.materials = this.createSharedMaterials();
  }

  createSharedMaterials() {
    // Textura procedural para el exoesqueleto acristalado del rascacielos y Burj Khalifa
    const facadeCanvas = document.createElement('canvas');
    facadeCanvas.width = 256;
    facadeCanvas.height = 256;
    const ctx = facadeCanvas.getContext('2d');
    ctx.fillStyle = '#0c192c';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#1e3a5f';
    for (let y = 0; y < 256; y += 16) {
      for (let x = 0; x < 256; x += 32) {
        ctx.fillRect(x + 3, y + 3, 26, 10);
      }
    }
    // Líneas de parteluces metálicos CAD
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, 256, 256);

    const facadeTexture = new THREE.CanvasTexture(facadeCanvas);
    facadeTexture.wrapS = THREE.RepeatWrapping;
    facadeTexture.wrapT = THREE.RepeatWrapping;
    facadeTexture.repeat.set(4, 18);

    // Textura del Helipuerto H1
    const helipadCanvas = document.createElement('canvas');
    helipadCanvas.width = 512;
    helipadCanvas.height = 512;
    const hCtx = helipadCanvas.getContext('2d');
    hCtx.fillStyle = '#1e293b';
    hCtx.fillRect(0, 0, 512, 512);
    // Círculo perimetral amarillo/blanco de aviación
    hCtx.strokeStyle = '#facc15';
    hCtx.lineWidth = 14;
    hCtx.beginPath();
    hCtx.arc(256, 256, 210, 0, Math.PI * 2);
    hCtx.stroke();

    hCtx.strokeStyle = '#38bdf8';
    hCtx.lineWidth = 6;
    hCtx.setLineDash([20, 14]);
    hCtx.beginPath();
    hCtx.arc(256, 256, 175, 0, Math.PI * 2);
    hCtx.stroke();
    hCtx.setLineDash([]);

    // Letra H central
    hCtx.fillStyle = '#f8fafc';
    hCtx.fillRect(176, 146, 36, 220);
    hCtx.fillRect(300, 146, 36, 220);
    hCtx.fillRect(176, 238, 160, 36);

    const helipadTexture = new THREE.CanvasTexture(helipadCanvas);

    return {
      islandGround: new THREE.MeshStandardMaterial({
        color: 0x161f30,
        roughness: 0.85,
        metalness: 0.15
      }),
      islandSandBorder: new THREE.MeshStandardMaterial({
        color: 0xc2a675,
        roughness: 0.9,
        metalness: 0.05
      }),
      asphalt: new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.75,
        metalness: 0.2
      }),
      steelDark: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.4,
        metalness: 0.8
      }),
      steelLight: new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.35,
        metalness: 0.85
      }),
      warehouseWall: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.55,
        metalness: 0.6
      }),
      warehouseFloor: new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.5,
        metalness: 0.4
      }),
      glassTinted: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.45,
        roughness: 0.15,
        metalness: 0.75
      }),
      skyscraperGlass: new THREE.MeshStandardMaterial({
        map: facadeTexture,
        color: 0x93c5fd,
        roughness: 0.18,
        metalness: 0.88
      }),
      burjGlass: new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.15,
        metalness: 0.92
      }),
      sailWhite: new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.3,
        metalness: 0.2,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.12
      }),
      helipadSurface: new THREE.MeshStandardMaterial({
        map: helipadTexture,
        roughness: 0.5,
        metalness: 0.3
      })
    };
  }

  buildAll() {
    this.buildOceanAndIsland();
    this.buildDubaiSkylineNeighbours();
    this.buildCentralManufacturingSpine();
    this.buildWarehousesAndPlant();
    this.buildCorporateSkyscraperAndHelipad();
  }

  /**
   * 1. GOLFO PÉRSICO + ISLA ARTIFICIAL LOGÍSTICA (CONCEPTO B + EJE A)
   */
  buildOceanAndIsland() {
    // Superficie del mar del Golfo Pérsico
    const seaGeo = new THREE.PlaneGeometry(2400, 2400, 32, 32);
    const seaMat = new THREE.MeshStandardMaterial({
      color: 0x06283d,
      roughness: 0.22,
      metalness: 0.78
    });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -2.2;
    sea.receiveShadow = true;
    this.scene.add(sea);

    // Escollera perimetral de arena y roca de Dubái
    const islandBorderGeo = new THREE.BoxGeometry(490, 3.6, 250);
    const islandBorder = new THREE.Mesh(islandBorderGeo, this.materials.islandSandBorder);
    islandBorder.position.set(5, -1.8, 0);
    islandBorder.receiveShadow = true;
    this.scene.add(islandBorder);

    // Plataforma de hormigón industrial sobre la isla artificial
    const platformGeo = new THREE.BoxGeometry(472, 2.0, 232);
    const platform = new THREE.Mesh(platformGeo, this.materials.islandGround);
    platform.position.set(5, -0.5, 0);
    platform.receiveShadow = true;
    this.scene.add(platform);

    // Grilla métrica CAD de ingeniería sobre la plataforma
    const cadGrid = new THREE.GridHelper(468, 78, 0x0284c7, 0x1e293b);
    cadGrid.position.set(5, 0.52, 0);
    cadGrid.material.transparent = true;
    cadGrid.material.opacity = 0.45;
    this.scene.add(cadGrid);

    // Vialidades perimetrales asfaltadas
    const roadNorth = new THREE.Mesh(
      new THREE.BoxGeometry(440, 0.15, 12),
      this.materials.asphalt
    );
    roadNorth.position.set(5, 0.55, -94);
    this.scene.add(roadNorth);

    const roadSouth = roadNorth.clone();
    roadSouth.position.set(5, 0.55, 94);
    this.scene.add(roadSouth);
  }

  /**
   * 2. VECINOS ICÓNICOS DE DUBÁI: BURJ KHALIFA Y BURJ AL ARAB
   */
  buildDubaiSkylineNeighbours() {
    // --- A. BURJ KHALIFA (Noreste: x=260, z=-260) ---
    const burjGroup = new THREE.Group();
    burjGroup.position.set(260, 0, -260);

    // Basamento y espejo de agua del Downtown Dubai
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(52, 58, 4, 12),
      this.materials.islandGround
    );
    podium.position.y = -0.5;
    burjGroup.add(podium);

    // Módulos escalonados en espiral Y-shape del Burj Khalifa
    const tiers = [
      { rBottom: 22, rTop: 19, h: 48, y: 24 },
      { rBottom: 18, rTop: 15.5, h: 52, y: 74 },
      { rBottom: 14.5, rTop: 12, h: 52, y: 126 },
      { rBottom: 11, rTop: 9, h: 48, y: 176 },
      { rBottom: 8.2, rTop: 6.4, h: 46, y: 223 },
      { rBottom: 5.8, rTop: 4.0, h: 42, y: 267 },
      { rBottom: 3.6, rTop: 2.0, h: 36, y: 306 },
      { rBottom: 1.6, rTop: 0.35, h: 45, y: 346 }
    ];

    tiers.forEach((t, idx) => {
      // Núcleo central
      const coreGeo = new THREE.CylinderGeometry(t.rTop, t.rBottom, t.h, 6);
      const coreMesh = new THREE.Mesh(coreGeo, this.materials.burjGlass);
      coreMesh.position.y = t.y;
      coreMesh.castShadow = true;
      burjGroup.add(coreMesh);

      // 3 Alas en "Y" escalonadas asimétricamente
      if (idx < 6) {
        for (let w = 0; w < 3; w++) {
          const angle = (w * Math.PI * 2) / 3 + idx * 0.18;
          const wingH = t.h * (1 - w * 0.12);
          const wingGeo = new THREE.CylinderGeometry(t.rTop * 0.55, t.rBottom * 0.6, wingH, 6);
          const wing = new THREE.Mesh(wingGeo, this.materials.burjGlass);
          wing.position.set(
            Math.cos(angle) * (t.rBottom * 0.65),
            t.y - (t.h - wingH) / 2,
            Math.sin(angle) * (t.rBottom * 0.65)
          );
          burjGroup.add(wing);
        }
      }

      // Anillo luminoso en cada retranqueo
      const ringGeo = new THREE.TorusGeometry(t.rTop + 0.3, 0.25, 6, 18);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = t.y + t.h / 2;
      burjGroup.add(ring);
    });

    // Baliza estroboscópica en la punta de la aguja (370m escénicos)
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    beacon.position.y = 370;
    burjGroup.add(beacon);

    this.scene.add(burjGroup);

    // --- B. BURJ AL ARAB (Suroeste sobre el mar: x=-250, z=-230) ---
    const arabGroup = new THREE.Group();
    arabGroup.position.set(-250, 0, -230);

    // Isla triangular propia del Burj Al Arab
    const arabIsland = new THREE.Mesh(
      new THREE.CylinderGeometry(42, 48, 4, 6),
      this.materials.islandSandBorder
    );
    arabIsland.position.y = -1.2;
    arabGroup.add(arabIsland);

    // Puente curvo de conexión
    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(10, 1.5, 95),
      this.materials.steelLight
    );
    bridge.position.set(22, 0.2, 65);
    bridge.rotation.y = -0.35;
    arabGroup.add(bridge);

    // Espina dorsal estructural del Burj Al Arab (Mástil de 185m)
    const mast = new THREE.Mesh(
      new THREE.BoxGeometry(6, 185, 6),
      this.materials.sailWhite
    );
    mast.position.set(-14, 92.5, 0);
    arabGroup.add(mast);

    // Cuerpo prismático en V
    const bodyGeo = new THREE.CylinderGeometry(14, 24, 155, 3);
    const body = new THREE.Mesh(bodyGeo, this.materials.skyscraperGlass);
    body.position.set(-4, 77.5, 0);
    body.rotation.y = Math.PI / 6;
    arabGroup.add(body);

    // Vela tensada blanca característica (Arcos horizontales)
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const yPos = 18 + t * 135;
      const radius = Math.sin(t * Math.PI) * 18 + 10;
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.7, 8, 24, Math.PI * 0.85),
        this.materials.sailWhite
      );
      arch.position.set(-4, yPos, 0);
      arch.rotation.x = Math.PI / 2;
      arch.rotation.z = -Math.PI * 0.42;
      arabGroup.add(arch);
    }

    // Helipuerto icónico suspendido del Burj Al Arab
    const arabHelipad = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 11, 1.4, 24),
      this.materials.sailWhite
    );
    arabHelipad.position.set(14, 136, 0);
    arabGroup.add(arabHelipad);

    // Restaurante panorámico Skyview (barra horizontal superior)
    const skyview = new THREE.Mesh(
      new THREE.BoxGeometry(8, 5, 36),
      this.materials.sailWhite
    );
    skyview.position.set(4, 130, 0);
    arabGroup.add(skyview);

    this.scene.add(arabGroup);

    // Siluetas adicionales del Skyline de Sheikh Zayed Road en el horizonte lejano (InstancedMesh = 1 Draw Call)
    const skylineCount = 28;
    const towerGeo = new THREE.BoxGeometry(1, 1, 1);
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.3,
      metalness: 0.8
    });
    const instancedSkyline = new THREE.InstancedMesh(towerGeo, towerMat, skylineCount);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < skylineCount; i++) {
      const h = 45 + (i * 19) % 110;
      const w = 14 + (i * 7) % 12;
      dummy.position.set(-180 + i * 24, h / 2 - 1, -340 - (i % 3) * 35);
      dummy.scale.set(w, h, w);
      dummy.updateMatrix();
      instancedSkyline.setMatrixAt(i, dummy.matrix);
    }
    this.scene.add(instancedSkyline);
  }

  /**
   * 3. ESPINA CENTRAL DE MANUFACTURA (CONCEPTO A — THE LINEAR MEGAFACTORY SPINE)
   */
  buildCentralManufacturingSpine() {
    const spineGroup = new THREE.Group();

    // Túnel elevado principal (de x = -155 a x = +165)
    const spineLength = 320;
    const spineFloor = new THREE.Mesh(
      new THREE.BoxGeometry(spineLength, 1.2, 10),
      this.materials.steelDark
    );
    spineFloor.position.set(5, 6.5, 0);
    spineGroup.add(spineFloor);

    // Cubierta acristalada del Sky-Conveyor
    const spineGlass = new THREE.Mesh(
      new THREE.BoxGeometry(spineLength, 4.5, 9.6),
      this.materials.glassTinted
    );
    spineGlass.position.set(5, 9.3, 0);
    spineGroup.add(spineGlass);

    // Pórticos estructurales de soporte a lo largo de la espina
    for (let x = -145; x <= 155; x += 20) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 12, 11.2),
        this.materials.steelLight
      );
      pillar.position.set(x, 6, 0);
      spineGroup.add(pillar);
    }

    // Ramales transversales que conectan la espina central con las bodegas Norte (z = -48) y Sur (z = +48)
    const branchXPositions = [-105, -45, 18];
    branchXPositions.forEach((bx) => {
      // Ramal Norte y Sur
      const branchFloor = new THREE.Mesh(
        new THREE.BoxGeometry(7, 0.9, 96),
        this.materials.steelDark
      );
      branchFloor.position.set(bx, 6.2, 0);
      spineGroup.add(branchFloor);

      const branchGlass = new THREE.Mesh(
        new THREE.BoxGeometry(6.6, 3.6, 96),
        this.materials.glassTinted
      );
      branchGlass.position.set(bx, 8.4, 0);
      spineGroup.add(branchGlass);
    });

    // Paquetes luminosos animados (Payloads Git -> Vectores -> Agentes -> Docker Builds)
    const packetGeo = new THREE.BoxGeometry(2.8, 1.4, 1.8);
    const colors = [0x38bdf8, 0x3ecf8e, 0xa855f7, 0xf59e0b, 0x06b6d4, 0xec4899, 0xeab308];

    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length]
      });
      const packet = new THREE.Mesh(packetGeo, mat);
      const startProgress = i / 24;
      packet.position.set(-155 + startProgress * spineLength, 7.8, (i % 2 === 0 ? -2.2 : 2.2));
      spineGroup.add(packet);
      this.spinePackets.push({
        mesh: packet,
        progress: startProgress,
        speed: 0.045 + (i % 3) * 0.01,
        laneZ: i % 2 === 0 ? -2.2 : 2.2
      });
    }

    this.scene.add(spineGroup);
  }

  /**
   * 4. CONSTRUCCIÓN DE TODAS LAS BODEGAS Y LA PLANTA DE PRODUCCIÓN FULL-STACK
   *    (Incluye techos retráctiles X-Ray y maquinaria CAD interna por bodega)
   */
  buildWarehousesAndPlant() {
    this.stages.forEach((stage) => {
      if (stage.id === 'rascacielos-corporativo') return; // Se construye en su método dedicado

      const group = new THREE.Group();
      group.position.set(stage.position.x, stage.position.y, stage.position.z);
      group.userData = { stageId: stage.id, stageData: stage };

      const { width: w, height: h, depth: d } = stage.dimensions;
      const accentMat = new THREE.MeshStandardMaterial({
        color: stage.accentHex,
        emissive: stage.accentHex,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.7
      });

      // 1. Losa de cimentación y piso industrial pulido
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.8, d),
        this.materials.warehouseFloor
      );
      floor.position.y = 0.4;
      floor.receiveShadow = true;
      floor.userData = { stageId: stage.id };
      group.add(floor);
      this.pickableMeshes.push(floor);

      // Borde de neón perimetral CAD
      const borderFrame = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.8, 0.35, d + 0.8),
        accentMat
      );
      borderFrame.position.y = 0.75;
      group.add(borderFrame);

      // 2. Columnas estructurales H-Beam y Muros bajos con ventanales de observación
      const wallThickness = 0.9;
      const lowerWallH = h * 0.42;

      // Muro Norte y Sur
      const wallNorth = new THREE.Mesh(
        new THREE.BoxGeometry(w, lowerWallH, wallThickness),
        this.materials.warehouseWall
      );
      wallNorth.position.set(0, lowerWallH / 2, -d / 2);
      wallNorth.castShadow = true;
      wallNorth.userData = { stageId: stage.id };
      group.add(wallNorth);
      this.pickableMeshes.push(wallNorth);

      const wallSouth = wallNorth.clone();
      wallSouth.position.set(0, lowerWallH / 2, d / 2);
      wallSouth.userData = { stageId: stage.id };
      group.add(wallSouth);
      this.pickableMeshes.push(wallSouth);

      // Muro Este y Oeste
      const wallWest = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, lowerWallH, d),
        this.materials.warehouseWall
      );
      wallWest.position.set(-w / 2, lowerWallH / 2, 0);
      wallWest.castShadow = true;
      wallWest.userData = { stageId: stage.id };
      group.add(wallWest);
      this.pickableMeshes.push(wallWest);

      const wallEast = wallWest.clone();
      wallEast.position.set(w / 2, lowerWallH / 2, 0);
      wallEast.userData = { stageId: stage.id };
      group.add(wallEast);
      this.pickableMeshes.push(wallEast);

      // Franja perimetral acristalada superior (permite ver el interior aún con techo cerrado)
      const glassBandH = h * 0.46;
      const glassBox = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.4, glassBandH, d - 0.4),
        this.materials.glassTinted
      );
      glassBox.position.y = lowerWallH + glassBandH / 2;
      glassBox.userData = { stageId: stage.id };
      group.add(glassBox);
      this.pickableMeshes.push(glassBox);

      // Pórticos de acero externos (Cerchas CAD)
      for (let px = -w / 2 + 4; px <= w / 2 - 4; px += 10) {
        const frameColL = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, h, 1.1),
          this.materials.steelLight
        );
        frameColL.position.set(px, h / 2, -d / 2 - 0.3);
        group.add(frameColL);

        const frameColR = frameColL.clone();
        frameColR.position.set(px, h / 2, d / 2 + 0.3);
        group.add(frameColR);
      }

      // 3. TECHO RETRÁCTIL CAD/CAM (Se abre/eleva en modo X-Ray o al inspeccionar la bodega)
      const roofGroup = new THREE.Group();
      roofGroup.position.y = h;

      if (stage.id === 'planta-produccion') {
        // Cubierta Sawtooth (Diente de sierra industrial con lucernarios para la Planta de Producción)
        const bays = 4;
        const bayW = w / bays;
        for (let b = 0; b < bays; b++) {
          const sawMesh = new THREE.Mesh(
            new THREE.BoxGeometry(bayW - 0.8, 3.2, d + 1.2),
            this.materials.steelDark
          );
          sawMesh.position.set(-w / 2 + bayW * (b + 0.5), 1.4, 0);
          sawMesh.rotation.z = 0.14;
          sawMesh.castShadow = true;
          sawMesh.userData = { stageId: stage.id };
          roofGroup.add(sawMesh);
          this.pickableMeshes.push(sawMesh);
        }
      } else {
        const mainRoof = new THREE.Mesh(
          new THREE.BoxGeometry(w + 1.6, 1.4, d + 1.6),
          this.materials.steelDark
        );
        mainRoof.castShadow = true;
        mainRoof.userData = { stageId: stage.id };
        roofGroup.add(mainRoof);
        this.pickableMeshes.push(mainRoof);
      }

      // Cinta luminosa superior identificadora de la bodega
      const roofStripe = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.82, 0.6, 3.5),
        accentMat
      );
      roofStripe.position.y = 1.2;
      roofGroup.add(roofStripe);

      group.add(roofGroup);
      this.roofMeshes.set(stage.id, {
        group: roofGroup,
        closedY: h,
        openY: h + 26
      });

      // 4. MAQUINARIA INTERNA ESPECÍFICA POR BODEGA (Visible en Cutaway / Interior Fly-To)
      this.buildInteriorMachinery(group, stage, accentMat);

      this.scene.add(group);
      this.buildingGroups.set(stage.id, group);
    });
  }

  /**
   * Construye la maquinaria industrial 3D dentro de cada bodega según su rol
   */
  buildInteriorMachinery(group, stage, accentMat) {
    switch (stage.id) {
      case 'hangar-inventarios': {
        // Racks de triple altura llenos de contenedores de repositorios Git + Grúa puente
        for (let rx = -14; rx <= 14; rx += 9) {
          for (let rz = -18; rz <= 18; rz += 12) {
            const rack = new THREE.Mesh(
              new THREE.BoxGeometry(4.2, 11.5, 6.5),
              this.materials.steelLight
            );
            rack.position.set(rx, 6.2, rz);
            group.add(rack);

            const container = new THREE.Mesh(
              new THREE.BoxGeometry(3.6, 3.2, 5.8),
              accentMat
            );
            container.position.set(rx, 4.5 + (( Math.abs(rx + rz) ) % 5), rz);
            group.add(container);
          }
        }
        // Puente grúa amarillo animado en la parte superior del hangar
        const craneBridge = new THREE.Mesh(
          new THREE.BoxGeometry(40, 1.2, 2.4),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 })
        );
        craneBridge.position.set(0, 14, 0);
        group.add(craneBridge);
        this.animatedObjects.push({
          type: 'z-oscillate',
          mesh: craneBridge,
          amplitude: 18,
          speed: 1.1
        });
        break;
      }

      case 'bodega-supabase': {
        // 8 Silos cilíndricos PostgreSQL iluminados en verde esmeralda (#3ECF8E)
        for (let sx = -12; sx <= 12; sx += 8) {
          for (let sz = -7; sz <= 7; sz += 14) {
            const silo = new THREE.Mesh(
              new THREE.CylinderGeometry(3.1, 3.1, 11.5, 16),
              this.materials.steelDark
            );
            silo.position.set(sx, 6.2, sz);
            group.add(silo);

            // Anillos de datos brillantes alrededor del silo
            for (let ringY = 3; ringY <= 9; ringY += 3) {
              const ring = new THREE.Mesh(
                new THREE.TorusGeometry(3.25, 0.22, 8, 20),
                accentMat
              );
              ring.rotation.x = Math.PI / 2;
              ring.position.set(sx, ringY, sz);
              group.add(ring);
            }
          }
        }
        break;
      }

      case 'bodega-rag': {
        // Molino Chunker + Túnel de Embeddings + Matriz Vectorial HNSW giratoria
        const tunnel = new THREE.Mesh(
          new THREE.CylinderGeometry(4.2, 4.2, 16, 12, 1, true),
          accentMat
        );
        tunnel.rotation.z = Math.PI / 2;
        tunnel.position.set(-7, 6.5, 0);
        group.add(tunnel);

        // Cubo holográfico de búsqueda vectorial en la derecha de la nave
        const vectorCube = new THREE.Mesh(
          new THREE.BoxGeometry(7.5, 7.5, 7.5),
          new THREE.MeshStandardMaterial({
            color: 0xa855f7,
            emissive: 0xa855f7,
            emissiveIntensity: 0.6,
            wireframe: true
          })
        );
        vectorCube.position.set(9, 7.5, 0);
        group.add(vectorCube);
        this.animatedObjects.push({
          type: 'rotate-xyz',
          mesh: vectorCube,
          speed: 0.9
        });
        break;
      }

      case 'bodega-tools': {
        // 4 Celdas con brazos robóticos CAD/CAM amarillos/ámbar ensamblando conectores MCP
        const positions = [
          [-10, -7], [10, -7], [-10, 7], [10, 7]
        ];
        positions.forEach(([bx, bz], idx) => {
          const pedestal = new THREE.Mesh(
            new THREE.CylinderGeometry(2.2, 2.6, 2.5, 12),
            this.materials.steelLight
          );
          pedestal.position.set(bx, 1.8, bz);
          group.add(pedestal);

          const armGroup = new THREE.Group();
          armGroup.position.set(bx, 3.2, bz);

          const lowerArm = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 6.5, 1.2),
            accentMat
          );
          lowerArm.position.set(0, 3.0, 0);
          lowerArm.rotation.z = 0.35;
          armGroup.add(lowerArm);

          const upperArm = new THREE.Mesh(
            new THREE.BoxGeometry(4.8, 0.9, 0.9),
            this.materials.steelLight
          );
          upperArm.position.set(1.8, 5.8, 0);
          armGroup.add(upperArm);

          group.add(armGroup);
          this.animatedObjects.push({
            type: 'robot-arm',
            mesh: armGroup,
            phase: idx * 1.4,
            speed: 1.8
          });
        });
        break;
      }

      case 'bodega-frameworks': {
        // Grafo de nodos interconectados (LangChain/LangGraph) + Domo de telemetría (LangSmith)
        const graphHub = new THREE.Group();
        graphHub.position.set(-8, 7.0, 0);
        for (let n = 0; n < 6; n++) {
          const angle = (n * Math.PI * 2) / 6;
          const node = new THREE.Mesh(
            new THREE.SphereGeometry(1.35, 12, 12),
            accentMat
          );
          node.position.set(Math.cos(angle) * 5.5, Math.sin(angle * 2) * 1.5, Math.sin(angle) * 5.5);
          graphHub.add(node);
        }
        group.add(graphHub);
        this.animatedObjects.push({
          type: 'rotate-y',
          mesh: graphHub,
          speed: 0.8
        });

        // Domo de Observabilidad LangSmith
        const smithDome = new THREE.Mesh(
          new THREE.SphereGeometry(5.8, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          this.materials.glassTinted
        );
        smithDome.position.set(9, 1.0, 0);
        group.add(smithDome);

        const radarRing = new THREE.Mesh(
          new THREE.TorusGeometry(4.2, 0.25, 8, 24),
          accentMat
        );
        radarRing.rotation.x = Math.PI / 2;
        radarRing.position.set(9, 4.5, 0);
        group.add(radarRing);
        break;
      }

      case 'bodega-harness': {
        // 3 Bancos Dinamométricos / Giroscopios de Runtime Agéntico
        [-11, 0, 11].forEach((hx, idx) => {
          const gyroRing = new THREE.Mesh(
            new THREE.TorusGeometry(4.2, 0.45, 10, 24),
            accentMat
          );
          gyroRing.position.set(hx, 6.8, 0);
          group.add(gyroRing);
          this.animatedObjects.push({
            type: 'rotate-xyz',
            mesh: gyroRing,
            speed: 1.2 + idx * 0.3
          });
        });
        break;
      }

      case 'bodega-guardrails': {
        // Pórticos de Escaneo Láser Anti-Alucinación y Seguridad
        for (let gx = -12; gx <= 12; gx += 8) {
          const gate = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 11, 22),
            accentMat
          );
          gate.position.set(gx, 6.0, 0);
          group.add(gate);
        }
        // Haz de barrido láser horizontal animado
        const laserPlane = new THREE.Mesh(
          new THREE.BoxGeometry(34, 0.25, 20),
          new THREE.MeshBasicMaterial({
            color: 0xff2244,
            transparent: true,
            opacity: 0.65
          })
        );
        laserPlane.position.set(0, 6, 0);
        group.add(laserPlane);
        this.animatedObjects.push({
          type: 'y-oscillate',
          mesh: laserPlane,
          baseY: 6.0,
          amplitude: 4.2,
          speed: 2.6
        });
        break;
      }

      case 'planta-produccion': {
        // 4 Líneas paralelas de Manufactura Full-Stack (Frontend, Backend, DB, AI Agents)
        const lineZ = [-22, -7, 7, 22];
        const lineColors = [0x38bdf8, 0x3ecf8e, 0xa855f7, 0xeab308];

        lineZ.forEach((lz, idx) => {
          const lineBed = new THREE.Mesh(
            new THREE.BoxGeometry(50, 1.5, 5.5),
            this.materials.steelLight
          );
          lineBed.position.set(0, 2.0, lz);
          group.add(lineBed);

          // Pórticos de ensamblaje sobre cada línea
          for (let mx = -18; mx <= 18; mx += 12) {
            const station = new THREE.Mesh(
              new THREE.BoxGeometry(3.8, 8.5, 6.8),
              new THREE.MeshStandardMaterial({
                color: lineColors[idx],
                emissive: lineColors[idx],
                emissiveIntensity: 0.35,
                roughness: 0.3,
                metalness: 0.7
              })
            );
            station.position.set(mx, 5.5, lz);
            group.add(station);
          }
        });
        break;
      }
    }
  }

  /**
   * 5. RASCACIELOS CORPORATIVO + HELIPUERTO EN AZOTEA + HELICÓPTERO EJECUTIVO
   */
  buildCorporateSkyscraperAndHelipad() {
    const stage = this.stages.find((s) => s.id === 'rascacielos-corporativo');
    const towerGroup = new THREE.Group();
    towerGroup.position.set(stage.position.x, 0, stage.position.z);
    towerGroup.userData = { stageId: stage.id, stageData: stage };

    // 1. Basamento / Lobby Corporativo de triple altura (Recibe el puente de la Planta de Producción)
    const lobby = new THREE.Mesh(
      new THREE.BoxGeometry(44, 16, 44),
      this.materials.steelDark
    );
    lobby.position.y = 8;
    lobby.castShadow = true;
    lobby.userData = { stageId: stage.id };
    towerGroup.add(lobby);
    this.pickableMeshes.push(lobby);

    // 2. Fuste principal del Rascacielos (3 segmentos estilizados hasta 145 metros)
    const lowerShaft = new THREE.Mesh(
      new THREE.BoxGeometry(34, 52, 34),
      this.materials.skyscraperGlass
    );
    lowerShaft.position.y = 42;
    lowerShaft.castShadow = true;
    lowerShaft.userData = { stageId: stage.id };
    towerGroup.add(lowerShaft);
    this.pickableMeshes.push(lowerShaft);

    const midShaft = new THREE.Mesh(
      new THREE.BoxGeometry(29, 46, 29),
      this.materials.skyscraperGlass
    );
    midShaft.position.y = 91;
    midShaft.castShadow = true;
    midShaft.userData = { stageId: stage.id };
    towerGroup.add(midShaft);
    this.pickableMeshes.push(midShaft);

    const topShaft = new THREE.Mesh(
      new THREE.BoxGeometry(24, 30, 24),
      this.materials.skyscraperGlass
    );
    topShaft.position.y = 129;
    topShaft.castShadow = true;
    topShaft.userData = { stageId: stage.id };
    towerGroup.add(topShaft);
    this.pickableMeshes.push(topShaft);

    // Exoesqueleto de columnas blancas y anillos de piso iluminados
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    [16, 68, 114, 144].forEach((ry) => {
      const belt = new THREE.Mesh(
        new THREE.BoxGeometry(35 - ry * 0.07, 1.2, 35 - ry * 0.07),
        cyanGlow
      );
      belt.position.y = ry;
      towerGroup.add(belt);
    });

    // Ascensor magnético exterior de despliegues (en la fachada Oeste mirando a la Planta de Producción)
    const elevatorTrack = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 138, 3.2),
      this.materials.steelLight
    );
    elevatorTrack.position.set(-17.5, 72, 0);
    towerGroup.add(elevatorTrack);

    const elevatorPod = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 5.5, 4.4),
      cyanGlow
    );
    elevatorPod.position.set(-18.2, 40, 0);
    towerGroup.add(elevatorPod);
    this.animatedObjects.push({
      type: 'y-oscillate',
      mesh: elevatorPod,
      baseY: 75,
      amplitude: 58,
      speed: 0.9
    });

    // 3. HELIPUERTO CERTIFICADO H1 EN LA AZOTEA (Altura: 145.8m)
    const helipadSupport = new THREE.Mesh(
      new THREE.CylinderGeometry(13.5, 9.5, 2.2, 24),
      this.materials.steelDark
    );
    helipadSupport.position.y = 144.8;
    towerGroup.add(helipadSupport);

    const helipadDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(14.5, 14.5, 0.8, 32),
      this.materials.helipadSurface
    );
    helipadDeck.position.y = 146.2;
    helipadDeck.receiveShadow = true;
    helipadDeck.userData = { stageId: stage.id };
    towerGroup.add(helipadDeck);
    this.pickableMeshes.push(helipadDeck);

    // Luces perimetrales verdes/ámbar de aproximación del helipuerto
    for (let b = 0; b < 16; b++) {
      const angle = (b * Math.PI * 2) / 16;
      const lightBead = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 8, 8),
        new THREE.MeshBasicMaterial({ color: b % 2 === 0 ? 0x22c55e : 0xfacc15 })
      );
      lightBead.position.set(
        Math.cos(angle) * 14.1,
        146.7,
        Math.sin(angle) * 14.1
      );
      towerGroup.add(lightBead);
    }

    this.scene.add(towerGroup);
    this.buildingGroups.set(stage.id, towerGroup);

    // 4. HELICÓPTERO CORPORATIVO BITURBINA (Posicionado sobre el Helipuerto)
    this.buildExecutiveHelicopter();
  }

  buildExecutiveHelicopter() {
    const heliGroup = new THREE.Group();
    heliGroup.position.copy(this.helicopterState.basePosition);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.25,
      metalness: 0.85
    });
    const accentStripeMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const rotorMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.3,
      metalness: 0.9
    });

    // Fuselaje aerodinámico principal
    const cabin = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 16, 12),
      bodyMat
    );
    cabin.scale.set(1.85, 0.95, 0.95);
    cabin.position.y = 2.1;
    cabin.castShadow = true;
    heliGroup.add(cabin);

    // Parabrisas frontal cian
    const cockpitGlass = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 12, 10),
      this.materials.glassTinted
    );
    cockpitGlass.scale.set(1.3, 0.82, 0.88);
    cockpitGlass.position.set(1.4, 2.25, 0);
    heliGroup.add(cockpitGlass);

    // Franja corporativa luminosa
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 0.28, 2.35),
      accentStripeMat
    );
    stripe.position.set(-0.8, 2.0, 0);
    heliGroup.add(stripe);

    // Botalón de cola (Tail Boom) + Estabilizador vertical
    const tailBoom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.78, 7.5, 10),
      bodyMat
    );
    tailBoom.rotation.z = Math.PI / 2;
    tailBoom.position.set(-5.2, 2.35, 0);
    heliGroup.add(tailBoom);

    const tailFin = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 2.8, 0.25),
      accentStripeMat
    );
    tailFin.position.set(-8.6, 3.1, 0);
    tailFin.rotation.z = -0.25;
    heliGroup.add(tailFin);

    // Patines de aterrizaje (Landing Skids)
    [-1.4, 1.4].forEach((sz) => {
      const skid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 6.2, 8),
        rotorMat
      );
      skid.rotation.z = Math.PI / 2;
      skid.position.set(0.2, 0.35, sz);
      heliGroup.add(skid);
    });

    // Rotor Principal de 4 Palas
    const mainRotorGroup = new THREE.Group();
    mainRotorGroup.position.set(0, 4.35, 0);

    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.35, 0.9, 10),
      rotorMat
    );
    mainRotorGroup.add(mast);

    const blade1 = new THREE.Mesh(
      new THREE.BoxGeometry(14.5, 0.08, 0.55),
      rotorMat
    );
    const blade2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.08, 14.5),
      rotorMat
    );
    mainRotorGroup.add(blade1, blade2);
    heliGroup.add(mainRotorGroup);

    // Rotor de Cola
    const tailRotor = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.32, 0.08),
      rotorMat
    );
    tailRotor.position.set(-8.8, 3.2, 0.35);
    heliGroup.add(tailRotor);

    // Luz de búsqueda inferior del helicóptero
    const navLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    navLight.position.set(2.8, 1.2, 0);
    heliGroup.add(navLight);

    this.scene.add(heliGroup);
    this.helicopter = {
      group: heliGroup,
      mainRotor: mainRotorGroup,
      tailRotor
    };
  }

  /**
   * Activa o desactiva el modo X-Ray / Cutaway CAD (Techos retráctiles)
   */
  setRoofCutaway(targetStageId, forceAllOpen = false) {
    this.roofMeshes.forEach((roofData, stageId) => {
      const shouldOpen = forceAllOpen || stageId === targetStageId;
      roofData.targetY = shouldOpen ? roofData.openY : roofData.closedY;
      roofData.targetOpacity = shouldOpen ? 0.18 : 1.0;
    });
  }

  /**
   * Dispara la misión de vuelo del Helicóptero Corporativo (Release a Producción Global)
   */
  triggerHelicopterDeployment() {
    this.helicopterState.mode = 'takeoff';
    this.helicopterState.timer = 0;
  }

  /**
   * Loop de actualización por frame (60 FPS constantes, ultra ligero en CPU/GPU)
   */
  update(delta, elapsed) {
    // 1. Flujo continuo de paquetes de datos por la Espina Central
    this.spinePackets.forEach((pkt) => {
      pkt.progress = (pkt.progress + delta * pkt.speed) % 1;
      pkt.mesh.position.x = -155 + pkt.progress * 320;
    });

    // 2. Animación suave de los techos retráctiles CAD/CAM
    this.roofMeshes.forEach((roofData) => {
      if (roofData.targetY !== undefined) {
        roofData.group.position.y += (roofData.targetY - roofData.group.position.y) * Math.min(1, delta * 5.5);
      }
    });

    // 3. Animación de la maquinaria interna de cada bodega
    this.animatedObjects.forEach((item) => {
      if (item.type === 'rotate-y') {
        item.mesh.rotation.y += delta * item.speed;
      } else if (item.type === 'rotate-xyz') {
        item.mesh.rotation.x += delta * item.speed * 0.7;
        item.mesh.rotation.y += delta * item.speed;
      } else if (item.type === 'z-oscillate') {
        item.mesh.position.z = Math.sin(elapsed * item.speed) * item.amplitude;
      } else if (item.type === 'y-oscillate') {
        item.mesh.position.y = item.baseY + Math.sin(elapsed * item.speed) * item.amplitude;
      } else if (item.type === 'robot-arm') {
        item.mesh.rotation.y = Math.sin(elapsed * item.speed + item.phase) * 0.85;
      }
    });

    // 4. Rotores y vuelo del Helicóptero Ejecutivo en el Rascacielos
    if (this.helicopter) {
      const rotorSpeed = this.helicopterState.mode === 'idle' ? 10 : 28;
      this.helicopter.mainRotor.rotation.y += delta * rotorSpeed;
      this.helicopter.tailRotor.rotation.z += delta * rotorSpeed * 1.4;

      const hs = this.helicopterState;
      const hGroup = this.helicopter.group;

      if (hs.mode === 'takeoff') {
        hs.timer += delta;
        const progress = Math.min(1, hs.timer / 3.5);
        hGroup.position.y = hs.basePosition.y + progress * 34;
        hGroup.rotation.z = -0.08 * Math.sin(progress * Math.PI);
        if (progress >= 1) {
          hs.mode = 'cruise';
          hs.timer = 0;
        }
      } else if (hs.mode === 'cruise') {
        hs.timer += delta * 0.55;
        const angle = hs.timer;
        // Circuito aéreo sobre el Complejo Industrial con vista al Burj Khalifa y Burj Al Arab
        hGroup.position.x = 85 + Math.cos(angle) * 115;
        hGroup.position.z = Math.sin(angle * 2) * 58;
        hGroup.position.y = hs.basePosition.y + 34 + Math.sin(angle * 3) * 4;
        // Orientar hacia la dirección de avance
        const dx = -Math.sin(angle) * 115;
        const dz = Math.cos(angle * 2) * 116;
        hGroup.rotation.y = Math.atan2(-dz, dx);
        hGroup.rotation.z = -0.14;

        if (hs.timer >= Math.PI * 2) {
          hs.mode = 'landing';
          hs.timer = 0;
        }
      } else if (hs.mode === 'landing') {
        hs.timer += delta;
        const t = Math.min(1, hs.timer / 3.2);
        hGroup.position.lerp(hs.basePosition, t * 0.15);
        hGroup.rotation.z *= 0.9;
        hGroup.rotation.y *= 0.9;
        if (hGroup.position.distanceTo(hs.basePosition) < 0.6) {
          hGroup.position.copy(hs.basePosition);
          hGroup.rotation.set(0, 0, 0);
          hs.mode = 'idle';
        }
      }
    }
  }
}
