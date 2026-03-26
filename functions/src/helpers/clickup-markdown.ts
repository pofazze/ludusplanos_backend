// ============================================================
// ClickUp Markdown Generator
// ============================================================
// Generates formatted markdown pages for the ClickUp onboarding
// document. Each stage becomes one page with clean formatting.
// ============================================================

import { PipelineStageSlug, PipelineStageDefinition, STAGE_LABELS } from '../types/onboarding'
import { PIPELINE_STAGE_DEFINITIONS } from '../definitions/stage-definitions'
import { BRIEFING_SECTIONS } from '../definitions/briefing-definitions'
import { ACCESS_PLATFORM_DEFINITIONS } from '../definitions/access-definitions'
import { BriefingSubmission } from '../types/briefing'
import { Client } from '../types/plan'

// ------------------------------------------------------------
// Formatting helpers
// ------------------------------------------------------------

function formatValue(value: unknown, type: string): string | null {
  if (value === null || value === undefined) return null

  switch (type) {
    case 'list':
      if (Array.isArray(value) && value.length > 0) {
        return value.map((item) => `- ${item}`).join('\n')
      }
      return null

    case 'number':
      if (typeof value === 'number') {
        return value.toLocaleString('pt-BR')
      }
      if (typeof value === 'string' && value.trim()) {
        const num = Number(value)
        return isNaN(num) ? value : num.toLocaleString('pt-BR')
      }
      return null

    case 'file':
      if (typeof value === 'object' && value !== null && 'name' in value && 'url' in value) {
        const file = value as { name: string; url: string }
        return `[${file.name}](${file.url})`
      }
      if (typeof value === 'string' && value.trim()) return value
      return null

    default:
      if (typeof value === 'string' && value.trim()) return value
      return null
  }
}

function divider(): string {
  return '\n---\n'
}

function field(label: string, value: string): string {
  return `> **${label}**\n> ${value.split('\n').join('\n> ')}\n`
}

function fieldList(label: string, items: string[]): string {
  const bullets = items.map((i) => `> - ${i}`).join('\n')
  return `> **${label}**\n${bullets}\n`
}

// ------------------------------------------------------------
// Page builders
// ------------------------------------------------------------

function buildQuestionsPage(
  stageSlug: PipelineStageSlug,
  stageData: Record<string, unknown>,
  stageDef: PipelineStageDefinition
): string {
  const lines: string[] = []

  for (const task of stageDef.tasks) {
    if (!task.questions?.length) continue

    const questionLines: string[] = []
    for (const q of task.questions) {
      if ((q.type as string) === 'password') continue
      const val = stageData[q.key]
      const formatted = formatValue(val, q.type)
      if (!formatted) continue

      if (q.type === 'list') {
        const items = Array.isArray(val) ? val.map(String) : [formatted]
        questionLines.push(fieldList(q.label, items))
      } else {
        questionLines.push(field(q.label, formatted))
      }
    }

    if (questionLines.length > 0) {
      lines.push(`## ${task.label}`, '', ...questionLines)
    }
  }

  return lines.join('\n')
}

function buildPosicionamentoPage(
  stageData: Record<string, unknown>,
  stageDef: PipelineStageDefinition,
  briefing?: BriefingSubmission | null
): string {
  const lines: string[] = []

  // Task questions (posicionamento now has questions on tasks)
  for (const task of stageDef.tasks) {
    if (task.questions?.length) {
      const questionLines: string[] = []
      for (const q of task.questions) {
        if ((q.type as string) === 'password') continue
        const val = stageData[q.key]
        const formatted = formatValue(val, q.type)
        if (!formatted) continue

        if (q.type === 'list') {
          const items = Array.isArray(val) ? val.map(String) : [formatted]
          questionLines.push(fieldList(q.label, items))
        } else {
          questionLines.push(field(q.label, formatted))
        }
      }
      if (questionLines.length > 0) {
        lines.push(`## ${task.label}`, '', ...questionLines)
      }
      continue
    }

    // Fallback: data_field values
    if (!task.data_field) continue
    const val = stageData[task.data_field]
    if (!val) continue

    if (typeof val === 'string' && val.trim()) {
      lines.push(`## ${task.label}`, '', field('Resposta', val))
    } else if (Array.isArray(val) && val.length > 0) {
      const items = val.map((item) => {
        if (typeof item === 'string') return item
        if (typeof item === 'object' && item !== null && 'name' in item) {
          const persona = item as { name: string; description?: string }
          return `**${persona.name}**: ${persona.description ?? ''}`
        }
        return JSON.stringify(item)
      })
      lines.push(`## ${task.label}`, '', fieldList('Itens', items))
    }
  }

  // Briefing
  if (briefing?.responses && Object.keys(briefing.responses).length > 0) {
    lines.push(divider(), '# Briefing do Cliente', '')
    if (briefing.submitted_by_name) {
      lines.push(`*Preenchido por: ${briefing.submitted_by_name}*`, '')
    }

    for (const section of BRIEFING_SECTIONS) {
      const sectionLines: string[] = []
      for (const q of section.questions) {
        const answer = briefing.responses[q.id]
        if (!answer || !answer.trim()) continue
        sectionLines.push(field(q.label, answer))
      }
      if (sectionLines.length > 0) {
        lines.push(`## ${section.title}`, '', ...sectionLines)
      }
    }
  }

  return lines.join('\n')
}

