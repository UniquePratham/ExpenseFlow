import { neon } from "@neondatabase/serverless"

// If DATABASE_URL is not set (e.g. local dev or CI without secrets),
// avoid throwing at module import time. Instead, provide a noop `sql`
// function that returns an empty array. This prevents Next's build
// step from failing while allowing the app to run in a degraded mode.
let sql: any
if (process.env.DATABASE_URL) {
  sql = neon(process.env.DATABASE_URL)
} else {
  // A minimal stub that behaves like a query/tagged template and returns
  // an empty array. Call sites often do `const res = await sql`...`` and
  // then access `res[0]` or treat it as an array, so returning [] is safe.
  sql = async () => []
}

export { sql }

// --- Internal: ensure approval_requests table exists (dev safeguard) ---
let approvalRequestsEnsured = false
let approvalRequestsEnsuring: Promise<void> | null = null
let expenseColumnsEnsured = false
let expenseColumnsEnsuring: Promise<void> | null = null

// The approve/reject endpoints write `rejection_reason` on the expenses row, but
// the column was never created, so every approve and reject failed with
// "column rejection_reason of relation expenses does not exist" (42703). Add it
// on first use so a deployment works even before the migration is applied.
export async function ensureExpenseColumns() {
  if (expenseColumnsEnsured) return
  if (expenseColumnsEnsuring) return expenseColumnsEnsuring
  expenseColumnsEnsuring = (async () => {
    try {
      await sql`ALTER TABLE expenses ADD COLUMN IF NOT EXISTS rejection_reason TEXT`
      expenseColumnsEnsured = true
    } catch (err) {
      console.error("[ensureExpenseColumns] failed:", err)
    } finally {
      expenseColumnsEnsuring = null
    }
  })()
  return expenseColumnsEnsuring
}
async function ensureApprovalRequestsTable() {
  if (approvalRequestsEnsured) return
  if (approvalRequestsEnsuring) return approvalRequestsEnsuring
  approvalRequestsEnsuring = (async () => {
    try {
      // Probe table existence
      await sql`SELECT 1 FROM approval_requests LIMIT 1`
      // The routing columns were added after the table shipped. Add them
      // idempotently so an existing database can report which rule matched.
      try {
        await sql`ALTER TABLE approval_requests ADD COLUMN IF NOT EXISTS matched_rule_id UUID`
        await sql`ALTER TABLE approval_requests ADD COLUMN IF NOT EXISTS routing_fallback BOOLEAN NOT NULL DEFAULT false`
      } catch (_alterErr) {
        // A database that predates the columns and refuses the ALTER still
        // works; the UI simply cannot name the rule.
      }
      approvalRequestsEnsured = true
    } catch (_probeErr) {
      try {
        // Create table
        await sql`CREATE TABLE IF NOT EXISTS approval_requests (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
          approver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          approver_role VARCHAR(32) NOT NULL,
          level INTEGER NOT NULL DEFAULT 1,
          status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','cancelled')),
          approved_at TIMESTAMP WITH TIME ZONE,
          rejection_reason TEXT,
          matched_rule_id UUID,
          routing_fallback BOOLEAN NOT NULL DEFAULT false,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )`
        await sql`CREATE INDEX IF NOT EXISTS idx_approval_requests_expense_id ON approval_requests(expense_id)`
        await sql`CREATE INDEX IF NOT EXISTS idx_approval_requests_approver_id ON approval_requests(approver_id)`
        await sql`CREATE INDEX IF NOT EXISTS idx_approval_requests_status ON approval_requests(status)`
        approvalRequestsEnsured = true
        console.warn('[auto-migrate] Created missing approval_requests table on the fly. Run migration 012 in production.')
      } catch (createErr) {
        console.error('[auto-migrate] Failed to create approval_requests table:', createErr)
      }
    }
  })()
  try {
    await approvalRequestsEnsuring
  } finally {
    approvalRequestsEnsuring = null
  }
}
export { ensureApprovalRequestsTable }

