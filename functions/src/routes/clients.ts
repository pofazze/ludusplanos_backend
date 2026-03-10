import { Router } from "express"
import * as clientService from "../services/clientService"

const router = Router()

router.get("/", async (_req, res) => {
  try {
    const clients = await clientService.listClients()
    res.json(clients)
  } catch {
    res.status(500).json({ error: "Erro ao listar clientes" })
  }
})

router.get("/:id", async (req, res) => {
  try {
    const client = await clientService.getClient(req.params.id)
    if (!client) { res.status(404).json({ error: "Cliente não encontrado" }); return }
    res.json(client)
  } catch {
    res.status(500).json({ error: "Erro ao buscar cliente" })
  }
})

router.post("/", async (req, res) => {
  try {
    const uid = req.uid!
    const client = await clientService.createClient(uid, req.body)
    res.status(201).json(client)
  } catch {
    res.status(500).json({ error: "Erro ao criar cliente" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    await clientService.updateClient(req.params.id, req.body)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao atualizar cliente" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    await clientService.deleteClient(req.params.id)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao deletar cliente" })
  }
})

export default router
