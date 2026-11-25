import { type NextRequest, NextResponse } from "next/server"
import { getSession } from '@/lib/auth'
import { getUserByEmail, updateApprovalRequest, updateExpenseStatus, ensureApprovalRequestsTable, ensureExpenseColumns, sql } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const dbUser = await getUserByEmail(user.email)

    if (!dbUser || (dbUser.role !== "manager" && dbUser.role !== "admin")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const { approvalId, expenseId, rejectionReason } = body

    if (!approvalId || !expenseId || !rejectionReason) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    await ensureApprovalRequestsTable()
    await ensureExpenseColumns()

    // Update approval request to rejected
    await updateApprovalRequest(approvalId, {
      status: "rejected",
      approved_at: new Date().toISOString(),
      rejection_reason: rejectionReason,
    })

    // Mark expense as rejected
    await updateExpenseStatus(expenseId, {
      status: "rejected",
      rejection_reason: rejectionReason,
    })

    // Cancel all other pending approvals for this expense
    await sql`
      UPDATE approval_requests
      SET status = 'cancelled'
      WHERE expense_id = ${expenseId} AND status = 'pending'
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error rejecting expense:", error)
    return NextResponse.json({ error: "Failed to reject expense" }, { status: 500 })
  }
}
