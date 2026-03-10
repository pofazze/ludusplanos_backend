import { db, authAdmin } from "../config/firebase"
import { UserProfile } from "../types/user"

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await db.collection("users").doc(uid).get()
  if (!snap.exists) return null
  return snap.data() as UserProfile
}

export async function createOrUpdateProfile(
  uid: string,
  data: Omit<UserProfile, "uid" | "createdAt">
): Promise<void> {
  const ref = db.collection("users").doc(uid)
  const snap = await ref.get()
  if (snap.exists) {
    await ref.update({ ...data })
  } else {
    await ref.set({ ...data, uid, createdAt: new Date().toISOString() })
  }
}

export async function createClientAuthUser(
  email: string,
  password: string,
  displayName: string,
  adminUid: string,
  clientId: string
): Promise<string> {
  const userRecord = await authAdmin.createUser({
    email,
    password,
    displayName,
  })

  await db.collection("users").doc(userRecord.uid).set({
    uid: userRecord.uid,
    role: "client",
    name: displayName,
    email,
    adminUid,
    clientId,
    createdAt: new Date().toISOString(),
  })

  return userRecord.uid
}
