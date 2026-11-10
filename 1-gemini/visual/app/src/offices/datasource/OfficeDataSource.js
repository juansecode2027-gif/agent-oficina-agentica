/**
 * ============================================================================
 * INTERFAZ INTERCAMBIABLE DE FUENTE DE DATOS DEL ARNÉS Y DE LA OFICINA
 * ============================================================================
 * Separa por completo el origen de los datos (simulación en memoria hoy vs.
 * lector de trazas JSONL reales de `3-claude/memoria/episodica/crudas/...` mañana)
 * de los renderizadores Canvas 2D de las pantallas (`OfficeScreenRenderers.js`).
 *
 * Los renderizadores de pantalla SOLO consumen el DTO retornado por `getSnapshot()`.
 */

export class OfficeDataSource {
  constructor(departmentData) {
    this.departmentData = departmentData;
  }

  /**
   * Devuelve una instantánea normalizada para la pantalla gigante y los monitores.
   * @param {number} _elapsed Tiempo transcurrido en segundos
   * @param {Map<string, object>} _agentRuntimeStates Estado vivo de cada agente en la escena 3D
   * @returns {object} Snapshot agnóstico de la fuente
   */
  getSnapshot(_elapsed, _agentRuntimeStates) {
    throw new Error('OfficeDataSource.getSnapshot() debe ser implementado por la subclase');
  }

  /**
   * Notifica a la fuente cuando el Creador (Juan) o el Líder inicia una nueva orden.
   * @param {object} _instruction
   */
   recordInstructionDispatch(_instruction) {}
}

/**
 * Implementación 1 (Activa hoy): Fuente de datos simulada pero fiel al esquema
 * real de `3-claude/arnes/grafo/ai-engineering.json` y `3-claude/arnes/motor/trazas.py`
 * (`sim-aie-1.jsonl` / `sim-aie-2.jsonl`).
 */
export class SimulatedHarnessDataSource extends OfficeDataSource {
  constructor(departmentData) {
    super(departmentData);
    this.runCounter = 2;
    this.currentRunId = 'sim-aie-2';
    this.currentLoop = 1;
    this.maxLoops = departmentData.harnessConfig?.vueltasMaximas || 3;
    this.callTokenCap = departmentData.harnessConfig?.topePorLlamada || 40000;
    this.jobTokenCap = departmentData.harnessConfig?.topeTrabajo || 760000;
    this.activeStepIndex = 0;
    this.lastStepAdvance = 0;
    this.lastInstruction = departmentData.creator.samplePrompts[0];

    // Secuencia oficial de eventos inspirada directamente en `sim-aie-2.jsonl`
    this.traceEvents = [...(departmentData.initialTraceEvents || [])];
  }

  recordInstructionDispatch(instruction) {
    this.runCounter += 1;
    this.currentRunId = `sim-aie-${this.runCounter}`;
    this.lastInstruction = instruction;
    this.activeStepIndex = 0;

    const nowIso = new Date().toISOString();
    this.traceEvents.unshift({
      corrida: this.currentRunId,
      seq: this.traceEvents.length + 1,
      ts: nowIso,
      tipo: 'corrida_iniciada',
      piso: this.departmentData.id,
      orquestacion: this.departmentData.id,
      paso: 'plan',
      agente: this.departmentData.leader.id,
      modelo: this.departmentData.leader.model,
      vuelta: this.currentLoop,
      resumen: `[simulado] Orden de Juan: ${instruction.text.slice(0, 88)}`
    });
    if (this.traceEvents.length > 14) {
      this.traceEvents.length = 14;
    }
  }

