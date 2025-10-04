import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AddApprovalRuleForm } from "@/components/add-approval-rule-form"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default async function AddApprovalRulePage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser || dbUser.role !== "admin") {
    redirect("/dashboard")
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <Link href="/dashboard/settings">
          <Button variant="ghost" size="sm" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Settings
          </Button>
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Add Approval Rule</h1>
        <p className="text-muted-foreground mt-2">Configure automatic expense routing</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rule Configuration</CardTitle>
          <CardDescription>Define conditions and approvers for this rule</CardDescription>
        </CardHeader>
        <CardContent>
          <AddApprovalRuleForm companyId={dbUser.company_id} />
        </CardContent>
      </Card>
    </div>
  )
}
