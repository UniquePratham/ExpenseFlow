import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { SignupForm } from "@/components/signup-form"
import { ThemeToggle } from "@/components/theme-toggle"
import { Receipt } from "lucide-react"

export default async function SignUpPage() {
  const user = await getSession()

  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <Receipt className="size-4" />
            </div>
            <span className="text-sm font-semibold">ExpenseFlow</span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-sm py-10">
            <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              You will set up your workspace on the next step.
            </p>

            <div className="mt-8">
              <SignupForm />
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/auth/signin" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="hidden flex-col justify-center border-l bg-muted/40 p-10 lg:flex">
        <div className="max-w-[38ch]">
          <p className="text-lg leading-snug text-foreground">
            One workspace, one set of approval rules, and every claim accounted for.
          </p>
          <dl className="mt-10 grid gap-4 text-sm">
            {[
              ["Set up once", "Company, currency and country, then invite the team"],
              ["Rules, not guesswork", "Each claim names the approver it went to"],
              ["Nothing hidden", "A rejected claim carries the reason it was rejected"],
            ].map(([term, detail]) => (
              <div key={term} className="border-t pt-3">
                <dt className="text-xs text-muted-foreground">{term}</dt>
                <dd className="mt-0.5">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
