"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

interface ApprovalRule {
  id: string
  rule_type: string
  min_amount: string | null
  max_amount: string | null
  category: string | null
  requires_manager_approval: boolean
  requires_admin_approval: boolean
  priority: number
  is_active: boolean
}

interface ApprovalRulesListProps {
  rules: ApprovalRule[]
}

function amount(value: string | null) {
  if (!value) return null
  return Number.parseFloat(value)
}

function range(rule: ApprovalRule) {
  const min = amount(rule.min_amount)
  const max = amount(rule.max_amount)
  if (min === null && max === null) return "Any amount"
  if (max === null) return `Over ${min?.toFixed(2)}`
  if (min === null) return `Up to ${max.toFixed(2)}`
  return `${min.toFixed(2)} to ${max.toFixed(2)}`
}

export function ApprovalRulesList({ rules }: ApprovalRulesListProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [pendingDelete, setPendingDelete] = useState<ApprovalRule | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      const response = await fetch(`/api/approval-rules/${pendingDelete.id}`, {
        method: "DELETE",
      })
      if (!response.ok) throw new Error("Failed to delete rule")
      setPendingDelete(null)
      router.refresh()
    } catch {
      toast({
        title: "Rule not deleted",
        description: "The server rejected the request. Try again.",
        variant: "destructive",
      })
    } finally {
      setDeleting(false)
    }
  }

  if (rules.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-6 py-12 text-center">
        <p className="text-sm font-medium">No approval rules yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Without a rule, every claim waits for an admin.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="rows">
        <div className="row-head grid grid-cols-[1.4fr_1fr_1fr_1fr_auto] items-center gap-4">
          <span>Applies to</span>
          <span>Amount</span>
          <span>Approvers</span>
          <span>Priority</span>
          <span className="sr-only">Actions</span>
        </div>
        {rules.map((rule) => (
          <div
            key={rule.id}
            className="row grid grid-cols-[1.4fr_1fr_1fr_1fr_auto] items-center gap-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium capitalize">
                {rule.category ? rule.category.replace(/_/g, " ") : "All categories"}
              </p>
              <p className="text-xs capitalize text-muted-foreground">
                {rule.rule_type.replace(/_/g, " ")}
                {rule.is_active ? "" : " · inactive"}
              </p>
            </div>
            <span className="text-sm tabular-nums">{range(rule)}</span>
            <span className="text-sm">
              {[
                rule.requires_manager_approval ? "Manager" : null,
                rule.requires_admin_approval ? "Admin" : null,
              ]
                .filter(Boolean)
                .join(", ") || "None"}
            </span>
            <span className="text-sm tabular-nums">{rule.priority}</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete rule for ${rule.category ?? "all categories"}`}
              onClick={() => setPendingDelete(rule)}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this rule?</DialogTitle>
            <DialogDescription>
              Claims that matched it will fall back to the next rule, or to an admin if none
              remains. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)} disabled={deleting}>
              Keep rule
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting" : "Delete rule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
