import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail, getCompanyById } from "@/lib/db"
import { sql } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Receipt, CheckCircle, Clock, XCircle, Users } from "lucide-react"

export default async function DashboardPage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  // If user record missing OR no company assigned yet, send to onboarding
  if (!dbUser || !dbUser.company_id) {
    redirect("/onboarding")
  }

  const company = await getCompanyById(dbUser.company_id)

  // Defensive: if company lookup failed, force onboarding to repair state
  if (!company) {
    redirect("/onboarding")
  }

  // Get expense statistics
  const expenseStats = await sql`
    SELECT 
      COUNT(*) as total_expenses,
      COUNT(*) FILTER (WHERE status = 'pending') as pending_expenses,
      COUNT(*) FILTER (WHERE status = 'approved') as approved_expenses,
      COUNT(*) FILTER (WHERE status = 'rejected') as rejected_expenses,
      COALESCE(SUM(amount_in_company_currency) FILTER (WHERE status = 'approved'), 0) as total_approved_amount
    FROM expenses
    WHERE company_id = ${dbUser.company_id}
    ${dbUser.role === "employee" ? sql`AND employee_id = ${dbUser.id}` : sql``}
  `

  const stats = expenseStats[0]

  // Get team size for admins
  let teamSize = 0
  if (dbUser.role === "admin") {
    const teamResult = await sql`
      SELECT COUNT(*) as count FROM users WHERE company_id = ${dbUser.company_id} AND is_active = true
    `
    teamSize = Number.parseInt(teamResult[0].count)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome back, {dbUser.name}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_expenses}</div>
            <p className="text-xs text-muted-foreground mt-1">All time submissions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending_expenses}</div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approved_expenses}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {company.currency_code} {Number.parseFloat(stats.total_approved_amount).toFixed(2)}
            </p>
          </CardContent>
        </Card>

        {dbUser.role === "admin" ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Team Size</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teamSize}</div>
              <p className="text-xs text-muted-foreground mt-1">Active members</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rejected_expenses}</div>
              <p className="text-xs text-muted-foreground mt-1">Declined claims</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Company Info */}
      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
          <CardDescription>Your organization details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Company Name</span>
            <span className="text-sm font-medium">{company.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Default Currency</span>
            <span className="text-sm font-medium">{company.currency_code}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Country</span>
            <span className="text-sm font-medium">{company.country_code}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
