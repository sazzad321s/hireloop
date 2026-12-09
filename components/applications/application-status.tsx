import { cn } from "@/lib/utils"
import { applicationStatusLabels } from "@/lib/application-utils"
import type { ApplicationStatus as Status } from "@/types/application"

/**
 * Single source of truth for status colours. The badge on the seeker side and
 * the recruiter status control both read from here so the two never drift.
 */
export const applicationStatusStyles: Record<
  Status,
  { badge: string; dot: string }
> = {
  applied: {
    badge: "border-zinc-500/20 bg-zinc-500/15 text-zinc-400",
    dot: "bg-zinc-400",
  },
  review: {
    badge: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    dot: "bg-amber-400",
  },
  shortlisted: {
    badge: "border-blue-400/25 bg-blue-400/10 text-blue-400",
    dot: "bg-blue-400",
  },
  interview: {
    badge: "border-violet-400/25 bg-violet-400/10 text-violet-400",
    dot: "bg-violet-400",
  },
  rejected: {
    badge: "border-red-500/20 bg-red-500/10 text-red-400",
    dot: "bg-red-400",
  },
  offered: {
    badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    dot: "bg-emerald-400",
  },
}

export function ApplicationStatus({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md border px-2 py-0.5 text-xs leading-none font-medium",
        applicationStatusStyles[status].badge
      )}
    >
      {applicationStatusLabels[status]}
    </span>
  )
}