function buildPlanejamentoPage(
  stageDef: PipelineStageDefinition,
  taskStatuses: Record<string, string>
): string {
  const lines: string[] = ['## Checklist', '']

  for (const task of stageDef.tasks) {
    const status = taskStatuses[task.id] ?? 'pending'
    const checked = status === 'completed' ? 'x' : ' '
    lines.push(`- [${checked}] ${task.label}`)
  }

  return lines.join('\n')
}

function buildKpisPage(
  stageData: Record<string, unknown>,
  stageDef: PipelineStageDefinition
): string {
  const lines: string[] = []

  // KPI items
  const kpis = stageData.kpis
  if (Array.isArray(kpis) && kpis.length > 0) {
    lines.push('## Indicadores Definidos', '')

    for (const kpi of kpis) {
      const k = kpi as { indicator?: string; target?: string; measurement_method?: string; frequency?: string }
      lines.push(`### ${k.indicator ?? 'Indicador'}`, '')
      const details: string[] = []
      if (k.target) details.push(`**Meta:** ${k.target}`)
      if (k.measurement_method) details.push(`**Medição:** ${k.measurement_method}`)
      if (k.frequency) details.push(`**Frequência:** ${k.frequency}`)
      if (details.length > 0) {
        lines.push(`> ${details.join('\n> ')}`, '')
      }
    }
  }

  // Reporting frequency
  const freq = stageData.reporting_frequency
  if (typeof freq === 'string' && freq.trim()) {
    lines.push('## Frequência de Reporte', '', `> ${freq}`, '')
  }

  // Other question-based data
  for (const task of stageDef.tasks) {
    if (!task.questions?.length) continue
    for (const q of task.questions) {
      if ((q.type as string) === 'password') continue
      if (q.key === 'kpis' || q.key === 'reporting_frequency') continue
      const val = stageData[q.key]
      const formatted = formatValue(val, q.type)
      if (formatted) {
        lines.push(field(q.label, formatted))
      }
    }
  }

  return lines.join('\n')
}

function buildProtocoloPage(
  stageData: Record<string, unknown>,
  stageDef: PipelineStageDefinition,
  accesses: Array<{ platform: string; status: string; credentials: Record<string, string> }>
): string {
  const lines: string[] = []

  // Accesses
  if (accesses.length > 0) {
    lines.push('## Acessos e Plataformas', '')

    for (const access of accesses) {
      const platformDef = ACCESS_PLATFORM_DEFINITIONS.find(
        (d) => d.platform === access.platform
      )
      if (!platformDef) continue

      const credLines: string[] = []
      for (const f of platformDef.fields) {
        if (f.type === 'password') continue
        const val = access.credentials[f.key]
        if (!val || !val.trim()) continue
        credLines.push(`**${f.label}:** ${val}`)
      }

      if (credLines.length > 0) {
        const statusLabel = access.status === 'received' ? 'Recebido'
          : access.status === 'pending' ? 'Pendente'
          : access.status === 'not_applicable' ? 'N/A'
          : access.status
        lines.push(
          `### ${platformDef.label}`,
          `*Status: ${statusLabel}*`,
          '',
          `> ${credLines.join('\n> ')}`,
          ''
        )
      }
    }
  }

  // Visual identity
  const viKeys = ['primary_color', 'secondary_color', 'fonts', 'notes', 'logo_url', 'brand_guidelines_url']
  const viLabels: Record<string, string> = {
    primary_color: 'Cor primária',
    secondary_color: 'Cor secundária',
    fonts: 'Fontes',
    notes: 'Observações',
    logo_url: 'Logo',
    brand_guidelines_url: 'Manual da Marca',
  }

  const viLines: string[] = []
  for (const key of viKeys) {
    const val = stageData[key]
    if (!val || (typeof val === 'string' && !val.trim())) continue
    const label = viLabels[key] ?? key
    if (key.endsWith('_url') && typeof val === 'string') {
      viLines.push(`**${label}:** [Link](${val})`)
    } else {
      viLines.push(`**${label}:** ${val}`)
    }
  }

  if (viLines.length > 0) {
    lines.push(divider(), '## Identidade Visual', '', `> ${viLines.join('\n> ')}`, '')
  }

  return lines.join('\n')
}

