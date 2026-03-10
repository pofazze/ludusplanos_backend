import { db } from "../config/firebase"
import { v4 as uuid } from "uuid"
import { ClientAccess } from "../types/onboarding"
import { ACCESS_PLATFORM_DEFINITIONS } from "../definitions/access-definitions"
import { findDocInGroup, userCol } from "../helpers/collection-helpers"

const COL = "accesses"

export async function listAccesses(clientId: string): Promise<ClientAccess[]> {
  const snap = await db
    .collectionGroup(COL)
    .where("client_id", "==", clientId)
    .get()
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ClientAccess))
}

export async function initializeAccesses(uid: string, clientId: string): Promise<ClientAccess[]> {
  const now = new Date().toISOString()
  const batch = db.batch()
  const newAccesses: ClientAccess[] = ACCESS_PLATFORM_DEFINITIONS.map((def) => {
    const access: ClientAccess = {
      id: uuid(),
      client_id: clientId,
      platform: def.platform,
      status: "pending",
      credentials: {},
      notes: null,
      received_at: null,
      verified_at: null,
      updated_at: now,
    }
    batch.set(userCol(uid, COL).doc(access.id), access)
    return access
  })
  await batch.commit()
  return newAccesses
}

export async function updateAccess(
  id: string,
  data: Partial<Omit<ClientAccess, "id" | "client_id" | "platform">>
): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Acesso não encontrado")
  await ref.update({ ...data, updated_at: new Date().toISOString() })
}
