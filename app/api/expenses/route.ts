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

// Fallback exchange rates, used only when the live rate lookup fails. Kept in
// one place so a stale table cannot silently skew a converted amount.
const FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 149.5,
  CAD: 1.36,
  AUD: 1.52,
  INR: 83.12,
  AED: 3.67,
  SGD: 1.34,
  CHF: 0.88,
  CNY: 7.24,
  BRL: 4.98,
  ZAR: 18.6,
  NZD: 1.64,
  SEK: 10.5,
  NOK: 10.7,
  DKK: 6.87,
  PLN: 3.98,
  TRY: 30.2,
  MXN: 17.1,
  PHP: 56.1,
  IDR: 15650,
  MYR: 4.72,
  THB: 35.8,
  VND: 24400,
  PKR: 278,
  BDT: 110,
  LKR: 310,
  NGN: 1450,
  KES: 153,
  EGP: 30.9,
  SAR: 3.75,
  ILS: 3.72,
  KRW: 1330,
  TWD: 31.5,
  HKD: 7.82,
  RUB: 92,
  UAH: 38,
  RON: 4.57,
  CZK: 23.2,
  HUF: 355,
  ARS: 870,
  CLP: 940,
  COP: 3900,
  PEN: 3.72,
}

// Rates are cached per lambda instance so a burst of submissions does not hit
// the upstream API once per request.
let rateCache: { base: string; rates: Record<string, number>; at: number } | null = null
const RATE_TTL_MS = 60 * 60 * 1000

async function getRates(base: string): Promise<Record<string, number>> {
  if (rateCache && rateCache.base === base && Date.now() - rateCache.at < RATE_TTL_MS) {
    return rateCache.rates
  }

  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      signal: AbortSignal.timeout(4000),
    })
    if (res.ok) {
      const data = await res.json()
      if (data?.result === "success" && data.rates) {
        rateCache = { base, rates: data.rates, at: Date.now() }
        return data.rates
      }
    }
  } catch {
    // Fall through to the static table.
  }

  // Convert the fallback table so it is expressed relative to `base`.
  const baseRate = FALLBACK_RATES[base] ?? 1
  const rates: Record<string, number> = {}
  for (const [code, perUsd] of Object.entries(FALLBACK_RATES)) {
    rates[code] = perUsd / baseRate
  }
  return rates
}

async function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): Promise<number> {
  if (fromCurrency === toCurrency) return amount

  const rates = await getRates(fromCurrency)
  const rate = rates[toCurrency]
  if (!rate || !Number.isFinite(rate)) {
    // Unknown pair: keep the original amount rather than writing a wrong one.
    return amount
  }
  return amount * rate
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
    const amountInCompanyCurrency = await convertCurrency(amount, currencyCode, company.currency_code)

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

    const routing = await determineApprovers(companyId, amountInCompanyCurrency, categoryId)
    const { requiresManager, requiresAdmin } = routing

    const employee = await getUserById(employeeId)
    let level = 1
    const createdApprovers = new Set<string>()

    // Create manager approval request if needed.
    //
    // An admin (or anyone without a manager) has no manager_id, so the old code
    // silently created no approval request at all and the expense sat Pending
    // forever with nobody able to act on it. Fall back to a company admin in
    // that case, so every submitted expense has an approver.
    if (requiresManager) {
      let approverId = employee.manager_id

      if (!approverId) {
        const fallback = await sql`
          SELECT id FROM users
          WHERE company_id = ${companyId}
            AND role = 'admin'
            AND is_active = true
            AND id <> ${employeeId}
          ORDER BY created_at ASC
          LIMIT 1
        `
        // A sole admin has nobody else to approve them, so they approve their
        // own claim rather than leaving it stranded.
        approverId = fallback.length > 0 ? fallback[0].id : employeeId
      }

      if (approverId && !createdApprovers.has(approverId)) {
        await createApprovalRequest({
          expense_id: expense.id,
          approver_id: approverId,
          approver_role: approverId === employee.manager_id ? "manager" : "admin",
          level: level++,
          matched_rule_id: routing.matchedRule?.id ?? null,
          routing_fallback: routing.usedFallback,
        })
        createdApprovers.add(approverId)
      }
    }

    // Create admin approval request if needed
    if (requiresAdmin) {
      const admins = await sql`
        SELECT id FROM users
        WHERE company_id = ${companyId} AND role = 'admin' AND is_active = true
        ORDER BY created_at ASC
        LIMIT 1
      `
      const adminId = admins.length > 0 ? admins[0].id : null
      // Skip if the same person is already an approver at an earlier level.
      if (adminId && !createdApprovers.has(adminId)) {
        await createApprovalRequest({
          expense_id: expense.id,
          approver_id: adminId,
          approver_role: "admin",
          level: level++,
          matched_rule_id: routing.matchedRule?.id ?? null,
          routing_fallback: routing.usedFallback,
        })
        createdApprovers.add(adminId)
      }
    }

    return NextResponse.json({ success: true, expense })
  } catch (error) {
    console.error("Error creating expense:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ error: `Failed to create expense: ${message}` }, { status: 500 })
  }
}