function buildClientInfoPage(client: Client): string {
  const fields: Array<[string, string | null]> = [
    ['Nome', client.name],
    ['Especialidade', client.specialty],
    ['Instagram', client.instagram_handle ? `@${client.instagram_handle.replace('@', '')}` : null],
    ['Telefone', client.phone],
    ['Email', client.email],
    ['Cidade', client.city],
    ['Estado', client.state],
  ]

  const rows = fields
    .filter(([, value]) => value && value.trim())
    .map(([label, value]) => `| ${label} | ${value} |`)
    .join('\n')

  return `| Campo | Informação |\n| --- | --- |\n${rows}`
}

// ------------------------------------------------------------
// Public API
// ------------------------------------------------------------

export interface StagePageContent {
  name: string
  content: string
}

export function buildDocumentPages(
  pipeline: {
    stages: Array<{
      stage_slug: PipelineStageSlug
      stage_data: Record<string, unknown>
      tasks: Array<{ task_definition_id: string; status: string }>
    }>
  },
  client: Client,
  accesses: Array<{ platform: string; status: string; credentials: Record<string, string> }>
): StagePageContent[] {
  const pages: StagePageContent[] = []

  // Page 1 — Informações do Cliente
  pages.push({
    name: 'Informações do Cliente',
    content: buildClientInfoPage(client),
  })

  // Page 2 — Alinhamento Inicial
  const alinhamentoDef = PIPELINE_STAGE_DEFINITIONS.find((d) => d.slug === 'alinhamento_inicial')!
  const alinhamentoStage = pipeline.stages.find((s) => s.stage_slug === 'alinhamento_inicial')
  pages.push({
    name: STAGE_LABELS.alinhamento_inicial,
    content: buildQuestionsPage('alinhamento_inicial', alinhamentoStage?.stage_data ?? {}, alinhamentoDef),
  })

  // Page 3 — Posicionamento
  const posicionamentoDef = PIPELINE_STAGE_DEFINITIONS.find((d) => d.slug === 'posicionamento')!
  const posicionamentoStage = pipeline.stages.find((s) => s.stage_slug === 'posicionamento')
  const briefing = posicionamentoStage?.stage_data?.briefing as BriefingSubmission | undefined
  pages.push({
    name: STAGE_LABELS.posicionamento,
    content: buildPosicionamentoPage(posicionamentoStage?.stage_data ?? {}, posicionamentoDef, briefing),
  })

  // Page 4 — KPIs e Metas
  const kpisDef = PIPELINE_STAGE_DEFINITIONS.find((d) => d.slug === 'kpis')!
  const kpisStage = pipeline.stages.find((s) => s.stage_slug === 'kpis')
  pages.push({
    name: STAGE_LABELS.kpis,
    content: buildKpisPage(kpisStage?.stage_data ?? {}, kpisDef),
  })

  // Page 5 — Protocolo Geral
  const protocoloDef = PIPELINE_STAGE_DEFINITIONS.find((d) => d.slug === 'protocolo_geral')!
  const protocoloStage = pipeline.stages.find((s) => s.stage_slug === 'protocolo_geral')
  pages.push({
    name: STAGE_LABELS.protocolo_geral,
    content: buildProtocoloPage(protocoloStage?.stage_data ?? {}, protocoloDef, accesses),
  })

  // Page 6 — Planejamento
  const planejamentoDef = PIPELINE_STAGE_DEFINITIONS.find((d) => d.slug === 'planejamento_trimestral')!
  const planejamentoStage = pipeline.stages.find((s) => s.stage_slug === 'planejamento_trimestral')
  const planejamentoStatuses: Record<string, string> = {}
  if (planejamentoStage) {
    for (const t of planejamentoStage.tasks) {
      planejamentoStatuses[t.task_definition_id] = t.status
    }
  }
  pages.push({
    name: STAGE_LABELS.planejamento_trimestral,
    content: buildPlanejamentoPage(planejamentoDef, planejamentoStatuses),
  })

  return pages
}
