import { Mail } from "lucide-react"

import { UserAvatar } from "@/components/admin/user-avatar"
import { UserRoleActions } from "@/components/admin/user-role-actions"
import { UserRoleBadge } from "@/components/admin/user-role-badge"
import { UserStatusBadge } from "@/components/admin/user-status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { UserRole } from "@/lib/user-roles"
import { formatUserDate } from "@/lib/user-utils"
import { cn } from "@/lib/utils"
import type { AdminUser } from "@/types/user"

type UsersTableProps = {
  users: AdminUser[]
  onChangeRole: (user: AdminUser, role: UserRole) => void
  onToggleSuspend: (user: AdminUser) => void
  emptyMessage: string
}

const HEADINGS = [
  { label: "User name", className: "px-4" },
  { label: "Email address", className: "hidden px-4 md:table-cell" },
  { label: "Role", className: "px-4" },
  { label: "Join date", className: "hidden px-4 lg:table-cell" },
  { label: "Status", className: "hidden px-4 sm:table-cell" },
  { label: "Actions", className: "px-4 text-right" },
] as const

const HEADING_CLASS =
  "h-11 text-[11px] font-medium tracking-wider text-muted-foreground uppercase"

export function UsersTable({
  users,
  onChangeRole,
  onToggleSuspend,
  emptyMessage,
}: UsersTableProps) {
  return (
    <Table className="min-w-200">
      <caption className="sr-only">
        HireLoop users, their roles, account status and join date
      </caption>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {HEADINGS.map(({ label, className }) => (
            <TableHead key={label} className={cn(HEADING_CLASS, className)}>
              {label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={HEADINGS.length}
              className="px-4 py-12 text-center text-sm text-muted-foreground"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : (
          users.map((user) => (
            <TableRow key={user.id} className="hover:bg-muted/40">
              <TableCell className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <UserAvatar name={user.name} />
                  <p className="truncate font-medium">{user.name}</p>
                </div>
              </TableCell>

              <TableCell className="hidden px-4 py-3 md:table-cell">
                <a
                  href={`mailto:${user.email}`}
                  className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Mail aria-hidden="true" className="size-3.5 shrink-0" />
                  <span className="block max-w-56 truncate">{user.email}</span>
                </a>
              </TableCell>

              <TableCell className="px-4 py-3">
                <UserRoleBadge role={user.role} />
              </TableCell>

              <TableCell className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                <time dateTime={user.createdAt}>
                  {formatUserDate(user.createdAt)}
                </time>
              </TableCell>

              <TableCell className="hidden px-4 py-3 sm:table-cell">
                <UserStatusBadge banned={user.banned} />
              </TableCell>

              <TableCell className="px-4 py-3">
                <UserRoleActions
                  user={user}
                  onChangeRole={(role) => onChangeRole(user, role)}
                  onToggleSuspend={() => onToggleSuspend(user)}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}
