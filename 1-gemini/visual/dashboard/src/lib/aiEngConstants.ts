import { FaseAdlc, OrigenDato, ClaseDashboard, AiEngDashboardIndexItem } from './DashboardDataSource';

export const AI_ENG_VIOLET = '#a855f7';

export interface FaseMetaInfo {
  id: FaseAdlc;
  nombre: string;
  corto: string;
  colorVar: string;
}

/**
 * Fases del ADLC en orden estricto usando solo los tokens de globals.css
 */
export const AI_ENG_FASES_ORDEN: FaseMetaInfo[] = [
  { id: 'general', nombre: 'Vista general', corto: 'Vista general', colorVar: 'var(--text-muted)' },
  { id: 'build', nombre: 'Build', corto: 'Build', colorVar: 'var(--chart-1)' },
  { id: 'test', nombre: 'Test', corto: 'Test', colorVar: 'var(--state-ok)' },
  { id: 'deploy', nombre: 'Deploy', corto: 'Deploy', colorVar: 'var(--state-alerta)' },
  { id: 'monitor', nombre: 'Monitor', corto: 'Monitor', colorVar: 'var(--chart-5)' },
  { id: 'govern', nombre: 'Govern', corto: 'Govern', colorVar: 'var(--chart-4)' },
];

export function getFaseMeta(fase: FaseAdlc | string | undefined): FaseMetaInfo {
  return AI_ENG_FASES_ORDEN.find((f) => f.id === fase) || AI_ENG_FASES_ORDEN[0];
}

export interface OrigenMetaInfo {
  id: OrigenDato;
  etiqueta: string;
  colorVar: string;
  descripcion: string;
}

export const AI_ENG_ORIGENES: OrigenMetaInfo[] = [
  {
    id: 'real',
    etiqueta: 'Dato real',
    colorVar: 'var(--origen-real)',
    descripcion: 'Ya hay dato hoy',
  },
  {
    id: 'generador',
    etiqueta: 'Falta generador',
    colorVar: 'var(--origen-generador)',
    descripcion: 'Sale de archivos; falta el programa que los lee',
  },
  {
    id: 'corridas',
    etiqueta: 'Con corridas',
    colorVar: 'var(--origen-corridas)',
    descripcion: 'Saldrá sin framework cuando la fábrica corra',
  },
  {
    id: 'framework',
    etiqueta: 'Con Langfuse',
    colorVar: 'var(--origen-framework)',
    descripcion: 'Solo existe con Langfuse',
  },
];

export function getOrigenMeta(origen: OrigenDato | string | undefined): OrigenMetaInfo {
  return AI_ENG_ORIGENES.find((o) => o.id === origen) || AI_ENG_ORIGENES[0];
}

export function getClaseLabel(clase: ClaseDashboard | string | undefined): string {
  switch (clase) {
    case 'accionable':
      return 'Accionable';
    case 'mixto':
      return 'Mixto';
    case 'informativo':
    default:
      return 'Informativo';
  }
}

/**
 * Respaldo del índice de 20 dashboards en caso de que aún esté cargando
 */
export const AI_ENG_FALLBACK_INDICE: AiEngDashboardIndexItem[] = [
  { numero: 0, ruta: 'inicio', titulo: 'Inicio', fase: 'general', clase: 'mixto' },
  { numero: 1, ruta: 'agentes', titulo: 'Agentes', fase: 'build', clase: 'mixto' },
  { numero: 2, ruta: 'loops', titulo: 'Loops', fase: 'build', clase: 'mixto' },
  { numero: 3, ruta: 'arnes', titulo: 'Arnés', fase: 'build', clase: 'mixto' },
  { numero: 4, ruta: 'llmops', titulo: 'LLM / LLMOps', fase: 'monitor', clase: 'mixto' },
  { numero: 5, ruta: 'evals', titulo: 'Evals', fase: 'test', clase: 'accionable' },
  { numero: 6, ruta: 'costos', titulo: 'Costos', fase: 'govern', clase: 'mixto' },
  { numero: 7, ruta: 'enterprise', titulo: 'Claude Enterprise', fase: 'govern', clase: 'informativo' },
  { numero: 8, ruta: 'panel', titulo: 'Panel de agentes', fase: 'monitor', clase: 'informativo' },
  { numero: 9, ruta: 'archivador', titulo: 'Archivador', fase: 'general', clase: 'informativo' },
  { numero: 10, ruta: 'decisiones', titulo: 'Decisiones', fase: 'govern', clase: 'accionable' },
  { numero: 11, ruta: 'tablero', titulo: 'Tablero', fase: 'general', clase: 'informativo' },
  { numero: 12, ruta: 'cicd', titulo: 'Pipeline CI/CD', fase: 'deploy', clase: 'accionable' },
  { numero: 13, ruta: 'memoria', titulo: 'Memoria y Evals', fase: 'test', clase: 'informativo' },
  { numero: 14, ruta: 'versiones', titulo: 'Versiones', fase: 'deploy', clase: 'informativo' },
  { numero: 15, ruta: 'trazas', titulo: 'Trazas y alertas', fase: 'monitor', clase: 'accionable' },
  { numero: 16, ruta: 'avance', titulo: 'Avance', fase: 'build', clase: 'accionable' },
  { numero: 17, ruta: 'calidad', titulo: 'Calidad contra costo', fase: 'test', clase: 'accionable' },
  { numero: 18, ruta: 'eficiencia', titulo: 'Eficiencia', fase: 'monitor', clase: 'accionable' },
  { numero: 19, ruta: 'practicas', titulo: 'Cumplimiento de prácticas', fase: 'govern', clase: 'accionable' },
  { numero: 20, ruta: 'agentops', titulo: 'AgentOps', fase: 'monitor', clase: 'accionable' },
  { numero: 21, ruta: 'rag-documentacion', titulo: 'Dashboard RAG Documentación', fase: 'monitor', clase: 'accionable' },
];
