/**
 * ============================================================================
 * CONSTRUCTORES DE PERSONAS EJECUTIVAS Y CEREBRO HUMANO 3D ("ARENA AL ATARDECER")
 * ============================================================================
 * Construye en Three.js procedural:
 * 1. El Cerebro Humano 3D detallado de Juanse (dos hemisferios con surcos,
 *    cerebelo laminado, tronco encefálico, Fresnel translúcido y sinapsis).
 * 2. Las personas ejecutivas estilizadas (silla, escritorio de roble claro,
 *    monitor Canvas dinámico con líneas en movimiento, cuerpo articulado y
 *    halos individuales de piso).
 */

import * as THREE from 'three';

function hash3(ix, iy, iz) {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise3D(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3D(x, y, z, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise3D(x * freq, y * freq, z * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

function makeZoneHaloTexture(hexColor) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, `${hexColor}66`);
  grad.addColorStop(0.58, `${hexColor}26`);
  grad.addColorStop(1, `${hexColor}00`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crea un plano circular radial para usar como halo individual de estado en el piso.
 */
export function createGlowHaloTexture(hexColor) {
  return makeZoneHaloTexture(hexColor);
}

function createBrainHemisphereGeometry(sideSign) {
  const geo = new THREE.SphereGeometry(0.46, 52, 38);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    x *= 0.62;
    y *= 0.86;
    z *= 1.24;

    if (sideSign < 0 && x > 0.04) x *= 0.22;
    if (sideSign > 0 && x < -0.04) x *= 0.22;

    if (y < -0.14) {
      y = -0.14 + (y + 0.14) * 0.35;
    }

    const rTemporal = Math.exp(-Math.pow((z + 0.02) / 0.24, 2)) * (y < 0.04 ? 1 : 0.25);
    x += sideSign * 0.095 * rTemporal;

    const sx = (x + sideSign * 0.18) * 6.4;
    const sy = y * 6.4;
    const sz = z * 6.4;
    const ridgeA = Math.abs(fbm3D(sx, sy, sz, 4) * 2.0 - 1.0);
    const ridgeB = Math.abs(fbm3D(sx + 11.3, sy - 5.1, sz + 7.7, 3) * 2.0 - 1.0);
    const fold = 1.0 - Math.pow(ridgeA * 0.68 + ridgeB * 0.32, 0.72);
    const disp = (fold - 0.35) * 0.056;

    const len = Math.hypot(x, y, z) || 1;
    x += (x / len) * disp;
    y += (y / len) * disp;
    z += (z / len) * disp;

    pos.setXYZ(i, x + sideSign * 0.155, y + 0.05, z);

    const creaseDark = THREE.MathUtils.clamp(fold, 0, 1);
    if (z > 0.22) {
      cTmp.setHex(0xefb49a);
    } else if (z > -0.14 && y > 0.02) {
      cTmp.setHex(0xe8a58e);
    } else if (y <= 0.02 && Math.abs(z) < 0.28) {
      cTmp.setHex(0xf3bc96);
    } else {
      cTmp.setHex(0xdc9386);
    }
    const shade = 0.76 + 0.28 * creaseDark;
    colors[i * 3] = cTmp.r * shade;
    colors[i * 3 + 1] = cTmp.g * shade;
    colors[i * 3 + 2] = cTmp.b * shade;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function createCerebellumGeometry() {
  const geo = new THREE.SphereGeometry(0.24, 34, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * 1.42;
    let y = pos.getY(i) * 0.68;
    let z = pos.getZ(i) * 0.85;
    const folia = Math.sin(y * 58 + z * 18) * 0.012;
    const len = Math.hypot(x, y, z) || 1;
    x += (x / len) * folia;
    z += (z / len) * folia;
    pos.setXYZ(i, x, y - 0.14, z - 0.3);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Construye el pedestal dorado y el Cerebro Humano 3D procedural de Juanse.
 * Retorna un controlador completo integrable en `DepartmentOfficeBuilder`.
 */
export function buildJuanseBrainUnit({ rootGroup, personData, mats, registerPickable }) {
  const goldHex = personData.color || '#E8C26A';
  const stageId = personData.id;

  const root = new THREE.Group();
  root.position.set(personData.deskPos[0], 0, personData.deskPos[1]);
  root.userData = { stageId };

  const floorHaloMat = new THREE.MeshBasicMaterial({
    map: makeZoneHaloTexture(goldHex),
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });
  const floorHalo = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 2.45), floorHaloMat);
  floorHalo.rotation.x = -Math.PI / 2;
  floorHalo.position.set(0, 0.022, 0);
  floorHalo.visible = false;
  root.add(floorHalo);

  const outerGoldRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#D9A441'),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.42
  });
  const outerGoldRing = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.88, 36), outerGoldRingMat);
  outerGoldRing.rotation.x = -Math.PI / 2;
  outerGoldRing.position.set(0, 0.026, 0);
  root.add(outerGoldRing);

  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.14, 28), mats.darkBronze);
  pedBase.position.set(0, 0.07, 0);
  pedBase.userData = { stageId };
  root.add(pedBase);

  const pedCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.72, 24), mats.darkBronze);
  pedCol.position.set(0, 0.48, 0);
  pedCol.userData = { stageId };
  root.add(pedCol);

  const pedCap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.1, 28), mats.goldMat);
  pedCap.position.set(0, 0.88, 0);
  pedCap.userData = { stageId };
  root.add(pedCap);

  const brainFloatGroup = new THREE.Group();
  brainFloatGroup.position.set(0, 1.44, 0);
  brainFloatGroup.scale.set(1.18, 1.18, 1.18);
  root.add(brainFloatGroup);

  const cortexMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.36,
    metalness: 0.04,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    clearcoat: 0.48,
    clearcoatRoughness: 0.28,
    side: THREE.FrontSide
  });

  const leftHemi = new THREE.Mesh(createBrainHemisphereGeometry(-1), cortexMat);
  const rightHemi = new THREE.Mesh(createBrainHemisphereGeometry(1), cortexMat);
  brainFloatGroup.add(leftHemi, rightHemi);

  const cerebellumMat = new THREE.MeshStandardMaterial({
    color: 0xe69f90,
    roughness: 0.45,
    transparent: true,
    opacity: 0.68
  });
  const cerebellum = new THREE.Mesh(createCerebellumGeometry(), cerebellumMat);
  brainFloatGroup.add(cerebellum);

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0xf0be9c,
    roughness: 0.48,
    transparent: true,
    opacity: 0.76
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.36, 16), stemMat);
  stem.position.set(0, -0.26, -0.08);
  stem.rotation.x = 0.24;
  brainFloatGroup.add(stem);

  const fresnelMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#FFD27A') },
      uIntensity: { value: 0.92 }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormal), normalize(vViewDir))), 2.35);
        gl_FragColor = vec4(uColor * (0.85 + 0.55 * fresnel), fresnel * uIntensity);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const fresnelShell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24), fresnelMat);
  fresnelShell.scale.set(0.86, 0.84, 1.08);
  fresnelShell.position.set(0, 0.02, 0);
  brainFloatGroup.add(fresnelShell);

  const brainLight = new THREE.PointLight(0xffcf7a, 0.85, 6.2);
  brainLight.position.set(0, 0.08, 0);
  brainFloatGroup.add(brainLight);

  const nodeGeo = new THREE.SphereGeometry(0.015, 8, 6);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0xffecb3 });
  const neuralNodes = [];
  for (let n = 0; n < 34; n++) {
    const phi = Math.acos(1 - (2 * (n + 0.5)) / 34);
    const theta = Math.PI * (1 + Math.sqrt(5)) * n;
    const rad = 0.12 + ((n * 19) % 10) * 0.022;
    const v = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * rad * 0.85,
      Math.cos(phi) * rad * 0.72 + 0.04,
      Math.sin(phi) * Math.sin(theta) * rad * 1.1
    );
    neuralNodes.push(v);
    const nm = new THREE.Mesh(nodeGeo, nodeMat);
    nm.position.copy(v);
    brainFloatGroup.add(nm);
  }

  const edges = [];
  const linePositions = [];
  for (let a = 0; a < neuralNodes.length; a++) {
    for (let b = a + 1; b < neuralNodes.length; b++) {
      if (neuralNodes[a].distanceTo(neuralNodes[b]) < 0.24) {
        edges.push([neuralNodes[a], neuralNodes[b]]);
        linePositions.push(
          neuralNodes[a].x, neuralNodes[a].y, neuralNodes[a].z,
          neuralNodes[b].x, neuralNodes[b].y, neuralNodes[b].z
        );
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const filamentMat = new THREE.LineBasicMaterial({
    color: 0xffd17a,
    transparent: true,
    opacity: 0.48
  });
  brainFloatGroup.add(new THREE.LineSegments(lineGeo, filamentMat));

  const pulseGeo = new THREE.SphereGeometry(0.022, 8, 6);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });
  const synapsePulses = [];
  const pulseCount = Math.min(20, Math.max(8, edges.length));
  for (let s = 0; s < pulseCount; s++) {
    const sp = new THREE.Mesh(pulseGeo, pulseMat);
    brainFloatGroup.add(sp);
    synapsePulses.push({
      mesh: sp,
      edgeIdx: Math.floor((s / pulseCount) * edges.length),
      t: Math.random(),
      speed: 0.55 + (s % 5) * 0.16
    });
  }

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 1.7, 1.4),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 1.25, 0);
  hitBox.userData = { stageId };
  root.add(hitBox);
  if (registerPickable) registerPickable(hitBox);

  rootGroup.add(root);

  root.traverse((obj) => {
    if (obj.isMesh && obj.material?.visible !== false && !obj.material?.transparent) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  if (deskObj?.group) {
    deskObj.group.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  return {
    data: personData,
    isBrain: true,
    root,
    actorPivot: brainFloatGroup,
    brainFloatGroup,
    brainLight,
    fresnelMat,
    cortexMat,
    stemMat,
    synapsePulses,
    edges,
    chairHalo: floorHalo,
    chairHaloMat: floorHaloMat,
    floorRingMat: outerGoldRingMat,
    materials: [cortexMat, stemMat],
    receiveTimer: 0,
    phaseOffset: 0
  };
}

function buildDeskAndMonitor(x, z, rotY, zoneColor, deskColor, monitorSide = 1, stageId = '') {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  g.userData = { stageId };

  const legMat = new THREE.MeshStandardMaterial({ color: 0x4d3d30, roughness: 0.55, metalness: 0.3 });
  const deskMat = new THREE.MeshStandardMaterial({ color: deskColor || 0xd9c3a0, roughness: 0.62, metalness: 0.05 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 0.78), deskMat);
  top.position.y = 0.74;
  top.userData = { stageId };
  g.add(top);

  const legGeo = new THREE.CylinderGeometry(0.028, 0.024, 0.74, 8);
  [
    [-0.66, -0.32],
    [0.66, -0.32],
    [-0.66, 0.32],
    [0.66, 0.32]
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, 0.37, lz);
    g.add(leg);
  });

  const accentStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.025, 0.03),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(zoneColor) })
  );
  accentStrip.position.set(0, 0.74, 0.39);
  g.add(accentStrip);

  const kb = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.018, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.55 })
  );
  kb.position.set(0, 0.78, 0.16);
  g.add(kb);

  const mCv = document.createElement('canvas');
  mCv.width = 256;
  mCv.height = 160;
  const mCtx = mCv.getContext('2d');
  const monTex = new THREE.CanvasTexture(mCv);
  monTex.colorSpace = THREE.SRGBColorSpace;

  const monGrp = new THREE.Group();
  monGrp.position.set(monitorSide * 0.42, 0.77, -0.18);
  monGrp.rotation.y = -monitorSide * 0.32;
  g.add(monGrp);

  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.22, 8), legMat);
  stand.position.set(0, 0.11, 0);
  monGrp.add(stand);

  const monFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.42, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.4 })
  );
  monFrame.position.set(0, 0.36, 0);
  monGrp.add(monFrame);

  const monScreenMat = new THREE.MeshBasicMaterial({ map: monTex });
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.36), monScreenMat);
  monScreen.position.set(0, 0.36, 0.018);
  monScreen.userData = { stageId };
  monGrp.add(monScreen);

  function redrawMonitor(workState, timeVal) {
    mCtx.fillStyle = workState === 'working' ? '#1E1A16' : workState === 'done' ? '#17231D' : '#14110F';
    mCtx.fillRect(0, 0, 256, 160);

    mCtx.fillStyle = workState === 'working' ? zoneColor : workState === 'done' ? '#10B981' : '#3A312A';
    mCtx.fillRect(0, 0, 256, 9);

    if (workState === 'working') {
      const scroll = Math.floor(timeVal * 8) % 24;
      for (let ln = 0; ln < 8; ln++) {
        const y = 24 + ln * 16;
        const offset = ((ln * 17 + scroll * 5) % 90) + 18;
        const w1 = ((ln * 31 + scroll * 9) % 110) + 46;
        mCtx.fillStyle = ln % 3 === 0 ? '#F2A541' : zoneColor;
        mCtx.fillRect(16, y, Math.min(220, w1), 6);
        mCtx.fillStyle = 'rgba(244, 239, 231, 0.65)';
        mCtx.fillRect(16, y + 7, Math.min(200, offset), 3);
      }
      mCtx.fillStyle = '#FAF4EB';
      mCtx.fillRect(16, 144, 90 + Math.sin(timeVal * 7) * 28, 5);
    } else if (workState === 'done') {
      for (let ln = 0; ln < 5; ln++) {
        mCtx.fillStyle = 'rgba(110, 231, 183, 0.28)';
        mCtx.fillRect(16, 26 + ln * 20, 140 - ln * 14, 7);
      }
      mCtx.fillStyle = '#10B981';
      mCtx.beginPath();
      mCtx.arc(212, 118, 22, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.fillStyle = '#0D2118';
      mCtx.font = 'bold 24px monospace';
      mCtx.textAlign = 'center';
      mCtx.textBaseline = 'middle';
      mCtx.fillText('OK', 212, 119);
    } else {
      for (let ln = 0; ln < 6; ln++) {
        mCtx.fillStyle = 'rgba(210, 195, 175, 0.14)';
        mCtx.fillRect(16, 28 + ln * 18, 120 - (ln % 3) * 24, 5);
      }
    }
    monTex.needsUpdate = true;
  }

  redrawMonitor('waiting', 0);
  return { group: g, redrawMonitor };
}

