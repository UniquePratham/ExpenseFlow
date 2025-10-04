import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import Link from "next/link"
import { SignupForm } from "@/components/signup-form"
import { ThemeToggle } from "@/components/theme-toggle"

export default async function SignUpPage() {
  const user = await getSession()

  if (user) {
    redirect("/onboarding")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-muted/10 px-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 right-10 w-72 h-72 bg-green-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Theme Toggle in top right */}
        <div className="absolute top-0 right-0 -mt-4">
          <ThemeToggle />
        </div>

        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity">
            <div className="h-10 w-10 rounded-lg overflow-hidden">
              <img src="/logo.png" alt="ExpenseFlow Logo" className="h-full w-full object-contain" />
            </div>
            <span className="font-bold text-2xl">ExpenseFlow</span>
          </Link>
          <h1 className="text-3xl font-bold mb-2">Get started</h1>
          <p className="text-muted-foreground">Create your account to begin managing expenses</p>
        </div>

        <div className="bg-card/50 backdrop-blur-sm border rounded-xl p-8 shadow-xl">
          <SignupForm />

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link href="/auth/signin" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
