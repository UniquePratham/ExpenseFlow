import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail, getApprovalRulesByCompany } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { ApprovalRulesList } from "@/components/approval-rules-list"

export default async function SettingsPage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser || dbUser.role !== "admin") {
    redirect("/dashboard")
  }

  const approvalRules = await getApprovalRulesByCompany(dbUser.company_id)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Configure approval rules and company settings</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Approval Rules</CardTitle>
            <CardDescription>Define who approves expenses based on amount and category</CardDescription>
          </div>
          <Link href="/dashboard/settings/rules/add">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Rule
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <ApprovalRulesList rules={approvalRules} />
        </CardContent>
      </Card>
    </div>
  )
}
