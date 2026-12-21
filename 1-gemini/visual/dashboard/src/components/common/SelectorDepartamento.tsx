import React from 'react';
import { Building2 } from 'lucide-react';
import { useDashboardStore } from '../../store/useDashboardStore';

/**
 * Selector de departamento dentro de un dashboard (contrato §18, A115).
 * Muestra siempre qué se está viendo («Vista: …») y escribe `departamento=`
 * en la URL. Los departamentos sin datos se pueden elegir, pero se marcan.
 * Dibujo provisional de Claude; Gemini lo pule después.
 */
export const SelectorDepartamento: React.FC = () => {
  const { alcance, alcancesMeta, departamento, setDepartamento } = useDashboardStore();
  const departamentos =
    alcancesMeta?.alcances?.find((a) => a.id === alcance)?.departamentos || [];

  if (departamentos.length === 0) return null;

  const activos = departamentos.filter((d) => d.activo).length;
  const elegido = departamentos.find((d) => d.id === departamento);
  // Un id que no está en la lista (URL a mano) se muestra tal cual: la página
  // lo buscará y dirá «sin datos todavía»; nunca se cambia por el total.
  const vista = elegido ? elegido.nombre : departamento || 'Todos los departamentos';
  const nota = elegido
    ? elegido.activo
      ? 'solo los datos de este departamento'
      : 'este departamento todavía no tiene datos'
    : departamento
      ? 'departamento desconocido'
      : `con datos de ${activos} de ${departamentos.length} departamentos`;

  return (
    <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-border bg-surface-2/40">
      <Building2 className="w-4 h-4 text-text-muted" aria-hidden="true" />
      <label htmlFor="selector-departamento" className="text-xs font-semibold text-text">
        Departamento
      </label>
      <select
        id="selector-departamento"
        value={departamento || ''}
        onChange={(e) => setDepartamento(e.target.value || null)}
        className="text-xs rounded-lg border border-border bg-surface px-2 py-1.5 text-text cursor-pointer focus:outline-none focus:ring-2 focus:ring-action"
      >
        <option value="">Todos los departamentos</option>
        {departamento && !elegido && <option value={departamento}>{departamento} · desconocido</option>}
        {departamentos.map((d) => (
          <option key={d.id} value={d.id}>
            {d.activo ? d.nombre : `${d.nombre} · sin datos todavía`}
          </option>
        ))}
      </select>
      <p className="text-xs text-text-muted" aria-live="polite">
        <span className="font-semibold text-text">Vista: {vista}</span> · {nota}
      </p>
    </div>
  );
};
