import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  Clock,
  GitBranch,
  CornerDownLeft,
  Layers,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Search,
  Eye,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
} from '../lib/DashboardDataSource';
import { getDepartmentDotColor } from '../lib/accents';
import { SectionHeader } from '../components/common/SectionHeader';
import { SectionPillsNav } from '../components/common/SectionPillsNav';
import { EmptyState } from '../components/common/EmptyState';
import { cn } from '../lib/utils';

interface LoopMeta {
  id: string;
  nombre: string;
  estado: 'construido' | 'disenado' | 'diseñado' | 'pendiente' | 'no-aplica';
  motivo: string;
}

interface GrafoNodo {
  id: string;
  agente: string | null;
  opcional: boolean;
  revisa: boolean;
  grupo: string | null;
  mide_tamano?: boolean;
  aprobacion?: boolean;
}

interface GrafoArista {
  de: string;
  a: string;
  tipo: 'sigue' | 'corrige';
}

interface CorridaItem {
  corrida: string;
  fecha: string;
  estado: string;
  vueltas: number;
  tokens: number | null;
  costo_usd: number | null;
  calidad: number | null;
  tamano: string;
}

interface BloquesLoops {
  loops: LoopMeta[];
  grafo: {
    orquestacion: string;
    vueltas_maximas: number;
    nodos: GrafoNodo[];
    aristas: GrafoArista[];
  } | null;
  corridas: CorridaItem[];
}

interface DeptInfo {
  id: string;
  nombre: string;
  con_loops: boolean;
}

const DEPARTAMENTOS_OFICINA: DeptInfo[] = [
  { id: 'ai-engineering', nombre: 'AI Engineering y LLMOps', con_loops: true },
  { id: 'frontend-ux', nombre: 'Frontend y UX', con_loops: true },
  { id: 'backend-apis', nombre: 'Backend y APIs', con_loops: true },
  { id: 'datos-sql', nombre: 'Datos y SQL', con_loops: true },
  { id: 'marketing-digital', nombre: 'Marketing digital', con_loops: true },
  { id: 'recepcion-triaje', nombre: 'Recepción y triaje', con_loops: true },
  { id: 'costos-eficiencia', nombre: 'Costos y eficiencia', con_loops: false },
  { id: 'devops-cloud', nombre: 'DevOps y LLMOps de producción', con_loops: false },
];

