import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { CONCEPTS } from './concepts/registry.js';
import { TORRE_DEPARTMENTS_META_4 } from './concepts/concept4_data.js';
import { getCommandIconSvg } from './offices/themes/ai_engineering_theme.js';
import { PanelAgentesModal } from './offices/panel/PanelAgentesModal.js';
import { TableroAgentesOverlay } from './offices/tablero/TableroAgentesOverlay.js';
import { ArchivadorModal } from './concepts/ArchivadorModal.js';
import { CICD_PHASES, CICD_STATIONS } from './concepts/cicd_line/cicd_data.js';
import { CampusNavigationManager } from './concepts/CampusNavigationManager.js';
import { CampusTopBarVariants } from './concepts/CampusTopBarVariants.js';

/**
 * ============================================================================
 * DEVMINUS · SOVEREIGN CYBER-FOUNDRY — INTERFAZ PROTAGONISTA & CONTROLES 3D
 * ============================================================================
 * - 10 Hangares (01 al 10) organizados en 4 Barrios + Torre DevMinus (sin número de hangar).
 * - Riel izquierdo delgado (56 px), lista desplegable completa sin truncar nombres,
 *   ficha contextual derecha, minimapa interactivo de 220 px y etiquetas 3D con LOD.
 */

const SECTOR_ICONS = {
  0: '🎛️',
  1: '📦',
  2: '🖥️',
  3: '⚙️',
  4: '🗄️',
  5: '🕸️',
  6: '🤖',
  7: '🧪',
  8: '🛡️',
  9: '🚀',
  10: '📊',
  11: '🎛️',
  12: '🗄️',
  tower: '🏙️'
};

class DubaiMegafactoryApp {
  constructor() {
    this.canvas = document.getElementById('cad-viewport');
    const rawUrlConcept = new URLSearchParams(window.location.search).get('concept');
    const urlConcept = rawUrlConcept === 'oficina_ai' ? 'oficina-ai' : rawUrlConcept;
    this.currentConceptId = urlConcept && CONCEPTS[urlConcept] ? urlConcept : 'concept4';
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

    this.currentViewOffsetX = 0;
    this.currentViewOffsetY = 0;

    this.flightStartPos = new THREE.Vector3().copy(this.conceptConfig.initialCamera);
    this.flightStartTarget = new THREE.Vector3().copy(this.conceptConfig.initialTarget);
    this.cameraTargetPos = new THREE.Vector3().copy(this.conceptConfig.initialCamera);
    this.controlsTargetPos = new THREE.Vector3().copy(this.conceptConfig.initialTarget);
    this.isFlying = false;
    this.flightElapsed = 0;
    this.flightDuration = 1.6;
    this.flightArcHeight = 0;
    this.flightLateralOffset = new THREE.Vector3();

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
    this.navigation = new CampusNavigationManager(this);
    this.topBarVariants = new CampusTopBarVariants(this);
    this.topBarVariants.init();
    document.getElementById('btn-open-tablero-top')?.addEventListener('click', (e) => {
      e.stopPropagation();
    });
    if (
      new URLSearchParams(window.location.search).get('panel') === 'tablero' ||
      this.tableroOverlay?.hasKnownHash()
    ) {
      this.openTableroAgentes();
    }
    window.addEventListener('hashchange', () => {
      if (this.tableroOverlay?.hasKnownHash() && !this.tableroOverlay.isOpen) {
        this.openTableroAgentes();
      }
    });
    this.animate();
  }

  formatStageNum(stage) {
    if (!stage || stage.isTower) {
      return '';
    }
    if (stage.codeNumber) {
      return stage.codeNumber;
    }
    if (stage.step === null || stage.step === undefined) {
      return '';
    }
    return String(stage.step).padStart(2, '0');
  }

  prefersReducedMotion() {
    return Boolean(this.reducedMotionQuery && this.reducedMotionQuery.matches);
  }

  cubicEaseInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  flyToView(targetPos, targetLookAt, isInterior = false) {
    this.followingHelicopter = false;
    this.controls.minDistance = this.conceptConfig?.isDepartmentOffice ? 2.2 : isInterior ? 8 : 20;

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

    // Distancia 3D entre origen y destino
    const dist = this.flightStartPos.distanceTo(this.cameraTargetPos);
    // Duración dinámica: 0.8 s en distancias cortas hasta 2.2 s de punta a punta del campus
    this.flightDuration = Math.min(2.2, Math.max(0.8, 0.8 + (dist / 2200) * 1.4));

    // Trayectoria en arco y evasión de colisión con la Torre DevMinus (770 m en 0, 0)
    const isCampus = !this.conceptConfig?.isDepartmentOffice;
    if (isCampus) {
      const baseArc = Math.min(180, (dist / 2000) * 160);

      const p0x = this.flightStartPos.x;
      const p0z = this.flightStartPos.z;
      const p1x = this.cameraTargetPos.x;
      const p1z = this.cameraTargetPos.z;
      const vx = p1x - p0x;
      const vz = p1z - p0z;
      const lenSq = vx * vx + vz * vz;

      let towerNear = false;
      let towerArcY = 0;
      this.flightLateralOffset.set(0, 0, 0);

      if (lenSq > 100) {
        const tProj = Math.min(1, Math.max(0, -(p0x * vx + p0z * vz) / lenSq));
        const nearX = p0x + tProj * vx;
        const nearZ = p0z + tProj * vz;
        const dTower = Math.hypot(nearX, nearZ);

        // Si la trayectoria cruza a menos de 220 m de la torre y la cámara no está ya por encima de 820 m
        if (dTower < 220 && Math.max(this.flightStartPos.y, this.cameraTargetPos.y) < 820) {
          towerNear = true;
          const midLinearY = (this.flightStartPos.y + this.cameraTargetPos.y) * 0.5;
          towerArcY = Math.max(0, 840 - midLinearY);

          // Arco lateral para bordear suavemente la torre por fuera
          const lenV = Math.sqrt(lenSq);
          let nx = -vz / lenV;
          let nz = vx / lenV;
          if (nearX * nx + nearZ * nz < 0) {
            nx = -nx;
            nz = -nz;
          }
          this.flightLateralOffset.set(nx * 150, 0, nz * 150);
        }
      }

      this.flightArcHeight = towerNear ? Math.max(baseArc, towerArcY) : baseArc;
    } else {
      this.flightArcHeight = 0;
      this.flightLateralOffset.set(0, 0, 0);
    }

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
      powerPreference: 'high-performance',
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
    this.isPanelModalOpen = false;
    this.pauseTimeout = null;

    const syncModalPauseState = () => {
      const anyOpen = Boolean(
        this.panelAgentesModal?.isOpen ||
        this.tableroOverlay?.isOpen ||
        this.archivadorModal?.isOpen
      );
      this.isPanelModalOpen = anyOpen;
      if (this.pauseTimeout) clearTimeout(this.pauseTimeout);
      this.isRenderPaused = anyOpen;
    };

    this.panelAgentesModal = new PanelAgentesModal({
      getQualityMode: () => this.qualityMode,
      onOpenStateChange: syncModalPauseState,
      onOpenProyectoRepos: () => this.openTableroAgentes('#proyecto/repos')
    });
    window.__panelAgentesModal = this.panelAgentesModal;

    this.tableroOverlay = new TableroAgentesOverlay({
      onOpenStateChange: syncModalPauseState,
      onOpenAgentSheet: (deptId, agentId) => {
        this.panelAgentesModal?.open({
          topTab: 'project',
          deptId,
          agentId,
          agentView: 'loops'
        });
      }
    });
    window.__tableroOverlay = this.tableroOverlay;

    this.archivadorModal = new ArchivadorModal({
      onNavigateTablero: (accion) => {
        this.openTableroAgentes(accion?.etiqueta ? `#puerta/${accion.etiqueta}` : '#proyecto/repos');
      }
    });
    window.__archivadorModal = this.archivadorModal;

    const pauseRender = () => {
      if (this.isPanelModalOpen) {
        this.isRenderPaused = true;
        return;
      }
      if (!this.isContextLost) {
        this.renderer.render(this.scene, this.camera);
      }
      this.isRenderPaused = true;
      if (this.pauseTimeout) clearTimeout(this.pauseTimeout);
      this.pauseTimeout = setTimeout(() => {
        if (!this.isPanelModalOpen) {
          this.isRenderPaused = false;
        }
      }, 3000);
    };

    const resumeRender = () => {
      if (this.pauseTimeout) clearTimeout(this.pauseTimeout);
      if (this.isPanelModalOpen) {
        this.isRenderPaused = true;
        return;
      }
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
    this.controls.zoomToCursor = true;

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

    window.__DEVMINUS_APP__ = this;
    window.__DEVMINUS_CONTROLS__ = this.controls;
    window.__DEVMINUS_CAMERA__ = this.camera;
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

    if (this.conceptConfig?.isDepartmentOffice) {
      // Dejar que la iluminación arquitectónica interior con sombras suaves gobierne la oficina
      this.ambientLight.intensity = 0.04;
      this.sunLight.intensity = 0.0;
      this.renderer.toneMappingExposure = 0.96;
    }

    if (this.builder && typeof this.builder.setTimeOfDay === 'function') {
      this.builder.setTimeOfDay(this.lightingPreset);
    }

    const useSkyBlue = Boolean(this.conceptConfig?.isDepartmentOffice);
    document.querySelectorAll('.time-preset-btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-time-preset') === this.lightingPreset;
      btn.classList.toggle('bg-[#42A9F2]', useSkyBlue && isMatch);
      btn.classList.toggle('text-[#08121E]', useSkyBlue && isMatch);
      btn.classList.toggle('border-[#42A9F2]', useSkyBlue && isMatch);
      btn.classList.toggle('bg-amber-500/25', !useSkyBlue && isMatch);
      btn.classList.toggle('text-amber-100', !useSkyBlue && isMatch);
      btn.classList.toggle('border-amber-400/50', !useSkyBlue && isMatch);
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

    if (this.controls) {
      this.controls.zoomToCursor = !this.conceptConfig?.isDepartmentOffice;
    }
    this.updateTowerElevatorScrubberUI();

    // Sincronizar URL en la barra de direcciones para todas las escenas (concept3, concept4, oficina-ai)
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('concept', conceptId);
      window.history.replaceState({}, '', url.toString());
    } catch (_e) {
      // Ignorar si el entorno restringe replaceState
    }

    if (this.conceptRootGroup) {
      this.scene.remove(this.conceptRootGroup);
      this.disposeConceptGroup(this.conceptRootGroup);
    }
    this.conceptRootGroup = new THREE.Group();
    this.scene.add(this.conceptRootGroup);

    this.clock = new THREE.Clock();
    this.builder = new this.conceptConfig.BuilderClass(this.conceptRootGroup, this.stages);
    this.builder.activeCamera = this.camera;
    this.builder.maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.builder.buildAll();
    if (typeof this.builder.setTimeOfDay === 'function') {
      this.builder.setTimeOfDay(this.lightingPreset);
    }

    this.renderer.shadowMap.needsUpdate = true;

    const isOffice = Boolean(this.conceptConfig.isDepartmentOffice);
    document.body.classList.toggle('mode-oficina-ai', isOffice);
    this.hoveredOfficeAgentId = null;
    this.isOfficeFlowExpanded = false;
    if (this.controls) {
      this.controls.minDistance = isOffice ? 2.2 : 15;
      this.controls.maxDistance = isOffice ? 55 : 5200;
    }

    if (isOffice) {
      this.applyAtmospherePreset(this.conceptConfig.presetAtmosphere || 'sunset');
    }

    const officeBar = document.getElementById('office-command-bar');
    if (officeBar) officeBar.classList.toggle('hidden', !isOffice);
    const officeCollapsible = document.getElementById('office-command-collapsible');
    if (officeCollapsible) officeCollapsible.classList.add('hidden');
    const collapseLbl = document.getElementById('collapse-office-bar-label');
    if (collapseLbl) collapseLbl.textContent = '▸ Desplegar';

    const officeTagsLayer = document.getElementById('office-person-tags-layer');
    if (officeTagsLayer) {
      officeTagsLayer.classList.toggle('hidden', !isOffice);
      officeTagsLayer.innerHTML = '';
    }
    this._officeTagNodes = new Map();
    this._lastOfficeFlowKey = '';
    const officeFlowAcc = document.getElementById('office-flow-accordion');
    if (officeFlowAcc) officeFlowAcc.open = false;
    const officeFlowPanel = document.getElementById('office-flow-panel');
    if (officeFlowPanel) {
      officeFlowPanel.classList.toggle('hidden', !isOffice);
      officeFlowPanel.classList.toggle('flex', isOffice);
    }
    if (isOffice && typeof this.builder?.getWorkflowSnapshot === 'function') {
      const { steps17, snapshot } = this.builder.getWorkflowSnapshot();
      const stepTextEl = document.getElementById('office-flow-step-text');
      const curSteps = snapshot?.curSteps || [];
      const totalSteps = steps17?.length || (this.conceptConfig?.officeData?.orchestrationSteps || []).length || 12;
      if (stepTextEl) {
        if (curSteps.length > 1) {
          stepTextEl.textContent = `Pasos ${curSteps[0].num}–${curSteps[curSteps.length - 1].num} de ${totalSteps} · ${curSteps[0].wave}`;
        } else if (curSteps[0]) {
          const st = curSteps[0];
          stepTextEl.textContent = `Paso ${st.num} de ${totalSteps} · ${st.label} · ${st.actorLabel}`;
        }
      }
    }
    const ctxCard = document.getElementById('context-card');
    if (ctxCard) ctxCard.style.top = '';
    const bottomHeliBar = document.getElementById('bottom-action-bar');
    if (bottomHeliBar) bottomHeliBar.classList.toggle('hidden', isOffice || conceptId === 'linea-cicd');
    const minimapWidget = document.getElementById('minimap-widget');
    if (minimapWidget) minimapWidget.classList.toggle('hidden', isOffice || conceptId === 'linea-cicd');
    const sectorRail = document.getElementById('sector-rail-wrapper');
    if (sectorRail) sectorRail.classList.toggle('hidden', isOffice || conceptId === 'linea-cicd');
    const hoverTooltip = document.getElementById('office-hover-tooltip');
    if (hoverTooltip) hoverTooltip.classList.add('hidden');

    // Ocultar botones exclusivos de ciudad cuando estamos en una oficina departamental o línea CI/CD
    ['btn-toggle-xray', 'btn-toggle-labels', 'btn-toggle-xray-more', 'btn-toggle-labels-more'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', isOffice || conceptId === 'linea-cicd');
    });

