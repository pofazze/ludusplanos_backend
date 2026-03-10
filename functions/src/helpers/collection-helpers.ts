import { db } from "../config/firebase"

/**
 * Find a document by its `id` field across all user sub-collections.
 * Returns the Firestore DocumentReference or null.
 */
export async function findDocInGroup(collectionName: string, docId: string) {
  const snap = await db
    .collectionGroup(collectionName)
    .where("id", "==", docId)
    .limit(1)
    .get()
  if (snap.empty) return null
  return snap.docs[0].ref
}

/**
 * Get the user-scoped collection reference for creates.
 */
export function userCol(uid: string, collectionName: string) {
  return db.collection("users").doc(uid).collection(collectionName)
}
