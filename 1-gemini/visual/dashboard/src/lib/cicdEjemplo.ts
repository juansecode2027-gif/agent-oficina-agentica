/**
 * cicdEjemplo.ts
 * ---------------------------------------------------------------------------
 * Módulo único de datos de ejemplo para la ruta `?route=cicd` (12 · Pipeline CI/CD).
 * Importa directamente los archivos JSON de ejemplo de `Documentación/Pipelines CI CD/`
 * para que luego puedan sustituirse por mediciones reales sin tocar la vista.
 *
 * Provee dos vistas de los 22 indicadores:
 * 1. `pantalla-3d` (por defecto): Coherente con la pantalla monumental 3D de 90 × 50 m
 *    al final de la línea 05 · CI/CD («De 22 indicadores: 17 en meta, 3 en atención y 2 en rojo»).
 * 2. `documentacion-json`: Los valores crudos tal cual vienen en
 *    `v1.0_2026-11-20_dashboard-pipeline-ci-cd--indicadores-FICTICIOS.json` (5 en meta, 11 en atención, 6 en rojo).
 */

import indicadoresDocJson from '../../../../../Documentación/Pipelines CI CD/v1.0_2026-11-20_dashboard-pipeline-ci-cd--indicadores-FICTICIOS.json';
import historialDocJson from '../../../../../Documentación/Pipelines CI CD/v1.0_2026-11-20_dashboard-pipeline-ci-cd--historial-FICTICIO.json';

export type CicdFaseKey = 'A' | 'B' | 'C' | 'D' | 'E' | 'T';
export type CicdEstado = 'ok' | 'atencion' | 'critico';
export type CicdComparador = '>=' | '<=' | '=';
export type CicdDecision = 'Bloquea' | 'Advierte' | 'Alerta' | 'Informa';
export type CicdFuenteEjemplo = 'pantalla-3d' | 'documentacion-json';

export interface CicdIndicador {
  id: string;
  fase: CicdFaseKey;
  estacion: string;
  indicador: string;
  definicion: string;
  valor: number;
  unidad: string;
  comparador: CicdComparador;
  meta: number;
  anterior: number;
  estado: CicdEstado;
  decision: CicdDecision;
  prioridad: number;
  recomendacion: string;
  accion_pipeline: string;
  impacto: string;
}

export interface CicdHistorialPunto {
  fecha: string;
  cumplimiento: number;
  precision_evals: number;
  latencia_p95: number;
  despliegues: number;
}

export interface CicdFaseMeta {
  key: CicdFaseKey;
  nombre: string;
  palabraTecnica: string;
  pregunta: string;
  color: string;
}

export interface CicdResumenFase {
  fase: CicdFaseKey | 'Todas';
  ok: number;
  atencion: number;
  critico: number;
  total: number;
}

export const CICD_FASES_META: Record<CicdFaseKey, CicdFaseMeta> = {
  A: {
    key: 'A',
    nombre: 'Arranque',
    palabraTecnica: 'Trigger',
    pregunta: '¿El pipeline arranca y prepara la máquina sin fallar?',
    color: '#0a5cff',
  },
  B: {
    key: 'B',
    nombre: 'Verificación',
    palabraTecnica: 'Quality gate',
    pregunta: '¿El cambio es seguro, está probado y mantiene la calidad del agente?',
    color: '#d81b60',
  },
  C: {
    key: 'C',
    nombre: 'Empaquetado',
    palabraTecnica: 'Build',
    pregunta: '¿La caja que se publica se construye bien y es liviana?',
    color: '#c98900',
  },
  D: {
    key: 'D',
    nombre: 'Entrega',
    palabraTecnica: 'Deploy',
    pregunta: '¿Los cambios llegan a producción seguido, probados y sin esperas largas?',
    color: '#0097b2',
  },
  E: {
    key: 'E',
    nombre: 'Después de publicar',
    palabraTecnica: 'Monitoring',
    pregunta: '¿La versión publicada se comporta bien con usuarios reales y se recupera rápido?',
    color: '#6d4aff',
  },
  T: {
    key: 'T',
    nombre: 'Transversal',
    palabraTecnica: 'Reporting',
    pregunta: '¿Cumplimos las buenas prácticas, el escaneo está al día y el flujo es ágil?',
    color: '#5b6576',
  },
};

export const CICD_ORDEN_FASES: CicdFaseKey[] = ['A', 'B', 'C', 'D', 'E', 'T'];

// 1. Datos crudos importados directamente de Documentación/Pipelines CI CD/*.json
export const CICD_INDICADORES_DOCUMENTACION: CicdIndicador[] =
  indicadoresDocJson as CicdIndicador[];

