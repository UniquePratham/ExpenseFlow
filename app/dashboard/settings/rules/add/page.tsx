import { redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/auth"
import { getUserByEmail } from "@/lib/db"
import { AddApprovalRuleForm } from "@/components/add-approval-rule-form"
import { ArrowLeft } from "lucide-react"

export default async function AddApprovalRulePage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser || dbUser.role !== "admin") {
    redirect("/dashboard")
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <Link
            href="/dashboard/settings"
            className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to rules
          </Link>
          <h1>Add an approval rule</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Rules are checked in priority order. The first match decides the approvers.
          </p>
        </div>
      </div>

      <div className="page-body mt-6">
        <div className="max-w-2xl">
          <AddApprovalRuleForm companyId={dbUser.company_id} />
        </div>
      </div>
    </div>
  )
}
