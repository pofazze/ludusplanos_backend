// ============================================================
// Types for the Plan system
// ============================================================

export type PeriodType = '30_days' | '60_days' | '90_days' | 'quarterly'
export type PlanStatus = 'draft' | 'in_progress' | 'review' | 'approved' | 'delivered' | 'archived'

export type SectionType =
  | 'context'
  | 'team_structure'
  | 'month_block'
  | 'deliverables_table'
  | 'kpis'
  | 'responsibilities'
  | 'client_obligations'
  | 'prerequisites'
  | 'daily_monitoring'
  | 'next_steps'
  | 'agency_alignment'
  | 'custom'

// --- Section Content Types ---

export interface ContextContent {
  narrative: string
  in_scope: string[]
  out_of_scope: string[]
}

export interface TeamMember {
  id: string
  role: string
  name: string
  responsibility: string
}

export interface TeamStructureContent {
  members: TeamMember[]
}

export interface WeekBlock {
  id: string
  week_number: number
  title: string
  narrative: string
  activities: string[]
}

export interface MonthBlockContent {
  month_number: number
  month_label: string
  month_subtitle: string
  weeks: WeekBlock[]
}

export interface DeliverableRow {
  id: string
  deliverable: string
  responsible: string
  deadline: string
}

export interface DeliverablesTableContent {
  month_number: number
  rows: DeliverableRow[]
}

export interface KpiRow {
  id: string
  indicator: string
  target: string
}

export interface KpisContent {
  period_label: string
  rows: KpiRow[]
}

export interface ResponsibilitiesContent {
  agency_column_title: string
  client_column_title: string
  agency_items: string[]
  client_items: string[]
}

export interface PrerequisitesContent {
  items: string[]
}

export interface NextStepRow {
  id: string
  order: number
  action: string
  responsible: string
}

export interface NextStepsContent {
  rows: NextStepRow[]
}

export interface DailyMonitoringContent {
  narrative: string
  items: string[]
}

export interface ClientObligationsContent {
  narrative: string
  items: string[]
}

export interface AgencyAlignmentContent {
  narrative: string
  items: string[]
}

export interface CustomContent {
  title: string
  body: string
}

export type SectionContent =
  | ContextContent
  | TeamStructureContent
  | MonthBlockContent
  | DeliverablesTableContent
  | KpisContent
  | ResponsibilitiesContent
  | PrerequisitesContent
  | NextStepsContent
  | DailyMonitoringContent
  | ClientObligationsContent
  | AgencyAlignmentContent
  | CustomContent

// --- Core Plan Types ---

export interface Client {
  id: string
  name: string
  specialty: string
  instagram_handle: string | null
  phone: string | null
  email: string | null
  city: string | null
  state: string | null
  notes: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface ServiceLevel {
  id: string
  name: string
  slug: string
  monthly_investment: number
  description: string | null
  includes: string[]
  min_media_investment: number | null
  is_active: boolean
  created_at: string
}

export interface PlanSection {
  id: string
  plan_id: string
  section_type: SectionType
  title: string | null
  sort_order: number
  is_visible: boolean
  content: SectionContent
  created_at: string
  updated_at: string
}

export interface Plan {
  id: string
  client_id: string
  service_level_id: string | null
  created_by: string | null
  title: string
  subtitle: string | null
  focus: string | null
  operation_type: string | null
  period_type: PeriodType
  duration_months: number
  monthly_investment: number | null
  status: PlanStatus
  version: number
  created_at: string
  updated_at: string
  approved_at: string | null
  delivered_at: string | null
  // Joined
  client?: Client
  sections?: PlanSection[]
  service_level?: ServiceLevel
}

export interface PlanTemplate {
  id: string
  name: string
  service_level_id: string | null
  period_type: PeriodType
  description: string | null
  sections_template: SectionTemplateItem[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface SectionTemplateItem {
  section_type: SectionType
  title: string | null
  content_template: Record<string, unknown>
}

// --- Helpers ---

export const PERIOD_LABELS: Record<PeriodType, string> = {
  '30_days': '30 dias',
  '60_days': '60 dias',
  '90_days': '90 dias',
  quarterly: 'Trimestral',
}

export const PERIOD_MONTHS: Record<PeriodType, number> = {
  '30_days': 1,
  '60_days': 2,
  '90_days': 3,
  quarterly: 3,
}

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  context: 'Contexto e Escopo',
  team_structure: 'Estrutura de Time',
  month_block: 'Bloco Mensal',
  deliverables_table: 'Entregaveis',
  kpis: 'Indicadores de Sucesso',
  responsibilities: 'Divisao de Responsabilidades',
  client_obligations: 'Obrigações do Cliente',
  prerequisites: 'Premissas',
  daily_monitoring: 'Acompanhamento Diario',
  next_steps: 'Proximos Passos',
  agency_alignment: 'Alinhamento com Agencia',
  custom: 'Secao Personalizada',
}

export const STATUS_LABELS: Record<PlanStatus, string> = {
  draft: 'Rascunho',
  in_progress: 'Em Andamento',
  review: 'Em Revisao',
  approved: 'Aprovado',
  delivered: 'Entregue',
  archived: 'Arquivado',
}
