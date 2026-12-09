import {
  DEFAULT_USER_ROLE,
  isUserRole,
  USER_ROLE_LABELS,
} from "@/lib/user-roles"
import type { AdminUser } from "@/types/user"

/** The subset of a better-auth user record the admin UI needs. */
export type UserRecord = {
  id: string
  name: string
  email: string
  role?: string | null
  banned?: boolean | null
  createdAt?: Date | string | null
}

/**
 * Converts a better-auth user record into the small, serialisable shape the
 * admin table renders. Unknown roles fall back to the default instead of
 * leaking an unexpected value into the UI.
 */
export function toAdminUser(user: UserRecord): AdminUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: isUserRole(user.role) ? user.role : DEFAULT_USER_ROLE,
    banned: Boolean(user.banned),
    createdAt: toIsoDate(user.createdAt),
  }
}

function toIsoDate(value: UserRecord["createdAt"]) {
  if (!value) return ""

  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? "" : date.toISOString()
}

/** "Jane van Doe" -> "JD"; falls back to "?" for nameless users. */
export function getUserInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) return "?"

  const first = parts[0].charAt(0)
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : ""

  return `${first}${last}`.toUpperCase()
}

export function formatUserDate(value: string) {
  if (!value) return "—"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function escapeCsvValue(value: string) {
  return /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

/** Builds a CSV snapshot of the current user list for the Export List action. */
export function getUsersCsv(users: AdminUser[]) {
  const header = ["Name", "Email", "Role", "Status", "Joined"]

  const rows = users.map((user) => [
    user.name,
    user.email,
    USER_ROLE_LABELS[user.role],
    user.banned ? "Suspended" : "Active",
    formatUserDate(user.createdAt),
  ])

  return [header, ...rows]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\n")
}