  getSnapshot(elapsed, agentRuntimeStates = new Map()) {
    const dept = this.departmentData;
    const graphSteps = dept.graphSteps || [];
    const stepIdx = Math.floor(elapsed * 0.22) % Math.max(1, graphSteps.length);
    const activeGraphStep = graphSteps[stepIdx] || {
      id: 'plan',
      label: 'Plan y activación de olas',
      agente: dept.leader.id,
      ola: 'base'
    };

    const cyclePhases = ['pensar', 'actuar', 'observar', 'verificar'];

    let totalTokens = 14800; // base del líder + pasos iniciales
    let tasksCompletedToday = 18;
    let workingCount = 0;

    const agentsHarnessList = dept.agents.map((ag, idx) => {
      const rt = agentRuntimeStates.get(ag.id) || {
        mode: 'work',
        progress: 0.5,
        tokens: ag.initialTokens || 18400,
        done: ag.initialDone || 3,
        currentTask: ag.tasks?.[0] || ag.deliverable
      };

      const isWorking = rt.mode === 'work' || rt.mode === 'receiving';
      if (isWorking) workingCount++;

      const liveTokens = Math.min(
        this.callTokenCap,
        Math.round((rt.tokens || 16000) + (isWorking ? (elapsed * 42 * ((idx % 3) + 1)) % 9500 : 0))
      );
      totalTokens += liveTokens;
      tasksCompletedToday += rt.done || 2;

      const phaseIdx = isWorking
        ? Math.floor(elapsed * 0.9 + idx * 1.3) % cyclePhases.length
        : 2; // observar / en espera

      return {
        id: ag.id,
        shortName: ag.shortName,
        name: ag.name,
        role: ag.roleTitle,
        permissionRole: ag.permissionRole,
        model: ag.model,
        color: ag.color,
        wave: ag.wave,
        optional: Boolean(ag.optional),
        status: rt.mode,
        cyclePhase: cyclePhases[phaseIdx],
        tool: ag.primaryTool,
        deliverable: ag.deliverable,
        tokensUsed: liveTokens,
        tokenCap: this.callTokenCap,
        progress: rt.progress ?? 0.5,
        currentTask: rt.currentTask || ag.deliverable
      };
    });

    const activeTargets = this.lastInstruction?.targets || [];
    const dispatches = dept.agents.map((ag, idx) => {
      const rt = agentRuntimeStates.get(ag.id);
      const isTargeted = activeTargets.includes(ag.id) || rt?.mode === 'work' || rt?.mode === 'receiving';
      const travelPhase = (elapsed * 0.65 + idx * 0.21) % 1;
      return {
        from: dept.leader.id,
        to: ag.id,
        shortName: ag.shortName,
        name: ag.name,
        color: ag.color,
        wave: ag.wave,
        model: ag.model,
        active: isTargeted,
        direction: travelPhase < 0.55 ? 'outbound' : 'inbound',
        progress: travelPhase,
        deliverable: ag.deliverable,
        status: rt?.mode || 'work'
      };
    });

    const evalPassRate = 96.8 + Math.sin(elapsed * 0.25) * 1.4;
    const baselineScore = 74.2;
    const currentScore = 93.6 + Math.cos(elapsed * 0.2) * 0.8;
    const estimatedCostUsd = (totalTokens / 1_000_000) * 4.8;

    return {
      sourceType: 'simulated-3-claude',
      sourceBadge: 'DATOS SIMULADOS · ESQUEMA 3-CLAUDE (ARNÉS v1.1)',
      timestamp: new Date().toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }),
      harness: {
        piso: dept.pisoId,
        version: dept.harnessConfig.version,
        runId: this.currentRunId,
        callTokenCap: this.callTokenCap,
        jobTokenCap: this.jobTokenCap,
        totalTokensUsed: totalTokens,
        maxLoops: this.maxLoops,
        leader: {
          id: dept.leader.id,
          name: dept.leader.name,
          role: dept.leader.role,
          model: dept.leader.model,
          deliverables: dept.leader.deliverables
        },
        agents: agentsHarnessList
      },
      orchestration: {
        graphId: dept.pisoId,
        sourceFile: dept.harnessConfig.fuenteGrafo,
        leader: dept.leader,
        activeStep: activeGraphStep,
        lastPromptText: this.lastInstruction?.text || '',
        dispatches
      },
      loop: {
        runId: this.currentRunId,
        currentLoop: this.currentLoop,
        maxLoops: this.maxLoops,
        activeStepId: activeGraphStep.id,
        activeStepLabel: activeGraphStep.label,
        activeAgentId: activeGraphStep.agente,
        baselineScore: baselineScore.toFixed(1),
        currentScore: currentScore.toFixed(1),
        testsPassed: true,
        evalPassRate: evalPassRate.toFixed(1),
        correctionLoops: dept.correctionLoops || [],
        recentEvents: this.traceEvents.slice(0, 6)
      },
      repository: {
        ...dept.simulatedRepo,
        activeRunId: this.currentRunId
      },
      metrics: {
        tasksToday: tasksCompletedToday,
        activeAgentsCount: workingCount,
        totalAgentsCount: dept.agents.length,
        evalPassRate: evalPassRate.toFixed(1),
        baselineDelta: `+${(currentScore - baselineScore).toFixed(1)}% vs línea base`,
        tokensToday: totalTokens,
        jobTokenCap: this.jobTokenCap,
        estimatedCostUsd: estimatedCostUsd.toFixed(2),
        perAgent: agentsHarnessList.map((a) => ({
          id: a.id,
          shortName: a.shortName,
          color: a.color,
          tokens: a.tokensUsed,
          status: a.status,
          model: a.model
        }))
      }
    };
  }
}

/**
 * Implementación 2 (Lista para conectar con archivos `.jsonl` reales de `3-claude/memoria/episodica/crudas/`):
 * Transforma líneas JSONL emitidas por `Trazas.emitir()` en el mismo contrato `getSnapshot()`.
 */
export class TraceJsonlDataSource extends OfficeDataSource {
  constructor(departmentData, jsonlLines = []) {
    super(departmentData);
    this.events = [];
    this.loadJsonlLines(jsonlLines);
  }

  loadJsonlLines(lines) {
    this.events = lines
      .map((line) => (typeof line === 'string' ? JSON.parse(line) : line))
      .filter(Boolean);
  }

  getSnapshot(elapsed, agentRuntimeStates = new Map()) {
    const fallback = new SimulatedHarnessDataSource(this.departmentData).getSnapshot(
      elapsed,
      agentRuntimeStates
    );
    if (!this.events.length) return fallback;

    const lastEvent = this.events[this.events.length - 1];
    fallback.sourceType = 'trace-jsonl-3-claude';
    fallback.sourceBadge = `TRAZA REAL · ${lastEvent.corrida || '3-CLAUDE'}`;
    fallback.loop.runId = lastEvent.corrida || fallback.loop.runId;
    fallback.loop.recentEvents = this.events.slice(-6).reverse();
    return fallback;
  }
}

