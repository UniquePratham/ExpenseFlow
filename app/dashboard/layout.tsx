import type React from "react"
import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail } from "@/lib/db"
import { DashboardNav } from "@/components/dashboard-nav"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardNav user={dbUser} />
      <main className="lg:pl-64">
        <div className="container mx-auto px-4 py-8">{children}</div>
      </main>
    </div>
  )
}
