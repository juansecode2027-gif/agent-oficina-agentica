/**
 * ============================================================================
 * ESCENA 3D DEL PANEL DE AGENTES (LOOPS 1–4 + ANILLOS DEL ARNÉS)
 * ============================================================================
 * - Usa exclusivamente Three.js 0.170 de la aplicación (sin CDN).
 * - Crea UN SOLO `THREE.WebGLRenderer` cuando se abre el panel y libera todas
 *   las geometrías, materiales, texturas y buffers de GPU al cerrarlo.
 * - Las etiquetas de las piezas se dibujan en Canvas UNA sola vez al cargar el
 *   agente, nunca por cuadro.
 * - Respeta los niveles de calidad de la oficina (`high`, `medium`, `low`):
 *   el brillo (halo + luz puntual) de la esfera amarilla (`#ffc94d`) solo se
 *   activa en `high`.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const LIGHT_BALL_HEX = 0xffc94d;

export class PanelAgentesScene3D {
  constructor(containerEl, options = {}) {
    this.containerEl = containerEl;
    this.qualityMode = options.qualityMode || 'high';
    this.themeMode = options.themeMode || 'light'; // 'light' | 'dark'
    this.onPieceClick = options.onPieceClick || null;
    this.onFpsSample = options.onFpsSample || null;

    this.allocatedGeometries = new Set();
    this.allocatedMaterials = new Set();
    this.allocatedTextures = new Set();

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.rootGroup = null;
    this.pickableMeshes = [];
    this.pieceNodes = new Map(); // key -> { mesh, outline, sprite, data, loopN, basePos }
    this.edgeEntries = []; // { key, loopN, fromKey, toKey, curve, meshGroup, mats }
    this.loopGroups = new Map(); // n -> THREE.Group

    this.activeStepCurves = [];
    this.lightBallGroup = null;
    this.lightTravelT = 0;

    this.cameraTargetGoal = new THREE.Vector3(0, -0.3, 0);
    this.cameraPosGoal = new THREE.Vector3(0, 7.6, 13.8);
    this.isAutoCameraMoving = false;

    this.animFrameId = null;
    this.isDisposed = false;
    this.clock = new THREE.Clock();

    // Telemetría FPS del panel
    this._fpsFrames = 0;
    this._fpsLastTime = performance.now();
    this.currentFps = 60;

    this.initRenderer();
  }

  trackGeo(geo) {
    if (geo) this.allocatedGeometries.add(geo);
    return geo;
  }

  trackMat(mat) {
    if (mat) this.allocatedMaterials.add(mat);
    return mat;
  }

  trackTex(tex) {
    if (tex) this.allocatedTextures.add(tex);
    return tex;
  }

  initRenderer() {
    const width = Math.max(320, this.containerEl.clientWidth || 860);
    const height = Math.max(260, this.containerEl.clientHeight || 430);

    this.scene = new THREE.Scene();
    this.applySceneThemeBackground();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    this.camera.position.copy(this.cameraPosGoal);

    const isHigh = this.qualityMode === 'high';
    const isLow = this.qualityMode === 'low';

    this.renderer = new THREE.WebGLRenderer({
      antialias: isHigh,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    const maxDpr = isHigh ? 2 : isLow ? 1 : 1.25;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height);

    this.containerEl.innerHTML = '';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.outline = 'none';
    this.containerEl.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 3.5;
    this.controls.maxDistance = 28;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.target.copy(this.cameraTargetGoal);

    this.controls.addEventListener('start', () => {
      this.isAutoCameraMoving = false;
    });

    // Iluminación limpia sin sombras dinámicas costosas
    const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.05);
    hemi.position.set(0, 18, 0);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(8, 15, 10);
    this.scene.add(dir);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.createLightBallIndicator();
    this.bindPointerEvents();
    this.startLoop();
  }

  applySceneThemeBackground() {
    if (!this.scene) return;
    if (this.themeMode === 'dark') {
      this.scene.background = new THREE.Color(0x0b1222);
    } else {
      this.scene.background = new THREE.Color(0xf4f6fb);
    }
  }

  setThemeMode(themeMode) {
    this.themeMode = themeMode === 'dark' ? 'dark' : 'light';
    this.applySceneThemeBackground();
  }

  setQualityMode(qualityMode) {
    this.qualityMode = qualityMode || 'high';
    if (!this.renderer) return;
    const isHigh = this.qualityMode === 'high';
    const isLow = this.qualityMode === 'low';
    const maxDpr = isHigh ? 2 : isLow ? 1 : 1.25;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    if (this.lightBallHaloMesh) {
      this.lightBallHaloMesh.visible = isHigh;
    }
    if (this.lightBallPointLight) {
      this.lightBallPointLight.visible = isHigh;
    }
  }

  createLightBallIndicator() {
    this.lightBallGroup = new THREE.Group();
    this.lightBallGroup.visible = false;

    const segs = this.qualityMode === 'low' ? 10 : 18;
    const coreGeo = this.trackGeo(new THREE.SphereGeometry(0.18, segs, segs));
    const coreMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: LIGHT_BALL_HEX
      })
    );
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.lightBallGroup.add(coreMesh);

    // Brillo exterior (halo + PointLight) SOLO en calidad Alta ('high')
    const haloGeo = this.trackGeo(new THREE.SphereGeometry(0.36, segs, segs));
    const haloMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: LIGHT_BALL_HEX,
        transparent: true,
        opacity: 0.38,
        depthWrite: false
      })
    );
    this.lightBallHaloMesh = new THREE.Mesh(haloGeo, haloMat);
    this.lightBallHaloMesh.visible = this.qualityMode === 'high';
    this.lightBallGroup.add(this.lightBallHaloMesh);

    this.lightBallPointLight = new THREE.PointLight(LIGHT_BALL_HEX, 1.4, 4.5);
    this.lightBallPointLight.visible = this.qualityMode === 'high';
    this.lightBallGroup.add(this.lightBallPointLight);

    this.scene.add(this.lightBallGroup);
  }

  bindPointerEvents() {
    let downX = 0;
    let downY = 0;

    this._onPointerDown = (e) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    this._onPointerUp = (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.pickableMeshes, false);
      if (hits.length > 0) {
        const payload = hits[0].object.userData?.piecePayload;
        if (payload) {
          this.focusPieceByKey(payload.nodeKey);
          if (typeof this.onPieceClick === 'function') {
            this.onPieceClick(payload);
          }
        }
      }
    };

    this._onResize = () => {
      if (this.isDisposed || !this.renderer || !this.containerEl) return;
      const w = Math.max(300, this.containerEl.clientWidth || 800);
      const h = Math.max(240, this.containerEl.clientHeight || 420);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    this.renderer.domElement.addEventListener('pointerdown', this._onPointerDown);
    this.renderer.domElement.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('resize', this._onResize);
  }

  clearCurrentSceneObjects() {
    if (!this.rootGroup) return;
    while (this.rootGroup.children.length > 0) {
      this.rootGroup.remove(this.rootGroup.children[0]);
    }
    this.pickableMeshes = [];
    this.pieceNodes.clear();
    this.edgeEntries = [];
    this.loopGroups.clear();
    this.activeStepCurves = [];
    if (this.lightBallGroup) {
      this.lightBallGroup.visible = false;
    }
  }

  /**
   * Crea una etiqueta en Canvas UNA vez por pieza (nunca en el bucle de animación).
   */
  createOneTimeLabelSprite(titleText, subtitleText, borderColorHex, isPending = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = subtitleText ? 96 : 68;
    const ctx = canvas.getContext('2d');

    const isDark = this.themeMode === 'dark';
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = borderColorHex || '#7F77DD';
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDark ? '#f8fafc' : '#1b2333';
    ctx.font = 'bold 22px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cleanTitle = String(titleText || '').slice(0, 28);
    ctx.fillText(cleanTitle, canvas.width * 0.5, subtitleText ? 34 : 34);

    if (subtitleText) {
      ctx.fillStyle = isPending
        ? '#b45309'
        : isDark
          ? '#93c5fd'
          : '#475569';
      ctx.font = '600 16px ui-monospace, SFMono-Regular, Consolas, monospace';
      ctx.fillText(String(subtitleText).slice(0, 38), canvas.width * 0.5, 66);
    }

    const tex = this.trackTex(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = this.trackMat(
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthTest: false
      })
    );
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(2.35, subtitleText ? 0.58 : 0.42, 1);
    return sprite;
  }

  /**
   * Resuelve el color semántico de una pieza según su id y el diccionario `colores` del JSON.
   */
  resolvePieceColor(pieceId, loopColor, colores = {}) {
    const id = String(pieceId || '').toLowerCase();
    if (id.includes('persona') || id.includes('humano')) {
      return colores.persona || '#D85A30';
    }
    if (id.includes('registro') || id.includes('traza')) {
      return colores.registro || '#378ADD';
    }
    if (id.includes('limite') || id.includes('freno') || id.includes('tope')) {
      return colores.limites || '#BA7517';
    }
    if (id.includes('tarea') || id.includes('entrega') || id.includes('entrada')) {
      return colores.entrada || '#8a8f99';
    }
    return loopColor || colores.agente || '#7F77DD';
  }

  /**
   * Crea la malla 3D según `forma` del contrato JSON:
   * esfera | octaedro | rombo | cilindro | caja
   */
  createPieceGeometry(forma) {
    const f = String(forma || 'caja').toLowerCase();
    const low = this.qualityMode === 'low';
    if (f === 'esfera') {
      return this.trackGeo(new THREE.SphereGeometry(0.46, low ? 12 : 22, low ? 10 : 18));
    }
    if (f === 'octaedro') {
      return this.trackGeo(new THREE.OctahedronGeometry(0.5, 0));
    }
    if (f === 'rombo') {
      const geo = this.trackGeo(new THREE.OctahedronGeometry(0.46, 0));
      geo.scale(1.0, 1.38, 1.0);
      return geo;
    }
    if (f === 'cilindro') {
      return this.trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.72, low ? 12 : 20));
    }
    return this.trackGeo(new THREE.BoxGeometry(0.76, 0.58, 0.62));
  }

  // ==========================================================================
  // MODO 1: ESCENA 3D DE LOS LOOPS (4 PLATAFORMAS + PIEZAS + ARISTAS)
  // ==========================================================================

  buildLoopsScene(agent, colores = {}, maxLoopLayer = 4) {
    this.clearCurrentSceneObjects();
    this.currentMode = 'loops';

    const loops = Array.isArray(agent?.loops) ? agent.loops : [];

    // Centros de las 4 plataformas según la especificación:
    // Loop 1 (#7F77DD) y Loop 2 (#1D9E75) en el nivel principal;
    // Loop 3 (#D4537E) como óvalo envolvente de 1 y 2;
    // Loop 4 (#7A8B00) un nivel debajo.
    const platformConfigs = {
      1: { center: new THREE.Vector3(-3.45, 0, 0), rx: 3.1, rz: 2.55, y: 0 },
      2: { center: new THREE.Vector3(3.45, 0, 0), rx: 3.1, rz: 2.55, y: 0 },
      3: { center: new THREE.Vector3(0, -0.22, 0), rx: 7.55, rz: 3.65, y: -0.22, isOval: true },
      4: { center: new THREE.Vector3(0, -2.55, 0), rx: 5.4, rz: 2.4, y: -2.55 }
    };

    loops.forEach((loopObj) => {
      const n = Number(loopObj.n);
      const estado = String(loopObj.estado || 'pendiente');

      // Regla del contrato: uno `no-aplica` NO se dibuja; y respetamos el filtro de capas (1..4)
      if (estado === 'no-aplica' || n > maxLoopLayer) {
        return;
      }

      const cfg = platformConfigs[n] || {
        center: new THREE.Vector3(0, -(n - 1) * 2.0, 0),
        rx: 3.2,
        rz: 2.4,
        y: -(n - 1) * 2.0
      };
      const loopColorHex = loopObj.color || colores.agente || '#7F77DD';
      const isPending = estado === 'pendiente';

      const loopGroup = new THREE.Group();
      this.loopGroups.set(n, loopGroup);
      this.rootGroup.add(loopGroup);

      // Plataforma 3D del loop
      const cylGeo = this.trackGeo(new THREE.CylinderGeometry(1, 1, 0.14, 40));
      const platMat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(loopColorHex),
          roughness: 0.55,
          metalness: 0.12,
          transparent: true,
          opacity: isPending ? 0.18 : cfg.isOval ? 0.22 : 0.34
        })
      );
      const platMesh = new THREE.Mesh(cylGeo, platMat);
      platMesh.scale.set(cfg.rx, 1, cfg.rz);
      platMesh.position.set(cfg.center.x, cfg.y - 0.08, cfg.center.z);
      loopGroup.add(platMesh);

      // Borde perimetral del loop
      const ringGeo = this.trackGeo(new THREE.TorusGeometry(1, 0.025, 10, 48));
      const ringMat = this.trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(loopColorHex),
          transparent: true,
          opacity: isPending ? 0.42 : 0.85
        })
      );
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI * 0.5;
      ringMesh.scale.set(cfg.rx, cfg.rz, 1);
      ringMesh.position.set(cfg.center.x, cfg.y, cfg.center.z);
      loopGroup.add(ringMesh);

      // Etiqueta de la plataforma (si es `pendiente`, incluye «pendiente» y `por_que_estado`)
      const platTitle = isPending
        ? `${loopObj.nombre || `Loop ${n}`} · PENDIENTE`
        : `${loopObj.nombre || `Loop ${n}`} (${estado})`;
      const platSub = isPending ? loopObj.por_que_estado || '' : '';
      const platLabel = this.createOneTimeLabelSprite(platTitle, platSub, loopColorHex, isPending);
      const labelZOffset = cfg.isOval ? -cfg.rz + 0.35 : cfg.rz - 0.25;
      platLabel.position.set(cfg.center.x, cfg.y + (isPending ? 0.65 : 0.28), cfg.center.z + labelZOffset);
      platLabel.scale.set(isPending ? 3.5 : 2.75, isPending ? 0.72 : 0.46, 1);
      loopGroup.add(platLabel);

      // Si el loop tiene piezas, las colocamos ordenadas sobre su plataforma
      const piezas = Array.isArray(loopObj.piezas) ? loopObj.piezas : [];
      const count = piezas.length;
      if (!count) return;

      piezas.forEach((pieza, idx) => {
        const pos = this.computePiecePositionOnPlatform(n, pieza.id, idx, count, cfg);
        const pieceColorHex = this.resolvePieceColor(pieza.id, loopColorHex, colores);
        const geo = this.createPieceGeometry(pieza.forma);
        const mat = this.trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(pieceColorHex),
            roughness: 0.32,
            metalness: 0.22,
            transparent: true,
            opacity: isPending ? 0.45 : 0.96
          })
        );

        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(pos);

        const nodeKey = `${n}:${pieza.id}`;
        const payload = {
          nodeKey,
          pieceId: pieza.id,
          nombre: pieza.nombre,
          forma: pieza.forma,
          simple: pieza.simple || '',
          tecnico: pieza.tecnico || '',
          loopN: n,
          loopNombre: loopObj.nombre,
          color: pieceColorHex
        };
        mesh.userData = { piecePayload: payload };
        loopGroup.add(mesh);
        this.pickableMeshes.push(mesh);

        const lbl = this.createOneTimeLabelSprite(pieza.nombre, null, pieceColorHex, false);
        lbl.position.set(pos.x, pos.y + 0.72, pos.z);
        lbl.scale.set(2.05, 0.38, 1);
        loopGroup.add(lbl);

        const nodeRecord = {
          nodeKey,
          pieceId: pieza.id,
          loopN: n,
          mesh,
          mat,
          sprite: lbl,
          spriteMat: lbl.material,
          basePos: pos.clone(),
          payload
        };
        this.pieceNodes.set(nodeKey, nodeRecord);
        if (!this.pieceNodes.has(pieza.id)) {
          this.pieceNodes.set(pieza.id, nodeRecord);
        }
      });

      // Aristas del loop (tubo con flecha; punteada si `punteada: true`)
      const aristas = Array.isArray(loopObj.aristas) ? loopObj.aristas : [];
      aristas.forEach((ar) => {
        const fromNode = this.pieceNodes.get(`${n}:${ar.de}`) || this.pieceNodes.get(ar.de);
        const toNode = this.pieceNodes.get(`${n}:${ar.a}`) || this.pieceNodes.get(ar.a);
        if (!fromNode || !toNode) return;

        const edgeObj = this.createDirectedEdge3D(
          fromNode.basePos,
          toNode.basePos,
          loopColorHex,
          Boolean(ar.punteada)
        );
        loopGroup.add(edgeObj.group);
        this.edgeEntries.push({
          edgeKey: `${ar.de}>${ar.a}`,
          scopedKey: `${n}:${ar.de}>${ar.a}`,
          loopN: n,
          fromId: ar.de,
          toId: ar.a,
          curve: edgeObj.curve,
          group: edgeObj.group,
          mats: edgeObj.mats
        });
      });
    });

    this.resetOverviewCamera();
  }

  computePiecePositionOnPlatform(loopN, pieceId, index, total, cfg) {
    // Disposición clara y legible en herradura/elipse sobre la plataforma
    const id = String(pieceId || '').toLowerCase();
    const cx = cfg.center.x;
    const cz = cfg.center.z;
    const baseY = cfg.y + 0.56;

    if (loopN === 1) {
      const layout1 = {
        tarea: [-5.3, baseY, -0.8],
        prompt: [-5.3, baseY, 0.85],
        modelo: [-3.45, baseY + 0.15, 0.0],
        herramientas: [-3.45, baseY, -1.65],
        limites: [-1.85, baseY, -1.45],
        registro: [-3.45, baseY, 1.65],
        entrega: [-1.6, baseY, 0.15]
      };
      if (layout1[id]) {
        return new THREE.Vector3(...layout1[id]);
      }
    } else if (loopN === 2) {
      const layout2 = {
        entrega: [1.55, baseY, 0.15],
        rubrica: [2.5, baseY, -1.5],
        revisor: [3.35, baseY + 0.15, 0.0],
        decision: [4.85, baseY, 0.0],
        persona: [5.55, baseY, 1.45]
      };
      if (layout2[id]) {
        return new THREE.Vector3(...layout2[id]);
      }
    }

    const angle = (index / Math.max(1, total)) * Math.PI * 2 - Math.PI * 0.5;
    const rx = Math.max(1.2, cfg.rx * 0.62);
    const rz = Math.max(1.0, cfg.rz * 0.62);
    return new THREE.Vector3(
      cx + Math.cos(angle) * rx,
      baseY,
      cz + Math.sin(angle) * rz
    );
  }

  createDirectedEdge3D(startPos, endPos, colorHex, isDashed = false) {
    const group = new THREE.Group();
    const mats = [];

    const dir = new THREE.Vector3().subVectors(endPos, startPos);
    const dist = Math.max(0.001, dir.length());
    const unit = dir.clone().normalize();

    const p0 = startPos.clone().addScaledVector(unit, 0.48);
    const p2 = endPos.clone().addScaledVector(unit, -0.52);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y += Math.min(0.68, dist * 0.18);

    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const color = new THREE.Color(colorHex || '#7F77DD');

    if (isDashed) {
      const dashCount = 9;
      for (let i = 0; i < dashCount; i++) {
        const tA = i / dashCount;
        const tB = Math.min(1, tA + 0.55 / dashCount);
        const subPts = [curve.getPoint(tA), curve.getPoint((tA + tB) * 0.5), curve.getPoint(tB)];
        const subCurve = new THREE.CatmullRomCurve3(subPts);
        const dashGeo = this.trackGeo(new THREE.TubeGeometry(subCurve, 4, 0.035, 6, false));
        const dashMat = this.trackMat(
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.78
          })
        );
        mats.push(dashMat);
        group.add(new THREE.Mesh(dashGeo, dashMat));
      }
    } else {
      const tubeGeo = this.trackGeo(new THREE.TubeGeometry(curve, 18, 0.042, 8, false));
      const tubeMat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.4,
          metalness: 0.15,
          transparent: true,
          opacity: 0.88
        })
      );
      mats.push(tubeMat);
      group.add(new THREE.Mesh(tubeGeo, tubeMat));
    }

    // Cono de flecha en el extremo
    const tangent = curve.getTangent(0.98).normalize();
    const coneGeo = this.trackGeo(new THREE.ConeGeometry(0.12, 0.3, 10));
    const coneMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.92
      })
    );
    mats.push(coneMat);
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.copy(p2);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
    group.add(cone);

    return { group, curve, mats };
  }

  /**
   * Activa un paso del recorrido (`stepObj` con `piezas[]`, `aristas[]` y `loopN`)
   * o vuelve a «Vista general» si `stepObj === null`.
   */
  applyStepHighlight(stepObj = null) {
    if (!stepObj) {
      this.pieceNodes.forEach((node) => {
        node.mat.opacity = 0.96;
        node.spriteMat.opacity = 1.0;
      });
      this.edgeEntries.forEach((edge) => {
        edge.mats.forEach((m) => {
          m.opacity = 0.88;
        });
      });
      this.activeStepCurves = [];
      if (this.lightBallGroup) {
        this.lightBallGroup.visible = false;
      }
      this.resetOverviewCamera();
      return;
    }

    const targetLoopN = stepObj.loopN;
    const activePieceIds = new Set(stepObj.piezas || []);
    const activeEdgeKeys = new Set(stepObj.aristas || []);

    const focusPositions = [];
    const seenNodes = new Set();

    this.pieceNodes.forEach((node) => {
      if (seenNodes.has(node.nodeKey)) return;
      seenNodes.add(node.nodeKey);

      const inLoop = !targetLoopN || node.loopN === targetLoopN;
      const isHighlighted = inLoop && activePieceIds.has(node.pieceId);

      node.mat.opacity = isHighlighted ? 1.0 : 0.18;
      node.spriteMat.opacity = isHighlighted ? 1.0 : 0.25;

      if (isHighlighted) {
        focusPositions.push(node.basePos);
      }
    });

    this.activeStepCurves = [];
    this.edgeEntries.forEach((edge) => {
      const inLoop = !targetLoopN || edge.loopN === targetLoopN;
      const isEdgeActive = inLoop && activeEdgeKeys.has(edge.edgeKey);
      edge.mats.forEach((m) => {
        m.opacity = isEdgeActive ? 0.98 : 0.14;
      });
      if (isEdgeActive) {
        this.activeStepCurves.push(edge.curve);
      }
    });

    if (this.lightBallGroup) {
      this.lightBallGroup.visible = this.activeStepCurves.length > 0;
      this.lightTravelT = 0;
    }

    if (focusPositions.length > 0) {
      const centroid = new THREE.Vector3();
      focusPositions.forEach((p) => centroid.add(p));
      centroid.divideScalar(focusPositions.length);

      this.cameraTargetGoal.copy(centroid);
      this.cameraPosGoal.set(centroid.x * 0.85, centroid.y + 4.2, centroid.z + 7.4);
      this.isAutoCameraMoving = true;
    }
  }

  focusPieceByKey(nodeKey) {
    const node = this.pieceNodes.get(nodeKey);
    if (!node) return;
    this.cameraTargetGoal.copy(node.basePos);
    this.cameraPosGoal.set(node.basePos.x, node.basePos.y + 2.6, node.basePos.z + 5.2);
    this.isAutoCameraMoving = true;
  }

  resetOverviewCamera() {
    this.cameraTargetGoal.set(0, -0.35, 0);
    this.cameraPosGoal.set(0, 6.8, 12.6);
    this.isAutoCameraMoving = true;
  }

  // ==========================================================================
  // MODO 2: ESCENA 3D EN ANILLOS DEL ARNÉS DEL AGENTE
  // ==========================================================================

  buildHarnessRingsScene(agent, colores = {}, harnessItems = []) {
    this.clearCurrentSceneObjects();
    this.currentMode = 'arnes';

    const centerColor = colores.agente || '#7F77DD';

    // Agente en el centro
    const coreGeo = this.trackGeo(new THREE.SphereGeometry(0.68, 24, 20));
    const coreMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(centerColor),
        roughness: 0.25,
        metalness: 0.3
      })
    );
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.set(0, 0.65, 0);
    this.rootGroup.add(coreMesh);

    const agentLabel = this.createOneTimeLabelSprite(
      agent?.nombre || agent?.id || 'Agente',
      agent?.modelo?.familia ? `Modelo: ${agent.modelo.familia}` : '',
      centerColor,
      false
    );
    agentLabel.position.set(0, 1.65, 0);
    agentLabel.scale.set(2.6, 0.55, 1);
    this.rootGroup.add(agentLabel);

    // 3 anillos concéntricos alrededor del agente:
    // Anillo 1 (r = 3.0): Herramientas (agrupadas por tipo)
    // Anillo 2 (r = 5.1): Rutas, topes de tokens y vueltas máximas
    // Anillo 3 (r = 7.1): Trazas, Memoria/RAG y Revisión
    const ringRadii = [3.0, 5.1, 7.1];
    const ringColors = [
      colores.verificacion || '#1D9E75',
      colores.limites || '#BA7517',
      colores.registro || '#378ADD'
    ];

    ringRadii.forEach((radius, idx) => {
      const torusGeo = this.trackGeo(new THREE.TorusGeometry(radius, 0.03, 10, 64));
      const torusMat = this.trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(ringColors[idx]),
          transparent: true,
          opacity: 0.55
        })
      );
      const torus = new THREE.Mesh(torusGeo, torusMat);
      torus.rotation.x = Math.PI * 0.5;
      torus.position.set(0, 0.12, 0);
      this.rootGroup.add(torus);
    });

    const itemsByRing = { 1: [], 2: [], 3: [] };
    harnessItems.forEach((item) => {
      const r = item.ring || 1;
      if (!itemsByRing[r]) itemsByRing[r] = [];
      itemsByRing[r].push(item);
    });

    [1, 2, 3].forEach((ringNum) => {
      const list = itemsByRing[ringNum] || [];
      const radius = ringRadii[ringNum - 1];
      const count = list.length;
      if (!count) return;

      list.forEach((item, idx) => {
        const angle = (idx / count) * Math.PI * 2 - Math.PI * 0.5;
        const px = Math.cos(angle) * radius;
        const pz = Math.sin(angle) * radius;
        const pos = new THREE.Vector3(px, 0.55, pz);

        const geo = this.createPieceGeometry(item.forma || 'caja');
        const mat = this.trackMat(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.color || ringColors[ringNum - 1]),
            roughness: 0.35,
            metalness: 0.2
          })
        );
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(pos);

        const nodeKey = `harness:${item.id}`;
        const payload = {
          nodeKey,
          pieceId: item.id,
          nombre: item.nombre,
          categoria: item.categoria,
          simple: item.simple,
          tecnico: item.tecnico,
          color: item.color || ringColors[ringNum - 1]
        };
        mesh.userData = { piecePayload: payload };
        this.rootGroup.add(mesh);
        this.pickableMeshes.push(mesh);

        const lbl = this.createOneTimeLabelSprite(
          item.nombre,
          item.categoria,
          item.color || ringColors[ringNum - 1],
          false
        );
        lbl.position.set(pos.x, pos.y + 0.78, pos.z);
        lbl.scale.set(2.2, 0.5, 1);
        this.rootGroup.add(lbl);

        // Conector radial al centro
        const edge = this.createDirectedEdge3D(
          new THREE.Vector3(0, 0.55, 0),
          pos,
          item.color || ringColors[ringNum - 1],
          ringNum === 2
        );
        this.rootGroup.add(edge.group);

        this.pieceNodes.set(nodeKey, {
          nodeKey,
          pieceId: item.id,
          mesh,
          mat,
          sprite: lbl,
          spriteMat: lbl.material,
          basePos: pos.clone(),
          payload
        });
      });
    });

    this.cameraTargetGoal.set(0, 0.3, 0);
    this.cameraPosGoal.set(0, 8.6, 13.5);
    this.isAutoCameraMoving = true;
  }

  // ==========================================================================
  // LOOP DE ANIMACIÓN Y LIBERACIÓN ESTRICTA DE MEMORIA GPU
  // ==========================================================================

  startLoop() {
    const tick = () => {
      if (this.isDisposed) return;
      this.animFrameId = requestAnimationFrame(tick);

      const dt = Math.min(0.05, this.clock.getDelta());

      // Movimiento suave de cámara hacia el paso o pieza seleccionada
      if (this.isAutoCameraMoving) {
        const alpha = Math.min(1, dt * 5.5);
        this.camera.position.lerp(this.cameraPosGoal, alpha);
        this.controls.target.lerp(this.cameraTargetGoal, alpha);
        if (
          this.camera.position.distanceTo(this.cameraPosGoal) < 0.04 &&
          this.controls.target.distanceTo(this.cameraTargetGoal) < 0.04
        ) {
          this.isAutoCameraMoving = false;
        }
      }

      // Esfera de luz amarilla (#ffc94d) recorriendo las aristas activas del paso
      if (this.lightBallGroup && this.lightBallGroup.visible && this.activeStepCurves.length > 0) {
        this.lightTravelT = (this.lightTravelT + dt * 0.55) % this.activeStepCurves.length;
        const curveIdx = Math.floor(this.lightTravelT);
        const localT = this.lightTravelT - curveIdx;
        const curve = this.activeStepCurves[curveIdx];
        if (curve) {
          const pt = curve.getPoint(localT);
          this.lightBallGroup.position.copy(pt);
        }
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      this._fpsFrames++;
      const now = performance.now();
      if (now - this._fpsLastTime >= 600) {
        this.currentFps = Math.min(
          60,
          Math.round((this._fpsFrames * 1000) / (now - this._fpsLastTime))
        );
        this._fpsFrames = 0;
        this._fpsLastTime = now;
        if (typeof this.onFpsSample === 'function') {
          this.onFpsSample(this.currentFps, this.getRendererInfoSnapshot());
        }
      }
    };

    this.animFrameId = requestAnimationFrame(tick);
  }

  getRendererInfoSnapshot() {
    if (!this.renderer) {
      return { geometries: 0, textures: 0, calls: 0, triangles: 0 };
    }
    return {
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
      calls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles
    };
  }

  /**
   * Libera TODAS las geometrías, materiales, texturas y el WebGLRenderer al cerrar el panel.
   * Devuelve el snapshot de `renderer.info` antes y después de liberar.
   */
  dispose() {
    if (this.isDisposed) return null;
    this.isDisposed = true;

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    const beforeInfo = this.getRendererInfoSnapshot();

    if (this.renderer?.domElement) {
      this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
      this.renderer.domElement.removeEventListener('pointerup', this._onPointerUp);
    }
    window.removeEventListener('resize', this._onResize);

    this.allocatedGeometries.forEach((g) => {
      try {
        g.dispose();
      } catch (_e) {}
    });
    this.allocatedGeometries.clear();

    this.allocatedMaterials.forEach((m) => {
      try {
        m.dispose();
      } catch (_e) {}
    });
    this.allocatedMaterials.clear();

    this.allocatedTextures.forEach((t) => {
      try {
        t.dispose();
      } catch (_e) {}
    });
    this.allocatedTextures.clear();

    if (this.controls) {
      this.controls.dispose();
      this.controls = null;
    }

    let afterInfo = { geometries: 0, textures: 0, calls: 0, triangles: 0 };
    if (this.renderer) {
      this.renderer.renderLists?.dispose?.();
      afterInfo = this.getRendererInfoSnapshot();
      this.renderer.dispose();
      if (this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
      this.renderer = null;
    }

    this.scene = null;
    this.camera = null;
    return { before: beforeInfo, after: afterInfo };
  }
}