function makeSuitAppearance(idx, isLeader) {
  const palette = [
    { skin: '#D49E7A', hair: '#1E1A17', suit: '#262D38', shirt: '#EEF2F7' },
    { skin: '#9C6848', hair: '#191614', suit: '#2B313D', shirt: '#EEF2F7' },
    { skin: '#E0B290', hair: '#4A3122', suit: '#252C36', shirt: '#EEF2F7' },
    { skin: '#B57B56', hair: '#211B18', suit: '#2B3039', shirt: '#EEF2F7' }
  ];
  const base = palette[idx % palette.length];
  return isLeader
    ? { skin: '#DFAF8C', hair: '#221C18', suit: '#1D2430', shirt: '#F8FAFC', glasses: true }
    : { ...base, glasses: idx % 3 === 1 };
}

/**
 * Construye una persona ejecutiva estilizada con escritorio de roble, monitor
 * dinámico y luz discreta de estado en el pecho (sin anillos de neón en piso).
 */
export function buildProceduralExecutivePerson({
  rootGroup,
  personData,
  index,
  zoneColor,
  mats,
  registerPickable
}) {
  const stageId = personData.id;
  const ap = makeSuitAppearance(index, Boolean(personData.standing));
  const isLeader = Boolean(personData.standing);
  const agentAccent = isLeader ? '#D9A441' : personData.color || zoneColor || '#42A9F2';

  const skinMat = new THREE.MeshStandardMaterial({ color: ap.skin, roughness: 0.62, metalness: 0.02, transparent: true, opacity: 1 });
  const suitMat = new THREE.MeshStandardMaterial({ color: ap.suit, roughness: 0.72, metalness: 0.05, transparent: true, opacity: 1 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: ap.shirt, roughness: 0.78, metalness: 0.02, transparent: true, opacity: 1 });
  const hairMat = new THREE.MeshStandardMaterial({ color: ap.hair, roughness: 0.76, metalness: 0.04, transparent: true, opacity: 1 });
  const zoneMat = new THREE.MeshStandardMaterial({
    color: isLeader ? '#D9A441' : '#334155',
    roughness: 0.55,
    metalness: 0.12
  });
  const chestLightMat = new THREE.MeshStandardMaterial({
    color: agentAccent,
    emissive: agentAccent,
    emissiveIntensity: 0.35,
    roughness: 0.3
  });
  const borderMat = isLeader ? mats.goldMat : mats.silverMat;

  const root = new THREE.Group();
  root.position.set(personData.deskPos[0], isLeader ? 0.08 : 0, personData.deskPos[1]);
  root.userData = { stageId };

  const chairHaloMat = new THREE.MeshBasicMaterial({
    map: makeZoneHaloTexture(agentAccent),
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const chairHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), chairHaloMat);
  chairHalo.rotation.x = -Math.PI / 2;
  chairHalo.position.set(0, 0.02, 0);
  chairHalo.visible = false;
  root.add(chairHalo);

  const floorRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#42A9F2'),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0
  });
  const floorRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.64, 24), floorRingMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.set(0, 0.024, 0);
  floorRing.visible = false;
  root.add(floorRing);

  let deskObj = null;
  if (!personData.standing) {
    const forwardX = Math.sin(personData.rotY || 0);
    const forwardZ = Math.cos(personData.rotY || 0);
    const monSide = personData.deskPos[0] < 0 ? 1 : -1;
    deskObj = buildDeskAndMonitor(
      personData.deskPos[0] + forwardX * 0.56,
      personData.deskPos[1] + forwardZ * 0.56,
      personData.rotY || 0,
      zoneColor,
      0xd9c3a0,
      monSide,
      stageId
    );
    rootGroup.add(deskObj.group);
  }

  const actorPivot = new THREE.Group();
  actorPivot.rotation.y = personData.rotY || 0;
  actorPivot.userData = { stageId };
  root.add(actorPivot);

  if (!personData.standing) {
    const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.04, 12), mats.darkBronze);
    chairBase.position.set(0, 0.02, 0);
    actorPivot.add(chairBase);

    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.42, 8), mats.darkBronze);
    chairStem.position.set(0, 0.23, 0);
    actorPivot.add(chairStem);

    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), mats.chairDark);
    chairSeat.position.set(0, 0.44, 0);
    chairSeat.userData = { stageId };
    actorPivot.add(chairSeat);

    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.06), mats.chairDark);
    chairBack.position.set(0, 0.72, -0.2);
    chairBack.userData = { stageId };
    actorPivot.add(chairBack);
  }

  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, personData.standing ? 0.86 : 0.48, personData.standing ? 0 : 0.02);
  bodyGroup.userData = { stageId };
  actorPivot.add(bodyGroup);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.2), suitMat);
  pelvis.position.set(0, 0.04, 0);
  bodyGroup.add(pelvis);

  const thighGeo = new THREE.BoxGeometry(0.11, 0.36, 0.11);
  const calfGeo = new THREE.BoxGeometry(0.09, 0.38, 0.09);
  const shoeGeo = new THREE.BoxGeometry(0.11, 0.06, 0.22);

  [-0.09, 0.09].forEach((lx) => {
    const leg = new THREE.Group();
    leg.position.set(lx, 0.02, 0.02);
    if (personData.standing) {
      const thigh = new THREE.Mesh(thighGeo, suitMat);
      thigh.position.set(0, -0.22, 0);
      const calf = new THREE.Mesh(calfGeo, suitMat);
      calf.position.set(0, -0.58, 0);
      const shoe = new THREE.Mesh(shoeGeo, mats.charcoal);
      shoe.position.set(0, -0.8, 0.04);
      leg.add(thigh, calf, shoe);
    } else {
      const thigh = new THREE.Mesh(thighGeo, suitMat);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(0, 0, 0.17);
      const calf = new THREE.Mesh(calfGeo, suitMat);
      calf.position.set(0, -0.19, 0.33);
      const shoe = new THREE.Mesh(shoeGeo, mats.charcoal);
      shoe.position.set(0, -0.4, 0.38);
      leg.add(thigh, calf, shoe);
    }
    bodyGroup.add(leg);
  });

  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.11, 0);
  bodyGroup.add(upperBody);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.22), suitMat);
  torso.position.set(0, 0.23, 0);
  torso.userData = { stageId };
  upperBody.add(torso);

  const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.23), shirtMat);
  shirtFront.position.set(0, 0.25, 0.005);
  upperBody.add(shirtFront);

  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.24), zoneMat);
  tie.position.set(0, 0.23, 0.008);
  upperBody.add(tie);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.04, 0.23), borderMat);
  belt.position.set(0, 0.04, 0);
  upperBody.add(belt);

  const chestBadge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, 0.025), chestLightMat);
  chestBadge.position.set(0.11, 0.34, 0.12);
  upperBody.add(chestBadge);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.09, 10), skinMat);
  neck.position.set(0, 0.48, 0);
  upperBody.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.61, 0.01);
  upperBody.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), skinMat);
  head.scale.set(0.94, 1.06, 0.96);
  head.userData = { stageId };
  headGroup.add(head);

  const eyeGeo = new THREE.SphereGeometry(0.018, 6, 6);
  [-0.05, 0.05].forEach((ex) => {
    const eye = new THREE.Mesh(eyeGeo, mats.charcoal);
    eye.position.set(ex, 0.018, 0.14);
    headGroup.add(eye);
  });

  if (ap.glasses) {
    const frameGeo = new THREE.TorusGeometry(0.036, 0.006, 6, 14);
    [-0.05, 0.05].forEach((gx) => {
      const lens = new THREE.Mesh(frameGeo, mats.darkBronze);
      lens.position.set(gx, 0.018, 0.146);
      headGroup.add(lens);
    });
  }

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.162, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.set(0, 0.025, -0.01);
  headGroup.add(hairCap);

  const buildArm = (side) => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.22, 0.41, 0);
    upperBody.add(shoulderPivot);

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.09), suitMat);
    upperArm.position.set(0, -0.11, 0);
    shoulderPivot.add(upperArm);

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.035, 0.096), zoneMat);
    cuff.position.set(0, -0.22, 0);
    shoulderPivot.add(cuff);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.23, 0);
    shoulderPivot.add(elbowPivot);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.22, 0.075), suitMat);
    forearm.position.set(0, -0.1, 0);
    elbowPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
    hand.position.set(0, -0.22, 0.01);
    elbowPivot.add(hand);

    return { shoulderPivot, elbowPivot };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  if (personData.standing) {
    leftArm.shoulderPivot.rotation.x = -0.22;
    leftArm.elbowPivot.rotation.x = -0.35;
    rightArm.shoulderPivot.rotation.x = -0.32;
    rightArm.elbowPivot.rotation.x = -0.65;
  } else {
    leftArm.shoulderPivot.rotation.x = -0.55;
    leftArm.elbowPivot.rotation.x = -0.95;
    rightArm.shoulderPivot.rotation.x = -0.55;
    rightArm.elbowPivot.rotation.x = -0.95;
  }

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.85, 0.95),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 0.92, 0);
  hitBox.userData = { stageId };
  root.add(hitBox);
  if (registerPickable) registerPickable(hitBox);

  rootGroup.add(root);

  root.traverse((obj) => {
    if (obj.isMesh && obj.material?.visible !== false && !obj.material?.transparent) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  if (deskObj?.group) {
    deskObj.group.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  return {
    data: personData,
    isBrain: false,
    root,
    actorPivot,
    bodyGroup,
    upperBody,
    headGroup,
    leftArm,
    rightArm,
    deskObj,
    chairHalo,
    chairHaloMat,
    floorRingMat,
    chestLightMat,
    agentAccent,
    materials: [skinMat, suitMat, shirtMat, hairMat, zoneMat],
    receiveTimer: 0,
    phaseOffset: index * 0.72
  };
}

