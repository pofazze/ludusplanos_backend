import { Request, Response, NextFunction } from "express"
import { authAdmin } from "../config/firebase"

declare global {
  namespace Express {
    interface Request {
      uid?: string
    }
  }
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token não fornecido" })
    return
  }

  const token = header.split("Bearer ")[1]
  try {
    const decoded = await authAdmin.verifyIdToken(token)
    req.uid = decoded.uid
    next()
  } catch {
    res.status(401).json({ error: "Token inválido" })
  }
}
