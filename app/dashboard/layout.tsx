import type React from "react"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { getUserByEmail, getCompanyById } from "@/lib/db"
import { DashboardNav } from "@/components/dashboard-nav"

/**
 * The signed-in frame.
 *
 * The shell is exactly the viewport and nothing outside a page body scrolls.
 * `min-h-0` on every flex ancestor is what lets a page's own scroll area
 * engage instead of the whole document scrolling.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (!dbUser) {
    redirect("/onboarding")
  }

  const company = dbUser.company_id ? await getCompanyById(dbUser.company_id) : null

  return (
    <div className="h-dvh overflow-hidden bg-background">
      <DashboardNav
        user={dbUser}
        company={company ? { name: company.name, currency_code: company.currency_code } : undefined}
      />
      <main className="flex h-full min-h-0 flex-col overflow-hidden lg:pl-60">
        <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col overflow-hidden px-5 py-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
