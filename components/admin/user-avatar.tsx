import { cn } from "@/lib/utils"
import { getUserInitials } from "@/lib/user-utils"

const AVATAR_STYLES = [
  "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
] as const

/** Deterministic accent colour so the same user keeps the same avatar tint. */
function getAvatarStyle(name: string) {
  const hash = Array.from(name).reduce(
    (total, character) => total + character.charCodeAt(0),
    0
  )

  return AVATAR_STYLES[hash % AVATAR_STYLES.length] ?? AVATAR_STYLES[0]
}

type UserAvatarProps = {
  name: string
  className?: string
}

export function UserAvatar({ name, className }: UserAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
        getAvatarStyle(name),
        className
      )}
    >
      {getUserInitials(name)}
    </span>
  )
}
