import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { getUserByEmail } from "@/lib/db"
import { OnboardingForm } from "@/components/onboarding-form"
import { Receipt } from "lucide-react"

export default async function OnboardingPage() {
  const user = await getSession()

  if (!user) {
    redirect("/")
  }

  const dbUser = await getUserByEmail(user.email)

  if (dbUser && dbUser.company_id) {
    redirect("/dashboard")
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
            <Receipt className="size-4" />
          </div>
          <span className="text-sm font-semibold">ExpenseFlow</span>
        </div>

        <div className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-sm py-10">
            <h1 className="text-2xl font-semibold tracking-tight">Set up your workspace</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              The company name, currency and country decide how every claim is reported.
            </p>

            <div className="mt-8">
              <OnboardingForm user={user} />
            </div>
          </div>
        </div>
      </div>

      <div className="hidden flex-col justify-between border-l bg-muted/40 p-10 lg:flex">
        <p className="max-w-[34ch] text-lg leading-snug text-foreground">
          Three things to set, then the workspace is ready for its first claim.
        </p>
        <ol className="grid gap-4 text-sm">
          {[
            ["Company", "The name that appears on every report"],
            ["Currency", "The currency claims are converted into"],
            ["Country", "Where the workspace operates"],
          ].map(([term, detail], index) => (
            <li key={term} className="border-t pt-3">
              <div className="text-xs text-muted-foreground">
                {String(index + 1).padStart(2, "0")} · {term}
              </div>
              <div className="mt-0.5">{detail}</div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
