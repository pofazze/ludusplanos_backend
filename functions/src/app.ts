import express from "express"
import cors from "cors"
import { authenticate } from "./middleware/authenticate"
import usersRouter from "./routes/users"
import clientsRouter from "./routes/clients"
import plansRouter from "./routes/plans"
import sectionsRouter from "./routes/sections"
import pipelinesRouter from "./routes/pipelines"
import accessesRouter from "./routes/accesses"
import { publicBriefingRouter, briefingRouter } from "./routes/briefings"

const app = express()

app.use(cors({ origin: true }))
app.use(express.json())

// Health check (no auth)
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() })
})

// Public routes (no auth required)
app.use("/briefing", publicBriefingRouter)

// All API routes below require authentication
app.use(authenticate)

app.use("/users", usersRouter)
app.use("/clients", clientsRouter)
app.use("/plans", plansRouter)
app.use("/plans/:planId/sections", sectionsRouter)
app.use("/pipelines", pipelinesRouter)
app.use("/accesses", accessesRouter)
app.use("/briefings", briefingRouter)

export default app
