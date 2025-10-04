import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const session = await getSession()

    if (!session) {
      return NextResponse.json({ user: null })
    }

    // Get full user details
    const [user] = await sql`
      SELECT u.id, u.email, u.name, u.role, u.company_id, c.name as company_name, c.currency
      FROM users u
      LEFT JOIN companies c ON u.company_id = c.id
      WHERE u.id = ${session.id} AND u.is_active = true
    `

    if (!user) {
      return NextResponse.json({ user: null })
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        companyId: user.company_id,
        companyName: user.company_name,
        currency: user.currency,
      },
    })
  } catch (error) {
    console.error("[v0] Session error:", error)
    return NextResponse.json({ user: null })
  }
}
