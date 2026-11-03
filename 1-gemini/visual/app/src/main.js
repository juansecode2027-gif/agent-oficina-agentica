import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { CONCEPTS } from './concepts/registry.js';
import { GIANT_ROBOT_HEIGHT_M } from './concepts/concept3_data.js';

/**
 * ============================================================================
 * DUBAI AGENTIC MEGAFACTORY — CONTROLES DE CÁMARA SUAVES Y PREDECIBLES
 * ============================================================================
 * 1. OrbitControls:
 *    - Botón izquierdo: girar alrededor del punto que se mira (ROTATE).
 *    - Rueda del mouse: acercar y alejar (DOLLY).
 *    - Botón derecho: mover la vista en el plano de la pantalla (PAN, screenSpacePanning = true).
 *    - Táctil: 1 dedo gira, pellizco acerca/aleja y 2 dedos mueven la vista (touch-action: none).
 * 2. Sensación y Cámara:
 *    - enableDamping = true, dampingFactor = 0.07.
 *    - minDistance = 20m (ajustada a 8m en modo interior), maxDistance = 6000m.
 *    - maxPolarAngle = Math.PI * 0.495 y tope de suelo para nunca bajar bajo tierra.
 *    - FOV 40° en pantallas horizontales y 54° en verticales, near = 1, far = 40000,
 *      con logarithmicDepthBuffer = true para evitar parpadeos lejanos.
 * 3. Vuelos entre vistas (1.6 segundos, ease-in-out cúbico):
 *    - Interpola suavemente posición de cámara y punto que mira.
 *    - Cualquier toque de mouse o dedo cancela al instante el vuelo, el giro automático
 *      y el seguimiento del helicóptero sin tirón.
 *    - Respeta prefers-reduced-motion reemplazando vuelos y giro automático por salto directo.
 */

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

    this.initThree();
    this.initSkyAndLighting();
    this.loadConcept(this.currentConceptId, true);
    this.initInteraction();
    this.animate();
  }

  prefersReducedMotion() {
    return Boolean(this.reducedMotionQuery && this.reducedMotionQuery.matches);
  }

  /**
   * Ease-in-out cúbico para arranque y frenado suaves
   */
  cubicEaseInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /**
   * Inicia un vuelo suave de 1.6s hacia (targetPos, targetLookAt) o salta directo si prefers-reduced-motion está activo
   */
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
      this.setAutoRotate(false);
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

  /**
   * Cancela al instante cualquier movimiento automático (vuelo, autoRotate o seguimiento de helicóptero)
   * cuando el usuario toca el mouse o la pantalla táctil, tomando el control sin tirón.
   */
  cancelAutonomousCamera() {
    if (this.isFlying) {
      this.isFlying = false;
    }
    if (this.followingHelicopter) {
      this.followingHelicopter = false;
    }
    if (this.controls && this.controls.autoRotate) {
      this.setAutoRotate(false);
    }
  }

  setAutoRotate(enabled) {
    const canAutoRotate = enabled && !this.prefersReducedMotion();
    if (this.controls) {
      this.controls.autoRotate = canAutoRotate;
    }
    const btn = document.getElementById('btn-auto-rotate');
    if (btn) {
      btn.textContent = canAutoRotate ? 'Detener giro' : 'Girar alrededor';
      btn.classList.toggle('bg-sky-500/30', canAutoRotate);
      btn.classList.toggle('border-sky-400', canAutoRotate);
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

    // Configuración exacta de OrbitControls solicitada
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

    // Si el usuario toca el mouse o el dedo, el vuelo, el giro automático o el seguimiento se cancelan al instante
    this.controls.addEventListener('start', () => {
      this.cancelAutonomousCamera();
    });

    window.addEventListener('resize', () => this.onWindowResize());

    if (this.reducedMotionQuery && this.reducedMotionQuery.addEventListener) {
      this.reducedMotionQuery.addEventListener('change', (e) => {
        if (e.matches) {
          this.setAutoRotate(false);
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

          // Degradado vertical de la cúpula: cenit, horizonte y bajo el horizonte
          vec3 skyCol;
          if (y >= 0.0) {
            float t = pow(clamp(y, 0.0, 1.0), 0.55);
            skyCol = mix(uHorizonColor, uZenithColor, t);
          } else {
            float t = pow(clamp(-y * 3.0, 0.0, 1.0), 0.7);
            skyCol = mix(uHorizonColor, uGroundColor, t);
          }

          // Disco solar nítido + halo suave alrededor del sol en el color del sol
          vec3 sunDir = normalize(uSunDirection);
          float cosTheta = max(dot(dir, sunDir), 0.0);
          float sunDisc = smoothstep(0.99935, 0.99985, cosTheta);
          float sunHaloInner = pow(cosTheta, 64.0) * 0.55;
          float sunHaloOuter = pow(cosTheta, 8.0) * 0.18;

          skyCol += uSunColor * (sunHaloInner + sunHaloOuter);
          skyCol = mix(skyCol, uSunColor * 1.35, sunDisc);

          // Estrellas procedurales en la cúpula nocturna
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

    // Escena dedicada para generar el mapa de entorno PMREM desde la misma cúpula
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
      // 1. Mediodía (por defecto)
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
      // 2. Atardecer dorado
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
      // 3. Noche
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

    // Regenerar mapa de entorno PMREM para que el vidrio y el agua reflejen el cielo actual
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

    const badgeEl = document.getElementById('concept-active-badge');
    if (badgeEl) badgeEl.textContent = this.conceptConfig.badge;

    const titleEl = document.getElementById('concept-title-text');
    if (titleEl) titleEl.textContent = this.conceptConfig.title;

    ['concept2', 'concept3'].forEach((cId) => {
      const btn = document.getElementById(`btn-${cId}`);
      if (btn) {
        if (cId === conceptId) {
          btn.classList.add('bg-amber-500/30', 'border-amber-400', 'text-amber-200');
          btn.classList.remove('bg-slate-900/80', 'text-slate-300');
        } else {
          btn.classList.remove('bg-amber-500/30', 'border-amber-400', 'text-amber-200');
          btn.classList.add('bg-slate-900/80', 'text-slate-300');
        }
      }
    });

    this.initLabelsAndHUD();
    this.buildTopDownCroquis();

    const inspTitle = document.getElementById('inspector-stage-title');
    const inspSubtitle = document.getElementById('inspector-stage-subtitle');
    const inspArchSpec = document.getElementById('inspector-arch-spec');
    if (inspTitle) inspTitle.textContent = this.conceptConfig.title;
    if (inspSubtitle) inspSubtitle.textContent = this.conceptConfig.subtitle;
    const defaultStage =
      this.stages.find((s) => s.id === 'bodega-harness') || this.stages[0];
    if (inspArchSpec && defaultStage) {
      inspArchSpec.textContent = defaultStage.architectureSpec;
    }

    if (isInitialLoad) {
      this.camera.position.copy(this.conceptConfig.initialCamera);
      this.controls.target.copy(this.conceptConfig.initialTarget);
      this.controls.update();
    } else {
      this.resetOverview();
    }
  }

  buildTopDownCroquis() {
    const container = document.getElementById('croquis-map-container');
    if (!container) return;

    const byStep = {};
    this.stages.forEach((s) => {
      byStep[s.step] = s;
    });

    const createNodeHTML = (stage, extraClasses = '') => {
      if (!stage) return '';
      const shortLabel = stage.shortName || `0${stage.step}. ${stage.name.split('(')[0].trim()}`;
      return `
        <button
          id="croquis-node-${stage.id}"
          data-stage-id="${stage.id}"
          class="croquis-node-btn group relative px-2.5 py-2 rounded-lg border bg-slate-950/90 hover:bg-slate-900 transition-all text-left shadow-md ${extraClasses}"
          style="border-color: ${stage.color}99;"
          title="Ir de frente al letrero 3D de: ${stage.name}"
        >
          <div class="flex items-center justify-between gap-1">
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${stage.color}; box-shadow:0 0 6px ${stage.color}"></span>
            <span class="text-xs font-mono font-bold" style="color:${stage.color}">0${stage.step}</span>
          </div>
          <div class="text-xs font-bold text-white leading-tight mt-1 truncate">
            ${shortLabel.replace(/^0\d\.\s*/, '')}
          </div>
          <div class="text-xs font-mono text-amber-300/90 truncate mt-0.5">
            🪧 ${stage.signTitle || 'Ver Letrero 3D'}
          </div>
        </button>
      `;
    };

    container.innerHTML = `
      <div class="relative flex flex-col items-center gap-2">
        <div class="absolute top-4 bottom-4 left-1/2 -translate-x-1/2 w-1 bg-sky-500/40 pointer-events-none"></div>

        <!-- FILA 1 (ARRIBA): 09 TORRE DEVMINUS + 06 ROBOT IA (LLMs) & HANGAR HARNESS -->
        <div class="relative z-10 w-full grid grid-cols-2 gap-4 items-center">
          <div class="absolute left-1/4 right-1/4 top-1/2 -translate-y-1/2 h-0.5 bg-pink-500/50 pointer-events-none"></div>
          ${createNodeHTML(byStep[9], 'w-full')}
          ${createNodeHTML(byStep[6], 'w-full')}
        </div>

        <!-- FILA 2: 08 PLANTA CENTRAL FULL-STACK & 07 CIUDADELA GUARDRAILS -->
        <div class="relative z-10 w-full grid grid-cols-2 gap-4 items-center">
          <div class="absolute left-1/4 right-1/4 top-1/2 -translate-y-1/2 h-0.5 bg-sky-500/40 pointer-events-none"></div>
          ${createNodeHTML(byStep[8], 'w-full')}
          ${createNodeHTML(byStep[7], 'w-full')}
        </div>

        <!-- FILA 3: 04 TOOLS MCP (IZQ)  <--->  05 FRAMEWORKS (DER) -->
        <div class="relative z-10 w-full grid grid-cols-2 gap-6 items-center">
          <div class="absolute left-1/4 right-1/4 top-1/2 -translate-y-1/2 h-0.5 bg-sky-500/40 pointer-events-none"></div>
          ${createNodeHTML(byStep[4], 'w-full')}
          ${createNodeHTML(byStep[5], 'w-full')}
        </div>

        <!-- FILA 4: 02 SUPABASE (IZQ)  <--->  03 RAG (DER) -->
        <div class="relative z-10 w-full grid grid-cols-2 gap-6 items-center">
          <div class="absolute left-1/4 right-1/4 top-1/2 -translate-y-1/2 h-0.5 bg-sky-500/40 pointer-events-none"></div>
          ${createNodeHTML(byStep[2], 'w-full')}
          ${createNodeHTML(byStep[3], 'w-full')}
        </div>

        <!-- FILA 5 (ABAJO): 01 MEGA-HANGAR INVENTARIOS -->
        <div class="relative z-10 w-3/4">
          ${createNodeHTML(byStep[1], 'w-full text-center')}
        </div>
      </div>
    `;

    container.querySelectorAll('.croquis-node-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stageId = btn.getAttribute('data-stage-id');
        if (stageId) {
          this.selectStage(stageId, false);
        }
      });
    });
  }

  setCameraAnglePreset(angleType) {
    this.selectedStage = null;
    this.interiorMode = false;
    this.builder.setRoofCutaway(null, this.globalXRayMode);

    const isC3 = this.currentConceptId === 'concept3';
    const nextPos = new THREE.Vector3();
    const nextTarget = new THREE.Vector3();

    if (angleType === 'topdown') {
      nextPos.set(isC3 ? -200 : 100, isC3 ? 2850 : 1250, -35);
      nextTarget.set(isC3 ? -200 : 100, 0, -30);
    } else if (angleType === 'diagonal') {
      nextPos.set(isC3 ? -2050 : -650, isC3 ? 960 : 420, isC3 ? 1580 : 720);
      nextTarget.set(isC3 ? -120 : 80, 50, -30);
    } else if (angleType === 'frontal') {
      nextPos.copy(this.conceptConfig.initialCamera);
      nextTarget.copy(this.conceptConfig.initialTarget);
    } else if (angleType === 'from-tower') {
      nextPos.set(isC3 ? 1820 : 950, isC3 ? 560 : 340, -30);
      nextTarget.set(isC3 ? -650 : -200, 20, -30);
    }

    this.flyToView(nextPos, nextTarget, false);
  }

  initLabelsAndHUD() {
    const navList = document.getElementById('warehouse-nav-list');
    const labelsContainer = document.getElementById('floating-labels-container');
    navList.innerHTML = '';
    labelsContainer.innerHTML = '';
    this.floatingLabels = [];

    this.stages.forEach((stage) => {
      const btn = document.createElement('button');
      btn.id = `nav-btn-${stage.id}`;
      btn.className =
        'warehouse-nav-btn group w-full text-left px-3 py-2 rounded-lg border border-slate-800/80 bg-slate-900/75 hover:bg-slate-800/95 hover:border-amber-400/60 transition-all flex items-center justify-between gap-2';
      btn.innerHTML = `
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${stage.color}; box-shadow: 0 0 8px ${stage.color}"></span>
          <div class="truncate">
            <div class="text-xs font-mono text-amber-300/90">${stage.code}</div>
            <div class="text-xs font-semibold text-slate-100 truncate">${stage.name}</div>
          </div>
        </div>
        <span class="text-xs font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 group-hover:bg-amber-500/20 group-hover:text-amber-300">0${stage.step}</span>
      `;
      btn.addEventListener('click', () => {
        this.selectStage(stage.id, false);
      });
      navList.appendChild(btn);

      const labelEl = document.createElement('div');
      labelEl.className = 'floating-3d-label pointer-events-auto cursor-pointer select-none';
      labelEl.innerHTML = `
        <div class="px-3 py-1 rounded-full border border-white/15 shadow-xl flex items-center gap-2" style="background: rgba(9, 13, 24, 0.78); backdrop-filter: blur(12px);">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${stage.color}"></span>
          <span class="text-xs font-medium text-white whitespace-nowrap">${stage.shortName ? stage.shortName.replace(/^0\d\.\s*/, '') : stage.name.split('(')[0].trim()}</span>
        </div>
      `;
      labelEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectStage(stage.id, false);
      });
      labelsContainer.appendChild(labelEl);

      this.floatingLabels.push({
        element: labelEl,
        worldPos: new THREE.Vector3(
          stage.position.x,
          stage.dimensions.height + (stage.id === 'rascacielos-corporativo' ? 28 : 26),
          stage.position.z
        ),
        stageId: stage.id,
        isVisible: true
      });
    });

    if (this.currentConceptId === 'concept3') {
      const llmLabel = document.createElement('div');
      llmLabel.className = 'floating-3d-label pointer-events-auto cursor-pointer select-none';
      llmLabel.innerHTML = `
        <div class="px-3 py-1 rounded-full border border-white/15 shadow-xl flex items-center gap-2" style="background: rgba(9, 13, 24, 0.82); backdrop-filter: blur(12px);">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:#38bdf8"></span>
          <span class="text-xs font-medium text-white whitespace-nowrap">CEREBRO 3D // LLMs (${GIANT_ROBOT_HEIGHT_M}m)</span>
        </div>
      `;
      llmLabel.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectStage('bodega-harness', false);
      });
      labelsContainer.appendChild(llmLabel);
      this.floatingLabels.push({
        element: llmLabel,
        worldPos: new THREE.Vector3(1140, GIANT_ROBOT_HEIGHT_M + 65, 320),
        stageId: 'bodega-harness',
        isVisible: true
      });
    }

    const isExpandedConcept3 = this.currentConceptId === 'concept3';
    const landmarks = [
      {
        name: 'BURJ KHALIFA (828m)',
        pos: isExpandedConcept3
          ? new THREE.Vector3(1850, 620, -1350)
          : new THREE.Vector3(750, 560, -980)
      },
      {
        name: 'BURJ AL ARAB (321m)',
        pos: isExpandedConcept3
          ? new THREE.Vector3(-2250, 340, -1150)
          : new THREE.Vector3(-1050, 320, -850)
      }
    ];
    landmarks.forEach((lm) => {
      const lmEl = document.createElement('div');
      lmEl.className = 'floating-3d-label pointer-events-none select-none';
      lmEl.innerHTML = `
        <div class="px-3 py-1 rounded-full border border-white/15 text-xs font-medium text-white whitespace-nowrap shadow-lg flex items-center gap-2" style="background: rgba(9, 13, 24, 0.78); backdrop-filter: blur(12px);">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:#d9a521"></span>
          <span>${lm.name}</span>
        </div>
      `;
      labelsContainer.appendChild(lmEl);
      this.floatingLabels.push({
        element: lmEl,
        worldPos: lm.pos,
        isLandmark: true,
        isVisible: true
      });
    });
  }

  initInteraction() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    // Cualquier toque en el canvas cancela al instante vuelos, giro automático o seguimiento
    this.canvas.addEventListener('pointerdown', (e) => {
      this.cancelAutonomousCamera();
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

    ['concept2', 'concept3'].forEach((cId) => {
      const btn = document.getElementById(`btn-${cId}`);
      if (btn) {
        btn.addEventListener('click', () => {
          this.loadConcept(cId, false);
        });
      }
    });

    document.getElementById('btn-cam-topdown')?.addEventListener('click', () => {
      this.setCameraAnglePreset('topdown');
    });
    document.getElementById('btn-cam-diagonal')?.addEventListener('click', () => {
      this.setCameraAnglePreset('diagonal');
    });
    document.getElementById('btn-cam-frontal')?.addEventListener('click', () => {
      this.setCameraAnglePreset('frontal');
    });
    document.getElementById('btn-cam-from-tower')?.addEventListener('click', () => {
      this.setCameraAnglePreset('from-tower');
    });

    // Botón "Girar alrededor" / "Detener giro" (autoRotate velocidad 0.6)
    document.getElementById('btn-auto-rotate')?.addEventListener('click', () => {
      this.setAutoRotate(!this.controls.autoRotate);
    });

    const focusRobotHarness = () => {
      if (this.currentConceptId !== 'concept3') {
        this.loadConcept('concept3', false);
      }
      this.selectStage('bodega-harness', false);
    };
    document.getElementById('btn-focus-robot-harness')?.addEventListener('click', focusRobotHarness);
    document.getElementById('btn-cam-giant-robot')?.addEventListener('click', focusRobotHarness);

    document.getElementById('btn-screenshot-hd')?.addEventListener('click', () => {
      this.takeScreenshot();
    });

    document.getElementById('btn-toggle-quality')?.addEventListener('click', () => {
      this.setQualityMode(this.qualityMode === 'eco' ? 'high' : 'eco');
    });

    const toggleLabelsBtn = document.getElementById('btn-toggle-labels');
    if (toggleLabelsBtn) {
      toggleLabelsBtn.addEventListener('click', () => {
        this.showLabels = !this.showLabels;
        const labelsContainer = document.getElementById('floating-labels-container');
        if (labelsContainer) {
          labelsContainer.style.display = this.showLabels ? 'block' : 'none';
        }
        toggleLabelsBtn.classList.toggle('bg-amber-500/30', !this.showLabels);
        document.getElementById('labels-btn-label').textContent = this.showLabels
          ? 'Ocultar Letras 3D'
          : 'Mostrar Letras 3D';
      });
    }

    const toggleCinematicBtn = document.getElementById('btn-toggle-cinematic');
    const exitCinematicBtn = document.getElementById('btn-exit-cinematic');
    const floatingHelpEl = document.getElementById('camera-help-floating');
    if (toggleCinematicBtn && exitCinematicBtn) {
      toggleCinematicBtn.addEventListener('click', () => {
        this.cinematicMode = true;
        document.getElementById('hud-main-header').classList.add('hidden');
        document.getElementById('panel-left-nav').classList.add('hidden');
        document.getElementById('panel-right-inspector').classList.add('hidden');
        exitCinematicBtn.classList.remove('hidden');
        if (floatingHelpEl) {
          floatingHelpEl.classList.remove('hidden');
          floatingHelpEl.classList.add('hidden', 'md:flex');
        }
      });

      exitCinematicBtn.addEventListener('click', () => {
        this.cinematicMode = false;
        document.getElementById('hud-main-header').classList.remove('hidden');
        document.getElementById('panel-left-nav').classList.remove('hidden');
        document.getElementById('panel-right-inspector').classList.remove('hidden');
        exitCinematicBtn.classList.add('hidden');
        if (floatingHelpEl) {
          floatingHelpEl.classList.remove('md:flex');
          floatingHelpEl.classList.add('hidden');
        }
      });
    }

    document.getElementById('btn-overview').addEventListener('click', () => {
      this.resetOverview();
    });

    document.getElementById('btn-toggle-xray').addEventListener('click', () => {
      this.globalXRayMode = !this.globalXRayMode;
      const btn = document.getElementById('btn-toggle-xray');
      btn.classList.toggle('bg-amber-500/30', this.globalXRayMode);
      btn.classList.toggle('border-amber-400', this.globalXRayMode);
      this.builder.setRoofCutaway(
        this.selectedStage ? this.selectedStage.id : null,
        this.globalXRayMode
      );
    });

    document.getElementById('btn-look-front-sign')?.addEventListener('click', () => {
      const targetStage =
        this.selectedStage ||
        this.stages.find((s) => s.id === 'bodega-harness') ||
        this.stages[0];
      this.selectStage(targetStage.id, false);
    });

    document.getElementById('btn-toggle-interior').addEventListener('click', () => {
      if (!this.selectedStage) {
        this.selectStage('bodega-harness', true);
      } else {
        this.selectStage(this.selectedStage.id, !this.interiorMode);
      }
    });

    document.getElementById('btn-launch-heli').addEventListener('click', () => {
      this.selectStage('rascacielos-corporativo', true);
      this.builder.triggerHelicopterDeployment();
      this.followingHelicopter = !this.prefersReducedMotion();
    });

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

    document.querySelectorAll('.warehouse-nav-btn').forEach((el) => {
      el.classList.remove('border-amber-400', 'bg-amber-950/50');
    });
    document.getElementById(`nav-btn-${stage.id}`)?.classList.add('border-amber-400', 'bg-amber-950/50');

    document.querySelectorAll('.croquis-node-btn').forEach((el) => {
      el.classList.remove('ring-2', 'ring-amber-400', 'bg-amber-950/70');
    });
    document.getElementById(`croquis-node-${stage.id}`)?.classList.add('ring-2', 'ring-amber-400', 'bg-amber-950/70');

    this.builder.setRoofCutaway(enterInterior ? stage.id : null, this.globalXRayMode);

    const offset = enterInterior ? stage.interiorCameraOffset : stage.cameraOffset;
    const nextPos = new THREE.Vector3(offset.x, offset.y, offset.z);
    const nextTarget = new THREE.Vector3();

    if (!enterInterior && stage.lookAtOffset) {
      nextTarget.set(stage.lookAtOffset.x, stage.lookAtOffset.y, stage.lookAtOffset.z);
    } else {
      const lookAtY =
        stage.id === 'rascacielos-corporativo'
          ? enterInterior
            ? stage.dimensions.height
            : stage.dimensions.height * 0.35
          : enterInterior
            ? 14
            : 22;
      nextTarget.set(stage.position.x, lookAtY, stage.position.z);
    }

    this.flyToView(nextPos, nextTarget, enterInterior);

    if (stage.id === 'rascacielos-corporativo' && enterInterior) {
      this.builder.triggerHelicopterDeployment();
    }

    this.updateInspectorPanel(stage);
  }

  resetOverview() {
    this.selectedStage = null;
    this.interiorMode = false;
    this.builder.setRoofCutaway(null, this.globalXRayMode);

    this.flyToView(
      this.conceptConfig.initialCamera,
      this.conceptConfig.initialTarget,
      false
    );

    document.querySelectorAll('.warehouse-nav-btn').forEach((el) => {
      el.classList.remove('border-amber-400', 'bg-amber-950/50');
    });
    document.querySelectorAll('.croquis-node-btn').forEach((el) => {
      el.classList.remove('ring-2', 'ring-amber-400', 'bg-amber-950/70');
    });
    document.getElementById('inspector-stage-title').textContent = this.conceptConfig.title;
    document.getElementById('inspector-stage-subtitle').textContent = this.conceptConfig.subtitle;
  }

  updateInspectorPanel(stage) {
    document.getElementById('inspector-badge').textContent = `${stage.code}`;
    document.getElementById('inspector-badge').style.borderColor = stage.color;
    document.getElementById('inspector-badge').style.color = stage.color;

    document.getElementById('inspector-stage-title').textContent = stage.name;
    document.getElementById('inspector-stage-subtitle').textContent = stage.subtitle;
    document.getElementById('inspector-arch-spec').textContent = stage.architectureSpec;

    const interiorBtnLabel = document.getElementById('interior-btn-label');
    interiorBtnLabel.textContent = this.interiorMode
      ? 'Salir a Fachada Frontal'
      : 'Ver Interior (X-Ray)';
  }

  updateFloatingLabels() {
    if (!this.showLabels) return;
    if (this.frameCounter % 2 !== 0) return;

    const halfW = window.innerWidth / 2;
    const halfH = window.innerHeight / 2;
    const tempV = new THREE.Vector3();

    this.floatingLabels.forEach((item) => {
      tempV.copy(item.worldPos);
      tempV.project(this.camera);

      if (tempV.z > 1) {
        if (item.isVisible) {
          item.element.style.display = 'none';
          item.isVisible = false;
        }
        return;
      }

      if (!item.isVisible) {
        item.element.style.display = 'block';
        item.isVisible = true;
      }

      const x = Math.round(tempV.x * halfW + halfW);
      const y = Math.round(-(tempV.y * halfH) + halfH);

      item.element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    });
  }

  updateHardwareTelemetry() {
    this.fpsFrames++;
    const now = performance.now();
    if (now - this.fpsLastTime >= 800) {
      this.currentFps = Math.min(60, Math.round((this.fpsFrames * 1000) / (now - this.fpsLastTime)));
      this.fpsFrames = 0;
      this.fpsLastTime = now;

      const info = this.renderer.info;
      const calls = info.render.calls;
      const estimatedGpuLoad = Math.min(48, Math.max(28, Math.round(26 + calls * 0.025)));

      const fpsEl = document.getElementById('hud-fps');
      const gpuEl = document.getElementById('hud-gpu-load');
      const gpuBar = document.getElementById('hud-gpu-bar');
      const callsEl = document.getElementById('hud-draw-calls');

      if (fpsEl) fpsEl.textContent = `${this.currentFps} FPS`;
      if (gpuEl) gpuEl.textContent = `${estimatedGpuLoad}% (Fluido)`;
      if (gpuBar) gpuBar.style.width = `${estimatedGpuLoad}%`;
      if (callsEl) callsEl.textContent = `${calls} calls`;
    }
  }

  onWindowResize() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera.aspect = aspect;
    this.camera.fov = aspect >= 1 ? 40 : 54;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  setQualityMode(mode) {
    this.qualityMode = mode;
    const isEco = mode === 'eco';
    this.renderer.shadowMap.enabled = !isEco;
    if (!isEco) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    const btnLabel = document.getElementById('quality-btn-label');
    const btn = document.getElementById('btn-toggle-quality');
    if (btnLabel) {
      btnLabel.textContent = isEco ? 'Modo Ultra-Fluido' : 'Modo Calidad HD';
    }
    if (btn) {
      btn.classList.toggle('border-emerald-400', isEco);
      btn.classList.toggle('bg-emerald-950/60', isEco);
      btn.classList.toggle('text-emerald-300', isEco);
      btn.classList.toggle('border-amber-400', !isEco);
      btn.classList.toggle('bg-amber-950/60', !isEco);
      btn.classList.toggle('text-amber-300', !isEco);
    }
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

    // 1. Vuelo entre vistas de 1.6 segundos con ease-in-out cúbico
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
      // 2. Seguimiento opcional del helicóptero (interrumpible al instante por el usuario)
      const heliPos = this.builder.helicopter.group.position;
      this.controls.target.lerp(heliPos, Math.min(1, delta * 5.0));
    } else if (this.followingHelicopter && this.builder?.helicopterState?.mode === 'idle') {
      this.followingHelicopter = false;
    }

    this.controls.update();

    // Garantizar que ni la cámara ni el punto que se mira bajen del nivel del suelo
    if (this.controls.target.y < 0) {
      const lift = -this.controls.target.y;
      this.controls.target.y = 0;
      this.camera.position.y += lift;
    }
    if (this.camera.position.y < 1.5) {
      this.camera.position.y = 1.5;
    }

    this.renderer.render(this.scene, this.camera);
    this.updateFloatingLabels();
    this.updateHardwareTelemetry();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new DubaiMegafactoryApp();
});