// --- Internal: ensure approval_rules extended schema exists ---
let approvalRulesExtendedEnsured = false
async function ensureApprovalRulesExtended() {
  if (approvalRulesExtendedEnsured) return
  try {
    // Probe for new columns
    await sql`SELECT priority, min_amount, max_amount, category, requires_manager_approval, requires_admin_approval FROM approval_rules LIMIT 1`
    approvalRulesExtendedEnsured = true
  } catch (err) {
    try {
      await sql`
        ALTER TABLE approval_rules
          ADD COLUMN IF NOT EXISTS priority INTEGER NOT NULL DEFAULT 100,
          ADD COLUMN IF NOT EXISTS min_amount DECIMAL(10,2),
          ADD COLUMN IF NOT EXISTS max_amount DECIMAL(10,2),
          ADD COLUMN IF NOT EXISTS category VARCHAR(100),
          ADD COLUMN IF NOT EXISTS requires_manager_approval BOOLEAN,
          ADD COLUMN IF NOT EXISTS requires_admin_approval BOOLEAN;
      `
      await sql`
        UPDATE approval_rules
        SET requires_manager_approval = COALESCE(requires_manager_approval, COALESCE(is_manager_approver, true)),
            requires_admin_approval = COALESCE(requires_admin_approval, false)
        WHERE requires_manager_approval IS NULL OR requires_admin_approval IS NULL;
      `
      // Drop and recreate rule_type constraint (ignore failures)
      try { await sql`ALTER TABLE approval_rules DROP CONSTRAINT IF EXISTS approval_rules_rule_type_check`; } catch (_) { }
      await sql`ALTER TABLE approval_rules ADD CONSTRAINT approval_rules_rule_type_check CHECK (rule_type IN ('amount_based','category_based','combined','sequential','percentage','specific_approver','hybrid'))`;
      await sql`CREATE INDEX IF NOT EXISTS idx_approval_rules_priority ON approval_rules(priority)`;
      approvalRulesExtendedEnsured = true
      console.warn('[auto-migrate] Extended approval_rules schema (priority & rule variants). Run migration 013 in production.')
    } catch (alterErr) {
      console.error('[auto-migrate] Failed to extend approval_rules schema:', alterErr)
    }
  }
}
export { ensureApprovalRulesExtended }

// Helper function to get user by email
export async function getUserByEmail(email: string) {
  const result = await sql`
    SELECT * FROM users WHERE email = ${email} LIMIT 1
  `
  return result[0] || null
}

// Helper function to get company by ID
export async function getCompanyById(companyId: string) {
  const result = await sql`
    SELECT * FROM companies WHERE id = ${companyId} LIMIT 1
  `
  return result[0] || null
}

// Helper function to create company
export async function createCompany(data: {
  name: string
  currency_code: string
  country_code: string
}) {
  const result = await sql`
    INSERT INTO companies (name, currency_code, country_code)
    VALUES (${data.name}, ${data.currency_code}, ${data.country_code})
    RETURNING *
  `
  return result[0]
}

// Helper function to create user
export async function createUser(data: {
  company_id: string
  email: string
  name: string
  role: "admin" | "manager" | "employee"
  manager_id?: string
}) {
  const result = await sql`
    INSERT INTO users (company_id, email, name, role, manager_id)
    VALUES (${data.company_id}, ${data.email}, ${data.name}, ${data.role}, ${data.manager_id || null})
    RETURNING *
  `
  return result[0]
}

// Helper function to get users by company
export async function getUsersByCompany(companyId: string) {
  const result = await sql`
    SELECT * FROM users WHERE company_id = ${companyId} AND is_active = true
    ORDER BY created_at DESC
  `
  return result
}

// Helper function to update user
export async function updateUser(
  userId: string,
  data: {
    name?: string
    role?: "admin" | "manager" | "employee"
    manager_id?: string
    is_active?: boolean
    company_id?: string | null
  },
) {
  const updates: string[] = []
  const values: any[] = []
  let paramIndex = 1

  if (data.name !== undefined) {
    updates.push(`name = $${paramIndex++}`)
    values.push(data.name)
  }
  if (data.role !== undefined) {
    updates.push(`role = $${paramIndex++}`)
    values.push(data.role)
  }
  if (data.manager_id !== undefined) {
    updates.push(`manager_id = $${paramIndex++}`)
    values.push(data.manager_id)
  }
  if (data.is_active !== undefined) {
    updates.push(`is_active = $${paramIndex++}`)
    values.push(data.is_active)
  }
  if (data.company_id !== undefined) {
    updates.push(`company_id = $${paramIndex++}`)
    values.push(data.company_id)
  }

  if (updates.length === 0) return null

  values.push(userId)
  const query = `
    UPDATE users 
    SET ${updates.join(", ")}
    WHERE id = $${paramIndex}
    RETURNING *
  `

  const result = await sql(query, values)
  return result[0]
}

// Helper function to get expenses by employee
export async function getExpensesByEmployee(employeeId: string) {
  const expenses = await sql`
    SELECT e.*, c.name AS category
    FROM expenses e
    LEFT JOIN expense_categories c ON c.id = e.category_id
    WHERE e.employee_id = ${employeeId}
    ORDER BY e.created_at DESC
  `
  return expenses
}

