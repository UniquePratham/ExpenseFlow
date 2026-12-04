import { type NextRequest, NextResponse } from "next/server"
import { getSession } from '@/lib/auth'
import { getUserByEmail, createApprovalRule } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const dbUser = await getUserByEmail(user.email)

    if (!dbUser || dbUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const {
      companyId,
      ruleType,
      minAmount,
      maxAmount,
      category,
      requiresManagerApproval,
      requiresAdminApproval,
      priority,
    } = body

    // Validate input
    if (!ruleType || priority === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!requiresManagerApproval && !requiresAdminApproval) {
      return NextResponse.json({ error: "At least one approver type must be selected" }, { status: 400 })
    }

    // Create approval rule
    const rule = await createApprovalRule({
      company_id: companyId,
      rule_type: ruleType,
      min_amount: minAmount,
      max_amount: maxAmount,
      category,
      requires_manager_approval: requiresManagerApproval,
      requires_admin_approval: requiresAdminApproval,
      priority,
    })

    // A null rule means the insert failed. Reporting `success: true` here made
    // the UI show a rule that was never written.
    if (!rule) {
      return NextResponse.json({ error: "The rule could not be saved." }, { status: 500 })
    }

    return NextResponse.json({ success: true, rule })
  } catch (error) {
    console.error("Error creating approval rule:", error)
    return NextResponse.json({ error: "Failed to create approval rule" }, { status: 500 })
  }
}