export const CICD_HISTORIAL_DOCUMENTACION: CicdHistorialPunto[] =
  historialDocJson as CicdHistorialPunto[];

// 2. Ajustes de la escena 3D sobre la misma estructura de 22 indicadores del JSON
//    para mantener coherencia exacta con la pantalla monumental de 90 × 50 m:
//    «De 22 indicadores: 17 en meta, 3 en atención y 2 en rojo»
const OVERRIDES_PANTALLA_3D: Record<string, Partial<CicdIndicador>> = {
  B2: {
    valor: 2,
    meta: 0,
    anterior: 2,
    estado: 'critico',
    decision: 'Bloquea',
    prioridad: 1,
    recomendacion:
      'Corregir las 2 consultas SQL que concatenan variables directamente en lugar de usar parámetros.',
    accion_pipeline:
      'Bloquear el merge mientras Semgrep reporte severidad ALTA o CRÍTICA y añadir regla en reglas/semgrep/.',
    impacto: 'Cero inyecciones SQL que comprometan la base de datos y desbloqueo del merge.',
  },
  B3: {
    valor: 0,
    meta: 0,
    anterior: 0,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  B4: {
    valor: 0,
    meta: 0,
    anterior: 0,
    estado: 'ok',
    prioridad: 9,
  },
  B5: {
    valor: 78.4,
    meta: 80,
    anterior: 77.8,
    estado: 'atencion',
    decision: 'Advierte',
    prioridad: 4,
    recomendacion:
      'Agregar pruebas al módulo de pagos y al de autenticación, que están por debajo del 70 %.',
    accion_pipeline: 'Mantener la advertencia en el PR y fallar si baja del 75 %.',
    impacto: 'Menos regresiones cuando se refactoriza el código.',
  },
  B6: {
    valor: 1,
    meta: 0,
    anterior: 1,
    estado: 'critico',
    decision: 'Bloquea',
    prioridad: 2,
    recomendacion:
      'Implementar rate-limit por usuario en la ruta del agente (/chat) con Redis.',
    accion_pipeline:
      'El escáner de la estación 8 bloquea el merge hasta que la regla pase o tenga excepción vigente.',
    impacto: 'Protección contra saturación de costos y abuso del modelo.',
  },
  B7: {
    valor: 0.91,
    meta: 0.9,
    anterior: 0.91,
    estado: 'ok',
    decision: 'Bloquea',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  C1: {
    valor: 99.1,
    meta: 98,
    anterior: 98.9,
    estado: 'ok',
    prioridad: 9,
  },
  C2: {
    valor: 1.18,
    meta: 1.5,
    anterior: 1.22,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  D1: {
    valor: 2,
    meta: 2,
    anterior: 2,
    estado: 'ok',
    prioridad: 9,
  },
  D2: {
    valor: 100,
    meta: 100,
    anterior: 100,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  D3: {
    valor: 3.2,
    meta: 4,
    anterior: 4.1,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  E1: {
    valor: 0.38,
    meta: 0.5,
    anterior: 0.42,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  E2: {
    valor: 4.8,
    meta: 5.0,
    anterior: 4.8,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  E3: {
    valor: 0.041,
    meta: 0.045,
    anterior: 0.043,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  E4: {
    valor: 1,
    meta: 1,
    anterior: 1,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  E5: {
    valor: 4.5,
    meta: 5,
    anterior: 4.8,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  T1: {
    valor: 74,
    meta: 80,
    anterior: 72,
    estado: 'atencion',
    decision: 'Informa',
    prioridad: 5,
    recomendacion:
      'Cubrir las 4 prácticas recomendadas de observabilidad y las 2 de evaluación continua.',
    accion_pipeline: 'Reflejar el avance en el dashboard semanal de la estación 18.',
    impacto: 'Mayor madurez operativa y confiabilidad ante clientes.',
  },
  T2: {
    valor: 1,
    meta: 3,
    anterior: 2,
    estado: 'ok',
    prioridad: 9,
  },
  T3: {
    valor: 0.8,
    meta: 1.5,
    anterior: 0.9,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
  T4: {
    valor: 2,
    meta: 3,
    anterior: 2,
    estado: 'ok',
    prioridad: 9,
    recomendacion: '',
    accion_pipeline: '',
    impacto: '',
  },
};

export const CICD_INDICADORES_PANTALLA_3D: CicdIndicador[] =
  CICD_INDICADORES_DOCUMENTACION.map((item) => ({
    ...item,
    ...(OVERRIDES_PANTALLA_3D[item.id] || {}),
  }));

export const CICD_HISTORIAL_PANTALLA_3D: CicdHistorialPunto[] =
  CICD_HISTORIAL_DOCUMENTACION.map((h, idx, arr) =>
    idx === arr.length - 1
      ? {
          ...h,
          cumplimiento: 74,
          precision_evals: 0.91,
          latencia_p95: 4.8,
          despliegues: 2,
        }
      : h
  );

export function obtenerDatosCicdEjemplo(fuente: CicdFuenteEjemplo = 'pantalla-3d'): {
  indicadores: CicdIndicador[];
  historial: CicdHistorialPunto[];
} {
  if (fuente === 'documentacion-json') {
    return {
      indicadores: CICD_INDICADORES_DOCUMENTACION,
      historial: CICD_HISTORIAL_DOCUMENTACION,
    };
  }
  return {
    indicadores: CICD_INDICADORES_PANTALLA_3D,
    historial: CICD_HISTORIAL_PANTALLA_3D,
  };
}

export function calcularResumenFases(indicadores: CicdIndicador[]): Record<CicdFaseKey | 'Todas', CicdResumenFase> {
  const keys: (CicdFaseKey | 'Todas')[] = ['A', 'B', 'C', 'D', 'E', 'T', 'Todas'];
  const out = {} as Record<CicdFaseKey | 'Todas', CicdResumenFase>;

  for (const f of keys) {
    const subset = f === 'Todas' ? indicadores : indicadores.filter((x) => x.fase === f);
    out[f] = {
      fase: f,
      ok: subset.filter((x) => x.estado === 'ok').length,
      atencion: subset.filter((x) => x.estado === 'atencion').length,
      critico: subset.filter((x) => x.estado === 'critico').length,
      total: subset.length,
    };
  }
  return out;
}

const COMPARADOR_SYM: Record<CicdComparador, string> = {
  '>=': '≥ ',
  '<=': '≤ ',
  '=': '',
};

export function formatearNumeroCicd(valor: number | null | undefined, unidad: string): string {
  if (valor === null || valor === undefined || Number.isNaN(Number(valor))) return '—';
  const v = Number(valor);
  if (unidad === 'USD') {
    return `US$ ${v.toFixed(3)}`;
  }
  const formatted = Number.isInteger(v) ? String(v) : Number(v.toFixed(2)).toString();
  return unidad ? `${formatted} ${unidad}` : formatted;
}

export function formatearMetaCicd(ind: CicdIndicador): string {
  const sym = COMPARADOR_SYM[ind.comparador] ?? '';
  return `${sym}${formatearNumeroCicd(ind.meta, ind.unidad)}`;
}

export function calcularTendenciaIndicador(ind: CicdIndicador): {
  tipo: 'good' | 'bad' | 'same';
  texto: string;
} {
  const v = Number(ind.valor);
  const a = Number(ind.anterior);
  if (v === a) {
    return { tipo: 'same', texto: '= Igual' };
  }
  const convieneSubir = ind.comparador === '>=';
  const mejoro = convieneSubir ? v > a : v < a;
  const flecha = v > a ? '↑ ' : '↓ ';
  return {
    tipo: mejoro ? 'good' : 'bad',
    texto: `${flecha}${mejoro ? 'Mejoró' : 'Empeoró'}`,
  };
}

const MESES_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function formatearFechaEscaneo(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return `${d.getUTCDate()} ${MESES_ES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatearFechaCorta(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return `${d.getUTCDate()} ${MESES_ES[d.getUTCMonth()]}`;
}

export function obtenerFraseUrgente(indicadores: CicdIndicador[]): string {
  const criticos = indicadores
    .filter((x) => x.estado === 'critico')
    .sort((a, b) => a.prioridad - b.prioridad)
    .map((x) => x.indicador.toLowerCase());

  if (criticos.length === 0) return 'nada crítico en este escaneo';
  if (criticos.length === 1) return criticos[0];
  return `${criticos.slice(0, -1).join(', ')} y ${criticos[criticos.length - 1]}`;
}

export function obtenerIndicadoresFueraDeMeta(
  indicadores: CicdIndicador[],
  faseFiltro: CicdFaseKey | '' = ''
): CicdIndicador[] {
  return indicadores
    .filter((x) => x.estado !== 'ok' && (!faseFiltro || x.fase === faseFiltro))
    .sort((a, b) => {
      if (a.prioridad !== b.prioridad) return a.prioridad - b.prioridad;
      if (a.estado === 'critico' && b.estado !== 'critico') return -1;
      if (a.estado !== 'critico' && b.estado === 'critico') return 1;
      return 0;
    });
}