// Helper function to create expense
export async function createExpense(data: {
  company_id: string
  employee_id: string
  title?: string
  description: string
  amount: string
  currency_code: string
  amount_in_company_currency: string
  category_id: string
  expense_date: string
  receipt_url?: string | null
}) {
  // `title` is NOT NULL in the schema. The submit form only collects a
  // description, so derive a short title from it when none is supplied.
  const title =
    (data.title && data.title.trim()) ||
    data.description.trim().split(/[.\n]/)[0].slice(0, 120) ||
    "Expense claim"

  const result = await sql`
    INSERT INTO expenses (
      company_id, employee_id, title, description, amount, currency_code,
      amount_in_company_currency, category_id, expense_date, receipt_url
    )
    VALUES (
      ${data.company_id}, ${data.employee_id}, ${title}, ${data.description}, ${data.amount},
      ${data.currency_code}, ${data.amount_in_company_currency}, ${data.category_id},
      ${data.expense_date}, ${data.receipt_url || null}
    )
    RETURNING *
  `
  return result[0]
}

// Helper function to get approval rules by company
export async function getApprovalRulesByCompany(companyId: string) {
  await ensureApprovalRulesExtended()
  try {
    const result = await sql`
      SELECT * FROM approval_rules 
      WHERE company_id = ${companyId} AND is_active = true
      ORDER BY priority ASC, created_at DESC
    `
    return result
  } catch (e) {
    console.error('[getApprovalRulesByCompany] failed:', e)
    return []
  }
}

// Helper function to create approval rule
export async function createApprovalRule(data: {
  company_id: string
  rule_type: string
  min_amount?: number | null
  max_amount?: number | null
  category?: string | null
  requires_manager_approval: boolean
  requires_admin_approval: boolean
  priority: number
  name?: string | null
}) {
  await ensureApprovalRulesExtended()

  // `approval_rules.name` is NOT NULL, and the insert never supplied it, so
  // every rule creation failed with a 23502 and the API returned
  // `{ success: true, rule: null }` — a silent failure the UI reported as
  // success. Derive a readable name from the rule's own conditions.
  const derivedName =
    (data.name && data.name.trim()) ||
    [
      data.category ? data.category.replace(/_/g, " ") : "All categories",
      data.min_amount != null || data.max_amount != null
        ? `${data.min_amount ?? 0} to ${data.max_amount ?? "unlimited"}`
        : "any amount",
    ].join(" · ")

  try {
    const result = await sql`
      INSERT INTO approval_rules (
        company_id, name, rule_type, min_amount, max_amount, category,
        requires_manager_approval, requires_admin_approval, priority
      )
      VALUES (
        ${data.company_id}, ${derivedName}, ${data.rule_type},
        ${data.min_amount ?? null}, ${data.max_amount ?? null}, ${data.category || null},
        ${data.requires_manager_approval}, ${data.requires_admin_approval}, ${data.priority}
      )
      RETURNING *
    `
    return result[0]
  } catch (e) {
    console.error('[createApprovalRule] failed:', e)
    return null
  }
}

// Helper function to delete approval rule
export async function deleteApprovalRule(ruleId: string) {
  await sql`
    DELETE FROM approval_rules WHERE id = ${ruleId}
  `
}

// Helper function to determine approvers for an expense
export interface RoutingDecision {
  requiresManager: boolean
  requiresAdmin: boolean
  /** The rule that matched, or null when nothing did. */
  matchedRule: {
    id: string
    rule_type: string
    min_amount: string | null
    max_amount: string | null
    category: string | null
    priority: number
  } | null
  /** True when no rule matched and the default routing was applied. */
  usedFallback: boolean
}

export async function determineApprovers(
  companyId: string,
  amount: number,
  category: string,
): Promise<RoutingDecision> {
  const rules = await sql`
    SELECT * FROM approval_rules 
    WHERE company_id = ${companyId} AND is_active = true
    ORDER BY priority ASC
  `

  let requiresManager = false
  let requiresAdmin = false
  let matchedRule: RoutingDecision["matchedRule"] = null

  for (const rule of rules) {
    let matches = false

    switch (rule.rule_type) {
      case "amount_based":
        const minAmount = rule.min_amount ? Number.parseFloat(rule.min_amount) : 0
        const maxAmount = rule.max_amount ? Number.parseFloat(rule.max_amount) : Number.POSITIVE_INFINITY
        matches = amount >= minAmount && amount <= maxAmount
        break

      case "category_based":
        matches = !rule.category || rule.category === category
        break

      case "combined":
        const minAmountCombined = rule.min_amount ? Number.parseFloat(rule.min_amount) : 0
        const maxAmountCombined = rule.max_amount ? Number.parseFloat(rule.max_amount) : Number.POSITIVE_INFINITY
        const amountMatches = amount >= minAmountCombined && amount <= maxAmountCombined
        const categoryMatches = !rule.category || rule.category === category
        matches = amountMatches && categoryMatches
        break
    }

    if (matches) {
      requiresManager = requiresManager || rule.requires_manager_approval
      requiresAdmin = requiresAdmin || rule.requires_admin_approval
      matchedRule = {
        id: rule.id,
        rule_type: rule.rule_type,
        min_amount: rule.min_amount ?? null,
        max_amount: rule.max_amount ?? null,
        category: rule.category ?? null,
        priority: rule.priority ?? 0,
      }
      break // Use first matching rule
    }
  }

  // Default: require manager approval if no rules match. This is the admin
  // fallback the product promises, and it is reported as such rather than
  // presented as a rule match.
  const usedFallback = matchedRule === null
  if (!requiresManager && !requiresAdmin) {
    requiresManager = true
  }

  return { requiresManager, requiresAdmin, matchedRule, usedFallback }
}

