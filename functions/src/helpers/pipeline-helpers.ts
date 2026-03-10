import {
  ClientPipeline,
  PipelineStageInstance,
  PipelineStageSlug,
  PipelineTaskInstance,
  STAGE_ORDER,
} from '../types/onboarding'
import { v4 as uuid } from 'uuid'
import { PIPELINE_STAGE_DEFINITIONS } from '../definitions/stage-definitions'

// ------------------------------------------------------------
// createDefaultPipeline
// ------------------------------------------------------------

export function createDefaultPipeline(clientId: string): ClientPipeline {
  const now = new Date().toISOString()

  const stages: PipelineStageInstance[] = PIPELINE_STAGE_DEFINITIONS.map(
    (definition, index) => {
      const isFirst = index === 0

      const tasks: PipelineTaskInstance[] = definition.tasks.map((task) => ({
        task_definition_id: task.id,
        status: 'pending',
        completed_at: null,
        completed_by: null,
        notes: null,
      }))

      return {
        stage_slug: definition.slug,
        status: isFirst ? 'active' : 'locked',
        started_at: isFirst ? now : null,
        completed_at: null,
        tasks,
        stage_data: {},
      }
    }
  )

  return {
    id: uuid(),
    client_id: clientId,
    current_stage: 'alinhamento_inicial',
    started_at: now,
    completed_at: null,
    stages,
    created_at: now,
    updated_at: now,
  }
}

// ------------------------------------------------------------
// calculateStageProgress
// ------------------------------------------------------------

export function calculateStageProgress(stage: PipelineStageInstance): number {
  if (stage.tasks.length === 0) return 0

  const completedCount = stage.tasks.filter(
    (task) => task.status === 'completed'
  ).length

  return Math.round((completedCount / stage.tasks.length) * 100)
}

// ------------------------------------------------------------
// calculateOverallProgress
// ------------------------------------------------------------

export function calculateOverallProgress(pipeline: ClientPipeline): number {
  if (pipeline.stages.length === 0) return 0

  const totalProgress = pipeline.stages.reduce(
    (sum, stage) => sum + calculateStageProgress(stage),
    0
  )

  return Math.round(totalProgress / pipeline.stages.length)
}

// ------------------------------------------------------------
// canAdvanceStage
// ------------------------------------------------------------

export function canAdvanceStage(
  pipeline: ClientPipeline,
  currentSlug: PipelineStageSlug
): { canAdvance: boolean; blockers: string[] } {
  const currentStage = pipeline.stages.find(
    (s) => s.stage_slug === currentSlug
  )

  if (!currentStage) {
    return { canAdvance: false, blockers: ['Estagio nao encontrado'] }
  }

  // Find the stage definition to check which tasks are required
  const stageDefinition = PIPELINE_STAGE_DEFINITIONS.find(
    (def) => def.slug === currentSlug
  )

  if (!stageDefinition) {
    return { canAdvance: false, blockers: ['Definicao do estagio nao encontrada'] }
  }

  const blockers: string[] = []

  for (const taskDef of stageDefinition.tasks) {
    if (!taskDef.is_required) continue

    const taskInstance = currentStage.tasks.find(
      (t) => t.task_definition_id === taskDef.id
    )

    if (!taskInstance || taskInstance.status !== 'completed') {
      blockers.push(taskDef.label)
    }
  }

  return {
    canAdvance: blockers.length === 0,
    blockers,
  }
}

// ------------------------------------------------------------
// getNextStage
// ------------------------------------------------------------

export function getNextStage(
  currentSlug: PipelineStageSlug
): PipelineStageSlug | null {
  const currentIndex = STAGE_ORDER.indexOf(currentSlug)

  if (currentIndex === -1 || currentIndex === STAGE_ORDER.length - 1) {
    return null
  }

  return STAGE_ORDER[currentIndex + 1]
}

// ------------------------------------------------------------
// getPreviousStage
// ------------------------------------------------------------

export function getPreviousStage(
  currentSlug: PipelineStageSlug
): PipelineStageSlug | null {
  const currentIndex = STAGE_ORDER.indexOf(currentSlug)

  if (currentIndex <= 0) {
    return null
  }

  return STAGE_ORDER[currentIndex - 1]
}
