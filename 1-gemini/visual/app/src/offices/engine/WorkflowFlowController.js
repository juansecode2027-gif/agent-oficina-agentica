/**
 * ============================================================================
 * CONTROLADOR DEL FLUJO NUMERADO (1 → 17), OLAS PARALELAS Y 4 ESTADOS EN VIVO
 * ============================================================================
 * Calcula dinámicamente desde `orquestaciones[0].pasos` (real o respaldo):
 * - Los pasos asignados a cada persona (`Líder 2 · 4 · 16`, `Evaluador 6 · 14`, `Juanse 3 · 17`).
 * - La ruta luminosa 1 → 17 sobre el piso de nogal con insignias, flechas,
 *   marcos para olas en paralelo y trazos punteados `vuelve_a`.
 * - Las esferas ámbar que se dividen al entrar a olas en paralelo y convergen al salir.
 * - La instantánea de los 4 estados visibles (Trabajando / En espera / Terminó / Esperando a Juanse)
 *   diferenciando claramente `corrida` real vs `SIMULACIÓN`.
 */

import * as THREE from 'three';

function makeFloorStepBadge(text, accentColor = '#F2A541') {
  const cv = document.createElement('canvas');
  cv.width = 96;
  cv.height = 96;
  const ctx = cv.getContext('2d');
  ctx.beginPath();
  ctx.arc(48, 48, 38, 0, Math.PI * 2);
  ctx.fillStyle = '#1E1611';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  ctx.fillStyle = '#FAF4EB';
  ctx.font = '600 38px "JetBrains Mono", "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(text), 48, 50);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.userData.disposeTex = tex;
  return mesh;
}

function makeFloorWaveTag(text, accentColor) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 96;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = 'rgba(24, 18, 14, 0.92)';
  ctx.beginPath();
  ctx.roundRect(12, 14, 488, 68, 34);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  ctx.fillStyle = '#FAF4EB';
  ctx.font = '500 27px "JetBrains Mono", "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 49);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.6), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.userData.disposeTex = tex;
  return mesh;
}

function addFloorArrowSegment(targetGroup, pFrom, pTo, colorHex, yLevel, dashed, curveSide) {
  const start = new THREE.Vector3(pFrom.x, yLevel, pFrom.z);
  const end = new THREE.Vector3(pTo.x, yLevel, pTo.z);
  const dir = end.clone().sub(start);
  if (dir.length() < 0.25) return null;

  const normDir = dir.clone().normalize();
  const perp = new THREE.Vector3(-normDir.z, 0, normDir.x);
  const mid = start.clone().lerp(end, 0.5).addScaledVector(perp, curveSide);
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const geom = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));

  let lineObj;
  if (dashed) {
    const mat = new THREE.LineDashedMaterial({
      color: new THREE.Color(colorHex),
      dashSize: 0.26,
      gapSize: 0.18,
      transparent: true,
      opacity: 0.44
    });
    lineObj = new THREE.Line(geom, mat);
    lineObj.computeLineDistances();
  } else {
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: 0.56
    });
    lineObj = new THREE.Line(geom, mat);
  }
  targetGroup.add(lineObj);

  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.26, 8),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: dashed ? 0.48 : 0.72
    })
  );
  cone.position.copy(curve.getPoint(0.56));
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(0.56).normalize());
  targetGroup.add(cone);

  return curve;
}

/**
 * Construye `steps17`, `flowStages`, `stepNumsByPerson` y `flowPhases`
 * únicamente a partir del arreglo `pasos` de `orquestaciones[0]`.
 */
