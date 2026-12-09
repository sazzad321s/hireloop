export const USER_ROLES = ["seeker", "recruiter", "admin"] as const

export type UserRole = (typeof USER_ROLES)[number]

export const DEFAULT_USER_ROLE: UserRole = "seeker"

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  seeker: "Job seeker",
  recruiter: "Recruiter",
  admin: "Admin",
}

/** Compact labels for dense UI such as role pills and row actions. */
export const USER_ROLE_SHORT_LABELS: Record<UserRole, string> = {
  seeker: "Seeker",
  recruiter: "Recruiter",
  admin: "Admin",
}

export const USER_ROLE_OPTIONS = USER_ROLES.map((role) => ({
  value: role,
  label: USER_ROLE_LABELS[role],
}))

/** Shared Tailwind classes so role pills look consistent across views. */
export const USER_ROLE_STYLES: Record<
  UserRole,
  { badge: string; dot: string }
> = {
  seeker: {
    badge:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  recruiter: {
    badge: "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-400",
    dot: "bg-sky-500",
  },
  admin: {
    badge:
      "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-400",
    dot: "bg-violet-500",
  },
}

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  )
}
