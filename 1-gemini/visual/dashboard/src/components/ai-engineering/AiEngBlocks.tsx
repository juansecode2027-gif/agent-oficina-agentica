import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Clock,
  MinusCircle,
  UserCheck,
  ShieldCheck,
  Layers,
  Monitor,
  Inbox,
  Info,
} from 'lucide-react';
import {
  AiEngBloque,
  ComoSeConstruyePiezaMano,
  ComoSeConstruyePiezaFramework,
} from '../../lib/DashboardDataSource';
import { FrameworkMode } from '../../store/useDashboardStore';
import { getOrigenMeta } from '../../lib/aiEngConstants';
import { EmptyState } from '../common/EmptyState';
import { cn } from '../../lib/utils';
import {
  fetchBuenasPracticasGeneral,
  enrichPracticaWithGeneral,
  GeneralBuenasPracticasData,
} from '../../lib/buenasPracticasLoader';
import {
  PracticaDetallePanel,
  AgentOpsReverseBadge,
  AgentOpsVinculoInverso,
} from '../practicas/PracticaDetallePanel';

interface AiEngBlockCardProps {
  bloque: AiEngBloque;
  frameworkMode: FrameworkMode;
  isEnterprisePage?: boolean;
}

export const AiEngBlockCard: React.FC<AiEngBlockCardProps> = ({
  bloque,
  frameworkMode,
  isEnterprisePage = false,
}) => {
  const [buildOpen, setBuildOpen] = useState(false);
  const isConLangfuse = frameworkMode === 'con-langfuse';
  const origMeta = getOrigenMeta(bloque.origen);
  const isFrameworkMuted = bloque.origen === 'framework' && !isConLangfuse;

  const colSpanClass = bloque.ancho === 'completo' ? 'lg:col-span-12' : 'lg:col-span-6';

  const aMano = bloque.como_se_construye?.a_mano || [];
  const conFw = bloque.como_se_construye?.con_framework || [];

  return (
    <section
      className={cn(
        'col-span-12 rounded-xl border border-border bg-surface p-5 flex flex-col justify-between transition-opacity',
        colSpanClass,
        isFrameworkMuted && 'opacity-50'
      )}
    >
      <div className="space-y-4">
        {/* Encabezado del bloque: título a la izquierda y etiqueta de origen a la derecha */}
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-sm font-semibold text-text leading-snug">
            {bloque.titulo}
          </h2>

          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-border bg-surface-2 text-[11px] font-medium shrink-0 select-none"
            title={origMeta.descripcion}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: origMeta.colorVar }}
            />
            <span style={{ color: origMeta.colorVar }}>{origMeta.etiqueta}</span>
          </span>
        </div>

        {/* Contenido según tipo */}
        <div>
          {renderBlockContent(bloque, isConLangfuse, isEnterprisePage)}
        </div>
      </div>

      {/* Franja plegable «Cómo se construye», cerrada por defecto */}
      <div className="mt-5 pt-3 border-t border-border">
        <button
          type="button"
          aria-expanded={buildOpen}
          onClick={() => setBuildOpen(!buildOpen)}
          className="w-full min-h-[40px] flex items-center justify-between gap-2 text-xs text-text-muted hover:text-text transition-colors cursor-pointer text-left"
        >
          <span className="font-medium">Cómo se construye</span>
          <ChevronDown
            className={cn(
              'w-4 h-4 text-text-faint transition-transform duration-150 shrink-0',
              buildOpen && 'rotate-180'
            )}
          />
        </button>

        {buildOpen && (
          <div className="mt-2 pt-2.5 border-t border-border/60 space-y-2 text-xs text-text-muted">
            <div>
              <span className="font-semibold text-text">A mano: </span>
              {aMano.length === 0 ? (
                <span>Ya cubierto por registro.py; no requiere pieza adicional.</span>
              ) : (
                <span>
                  {aMano.map((p: ComoSeConstruyePiezaMano, i: number) => (
                    <React.Fragment key={p.pieza}>
                      {i > 0 && ' · '}
                      <span className="text-text">{p.nombre}</span>{' '}
                      <span className="font-mono text-[11px] text-text-muted">
                        ({p.talla}, {p.existe ? 'ya existe' : 'por construir'})
                      </span>
                    </React.Fragment>
                  ))}
                </span>
              )}
            </div>

            <div>
              <span className="font-semibold text-text">Con Langfuse: </span>
              {conFw.length === 0 ? (
                <span>Igual que a mano (no reemplaza estas piezas).</span>
              ) : (
                <span>
                  {conFw.map((fw: ComoSeConstruyePiezaFramework, i: number) => {
                    const piezaInfo = aMano.find((m) => m.pieza === fw.pieza);
                    const nombrePieza = piezaInfo ? piezaInfo.nombre : fw.pieza;
                    const tipoReemplazo =
                      fw.reemplaza === 'parcial' ? 'reemplaza en parte' : 'reemplaza';
                    return (
                      <React.Fragment key={fw.pieza}>
                        {i > 0 && ' · '}
                        <span style={{ color: 'var(--origen-framework)' }} className="font-medium">
                          {tipoReemplazo}
                        </span>{' '}
                        <span>«{nombrePieza}»</span>
                      </React.Fragment>
                    );
                  })}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

function renderBlockContent(
  bloque: AiEngBloque,
  isConLangfuse: boolean,
  isEnterprisePage: boolean
): React.ReactNode {
  const c = bloque.contenido || {};

  switch (bloque.tipo) {
    case 'vacio':
      return (
        <EmptyState
          titulo={
            bloque.origen === 'framework'
              ? 'Disponible al instrumentar Langfuse'
              : bloque.origen === 'generador'
              ? 'Pendiente de lector automático'
              : 'Sin corridas todavía'
          }
          mensaje={c.que_mostrara || 'Aparecerá cuando existan datos en este alcance.'}
          icono={<Inbox className="w-5 h-5" />}
        />
      );

    case 'tabla':
      return <TablaBlock columnas={c.columnas || []} filas={c.filas || []} />;

    case 'barras':
      return <BarrasBlock filas={c.filas || []} />;

    case 'kv':
      return <KvBlock filas={c.filas || []} />;

    case 'lista':
      return <ListaBlock items={c.items || []} />;

    case 'texto':
      return (
        <p className="text-sm text-text leading-relaxed bg-surface-2/60 border border-border rounded-lg p-4">
          {c.texto}
        </p>
      );

    case 'avance':
      return <AvanceBlock puntos={c.puntos || []} />;

    case 'practicas':
      return <PracticasResumenBlock contenido={c} />;

    case 'puestos':
      return (
        <PuestosBlock
          puestos={c.puestos || []}
          asientoUsdMes={c.asiento_usd_mes ?? 20}
          showEmptyEnterpriseSeats={isEnterprisePage}
        />
      );

    case 'pasos':
      return (
        <PasosOrquestacionBlock
          orquestacion={c.orquestacion}
          vueltasMaximas={c.vueltas_maximas}
          pasos={c.pasos || []}
        />
      );

    case 'familias':
      return (
        <FamiliasPracticasBlock
          familias={c.familias || []}
          practicas={c.practicas || []}
          isConLangfuse={isConLangfuse}
        />
      );

    default:
      return (
        <EmptyState
          titulo="Bloque sin formato"
          mensaje="Este bloque aún no tiene visualización asignada."
        />
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Subcomponentes por tipo de bloque                                          */
/* -------------------------------------------------------------------------- */

const TablaBlock: React.FC<{ columnas: string[]; filas: any[][] }> = ({ columnas, filas }) => {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left text-xs">
        <thead className="bg-surface-2 text-text-muted border-b border-border">
          <tr>
            {columnas.map((col, idx) => (
              <th key={idx} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {filas.map((fila, rIdx) => (
            <tr key={rIdx} className="hover:bg-surface-2/50 transition-colors">
              {fila.map((celda, cIdx) => {
                const strVal = celda === null || celda === undefined ? '—' : String(celda);
                const isModelOpus = strVal.toLowerCase() === 'opus';
                const isModelSonnet = strVal.toLowerCase() === 'sonnet';
                const isNumeric = typeof celda === 'number' || /^\d+([.,]\d+)?(\s*%|k)?$/.test(strVal);

                return (
                  <td
                    key={cIdx}
                    className={cn(
                      'px-3.5 py-2.5 text-text',
                      cIdx === 0 ? 'font-medium' : '',
                      isNumeric ? 'font-mono tabular-nums' : ''
                    )}
                  >
                    {isModelOpus || isModelSonnet ? (
                      <span
                        className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-medium border border-border bg-surface-2',
                          isModelOpus ? 'text-text font-semibold' : 'text-text-muted'
                        )}
                      >
                        {strVal}
                      </span>
                    ) : (
                      strVal
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const BarrasBlock: React.FC<{
  filas: { etiqueta: string; valor: string; porcentaje: number }[];
}> = ({ filas }) => {
  return (
    <div className="space-y-3">
      {filas.map((fila, idx) => {
        const pct = Math.max(0, Math.min(100, Number(fila.porcentaje) || 0));
        return (
          <div key={idx} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-text truncate font-medium">{fila.etiqueta}</span>
              <span className="font-mono text-text-muted tabular-nums shrink-0">
                {fila.valor}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-2 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${pct}%`,
                  backgroundColor: 'var(--chart-1)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const KvBlock: React.FC<{ filas: { clave: string; valor: string }[] }> = ({ filas }) => {
  return (
    <dl className="divide-y divide-border rounded-lg border border-border bg-surface-2/30">
      {filas.map((f, idx) => {
        const valLower = String(f.valor || '').toLowerCase();
        const isOk = valLower === 'verde' || valLower === 'ok';
        return (
          <div
            key={idx}
            className="px-3.5 py-2.5 flex items-center justify-between gap-4 text-xs"
          >
            <dt className="text-text-muted font-medium">{f.clave}</dt>
            <dd className="font-mono text-text font-semibold text-right">
              {isOk ? (
                <span
                  className="inline-flex items-center gap-1.5"
                  style={{ color: 'var(--state-ok)' }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--state-ok)' }}
                  />
                  {f.valor}
                </span>
              ) : (
                f.valor ?? '—'
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
};

const ListaBlock: React.FC<{ items: string[] }> = ({ items }) => {
  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-surface-2/20">
      {items.map((item, idx) => (
        <li key={idx} className="px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-text">
          <span className="font-mono text-text-muted shrink-0 w-5 text-right">
            {idx + 1}.
          </span>
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
};

const AvanceBlock: React.FC<{ puntos: { punto: string; estado: string }[] }> = ({ puntos }) => {
  return (
    <div className="divide-y divide-border rounded-lg border border-border">
      {puntos.map((p, idx) => {
        const est = p.estado.toLowerCase();
        const colorVar =
          est === 'completo'
            ? 'var(--state-ok)'
            : est === 'parcial'
            ? 'var(--state-alerta)'
            : 'var(--text-muted)';

        return (
          <div
            key={idx}
            className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-text-muted w-4 text-right">{idx + 1}</span>
              <span className="font-medium text-text">{p.punto}</span>
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border border-border bg-surface-2 capitalize"
              style={{ color: colorVar }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: colorVar }}
              />
              {p.estado}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const PracticasResumenBlock: React.FC<{
  contenido: {
    resumen?: Record<string, number>;
    cumplimiento_ponderado?: number;
    medido_sobre?: string;
  };
}> = ({ contenido }) => {
  const r = contenido.resumen || {};
  const cumple = r.cumple || 0;
  const parcial = r.parcial || 0;
  const falla = r.falla || 0;
  const noAplica = r['no-aplica'] || 0;
  const total = cumple + parcial + falla + noAplica || 1;

  const rows = [
    { label: 'Cumple', count: cumple, colorVar: 'var(--state-ok)' },
    { label: 'Parcial', count: parcial, colorVar: 'var(--state-alerta)' },
    { label: 'Falla', count: falla, colorVar: 'var(--state-error)' },
    { label: 'No aplica hoy', count: noAplica, colorVar: 'var(--text-faint)' },
  ];

  return (
    <div className="space-y-4">
      {/* Barra apilada proporcional */}
      <div className="w-full h-3 rounded-full bg-surface-2 overflow-hidden flex">
        {rows.map((item) =>
          item.count > 0 ? (
            <div
              key={item.label}
              style={{
                width: `${(item.count / total) * 100}%`,
                backgroundColor: item.colorVar,
              }}
              title={`${item.label}: ${item.count}`}
            />
          ) : null
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {rows.map((item) => (
          <div
            key={item.label}
            className="p-3 rounded-lg border border-border bg-surface-2/40 space-y-1"
          >
            <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: item.colorVar }}
              />
              <span className="truncate">{item.label}</span>
            </div>
            <div className="font-mono text-xl font-semibold text-text tabular-nums">
              {item.count}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Puestos de trabajo (Claude Enterprise 7 y Panel de agentes 8)              */
/* -------------------------------------------------------------------------- */

export interface PuestoItem {
  agente: string;
  nombre: string;
  modelo: string;
  version: string;
  estado: string;
}

export const PuestosBlock: React.FC<{
  puestos: PuestoItem[];
  asientoUsdMes: number;
  showEmptyEnterpriseSeats?: boolean;
}> = ({ puestos, asientoUsdMes, showEmptyEnterpriseSeats = false }) => {
  const totalMinSeats = 20;
  const emptyCount = showEmptyEnterpriseSeats ? Math.max(0, totalMinSeats - puestos.length) : 0;

  return (
    <div className="space-y-4">
      {showEmptyEnterpriseSeats && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
          <span>
            20 asientos cobrados por mínimo: <strong className="text-text">{puestos.length} ocupados</strong> y{' '}
            <strong className="text-text">{emptyCount} vacíos</strong>
          </span>
          <span className="font-mono">
            {puestos.length} + {emptyCount} = {totalMinSeats} asientos × {asientoUsdMes} USD/mes
          </span>
        </div>
      )}

      {/* Rejilla de escritorios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {puestos.map((p, idx) => {
          const estadoLegible = p.estado.replace(/-/g, ' ');
          return (
            <div
              key={p.agente}
              className="p-4 rounded-xl border border-border bg-surface-2/30 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-text-muted">
                    <Monitor className="w-3.5 h-3.5 text-text-muted shrink-0" />
                    <span>Puesto {String(idx + 1).padStart(2, '0')}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-border bg-surface text-text uppercase">
                    {p.modelo} · v{p.version}
                  </span>
                </div>

                <div className="text-xs font-semibold text-text leading-snug">
                  {p.nombre}
                </div>
              </div>

              <div className="pt-2.5 border-t border-border flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-text-muted">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--origen-real)' }}
                  />
                  <span>{estadoLegible}</span>
                </span>
                <span className="font-mono font-semibold text-text">
                  {asientoUsdMes} USD/mes
                </span>
              </div>
            </div>
          );
        })}

        {/* 8 asientos vacíos en gris cuando estamos en Claude Enterprise (7) */}
        {Array.from({ length: emptyCount }).map((_, idx) => {
          const seatNum = puestos.length + idx + 1;
          return (
            <div
              key={`vacante-${seatNum}`}
              className="p-4 rounded-xl border border-dashed border-border bg-surface-2/20 flex flex-col justify-between gap-3 text-text-muted opacity-65"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px]">
                    Asiento {String(seatNum).padStart(2, '0')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-border">
                    vacío
                  </span>
                </div>
                <div className="text-xs font-medium">Vacante sin agente asignado</div>
              </div>

              <div className="pt-2.5 border-t border-border flex items-center justify-between gap-2 text-[11px]">
                <span>Incluido en el mínimo</span>
                <span className="font-mono">{asientoUsdMes} USD/mes</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Pasos de la orquestación (Loops 2 y Panel de agentes 8)                    */
/* 17 pasos en orden y de izquierda a derecha, con saltos de línea.           */
/* 2 aprobaciones de Juanse en ámbar, olas en paralelo agrupadas y 2 revisores*/
/* -------------------------------------------------------------------------- */

interface PasoItem {
  id: string;
  quien: string;
  grupo: string | null;
  aprobacion_juanse: boolean;
}

interface PasoSegment {
  grupo: string | null;
  items: { paso: PasoItem; numero: number }[];
}

export const PasosOrquestacionBlock: React.FC<{
  orquestacion?: string;
  vueltasMaximas?: number;
  pasos: PasoItem[];
}> = ({ orquestacion, vueltasMaximas, pasos }) => {
  // Agrupar pasos consecutivos que comparten `grupo` (ej: ola-1, ola-2, revisar) manteniendo numeración 1..17
  const segments = useMemo<PasoSegment[]>(() => {
    const result: PasoSegment[] = [];
    pasos.forEach((paso, idx) => {
      const numero = idx + 1;
      const last = result[result.length - 1];
      if (paso.grupo && last && last.grupo === paso.grupo) {
        last.items.push({ paso, numero });
      } else {
        result.push({
          grupo: paso.grupo,
          items: [{ paso, numero }],
        });
      }
    });
    return result;
  }, [pasos]);

  const renderSinglePasoCard = (paso: PasoItem, numero: number) => {
    const isJuanse = Boolean(paso.aprobacion_juanse);
    const isRevisor = paso.grupo === 'revisar';

    return (
      <div
        key={paso.id}
        style={
          isJuanse
            ? {
                borderColor: 'var(--state-alerta)',
                backgroundColor: 'color-mix(in srgb, var(--state-alerta) 10%, var(--surface))',
              }
            : isRevisor
            ? {
                borderColor: 'var(--chart-3)',
              }
            : undefined
        }
        className={cn(
          'px-3 py-2.5 rounded-lg border border-border bg-surface min-w-[148px] flex flex-col justify-between gap-1.5'
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-text-muted tabular-nums">
            {String(numero).padStart(2, '0')}
          </span>

          {isJuanse ? (
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold"
              style={{
                color: 'var(--state-alerta)',
                border: '1px solid var(--state-alerta)',
              }}
            >
              <UserCheck className="w-3 h-3" />
              Aprobación
            </span>
          ) : isRevisor ? (
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold"
              style={{
                color: 'var(--chart-3)',
                border: '1px solid var(--chart-3)',
              }}
            >
              <ShieldCheck className="w-3 h-3" />
              Revisor
            </span>
          ) : null}
        </div>

        <div>
          <div className="font-mono text-xs font-semibold text-text">{paso.id}</div>
          <div className="text-[11px] text-text-muted">{paso.quien}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Orquestación <strong className="font-mono text-text">{orquestacion || 'ai-engineering'}</strong> ·{' '}
            <strong className="font-mono text-text">{pasos.length} pasos</strong>
          </span>
          {vueltasMaximas !== undefined && (
            <span className="font-mono">Máximo {vueltasMaximas} vueltas</span>
          )}
        </div>

        {/* Leyenda discreta de pasos */}
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: 'var(--state-alerta)' }}
            />
            <span>Aprobación de Juanse</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: 'var(--chart-1)' }}
            />
            <span>Ola en paralelo</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: 'var(--chart-3)' }}
            />
            <span>Revisor</span>
          </span>
        </div>
      </div>

      {/* Flujo de izquierda a derecha con saltos de línea */}
      <div className="flex flex-wrap items-stretch gap-2.5">
        {segments.map((seg, sIdx) => {
          const isLast = sIdx === segments.length - 1;

          if (!seg.grupo) {
            const single = seg.items[0];
            return (
              <React.Fragment key={single.paso.id}>
                {renderSinglePasoCard(single.paso, single.numero)}
                {!isLast && (
                  <span
                    className="self-center font-mono text-xs text-text-faint px-0.5 select-none"
                    aria-hidden="true"
                  >
                    →
                  </span>
                )}
              </React.Fragment>
            );
          }

          const isReviewGroup = seg.grupo === 'revisar';
          const groupTitle =
            seg.grupo === 'ola-1'
              ? 'Ola 1 · en paralelo'
              : seg.grupo === 'ola-2'
              ? 'Ola 2 · en paralelo'
              : seg.grupo === 'revisar'
              ? 'Revisores · en paralelo'
              : `${seg.grupo} · en paralelo`;

          return (
            <React.Fragment key={`${seg.grupo}-${sIdx}`}>
              <div
                className="p-2.5 rounded-xl border border-dashed bg-surface-2/40 space-y-2"
                style={{
                  borderColor: isReviewGroup ? 'var(--chart-3)' : 'var(--chart-1)',
                }}
              >
                <div className="flex items-center justify-between gap-2 px-1">
                  <span
                    className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider"
                    style={{
                      color: isReviewGroup ? 'var(--chart-3)' : 'var(--chart-1)',
                    }}
                  >
                    <Layers className="w-3 h-3" />
                    {groupTitle}
                  </span>
                  <span className="font-mono text-[10px] text-text-muted">
                    {seg.items.length} pasos
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {seg.items.map(({ paso, numero }) => renderSinglePasoCard(paso, numero))}
                </div>
              </div>

              {!isLast && (
                <span
                  className="self-center font-mono text-xs text-text-faint px-0.5 select-none"
                  aria-hidden="true"
                >
                  →
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Prácticas por familia (`familias` en 3, 4, 5, 10, 12, 13, 14 y 19)         */
/* -------------------------------------------------------------------------- */

interface PracticaItem {
  n: number;
  nombre: string;
  familia: string;
  prioridad: string;
  estado: 'cumple' | 'parcial' | 'falla' | 'no-aplica' | string;
  langfuse_ayuda: boolean;
  agentops?: AgentOpsVinculoInverso | null;
}

export const FamiliasPracticasBlock: React.FC<{
  familias: string[];
  practicas: PracticaItem[];
  isConLangfuse: boolean;
}> = ({ familias, practicas, isConLangfuse }) => {
  const [selectedFamilia, setSelectedFamilia] = useState<string>('todas');
  const [generalData, setGeneralData] = useState<GeneralBuenasPracticasData | null>(null);
  const [selectedPracticaNum, setSelectedPracticaNum] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null;
    const sp = new URLSearchParams(window.location.search);
    const p = sp.get('practica');
    return p ? parseInt(p, 10) : null;
  });

  const lastActiveRowRef = useRef<string | null>(null);

  // Cargar datos generales una sola vez
  useEffect(() => {
    fetchBuenasPracticasGeneral().then(setGeneralData);
  }, []);

  // Escuchar si la URL cambia con ?practica=N (por ejemplo al navegar o cargar directo)
  useEffect(() => {
    const handlePopState = () => {
      const sp = new URLSearchParams(window.location.search);
      const p = sp.get('practica');
      setSelectedPracticaNum(p ? parseInt(p, 10) : null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const computeStats = (list: PracticaItem[]) => {
    const cumple = list.filter((p) => p.estado === 'cumple').length;
    const parcial = list.filter((p) => p.estado === 'parcial').length;
    const falla = list.filter((p) => p.estado === 'falla').length;
    const noAplica = list.filter((p) => p.estado === 'no-aplica').length;
    return { total: list.length, cumple, parcial, falla, noAplica };
  };

  const chips = useMemo(() => {
    const result = [
      {
        id: 'todas',
        label: 'Todas',
        stats: computeStats(practicas),
      },
    ];
    familias.forEach((fam) => {
      result.push({
        id: fam,
        label: fam,
        stats: computeStats(practicas.filter((p) => p.familia === fam)),
      });
    });
    return result;
  }, [familias, practicas]);

  const filteredPracticas = useMemo(() => {
    if (selectedFamilia === 'todas') return practicas;
    return practicas.filter((p) => p.familia === selectedFamilia);
  }, [practicas, selectedFamilia]);

  // Práctica actualmente seleccionada y su detalle enriquecido
  const selectedPractica = useMemo(() => {
    if (selectedPracticaNum === null) return null;
    return practicas.find((p) => p.n === selectedPracticaNum) || null;
  }, [practicas, selectedPracticaNum]);

  const enrichedDetail = useMemo(() => {
    if (!selectedPractica) return null;
    return enrichPracticaWithGeneral(selectedPractica, generalData);
  }, [selectedPractica, generalData]);

  // Navegación Anterior / Siguiente restringida a las prácticas visibles con el filtro actual
  const currentIndex = useMemo(() => {
    if (!selectedPracticaNum) return -1;
    return filteredPracticas.findIndex((p) => p.n === selectedPracticaNum);
  }, [filteredPracticas, selectedPracticaNum]);

  const prevPractica = currentIndex > 0 ? filteredPracticas[currentIndex - 1] : null;
  const nextPractica =
    currentIndex >= 0 && currentIndex < filteredPracticas.length - 1
      ? filteredPracticas[currentIndex + 1]
      : null;

  const handleSelectPractica = (num: number) => {
    setSelectedPracticaNum(num);
    lastActiveRowRef.current = `ai-eng-practica-row-${num}`;
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('practica', String(num));
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleClosePanel = () => {
    const prevNum = selectedPracticaNum;
    const targetRowId =
      lastActiveRowRef.current ||
      (prevNum ? `ai-eng-practica-row-${prevNum}` : null);
    setSelectedPracticaNum(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('practica');
      window.history.replaceState({}, '', url.toString());
    }
    if (targetRowId) {
      setTimeout(() => {
        const el = document.getElementById(targetRowId);
        if (el) el.focus();
      }, 50);
    }
  };

  const handleGoPrev = () => {
    if (prevPractica) {
      handleSelectPractica(prevPractica.n);
    }
  };

  const handleGoNext = () => {
    if (nextPractica) {
      handleSelectPractica(nextPractica.n);
    }
  };

  const renderEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'cumple':
        return (
          <span
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium"
            style={{ color: 'var(--state-ok)' }}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>cumple</span>
          </span>
        );
      case 'parcial':
        return (
          <span
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium"
            style={{ color: 'var(--state-alerta)' }}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>parcial</span>
          </span>
        );
      case 'falla':
        return (
          <span
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold"
            style={{ color: 'var(--state-error)' }}
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>falla</span>
          </span>
        );
      case 'no-aplica':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-text-muted">
            <MinusCircle className="w-3.5 h-3.5 shrink-0" />
            <span>no aplica</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Filtros tipo chip: «Todas» más cada familia con su cantidad y barrita apilada */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filtrar prácticas por familia">
        {chips.map((chip) => {
          const isActive = selectedFamilia === chip.id;
          const tot = chip.stats.total || 1;
          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedFamilia(chip.id)}
              className={cn(
                'min-h-[40px] px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer flex flex-col justify-center gap-1',
                isActive
                  ? 'bg-surface-2 border-text text-text font-semibold'
                  : 'bg-surface border-border text-text-muted hover:text-text hover:bg-surface-2/60'
              )}
            >
              <div className="flex items-center gap-2">
                <span>{chip.label}</span>
                <span className="font-mono text-[11px] text-text-muted tabular-nums">
                  {chip.stats.total}
                </span>
              </div>
              {/* Barrita apilada: cumple, parcial, falla y no aplica */}
              <div className="w-full min-w-[52px] h-1 rounded-full bg-border overflow-hidden flex">
                {chip.stats.cumple > 0 && (
                  <span
                    style={{
                      width: `${(chip.stats.cumple / tot) * 100}%`,
                      backgroundColor: 'var(--state-ok)',
                    }}
                  />
                )}
                {chip.stats.parcial > 0 && (
                  <span
                    style={{
                      width: `${(chip.stats.parcial / tot) * 100}%`,
                      backgroundColor: 'var(--state-alerta)',
                    }}
                  />
                )}
                {chip.stats.falla > 0 && (
                  <span
                    style={{
                      width: `${(chip.stats.falla / tot) * 100}%`,
                      backgroundColor: 'var(--state-error)',
                    }}
                  />
                )}
                {chip.stats.noAplica > 0 && (
                  <span
                    style={{
                      width: `${(chip.stats.noAplica / tot) * 100}%`,
                      backgroundColor: 'var(--text-faint)',
                    }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Indicación de ayuda encima de la tabla */}
      <div className="flex items-center gap-1.5 text-xs text-text-muted font-medium py-0.5">
        <Info className="w-3.5 h-3.5 text-action shrink-0" />
        <span>
          Haz clic en una práctica para ver qué significa, cómo afecta al proyecto y cómo se hace
        </span>
      </div>

      {/* Tabla de prácticas */}
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-2 text-text-muted border-b border-border">
            <tr>
              <th className="px-3.5 py-2.5 font-semibold w-12 text-right">#</th>
              <th className="px-3.5 py-2.5 font-semibold">Práctica</th>
              <th className="px-3.5 py-2.5 font-semibold">Familia</th>
              <th className="px-3.5 py-2.5 font-semibold">Prioridad</th>
              <th className="px-3.5 py-2.5 font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredPracticas.map((p) => {
              const isObligatoria = p.prioridad.toLowerCase() === 'obligatoria';
              const isSelectedRow = selectedPracticaNum === p.n;

              return (
                <tr
                  key={p.n}
                  id={`ai-eng-practica-row-${p.n}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`Ver detalle de práctica ${p.n}: ${p.nombre}`}
                  onClick={() => handleSelectPractica(p.n)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectPractica(p.n);
                    }
                  }}
                  className={cn(
                    'cursor-pointer transition-colors outline-hidden align-middle',
                    isSelectedRow
                      ? 'bg-surface-2 font-medium'
                      : 'hover:bg-surface-2/60'
                  )}
                >
                  <td className="px-3.5 py-2.5 font-mono text-text-muted text-right tabular-nums align-middle">
                    {p.n}
                  </td>
                  <td className="px-3.5 py-2.5 text-text align-middle">
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-text">
                          {p.nombre}
                        </span>
                        {isConLangfuse && p.langfuse_ayuda && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border bg-surface-2"
                            style={{
                              color: 'var(--origen-framework)',
                              borderColor: 'var(--origen-framework)',
                            }}
                          >
                            Langfuse ayuda
                          </span>
                        )}
                      </div>
                      <AgentOpsReverseBadge
                        agentops={p.agentops ?? generalData?.catalogoByN.get(p.n)?.agentops}
                        isAiEngMode={true}
                      />
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-text-muted whitespace-nowrap align-middle">
                    {p.familia}
                  </td>
                  <td className="px-3.5 py-2.5 whitespace-nowrap align-middle">
                    {isObligatoria ? (
                      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-text text-surface border border-text whitespace-nowrap">
                        {p.prioridad}
                      </span>
                    ) : p.prioridad === 'Recomendada' ? (
                      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-surface text-text border border-border whitespace-nowrap">
                        {p.prioridad}
                      </span>
                    ) : (
                      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-surface text-text-muted border border-dashed border-border whitespace-nowrap">
                        {p.prioridad}
                      </span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 whitespace-nowrap align-middle">
                    {renderEstadoBadge(p.estado)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Panel lateral compartido de detalle de práctica */}
      {selectedPractica && enrichedDetail && (
        <PracticaDetallePanel
          practica={enrichedDetail}
          onClose={handleClosePanel}
          onPrev={handleGoPrev}
          onNext={handleGoNext}
          hasPrev={Boolean(prevPractica)}
          hasNext={Boolean(nextPractica)}
          showGeneralLink={true}
        />
      )}
    </div>
  );
};