export function buildWorkflowFromJsonSteps(rawPasos, personById) {
  const pasos = Array.isArray(rawPasos) ? rawPasos : [];
  const stepNumsByPerson = new Map();

  const steps17 = pasos.map((p, idx) => {
    const num = idx + 1;
    const isApproval = p.tipo === 'aprobacion' || !(p.agentes && p.agentes.length);
    const actor = isApproval ? 'juanse' : p.agentes[0];
    const actorPerson = personById.get(actor);
    if (!stepNumsByPerson.has(actor)) stepNumsByPerson.set(actor, []);
    stepNumsByPerson.get(actor).push(num);

    const label =
      p.id === 'responder-preguntas'
        ? '[responder preguntas]'
        : p.id === 'aprobacion'
          ? '[aprobación]'
          : p.nombre || p.id;

    const wave =
      p.grupo_paralelo === 'ola-1'
        ? 'Ola 1'
        : p.grupo_paralelo === 'ola-2'
          ? 'Ola 2'
          : p.grupo_paralelo === 'revisar'
            ? 'Revisión'
            : isApproval
              ? 'Aprobación'
              : actorPerson?.shortRole || 'Paso';

    return {
      num,
      id: p.id,
      label,
      tipo: p.tipo || 'paso',
      actor,
      actorLabel: actorPerson ? actorPerson.shortName : actor,
      wave,
      grupo_paralelo: p.grupo_paralelo || null,
      vuelve_a: Array.isArray(p.vuelve_a) ? p.vuelve_a : []
    };
  });

  const flowStages = [];
  steps17.forEach((st) => {
    const prev = flowStages[flowStages.length - 1];
    if (st.grupo_paralelo && prev && prev.parallelGroup === st.grupo_paralelo) {
      prev.steps.push(st);
    } else {
      flowStages.push({
        stageIndex: flowStages.length,
        parallelGroup: st.grupo_paralelo || null,
        steps: [st]
      });
    }
  });

  const flowPhases = [
    { title: 'Entrada (1 a 3)', steps: steps17.slice(0, 3) },
    { title: 'Plan y diseño (4 a 6)', steps: steps17.slice(3, 6) },
    { title: 'Ola 1 (7 a 10)', steps: steps17.slice(6, 10) },
    { title: 'Ola 2 y orquestación (11 a 13)', steps: steps17.slice(10, 13) },
    { title: 'Revisión (14 y 15)', steps: steps17.slice(13, 15) },
    { title: 'Cierre (16 y 17)', steps: steps17.slice(15) }
  ].filter((ph) => ph.steps.length > 0);

  return { steps17, flowStages, stepNumsByPerson, flowPhases };
}

/**
 * Dibuja sobre el piso de nogal la ruta luminosa numerada 1 → 17, los marcos
 * de las olas en paralelo y las líneas punteadas de regreso (`vuelve_a`).
 */
