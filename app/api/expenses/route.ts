import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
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


// The form sends a category slug; the database stores a UUID. Map the slug to
// the company's category row, creating it if the company predates the seed.
const CATEGORY_NAMES: Record<string, string> = {
  travel: "Travel",
  meals: "Meals & Entertainment",
  office_supplies: "Office Supplies",
  software: "Software & Subscriptions",
  equipment: "Equipment",
  training: "Training & Education",
  other: "Other",
}

async function resolveCategoryId(companyId: string, slug: string): Promise<string> {
  // Already a UUID? Use it as-is.
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug)) {
    return slug
  }

  const name = CATEGORY_NAMES[slug] || "Other"

  const existing = await sql`
    SELECT id FROM expense_categories
    WHERE company_id = ${companyId} AND name = ${name}
    LIMIT 1
  `
  if (existing.length > 0) return existing[0].id

  const created = await sql`
    INSERT INTO expense_categories (company_id, name)
    VALUES (${companyId}, ${name})
    ON CONFLICT (company_id, name) DO UPDATE SET name = EXCLUDED.name
    RETURNING id
  `
  return created[0].id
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

    // The form sends a category slug ("travel"); the database stores a
    // category UUID. Resolve the slug to the company's category row,
    // creating it if the company predates the default seed.
    const categoryId = await resolveCategoryId(companyId, category)

    // Create expense
    const expense = await createExpense({
      company_id: companyId,
      employee_id: employeeId,
      description,
      amount: amount.toString(),
      currency_code: currencyCode,
      amount_in_company_currency: amountInCompanyCurrency.toString(),
      category_id: categoryId,
      expense_date: expenseDate,
      receipt_url: receiptUrl,
    })

    const { requiresManager, requiresAdmin } = await determineApprovers(companyId, amountInCompanyCurrency, categoryId)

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
      if (admins.length > 0) {
        // neon returns rows directly, not wrapped in .rows
        await createApprovalRequest({
          expense_id: expense.id,
          approver_id: admins[0].id,
          approver_role: "admin",
          level: level++,
        })
      }
    }

    return NextResponse.json({ success: true, expense })
  } catch (error) {
    console.error("Error creating expense:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: `Failed to create expense: ${message}` }, { status: 500 })
  }
}
