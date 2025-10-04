import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import { getUserByEmail } from "@/lib/db"
import { OnboardingForm } from "@/components/onboarding-form"

// Enhanced onboarding page with marketing + form split

export default async function OnboardingPage() {
  const user = await getSession()

  if (!user) {
    redirect("/auth/signin")
  }

  const dbUser = await getUserByEmail(user.email)

  // Only redirect if user already has a company attached
  if (dbUser && dbUser.company_id) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-2 items-start">
          {/* Marketing / Value Prop Section */}
          <div className="space-y-8 relative">
            <div className="absolute -top-6 -left-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
            <div className="inline-flex items-center gap-2 mb-4 relative">
              <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center shadow-lg ring-4 ring-primary/20">
                <span className="text-primary-foreground font-bold text-2xl">E</span>
              </div>
              <span className="font-bold text-3xl tracking-tight">ExpenseFlow</span>
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Set up your <span className="text-primary">company workspace</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-prose">
              You’re one minute away from automated approvals, real‑time visibility and painless expense reporting.
            </p>

            <ul className="space-y-4 text-sm">
              <li className="flex gap-3">
                <span className="h-6 w-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-semibold">1</span>
                <div>
                  <p className="font-medium">Create your company</p>
                  <p className="text-muted-foreground">Define base currency and location for consistent reporting.</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="h-6 w-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-semibold">2</span>
                <div>
                  <p className="font-medium">Invite your team</p>
                  <p className="text-muted-foreground">Add managers and employees to start tracking spend.</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="h-6 w-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-semibold">3</span>
                <div>
                  <p className="font-medium">Configure approvals</p>
                  <p className="text-muted-foreground">Multi‑level rules keep you compliant automatically.</p>
                </div>
              </li>
            </ul>

            <div className="pt-4">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Secure • Server-side encrypted sessions
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="relative">
            <div className="absolute -inset-2 rounded-2xl bg-gradient-to-tr from-primary/20 via-primary/5 to-transparent blur-xl" />
            <div className="relative">
              <OnboardingForm user={user} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
