import { Router } from 'express'
import * as briefingService from '../services/briefingService'

// ─────────────────────────────────────────────────────────
// Public routes (no auth required)
// ─────────────────────────────────────────────────────────
export const publicBriefingRouter = Router()

publicBriefingRouter.get('/:slug', async (req, res) => {
  try {
    const data = await briefingService.getBriefingBySlug(req.params.slug)
    if (!data) {
      res.status(404).json({ error: 'Formulário não encontrado, expirado ou já enviado' })
      return
    }
    res.json(data)
  } catch {
    res.status(500).json({ error: 'Erro ao buscar formulário de briefing' })
  }
})

publicBriefingRouter.post('/:slug/submit', async (req, res) => {
  try {
    const { responses, submitted_by_name } = req.body
    if (!responses || !submitted_by_name) {
      res.status(400).json({ error: 'Dados incompletos' })
      return
    }
    await briefingService.submitBriefing(req.params.slug, responses, submitted_by_name)
    res.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao enviar briefing'
    res.status(400).json({ error: message })
  }
})

// ─────────────────────────────────────────────────────────
// Authenticated routes (admin only)
// ─────────────────────────────────────────────────────────
export const briefingRouter = Router()

briefingRouter.post('/generate', async (req, res) => {
  try {
    const uid = req.uid!
    const { clientId, clientName, clientSpecialty, clientEmail } = req.body
    if (!clientId || !clientName) {
      res.status(400).json({ error: 'clientId e clientName são obrigatórios' })
      return
    }
    const token = await briefingService.generateBriefingToken(
      uid,
      clientId,
      clientName,
      clientSpecialty ?? '',
      clientEmail ?? ''
    )
    res.status(201).json(token)
  } catch {
    res.status(500).json({ error: 'Erro ao gerar link de briefing' })
  }
})

briefingRouter.get('/client/:clientId', async (req, res) => {
  try {
    const token = await briefingService.getTokenForClient(req.params.clientId)
    if (!token) {
      res.status(404).json({ error: 'Nenhum token encontrado' })
      return
    }
    const status = briefingService.getTokenStatus(token)
    res.json({ ...token, status })
  } catch {
    res.status(500).json({ error: 'Erro ao buscar token do cliente' })
  }
})
