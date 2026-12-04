import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { SecurityNotice } from "@/components/security-notice"
import { ArrowRight, Check, Receipt, ScanLine, GitBranch, Coins } from "lucide-react"

/**
 * The landing page.
 *
 * It states what the product does, shows one worked claim, and explains the
 * three things that make it different. No invented statistics, no gradient
 * blobs, no dead links: every number here is a property of the product, not a
 * claim about its popularity.
 */
export default function HomePage() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <Receipt className="size-4" />
            </div>
            <span className="text-sm font-semibold">ExpenseFlow</span>
          </Link>
          <nav className="flex items-center gap-1">
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm">
              <Link href="/auth/signin">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/auth/signup">Create account</Link>
            </Button>
          </nav>
        </div>
      </header>

      <SecurityNotice />

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <h1 className="max-w-[18ch] text-4xl font-semibold leading-[1.08] tracking-tight lg:text-5xl">
              Expense claims that settle themselves.
            </h1>
            <p className="mt-5 max-w-[52ch] text-base text-muted-foreground">
              Photograph a receipt, and the amount, date and category are read from it. The claim
              then routes to the right approver by the rules your finance team already uses.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2">
                <Link href="/auth/signup">
                  Create an account
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/auth/signin">Sign in</Link>
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {[
                "Receipts read by our own OCR",
                "Multi-currency claims",
                "Approval rules by amount and category",
              ].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-positive" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* One worked claim, labelled as an example. */}
          <div className="rounded-xl border bg-card p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-muted-foreground">Example claim</span>
              <span className="text-xs text-muted-foreground">EUR → INR</span>
            </div>

            <div className="mt-4 flex items-start justify-between gap-4">
              <div>
                <div className="text-base font-semibold">Client dinner</div>
                <div className="mt-0.5 text-xs text-muted-foreground">Meals · 14 Mar</div>
              </div>
              <div className="text-right">
                <div className="money text-lg font-semibold">
                  <span className="money-unit">EUR </span>
                  89.75
                </div>
                <div className="money text-xs text-muted-foreground">
                  <span className="money-unit">INR </span>
                  8,142.30
                </div>
              </div>
            </div>

            <div className="mt-4 border-t pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Read from the receipt</span>
                <span className="flex items-center gap-1.5 text-xs text-positive">
                  <ScanLine className="size-3.5" />
                  Amount, date, merchant
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Routed to</span>
                <span className="text-xs">Finance lead · over 5,000 INR</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <span className="status status-pending">
                  <span className="status-dot" aria-hidden="true" />
                  Awaiting approval
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="text-2xl font-semibold tracking-tight">What it actually does</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: ScanLine,
                  title: "Reads the receipt",
                  body: "The amount, date and merchant are extracted from the image by our own OCR, with no third-party service. You confirm them before anything is submitted.",
                },
                {
                  icon: GitBranch,
                  title: "Routes by your rules",
                  body: "A claim goes to the approver your rules name for its amount and category. No rule, no silent skip: an admin is always the fallback.",
                },
                {
                  icon: Coins,
                  title: "Keeps the currency honest",
                  body: "A claim is stored in the currency it was spent in, with the company-currency value beside it. Both are shown, never one replacing the other.",
                },
              ].map((item) => (
                <div key={item.title} className="border-t pt-5">
                  <item.icon className="size-5 text-primary" />
                  <h3 className="mt-3 text-base font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-10">
            <p className="text-sm text-muted-foreground">
              Ready to try it? Create an account and submit a claim in under a minute.
            </p>
            <Button asChild size="sm" className="gap-1.5">
              <Link href="/auth/signup">
                Create an account
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-muted-foreground">
          <span>ExpenseFlow</span>
          <span>Receipts are read by our own OCR, never a third-party service. Claims are visible only to your workspace.</span>
        </div>
      </footer>
    </div>
  )
}
