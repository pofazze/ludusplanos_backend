import { db } from "../config/firebase"
import { v4 as uuid } from "uuid"
import { Plan } from "../types/plan"
import { findDocInGroup, userCol } from "../helpers/collection-helpers"

const COL = "plans"

export async function listPlans(): Promise<Plan[]> {
  const snap = await db.collectionGroup(COL).get()
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Plan))
}

export async function getPlan(id: string): Promise<Plan | null> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) return null
  const snap = await ref.get()
  return { id: snap.id, ...snap.data() } as Plan
}

export async function createPlan(
  uid: string,
  data: Omit<Plan, "id" | "created_at" | "updated_at" | "created_by" | "version" | "approved_at" | "delivered_at">
): Promise<Plan> {
  const now = new Date().toISOString()
  const newPlan: Plan = {
    ...data,
    id: uuid(),
    created_by: uid,
    version: 1,
    approved_at: null,
    delivered_at: null,
    created_at: now,
    updated_at: now,
  }
  await userCol(uid, COL).doc(newPlan.id).set(newPlan)
  return newPlan
}

export async function updatePlan(
  id: string,
  data: Partial<Omit<Plan, "id" | "created_at" | "created_by">>
): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Plano não encontrado")
  await ref.update({ ...data, updated_at: new Date().toISOString() })
}

export async function deletePlan(id: string): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Plano não encontrado")
  await ref.delete()
}
