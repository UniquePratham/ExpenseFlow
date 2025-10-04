import { type NextRequest, NextResponse } from "next/server"
import { hashPassword, setSession } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, name } = body

    // Validate input
    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await sql`
      SELECT id FROM users WHERE email = ${email}
    `

    if (existingUser.length > 0) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user without company (company set during onboarding)
    const [user] = await sql`
      INSERT INTO users (company_id, email, password_hash, name, role, is_active)
      VALUES (NULL, ${email}, ${hashedPassword}, ${name}, 'admin', true)
      RETURNING id, email, name, role, company_id
    `

    // Set session
    await setSession({
      id: user.id,
      email: user.email,
      companyId: user.company_id || "",
      role: user.role,
    })

    return NextResponse.json({ user })
  } catch (error) {
    console.error("[v0] Signup error:", error)
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 })
  }
}
