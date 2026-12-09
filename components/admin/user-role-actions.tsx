import {
  USER_ROLE_OPTIONS,
  USER_ROLE_SHORT_LABELS,
  type UserRole,
} from "@/lib/user-roles"
import { cn } from "@/lib/utils"
import type { AdminUser } from "@/types/user"

const ROLE_ACTION_CLASS =
  "rounded-sm text-xs font-medium text-emerald-600 transition-colors hover:text-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"

type UserRoleActionsProps = {
  user: AdminUser
  onChangeRole: (role: UserRole) => void
  onToggleSuspend: () => void
}

/**
 * Row actions mirroring the design: promote the user to each of the other two
 * roles, plus a suspend/restore control. Handlers are supplied by the parent.
 */
export function UserRoleActions({
  user,
  onChangeRole,
  onToggleSuspend,
}: UserRoleActionsProps) {
  const otherRoles = USER_ROLE_OPTIONS.filter(
    (option) => option.value !== user.role
  )

  return (
    <div className="flex items-center justify-end gap-3">
      {otherRoles.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChangeRole(option.value)}
          aria-label={`Make ${user.name} a ${USER_ROLE_SHORT_LABELS[option.value]}`}
          className={ROLE_ACTION_CLASS}
        >
          Make {USER_ROLE_SHORT_LABELS[option.value]}
        </button>
      ))}
      <button
        type="button"
        onClick={onToggleSuspend}
        aria-label={`${user.banned ? "Restore" : "Suspend"} ${user.name}`}
        className={cn(
          "rounded-sm text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
          user.banned
            ? "text-emerald-600 hover:text-emerald-500 focus-visible:outline-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
            : "text-red-600 hover:text-red-500 focus-visible:outline-red-500 dark:text-red-400 dark:hover:text-red-300"
        )}
      >
        {user.banned ? "Restore" : "Suspend"}
      </button>
    </div>
  )
}
