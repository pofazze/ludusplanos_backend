// ============================================================
// Types for the Briefing system (Posicionamento de Marca)
// ============================================================

export type BriefingQuestionType = 'resposta_curta' | 'resposta_longa' | 'data'

export interface BriefingQuestion {
  id: string
  section_id: string
  label: string
  description?: string
  type: BriefingQuestionType
  placeholder: string
  is_required: boolean
  prefill_field?: 'nome_completo' | 'area_atuacao' | 'email'
}

export interface BriefingSection {
  id: string
  title: string
  subtitle: string | null
  icon_name: string
  sort_order: number
  questions: BriefingQuestion[]
}

export interface BriefingToken {
  id: string
  client_id: string
  admin_uid: string
  slug: string
  expires_at: string
  created_at: string
  submitted_at: string | null
  is_active: boolean
}

export type BriefingTokenStatus = 'active' | 'expired' | 'submitted'

export interface BriefingFormData {
  slug: string
  client_name: string
  expires_at: string
  sections: BriefingSection[]
  prefill: { nome_completo: string; area_atuacao: string; email: string }
}

export interface BriefingSubmission {
  responses: Record<string, string>
  submitted_at: string
  submitted_by_name: string
}
