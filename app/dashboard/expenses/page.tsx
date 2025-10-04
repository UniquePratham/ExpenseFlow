import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail, getExpensesByEmployee, getCompanyById } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { ExpensesList } from "@/components/expenses-list"

export default async function ExpensesPage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  const company = await getCompanyById(dbUser.company_id)
  const expenses = await getExpensesByEmployee(dbUser.id)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Expenses</h1>
          <p className="text-muted-foreground mt-2">Submit and track your expense claims</p>
        </div>
        <Link href="/dashboard/expenses/submit">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Submit Expense
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expense History</CardTitle>
          <CardDescription>
            {expenses.length} expense{expenses.length !== 1 ? "s" : ""} submitted
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ExpensesList expenses={expenses} currencyCode={company.currency_code} />
        </CardContent>
      </Card>
    </div>
  )
}
