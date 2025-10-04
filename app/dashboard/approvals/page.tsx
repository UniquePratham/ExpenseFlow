import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail, getPendingApprovalsForUser, getCompanyById } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ApprovalsList } from "@/components/approvals-list"

export default async function ApprovalsPage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  // Only managers and admins can access this page
  if (dbUser.role === "employee") {
    redirect("/dashboard")
  }

  const pendingApprovals = await getPendingApprovalsForUser(dbUser.id)
  const company = await getCompanyById(dbUser.company_id)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Approvals</h1>
        <p className="text-muted-foreground mt-2">Review and approve expense claims</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Approvals</CardTitle>
          <CardDescription>
            {pendingApprovals.length} expense{pendingApprovals.length !== 1 ? "s" : ""} awaiting your approval
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ApprovalsList approvals={pendingApprovals} currencyCode={company.currency_code} />
        </CardContent>
      </Card>
    </div>
  )
}
