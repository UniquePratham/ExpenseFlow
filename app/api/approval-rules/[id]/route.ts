import { type NextRequest, NextResponse } from "next/server"
import { getSession } from '@/lib/auth'
import { getUserByEmail, deleteApprovalRule } from "@/lib/db"

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSession()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const dbUser = await getUserByEmail(user.email)

    if (!dbUser || dbUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id: ruleId } = await params

    await deleteApprovalRule(ruleId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting approval rule:", error)
    return NextResponse.json({ error: "Failed to delete approval rule" }, { status: 500 })
  }
}
