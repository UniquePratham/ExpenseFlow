import { redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/auth"
import { getUserByEmail, getCompanyById } from "@/lib/db"
import { SubmitExpenseForm } from "@/components/submit-expense-form"
import { ArrowLeft } from "lucide-react"

export default async function SubmitExpensePage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  const company = await getCompanyById(dbUser.company_id)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <Link
            href="/dashboard/expenses"
            className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to expenses
          </Link>
          <h1>Submit an expense</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Attach a receipt and the details will be read from it.
          </p>
        </div>
      </div>

      <div className="page-body mt-6">
        <div className="max-w-2xl rounded-lg border bg-card p-5">
          <SubmitExpenseForm
            employeeId={dbUser.id}
            companyId={dbUser.company_id}
            companyCurrency={company.currency_code}
          />
        </div>
      </div>
    </div>
  )
}
