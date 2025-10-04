import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail, getCompanyById } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SubmitExpenseForm } from "@/components/submit-expense-form"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default async function SubmitExpensePage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  const company = await getCompanyById(dbUser.company_id)

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <Link href="/dashboard/expenses">
          <Button variant="ghost" size="sm" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Expenses
          </Button>
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Submit Expense</h1>
        <p className="text-muted-foreground mt-2">Upload a receipt and fill in the details</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expense Information</CardTitle>
          <CardDescription>Provide details about your expense claim</CardDescription>
        </CardHeader>
        <CardContent>
          <SubmitExpenseForm
            employeeId={dbUser.id}
            companyId={dbUser.company_id}
            companyCurrency={company.currency_code}
          />
        </CardContent>
      </Card>
    </div>
  )
}
