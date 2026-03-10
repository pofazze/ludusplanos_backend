import { Router } from "express"
import * as accessService from "../services/accessService"

const router = Router()

router.get("/", async (req, res) => {
  try {
    const clientId = req.query.clientId as string
    if (!clientId) { res.status(400).json({ error: "clientId query param é obrigatório" }); return }
    const accesses = await accessService.listAccesses(clientId)
    res.json(accesses)
  } catch {
    res.status(500).json({ error: "Erro ao listar acessos" })
  }
})

router.post("/initialize", async (req, res) => {
  try {
    const uid = req.uid!
    const { clientId } = req.body
    if (!clientId) { res.status(400).json({ error: "clientId é obrigatório" }); return }
    const accesses = await accessService.initializeAccesses(uid, clientId)
    res.status(201).json(accesses)
  } catch {
    res.status(500).json({ error: "Erro ao inicializar acessos" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    await accessService.updateAccess(req.params.id, req.body)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao atualizar acesso" })
  }
})

export default router
