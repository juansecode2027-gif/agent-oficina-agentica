import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { CONCEPTS } from './concepts/registry.js';

/**
 * ============================================================================
 * DEVMINUS · SOVEREIGN CYBER-FOUNDRY — INTERFAZ PROTAGONISTA & CONTROLES 3D
 * ============================================================================
 * 1. Una sola barra superior con marca "DM · DEVMINUS", escena "Sovereign Cyber-Foundry",
 *    menú desplegable "Vistas" (General, Torre, Helipuerto, Plaza, HARNESS y robot, Desde arriba)
 *    y controles de luz, X-Ray, letras, modo presentación y captura HD.
 * 2. Riel izquierdo delgado (56 px) con ícono y número de cada sector en su color de grupo;
 *    al tocarlo se despliega la lista completa sin truncar nombres y se cierra sola al elegir.
 * 3. Ficha contextual a la derecha solo al elegir un edificio (cierra con X o Esc).
 * 4. Minimapa interactivo de 220 px abajo a la derecha con la U, puntos de sectores,
 *    cono de dirección de cámara y ampliación al tocarlo.
 * 5. Acción principal abajo al centro: "Despegar helicóptero" / barra de fase de vuelo.
 * 6. Desplazamiento del centro óptico (camera.setViewOffset) hacia el espacio libre cuando
 *    la lista o la ficha están abiertas.
 * 7. Modo presentación con botón y tecla H (Esc o H la devuelven).
 */

const SECTOR_ICONS = {
  1: '📦',
  2: '🗄️',
  3: '🧬',
  4: '🛠️',
  5: '🕸️',
  6: '🤖',
  7: '🛡️',
  8: '🏭',
  9: '🏙️'
};

class DubaiMegafactoryApp {
  constructor() {
    this.canvas = document.getElementById('cad-viewport');
    this.currentConceptId = 'concept3';
    this.conceptConfig = CONCEPTS[this.currentConceptId];
    this.stages = this.conceptConfig.stages;

    this.selectedStage = null;
    this.interiorMode = false;
    this.globalXRayMode = false;
    this.showLabels = true;
    this.cinematicMode = false;
    this.lightingPreset = 'noon';
    this.qualityMode = 'high';

    this.isSectorDrawerOpen = false;
    this.isContextCardOpen = false;
    this.isMinimapExpanded = false;

    // Desplazamiento suave del centro óptico de la cámara (camera.setViewOffset)
    this.currentViewOffsetX = 0;
    this.currentViewOffsetY = 0;

    // Estado de vuelo de cámara (1.6s con ease-in-out cúbico)
    this.flightStartPos = new THREE.Vector3().copy(this.conceptConfig.initialCamera);
    this.flightStartTarget = new THREE.Vector3().copy(this.conceptConfig.initialTarget);
    this.cameraTargetPos = new THREE.Vector3().copy(this.conceptConfig.initialCamera);
    this.controlsTargetPos = new THREE.Vector3().copy(this.conceptConfig.initialTarget);
    this.isFlying = false;
    this.flightElapsed = 0;
    this.flightDuration = 1.6;

    // Seguimiento opcional del helicóptero (se cancela al tocar el mouse/dedo)
    this.followingHelicopter = false;

    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    this.frameCounter = 0;
    this.fpsFrames = 0;
    this.fpsLastTime = performance.now();
    this.currentFps = 60;
    this.debugMode = new URLSearchParams(window.location.search).has('debug');

    const debugBox = document.getElementById('hud-debug-box');
    if (debugBox) {
      debugBox.classList.toggle('hidden', !this.debugMode);
    }

    this.initThree();
    this.initSkyAndLighting();
    this.loadConcept(this.currentConceptId, true);
    this.initInteraction();
    this.animate();
  }

  prefersReducedMotion() {
    return Boolean(this.reducedMotionQuery && this.reducedMotionQuery.matches);
  }

  cubicEaseInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  flyToView(targetPos, targetLookAt, isInterior = false) {
    this.followingHelicopter = false;
    this.controls.minDistance = isInterior ? 8 : 20;

    this.cameraTargetPos.set(
      targetPos.x,
      Math.max(1.5, targetPos.y),
      targetPos.z
    );
    this.controlsTargetPos.set(
      targetLookAt.x,
      Math.max(0, targetLookAt.y),
      targetLookAt.z
    );

    if (this.prefersReducedMotion()) {
      this.isFlying = false;
      this.controls.autoRotate = false;
      this.camera.position.copy(this.cameraTargetPos);
      this.controls.target.copy(this.controlsTargetPos);
      this.controls.update();
      return;
    }

    this.flightStartPos.copy(this.camera.position);
    this.flightStartTarget.copy(this.controls.target);
    this.flightElapsed = 0;
    this.flightDuration = 1.6;
    this.isFlying = true;
  }

  cancelAutonomousCamera() {
    if (this.isFlying) {
      this.isFlying = false;
    }
    if (this.followingHelicopter) {
      this.followingHelicopter = false;
    }
    if (this.controls && this.controls.autoRotate) {
      this.controls.autoRotate = false;
    }
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xcfe0ee);
    this.scene.fog = new THREE.Fog(0xcfe0ee, 1800, 14000);

    const aspect = window.innerWidth / window.innerHeight;
    const initialFov = aspect >= 1 ? 40 : 54;

    this.camera = new THREE.PerspectiveCamera(
      initialFov,
      aspect,
      1,
      40000
    );
    this.camera.position.copy(this.cameraTargetPos);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'default',
      preserveDrawingBuffer: false,
      logarithmicDepthBuffer: true,
      stencil: false,
      depth: true
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.isContextLost = false;
    this.isRenderPaused = false;
    this.pauseTimeout = null;

    const pauseRender = () => {
      if (!this.isContextLost) {
        this.renderer.render(this.scene, this.camera);
      }
      this.isRenderPaused = true;
      if (this.pauseTimeout) clearTimeout(this.pauseTimeout);
      this.pauseTimeout = setTimeout(() => {
        this.isRenderPaused = false;
      }, 3000);
    };

    const resumeRender = () => {
      if (this.pauseTimeout) clearTimeout(this.pauseTimeout);
      this.isRenderPaused = false;
    };

