import * as THREE from 'three';

/**
 * ============================================================================
 * DUBAI DESERT INDUSTRIAL CAMPUS — CAD/CAM 3D SCENE BUILDER (55% GPU TIER)
 * ============================================================================
 * Diseño completamente renovado basado en el Desierto Real de Dubái:
 * 1. Terreno de Dunas Esculpidas por el viento (3800m x 3800m) con ondas de
 *    arena procedurales, tonos terracota/oro del desierto de Rub' al Khali /
 *    Al Qudra y costa del Golfo Pérsico al Suroeste.
 * 2. Infraestructura Vial Real de Dubái: Autopista desértica de 8 carriles
 *    (Sheikh Mohammed Bin Zayed Road) con pórticos de señalización, luminarias
 *    solares, palmeras datileras, granja solar y convoyes de transporte.
 * 3. Vecinos Monumentales: Burj Khalifa (720m escénicos al Noreste con el
 *    skyline de Downtown Dubai) y Burj Al Arab (al Suroeste sobre su isla en el
 *    Golfo Pérsico).
 * 4. Naves Industriales Ampliadas y Separadas por amplias explanadas (250m–390m
 *    de distancia entre sectores) conectadas por un Tren / Viaducto Magnético
 *    Elevado de Datos.
 * 5. Rascacielos Corporativo DevMinos (285m de altura) emplazado en su propio
 *    Oasis Ejecutivo con espejos de agua, palmeras, helipuerto H1 en la cúspide
 *    y Helicóptero Ejecutivo biturbina funcional.
 */

export class MegafactoryBuilder {
  constructor(scene, stages) {
    this.scene = scene;
    this.stages = stages;

    this.buildingGroups = new Map();
    this.roofMeshes = new Map();
    this.pickableMeshes = [];
    this.animatedObjects = [];
    this.spinePackets = [];
    this.highwayVehicles = [];

    this.helicopter = null;
    this.helicopterState = {
      mode: 'idle',
      timer: 0,
      basePosition: new THREE.Vector3(820, 287.2, -35),
      flightRadius: 210
    };

    this.materials = this.createDesertPBRMaterials();
  }

  /**
   * Materiales PBR de Alta Definición para el Desierto Real de Dubái (55% GPU Budget)
   */
  createDesertPBRMaterials() {
    // 1. Arena clara mate #cdb488 (roughness 1)
    const sandCanvas = document.createElement('canvas');
    sandCanvas.width = 512;
    sandCanvas.height = 512;
    const sCtx = sandCanvas.getContext('2d');
    sCtx.fillStyle = '#cdb488';
    sCtx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 8) {
      sCtx.strokeStyle = y % 16 === 0 ? 'rgba(255, 250, 240, 0.16)' : 'rgba(170, 145, 102, 0.14)';
      sCtx.lineWidth = 2.0;
      sCtx.beginPath();
      for (let x = 0; x <= 512; x += 16) {
        const offset = Math.sin((x / 512) * Math.PI * 4 + y * 0.1) * 2.5;
        if (x === 0) sCtx.moveTo(x, y + offset);
        else sCtx.lineTo(x, y + offset);
      }
      sCtx.stroke();
    }

    const sandTex = new THREE.CanvasTexture(sandCanvas);
    sandTex.wrapS = THREE.RepeatWrapping;
    sandTex.wrapT = THREE.RepeatWrapping;
    sandTex.repeat.set(38, 38);

    // 1b. Travertino claro #ece6da con juntas finas de losas (roughness 0.7)
    const travCanvas = document.createElement('canvas');
    travCanvas.width = 512;
    travCanvas.height = 512;
    const tCtx = travCanvas.getContext('2d');
    tCtx.fillStyle = '#ece6da';
    tCtx.fillRect(0, 0, 512, 512);
    tCtx.strokeStyle = '#d5ccb9';
    tCtx.lineWidth = 1.5;
    for (let i = 0; i <= 512; i += 64) {
      tCtx.beginPath();
      tCtx.moveTo(i, 0);
      tCtx.lineTo(i, 512);
      tCtx.stroke();
      tCtx.beginPath();
      tCtx.moveTo(0, i);
      tCtx.lineTo(512, i);
      tCtx.stroke();
    }
    const travTex = new THREE.CanvasTexture(travCanvas);
    travTex.wrapS = THREE.RepeatWrapping;
    travTex.wrapT = THREE.RepeatWrapping;
    travTex.repeat.set(8, 8);

    // 2. Vidrio azul plateado de la torre con aletas verticales blancas cada 3m y línea fina por piso
    const glassCanvas = document.createElement('canvas');
    glassCanvas.width = 512;
    glassCanvas.height = 512;
    const gCtx = glassCanvas.getContext('2d');
    gCtx.fillStyle = '#92b4ce';
    gCtx.fillRect(0, 0, 512, 512);

    gCtx.strokeStyle = 'rgba(220, 236, 248, 0.65)';
    gCtx.lineWidth = 1.5;
    for (let y = 0; y < 512; y += 32) {
      gCtx.beginPath();
      gCtx.moveTo(0, y);
      gCtx.lineTo(512, y);
      gCtx.stroke();
    }
    gCtx.fillStyle = '#ffffff';
    for (let x = 0; x < 512; x += 24) {
      gCtx.fillRect(x, 0, 2.5, 512);
    }

    const towerTex = new THREE.CanvasTexture(glassCanvas);
    towerTex.wrapS = THREE.RepeatWrapping;
    towerTex.wrapT = THREE.RepeatWrapping;
    towerTex.repeat.set(6, 20);

    // 3. Textura del Helipuerto Certificado H1 DevMinos
    const heliCanvas = document.createElement('canvas');
    heliCanvas.width = 512;
    heliCanvas.height = 512;
    const hCtx = heliCanvas.getContext('2d');
    hCtx.fillStyle = '#22262e';
    hCtx.fillRect(0, 0, 512, 512);
    hCtx.strokeStyle = '#d9a521';
    hCtx.lineWidth = 16;
    hCtx.beginPath();
    hCtx.arc(256, 256, 215, 0, Math.PI * 2);
    hCtx.stroke();

    hCtx.strokeStyle = '#ffffff';
    hCtx.lineWidth = 8;
    hCtx.setLineDash([24, 14]);
    hCtx.beginPath();
    hCtx.arc(256, 256, 178, 0, Math.PI * 2);
    hCtx.stroke();
    hCtx.setLineDash([]);