// Helper function to create approval request
export async function createApprovalRequest(data: {
  expense_id: string
  approver_id: string
  approver_role: string
  level: number
  matched_rule_id?: string | null
  routing_fallback?: boolean
}) {
  await ensureApprovalRequestsTable()
  try {
    const result = await sql`
      INSERT INTO approval_requests (
        expense_id, approver_id, approver_role, level, matched_rule_id, routing_fallback
      )
      VALUES (
        ${data.expense_id}, ${data.approver_id}, ${data.approver_role}, ${data.level},
        ${data.matched_rule_id ?? null}, ${data.routing_fallback ?? false}
      )
      RETURNING *
    `
    return result[0]
  } catch (e) {
    console.error('[createApprovalRequest] failed:', e)
    return null
  }
}

// Helper function to get pending approvals for a user
export async function getPendingApprovalsForUser(userId: string) {
  await ensureApprovalRequestsTable()
  try {
    const result = await sql`
      SELECT 
        ar.id,
        ar.expense_id,
        ar.approver_role,
        ar.level,
        e.description,
        e.amount,
        e.currency_code,
        e.amount_in_company_currency,
        ec.name as category,
        e.expense_date,
        e.receipt_url,
        e.created_at,
        u.name as employee_name,
        u.email as employee_email,
        ar.matched_rule_id,
        ar.routing_fallback,
        r.rule_type as matched_rule_type,
        r.min_amount as matched_rule_min,
        r.max_amount as matched_rule_max,
        r.category as matched_rule_category,
        r.priority as matched_rule_priority
      FROM approval_requests ar
      JOIN expenses e ON ar.expense_id = e.id
      JOIN users u ON e.employee_id = u.id
      LEFT JOIN expense_categories ec ON e.category_id = ec.id
      LEFT JOIN approval_rules r ON ar.matched_rule_id = r.id
      WHERE ar.approver_id = ${userId} 
      AND ar.status = 'pending'
      AND e.status = 'pending'
      ORDER BY e.created_at DESC
    `
    return result
  } catch (e) {
    if ((e as any)?.code === '42P01') {
      // table still missing / creation failed – degrade gracefully
      return []
    }
    console.error('[getPendingApprovalsForUser] failed:', e)
    return []
  }
}

// Helper function to update approval request
export async function updateApprovalRequest(
  requestId: string,
  data: {
    status: string
    approved_at?: string
    rejection_reason?: string
  },
) {
  await ensureApprovalRequestsTable()
  try {
    const result = await sql`
      UPDATE approval_requests
      SET 
        status = ${data.status},
        approved_at = ${data.approved_at || null},
        rejection_reason = ${data.rejection_reason || null}
      WHERE id = ${requestId}
      RETURNING *
    `
    return result[0]
  } catch (e) {
    console.error('[updateApprovalRequest] failed:', e)
    return null
  }
}

// Helper function to update expense status
export async function updateExpenseStatus(
  expenseId: string,
  data: {
    status: string
    rejection_reason?: string
  },
) {
  const result = await sql`
    UPDATE expenses
    SET 
      status = ${data.status},
      rejection_reason = ${data.rejection_reason || null}
    WHERE id = ${expenseId}
    RETURNING *
  `
  return result[0]
}

// Helper function to get expense by ID
export async function getExpenseById(expenseId: string) {
  const result = await sql`
    SELECT * FROM expenses WHERE id = ${expenseId} LIMIT 1
  `
  return result[0] || null
}

// Helper function to get user by ID
export async function getUserById(userId: string) {
  const result = await sql`
    SELECT * FROM users WHERE id = ${userId} LIMIT 1
  `
  return result[0] || null
}

// Helper function to get expense categories by company
export async function getExpenseCategoriesByCompany(companyId: string) {
  const result = await sql`
    SELECT * FROM expense_categories 
    WHERE company_id = ${companyId} AND is_active = true
    ORDER BY name ASC
  `
  return result
}
