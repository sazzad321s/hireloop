import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarClock,
  ChevronRight,
  ClipboardList,
  MapPin,
} from "lucide-react"

import { JobApplicantsTable } from "@/components/recruiter/job-applicants-table"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getApplicationsByJob } from "@/lib/api/applications"
import { getJobById } from "@/lib/api/jobs"
import { getApplicationStats } from "@/lib/application-utils"
import { getSession } from "@/lib/core/server"
import { formatJobDate, isJobExpired } from "@/lib/job-utils"
import type { JobApplication } from "@/types/application"
import { cn } from "@/lib/utils"

export const metadata = {
  title: "Applicant Review",
}

type JobApplicationsPageProps = {
  params: Promise<{ id: string }>
}

export default async function JobApplicationsPage({
  params,
}: JobApplicationsPageProps) {
  const { id } = await params
  const path = `/dashboard/recruiter/jobs/${id}/applications`

  const session = await getSession()
  if (!session?.user) {
    redirect(`/sign-in?redirectTo=${encodeURIComponent(path)}`)
  }

  const job = await getJobById(id).catch(() => null)
  const isOwner = job?.recruiterId === session.user.id
  if (!job || !isOwner) notFound()

  let applications: JobApplication[] = []
  let loadFailed = false

  try {
    applications = await getApplicationsByJob(id)
  } catch (error) {
    console.error("Failed to load applications:", error)
    loadFailed = true
  }

  const stats = getApplicationStats(applications)
  const isOpen = !isJobExpired(job)
  const summary = [
    { label: "Total applied", value: stats.total },
    { label: "Shortlisted", value: stats.shortlisted },
    { label: "Interviews", value: stats.interviews },
    { label: "Offer rate", value: `${stats.successRate}%` },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="border-b border-border pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link
            href="/dashboard/recruiter/jobs"
            className="transition-colors hover:text-foreground"
          >
            Manage Jobs
          </Link>
          <ChevronRight aria-hidden="true" className="size-3.5" />
          <span className="max-w-50 truncate">{job.title}</span>
          <ChevronRight aria-hidden="true" className="size-3.5" />
          <span>Applications</span>
        </nav>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Applicant Review
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Everyone who applied to{" "}
              <span className="font-medium text-foreground">{job.title}</span>.
              Update a status as you move each candidate through the pipeline.
            </p>
          </div>

          <Link
            href="/dashboard/recruiter/jobs"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 rounded-xl px-4"
            )}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to jobs
          </Link>
        </div>
      </header>

      <section
        aria-label="Job details"
        className="mt-6 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-400"
            >
              <Briefcase className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">{job.title}</h2>
              <p className="text-sm text-muted-foreground">{job.category}</p>
            </div>
          </div>

          <Badge
            variant="outline"
            className={cn(
              "gap-1.5",
              isOpen
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                : "border-border bg-muted text-muted-foreground"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                isOpen ? "bg-emerald-500" : "bg-muted-foreground/60"
              )}
            />
            {isOpen ? "Open" : "Closed"}
          </Badge>
        </div>

        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs text-muted-foreground">Company</dt>
            <dd className="mt-1 flex items-center gap-1.5">
              <Building2
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              {job.company}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Location</dt>
            <dd className="mt-1 flex items-center gap-1.5">
              <MapPin
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              {job.remoteAllowed ? `Remote (${job.location})` : job.location}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Employment type</dt>
            <dd className="mt-1 flex items-center gap-1.5">
              <ClipboardList
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              {job.jobType}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Deadline</dt>
            <dd className="mt-1 flex items-center gap-1.5">
              <CalendarClock
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              {formatJobDate(job.deadline)}
            </dd>
          </div>
        </dl>
      </section>

      <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-xl border border-border bg-card px-5 py-4"
          >
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <section
        aria-label="Applicants"
        className="mt-6 overflow-hidden rounded-xl border border-border bg-card"
      >
        {loadFailed ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">
            Couldn&apos;t load applications. Make sure the jobs API is running,
            then refresh.
          </p>
        ) : (
          <JobApplicantsTable applications={applications} />
        )}
      </section>
    </div>
  )
}