    window.addEventListener('keydown', (e) => {
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') {
        pauseRender();
      }
    });

    window.addEventListener('blur', () => {
      pauseRender();
    });

    window.addEventListener('focus', () => {
      resumeRender();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pauseRender();
      } else {
        resumeRender();
      }
    });

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.isContextLost = true;
      console.warn('WebGL context en espera durante captura. Reanudando seguro.');
    }, false);

    this.canvas.addEventListener('webglcontextrestored', () => {
      this.isContextLost = false;
      this.isRenderPaused = false;
      if (this.renderer.shadowMap.enabled) {
        this.renderer.shadowMap.needsUpdate = true;
      }
      console.log('WebGL context restaurado.');
    }, false);

    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;

    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.pmremGenerator.compileEquirectangularShader();
    this.envRenderTarget = null;

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.screenSpacePanning = true;
    this.controls.minDistance = 20;
    this.controls.maxDistance = 6000;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.autoRotate = false;
    this.controls.autoRotateSpeed = 0.6;

    this.controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN
    };
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };

    this.controls.target.copy(this.controlsTargetPos);

    this.controls.addEventListener('start', () => {
      this.cancelAutonomousCamera();
    });

    window.addEventListener('resize', () => this.onWindowResize());

    if (this.reducedMotionQuery && this.reducedMotionQuery.addEventListener) {
      this.reducedMotionQuery.addEventListener('change', (e) => {
        if (e.matches) {
          this.controls.autoRotate = false;
          if (this.isFlying) {
            this.isFlying = false;
            this.camera.position.copy(this.cameraTargetPos);
            this.controls.target.copy(this.controlsTargetPos);
            this.controls.update();
          }
        }
      });
    }
  }

  createSkyDomeShaderMaterial() {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color('#2b6cb8') },
        uHorizonColor: { value: new THREE.Color('#d3e5f3') },
        uGroundColor: { value: new THREE.Color('#c8b38d') },
        uSunDirection: { value: new THREE.Vector3(0.35, 0.70, 0.62).normalize() },
        uSunColor: { value: new THREE.Color('#fff0d6') },
        uStarIntensity: { value: 0.0 }
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldDirection;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldDirection = normalize(worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenithColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uGroundColor;
        uniform vec3 uSunDirection;
        uniform vec3 uSunColor;
        uniform float uStarIntensity;
        varying vec3 vWorldDirection;

        float hash31(vec3 p) {
          p = fract(p * vec3(443.897, 441.423, 437.195));
          p += dot(p, p.yzx + 19.19);
          return fract((p.x + p.y) * p.z);
        }

        void main() {
          vec3 dir = normalize(vWorldDirection);
          float y = dir.y;

          vec3 skyCol;
          if (y >= 0.0) {
            float t = pow(clamp(y, 0.0, 1.0), 0.55);
            skyCol = mix(uHorizonColor, uZenithColor, t);
          } else {
            float t = pow(clamp(-y * 3.0, 0.0, 1.0), 0.7);
            skyCol = mix(uHorizonColor, uGroundColor, t);
          }

          vec3 sunDir = normalize(uSunDirection);
          float cosTheta = max(dot(dir, sunDir), 0.0);
          float sunDisc = smoothstep(0.99935, 0.99985, cosTheta);
          float sunHaloInner = pow(cosTheta, 64.0) * 0.55;
          float sunHaloOuter = pow(cosTheta, 8.0) * 0.18;

          skyCol += uSunColor * (sunHaloInner + sunHaloOuter);
          skyCol = mix(skyCol, uSunColor * 1.35, sunDisc);

          if (uStarIntensity > 0.01 && y > 0.04) {
            vec3 starCell = floor(dir * 380.0);
            float n = hash31(starCell);
            if (n > 0.9945) {
              float brightness = smoothstep(0.9945, 0.9999, n) * smoothstep(0.04, 0.25, y);
              vec3 starTint = mix(vec3(1.0, 0.94, 0.85), vec3(0.8, 0.9, 1.0), fract(n * 37.0));
              skyCol += starTint * brightness * uStarIntensity * 1.4;
            }
          }

          gl_FragColor = vec4(skyCol, 1.0);
        }
      `
    });
  }

  updateEnvironmentFromSkyDome() {
    if (!this.pmremGenerator || !this.envSkyMesh) return;
    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
    }
    this.envRenderTarget = this.pmremGenerator.fromScene(this.envSkyScene, 0.02);
    this.scene.environment = this.envRenderTarget.texture;
  }

  initSkyAndLighting() {
    const skyGeo = new THREE.SphereGeometry(28000, 48, 32);
    this.skyDomeMaterial = this.createSkyDomeShaderMaterial();
    this.skyDome = new THREE.Mesh(skyGeo, this.skyDomeMaterial);
    this.scene.add(this.skyDome);

    this.envSkyScene = new THREE.Scene();
    this.envSkyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(100, 32, 24),
      this.skyDomeMaterial
    );
    this.envSkyScene.add(this.envSkyMesh);

    this.ambientLight = new THREE.HemisphereLight(0xc3dbf2, 0xc9b48d, 0.75);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(0xfff0d6, 2.3);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 50;
    this.sunLight.shadow.camera.far = 7500;
    const shadowBounds = 2600;
    this.sunLight.shadow.camera.left = -shadowBounds;
    this.sunLight.shadow.camera.right = shadowBounds;
    this.sunLight.shadow.camera.top = shadowBounds;
    this.sunLight.shadow.camera.bottom = -shadowBounds;
    this.sunLight.shadow.bias = -0.0004;
    this.scene.add(this.sunLight);

    this.applyAtmospherePreset('noon');
  }

  applyAtmospherePreset(preset) {
    this.lightingPreset = preset;
    const u = this.skyDomeMaterial.uniforms;

    if (preset === 'noon' || preset === 'desert-sun') {
      this.lightingPreset = 'noon';
      u.uZenithColor.value.set('#2b6cb8');
      u.uHorizonColor.value.set('#d3e5f3');
      u.uGroundColor.value.set('#c8b38d');
      u.uSunDirection.value.set(0.35, 0.70, 0.62).normalize();
      u.uSunColor.value.set('#fff0d6');
      u.uStarIntensity.value = 0.0;

      this.ambientLight.color.set('#c3dbf2');
      this.ambientLight.groundColor.set('#c9b48d');
      this.ambientLight.intensity = 0.75;

      this.sunLight.color.set('#fff0d6');
      this.sunLight.intensity = 2.3;
      this.sunLight.position.copy(u.uSunDirection.value).multiplyScalar(2800);

      this.renderer.toneMappingExposure = 0.95;
      this.scene.background.set('#cfe0ee');
      this.scene.fog = new THREE.Fog(0xcfe0ee, 1800, 14000);
    } else if (preset === 'sunset') {
      this.lightingPreset = 'sunset';
      u.uZenithColor.value.set('#1a2754');
      u.uHorizonColor.value.set('#f59a4c');
      u.uGroundColor.value.set('#452a20');
      u.uSunDirection.value.set(-0.85, 0.18, 0.52).normalize();
      u.uSunColor.value.set('#ffaa5b');
      u.uStarIntensity.value = 0.0;

      this.ambientLight.color.set('#b89280');
      this.ambientLight.groundColor.set('#5a382b');
      this.ambientLight.intensity = 0.6;

      this.sunLight.color.set('#ffaa5b');
      this.sunLight.intensity = 2.2;
      this.sunLight.position.copy(u.uSunDirection.value).multiplyScalar(2800);

      this.renderer.toneMappingExposure = 1.05;
      this.scene.background.set('#e09867');
      this.scene.fog = new THREE.Fog(0xe09867, 1800, 14000);
    } else {
      this.lightingPreset = 'night';
      u.uZenithColor.value.set('#02061a');
      u.uHorizonColor.value.set('#18264d');
      u.uGroundColor.value.set('#0d1220');
      u.uSunDirection.value.set(0.35, 0.70, 0.62).normalize();
      u.uSunColor.value.set('#9fb4ff');
      u.uStarIntensity.value = 1.0;

      this.ambientLight.color.set('#34477a');
      this.ambientLight.groundColor.set('#0d1220');
      this.ambientLight.intensity = 0.32;

      this.sunLight.color.set('#9fb4ff');
      this.sunLight.intensity = 0.35;
      this.sunLight.position.copy(u.uSunDirection.value).multiplyScalar(2800);

      this.renderer.toneMappingExposure = 1.2;
      this.scene.background.set('#101a36');
      this.scene.fog = new THREE.Fog(0x101a36, 1800, 14000);
    }

    this.updateEnvironmentFromSkyDome();

    if (this.builder && typeof this.builder.setTimeOfDay === 'function') {
      this.builder.setTimeOfDay(this.lightingPreset);
    }

    document.querySelectorAll('.time-preset-btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-time-preset') === this.lightingPreset;
      btn.classList.toggle('bg-amber-500/25', isMatch);
      btn.classList.toggle('text-amber-100', isMatch);
      btn.classList.toggle('border-amber-400/50', isMatch);
      btn.classList.toggle('text-slate-300', !isMatch);
      btn.classList.toggle('border-transparent', !isMatch);
    });

    this.renderer.shadowMap.needsUpdate = true;
  }

  disposeConceptGroup(group) {
    if (!group) return;
    group.traverse((obj) => {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          if (m.bumpMap) m.bumpMap.dispose();
          m.dispose();
        });
      }
    });
  }

  loadConcept(conceptId, isInitialLoad = false) {
    this.currentConceptId = conceptId;
    this.conceptConfig = CONCEPTS[conceptId];
    this.stages = this.conceptConfig.stages;
    this.selectedStage = null;
    this.interiorMode = false;

    if (this.conceptRootGroup) {
      this.scene.remove(this.conceptRootGroup);
      this.disposeConceptGroup(this.conceptRootGroup);
    }
    this.conceptRootGroup = new THREE.Group();
    this.scene.add(this.conceptRootGroup);

    this.clock = new THREE.Clock();
    this.builder = new this.conceptConfig.BuilderClass(this.conceptRootGroup, this.stages);
    this.builder.buildAll();
    if (typeof this.builder.setTimeOfDay === 'function') {
      this.builder.setTimeOfDay(this.lightingPreset);
    }

    this.renderer.shadowMap.needsUpdate = true;

    this.initLabelsAndHUD();
    this.buildMinimapPoints();

    if (isInitialLoad) {
      this.camera.position.copy(this.conceptConfig.initialCamera);
      this.controls.target.copy(this.conceptConfig.initialTarget);
      this.controls.update();
    } else {
      this.resetOverview();
    }
  }

  /**
   * Construye los puntos interactivos en el minimapa SVG (220 px en la esquina inferior derecha)
   */
  buildMinimapPoints() {
    const layer = document.getElementById('minimap-points-layer');
    if (!layer) return;
    layer.innerHTML = '';

    // Mapeo de coordenadas de mundo (x, z) al viewBox 0..220 del minimapa:
    // u = 110 + x * 0.135, v = 114 + z * 0.135
    const toMapX = (x) => Math.round((110 + x * 0.135) * 10) / 10;
    const toMapY = (z) => Math.round((114 + z * 0.135) * 10) / 10;

    // Indicador del Robot Gigante IA en (+400, -180)
    const rx = toMapX(400);
    const ry = toMapY(-180);
    const robotGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    robotGroup.setAttribute('class', 'cursor-pointer');
    robotGroup.innerHTML = `
      <line x1="${rx}" y1="${ry}" x2="${toMapX(560)}" y2="${toMapY(-220)}" stroke="#a855f7" stroke-width="1.5" stroke-dasharray="2 2" />
      <circle cx="${rx}" cy="${ry}" r="4.2" fill="#181c24" stroke="#a855f7" stroke-width="1.6" />
      <circle cx="${rx}" cy="${ry}" r="1.8" fill="#F26B21" />
    `;
    robotGroup.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectStage('bodega-harness', false);
    });
    layer.appendChild(robotGroup);

    // Puntos de los 9 sectores con su color de grupo
    this.stages.forEach((stage) => {
      const cx = toMapX(stage.position.x);
      const cy = toMapY(stage.position.z);
      const isTower = stage.id === 'rascacielos-corporativo';
      const r = isTower ? 7.5 : 5.8;

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('id', `mm-point-${stage.id}`);
      g.setAttribute('data-stage-id', stage.id);
      g.setAttribute('class', 'minimap-point cursor-pointer transition-transform');

      const labelOffsetY = cy < 65 ? cy + r + 9 : cy - r - 4;
      g.innerHTML = `
        <title>0${stage.step}. ${stage.name.replace(/^0\d\.\s*/, '')}</title>
        <circle class="mm-halo" cx="${cx}" cy="${cy}" r="${r + 3.5}" fill="${stage.color}" fill-opacity="0.22" />
        <circle class="mm-dot" cx="${cx}" cy="${cy}" r="${r}" fill="${stage.color}" stroke="#090d18" stroke-width="1.5" />
        <text
          x="${cx}"
          y="${cy + 2.5}"
          text-anchor="middle"
          fill="#090d18"
          font-family="IBM Plex Mono, monospace"
          font-size="6.8"
          font-weight="700"
          pointer-events="none"
        >0${stage.step}</text>
        <text
          x="${cx}"
          y="${labelOffsetY}"
          text-anchor="middle"
          fill="#e2e8f0"
          font-family="IBM Plex Sans, sans-serif"
          font-size="6.5"
          font-weight="600"
          pointer-events="none"
          opacity="0.88"
        >${stage.signTitle}</text>
      `;

      g.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectStage(stage.id, false);
      });

      layer.appendChild(g);
    });
  }

  /**
   * Actualiza en tiempo real el cono de dirección y posición de la cámara en el minimapa
   */
  updateMinimapCameraIndicator() {
    const cone = document.getElementById('minimap-camera-cone');
    if (!cone) return;

    const u = Math.max(12, Math.min(208, 110 + this.camera.position.x * 0.135));
    const v = Math.max(12, Math.min(212, 114 + this.camera.position.z * 0.135));

    const dx = this.controls.target.x - this.camera.position.x;
    const dz = this.controls.target.z - this.camera.position.z;
    // En el SVG: 0° apunta hacia arriba (-Z norte); rotamos en sentido horario según atan2(dx, -dz)
    const angleDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;

    cone.setAttribute('transform', `translate(${u.toFixed(1)}, ${v.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`);
  }

  /**
   * 1. Menú desplegable "Vistas": General, Torre, Helipuerto, Plaza, HARNESS y robot, Desde arriba
   */
  applyViewPreset(preset) {
    const labelMap = {
      general: 'General',
      tower: 'Torre',
      helipad: 'Helipuerto',
      plaza: 'Plaza',
      'harness-robot': 'HARNESS y robot',
      topdown: 'Desde arriba'
    };

    const lbl = document.getElementById('current-view-label');
    if (lbl && labelMap[preset]) {
      lbl.textContent = labelMap[preset];
    }

    if (preset === 'general') {
      this.closeContextCard();
      this.flyToView(
        this.conceptConfig.initialCamera,
        this.conceptConfig.initialTarget,
        false
      );
    } else if (preset === 'tower') {
      this.selectStage('rascacielos-corporativo', false);
    } else if (preset === 'helipad') {
      this.closeContextCard();
      this.flyToView(
        new THREE.Vector3(0, 562, -425),
        new THREE.Vector3(0, 547, -526),
        false
      );
    } else if (preset === 'plaza') {
      this.closeContextCard();
      this.flyToView(
        new THREE.Vector3(0, 145, 520),
        new THREE.Vector3(0, 12, -30),
        false
      );
    } else if (preset === 'harness-robot') {
      this.selectStage('bodega-harness', false);
    } else if (preset === 'topdown') {
      this.closeContextCard();
      this.flyToView(
        new THREE.Vector3(0, 1950, -75),
        new THREE.Vector3(0, 0, -80),
        false
      );
    }
  }

  /**
   * 2. Construye el riel delgado de 56 px, la lista desplegable completa (sin truncar nombres)
   *    y las etiquetas 3D flotantes
   */
  initLabelsAndHUD() {
    const railIcons = document.getElementById('sector-rail-icons');
    const navList = document.getElementById('warehouse-nav-list');
    const labelsContainer = document.getElementById('floating-labels-container');

    if (railIcons) railIcons.innerHTML = '';
    if (navList) navList.innerHTML = '';
    if (labelsContainer) labelsContainer.innerHTML = '';
    this.floatingLabels = [];

    this.stages.forEach((stage) => {
      const icon = SECTOR_ICONS[stage.step] || '🏢';
      const cleanName = stage.displayName || stage.name.replace(/^0\d\.\s*/, '');
      const signTitle = (stage.signTitle || cleanName).toUpperCase();

      // A. Botón en el riel delgado de 56 px (al tocar el riel se despliega la lista completa)
      if (railIcons) {
        const railBtn = document.createElement('button');
        railBtn.id = `rail-btn-${stage.id}`;
        railBtn.className =
          'rail-sector-btn w-11 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/15 transition flex flex-col items-center justify-center gap-0.5 shrink-0';
        railBtn.style.borderLeft = `3px solid ${stage.color}`;
        railBtn.title = `0${stage.step} · ${cleanName} — ${stage.pipelineRole}`;
        railBtn.innerHTML = `
          <span class="text-sm leading-none">${icon}</span>
          <span class="font-mono text-[10px] font-bold leading-tight" style="color:${stage.color}">0${stage.step}</span>
        `;
        railBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.setSectorDrawerOpen(true);
        });
        railIcons.appendChild(railBtn);
      }

      // B. Ítem en la lista desplegable completa (los nombres saltan de línea, nunca se cortan con "…")
      if (navList) {
        const btn = document.createElement('button');
        btn.id = `nav-btn-${stage.id}`;
        btn.className =
          'warehouse-nav-btn group w-full text-left px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition flex items-start justify-between gap-2.5';
        btn.innerHTML = `
          <div class="flex items-start gap-2.5 min-w-0 flex-1">
            <span class="w-2.5 h-2.5 rounded-full shrink-0 mt-1" style="background-color: ${stage.color}; box-shadow: 0 0 8px ${stage.color}"></span>
            <div class="min-w-0 flex-1">
              <div class="font-mono text-[11px] font-semibold" style="color: ${stage.color}">
                0${stage.step} · ${stage.groupName || ''}
              </div>
              <div class="text-xs font-semibold text-white whitespace-normal break-words leading-snug mt-0.5">
                ${cleanName}
              </div>
              <div class="text-[11px] text-slate-300 whitespace-normal break-words leading-snug mt-0.5">
                ${stage.pipelineRole}
              </div>
            </div>
          </div>
          <span class="text-base shrink-0 mt-0.5">${icon}</span>
        `;
        btn.addEventListener('click', () => {
          // Al elegir un sector, la lista se cierra sola y la cámara vuela al edificio
          this.setSectorDrawerOpen(false);
          this.selectStage(stage.id, false);
        });
        navList.appendChild(btn);
      }

      // C. Etiqueta 3D flotante unida a su edificio con una línea fina vertical
      const labelEl = document.createElement('div');
      labelEl.className = 'floating-3d-label pointer-events-auto cursor-pointer select-none';
      labelEl.innerHTML = `
        <div class="flex flex-col items-center">
          <div
            class="label-pill px-3 py-1 rounded-full border shadow-xl flex items-center gap-1.5 whitespace-nowrap transition-all"
            style="background: rgba(9, 13, 24, 0.78); backdrop-filter: blur(12px); border-color: ${stage.color}66;"
          >
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${stage.color}"></span>
            <span class="font-mono text-[11px] font-bold" style="color:${stage.color}">0${stage.step}</span>
            <span class="text-slate-400 text-[11px]">·</span>
            <span class="text-xs font-semibold text-white">${signTitle}</span>
            <span class="label-role-span hidden text-xs font-normal text-slate-200">&nbsp;—&nbsp;${stage.pipelineRole}</span>
          </div>
          <div class="label-stem w-[1.5px] h-7" style="background: linear-gradient(to bottom, ${stage.color}, ${stage.color}44);"></div>
          <div class="w-1.5 h-1.5 rounded-full -mt-0.5" style="background:${stage.color}; box-shadow: 0 0 6px ${stage.color};"></div>
        </div>
      `;
      labelEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectStage(stage.id, false);
      });
      labelsContainer.appendChild(labelEl);

      const pillEl = labelEl.querySelector('.label-pill');
      const roleSpanEl = labelEl.querySelector('.label-role-span');

      const topRoofY =
        stage.id === 'rascacielos-corporativo'
          ? 592
          : stage.id === 'bodega-harness'
            ? stage.dimensions.height + 12
            : stage.dimensions.height + 4;

      this.floatingLabels.push({
        element: labelEl,
        pillEl,
        roleSpanEl,
        stage,
        stageId: stage.id,
        isTower: stage.id === 'rascacielos-corporativo',
        topRoofY,
        buildingCenter: new THREE.Vector3(
          stage.position.x,
          stage.id === 'rascacielos-corporativo' ? 250 : stage.dimensions.height * 0.5,
          stage.position.z
        ),
        worldPos: new THREE.Vector3(stage.position.x, topRoofY, stage.position.z),
        isVisible: true,
        currentLod: 'medium'
      });
    });
  }

  /**
   * Abre o cierra la lista desplegable completa de sectores
   */
  setSectorDrawerOpen(open) {
    this.isSectorDrawerOpen = open;
    const drawer = document.getElementById('sector-drawer');
    if (drawer) {
      drawer.classList.toggle('hidden', !open);
      drawer.classList.toggle('flex', open);
    }
  }

  /**
   * Cierra la ficha contextual derecha y limpia el resaltado del edificio
   */
  closeContextCard() {
    this.isContextCardOpen = false;
    this.selectedStage = null;
    this.interiorMode = false;
    if (this.builder) {
      this.builder.setRoofCutaway(null, this.globalXRayMode);
      if (typeof this.builder.setSelectedStageHighlight === 'function') {
        this.builder.setSelectedStageHighlight(null);
      }
    }
    const card = document.getElementById('context-card');
    if (card) {
      card.classList.add('hidden');
      card.classList.remove('flex');
    }
    this.highlightActiveSector(null);
  }

  highlightActiveSector(stageId) {
    document.querySelectorAll('.warehouse-nav-btn').forEach((el) => {
      const isMatch = el.id === `nav-btn-${stageId}`;
      el.classList.toggle('border-amber-400', isMatch);
      el.classList.toggle('bg-white/15', isMatch);
    });
    document.querySelectorAll('.rail-sector-btn').forEach((el) => {
      const isMatch = el.id === `rail-btn-${stageId}`;
      el.classList.toggle('ring-2', isMatch);
      el.classList.toggle('ring-amber-400', isMatch);
      el.classList.toggle('bg-white/20', isMatch);
    });
    document.querySelectorAll('.minimap-point').forEach((el) => {
      const isMatch = el.getAttribute('data-stage-id') === stageId;
      el.classList.toggle('is-selected', isMatch);
      const dot = el.querySelector('.mm-dot');
      if (dot) {
        dot.setAttribute('stroke', isMatch ? '#ffffff' : '#090d18');
        dot.setAttribute('stroke-width', isMatch ? '2.4' : '1.5');
      }
    });
  }

  /**
   * Activa o desactiva el Modo Presentación (Botón o tecla H; Esc o H la devuelven)
   */
  setPresentationMode(enabled) {
    this.cinematicMode = enabled;
    const idsToToggle = [
      'hud-top-bar',
      'sector-rail-wrapper',
      'btn-mobile-sectors',
      'minimap-widget',
      'bottom-action-bar'
    ];
    idsToToggle.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.opacity = enabled ? '0' : '1';
        el.style.pointerEvents = enabled ? 'none' : 'auto';
      }
    });

    if (enabled) {
      this.setSectorDrawerOpen(false);
      const card = document.getElementById('context-card');
      if (card) {
        card.classList.add('hidden');
        card.classList.remove('flex');
      }
    } else if (this.selectedStage) {
      const card = document.getElementById('context-card');
      if (card) {
        card.classList.remove('hidden');
        card.classList.add('flex');
      }
    }

    const labelsContainer = document.getElementById('floating-labels-container');
    if (labelsContainer) {
      labelsContainer.style.display = !enabled && this.showLabels ? 'block' : 'none';
    }

    const exitBtn = document.getElementById('btn-exit-cinematic');
    if (exitBtn) {
      exitBtn.classList.toggle('hidden', !enabled);
    }
  }

  toggleGlobalXRay() {
    this.globalXRayMode = !this.globalXRayMode;
    const btn = document.getElementById('btn-toggle-xray');
    if (btn) {
      btn.classList.toggle('bg-amber-500/30', this.globalXRayMode);
      btn.classList.toggle('border-amber-400', this.globalXRayMode);
    }
    const moreInd = document.getElementById('xray-more-indicator');
    if (moreInd) {
      moreInd.textContent = this.globalXRayMode ? 'ON' : 'OFF';
      moreInd.classList.toggle('text-amber-300', this.globalXRayMode);
    }
    this.builder.setRoofCutaway(
      this.selectedStage ? this.selectedStage.id : null,
      this.globalXRayMode
    );
  }

  toggleFloatingLabels() {
    this.showLabels = !this.showLabels;
    const labelsContainer = document.getElementById('floating-labels-container');
    if (labelsContainer && !this.cinematicMode) {
      labelsContainer.style.display = this.showLabels ? 'block' : 'none';
    }
    const toggleLabelsBtn = document.getElementById('btn-toggle-labels');
    if (toggleLabelsBtn) {
      toggleLabelsBtn.classList.toggle('bg-amber-500/30', !this.showLabels);
    }
    const text = this.showLabels ? 'Ocultar letras' : 'Mostrar letras';
    const lbl1 = document.getElementById('labels-btn-label');
    const lbl2 = document.getElementById('labels-btn-label-more');
    if (lbl1) lbl1.textContent = text;
    if (lbl2) lbl2.textContent = text;
  }

  initInteraction() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const viewsMenu = document.getElementById('views-dropdown-menu');
    const moreMenu = document.getElementById('more-dropdown-menu');
    const closeDropdowns = () => {
      viewsMenu?.classList.add('hidden');
      moreMenu?.classList.add('hidden');
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.cancelAutonomousCamera();
      closeDropdowns();
      pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener(
      'wheel',
      () => {
        if (this.isFlying || this.followingHelicopter) {
          this.isFlying = false;
          this.followingHelicopter = false;
        }
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      'touchstart',
      () => {
        this.cancelAutonomousCamera();
      },
      { passive: true }
    );

    this.canvas.addEventListener('pointerup', (e) => {
      if (e.button !== 0) return;
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist > 6) return;

      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.builder.pickableMeshes, false);

      if (intersects.length > 0) {
        const hitStageId = intersects[0].object.userData.stageId;
        if (hitStageId) {
          this.selectStage(hitStageId, false);
        }
      }
    });

    // Menú desplegable "Vistas"
    const viewsBtn = document.getElementById('views-dropdown-btn');
    viewsBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      moreMenu?.classList.add('hidden');
      viewsMenu?.classList.toggle('hidden');
    });

    document.querySelectorAll('.view-option-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const preset = btn.getAttribute('data-view-preset');
        closeDropdowns();
        if (preset) {
          this.applyViewPreset(preset);
        }
      });
    });

    // Menú desplegable "Opciones / Más"
    const moreBtn = document.getElementById('more-dropdown-btn');
    moreBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      viewsMenu?.classList.add('hidden');
      moreMenu?.classList.toggle('hidden');
    });

    document.addEventListener('click', () => {
      closeDropdowns();
    });

    // Riel izquierdo de 56 px y botón móvil -> despliegan la lista completa
    document.getElementById('sector-rail-wrapper')?.addEventListener('click', () => {
      this.setSectorDrawerOpen(true);
    });
    document.getElementById('btn-expand-rail')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setSectorDrawerOpen(true);
    });
    document.getElementById('btn-mobile-sectors')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setSectorDrawerOpen(!this.isSectorDrawerOpen);
    });
    document.getElementById('btn-close-sector-drawer')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setSectorDrawerOpen(false);
    });

    // Ficha contextual: botón cerrar (X)
    document.getElementById('btn-close-card')?.addEventListener('click', () => {
      this.closeContextCard();
    });

    // Minimapa: al tocarlo se agranda
    const minimapWidget = document.getElementById('minimap-widget');
    minimapWidget?.addEventListener('click', () => {
      this.isMinimapExpanded = !this.isMinimapExpanded;
      minimapWidget.classList.toggle('minimap-expanded', this.isMinimapExpanded);
      const hint = document.getElementById('minimap-zoom-hint');
      if (hint) {
        hint.textContent = this.isMinimapExpanded ? '⤡ Reducir' : '⤢ Agrandar';
      }
    });

    // Botones de la barra derecha y su versión en el menú "Más"
    document.getElementById('btn-toggle-xray')?.addEventListener('click', () => {
      this.toggleGlobalXRay();
    });
    document.getElementById('btn-toggle-xray-more')?.addEventListener('click', () => {
      this.toggleGlobalXRay();
    });

    document.getElementById('btn-toggle-labels')?.addEventListener('click', () => {
      this.toggleFloatingLabels();
    });
    document.getElementById('btn-toggle-labels-more')?.addEventListener('click', () => {
      this.toggleFloatingLabels();
    });

    document.getElementById('btn-toggle-cinematic')?.addEventListener('click', () => {
      this.setPresentationMode(true);
    });
    document.getElementById('btn-toggle-cinematic-more')?.addEventListener('click', () => {
      this.setPresentationMode(true);
    });
    document.getElementById('btn-exit-cinematic')?.addEventListener('click', () => {
      this.setPresentationMode(false);
    });

    document.getElementById('btn-screenshot-hd')?.addEventListener('click', () => {
      this.takeScreenshot();
    });
    document.getElementById('btn-screenshot-hd-more')?.addEventListener('click', () => {
      this.takeScreenshot();
    });

    // Teclas H (Modo presentación) y Escape (devuelve presentación o cierra ficha/lista)
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'h' || e.key === 'H') {
        this.setPresentationMode(!this.cinematicMode);
      } else if (e.key === 'Escape') {
        if (this.cinematicMode) {
          this.setPresentationMode(false);
        } else {
          closeDropdowns();
          if (this.isContextCardOpen) {
            this.closeContextCard();
          }
          if (this.isSectorDrawerOpen) {
            this.setSectorDrawerOpen(false);
          }
        }
      }
    });

    // Botones dentro de la ficha contextual
    document.getElementById('btn-look-front-sign')?.addEventListener('click', () => {
      if (this.selectedStage) {
        this.selectStage(this.selectedStage.id, false);
      }
    });

    document.getElementById('btn-toggle-interior')?.addEventListener('click', () => {
      if (this.selectedStage) {
        this.selectStage(this.selectedStage.id, !this.interiorMode);
      }
    });

    // Flecha en el borde cuando el edificio elegido queda fuera de pantalla
    document.getElementById('offscreen-building-indicator')?.addEventListener('click', () => {
      if (this.selectedStage) {
        this.selectStage(this.selectedStage.id, this.interiorMode);
      }
    });

    // Acción principal abajo al centro: "Despegar helicóptero"
    document.getElementById('btn-launch-heli')?.addEventListener('click', () => {
      this.builder.triggerHelicopterDeployment();
      this.followingHelicopter = !this.prefersReducedMotion();
      this.updateHelicopterStatusBar();
    });

    // Selector de luz (Mediodía, Atardecer dorado, Noche)
    document.querySelectorAll('.time-preset-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const preset = btn.getAttribute('data-time-preset');
        if (preset) {
          this.applyAtmospherePreset(preset);
        }
      });
    });
  }

  selectStage(stageId, enterInterior = false) {
    const stage = this.stages.find((s) => s.id === stageId);
    if (!stage) return;

    this.selectedStage = stage;
    this.interiorMode = enterInterior;

    this.highlightActiveSector(stage.id);
    this.builder.setRoofCutaway(enterInterior ? stage.id : null, this.globalXRayMode);
    if (typeof this.builder.setSelectedStageHighlight === 'function') {
      this.builder.setSelectedStageHighlight(stage.id);
    }

    const offset = enterInterior ? stage.interiorCameraOffset : stage.cameraOffset;
    const nextPos = new THREE.Vector3(offset.x, offset.y, offset.z);
    const nextTarget = new THREE.Vector3();

    if (!enterInterior && stage.lookAtOffset) {
      nextTarget.set(stage.lookAtOffset.x, stage.lookAtOffset.y, stage.lookAtOffset.z);
    } else {
      const lookAtY =
        stage.id === 'rascacielos-corporativo'
          ? enterInterior
            ? 547
            : 260
          : enterInterior
            ? 14
            : 22;
      nextTarget.set(stage.position.x, lookAtY, stage.position.z);
    }

    this.flyToView(nextPos, nextTarget, enterInterior);
    this.updateContextCard(stage);
  }

  resetOverview() {
    this.closeContextCard();
    this.flyToView(
      this.conceptConfig.initialCamera,
      this.conceptConfig.initialTarget,
      false
    );
    const lbl = document.getElementById('current-view-label');
    if (lbl) lbl.textContent = 'General';
  }

  /**
   * 3. Actualiza y muestra la Ficha Contextual derecha (coherente con número, grupo, frase de función y contenido)
   */
  updateContextCard(stage) {
    this.isContextCardOpen = true;
    const card = document.getElementById('context-card');
    if (card && !this.cinematicMode) {
      card.classList.remove('hidden');
      card.classList.add('flex');
    }

    const numEl = document.getElementById('card-stage-number');
    if (numEl) {
      numEl.textContent = `0${stage.step}`;
      numEl.style.borderColor = `${stage.color}88`;
      numEl.style.color = stage.color;
    }

    const grpEl = document.getElementById('card-stage-group');
    if (grpEl) {
      grpEl.textContent = stage.groupName || stage.category;
      grpEl.style.borderColor = `${stage.color}88`;
      grpEl.style.color = stage.color;
      grpEl.style.backgroundColor = `${stage.color}1f`;
    }

    const titleEl = document.getElementById('card-stage-title');
    if (titleEl) {
      titleEl.textContent = stage.displayName || stage.name.replace(/^0\d\.\s*/, '');
    }

    const roleEl = document.getElementById('card-stage-role');
    if (roleEl) {
      roleEl.textContent = stage.pipelineRole;
    }

    const listEl = document.getElementById('card-stage-contents');
    if (listEl) {
      listEl.innerHTML = (stage.machinery || [])
        .map(
          (item) => `
          <li class="flex items-start gap-2">
            <span class="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5" style="background:${stage.color}"></span>
            <span>${item}</span>
          </li>
        `
        )
        .join('');
    }

    const interiorBtnLabel = document.getElementById('interior-btn-label');
    if (interiorBtnLabel) {
      interiorBtnLabel.textContent = this.interiorMode
        ? 'Salir a fachada'
        : 'Ver interior (X-Ray)';
    }
  }

  /**
   * 5. Acción principal: mientras el helicóptero vuela, reemplaza el botón por la barra con la fase actual
   */
  updateHelicopterStatusBar() {
    const launchBtn = document.getElementById('btn-launch-heli');
    const statusBar = document.getElementById('heli-status-bar');
    const phaseText = document.getElementById('heli-phase-text');
    if (!launchBtn || !statusBar || !phaseText) return;

    const mode = this.builder?.helicopterState?.mode || 'idle';
    if (mode === 'idle') {
      launchBtn.classList.remove('hidden');
      statusBar.classList.add('hidden');
      return;
    }

    launchBtn.classList.add('hidden');
    statusBar.classList.remove('hidden');

    if (mode === 'takeoff') {
      phaseText.textContent = 'Fase 1/3 · Despegando desde helipuerto (547 m)';
    } else if (mode === 'cruise') {
      phaseText.textContent = 'Fase 2/3 · Sobrevolando la herradura y Plaza Central';
    } else if (mode === 'landing') {
      phaseText.textContent = 'Fase 3/3 · Aproximación y aterrizaje en Torre DevMinus (547 m)';
    }
  }

  /**
   * 6. Desplaza el centro de la cámara hacia el espacio libre (camera.setViewOffset)
   *    cuando la lista izquierda o la ficha derecha están abiertas
   */
  updateCameraViewOffset(delta) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const isDesktop = W >= 768;

    let targetOffsetX = 0;
    let targetOffsetY = 0;

    if (!this.cinematicMode) {
      if (isDesktop) {
        const leftOccupied = this.isSectorDrawerOpen ? 332 : 68;
        const rightOccupied = this.isContextCardOpen ? 396 : 0;
        // En Three.js un offsetX positivo desplaza la escena hacia la izquierda en pantalla (alejándola del panel derecho)
        targetOffsetX = (rightOccupied - leftOccupied) * 0.5;
      } else {
        // En pantallas estrechas la ficha sube como hoja desde abajo
        if (this.isContextCardOpen) {
          targetOffsetY = H * 0.22;
        }
      }
    }

    const lerpFactor = Math.min(1, delta * 8.0);
    this.currentViewOffsetX += (targetOffsetX - this.currentViewOffsetX) * lerpFactor;
    this.currentViewOffsetY += (targetOffsetY - this.currentViewOffsetY) * lerpFactor;

    if (Math.abs(this.currentViewOffsetX) > 0.5 || Math.abs(this.currentViewOffsetY) > 0.5) {
      this.camera.setViewOffset(
        W,
        H,
        this.currentViewOffsetX,
        this.currentViewOffsetY,
        W,
        H
      );
    } else {
      this.camera.clearViewOffset();
    }
  }

  /**
   * Obtiene los rectángulos en pantalla de la barra superior, el riel/lista, la ficha, el minimapa y el botón inferior
   * para asegurar que ninguna etiqueta flotante quede debajo de la interfaz.
   */
  getActiveUIObstacleRects() {
    if (this.cinematicMode) return [];
    const ids = [
      'hud-top-bar',
      'sector-rail-wrapper',
      'btn-mobile-sectors',
      'sector-drawer',
      'context-card',
      'minimap-widget',
      'bottom-action-bar'
    ];
    const rects = [];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        rects.push({
          left: r.left - 4,
          top: r.top - 4,
          right: r.right + 4,
          bottom: r.bottom + 4
        });
      }
    });
    return rects;
  }

  rectsOverlap(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
  }

  /**
   * 2. ETIQUETAS FLOTANTES (controladas solo por "Ocultar letras"):
   *    - Lejos: no aparecen (basta el letrero físico); la Torre y el edificio elegido siempre se ven.
   *    - Media distancia: número y nombre corto ("01 · INVENTARIOS").
   *    - Cerca: número, nombre corto y frase de función ("01 · INVENTARIOS — recibe y clasifica los repositorios").
   *    - Unidas al edificio con una línea fina vertical.
   *    - Si dos se solapan, se esconde la de menor importancia (la Torre y el edificio elegido siempre se ven).
   *    - Ninguna etiqueta queda debajo de la barra superior, del riel, de la ficha o del minimapa.
   *    - Al elegir un edificio, las demás etiquetas se atenúan.
   */
  updateFloatingLabels() {
    if (!this.showLabels || this.cinematicMode) return;
    if (this.frameCounter % 2 !== 0) return;

    const W = window.innerWidth;
    const H = window.innerHeight;
    const halfW = W / 2;
    const halfH = H / 2;
    const tempV = new THREE.Vector3();

    const CLOSE_DIST = 680;
    const FAR_DIST = 1520;

    const uiRects = this.getActiveUIObstacleRects();
    const topBarEl = document.getElementById('hud-top-bar');
    const safeTop = topBarEl ? topBarEl.getBoundingClientRect().bottom + 10 : 66;

    const candidates = [];

    this.floatingLabels.forEach((item) => {
      const isSelected = Boolean(this.selectedStage && this.selectedStage.id === item.stageId);
      const isAlwaysPriority = isSelected || item.isTower;

      const dist = this.camera.position.distanceTo(item.buildingCenter);

      // Según la distancia: lejos no aparecen (salvo la Torre y el edificio elegido)
      if (!isAlwaysPriority && dist > FAR_DIST) {
        if (item.isVisible) {
          item.element.style.display = 'none';
          item.isVisible = false;
        }
        return;
      }

      // Cerca (o edificio elegido): número, nombre y frase de función. Media distancia: número y nombre.
      const showRole = dist <= CLOSE_DIST || isSelected;
      const targetLod = showRole ? 'close' : 'medium';
      if (item.currentLod !== targetLod) {
        item.currentLod = targetLod;
        if (item.roleSpanEl) {
          item.roleSpanEl.classList.toggle('hidden', !showRole);
        }
      }

      // Atenuación: cuando hay un edificio elegido, las demás etiquetas se atenúan
      if (this.selectedStage) {
        item.element.style.opacity = isSelected ? '1' : '0.34';
        item.element.style.zIndex = isSelected ? '16' : item.isTower ? '14' : '10';
        if (item.pillEl) {
          item.pillEl.style.borderColor = isSelected
            ? item.stage.color
            : `${item.stage.color}55`;
          item.pillEl.style.boxShadow = isSelected
            ? `0 0 18px ${item.stage.color}66`
            : '';
        }
      } else {
        item.element.style.opacity = '1';
        item.element.style.zIndex = item.isTower ? '14' : '10';
        if (item.pillEl) {
          item.pillEl.style.borderColor = `${item.stage.color}66`;
          item.pillEl.style.boxShadow = '';
        }
      }

      // Para la Torre (590 m de cuerpo), si la coronación proyecta demasiado arriba cerca de la barra superior,
      // deslizamos el punto de anclaje verticalmente por el eje de la torre para no tocar la barra superior.
      let anchorY = item.topRoofY;
      tempV.set(item.stage.position.x, anchorY, item.stage.position.z).project(this.camera);

      if (item.isTower && tempV.z <= 1) {
        let testScreenY = -(tempV.y * halfH) + halfH;
        const testHeights = [460, 345, 230, 140];
        for (let i = 0; i < testHeights.length && testScreenY - 64 < safeTop; i++) {
          anchorY = testHeights[i];
          tempV.set(item.stage.position.x, anchorY, item.stage.position.z).project(this.camera);
          testScreenY = -(tempV.y * halfH) + halfH;
        }
      }

      if (tempV.z > 1) {
        if (item.isVisible) {
          item.element.style.display = 'none';
          item.isVisible = false;
        }
        return;
      }

      const x = Math.round(tempV.x * halfW + halfW);
      const y = Math.round(-(tempV.y * halfH) + halfH);

      // Estimación rápida y estable del ancho de la píldora según el modo (cerca vs media distancia)
      const textCharCount = showRole
        ? 7 + (item.stage.signTitle?.length || 10) + (item.stage.pipelineRole?.length || 30)
        : 5 + (item.stage.signTitle?.length || 10);
      const estWidth = Math.max(128, Math.round(textCharCount * 6.9 + 34));
      const totalHeight = 58; // Píldora (~28 px) + línea vertical fina (28 px) + punto base

      const priority = isSelected ? 3000 : item.isTower ? 2000 : 1000 - dist * 0.25;

      candidates.push({
        item,
        x,
        y,
        estWidth,
        totalHeight,
        priority,
        isAlwaysPriority
      });
    });

    // Ordenar de mayor a menor importancia: 1. Edificio elegido, 2. Torre DevMinus, 3. Más cercanos
    candidates.sort((a, b) => b.priority - a.priority);

    const acceptedRects = [];

    candidates.forEach((cand) => {
      const { item, estWidth, totalHeight, isAlwaysPriority } = cand;
      let { x, y } = cand;

      let rect = {
        left: x - estWidth / 2,
        right: x + estWidth / 2,
        top: y - totalHeight,
        bottom: y
      };

      // Si es la Torre o el edificio elegido y roza el borde superior, ajustamos Y para no quedar bajo la barra superior
      if (isAlwaysPriority && rect.top < safeTop && y > safeTop + 20) {
        y = Math.round(safeTop + totalHeight);
        rect = {
          left: x - estWidth / 2,
          right: x + estWidth / 2,
          top: y - totalHeight,
          bottom: y
        };
      }

      // Verificar que esté dentro de la pantalla
      const outOfViewport =
        rect.left < 6 || rect.right > W - 6 || rect.top < safeTop - 4 || rect.bottom > H - 6;

      // Verificar que NO quede debajo de la barra superior, del riel, de la ficha o del minimapa
      const hitsUIPanel = uiRects.some((ui) => this.rectsOverlap(rect, ui));

      if (outOfViewport || hitsUIPanel) {
        if (item.isVisible) {
          item.element.style.display = 'none';
          item.isVisible = false;
        }
        return;
      }

      // Si dos etiquetas se solapan en pantalla, se esconde la de menor importancia.
      // La Torre y el edificio elegido siempre se ven (si coinciden entre sí, se desplaza levemente la segunda).
      const overlapsHigherPriority = acceptedRects.some((acc) => this.rectsOverlap(rect, acc));
      if (overlapsHigherPriority) {
        if (!isAlwaysPriority) {
          if (item.isVisible) {
            item.element.style.display = 'none';
            item.isVisible = false;
          }
          return;
        }
        // Si tanto el edificio elegido como la Torre están juntos, desplazamos verticalmente sin ocultar ninguno
        y -= 36;
        rect = {
          left: x - estWidth / 2,
          right: x + estWidth / 2,
          top: y - totalHeight,
          bottom: y
        };
      }

      acceptedRects.push(rect);

      if (!item.isVisible) {
        item.element.style.display = 'block';
        item.isVisible = true;
      }

      // Anclado en la punta inferior de la línea fina vertical (exactamente sobre el techo del edificio)
      item.element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
    });
  }

  /**
   * 3. Si el edificio elegido queda fuera de pantalla, muestra una flecha en el borde que apunta hacia él
   */
  updateOffscreenIndicator() {
    const indicator = document.getElementById('offscreen-building-indicator');
    if (!indicator) return;

    if (!this.selectedStage || this.cinematicMode) {
      indicator.classList.add('hidden');
      indicator.classList.remove('flex');
      return;
    }

    const stage = this.selectedStage;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const halfW = W / 2;
    const halfH = H / 2;

    const targetY =
      stage.id === 'rascacielos-corporativo' ? 240 : stage.dimensions.height * 0.5;
    const ndc = new THREE.Vector3(stage.position.x, targetY, stage.position.z).project(this.camera);

    let sx = ndc.x * halfW + halfW;
    let sy = -(ndc.y * halfH) + halfH;
    const isBehind = ndc.z > 1;

    // Márgenes seguros respecto a la barra superior, riel/lista izquierda, ficha derecha y minimapa
    const isDesktop = W >= 768;
    const minX = isDesktop ? (this.isSectorDrawerOpen ? 344 : 80) : 20;
    const maxX = isDesktop && this.isContextCardOpen ? W - 408 : W - 24;
    const minY = 68;
    const maxY = H - 72;

    const isInsideSafeScreen =
      !isBehind && sx >= minX && sx <= maxX && sy >= minY && sy <= maxY;

    if (isInsideSafeScreen) {
      indicator.classList.add('hidden');
      indicator.classList.remove('flex');
      return;
    }

    const centerX = (minX + maxX) * 0.5;
    const centerY = (minY + maxY) * 0.5;

    let dx = sx - centerX;
    let dy = sy - centerY;
    if (isBehind) {
      dx = -dx;
      dy = -dy;
    }

    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;

    const padX = Math.max(80, (maxX - minX) * 0.5 - 76);
    const padY = Math.max(60, (maxY - minY) * 0.5 - 28);

    const tx = Math.abs(dx) > 0.0001 ? padX / Math.abs(dx) : Infinity;
    const ty = Math.abs(dy) > 0.0001 ? padY / Math.abs(dy) : Infinity;
    const t = Math.min(tx, ty);

    const edgeX = Math.round(centerX + dx * t);
    const edgeY = Math.round(centerY + dy * t);
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    indicator.classList.remove('hidden');
    indicator.classList.add('flex');
    indicator.style.borderColor = stage.color;
    indicator.style.boxShadow = `0 0 18px ${stage.color}55`;
    indicator.style.transform = `translate3d(${edgeX}px, ${edgeY}px, 0) translate(-50%, -50%)`;

    const arrowEl = document.getElementById('offscreen-arrow-icon');
    if (arrowEl) {
      arrowEl.style.color = stage.color;
      arrowEl.style.transform = `rotate(${angleDeg.toFixed(1)}deg)`;
    }
    const numEl = document.getElementById('offscreen-stage-num');
    if (numEl) {
      numEl.textContent = `0${stage.step}`;
      numEl.style.color = stage.color;
    }
    const nameEl = document.getElementById('offscreen-stage-name');
    if (nameEl) {
      nameEl.textContent = stage.signTitle || stage.displayName || '';
    }
  }

  updateHardwareTelemetry() {
    if (!this.debugMode) return;
    this.fpsFrames++;
    const now = performance.now();
    if (now - this.fpsLastTime >= 800) {
      this.currentFps = Math.min(60, Math.round((this.fpsFrames * 1000) / (now - this.fpsLastTime)));
      this.fpsFrames = 0;
      this.fpsLastTime = now;

      const debugBox = document.getElementById('hud-debug-box');
      if (debugBox) {
        const drawCalls = this.renderer?.info?.render?.calls ?? 0;
        debugBox.textContent = `ASUS · RTX 3050 · ${this.currentFps} FPS · ${drawCalls} calls`;
      }
    }
  }

  onWindowResize() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera.aspect = aspect;
    this.camera.fov = aspect >= 1 ? 40 : 54;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  takeScreenshot() {
    if (this.isContextLost) return;
    try {
      this.renderer.render(this.scene, this.camera);
      const dataURL = this.canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Dubai-Megafactory-DevMinus-${Date.now()}.png`;
      link.href = dataURL;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error al capturar pantalla:', err);
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (this.isContextLost || this.isRenderPaused) return;
    this.frameCounter++;

    const delta = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.getElapsedTime();

    if (this.builder) {
      this.builder.update(delta, elapsed);
    }

    if (this.isFlying) {
      this.flightElapsed += delta;
      const rawT = Math.min(1, this.flightElapsed / this.flightDuration);
      const easedT = this.cubicEaseInOut(rawT);

      this.camera.position.lerpVectors(this.flightStartPos, this.cameraTargetPos, easedT);
      this.controls.target.lerpVectors(this.flightStartTarget, this.controlsTargetPos, easedT);

      if (rawT >= 1) {
        this.isFlying = false;
      }
    } else if (
      this.followingHelicopter &&
      this.builder &&
      this.builder.helicopter &&
      this.builder.helicopterState &&
      this.builder.helicopterState.mode !== 'idle'
    ) {
      const heliPos = this.builder.helicopter.group.position;
      this.controls.target.lerp(heliPos, Math.min(1, delta * 5.0));
    } else if (this.followingHelicopter && this.builder?.helicopterState?.mode === 'idle') {
      this.followingHelicopter = false;
    }

    this.controls.update();

    if (this.controls.target.y < 0) {
      const lift = -this.controls.target.y;
      this.controls.target.y = 0;
      this.camera.position.y += lift;
    }
    if (this.camera.position.y < 1.5) {
      this.camera.position.y = 1.5;
    }

    this.updateCameraViewOffset(delta);

    this.renderer.render(this.scene, this.camera);
    this.updateFloatingLabels();
    this.updateOffscreenIndicator();
    this.updateMinimapCameraIndicator();
    this.updateHelicopterStatusBar();
    this.updateHardwareTelemetry();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new DubaiMegafactoryApp();
});
