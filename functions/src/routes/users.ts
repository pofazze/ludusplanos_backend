import { Router } from "express"
import * as userService from "../services/userService"

const router = Router()

router.get("/profile", async (req, res) => {
  try {
    const uid = req.uid!
    const profile = await userService.getUserProfile(uid)
    if (!profile) {
      res.status(404).json({ error: "Perfil não encontrado" })
      return
    }
    res.json(profile)
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar perfil" })
  }
})

router.post("/profile", async (req, res) => {
  try {
    const uid = req.uid!
    await userService.createOrUpdateProfile(uid, req.body)
    res.status(200).json({ success: true })
  } catch (err) {
    res.status(500).json({ error: "Erro ao salvar perfil" })
  }
})

router.post("/client", async (req, res) => {
  try {
    const uid = req.uid!
    const { email, password, displayName, clientId } = req.body
    if (!email || !password || !displayName || !clientId) {
      res.status(400).json({ error: "Campos obrigatórios: email, password, displayName, clientId" })
      return
    }
    const clientUid = await userService.createClientAuthUser(
      email, password, displayName, uid, clientId
    )
    res.status(201).json({ uid: clientUid })
  } catch (err: any) {
    if (err.code === "auth/email-already-exists") {
      res.status(409).json({ error: "Email já cadastrado" })
      return
    }
    res.status(500).json({ error: "Erro ao criar usuário do cliente" })
  }
})

export default router
