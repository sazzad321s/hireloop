"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

type CopyButtonProps = {
  value: string
  label?: string
}

export function CopyButton({ value, label = "Copy" }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false)
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.add({
        type: "success",
        title: "Copied to clipboard",
        description: "The transaction ID is ready to paste.",
      })
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.add({
        type: "error",
        title: "Couldn't copy",
        description: "Select the ID and copy it manually.",
      })
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={handleCopy}
      aria-label={copied ? "Copied" : label}
      title={copied ? "Copied" : label}
      className="shrink-0 text-zinc-400 hover:bg-white/10 hover:text-white"
    >
      {copied ? (
        <Check aria-hidden="true" className="text-emerald-400" />
      ) : (
        <Copy aria-hidden="true" />
      )}
    </Button>
  )
}
