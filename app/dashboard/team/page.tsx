import { redirect } from "next/navigation"
import Link from "next/link"
import { getSession } from "@/lib/auth"
import { getUserByEmail, getUsersByCompany } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { TeamMembersList } from "@/components/team-members-list"

export default async function TeamPage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  if (dbUser.role !== "admin") {
    redirect("/dashboard")
  }

  const teamMembers = await getUsersByCompany(dbUser.company_id)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Team</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {teamMembers.length} active member{teamMembers.length === 1 ? "" : "s"} and their roles.
          </p>
        </div>
        <Button asChild size="sm" className="gap-1.5">
          <Link href="/dashboard/team/add">
            <Plus className="size-4" />
            Add member
          </Link>
        </Button>
      </div>

      <div className="page-body mt-6">
        <TeamMembersList members={teamMembers} currentUserId={dbUser.id} />
      </div>
    </div>
  )
}
