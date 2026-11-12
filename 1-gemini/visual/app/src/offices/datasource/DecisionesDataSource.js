/**
 * ============================================================================
 * FUENTE DE DATOS INTERCAMBIABLE · BANDEJA DE DECISIONES DE LA OFICINA (v2)
 * ============================================================================
 * Contrato: `2-contrato/decisiones.md` / `2-contrato/decisiones.schema.json`.
 * Identidad visual de agentes: `src/offices/departments/ai_engineering_data.js`
 * y departamentos de `src/offices/tablero/tablero_data.js`.
 */

import { AI_ENGINEERING_DATA } from '../departments/ai_engineering_data.js';
import { BASELINE_DEPARTMENTS } from '../tablero/tablero_data.js';

export const DECISIONES_CONTRACT_VERSION = 1;

export class DecisionesDataSource {
  constructor(endpointUrl, sourceLabel) {
    this.endpointUrl = endpointUrl;
    this.sourceLabel = sourceLabel;
  }

  async fetchJson() {
    try {
      const response = await fetch(this.endpointUrl, {
        method: 'GET',
        cache: 'no-store',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) return null;
      const data = await response.json();
      if (!data || typeof data !== 'object') return null;
      return data;
    } catch (_err) {
      return null;
    }
  }
}

export class RealDecisionesDataSource extends DecisionesDataSource {
  constructor() {
    super('/__decisiones/real.json', 'Puente local (3-claude/memoria/feed/decisiones.json)');
    this.isExampleSource = false;
  }
}

export class ExampleDecisionesDataSource extends DecisionesDataSource {
  constructor() {
    super('/__decisiones/ejemplo.json', '2-contrato/datos-ejemplo/decisiones.ejemplo.json');
    this.isExampleSource = true;
  }
}

const DEPT_BY_ID = new Map(BASELINE_DEPARTMENTS.map((d) => [d.id, d]));

const AIE_AGENT_MAP = new Map();
if (AI_ENGINEERING_DATA.leader?.id) {
  AIE_AGENT_MAP.set(AI_ENGINEERING_DATA.leader.id, AI_ENGINEERING_DATA.leader);
}
if (Array.isArray(AI_ENGINEERING_DATA.agents)) {
  AI_ENGINEERING_DATA.agents.forEach((ag) => {
    if (ag?.id) AIE_AGENT_MAP.set(ag.id, ag);
  });
}

export function resolveDepartmentMeta(pisoId) {
  if (!pisoId) return { id: null, name: 'Toda la oficina', color: '#42A9F2' };
  const found = DEPT_BY_ID.get(pisoId);
  if (found) {
    return { id: found.id, name: found.name, color: found.color || '#42A9F2' };
  }
  return { id: pisoId, name: pisoId, color: '#42A9F2' };
}

/**
 * Resuelve nombre completo, iniciales, color, rol corto y modelo desde `ai_engineering_data.js`.
 * Si un id no existe en el catálogo, devuelve el `id` literal y un avatar neutro (nunca inventa).
 */
export function resolveAgentIdentity(agentId, pisoId) {
  const dept = resolveDepartmentMeta(pisoId);
  const cleanId = String(agentId || 'desconocido');

  if (cleanId === 'motor') {
    return {
      id: 'motor',
      name: 'Motor',
      initials: 'MT',
      color: '#42A9F2',
      shortRole: 'Orquestación',
      model: null,
      deptId: dept.id,
      deptName: dept.name,
      deptColor: dept.color,
      isMotor: true,
      known: true
    };
  }

  const found = AIE_AGENT_MAP.get(cleanId);
  if (found) {
    let cleanName = found.name || cleanId;
    const dupSuffix = ` · ${dept.name}`;
    if (dept.name && cleanName.endsWith(dupSuffix)) {
      cleanName = cleanName.slice(0, -dupSuffix.length);
    }
    return {
      id: found.id,
      name: cleanName,
      fullName: found.name || cleanId,
      initials: found.initials || cleanId.slice(0, 2).toUpperCase(),
      color: found.color || '#42A9F2',
      shortRole: found.shortRole || found.role || '',
      model: found.model || null,
      deptId: dept.id,
      deptName: dept.name,
      deptColor: dept.color,
      isMotor: false,
      known: true
    };
  }

  return {
    id: cleanId,
    name: cleanId,
    initials: 'AG',
    color: '#26385B',
    shortRole: null,
    model: null,
    deptId: dept.id,
    deptName: dept.name,
    deptColor: dept.color,
    isMotor: false,
    known: false
  };
}

export function getLeaderForFloor(pisoId) {
  if (!pisoId || pisoId === 'ai-engineering') {
    const ld = AI_ENGINEERING_DATA.leader;
    return {
      id: ld.id,
      name: ld.name,
      initials: ld.initials,
      color: ld.color,
      shortRole: ld.shortRole,
      model: ld.model
    };
  }
  const dept = DEPT_BY_ID.get(pisoId);
  const leaderAgent = dept?.agents?.[0];
  if (leaderAgent) {
    return {
      id: `lider-${pisoId}`,
      name: leaderAgent.name,
      initials: leaderAgent.name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join(''),
      color: dept.color || '#42A9F2',
      shortRole: leaderAgent.group || 'Coordina',
      model: leaderAgent.model || 'opus'
    };
  }
  return {
    id: `lider-${pisoId}`,
    name: `Líder · ${dept?.name || pisoId}`,
    initials: 'LD',
    color: '#26385B',
    shortRole: 'Coordina',
    model: null
  };
}

export class DecisionesRepository {
  constructor(
    realSource = new RealDecisionesDataSource(),
    exampleSource = new ExampleDecisionesDataSource()
  ) {
    this.realSource = realSource;
    this.exampleSource = exampleSource;
  }

