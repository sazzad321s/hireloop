import {
  Briefcase,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  USER_ROLE_SHORT_LABELS,
  USER_ROLE_STYLES,
  type UserRole,
} from "@/lib/user-roles"
import { cn } from "@/lib/utils"

const ROLE_ICONS: Record<UserRole, LucideIcon> = {
  seeker: UserRound,
  recruiter: Briefcase,
  admin: ShieldCheck,
}

export function UserRoleBadge({ role }: { role: UserRole }) {
  const Icon = ROLE_ICONS[role]

  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5", USER_ROLE_STYLES[role].badge)}
    >
      <Icon aria-hidden="true" />
      {USER_ROLE_SHORT_LABELS[role]}
    </Badge>
  )
}