    const frontendDesignSelector = document.getElementById('frontend-design-selector');
    if (frontendDesignSelector) {
      const isFrontend = conceptId === 'oficina-frontend';
      frontendDesignSelector.classList.toggle('hidden', !isFrontend);
      frontendDesignSelector.classList.toggle('inline-flex', isFrontend);
      if (isFrontend) {
        const currentDiseno = new URLSearchParams(window.location.search).get('diseno') || 'lujo';
        frontendDesignSelector.querySelectorAll('.frontend-design-btn').forEach((btn) => {
          const d = btn.getAttribute('data-frontend-design');
          const active = d === currentDiseno;
          btn.classList.toggle('bg-amber-500/25', active);
          btn.classList.toggle('text-amber-100', active);
          btn.classList.toggle('border-amber-400/50', active);
          btn.classList.toggle('text-slate-300', !active);
          btn.classList.toggle('border-transparent', !active);
        });
      }
    }

    const backendDesignSelector = document.getElementById('backend-design-selector');
    if (backendDesignSelector) {
      const isBackend = conceptId === 'oficina-backend';
      backendDesignSelector.classList.toggle('hidden', !isBackend);
      backendDesignSelector.classList.toggle('inline-flex', isBackend);
      if (isBackend) {
        const currentDiseno = new URLSearchParams(window.location.search).get('diseno') || 'devminus';
        backendDesignSelector.querySelectorAll('.backend-design-btn').forEach((btn) => {
          const d = btn.getAttribute('data-backend-design');
          const active = d === currentDiseno;
          btn.classList.toggle('bg-amber-500/25', active);
          btn.classList.toggle('text-amber-100', active);
          btn.classList.toggle('border-amber-400/50', active);
          btn.classList.toggle('text-slate-300', !active);
          btn.classList.toggle('border-transparent', !active);
        });
      }
    }

    const backendLetreroSelector = document.getElementById('backend-letrero-selector');
    if (backendLetreroSelector) {
      const isBackend = conceptId === 'oficina-backend';
      backendLetreroSelector.classList.toggle('hidden', !isBackend);
      backendLetreroSelector.classList.toggle('inline-flex', isBackend);
      if (isBackend) {
        const currentLetrero = new URLSearchParams(window.location.search).get('letrero') || 'none';
        backendLetreroSelector.querySelectorAll('.backend-letrero-btn').forEach((btn) => {
          const l = btn.getAttribute('data-backend-letrero');
          const active = l === currentLetrero;
          btn.classList.toggle('bg-amber-500/25', active);
          btn.classList.toggle('text-amber-100', active);
          btn.classList.toggle('border-amber-400/50', active);
          btn.classList.toggle('text-slate-300', !active);
          btn.classList.toggle('border-transparent', !active);
        });
      }
    }
    const ciberseguridadDesignSelector = document.getElementById('ciberseguridad-design-selector');
    if (ciberseguridadDesignSelector) {
      const isSeguridad = conceptId === 'oficina-ciberseguridad';
      ciberseguridadDesignSelector.classList.toggle('hidden', !isSeguridad);
      ciberseguridadDesignSelector.classList.toggle('inline-flex', isSeguridad);
      if (isSeguridad) {
        const rawDiseno = new URLSearchParams(window.location.search).get('diseno');
        const activeDiseno = rawDiseno === 'manana' ? 'manana' : 'travertino';
        ciberseguridadDesignSelector.querySelectorAll('.ciberseguridad-design-btn').forEach((btn) => {
          const d = btn.getAttribute('data-ciberseguridad-design');
          const active = d === activeDiseno;
          btn.classList.toggle('bg-red-500/25', active);
          btn.classList.toggle('text-red-100', active);
          btn.classList.toggle('border-red-400/50', active);
          btn.classList.toggle('text-slate-300', !active);
          btn.classList.toggle('border-transparent', !active);
        });
      }
    }

    const cicdControlsBar = document.getElementById('cicd-controls-bar');
    if (cicdControlsBar) {
      const showCicdControls = conceptId === 'linea-cicd' || conceptId === 'concept4';
      cicdControlsBar.classList.toggle('hidden', !showCicdControls);
      cicdControlsBar.classList.toggle('inline-flex', showCicdControls);
    }
    const cicdNeighborsBtn = document.getElementById('btn-toggle-cicd-neighbors');
    const cicdNeighborsSep = document.getElementById('cicd-neighbors-sep');
    if (cicdNeighborsBtn) {
      cicdNeighborsBtn.classList.toggle('hidden', conceptId !== 'linea-cicd');
    }
    if (cicdNeighborsSep) {
      cicdNeighborsSep.classList.toggle('hidden', conceptId !== 'linea-cicd');
    }

    document.querySelectorAll('.view-option-btn').forEach((btn) => {
      const isC4Only = btn.classList.contains('c4-view-option-btn');
      btn.classList.toggle('hidden', isOffice || (isC4Only && conceptId !== 'concept4'));
    });
    document.querySelectorAll('.office-view-option-btn').forEach((btn) => {
      btn.classList.toggle('hidden', !isOffice);
    });

    const viewLbl = document.getElementById('current-view-label');
    if (viewLbl) {
      viewLbl.textContent = isOffice
        ? (this.conceptConfig.title || 'Oficina 3D')
        : conceptId === 'linea-cicd'
          ? 'Línea CI/CD'
          : conceptId === 'concept4'
            ? 'Concepto 4'
            : conceptId === 'concept3'
              ? 'Concepto 3'
              : conceptId === 'concept2'
                ? 'Concepto 2'
                : conceptId === 'concept1'
                  ? 'Concepto 1'
                  : 'General';
    }

    const alcance = this.conceptConfig?.officeData?.id || 'oficina-ai';
    const topTableroBtn = document.getElementById('btn-open-tablero-top');
    if (topTableroBtn) {
      topTableroBtn.href = `http://localhost:5174/?alcance=${alcance}&route=inicio`;
    }
    const dockTableroBtn = document.getElementById('btn-open-tablero');
    if (dockTableroBtn) {
      dockTableroBtn.href = `http://localhost:5174/?alcance=${alcance}&route=inicio`;
    }

    if (!isOffice && conceptId !== 'linea-cicd') {
      this.initLabelsAndHUD();
    }
    const labelsContainer = document.getElementById('floating-labels-container');
    if (labelsContainer) {
      labelsContainer.style.display = !isOffice && conceptId !== 'linea-cicd' && !this.cinematicMode && this.showLabels ? 'block' : 'none';
    }
    if (!isOffice && conceptId !== 'linea-cicd') {
      this.buildMinimapPoints();
    }
    this.syncOfficeCommandHUD();
    this.topBarVariants?.onConceptLoaded?.(conceptId);

    if (isInitialLoad) {
      this.camera.position.copy(this.conceptConfig.initialCamera);
      this.controls.target.copy(this.conceptConfig.initialTarget);
      this.controls.update();
    } else {
      this.resetOverview();
    }

