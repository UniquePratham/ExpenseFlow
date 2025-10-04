import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail, getUsersByCompany } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AddTeamMemberForm } from "@/components/add-team-member-form"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default async function AddTeamMemberPage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser || dbUser.role !== "admin") {
    redirect("/dashboard")
  }

  // Get all managers for the dropdown
  const teamMembers = await getUsersByCompany(dbUser.company_id)
  const managers = teamMembers.filter((m: any) => m.role === "manager" || m.role === "admin")

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <Link href="/dashboard/team">
          <Button variant="ghost" size="sm" className="gap-2 mb-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Team
          </Button>
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Add Team Member</h1>
        <p className="text-muted-foreground mt-2">Create a new employee or manager account</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Member Information</CardTitle>
          <CardDescription>Enter the details for the new team member</CardDescription>
        </CardHeader>
        <CardContent>
          <AddTeamMemberForm companyId={dbUser.company_id} managers={managers} />
        </CardContent>
      </Card>
    </div>
  )
}
