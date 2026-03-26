// ============================================================
// ClickUp Service
// ============================================================
// Creates a list and a document (with pages) in ClickUp for a
// client's content production workflow.
// ============================================================

import { buildDocumentPages } from '../helpers/clickup-markdown'
import { ClientPipeline } from '../types/onboarding'
import { Client } from '../types/plan'

// ------------------------------------------------------------
// Config
// ------------------------------------------------------------

const CLICKUP_API_V2 = 'https://api.clickup.com/api/v2'
const CLICKUP_API_V3 = 'https://api.clickup.com/api/v3'
const FOLDER_ID = '90117692608'
const WORKSPACE_ID = '9011736576'

function getApiKey(): string {
  const key = process.env.CLICKUP_API_KEY
  if (!key) throw new Error('CLICKUP_API_KEY não configurada no .env')
  return key
}

// ------------------------------------------------------------
// ClickUp API helpers
// ------------------------------------------------------------

interface ClickUpList {
  id: string
  url: string
}

interface ClickUpDoc {
  id: string
  url: string
}

async function clickupFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const apiKey = getApiKey()
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': apiKey,
      ...options.headers,
    },
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`ClickUp API error ${res.status}: ${body}`)
  }

  return res.json() as Promise<T>
}

function listUrl(id: string): string {
  return `https://app.clickup.com/${WORKSPACE_ID}/v/li/${id}`
}

function docUrl(id: string): string {
  return `https://app.clickup.com/${WORKSPACE_ID}/v/dc/${id}`
}

async function createList(name: string, content: string): Promise<ClickUpList> {
  try {
    const data = await clickupFetch<{ id: string; url?: string }>(
      `${CLICKUP_API_V2}/folder/${FOLDER_ID}/list`,
      {
        method: 'POST',
        body: JSON.stringify({ name, content }),
      }
    )
    return { id: data.id, url: data.url || listUrl(data.id) }
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('SUBCAT_016')) {
      return findExistingList(name)
    }
    throw err
  }
}

async function findExistingList(name: string): Promise<ClickUpList> {
  const data = await clickupFetch<{ lists: Array<{ id: string; name: string; url?: string }> }>(
    `${CLICKUP_API_V2}/folder/${FOLDER_ID}/list`
  )
  const match = data.lists.find((l) => l.name === name)
  if (!match) throw new Error(`Lista "${name}" não encontrada no ClickUp`)
  return { id: match.id, url: match.url || listUrl(match.id) }
}

async function createDocument(name: string): Promise<ClickUpDoc> {
  const data = await clickupFetch<{ id: string; url?: string }>(
    `${CLICKUP_API_V3}/workspaces/${WORKSPACE_ID}/docs`,
    {
      method: 'POST',
      body: JSON.stringify({
        name,
        visibility: 'PUBLIC',
        create_page: false,
      }),
    }
  )
  return { id: data.id, url: data.url || docUrl(data.id) }
}

async function createPage(docId: string, name: string, content: string): Promise<void> {
  await clickupFetch(
    `${CLICKUP_API_V3}/workspaces/${WORKSPACE_ID}/docs/${docId}/pages`,
    {
      method: 'POST',
      body: JSON.stringify({
        name,
        content,
        content_format: 'text/md',
      }),
    }
  )
}

// ------------------------------------------------------------
// Public API
// ------------------------------------------------------------

export interface ClickUpResult {
  list_id: string
  list_url: string
  doc_id: string
  doc_url: string
}

export async function createClientStructure(
  pipeline: ClientPipeline,
  client: Client,
  accesses: Array<{ platform: string; status: string; credentials: Record<string, string> }>
): Promise<ClickUpResult> {
  const clientName = client.name

  // 1. Create list
  const list = await createList(
    `Dr. ${clientName}`,
    `Lista de produção de conteúdo para ${clientName}`
  )

  // 2. Create document (at workspace level)
  const doc = await createDocument(`Onboarding - ${clientName}`)

  // 3. Build and create pages
  const pages = buildDocumentPages(pipeline, client, accesses)
  for (const page of pages) {
    await createPage(doc.id, page.name, page.content)
  }

  return {
    list_id: list.id,
    list_url: list.url,
    doc_id: doc.id,
    doc_url: doc.url,
  }
}
