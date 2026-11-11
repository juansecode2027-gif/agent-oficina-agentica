/**
 * ============================================================================
 * FUENTE DE DATOS INTERCAMBIABLE · PANEL PARA AGENTES DEL PROYECTO
 * ============================================================================
 * Contrato entre Claude (`3-claude/memoria/publicar.py` -> monitor `panel-agentes`)
 * y Gemini (`1-gemini/visual/app/src/offices/panel/`).
 *
 * Reglas del contrato:
 * 1. Dos implementaciones igual que `OfficeDataSource`:
 *    - `RealPanelAgentesDataSource`: lee `3-claude/memoria/feed/panel-agentes.json`
 *      (`/__panel-agentes/real.json`).
 *    - `ExamplePanelAgentesDataSource`: lee `2-contrato/datos-ejemplo/panel-agentes.ejemplo.json`
 *      (`/__panel-agentes/ejemplo.json`).
 * 2. Si el archivo real no existe, cae automáticamente al de ejemplo y activa
 *    `usingExampleFallback = true` para mostrar «datos de ejemplo» en una esquina.
 * 3. Si `version !== 1`, marca `validVersion = false` para mostrar el aviso y no dibujar.
 * 4. Cero nombres de agentes, departamentos, pasos o textos de explicación quemados aquí.
 */

export const PANEL_AGENTES_CONTRACT_VERSION = 1;

export class PanelAgentesDataSource {
  constructor(endpointUrl, sourceLabel) {
    this.endpointUrl = endpointUrl;
    this.sourceLabel = sourceLabel;
  }

  /**
   * Carga el JSON desde su ruta fija sin caché para reflejar cambios en disco al instante.
   * @returns {Promise<object|null>}
   */
  async fetchJson() {
    try {
      const response = await fetch(this.endpointUrl, {
        method: 'GET',
        cache: 'no-store',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) {
        return null;
      }
      const data = await response.json();
      if (!data || typeof data !== 'object') {
        return null;
      }
      return data;
    } catch (_err) {
      return null;
    }
  }
}

/**
 * Implementación 1: Lee el archivo real publicado por Claude en
 * `3-claude/memoria/feed/panel-agentes.json`.
 */
export class RealPanelAgentesDataSource extends PanelAgentesDataSource {
  constructor() {
    super('/__panel-agentes/real.json', '3-claude/memoria/feed/panel-agentes.json');
    this.isExampleSource = false;
  }
}

/**
 * Implementación 2: Lee el archivo de contrato de ejemplo en
 * `2-contrato/datos-ejemplo/panel-agentes.ejemplo.json`.
 */
export class ExamplePanelAgentesDataSource extends PanelAgentesDataSource {
  constructor() {
    super('/__panel-agentes/ejemplo.json', '2-contrato/datos-ejemplo/panel-agentes.ejemplo.json');
    this.isExampleSource = true;
  }
}

/**
 * Gestor que intenta primero la fuente real y cae al archivo de ejemplo si no existe.
 */
export class PanelAgentesRepository {
  constructor(
    realSource = new RealPanelAgentesDataSource(),
    exampleSource = new ExamplePanelAgentesDataSource()
  ) {
    this.realSource = realSource;
    this.exampleSource = exampleSource;
    this.lastResult = null;
  }

  /**
   * Carga y valida el contrato `panel-agentes`.
   * @returns {Promise<{
   *   ok: boolean,
   *   validVersion: boolean,
   *   versionFound: any,
   *   usingExampleFallback: boolean,
   *   isExampleData: boolean,
   *   sourcePath: string,
   *   data: object | null,
   *   errorMessage: string | null
   * }>}
   */
  async load() {
    // Permite inyectar un payload en pruebas automatizadas de estados vacíos o versión inválida
    if (typeof window !== 'undefined' && window.__panelAgentesTestOverride) {
      const rawOverride = window.__panelAgentesTestOverride;
      return this.validatePayload(rawOverride, {
        usingExampleFallback: Boolean(rawOverride.ejemplo),
        sourcePath: 'window.__panelAgentesTestOverride'
      });
    }

    const realData = await this.realSource.fetchJson();
    if (realData) {
      const res = this.validatePayload(realData, {
        usingExampleFallback: false,
        sourcePath: this.realSource.sourceLabel
      });
      this.lastResult = res;
      return res;
    }

    const exampleData = await this.exampleSource.fetchJson();
    if (exampleData) {
      const res = this.validatePayload(exampleData, {
        usingExampleFallback: true,
        sourcePath: this.exampleSource.sourceLabel
      });
      this.lastResult = res;
      return res;
    }

    const failed = {
      ok: false,
      validVersion: false,
      versionFound: null,
      usingExampleFallback: true,
      isExampleData: true,
      sourcePath: this.exampleSource.sourceLabel,
      data: null,
      errorMessage:
        'No se encontró 3-claude/memoria/feed/panel-agentes.json ni 2-contrato/datos-ejemplo/panel-agentes.ejemplo.json.'
    };
    this.lastResult = failed;
    return failed;
  }

  validatePayload(raw, { usingExampleFallback, sourcePath }) {
    const versionFound = raw?.version;
    const validVersion = versionFound === PANEL_AGENTES_CONTRACT_VERSION;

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
        )}). Se esperaba version === ${PANEL_AGENTES_CONTRACT_VERSION}.`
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
}