  validate(raw, { usingExampleFallback, sourcePath }) {
    const versionFound = raw?.version;
    const validVersion = versionFound === DECISIONES_CONTRACT_VERSION;
    if (!validVersion) {
      return {
        ok: false,
        validVersion: false,
        versionFound,
        usingExampleFallback,
        isExampleData: Boolean(usingExampleFallback || raw?.ejemplo === true),
        sourcePath,
        data: null,
        errorMessage: `Versión de contrato incompatible (version: ${String(
          versionFound
        )}). Se esperaba version === ${DECISIONES_CONTRACT_VERSION}.`
      };
    }

    return {
      ok: true,
      validVersion: true,
      versionFound,
      usingExampleFallback,
      isExampleData: Boolean(usingExampleFallback || raw?.ejemplo === true),
      sourcePath,
      data: raw,
      errorMessage: null
    };
  }

  async load() {
    if (typeof window !== 'undefined' && window.__decisionesTestOverride) {
      const override = window.__decisionesTestOverride;
      return this.validate(override, {
        usingExampleFallback: Boolean(override?.ejemplo),
        sourcePath: 'window.__decisionesTestOverride'
      });
    }

    const realData = await this.realSource.fetchJson();
    if (realData) {
      return this.validate(realData, {
        usingExampleFallback: false,
        sourcePath: this.realSource.sourceLabel
      });
    }

    const exampleData = await this.exampleSource.fetchJson();
    if (exampleData) {
      return this.validate(exampleData, {
        usingExampleFallback: true,
        sourcePath: this.exampleSource.sourceLabel
      });
    }

    return {
      ok: false,
      validVersion: false,
      versionFound: null,
      usingExampleFallback: true,
      isExampleData: true,
      sourcePath: this.exampleSource.sourceLabel,
      data: null,
      errorMessage:
        'No se encontró el puente local ni 2-contrato/datos-ejemplo/decisiones.ejemplo.json.'
    };
  }
}

