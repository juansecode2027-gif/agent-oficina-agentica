import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  GitBranch,
  ExternalLink,
  Filter,
  History,
  Copy,
  Check,
  HelpCircle,
  FileCode2,
  ArrowUpRight,
} from 'lucide-react';
import {
  CICD_FASES_META,
  CICD_ORDEN_FASES,
  CicdFaseKey,
  CicdEstado,
  CicdFuenteEjemplo,
  CicdIndicador,
  CicdHistorialPunto,
  obtenerDatosCicdEjemplo,
  calcularResumenFases,
  formatearNumeroCicd,
  formatearMetaCicd,
  calcularTendenciaIndicador,
  formatearFechaEscaneo,
  formatearFechaCorta,
  obtenerFraseUrgente,
  obtenerIndicadoresFueraDeMeta,
} from '../lib/cicdEjemplo';
import { cn } from '../lib/utils';

const ESTADO_LABELS: Record<CicdEstado, string> = {
  ok: 'En meta',
  atencion: 'Atención',
  critico: 'Crítico',
};

const PROMPT_ORIGINAL = `Vas a crearme un dashboard visual. Ese dashboard va a estar fusionado con el pipeline CI/CD. La idea es que muestre, de manera muy organizada, estructurada y ordenada, los indicadores que normalmente se utilizan para tomar decisiones. Esos indicadores los vas a ordenar según cada fase y en columnas. Vas a poner variables y nombres que realmente se necesiten para tomar buenas decisiones.

Hazlo como artefacto visual, donde predomine el orden, la estructura y la organización, para que la información se vea muy limpia de manera visual.

Saca un apartado dentro del dashboard donde, una vez se lleva a cabo el escaneo, se miren las métricas en función de lo que el proceso debería ser correcto. Según el pipeline CI/CD, se sugiere qué cambios debería hacer dentro del proyecto para que ese indicador se vuelva mucho más óptimo.`;

const PROMPT_TECNICO = `Crea un artefacto de tipo Data llamado «Dashboard Pipeline CI/CD».

Contexto: pipeline CI/CD en GitHub Actions con 5 fases y una transversal, 18 estaciones, y un escáner LLMOps (63 prácticas) como estación 8.
Fases: A Arranque (Trigger), B Verificación (Quality gate), C Empaquetado (Build), D Entrega (Deploy), E Después de publicar (Monitoring), T Transversal (Reporting).

Datos (dos archivos adjuntos):
- indicadores.json: 22 indicadores (A1, B7, C2, D3, E5, T4). Campos: id, fase, estacion, indicador, definicion, valor, meta, comparador (>= o <=), anterior, unidad, estado (ok, atencion, critico), decision, prioridad, recomendacion, accion_pipeline, impacto.
- historial.json: 8 escaneos con fecha y cuatro métricas (cumplimiento, precision_evals, latencia_p95, despliegues).
Los números son de muestra para el proyecto ficticio «agente-pedidos».`;

interface SparklineProps {
  historial: CicdHistorialPunto[];
  metricKey: 'cumplimiento' | 'precision_evals' | 'latencia_p95' | 'despliegues';
  indicador: CicdIndicador;
  strokeColor: string;
}

