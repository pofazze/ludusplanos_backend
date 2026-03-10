import { db } from "../config/firebase"
import { v4 as uuid } from "uuid"
import { PlanSection } from "../types/plan"
import { findDocInGroup, userCol } from "../helpers/collection-helpers"

const COL = "sections"

export async function listSections(planId: string): Promise<PlanSection[]> {
  const snap = await db
    .collectionGroup(COL)
    .where("plan_id", "==", planId)
    .orderBy("sort_order")
    .get()
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as PlanSection))
}

export async function createSection(
  uid: string,
  data: Omit<PlanSection, "id" | "created_at" | "updated_at">
): Promise<PlanSection> {
  const now = new Date().toISOString()
  const section: PlanSection = {
    ...data,
    id: uuid(),
    created_at: now,
    updated_at: now,
  }
  await userCol(uid, COL).doc(section.id).set(section)
  return section
}

export async function updateSection(
  id: string,
  data: Partial<Omit<PlanSection, "id" | "plan_id" | "created_at">>
): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Seção não encontrada")
  await ref.update({ ...data, updated_at: new Date().toISOString() })
}

export async function deleteSection(id: string): Promise<void> {
  const ref = await findDocInGroup(COL, id)
  if (!ref) throw new Error("Seção não encontrada")
  await ref.delete()
}

export async function reorderSections(orderedIds: string[]): Promise<void> {
  const batch = db.batch()
  const now = new Date().toISOString()
  for (let index = 0; index < orderedIds.length; index++) {
    const ref = await findDocInGroup(COL, orderedIds[index])
    if (ref) {
      batch.update(ref, { sort_order: (index + 1) * 10, updated_at: now })
    }
  }
  await batch.commit()
}
