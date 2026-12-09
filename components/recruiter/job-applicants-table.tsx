"use client"

import { useMemo, useState } from "react"
import { Mail, Search } from "lucide-react"

import { ApplicantStatusSelect } from "@/components/recruiter/applicant-status-select"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import {
  applicationStatusLabels,
  formatApplicationDate,
  getApplicantInitials,
} from "@/lib/application-utils"
import type { ApplicationStatus, JobApplication } from "@/types/application"

type JobApplicantsTableProps = {
  applications: JobApplication[]
}

/**
 * Recruiter-facing review table for a single job posting: search, read-only
 * applicant details and a status control per row.
 */
export function JobApplicantsTable({ applications }: JobApplicantsTableProps) {
  const [query, setQuery] = useState("")
  // Statuses changed on screen but not persisted yet. Keeping them in a
  // separate map means incoming props stay the source of truth on refresh.
  const [pendingStatuses, setPendingStatuses] = useState<
    Record<string, ApplicationStatus>
  >({})

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()

    return applications
      .filter((application) =>
        term
          ? [application.applicantName, application.email].some((value) =>
              value.toLowerCase().includes(term)
            )
          : true
      )
      .sort((a, b) => Date.parse(b.appliedAt) - Date.parse(a.appliedAt))
  }, [applications, query])

  function handleStatusChange(
    application: JobApplication,
    status: ApplicationStatus
  ) {
    setPendingStatuses((previous) => {
      const next = { ...previous }

      // Drop the override once it matches what the server already has.
      if (status === application.status) {
        delete next[application._id]
      } else {
        next[application._id] = status
      }

      return next
    })

    // TODO(status-persistence): call the update action here (PATCH the
    // application, then revalidate this route) and drop the "not saved" toast.
    toast.add({
      title: `Status set to ${applicationStatusLabels[status]}`,
      description: "This change isn't saved yet — persistence comes next.",
      type: "info",
    })
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <div className="relative w-full max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search applicants"
            placeholder="Search by name or email…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 pl-8"
          />
        </div>
        <p aria-live="polite" className="text-xs text-muted-foreground">
          {rows.length} {rows.length === 1 ? "applicant" : "applicants"}
        </p>
      </div>

      <Table className="min-w-150">
        <caption className="sr-only">
          Applicants for this job posting and their review status
        </caption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {["Applicant", "Applied", "Status"].map((heading) => (
              <TableHead
                key={heading}
                className="h-11 px-4 text-[11px] font-medium tracking-wider text-muted-foreground uppercase"
              >
                {heading}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={3}
                className="px-4 py-12 text-center text-sm text-muted-foreground"
              >
                {applications.length === 0
                  ? "No one has applied to this job yet."
                  : "No applicants match your search."}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((application) => (
              <TableRow key={application._id}>
                <TableCell className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-violet-500/20 bg-violet-500/10 text-xs font-semibold text-violet-300"
                    >
                      {getApplicantInitials(application.applicantName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {application.applicantName}
                      </p>
                      <a
                        href={`mailto:${application.email}`}
                        className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Mail aria-hidden="true" className="size-3 shrink-0" />
                        <span className="truncate">{application.email}</span>
                      </a>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="px-4 py-3 text-muted-foreground">
                  <time dateTime={application.appliedAt}>
                    {formatApplicationDate(application.appliedAt)}
                  </time>
                </TableCell>

                <TableCell className="px-4 py-3">
                  <ApplicantStatusSelect
                    applicantName={application.applicantName}
                    value={
                      pendingStatuses[application._id] ?? application.status
                    }
                    onChange={(status) =>
                      handleStatusChange(application, status)
                    }
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <p className="border-t px-4 py-3 text-xs text-muted-foreground">
        Status changes are not saved to the database yet.
      </p>
    </>
  )
}
