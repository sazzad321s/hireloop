import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { UsersManagement } from "@/components/admin/users-management"
import { getUsers } from "@/lib/api/users"
import { toAdminUser } from "@/lib/user-utils"
import type { AdminUser } from "@/types/user"

export const metadata = {
  title: "User Management",
}

export default async function AdminUsersPage() {
  let users: AdminUser[] = []
  let referenceTime = ""
  let loadFailed = false

  try {
    const result = await getUsers()
    users = (result?.users ?? []).map(toAdminUser)
    referenceTime = result.fetchedAt
  } catch (error) {
    console.error("Failed to load users:", error)
    loadFailed = true
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="border-b border-border pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link
            href="/dashboard/admin"
            className="transition-colors hover:text-foreground"
          >
            Admin
          </Link>
          <ChevronRight aria-hidden="true" className="size-3.5" />
          <span>Users</span>
        </nav>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          User Management
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Review, filter, and manage platform access for all users. Use the
          actions on each row to switch roles or suspend an account.
        </p>
      </header>

      {loadFailed ? (
        <p className="mt-6 rounded-xl border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
          Couldn&apos;t load users. Make sure you&apos;re signed in as an admin,
          then refresh the page.
        </p>
      ) : (
        <UsersManagement users={users} referenceTime={referenceTime} />
      )}
    </div>
  )
}
