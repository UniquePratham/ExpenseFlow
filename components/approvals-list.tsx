"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format } from "date-fns"
import { CheckCircle, XCircle, Eye } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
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
}

interface ApprovalsListProps {
  approvals: Approval[]
  currencyCode: string
}

export function ApprovalsList({ approvals, currencyCode }: ApprovalsListProps) {
  const router = useRouter()
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")
  const [loading, setLoading] = useState(false)

  const handleApprove = async (approvalId: string, expenseId: string) => {
    if (!confirm("Are you sure you want to approve this expense?")) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/approvals/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalId, expenseId }),
      })

      if (!response.ok) {
        throw new Error("Failed to approve expense")
      }

      router.refresh()
    } catch (error) {
      console.error("[v0] Error approving expense:", error)
      alert("Failed to approve expense. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async () => {
    if (!selectedApproval) return

    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/approvals/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approvalId: selectedApproval.id,
          expenseId: selectedApproval.expense_id,
          rejectionReason,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to reject expense")
      }

      setShowRejectDialog(false)
      setRejectionReason("")
      setSelectedApproval(null)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error rejecting expense:", error)
      alert("Failed to reject expense. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="w-[200px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {approvals.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No pending approvals
                </TableCell>
              </TableRow>
            ) : (
              approvals.map((approval) => (
                <TableRow key={approval.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{approval.employee_name}</p>
                      <p className="text-xs text-muted-foreground">{approval.employee_email}</p>
                    </div>
                  </TableCell>
                  <TableCell>{format(new Date(approval.expense_date), "MMM dd, yyyy")}</TableCell>
                  <TableCell className="font-medium">{approval.description}</TableCell>
                  <TableCell className="capitalize">{approval.category.replace("_", " ")}</TableCell>
                  <TableCell>
                    {currencyCode} {Number.parseFloat(approval.amount_in_company_currency).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setSelectedApproval(approval)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Expense Details</DialogTitle>
                            <DialogDescription>Review complete expense information</DialogDescription>
                          </DialogHeader>
                          {selectedApproval && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm text-muted-foreground">Employee</p>
                                  <p className="font-medium">{selectedApproval.employee_name}</p>
                                  <p className="text-xs text-muted-foreground">{selectedApproval.employee_email}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Approval Level</p>
                                  <Badge variant="secondary" className="capitalize">
                                    {selectedApproval.approver_role} (Level {selectedApproval.level})
                                  </Badge>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Description</p>
                                  <p className="font-medium">{selectedApproval.description}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Category</p>
                                  <p className="font-medium capitalize">
                                    {selectedApproval.category.replace("_", " ")}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Amount</p>
                                  <p className="font-medium">
                                    {selectedApproval.currency_code}{" "}
                                    {Number.parseFloat(selectedApproval.amount).toFixed(2)}
                                    {selectedApproval.currency_code !== currencyCode && (
                                      <span className="text-xs text-muted-foreground ml-1">
                                        ({currencyCode}{" "}
                                        {Number.parseFloat(selectedApproval.amount_in_company_currency).toFixed(2)})
                                      </span>
                                    )}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Date</p>
                                  <p className="font-medium">
                                    {format(new Date(selectedApproval.expense_date), "PPP")}
                                  </p>
                                </div>
                              </div>

                              {selectedApproval.notes && (
                                <div>
                                  <p className="text-sm text-muted-foreground">Notes</p>
                                  <p className="font-medium">{selectedApproval.notes}</p>
                                </div>
                              )}

                              {selectedApproval.receipt_url && (
                                <div>
                                  <p className="text-sm text-muted-foreground mb-2">Receipt</p>
                                  <img
                                    src={selectedApproval.receipt_url || "/placeholder.svg"}
                                    alt="Receipt"
                                    className="rounded-lg border max-h-96 object-contain"
                                  />
                                </div>
                              )}
                            </div>
                          )}
                          <DialogFooter className="gap-2">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setShowRejectDialog(true)
                              }}
                              disabled={loading}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </Button>
                            <Button
                              onClick={() => {
                                if (selectedApproval) {
                                  handleApprove(selectedApproval.id, selectedApproval.expense_id)
                                }
                              }}
                              disabled={loading}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approve
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 bg-transparent"
                        onClick={() => handleApprove(approval.id, approval.expense_id)}
                        disabled={loading}
                      >
                        <CheckCircle className="h-4 w-4" />
                        Approve
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 bg-transparent"
                        onClick={() => {
                          setSelectedApproval(approval)
                          setShowRejectDialog(true)
                        }}
                        disabled={loading}
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Expense</DialogTitle>
            <DialogDescription>Please provide a reason for rejecting this expense claim</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Rejection Reason</Label>
              <Textarea
                id="reason"
                placeholder="e.g., Missing receipt, exceeds policy limits, not a valid business expense..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)} disabled={loading}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={loading || !rejectionReason.trim()}>
              Reject Expense
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
