import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  MoreHorizontal,
  Crown,
  Bot,
  Mail,
  Sparkles,
  Cpu,
  CheckCircle2,
  Filter,
  Users,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useDashboardStore } from '../store/useDashboardStore';
import { getDepartmentDotColor } from '../lib/accents';

interface MemberItem {
  id: string;
  name: string;
  email: string;
  isCreator?: boolean;
  isAIAgent: boolean;
  department?: {
    id: string;
    nombre: string;
  };
  role: string;
  personasACargo?: number;
  status: string;
  model?: string;
  lastActive: string;
  avatar: string;
  avatarBg: string;
}

export const UsersPage: React.FC = () => {
  const { modo, navigateTo } = useDashboardStore();
  const [filter, setFilter] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('todos');
  const [tipoFiltro, setTipoFiltro] = useState<'todos' | 'humanos' | 'agentes'>('todos');

  const members: MemberItem[] = [
    {
      id: 'CREATOR-01',
      name: 'Usuario de ejemplo',
      email: 'usuario@ejemplo.com',
      isCreator: true,
      isAIAgent: false,
      role: 'Creador del proyecto · Arquitecto Principal',
      status: 'Activo',
      lastActive: 'En línea ahora',
      avatar: 'UE',
      avatarBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm ring-2 ring-amber-400/50',
    },
    {
      id: 'lider-ai-engineering',
      name: 'Líder AI Engineering y LLMOps',
      email: 'lider.ai@oficina.ai',
      isAIAgent: true,
      department: {
        id: 'ai-engineering',
        nombre: 'AI Engineering y LLMOps',
      },
      role: 'Líder técnico y orquestador de agentes de IA',
      personasACargo: 12,
      status: 'Operativo 24/7',
      model: 'Claude 3.5 Sonnet',
      lastActive: 'Activo hace 1m',
      avatar: 'AI',
      avatarBg: 'bg-purple-600 dark:bg-purple-700 text-white',
    },
    {
      id: 'lider-frontend',
      name: 'Líder Frontend',
      email: 'lider.frontend@oficina.ai',
      isAIAgent: true,
      department: {
        id: 'frontend-ux',
        nombre: 'Frontend y UX',
      },
      role: 'Líder de interfaz, diseño de componentes y experiencia de usuario',
      personasACargo: 7,
      status: 'Operativo 24/7',
      model: 'Claude 3.5 Sonnet',
      lastActive: 'Activo hace 3m',
      avatar: 'FE',
      avatarBg: 'bg-blue-600 dark:bg-blue-700 text-white',
    },
    {
      id: 'lider-backend',
      name: 'Líder Backend',
      email: 'lider.backend@oficina.ai',
      isAIAgent: true,
      department: {
        id: 'backend-apis',
        nombre: 'Backend y APIs',
      },
      role: 'Líder de arquitectura de servicios, APIs y microservicios',
      personasACargo: 8,
      status: 'Operativo 24/7',
      model: 'Claude 3.5 Sonnet',
      lastActive: 'Activo hace 5m',
      avatar: 'BE',
      avatarBg: 'bg-emerald-600 dark:bg-emerald-700 text-white',
    },
    {
      id: 'lider-datos',
      name: 'Líder de datos',
      email: 'lider.datos@oficina.ai',
      isAIAgent: true,
      department: {
        id: 'datos-sql',
        nombre: 'Datos y SQL',
      },
      role: 'Líder de pipelines analíticos, modelos semánticos y bases de datos SQL',
      personasACargo: 5,
      status: 'Operativo 24/7',
      model: 'Claude 3.5 Sonnet',
      lastActive: 'Activo hace 2m',
      avatar: 'DS',
      avatarBg: 'bg-teal-600 dark:bg-teal-700 text-white',
    },
    {
      id: 'lider-marketing-digital',
      name: 'Líder de marketing digital',
      email: 'lider.marketing@oficina.ai',
      isAIAgent: true,
      department: {
        id: 'marketing-digital',
        nombre: 'Marketing digital',
      },
      role: 'Líder de campañas, analítica de conversión y growth hacking',
      personasACargo: 13,
      status: 'Operativo 24/7',
      model: 'Claude 3.5 Sonnet',
      lastActive: 'Activo hace 8m',
      avatar: 'MK',
      avatarBg: 'bg-orange-600 dark:bg-orange-700 text-white',
    },
    {
      id: 'lider-recepcion',
      name: 'Líder de recepción',
      email: 'lider.recepcion@oficina.ai',
      isAIAgent: true,
      department: {
        id: 'recepcion-triaje',
        nombre: 'Recepción y triaje',
      },
      role: 'Líder de triaje, clasificación de solicitudes y enrutamiento inteligente',
      personasACargo: 4,
      status: 'Operativo 24/7',
      model: 'Claude 3.5 Sonnet',
      lastActive: 'Activo hace 30s',
      avatar: 'RC',
      avatarBg: 'bg-rose-600 dark:bg-rose-700 text-white',
    },
  ];

  const filtered = members.filter((m) => {
    const matchesTipo =
      tipoFiltro === 'todos' ||
      (tipoFiltro === 'humanos' && !m.isAIAgent) ||
      (tipoFiltro === 'agentes' && m.isAIAgent);

    const matchesQuery =
      m.name.toLowerCase().includes(filter.toLowerCase()) ||
      m.email.toLowerCase().includes(filter.toLowerCase()) ||
      m.role.toLowerCase().includes(filter.toLowerCase()) ||
      (m.department && m.department.nombre.toLowerCase().includes(filter.toLowerCase()));

    const matchesDept =
      selectedDept === 'todos' ||
      (m.department && m.department.id === selectedDept) ||
      (m.isCreator && selectedDept === 'todos');

    return matchesTipo && matchesQuery && matchesDept;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-text">Equipo y Agentes</h1>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-action/10 text-action border border-action/20">
              1 Creador · 6 Agentes Líderes
            </span>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Miembros de la organización: Creador del proyecto y Líderes de departamento de Inteligencia Artificial.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-action hover:bg-action/90 text-white text-xs font-medium transition cursor-pointer shadow-xs">
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invitar Miembro / Agente</span>
          </button>
        </div>
      </div>

      {/* Toolbar: Search, Type Filter & Dept Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs w-72 focus-within:border-action/60 transition">
            <Search className="w-3.5 h-3.5 text-text-faint shrink-0" />
            <input
              type="text"
              placeholder="Buscar por nombre, rol, email o departamento..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="flex-1 bg-transparent text-text placeholder:text-text-faint focus:outline-none"
            />
          </div>

          {/* Filtro por tipo: Todos / Humanos / Agentes IA */}
          <div className="inline-flex items-center gap-1 bg-surface-2 p-1 rounded-lg border border-border text-xs">
            <button
              onClick={() => setTipoFiltro('todos')}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer',
                tipoFiltro === 'todos'
                  ? 'bg-surface text-text shadow-xs font-semibold'
                  : 'text-text-muted hover:text-text'
              )}
            >
              Todos ({members.length})
            </button>
            <button
              onClick={() => setTipoFiltro('humanos')}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer',
                tipoFiltro === 'humanos'
                  ? 'bg-surface text-text shadow-xs font-semibold'
                  : 'text-text-muted hover:text-text'
              )}
            >
              Humanos ({members.filter((m) => !m.isAIAgent).length})
            </button>
            <button
              onClick={() => setTipoFiltro('agentes')}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer',
                tipoFiltro === 'agentes'
                  ? 'bg-surface text-text shadow-xs font-semibold'
                  : 'text-text-muted hover:text-text'
              )}
            >
              Agentes IA ({members.filter((m) => m.isAIAgent).length})
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Filter className="w-3.5 h-3.5 text-text-muted" />
          <span className="text-text-muted">Departamento:</span>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="bg-surface border border-border rounded-lg px-2.5 py-1 text-xs text-text focus:outline-none focus:border-action/60"
          >
            <option value="todos">Todos los departamentos</option>
            <option value="ai-engineering">AI Engineering y LLMOps</option>
            <option value="frontend-ux">Frontend y UX</option>
            <option value="backend-apis">Backend y APIs</option>
            <option value="datos-sql">Datos y SQL</option>
            <option value="marketing-digital">Marketing digital</option>
            <option value="recepcion-triaje">Recepción y triaje</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-surface border border-border overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 text-text-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 font-semibold">Miembro / Identidad</th>
                <th className="px-4 py-3 font-semibold">Departamento</th>
                <th className="px-4 py-3 font-semibold">Rol Asignado</th>
                <th className="px-4 py-3 font-semibold">Personas a cargo</th>
                <th className="px-4 py-3 font-semibold">Tipo y Estado</th>
                <th className="px-4 py-3 font-semibold">Última Actividad</th>
                <th className="px-4 py-3 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((member) => {
                if (member.isCreator) {
                  return (
                    <tr
                      key={member.id}
                      className={cn(
                        'transition text-text relative',
                        // Resaltado horizontal distintivo de borde a borde para el Creador del proyecto
                        'bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-amber-500/10',
                        'dark:from-amber-500/20 dark:via-orange-500/15 dark:to-amber-500/10',
                        'border-y-2 border-amber-500/60 dark:border-amber-400/60',
                        'hover:from-amber-500/25 hover:via-orange-500/20 hover:to-amber-500/15'
                      )}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0',
                              member.avatarBg
                            )}
                          >
                            {member.avatar}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-text flex items-center gap-1.5 flex-wrap">
                              <span className="text-amber-950 dark:text-amber-200 font-extrabold tracking-tight">
                                {member.name}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-xs">
                                <Crown className="w-3 h-3 fill-current" />
                                Creador del proyecto
                              </span>
                            </div>
                            <div className="text-[11px] text-amber-900/80 dark:text-amber-200/80 truncate flex items-center gap-1 mt-0.5 font-medium">
                              <Mail className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                              {member.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-amber-500/20 text-amber-950 dark:text-amber-200 border border-amber-500/40">
                          <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                          Dirección General
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-text">
                          {member.role}
                        </div>
                        <div className="text-[10px] text-text-muted mt-0.5">
                          Super Administrador & Propietario de la Oficina
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center text-text-faint font-medium">
                        —
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 items-start">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            {member.status}
                          </span>
                          <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                            Humano (Fundador)
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-text font-medium">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>{member.lastActive}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button className="p-1 rounded text-amber-800 dark:text-amber-200 hover:bg-amber-500/20 transition cursor-pointer">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                }

                // Department Leaders (AI Agents)
                return (
                  <tr
                    key={member.id}
                    className="hover:bg-surface-2/60 transition text-text"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ring-1 ring-border',
                            member.avatarBg
                          )}
                        >
                          {member.avatar}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-text flex items-center gap-1.5 flex-wrap">
                            <span>{member.name}</span>
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20">
                              <Bot className="w-3 h-3" />
                              Agente de Inteligencia Artificial
                            </span>
                          </div>
                          <div className="text-[11px] text-text-muted truncate flex items-center gap-1">
                            <Cpu className="w-3 h-3 text-text-faint" />
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {member.department && (
                        <button
                          onClick={() =>
                            navigateTo({
                              route: 'agentes',
                              departamento: member.department?.id,
                            })
                          }
                          className="flex items-center gap-1.5 hover:underline cursor-pointer group text-left"
                          title={`Ver agentes de ${member.department.nombre}`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs"
                            style={{
                              backgroundColor: getDepartmentDotColor(member.department.id, modo),
                            }}
                          />
                          <span className="font-medium text-text group-hover:text-action transition-colors">
                            {member.department.nombre}
                          </span>
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-text max-w-xs truncate" title={member.role}>
                        {member.role}
                      </div>
                      {member.model && (
                        <div className="text-[10px] text-text-muted mt-0.5 font-mono">
                          Motor: {member.model}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-2 border border-border text-text font-semibold text-xs">
                        <Users className="w-3.5 h-3.5 text-text-muted" />
                        <span>{member.personasACargo} agentes</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                        <CheckCircle2 className="w-3 h-3 text-blue-500" />
                        {member.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-muted">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>{member.lastActive}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {member.department ? (
                        <button
                          onClick={() =>
                            navigateTo({
                              route: 'agentes',
                              departamento: member.department?.id,
                            })
                          }
                          className="px-2 py-1 rounded text-[11px] font-medium text-action hover:bg-action/10 transition cursor-pointer"
                          title="Ver agentes de este departamento"
                        >
                          Ver agentes →
                        </button>
                      ) : (
                        <button className="p-1 rounded text-text-muted hover:text-text hover:bg-surface-2 transition cursor-pointer">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
