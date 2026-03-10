import { Router } from "express"
import * as planService from "../services/planService"

const router = Router()

router.get("/", async (_req, res) => {
  try {
    const plans = await planService.listPlans()
    res.json(plans)
  } catch {
    res.status(500).json({ error: "Erro ao listar planos" })
  }
})

router.get("/:id", async (req, res) => {
  try {
    const plan = await planService.getPlan(req.params.id)
    if (!plan) { res.status(404).json({ error: "Plano não encontrado" }); return }
    res.json(plan)
  } catch {
    res.status(500).json({ error: "Erro ao buscar plano" })
  }
})

router.post("/", async (req, res) => {
  try {
    const uid = req.uid!
    const plan = await planService.createPlan(uid, req.body)
    res.status(201).json(plan)
  } catch {
    res.status(500).json({ error: "Erro ao criar plano" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    await planService.updatePlan(req.params.id, req.body)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao atualizar plano" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    await planService.deletePlan(req.params.id)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao deletar plano" })
  }
})

export default router
