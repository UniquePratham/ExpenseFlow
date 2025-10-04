import { type NextRequest, NextResponse } from "next/server"
import { getSession, setSession } from '@/lib/auth'
import { createCompany, getUserByEmail, sql } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check existing user record
    const existingUser = await getUserByEmail(user.email)
    if (!existingUser) {
      return NextResponse.json({ error: "User record not found" }, { status: 404 })
    }
    if (existingUser.company_id) {
      return NextResponse.json({ error: "User already has a company" }, { status: 400 })
    }

    const body = await request.json()
    const { companyName, countryCode, currencyCode, userName, userEmail } = body

    // Validate input
    if (!companyName || !countryCode || !currencyCode || !userName || !userEmail) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Create company
    const company = await createCompany({
      name: companyName,
      currency_code: currencyCode,
      country_code: countryCode,
    })

    // Attach company to existing user (admin)
    const [updatedUser] = await sql`
      UPDATE users
      SET company_id = ${company.id}, name = ${userName}
      WHERE id = ${existingUser.id}
      RETURNING *
    `

    // Refresh session to include companyId now that it's assigned
    await setSession({
      id: updatedUser.id,
      email: updatedUser.email,
      companyId: updatedUser.company_id,
      role: updatedUser.role,
    })

    return NextResponse.json({ success: true, company, user: updatedUser })
  } catch (error) {
    console.error("[v0] Error in onboarding:", error)
    return NextResponse.json({ error: "Failed to create company" }, { status: 500 })
  }
}
