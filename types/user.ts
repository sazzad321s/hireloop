import type { UserRole } from "@/lib/user-roles"

/**
 * A single row in the admin user-management table.
 *
 * Kept deliberately small and serialisable so it can be passed from a server
 * component into client components without leaking auth internals.
 */
export type AdminUser = {
  id: string
  name: string
  email: string
  role: UserRole
  banned: boolean
  /** ISO timestamp. */
  createdAt: string
}
