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
// patchMissingStages — backfills stages AND tasks added after pipeline creation
// ------------------------------------------------------------

export function patchMissingStages(pipeline: ClientPipeline): ClientPipeline {
  let changed = false
  const slugOrder = PIPELINE_STAGE_DEFINITIONS.map((d) => d.slug)

  // 1. Sync tasks within existing stages (add missing, remove orphaned)
  const patchedStages = pipeline.stages.map((stage) => {
    const def = PIPELINE_STAGE_DEFINITIONS.find((d) => d.slug === stage.stage_slug)
    if (!def) return stage

    const definedTaskIds = new Set(def.tasks.map((t) => t.id))
    const existingTaskIds = new Set(stage.tasks.map((t) => t.task_definition_id))

    const missingTasks = def.tasks.filter((t) => !existingTaskIds.has(t.id))
    const hasOrphaned = stage.tasks.some((t) => !definedTaskIds.has(t.task_definition_id))

    if (missingTasks.length === 0 && !hasOrphaned) return stage

    changed = true
    return {
      ...stage,
      tasks: [
        ...stage.tasks.filter((t) => definedTaskIds.has(t.task_definition_id)),
        ...missingTasks.map((task) => ({
          task_definition_id: task.id,
          status: 'pending' as const,
          completed_at: null,
          completed_by: null,
          notes: null,
        })),
      ],
    }
  })

  // 2. Add missing stages
  const existingSlugs = new Set(patchedStages.map((s) => s.stage_slug))
  const missingDefs = PIPELINE_STAGE_DEFINITIONS.filter(
    (def) => !existingSlugs.has(def.slug)
  )

  const newStages: PipelineStageInstance[] = missingDefs.map((def) => ({
    stage_slug: def.slug,
    status: 'locked' as const,
    started_at: null,
    completed_at: null,
    tasks: def.tasks.map((task) => ({
      task_definition_id: task.id,
      status: 'pending' as const,
      completed_at: null,
      completed_by: null,
      notes: null,
    })),
    stage_data: {},
  }))

  const allStages = [...patchedStages, ...newStages]
  allStages.sort(
    (a, b) => slugOrder.indexOf(a.stage_slug) - slugOrder.indexOf(b.stage_slug)
  )

  // 3. Fix inconsistent states and auto-advance
  let currentStage = pipeline.current_stage
  const currentIdx = allStages.findIndex((s) => s.stage_slug === currentStage)

  if (currentIdx !== -1) {
    const current = allStages[currentIdx]

    // Case A: current_stage points to a 'locked' stage — activate it
    if (current.status === 'locked') {
      allStages[currentIdx] = { ...current, status: 'active', started_at: new Date().toISOString() }
      changed = true
    }

    // Case B: current stage is 'active', all tasks done, next is 'locked' — advance
    if (currentIdx < allStages.length - 1) {
      const cur = allStages[currentIdx]
      const next = allStages[currentIdx + 1]
      if (
        cur.status === 'active' &&
        next.status === 'locked' &&
        cur.tasks.length > 0 &&
        cur.tasks.every((t) => t.status === 'completed')
      ) {
        const now = new Date().toISOString()
        allStages[currentIdx] = { ...cur, status: 'completed', completed_at: now }
        allStages[currentIdx + 1] = { ...next, status: 'active', started_at: now }
        currentStage = next.stage_slug
        changed = true
      }
    }
  }

  if (!changed && missingDefs.length === 0) return pipeline

  return { ...pipeline, stages: allStages, current_stage: currentStage, completed_at: null }
}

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
