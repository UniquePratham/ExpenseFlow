import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { SigninForm } from "@/components/signin-form"
import { ThemeToggle } from "@/components/theme-toggle"
import { Receipt } from "lucide-react"

export default async function SignInPage() {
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
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Use the email your workspace invited.
            </p>

            <div className="mt-8">
              <SigninForm />
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              No account yet?{" "}
              <Link href="/auth/signup" className="font-medium text-primary hover:underline">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* The statement column. Hidden on a phone, where it would only push the
          form down. The statement and the facts are one block, vertically
          centred: `justify-between` on two children pinned them to opposite
          edges and left a dead band between them. */}
      <div className="hidden flex-col justify-center border-l bg-muted/40 p-10 lg:flex">
        <div className="max-w-[38ch]">
          <p className="text-lg leading-snug text-foreground">
            A claim is read from the receipt, routed by your rules, and settled in the currency it
            was spent in.
          </p>
          <dl className="mt-10 grid gap-4 text-sm">
            {[
              ["Receipts", "Read by our own OCR, confirmed by you"],
              ["Routing", "By amount and category, with an admin fallback"],
              ["Currency", "Stored as spent, shown beside the company value"],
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
