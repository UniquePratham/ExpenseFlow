import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@vercel/postgres" // Import sql to use in the query
import { getSession } from '@/lib/auth'
import {
  getUserByEmail,
  createExpense,
  getCompanyById,
  determineApprovers,
  createApprovalRequest,
  getUserById,
} from "@/lib/db"

// Exchange rates (in production, use a real API like exchangerate-api.io)
const EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 149.5,
  CAD: 1.36,
  AUD: 1.52,
  INR: 83.12,
}

function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): number {
  if (fromCurrency === toCurrency) return amount

  // Convert to USD first, then to target currency
  const amountInUSD = amount / EXCHANGE_RATES[fromCurrency]
  return amountInUSD * EXCHANGE_RATES[toCurrency]
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const dbUser = await getUserByEmail(user.email)

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const body = await request.json()
    const { employeeId, companyId, description, amount, currencyCode, category, expenseDate, notes, receiptUrl } = body

    // Validate input
    if (!description || !amount || !currencyCode || !category || !expenseDate) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get company currency for conversion
    const company = await getCompanyById(companyId)
    const amountInCompanyCurrency = convertCurrency(amount, currencyCode, company.currency_code)

    // Create expense
    const expense = await createExpense({
      company_id: companyId,
      employee_id: employeeId,
      description,
      amount: amount.toString(),
      currency_code: currencyCode,
      amount_in_company_currency: amountInCompanyCurrency.toString(),
      category,
      expense_date: expenseDate,
      receipt_url: receiptUrl,
      notes,
    })

    const { requiresManager, requiresAdmin } = await determineApprovers(companyId, amountInCompanyCurrency, category)

    const employee = await getUserById(employeeId)
    let level = 1

    // Create manager approval request if needed
    if (requiresManager && employee.manager_id) {
      await createApprovalRequest({
        expense_id: expense.id,
        approver_id: employee.manager_id,
        approver_role: "manager",
        level: level++,
      })
    }

    // Create admin approval request if needed
    if (requiresAdmin) {
      // Get first admin user
      const admins = await sql`
        SELECT * FROM users 
        WHERE company_id = ${companyId} AND role = 'admin' AND is_active = true
        LIMIT 1
      `
      if (admins.rows.length > 0) {
        // Use admins.rows.length instead of admins.length
        await createApprovalRequest({
          expense_id: expense.id,
          approver_id: admins.rows[0].id, // Use admins.rows[0].id instead of admins[0].id
          approver_role: "admin",
          level: level++,
        })
      }
    }

    return NextResponse.json({ success: true, expense })
  } catch (error) {
    console.error("[v0] Error creating expense:", error)
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 })
  }
}
