import { db } from "../config/firebase"
import {
  ClientPipeline,
  PipelineStageSlug,
  TaskStatus,
  STAGE_ORDER,
} from "../types/onboarding"
import { createDefaultPipeline, canAdvanceStage, patchMissingStages } from "../helpers/pipeline-helpers"
import { PIPELINE_STAGE_DEFINITIONS } from "../definitions/stage-definitions"
import { findDocInGroup, userCol } from "../helpers/collection-helpers"

const COL = "pipelines"

export async function listPipelines(): Promise<ClientPipeline[]> {
  const snap = await db.collectionGroup(COL).get()
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ClientPipeline))
}

export async function getPipeline(id: string): Promise<ClientPipeline | null> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) return null
  const snap = await ref.get()
  return patchMissingStages({ id: snap.id, ...snap.data() } as ClientPipeline)
}

export async function getClientPipeline(clientId: string): Promise<ClientPipeline | null> {
  const snap = await db
    .collectionGroup(COL)
    .where("client_id", "==", clientId)
    .limit(1)
    .get()
  if (snap.empty) return null
  const doc = snap.docs[0]
  return patchMissingStages({ id: doc.id, ...doc.data() } as ClientPipeline)
}

export async function createPipelineForClient(uid: string, clientId: string): Promise<ClientPipeline> {
  const pipeline = createDefaultPipeline(clientId)
  await userCol(uid, COL).doc(pipeline.id).set(pipeline)
  return pipeline
}

export async function updatePipeline(
  id: string,
  data: Partial<Omit<ClientPipeline, "id" | "client_id" | "created_at">>
): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Pipeline não encontrado")
  await ref.update({ ...data, updated_at: new Date().toISOString() })
}

export async function toggleTask(
  pipelineId: string,
  stageSlug: PipelineStageSlug,
  taskDefId: string,
  newStatus?: TaskStatus
): Promise<void> {
  const pipeline = await getPipeline(pipelineId)
  if (!pipeline) throw new Error("Pipeline não encontrado")

  const pipelineRef = await findDocInGroup(COL, pipelineId)
  if (!pipelineRef) throw new Error("Pipeline não encontrado")

  const stage = pipeline.stages.find((s) => s.stage_slug === stageSlug)
  const taskInstance = stage?.tasks.find((t) => t.task_definition_id === taskDefId)
  const resolvedStatus = newStatus ?? (taskInstance?.status === "completed" ? "pending" : "completed")

  // Validate required questions when completing a task
  if (resolvedStatus === "completed") {
    const stageDef = PIPELINE_STAGE_DEFINITIONS.find((d) => d.slug === stageSlug)
    const taskDef = stageDef?.tasks.find((t) => t.id === taskDefId)
    if (taskDef?.questions?.length && stage) {
      const missing: string[] = []
      for (const q of taskDef.questions) {
        if (!q.is_required) continue
        const val = stage.stage_data[q.key]
        switch (q.type) {
          case 'number':
            if (val === null || val === undefined) missing.push(q.label)
            break
          case 'list':
            if (!Array.isArray(val) || val.length === 0) missing.push(q.label)
            break
          default:
            if (typeof val !== 'string' || val.trim().length === 0) missing.push(q.label)
            break
        }
      }
      if (missing.length > 0) {
        throw new Error(`Campos obrigatórios não preenchidos: ${missing.join(', ')}`)
      }
    }
  }

  const now = new Date().toISOString()
  const updatedStages = pipeline.stages.map((s) => {
    if (s.stage_slug !== stageSlug) return s
    return {
      ...s,
      tasks: s.tasks.map((task) => {
        if (task.task_definition_id !== taskDefId) return task
        return { ...task, status: resolvedStatus, completed_at: resolvedStatus === "completed" ? now : null }
      }),
    }
  })

  await pipelineRef.update({ stages: updatedStages, updated_at: now })
}

export async function updateStageData(
  pipelineId: string,
  stageSlug: PipelineStageSlug,
  data: Record<string, unknown>
): Promise<void> {
  const pipeline = await getPipeline(pipelineId)
  if (!pipeline) throw new Error("Pipeline não encontrado")

  const pipelineRef = await findDocInGroup(COL, pipelineId)
  if (!pipelineRef) throw new Error("Pipeline não encontrado")

  const updatedStages = pipeline.stages.map((stage) => {
    if (stage.stage_slug !== stageSlug) return stage
    return { ...stage, stage_data: { ...stage.stage_data, ...data } }
  })

  await pipelineRef.update({
    stages: updatedStages,
    updated_at: new Date().toISOString(),
  })
}

export async function advanceStage(
  pipelineId: string
): Promise<{ success: boolean; blockers: string[] }> {
  const pipeline = await getPipeline(pipelineId)
  if (!pipeline) return { success: false, blockers: ["Pipeline não encontrado"] }

  const pipelineRef = await findDocInGroup(COL, pipelineId)
  if (!pipelineRef) return { success: false, blockers: ["Pipeline não encontrado"] }

  const { canAdvance, blockers } = canAdvanceStage(pipeline, pipeline.current_stage)
  if (!canAdvance) return { success: false, blockers }

  const currentIdx = STAGE_ORDER.indexOf(pipeline.current_stage)
  if (currentIdx >= STAGE_ORDER.length - 1)
    return { success: false, blockers: ["Já está na última etapa"] }

  const nextSlug = STAGE_ORDER[currentIdx + 1]
  const now = new Date().toISOString()

  const updatedStages = pipeline.stages.map((stage) => {
    if (stage.stage_slug === pipeline.current_stage)
      return { ...stage, status: "completed" as const, completed_at: now }
    if (stage.stage_slug === nextSlug)
      return { ...stage, status: "active" as const, started_at: now }
    return stage
  })

  await pipelineRef.update({
    current_stage: nextSlug,
    stages: updatedStages,
    updated_at: now,
    completed_at: currentIdx + 1 >= STAGE_ORDER.length - 1 ? now : null,
  })

  return { success: true, blockers: [] }
}

export async function deletePipeline(id: string): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Pipeline não encontrado")
  await ref.delete()
}
