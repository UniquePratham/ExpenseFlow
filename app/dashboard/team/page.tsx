import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail, getUsersByCompany } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { TeamMembersList } from "@/components/team-members-list"

export default async function TeamPage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  // Only admins can access this page
  if (dbUser.role !== "admin") {
    redirect("/dashboard")
  }

  const teamMembers = await getUsersByCompany(dbUser.company_id)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Management</h1>
          <p className="text-muted-foreground mt-2">Manage your team members and their roles</p>
        </div>
        <Link href="/dashboard/team/add">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Member
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            {teamMembers.length} active member{teamMembers.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TeamMembersList members={teamMembers} currentUserId={dbUser.id} />
        </CardContent>
      </Card>
    </div>
  )
}
