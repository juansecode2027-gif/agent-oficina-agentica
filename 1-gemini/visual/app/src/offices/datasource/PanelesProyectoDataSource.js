/**
 * ============================================================================
 * FUENTE DE DATOS INTERCAMBIABLE · PANELES DEL PROYECTO («DOS PUERTAS»)
 * ============================================================================
 * Implementa el mismo patrón que `PanelAgentesDataSource`:
 *  1. `RealPanelesProyectoDataSource`: lee `3-claude/memoria/feed/paneles-proyecto.json`
 *     (`/__paneles-proyecto/real.json`).
 *  2. `ExamplePanelesProyectoDataSource`: lee `2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json`
 *     (`/__paneles-proyecto/ejemplo.json`).
 *  3. Si el archivo real no existe, cae automáticamente al de ejemplo y activa
 *     `usingExampleFallback = true` / `isExampleData = true`.
 *  4. Si `version !== 1`, marca `validVersion = false` para avisar y no dibujar.
 *  5. Cero nombres de agentes, repositorios, cifras o textos quemados aquí.
 */

import { PanelAgentesRepository } from './PanelAgentesDataSource.js';

export const PANELES_PROYECTO_CONTRACT_VERSION = 1;

export class PanelesProyectoDataSource {
  constructor(endpointUrl, sourceLabel) {
    this.endpointUrl = endpointUrl;
    this.sourceLabel = sourceLabel;
  }

  /**
   * Lee el JSON del endpoint configurado sin caché.
   * @returns {Promise<object|null>}
   */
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

export class RealPanelesProyectoDataSource extends PanelesProyectoDataSource {
  constructor() {
    super('/__paneles-proyecto/real.json', '3-claude/memoria/feed/paneles-proyecto.json');
    this.isExampleSource = false;
  }
}

export class ExamplePanelesProyectoDataSource extends PanelesProyectoDataSource {
  constructor() {
    super(
      '/__paneles-proyecto/ejemplo.json',
      '2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json'
    );
    this.isExampleSource = true;
  }
}

export class PanelesProyectoRepository {
  constructor(
    realSource = new RealPanelesProyectoDataSource(),
    exampleSource = new ExamplePanelesProyectoDataSource(),
    panelAgentesRepo = new PanelAgentesRepository()
  ) {
    this.realSource = realSource;
    this.exampleSource = exampleSource;
    this.panelAgentesRepo = panelAgentesRepo;
  }

  validatePayload(raw, { usingExampleFallback, sourcePath }) {
    const versionFound = raw?.version;
    const validVersion = versionFound === PANELES_PROYECTO_CONTRACT_VERSION;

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
        )}). Se esperaba version === ${PANELES_PROYECTO_CONTRACT_VERSION}.`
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

  /**
   * Carga los datos del proyecto y la lista de agentes de la fábrica desde `/__panel-agentes/...`.
   */
  async load() {
    const [realData, agentsResult] = await Promise.all([
      typeof window !== 'undefined' && window.__panelesProyectoTestOverride
        ? Promise.resolve(null)
        : this.realSource.fetchJson(),
      this.panelAgentesRepo.load().catch(() => null)
    ]);

    let proyectoResult = null;
    if (typeof window !== 'undefined' && window.__panelesProyectoTestOverride) {
      const override = window.__panelesProyectoTestOverride;
      proyectoResult = this.validatePayload(override, {
        usingExampleFallback: Boolean(override?.ejemplo),
        sourcePath: 'window.__panelesProyectoTestOverride'
      });
    } else if (realData) {
      proyectoResult = this.validatePayload(realData, {
        usingExampleFallback: false,
        sourcePath: this.realSource.sourceLabel
      });
    } else {
      const exampleData = await this.exampleSource.fetchJson();
      if (exampleData) {
        proyectoResult = this.validatePayload(exampleData, {
          usingExampleFallback: true,
          sourcePath: this.exampleSource.sourceLabel
        });
      } else {
        proyectoResult = {
          ok: false,
          validVersion: false,
          versionFound: null,
          usingExampleFallback: true,
          isExampleData: true,
          sourcePath: this.exampleSource.sourceLabel,
          data: null,
          errorMessage:
            'No se encontró 3-claude/memoria/feed/paneles-proyecto.json ni 2-contrato/datos-ejemplo/paneles-proyecto.ejemplo.json.'
        };
      }
    }

    const depts = Array.isArray(agentsResult?.data?.departamentos)
      ? agentsResult.data.departamentos
      : [];
    const fabricaDept = depts.find((d) => d.id === 'ai-engineering') || depts[0] || null;
    const fabricaAgents = Array.isArray(fabricaDept?.agentes) ? fabricaDept.agentes : [];

    return {
      ...proyectoResult,
      fabricaDeptId: fabricaDept?.id || null,
      fabricaAgents,
      agentsSourceIsExample: Boolean(
        agentsResult?.usingExampleFallback || agentsResult?.isExampleData
      )
    };
  }
}