export function rebuildFloorFlowRoute({ floorFlowGroup, steps17, flowStages, personById }) {
  while (floorFlowGroup.children.length > 0) {
    const c = floorFlowGroup.children.pop();
    if (c.userData?.disposeTex) c.userData.disposeTex.dispose();
    if (c.geometry) c.geometry.dispose();
    if (c.material) c.material.dispose();
  }

  if (steps17.length > 0) {
    const p1 = personById.get(steps17[0].actor);
    if (p1) {
      const b1 = makeFloorStepBadge(String(steps17[0].num), '#F2A541');
      b1.position.set(p1.deskPos[0] + 0.95, 0.042, p1.deskPos[1] + 0.95);
      floorFlowGroup.add(b1);
    }
  }

  for (let sIdx = 0; sIdx < flowStages.length - 1; sIdx++) {
    const fromStage = flowStages[sIdx];
    const toStage = flowStages[sIdx + 1];

    if (toStage.steps.length > 1) {
      const anchorFrom = personById.get(fromStage.steps[0].actor);
      if (!anchorFrom) continue;
      toStage.steps.forEach((toStep, bi) => {
        const pTo = personById.get(toStep.actor);
        if (!pTo) return;
        const side = (bi - (toStage.steps.length - 1) / 2) * 0.35;
        const curve = addFloorArrowSegment(
          floorFlowGroup,
          { x: anchorFrom.deskPos[0], z: anchorFrom.deskPos[1] },
          { x: pTo.deskPos[0], z: pTo.deskPos[1] },
          '#F2A541',
          0.036,
          false,
          side
        );
        if (curve) {
          const pt = curve.getPoint(0.76);
          const badge = makeFloorStepBadge(String(toStep.num), '#F2A541');
          badge.position.set(pt.x, 0.042, pt.z);
          floorFlowGroup.add(badge);
        }
      });
    } else if (fromStage.steps.length > 1) {
      const toStep = toStage.steps[0];
      const pTo = personById.get(toStep.actor);
      if (!pTo) continue;
      fromStage.steps.forEach((fromStep, bi) => {
        const pFrom = personById.get(fromStep.actor);
        if (!pFrom) return;
        const side = (bi - (fromStage.steps.length - 1) / 2) * 0.25;
        addFloorArrowSegment(
          floorFlowGroup,
          { x: pFrom.deskPos[0], z: pFrom.deskPos[1] },
          { x: pTo.deskPos[0], z: pTo.deskPos[1] },
          '#F2A541',
          0.036,
          false,
          side
        );
      });
      const anchorFrom = personById.get(fromStage.steps[Math.floor(fromStage.steps.length / 2)].actor);
      if (anchorFrom) {
        const bPt = new THREE.Vector3(anchorFrom.deskPos[0], 0.042, anchorFrom.deskPos[1]).lerp(
          new THREE.Vector3(pTo.deskPos[0], 0.042, pTo.deskPos[1]),
          0.76
        );
        const badge = makeFloorStepBadge(String(toStep.num), '#F2A541');
        badge.position.copy(bPt);
        floorFlowGroup.add(badge);
      }
    } else {
      const fromStep = fromStage.steps[0];
      const toStep = toStage.steps[0];
      const pFrom = personById.get(fromStep.actor);
      const pTo = personById.get(toStep.actor);
      if (!pFrom || !pTo) continue;
      const curveSide = toStep.num % 2 === 0 ? 0.55 : -0.55;
      const segColor = toStep.tipo === 'aprobacion' ? '#E8C26A' : '#F2A541';
      const curve = addFloorArrowSegment(
        floorFlowGroup,
        { x: pFrom.deskPos[0], z: pFrom.deskPos[1] },
        { x: pTo.deskPos[0], z: pTo.deskPos[1] },
        segColor,
        0.036,
        false,
        curveSide
      );
      if (curve) {
        const pt = curve.getPoint(0.75);
        const badge = makeFloorStepBadge(String(toStep.num), segColor);
        badge.position.set(pt.x, 0.042, pt.z);
        floorFlowGroup.add(badge);
      }
    }
  }

  const waveMeta = {
    'ola-1': { text: 'Ola 1 · pasos 7 a 10', color: '#4ECDC4' },
    'ola-2': { text: 'Ola 2 · pasos 11 y 12', color: '#6A93E6' },
    revisar: { text: 'Revisión · pasos 14 y 15', color: '#D97AB8' }
  };

  flowStages.forEach((st) => {
    if (!st.parallelGroup || st.steps.length < 2) return;
    const meta = waveMeta[st.parallelGroup] || {
      text: `${st.parallelGroup} · pasos ${st.steps[0].num} a ${st.steps[st.steps.length - 1].num}`,
      color: '#F2A541'
    };
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    st.steps.forEach((s) => {
      const p = personById.get(s.actor);
      if (!p) return;
      minX = Math.min(minX, p.deskPos[0]);
      maxX = Math.max(maxX, p.deskPos[0]);
      minZ = Math.min(minZ, p.deskPos[1]);
      maxZ = Math.max(maxZ, p.deskPos[1]);
    });
    if (!Number.isFinite(minX)) return;
    minX -= 1.35;
    maxX += 1.35;
    minZ -= 1.15;
    maxZ += 1.35;

    const framePts = [
      new THREE.Vector3(minX, 0.032, minZ),
      new THREE.Vector3(maxX, 0.032, minZ),
      new THREE.Vector3(maxX, 0.032, maxZ),
      new THREE.Vector3(minX, 0.032, maxZ)
    ];
    const frameGeo = new THREE.BufferGeometry().setFromPoints(framePts);
    const frameMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(meta.color),
      transparent: true,
      opacity: 0.72
    });
    floorFlowGroup.add(new THREE.LineLoop(frameGeo, frameMat));

    const plaque = makeFloorWaveTag(meta.text, meta.color);
    plaque.position.set((minX + maxX) * 0.5, 0.046, minZ - 0.34);
    floorFlowGroup.add(plaque);
  });

  const drawnReturnPairs = new Set();
  steps17.forEach((st) => {
    if (!st.vuelve_a || !st.vuelve_a.length) return;
    const pFrom = personById.get(st.actor);
    if (!pFrom) return;
    st.vuelve_a.forEach((ret, ri) => {
      const targetStep = steps17.find((candidate) => candidate.id === ret.destino);
      if (!targetStep) return;
      const pTo = personById.get(targetStep.actor);
      if (!pTo || pFrom.id === pTo.id) return;
      const key = `${pFrom.id}->${pTo.id}`;
      if (drawnReturnPairs.has(key)) return;
      drawnReturnPairs.add(key);

      addFloorArrowSegment(
        floorFlowGroup,
        { x: pFrom.deskPos[0], z: pFrom.deskPos[1] },
        { x: pTo.deskPos[0], z: pTo.deskPos[1] },
        ret.cuando === 'rechaza' ? '#E8C26A' : '#C25B9A',
        0.04,
        true,
        (ri % 2 === 0 ? 1 : -1) * 0.85
      );
    });
  });
}

