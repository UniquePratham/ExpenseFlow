"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { StatusMark } from "@/components/status-mark"
import { money as formatMoney, shortDate } from "@/lib/utils"
import { Check, Eye, X } from "lucide-react"
import { useRouter } from "next/navigation"

interface Approval {
  id: string
  expense_id: string
  approver_role: string
  level: number
  description: string
  amount: string
  currency_code: string
  amount_in_company_currency: string
  category: string
  expense_date: string
  receipt_url: string | null
  notes: string | null
  employee_name: string
  employee_email: string
  created_at: string
  matched_rule_id: string | null
  routing_fallback: boolean
  matched_rule_type: string | null
  matched_rule_min: string | null
  matched_rule_max: string | null
  matched_rule_category: string | null
  matched_rule_priority: number | null
}

/**
 * Why this claim reached this approver.
 *
 * The product promises an admin fallback when no rule matches. Presenting that
 * fallback as a rule match would be a lie, so the two are stated differently.
 */
function RoutingNote({ approval }: { approval: Approval }) {
  if (approval.routing_fallback || !approval.matched_rule_id) {
    return (
      <div>
        <p className="text-xs text-muted-foreground">Why it reached you</p>
        <p className="mt-1 text-sm">
          No approval rule matched, so it fell back to an administrator.
        </p>
      </div>
    )
  }

  const bounds = [
    approval.matched_rule_min ? `from ${formatMoney(approval.matched_rule_min)}` : null,
    approval.matched_rule_max ? `up to ${formatMoney(approval.matched_rule_max)}` : null,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div>
      <p className="text-xs text-muted-foreground">Why it reached you</p>
      <p className="mt-1 text-sm">
        Matched the{" "}
        <span className="font-medium">
          {(approval.matched_rule_type || "rule").replace(/_/g, " ")}
        </span>{" "}
        rule
        {approval.matched_rule_category
          ? ` for ${approval.matched_rule_category.replace(/_/g, " ")}`
          : ""}
        {bounds ? `, ${bounds}` : ""}
        {approval.matched_rule_priority != null
          ? ` (priority ${approval.matched_rule_priority})`
          : ""}
        .
      </p>
    </div>
  )
}

/**
 * Pending approvals.
 *
 * Approving and rejecting both go through a dialog, never a browser `confirm`:
 * a rejection needs a reason, and a native dialog cannot collect one. The
 * reason is required, because a rejected claim with no explanation is a dead
 * end for the person who submitted it.
 */
export function ApprovalsList({
  approvals,
  currencyCode,
}: {
  approvals: Approval[]
  currencyCode: string
}) {
  const router = useRouter()
  const [detail, setDetail] = useState<Approval | null>(null)
  const [rejecting, setRejecting] = useState<Approval | null>(null)
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const approve = async (approval: Approval) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/approvals/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalId: approval.id, expenseId: approval.expense_id }),
      })
      if (!response.ok) throw new Error("The claim could not be approved.")
      setDetail(null)
      router.refresh()
    } catch (caught) {
      setError((caught as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const reject = async () => {
    if (!rejecting) return
    if (!reason.trim()) {
      setError("Give a reason, so the person who submitted it knows what to fix.")
      return
    }
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/approvals/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approvalId: rejecting.id,
          expenseId: rejecting.expense_id,
          rejectionReason: reason.trim(),
        }),
      })
      if (!response.ok) throw new Error("The claim could not be rejected.")
      setRejecting(null)
      setReason("")
      setDetail(null)
      router.refresh()
    } catch (caught) {
      setError((caught as Error).message)
    } finally {
      setLoading(false)
    }
  }

  if (approvals.length === 0) {
    return (
      <div className="rounded-lg border border-dashed px-6 py-12 text-center">
        <p className="text-sm font-medium">Nothing waiting on you</p>
        <p className="mt-1 text-sm text-muted-foreground">
          A claim appears here when a rule routes it to you.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="rows">
        <div className="row row-head grid-cols-[1.4fr_1.4fr_0.8fr_0.9fr_0.9fr]">
          <span>Employee</span>
          <span>Description</span>
          <span>Date</span>
          <span className="text-right">Amount</span>
          <span className="text-right">Decision</span>
        </div>

        {approvals.map((approval) => (
          <div key={approval.id} className="row grid-cols-[1.4fr_1.4fr_0.8fr_0.9fr_0.9fr]">
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{approval.employee_name}</div>
              <div className="truncate text-xs text-muted-foreground">{approval.employee_email}</div>
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm">{approval.description}</div>
              <div className="truncate text-xs capitalize text-muted-foreground">
                {(approval.category || "uncategorised").replace(/_/g, " ")}
              </div>
            </div>
            <span className="text-sm text-muted-foreground">
              {shortDate(approval.expense_date)}
            </span>
            <span className="money text-right text-sm font-medium">
              <span className="money-unit">{approval.currency_code} </span>
              {formatMoney(approval.amount)}
            </span>
            <div className="flex justify-end gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDetail(approval)}
                aria-label={`Review ${approval.description}`}
              >
                <Eye className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-positive"
                onClick={() => void approve(approval)}
                disabled={loading}
                aria-label={`Approve ${approval.description}`}
              >
                <Check className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-negative"
                onClick={() => {
                  setRejecting(approval)
                  setReason("")
                  setError(null)
                }}
                disabled={loading}
                aria-label={`Reject ${approval.description}`}
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail */}
      <Dialog open={detail !== null} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{detail?.description}</DialogTitle>
            <DialogDescription>
              {detail?.employee_name} · level {detail?.level} ({detail?.approver_role})
            </DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="money text-sm font-medium">
                    <span className="money-unit">{detail.currency_code} </span>
                    {formatMoney(detail.amount)}
                  </p>
                  {detail.currency_code !== currencyCode && (
                    <p className="money text-xs text-muted-foreground">
                      {currencyCode} {formatMoney(detail.amount_in_company_currency)}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <StatusMark status="pending" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="text-sm capitalize">
                    {(detail.category || "uncategorised").replace(/_/g, " ")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="text-sm">
                    {shortDate(detail.expense_date)}
                  </p>
                </div>
              </div>

              <RoutingNote approval={detail} />

              {detail.notes && (
                <div>
                  <p className="text-xs text-muted-foreground">Notes</p>
                  <p className="text-sm">{detail.notes}</p>
                </div>
              )}

              {detail.receipt_url && (
                <div>
                  <p className="mb-2 text-xs text-muted-foreground">Receipt</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={detail.receipt_url}
                    alt="Receipt"
                    className="max-h-80 rounded-md border object-contain"
                  />
                </div>
              )}

              {error && (
                <p className="rounded-md border border-negative/40 bg-negative/5 p-3 text-sm text-negative">
                  {error}
                </p>
              )}
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                if (detail) {
                  setRejecting(detail)
                  setReason("")
                  setError(null)
                }
              }}
            >
              Reject
            </Button>
            <Button onClick={() => detail && void approve(detail)} disabled={loading}>
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject, with a required reason */}
      <Dialog
        open={rejecting !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRejecting(null)
            setReason("")
            setError(null)
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject this claim</DialogTitle>
            <DialogDescription>
              {rejecting?.description} · {rejecting?.employee_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="What needs to change before this can be approved?"
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              The reason is shown to the person who submitted the claim.
            </p>
          </div>
          {error && <p className="text-sm text-negative">{error}</p>}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => void reject()}
              disabled={loading || reason.trim().length === 0}
            >
              Reject claim
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
