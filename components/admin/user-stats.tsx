import { cn } from "@/lib/utils"
import type { AdminUser } from "@/types/user"

type UserStatsProps = {
  users: AdminUser[]
  /** Server timestamp (ISO) used for relative counts. */
  referenceTime: string
}

type Stat = {
  label: string
  value: number
  caption: string
  captionClassName: string
}

const DAY_IN_MS = 24 * 60 * 60 * 1000
const WEEK_IN_MS = 7 * DAY_IN_MS

export function UserStats({ users, referenceTime }: UserStatsProps) {
  const now = Date.parse(referenceTime)
  const within = (value: string, duration: number) => {
    const timestamp = Date.parse(value)
    return (
      Number.isFinite(now) &&
      Number.isFinite(timestamp) &&
      now - timestamp <= duration
    )
  }

  const activeUsers = users.filter((user) => !user.banned).length
  const recruiters = users.filter((user) => user.role === "recruiter").length
  const suspended = users.filter((user) => user.banned).length
  const joinedThisWeek = users.filter((user) =>
    within(user.createdAt, WEEK_IN_MS)
  ).length
  const newInLastDay = users.filter((user) =>
    within(user.createdAt, DAY_IN_MS)
  ).length
  const suspendedShare = users.length
    ? Math.round((suspended / users.length) * 100)
    : 0

  const stats: Stat[] = [
    {
      label: "Total Active Users",
      value: activeUsers,
      caption: `+${joinedThisWeek} this week`,
      captionClassName: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Recruiter Growth",
      value: recruiters,
      caption: "Hiring accounts",
      captionClassName: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Suspended Accounts",
      value: suspended,
      caption: `${suspendedShare}% of total`,
      captionClassName: "text-muted-foreground",
    },
    {
      label: "New Signups (24h)",
      value: newInLastDay,
      caption: "Daily activity",
      captionClassName: "text-amber-600 dark:text-amber-400",
    },
  ]

  return (
    <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, caption, captionClassName }) => (
        <div
          key={label}
          className="rounded-xl border border-border bg-card px-5 py-4"
        >
          <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
          <dd className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
            {value.toLocaleString("en-US")}
          </dd>
          <dd className={cn("mt-1 text-xs font-medium", captionClassName)}>
            {caption}
          </dd>
        </div>
      ))}
    </dl>
  )
}
