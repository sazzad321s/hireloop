import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type UserStatusBadgeProps = {
  banned: boolean
}

export function UserStatusBadge({ banned }: UserStatusBadgeProps) {
  const status = banned
    ? {
        label: "Suspended",
        badge: "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
        dot: "bg-red-500",
      }
    : {
        label: "Active",
        badge:
          "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        dot: "bg-emerald-500",
      }

  return (
    <Badge variant="outline" className={cn("gap-1.5", status.badge)}>
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", status.dot)}
      />
      {status.label}
    </Badge>
  )
}
