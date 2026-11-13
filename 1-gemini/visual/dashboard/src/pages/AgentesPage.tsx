import React, { useEffect, useState } from 'react';
import {
  Users,
  Bot,
  ArrowUpDown,
  X,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Cpu,
  Search,
  Filter,
  Layers,
  LayoutGrid,
  Table as TableIcon,
  TrendingDown,
  Check,
  Shield,
  Clock,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { useDashboardStore } from '../store/useDashboardStore';
import {
  fetchSectionData,
  SectionPayload,
  formatValue,
} from '../lib/DashboardDataSource';
import { SectionHeader } from '../components/common/SectionHeader';
import { SectionPillsNav } from '../components/common/SectionPillsNav';
import { EmptyState } from '../components/common/EmptyState';
import { cn } from '../lib/utils';

interface AgenteItem {
  id: string;
  nombre: string;
  rol: string;
  modelo: string;
  modelo_router: string;
  ficha: {
    version: string;
    estado: string;
    aprobacion: string;
  };
  pasos: string[];
  tokens_ultima_corrida: number | null;
  costo_ultima_corrida_usd: number | null;
}

interface BloquesAgentes {
  departamento: {
    id: string;
    nombre: string;
  };
  agentes: AgenteItem[];
}

export const AgentesPage: React.FC = () => {
  const { alcance, repo, setActiveRoute, modo } = useDashboardStore();
  const isLight = modo === 'claro';
  const [data, setData] = useState<SectionPayload<BloquesAgentes> | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState<AgenteItem | null>(null);

  // Estados interactivos para búsqueda, filtrado y vista
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterModel, setFilterModel] = useState<'todos' | 'opus' | 'sonnet' | 'router'>('todos');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchSectionData<BloquesAgentes>(alcance, 'agentes', repo).then((res) => {
      if (isMounted) {
        setData(res);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [alcance, repo]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-surface-2 rounded-2xl"></div>
        <div className="h-96 bg-surface-2 rounded-2xl"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <EmptyState
          titulo="Error al cargar Agentes"
          mensaje="No se pudo obtener el catálogo de agentes para este alcance."
        />
      </div>
    );
  }

  const { agentes = [], departamento } = data.bloques || {};

  // Función para obtener la identidad de color y rol del agente adaptada al entorno
  const getAgentRoleIdentity = (ag: AgenteItem) => {
    const rol = ag.rol.toLowerCase();
    const id = ag.id.toLowerCase();

    if (rol.includes('líder') || id.includes('lider')) {
      return {
        badgeBg: isLight
          ? 'bg-purple-100 text-purple-950 border-purple-300 font-semibold'
          : 'bg-purple-500/15 text-purple-300 border-purple-500/30 font-semibold',
        avatarBg: 'bg-gradient-to-br from-purple-600 to-indigo-700 text-white shadow-purple-500/20',
        accentColor: isLight ? '#6d28d9' : '#a78bfa',
        category: 'Liderazgo & Orquestación',
      };
    }
    if (rol.includes('seguridad') || id.includes('seguridad')) {
      return {
        badgeBg: isLight
          ? 'bg-orange-100 text-orange-950 border-orange-300 font-semibold'
          : 'bg-orange-500/15 text-orange-300 border-orange-500/30 font-semibold',
        avatarBg: 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-orange-500/20',
        accentColor: isLight ? '#c2410c' : '#ea580c',
        category: 'Seguridad & Guardrails',
      };
    }
    if (rol.includes('evaluador') || id.includes('evaluador')) {
      return {
        badgeBg: isLight
          ? 'bg-emerald-100 text-emerald-950 border-emerald-300 font-semibold'
          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 font-semibold',
        avatarBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20',
        accentColor: isLight ? '#047857' : '#059669',
        category: 'Calidad & Rúbricas',
      };
    }
    if (rol.includes('loops') || id.includes('loops') || rol.includes('herramientas')) {
      return {
        badgeBg: isLight
          ? 'bg-cyan-100 text-cyan-950 border-cyan-300 font-semibold'
          : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30 font-semibold',
        avatarBg: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-cyan-500/20',
        accentColor: isLight ? '#0e7490' : '#0891b2',
        category: 'Loops & Ejecución',
      };
    }
    if (rol.includes('memoria') || id.includes('memoria')) {
      return {
        badgeBg: isLight
          ? 'bg-blue-100 text-blue-950 border-blue-300 font-semibold'
          : 'bg-sky-500/15 text-sky-300 border-sky-500/30 font-semibold',
        avatarBg: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/20',
        accentColor: isLight ? '#1d4ed8' : '#2563eb',
        category: 'Memoria & RAG',
      };
    }
    if (rol.includes('prompt') || id.includes('prompt')) {
      return {
        badgeBg: isLight
          ? 'bg-fuchsia-100 text-fuchsia-950 border-fuchsia-300 font-semibold'
          : 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30 font-semibold',
        avatarBg: 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white shadow-fuchsia-500/20',
        accentColor: isLight ? '#a21caf' : '#c026d3',
        category: 'Prompt Engineering',
      };
    }
    return {
      badgeBg: isLight
        ? 'bg-slate-100 text-slate-900 border-slate-300 font-semibold'
        : 'bg-surface-2 text-text-muted border-border',
      avatarBg: 'bg-gradient-to-br from-slate-600 to-slate-800 text-white shadow-slate-500/20',
      accentColor: isLight ? '#475569' : '#64748b',
      category: 'Ingeniería General',
    };
  };

  // Filtrado de agentes
  const filteredAgentes = agentes.filter((ag) => {
    const isOpus = ag.modelo.toLowerCase().includes('opus');
    const isSonnet = ag.modelo.toLowerCase().includes('sonnet');
    const routerDifiere = ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();

    if (filterModel === 'opus' && !isOpus) return false;
    if (filterModel === 'sonnet' && !isSonnet) return false;
    if (filterModel === 'router' && !routerDifiere) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = ag.nombre.toLowerCase().includes(q);
      const matchId = ag.id.toLowerCase().includes(q);
      const matchRole = ag.rol.toLowerCase().includes(q);
      if (!matchName && !matchId && !matchRole) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Botón de regreso a Inicio y Departamento */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveRoute('inicio')}
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Volver a Inicio</span>
        </button>

        {departamento && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            <span className="text-xs font-semibold text-purple-700 dark:text-purple-300">
              Piso {departamento.nombre} · {agentes.length} Agentes
            </span>
          </div>
        )}
      </div>

      {/* Encabezado y KPIs con Identidad de Color y Branding */}
      <SectionHeader
        routeId="agentes"
        numero={1}
        titulo={data.titulo}
        pregunta={data.pregunta}
        ejemplo={data.ejemplo}
        estadoDatos={data.estado_datos}
        kpis={data.kpis}
      />

      {/* Fila de navegación rápida entre secciones */}
      <SectionPillsNav />

      {/* Barra de Búsqueda, Filtros y Switch de Vista */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-2xl bg-surface border border-border shadow-xs">
        {/* Filtros por Modelo y Optimización */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-text-muted mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Filtrar:
          </span>

          <button
            onClick={() => setFilterModel('todos')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer',
              filterModel === 'todos'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-surface-2 text-text-muted hover:text-text border border-border'
            )}
          >
            Todos ({agentes.length})
          </button>

          <button
            onClick={() => setFilterModel('opus')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5',
              filterModel === 'opus'
                ? 'bg-amber-600 text-white shadow-2xs font-semibold'
                : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 border border-amber-500/25'
            )}
          >
            <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            Opus ({agentes.filter((a) => a.modelo.toLowerCase().includes('opus')).length})
          </button>

          <button
            onClick={() => setFilterModel('sonnet')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5',
              filterModel === 'sonnet'
                ? 'bg-sky-600 text-white shadow-2xs font-semibold'
                : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 border border-sky-500/25'
            )}
          >
            <Cpu className="w-3 h-3 text-sky-600 dark:text-sky-400" />
            Sonnet ({agentes.filter((a) => a.modelo.toLowerCase().includes('sonnet')).length})
          </button>

          <button
            onClick={() => setFilterModel('router')}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5',
              filterModel === 'router'
                ? 'bg-purple-600 text-white shadow-2xs font-semibold'
                : 'bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 border border-purple-500/25'
            )}
          >
            <TrendingDown className="w-3 h-3 text-purple-600 dark:text-purple-400" />
            Optimizable por Router
          </button>
        </div>

        {/* Búsqueda y Switcher de Vista */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
            <input
              type="text"
              placeholder="Buscar por nombre o rol..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-surface-2 border border-border text-xs text-text placeholder:text-text-faint focus:outline-hidden focus:border-purple-500 transition"
            />
          </div>

          <div className="flex items-center p-0.5 rounded-xl bg-surface-2 border border-border">
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                'p-1.5 rounded-lg transition cursor-pointer',
                viewMode === 'table'
                  ? 'bg-surface text-text shadow-2xs'
                  : 'text-text-muted hover:text-text'
              )}
              title="Vista en Tabla"
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-1.5 rounded-lg transition cursor-pointer',
                viewMode === 'grid'
                  ? 'bg-surface text-text shadow-2xs'
                  : 'text-text-muted hover:text-text'
              )}
              title="Vista en Tarjetas de Ficha"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Contenedor Principal: Vista Tabla o Vista Grid */}
      {filteredAgentes.length === 0 ? (
        <EmptyState
          titulo="No se encontraron agentes"
          mensaje="Ningún agente coincide con los filtros o el término de búsqueda ingresado."
        />
      ) : viewMode === 'table' ? (
        /* ================= VISTA TABLA EJECUTIVA ================= */
        <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-xs">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text">
                Catálogo de Agentes Autónomos ({filteredAgentes.length})
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-700 dark:text-purple-300 text-[10px] font-mono font-semibold">
                Contrato A51
              </span>
            </div>
            <span className="text-[11px] text-text-faint">
              Haz clic en cualquier agente para ver su ficha técnica completa
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-2 text-text-muted border-b border-border text-[11px]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Agente & Identidad</th>
                  <th className="px-4 py-3 font-semibold">Especialidad / Rol</th>
                  <th className="px-4 py-3 font-semibold">Modelo Asignado</th>
                  <th className="px-4 py-3 font-semibold">Router en Sombra</th>
                  <th className="px-4 py-3 font-semibold">Ficha Técnica</th>
                  <th className="px-4 py-3 font-semibold">Pasos Loop</th>
                  <th className="px-4 py-3 font-semibold">Tokens (Última)</th>
                  <th className="px-4 py-3 font-semibold">Costo (USD)</th>
                  <th className="px-4 py-3 font-semibold text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAgentes.map((ag) => {
                  const roleId = getAgentRoleIdentity(ag);
                  const isOpus = ag.modelo.toLowerCase().includes('opus');
                  const routerDifiere = ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();

                  return (
                    <tr
                      key={ag.id}
                      onClick={() => setSelectedAgent(ag)}
                      className="hover:bg-purple-500/[0.03] transition-colors cursor-pointer group"
                    >
                      {/* Agente: Avatar + Nombre + ID */}
                      <td className="px-4 py-3.5 font-medium text-text">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shadow-xs shrink-0',
                              roleId.avatarBg
                            )}
                          >
                            <Bot className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-text group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                              {ag.nombre}
                            </div>
                            <div className="text-[10px] text-text-faint font-mono tracking-tight">
                              {ag.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Rol */}
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            'inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-semibold tracking-wide border',
                            roleId.badgeBg
                          )}
                        >
                          {ag.rol}
                        </span>
                      </td>

                      {/* Modelo Asignado: Opus vs Sonnet */}
                      <td className="px-4 py-3.5">
                        {isOpus ? (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-2xs',
                              isLight
                                ? 'bg-amber-100 text-amber-950 border border-amber-300'
                                : 'bg-amber-500/15 text-amber-300 border border-amber-400/40'
                            )}
                          >
                            <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                            {ag.modelo}
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-2xs',
                              isLight
                                ? 'bg-sky-100 text-sky-950 border border-sky-300'
                                : 'bg-sky-500/15 text-sky-300 border border-sky-400/40'
                            )}
                          >
                            <Cpu className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                            {ag.modelo}
                          </span>
                        )}
                      </td>

                      {/* Router en Sombra */}
                      <td className="px-4 py-3.5">
                        {routerDifiere ? (
                          <div
                            className={cn(
                              'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold',
                              isLight
                                ? 'bg-purple-100 text-purple-950 border-purple-300'
                                : 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                            )}
                          >
                            <TrendingDown className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                            <span>Bajaría a {ag.modelo_router}</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1 text-[11px] text-text-faint font-medium">
                            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Óptimo ({ag.modelo_router})</span>
                          </div>
                        )}
                      </td>

                      {/* Ficha */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono font-semibold text-text">
                            v{ag.ficha.version}
                          </span>
                          <span
                            className={cn(
                              'px-1.5 py-0.2 rounded text-[9px] font-bold uppercase',
                              ag.ficha.estado === 'activa'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                                : 'bg-surface-2 text-text-muted border border-border'
                            )}
                          >
                            {ag.ficha.estado}
                          </span>
                        </div>
                      </td>

                      {/* Pasos */}
                      <td className="px-4 py-3.5 text-text-muted text-[11px] font-mono">
                        {ag.pasos?.length || 0} pasos
                      </td>

                      {/* Tokens */}
                      <td className="px-4 py-3.5 font-mono text-text text-xs">
                        {formatValue(ag.tokens_ultima_corrida, 'tokens', 'entero')}
                      </td>

                      {/* Costo USD */}
                      <td className="px-4 py-3.5 font-mono font-bold text-text text-xs">
                        {formatValue(ag.costo_ultima_corrida_usd, 'usd', 'usd')}
                      </td>

                      {/* Acción Detalle */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 group-hover:translate-x-0.5 transition-transform">
                          <span>Ver</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ================= VISTA FICHAS VISUALES (GRID DE TARJETAS) ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAgentes.map((ag) => {
            const roleId = getAgentRoleIdentity(ag);
            const isOpus = ag.modelo.toLowerCase().includes('opus');
            const routerDifiere = ag.modelo.toLowerCase() !== ag.modelo_router.toLowerCase();

            return (
              <div
                key={ag.id}
                onClick={() => setSelectedAgent(ag)}
                className="rounded-2xl border border-border bg-surface p-4.5 flex flex-col justify-between transition-all duration-200 shadow-2xs hover:shadow-lg hover:-translate-y-1 cursor-pointer group relative overflow-hidden"
                style={{
                  borderTopWidth: '3.5px',
                  borderTopColor: roleId.accentColor,
                }}
              >
                {/* Cabecera de la Ficha: Avatar, Nombre, ID y Modelo */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-xs shrink-0',
                          roleId.avatarBg
                        )}
                      >
                        <Bot className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-text group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                          {ag.nombre}
                        </h4>
                        <span className="text-[10px] font-mono text-text-faint">
                          {ag.id}
                        </span>
                      </div>
                    </div>

                    {isOpus ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/40 shadow-2xs shrink-0">
                        <Sparkles className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                        OPUS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-400/40 shadow-2xs shrink-0">
                        <Cpu className="w-2.5 h-2.5 text-sky-600 dark:text-sky-400" />
                        SONNET
                      </span>
                    )}
                  </div>

                  {/* Etiqueta de Rol */}
                  <div className="mt-3">
                    <span
                      className={cn(
                        'inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-semibold tracking-wide border',
                        roleId.badgeBg
                      )}
                    >
                      {ag.rol}
                    </span>
                  </div>

                  {/* Router en Sombra status */}
                  <div className="mt-3 p-2 rounded-xl bg-surface-2 border border-border/80 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-text-muted">Router en sombra:</span>
                    {routerDifiere ? (
                      <span className="font-semibold text-purple-600 dark:text-purple-400 flex items-center gap-1 text-[11px]">
                        <TrendingDown className="w-3 h-3" />
                        Bajaría a {ag.modelo_router}
                      </span>
                    ) : (
                      <span className="text-text-faint flex items-center gap-1 text-[11px]">
                        <Check className="w-3 h-3 text-emerald-500" />
                        Coincide
                      </span>
                    )}
                  </div>
                </div>

                {/* Pie de la Ficha: Ficha, Tokens y Costo */}
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-text-faint font-mono">
                      Ficha v{ag.ficha.version} · {ag.pasos?.length || 0} pasos
                    </span>
                    <span className="font-mono text-text font-bold text-xs mt-0.5">
                      {formatValue(ag.costo_ultima_corrida_usd, 'usd', 'usd')}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 group-hover:translate-x-0.5 transition-transform">
                    <span>Ficha técnica</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Panel Deslizante (Sheet) para Detalle Completo del Agente */}
      {selectedAgent && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-surface border-l border-border h-full p-6 overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div className="space-y-6">
              {/* Encabezado del Agente */}
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base shadow-xs',
                      getAgentRoleIdentity(selectedAgent).avatarBg
                    )}
                  >
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-text">
                      {selectedAgent.nombre}
                    </h3>
                    <span className="text-xs text-text-muted font-mono">
                      {selectedAgent.id} · {selectedAgent.rol}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-2 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Comparación Cognitiva: Modelo Asignado vs Router */}
              <div>
                <span className="text-[10px] font-mono uppercase text-text-faint tracking-wider block mb-2 font-bold">
                  Asignación de Modelos & Router Inteligente
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl border border-border bg-surface-2">
                    <span className="text-[10px] text-text-muted font-medium block">
                      Modelo en Ficha
                    </span>
                    <span className="text-sm font-bold text-text mt-1 block">
                      {selectedAgent.modelo}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-border bg-surface-2">
                    <span className="text-[10px] text-text-muted font-medium block">
                      Recomendación Router
                    </span>
                    <span className="text-sm font-bold text-purple-600 dark:text-purple-400 mt-1 block">
                      {selectedAgent.modelo_router}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pasos de Trabajo en el Loop */}
              <div>
                <span className="text-[10px] font-mono uppercase text-text-faint tracking-wider block mb-2 font-bold">
                  Pasos de Trabajo Asignados ({selectedAgent.pasos?.length || 0})
                </span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {selectedAgent.pasos?.map((paso, idx) => (
                    <div
                      key={idx}
                      className="text-xs p-2.5 rounded-xl bg-surface-2 text-text border border-border flex items-center gap-2.5"
                    >
                      <span className="w-5 h-5 rounded-md bg-purple-500/15 text-purple-700 dark:text-purple-300 flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <span className="truncate">{paso}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ficha de Especificación y Gobernanza */}
              <div className="p-4 rounded-xl border border-border bg-surface-2 space-y-2.5">
                <div className="text-xs font-bold text-text flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-purple-500" />
                  <span>Gobernanza de Ficha Técnica</span>
                </div>
                <div className="text-xs text-text-muted flex justify-between">
                  <span>Versión de Ficha:</span>
                  <span className="font-mono text-text font-semibold">
                    v{selectedAgent.ficha.version}
                  </span>
                </div>
                <div className="text-xs text-text-muted flex justify-between">
                  <span>Estado Operativo:</span>
                  <span className="font-mono text-text capitalize">
                    {selectedAgent.ficha.estado}
                  </span>
                </div>
                <div className="text-xs text-text-muted flex justify-between">
                  <span>Aprobación Humana:</span>
                  <span className="font-mono text-text">
                    {selectedAgent.ficha.aprobacion}
                  </span>
                </div>
              </div>

              {/* Métricas de Última Corrida */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-border bg-surface-2">
                  <span className="text-[10px] text-text-faint block">Tokens Última Corrida</span>
                  <span className="text-sm font-mono font-bold text-text mt-1 block">
                    {formatValue(selectedAgent.tokens_ultima_corrida, 'tokens', 'entero')}
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-border bg-surface-2">
                  <span className="text-[10px] text-text-faint block">Costo USD</span>
                  <span className="text-sm font-mono font-bold text-text mt-1 block">
                    {formatValue(selectedAgent.costo_ultima_corrida_usd, 'usd', 'usd')}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-end">
              <button
                onClick={() => setSelectedAgent(null)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                Cerrar Ficha Técnica
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
