import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { getUserByEmail, getPendingApprovalsForUser, getCompanyById } from "@/lib/db"
import { ApprovalsList } from "@/components/approvals-list"

export default async function ApprovalsPage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  if (dbUser.role === "employee") {
    redirect("/dashboard")
  }

  const pendingApprovals = await getPendingApprovalsForUser(dbUser.id)
  const company = await getCompanyById(dbUser.company_id)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Approvals</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {pendingApprovals.length === 0
              ? "Nothing is waiting on you."
              : `${pendingApprovals.length} claim${pendingApprovals.length === 1 ? "" : "s"} awaiting your decision.`}
          </p>
        </div>
      </div>

      <div className="page-body mt-6">
        <ApprovalsList approvals={pendingApprovals} currencyCode={company.currency_code} />
      </div>
    </div>
  )
}
