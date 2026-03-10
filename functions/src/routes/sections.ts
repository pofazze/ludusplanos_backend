import { Router } from "express"
import * as sectionService from "../services/sectionService"

const router = Router({ mergeParams: true })

router.get("/", async (req, res) => {
  try {
    const planId = (req.params as Record<string, string>).planId
    const sections = await sectionService.listSections(planId)
    res.json(sections)
  } catch {
    res.status(500).json({ error: "Erro ao listar seções" })
  }
})

router.post("/", async (req, res) => {
  try {
    const uid = req.uid!
    const section = await sectionService.createSection(uid, {
      ...req.body,
      plan_id: (req.params as Record<string, string>).planId,
    })
    res.status(201).json(section)
  } catch {
    res.status(500).json({ error: "Erro ao criar seção" })
  }
})

router.put("/reorder", async (req, res) => {
  try {
    await sectionService.reorderSections(req.body.orderedIds)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao reordenar seções" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    await sectionService.updateSection(req.params.id, req.body)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao atualizar seção" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    await sectionService.deleteSection(req.params.id)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: "Erro ao deletar seção" })
  }
})

export default router
