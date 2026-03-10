export type UserRole = "admin" | "client"

export interface UserProfile {
  uid: string
  role: UserRole
  name: string
  email: string
  createdAt: string
  adminUid?: string
  clientId?: string
}
