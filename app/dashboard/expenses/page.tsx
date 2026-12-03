import { redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/auth"
import { getUserByEmail, getExpensesByEmployee, getCompanyById } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { ExpensesList } from "@/components/expenses-list"

export default async function ExpensesPage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  const company = await getCompanyById(dbUser.company_id)
  const expenses = await getExpensesByEmployee(dbUser.id)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Expenses</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Submit a claim and follow it through approval.
          </p>
        </div>
        <Button asChild size="sm" className="gap-1.5">
          <Link href="/dashboard/expenses/submit">
            <Plus className="size-4" />
            Submit expense
          </Link>
        </Button>
      </div>

      <div className="page-body mt-6">
        <ExpensesList expenses={expenses} currencyCode={company.currency_code} />
      </div>
    </div>
  )
}
