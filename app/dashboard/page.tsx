import { redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/auth"
import { getUserByEmail, getCompanyById, sql } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Plus, ArrowRight } from "lucide-react"
import { CashFlowChart } from "@/components/cash-flow-chart"
import { StatusMark } from "@/components/status-mark"

/**
 * The overview.
 *
 * It answers three questions in order: what is the state of the book, how has
 * it moved, and what needs attention. Figures live in one ruled tally and one
 * list — never a grid of stat tiles.
 */
export default async function DashboardPage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser || !dbUser.company_id) {
    redirect("/onboarding")
  }

  const company = await getCompanyById(dbUser.company_id)

  if (!company) {
    redirect("/onboarding")
  }

  const isEmployee = dbUser.role === "employee"

  const statsRows = await sql`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
      COUNT(*) FILTER (WHERE status = 'approved')::int AS approved,
      COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected,
      COALESCE(SUM(amount_in_company_currency) FILTER (WHERE status = 'approved'), 0) AS approved_amount,
      COALESCE(SUM(amount_in_company_currency) FILTER (WHERE status = 'pending'), 0) AS pending_amount
    FROM expenses
    WHERE company_id = ${dbUser.company_id}
    ${isEmployee ? sql`AND employee_id = ${dbUser.id}` : sql``}
  `

  const stats = statsRows[0] ?? {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    approved_amount: 0,
    pending_amount: 0,
  }

  const monthly = await sql`
    SELECT
      to_char(date_trunc('month', expense_date), 'Mon') AS label,
      date_trunc('month', expense_date) AS bucket,
      COALESCE(SUM(amount_in_company_currency) FILTER (WHERE status = 'approved'), 0) AS approved,
      COALESCE(SUM(amount_in_company_currency) FILTER (WHERE status = 'pending'), 0) AS pending
    FROM expenses
    WHERE company_id = ${dbUser.company_id}
      AND expense_date >= date_trunc('month', CURRENT_DATE) - interval '5 months'
      ${isEmployee ? sql`AND employee_id = ${dbUser.id}` : sql``}
    GROUP BY bucket, label
    ORDER BY bucket
  `

  const recent = await sql`
    SELECT e.id, e.description, e.amount, e.currency_code, e.status, e.expense_date,
           c.name AS category, u.name AS employee
    FROM expenses e
    LEFT JOIN expense_categories c ON c.id = e.category_id
    LEFT JOIN users u ON u.id = e.employee_id
    WHERE e.company_id = ${dbUser.company_id}
      ${isEmployee ? sql`AND e.employee_id = ${dbUser.id}` : sql``}
    ORDER BY e.created_at DESC
    LIMIT 6
  `

  const currency = company.currency_code
  const money = (value: unknown) =>
    Number.parseFloat(String(value ?? 0)).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const series = (monthly as Array<{ label: string; approved: string; pending: string }>).map(
    (row) => ({
      label: row.label,
      approved: Number.parseFloat(String(row.approved ?? 0)),
      pending: Number.parseFloat(String(row.pending ?? 0)),
    }),
  )

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isEmployee
              ? "Your claims and where they stand."
              : `${company.name} · every claim in the workspace.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/expenses">All expenses</Link>
          </Button>
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/dashboard/expenses/submit">
              <Plus className="size-4" />
              Submit
            </Link>
          </Button>
        </div>
      </div>

      <div className="page-body mt-6">
        <div className="tally">
          <div className="tally-item">
            <span className="tally-label">Claims</span>
            <span className="tally-value">{stats.total}</span>
          </div>
          <div className="tally-item">
            <span className="tally-label">Awaiting approval</span>
            <span className="tally-value text-warning">{stats.pending}</span>
          </div>
          <div className="tally-item">
            <span className="tally-label">Approved</span>
            <span className="tally-value text-positive">{stats.approved}</span>
          </div>
          <div className="tally-item">
            <span className="tally-label">Rejected</span>
            <span className="tally-value text-negative">{stats.rejected}</span>
          </div>
          <div className="tally-item">
            <span className="tally-label">Approved value</span>
            <span className="tally-value money">
              <span className="money-unit">{currency} </span>
              {money(stats.approved_amount)}
            </span>
          </div>
          <div className="tally-item">
            <span className="tally-label">Pending value</span>
            <span className="tally-value money text-warning">
              <span className="money-unit">{currency} </span>
              {money(stats.pending_amount)}
            </span>
          </div>
        </div>

        <section className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2>Last six months</h2>
            <span className="text-xs text-muted-foreground">Approved and pending, by month</span>
          </div>
          <div className="mt-4 rounded-lg border bg-card p-4">
            <CashFlowChart data={series} currency={currency} />
          </div>
        </section>

        <section className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2>Recent activity</h2>
            <Link
              href="/dashboard/expenses"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              View all
              <ArrowRight className="size-3" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed px-6 py-12 text-center">
              <p className="text-sm font-medium">No claims yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Submit your first expense and it will appear here.
              </p>
              <Button asChild size="sm" className="mt-4 gap-1.5">
                <Link href="/dashboard/expenses/submit">
                  <Plus className="size-4" />
                  Submit an expense
                </Link>
              </Button>
            </div>
          ) : (
            <div className="rows mt-2">
              <div className="row row-head grid-cols-[1.6fr_1fr_0.9fr_0.9fr]">
                <span>Description</span>
                <span>Category</span>
                <span>Date</span>
                <span className="text-right">Amount</span>
              </div>
              {(recent as Array<Record<string, string>>).map((row) => (
                <div key={row.id} className="row grid-cols-[1.6fr_1fr_0.9fr_0.9fr]">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{row.description}</div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <StatusMark status={row.status} />
                      {!isEmployee && row.employee ? (
                        <span className="truncate text-xs text-muted-foreground">
                          {row.employee}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <span className="truncate text-sm capitalize text-muted-foreground">
                    {(row.category || "uncategorised").replace(/_/g, " ")}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {new Date(row.expense_date).toLocaleDateString(undefined, {
                      day: "2-digit",
                      month: "short",
                    })}
                  </span>
                  <span className="money text-right text-sm font-medium">
                    <span className="money-unit">{row.currency_code} </span>
                    {money(row.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
