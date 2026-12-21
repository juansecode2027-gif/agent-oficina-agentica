/**
 * Filtro de departamento dentro de cada dashboard (contrato §18, A115).
 *
 * Las rutas de esta lista ya migraron: se ven siempre con su página general y
 * el departamento se elige con el selector de la propia página, en vez de
 * cambiar al modo AI Engineering. Las demás siguen como antes hasta su fase.
 */
export const RUTAS_CON_FILTRO_DEPARTAMENTO: ReadonlySet<string> = new Set(['llmops']);

export function rutaConFiltroDepartamento(ruta: string): boolean {
  return RUTAS_CON_FILTRO_DEPARTAMENTO.has(ruta);
}
