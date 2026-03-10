import { db } from "../config/firebase"
import { v4 as uuid } from "uuid"
import { Client } from "../types/plan"
import { findDocInGroup, userCol } from "../helpers/collection-helpers"

const COL = "clients"

export async function listClients(): Promise<Client[]> {
  const snap = await db.collectionGroup(COL).get()
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Client))
}

export async function getClient(id: string): Promise<Client | null> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) return null
  const snap = await ref.get()
  return { id: snap.id, ...snap.data() } as Client
}

export async function createClient(
  uid: string,
  data: Omit<Client, "id" | "created_at" | "updated_at" | "created_by">
): Promise<Client> {
  const now = new Date().toISOString()
  const newClient: Client = {
    ...data,
    id: uuid(),
    created_by: uid,
    created_at: now,
    updated_at: now,
  }
  await userCol(uid, COL).doc(newClient.id).set(newClient)
  return newClient
}

export async function updateClient(
  id: string,
  data: Partial<Omit<Client, "id" | "created_at" | "created_by">>
): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Cliente não encontrado")
  await ref.update({ ...data, updated_at: new Date().toISOString() })
}

export async function deleteClient(id: string): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Cliente não encontrado")
  await ref.delete()
}
