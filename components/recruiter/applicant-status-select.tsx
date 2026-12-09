"use client"

import { applicationStatusStyles } from "@/components/applications/application-status"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { applicationStatusOptions } from "@/lib/application-utils"
import { cn } from "@/lib/utils"
import type { ApplicationStatus } from "@/types/application"

type ApplicantStatusSelectProps = {
  /** Used for the accessible name, e.g. "Status for Jane Doe". */
  applicantName: string
  value: ApplicationStatus
  onChange: (status: ApplicationStatus) => void
  disabled?: boolean
}

/**
 * Status picker rendered as a coloured pill. Presentation only — the parent
 * decides what happens when the status changes.
 */
export function ApplicantStatusSelect({
  applicantName,
  value,
  onChange,
  disabled,
}: ApplicantStatusSelectProps) {
  return (
    <Select
      items={applicationStatusOptions}
      value={value}
      onValueChange={(next) => onChange(next as ApplicationStatus)}
      disabled={disabled}
    >
      <SelectTrigger
        size="sm"
        aria-label={`Status for ${applicantName}`}
        className={cn(
          "h-8 w-34 rounded-md px-2 text-xs font-medium",
          applicationStatusStyles[value].badge
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            applicationStatusStyles[value].dot
          )}
        />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start">
        {applicationStatusOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                applicationStatusStyles[option.value].dot
              )}
            />
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