    document.querySelectorAll('.concept-switch-btn').forEach((btn) => {
      const isActive = btn.getAttribute('data-concept-switch') === conceptId;
      btn.classList.toggle('bg-white/15', isActive);
    });
  }

  /**
   * Construye los puntos interactivos en el minimapa SVG (220 px en la esquina inferior derecha)
   */
  buildMinimapPoints() {
    const layer = document.getElementById('minimap-points-layer');
    if (!layer) return;
    layer.innerHTML = '';

    const isC4 = this.currentConceptId === 'concept4';
    const scale4 = 0.068;
    const originMapX = isC4 ? 98 : 110;
    const originMapY = isC4 ? 68 : 112;
    const mapScale = isC4 ? scale4 : 0.125;
    const toMapX = (x) => Math.round((originMapX + x * mapScale) * 10) / 10;
    const toMapY = (z) => Math.round((originMapY + z * mapScale) * 10) / 10;

    const bgC3 = document.getElementById('minimap-bg-concept3');
    const bgC4 = document.getElementById('minimap-bg-concept4');
    if (bgC3) bgC3.classList.toggle('hidden', isC4);
    if (bgC4) {
      bgC4.classList.toggle('hidden', !isC4);
      if (isC4) {
        const toX4 = (x) => (originMapX + x * scale4).toFixed(1);
        const toY4 = (z) => (originMapY + z * scale4).toFixed(1);
        bgC4.innerHTML = `
          <!-- Plaza circular (0,0) radio 165m -->
          <circle cx="${toX4(0)}" cy="${toY4(0)}" r="${(165 * scale4).toFixed(1)}" fill="rgba(75,141,255,0.12)" stroke="#4b8dff" stroke-width="1.2" />
          <!-- Gran bulevar central continuo -->
          <line x1="${toX4(0)}" y1="${toY4(0)}" x2="${toX4(0)}" y2="${toY4(1040)}" stroke="rgba(75,141,255,0.55)" stroke-width="2.0" />
          <!-- Parqueaderos frontales (±235, +935) -->
          <rect x="${toX4(-340)}" y="${toY4(870)}" width="${(210 * scale4).toFixed(1)}" height="${(130 * scale4).toFixed(1)}" rx="1.5" fill="rgba(148,163,184,0.18)" stroke="rgba(148,163,184,0.45)" stroke-width="0.8" />
          <rect x="${toX4(130)}" y="${toY4(870)}" width="${(210 * scale4).toFixed(1)}" height="${(130 * scale4).toFixed(1)}" rx="1.5" fill="rgba(148,163,184,0.18)" stroke="rgba(148,163,184,0.45)" stroke-width="0.8" />
          <!-- Franja verde Oeste (-601.60 m) continua (Z=-420..860) -->
          <line x1="${toX4(-601.6)}" y1="${toY4(-420)}" x2="${toX4(-601.6)}" y2="${toY4(860)}" stroke="#22c55e" stroke-width="2.2" stroke-opacity="0.72" />
          <!-- Franja de árboles Este (+740 m) continua (Z=-40..420) -->
          <line x1="${toX4(740)}" y1="${toY4(-40)}" x2="${toX4(740)}" y2="${toY4(420)}" stroke="#22c55e" stroke-width="2.2" stroke-opacity="0.72" />
          <!-- Línea de Producción CI/CD (X=540, Z=-220..+620, retorno X=440) -->
          <rect x="${toX4(420)}" y="${toY4(-220)}" width="${(240 * scale4).toFixed(1)}" height="${(840 * scale4).toFixed(1)}" rx="2" fill="rgba(0,210,255,0.14)" stroke="#00d2ff" stroke-width="1.0" />
          <line x1="${toX4(540)}" y1="${toY4(-220)}" x2="${toX4(540)}" y2="${toY4(620)}" stroke="#00d2ff" stroke-width="1.8" />
          <line x1="${toX4(440)}" y1="${toY4(-220)}" x2="${toX4(440)}" y2="${toY4(540)}" stroke="#ef4444" stroke-width="1.1" stroke-dasharray="2 1" />
          <!-- Campus Frameworks de IA (+820..+1180, -40..+400) con calle central x=1000 -->
          <rect x="${toX4(820)}" y="${toY4(-40)}" width="${(360 * scale4).toFixed(1)}" height="${(440 * scale4).toFixed(1)}" rx="2" fill="rgba(142,124,195,0.18)" stroke="#8e7cc3" stroke-width="1.0" />
          <line x1="${toX4(1000)}" y1="${toY4(40)}" x2="${toX4(1000)}" y2="${toY4(400)}" stroke="rgba(142,124,195,0.6)" stroke-width="1.4" stroke-dasharray="2 2" />
          <!-- Entrada DEVMINUS + Portales (+785) -->
          <rect x="${(originMapX - 11).toFixed(1)}" y="${toY4(785)}" width="22" height="3.5" rx="1.5" fill="rgba(75,141,255,0.85)" />
        `;
      }
    }

    // Indicador del Robot Gigante IA (en Concept 4 junto a 04 Arnés en la izquierda: -370, -265)
    const rx = toMapX(isC4 ? -370 : 330);
    const ry = toMapY(isC4 ? -265 : -400);
    const robotGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    robotGroup.setAttribute('class', 'cursor-pointer');
    robotGroup.innerHTML = isC4
      ? `
      <line x1="${rx}" y1="${ry}" x2="${toMapX(-443.2)}" y2="${toMapY(-90)}" stroke="#7c5cbf" stroke-width="1.3" stroke-dasharray="2 2" />
      <circle cx="${rx}" cy="${ry}" r="6.0" fill="rgba(124, 92, 191, 0.25)" stroke="#7c5cbf" stroke-width="1.2" />
      <circle cx="${rx}" cy="${ry}" r="3.2" fill="#181c24" stroke="#7c5cbf" stroke-width="1.3" />
    `
      : `
      <line x1="${rx}" y1="${ry}" x2="${toMapX(430)}" y2="${toMapY(-560)}" stroke="#7c3aed" stroke-width="1.5" stroke-dasharray="2 2" />
      <circle cx="${rx}" cy="${ry}" r="6.5" fill="rgba(124, 58, 237, 0.2)" stroke="#7c3aed" stroke-width="1.2" />
      <circle cx="${rx}" cy="${ry}" r="3.6" fill="#181c24" stroke="#7c3aed" stroke-width="1.4" />
      <circle cx="${rx}" cy="${ry}" r="1.6" fill="#F26B21" />
    `;
    robotGroup.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectStage('bodega-harness', false);
    });
    layer.appendChild(robotGroup);

    // Puntos de los 10 hangares + Torre DevMinus + Edificio Binance
    this.stages.forEach((stage) => {
      const cx = Math.max(18, Math.min(202, toMapX(stage.position.x)));
      const cy = Math.max(14, Math.min(206, toMapY(stage.position.z)));
      const isTower = Boolean(stage.isTower || stage.id === 'rascacielos-corporativo');
      const isPartnerTower = Boolean(stage.isPartnerTower);
      const r = isPartnerTower ? 6.2 : isTower ? 7.5 : 5.6;
      const numBadge = isPartnerTower ? (stage.codeNumber || 'BN') : isTower ? 'DM' : this.formatStageNum(stage);
      const shortLbl = isPartnerTower
        ? (stage.signTitle || 'BINANCE')
        : isTower
          ? 'TORRE DEVMINUS'
          : (stage.displayName || stage.name || '').length > 12
            ? (stage.displayName || stage.name || '').slice(0, 11) + '.'
            : (stage.displayName || stage.name || '');

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('id', `mm-point-${stage.id}`);
      g.setAttribute('data-stage-id', stage.id);
      g.setAttribute('class', 'minimap-point cursor-pointer transition-transform');

      const labelOffsetY = cy < 55 ? cy + r + 8 : cy - r - 3.5;
      const titleStr = isPartnerTower
        ? stage.displayName
        : isTower
          ? 'Torre DevMinus'
          : `${numBadge}. ${stage.displayName}`;

      g.innerHTML = `
        <title>${titleStr}</title>
        <circle class="mm-halo" cx="${cx}" cy="${cy}" r="${r + 3.2}" fill="${stage.color}" fill-opacity="0.22" />
        <circle class="mm-dot" cx="${cx}" cy="${cy}" r="${r}" fill="${stage.color}" stroke="#090d18" stroke-width="1.4" />
        <text
          x="${cx}"
          y="${cy + 2.3}"
          text-anchor="middle"
          fill="#090d18"
          font-family="IBM Plex Mono, monospace"
          font-size="6.4"
          font-weight="700"
          pointer-events="none"
        >${numBadge}</text>
        <text
          x="${cx}"
          y="${labelOffsetY}"
          text-anchor="middle"
          fill="#e2e8f0"
          font-family="IBM Plex Sans, sans-serif"
          font-size="5.8"
          font-weight="600"
          pointer-events="none"
          opacity="0.88"
        >${shortLbl}</text>
      `;

      g.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectStage(stage.id, false);
      });

      layer.appendChild(g);
    });

    // Puntos interactivos de las 18 estaciones de la Línea CI/CD en Concept 4
    if (isC4 && Array.isArray(CICD_STATIONS)) {
      CICD_STATIONS.forEach((st) => {
        const sx = toMapX(540);
        const sy = toMapY(st.z);
        const sg = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        sg.setAttribute('class', 'minimap-station-point cursor-pointer transition-transform');
        sg.setAttribute('data-station-num', st.number);
        sg.innerHTML = `
          <title>Estación ${st.number}: ${st.name} (${st.phase})</title>
          <circle cx="${sx}" cy="${sy}" r="2.8" fill="#00d2ff" stroke="#0b121e" stroke-width="0.8" />
          <circle cx="${sx}" cy="${sy}" r="1.4" fill="#ffffff" />
        `;
        sg.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.navigation) {
            this.navigation.selectCicdStation(st.number, false);
          }
        });
        layer.appendChild(sg);
      });
    }
  }

  /**
   * Actualiza en tiempo real el cono de dirección y posición de la cámara en el minimapa
   */
  updateMinimapCameraIndicator() {
    const cone = document.getElementById('minimap-camera-cone');
    if (!cone) return;

    const isC4 = this.currentConceptId === 'concept4';
    const mapScale = isC4 ? 0.068 : 0.125;
    const originMapX = isC4 ? 98 : 110;
    const originMapY = isC4 ? 68 : 112;
    const u = Math.max(12, Math.min(208, originMapX + this.camera.position.x * mapScale));
    const v = Math.max(12, Math.min(212, originMapY + this.camera.position.z * mapScale));

    const dx = this.controls.target.x - this.camera.position.x;
    const dz = this.controls.target.z - this.camera.position.z;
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
      'tower-agents': 'Torre · Pisos y agentes',
      helipad: 'Helipuerto',
      plaza: 'Plaza',
      'harness-robot': '06 Arnés y robot',
      binance: 'Edificio Binance',
      anthropic: 'Anthropic (Claude)',
      openai: 'OpenAI (ChatGPT)',
      memoria: 'Memoria',
      evals: 'Evals',
      rag: 'RAG',
      'cicd-line': '05 Línea CI/CD',
      topdown: 'Desde arriba'
    };

    const lbl = document.getElementById('current-view-label');
    if (lbl && labelMap[preset]) {
      lbl.textContent = labelMap[preset];
    }

    const isC4 = this.currentConceptId === 'concept4';

    if (preset === 'general') {
      this.closeContextCard();
      this.flyToView(
        this.conceptConfig.initialCamera,
        this.conceptConfig.initialTarget,
        false
      );
    } else if (preset === 'tower') {
      if (isC4) {
        this.closeContextCard();
        this.flyToView(
          new THREE.Vector3(220, 315, 850),
          new THREE.Vector3(0, 310, 0),
          false
        );
      } else {
        this.selectStage('rascacielos-corporativo', false);
      }
    } else if (preset === 'tower-agents') {
      this.closeContextCard();
      this.flyToView(
        isC4 ? new THREE.Vector3(42, 165, 235) : new THREE.Vector3(45, 195, -310),
        isC4 ? new THREE.Vector3(0, 175, 0) : new THREE.Vector3(0, 195, -560),
        false
      );
    } else if (preset === 'helipad') {
      this.closeContextCard();
      if (isC4) {
        this.flyToView(
          new THREE.Vector3(0, 565, 190),
          new THREE.Vector3(0, 548, 84),
          false
        );
      } else {
        this.flyToView(
          new THREE.Vector3(0, 562, -425),
          new THREE.Vector3(0, 547, -526),
          false
        );
      }
    } else if (preset === 'plaza') {
      this.closeContextCard();
      if (isC4) {
        this.flyToView(
          new THREE.Vector3(0, 145, 360),
          new THREE.Vector3(0, 12, 0),
          false
        );
      } else {
        this.flyToView(
          new THREE.Vector3(0, 145, 520),
          new THREE.Vector3(0, 12, -30),
          false
        );
      }
    } else if (preset === 'harness-robot') {
      this.selectStage('bodega-harness', false);
    } else if (preset === 'binance') {
      this.selectStage('edificio-binance', false);
    } else if (preset === 'anthropic') {
      this.selectStage('edificio-anthropic', false);
    } else if (preset === 'openai') {
      this.selectStage('edificio-openai', false);
    } else if (preset === 'memoria') {
      this.selectStage('hangar-memoria', false);
    } else if (preset === 'evals') {
      this.selectStage('hangar-evals', false);
    } else if (preset === 'rag') {
      this.selectStage('hangar-rag', false);
    } else if (preset === 'cicd-line') {
      this.selectStage('linea-cicd-campus', false);
    } else if (preset === 'topdown') {
      this.closeContextCard();
      if (isC4) {
        this.flyToView(
          new THREE.Vector3(80, 2900, 320),
          new THREE.Vector3(80, 0, 300),
          false
        );
      } else {
        this.flyToView(
          new THREE.Vector3(0, 2050, -75),
          new THREE.Vector3(0, 0, -80),
          false
        );
      }
    }
  }

  /**
   * Navegación precisa a cualquiera de los 13 departamentos de la Torre DevMinus (P1 a P140)
   * La altura media (yMid) se calcula dinámicamente desde los 140 pisos reales de la Torre (floorsMeta).
   */
  flyToTowerDepartment(deptId) {
    if (!deptId) return;
    if (this.currentConceptId !== 'concept4') {
      this.loadConcept('concept4', false);
    }
    const dept = TORRE_DEPARTMENTS_META_4.find((d) => d.id === deptId || d.deptIndex === deptId);
    if (!dept) return;

    this.closeContextCard();
    this.activeTowerDeptId = dept.id;

    // Altura media del departamento para el punto de giro (controls.target)
    const targetY = Math.max(10, dept.yMid);
    const targetLookAt = new THREE.Vector3(0, targetY, 0);

    // Cámara frente al departamento en la cara Sur (+Z) con ángulo arquitectónico a 45 m en X
    // Distancia adaptada para encuadrar la altura completa del departamento
    const camDist = Math.max(175, Math.min(275, dept.height * 1.5 + 145));
    const camY = Math.max(18, targetY + 6);
    const cameraPos = new THREE.Vector3(45, camY, camDist);

    this.flyToView(cameraPos, targetLookAt, false);

    const lbl = document.getElementById('current-view-label');
    if (lbl) {
      lbl.textContent = `Torre · ${dept.pisos}`;
    }

    this.updateTowerElevatorScrubberUI(dept);
  }

  stepTowerDepartment(direction) {
    const currentY = this.controls?.target ? this.controls.target.y : 260;
    let closestIdx = 0;
    let minDist = Infinity;
    TORRE_DEPARTMENTS_META_4.forEach((d, idx) => {
      const dist = Math.abs(d.yMid - currentY);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });

    const nextIdx = Math.max(0, Math.min(TORRE_DEPARTMENTS_META_4.length - 1, closestIdx + direction));
    this.flyToTowerDepartment(TORRE_DEPARTMENTS_META_4[nextIdx].id);
  }

  getTowerDeptAtHeight(heightY) {
    for (let i = TORRE_DEPARTMENTS_META_4.length - 1; i >= 0; i--) {
      const d = TORRE_DEPARTMENTS_META_4[i];
      if (heightY >= d.yBottom) return d;
    }
    return TORRE_DEPARTMENTS_META_4[0];
  }

  initTowerElevatorScrubber() {
    const scrubberEl = document.getElementById('tower-elevator-scrubber');
    const trackEl = document.getElementById('tower-scrubber-track');
    const ticksContainer = document.getElementById('tower-scrubber-ticks');
    const thumbEl = document.getElementById('tower-scrubber-thumb');
    const badgeEl = document.getElementById('tower-scrubber-badge');
    const badgeText = document.getElementById('tower-scrubber-badge-text');
    const badgeDot = document.getElementById('tower-scrubber-badge-dot');

    if (!scrubberEl || !trackEl || !ticksContainer) return;

    // Generar marcas clicables para los 13 departamentos sobre la pista de 590 m
    ticksContainer.innerHTML = TORRE_DEPARTMENTS_META_4.map((d) => {
      const pct = Math.max(2, Math.min(98, (d.yMid / 590) * 100));
      return `
        <button
          type="button"
          data-tower-scrubber-dept="${d.id}"
          class="tower-scrubber-tick absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center hover:scale-125 transition-transform group"
          style="bottom: ${pct}%;"
          title="${d.pisos} · ${d.nombre} (${Math.round(d.yMid)} m)"
        >
          <span class="w-2 h-2 rounded-full ring-1 ring-white/40 group-hover:ring-white transition-all" style="background-color: ${d.color}; box-shadow: 0 0 6px ${d.color};"></span>
        </button>
      `;
    }).join('');

    ticksContainer.querySelectorAll('.tower-scrubber-tick').forEach((tick) => {
      tick.addEventListener('click', (e) => {
        e.stopPropagation();
        const deptId = tick.getAttribute('data-tower-scrubber-dept');
        if (deptId) {
          this.flyToTowerDepartment(deptId);
        }
      });
    });

    // Arrastre vertical: sube y baja cámara y target juntos sin rotación
    let isDragging = false;

    const updateHeightFromPointer = (clientY) => {
      const rect = trackEl.getBoundingClientRect();
      const clampedY = Math.max(rect.top, Math.min(rect.bottom, clientY));
      const ratio = 1 - (clampedY - rect.top) / rect.height;
      const targetY = ratio * 590;

      const deltaY = targetY - this.controls.target.y;
      this.controls.target.y = Math.max(0, targetY);
      this.camera.position.y = Math.max(1.5, this.camera.position.y + deltaY);
      this.controls.update();

      const currentDept = this.getTowerDeptAtHeight(targetY);
      if (badgeEl && badgeText && currentDept) {
        badgeEl.classList.remove('hidden');
        badgeText.textContent = `${currentDept.pisos} · ${currentDept.nombre} (${Math.round(targetY)} m)`;
        if (badgeDot) badgeDot.style.backgroundColor = currentDept.color;
      }
      if (thumbEl) {
        thumbEl.style.bottom = `${ratio * 100}%`;
      }
    };

    trackEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      isDragging = true;
      trackEl.setPointerCapture?.(e.pointerId);
      updateHeightFromPointer(e.clientY);
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      updateHeightFromPointer(e.clientY);
    });

    const stopDragging = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (e?.pointerId && trackEl.hasPointerCapture?.(e.pointerId)) {
        trackEl.releasePointerCapture(e.pointerId);
      }
      if (badgeEl) {
        setTimeout(() => badgeEl.classList.add('hidden'), 1400);
      }
    };

    window.addEventListener('pointerup', stopDragging);
    window.addEventListener('pointercancel', stopDragging);
  }

  updateTowerElevatorScrubberUI(activeDept = null) {
    const scrubberEl = document.getElementById('tower-elevator-scrubber');
    if (!scrubberEl) return;

    const isVisible =
      this.currentConceptId === 'concept4' &&
      !this.conceptConfig?.isDepartmentOffice &&
      !this.cinematicMode;

    scrubberEl.classList.toggle('hidden', !isVisible);
    scrubberEl.classList.toggle('flex', isVisible);
    if (!isVisible) return;

    const currentTargetY = this.controls?.target ? this.controls.target.y : 260;
    const pct = Math.max(0, Math.min(100, (currentTargetY / 590) * 100));

    const thumbEl = document.getElementById('tower-scrubber-thumb');
    if (thumbEl) {
      thumbEl.style.bottom = `${pct}%`;
    }

    const dept = activeDept || this.getTowerDeptAtHeight(currentTargetY);
    const badgeText = document.getElementById('tower-scrubber-badge-text');
    const badgeDot = document.getElementById('tower-scrubber-badge-dot');
    if (badgeText && dept) {
      badgeText.textContent = `${dept.pisos} · ${dept.nombre} (${Math.round(currentTargetY)} m)`;
      if (badgeDot) badgeDot.style.backgroundColor = dept.color;
    }
  }

  /**
   * 2. Construye el riel delgado de 56 px, la lista desplegable completa (sin truncar nombres)
   *    y las etiquetas 3D flotantes (01..10 + Torre DevMinus sin número de hangar)
   */
  initLabelsAndHUD() {
    const railIcons = document.getElementById('sector-rail-icons');
    const navList = document.getElementById('warehouse-nav-list');
    const labelsContainer = document.getElementById('floating-labels-container');
    const isOffice = Boolean(this.conceptConfig?.isDepartmentOffice);

    if (railIcons) railIcons.innerHTML = '';
    if (navList) navList.innerHTML = '';
    if (labelsContainer) labelsContainer.innerHTML = '';
    this.floatingLabels = [];

    // Encabezados del panel lateral según escena (ciudad vs oficina)
    const drawerTitle = document.getElementById('drawer-header-title');
    const drawerSub = document.getElementById('drawer-header-subtitle');
    const legendCity = document.getElementById('drawer-legend-city');
    const legendOffice = document.getElementById('drawer-legend-office');
    const mobileLabel = document.getElementById('mobile-sectors-label');
    const mobileCount = document.getElementById('mobile-sectors-count');

    if (drawerTitle) {
      drawerTitle.textContent = isOffice ? 'Agentes del Departamento' : 'Sectores del Distrito';
    }
    if (drawerSub) {
      const officeName = this.currentConcept?.officeData?.name || 'AI Engineering y LLMOps';
      drawerSub.textContent = isOffice
        ? `${officeName} · Clic en un agente para ver su puesto y tarea`
        : '01 a 10 + Sede Central · Clic para viajar';
    }
    legendCity?.classList.toggle('hidden', isOffice);
    legendCity?.classList.toggle('flex', !isOffice);
    legendOffice?.classList.toggle('hidden', !isOffice);
    legendOffice?.classList.toggle('flex', isOffice);
    if (mobileLabel) mobileLabel.textContent = isOffice ? 'Agentes' : 'Sectores';
    if (mobileCount) mobileCount.textContent = String(this.stages.length);

    this.stages.forEach((stage) => {
      const isTower = Boolean(stage.isTower || stage.id === 'rascacielos-corporativo');
      const isPartnerTower = Boolean(stage.isPartnerTower);
      const isOfficeAgent = Boolean(stage.isOfficeAgent);
      const isOfficeZone = Boolean(stage.isOfficeZone);
      const icon = isTower
        ? SECTOR_ICONS.tower
        : stage.codeNumber === 'ME'
          ? '🧠'
          : stage.codeNumber === 'EV'
            ? '📏'
            : stage.codeNumber === 'RG'
              ? '🔎'
              : stage.codeNumber === 'AR'
                ? '🗄️'
                : SECTOR_ICONS[stage.step] || '🏢';
      const numStr = this.formatStageNum(stage);
      const railBadge = isOffice
        ? isTower
          ? '★'
          : isOfficeZone
            ? 'GM'
            : numStr
        : isPartnerTower
          ? stage.codeNumber || 'BN'
          : isTower
            ? 'DM'
            : numStr;
      const cleanName = stage.displayName || stage.name;
      const signTitle = (stage.signTitle || cleanName).toUpperCase();

      const liveStatus =
        isOffice && typeof this.builder?.getAgentLiveStatus === 'function'
          ? this.builder.getAgentLiveStatus(stage.id)
          : { state: 'working', label: 'Trabajando', dotColor: '#22c55e' };

      // A. Botón en el riel delgado de 56 px
      if (railIcons) {
        const railBtn = document.createElement('button');
        railBtn.id = `rail-btn-${stage.id}`;
        railBtn.className =
          'rail-sector-btn w-11 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/15 transition flex flex-col items-center justify-center gap-0.5 shrink-0 relative';
        railBtn.style.borderLeft = `3px solid ${stage.color}`;
        railBtn.title = isOffice
          ? `${stage.chipLabel || cleanName} — ${stage.currentTask || stage.pipelineRole}`
          : isTower
            ? `${cleanName} — ${stage.pipelineRole}`
            : `${numStr} · ${cleanName} — ${stage.pipelineRole}`;

        if (isOffice) {
          const shortCode = isTower
            ? 'OR'
            : isOfficeZone
              ? 'GM'
              : (cleanName || '').slice(0, 2).toUpperCase();
          railBtn.innerHTML = `
            <span id="rail-dot-${stage.id}" class="w-2 h-2 rounded-full" style="background-color:${liveStatus.dotColor}; box-shadow:0 0 6px ${liveStatus.dotColor}"></span>
            <span class="font-mono text-[10px] font-bold leading-tight text-slate-100">${shortCode}</span>
            <span class="font-mono text-[9px] leading-none" style="color:${stage.color}">${railBadge}</span>
          `;
          railBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectStage(stage.id, false);
          });
        } else {
          railBtn.innerHTML = `
            <span class="text-sm leading-none">${icon}</span>
            <span class="font-mono text-[10px] font-bold leading-tight" style="color:${stage.color}">${railBadge}</span>
          `;
          railBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.setSectorDrawerOpen(true);
          });
        }
        railIcons.appendChild(railBtn);
      }

      // B. Ítem en la lista desplegable completa (sin truncar nombres)
      if (navList) {
        const btn = document.createElement('button');
        btn.id = `nav-btn-${stage.id}`;
        btn.className =
          'warehouse-nav-btn group w-full text-left px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition flex items-start justify-between gap-2.5';
        const headerLine = isOffice
          ? isTower
            ? '★ LÍDER DE DEPARTAMENTO'
            : isOfficeZone
              ? 'ZONA DE PAUSA'
              : `AGENTE ${numStr} · ${stage.shortRole || ''}`
          : isTower
            ? `${stage.groupName || 'Torre DevMinus'}`
            : `${numStr} · ${stage.groupName || ''}`;

        if (isOffice) {
          btn.innerHTML = `
            <div class="flex items-start gap-2.5 min-w-0 flex-1">
              <span id="nav-dot-${stage.id}" class="w-2.5 h-2.5 rounded-full shrink-0 mt-1" style="background-color: ${liveStatus.dotColor}; box-shadow: 0 0 8px ${liveStatus.dotColor}"></span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-1.5">
                  <span class="font-mono text-[10px] font-semibold" style="color: ${stage.color}">
                    ${headerLine}
                  </span>
                  <span id="nav-status-${stage.id}" class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-slate-900/90 border border-white/10 text-slate-300">
                    ${liveStatus.label}
                  </span>
                </div>
                <div class="text-xs font-semibold text-white whitespace-normal break-words leading-snug mt-0.5">
                  ${stage.chipLabel || cleanName}
                </div>
                <div class="text-[11px] text-slate-300 whitespace-normal break-words leading-snug mt-0.5">
                  ${stage.currentTask || stage.pipelineRole}
                </div>
              </div>
            </div>
          `;
        } else {
          btn.innerHTML = `
            <div class="flex items-start gap-2.5 min-w-0 flex-1">
              <span class="w-2.5 h-2.5 rounded-full shrink-0 mt-1" style="background-color: ${stage.color}; box-shadow: 0 0 8px ${stage.color}"></span>
              <div class="min-w-0 flex-1">
                <div class="font-mono text-[11px] font-semibold" style="color: ${stage.color}">
                  ${headerLine}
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
        }
        btn.addEventListener('click', () => {
          this.setSectorDrawerOpen(false);
          this.selectStage(stage.id, false);
        });
        navList.appendChild(btn);
      }

      if (isOffice || this.conceptConfig?.isCicdLine) {
        return;
      }

      // C. Etiqueta 3D flotante unida a su edificio con una línea fina vertical
      // En Concepto 4: etiquetas para Sede DevMinus, Laboratorios, sede principal del Campus Frameworks de IA y Línea CI/CD
      const isFactoryLab = Boolean(stage.isFactoryLab);
      const isMainFrameworkHangar = Boolean(stage.isMainFrameworkHangar);
      const isCicdLineStage = Boolean(stage.isCicdLineStage);
      if (
        this.currentConceptId === 'concept4' &&
        !isTower &&
        !isFactoryLab &&
        !isMainFrameworkHangar &&
        !isCicdLineStage
      ) {
        return;
      }

      const labelEl = document.createElement('div');
      labelEl.className = 'floating-3d-label pointer-events-auto cursor-pointer select-none';
      const prefixHTML = isTower
        ? ''
        : `<span class="font-mono text-[11px] font-bold" style="color:${stage.color}">${numStr}</span>
           <span class="text-slate-400 text-[11px]">·</span>`;

      labelEl.innerHTML = `
        <div class="flex flex-col items-center">
          <div
            class="label-pill px-3 py-1 rounded-full border shadow-xl flex items-center gap-1.5 whitespace-nowrap transition-all"
            style="background: rgba(9, 13, 24, 0.78); backdrop-filter: blur(12px); border-color: ${stage.color}66;"
          >
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${stage.color}"></span>
            ${prefixHTML}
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

      const anchorOff = stage.labelAnchorOffset || null;
      const anchorX = stage.position.x + (anchorOff?.x || 0);
      const anchorZ = stage.position.z + (anchorOff?.z || 0);
      const topRoofY = anchorOff?.y
        ? anchorOff.y
        : isFactoryLab
          ? stage.dimensions.height + 46
          : isPartnerTower
            ? 392
            : isTower
              ? 592
              : stage.id === 'bodega-harness'
                ? stage.dimensions.height + 6
                : stage.dimensions.height + 4;

      this.floatingLabels.push({
        element: labelEl,
        pillEl,
        roleSpanEl,
        stage,
        stageId: stage.id,
        isTower,
        topRoofY,
        anchorX,
        anchorZ,
        buildingCenter: new THREE.Vector3(
          stage.position.x,
          isFactoryLab ? 52 : isPartnerTower ? 190 : isTower ? 250 : stage.dimensions.height * 0.5,
          stage.position.z
        ),
        worldPos: new THREE.Vector3(anchorX, topRoofY, anchorZ),
        isVisible: true,
        currentLod: 'medium'
      });
    });

    if (this.currentConceptId === 'concept4' && this.navigation) {
      this.navigation.renderZoneGroupedDrawer('');
    }
  }

  setSectorDrawerOpen(open) {
    this.isSectorDrawerOpen = open;
    const drawer = document.getElementById('sector-drawer');
    if (drawer) {
      drawer.classList.toggle('hidden', !open);
      drawer.classList.toggle('flex', open);
    }
  }

  syncOfficeFlowVisibility() {
    if (!this.conceptConfig?.isDepartmentOffice) return;
    this.builder?.setFlowVisibility?.({
      flowViewActive: Boolean(this.isOfficeFlowExpanded),
      selectedActorId: this.selectedStage?.isOfficeAgent ? this.selectedStage.id : null
    });
  }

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
    this.syncOfficeFlowVisibility();
    const card = document.getElementById('context-card');
    if (card) {
      card.classList.add('hidden');
      card.classList.remove('flex');
    }
    this.highlightActiveSector(null);
  }

  highlightActiveSector(stageId) {
    const isOffice = Boolean(this.conceptConfig?.isDepartmentOffice);
    document.querySelectorAll('.warehouse-nav-btn').forEach((el) => {
      const isMatch = el.id === `nav-btn-${stageId}`;
      el.classList.toggle(isOffice ? 'border-[#42A9F2]' : 'border-amber-400', isMatch);
      el.classList.toggle('bg-white/15', isMatch);
    });
    document.querySelectorAll('.rail-sector-btn').forEach((el) => {
      const isMatch = el.id === `rail-btn-${stageId}`;
      el.classList.toggle('ring-2', isMatch);
      el.classList.toggle(isOffice ? 'ring-[#42A9F2]' : 'ring-amber-400', isMatch);
      el.classList.toggle('bg-white/20', isMatch);
    });
    document.querySelectorAll('.minimap-point').forEach((el) => {
      const isMatch = el.getAttribute('data-stage-id') === stageId;
      el.classList.toggle('is-selected', isMatch);
      const dot = el.querySelector('.mm-dot');
      if (dot) {
        dot.setAttribute('stroke', isMatch ? '#ffffff' : '#090d18');
        dot.setAttribute('stroke-width', isMatch ? '2.4' : '1.4');
      }
    });
  }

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
    const towerDeptSubmenu = document.getElementById('tower-dept-submenu');
    const towerDeptArrow = document.getElementById('tower-dept-toggle-arrow');
    const closeDropdowns = () => {
      viewsMenu?.classList.add('hidden');
      moreMenu?.classList.add('hidden');
      towerDeptSubmenu?.classList.add('hidden');
      if (towerDeptArrow) towerDeptArrow.textContent = '13 pisos ▾';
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
      (e) => {
        this.cancelAutonomousCamera();
        if (e.touches && e.touches.length > 0) {
          pointerDownPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
      },
      { passive: true }
    );

    this.canvas.addEventListener('pointerup', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist >= 5) return;

      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const pickables = this.builder?.pickableMeshes || this.builder?.stationMeshes || [];
      const intersects = this.raycaster.intersectObjects(pickables, true);

      if (intersects.length > 0) {
        const hitObj = intersects[0].object;
        if (hitObj.userData?.isCicdFinalScreen || hitObj.parent?.userData?.isCicdFinalScreen) {
          const url =
            hitObj.userData?.dashboardUrl ||
            hitObj.parent?.userData?.dashboardUrl ||
            'http://localhost:5174/?route=cicd';
          window.open(url, '_blank', 'noopener');
          return;
        }
        const cicdData = hitObj.userData?.stationData || hitObj.parent?.userData?.stationData;
        if (hitObj.userData?.isCicdStation || hitObj.parent?.userData?.isCicdStation) {
          this.openCicdStationModal(cicdData);
          return;
        }
        if (hitObj.userData?.isArchivadorMonitor) {
          this.openArchivadorModal();
          return;
        }
        if (hitObj.userData?.commandScreenMode) {
          this.setOfficeScreenMode(hitObj.userData.commandScreenMode);
          return;
        }
        if (hitObj.userData?.isProjectAgentsPanelWall) {
          this.openProjectAgentsPanel();
          return;
        }
        if (hitObj.userData?.isGiantScreenWall) {
          window.location.href = 'http://localhost:5174/?alcance=oficina-ai&route=inicio';
          return;
        }
        if (hitObj.userData?.towerDeptId) {
          this.flyToTowerDepartment(hitObj.userData.towerDeptId);
          return;
        }
        if (hitObj.userData?.openConceptId && CONCEPTS[hitObj.userData.openConceptId]) {
          this.closeContextCard();
          this.loadConcept(hitObj.userData.openConceptId, false);
          return;
        }
        const hitStageId = hitObj.userData.stageId;
        if (hitStageId) {
          this.selectStage(hitStageId, false);
        }
      }
    });

    // Hover sobre agentes o pantalla gigante en oficina-ai (muestra tarea completa o aviso de clic)
    let lastHoverCheck = 0;
    this.canvas.addEventListener(
      'pointermove',
      (e) => {
        const tooltip = document.getElementById('office-hover-tooltip');
        if (this.cinematicMode) {
          tooltip?.classList.add('hidden');
          return;
        }

        const now = performance.now();
        if (now - lastHoverCheck < 45) {
          if (tooltip && !tooltip.classList.contains('hidden') && this.conceptConfig?.isDepartmentOffice) {
            tooltip.style.left = `${Math.min(window.innerWidth - 260, e.clientX + 16)}px`;
            tooltip.style.top = `${Math.max(64, e.clientY - 28)}px`;
          }
          return;
        }
        lastHoverCheck = now;

        // Hover sobre la pantalla monumental final de la línea 05 · CI/CD (90 × 50 m)
        const cicdInstance =
          this.builder?.cicdLine || (this.builder?.finalScreenMesh ? this.builder : null);
        if (!this.conceptConfig?.isDepartmentOffice) {
          if (cicdInstance?.finalScreenMesh) {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const screenTargets = [
              cicdInstance.finalScreenMesh,
              cicdInstance.finalScreenBorderGroup,
              cicdInstance.finalScreenClickBadge
            ].filter(Boolean);
            const hits = this.raycaster.intersectObjects(screenTargets, true);
            if (hits.length > 0) {
              this.canvas.style.cursor = 'pointer';
              cicdInstance.setFinalScreenHovered?.(true);
              if (tooltip) {
                tooltip.innerHTML = `<span class="text-cyan-300 font-semibold">Clic para abrir el dashboard</span> <span class="text-amber-300 font-mono">↗</span>`;
                // Colocar en la parte superior central (bajo la barra superior), fuera de la pantalla 3D para no tapar su contenido
                tooltip.style.left = `${Math.round(window.innerWidth / 2 - 110)}px`;
                tooltip.style.top = `64px`;
                tooltip.classList.remove('hidden');
              }
              return;
            }
            cicdInstance.setFinalScreenHovered?.(false);
          }
          this.canvas.style.cursor = '';
          tooltip?.classList.add('hidden');
          return;
        }

        this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(
          this.builder?.pickableMeshes || [],
          false
        );

        if (intersects.length > 0) {
          const hitObj = intersects[0].object;
          this.canvas.style.cursor = 'pointer';
          if (hitObj.userData?.isProjectAgentsPanelWall) {
            if (tooltip) {
              tooltip.innerHTML = `<span class="text-[#c4b5fd] font-semibold">PANEL PARA AGENTES DEL PROYECTO</span> · Clic para abrir a pantalla completa ⤢`;
              tooltip.style.left = `${Math.min(window.innerWidth - 260, e.clientX + 14)}px`;
              tooltip.style.top = `${Math.max(64, e.clientY - 18)}px`;
              tooltip.classList.remove('hidden');
            }
            return;
          }
          if (hitObj.userData?.isGiantScreenWall) {
            if (tooltip) {
              tooltip.innerHTML = `<span class="text-[#42A9F2] font-semibold">Pantalla Gigante</span> · Clic para entrar al Dashboard (Modelo A) ↗`;
              tooltip.style.left = `${Math.min(window.innerWidth - 260, e.clientX + 14)}px`;
              tooltip.style.top = `${Math.max(64, e.clientY - 18)}px`;
              tooltip.classList.remove('hidden');
            }
            return;
          }
          if (hitObj.userData?.commandScreenMode) {
            if (tooltip) {
              tooltip.innerHTML = `<span class="text-[#93c5fd] font-semibold">Selector 3D</span> · Cambiar modo de pantalla`;
              tooltip.style.left = `${Math.min(window.innerWidth - 260, e.clientX + 14)}px`;
              tooltip.style.top = `${Math.max(64, e.clientY - 18)}px`;
              tooltip.classList.remove('hidden');
            }
            return;
          }
          const stageId = hitObj.userData?.stageId;
          const stage = stageId ? this.stages.find((s) => s.id === stageId) : null;
          if (stage && stage.isOfficeAgent && tooltip) {
            this.hoveredOfficeAgentId = stage.id;
            const live = this.builder?.getAgentLiveStatus?.(stage.id);
            tooltip.innerHTML = `<div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full" style="background:${live?.dotColor || stage.color}"></span><span class="font-semibold text-white">${stage.chipLabel || stage.displayName}</span><span class="text-[13px] text-[#8FA3C4]">(${live?.label || 'Activo'})</span></div><div class="text-[#8FA3C4] mt-0.5 text-[13px]">${stage.currentTask || stage.pipelineRole}</div>`;
            tooltip.style.left = `${Math.min(window.innerWidth - 280, e.clientX + 14)}px`;
            tooltip.style.top = `${Math.max(68, e.clientY - 18)}px`;
            tooltip.classList.remove('hidden');
            return;
          }
        }
        this.hoveredOfficeAgentId = null;
        this.canvas.style.cursor = '';
        tooltip?.classList.add('hidden');
      },
      { passive: true }
    );

    const viewsBtn = document.getElementById('views-dropdown-btn');
    viewsBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      moreMenu?.classList.add('hidden');
      viewsMenu?.classList.toggle('hidden');
    });

    document.querySelectorAll('.concept-switch-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cid = btn.getAttribute('data-concept-switch');
        closeDropdowns();
        if (cid && CONCEPTS[cid] && cid !== this.currentConceptId) {
          this.closeContextCard();
          this.loadConcept(cid, false);
        }
      });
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

    document.querySelectorAll('.office-view-option-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const preset =
          btn.getAttribute('data-office-cam') || btn.getAttribute('data-office-view-preset');
        closeDropdowns();
        if (preset) {
          this.applyOfficeCameraPreset(preset);
        }
      });
    });

    const moreBtn = document.getElementById('more-dropdown-btn');
    moreBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      viewsMenu?.classList.add('hidden');
      moreMenu?.classList.toggle('hidden');
    });

    // Submenú interactivo: los 13 departamentos de la Torre DevMinus
    const towerDeptToggleBtn = document.getElementById('btn-tower-dept-toggle');
    if (towerDeptToggleBtn && towerDeptSubmenu) {
      const reversedDepts = [...TORRE_DEPARTMENTS_META_4].reverse();
      towerDeptSubmenu.innerHTML = reversedDepts
        .map(
          (d) => `
        <button
          type="button"
          data-tower-dept="${d.id}"
          class="tower-dept-option-btn w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-xs font-medium text-white flex items-center justify-between transition group"
        >
          <span class="flex items-center gap-1.5 truncate">
            <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${d.color}; box-shadow: 0 0 6px ${d.color}aa;"></span>
            <span class="truncate group-hover:text-amber-200 transition-colors">${d.nombre}</span>
          </span>
          <span class="font-mono text-[10px] text-slate-400 shrink-0 ml-1.5">${d.pisos}</span>
        </button>
      `
        )
        .join('');

      towerDeptToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isClosed = towerDeptSubmenu.classList.contains('hidden');
        towerDeptSubmenu.classList.toggle('hidden', !isClosed);
        if (towerDeptArrow) {
          towerDeptArrow.textContent = isClosed ? '13 pisos ▴' : '13 pisos ▾';
        }
      });

      towerDeptSubmenu.querySelectorAll('.tower-dept-option-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const deptId = btn.getAttribute('data-tower-dept');
          closeDropdowns();
          if (deptId) {
            this.flyToTowerDepartment(deptId);
          }
        });
      });
    }

    this.initTowerElevatorScrubber();

    document.addEventListener('click', () => {
      closeDropdowns();
    });

    document.getElementById('sector-rail-wrapper')?.addEventListener('click', () => {
      if (this.topBarVariants?.isAtlasActive) return;
      this.setSectorDrawerOpen(true);
    });
    document.getElementById('btn-expand-rail')?.addEventListener('click', (e) => {
      if (this.topBarVariants?.isAtlasActive) return;
      e.stopPropagation();
      this.setSectorDrawerOpen(true);
    });
    document.getElementById('btn-mobile-sectors')?.addEventListener('click', (e) => {
      if (this.topBarVariants?.isAtlasActive) return;
      e.stopPropagation();
      this.setSectorDrawerOpen(!this.isSectorDrawerOpen);
    });
    document.getElementById('btn-close-sector-drawer')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setSectorDrawerOpen(false);
    });

    document.getElementById('btn-close-card')?.addEventListener('click', () => {
      this.closeContextCard();
    });

    const minimapWidget = document.getElementById('minimap-widget');
    minimapWidget?.addEventListener('click', () => {
      this.isMinimapExpanded = !this.isMinimapExpanded;
      minimapWidget.classList.toggle('minimap-expanded', this.isMinimapExpanded);
      const hint = document.getElementById('minimap-zoom-hint');
      if (hint) {
        hint.textContent = this.isMinimapExpanded ? '⤡ Reducir' : '⤢ Agrandar';
      }
    });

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
      } else if (e.key === 'PageUp' || e.code === 'PageUp' || e.key === 'q' || e.key === 'Q') {
        if (this.currentConceptId === 'concept4' && !this.conceptConfig?.isDepartmentOffice) {
          e.preventDefault();
          this.stepTowerDepartment(1);
        }
      } else if (e.key === 'PageDown' || e.code === 'PageDown' || e.key === 'e' || e.key === 'E') {
        if (this.currentConceptId === 'concept4' && !this.conceptConfig?.isDepartmentOffice) {
          e.preventDefault();
          this.stepTowerDepartment(-1);
        }
      }
    });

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

    document.getElementById('btn-enter-ai-office')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeContextCard();
      this.loadConcept('oficina-ai', false);
    });

    document.getElementById('btn-open-archivador')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openArchivadorModal();
    });

    document.getElementById('offscreen-building-indicator')?.addEventListener('click', () => {
      if (this.selectedStage) {
        this.selectStage(this.selectedStage.id, this.interiorMode);
      }
    });

    document.getElementById('btn-launch-heli')?.addEventListener('click', () => {
      this.builder.triggerHelicopterDeployment();
      this.followingHelicopter = !this.prefersReducedMotion();
      this.updateHelicopterStatusBar();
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

    document.querySelectorAll('.frontend-design-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const d = btn.getAttribute('data-frontend-design');
        const url = new URL(window.location.href);
        if (d === 'lujo') {
          url.searchParams.delete('diseno');
        } else {
          url.searchParams.set('diseno', d);
        }
        window.location.href = url.toString();
      });
    });

    document.querySelectorAll('.backend-design-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const d = btn.getAttribute('data-backend-design');
        const url = new URL(window.location.href);
        if (d === 'devminus') {
          url.searchParams.delete('diseno');
        } else {
          url.searchParams.set('diseno', d);
        }
        window.location.href = url.toString();
      });
    });

    document.querySelectorAll('.backend-letrero-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const l = btn.getAttribute('data-backend-letrero');
        const url = new URL(window.location.href);
        if (l === 'none' || !l) {
          url.searchParams.delete('letrero');
        } else {
          url.searchParams.set('letrero', l);
        }
        window.location.href = url.toString();
      });
    });

    document.querySelectorAll('.ciberseguridad-design-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const d = btn.getAttribute('data-ciberseguridad-design');
        const url = new URL(window.location.href);
        if (d === 'travertino') {
          url.searchParams.delete('diseno');
        } else {
          url.searchParams.set('diseno', d);
        }
        window.location.href = url.toString();
      });
    });

    // Controles específicos de la Línea CI/CD al aire libre
    document.getElementById('btn-close-cicd-modal')?.addEventListener('click', () => {
      this.closeCicdStationModal();
    });
    document.getElementById('cicd-station-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'cicd-station-modal') this.closeCicdStationModal();
    });

    document.querySelectorAll('.cicd-phase-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pKey = btn.getAttribute('data-cicd-phase');
        this.jumpToCicdPhase(pKey);
      });
    });

    document.querySelectorAll('.cicd-scenario-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sc = btn.getAttribute('data-cicd-scenario');
        if (typeof this.builder?.playScenario === 'function') {
          this.builder.playScenario(sc);
        }
        document.querySelectorAll('.cicd-scenario-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('border-emerald-400/50', active && sc === 'pass');
          b.classList.toggle('border-red-400/50', active && sc === 'fail');
          b.classList.toggle('border-purple-400/50', active && sc === 'roll');
          b.classList.toggle('text-white', active);
        });
      });
    });

    document.getElementById('btn-toggle-cicd-neighbors')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.builder && typeof this.builder.setNeighborsVisible === 'function') {
        const nextVis = !this.builder.neighborsVisible;
        this.builder.setNeighborsVisible(nextVis);
        e.currentTarget.classList.toggle('bg-white/30', nextVis);
      }
    });
  }

  jumpToCicdPhase(key) {
    const p = CICD_PHASES[key];
    if (!p) return;
    this.closeContextCard();
    this.flyToView(
      new THREE.Vector3(p.cameraView.x, p.cameraView.y, p.cameraView.z),
      new THREE.Vector3(p.cameraTarget.x, p.cameraTarget.y, p.cameraTarget.z),
      false
    );
  }

  openCicdStationModal(st) {
    if (!st) return;
    const modal = document.getElementById('cicd-station-modal');
    if (!modal) return;
    const numEl = document.getElementById('modal-station-num');
    const nameEl = document.getElementById('modal-station-name');
    const toolEl = document.getElementById('modal-station-tool');
    const simpleEl = document.getElementById('modal-station-simple');
    const techEl = document.getElementById('modal-station-tech');
    const ruleEl = document.getElementById('modal-station-rule');
    const statusEl = document.getElementById('modal-station-status');

    if (numEl) numEl.textContent = String(st.num).padStart(2, '0');
    if (nameEl) nameEl.textContent = `${st.num}. ${st.name}`;
    if (toolEl) toolEl.textContent = `${st.tool} · ${st.techWord}`;
    if (simpleEl) simpleEl.textContent = st.simple;
    if (techEl) techEl.textContent = st.tech;
    if (ruleEl) ruleEl.textContent = st.rule || st.decision;
    if (statusEl) {
      statusEl.textContent = st.decision.toUpperCase();
      statusEl.className = st.severity === 'blocking'
        ? 'px-2.5 py-1 rounded-full font-bold text-red-400 bg-red-500/20'
        : (st.severity === 'warning'
          ? 'px-2.5 py-1 rounded-full font-bold text-amber-400 bg-amber-500/20'
          : 'px-2.5 py-1 rounded-full font-bold text-emerald-400 bg-emerald-500/20');
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  closeCicdStationModal() {
    const modal = document.getElementById('cicd-station-modal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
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

    const lookAtCfg = enterInterior ? stage.interiorLookAtOffset : stage.lookAtOffset;
    if (lookAtCfg) {
      nextTarget.set(lookAtCfg.x, lookAtCfg.y, lookAtCfg.z);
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
    this.syncOfficeFlowVisibility();
    this.topBarVariants?.onStageChanged(stage.id);

    if (this.navigation && this.currentConceptId === 'concept4') {
      const zoneName = stage.isTower
        ? 'Torre DevMinus'
        : stage.isFactoryLab
          ? 'Oeste · Laboratorios'
          : stage.isCampusFramework
            ? 'Campus Frameworks IA'
            : stage.districtTitle || 'Campus';
      this.navigation.recordNav({
        type: 'stage',
        id: stage.id,
        label: stage.displayName || stage.name,
        crumbs: ['Campus', zoneName, stage.displayName || stage.name],
        ir: stage.id
      });
    }
  }

  resetOverview() {
    this.closeContextCard();
    this.topBarVariants?.onStageChanged(null);
    this.flyToView(
      this.conceptConfig.initialCamera,
      this.conceptConfig.initialTarget,
      false
    );
    const lbl = document.getElementById('current-view-label');
    if (lbl) {
      lbl.textContent = this.conceptConfig?.isDepartmentOffice
        ? 'Oficina · General'
        : this.currentConceptId === 'concept4'
          ? 'Concepto 4'
          : 'General';
    }

    if (this.navigation && this.currentConceptId === 'concept4') {
      this.navigation.recordNav({
        type: 'home',
        id: 'home',
        label: 'Vista General Campus',
        crumbs: ['Campus', 'Vista General'],
        ir: 'general'
      });
    }
  }

  syncOfficeCommandHUD() {
    const isOffice = Boolean(this.conceptConfig?.isDepartmentOffice);
    if (!isOffice) return;

    const btnContainer = document.getElementById('office-mode-buttons');
    if (btnContainer) {
      const buttons = this.builder?.data?.commandButtons || [
        { id: 'deliverable', label: 'Entregable', iconId: 'deliverable' },
        { id: 'harness', label: 'Arnés', iconId: 'harness' },
        { id: 'orchestration', label: 'Orquestación', iconId: 'orchestration' },
        { id: 'loop', label: 'Bucle', iconId: 'loop' },
        { id: 'repo', label: 'Repositorio', iconId: 'repo' },
        { id: 'metrics', label: 'Métricas', iconId: 'metrics' }
      ];
      const activeMode = this.builder?.currentScreenMode || 'deliverable';

      btnContainer.innerHTML = buttons
        .map((b) => {
          const active = b.id === activeMode;
          const svg = getCommandIconSvg(b.iconId || b.id, active ? '#08121E' : '#8FA3C4');
          return `
            <button
              data-office-mode="${b.id}"
              class="office-mode-btn px-2.5 py-1 rounded-lg border text-[13px] font-semibold flex items-center gap-1.5 transition ${active
              ? 'bg-[#42A9F2] border-[#42A9F2] text-[#08121E]'
              : 'bg-[#131F36] hover:bg-[#162540] border-[#1F2F4D] text-[#EEF2F7]'
            }"
            >
              <span class="w-4 h-4 inline-flex items-center justify-center shrink-0">${svg}</span>
              <span>${b.label}</span>
            </button>
          `;
        })
        .join('');

      btnContainer.querySelectorAll('.office-mode-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const modeId = btn.getAttribute('data-office-mode');
          if (modeId) this.setOfficeScreenMode(modeId);
        });
      });
    }

    const stateLabelEl = document.getElementById('deliverable-state-label');
    if (stateLabelEl) {
      const ov = this.builder?.getDeliverableStatusOverride?.() || null;
      stateLabelEl.textContent =
        ov === 'building' ? 'En construcción' : ov === 'completed' ? 'Terminado' : 'Auto';
    }

    if (!this._officeHudEventsBound) {
      this._officeHudEventsBound = true;

      document.querySelectorAll('.office-cam-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const preset = btn.getAttribute('data-office-cam');
          if (preset) this.applyOfficeCameraPreset(preset);
        });
      });

      const toggleStateBtn = document.getElementById('btn-toggle-deliverable-state');
      toggleStateBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const curr = this.builder?.getDeliverableStatusOverride?.() || null;
        const next = curr === null ? 'building' : curr === 'building' ? 'completed' : null;
        this.builder?.setDeliverableStatusOverride?.(next);
        this.syncOfficeCommandHUD();
    this.topBarVariants?.onConceptLoaded?.(conceptId);
      });

      const openTableroBtn = document.getElementById('btn-open-tablero');
      openTableroBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      const openReportBtn = document.getElementById('btn-open-office-report');
      openReportBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.builder?.openGiantScreenReport?.();
      });

      const collapseBtn = document.getElementById('btn-collapse-office-bar');
      collapseBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const body = document.getElementById('office-command-collapsible');
        const lbl = document.getElementById('collapse-office-bar-label');
        if (!body) return;
        const isHidden = body.classList.toggle('hidden');
        if (lbl) lbl.textContent = isHidden ? '▸ Desplegar' : '▾ Plegar';
      });

      const sendBtn = document.getElementById('office-creator-send');
      const inputEl = document.getElementById('office-creator-input');
      const triggerSend = () => {
        const val = inputEl?.value?.trim();
        if (!val) return;
        this.builder?.injectCreatorInstruction?.(val);
        this.syncOfficeCommandHUD();
    this.topBarVariants?.onConceptLoaded?.(conceptId);
        inputEl.value = '';
      };
      sendBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerSend();
      });
      inputEl?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          triggerSend();
        }
      });

      const overviewBtn = document.getElementById('btn-office-overview');
      overviewBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.applyOfficeCameraPreset('general');
      });
    }
  }

  openProjectAgentsPanel() {
    this.panelAgentesModal?.open();
  }

  openArchivadorModal() {
    this.archivadorModal?.open();
  }

  openTableroAgentes(initialHash = '') {
    this.tableroOverlay?.open(initialHash);
  }

  setOfficeScreenMode(modeId) {
    if (!this.builder || typeof this.builder.setScreenMode !== 'function') return;
    this.builder.setScreenMode(modeId);
    this.syncOfficeCommandHUD();
    this.topBarVariants?.onConceptLoaded?.(conceptId);
  }

  applyOfficeCameraPreset(preset) {
    if (!this.conceptConfig?.isDepartmentOffice) return;
    this.closeContextCard();
    let pos = null;
    let target = null;
    let label = 'Oficina · General';
    if (preset === 'general') {
      const c = this.conceptConfig.initialCamera || { x: 0.0, y: 14.2, z: 24.4 };
      const t = this.conceptConfig.initialTarget || { x: 0.0, y: 1.5, z: -0.6 };
      pos = new THREE.Vector3(c.x, c.y, c.z);
      target = new THREE.Vector3(t.x, t.y, t.z);
      label = 'Oficina · General';
    } else if (preset === 'creator') {
      pos = new THREE.Vector3(0.0, 4.4, 12.6);
      target = new THREE.Vector3(0.0, 1.38, 6.2);
      label = 'Juanse · Cerebro';
    } else if (preset === 'screen') {
      pos = new THREE.Vector3(-2.2, 3.35, 1.4);
      target = new THREE.Vector3(-2.2, 3.35, -10.2);
      label = 'Pantalla Gigante';
    } else if (preset === 'letrero') {
      pos = new THREE.Vector3(0.5, 6.45, 1.5);
      target = new THREE.Vector3(0.5, 6.45, -10.2);
      label = 'Letrero Departamento';
    } else if (preset === 'agents-panel') {
      pos = new THREE.Vector3(8.2, 3.35, -2.5);
      target = new THREE.Vector3(8.2, 3.35, -10.2);
      label = 'Panel de Agentes';
    }

    if (pos && target) {
      this.isFlying = false;
      this.camera.position.copy(pos);
      this.controls.target.copy(target);
      this.controls.update();
      const lbl = document.getElementById('current-view-label');
      if (lbl) lbl.textContent = label;
    }
  }

  /**
   * 3. Actualiza y muestra la Ficha Contextual derecha (compacta md:w-72 en oficina-ai)
   */
  updateContextCard(stage) {
    this.isContextCardOpen = true;
    const isOffice = Boolean(this.conceptConfig?.isDepartmentOffice);
    const card = document.getElementById('context-card');
    if (card) {
      card.classList.toggle('md:w-72', isOffice);
      card.classList.toggle('md:w-96', !isOffice);
      if (isOffice) {
        const fpRect = document.getElementById('office-flow-panel')?.getBoundingClientRect();
        card.style.top = fpRect && fpRect.height > 0 ? `${Math.round(fpRect.bottom + 8)}px` : '';
      } else {
        card.style.top = '';
      }
      if (!this.cinematicMode) {
        card.classList.remove('hidden');
        card.classList.add('flex');
      }
    }

    const isTower = Boolean(stage.isTower || stage.id === 'rascacielos-corporativo');
    const enterOfficeBtn = document.getElementById('btn-enter-ai-office');
    if (enterOfficeBtn) {
      enterOfficeBtn.classList.toggle('hidden', isOffice || !isTower);
    }
    const openArchivadorBtn = document.getElementById('btn-open-archivador');
    if (openArchivadorBtn) {
      const isArchivador = Boolean(stage.id === 'hangar-archivador');
      openArchivadorBtn.classList.toggle('hidden', isOffice || !isArchivador);
    }
    const numEl = document.getElementById('card-stage-number');
    if (numEl) {
      if (isTower) {
        numEl.classList.add('hidden');
      } else {
        numEl.classList.remove('hidden');
        numEl.textContent = this.formatStageNum(stage);
        numEl.style.borderColor = `${stage.color}88`;
        numEl.style.color = stage.color;
      }
    }

    const grpEl = document.getElementById('card-stage-group');
    if (grpEl) {
      if (isOffice) {
        const live = this.builder?.getAgentLiveStatus?.(stage.id) || {
          label: 'Trabajando',
          dotColor: '#22c55e'
        };
        grpEl.innerHTML = `<span class="inline-block w-2 h-2 rounded-full mr-1" style="background:${live.dotColor}"></span>${live.label}`;
        grpEl.style.borderColor = `${live.dotColor}88`;
        grpEl.style.color = '#f8fafc';
        grpEl.style.backgroundColor = `${live.dotColor}22`;
      } else {
        grpEl.textContent = stage.groupName || stage.category;
        grpEl.style.borderColor = `${stage.color}88`;
        grpEl.style.color = stage.color;
        grpEl.style.backgroundColor = `${stage.color}1f`;
      }
    }

    const titleEl = document.getElementById('card-stage-title');
    if (titleEl) {
      titleEl.textContent = isOffice
        ? stage.chipLabel || stage.displayName || stage.name
        : stage.displayName || stage.name;
    }

    const roleEl = document.getElementById('card-stage-role');
    if (roleEl) {
      roleEl.textContent = isOffice
        ? stage.currentTask || stage.pipelineRole
        : stage.pipelineRole;
    }

    const headingEl = document.getElementById('card-contents-heading');
    if (headingEl) {
      headingEl.textContent = isOffice ? 'Historial reciente' : 'Contenido del edificio';
    }

    const listEl = document.getElementById('card-stage-contents');
    if (listEl) {
      const items = isOffice ? stage.recentHistory || stage.machinery || [] : stage.machinery || [];
      listEl.innerHTML = items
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

    const existingTowerContainer = document.getElementById('card-tower-depts-container');
    if (existingTowerContainer) existingTowerContainer.remove();
    const existingCicdContainer = document.getElementById('card-cicd-phases-container');
    if (existingCicdContainer) existingCicdContainer.remove();

    if (stage.isCicdLineStage && card) {
      const cicdContainer = document.createElement('div');
      cicdContainer.id = 'card-cicd-phases-container';
      cicdContainer.className = 'mt-3 pt-2.5 border-t border-white/10 flex flex-col gap-2';
      cicdContainer.innerHTML = `
        <div class="text-[11px] font-semibold text-cyan-300 flex items-center justify-between">
          <span>Saltar a Fase (A–T)</span>
          <span class="text-[9px] text-slate-400 font-mono">18 Estaciones</span>
        </div>
        <div class="grid grid-cols-3 gap-1">
          ${Object.values(CICD_PHASES).map((p) => `
            <button
              type="button"
              data-card-cicd-phase="${p.key}"
              class="card-cicd-phase-btn px-2 py-1 rounded-lg text-[11px] font-bold text-white border border-white/15 hover:brightness-110 transition flex items-center justify-between"
              style="background-color: ${p.color}cc;"
            >
              <span>Fase ${p.key}</span>
              <span class="text-[9px] font-mono opacity-85">${p.code}</span>
            </button>
          `).join('')}
        </div>
        <div class="text-[11px] font-semibold text-amber-300 mt-1 flex items-center justify-between">
          <span>Simular Escenario en Vivo</span>
          <span class="text-[9px] text-slate-400 font-mono">Flujo 3D</span>
        </div>
        <div class="flex flex-col gap-1">
          <button type="button" data-card-cicd-sc="pass" class="card-cicd-sc-btn text-left px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-[11px] font-semibold text-emerald-200 transition">
            ▶ Cambio aprobado (Fase A → Producción)
          </button>
          <button type="button" data-card-cicd-sc="fail" class="card-cicd-sc-btn text-left px-2.5 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/35 border border-red-400/40 text-[11px] font-semibold text-red-200 transition">
            ⚠ Falla en evals (St 09 → Banda roja de retorno)
          </button>
          <button type="button" data-card-cicd-sc="roll" class="card-cicd-sc-btn text-left px-2.5 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/40 text-[11px] font-semibold text-purple-200 transition">
            ↺ Rollback automático (St 16–17 → Reversión)
          </button>
        </div>
      `;
      listEl?.insertAdjacentElement('afterend', cicdContainer);

      cicdContainer.querySelectorAll('.card-cicd-phase-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const pKey = btn.getAttribute('data-card-cicd-phase');
          if (pKey) this.jumpToCicdPhase(pKey);
        });
      });
      cicdContainer.querySelectorAll('.card-cicd-sc-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const sc = btn.getAttribute('data-card-cicd-sc');
          if (sc && typeof this.builder?.playScenario === 'function') {
            this.builder.playScenario(sc);
          }
        });
      });
    }

    if (isTower && card) {
      const deptsContainer = document.createElement('div');
      deptsContainer.id = 'card-tower-depts-container';
      deptsContainer.className = 'mt-3 pt-2.5 border-t border-white/10 flex flex-col gap-1';
      deptsContainer.innerHTML = `
        <div class="text-[11px] font-semibold text-amber-300 mb-1 flex items-center justify-between">
          <span>Departamentos de la Torre (13)</span>
          <span class="text-[9px] text-slate-400 font-mono">P1 a P140 · Clic para volar</span>
        </div>
        <div class="flex flex-col gap-1 max-h-48 overflow-y-auto pr-1">
          ${[...TORRE_DEPARTMENTS_META_4].reverse().map((d) => `
            <button
              type="button"
              data-card-tower-dept="${d.id}"
              class="card-tower-dept-btn text-left px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-medium text-slate-200 flex items-center justify-between transition group"
            >
              <span class="flex items-center gap-1.5 truncate">
                <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${d.color};"></span>
                <span class="truncate group-hover:text-amber-200">${d.nombre}</span>
              </span>
              <span class="font-mono text-[9px] text-slate-400 shrink-0 ml-1">${d.pisos}</span>
            </button>
          `).join('')}
        </div>
      `;
      listEl?.insertAdjacentElement('afterend', deptsContainer);

      deptsContainer.querySelectorAll('.card-tower-dept-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const dId = btn.getAttribute('data-card-tower-dept');
          if (dId) this.flyToTowerDepartment(dId);
        });
      });
    }

    const frontBtnLabel = document.getElementById('front-btn-label');
    if (frontBtnLabel) {
      frontBtnLabel.textContent = isOffice ? 'Vista de puesto' : 'Ver letrero de frente';
    }

    const interiorBtnLabel = document.getElementById('interior-btn-label');
    if (interiorBtnLabel) {
      if (isOffice) {
        interiorBtnLabel.textContent = this.interiorMode ? 'Vista de puesto' : 'Ver monitor';
      } else if (stage.isFactoryLab) {
        interiorBtnLabel.textContent = this.interiorMode
          ? 'Ver fachada y robot'
          : 'Ver vista aérea (92 m)';
      } else if (stage.isPartnerTower) {
        interiorBtnLabel.textContent = this.interiorMode
          ? 'Ver lobby y logo de cerca'
          : 'Ver torre completa (385 m)';
      } else {
        interiorBtnLabel.textContent = this.interiorMode
          ? 'Salir a fachada'
          : 'Ver interior (X-Ray)';
      }
    }
  }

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
      phaseText.textContent = 'Fase 2/3 · Sobrevolando la herradura de distritos y Plaza Central';
    } else if (mode === 'landing') {
      phaseText.textContent = 'Fase 3/3 · Aproximación y aterrizaje en Torre DevMinus (547 m)';
    }
  }

  updateCameraViewOffset(delta) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const isDesktop = W >= 768;

    let targetOffsetX = 0;
    let targetOffsetY = 0;

    if (!this.cinematicMode) {
      if (isDesktop) {
        const leftOccupied = this.isSectorDrawerOpen ? 332 : 68;
        const rightOccupied = this.isContextCardOpen ? 320 : 0;
        targetOffsetX = (rightOccupied - leftOccupied) * 0.5;
        if (this.conceptConfig?.isDepartmentOffice) {
          const topBar = document.getElementById('hud-top-bar')?.getBoundingClientRect();
          const dock = document.getElementById('office-command-bar')?.getBoundingClientRect();
          const topSpace = topBar ? topBar.bottom : 60;
          const bottomSpace = dock && dock.height > 0 ? H - dock.top + 8 : 54;
          targetOffsetY = (bottomSpace - topSpace) * 0.35;
        }
      } else {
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

  getActiveUIObstacleRects() {
    if (this.cinematicMode) return [];
    const ids = [
      'hud-top-bar',
      'sector-rail-wrapper',
      'btn-mobile-sectors',
      'sector-drawer',
      'context-card',
      'office-flow-panel',
      'office-command-bar',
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

  updateFloatingLabels() {
    if (!this.showLabels || this.cinematicMode || this.conceptConfig?.isDepartmentOffice || this.conceptConfig?.isCicdLine || !this.floatingLabels) return;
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
      // Si la cámara está frente a la pantalla monumental de 90 × 50 m de CI/CD, ocultar la etiqueta trasera de la línea para que no tape la pantalla
      if (
        item.stageId === 'linea-cicd-campus' &&
        this.camera.position.z > 605 &&
        Math.abs(this.camera.position.x - 540) < 180 &&
        this.camera.position.y < 120
      ) {
        if (item.isVisible) {
          item.element.style.display = 'none';
          item.isVisible = false;
        }
        return;
      }

      const isSelected = Boolean(this.selectedStage && this.selectedStage.id === item.stageId);
      const isAlwaysPriority = isSelected || item.isTower;

      const dist = this.camera.position.distanceTo(item.buildingCenter);

      if (!isAlwaysPriority && dist > FAR_DIST) {
        if (item.isVisible) {
          item.element.style.display = 'none';
          item.isVisible = false;
        }
        return;
      }

      const showRole = dist <= CLOSE_DIST || isSelected;
      const targetLod = showRole ? 'close' : 'medium';
      if (item.currentLod !== targetLod) {
        item.currentLod = targetLod;
        if (item.roleSpanEl) {
          item.roleSpanEl.classList.toggle('hidden', !showRole);
        }
      }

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

      let anchorY = item.topRoofY;
      const ax = item.anchorX ?? item.stage.position.x;
      const az = item.anchorZ ?? item.stage.position.z;
      tempV.set(ax, anchorY, az).project(this.camera);

      if (item.isTower && !item.stage.isFactoryLab && tempV.z <= 1) {
        let testScreenY = -(tempV.y * halfH) + halfH;
        const testHeights = [460, 345, 230, 140];
        for (let i = 0; i < testHeights.length && testScreenY - 64 < safeTop; i++) {
          anchorY = testHeights[i];
          tempV.set(ax, anchorY, az).project(this.camera);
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

      const textCharCount = showRole
        ? 7 + (item.stage.signTitle?.length || 10) + (item.stage.pipelineRole?.length || 30)
        : 5 + (item.stage.signTitle?.length || 10);
      const estWidth = Math.max(128, Math.round(textCharCount * 6.9 + 34));
      const totalHeight = 58;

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

      if (isAlwaysPriority && rect.top < safeTop && y > safeTop + 20) {
        y = Math.round(safeTop + totalHeight);
        rect = {
          left: x - estWidth / 2,
          right: x + estWidth / 2,
          top: y - totalHeight,
          bottom: y
        };
      }

      const outOfViewport =
        rect.left < 6 || rect.right > W - 6 || rect.top < safeTop - 4 || rect.bottom > H - 6;

      const hitsUIPanel = uiRects.some((ui) => this.rectsOverlap(rect, ui));

      if (outOfViewport || hitsUIPanel) {
        if (item.isVisible) {
          item.element.style.display = 'none';
          item.isVisible = false;
        }
        return;
      }

      const overlapsHigherPriority = acceptedRects.some((acc) => this.rectsOverlap(rect, acc));
      if (overlapsHigherPriority) {
        if (!isAlwaysPriority) {
          if (item.isVisible) {
            item.element.style.display = 'none';
            item.isVisible = false;
          }
          return;
        }
        // Resolución iterativa de colisión para que ninguna etiqueta se monte sobre otra (Paso 6)
        const baseX = x;
        const baseY = y;
        const shifts = [
          [0, -48], [0, -96], [-85, -48], [85, -48],
          [0, 56], [-110, 0], [110, 0], [0, -144]
        ];
        for (let sIdx = 0; sIdx < shifts.length; sIdx++) {
          const candX = baseX + shifts[sIdx][0];
          const candY = baseY + shifts[sIdx][1];
          const candRect = {
            left: candX - estWidth / 2,
            right: candX + estWidth / 2,
            top: candY - totalHeight,
            bottom: candY
          };
          const outB =
            candRect.left < 6 || candRect.right > W - 6 || candRect.top < safeTop || candRect.bottom > H - 6;
          if (!outB && !acceptedRects.some((acc) => this.rectsOverlap(candRect, acc)) && !uiRects.some((ui) => this.rectsOverlap(candRect, ui))) {
            x = candX;
            y = candY;
            rect = candRect;
            break;
          }
        }
      }

      acceptedRects.push(rect);

      if (!item.isVisible) {
        item.element.style.display = 'block';
        item.isVisible = true;
      }

      item.element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
    });
  }

  updateOffscreenIndicator() {
    const indicator = document.getElementById('offscreen-building-indicator');
    if (!indicator) return;

    if (!this.selectedStage || this.cinematicMode) {
      indicator.classList.add('hidden');
      indicator.classList.remove('flex');
      return;
    }

    const stage = this.selectedStage;
    const isTower = Boolean(stage.isTower || stage.id === 'rascacielos-corporativo');
    const W = window.innerWidth;
    const H = window.innerHeight;
    const halfW = W / 2;
    const halfH = H / 2;

    const targetY = isTower ? 240 : stage.dimensions.height * 0.5;
    const ndc = new THREE.Vector3(stage.position.x, targetY, stage.position.z).project(this.camera);

    let sx = ndc.x * halfW + halfW;
    let sy = -(ndc.y * halfH) + halfH;
    const isBehind = ndc.z > 1;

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
      if (isTower) {
        numEl.classList.add('hidden');
      } else {
        numEl.classList.remove('hidden');
        numEl.textContent = this.formatStageNum(stage);
        numEl.style.color = stage.color;
      }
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
      this.builder.update(delta, elapsed, this.camera.position);
    }

    if (this.isFlying) {
      this.flightElapsed += delta;
      const rawT = Math.min(1, this.flightElapsed / this.flightDuration);
      const easedT = this.cubicEaseInOut(rawT);
      const arcFactor = Math.sin(Math.PI * easedT);

      this.camera.position.lerpVectors(this.flightStartPos, this.cameraTargetPos, easedT);
      if (this.flightArcHeight > 0) {
        this.camera.position.y += this.flightArcHeight * arcFactor;
      }
      if (this.flightLateralOffset && (this.flightLateralOffset.x !== 0 || this.flightLateralOffset.z !== 0)) {
        this.camera.position.x += this.flightLateralOffset.x * arcFactor;
        this.camera.position.z += this.flightLateralOffset.z * arcFactor;
      }

      // Garantía absoluta: nunca intersectar el prisma de la Torre DevMinus (120x120 m, 770 m)
      if (Math.hypot(this.camera.position.x, this.camera.position.z) < 95 && this.camera.position.y < 785) {
        this.camera.position.y = 825;
      }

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
    this.updateOfficeFlowAndPersonTags();
    this.updateOffscreenIndicator();
    this.updateMinimapCameraIndicator();
    this.updateHelicopterStatusBar();
    this.updateOfficeLiveSidebarDots();
    this.updateHardwareTelemetry();
    this.updateTowerElevatorScrubberUI();
  }

  updateOfficeFlowAndPersonTags() {
    const isOffice = Boolean(this.conceptConfig?.isDepartmentOffice);
    const layer = document.getElementById('office-person-tags-layer');
    const flowPanel = document.getElementById('office-flow-panel');
    if (!isOffice || this.cinematicMode || typeof this.builder?.getProjectedPersonTagsData !== 'function') {
      if (layer) layer.classList.add('hidden');
      if (flowPanel) flowPanel.classList.add('hidden');
      return;
    }

    if (layer) layer.classList.remove('hidden');
    if (flowPanel) {
      flowPanel.classList.remove('hidden');
      flowPanel.classList.add('flex');
    }

    const accEl = document.getElementById('office-flow-accordion');
    const showDetailedTags = Boolean(this.isOfficeFlowExpanded || accEl?.open);

    // 1. Etiquetas flotantes sobre personas y Cerebro 3D (cero superposiciones)
    if (layer) {
      if (!this._officeTagNodes) this._officeTagNodes = new Map();
      const W = window.innerWidth;
      const H = window.innerHeight;
      const activeId = this.selectedStage?.id || null;
      const hoveredId = this.hoveredOfficeAgentId || null;
      const items = this.builder.getProjectedPersonTagsData(this.camera, W, H, activeId);
      const screenObstacles =
        typeof this.builder?.getProjectedWallScreenRects === 'function'
          ? this.builder.getProjectedWallScreenRects(this.camera, W, H)
          : [];
      const hudObstacles = this.getActiveUIObstacleRects();
      const topBarRect = document.getElementById('hud-top-bar')?.getBoundingClientRect();
      const dockRect = document.getElementById('office-command-bar')?.getBoundingClientRect();
      const safeMinY = (topBarRect ? topBarRect.bottom : 60) + 10;
      const safeMaxY = (dockRect && dockRect.height > 0 ? dockRect.top : H) - 10;
      const allObstacles = [...hudObstacles, ...screenObstacles];

      // Preparar DOM y contenido mínimo por defecto vs expandido en hover/selección/flujo
      const candidates = [];
      items.forEach((it) => {
        let el = this._officeTagNodes.get(it.id);
        if (!el) {
          el = document.createElement('div');
          el.className = 'office-person-tag';
          el.innerHTML = `
            <div class="office-person-tag-row">
              <span class="office-person-tag-dot"></span>
              <span class="office-person-tag-name"></span>
              <span class="office-person-tag-role"></span>
              <span class="office-person-tag-steps" style="display:none;"></span>
              <span class="office-person-tag-model" style="display:none;"></span>
              <span class="office-person-tag-check" style="display:none;" aria-label="terminó">✓</span>
            </div>
            <div class="office-person-tag-state" style="display:none;"></div>
          `;
          layer.appendChild(el);
          this._officeTagNodes.set(it.id, el);
        }

        if (!it.visible) {
          el.style.display = 'none';
          return;
        }

        const isHovered = it.id === hoveredId;
        const showExtra = Boolean(it.isActive || isHovered || showDetailedTags);
        const dotColor =
          it.status === 'working'
            ? '#22C55E'
            : it.status === 'deciding' || it.status === 'waiting_juanse'
              ? '#FFB020'
              : it.isLeader || it.isJuanse
                ? '#D9A441'
                : '#8FA3C4';

        el.querySelector('.office-person-tag-dot').style.backgroundColor = dotColor;
        el.querySelector('.office-person-tag-name').textContent = it.shortName;
        const roleEl = el.querySelector('.office-person-tag-role');
        roleEl.textContent = it.shortRole ? `· ${it.shortRole}` : '';

        const stepsEl = el.querySelector('.office-person-tag-steps');
        const modelEl = el.querySelector('.office-person-tag-model');
        const checkEl = el.querySelector('.office-person-tag-check');
        const stateEl = el.querySelector('.office-person-tag-state');

        if (showExtra && it.stepNumsText) {
          stepsEl.textContent = it.stepNumsText;
          stepsEl.style.display = 'inline-block';
        } else {
          stepsEl.style.display = 'none';
        }

        if (showExtra) {
          modelEl.textContent = it.isJuanse ? 'aprueba' : it.model;
          modelEl.className = `office-person-tag-model ${it.model}`;
          modelEl.style.display = 'inline-block';
          checkEl.style.display = it.status === 'done' ? 'inline-flex' : 'none';
        } else {
          modelEl.style.display = 'none';
          checkEl.style.display = 'none';
        }

        if (showExtra && (it.status === 'working' || it.status === 'deciding' || it.status === 'waiting_juanse')) {
          stateEl.style.display = 'block';
          stateEl.textContent = it.stateLabel;
          stateEl.classList.toggle('waiting-juanse', it.status === 'waiting_juanse');
        } else {
          stateEl.style.display = 'none';
        }

        el.classList.toggle('is-working', it.status === 'working' || it.status === 'deciding');
        el.classList.toggle('is-active', it.isActive);
        el.classList.toggle('is-hovered', isHovered);

        // Medir fuera de pantalla para resolver colisiones exactamente
        el.style.display = 'inline-flex';
        el.style.visibility = 'hidden';
        const w = el.offsetWidth || 156;
        const h = el.offsetHeight || 28;

        let priority = 100;
        if (it.isActive) priority += 1000;
        if (isHovered) priority += 900;
        if (it.status === 'working' || it.status === 'deciding') priority += 400;
        if (it.isLeader || it.isJuanse) priority += 200;
        priority += (it.deskZ || 0);

        candidates.push({ it, el, w, h, priority, mustShow: Boolean(it.isActive || isHovered) });
      });

      candidates.sort((a, b) => b.priority - a.priority);
      const placedRects = [];
      const offsets = [
        [0, 0],
        [0, -28],
        [0, 30],
        [-36, 0],
        [36, 0],
        [0, -54],
        [0, 56],
        [-64, -26],
        [64, -26],
        [-72, 24],
        [72, 24]
      ];

      candidates.forEach(({ it, el, w, h, mustShow }) => {
        let chosen = null;
        for (const [dx, dy] of offsets) {
          const cx = it.sx + dx;
          const by = it.sy + dy;
          const rect = {
            left: cx - w * 0.5,
            right: cx + w * 0.5,
            top: by - h,
            bottom: by
          };
          if (rect.left < 72 || rect.right > W - 14 || rect.top < safeMinY || rect.bottom > safeMaxY) {
            continue;
          }
          const padRect = {
            left: rect.left - 6,
            right: rect.right + 6,
            top: rect.top - 5,
            bottom: rect.bottom + 5
          };
          const hitsObs = allObstacles.some((o) => this.rectsOverlap(padRect, o));
          if (hitsObs) continue;
          const hitsTag = placedRects.some((p) => this.rectsOverlap(padRect, p));
          if (hitsTag) continue;

          chosen = { cx, by, rect };
          break;
        }

        if (!chosen && mustShow) {
          const clampedX = Math.max(72 + w * 0.5, Math.min(W - 14 - w * 0.5, it.sx));
          const clampedY = Math.max(safeMinY + h, Math.min(safeMaxY, it.sy));
          chosen = {
            cx: clampedX,
            by: clampedY,
            rect: { left: clampedX - w * 0.5, right: clampedX + w * 0.5, top: clampedY - h, bottom: clampedY }
          };
        }

        if (chosen) {
          el.style.left = `${chosen.cx.toFixed(1)}px`;
          el.style.top = `${chosen.by.toFixed(1)}px`;
          el.style.visibility = 'visible';
          el.style.zIndex = it.isActive ? '16' : '12';
          placedRects.push(chosen.rect);
        } else {
          el.style.display = 'none';
          el.style.visibility = 'hidden';
        }
      });
    }

    // 2. Panel único fusionado arriba derecha (plegado por defecto en 1 línea)
    if (typeof this.builder?.getWorkflowSnapshot === 'function') {
      const { isLiveRun, steps17, flowPhases, snapshot } = this.builder.getWorkflowSnapshot();
      const curSteps = snapshot.curSteps || [];
      const key = `${isLiveRun}|${curSteps.map((s) => s.num).join(',')}|${snapshot.finishedNums.size}|${steps17.length}`;
      if (key === this._lastOfficeFlowKey) return;
      this._lastOfficeFlowKey = key;

      const stepTextEl = document.getElementById('office-flow-step-text');
      const runBadgeEl = document.getElementById('office-flow-run-badge');
      const nbWorkingEl = document.getElementById('office-nb-working-text');
      const liveDotEl = document.getElementById('office-flow-live-dot');

      if (curSteps.length > 1 && stepTextEl && nbWorkingEl) {
        stepTextEl.textContent = `Pasos ${curSteps[0].num}–${curSteps[curSteps.length - 1].num} de ${steps17.length} · ${curSteps[0].wave}`;
        nbWorkingEl.textContent = `${curSteps.length} trabajando`;
      } else if (curSteps[0] && stepTextEl && nbWorkingEl) {
        const st = curSteps[0];
        stepTextEl.textContent = `Paso ${st.num} de ${steps17.length} · ${st.label} · ${st.actorLabel}`;
        nbWorkingEl.textContent = snapshot.isApprovalGate
          ? `Esperando a Juanse`
          : `1 trabajando`;
      }

      if (liveDotEl) {
        liveDotEl.style.backgroundColor = snapshot.isApprovalGate ? '#FFB020' : '#22C55E';
      }

      if (runBadgeEl) {
        runBadgeEl.textContent = isLiveRun ? 'En vivo' : 'Simulación';
        runBadgeEl.className = isLiveRun
          ? 'px-2 py-0.5 rounded text-[13px] font-medium bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/40 shrink-0'
          : 'px-2 py-0.5 rounded text-[13px] font-medium bg-[#42A9F2]/15 text-[#42A9F2] border border-[#42A9F2]/40 shrink-0';
      }

      if (accEl && !this._officeAccordionBound) {
        this._officeAccordionBound = true;
        accEl.addEventListener('toggle', () => {
          this.isOfficeFlowExpanded = Boolean(accEl.open);
          this.syncOfficeFlowVisibility();
          const card = document.getElementById('context-card');
          if (card && this.isContextCardOpen && this.conceptConfig?.isDepartmentOffice) {
            const fpRect = flowPanel?.getBoundingClientRect();
            card.style.top = fpRect && fpRect.height > 0 ? `${Math.round(fpRect.bottom + 8)}px` : '';
          }
        });
      }

      const bodyEl = document.getElementById('office-flow-accordion-body');
      if (bodyEl) {
        bodyEl.innerHTML = flowPhases
          .map((phase) => {
            const rows = phase.steps
              .map((st) => {
                const isWork = snapshot.workingNums.has(st.num);
                const isDone = !isWork && snapshot.finishedNums.has(st.num);
                const cls = isWork ? 'en-curso' : isDone ? 'hecho' : 'pendiente';
                const lbl = isWork ? 'en curso' : isDone ? 'hecho' : 'pendiente';
                return `
                  <button type="button" class="office-flow-step-btn ${isWork ? 'is-active' : ''}" data-office-flow-step="${st.num}">
                    <span class="font-mono text-[13px] text-[#42A9F2] min-w-[24px]">${st.num}.</span>
                    <span class="flex-1 truncate">${st.label} <span class="text-[#8FA3C4]">(${st.actorLabel})</span></span>
                    <span class="office-flow-status ${cls}">${lbl}</span>
                  </button>
                `;
              })
              .join('');
            return `<div class="text-[13px] font-semibold text-[#8FA3C4] pt-2 pb-0.5">${phase.title}</div>${rows}`;
          })
          .join('');

        bodyEl.querySelectorAll('.office-flow-step-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const stepNum = Number(btn.getAttribute('data-office-flow-step'));
            const actorId = this.builder?.jumpToFlowStep?.(stepNum);
            this._lastOfficeFlowKey = '';
            if (actorId) this.selectStage(actorId, false);
          });
        });
      }
    }
  }

  updateOfficeLiveSidebarDots() {
    if (!this.conceptConfig?.isDepartmentOffice) return;
    if (this.frameCounter % 60 !== 0) return;
    if (typeof this.builder?.getAgentLiveStatus !== 'function') return;

    this.stages.forEach((stage) => {
      const live = this.builder.getAgentLiveStatus(stage.id);
      const railDot = document.getElementById(`rail-dot-${stage.id}`);
      if (railDot) {
        railDot.style.backgroundColor = live.dotColor;
        railDot.style.boxShadow = `0 0 6px ${live.dotColor}`;
      }
      const navDot = document.getElementById(`nav-dot-${stage.id}`);
      if (navDot) {
        navDot.style.backgroundColor = live.dotColor;
        navDot.style.boxShadow = `0 0 8px ${live.dotColor}`;
      }
      const navStatus = document.getElementById(`nav-status-${stage.id}`);
      if (navStatus) {
        navStatus.textContent = live.label;
      }
    });

    if (this.isContextCardOpen && this.selectedStage) {
      const grpEl = document.getElementById('card-stage-group');
      if (grpEl) {
        const live = this.builder.getAgentLiveStatus(this.selectedStage.id);
        grpEl.innerHTML = `<span class="inline-block w-2 h-2 rounded-full mr-1" style="background:${live.dotColor}"></span>${live.label}`;
        grpEl.style.borderColor = `${live.dotColor}88`;
        grpEl.style.backgroundColor = `${live.dotColor}22`;
      }
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__devminusApp = new DubaiMegafactoryApp();
  window.app = window.__devminusApp;
});
