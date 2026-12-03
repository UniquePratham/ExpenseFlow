import { cn } from "@/lib/utils"

const LABELS: Record<string, string> = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
}

/**
 * A status is a word with a dot, not a coloured pill.
 *
 * The word carries the meaning; the dot reinforces it. A reader who cannot
 * distinguish the two colours still reads the status.
 */
export function StatusMark({ status, className }: { status: string; className?: string }) {
  const key = (status || "").toLowerCase()
  const tone =
    key === "approved" ? "status-approved" : key === "rejected" ? "status-rejected" : "status-pending"

  return (
    <span className={cn("status", tone, className)}>
      <span className="status-dot" aria-hidden="true" />
      {LABELS[key] ?? status}
    </span>
  )
}