const CicdSparkline: React.FC<SparklineProps> = ({
  historial,
  metricKey,
  indicador,
  strokeColor,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!historial.length) return null;

  const W = 240;
  const H = 76;
  const ml = 6;
  const mr = 10;
  const mt = 10;
  const mb = 18;

  const pts = historial.map((h) => ({
    fecha: h.fecha,
    val: Number(h[metricKey]),
  }));

  const allValues = [...pts.map((p) => p.val), Number(indicador.meta)];
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const span = maxVal - minVal || 1;
  const pad = span * 0.18;
  const yMin = minVal - pad;
  const yMax = maxVal + pad;

  const getX = (idx: number) =>
    pts.length <= 1 ? W / 2 : ml + (idx / (pts.length - 1)) * (W - ml - mr);
  const getY = (v: number) => H - mb - ((v - yMin) / (yMax - yMin)) * (H - mt - mb);

  const pathD = pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(p.val).toFixed(1)}`)
    .join(' ');

  const metaY = getY(Number(indicador.meta));
  const lastIdx = pts.length - 1;
  const dotColor =
    indicador.estado === 'ok'
      ? '#16a34a'
      : indicador.estado === 'critico'
      ? '#dc2626'
      : '#d97706';

  return (
    <div className="relative h-[78px] mt-2.5 select-none">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full overflow-visible block"
        role="img"
        aria-label={`${indicador.indicador} en los últimos ${pts.length} escaneos frente a la meta`}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Línea de meta punteada */}
        <line
          x1={ml}
          x2={W - mr}
          y1={metaY}
          y2={metaY}
          stroke="currentColor"
          className="text-text-faint/60"
          strokeWidth={1.25}
          strokeDasharray="4 4"
        />
        <text
          x={ml}
          y={metaY < mt + 12 ? metaY + 11 : metaY - 4}
          className="fill-text-muted text-[9px] font-mono"
        >
          meta ({formatearNumeroCicd(indicador.meta, indicador.unidad)})
        </text>

        {/* Trazo histórico */}
        <path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Punto final */}
        <circle
          cx={getX(lastIdx)}
          cy={getY(pts[lastIdx].val)}
          r={4}
          fill={dotColor}
        />

        {/* Punto activo en hover */}
        {hoverIdx !== null && pts[hoverIdx] && (
          <circle
            cx={getX(hoverIdx)}
            cy={getY(pts[hoverIdx].val)}
            r={4.5}
            fill="none"
            stroke={strokeColor}
            strokeWidth={2}
          />
        )}

        {/* Fechas extremas */}
        <text x={ml} y={H - 3} className="fill-text-muted text-[10px] font-mono">
          {formatearFechaCorta(pts[0].fecha)}
        </text>
        <text
          x={W - mr}
          y={H - 3}
          textAnchor="end"
          className="fill-text-muted text-[10px] font-mono"
        >
          {formatearFechaCorta(pts[lastIdx].fecha)}
        </text>

        {/* Franjas invisibles para hover/touch */}
        {pts.map((p, idx) => {
          const bandW = (W - ml - mr) / pts.length;
          return (
            <rect
              key={p.fecha}
              x={getX(idx) - bandW / 2}
              y={0}
              width={bandW}
              height={H}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(idx)}
            />
          );
        })}
      </svg>

      {hoverIdx !== null && pts[hoverIdx] && (
        <div
          className="absolute z-20 pointer-events-none px-2 py-1 rounded-md bg-surface border border-border shadow-lg text-[11px] font-mono text-text whitespace-nowrap -translate-x-1/2 -translate-y-full"
          style={{
            left: `${Math.min(Math.max((getX(hoverIdx) / W) * 100, 20), 80)}%`,
            top: `${Math.max((getY(pts[hoverIdx].val) / H) * 100 - 6, 4)}%`,
          }}
        >
          {formatearFechaCorta(pts[hoverIdx].fecha)} ·{' '}
          <span className="font-bold">
            {formatearNumeroCicd(pts[hoverIdx].val, indicador.unidad)}
          </span>
        </div>
      )}
    </div>
  );
};

export const EstadoPill: React.FC<{ estado: CicdEstado }> = ({ estado }) => {
  if (estado === 'ok') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3 shrink-0" />
        <span>{ESTADO_LABELS.ok}</span>
      </span>
    );
  }
  if (estado === 'atencion') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 whitespace-nowrap">
        <AlertCircle className="w-3 h-3 shrink-0" />
        <span>{ESTADO_LABELS.atencion}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30 whitespace-nowrap">
      <XCircle className="w-3 h-3 shrink-0" />
      <span>{ESTADO_LABELS.critico}</span>
    </span>
  );
};

export const CicdPage: React.FC = () => {
  const [fuente, setFuente] = useState<CicdFuenteEjemplo>('pantalla-3d');
  const [faseSeleccionada, setFaseSeleccionada] = useState<CicdFaseKey | ''>('');
  const [soloAccion, setSoloAccion] = useState<boolean>(false);
  const [copiado, setCopiado] = useState<boolean>(false);

  const { indicadores, historial } = useMemo(
    () => obtenerDatosCicdEjemplo(fuente),
    [fuente]
  );

  const resumenFases = useMemo(
    () => calcularResumenFases(indicadores),
    [indicadores]
  );

  const resumenTotal = resumenFases.Todas;
  const fraseUrgente = useMemo(
    () => obtenerFraseUrgente(indicadores),
    [indicadores]
  );

  const fueraDeMeta = useMemo(
    () => obtenerIndicadoresFueraDeMeta(indicadores, faseSeleccionada),
    [indicadores, faseSeleccionada]
  );

  const totalFueraDeMeta = useMemo(
    () => obtenerIndicadoresFueraDeMeta(indicadores, '').length,
    [indicadores]
  );

  const ultimaFecha =
    historial.length > 0
      ? formatearFechaEscaneo(historial[historial.length - 1].fecha)
      : '—';

  const findInd = (id: string): CicdIndicador | undefined =>
    indicadores.find((x) => x.id === id);

  const kpiCardsConfig: {
    id: string;
    titulo: string;
    metricKey: 'cumplimiento' | 'precision_evals' | 'latencia_p95' | 'despliegues';
    color: string;
  }[] = [
    {
      id: 'T1',
      titulo: 'Cumplimiento LLMOps · transversal',
      metricKey: 'cumplimiento',
      color: '#f59e0b',
    },
    {
      id: 'B7',
      titulo: 'Precisión de evals · fase B',
      metricKey: 'precision_evals',
      color: '#10b981',
    },
    {
      id: 'E2',
      titulo: 'Latencia p95 · fase E',
      metricKey: 'latencia_p95',
      color: '#6d4aff',
    },
    {
      id: 'D1',
      titulo: 'Despliegues por semana · fase D',
      metricKey: 'despliegues',
      color: '#0097b2',
    },
  ];

  const handleToggleFaseTile = (f: CicdFaseKey) => {
    setFaseSeleccionada((prev) => (prev === f ? '' : f));
  };

  const handleCopiarPrompt = async () => {
    const texto = [
      'ENCARGO ORIGINAL',
      PROMPT_ORIGINAL,
      '',
      'ESPECIFICACIÓN TÉCNICA',
      PROMPT_TECNICO,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* 1. ENCABEZADO Y RÓTULO CLARO DE DATOS DE EJEMPLO */}
      <header id="encabezado" className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 font-mono text-xs font-bold">
                12
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
                Pipeline CI/CD · Tablero de indicadores
              </h1>

              {/* Rótulo obligatorio: Datos de ejemplo */}
              <div
                tabIndex={0}
                role="note"
                aria-label="Datos de ejemplo"
                className="group relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-help select-none"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Datos de ejemplo</span>
                <div
                  role="tooltip"
                  className="absolute left-0 top-full mt-1.5 hidden group-hover:block group-focus:block z-50 w-72 p-2.5 rounded-xl bg-surface border border-border shadow-2xl text-xs text-text font-normal pointer-events-none"
                >
                  Hoy no hay mediciones reales del pipeline. Estos 22 indicadores y 8 escaneos son datos de ejemplo importados desde Documentación/Pipelines CI CD/.
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-text-muted">
              Línea 05 · CI/CD (GitHub Actions · 18 estaciones · Escáner de 63 prácticas LLMOps en estación 8) · Proyecto de muestra «agente-pedidos» · Último escaneo:{' '}
              <span className="font-mono font-semibold text-text">{ultimaFecha}</span> · comparado con el escaneo anterior
            </p>
          </div>

          {/* Controles superiores: Selector de vista de ejemplo y enlace a escena 3D */}
          <div className="flex flex-wrap items-center gap-2 self-start">
            <div
              className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5 text-xs"
              role="group"
              aria-label="Muestra de datos de ejemplo"
            >
              <button
                type="button"
                onClick={() => setFuente('pantalla-3d')}
                aria-pressed={fuente === 'pantalla-3d'}
                className={cn(
                  'px-2.5 py-1.5 rounded-md font-medium transition cursor-pointer',
                  fuente === 'pantalla-3d'
                    ? 'bg-surface text-text shadow-2xs font-semibold'
                    : 'text-text-muted hover:text-text'
                )}
                title="Sincronizado con la pantalla monumental 3D de 90 × 50 m (17 en meta, 3 en atención, 2 en rojo)"
              >
                Escaneo Pantalla 3D (17/3/2)
              </button>
              <button
                type="button"
                onClick={() => setFuente('documentacion-json')}
                aria-pressed={fuente === 'documentacion-json'}
                className={cn(
                  'px-2.5 py-1.5 rounded-md font-medium transition cursor-pointer',
                  fuente === 'documentacion-json'
                    ? 'bg-surface text-text shadow-2xs font-semibold'
                    : 'text-text-muted hover:text-text'
                )}
                title="Muestra documental cruda de indicadores-FICTICIOS.json (5 en meta, 11 en atención, 6 en rojo)"
              >
                JSON Documentación (5/11/6)
              </button>
            </div>

            <a
              href="http://localhost:5173/?concept=concept4&ir=linea-cicd-campus"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-2 border border-border text-xs font-semibold text-text transition cursor-pointer shadow-2xs"
              title="Volar a la pantalla monumental de 90 × 50 m en la escena 3D"
            >
              <GitBranch className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
              <span>Ver en la escena 3D</span>
              <ExternalLink className="w-3 h-3 text-text-muted shrink-0" />
            </a>
          </div>
        </div>

        {/* Frase ejecutiva de resumen */}
        <div className="p-4 rounded-xl border border-border bg-surface shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="text-sm sm:text-base text-text leading-relaxed">
            De <b className="font-mono font-bold">{resumenTotal.total}</b> indicadores:{' '}
            <b className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {resumenTotal.ok} en meta
            </b>
            ,{' '}
            <b className="font-mono font-bold text-amber-600 dark:text-amber-400">
              {resumenTotal.atencion} en atención
            </b>{' '}
            y{' '}
            <b className="font-mono font-bold text-red-600 dark:text-red-400">
              {resumenTotal.critico} en rojo
            </b>
            . Lo primero por resolver:{' '}
            <span className="font-semibold text-red-600 dark:text-red-400">
              {fraseUrgente}
            </span>
            .
          </div>

          <div className="flex items-center gap-3 text-xs font-mono shrink-0">
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
              <i className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              {resumenTotal.ok} OK
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold">
              <i className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              {resumenTotal.atencion} Atención
            </span>
            <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 font-semibold">
              <i className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
              {resumenTotal.critico} Crítico
            </span>
          </div>
        </div>
      </header>

      {/* 2. CUATRO TARJETAS PARA DECIDIR (CON MINI GRÁFICA DE 8 ESCANEOS) */}
      <section id="decision" aria-label="Indicadores para decidir">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCardsConfig.map((cfg) => {
            const ind = findInd(cfg.id);
            if (!ind) return null;
            return (
              <div
                key={cfg.id}
                className="p-4 rounded-xl border border-border bg-surface shadow-2xs flex flex-col justify-between"
                style={{ borderTop: `4px solid ${cfg.color}` }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-text-muted truncate">
                      {cfg.titulo}
                    </span>
                    <EstadoPill estado={ind.estado} />
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="text-3xl font-bold font-mono tabular-nums tracking-tight text-text">
                      {formatearNumeroCicd(ind.valor, ind.unidad)}
                    </span>
                    <span className="text-[11px] font-mono text-text-faint">
                      Est. {ind.estacion} · {ind.id}
                    </span>
                  </div>

                  <div className="mt-1 text-xs text-text-muted font-mono tabular-nums flex flex-wrap items-center gap-x-2">
                    <span>Meta {formatearMetaCicd(ind)}</span>
                    <span>·</span>
                    <span>
                      antes {formatearNumeroCicd(ind.anterior, ind.unidad)}
                    </span>
                  </div>
                </div>

                <CicdSparkline
                  historial={historial}
                  metricKey={cfg.metricKey}
                  indicador={ind}
                  strokeColor={cfg.color}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. ESTADO DEL FLUJO, FASE POR FASE (6 FICHAS INTERACTIVAS A..T) */}
      <section id="flujo" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-text">
              Estado del flujo, fase por fase
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Toca una fase para filtrar sus indicadores y la tabla de prioridades.
            </p>
          </div>
          {faseSeleccionada && (
            <button
              type="button"
              onClick={() => setFaseSeleccionada('')}
              className="text-xs font-semibold text-action hover:underline cursor-pointer self-start sm:self-auto"
            >
              Mostrar todas las fases (quitar filtro {faseSeleccionada})
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
          {CICD_ORDEN_FASES.map((fKey) => {
            const meta = CICD_FASES_META[fKey];
            const res = resumenFases[fKey];
            const isSelected = faseSeleccionada === fKey;
            const total = res.total || 1;
            const okPct = (res.ok / total) * 100;
            const warnPct = (res.atencion / total) * 100;
            const badPct = (res.critico / total) * 100;

            return (
              <button
                key={fKey}
                type="button"
                onClick={() => handleToggleFaseTile(fKey)}
                aria-pressed={isSelected}
                className={cn(
                  'text-left p-3.5 rounded-xl border bg-surface transition-all cursor-pointer flex flex-col justify-between gap-2.5 focus-visible:outline-hidden focus-visible:ring-2',
                  isSelected
                    ? 'ring-2 border-transparent shadow-md'
                    : 'border-border hover:border-text-muted/50 shadow-2xs'
                )}
                style={{
                  borderTop: `4px solid ${meta.color}`,
                  boxShadow: isSelected ? `0 0 0 2px ${meta.color}` : undefined,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text">
                      <span
                        className="w-6 h-6 rounded-md text-white font-mono font-bold text-xs inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: meta.color }}
                      >
                        {fKey}
                      </span>
                      <span className="truncate">{meta.nombre}</span>
                    </span>
                    <span className="text-[11px] font-mono text-text-faint">
                      {res.total}
                    </span>
                  </div>

                  <div
                    className="text-base font-bold mt-2 leading-tight"
                    style={{ color: meta.color }}
                  >
                    {meta.palabraTecnica}
                  </div>
                </div>

                <div className="space-y-2">
                  {/* Barra proporcional de estados */}
                  <div className="flex h-2 w-full rounded-full overflow-hidden bg-surface-2">
                    {res.ok > 0 && (
                      <div
                        style={{ width: `${okPct}%` }}
                        className="bg-emerald-500 h-full"
                        title={`En meta: ${res.ok}`}
                      />
                    )}
                    {res.atencion > 0 && (
                      <div
                        style={{ width: `${warnPct}%` }}
                        className="bg-amber-500 h-full"
                        title={`En atención: ${res.atencion}`}
                      />
                    )}
                    {res.critico > 0 && (
                      <div
                        style={{ width: `${badPct}%` }}
                        className="bg-red-500 h-full"
                        title={`Crítico: ${res.critico}`}
                      />
                    )}
                  </div>

                  {/* Conteos por estado */}
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-text-muted">
                    <span className="inline-flex items-center gap-1" title="En meta">
                      <i className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                      <b className="text-text">{res.ok}</b>
                    </span>
                    <span className="inline-flex items-center gap-1" title="Atención">
                      <i className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                      <b className="text-text">{res.atencion}</b>
                    </span>
                    <span className="inline-flex items-center gap-1" title="En rojo (Crítico)">
                      <i className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                      <b className="text-text">{res.critico}</b>
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. TABLA «QUÉ RESOLVER PRIMERO» (INDICADORES FUERA DE META ORDENADOS POR URGENCIA) */}
      <section id="que-resolver-primero" className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-text">
            Qué resolver primero · Indicadores fuera de meta ({fueraDeMeta.length})
          </h2>
          <p className="text-xs sm:text-sm text-text-muted">
            Indicadores fuera de meta en el último escaneo, ordenados por urgencia: primero los que bloquean el despliegue o disparan alertas en producción.
          </p>
        </div>

        {fueraDeMeta.length === 0 ? (
          <div className="p-6 rounded-xl border border-border bg-surface text-center text-sm text-text-muted">
            Todos los indicadores de esta selección están en meta.
          </div>
        ) : (
          <>
            {/* Tabla ejecutiva compacta (coherente con la pantalla monumental 3D) */}
            <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs sm:text-sm min-w-[760px]">
                  <thead>
                    <tr className="bg-surface-2 border-b border-border text-left text-xs font-semibold text-text-muted">
                      <th className="py-2.5 px-3 whitespace-nowrap">Prioridad</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">ID · Est.</th>
                      <th className="py-2.5 px-3">Indicador</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Actual</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Meta</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Estado</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Decisión</th>
                      <th className="py-2.5 px-3">Qué cambiar en el proyecto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {fueraDeMeta.map((item) => {
                      const fMeta = CICD_FASES_META[item.fase];
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-surface-2/60 transition-colors"
                        >
                          <td className="py-3 px-3 font-mono font-bold whitespace-nowrap">
                            <span
                              className={cn(
                                'inline-flex items-center justify-center px-2 py-0.5 rounded text-xs',
                                item.estado === 'critico'
                                  ? 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30'
                                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                              )}
                            >
                              P{item.prioridad}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono whitespace-nowrap">
                            <span
                              className="inline-flex items-center justify-center w-6 h-5 rounded text-[11px] font-bold text-white mr-1.5"
                              style={{ backgroundColor: fMeta.color }}
                            >
                              {item.id}
                            </span>
                            <span className="text-text-muted">Est. {item.estacion}</span>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-text">{item.indicador}</div>
                            <div className="text-xs text-text-muted">{item.definicion}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold tabular-nums whitespace-nowrap text-text">
                            {formatearNumeroCicd(item.valor, item.unidad)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap text-text-muted">
                            {formatearMetaCicd(item)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <EstadoPill estado={item.estado} />
                          </td>
                          <td className="py-3 px-3 font-semibold whitespace-nowrap">
                            <span
                              className={cn(
                                item.decision === 'Bloquea' || item.decision === 'Alerta'
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-amber-600 dark:text-amber-400'
                              )}
                            >
                              {item.decision}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-xs text-text leading-relaxed max-w-md">
                            {item.recomendacion}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tarjetas detalladas de 3 columnas (Qué cambiar, Cómo lo refuerza el pipeline, Resultado esperado) */}
            <div className="grid grid-cols-1 gap-3 pt-2">
              {fueraDeMeta.map((item) => {
                const fMeta = CICD_FASES_META[item.fase];
                return (
                  <article
                    key={`rec-${item.id}`}
                    className="p-4 rounded-xl border border-border bg-surface shadow-2xs grid grid-cols-1 lg:grid-cols-4 gap-4"
                    style={{ borderLeft: `4px solid ${fMeta.color}` }}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                        <span
                          className="px-2 py-0.5 rounded text-white font-mono font-bold text-xs"
                          style={{ backgroundColor: fMeta.color }}
                        >
                          {item.fase} · {item.id}
                        </span>
                        <span className="font-mono">Estación {item.estacion}</span>
                        <EstadoPill estado={item.estado} />
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-text pt-1">
                        {item.indicador}
                      </h3>
                      <div className="text-xs font-mono text-text-muted tabular-nums">
                        Actual{' '}
                        <b className="text-text">
                          {formatearNumeroCicd(item.valor, item.unidad)}
                        </b>{' '}
                        · Meta{' '}
                        <b className="text-text">{formatearMetaCicd(item)}</b>
                      </div>
                      <div className="text-xs text-text-muted">
                        Decisión del pipeline:{' '}
                        <b className="text-text">{item.decision}</b>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Qué cambiar en el proyecto
                      </h4>
                      <p className="text-xs sm:text-sm text-text leading-relaxed">
                        {item.recomendacion}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Cómo lo refuerza el pipeline
                      </h4>
                      <p className="text-xs sm:text-sm text-text leading-relaxed">
                        {item.accion_pipeline}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Resultado esperado
                      </h4>
                      <p className="text-xs sm:text-sm text-text leading-relaxed">
                        {item.impacto}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* 5. INDICADORES POR FASE (A, B, C, D, E, T) */}
      <section id="indicadores" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-text">
              Indicadores por fase (22 indicadores)
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Cada fila es una medición del último escaneo, con su meta, el valor del escaneo anterior y lo que el pipeline decide con ella.
            </p>
          </div>

          {/* Controles de filtrado */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5 text-xs"
              role="group"
              aria-label="Qué indicadores mostrar"
            >
              <button
                type="button"
                onClick={() => setSoloAccion(false)}
                aria-pressed={!soloAccion}
                className={cn(
                  'px-3 py-1.5 rounded-md font-medium transition cursor-pointer',
                  !soloAccion
                    ? 'bg-surface text-text shadow-2xs font-semibold'
                    : 'text-text-muted hover:text-text'
                )}
              >
                Todos ({indicadores.length})
              </button>
              <button
                type="button"
                onClick={() => setSoloAccion(true)}
                aria-pressed={soloAccion}
                className={cn(
                  'px-3 py-1.5 rounded-md font-medium transition cursor-pointer',
                  soloAccion
                    ? 'bg-surface text-text shadow-2xs font-semibold'
                    : 'text-text-muted hover:text-text'
                )}
              >
                Requieren acción ({totalFueraDeMeta})
              </button>
            </div>

            <div className="relative inline-flex items-center">
              <Filter className="w-3.5 h-3.5 text-text-muted absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Filtrar por fase"
                value={faseSeleccionada}
                onChange={(e) =>
                  setFaseSeleccionada(e.target.value as CicdFaseKey | '')
                }
                className="pl-8 pr-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-text focus:outline-hidden focus:ring-2 focus:ring-action cursor-pointer"
              >
                <option value="">Todas las fases (A – T)</option>
                {CICD_ORDEN_FASES.map((fKey) => (
                  <option key={fKey} value={fKey}>
                    Fase {fKey} · {CICD_FASES_META[fKey].nombre} (
                    {CICD_FASES_META[fKey].palabraTecnica})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tablas agrupadas por fase */}
        <div className="space-y-6">
          {CICD_ORDEN_FASES.map((fKey) => {
            if (faseSeleccionada && faseSeleccionada !== fKey) return null;
            const meta = CICD_FASES_META[fKey];
            const filas = indicadores.filter(
              (x) => x.fase === fKey && (!soloAccion || x.estado !== 'ok')
            );
            if (filas.length === 0) return null;

            return (
              <div
                key={`tabla-fase-${fKey}`}
                className="rounded-xl border border-border bg-surface overflow-hidden shadow-2xs"
              >
                <div
                  className="px-4 py-3 bg-surface-2/60 flex flex-wrap items-baseline justify-between gap-2"
                  style={{ borderBottom: `2px solid ${meta.color}` }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-md text-white font-mono font-bold text-xs inline-flex items-center justify-center shrink-0"
                      style={{ backgroundColor: meta.color }}
                    >
                      {fKey}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-text">
                      Fase {fKey} · {meta.nombre}{' '}
                      <span
                        className="font-semibold ml-1"
                        style={{ color: meta.color }}
                      >
                        {meta.palabraTecnica}
                      </span>
                    </h3>
                  </div>
                  <p className="text-xs text-text-muted">{meta.pregunta}</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs sm:text-sm min-w-[720px]">
                    <thead>
                      <tr className="border-b border-border text-left text-xs font-semibold text-text-muted bg-surface">
                        <th className="py-2.5 px-3 w-16 whitespace-nowrap">Est.</th>
                        <th className="py-2.5 px-3">Indicador</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">
                          Actual
                        </th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">
                          Meta
                        </th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">
                          Anterior
                        </th>
                        <th className="py-2.5 px-3 whitespace-nowrap">
                          Tendencia
                        </th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Estado</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">
                          Decisión
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filas.map((r) => {
                        const tend = calcularTendenciaIndicador(r);
                        return (
                          <tr
                            key={r.id}
                            className="hover:bg-surface-2/50 transition-colors"
                          >
                            <td className="py-3 px-3 font-mono text-text-muted whitespace-nowrap">
                              <span className="font-bold text-text">{r.estacion}</span>{' '}
                              <span className="text-[11px] text-text-faint">
                                ({r.id})
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-text">
                                {r.indicador}
                              </div>
                              <div className="text-xs text-text-muted mt-0.5">
                                {r.definicion}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold tabular-nums whitespace-nowrap text-text">
                              {formatearNumeroCicd(r.valor, r.unidad)}
                            </td>
                            <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap text-text-muted">
                              {formatearMetaCicd(r)}
                            </td>
                            <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap text-text-muted">
                              {formatearNumeroCicd(r.anterior, r.unidad)}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap font-medium">
                              <span
                                className={cn(
                                  tend.tipo === 'good'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : tend.tipo === 'bad'
                                    ? 'text-red-600 dark:text-red-400'
                                    : 'text-text-muted'
                                )}
                              >
                                {tend.texto}
                              </span>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <EstadoPill estado={r.estado} />
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap font-medium text-text">
                              {r.decision}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. HISTORIAL DE LOS ÚLTIMOS 8 ESCANEOS SEMANALES */}
      <section id="historial" className="space-y-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-500 shrink-0" />
          <h2 className="text-lg font-bold text-text">
            Historial de escaneos semanales ({historial.length} corridas)
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-text-muted">
          Serie histórica que alimenta las cuatro tarjetas decisivas del encabezado.
        </p>

        <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm min-w-[560px]">
              <thead>
                <tr className="bg-surface-2 border-b border-border text-left text-xs font-semibold text-text-muted">
                  <th className="py-2.5 px-3">Escaneo</th>
                  <th className="py-2.5 px-3">Fecha</th>
                  <th className="py-2.5 px-3 text-right">
                    Cumplimiento LLMOps (T1)
                  </th>
                  <th className="py-2.5 px-3 text-right">
                    Precisión de evals (B7)
                  </th>
                  <th className="py-2.5 px-3 text-right">
                    Latencia p95 (E2)
                  </th>
                  <th className="py-2.5 px-3 text-right">
                    Despliegues / sem (D1)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {historial.map((h, idx) => {
                  const isLatest = idx === historial.length - 1;
                  return (
                    <tr
                      key={h.fecha}
                      className={cn(
                        'transition-colors',
                        isLatest
                          ? 'bg-cyan-500/10 font-bold text-text'
                          : 'hover:bg-surface-2/50 text-text-muted'
                      )}
                    >
                      <td className="py-2.5 px-3">
                        #{idx + 1}
                        {isLatest && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[10px] font-sans font-semibold">
                            Actual
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-sans">
                        {formatearFechaEscaneo(h.fecha)}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {h.cumplimiento} %
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {h.precision_evals.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {h.latencia_p95.toFixed(1)} s
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {h.despliegues}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 7. DESPLEGABLES DE DOCUMENTACIÓN: CÓMO SE LEE Y PROMPT DE ORIGEN */}
      <div className="space-y-3 pt-2">
        <details className="group rounded-xl border border-border bg-surface p-4 shadow-2xs">
          <summary className="flex items-center justify-between cursor-pointer font-semibold text-sm text-text select-none">
            <span className="inline-flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-cyan-500 shrink-0" />
              <span>Cómo se lee el tablero</span>
            </span>
            <ArrowUpRight className="w-4 h-4 text-text-muted transition-transform group-open:rotate-90" />
          </summary>
          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-y-3 gap-x-4 text-xs sm:text-sm border-t border-border pt-3">
            <dt>
              <EstadoPill estado="ok" />
            </dt>
            <dd className="text-text-muted">
              El valor cumple la meta definida en <code className="font-mono text-text">llmops.yaml</code>.
            </dd>
            <dt>
              <EstadoPill estado="atencion" />
            </dt>
            <dd className="text-text-muted">
              Fuera de meta, pero hoy no impide publicar ni afecta a los usuarios: conviene corregirlo en las próximas semanas.
            </dd>
            <dt>
              <EstadoPill estado="critico" />
            </dt>
            <dd className="text-text-muted">
              Fuera de meta y hoy impide publicar el cambio o afecta a los usuarios en producción.
            </dd>
            <dt className="font-semibold text-text">Tendencia</dt>
            <dd className="text-text-muted">
              Compara con el escaneo anterior. Verde es mejora y rojo empeora, según si en ese indicador conviene subir (<code className="font-mono">&gt;=</code>) o bajar (<code className="font-mono">&lt;=</code>, <code className="font-mono">=</code>).
            </dd>
            <dt className="font-semibold text-text">Decisión</dt>
            <dd className="text-text-muted">
              Lo que hace el pipeline con esa medición: bloquea, advierte, alerta o solo informa.
            </dd>
            <dt className="font-semibold text-text">Est.</dt>
            <dd className="text-text-muted">
              Número de estación del pipeline (1 a 18) que produce la medición.
            </dd>
          </dl>
        </details>

        <details className="group rounded-xl border border-border bg-surface p-4 shadow-2xs">
          <summary className="flex items-center justify-between cursor-pointer font-semibold text-sm text-text select-none">
            <span className="inline-flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Prompt de origen: cómo se creó este tablero</span>
            </span>
            <ArrowUpRight className="w-4 h-4 text-text-muted transition-transform group-open:rotate-90" />
          </summary>
          <div className="mt-4 space-y-3 border-t border-border pt-3 text-xs">
            <p className="text-text-muted">
              Es el encargo con el que se construyó el tablero en <code className="font-mono">Documentación/Pipelines CI CD/</code>. Sirve para reproducirlo o regenerarlo con otros datos.
            </p>
            <div>
              <button
                type="button"
                onClick={handleCopiarPrompt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface-2 hover:bg-surface text-xs font-medium text-text transition cursor-pointer"
              >
                {copiado ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar prompt</span>
                  </>
                )}
              </button>
            </div>
            <div className="space-y-1.5">
              <h4 className="font-semibold text-text">1. Encargo original</h4>
              <pre className="p-3 rounded-lg bg-surface-2 border border-border whitespace-pre-wrap font-sans text-text-muted leading-relaxed">
                {PROMPT_ORIGINAL}
              </pre>
            </div>
            <div className="space-y-1.5">
              <h4 className="font-semibold text-text">
                2. Especificación técnica reproducible
              </h4>
              <pre className="p-3 rounded-lg bg-surface-2 border border-border whitespace-pre-wrap font-sans text-text-muted leading-relaxed">
                {PROMPT_TECNICO}
              </pre>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
};
