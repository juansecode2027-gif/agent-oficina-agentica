/**
 * ============================================================================
 * FUENTE DE DATOS INTERCAMBIABLE · HANGAR ARCHIVADOR GENERAL (v1)
 * ============================================================================
 * Contrato: `2-contrato/archivador.md` y `2-contrato/archivador.schema.json`.
 *
 * Sigue el mismo patrón que PanelAgentesDataSource y DecisionesDataSource:
 * 1. Rutas fijas:
 *    - Real: `/__archivador/real.json` (`3-claude/memoria/feed/archivador.json`)
 *    - Ejemplo: `/__archivador/ejemplo.json` (`2-contrato/datos-ejemplo/archivador.ejemplo.json`)
 * 2. Si el archivo real no existe o está vacío (sin archivos), cae automáticamente
 *    al de ejemplo y muestra la insignia «DATOS DE EJEMPLO».
 * 3. Si `data.ejemplo === true`, también muestra la insignia.
 * 4. Toda la información entra por este repositorio, sin textos fijos en la escena.
 */

export const ARCHIVADOR_CONTRACT_VERSION = 1;

export class ArchivadorDataSource {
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

export class RealArchivadorDataSource extends ArchivadorDataSource {
  constructor() {
    super('/__archivador/real.json', '3-claude/memoria/feed/archivador.json');
    this.isExampleSource = false;
  }
}

export class ExampleArchivadorDataSource extends ArchivadorDataSource {
  constructor() {
    super('/__archivador/ejemplo.json', '2-contrato/datos-ejemplo/archivador.ejemplo.json');
    this.isExampleSource = true;
  }
}

export class ArchivadorRepository {
  constructor(
    realSource = new RealArchivadorDataSource(),
    exampleSource = new ExampleArchivadorDataSource()
  ) {
    this.realSource = realSource;
    this.exampleSource = exampleSource;
    this.lastResult = null;
  }

  async load(forceReload = false) {
    if (!forceReload && this.lastResult?.ok) {
      return this.lastResult;
    }

    // Permite inyectar override para pruebas automáticas (ej. estado vacío)
    if (typeof window !== 'undefined' && window.__archivadorTestOverride) {
      const override = window.__archivadorTestOverride;
      const res = this.validatePayload(override, {
        usingExampleFallback: Boolean(override.ejemplo),
        sourcePath: 'window.__archivadorTestOverride'
      });
      this.lastResult = res;
      return res;
    }

    // 1. Intentar fuente real
    const realData = await this.realSource.fetchJson();
    const realHasFiles =
      realData &&
      Array.isArray(realData.archivos) &&
      realData.archivos.length > 0;

    if (realData && realHasFiles) {
      const res = this.validatePayload(realData, {
        usingExampleFallback: false,
        sourcePath: this.realSource.sourceLabel
      });
      if (res.ok) {
        this.lastResult = res;
        return res;
      }
    }

    // 2. Si el real no existe o está vacío, caer al de ejemplo
    const exampleData = await this.exampleSource.fetchJson();
    if (exampleData) {
      const res = this.validatePayload(exampleData, {
        usingExampleFallback: true,
        sourcePath: this.exampleSource.sourceLabel
      });
      this.lastResult = res;
      return res;
    }

    // 3. Fallo total
    const failed = {
      ok: false,
      validVersion: false,
      isExample: true,
      usingExampleFallback: true,
      sourcePath: this.exampleSource.sourceLabel,
      data: null,
      errorMessage: 'No se encontró 3-claude/memoria/feed/archivador.json ni archivador.ejemplo.json.'
    };
    this.lastResult = failed;
    return failed;
  }

  validatePayload(raw, { usingExampleFallback, sourcePath }) {
    const versionFound = raw?.version;
    const validVersion = versionFound === ARCHIVADOR_CONTRACT_VERSION;

    if (!validVersion) {
      return {
        ok: false,
        validVersion: false,
        isExample: Boolean(usingExampleFallback || raw?.ejemplo === true),
        usingExampleFallback,
        sourcePath,
        data: null,
        errorMessage: `Versión de contrato incompatible (version: ${String(
          versionFound
        )}). Se esperaba version === ${ARCHIVADOR_CONTRACT_VERSION}.`
      };
    }

    const isExample = Boolean(usingExampleFallback || raw?.ejemplo === true);

    return {
      ok: true,
      validVersion: true,
      isExample,
      usingExampleFallback,
      sourcePath,
      data: raw,
      errorMessage: null
    };
  }
}

let _archivadorRepoInstance = null;

export function getArchivadorRepository() {
  if (!_archivadorRepoInstance) {
    _archivadorRepoInstance = new ArchivadorRepository();
  }
  return _archivadorRepoInstance;
}

/**
 * Formatea un número de bytes en unidades legibles (B, KB, MB)
 */
export function formatArchivadorBytes(bytes) {
  if (typeof bytes !== 'number' || isNaN(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Mapeo oficial de grupos y colores de estado (contrato archivador.md)
 */
export const ARCHIVADOR_ESTADOS_MAP = {
  espera_aprobacion: {
    id: 'espera_aprobacion',
    nombre: 'Espera tu visto bueno',
    grupo: 'atencion',
    colorKey: 'ambar',
    hex: '#f59e0b',
    badgeBg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(245, 158, 11, 0.45)'
  },
  en_curso: {
    id: 'en_curso',
    nombre: 'En curso',
    grupo: 'atencion',
    colorKey: 'ambar',
    hex: '#f59e0b',
    badgeBg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(245, 158, 11, 0.45)'
  },
  pausada: {
    id: 'pausada',
    nombre: 'Pausada',
    grupo: 'atencion',
    colorKey: 'ambar',
    hex: '#f59e0b',
    badgeBg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(245, 158, 11, 0.45)'
  },
  aprobada: {
    id: 'aprobada',
    nombre: 'Aprobada',
    grupo: 'bien',
    colorKey: 'verde',
    hex: '#22c55e',
    badgeBg: 'rgba(34, 197, 94, 0.16)',
    border: 'rgba(34, 197, 94, 0.45)'
  },
  rechazada: {
    id: 'rechazada',
    nombre: 'Rechazada',
    grupo: 'problema',
    colorKey: 'rojo',
    hex: '#ef4444',
    badgeBg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.45)'
  },
  escalada: {
    id: 'escalada',
    nombre: 'Escalada a Juanse',
    grupo: 'problema',
    colorKey: 'rojo',
    hex: '#ef4444',
    badgeBg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.45)'
  },
  tope: {
    id: 'tope',
    nombre: 'Tope de tokens alcanzado',
    grupo: 'problema',
    colorKey: 'rojo',
    hex: '#ef4444',
    badgeBg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.45)'
  },
  fallida: {
    id: 'fallida',
    nombre: 'Fallida',
    grupo: 'problema',
    colorKey: 'rojo',
    hex: '#ef4444',
    badgeBg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.45)'
  },
  sin_traza: {
    id: 'sin_traza',
    nombre: 'Sin traza',
    grupo: 'desconocido',
    colorKey: 'gris',
    hex: '#94a3b8',
    badgeBg: 'rgba(148, 163, 184, 0.16)',
    border: 'rgba(148, 163, 184, 0.45)'
  }
};

export const GRUPO_ESTADO_COLOR = {
  problema: '#ef4444',
  atencion: '#f59e0b',
  bien: '#22c55e',
  desconocido: '#94a3b8'
};
