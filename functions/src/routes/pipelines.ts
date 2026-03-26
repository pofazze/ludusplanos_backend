import { Router } from "express"
import * as pipelineService from "../services/pipelineService"
import * as clientService from "../services/clientService"
import * as accessService from "../services/accessService"
import * as clickupService from "../services/clickupService"

const router = Router()

router.get("/", async (_req, res) => {
  try {
    const pipelines = await pipelineService.listPipelines()
    res.json(pipelines)
  } catch {
    res.status(500).json({ error: "Erro ao listar pipelines" })
  }
})

router.get("/client/:clientId", async (req, res) => {
  try {
    const pipeline = await pipelineService.getClientPipeline(req.params.clientId)
    if (!pipeline) { res.status(404).json({ error: "Pipeline não encontrado" }); return }
    res.json(pipeline)
  } catch {
    res.status(500).json({ error: "Erro ao buscar pipeline" })
  }
})

router.get("/:id", async (req, res) => {
  try {
    const pipeline = await pipelineService.getPipeline(req.params.id)
    if (!pipeline) { res.status(404).json({ error: "Pipeline não encontrado" }); return }
    res.json(pipeline)
  } catch {
    res.status(500).json({ error: "Erro ao buscar pipeline" })
  }
})

router.post("/", async (req, res) => {
  try {
    const uid = req.uid!
    const { clientId } = req.body
    if (!clientId) { res.status(400).json({ error: "clientId é obrigatório" }); return }
    const pipeline = await pipelineService.createPipelineForClient(uid, clientId)
    res.status(201).json(pipeline)
  } catch {
    res.status(500).json({ error: "Erro ao criar pipeline" })
  }
})

router.put("/:id/toggle-task", async (req, res) => {
  try {
    const { stageSlug, taskDefId, newStatus } = req.body
    await pipelineService.toggleTask(req.params.id, stageSlug, taskDefId, newStatus)
    res.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao alternar task"
    if (message.startsWith("Campos obrigatórios")) {
      res.status(400).json({ error: message })
    } else {
      res.status(500).json({ error: message })
    }
  }
})

router.put("/:id/stage-data", async (req, res) => {
  try {
    const { stageSlug, data } = req.body
    await pipelineService.updateStageData(req.params.id, stageSlug, data)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao atualizar dados da etapa" })
  }
})

router.put("/:id/advance", async (req, res) => {
  try {
    const result = await pipelineService.advanceStage(req.params.id)
    if (!result.success) { res.status(400).json(result); return }
    res.json(result)
  } catch {
    res.status(500).json({ error: "Erro ao avançar etapa" })
  }
})

router.post("/:id/clickup", async (req, res) => {
  try {
    const pipeline = await pipelineService.getPipeline(req.params.id)
    if (!pipeline) { res.status(404).json({ error: "Pipeline não encontrado" }); return }

    if (pipeline.clickup_list_id) {
      res.status(409).json({ error: "Estrutura ClickUp já criada para este pipeline" })
      return
    }

    const client = await clientService.getClient(pipeline.client_id)
    if (!client) { res.status(404).json({ error: "Cliente não encontrado" }); return }

    const accesses = await accessService.listAccesses(pipeline.client_id)

    const result = await clickupService.createClientStructure(pipeline, client, accesses)

    await pipelineService.updatePipeline(req.params.id, {
      clickup_list_id: result.list_id,
      clickup_list_url: result.list_url,
      clickup_doc_id: result.doc_id,
      clickup_doc_url: result.doc_url,
    })

    res.json({ list_url: result.list_url, doc_url: result.doc_url })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao criar estrutura no ClickUp"
    res.status(500).json({ error: message })
  }
})

router.put("/:id", async (req, res) => {
  try {
    await pipelineService.updatePipeline(req.params.id, req.body)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao atualizar pipeline" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    await pipelineService.deletePipeline(req.params.id)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao deletar pipeline" })
  }
})

export default router