export const LoopsPage: React.FC = () => {
  const {
    alcance,
    repo,
    modo,
    departamento: storeDept,
    setDepartamento,
    setActiveRoute,
    alcancesMeta,
  } = useDashboardStore();

  // Departamento activo: si no hay en store o url, por defecto es AI Engineering
  const activeDept = storeDept || 'ai-engineering';

  const [data, setData] = useState<SectionPayload<BloquesLoops> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNodoId, setSelectedNodoId] = useState<string | null>(null);

  const deptButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Sincronizar parámetro departamento de la URL al montar
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const deptParam = params.get('departamento');
    if (deptParam && deptParam !== storeDept) {
      setDepartamento(deptParam);
    }
  }, []);

  // Carga de datos con cascada real -> ejemplo -> vacío
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    setSelectedNodoId(null);

    fetchSectionData<BloquesLoops>(alcance, 'loops', repo, activeDept)
      .then((res) => {
        if (!isMounted) return;
        if (!res) {
          setError('No fue posible cargar la información de Loops para este departamento.');
        } else {
          setData(res);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err?.message || 'Error al conectar con el servidor.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [alcance, repo, activeDept]);

  // Lista de departamentos combinada con alcancesMeta si está disponible
  const departamentos = useMemo(() => {
    const metaDepts = alcancesMeta?.alcances?.find((a) => a.id === 'oficina-ai')?.departamentos;
    if (!metaDepts || metaDepts.length === 0) {
      return DEPARTAMENTOS_OFICINA;
    }
    return DEPARTAMENTOS_OFICINA.map((base) => {
      const found = metaDepts.find((m) => m.id === base.id);
      return {
        ...base,
        nombre: found?.nombre || base.nombre,
        con_loops: (found as any)?.con_loops !== undefined ? (found as any).con_loops : base.con_loops,
      };
    });
  }, [alcancesMeta]);

  // Navegación por teclado en el selector de departamentos (flechas izquierda/derecha)
  const handleDeptKeyDown = (e: React.KeyboardEvent, index: number) => {
    let targetIdx = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      // Buscar el siguiente habilitado
      for (let i = index + 1; i < departamentos.length; i++) {
        if (departamentos[i].con_loops) {
          targetIdx = i;
          break;
        }
      }
      if (targetIdx === -1) {
        // Envolver al inicio
        targetIdx = departamentos.findIndex((d) => d.con_loops);
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      // Buscar el anterior habilitado
      for (let i = index - 1; i >= 0; i--) {
        if (departamentos[i].con_loops) {
          targetIdx = i;
          break;
        }
      }
      if (targetIdx === -1) {
        // Envolver al final
        for (let i = departamentos.length - 1; i >= 0; i--) {
          if (departamentos[i].con_loops) {
            targetIdx = i;
            break;
          }
        }
      }
    }

    if (targetIdx !== -1 && deptButtonRefs.current[targetIdx]) {
      deptButtonRefs.current[targetIdx]?.focus();
      setDepartamento(departamentos[targetIdx].id);
    }
  };

  const { loops = [], grafo = null, corridas = [] } = data?.bloques || {};
  const [highlightTrayectoria, setHighlightTrayectoria] = useState(false);

  useEffect(() => {
    if (loading || !data) return;
    if (typeof window === 'undefined') return;
    const enfoque = (new URLSearchParams(window.location.search).get('enfoque') || '').toLowerCase();
    if (enfoque === 'trayectoria') {
      const targetEl = document.getElementById('loops-corridas-block');
      if (targetEl) {
        setHighlightTrayectoria(true);
        setTimeout(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
        const timer = setTimeout(() => setHighlightTrayectoria(false), 3200);
        return () => clearTimeout(timer);
      }
    }
  }, [loading, data]);

  const loopStatusClass = (estado: LoopMeta['estado']) => {
    const norm = estado?.toLowerCase();
    switch (norm) {
      case 'construido':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      case 'disenado':
      case 'diseñado':
        return 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30';
      case 'pendiente':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
      case 'no-aplica':
      default:
        return 'bg-surface-2 text-text-muted border-border';
    }
  };

  // Helper para formatear nombres de agente
  const formatAgenteNombre = (id: string | null) => {
    if (!id) return 'Aprobación / Humano';
    return id
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  // Estado 1: Cargando
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" aria-busy="true">
        <div className="h-28 bg-surface-2 rounded-xl"></div>
        <div className="h-16 bg-surface-2 rounded-xl"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-surface-2 rounded-xl"></div>
          ))}
        </div>
        <div className="h-64 bg-surface-2 rounded-xl"></div>
      </div>
    );
  }

  // Estado 2: Error de lectura o sin conexión
  if (error || !data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActiveRoute('inicio')}
            className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a Inicio</span>
          </button>
        </div>
        <EmptyState
          titulo="Error al cargar Loops"
          mensaje={error || 'No se pudieron obtener los datos de loops y corridas.'}
        />
      </div>
    );
  }

  // Estado 3: Incompatibilidad de versión
  if (data.version !== 1) {
    return (
      <div className="space-y-6">
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs">
          Versión de contrato incompatible (esperada: 1, recibida: {data.version}).
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. Barra superior: Botón de regreso a Inicio */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveRoute('inicio')}
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a Inicio</span>
        </button>
      </div>

      {/* 2. Encabezado Oficial y KPIs del departamento */}
      <SectionHeader
        routeId="loops"
        numero={2}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* 3. Selector de Departamento (Contrato §14) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-text">Selecciona un departamento:</span>
          <span className="text-[11px] font-mono text-text-faint">
            Usa flechas para navegar · 6 con loops operativos
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Selector de departamentos de Loops"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2"
        >
          {departamentos.map((dept, idx) => {
            const isSelected = activeDept === dept.id;
            const hasLoops = dept.con_loops;
            const dotColor = getDepartmentDotColor(dept.id, modo);

            return (
              <button
                key={dept.id}
                ref={(el) => {
                  deptButtonRefs.current[idx] = el;
                }}
                disabled={!hasLoops}
                onClick={() => {
                  if (hasLoops) {
                    setDepartamento(dept.id);
                  }
                }}
                onKeyDown={(e) => handleDeptKeyDown(e, idx)}
                role="tab"
                aria-selected={isSelected}
                aria-pressed={isSelected}
                aria-disabled={!hasLoops}
                tabIndex={hasLoops ? (isSelected ? 0 : -1) : -1}
                title={
                  hasLoops
                    ? `Ver loops de ${dept.nombre}`
                    : 'Este departamento todavía no tiene loops'
                }
                className={cn(
                  'p-3 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between h-20 shadow-2xs select-none',
                  !hasLoops && 'opacity-40 bg-surface-2/40 border-border text-text-faint cursor-not-allowed',
                  hasLoops && !isSelected && 'bg-surface hover:bg-surface-2 text-text border-border cursor-pointer focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-cyan-500',
                  hasLoops && isSelected && 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 font-semibold ring-1 ring-cyan-500 shadow-xs cursor-default'
                )}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs"
                    style={{ backgroundColor: hasLoops ? dotColor : '#94A3B8' }}
                  />
                  <span className="text-xs font-bold leading-tight truncate">
                    {dept.nombre}
                  </span>
                </div>

                <div className="text-[10px] truncate mt-1">
                  {hasLoops ? (
                    <span className="text-text-muted font-mono">
                      {isSelected ? '● Seleccionado' : 'Ver loops →'}
                    </span>
                  ) : (
                    <span className="text-text-faint italic">Sin loops aún</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Fila de navegación rápida entre secciones */}
      <SectionPillsNav />

      {/* Estado Vacío cuando el departamento no tiene datos de loops */}
      {(!grafo || data.estado_datos === 'sin-datos') ? (
        <div className="p-8 rounded-xl border border-dashed border-border bg-surface text-center space-y-3">
          <GitBranch className="w-8 h-8 text-text-faint mx-auto opacity-50" />
          <h3 className="text-sm font-semibold text-text">Sin datos de loops todavía</h3>
          <p className="text-xs text-text-muted max-w-md mx-auto">
            Este departamento aún no cuenta con orquestaciones de loops generadas o activas en la oficina.
          </p>
        </div>
      ) : (
        <>
          {/* 5. Los 4 Loops del Departamento */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                Los 4 Loops del Departamento: {data.alcance.nombre || activeDept}
              </h3>
              <span className="text-[11px] font-mono text-text-faint">
                Loop 1 (Agente) · Loop 2 (Rúbrica) · Loop 3 (Eventos) · Loop 4 (Mejora)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {loops.map((loop) => (
                <div
                  key={loop.id}
                  className="p-4 rounded-xl border border-border bg-surface flex flex-col justify-between shadow-xs transition-colors hover:border-cyan-500/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-text truncate">
                        {loop.nombre}
                      </h4>
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-semibold border capitalize shrink-0',
                          loopStatusClass(loop.estado)
                        )}
                      >
                        {loop.estado}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-text-muted leading-relaxed">
                      {loop.motivo}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6. El Grafo de Orquestación */}
          <div className="p-5 rounded-xl border border-border bg-surface space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-text">
                  Grafo de Orquestación: {grafo.orquestacion} ({grafo.nodos.length} pasos)
                </h3>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="font-mono text-cyan-700 dark:text-cyan-300 font-semibold px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-[11px]">
                  Máx. {grafo.vueltas_maximas} vueltas de corrección
                </span>
              </div>
            </div>

            {/* Cuadrícula adaptable de pasos sin desbordar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
              {grafo.nodos.map((nodo, idx) => {
                const isSelected = selectedNodoId === nodo.id;
                const isAprobacion =
                  nodo.aprobacion ||
                  nodo.id === 'aprobacion' ||
                  nodo.id.includes('preguntas') ||
                  nodo.agente === null;

                // Conexiones salientes de este nodo
                const aristasSigue = grafo.aristas.filter(
                  (a) => a.de === nodo.id && a.tipo === 'sigue'
                );
                const aristasCorrige = grafo.aristas.filter(
                  (a) => a.de === nodo.id && a.tipo === 'corrige'
                );

                return (
                  <div
                    key={nodo.id}
                    tabIndex={0}
                    role="button"
                    onClick={() => setSelectedNodoId(isSelected ? null : nodo.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNodoId(isSelected ? null : nodo.id);
                      }
                    }}
                    aria-label={`Paso ${idx + 1}: ${nodo.id}, agente ${nodo.agente || 'humano'}${nodo.revisa ? ', revisión' : ''}${isAprobacion ? ', aprobación' : ''}`}
                    className={cn(
                      'p-3 rounded-lg border text-xs flex flex-col justify-between min-h-[110px] shadow-2xs transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                      isSelected
                        ? 'border-cyan-500 ring-2 ring-cyan-500/30 bg-cyan-500/10'
                        : isAprobacion
                          ? 'border-amber-500/40 bg-amber-500/5 dark:bg-amber-950/20 hover:border-amber-500'
                          : nodo.revisa
                            ? 'border-cyan-400/40 bg-cyan-500/5 dark:bg-cyan-950/20 hover:border-cyan-400'
                            : 'border-border bg-surface-2/60 hover:bg-surface-2 hover:border-text-muted'
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] font-bold text-text-faint">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>

                        <div className="flex items-center gap-1 flex-wrap justify-end">
                          {nodo.revisa && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded font-semibold bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
                              revisión
                            </span>
                          )}
                          {isAprobacion && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded font-semibold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                              aprobación
                            </span>
                          )}
                          {nodo.opcional && (
                            <span className="text-[9px] px-1 rounded bg-surface-2 text-text-faint border border-border">
                              opcional
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="font-mono font-bold text-text truncate mt-1">
                        {nodo.id}
                      </div>

                      <div className="text-[11px] text-text-muted truncate mt-0.5">
                        {nodo.agente ? formatAgenteNombre(nodo.agente) : 'Humano (Puerta)'}
                      </div>
                    </div>

                    {/* Conexiones de salida del paso */}
                    <div className="pt-2 border-t border-border/60 text-[10px] space-y-0.5 mt-2">
                      {aristasSigue.length > 0 && (
                        <div className="flex items-center gap-1 text-cyan-700 dark:text-cyan-300 font-mono truncate">
                          <span>→</span>
                          <span className="truncate">{aristasSigue.map((a) => a.a).join(', ')}</span>
                        </div>
                      )}
                      {aristasCorrige.length > 0 && (
                        <div className="flex items-center gap-1 text-amber-700 dark:text-amber-300 font-mono truncate font-semibold">
                          <span>↩</span>
                          <span className="truncate">corrige: {aristasCorrige.map((a) => a.a).join(', ')}</span>
                        </div>
                      )}
                      {aristasSigue.length === 0 && aristasCorrige.length === 0 && (
                        <div className="text-text-faint font-mono text-[9px]">Fin del flujo</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Detalle interactivo del nodo seleccionado */}
            {selectedNodoId && (
              <div className="p-3.5 rounded-lg bg-surface-2 border border-cyan-500/30 text-xs flex items-center justify-between flex-wrap gap-2 animate-in fade-in duration-150">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>
                    Detalle de <strong>{selectedNodoId}</strong>:
                    {' '}
                    {grafo.nodos.find((n) => n.id === selectedNodoId)?.revisa
                      ? 'Es un nodo de revisión que evalúa rúbricas.'
                      : grafo.nodos.find((n) => n.id === selectedNodoId)?.aprobacion
                        ? 'Es una puerta de aprobación humana obligatoria.'
                        : 'Paso de ejecución agéntica del flujo.'}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedNodoId(null)}
                  className="text-[11px] text-text-muted hover:text-text cursor-pointer font-medium underline"
                >
                  Cerrar
                </button>
              </div>
            )}

            {/* Leyenda y balance de transiciones */}
            <div className="pt-3 border-t border-border flex items-center justify-between text-[11px] text-text-muted flex-wrap gap-3">
              <div className="flex items-center gap-5">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-cyan-500 rounded"></span>
                  <span>Flujo estándar (sigue: {grafo.aristas.filter((a) => a.tipo === 'sigue').length})</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-b border-dashed border-amber-500"></span>
                  <span>Vuelta correctiva (corrige: {grafo.aristas.filter((a) => a.tipo === 'corrige').length})</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500/30 border border-amber-500"></span>
                  <span>Puerta de aprobación</span>
                </span>
              </div>
              <span className="font-mono text-text-faint">
                Total: {grafo.aristas.length} transiciones mapeadas
              </span>
            </div>
          </div>

          {/* 7. Historial de Corridas Recientes */}
          <div
            id="loops-corridas-block"
            className={cn(
              'rounded-xl transition-all duration-500',
              highlightTrayectoria && 'ring-2 ring-emerald-500 p-3 bg-emerald-500/5'
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                Historial de Corridas Recientes ({corridas.length})
              </h3>
              <span className="text-[11px] font-mono text-text-faint">
                {corridas.length === 0
                  ? 'Sin corridas registradas aún'
                  : `${corridas.filter((c) => c.estado === 'aprobada').length} aprobadas`}
              </span>
            </div>

            {corridas.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-border bg-surface text-center space-y-2">
                <RotateCcw className="w-6 h-6 text-text-faint mx-auto opacity-40" />
                <h4 className="text-xs font-semibold text-text">Aún no hay corridas registradas</h4>
                <p className="text-[11px] text-text-muted max-w-sm mx-auto">
                  Las corridas de este departamento aparecerán aquí conforme el orquestador ejecute tareas reales.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-surface overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-2 text-text-muted border-b border-border">
                      <tr>
                        <th className="px-4 py-3 font-semibold">ID Corrida</th>
                        <th className="px-4 py-3 font-semibold">Fecha</th>
                        <th className="px-4 py-3 font-semibold">Estado</th>
                        <th className="px-4 py-3 font-semibold">Vueltas</th>
                        <th className="px-4 py-3 font-semibold">Tokens</th>
                        <th className="px-4 py-3 font-semibold">Costo (USD)</th>
                        <th className="px-4 py-3 font-semibold">Calidad</th>
                        <th className="px-4 py-3 font-semibold">Tamaño</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {corridas.map((c) => (
                        <tr key={c.corrida} className="hover:bg-surface-2/60 transition">
                          <td className="px-4 py-3 font-mono font-medium text-text">
                            {c.corrida}
                          </td>
                          <td className="px-4 py-3 text-text-muted">
                            {new Date(c.fecha).toLocaleDateString('es-CO', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                'px-2 py-0.5 rounded text-[10px] font-semibold border capitalize',
                                c.estado === 'aprobada'
                                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
                              )}
                            >
                              {c.estado}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-text">
                            {c.vueltas}
                          </td>
                          <td className="px-4 py-3 font-mono text-text">
                            {formatValue(c.tokens, 'tokens', 'entero')}
                          </td>
                          <td className="px-4 py-3 font-mono text-text">
                            {formatValue(c.costo_usd, 'usd', 'usd')}
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {formatValue(c.calidad, 'pts', 'decimal')}
                          </td>
                          <td className="px-4 py-3 text-text-muted uppercase text-[10px] font-mono">
                            {c.tamano}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
