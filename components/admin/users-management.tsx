"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react"

import { UserStats } from "@/components/admin/user-stats"
import { UsersTable } from "@/components/admin/users-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import {
  USER_ROLES,
  USER_ROLE_LABELS,
  USER_ROLE_SHORT_LABELS,
  USER_ROLE_STYLES,
  type UserRole,
} from "@/lib/user-roles"
import { getUsersCsv } from "@/lib/user-utils"
import { cn } from "@/lib/utils"
import type { AdminUser } from "@/types/user"

type RoleFilter = UserRole | "all"

const ROLE_FILTER_OPTIONS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All Roles" },
  ...USER_ROLES.map((role) => ({
    value: role,
    label: USER_ROLE_SHORT_LABELS[role],
  })),
]

const PAGE_SIZE = 8

export function UsersManagement({
  users,
  referenceTime,
}: {
  users: AdminUser[]
  referenceTime: string
}) {
  const [query, setQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")
  const [page, setPage] = useState(1)
  // Changes made on screen but not persisted yet. Keeping them in separate
  // maps means incoming props stay the source of truth on refresh.
  const [roleOverrides, setRoleOverrides] = useState<Record<string, UserRole>>(
    {}
  )
  const [suspendedOverrides, setSuspendedOverrides] = useState<
    Record<string, boolean>
  >({})

  const usersWithPendingChanges = useMemo(
    () =>
      users.map((user) => ({
        ...user,
        role: roleOverrides[user.id] ?? user.role,
        banned: suspendedOverrides[user.id] ?? user.banned,
      })),
    [users, roleOverrides, suspendedOverrides]
  )

  const filteredUsers = useMemo(() => {
    const term = query.trim().toLowerCase()

    return usersWithPendingChanges
      .filter((user) => roleFilter === "all" || user.role === roleFilter)
      .filter((user) =>
        term
          ? [user.name, user.email].some((value) =>
              value.toLowerCase().includes(term)
            )
          : true
      )
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [usersWithPendingChanges, query, roleFilter])

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const visibleUsers = filteredUsers.slice(startIndex, startIndex + PAGE_SIZE)
  const rangeStart = filteredUsers.length === 0 ? 0 : startIndex + 1
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredUsers.length)

  function handleRoleChange(user: AdminUser, role: UserRole) {
    const currentRole = roleOverrides[user.id] ?? user.role
    if (role === currentRole) return

    setRoleOverrides((previous) => ({ ...previous, [user.id]: role }))
    toast.add({
      title: `${user.name} is now ${USER_ROLE_LABELS[role]}`,
      description: "This change isn't saved yet — persistence comes next.",
      type: "info",
    })

    // TODO(role-persistence): call the admin role-update endpoint here, then
    // revalidate /dashboard/admin/users.
  }

  function handleToggleSuspend(user: AdminUser) {
    const isSuspended = suspendedOverrides[user.id] ?? user.banned

    setSuspendedOverrides((previous) => ({
      ...previous,
      [user.id]: !isSuspended,
    }))
    toast.add({
      title: isSuspended ? `${user.name} restored` : `${user.name} suspended`,
      description: "This change isn't saved yet — persistence comes next.",
      type: "info",
    })

    // TODO(account-status): call the suspend/unsuspend endpoint here, then
    // revalidate /dashboard/admin/users.
  }

  function handleExport() {
    if (filteredUsers.length === 0) {
      toast.add({
        title: "Nothing to export",
        description: "Adjust the search or role filter and try again.",
        type: "warning",
      })
      return
    }

    const blob = new Blob([getUsersCsv(filteredUsers)], {
      type: "text/csv;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")

    link.href = url
    link.download = "hireloop-users.csv"
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    toast.add({
      title: "User list exported",
      description: `${filteredUsers.length} users included in the CSV.`,
      type: "success",
    })
  }

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search users by name or email"
            placeholder="Search by name or email…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            className="h-9 pl-8"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            items={ROLE_FILTER_OPTIONS}
            value={roleFilter}
            onValueChange={(next) => {
              setRoleFilter(next as RoleFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter users by role"
              className="h-9 min-w-32"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {ROLE_FILTER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.value === "all" ? null : (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        USER_ROLE_STYLES[option.value].dot
                      )}
                    />
                  )}
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            onClick={handleExport}
            className="h-9 gap-1.5 rounded-lg px-3"
          >
            <Download aria-hidden="true" />
            Export List
          </Button>
        </div>
      </div>

      <UserStats
        users={usersWithPendingChanges}
        referenceTime={referenceTime}
      />

      <section
        aria-label="User directory"
        className="overflow-hidden rounded-xl border border-border bg-card"
      >
        <UsersTable
          users={visibleUsers}
          onChangeRole={handleRoleChange}
          onToggleSuspend={handleToggleSuspend}
          emptyMessage={
            users.length === 0
              ? "No users found yet."
              : "No users match your search or role filter."
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
          <p aria-live="polite" className="text-xs text-muted-foreground">
            {filteredUsers.length === 0 ? (
              "No users to show"
            ) : (
              <>
                Showing{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {rangeStart}–{rangeEnd}
                </span>{" "}
                of{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {filteredUsers.length}
                </span>{" "}
                users
              </>
            )}
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
            >
              <ChevronLeft aria-hidden="true" />
              Previous
            </Button>
            <span className="text-xs text-muted-foreground tabular-nums">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
            >
              Next
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
