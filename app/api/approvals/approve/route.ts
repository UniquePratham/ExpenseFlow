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
    const { approvalId, expenseId } = body

    if (!approvalId || !expenseId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    await ensureApprovalRequestsTable()
    await ensureExpenseColumns()

    // Update approval request to approved
    await updateApprovalRequest(approvalId, {
      status: "approved",
      approved_at: new Date().toISOString(),
    })

    // Check if there are more pending approvals for this expense
    const pendingApprovals = await sql`
      SELECT * FROM approval_requests 
      WHERE expense_id = ${expenseId} AND status = 'pending'
      ORDER BY level ASC
    `

    // If no more pending approvals, mark expense as approved
    if (pendingApprovals.length === 0) {
      await updateExpenseStatus(expenseId, {
        status: "approved",
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error approving expense:", error)
    return NextResponse.json({ error: "Failed to approve expense" }, { status: 500 })
  }
}
