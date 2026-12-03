import { redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/auth"
import { getUserByEmail, getUsersByCompany } from "@/lib/db"
import { AddTeamMemberForm } from "@/components/add-team-member-form"
import { ArrowLeft } from "lucide-react"

export default async function AddTeamMemberPage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser || dbUser.role !== "admin") {
    redirect("/dashboard")
  }

  const teamMembers = await getUsersByCompany(dbUser.company_id)
  const managers = teamMembers.filter((m: any) => m.role === "manager" || m.role === "admin")

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <Link
            href="/dashboard/team"
            className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to team
          </Link>
          <h1>Add a team member</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            They can submit claims as soon as the account exists.
          </p>
        </div>
      </div>

      <div className="page-body mt-6">
        <div className="max-w-2xl">
          <AddTeamMemberForm companyId={dbUser.company_id} managers={managers} />
        </div>
      </div>
    </div>
  )
}