    hCtx.fillStyle = '#ffffff';
    hCtx.fillRect(172, 142, 38, 228);
    hCtx.fillRect(302, 142, 38, 228);
    hCtx.fillRect(172, 238, 168, 38);

    const helipadTex = new THREE.CanvasTexture(heliCanvas);

    return {
      desertSand: new THREE.MeshStandardMaterial({
        map: sandTex,
        bumpMap: sandTex,
        bumpScale: 0.25,
        color: 0xcdb488,
        roughness: 1.0,
        metalness: 0.0
      }),
      concretePad: new THREE.MeshStandardMaterial({
        map: travTex,
        color: 0xece6da,
        roughness: 0.7,
        metalness: 0.05
      }),
      concreteDark: new THREE.MeshStandardMaterial({
        color: 0x22262e,
        roughness: 0.55,
        metalness: 0.35
      }),
      asphaltRoad: new THREE.MeshStandardMaterial({
        color: 0x2b2d33,
        roughness: 0.8,
        metalness: 0.1
      }),
      champagneMetal: new THREE.MeshStandardMaterial({
        color: 0xd9a521,
        roughness: 0.25,
        metalness: 0.9
      }),
      titaniumWhite: new THREE.MeshStandardMaterial({
        color: 0xc4c9d0,
        roughness: 0.3,
        metalness: 0.75
      }),
      steelDark: new THREE.MeshStandardMaterial({
        color: 0x22262e,
        roughness: 0.35,
        metalness: 0.85
      }),
      solarPanel: new THREE.MeshStandardMaterial({
        color: 0x1e354d,
        roughness: 0.2,
        metalness: 0.82
      }),
      glassClear: new THREE.MeshStandardMaterial({
        color: 0x9bb8d3,
        transparent: true,
        opacity: 0.55,
        roughness: 0.12,
        metalness: 0.82
      }),
      skyscraperFacade: new THREE.MeshStandardMaterial({
        map: towerTex,
        color: 0xa8c5da,
        roughness: 0.12,
        metalness: 0.82,
        emissive: 0x000000,
        emissiveIntensity: 0.0
      }),
      burjSilver: new THREE.MeshStandardMaterial({
        color: 0xc4c9d0,
        roughness: 0.14,
        metalness: 0.88
      }),
      oasisWater: new THREE.MeshStandardMaterial({
        color: 0x17b3b6,
        roughness: 0.05,
        metalness: 0.35
      }),
      helipadDeck: new THREE.MeshStandardMaterial({
        map: helipadTex,
        roughness: 0.45,
        metalness: 0.35
      }),
      palmTrunk: new THREE.MeshStandardMaterial({
        color: 0x7c5c38,
        roughness: 0.9
      }),
      palmFrond: new THREE.MeshStandardMaterial({
        color: 0x3b6e38,
        roughness: 0.65
      })
    };
  }

  buildAll() {
    this.buildRealDubaiDesertAndCoast();
    this.buildDesertHighwayAndSolarFarm();
    this.buildDubaiSkylineLandmarks();
    this.buildElevatedMaglevDataSpine();
    this.buildSpaciousWarehousesAndGigafactory();
    this.buildDevMinosSkyscraperAndOasis();
  }

  /**
   * 1. DESIERTO REAL DE DUBÁI (DUNAS ESCULPIDAS + COSTA DEL GOLFO PÉRSICO AL SUROESTE)
   */
  buildRealDubaiDesertAndCoast() {
    const terrainSize = 4600;
    const segments = 140;
    const geo = new THREE.PlaneGeometry(terrainSize, terrainSize, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Calcular distancia al corredor industrial central para mantener explanadas niveladas
      // donde se asientan las bodegas, autopista y el rascacielos DevMinos
      const inCampusX = x > -920 && x < 1050;
      const inCampusZ = z > -460 && z < 410;

      // Ecuación de dunas barján reales de Dubái fuera de las plataformas niveladas
      const duneWave1 = Math.sin(x * 0.0045 + z * 0.0025) * 18;
      const duneWave2 = Math.cos(x * 0.009 - z * 0.007) * 9;
      const ridge = Math.abs(Math.sin(x * 0.002 + z * 0.003)) * 22;
      let h = duneWave1 + duneWave2 + ridge - 6;

      if (inCampusX && inCampusZ) {
        // Suavizar a cota 0 en la zona de explanadas industriales y autopista
        const edgeDistX = Math.min(x - -920, 1050 - x);
        const edgeDistZ = Math.min(z - -460, 410 - z);
        const blend = Math.min(1, Math.min(edgeDistX, edgeDistZ) / 140);
        h = h * (1 - blend);
      }

      // Hacia el Suroeste lejano (x < -1150, z < -450) el terreno desciende hacia la costa del Burj Al Arab
      if (x < -1050 && z < -350) {
        h = -8;
      }

      pos.setY(i, h);
    }

    geo.computeVertexNormals();
    const desertMesh = new THREE.Mesh(geo, this.materials.desertSand);
    desertMesh.receiveShadow = true;
    this.scene.add(desertMesh);

    // Playa #e6d3a8 y Mar al oeste #0e6a86 (roughness 0.06, metalness 0.55)
    const coastBeach = new THREE.Mesh(
      new THREE.PlaneGeometry(1880, 1880),
      new THREE.MeshStandardMaterial({
        color: 0xe6d3a8,
        roughness: 0.9,
        metalness: 0.0
      })
    );
    coastBeach.rotation.x = -Math.PI / 2;
    coastBeach.position.set(-1610, -3.2, -1010);
    coastBeach.receiveShadow = true;
    this.scene.add(coastBeach);

    const coastSea = new THREE.Mesh(
      new THREE.PlaneGeometry(1800, 1800),
      new THREE.MeshStandardMaterial({
        color: 0x0e6a86,
        roughness: 0.06,
        metalness: 0.55
      })
    );
    coastSea.rotation.x = -Math.PI / 2;
    coastSea.position.set(-1650, -3.5, -1050);
    this.scene.add(coastSea);
  }

  /**
   * 2. AUTOPISTA DEL DESIERTO (8 CARRILES), PALMERAS Y PARQUE SOLAR MOHAMMED BIN RASHID
   */
  buildDesertHighwayAndSolarFarm() {
    const roadGroup = new THREE.Group();

    // Autopista principal Este-Oeste (Sheikh Mohammed Bin Zayed Corridor) en z = -35
    const mainHighway = new THREE.Mesh(
      new THREE.BoxGeometry(2200, 0.35, 34),
      this.materials.asphaltRoad
    );
    mainHighway.position.set(40, 0.18, -35);
    mainHighway.receiveShadow = true;
    roadGroup.add(mainHighway);

    // Mediana central con barrera y palmeras datileras
    const median = new THREE.Mesh(
      new THREE.BoxGeometry(2200, 0.65, 2.4),
      this.materials.champagneMetal
    );
    median.position.set(40, 0.4, -35);
    roadGroup.add(median);

    // Ramales pavimentados de acceso a cada una de las 9 parcelas industriales amplias
    this.stages.forEach((stage) => {
      const distZ = stage.position.z - -35;
      if (Math.abs(distZ) > 30) {
        const branchRoad = new THREE.Mesh(
          new THREE.BoxGeometry(22, 0.3, Math.abs(distZ)),
          this.materials.asphaltRoad
        );
        branchRoad.position.set(
          stage.position.x,
          0.16,
          -35 + distZ / 2
        );
        branchRoad.receiveShadow = true;
        roadGroup.add(branchRoad);
      }
    });

    // Vehículos / Convoyes autónomos circulando por la autopista del desierto
    const truckGeo = new THREE.BoxGeometry(7.5, 2.8, 2.6);
    for (let v = 0; v < 18; v++) {
      const isEastbound = v % 2 === 0;
      const mat = new THREE.MeshStandardMaterial({
        color: isEastbound ? 0x38bdf8 : 0xf59e0b,
        emissive: isEastbound ? 0x0284c7 : 0xd97706,
        emissiveIntensity: 0.6
      });
      const vehicle = new THREE.Mesh(truckGeo, mat);
      const startX = -950 + v * 110;
      const laneZ = isEastbound ? -25 : -45;
      vehicle.position.set(startX, 1.6, laneZ);
      vehicle.castShadow = true;
      roadGroup.add(vehicle);

      this.highwayVehicles.push({
        mesh: vehicle,
        dir: isEastbound ? 1 : -1,
        speed: 38 + (v % 4) * 8
      });
    }

    // Parque Solar del Desierto de Dubái (al Noroeste del complejo: x = -780, z = -430)
    const solarCount = 64;
    const panelGeo = new THREE.BoxGeometry(14, 0.4, 8);
    const solarInstanced = new THREE.InstancedMesh(panelGeo, this.materials.solarPanel, solarCount);
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        dummy.position.set(-840 + c * 22, 3.2, -480 + r * 16);
        dummy.rotation.x = 0.35;
        dummy.updateMatrix();
        solarInstanced.setMatrixAt(idx++, dummy.matrix);
      }
    }
    solarInstanced.castShadow = true;
    roadGroup.add(solarInstanced);

    this.scene.add(roadGroup);
  }

  /**
   * 3. SKYLINE DE DUBÁI A ESCALA MONUMENTAL: BURJ KHALIFA + DOWNTOWN Y BURJ AL ARAB
   */
  buildDubaiSkylineLandmarks() {
    // --- A. BURJ KHALIFA (Noreste: x = 720, z = -880, Altura escénica = 680m) ---
    const burjGroup = new THREE.Group();
    burjGroup.position.set(720, 0, -880);

    const tiers = [
      { rB: 42, rT: 36, h: 85, y: 42.5 },
      { rB: 34, rT: 29, h: 90, y: 130 },
      { rB: 27, rT: 22, h: 90, y: 220 },
      { rB: 20, rT: 16, h: 85, y: 307.5 },
      { rB: 15, rT: 11.5, h: 80, y: 390 },
      { rB: 10.5, rT: 7.5, h: 75, y: 467.5 },
      { rB: 6.8, rT: 3.8, h: 70, y: 540 },
      { rB: 3.0, rT: 0.5, h: 95, y: 622.5 }
    ];

    tiers.forEach((t, i) => {
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(t.rT, t.rB, t.h, 6),
        this.materials.burjSilver
      );
      core.position.y = t.y;
      core.castShadow = true;
      burjGroup.add(core);

      // Alas en Y escalonadas en espiral
      if (i < 6) {
        for (let w = 0; w < 3; w++) {
          const angle = (w * Math.PI * 2) / 3 + i * 0.22;
          const wingH = t.h * (1 - w * 0.12);
          const wing = new THREE.Mesh(
            new THREE.CylinderGeometry(t.rT * 0.55, t.rB * 0.6, wingH, 6),
            this.materials.burjSilver
          );
          wing.position.set(
            Math.cos(angle) * (t.rB * 0.65),
            t.y - (t.h - wingH) / 2,
            Math.sin(angle) * (t.rB * 0.65)
          );
          burjGroup.add(wing);
        }
      }

      // Anillos luminosos de balizamiento en cada nivel del Burj Khalifa
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(t.rT + 0.6, 0.5, 6, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = t.y + t.h / 2;
      burjGroup.add(ring);
    });

    // Faro de cumbre del Burj Khalifa a 675 metros
    const topBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    topBeacon.position.y = 674;
    burjGroup.add(topBeacon);

    this.scene.add(burjGroup);

    // --- B. BURJ AL ARAB (Costa Suroeste: x = -980, z = -740, Altura = 310m) ---
    const arabGroup = new THREE.Group();
    arabGroup.position.set(-980, 0, -740);

    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(78, 88, 8, 6),
      this.materials.champagneMetal
    );
    island.position.y = -1;
    arabGroup.add(island);

    const mast = new THREE.Mesh(
      new THREE.BoxGeometry(11, 315, 11),
      this.materials.titaniumWhite
    );
    mast.position.set(-24, 157.5, 0);
    arabGroup.add(mast);

    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 42, 265, 3),
      this.materials.skyscraperFacade
    );
    hull.position.set(-6, 132.5, 0);
    hull.rotation.y = Math.PI / 6;
    arabGroup.add(hull);

    // Vela blanca curvada y helipuerto suspendido del Burj Al Arab
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      const y = 28 + t * 230;
      const rad = Math.sin(t * Math.PI) * 32 + 16;
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(rad, 1.3, 8, 28, Math.PI * 0.85),
        this.materials.titaniumWhite
      );
      arch.position.set(-6, y, 0);
      arch.rotation.x = Math.PI / 2;
      arch.rotation.z = -Math.PI * 0.42;
      arabGroup.add(arch);
    }

    const arabHeli = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 2.5, 28),
      this.materials.titaniumWhite
    );
    arabHeli.position.set(26, 232, 0);
    arabGroup.add(arabHeli);

    this.scene.add(arabGroup);

    // --- C. SKYLINE DE SHEIKH ZAYED ROAD AL FONDO NORTE (InstancedMesh) ---
    const towerCount = 46;
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const skylineInstanced = new THREE.InstancedMesh(
      boxGeo,
      this.materials.champagneMetal,
      towerCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < towerCount; i++) {
      const h = 95 + (i * 37) % 240;
      const w = 26 + (i * 11) % 22;
      dummy.position.set(-680 + i * 42, h / 2, -980 - (i % 4) * 65);
      dummy.scale.set(w, h, w);
      dummy.updateMatrix();
      skylineInstanced.setMatrixAt(i, dummy.matrix);
    }
    this.scene.add(skylineInstanced);
  }

  /**
   * 4. VIADUCTO MAGNÉTICO ELEVADO (CONECTA LAS BODEGAS A GRAN DISTANCIA HASTA EL RASCACIELOS)
   */
  buildElevatedMaglevDataSpine() {
    const spineGroup = new THREE.Group();

    // Eje elevado de 1,540 metros de longitud (desde x = -720 hasta x = +820 en z = -35)
    const totalLength = 1540;
    const centerX = 50;
    const spineZ = -35;

    const viaductBeam = new THREE.Mesh(
      new THREE.BoxGeometry(totalLength, 2.6, 14),
      this.materials.steelDark
    );
    viaductBeam.position.set(centerX, 16, spineZ);
    viaductBeam.castShadow = true;
    spineGroup.add(viaductBeam);

    const viaductGlass = new THREE.Mesh(
      new THREE.BoxGeometry(totalLength, 6.5, 13.2),
      this.materials.glassClear
    );
    viaductGlass.position.set(centerX, 20.5, spineZ);
    spineGroup.add(viaductGlass);

    // Pilares monumentales en V cada 70 metros a lo largo del desierto
    for (let px = -700; px <= 800; px += 70) {
      const pier = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 3.4, 16, 12),
        this.materials.champagneMetal
      );
      pier.position.set(px, 8, spineZ);
      pier.castShadow = true;
      spineGroup.add(pier);
    }

    // Ramales elevados transversales hacia las bodegas Norte (z = -310) y Sur (z = +240)
    const crossX = [-460, -160, 140];
    crossX.forEach((cx) => {
      const spanLength = 550; // De z = -310 a z = +240
      const crossBeam = new THREE.Mesh(
        new THREE.BoxGeometry(10, 2.2, spanLength),
        this.materials.steelDark
      );
      crossBeam.position.set(cx, 15.5, -35);
      spineGroup.add(crossBeam);

      const crossGlass = new THREE.Mesh(
        new THREE.BoxGeometry(9.4, 5.2, spanLength),
        this.materials.glassClear
      );
      crossGlass.position.set(cx, 19.2, -35);
      spineGroup.add(crossGlass);
    });

    // Ramal inicial desde el Mega-Hangar de Inventarios (x = -720, z = -180 hasta z = -35)
    const invBranch = new THREE.Mesh(
      new THREE.BoxGeometry(10, 2.2, 145),
      this.materials.steelDark
    );
    invBranch.position.set(-720, 15.5, -107.5);
    spineGroup.add(invBranch);

    // Trenes de Paquetes de Datos de Alta Velocidad (Con Efecto Bloom)
    const podGeo = new THREE.BoxGeometry(9.5, 2.6, 3.4);
    const podColors = [0x38bdf8, 0x3ecf8e, 0xa855f7, 0xf59e0b, 0x06b6d4, 0xec4899, 0xeab308];

    for (let i = 0; i < 32; i++) {
      const podMat = new THREE.MeshBasicMaterial({
        color: podColors[i % podColors.length]
      });
      const pod = new THREE.Mesh(podGeo, podMat);
      const prog = i / 32;
      pod.position.set(-720 + prog * totalLength, 19.2, spineZ + (i % 2 === 0 ? -3.2 : 3.2));
      spineGroup.add(pod);

      this.spinePackets.push({
        mesh: pod,
        progress: prog,
        speed: 0.032 + (i % 4) * 0.008,
        totalLength
      });
    }

    this.scene.add(spineGroup);
  }

  /**
   * 5. BODEGAS GIGANTES SEPARADAS EN PARCELAS PROPIAS + PLANTA DE PRODUCCIÓN CENTRAL
   */
  buildSpaciousWarehousesAndGigafactory() {
    this.stages.forEach((stage) => {
      if (stage.id === 'rascacielos-corporativo') return;

      const group = new THREE.Group();
      group.position.set(stage.position.x, stage.position.y, stage.position.z);
      group.userData = { stageId: stage.id, stageData: stage };

      const { width: w, height: h, depth: d } = stage.dimensions;
      const accentMat = new THREE.MeshStandardMaterial({
        color: stage.accentHex,
        emissive: stage.accentHex,
        emissiveIntensity: 0.75,
        roughness: 0.25,
        metalness: 0.75
      });

      // 1. Explanada / Parcela Industrial Propia sobre la arena del desierto (con helipuerto de drones y palmeras)
      const compoundPad = new THREE.Mesh(
        new THREE.BoxGeometry(w + 56, 1.2, d + 56),
        this.materials.concretePad
      );
      compoundPad.position.y = 0.6;
      compoundPad.receiveShadow = true;
      group.add(compoundPad);

      // Muro perimetral de seguridad con balizas luminosas de parcela
      const perimeterBorder = new THREE.Mesh(
        new THREE.BoxGeometry(w + 58, 0.7, d + 58),
        accentMat
      );
      perimeterBorder.position.y = 1.05;
      group.add(perimeterBorder);

      // Palmeras datileras en la entrada de cada parcela industrial
      this.addPalmTreesToCompound(group, w, d);

      // 2. Piso interior pulido de la megabodega
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1.4, d),
        this.materials.concreteDark
      );
      floor.position.y = 1.3;
      floor.receiveShadow = true;
      floor.userData = { stageId: stage.id };
      group.add(floor);
      this.pickableMeshes.push(floor);

      // 3. Muros arquitectónicos termo-aislantes (Estilo Industrial Dubái: Champagne Metal + Cristal Solar)
      const lowerWallH = h * 0.45;
      const wallThick = 1.8;

      const wallNorth = new THREE.Mesh(
        new THREE.BoxGeometry(w, lowerWallH, wallThick),
        this.materials.champagneMetal
      );
      wallNorth.position.set(0, 1.4 + lowerWallH / 2, -d / 2);
      wallNorth.castShadow = true;
      wallNorth.receiveShadow = true;
      wallNorth.userData = { stageId: stage.id };
      group.add(wallNorth);
      this.pickableMeshes.push(wallNorth);

      const wallSouth = wallNorth.clone();
      wallSouth.position.set(0, 1.4 + lowerWallH / 2, d / 2);
      wallSouth.userData = { stageId: stage.id };
      group.add(wallSouth);
      this.pickableMeshes.push(wallSouth);

      const wallWest = new THREE.Mesh(
        new THREE.BoxGeometry(wallThick, lowerWallH, d),
        this.materials.champagneMetal
      );
      wallWest.position.set(-w / 2, 1.4 + lowerWallH / 2, 0);
      wallWest.castShadow = true;
      wallWest.receiveShadow = true;
      wallWest.userData = { stageId: stage.id };
      group.add(wallWest);
      this.pickableMeshes.push(wallWest);

      const wallEast = wallWest.clone();
      wallEast.position.set(w / 2, 1.4 + lowerWallH / 2, 0);
      wallEast.userData = { stageId: stage.id };
      group.add(wallEast);
      this.pickableMeshes.push(wallEast);

      // Franja perimetral acristalada de gran altura para ver procesos internos
      const glassH = h * 0.48;
      const glassEnvelope = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.8, glassH, d - 0.8),
        this.materials.glassClear
      );
      glassEnvelope.position.y = 1.4 + lowerWallH + glassH / 2;
      glassEnvelope.userData = { stageId: stage.id };
      group.add(glassEnvelope);
      this.pickableMeshes.push(glassEnvelope);

      // Columnas estructurales exteriores monumentales cada 18 metros
      for (let cx = -w / 2 + 6; cx <= w / 2 - 6; cx += 18) {
        const colN = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, h, 2.4),
          this.materials.titaniumWhite
        );
        colN.position.set(cx, 1.4 + h / 2, -d / 2 - 0.8);
        colN.castShadow = true;
        group.add(colN);

        const colS = colN.clone();
        colS.position.set(cx, 1.4 + h / 2, d / 2 + 0.8);
        group.add(colS);
      }

      // 4. TECHO RETRÁCTIL CAD/CAM CON PANELES SOLARES DEL DESIERTO
      const roofGroup = new THREE.Group();
      roofGroup.position.y = h + 1.4;

      if (stage.id === 'planta-produccion') {
        const bays = 5;
        const bayW = w / bays;
        for (let b = 0; b < bays; b++) {
          const sawRoof = new THREE.Mesh(
            new THREE.BoxGeometry(bayW - 1.5, 5.5, d + 3),
            this.materials.solarPanel
          );
          sawRoof.position.set(-w / 2 + bayW * (b + 0.5), 2.5, 0);
          sawRoof.rotation.z = 0.15;
          sawRoof.castShadow = true;
          sawRoof.userData = { stageId: stage.id };
          roofGroup.add(sawRoof);
          this.pickableMeshes.push(sawRoof);
        }
      } else {
        const mainRoof = new THREE.Mesh(
          new THREE.BoxGeometry(w + 4, 2.6, d + 4),
          this.materials.titaniumWhite
        );
        mainRoof.castShadow = true;
        mainRoof.userData = { stageId: stage.id };
        roofGroup.add(mainRoof);
        this.pickableMeshes.push(mainRoof);

        // Matriz solar en la azotea de cada bodega
        const roofSolar = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.78, 0.6, d * 0.72),
          this.materials.solarPanel
        );
        roofSolar.position.y = 1.6;
        roofGroup.add(roofSolar);
      }

      // Baliza de neón identificadora del sector en la cubierta
      const roofBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.86, 1.1, 5.5),
        accentMat
      );
      roofBeacon.position.y = 2.4;
      roofGroup.add(roofBeacon);

      group.add(roofGroup);
      this.roofMeshes.set(stage.id, {
        group: roofGroup,
        closedY: h + 1.4,
        openY: h + 58
      });

      // 5. MAQUINARIA INDUSTRIAL GIGANTE EN EL INTERIOR DE CADA BODEGA
      this.buildMonumentalInteriorMachinery(group, stage, accentMat);

      this.scene.add(group);
      this.buildingGroups.set(stage.id, group);
    });
  }

  addPalmTreesToCompound(group, w, d) {
    const corners = [
      [-w / 2 - 18, -d / 2 - 18],
      [w / 2 + 18, -d / 2 - 18],
      [-w / 2 - 18, d / 2 + 18],
      [w / 2 + 18, d / 2 + 18]
    ];
    corners.forEach(([px, pz]) => {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.85, 13, 8),
        this.materials.palmTrunk
      );
      trunk.position.set(px, 7.2, pz);
      trunk.castShadow = true;
      group.add(trunk);

      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(3.8, 1),
        this.materials.palmFrond
      );
      crown.scale.set(1.4, 0.55, 1.4);
      crown.position.set(px, 13.8, pz);
      crown.castShadow = true;
      group.add(crown);
    });
  }

  /**
   * Construye la maquinaria interna a escala monumental (2.2x más grande que antes)
   */
  buildMonumentalInteriorMachinery(group, stage, accentMat) {
    switch (stage.id) {
      case 'hangar-inventarios': {
        for (let rx = -36; rx <= 36; rx += 18) {
          for (let rz = -42; rz <= 42; rz += 28) {
            const rack = new THREE.Mesh(
              new THREE.BoxGeometry(8.5, 22, 14),
              this.materials.champagneMetal
            );
            rack.position.set(rx, 12.5, rz);
            rack.castShadow = true;
            group.add(rack);

            const gitBox = new THREE.Mesh(
              new THREE.BoxGeometry(7.2, 6.2, 12),
              accentMat
            );
            gitBox.position.set(rx, 9 + ((Math.abs(rx + rz)) % 9), rz);
            group.add(gitBox);
          }
        }
        const crane = new THREE.Mesh(
          new THREE.BoxGeometry(96, 2.4, 4.8),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
        );
        crane.position.set(0, 27, 0);
        group.add(crane);
        this.animatedObjects.push({
          type: 'z-oscillate',
          mesh: crane,
          amplitude: 42,
          speed: 0.95
        });
        break;
      }

      case 'bodega-supabase': {
        // 12 Silos cilíndricos gigantes PostgreSQL (#3ECF8E)
        for (let sx = -33; sx <= 33; sx += 22) {
          for (let sz = -24; sz <= 24; sz += 24) {
            const silo = new THREE.Mesh(
              new THREE.CylinderGeometry(6.8, 6.8, 22, 24),
              this.materials.steelDark
            );
            silo.position.set(sx, 12.5, sz);
            silo.castShadow = true;
            group.add(silo);

            for (let ry = 5; ry <= 19; ry += 4.5) {
              const ring = new THREE.Mesh(
                new THREE.TorusGeometry(7.1, 0.45, 10, 28),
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

      case 'bodega-rag': {
        // Túnel Ciclotrónico de Embeddings + Hipercubo Vectorial HNSW de 15m
        const accelerator = new THREE.Mesh(
          new THREE.CylinderGeometry(9.5, 9.5, 38, 20, 1, true),
          accentMat
        );
        accelerator.rotation.z = Math.PI / 2;
        accelerator.position.set(-18, 13.5, 0);
        group.add(accelerator);

        const hnswCube = new THREE.Mesh(
          new THREE.BoxGeometry(15, 15, 15),
          new THREE.MeshStandardMaterial({
            color: 0xa855f7,
            emissive: 0xa855f7,
            emissiveIntensity: 0.9,
            wireframe: true
          })
        );
        hnswCube.position.set(22, 14.5, 0);
        group.add(hnswCube);
        this.animatedObjects.push({
          type: 'rotate-xyz',
          mesh: hnswCube,
          speed: 0.85
        });
        break;
      }

      case 'bodega-tools': {
        // 8 Celdas Robóticas CAD/CAM de gran tamaño
        const cells = [
          [-30, -20], [-10, -20], [10, -20], [30, -20],
          [-30, 20], [-10, 20], [10, 20], [30, 20]
        ];
        cells.forEach(([bx, bz], idx) => {
          const base = new THREE.Mesh(
            new THREE.CylinderGeometry(4.5, 5.4, 4.5, 16),
            this.materials.champagneMetal
          );
          base.position.set(bx, 3.6, bz);
          group.add(base);

          const armGroup = new THREE.Group();
          armGroup.position.set(bx, 6.0, bz);

          const lower = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 13.5, 2.4),
            accentMat
          );
          lower.position.set(0, 6.2, 0);
          lower.rotation.z = 0.32;
          armGroup.add(lower);

          const upper = new THREE.Mesh(
            new THREE.BoxGeometry(10.5, 1.8, 1.8),
            this.materials.titaniumWhite
          );
          upper.position.set(4.2, 12.2, 0);
          armGroup.add(upper);

          group.add(armGroup);
          this.animatedObjects.push({
            type: 'robot-arm',
            mesh: armGroup,
            phase: idx * 0.9,
            speed: 1.7
          });
        });
        break;
      }

      case 'bodega-frameworks': {
        // Planetario de Grafos LangGraph + Domo Geodésico LangSmith
        const graphRig = new THREE.Group();
        graphRig.position.set(-22, 14, 0);
        for (let n = 0; n < 8; n++) {
          const ang = (n * Math.PI * 2) / 8;
          const node = new THREE.Mesh(
            new THREE.SphereGeometry(2.8, 16, 16),
            accentMat
          );
          node.position.set(Math.cos(ang) * 13, Math.sin(ang * 2) * 3.5, Math.sin(ang) * 13);
          graphRig.add(node);
        }
        group.add(graphRig);
        this.animatedObjects.push({
          type: 'rotate-y',
          mesh: graphRig,
          speed: 0.75
        });

        const smithDome = new THREE.Mesh(
          new THREE.SphereGeometry(14, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
          this.materials.glassClear
        );
        smithDome.position.set(22, 1.5, 0);
        group.add(smithDome);

        const traceRing = new THREE.Mesh(
          new THREE.TorusGeometry(10.5, 0.55, 10, 32),
          accentMat
        );
        traceRing.rotation.x = Math.PI / 2;
        traceRing.position.set(22, 9.5, 0);
        group.add(traceRing);
        break;
      }

      case 'bodega-harness': {
        // 4 Giroscopios Dinamométricos de Runtime de 18 metros
        [-30, -10, 10, 30].forEach((hx, idx) => {
          const gyro = new THREE.Mesh(
            new THREE.TorusGeometry(8.8, 0.85, 12, 32),
            accentMat
          );
          gyro.position.set(hx, 14, 0);
          group.add(gyro);
          this.animatedObjects.push({
            type: 'rotate-xyz',
            mesh: gyro,
            speed: 1.1 + idx * 0.25
          });
        });
        break;
      }

      case 'bodega-guardrails': {
        // 6 Pórticos de Escaneo Láser + Haz de Barrido Volumétrico
        for (let gx = -35; gx <= 35; gx += 14) {
          const portal = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 22, 52),
            accentMat
          );
          portal.position.set(gx, 12.4, 0);
          group.add(portal);
        }
        const laserBeam = new THREE.Mesh(
          new THREE.BoxGeometry(82, 0.5, 48),
          new THREE.MeshBasicMaterial({
            color: 0xff1e42,
            transparent: true,
            opacity: 0.72
          })
        );
        laserBeam.position.set(0, 12, 0);
        group.add(laserBeam);
        this.animatedObjects.push({
          type: 'y-oscillate',
          mesh: laserBeam,
          baseY: 12.5,
          amplitude: 8.5,
          speed: 2.4
        });
        break;
      }

      case 'planta-produccion': {
        // 4 Líneas Maestras Full-Stack de 125 metros de largo
        const lanesZ = [-52, -18, 18, 52];
        const laneColors = [0x38bdf8, 0x3ecf8e, 0xa855f7, 0xeab308];

        lanesZ.forEach((lz, idx) => {
          const bed = new THREE.Mesh(
            new THREE.BoxGeometry(125, 2.8, 13),
            this.materials.champagneMetal
          );
          bed.position.set(0, 3.2, lz);
          group.add(bed);

          for (let mx = -45; mx <= 45; mx += 22.5) {
            const cell = new THREE.Mesh(
              new THREE.BoxGeometry(8.5, 18, 15.5),
              new THREE.MeshStandardMaterial({
                color: laneColors[idx],
                emissive: laneColors[idx],
                emissiveIntensity: 0.5,
                roughness: 0.25,
                metalness: 0.8
              })
            );
            cell.position.set(mx, 11, lz);
            group.add(cell);
          }
        });
        break;
      }
    }
  }

  /**
   * 6. RASCACIELOS CORPORATIVO DEVMINOS (285m) EN OASIS PROPIO + HELIPUERTO H1
   */
  buildDevMinosSkyscraperAndOasis() {
    const stage = this.stages.find((s) => s.id === 'rascacielos-corporativo');
    const hqGroup = new THREE.Group();
    hqGroup.position.set(stage.position.x, 0, stage.position.z);
    hqGroup.userData = { stageId: stage.id, stageData: stage };

    // 1. Oasis Ejecutivo DevMinos (Espejo de agua de 220m de diámetro en medio del desierto)
    const oasisRim = new THREE.Mesh(
      new THREE.CylinderGeometry(118, 124, 2.4, 48),
      this.materials.champagneMetal
    );
    oasisRim.position.y = 1.2;
    oasisRim.receiveShadow = true;
    hqGroup.add(oasisRim);

    const oasisPool = new THREE.Mesh(
      new THREE.CylinderGeometry(112, 112, 2.6, 48),
      this.materials.oasisWater
    );
    oasisPool.position.y = 1.3;
    hqGroup.add(oasisPool);

    // Anillo de 16 palmeras reales alrededor del Oasis del Rascacielos DevMinos
    for (let p = 0; p < 16; p++) {
      const ang = (p * Math.PI * 2) / 16;
      const px = Math.cos(ang) * 96;
      const pz = Math.sin(ang) * 96;

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.95, 15, 8),
        this.materials.palmTrunk
      );
      trunk.position.set(px, 9.5, pz);
      trunk.castShadow = true;
      hqGroup.add(trunk);

      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(4.4, 1),
        this.materials.palmFrond
      );
      crown.scale.set(1.45, 0.55, 1.45);
      crown.position.set(px, 17, pz);
      crown.castShadow = true;
      hqGroup.add(crown);
    }

    // 2. Podio Corporativo de Recepción (Atrio de Cristal y Acero Champán)
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(52, 58, 26, 8),
      this.materials.steelDark
    );
    podium.position.y = 15;
    podium.castShadow = true;
    podium.userData = { stageId: stage.id };
    hqGroup.add(podium);
    this.pickableMeshes.push(podium);

    // 3. Fuste Escalonado Paramétrico del Rascacielos DevMinos (Hasta 285 metros)
    const segments = [
      { w: 68, h: 72, y: 64, rot: 0 },
      { w: 58, h: 68, y: 134, rot: 0.08 },
      { w: 48, h: 62, y: 199, rot: 0.16 },
      { w: 38, h: 52, y: 256, rot: 0.24 }
    ];

    const cyanNeon = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const goldNeon = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    segments.forEach((seg, idx) => {
      const shaft = new THREE.Mesh(
        new THREE.BoxGeometry(seg.w, seg.h, seg.w),
        this.materials.skyscraperFacade
      );
      shaft.position.y = seg.y;
      shaft.rotation.y = seg.rot;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      shaft.userData = { stageId: stage.id };
      hqGroup.add(shaft);
      this.pickableMeshes.push(shaft);

      // Cinturón luminoso arquitectónico entre segmentos
      const belt = new THREE.Mesh(
        new THREE.BoxGeometry(seg.w + 2.2, 2.2, seg.w + 2.2),
        idx % 2 === 0 ? cyanNeon : goldNeon
      );
      belt.position.y = seg.y + seg.h / 2;
      belt.rotation.y = seg.rot;
      hqGroup.add(belt);
    });

    // Ascensor Magnético Exterior de Releases (Sube hasta los 282m)
    const elevatorTrack = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 275, 5.5),
      this.materials.champagneMetal
    );
    elevatorTrack.position.set(-35, 142, 0);
    hqGroup.add(elevatorTrack);

    const elevatorCapsule = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 10, 7.5),
      cyanNeon
    );
    elevatorCapsule.position.set(-36.5, 140, 0);
    hqGroup.add(elevatorCapsule);
    this.animatedObjects.push({
      type: 'y-oscillate',
      mesh: elevatorCapsule,
      baseY: 148,
      amplitude: 118,
      speed: 0.85
    });

    // 4. HELIPUERTO CERTIFICADO H1 EN LA AZOTEA DEL RASCACIELOS DEVMINOS (Altura: 286m)
    const helipadCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 17, 4.5, 32),
      this.materials.steelDark
    );
    helipadCollar.position.y = 284;
    hqGroup.add(helipadCollar);

    const helipadPlatform = new THREE.Mesh(
      new THREE.CylinderGeometry(26, 26, 1.4, 36),
      this.materials.helipadDeck
    );
    helipadPlatform.position.y = 286.5;
    helipadPlatform.receiveShadow = true;
    helipadPlatform.userData = { stageId: stage.id };
    hqGroup.add(helipadPlatform);
    this.pickableMeshes.push(helipadPlatform);

    // 20 Balizas LED perimetrales de aproximación aérea
    for (let b = 0; b < 20; b++) {
      const ang = (b * Math.PI * 2) / 20;
      const light = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 10, 10),
        new THREE.MeshBasicMaterial({ color: b % 2 === 0 ? 0x22c55e : 0xfacc15 })
      );
      light.position.set(Math.cos(ang) * 25.2, 287.5, Math.sin(ang) * 25.2);
      hqGroup.add(light);
    }

    this.scene.add(hqGroup);
    this.buildingGroups.set(stage.id, hqGroup);

    // 5. HELICÓPTERO EJECUTIVO BITURBINA SOBRE EL HELIPUERTO (Escala Real)
    this.buildExecutiveHelicopter();
  }

  buildExecutiveHelicopter() {
    const heliGroup = new THREE.Group();
    heliGroup.position.copy(this.helicopterState.basePosition);
    heliGroup.scale.set(1.65, 1.65, 1.65);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.2,
      metalness: 0.9
    });
    const goldStripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const rotorMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.9
    });

    const cabin = new THREE.Mesh(new THREE.SphereGeometry(2.4, 18, 14), bodyMat);
    cabin.scale.set(1.9, 0.95, 0.95);
    cabin.position.y = 2.1;
    cabin.castShadow = true;
    heliGroup.add(cabin);

    const windshield = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 14, 12),
      this.materials.glassClear
    );
    windshield.scale.set(1.3, 0.82, 0.88);
    windshield.position.set(1.45, 2.25, 0);
    heliGroup.add(windshield);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.3, 2.4),
      goldStripeMat
    );
    stripe.position.set(-0.8, 2.0, 0);
    heliGroup.add(stripe);

    const tailBoom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.8, 7.8, 12),
      bodyMat
    );
    tailBoom.rotation.z = Math.PI / 2;
    tailBoom.position.set(-5.3, 2.35, 0);
    heliGroup.add(tailBoom);

    const tailFin = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 3.0, 0.28),
      cyanGlowMat
    );
    tailFin.position.set(-8.8, 3.2, 0);
    tailFin.rotation.z = -0.25;
    heliGroup.add(tailFin);

    [-1.45, 1.45].forEach((sz) => {
      const skid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 6.4, 8),
        rotorMat
      );
      skid.rotation.z = Math.PI / 2;
      skid.position.set(0.2, 0.35, sz);
      heliGroup.add(skid);
    });

    const mainRotorGroup = new THREE.Group();
    mainRotorGroup.position.set(0, 4.4, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.95, 10), rotorMat);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.09, 0.6), rotorMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.09, 15.5), rotorMat);
    mainRotorGroup.add(mast, blade1, blade2);
    heliGroup.add(mainRotorGroup);

    const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 0.1), rotorMat);
    tailRotor.position.set(-9.0, 3.2, 0.38);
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

  triggerHelicopterDeployment() {
    this.helicopterState.mode = 'takeoff';
    this.helicopterState.timer = 0;
  }

  update(delta, elapsed) {
    // 1. Trenes de paquetes por el Viaducto Magnético del Desierto
    this.spinePackets.forEach((pkt) => {
      pkt.progress = (pkt.progress + delta * pkt.speed) % 1;
      pkt.mesh.position.x = -720 + pkt.progress * pkt.totalLength;
    });

    // 2. Tráfico autónomo en la autopista del desierto de Dubái
    this.highwayVehicles.forEach((v) => {
      v.mesh.position.x += v.dir * v.speed * delta;
      if (v.dir > 0 && v.mesh.position.x > 1050) v.mesh.position.x = -980;
      if (v.dir < 0 && v.mesh.position.x < -980) v.mesh.position.x = 1050;
    });

    // 3. Elevación suave de los techos retráctiles X-Ray
    this.roofMeshes.forEach((roofData) => {
      if (roofData.targetY !== undefined) {
        roofData.group.position.y +=
          (roofData.targetY - roofData.group.position.y) * Math.min(1, delta * 5.0);
      }
    });

    // 4. Maquinaria interna de las 8 naves y ascensor del rascacielos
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
        item.mesh.rotation.y = Math.sin(elapsed * item.speed + item.phase) * 0.9;
      }
    });

    // 5. Vuelo del Helicóptero Ejecutivo desde la azotea del Rascacielos DevMinos (287m)
    if (this.helicopter) {
      const rotorSpeed = this.helicopterState.mode === 'idle' ? 12 : 30;
      this.helicopter.mainRotor.rotation.y += delta * rotorSpeed;
      this.helicopter.tailRotor.rotation.z += delta * rotorSpeed * 1.4;

      const hs = this.helicopterState;
      const hGroup = this.helicopter.group;

      if (hs.mode === 'takeoff') {
        hs.timer += delta;
        const p = Math.min(1, hs.timer / 3.5);
        hGroup.position.y = hs.basePosition.y + p * 65;
        hGroup.rotation.z = -0.09 * Math.sin(p * Math.PI);
        if (p >= 1) {
          hs.mode = 'cruise';
          hs.timer = 0;
        }
      } else if (hs.mode === 'cruise') {
        hs.timer += delta * 0.45;
        const ang = hs.timer;
        hGroup.position.x = 480 + Math.cos(ang) * 340;
        hGroup.position.z = -35 + Math.sin(ang * 2) * 190;
        hGroup.position.y = hs.basePosition.y + 65 + Math.sin(ang * 3) * 10;

        const dx = -Math.sin(ang) * 340;
        const dz = Math.cos(ang * 2) * 380;
        hGroup.rotation.y = Math.atan2(-dz, dx);
        hGroup.rotation.z = -0.15;

        if (hs.timer >= Math.PI * 2) {
          hs.mode = 'landing';
          hs.timer = 0;
        }
      } else if (hs.mode === 'landing') {
        hs.timer += delta;
        const t = Math.min(1, hs.timer / 3.5);
        hGroup.position.lerp(hs.basePosition, t * 0.14);
        hGroup.rotation.z *= 0.9;
        hGroup.rotation.y *= 0.9;
        if (hGroup.position.distanceTo(hs.basePosition) < 1.2) {
          hGroup.position.copy(hs.basePosition);
          hGroup.rotation.set(0, 0, 0);
          hs.mode = 'idle';
        }
      }
    }
  }

  setTimeOfDay(preset) {
    if (!this.materials || !this.materials.skyscraperFacade) return;
    if (preset === 'noon') {
      this.materials.skyscraperFacade.emissive.setHex(0x000000);
      this.materials.skyscraperFacade.emissiveIntensity = 0.0;
    } else if (preset === 'sunset') {
      this.materials.skyscraperFacade.emissive.setHex(0xffc978);
      this.materials.skyscraperFacade.emissiveIntensity = 0.35;
    } else if (preset === 'night') {
      this.materials.skyscraperFacade.emissive.setHex(0xdbeafe);
      this.materials.skyscraperFacade.emissiveIntensity = 0.55;
    }
  }
}
