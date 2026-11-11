/**
 * ============================================================================
 * FUENTE DE DATOS INTERCAMBIABLE: MEMORIA Y EVALS (CONCEPT 4)
 * ============================================================================
 * Encapsula los datos de ejemplo para los monitores de:
 *  - Hangar Memoria (Semantic, Episodic, Procedural -> punteros al Archivador)
 *  - Hangar Evals (Piso General + Piso Independiente por piso/orquestación/agente)
 *
 * Para conectar datos reales publicados por `3-claude/publicar.py` en el futuro,
 * basta con reemplazar o registrar un proveedor externo mediante
 * `setConcept4MemoryEvalsProvider(customProvider)` sin tocar el renderizado 3D.
 */

export class Concept4MemoryEvalsDataSource {
  getSourceInfo() {
    return {
      isExample: true,
      badge: 'DATOS DE EJEMPLO',
      sourceName: 'SimulatedMemoryEvalsDataSource'
    };
  }

  /**
   * @param {number} _elapsedSec Tiempo transcurrido para animaciones sutiles o rotaciones
   * @returns {Array<object>} Los 3 monitores del hangar Memoria
   */
  getMemoryMonitors(_elapsedSec = 0) {
    return [
      {
        id: 'semantic',
        title: '1. SEMANTIC',
        subtitle: 'Archivos .md del proyecto (no clientes)',
        countLabel: '18 docs .md (ej.)',
        accentHex: '#2dd4bf',
        pointerNote: 'Solo punteros → Archivador General',
        items: [
          'DECISIONES.md → AR://doc/decisiones',
          'ARQUITECTURA-ARNES.md → AR://doc/arnes',
          'TORRE-13-DEPTOS.md → AR://doc/torre',
          'P16-EVALS-DISENO.md → AR://doc/p16'
        ]
      },
      {
        id: 'episodic',
        title: '2. EPISODIC',
        subtitle: 'Trazas por oficina → orquestación',
        countLabel: '124 trazas (ej.)',
        accentHex: '#38bdf8',
        pointerNote: 'Cada oficina lee solo sus propias trazas',
        items: [
          'ai-eng / orq-014 → AR://traza/ai-014',
          'backend / orq-009 → AR://traza/be-009',
          'frontend / orq-021 → AR://traza/fe-021',
          'qa / orq-005 → AR://traza/qa-005'
        ]
      },
      {
        id: 'procedural',
        title: '3. PROCEDURAL',
        subtitle: 'Agentes, reglas, grafos y tests',
        countLabel: '42 grafos · 68 tests (ej.)',
        accentHex: '#a78bfa',
        pointerNote: 'Punteros a definiciones en Archivador',
        items: [
          'ai-eng / grafo-loop-v2 → AR://proc/g2',
          'seguridad / regla-rls → AR://proc/rls',
          'evals / suite-base-p16 → AR://proc/t16',
          'backend / rol-api-lead → AR://proc/rol'
        ]
      }
    ];
  }

  /**
   * @param {number} elapsedSec Para ciclar limpiamente entre las opciones de ejemplo del selector independiente
   */
  getEvalsFloorsData(elapsedSec = 0) {
    const independentScopes = [
      {
        scopeType: 'Piso de la torre',
        targetName: 'P105–P125 · AI Engineering',
        scoreSummary: '89 % (ejemplo)',
        metrics: [
          {
            category: 'Precisión de grafo',
            formula: 'pasos_válidos / total_nodos',
            valueText: '92 %',
            ratio: 0.92,
            color: '#f472b6'
          },
          {
            category: 'Uso exacto de MCP',
            formula: 'llamadas_útiles / llamadas_mcp',
            valueText: '88 %',
            ratio: 0.88,
            color: '#e879f9'
          },
          {
            category: 'Latencia Loop p95',
            formula: 't_ciclo <= objetivo_s',
            valueText: '86 %',
            ratio: 0.86,
            color: '#38bdf8'
          }
        ]
      },
      {
        scopeType: 'Orquestación',
        targetName: 'orq-014 · Arnés + trazas',
        scoreSummary: '91 % (ejemplo)',
        metrics: [
          {
            category: 'Cierre sin retrabajo',
            formula: 'corridas_1er_intento / total',
            valueText: '89 %',
            ratio: 0.89,
            color: '#f472b6'
          },
          {
            category: 'Handoff entre roles',
            formula: 'entregas_completas / handoffs',
            valueText: '94 %',
            ratio: 0.94,
            color: '#34d399'
          },
          {
            category: 'Aprobación humana',
            formula: 'aprobadas / revisadas',
            valueText: '90 %',
            ratio: 0.9,
            color: '#fbbf24'
          }
        ]
      },
      {
        scopeType: 'Agente',
        targetName: 'Nova · Pruebas y QA',
        scoreSummary: '93 % (ejemplo)',
        metrics: [
          {
            category: 'Cobertura generada',
            formula: 'casos_cubiertos / requisitos',
            valueText: '95 %',
            ratio: 0.95,
            color: '#34d399'
          },
          {
            category: 'Tasa sin falsos positivos',
            formula: '1 - (falsas_alertas / alertas)',
            valueText: '91 %',
            ratio: 0.91,
            color: '#f472b6'
          },
          {
            category: 'Casos de borde',
            formula: 'bordes_detectados / suite_borde',
            valueText: '92 %',
            ratio: 0.92,
            color: '#60a5fa'
          }
        ]
      }
    ];

    // Cada 6 s rota el alcance activo del selector para mostrar las 3 posibilidades de ejemplo
    const activeIndex = Math.floor(elapsedSec / 6) % independentScopes.length;

    return {
      sourceBadge: 'DATOS DE EJEMPLO · P16–P19 EN ESPERA DE TRAZAS REALES',
      generalFloor: {
        title: 'PISO GENERAL · ARNÉS COMPARTIDO',
        subtitle: 'Indicadores comunes a todas las oficinas (teoría y ejemplo)',
        overallScore: '92 % (ejemplo)',
        metrics: [
          {
            category: 'Contrato JSON válido',
            formula: 'salidas_válidas / total_corridas',
            valueText: '94 %',
            ratio: 0.94,
            color: '#34d399'
          },
          {
            category: 'Suite sin regresiones',
            formula: 'tests_verdes / suite_compartida',
            valueText: '91 %',
            ratio: 0.91,
            color: '#38bdf8'
          },
          {
            category: 'Eficiencia de tokens',
            formula: 'tokens_útiles / presupuesto_máx',
            valueText: '86 %',
            ratio: 0.86,
            color: '#fbbf24'
          },
          {
            category: 'Guardrails y límites',
            formula: '1 - (bloqueos / ejecuciones)',
            valueText: '98 %',
            ratio: 0.98,
            color: '#f472b6'
          }
        ]
      },
      independentFloor: {
        title: 'PISO INDEPENDIENTE · POR ALCANCE',
        subtitle: 'Evals propios separados de los generales',
        scopes: independentScopes,
        activeIndex,
        activeScope: independentScopes[activeIndex]
      }
    };
  }
}

let activeDataSource = new Concept4MemoryEvalsDataSource();

export function getConcept4MemoryEvalsDataSource() {
  return activeDataSource;
}

/**
 * Permite que `3-claude/publicar.py` o un adaptador externo inyecte los JSON reales
 * manteniendo exactamente la misma firma de `getMemoryMonitors` y `getEvalsFloorsData`.
 */
export function setConcept4MemoryEvalsDataSource(customSource) {
  if (customSource) {
    activeDataSource = customSource;
  }
}

