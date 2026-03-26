// ============================================================
// Types for the Onboarding Pipeline system
// ============================================================
// Ludus Health - Doctor client onboarding through a 6-stage pipeline
// ============================================================

// ------------------------------------------------------------
// Pipeline Stage Types
// ------------------------------------------------------------

export type PipelineStageSlug =
  | 'alinhamento_inicial'
  | 'posicionamento'
  | 'planejamento_trimestral'
  | 'kpis'
  | 'protocolo_geral'
  | 'onboard_finalizado'
  | 'criar_no_clickup'

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'skipped'

export type TaskQuestionFieldType = 'text' | 'textarea' | 'number' | 'list'

export interface TaskQuestionDefinition {
  key: string
  label: string
  type: TaskQuestionFieldType
  placeholder: string
  is_required: boolean
}

export interface PipelineTaskDefinition {
  id: string
  label: string
  description: string | null
  is_required: boolean
  sort_order: number
  ai_assistable: boolean
  data_field: string | null
  questions?: TaskQuestionDefinition[]
}

export interface PipelineStageDefinition {
  slug: PipelineStageSlug
  label: string
  description: string
  icon_name: string // lucide-react icon name
  color: string // tailwind class (e.g. 'bg-blue-500')
  sort_order: number
  tasks: PipelineTaskDefinition[]
}

// ------------------------------------------------------------
// Pipeline Instance Types (per-client)
// ------------------------------------------------------------

export type StageStatus = 'locked' | 'active' | 'completed'

export interface PipelineTaskInstance {
  task_definition_id: string
  status: TaskStatus
  completed_at: string | null
  completed_by: string | null
  notes: string | null
}

export interface PipelineStageInstance {
  stage_slug: PipelineStageSlug
  status: StageStatus
  started_at: string | null
  completed_at: string | null
  tasks: PipelineTaskInstance[]
  stage_data: Record<string, unknown>
}

export interface ClientPipeline {
  id: string
  client_id: string
  current_stage: PipelineStageSlug
  started_at: string
  completed_at: string | null
  stages: PipelineStageInstance[]
  created_at: string
  updated_at: string
  clickup_list_id?: string
  clickup_list_url?: string
  clickup_doc_id?: string
  clickup_doc_url?: string
}

// ------------------------------------------------------------
// Access / Integrations Types
// ------------------------------------------------------------

export type AccessPlatform =
  | 'instagram_business'
  | 'meta_business_suite'
  | 'google_ads'
  | 'google_analytics'
  | 'google_my_business'
  | 'website'
  | 'crm'
  | 'email_marketing'
  | 'whatsapp_business'
  | 'youtube'
  | 'visual_identity'

export type AccessStatus = 'pending' | 'received' | 'verified' | 'not_applicable'

export interface ClientAccess {
  id: string
  client_id: string
  platform: AccessPlatform
  status: AccessStatus
  credentials: Record<string, string>
  notes: string | null
  received_at: string | null
  verified_at: string | null
  updated_at: string
}

export interface AccessFieldDefinition {
  key: string
  label: string
  type: 'text' | 'url' | 'email' | 'password' | 'textarea'
  placeholder: string
  is_required: boolean
}

export interface AccessPlatformDefinition {
  platform: AccessPlatform
  label: string
  icon_name: string
  fields: AccessFieldDefinition[]
}

// ------------------------------------------------------------
// AI Types
// ------------------------------------------------------------

export type AiAction =
  | 'generate_context'
  | 'generate_positioning'
  | 'suggest_kpis'
  | 'generate_strategies'
  | 'suggest_content_pillars'
  | 'analyze_competition'
  | 'freeform_chat'

export interface AiClientContext {
  name: string
  specialty: string
  city: string
  state: string
  goals: string[]
  budget: number | null
  competitors: string[]
  target_audience: string
}

export interface AiRequest {
  action: AiAction
  client_context: AiClientContext
  additional_prompt: string | null
  plan_id: string | null
  stage_slug: PipelineStageSlug | null
}

export interface AiSuggestion {
  id: string
  label: string
  value: string
}

export interface AiResponse {
  action: AiAction
  content: string
  suggestions: AiSuggestion[]
  metadata: Record<string, unknown>
}

// ------------------------------------------------------------
// Stage Data Shapes
// ------------------------------------------------------------

export interface AlinhamentoData {
  goals: string[]
  monthly_budget: number | null
  media_budget: number | null
  target_audience: string
  main_services: string[]
  competitors: string[]
  current_channels: string[]
  pain_points: string[]
  expectations: string[]
}

export interface TargetPersona {
  id: string
  name: string
  age_range: string
  description: string
  pain_points: string[]
  goals: string[]
}

export interface PosicionamentoData {
  brand_positioning: string
  unique_value_proposition: string
  target_personas: TargetPersona[]
  content_pillars: string[]
  tone_of_voice: string
  competitor_analysis: string
  differentiation_strategy: string
}

export interface KpiItem {
  id: string
  indicator: string
  target: string
  measurement_method: string
  frequency: string
}

export interface KpiDefinitionData {
  kpis: KpiItem[]
  reporting_frequency: string
}

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

export const STAGE_LABELS: Record<PipelineStageSlug, string> = {
  alinhamento_inicial: 'Alinhamento Inicial',
  posicionamento: 'Posicionamento',
  planejamento_trimestral: 'Planejamento Trimestral',
  kpis: 'KPIs e Metas',
  protocolo_geral: 'Protocolo Geral',
  onboard_finalizado: 'Onboard Finalizado',
  criar_no_clickup: 'Criar no ClickUp',
}

export const STAGE_ORDER: PipelineStageSlug[] = [
  'alinhamento_inicial',
  'posicionamento',
  'planejamento_trimestral',
  'kpis',
  'protocolo_geral',
  'onboard_finalizado',
  'criar_no_clickup',
]

export const ACCESS_STATUS_LABELS: Record<AccessStatus, string> = {
  pending: 'Pendente',
  received: 'Recebido',
  verified: 'Verificado',
  not_applicable: 'N/A',
}