/**
 * Calcula los 4 estados visibles por persona (`working`, `waiting`, `done`,
 * `waiting_juanse`, más `deciding` para Juanse) y sus etiquetas.
 */
export function computePersonStatesSnapshot({
  flowStages,
  steps17,
  allPeople,
  activeStageIdx,
  isLiveRun,
  liveCorridaData
}) {
  let curStage = flowStages[activeStageIdx % Math.max(1, flowStages.length)];
  let curSteps = curStage ? curStage.steps : [];
  const finishedNums = new Set();

  if (isLiveRun && liveCorridaData) {
    const activeId = liveCorridaData.paso_actual || null;
    const timeline = Array.isArray(liveCorridaData.linea_de_tiempo)
      ? liveCorridaData.linea_de_tiempo
      : [];
    timeline.forEach((entry) => {
      const st = steps17.find((s) => s.id === entry.paso || s.id === entry.id);
      if (st && (entry.estado === 'completado' || entry.estado === 'hecho')) {
        finishedNums.add(st.num);
      }
    });
    const liveStage = flowStages.find((fg) => fg.steps.some((s) => s.id === activeId));
    if (liveStage) {
      curStage = liveStage;
      curSteps = liveStage.steps;
    }
  } else if (curStage) {
    for (let i = 0; i < curStage.stageIndex; i++) {
      flowStages[i].steps.forEach((s) => finishedNums.add(s.num));
    }
  }

  const workingNums = new Set(curSteps.map((s) => s.num));
  const isApprovalGate = curSteps.some((s) => s.tipo === 'aprobacion');
  const byId = new Map();

  allPeople.forEach((p) => {
    const myActiveStep = curSteps.find((s) => s.actor === p.id);
    const mySteps = steps17.filter((s) => s.actor === p.id);
    const hasFinishedBefore = mySteps.some((s) => finishedNums.has(s.num));

    if (isApprovalGate && p.id === 'juanse') {
      const apStep = curSteps.find((s) => s.tipo === 'aprobacion') || curSteps[0];
      byId.set(p.id, {
        status: 'deciding',
        stepNum: apStep?.num || null,
        label: `decidiendo · paso ${apStep?.num || ''}`
      });
    } else if (isApprovalGate && p.id === 'lider-ai-engineering') {
      const apStep = curSteps.find((s) => s.tipo === 'aprobacion') || curSteps[0];
      byId.set(p.id, {
        status: 'waiting_juanse',
        stepNum: apStep?.num || null,
        label: 'esperando a Juanse'
      });
    } else if (myActiveStep) {
      byId.set(p.id, {
        status: 'working',
        stepNum: myActiveStep.num,
        label: `trabajando · paso ${myActiveStep.num}`
      });
    } else if (hasFinishedBefore) {
      byId.set(p.id, { status: 'done', stepNum: null, label: '' });
    } else {
      byId.set(p.id, { status: 'waiting', stepNum: null, label: '' });
    }
  });

  return { curStage, curSteps, workingNums, finishedNums, isApprovalGate, byId };
}

