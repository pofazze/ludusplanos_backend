import { db } from '../config/firebase'
import { v4 as uuid } from 'uuid'
import { BriefingToken, BriefingFormData, BriefingSubmission } from '../types/briefing'
import { BRIEFING_SECTIONS } from '../definitions/briefing-definitions'

const TOKENS_COL = 'briefing_tokens'
const EXPIRY_DAYS = parseInt(process.env.BRIEFING_LINK_EXPIRY_DAYS ?? '15', 10)

function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let slug = baseSlug
  let attempt = 0
  while (true) {
    const snap = await db
      .collection(TOKENS_COL)
      .where('slug', '==', slug)
      .limit(1)
      .get()
    if (snap.empty) return slug
    attempt++
    slug = `${baseSlug}-${attempt}`
  }
}

export async function generateBriefingToken(
  adminUid: string,
  clientId: string,
  clientName: string,
  clientSpecialty: string,
  clientEmail: string
): Promise<BriefingToken> {
  const baseSlug = slugify(clientName)
  const slug = await ensureUniqueSlug(baseSlug)
  const now = new Date()
  const expiresAt = new Date(now.getTime() + EXPIRY_DAYS * 24 * 60 * 60 * 1000)

  const token: BriefingToken = {
    id: uuid(),
    client_id: clientId,
    admin_uid: adminUid,
    slug,
    expires_at: expiresAt.toISOString(),
    created_at: now.toISOString(),
    submitted_at: null,
    is_active: true,
  }

  await db.collection(TOKENS_COL).doc(token.id).set(token)
  return token
}

export async function getBriefingBySlug(slug: string): Promise<BriefingFormData | null> {
  const snap = await db
    .collection(TOKENS_COL)
    .where('slug', '==', slug)
    .where('is_active', '==', true)
    .limit(1)
    .get()

  if (snap.empty) return null

  const token = snap.docs[0].data() as BriefingToken

  // Check expiration
  if (new Date(token.expires_at) < new Date()) return null

  // Check if already submitted
  if (token.submitted_at) return null

  // Fetch client data for prefill
  const clientSnap = await db
    .collectionGroup('clients')
    .where('id', '==', token.client_id)
    .limit(1)
    .get()

  let clientName = ''
  let clientSpecialty = ''
  let clientEmail = ''

  if (!clientSnap.empty) {
    const client = clientSnap.docs[0].data()
    clientName = client.name ?? ''
    clientSpecialty = client.specialty ?? ''
    clientEmail = client.email ?? ''
  }

  return {
    slug: token.slug,
    client_name: clientName,
    expires_at: token.expires_at,
    sections: BRIEFING_SECTIONS,
    prefill: {
      nome_completo: clientName,
      area_atuacao: clientSpecialty,
      email: clientEmail,
    },
  }
}

export async function submitBriefing(
  slug: string,
  responses: Record<string, string>,
  submittedByName: string
): Promise<void> {
  const snap = await db
    .collection(TOKENS_COL)
    .where('slug', '==', slug)
    .where('is_active', '==', true)
    .limit(1)
    .get()

  if (snap.empty) throw new Error('Link de briefing não encontrado ou inativo')

  const tokenDoc = snap.docs[0]
  const token = tokenDoc.data() as BriefingToken

  if (new Date(token.expires_at) < new Date()) {
    throw new Error('Link de briefing expirado')
  }

  if (token.submitted_at) {
    throw new Error('Briefing já foi enviado')
  }

  const now = new Date().toISOString()

  const submission: BriefingSubmission = {
    responses,
    submitted_at: now,
    submitted_by_name: submittedByName,
  }

  // Find pipeline for this client and save briefing data
  const pipelineSnap = await db
    .collectionGroup('pipelines')
    .where('client_id', '==', token.client_id)
    .limit(1)
    .get()

  if (!pipelineSnap.empty) {
    const pipelineDoc = pipelineSnap.docs[0]
    const pipeline = pipelineDoc.data()
    const updatedStages = pipeline.stages.map((stage: Record<string, unknown>) => {
      if (stage.stage_slug !== 'posicionamento') return stage
      return {
        ...stage,
        stage_data: {
          ...(stage.stage_data as Record<string, unknown>),
          briefing: submission,
        },
      }
    })
    await pipelineDoc.ref.update({
      stages: updatedStages,
      updated_at: now,
    })
  }

  // Mark token as submitted
  await tokenDoc.ref.update({
    submitted_at: now,
    is_active: false,
  })
}

export async function getTokenForClient(clientId: string): Promise<BriefingToken | null> {
  const snap = await db
    .collection(TOKENS_COL)
    .where('client_id', '==', clientId)
    .orderBy('created_at', 'desc')
    .limit(1)
    .get()

  if (snap.empty) return null
  return snap.docs[0].data() as BriefingToken
}

export function getTokenStatus(
  token: BriefingToken
): 'active' | 'expired' | 'submitted' {
  if (token.submitted_at) return 'submitted'
  if (new Date(token.expires_at) < new Date()) return 'expired'
  return 'active'
}
