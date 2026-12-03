import { redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/auth"
import { getUserByEmail, getApprovalRulesByCompany } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { ApprovalRulesList } from "@/components/approval-rules-list"

export default async function SettingsPage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser || dbUser.role !== "admin") {
    redirect("/dashboard")
  }

  const approvalRules = await getApprovalRulesByCompany(dbUser.company_id)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Approval rules</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Who approves a claim, based on its amount and category.
          </p>
        </div>
        <Button asChild size="sm" className="gap-1.5">
          <Link href="/dashboard/settings/rules/add">
            <Plus className="size-4" />
            Add rule
          </Link>
        </Button>
      </div>

      <div className="page-body mt-6">
        <ApprovalRulesList rules={approvalRules} />
      </div>
    </div>
  )
}
